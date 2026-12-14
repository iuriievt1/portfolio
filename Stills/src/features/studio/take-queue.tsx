import { X } from "lucide-react";
import { useRef } from "react";

import { closestZoom } from "@/domain/camera-path";
import {
  isUnfinished,
  secondsUntilStart,
  takeFrame,
  takeLabel,
  takeSeconds,
  type Take,
} from "@/domain/take";
import { RENDER_QUALITIES, VIDEO_FORMATS } from "@/domain/video";
import { cx } from "@/lib/cx";
import { handOffFocus } from "@/lib/focus";
import {
  formatCount,
  formatPercent,
  formatSeconds,
  formatWait,
} from "@/lib/format";

import { FrameImage } from "./frame-image";
import { percent } from "./percent";
import { SectionHeading } from "./section-heading";
import { Shot, fixedSizes } from "./stage";

// A thumbnail's width, w-16.
const THUMB_WIDTH_PX = 64;

type TakeQueueProps = {
  takes: readonly Take[];
  // The take on the stage. A finished one is outlined, as it may not be the
  // latest.
  shownId: number;
  onShow: (id: number) => void;
  onCancel: (id: number) => void;
  onDismiss: (id: number) => void;
  // Places focus when a focused button goes with its take.
  onFocusLost: () => void;
  className?: string;
};

function takeState(takes: readonly Take[], take: Take): string {
  switch (take.status) {
    case "queued":
      return `starts in about ${formatWait(secondsUntilStart(takes, take))}`;
    case "developing":
      return formatPercent(take.progress);
    case "done":
      return "ready";
    case "failed":
      return "didn't come through · credits returned";
  }
}

// A take can be taken off the list until it is done.
function isRemovable(take: Take): boolean {
  return take.status !== "done";
}

// The takes to come in their order, then the finished ones, latest first.
export function TakeQueue({
  takes,
  shownId,
  onShow,
  onCancel,
  onDismiss,
  onFocusLost,
  className,
}: TakeQueueProps) {
  const removeButtons = useRef(new Map<number, HTMLButtonElement>());
  const items = [
    ...takes.filter(isUnfinished),
    ...takes.filter((take) => !isUnfinished(take)).reverse(),
  ];
  const removable = items.filter(isRemovable);

  // Hands focus to the next removable take before this one goes.
  function remove(take: Take): void {
    const at = removable.indexOf(take);
    const neighbor = removable[at + 1] ?? removable[at - 1];
    if (neighbor) removeButtons.current.get(neighbor.id)?.focus();
    if (take.status === "failed") onDismiss(take.id);
    else onCancel(take.id);
  }

  return (
    <section className={className}>
      <SectionHeading>Queue</SectionHeading>
      <ul className="mt-1">
        {items.map((take) => {
          const { photo, path, format, quality } = take.request;
          const isShown = take.id === shownId;
          const isFailed = take.status === "failed";
          return (
            <li
              key={take.id}
              className="flex items-center gap-3 border-t border-line py-3 first:border-t-0"
            >
              <button
                type="button"
                aria-current={isShown || undefined}
                onClick={() => onShow(take.id)}
                className="group flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left"
              >
                <span
                  className={cx(
                    "relative aspect-video w-16 flex-none overflow-hidden rounded-md bg-backdrop",
                    isShown &&
                      !isUnfinished(take) &&
                      "outline-2 outline-offset-2 outline-ink",
                  )}
                >
                  <Shot format={VIDEO_FORMATS[format]}>
                    <FrameImage
                      photo={photo}
                      frame={takeFrame(take.request, take.progress)}
                      sizes={fixedSizes(THUMB_WIDTH_PX, closestZoom(path))}
                    />
                  </Shot>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium group-hover:underline">
                    Take {formatCount(take.number)} · {takeLabel(take)}
                  </span>
                  <span
                    className={cx(
                      "block truncate text-small",
                      isFailed ? "text-accent-ink" : "text-ink-3",
                    )}
                  >
                    {RENDER_QUALITIES[quality].label} ·{" "}
                    {formatSeconds(takeSeconds(take))} ·{" "}
                    {takeState(takes, take)}
                  </span>
                  {take.status === "developing" && (
                    <span
                      aria-hidden
                      className="mt-1.75 block h-0.75 rounded-full bg-line"
                    >
                      <span
                        className="block h-full rounded-full bg-accent"
                        style={{ width: percent(take.progress) }}
                      />
                    </span>
                  )}
                </span>
              </button>
              {isRemovable(take) && (
                <button
                  ref={(button) => {
                    if (!button) return;
                    removeButtons.current.set(take.id, button);
                    return () => {
                      removeButtons.current.delete(take.id);
                      handOffFocus(button, onFocusLost);
                    };
                  }}
                  type="button"
                  aria-label={`${isFailed ? "Dismiss" : "Cancel"} take ${formatCount(take.number)}`}
                  onClick={() => remove(take)}
                  className="grid size-7.5 flex-none place-items-center rounded-lg text-ink-3 hover:bg-ink/5 hover:text-ink"
                >
                  <X aria-hidden />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
