import { useId } from "react";

import { SegmentedControl } from "@/components/segmented-control";
import {
  describeMove,
  moveLabel,
  type CameraMove,
} from "@/domain/camera-motion";
import type { Photo } from "@/domain/photo";
import {
  MOTION_SPEEDS,
  type MotionSpeedId,
  type VideoFormat,
  type VideoLength,
} from "@/domain/video";
import { cx } from "@/lib/cx";
import { formatSeconds } from "@/lib/format";

import { FrameThumb } from "./frame-thumb";

const SPEED_OPTIONS = MOTION_SPEEDS.map(({ id, label }) => ({
  value: id,
  label,
}));

const TICKS = ["left-0", "left-1/4", "left-1/2", "left-3/4", "left-full"];

type MotionTimelineProps = {
  photo: Photo;
  format: VideoFormat;
  move: CameraMove;
  length: VideoLength;
  speed: MotionSpeedId;
  onSpeedChange: (speed: MotionSpeedId) => void;
  className?: string;
};

export function MotionTimeline({
  photo,
  format,
  move,
  length,
  speed,
  onSpeedChange,
  className,
}: MotionTimelineProps) {
  const speedLabelId = useId();
  const detail = describeMove(move);

  return (
    <div className={cx("mt-7 flex items-center gap-3.5", className)}>
      <FrameThumb
        photo={photo}
        format={format}
        frame={move.start}
        label={formatSeconds(0)}
      />
      <div className="relative h-13 min-w-0 flex-1">
        <p className="absolute top-0.5 left-1/2 -translate-x-1/2 text-small whitespace-nowrap text-ink-2">
          <b className="font-medium text-ink">{moveLabel(move)}</b>
          {detail && ` · ${detail}`}
        </p>
        <span
          aria-hidden
          className="absolute inset-x-0 top-7.5 h-0.5 rounded-full bg-linear-to-r from-ink-4 to-accent"
        />
        {TICKS.map((position, index) => (
          <span
            key={position}
            aria-hidden
            className={cx(
              "absolute top-6.75 size-2 -translate-x-1 rounded-full border-stroke bg-canvas",
              position,
              index === TICKS.length - 1 ? "border-accent" : "border-ink-4",
            )}
          />
        ))}
      </div>
      <FrameThumb
        photo={photo}
        format={format}
        frame={move.end}
        label={formatSeconds(length)}
      />
      <div className="flex flex-none items-center gap-2.5 text-small text-ink-3">
        <span id={speedLabelId}>Speed</span>
        <SegmentedControl
          labelledBy={speedLabelId}
          options={SPEED_OPTIONS}
          value={speed}
          onChange={onSpeedChange}
        />
      </div>
    </div>
  );
}
