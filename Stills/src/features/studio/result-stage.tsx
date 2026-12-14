import { Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Glass } from "@/components/glass";
import { SegmentedControl } from "@/components/segmented-control";
import { takeSeconds, type DoneTake } from "@/domain/take";
import { VIDEO_FORMATS } from "@/domain/video";
import { useElementSize } from "@/hooks/use-element-size";
import { useFullscreen } from "@/hooks/use-fullscreen";
import { useObjectUrl } from "@/hooks/use-object-url";
import { formatClock, formatCount } from "@/lib/format";
import { prefersReducedMotion } from "@/lib/motion";

import { BeforeAfter } from "./before-after";
import { PlayerBar, type PlaybackRate } from "./player-bar";
import { Shot, Stage, fitShot } from "./stage";

type StageView = "video" | "compare";

const VIEWS = [
  { value: "video", label: "Video" },
  { value: "compare", label: "Before / after" },
] as const;

// Where a split between the photo and the take starts.
const START_SPLIT = 0.5;

// A refused play leaves the player paused, which is what it shows.
function play(video: HTMLVideoElement): void {
  video.play().catch(() => undefined);
}

type ResultStageProps = {
  take: DoneTake;
  className?: string;
};

// The take's video, or the video cut against the photo it came from.
export function ResultStage({ take, className }: ResultStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageSize = useElementSize(stageRef);
  const fullscreen = useFullscreen(stageRef);
  const url = useObjectUrl(take.video.blob);
  const [view, setView] = useState<StageView>("video");
  const [split, setSplit] = useState(START_SPLIT);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [loop, setLoop] = useState(true);
  const [rate, setRate] = useState<PlaybackRate>(1);
  const format = VIDEO_FORMATS[take.request.format];
  const duration = takeSeconds(take);
  const takeName = `Take ${formatCount(take.number)}`;

  // The video plays on its own, unless motion is better kept still.
  useEffect(() => {
    const video = videoRef.current;
    if (url && video && !prefersReducedMotion()) play(video);
  }, [url]);

  // The clock follows every frame while the video plays.
  useEffect(() => {
    const video = videoRef.current;
    if (!isPlaying || !video) return;
    let frame = requestAnimationFrame(function follow() {
      setTime(video.currentTime);
      frame = requestAnimationFrame(follow);
    });
    return () => cancelAnimationFrame(frame);
  }, [isPlaying]);

  function togglePlay(): void {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) play(video);
    else video.pause();
  }

  function seek(to: number): void {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = to;
    setTime(to);
  }

  function changeRate(next: PlaybackRate): void {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = next;
    setRate(next);
  }

  return (
    <Stage ref={stageRef} className={className}>
      <div className="flex size-full items-center justify-center">
        <Shot
          format={format}
          style={stageSize ? fitShot(stageSize, format) : undefined}
          className="flex-none"
        >
          <video
            ref={videoRef}
            src={url ?? undefined}
            aria-label={takeName}
            muted
            playsInline
            loop={loop}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
            className="absolute inset-0 size-full object-cover"
          />
          {view === "compare" && (
            <BeforeAfter
              photo={take.request.photo}
              split={split}
              onSplitChange={setSplit}
            />
          )}
        </Shot>
      </div>
      <div className="absolute inset-x-3.5 top-3.5 flex items-start justify-between gap-2">
        <SegmentedControl
          tone="glass"
          label="View"
          options={VIEWS}
          value={view}
          onChange={setView}
        />
        {fullscreen.isAvailable && (
          <button
            type="button"
            onClick={fullscreen.toggle}
            className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Glass>
              {fullscreen.isActive ? (
                <Minimize2 aria-hidden size={14} />
              ) : (
                <Maximize2 aria-hidden size={14} />
              )}
              {fullscreen.isActive ? "Exit full screen" : "Full screen"}
            </Glass>
          </button>
        )}
      </div>
      {view === "compare" && (
        <>
          <Glass className="pointer-events-none absolute top-15.5 left-3.5">
            Your photo
          </Glass>
          <Glass className="pointer-events-none absolute top-15.5 right-3.5">
            {takeName} ·{" "}
            <span className="font-mono">
              {formatClock(Math.min(time, duration))}
            </span>
          </Glass>
        </>
      )}
      <PlayerBar
        isPlaying={isPlaying}
        time={time}
        duration={duration}
        loop={loop}
        rate={rate}
        onTogglePlay={togglePlay}
        onSeek={seek}
        onLoopChange={setLoop}
        onRateChange={changeRate}
        className="absolute inset-x-3.5 bottom-3.5"
      />
    </Stage>
  );
}
