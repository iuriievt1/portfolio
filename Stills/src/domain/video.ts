import type { Frame, Point } from "./camera";

export type VideoFormatId = "16:9" | "9:16" | "1:1";

export type VideoFormat = {
  id: VideoFormatId;
  width: number;
  height: number;
};

export const VIDEO_FORMATS: Record<VideoFormatId, VideoFormat> = {
  "16:9": { id: "16:9", width: 16, height: 9 },
  "9:16": { id: "9:16", width: 9, height: 16 },
  "1:1": { id: "1:1", width: 1, height: 1 },
};

export const VIDEO_LENGTHS = [5, 10] as const;
export type VideoLength = (typeof VIDEO_LENGTHS)[number];

export type MotionSpeedId = "gentle" | "even" | "fast";

type MotionSpeed = {
  id: MotionSpeedId;
  label: string;
  // How far along its path the camera is at a moment of the clip, both from
  // 0 to 1.
  ease: (moment: number) => number;
};

const SPEEDS: Record<MotionSpeedId, MotionSpeed> = {
  // Eases in and out.
  gentle: {
    id: "gentle",
    label: "Gentle",
    ease: (moment) => (1 - Math.cos(Math.PI * moment)) / 2,
  },
  // Keeps one pace.
  even: { id: "even", label: "Even", ease: (moment) => moment },
  // Covers most of the path early, then settles.
  fast: { id: "fast", label: "Fast", ease: (moment) => 1 - (1 - moment) ** 3 },
};

export const MOTION_SPEEDS: readonly MotionSpeed[] = Object.values(SPEEDS);

export function easeMotion(speed: MotionSpeedId, moment: number): number {
  return SPEEDS[speed].ease(moment);
}

export type RenderQualityId = "draft" | "final";

type RenderQuality = {
  id: RenderQualityId;
  label: string;
  credits: number;
  seconds: number;
  // The video's shorter side in pixels: 480p or 1080p in any format.
  shortSide: number;
};

// Prices and render times are given for BASE_LENGTH seconds of video.
const BASE_LENGTH = 5;

export const RENDER_QUALITIES: Record<RenderQualityId, RenderQuality> = {
  draft: {
    id: "draft",
    label: "Draft",
    credits: 6,
    seconds: 15,
    shortSide: 480,
  },
  final: {
    id: "final",
    label: "Final",
    credits: 24,
    seconds: 60,
    shortSide: 1080,
  },
};

export const DRAFT_SAVING =
  RENDER_QUALITIES.final.credits / RENDER_QUALITIES.draft.credits;

// What rendering `length` seconds of video costs and how long it takes.
export function renderEstimate(
  quality: RenderQualityId,
  length: number,
): { credits: number; seconds: number } {
  const { credits, seconds } = RENDER_QUALITIES[quality];
  const units = length / BASE_LENGTH;
  return { credits: credits * units, seconds: seconds * units };
}

export const VIDEO_FPS = 30;

// Encoders want even sides.
function evenPixels(size: number): number {
  return Math.round(size / 2) * 2;
}

// The video's size in pixels: 854 × 480 for a 16:9 draft.
export function videoSize(
  format: VideoFormatId,
  quality: RenderQualityId,
): { width: number; height: number } {
  const { width, height } = VIDEO_FORMATS[format];
  const scale = RENDER_QUALITIES[quality].shortSide / Math.min(width, height);
  return {
    width: evenPixels(width * scale),
    height: evenPixels(height * scale),
  };
}

export type VideoContainer = "mp4" | "webm";

export const VIDEO_CONTAINERS: Record<
  VideoContainer,
  { label: string; extension: string }
> = {
  mp4: { label: "MP4", extension: "mp4" },
  webm: { label: "WebM", extension: "webm" },
};

// The part of the photo a format shows, in fractions of the photo.
export type Crop = {
  x: number;
  y: number;
  width: number;
  height: number;
};

const CROP_TOLERANCE = 0.005;

export function shotCrop(
  photo: { width: number; height: number },
  format: VideoFormat,
): Crop {
  const photoRatio = photo.width / photo.height;
  const shotRatio = format.width / format.height;
  if (photoRatio > shotRatio) {
    const width = shotRatio / photoRatio;
    return { x: (1 - width) / 2, y: 0, width, height: 1 };
  }
  const height = photoRatio / shotRatio;
  return { x: 0, y: (1 - height) / 2, width: 1, height };
}

export function isCropped(crop: Crop): boolean {
  return Math.min(crop.width, crop.height) < 1 - CROP_TOLERANCE;
}

// Turns a point on the photo into a point on the shot.
export function toShot(point: Point, crop: Crop): Point {
  return {
    x: (point.x - crop.x) / crop.width,
    y: (point.y - crop.y) / crop.height,
  };
}

// The part of the photo a frame of the shot shows, in the photo's pixels.
export function framePixels(
  photo: { width: number; height: number },
  format: VideoFormat,
  frame: Frame,
): { x: number; y: number; width: number; height: number } {
  const crop = shotCrop(photo, format);
  return {
    x: (crop.x + frame.x * crop.width) * photo.width,
    y: (crop.y + frame.y * crop.height) * photo.height,
    width: frame.size * crop.width * photo.width,
    height: frame.size * crop.height * photo.height,
  };
}

export function isInShot({ x, y }: Point): boolean {
  return x >= 0 && x <= 1 && y >= 0 && y <= 1;
}

export const DEFAULT_VIDEO_SETTINGS: {
  format: VideoFormatId;
  length: VideoLength;
  speed: MotionSpeedId;
  quality: RenderQualityId;
} = { format: "16:9", length: 5, speed: "gentle", quality: "draft" };
