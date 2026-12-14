import { ChevronDown } from "lucide-react";
import type { ChangeEvent } from "react";

import type { Frame } from "@/domain/camera";
import {
  CAMERA_MOTIONS,
  isCameraMotionId,
  movePhrase,
  type CameraMotionId,
  type CameraMove,
} from "@/domain/camera-motion";

const CUSTOM_VALUE = "custom";
// The start frame and end frame drawn into a 20 × 12 box on a 22 × 14 grid.
const MINI_INSET = 1;
const MINI_WIDTH = 20;
const MINI_HEIGHT = 12;

function miniRect({ x, y, size }: Frame) {
  return {
    x: MINI_INSET + x * MINI_WIDTH,
    y: MINI_INSET + y * MINI_HEIGHT,
    width: size * MINI_WIDTH,
    height: size * MINI_HEIGHT,
  };
}

type CameraChipProps = {
  move: CameraMove;
  // Without it the chip only shows the move.
  onPick?: (motion: CameraMotionId) => void;
};

export function CameraChip({ move, onPick }: CameraChipProps) {
  const phrase = movePhrase(move);

  function handleChange(event: ChangeEvent<HTMLSelectElement>): void {
    const { value } = event.currentTarget;
    if (isCameraMotionId(value)) onPick?.(value);
  }

  return (
    <span className="relative -top-1 inline-flex items-center gap-1.5 rounded-lg bg-ink py-0.75 pr-1.75 pl-1.5 font-sans text-note font-medium tracking-normal text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent lg:py-1 lg:pr-2 lg:pl-1.75 lg:text-body">
      <svg viewBox="0 0 22 14" aria-hidden className="h-3.5 w-5.5 flex-none">
        <rect
          {...miniRect(move.start)}
          rx={2}
          className="fill-none stroke-white/50"
          strokeWidth={1.5}
        />
        <rect
          {...miniRect(move.end)}
          rx={1}
          className="fill-accent/30 stroke-accent"
          strokeWidth={1.75}
        />
      </svg>
      {phrase}
      {onPick && (
        <>
          <ChevronDown aria-hidden size={13} className="text-white/60" />
          <select
            aria-label="Camera move"
            value={move.motion ?? CUSTOM_VALUE}
            onChange={handleChange}
            className="absolute inset-0 cursor-pointer opacity-0"
          >
            {CAMERA_MOTIONS.map((motion) => (
              <option key={motion.id} value={motion.id}>
                {motion.phrase}
              </option>
            ))}
            {!move.motion && (
              <option value={CUSTOM_VALUE} hidden>
                {phrase}
              </option>
            )}
          </select>
        </>
      )}
    </span>
  );
}
