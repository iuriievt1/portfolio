import { Layers, RotateCcw } from "lucide-react";
import type { Ref } from "react";

import type { PendingTake, Take } from "@/domain/take";

import { LaunchButton } from "./launch-button";
import { LockedSentence } from "./locked-sentence";
import { SectionHeading } from "./section-heading";
import { StudioLayout } from "./studio-layout";
import { TakeFrames } from "./take-frames";
import { TakePreview } from "./take-preview";
import { TakeQueue } from "./take-queue";
import { TakeStatusChip } from "./take-status-chip";

type DevelopViewProps = {
  take: PendingTake;
  takes: readonly Take[];
  // What the next take will cost.
  nextCredits: number;
  queueAnotherRef: Ref<HTMLButtonElement>;
  onShow: (id: number) => void;
  onCancel: (id: number) => void;
  onDismiss: (id: number) => void;
  onFocusLost: () => void;
  onQueueAnother: () => void;
};

export function DevelopView({
  take,
  takes,
  nextCredits,
  queueAnotherRef,
  onShow,
  onCancel,
  onDismiss,
  onFocusLost,
  onQueueAnother,
}: DevelopViewProps) {
  return (
    <StudioLayout
      canvas={
        <>
          <TakePreview
            take={take}
            onCancel={onCancel}
            onFocusLost={onFocusLost}
            className="order-1 lg:order-none"
          />
          <TakeFrames
            take={take}
            className="order-3 mt-5 lg:order-none lg:mt-6.5"
          />
          <p className="mt-6 flex items-center gap-2.5 rounded-xl bg-ink/4 px-3.5 py-3 text-caption text-ink-2 max-lg:hidden">
            <Layers aria-hidden size={16} className="flex-none" />
            Keep editing — the next take waits in the queue and starts on its
            own.
          </p>
        </>
      }
      panel={
        <>
          <section className="order-2 px-5 pt-4.5 lg:order-none lg:p-0">
            <div className="flex items-center justify-between gap-3">
              <SectionHeading>What happens</SectionHeading>
              <TakeStatusChip status={take.status} />
            </div>
            <LockedSentence
              sentence={take.sentence}
              labels={take.labels}
              move={take.request.move}
              className="mt-2.5 lg:mt-3.5"
            />
          </section>
          <TakeQueue
            takes={takes}
            shownId={take.id}
            onShow={onShow}
            onCancel={onCancel}
            onDismiss={onDismiss}
            onFocusLost={onFocusLost}
            className="order-4 mt-6 px-5 lg:order-none lg:px-0"
          />
          <div aria-hidden className="min-h-6 flex-1 max-lg:hidden" />
          <p className="order-5 mt-4 flex items-center gap-1.75 px-5 text-small text-ink-3 lg:order-none lg:mt-0 lg:px-0">
            <RotateCcw aria-hidden size={14} className="flex-none" />
            Cancel any take before it finishes and the credits come back.
          </p>
        </>
      }
      action={
        <LaunchButton
          ref={queueAnotherRef}
          tone="outline"
          label="Queue another take"
          credits={nextCredits}
          onClick={onQueueAnother}
        />
      }
    />
  );
}
