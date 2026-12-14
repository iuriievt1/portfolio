import type { VideoCodec } from "mediabunny";

import { pathFrame, pathSeconds } from "@/domain/camera-path";
import type { RenderRequest, RenderedVideo } from "@/domain/generation";
import {
  VIDEO_FORMATS,
  VIDEO_FPS,
  videoSize,
  type VideoContainer,
} from "@/domain/video";

import { createCanvasContext, drawFrame } from "./frame-capture";
import { loadPhotoBitmap } from "./photo-loader";

// In order of preference: MP4 plays anywhere, WebM is for browsers that
// can't encode H.264.
const CONTAINER_CODECS: readonly {
  container: VideoContainer;
  codecs: VideoCodec[];
}[] = [
  { container: "mp4", codecs: ["avc"] },
  { container: "webm", codecs: ["vp9", "vp8"] },
];

// Films the camera's path over the photo one frame at a time, each stamped
// with its own moment, so the video runs at an even frame rate whatever the
// page or the tab is doing. Reports the share of frames encoded.
export async function encodeVideo(
  request: RenderRequest,
  signal: AbortSignal,
  onProgress: (progress: number) => void,
): Promise<RenderedVideo> {
  const media = await import("mediabunny");
  const { path, speed, photo, format, quality } = request;
  const { width, height } = videoSize(format, quality);
  const choice = await pickCodec((codecs) =>
    media.getFirstEncodableVideoCodec(codecs, {
      width,
      height,
      quality: media.QUALITY_HIGH,
      frameRate: VIDEO_FPS,
    }),
  );
  if (!choice) throw new Error("This browser can't encode video");

  const bitmap = await loadPhotoBitmap(photo, signal);
  const output = new media.Output({
    format:
      choice.container === "mp4"
        ? new media.Mp4OutputFormat()
        : new media.WebMOutputFormat(),
    target: new media.BufferTarget(),
  });
  try {
    const context = createCanvasContext(width, height);
    const source = new media.CanvasSource(context.canvas, {
      codec: choice.codec,
      quality: media.QUALITY_HIGH,
    });
    output.addVideoTrack(source, { frameRate: VIDEO_FPS });
    await output.start();
    const shot = { photo, bitmap, format: VIDEO_FORMATS[format] };
    const frameCount = Math.round(pathSeconds(path) * VIDEO_FPS);
    for (let index = 0; index < frameCount; index += 1) {
      signal.throwIfAborted();
      const time = index / VIDEO_FPS;
      drawFrame(context, shot, pathFrame(path, speed, time));
      await source.add(time, 1 / VIDEO_FPS);
      onProgress((index + 1) / frameCount);
    }
    await output.finalize();
    const { buffer } = output.target;
    if (!buffer) throw new Error("The video came out empty");
    return {
      blob: new Blob([buffer], { type: output.format.mimeType }),
      container: choice.container,
    };
  } catch (error) {
    if (output.state !== "finalized") await output.cancel();
    throw error;
  } finally {
    bitmap.close();
  }
}

async function pickCodec(
  firstEncodable: (codecs: VideoCodec[]) => Promise<VideoCodec | null>,
): Promise<{ container: VideoContainer; codec: VideoCodec } | null> {
  for (const { container, codecs } of CONTAINER_CODECS) {
    const codec = await firstEncodable(codecs);
    if (codec) return { container, codec };
  }
  return null;
}
