import { useId, type KeyboardEvent } from "react";

import {
  FRAME_CORNERS,
  moveFrame,
  zoomFrame,
  type Frame,
  type FrameCorner,
} from "@/domain/camera";
import { cx } from "@/lib/cx";

import { percent } from "./percent";

const KEY_STEP = 0.01;
const FAST_KEY_STEP = 0.05;
const KEY_ZOOM = 1.1;
// Room the tag needs above the frame; without it the tag goes inside, at the
// bottom, clear of the photo's top bar.
const TAG_ROOM_PX = 40;

const ARROWS: Record<string, { x: number; y: number }> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

const ZOOM_KEYS: Record<string, number> = {
  "+": 1 / KEY_ZOOM,
  "=": 1 / KEY_ZOOM,
  "-": KEY_ZOOM,
  _: KEY_ZOOM,
};

const CORNER_PLACEMENT: Record<FrameCorner, string> = {
  "top-left":
    "top-0 left-0 -translate-x-1/2 -translate-y-1/2 cursor-nwse-resize",
  "top-right":
    "top-0 right-0 translate-x-1/2 -translate-y-1/2 cursor-nesw-resize",
  "bottom-left":
    "bottom-0 left-0 -translate-x-1/2 translate-y-1/2 cursor-nesw-resize",
  "bottom-right":
    "right-0 bottom-0 translate-x-1/2 translate-y-1/2 cursor-nwse-resize",
};

type EndFrameProps = {
  frame: Frame;
  zoom: string;
  shotHeight: number | undefined;
  isDragging: boolean;
  onChange: (frame: Frame) => void;
};

export function EndFrame({
  frame,
  zoom,
  shotHeight,
  isDragging,
  onChange,
}: EndFrameProps) {
  const hintId = useId();
  const hasRoomAbove =
    shotHeight !== undefined && frame.y * shotHeight >= TAG_ROOM_PX;

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const arrow = ARROWS[event.key];
    const zoomFactor = ZOOM_KEYS[event.key];
    if (arrow) {
      const step = event.shiftKey ? FAST_KEY_STEP : KEY_STEP;
      onChange(moveFrame(frame, { x: arrow.x * step, y: arrow.y * step }));
    } else if (zoomFactor) {
      onChange(zoomFrame(frame, zoomFactor));
    } else {
      return;
    }
    event.preventDefault();
  }

  return (
    <div
      role="group"
      aria-roledescription="camera frame"
      aria-label={zoom ? `End frame, ${zoom}` : "End frame"}
      aria-describedby={hintId}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={cx(
        "absolute touch-none rounded-sm border-stroke border-white shadow-scrim focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent lg:rounded-xs",
        isDragging ? "cursor-grabbing" : "cursor-grab",
      )}
      style={{
        left: percent(frame.x),
        top: percent(frame.y),
        width: percent(frame.size),
        height: percent(frame.size),
      }}
    >
      <span id={hintId} className="sr-only">
        Drag to aim the camera, drag a corner or scroll to zoom. Arrow keys move
        the frame, with Shift faster; plus and minus zoom.
      </span>
      <span
        aria-hidden
        className="absolute inset-y-0 left-1/3 w-px bg-white/28"
      />
      <span
        aria-hidden
        className="absolute inset-y-0 left-2/3 w-px bg-white/28"
      />
      <span
        aria-hidden
        className="absolute inset-x-0 top-1/3 h-px bg-white/28"
      />
      <span
        aria-hidden
        className="absolute inset-x-0 top-2/3 h-px bg-white/28"
      />
      <span
        aria-hidden
        className={cx(
          "pointer-events-none absolute z-10 flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-meta font-medium whitespace-nowrap text-ink shadow-tag max-lg:hidden",
          hasRoomAbove ? "-top-8.5 -left-px" : "bottom-2 left-2",
        )}
      >
        End frame
        {zoom && (
          <span className="font-mono text-label text-ink-3">{zoom}</span>
        )}
      </span>
      {FRAME_CORNERS.map((corner) => (
        <span
          key={corner}
          data-corner={corner}
          aria-hidden
          className={cx(
            "absolute grid size-8 touch-none place-items-center",
            CORNER_PLACEMENT[corner],
          )}
        >
          <span className="size-2.25 rounded-handle bg-white shadow-handle lg:size-2.75" />
        </span>
      ))}
    </div>
  );
}
