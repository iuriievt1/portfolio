import type { ReactNode } from "react";

import type { CameraMotionId } from "@/domain/camera-motion";

// Drawn on a 64 × 40 grid. The accent parts light up when the card's radio is
// checked, through the card's `group`.
const OUTLINE = "fill-white stroke-ink-4";
const ACCENT =
  "fill-none stroke-ink-2 group-has-checked:fill-accent-soft group-has-checked:stroke-accent";
const GUIDE = "fill-none stroke-ink-4";
const ARROW = "fill-none stroke-ink-2 group-has-checked:stroke-accent";

const OUTLINE_WIDTH = 1.5;
const ACCENT_WIDTH = 1.75;
const GUIDE_WIDTH = 1.25;
const ACCENT_DASH = "4 3";
const GUIDE_DASH = "2 2.5";

function Arrow({ d }: { d: string }) {
  return (
    <path
      d={d}
      className={ARROW}
      strokeWidth={ACCENT_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

function Guide({ d }: { d: string }) {
  return (
    <path
      d={d}
      className={GUIDE}
      strokeWidth={GUIDE_WIDTH}
      strokeDasharray={GUIDE_DASH}
    />
  );
}

const DIAGRAMS: Record<CameraMotionId, ReactNode> = {
  "push-in": (
    <>
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="37"
        rx="4"
        className={OUTLINE}
        strokeWidth={OUTLINE_WIDTH}
      />
      <Guide d="M5 5 L20 12 M59 5 L44 12 M5 35 L20 28 M59 35 L44 28" />
      <rect
        x="21"
        y="12.5"
        width="22"
        height="15"
        rx="2"
        className={ACCENT}
        strokeWidth={ACCENT_WIDTH}
      />
    </>
  ),
  "pull-out": (
    <>
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="37"
        rx="4"
        className={ACCENT}
        strokeWidth={ACCENT_WIDTH}
        strokeDasharray={ACCENT_DASH}
      />
      <Guide d="M20 12 L6 5 M44 12 L58 5 M20 28 L6 35 M44 28 L58 35" />
      <rect
        x="21"
        y="12.5"
        width="22"
        height="15"
        rx="2"
        className={OUTLINE}
        strokeWidth={OUTLINE_WIDTH}
      />
    </>
  ),
  orbit: (
    <>
      <ellipse
        cx="32"
        cy="27"
        rx="28"
        ry="9"
        className={GUIDE}
        strokeWidth={GUIDE_WIDTH}
        strokeDasharray={GUIDE_DASH}
      />
      <rect
        x="27"
        y="6"
        width="10"
        height="20"
        rx="2"
        className={OUTLINE}
        strokeWidth={OUTLINE_WIDTH}
      />
      <Arrow d="M12 33.5 Q 20 36 30 36" />
      <Arrow d="M26 33 L30 36 L26 39" />
      <circle
        cx="8"
        cy="31"
        r="3"
        className={ACCENT}
        strokeWidth={ACCENT_WIDTH}
      />
    </>
  ),
  "crane-up": (
    <>
      <rect
        x="12"
        y="15"
        width="40"
        height="23"
        rx="3"
        className={OUTLINE}
        strokeWidth={OUTLINE_WIDTH}
      />
      <rect
        x="12"
        y="2"
        width="40"
        height="23"
        rx="3"
        className={ACCENT}
        strokeWidth={ACCENT_WIDTH}
        strokeDasharray={ACCENT_DASH}
      />
      <Arrow d="M32 31 V 9 M27 14 L32 9 L37 14" />
    </>
  ),
  pan: (
    <>
      <rect
        x="2"
        y="8"
        width="36"
        height="24"
        rx="3"
        className={OUTLINE}
        strokeWidth={OUTLINE_WIDTH}
      />
      <rect
        x="26"
        y="8"
        width="36"
        height="24"
        rx="3"
        className={ACCENT}
        strokeWidth={ACCENT_WIDTH}
        strokeDasharray={ACCENT_DASH}
      />
      <Arrow d="M12 20 H 50 M45 15 L50 20 L45 25" />
    </>
  ),
  handheld: (
    <>
      <rect
        x="5"
        y="6"
        width="52"
        height="28"
        rx="3"
        className={OUTLINE}
        strokeWidth={OUTLINE_WIDTH}
      />
      <rect
        x="8"
        y="5"
        width="52"
        height="28"
        rx="3"
        transform="rotate(-4 34 19)"
        className={ACCENT}
        strokeWidth={ACCENT_WIDTH}
        strokeDasharray={ACCENT_DASH}
      />
      <Arrow d="M22 20 q 3 -4 6 0 t 6 0 t 6 0" />
    </>
  ),
  static: (
    <>
      <rect
        x="5"
        y="5"
        width="54"
        height="30"
        rx="3"
        className={ACCENT}
        strokeWidth={ACCENT_WIDTH}
      />
      <Arrow d="M32 14 V 26 M26 20 H 38" />
    </>
  ),
};

type MotionDiagramProps = {
  motion: CameraMotionId;
  className?: string;
};

export function MotionDiagram({ motion, className }: MotionDiagramProps) {
  return (
    <svg viewBox="0 0 64 40" aria-hidden className={className}>
      {DIAGRAMS[motion]}
    </svg>
  );
}
