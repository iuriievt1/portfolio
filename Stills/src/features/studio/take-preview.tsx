import { X } from "lucide-react";
import type { ReactNode } from "react";

import { Glass } from "@/components/glass";
import { closestZoom } from "@/domain/camera-path";
import {
  isUnfinished,
  secondsLeft,
  takeFrame,
  type PendingTake,
} from "@/domain/take";
import { VIDEO_FORMATS } from "@/domain/video";
import { handOffFocus } from "@/lib/focus";
import { formatCount, formatPercent, formatWait } from "@/lib/format";

import { FrameImage } from "./frame-image";
import { percent } from "./percent";
import { Pulse } from "./pulse";
import { Shot, Stage, stageSizes } from "./stage";

type TakePreviewProps = {
  take: PendingTake;
  onCancel: (id: number) => void;
  // Places focus when the focused Cancel goes as the take ends.
  onFocusLost: () => void;
  className?: string;
};

function takeState(take: PendingTake): ReactNode {
  switch (take.status) {
    case "queued":
      return <span className="text-white/60">· queued</span>;
    case "developing":
      return (
        <>
          · <span className="font-mono">{formatPercent(take.progress)}</span>
          <span className="text-white/60">
            · about {formatWait(secondsLeft(take))} left
          </span>
        </>
      );
    case "failed":
      return (
        <span className="text-white/60">
          · didn&apos;t come through · credits returned
        </span>
      );
  }
}

// The take as it develops: the camera on its path, soft until it's ready.
export function TakePreview({
  take,
  onCancel,
  onFocusLost,
  className,
}: TakePreviewProps) {
  const { photo, path, format } = take.request;

  return (
    <Stage className={className}>
      <Shot format={VIDEO_FORMATS[format]}>
        <FrameImage
          photo={photo}
          frame={takeFrame(take.request, take.progress)}
          sizes={stageSizes(closestZoom(path))}
          alt={`Preview of take ${formatCount(take.number)}`}
          loading="eager"
          className="blur-preview motion-safe:transition-all motion-safe:duration-100 motion-safe:ease-linear"
        />
      </Shot>
      <div className="absolute inset-x-3.5 top-3.5 flex items-start justify-end gap-2">
        {take.status === "developing" && (
          <Glass className="mr-auto max-lg:hidden">
            <Pulse size="large" />
            Live preview
            <span className="text-white/60">· low-res, sharpens when done</span>
          </Glass>
        )}
        {isUnfinished(take) && (
          <button
            ref={(button) =>
              button ? () => handOffFocus(button, onFocusLost) : undefined
            }
            type="button"
            aria-label={`Cancel take ${formatCount(take.number)}`}
            onClick={() => onCancel(take.id)}
            className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Glass>
              <X aria-hidden size={14} />
              Cancel
            </Glass>
          </button>
        )}
      </div>
      <Glass className="absolute bottom-3.5 left-3.5">
        Take {formatCount(take.number)} {takeState(take)}
      </Glass>
      {isUnfinished(take) && (
        <div
          role="progressbar"
          aria-label={`Take ${formatCount(take.number)}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.floor(take.progress * 100)}
          className="absolute inset-x-0 bottom-0 h-1 bg-white/18"
        >
          <div
            className="h-full bg-accent"
            style={{ width: percent(take.progress) }}
          />
        </div>
      )}
    </Stage>
  );
}
