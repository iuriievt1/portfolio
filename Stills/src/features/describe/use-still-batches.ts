import { useEffect, useRef, useState } from "react";

import {
  STILLS_BATCH_PRICE,
  type Still,
  type StillsRequest,
} from "@/domain/generation";
import { useCredits } from "@/features/credits/credits-provider";
import { generation } from "@/infra/generation";
import { toWords } from "@/lib/text";

export type StillBatch =
  | { status: "empty" }
  | { status: "making" }
  | { status: "ready"; id: number; stills: readonly Still[] }
  | { status: "refused"; realPerson: string }
  | { status: "unaffordable" }
  | { status: "failed" };

export function useStillBatches() {
  const { spend, refund } = useCredits();
  const [batch, setBatch] = useState<StillBatch>({ status: "empty" });
  const running = useRef<AbortController | null>(null);
  const lastRequest = useRef<StillsRequest | null>(null);
  const batchCount = useRef(0);

  useEffect(() => {
    const runs = running;
    return () => runs.current?.abort();
  }, []);

  function nextRequest(prompt: string): StillsRequest {
    const last = lastRequest.current;
    const isRepeat =
      last !== null &&
      toWords(last.prompt).join(" ") === toWords(prompt).join(" ");
    return { prompt, seed: isRepeat ? last.seed + 1 : 0 };
  }

  async function make(prompt: string): Promise<void> {
    if (running.current) return;
    const controller = new AbortController();
    running.current = controller;
    setBatch({ status: "making" });

    try {
      const check = await generation.checkPrompt(prompt);
      controller.signal.throwIfAborted();
      if (!check.allowed) {
        setBatch({ status: "refused", realPerson: check.realPerson });
        return;
      }
      if (!spend(STILLS_BATCH_PRICE)) {
        setBatch({ status: "unaffordable" });
        return;
      }

      const request = nextRequest(prompt);
      let stills: readonly Still[];
      try {
        stills = await generation.makeStills(request, controller.signal);
      } catch (error) {
        refund(STILLS_BATCH_PRICE);
        throw error;
      }
      lastRequest.current = request;
      batchCount.current += 1;
      setBatch({ status: "ready", id: batchCount.current, stills });
    } catch {
      setBatch(
        controller.signal.aborted ? { status: "empty" } : { status: "failed" },
      );
    } finally {
      running.current = null;
    }
  }

  function tryAgain(): void {
    if (lastRequest.current) void make(lastRequest.current.prompt);
  }

  return { batch, make, tryAgain };
}
