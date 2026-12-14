import { ChevronsLeftRight } from "lucide-react";
import type { PointerEvent } from "react";

import { FULL_FRAME } from "@/domain/camera";
import type { Photo } from "@/domain/photo";
import { formatPercent } from "@/lib/format";
import { clamp } from "@/lib/math";

import { FrameImage } from "./frame-image";
import { percent } from "./percent";
import { stageSizes } from "./stage";

// One arrow key press moves the split this far.
const SPLIT_STEP = 0.05;

type BeforeAfterProps = {
  photo: Photo;
  // How much of the shot, from the left, shows the photo: 0 to 1.
  split: number;
  onSplitChange: (split: number) => void;
};

// The photo over the video, cut where the split is. Dragging anywhere on the
// shot moves the cut; the keys move it through a slider.
export function BeforeAfter({ photo, split, onSplitChange }: BeforeAfterProps) {
  function follow(event: PointerEvent<HTMLDivElement>): void {
    const bounds = event.currentTarget.getBoundingClientRect();
    onSplitChange(clamp((event.clientX - bounds.left) / bounds.width, 0, 1));
  }

  return (
    <>
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${percent(1 - split)} 0 0)` }}
      >
        <FrameImage
          photo={photo}
          frame={FULL_FRAME}
          sizes={stageSizes()}
          alt="Your photo"
        />
      </div>
      <div
        className="absolute inset-0 cursor-ew-resize touch-pan-y"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          follow(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            follow(event);
          }
        }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 -ml-px w-0.5 bg-white"
        style={{ left: percent(split) }}
      />
      <input
        type="range"
        min={0}
        max={1}
        step={SPLIT_STEP}
        value={split}
        aria-label="Split between your photo and the take"
        aria-valuetext={`${formatPercent(split)} photo`}
        onChange={(event) => onSplitChange(event.currentTarget.valueAsNumber)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 -mt-4.75 -ml-4.75 grid size-9.5 place-items-center rounded-full bg-white text-ink shadow-knob peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white"
        style={{ left: percent(split) }}
      >
        <ChevronsLeftRight size={16} />
      </span>
    </>
  );
}
