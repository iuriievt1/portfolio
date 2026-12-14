import { fileStem } from "@/lib/text";

import type { Frame } from "./camera";
import { moveLabel } from "./camera-motion";
import { pathFrame, pathSeconds } from "./camera-path";
import type { RenderRequest, RenderedVideo } from "./generation";
import type { Photo } from "./photo";
import type { Sentence, SentenceLabel } from "./scene";

type TakeBase = {
  id: number;
  // Counts the takes of one photo: Take 1, Take 2…
  number: number;
  request: RenderRequest;
  sentence: Sentence;
  labels: readonly SentenceLabel[];
  // How the take's camera differs from the move the sentence names,
  // from the take it was made from on: "slower", "extended".
  variants: readonly string[];
  credits: number;
  seconds: number;
  progress: number;
};

export type Take = TakeBase &
  (
    | { status: "queued" | "developing" | "failed" }
    | { status: "done"; video: RenderedVideo; finishedAt: number }
  );

export type DoneTake = Extract<Take, { status: "done" }>;
export type PendingTake = Exclude<Take, DoneTake>;

// What a take is made from, before it is charged and queued.
export type TakeDraft = Pick<
  Take,
  "request" | "sentence" | "labels" | "variants"
>;

// Frames shown while a take develops, from the first moment to the last.
export const TAKE_FRAME_COUNT = 8;

// Where each frame sits in the clip, from 0 to 1.
export const FRAME_MOMENTS: readonly number[] = Array.from(
  { length: TAKE_FRAME_COUNT },
  (_, index) => index / (TAKE_FRAME_COUNT - 1),
);

export function isUnfinished({ status }: Take): boolean {
  return status === "queued" || status === "developing";
}

// "Push in · slower"
export function takeLabel({ request, variants }: Take): string {
  return [moveLabel(request.move), ...variants].join(" · ");
}

export function takeSeconds({ request }: Take): number {
  return pathSeconds(request.path);
}

// The shot at a moment of the clip, from 0 to 1.
export function takeFrame(
  { path, speed }: RenderRequest,
  moment: number,
): Frame {
  return pathFrame(path, speed, moment * pathSeconds(path));
}

// A frame is ready once rendering has passed its moment.
export function readyFrames({ status, progress }: PendingTake): number {
  if (status === "queued") return 0;
  return Math.floor(progress * (TAKE_FRAME_COUNT - 1)) + 1;
}

export function secondsLeft({ progress, seconds }: Take): number {
  return (1 - progress) * seconds;
}

// How long until a queued take starts, counting the takes ahead of it.
export function secondsUntilStart(takes: readonly Take[], take: Take): number {
  let total = 0;
  for (const other of takes) {
    if (other.id === take.id) break;
    if (other.status === "developing") total += secondsLeft(other);
    if (other.status === "queued") total += other.seconds;
  }
  return total;
}

// The take to show: the one developing, else the next in line, else the
// latest to finish.
export function focusTake(takes: readonly Take[]): Take | undefined {
  return (
    takes.find(({ status }) => status === "developing") ??
    takes.find(({ status }) => status === "queued") ??
    takes.findLast(({ status }) => status === "done" || status === "failed")
  );
}

export function isTakeOf(take: Take, photo: Photo): boolean {
  return take.request.photo.url === photo.url;
}

export function nextTakeNumber(takes: readonly Take[], photo: Photo): number {
  return (
    takes
      .filter((take) => isTakeOf(take, photo))
      .reduce((highest, take) => Math.max(highest, take.number), 0) + 1
  );
}

// "lighthouse-take-3.mp4", from the photo's name and an ending.
export function takeFileName(
  { request, number }: Take,
  ending: string,
): string {
  return `${fileStem(request.photo.name)}-take-${number}${ending}`;
}
