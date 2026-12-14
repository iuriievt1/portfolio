"use client";

import {
  createContext,
  use,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { requestEstimate } from "@/domain/generation";
import {
  isUnfinished,
  nextTakeNumber,
  type Take,
  type TakeDraft,
} from "@/domain/take";
import { useCredits } from "@/features/credits/credits-provider";
import { generation } from "@/infra/generation";
import { holdPhoto, releasePhoto } from "@/infra/photo-loader";
import {
  formatCount,
  formatCreditCount,
  formatList,
  formatPercent,
} from "@/lib/format";

type ReadyListener = (id: number) => void;

type TakesContextValue = {
  takes: readonly Take[];
  // Charges the takes and queues them, all or none. Gives the first one's
  // id, or null when the credits fall short.
  enqueue: (drafts: readonly TakeDraft[]) => number | null;
  // Stops a take that hasn't finished and gives its credits back.
  cancel: (id: number) => void;
  // Clears a take that didn't come through.
  dismiss: (id: number) => void;
  // Calls back with each take that is ready; returns the way to stop.
  onReady: (listener: ReadyListener) => () => void;
};

// Progress is announced every quarter, so a screen reader isn't flooded.
const ANNOUNCED_STEP = 0.25;

const TakesContext = createContext<TakesContextValue | null>(null);

// The queue lives above the pages, so takes keep developing while the user
// is elsewhere. It is kept in memory: a reload starts a new session.
export function TakesProvider({ children }: { children: ReactNode }) {
  const { spend, refund } = useCredits();
  const [takes, setTakes] = useState<readonly Take[]>([]);
  const [announcement, setAnnouncement] = useState("");
  // Messages from one turn of the queue, read out together: "Take 3 is
  // ready. Take 4 started."
  const announcements = useRef<string[]>([]);
  const ledger = useRef<readonly Take[]>([]);
  const running = useRef<{ id: number; controller: AbortController } | null>(
    null,
  );
  const readyListeners = useRef(new Set<ReadyListener>());
  const lastId = useRef(0);

  useEffect(() => {
    const runs = running;
    return () => runs.current?.controller.abort();
  }, []);

  function announce(message: string): void {
    announcements.current.push(message);
    if (announcements.current.length > 1) return;
    queueMicrotask(() => {
      setAnnouncement(announcements.current.join(" "));
      announcements.current = [];
    });
  }

  function commit(next: readonly Take[]): void {
    ledger.current = next;
    setTakes(next);
  }

  function update(id: number, change: (take: Take) => Take): void {
    commit(
      ledger.current.map((take) => (take.id === id ? change(take) : take)),
    );
  }

  function remove(take: Take): void {
    commit(ledger.current.filter(({ id }) => id !== take.id));
    releasePhoto(take.request.photo);
  }

  async function develop(take: Take): Promise<void> {
    const controller = new AbortController();
    running.current = { id: take.id, controller };
    update(take.id, (current) => ({ ...current, status: "developing" }));
    announce(`Take ${formatCount(take.number)} started.`);
    let announced = 0;

    try {
      const video = await generation.renderVideo(
        take.request,
        controller.signal,
        (progress) => {
          update(take.id, (current) => ({ ...current, progress }));
          const step = Math.floor(progress / ANNOUNCED_STEP) * ANNOUNCED_STEP;
          if (step > announced && progress < 1) {
            announced = step;
            announce(
              `Take ${formatCount(take.number)}: ${formatPercent(step)}.`,
            );
          }
        },
      );
      update(take.id, (current) => ({
        ...current,
        status: "done",
        progress: 1,
        video,
        finishedAt: Date.now(),
      }));
      announce(`Take ${formatCount(take.number)} is ready.`);
      for (const listener of readyListeners.current) listener(take.id);
    } catch {
      if (!controller.signal.aborted) {
        refund(take.credits);
        update(take.id, (current) => ({ ...current, status: "failed" }));
        announce(
          `Take ${formatCount(take.number)} didn't come through. ${formatCreditCount(take.credits)} returned.`,
        );
      }
    } finally {
      running.current = null;
      startNext();
    }
  }

  function startNext(): void {
    if (running.current) return;
    const next = ledger.current.find(({ status }) => status === "queued");
    if (next) void develop(next);
  }

  function enqueue(drafts: readonly TakeDraft[]): number | null {
    const priced = drafts.map((draft) => ({
      draft,
      estimate: requestEstimate(draft.request),
    }));
    const total = priced.reduce(
      (sum, { estimate }) => sum + estimate.credits,
      0,
    );
    if (priced.length === 0 || !spend(total)) return null;
    const queued: Take[] = [];
    for (const { draft, estimate } of priced) {
      lastId.current += 1;
      queued.push({
        ...draft,
        ...estimate,
        id: lastId.current,
        number: nextTakeNumber(
          [...ledger.current, ...queued],
          draft.request.photo,
        ),
        status: "queued",
        progress: 0,
      });
      holdPhoto(draft.request.photo);
    }
    commit([...ledger.current, ...queued]);
    const numbers = queued.map(({ number }) => formatCount(number));
    announce(
      `${queued.length === 1 ? "Take" : "Takes"} ${formatList(numbers)} queued.`,
    );
    startNext();
    return queued[0]?.id ?? null;
  }

  function cancel(id: number): void {
    const take = ledger.current.find((other) => other.id === id);
    if (!take || !isUnfinished(take)) return;
    if (running.current?.id === id) running.current.controller.abort();
    remove(take);
    refund(take.credits);
    announce(
      `Take ${formatCount(take.number)} cancelled. ${formatCreditCount(take.credits)} returned.`,
    );
  }

  function dismiss(id: number): void {
    const take = ledger.current.find((other) => other.id === id);
    if (take?.status === "failed") remove(take);
  }

  function onReady(listener: ReadyListener): () => void {
    const listeners = readyListeners.current;
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return (
    <TakesContext value={{ takes, enqueue, cancel, dismiss, onReady }}>
      {children}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </TakesContext>
  );
}

export function useTakes(): TakesContextValue {
  const context = use(TakesContext);
  if (!context) throw new Error("useTakes must be used within TakesProvider");
  return context;
}
