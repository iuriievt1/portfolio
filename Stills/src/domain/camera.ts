import { clamp, lerp } from "@/lib/math";

export type Point = {
  x: number;
  y: number;
};

// A frame is measured in fractions of the shot. Its width and its height are
// both `size`, so it always keeps the shot's aspect ratio.
export type Frame = {
  x: number;
  y: number;
  size: number;
};

export type FrameCorner =
  "top-left" | "top-right" | "bottom-left" | "bottom-right";

export const FRAME_CORNERS: readonly FrameCorner[] = [
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
];

export const FULL_FRAME: Frame = { x: 0, y: 0, size: 1 };
export const MIN_FRAME_SIZE = 0.25;

const SAME_FRAME_TOLERANCE = 1e-6;

export function isFrameCorner(value: string): value is FrameCorner {
  return FRAME_CORNERS.some((corner) => corner === value);
}

export function clampPoint({ x, y }: Point): Point {
  return { x: clamp(x, 0, 1), y: clamp(y, 0, 1) };
}

export function clampFrame({ x, y, size }: Frame): Frame {
  const fitted = clamp(size, MIN_FRAME_SIZE, 1);
  return {
    size: fitted,
    x: clamp(x, 0, 1 - fitted),
    y: clamp(y, 0, 1 - fitted),
  };
}

export function frameAround(center: Point, size: number): Frame {
  return clampFrame({ x: center.x - size / 2, y: center.y - size / 2, size });
}

export function frameCenter({ x, y, size }: Frame): Point {
  return { x: x + size / 2, y: y + size / 2 };
}

export function containsPoint({ x, y, size }: Frame, point: Point): boolean {
  return (
    point.x >= x && point.x <= x + size && point.y >= y && point.y <= y + size
  );
}

export function isSameFrame(a: Frame, b: Frame): boolean {
  return (
    Math.abs(a.x - b.x) < SAME_FRAME_TOLERANCE &&
    Math.abs(a.y - b.y) < SAME_FRAME_TOLERANCE &&
    Math.abs(a.size - b.size) < SAME_FRAME_TOLERANCE
  );
}

export function moveFrame(frame: Frame, by: Point): Frame {
  return clampFrame({ ...frame, x: frame.x + by.x, y: frame.y + by.y });
}

export function zoomFrame(frame: Frame, factor: number): Frame {
  return frameAround(frameCenter(frame), frame.size * factor);
}

// Drags one corner while the opposite corner stays put.
export function resizeFrame(
  frame: Frame,
  corner: FrameCorner,
  pointer: Point,
): Frame {
  const isLeft = corner.endsWith("left");
  const isTop = corner.startsWith("top");
  const anchor = {
    x: isLeft ? frame.x + frame.size : frame.x,
    y: isTop ? frame.y + frame.size : frame.y,
  };
  const reach = Math.max(
    isLeft ? anchor.x - pointer.x : pointer.x - anchor.x,
    isTop ? anchor.y - pointer.y : pointer.y - anchor.y,
  );
  const room = Math.min(
    isLeft ? anchor.x : 1 - anchor.x,
    isTop ? anchor.y : 1 - anchor.y,
  );
  const size = clamp(reach, MIN_FRAME_SIZE, room);
  return {
    size,
    x: isLeft ? anchor.x - size : anchor.x,
    y: isTop ? anchor.y - size : anchor.y,
  };
}

export function lerpFrame(from: Frame, to: Frame, progress: number): Frame {
  return {
    x: lerp(from.x, to.x, progress),
    y: lerp(from.y, to.y, progress),
    size: lerp(from.size, to.size, progress),
  };
}
