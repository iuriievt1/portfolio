import { Gauge, Pause, Play, Repeat } from "lucide-react";

import { cx } from "@/lib/cx";
import { formatClock, formatFactor } from "@/lib/format";

import { percent } from "./percent";

// Playback speeds in the order the speed button steps through them.
const PLAYBACK_RATES = [1, 0.5, 2] as const;
export type PlaybackRate = (typeof PLAYBACK_RATES)[number];

function nextRate(rate: PlaybackRate): PlaybackRate {
  const at = PLAYBACK_RATES.indexOf(rate);
  return PLAYBACK_RATES[(at + 1) % PLAYBACK_RATES.length] ?? rate;
}

type PlayerBarProps = {
  isPlaying: boolean;
  time: number;
  duration: number;
  loop: boolean;
  rate: PlaybackRate;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onLoopChange: (loop: boolean) => void;
  onRateChange: (rate: PlaybackRate) => void;
  className?: string;
};

export function PlayerBar({
  isPlaying,
  time,
  duration,
  loop,
  rate,
  onTogglePlay,
  onSeek,
  onLoopChange,
  onRateChange,
  className,
}: PlayerBarProps) {
  const shownTime = Math.min(time, duration);

  return (
    <div
      className={cx(
        "flex h-12 items-center gap-2.5 rounded-thumb bg-glass px-3 text-white backdrop-blur-md lg:gap-3.5 lg:px-4",
        className,
      )}
    >
      <button
        type="button"
        aria-label={isPlaying ? "Pause" : "Play"}
        onClick={onTogglePlay}
        className="grid size-7.5 flex-none place-items-center rounded-full bg-white text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {isPlaying ? (
          <Pause aria-hidden size={14} fill="currentColor" />
        ) : (
          <Play aria-hidden size={14} fill="currentColor" />
        )}
      </button>
      <input
        type="range"
        min={0}
        max={duration}
        step="any"
        value={shownTime}
        aria-label="Seek"
        aria-valuetext={`${formatClock(shownTime)} of ${formatClock(duration)}`}
        onChange={(event) => onSeek(event.currentTarget.valueAsNumber)}
        className="scrubber min-w-0 flex-1"
        style={{ backgroundSize: `${percent(shownTime / duration)} 100%` }}
      />
      <span className="font-mono text-small whitespace-nowrap">
        {formatClock(shownTime)}{" "}
        <span className="text-white/55 max-sm:hidden">
          / {formatClock(duration)}
        </span>
      </span>
      <button
        type="button"
        aria-label="Loop"
        aria-pressed={loop}
        onClick={() => onLoopChange(!loop)}
        className={cx(
          "grid size-7 flex-none place-items-center rounded-lg focus-visible:outline-2 focus-visible:outline-white",
          loop ? "text-white" : "text-white/45",
        )}
      >
        <Repeat aria-hidden />
      </button>
      <button
        type="button"
        aria-label={`Playback speed ${formatFactor(rate)}`}
        onClick={() => onRateChange(nextRate(rate))}
        className="flex h-7 flex-none items-center gap-1 rounded-lg font-mono text-small text-white/85 focus-visible:outline-2 focus-visible:outline-white"
      >
        <Gauge aria-hidden />
        {formatFactor(rate)}
      </button>
    </div>
  );
}
