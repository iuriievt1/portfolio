export type TextRange = {
  start: number;
  end: number;
};

const WORD = /[\p{L}\p{N}]+/gu;
const COMBINING_MARK = /\p{M}/gu;
const SENTENCE_ENDING = /[.!?…]*\s*$/u;
const TRAILING_SEPARATORS = /[\s,;:]+$/u;
const FILE_EXTENSION = /\.[^.]+$/u;

// Folds case and accents one character at a time, so indexes in the result
// still point into the source text.
function fold(text: string): string {
  return Array.from(text, (char) => {
    const folded = char
      .normalize("NFD")
      .replace(COMBINING_MARK, "")
      .toLowerCase();
    return folded.length === char.length ? folded : char;
  }).join("");
}

function phrasePattern(phrase: string, flags: string): RegExp | undefined {
  const words = toWords(phrase);
  if (words.length === 0) return undefined;
  return new RegExp(
    `(?<![\\p{L}\\p{N}])${words.join("[^\\p{L}\\p{N}]+")}(?![\\p{L}\\p{N}])`,
    flags,
  );
}

export function toWords(text: string): string[] {
  return fold(text).match(WORD) ?? [];
}

export function findPhrase(
  text: string,
  phrase: string,
): TextRange | undefined {
  const match = phrasePattern(phrase, "u")?.exec(fold(text));
  return match
    ? { start: match.index, end: match.index + match[0].length }
    : undefined;
}

export function findAllPhrases(text: string, phrase: string): TextRange[] {
  const pattern = phrasePattern(phrase, "gu");
  if (!pattern) return [];
  return Array.from(fold(text).matchAll(pattern), (match) => ({
    start: match.index,
    end: match.index + match[0].length,
  }));
}

export function mentions(text: string, phrase: string): boolean {
  return findPhrase(text, phrase) !== undefined;
}

// Joins a clause on with a comma, keeping the text's closing punctuation:
// "toward the lamp." + "mist rolls in" → "toward the lamp, mist rolls in."
export function appendClause(text: string, clause: string): string {
  const ending = SENTENCE_ENDING.exec(text)?.[0] ?? "";
  const body = text
    .slice(0, text.length - ending.length)
    .replace(TRAILING_SEPARATORS, "");
  return `${body}, ${clause}${ending.trim()}`;
}

// A file's name without its extension: "IMG_2041" for "IMG_2041.HEIC".
export function fileStem(name: string): string {
  return name.replace(FILE_EXTENSION, "");
}
