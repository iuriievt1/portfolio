import type { ComponentPropsWithRef, ReactNode, Ref } from "react";

import type { VideoFormat } from "@/domain/video";
import { cx } from "@/lib/cx";

// The stage's width beside the panel on a wide screen.
export const STAGE_WIDTH_PX = 880;

// `sizes` for an image on the stage, shown `zoom` times closer.
export function stageSizes(zoom = 1): string {
  return `(min-width: 64rem) ${Math.ceil(STAGE_WIDTH_PX * zoom)}px, ${Math.ceil(100 * zoom)}vw`;
}

// `sizes` for an image `width` pixels wide, shown `zoom` times closer.
export function fixedSizes(width: number, zoom = 1): string {
  return `${Math.ceil(width * zoom)}px`;
}

type StageProps = {
  ref?: Ref<HTMLDivElement>;
  className?: string;
  children: ReactNode;
};

export function Stage({ ref, className, children }: StageProps) {
  return (
    <div
      ref={ref}
      className={cx(
        "relative mx-4 mt-1.5 aspect-video overflow-hidden rounded-stage-sm bg-backdrop shadow-md select-none lg:m-0 lg:rounded-stage lg:shadow-lg",
        className,
      )}
    >
      {children}
    </div>
  );
}

// The largest box of the format's shape that fits in `box`.
export function fitShot(
  box: { width: number; height: number },
  format: VideoFormat,
): { width: number; height: number } {
  const ratio = format.width / format.height;
  return box.width / box.height > ratio
    ? { width: box.height * ratio, height: box.height }
    : { width: box.width, height: box.width / ratio };
}

type ShotProps = ComponentPropsWithRef<"div"> & {
  format: VideoFormat;
};

// The shot in its format, as tall as the box around it and centred in it.
export function Shot({ format, className, style, ...props }: ShotProps) {
  return (
    <div
      className={cx("relative mx-auto h-full overflow-hidden", className)}
      style={{ ...style, aspectRatio: `${format.width} / ${format.height}` }}
      {...props}
    />
  );
}
