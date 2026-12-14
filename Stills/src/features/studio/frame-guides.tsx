import {
  FRAME_CORNERS,
  FULL_FRAME,
  isSameFrame,
  lerpFrame,
  type Frame,
  type FrameCorner,
} from "@/domain/camera";
import type { CameraMove } from "@/domain/camera-motion";

import { percent } from "./percent";

// Outlines of the path at a third and two thirds of the way, rounder nearer
// the start, as in the reference.
const STEPS = [
  { progress: 1 / 3, radius: 10 },
  { progress: 2 / 3, radius: 8 },
];
const START_RADIUS = 2;
const LINE_WIDTH = 1.2;
const LINE_DASH = "3 5";

function cornerOf(frame: Frame, corner: FrameCorner) {
  return {
    x: percent(corner.endsWith("left") ? frame.x : frame.x + frame.size),
    y: percent(corner.startsWith("top") ? frame.y : frame.y + frame.size),
  };
}

function Outline({ frame, radius }: { frame: Frame; radius: number }) {
  return (
    <rect
      x={percent(frame.x)}
      y={percent(frame.y)}
      width={percent(frame.size)}
      height={percent(frame.size)}
      rx={radius}
    />
  );
}

export function FrameGuides({ move }: { move: CameraMove }) {
  const { start, end } = move;
  if (isSameFrame(start, end)) return null;

  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full max-lg:hidden"
    >
      <g className="fill-none stroke-white/32">
        {!isSameFrame(start, FULL_FRAME) && (
          <Outline frame={start} radius={START_RADIUS} />
        )}
        {STEPS.map(({ progress, radius }) => (
          <Outline
            key={progress}
            frame={lerpFrame(start, end, progress)}
            radius={radius}
          />
        ))}
      </g>
      <g
        className="stroke-white/60"
        strokeWidth={LINE_WIDTH}
        strokeDasharray={LINE_DASH}
      >
        {FRAME_CORNERS.map((corner) => {
          const from = cornerOf(start, corner);
          const to = cornerOf(end, corner);
          return (
            <line key={corner} x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
          );
        })}
      </g>
    </svg>
  );
}
