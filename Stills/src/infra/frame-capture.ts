import type { Frame } from "@/domain/camera";
import type { Photo } from "@/domain/photo";
import { framePixels, type VideoFormat } from "@/domain/video";

import { JPEG_QUALITY, loadPhotoBitmap } from "./photo-loader";

type FrameShot = {
  photo: Photo;
  bitmap: ImageBitmap;
  format: VideoFormat;
};

// Draws the part of the photo a frame shows over the whole canvas.
export function drawFrame(
  context: CanvasRenderingContext2D,
  { photo, bitmap, format }: FrameShot,
  frame: Frame,
): void {
  const source = framePixels(photo, format, frame);
  const { width, height } = context.canvas;
  context.drawImage(
    bitmap,
    source.x,
    source.y,
    source.width,
    source.height,
    0,
    0,
    width,
    height,
  );
}

export function createCanvasContext(
  width: number,
  height: number,
): CanvasRenderingContext2D {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("This browser can't draw on a canvas");
  context.imageSmoothingQuality = "high";
  return context;
}

// A frame as a JPEG photo, at the photo's own resolution.
export async function captureFrame(
  photo: Photo,
  format: VideoFormat,
  frame: Frame,
  name: string,
): Promise<File> {
  const bitmap = await loadPhotoBitmap(photo);
  try {
    const source = framePixels(photo, format, frame);
    const context = createCanvasContext(
      Math.round(source.width),
      Math.round(source.height),
    );
    drawFrame(context, { photo, bitmap, format }, frame);
    const blob = await new Promise<Blob>((resolve, reject) =>
      context.canvas.toBlob(
        (jpeg) =>
          jpeg
            ? resolve(jpeg)
            : reject(new Error("The frame couldn't be saved")),
        "image/jpeg",
        JPEG_QUALITY,
      ),
    );
    return new File([blob], name, { type: blob.type });
  } finally {
    bitmap.close();
  }
}
