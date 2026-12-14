import { clamp } from "@/lib/math";

import {
  clampFrame,
  frameAround,
  frameCenter,
  isSameFrame,
  lerpFrame,
  zoomFrame,
  type Frame,
} from "./camera";
import type { CameraMove } from "./camera-motion";
import { easeMotion, type MotionSpeedId } from "./video";

// One stretch of the camera's travel. Each leg eases on its own, so a leg
// added to a take starts from where the take came to rest.
type CameraLeg = {
  start: Frame;
  end: Frame;
  seconds: number;
};

export type CameraPath = readonly [CameraLeg, ...CameraLeg[]];

// How long an extension adds to a take.
export const EXTENSION_SECONDS = 5;

// How many takes "Three variations" makes.
const VARIATION_COUNT = 3;

export function pathFromMove(move: CameraMove, seconds: number): CameraPath {
  return [{ start: move.start, end: move.end, seconds }];
}

export function pathSeconds(path: CameraPath): number {
  return path.reduce((total, leg) => total + leg.seconds, 0);
}

function lastLeg(path: CameraPath): CameraLeg {
  return path[path.length - 1] ?? path[0];
}

// The shot `time` seconds into the clip.
export function pathFrame(
  path: CameraPath,
  speed: MotionSpeedId,
  time: number,
): Frame {
  let legStart = 0;
  for (const leg of path) {
    if (time < legStart + leg.seconds) {
      const moment = clamp((time - legStart) / leg.seconds, 0, 1);
      return lerpFrame(leg.start, leg.end, easeMotion(speed, moment));
    }
    legStart += leg.seconds;
  }
  return lastLeg(path).end;
}

// How much the shot is enlarged at the path's closest frame.
export function closestZoom(path: CameraPath): number {
  const smallest = Math.min(
    ...path.flatMap(({ start, end }) => [start.size, end.size]),
  );
  return 1 / smallest;
}

// Carries the last leg on for `seconds` more: the frame keeps drifting the
// same way and zooming at the same rate, and stops at the edge of the shot.
export function extendPath(path: CameraPath, seconds: number): CameraPath {
  const leg = lastLeg(path);
  const share = seconds / leg.seconds;
  const from = frameCenter(leg.start);
  const to = frameCenter(leg.end);
  const end = frameAround(
    {
      x: to.x + (to.x - from.x) * share,
      y: to.y + (to.y - from.y) * share,
    },
    leg.end.size * (leg.end.size / leg.start.size) ** share,
  );
  return [...path, { start: leg.end, end, seconds }];
}

function isSamePath(a: CameraPath, b: CameraPath): boolean {
  return (
    a.length === b.length &&
    a.every((leg, index) => {
      const other = b[index];
      return (
        other !== undefined &&
        leg.seconds === other.seconds &&
        isSameFrame(leg.start, other.start) &&
        isSameFrame(leg.end, other.end)
      );
    })
  );
}

// Turns a frame of the path into its variation. `along` says how far into
// the clip the frame is, from 0 to 1, so every variation starts where the
// path does and parts from it as the clip goes on.
type VaryFrame = (frame: Frame, origin: Frame, along: number) => Frame;

type Variation = {
  // How the varied take differs: "Push in · slower".
  label: string;
  vary: VaryFrame;
};

const SLOWER_TRAVEL = 0.6;
const FASTER_TRAVEL = 1.4;
const DRIFT = 0.1;
const ZOOM_STEP = 0.15;

// Moves the frame aside, making it smaller where it has no room to move.
function drift(x: number, y: number): VaryFrame {
  return (frame, _origin, along) => {
    const shift = DRIFT * along;
    const center = frameCenter(frame);
    return frameAround(
      { x: center.x + x * shift, y: center.y + y * shift },
      Math.min(frame.size, 1 - shift),
    );
  };
}

// In the order they are tried.
const VARIATIONS: readonly Variation[] = [
  {
    label: "slower",
    vary: (frame, origin) => lerpFrame(origin, frame, SLOWER_TRAVEL),
  },
  {
    label: "faster",
    vary: (frame, origin) =>
      clampFrame(lerpFrame(origin, frame, FASTER_TRAVEL)),
  },
  { label: "further left", vary: drift(-1, 0) },
  { label: "further right", vary: drift(1, 0) },
  {
    label: "closer",
    vary: (frame, _origin, along) => zoomFrame(frame, 1 - ZOOM_STEP * along),
  },
  {
    label: "wider",
    vary: (frame, _origin, along) => zoomFrame(frame, 1 + ZOOM_STEP * along),
  },
  { label: "higher", vary: drift(0, -1) },
  { label: "lower", vary: drift(0, 1) },
];

function varyPath(path: CameraPath, vary: VaryFrame): CameraPath {
  const origin = path[0].start;
  const total = pathSeconds(path);
  let elapsed = 0;
  function varyLeg(leg: CameraLeg): CameraLeg {
    const start = vary(leg.start, origin, elapsed / total);
    elapsed += leg.seconds;
    const end = vary(leg.end, origin, elapsed / total);
    return { start, end, seconds: leg.seconds };
  }
  const [first, ...rest] = path;
  return [varyLeg(first), ...rest.map(varyLeg)];
}

// Paths that differ from this one and from each other, skipping the ways
// the take has already been varied.
export function pathVariations(
  path: CameraPath,
  usedLabels: readonly string[],
): readonly { label: string; path: CameraPath }[] {
  const picked: { label: string; path: CameraPath }[] = [];
  for (const { label, vary } of VARIATIONS) {
    if (picked.length === VARIATION_COUNT) break;
    if (usedLabels.includes(label)) continue;
    const varied = varyPath(path, vary);
    const isNew = [path, ...picked.map((other) => other.path)].every(
      (other) => !isSamePath(other, varied),
    );
    if (isNew) picked.push({ label, path: varied });
  }
  return picked;
}
