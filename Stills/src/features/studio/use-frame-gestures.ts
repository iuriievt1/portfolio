import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from "react";

import {
  containsPoint,
  isFrameCorner,
  moveFrame,
  resizeFrame,
  zoomFrame,
  type Frame,
  type FrameCorner,
  type Point,
} from "@/domain/camera";

const WHEEL_ZOOM_RATE = 0.002;
const WHEEL_LINE_HEIGHT = 16;

type Drag = {
  pointerId: number;
  corner: FrameCorner | null;
  origin: Point;
  frame: Frame;
  bounds: DOMRect;
};

function pointIn(bounds: DOMRect, event: { clientX: number; clientY: number }) {
  return {
    x: (event.clientX - bounds.left) / bounds.width,
    y: (event.clientY - bounds.top) / bounds.height,
  };
}

function cornerOf(target: EventTarget): FrameCorner | null {
  if (!(target instanceof Element)) return null;
  const corner = target.closest<HTMLElement>("[data-corner]")?.dataset.corner;
  return corner && isFrameCorner(corner) ? corner : null;
}

// Pointer and wheel handling for the end frame. The handlers go on the shot,
// so a drag can start anywhere on the frame, pins included, and the wheel
// zooms wherever the pointer is over the photo.
export function useFrameGestures(
  shotRef: RefObject<HTMLElement | null>,
  frame: Frame,
  onChange: (frame: Frame) => void,
) {
  const drag = useRef<Drag | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const zoomBy = useEffectEvent((event: WheelEvent) => {
    event.preventDefault();
    const delta =
      event.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? event.deltaY * WHEEL_LINE_HEIGHT
        : event.deltaY;
    onChange(zoomFrame(frame, Math.exp(delta * WHEEL_ZOOM_RATE)));
  });

  useEffect(() => {
    const shot = shotRef.current;
    if (!shot) return;
    const controller = new AbortController();
    shot.addEventListener("wheel", (event) => zoomBy(event), {
      passive: false,
      signal: controller.signal,
    });
    return () => controller.abort();
  }, [shotRef]);

  function onPointerDown(event: PointerEvent<HTMLElement>): void {
    if (event.button !== 0) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const origin = pointIn(bounds, event);
    const corner = cornerOf(event.target);
    if (!corner && !containsPoint(frame, origin)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      pointerId: event.pointerId,
      corner,
      origin,
      frame,
      bounds,
    };
    setIsDragging(true);
  }

  function onPointerMove(event: PointerEvent<HTMLElement>): void {
    const current = drag.current;
    if (current?.pointerId !== event.pointerId) return;
    const point = pointIn(current.bounds, event);
    onChange(
      current.corner
        ? resizeFrame(current.frame, current.corner, point)
        : moveFrame(current.frame, {
            x: point.x - current.origin.x,
            y: point.y - current.origin.y,
          }),
    );
  }

  function onPointerEnd(event: PointerEvent<HTMLElement>): void {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    setIsDragging(false);
  }

  return {
    isDragging,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
    },
  };
}
