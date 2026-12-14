"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";

import { STILLS_PER_BATCH } from "@/domain/generation";
import { usePhotoIntake } from "@/features/photo/use-photo-intake";
import { formatCount } from "@/lib/format";
import { appendClause, findPhrase } from "@/lib/text";

import { SceneForm } from "./scene-form";
import { StillBatchView } from "./still-batch-view";
import { useStillBatches } from "./use-still-batches";

export function SceneComposer() {
  const [prompt, setPrompt] = useState("");
  const promptField = useRef<HTMLTextAreaElement>(null);
  const { batch, make, tryAgain } = useStillBatches();
  const { intake, openUrl } = usePhotoIntake();

  function addHint(hint: string): void {
    const next = prompt.trim() ? appendClause(prompt, hint) : hint;
    flushSync(() => setPrompt(next));
    const field = promptField.current;
    if (!field) return;
    field.focus();
    field.setSelectionRange(next.length, next.length);
  }

  function editPrompt(realPerson: string): void {
    const field = promptField.current;
    if (!field) return;
    field.focus();
    const name = findPhrase(prompt, realPerson);
    if (name) field.setSelectionRange(name.start, name.end);
  }

  return (
    <>
      <SceneForm
        ref={promptField}
        prompt={prompt}
        isMaking={batch.status === "making"}
        onPromptChange={setPrompt}
        onAddHint={addHint}
        onSubmit={() => void make(prompt)}
      />
      <p aria-live="polite" className="sr-only">
        {batch.status === "making" &&
          `Making ${formatCount(STILLS_PER_BATCH)} stills…`}
        {batch.status === "ready" &&
          `${formatCount(STILLS_PER_BATCH)} stills are ready.`}
      </p>
      <StillBatchView
        batch={batch}
        intake={intake}
        onBringToLife={(still) => openUrl(still.src, still.alt)}
        onTryAgain={tryAgain}
        onEditPrompt={editPrompt}
      />
    </>
  );
}
