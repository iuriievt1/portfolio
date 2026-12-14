import {
  STILL_CATALOG,
  STILL_TAGS,
  type CatalogStill,
  type StillTag,
} from "@/content/stills";
import {
  STILLS_PER_BATCH,
  type Still,
  type StillsRequest,
} from "@/domain/generation";
import { hashString } from "@/lib/hash";
import { mentions, toWords } from "@/lib/text";

const TAG_TERMS = Object.entries(STILL_TAGS).flatMap(([tag, synonyms]) =>
  [tag, ...synonyms].map((term) => ({ tag: tag as StillTag, term })),
);

const TAG_FREQUENCY = new Map<StillTag, number>();
for (const still of STILL_CATALOG) {
  for (const tag of still.tags) {
    TAG_FREQUENCY.set(tag, (TAG_FREQUENCY.get(tag) ?? 0) + 1);
  }
}

// Ranks the catalog by the tags the prompt names, rarer tags weighing more,
// then by kinship with the stills that matched, then in a stable order of its
// own for each prompt. Each seed takes the next window of the ranking.
export function matchStills({ prompt, seed }: StillsRequest): readonly Still[] {
  const wanted = new Set(
    TAG_TERMS.filter(({ term }) => mentions(prompt, term)).map(
      ({ tag }) => tag,
    ),
  );
  const kindred = new Set(
    STILL_CATALOG.filter((still) => still.tags.some((tag) => wanted.has(tag)))
      .flatMap((still) => still.tags)
      .filter((tag) => !wanted.has(tag)),
  );
  const promptKey = toWords(prompt).join(" ");

  const ranked = STILL_CATALOG.map((still) => ({
    still,
    relevance: relevanceOf(still, wanted),
    kinship: still.tags.filter((tag) => kindred.has(tag)).length,
    order: hashString(`${promptKey} ${still.src}`),
  }))
    .sort(
      (a, b) =>
        b.relevance - a.relevance || b.kinship - a.kinship || a.order - b.order,
    )
    .map(({ still }) => still);

  const start = (seed * STILLS_PER_BATCH) % ranked.length;
  return [...ranked, ...ranked]
    .slice(start, start + STILLS_PER_BATCH)
    .map(({ src, alt }) => ({ src, alt }));
}

function relevanceOf(
  still: CatalogStill,
  wanted: ReadonlySet<StillTag>,
): number {
  return still.tags
    .filter((tag) => wanted.has(tag))
    .reduce((sum, tag) => sum + 1 / (TAG_FREQUENCY.get(tag) ?? 1), 0);
}
