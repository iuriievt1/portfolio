import { formatFactor } from "@/lib/format";

import {
  FULL_FRAME,
  clampFrame,
  frameAround,
  frameCenter,
  type Frame,
  type Point,
} from "./camera";

export type CameraMotionId =
  "push-in" | "pull-out" | "orbit" | "crane-up" | "pan" | "handheld" | "static";

export type CameraMotion = {
  id: CameraMotionId;
  label: string;
  phrase: string;
  // Said of the move when its frames alone show no change.
  note?: string;
  frames: (focus: Point) => { start: Frame; end: Frame };
};

export type CameraMove = {
  // null once the end frame has been aimed by hand.
  motion: CameraMotionId | null;
  start: Frame;
  end: Frame;
};

const CLOSE_SIZE = 0.44;
const WIDE_SIZE = 0.8;
const NEAR_SIZE = 0.9;
const ORBIT_SWAY = 0.08;
const ZOOM_THRESHOLD = 1.05;
const DRIFT_THRESHOLD = 0.03;
const CUSTOM_LABEL = "Custom";

const MOTIONS: Record<CameraMotionId, CameraMotion> = {
  "push-in": {
    id: "push-in",
    label: "Push in",
    phrase: "pushes in",
    frames: (focus) => ({
      start: FULL_FRAME,
      end: frameAround(focus, CLOSE_SIZE),
    }),
  },
  "pull-out": {
    id: "pull-out",
    label: "Pull out",
    phrase: "pulls out",
    frames: (focus) => ({
      start: frameAround(focus, CLOSE_SIZE),
      end: FULL_FRAME,
    }),
  },
  orbit: {
    id: "orbit",
    label: "Orbit",
    phrase: "orbits",
    frames: (focus) => ({
      start: frameAround({ x: focus.x - ORBIT_SWAY, y: focus.y }, WIDE_SIZE),
      end: frameAround({ x: focus.x + ORBIT_SWAY, y: focus.y }, WIDE_SIZE),
    }),
  },
  "crane-up": {
    id: "crane-up",
    label: "Crane up",
    phrase: "cranes up",
    frames: (focus) => ({
      start: clampFrame({
        x: focus.x - WIDE_SIZE / 2,
        y: 1 - WIDE_SIZE,
        size: WIDE_SIZE,
      }),
      end: clampFrame({ x: focus.x - WIDE_SIZE / 2, y: 0, size: WIDE_SIZE }),
    }),
  },
  pan: {
    id: "pan",
    label: "Pan",
    phrase: "pans",
    frames: (focus) => ({
      start: clampFrame({ x: 0, y: focus.y - WIDE_SIZE / 2, size: WIDE_SIZE }),
      end: clampFrame({
        x: 1 - WIDE_SIZE,
        y: focus.y - WIDE_SIZE / 2,
        size: WIDE_SIZE,
      }),
    }),
  },
  handheld: {
    id: "handheld",
    label: "Handheld",
    phrase: "drifts handheld",
    note: "a little shake",
    frames: (focus) => {
      const frame = frameAround(focus, NEAR_SIZE);
      return { start: frame, end: frame };
    },
  },
  static: {
    id: "static",
    label: "Static",
    phrase: "holds still",
    note: "locked off",
    frames: () => ({ start: FULL_FRAME, end: FULL_FRAME }),
  },
};

export const CAMERA_MOTIONS: readonly CameraMotion[] = Object.values(MOTIONS);

export function isCameraMotionId(value: string): value is CameraMotionId {
  return Object.hasOwn(MOTIONS, value);
}

export function motionMove(id: CameraMotionId, focus: Point): CameraMove {
  return { motion: id, ...MOTIONS[id].frames(focus) };
}

function zoomOf({ start, end }: CameraMove): number {
  return start.size / end.size;
}

function driftOf({ start, end }: CameraMove): Point {
  const from = frameCenter(start);
  const to = frameCenter(end);
  return { x: to.x - from.x, y: to.y - from.y };
}

export function describeZoom(move: CameraMove): string {
  const zoom = zoomOf(move);
  if (zoom >= ZOOM_THRESHOLD) return `${formatFactor(zoom)} closer`;
  if (1 / zoom >= ZOOM_THRESHOLD) return `${formatFactor(1 / zoom)} wider`;
  return "";
}

function describeDrift(move: CameraMove): string {
  const drift = driftOf(move);
  const directions = [
    drift.y <= -DRIFT_THRESHOLD && "up",
    drift.y >= DRIFT_THRESHOLD && "down",
    drift.x <= -DRIFT_THRESHOLD && "left",
    drift.x >= DRIFT_THRESHOLD && "right",
  ].filter(Boolean);
  return directions.length > 0 ? `drifting ${directions.join(" and ")}` : "";
}

export function moveLabel(move: CameraMove): string {
  return move.motion ? MOTIONS[move.motion].label : CUSTOM_LABEL;
}

// "2.3× closer, drifting up"
export function describeMove(move: CameraMove): string {
  const change = [describeZoom(move), describeDrift(move)]
    .filter(Boolean)
    .join(", ");
  return change || (move.motion ? (MOTIONS[move.motion].note ?? "") : "");
}

// What the camera does, as the sentence says it: "pushes in".
export function movePhrase(move: CameraMove): string {
  if (move.motion) return MOTIONS[move.motion].phrase;
  const zoom = zoomOf(move);
  if (zoom >= ZOOM_THRESHOLD) return MOTIONS["push-in"].phrase;
  if (1 / zoom >= ZOOM_THRESHOLD) return MOTIONS["pull-out"].phrase;
  const drift = driftOf(move);
  if (Math.abs(drift.y) >= Math.max(Math.abs(drift.x), DRIFT_THRESHOLD)) {
    return drift.y < 0 ? MOTIONS["crane-up"].phrase : "cranes down";
  }
  if (Math.abs(drift.x) >= DRIFT_THRESHOLD) {
    return drift.x < 0 ? "pans left" : "pans right";
  }
  return MOTIONS.static.phrase;
}
