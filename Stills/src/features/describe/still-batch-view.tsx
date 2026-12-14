import { CircleAlert, Coins } from "lucide-react";

import { ModerationNotice } from "@/components/moderation-notice";
import { Notice } from "@/components/notice";
import {
  STILLS_BATCH_PRICE,
  STILLS_PER_BATCH,
  type Still,
} from "@/domain/generation";
import { useCredits } from "@/features/credits/credits-provider";
import type { PhotoIntake } from "@/features/photo/use-photo-intake";
import { formatCount, formatCreditCount } from "@/lib/format";

import { STILL_GRID } from "./still-grid";
import { StillPicker } from "./still-picker";
import type { StillBatch } from "./use-still-batches";

type StillBatchViewProps = {
  batch: StillBatch;
  intake: PhotoIntake;
  onBringToLife: (still: Still) => void;
  onTryAgain: () => void;
  onEditPrompt: (realPerson: string) => void;
};

export function StillBatchView({
  batch,
  intake,
  onBringToLife,
  onTryAgain,
  onEditPrompt,
}: StillBatchViewProps) {
  const { balance } = useCredits();

  switch (batch.status) {
    case "empty":
      return null;
    case "making":
      return (
        <div className="mt-7.5 text-left">
          <p className="mb-3 text-note text-ink-3">
            Making {formatCount(STILLS_PER_BATCH)} stills…
          </p>
          <ul aria-hidden className={STILL_GRID}>
            {Array.from({ length: STILLS_PER_BATCH }, (_, index) => (
              <li key={index} className="aspect-video skeleton rounded-thumb" />
            ))}
          </ul>
        </div>
      );
    case "ready":
      return (
        <StillPicker
          key={batch.id}
          stills={batch.stills}
          intake={intake}
          onBringToLife={onBringToLife}
          onTryAgain={onTryAgain}
        />
      );
    case "refused":
      return (
        <div className="mt-7.5">
          <ModerationNotice
            variant="card"
            onEditPrompt={() => onEditPrompt(batch.realPerson)}
          />
        </div>
      );
    case "unaffordable":
      return (
        <div className="mt-7.5">
          <Notice icon={Coins} title="Not enough credits">
            {formatCount(STILLS_PER_BATCH)} stills cost{" "}
            {formatCreditCount(STILLS_BATCH_PRICE)}. You have{" "}
            {formatCreditCount(balance)}.
          </Notice>
        </div>
      );
    case "failed":
      return (
        <div className="mt-7.5">
          <Notice icon={CircleAlert} title="The stills didn't come through">
            No credits were charged. Make them again in a moment.
          </Notice>
        </div>
      );
  }
}
