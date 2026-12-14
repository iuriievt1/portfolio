import {
  PHOTO_FORMATS,
  PHOTO_MAX_BYTES,
  type PhotoProblem,
} from "@/domain/photo";
import { formatAlternatives, formatMegabytes } from "@/lib/format";

// "JPG, PNG or HEIC up to 20 MB"
export const PHOTO_RULES = `${formatAlternatives(PHOTO_FORMATS.map(({ label }) => label))} up to ${formatMegabytes(PHOTO_MAX_BYTES)}`;

// Whether the rules above tell how to get past the problem.
export function breaksPhotoRules(problem: PhotoProblem): boolean {
  return problem.kind !== "unreadable";
}

export function describePhotoProblem(problem: PhotoProblem): string {
  switch (problem.kind) {
    case "format":
      return "That format isn't supported";
    case "size":
      return `That photo is ${formatMegabytes(problem.bytes)}`;
    case "unreadable":
      return "That photo couldn't be opened";
  }
}
