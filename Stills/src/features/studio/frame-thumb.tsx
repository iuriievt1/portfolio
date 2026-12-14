import { MIN_FRAME_SIZE, type Frame } from "@/domain/camera";
import type { Photo } from "@/domain/photo";
import type { VideoFormat } from "@/domain/video";

import { FrameImage } from "./frame-image";
import { fixedSizes } from "./stage";

// A 16:9 thumbnail's width. Its image is sized for the closest frame, so it
// stays sharp, and doesn't reload, however the frame is aimed.
const THUMB_WIDTH_PX = 92;
const THUMB_SIZES = fixedSizes(THUMB_WIDTH_PX, 1 / MIN_FRAME_SIZE);

type FrameThumbProps = {
  photo: Photo;
  format: VideoFormat;
  frame: Frame;
  label: string;
};

export function FrameThumb({ photo, format, frame, label }: FrameThumbProps) {
  return (
    <div
      className="relative h-13 flex-none overflow-hidden rounded-mini bg-backdrop shadow-sm"
      style={{ aspectRatio: `${format.width} / ${format.height}` }}
    >
      <FrameImage photo={photo} frame={frame} sizes={THUMB_SIZES} />
      <span className="absolute bottom-1 left-1.25 rounded-sm bg-ink/50 px-1.25 font-mono text-tiny text-white">
        {label}
      </span>
    </div>
  );
}
