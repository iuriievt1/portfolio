import {
  EXTENSION_SECONDS,
  extendPath,
  pathSeconds,
  pathVariations,
} from "./camera-path";
import type { DoneTake, TakeDraft } from "./take";

const EXTENDED = "extended";

function retake(take: DoneTake): TakeDraft {
  const { request, sentence, labels, variants } = take;
  return {
    request: { ...request, reusedSeconds: 0 },
    sentence,
    labels,
    variants,
  };
}

// The same camera at full quality.
export function finalDraft(take: DoneTake): TakeDraft {
  const draft = retake(take);
  return { ...draft, request: { ...draft.request, quality: "final" } };
}

// The take and EXTENSION_SECONDS more, charged for the seconds it adds.
export function extensionDraft(take: DoneTake): TakeDraft {
  const { path } = take.request;
  const draft = retake(take);
  return {
    ...draft,
    request: {
      ...draft.request,
      path: extendPath(path, EXTENSION_SECONDS),
      reusedSeconds: pathSeconds(path),
    },
    variants: take.variants.includes(EXTENDED)
      ? take.variants
      : [...take.variants, EXTENDED],
  };
}

// The same prompt with the camera varied a few ways, each with what sets it
// apart: "slower".
export function variationDrafts(
  take: DoneTake,
): readonly { label: string; draft: TakeDraft }[] {
  const draft = retake(take);
  return pathVariations(take.request.path, take.variants).map(
    ({ label, path }) => ({
      label,
      draft: {
        ...draft,
        request: { ...draft.request, path },
        variants: [...take.variants, label],
      },
    }),
  );
}
