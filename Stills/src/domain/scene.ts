import { appendClause } from "@/lib/text";

import type { Point } from "./camera";
import type { CameraMotionId } from "./camera-motion";

// The words either side of the camera move.
export type Sentence = {
  before: string;
  after: string;
};

// A label as the sentence marks it: its phrase and its number on the photo.
export type SentenceLabel = {
  phrase: string;
  number: number;
};

export type SceneLabel = {
  phrase: string;
  // Where it is, in fractions of the photo.
  point: Point;
};

export type Scene = {
  isPrepared: boolean;
  focus: Point;
  motion: CameraMotionId;
  sentence: Sentence;
  labels: readonly SceneLabel[];
  additions: readonly string[];
  keepStill: {
    kept: readonly string[];
    suggested: readonly string[];
  };
};

export function composePrompt(sentence: Sentence, camera: string): string {
  return `${sentence.before}${camera}${sentence.after}`;
}

export function isSameSentence(a: Sentence, b: Sentence): boolean {
  return a.before === b.before && a.after === b.after;
}

export function addClause(sentence: Sentence, clause: string): Sentence {
  return { ...sentence, after: appendClause(sentence.after, clause) };
}
