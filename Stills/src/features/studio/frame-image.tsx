import Image from "next/image";

import type { Frame } from "@/domain/camera";
import type { Photo } from "@/domain/photo";
import { cx } from "@/lib/cx";

import { percent } from "./percent";

type FrameImageProps = {
  photo: Photo;
  frame: Frame;
  sizes: string;
  alt?: string;
  // Eager for an image above the fold.
  loading?: "eager" | "lazy";
  className?: string;
};

// The shot as a frame sees it: the whole shot, scaled and shifted so the
// frame fills the box. The box has to have the shot's aspect ratio.
export function FrameImage({
  photo,
  frame,
  sizes,
  alt = "",
  loading,
  className,
}: FrameImageProps) {
  return (
    <div
      className={cx("absolute", className)}
      style={{
        left: percent(-frame.x / frame.size),
        top: percent(-frame.y / frame.size),
        width: percent(1 / frame.size),
        height: percent(1 / frame.size),
      }}
    >
      <Image
        src={photo.url}
        alt={alt}
        fill
        sizes={sizes}
        loading={loading}
        draggable={false}
        className="object-cover"
      />
    </div>
  );
}
