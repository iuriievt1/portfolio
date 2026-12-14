import { PUBLIC_FIGURES } from "@/content/public-figures";
import {
  requestEstimate,
  type GenerationProvider,
  type PromptCheck,
  type RenderRequest,
  type RenderedVideo,
  type Still,
  type StillsRequest,
} from "@/domain/generation";
import { mentions } from "@/lib/text";
import { MILLISECONDS_PER_SECOND } from "@/lib/units";
import { wait } from "@/lib/wait";

import { matchStills } from "./still-matcher";
import { encodeVideo } from "./video-encoder";

const STILLS_DURATION_MS = 2400;
const RENDER_TICK_MS = 100;

export class SimulatedProvider implements GenerationProvider {
  async checkPrompt(prompt: string): Promise<PromptCheck> {
    const realPerson = PUBLIC_FIGURES.find((name) => mentions(prompt, name));
    return realPerson ? { allowed: false, realPerson } : { allowed: true };
  }

  // Takes are filmed right here, frame by frame, which needs WebCodecs.
  // Safari in Lockdown Mode, for one, goes without.
  canRenderVideo(): boolean {
    return "VideoEncoder" in window;
  }

  async makeStills(
    request: StillsRequest,
    signal: AbortSignal,
  ): Promise<readonly Still[]> {
    await wait(STILLS_DURATION_MS, signal);
    return matchStills(request);
  }

  // Films the camera's path over the photo, and takes as long as the
  // estimate shown on the button: progress is whichever lags behind.
  async renderVideo(
    request: RenderRequest,
    signal: AbortSignal,
    onProgress: (progress: number) => void,
  ): Promise<RenderedVideo> {
    const stop = new AbortController();
    const both = AbortSignal.any([signal, stop.signal]);
    const duration = requestEstimate(request).seconds * MILLISECONDS_PER_SECOND;
    const startedAt = performance.now();
    let filmed = 0;
    let timed = 0;
    try {
      const filming = encodeVideo(request, both, (progress) => {
        filmed = progress;
      });
      // A film that fails stops the clock too.
      filming.catch(() => stop.abort());
      while (timed < 1 || filmed < 1) {
        await wait(RENDER_TICK_MS, both);
        timed = Math.min(1, (performance.now() - startedAt) / duration);
        onProgress(Math.min(filmed, timed));
      }
      return await filming;
    } catch (error) {
      stop.abort();
      throw error;
    }
  }
}
