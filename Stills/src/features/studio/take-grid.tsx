import { useId } from "react";

import { closestZoom } from "@/domain/camera-path";
import { moveLabel } from "@/domain/camera-motion";
import {
  isUnfinished,
  takeFrame,
  takeLabel,
  takeSeconds,
  type DoneTake,
  type Take,
} from "@/domain/take";
import { RENDER_QUALITIES, VIDEO_FORMATS } from "@/domain/video";
import { cx } from "@/lib/cx";
import { formatCount, formatPercent, formatSeconds } from "@/lib/format";

import { FrameImage } from "./frame-image";
import { STAGE_WIDTH_PX, Shot, fixedSizes } from "./stage";

// Tiles in a row beside the panel.
const TILE_COLUMNS = 4;

type TakeGridProps = {
  // The takes of one photo, in the order they were made.
  takes: readonly Take[];
  shownId: number;
  onShow: (id: number) => void;
  className?: string;
};

function latestDone(takes: readonly Take[]): DoneTake | undefined {
  return takes
    .filter((take): take is DoneTake => take.status === "done")
    .reduce<DoneTake | undefined>(
      (latest, take) =>
        !latest || take.finishedAt > latest.finishedAt ? take : latest,
      undefined,
    );
}

// What the tile says over the picture while the take isn't ready.
function overlay(take: Take): string | null {
  switch (take.status) {
    case "queued":
      return `${moveLabel(take.request.move)} · queued`;
    case "developing":
      return `${moveLabel(take.request.move)} · ${formatPercent(take.progress)}`;
    case "failed":
      return "Didn't come through";
    case "done":
      return null;
  }
}

function caption(take: Take): string {
  switch (take.status) {
    case "queued":
      return "queued";
    case "developing":
      return "in progress";
    case "failed":
      return "credits returned";
    case "done":
      return `${takeLabel(take)} · ${formatSeconds(takeSeconds(take))}`;
  }
}

// Every take of the photo; the newest one is marked until a newer one comes.
export function TakeGrid({ takes, shownId, onShow, className }: TakeGridProps) {
  const headingId = useId();
  const newest = latestDone(takes);

  return (
    <section aria-labelledby={headingId} className={className}>
      <h2 id={headingId} className="text-subhead font-medium">
        Takes from this photo{" "}
        <span className="font-normal text-ink-3">
          · {formatCount(takes.length)}
        </span>
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {takes.map((take) => {
          const { photo, path, format, quality } = take.request;
          const isShown = take.id === shownId;
          const cover = overlay(take);
          const isNewest = take === newest;
          const badge = isNewest ? "New" : RENDER_QUALITIES[quality].label;
          return (
            <li key={take.id}>
              <button
                type="button"
                aria-current={isShown || undefined}
                onClick={() => onShow(take.id)}
                className="group block w-full rounded-xl text-left"
              >
                <span
                  className={cx(
                    "relative block aspect-video overflow-hidden rounded-xl bg-backdrop",
                    isShown && "outline-2 outline-offset-2 outline-ink",
                  )}
                >
                  <Shot format={VIDEO_FORMATS[format]}>
                    <FrameImage
                      photo={photo}
                      frame={takeFrame(
                        take.request,
                        isUnfinished(take) ? take.progress : 1,
                      )}
                      sizes={fixedSizes(
                        STAGE_WIDTH_PX / TILE_COLUMNS,
                        closestZoom(path),
                      )}
                    />
                  </Shot>
                  {take.status === "done" && (
                    <span
                      className={cx(
                        "absolute top-2 left-2 rounded-full px-2 py-0.5 text-tag font-medium",
                        isNewest
                          ? "bg-accent text-white"
                          : "bg-white/92 text-ink",
                      )}
                    >
                      {badge}
                    </span>
                  )}
                  {cover && (
                    <span
                      className={cx(
                        "absolute inset-0 grid place-items-center bg-canvas/70 font-mono text-note font-medium",
                        take.status === "failed"
                          ? "text-accent-ink"
                          : "text-ink",
                      )}
                    >
                      {cover}
                    </span>
                  )}
                </span>
                <span className="mt-2.25 flex items-baseline justify-between gap-2 text-caption font-medium">
                  <span className="whitespace-nowrap group-hover:underline">
                    Take {formatCount(take.number)}
                  </span>
                  <span
                    title={caption(take)}
                    className="truncate font-normal text-ink-3"
                  >
                    {caption(take)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
