import type { SentenceLabel } from "@/domain/scene";
import { findAllPhrases } from "@/lib/text";

export type SentenceRun = {
  text: string;
  label: SentenceLabel | null;
};

// Splits text into runs, marking the phrases that name a label.
export function splitRuns(
  text: string,
  labels: readonly SentenceLabel[],
): SentenceRun[] {
  const matches = labels
    .flatMap((label) =>
      findAllPhrases(text, label.phrase).map((range) => ({ range, label })),
    )
    .sort((a, b) => a.range.start - b.range.start || b.range.end - a.range.end);
  const runs: SentenceRun[] = [];
  let cursor = 0;
  for (const { range, label } of matches) {
    if (range.start < cursor) continue;
    if (range.start > cursor) {
      runs.push({ text: text.slice(cursor, range.start), label: null });
    }
    runs.push({ text: text.slice(range.start, range.end), label });
    cursor = range.end;
  }
  if (cursor < text.length)
    runs.push({ text: text.slice(cursor), label: null });
  return runs;
}
