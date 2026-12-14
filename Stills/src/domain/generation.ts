import type { CameraMove } from "./camera-motion";
import { pathSeconds, type CameraPath } from "./camera-path";
import type { Photo } from "./photo";
import {
  renderEstimate,
  type MotionSpeedId,
  type RenderQualityId,
  type VideoContainer,
  type VideoFormatId,
} from "./video";

export type Still = {
  src: string;
  alt: string;
};

export type StillsRequest = {
  prompt: string;
  seed: number;
};

export type RenderRequest = {
  photo: Photo;
  prompt: string;
  keepStill: readonly string[];
  // The move the sentence names.
  move: CameraMove;
  // Where the camera actually goes, which an extension or a variation
  // changes.
  path: CameraPath;
  // Seconds an earlier take already rendered. An extension renders, and
  // charges, only what it adds.
  reusedSeconds: number;
  format: VideoFormatId;
  speed: MotionSpeedId;
  quality: RenderQualityId;
};

export type RenderedVideo = {
  blob: Blob;
  container: VideoContainer;
};

export function requestEstimate(request: RenderRequest): {
  credits: number;
  seconds: number;
} {
  return renderEstimate(
    request.quality,
    pathSeconds(request.path) - request.reusedSeconds,
  );
}

export type PromptCheck =
  { allowed: true } | { allowed: false; realPerson: string };

export interface GenerationProvider {
  checkPrompt(prompt: string): Promise<PromptCheck>;
  // Whether videos can be made for this browser at all.
  canRenderVideo(): boolean;
  makeStills(
    request: StillsRequest,
    signal: AbortSignal,
  ): Promise<readonly Still[]>;
  // Resolves with the video, reporting progress from 0 to 1 on the way.
  renderVideo(
    request: RenderRequest,
    signal: AbortSignal,
    onProgress: (progress: number) => void,
  ): Promise<RenderedVideo>;
}

export const STILLS_PER_BATCH = 4;
export const STILLS_BATCH_PRICE = 4;
