import type { Sentence, SentenceLabel } from "@/domain/scene";
import { formatCount } from "@/lib/format";

import { splitRuns, type SentenceRun } from "./sentence-runs";

// The editor's DOM is the sentence's text either side of one element, the
// camera slot. Phrases that name a scene label are wrapped in <mark>. Offsets
// count the slot as one character, so the sentence's length is
// before + 1 + after.

export type DomPosition = {
  node: Node;
  offset: number;
};

// Keeps an empty side of the slot caret-able.
const FILLER = "​";
const STRAY_WHITESPACE = /[\n\r\t ]/g;
const TOKEN_CLASS = "sentence-token";

function cleanText(text: string): string {
  return text.replaceAll(FILLER, "").replace(STRAY_WHITESPACE, " ");
}

export function sentenceLength({ before, after }: Sentence): number {
  return before.length + 1 + after.length;
}

function runsOf(text: string, labels: readonly SentenceLabel[]): SentenceRun[] {
  return text ? splitRuns(text, labels) : [{ text: FILLER, label: null }];
}

function createNode(run: SentenceRun, activeLabel: string | null): Node {
  if (!run.label) return document.createTextNode(run.text);
  const mark = document.createElement("mark");
  mark.className = TOKEN_CLASS;
  mark.dataset.label = run.label.phrase;
  mark.dataset.number = formatCount(run.label.number);
  mark.toggleAttribute("data-active", run.label.phrase === activeLabel);
  mark.textContent = run.text;
  return mark;
}

export function renderSentence(
  root: HTMLElement,
  slot: HTMLElement,
  sentence: Sentence,
  labels: readonly SentenceLabel[],
  activeLabel: string | null,
): void {
  root.replaceChildren(
    ...runsOf(sentence.before, labels).map((run) =>
      createNode(run, activeLabel),
    ),
    slot,
    ...runsOf(sentence.after, labels).map((run) =>
      createNode(run, activeLabel),
    ),
  );
}

function matchesRun(node: Node, run: SentenceRun): boolean {
  if (!run.label) {
    return node instanceof Text && node.data === run.text;
  }
  return (
    node instanceof HTMLElement &&
    node.tagName === "MARK" &&
    node.dataset.label === run.label.phrase &&
    node.childNodes.length === 1 &&
    node.textContent === run.text
  );
}

// Whether the DOM already shows the sentence the way renderSentence would.
export function isRendered(
  root: HTMLElement,
  slot: HTMLElement,
  sentence: Sentence,
  labels: readonly SentenceLabel[],
): boolean {
  const expected = [
    ...runsOf(sentence.before, labels),
    null,
    ...runsOf(sentence.after, labels),
  ];
  const nodes = [...root.childNodes];
  return (
    nodes.length === expected.length &&
    nodes.every((node, index) => {
      const run = expected[index];
      return run === null
        ? node === slot
        : run !== undefined && matchesRun(node, run);
    })
  );
}

// Text after the slot goes to `after`. If an edit removed the slot, all the
// text is `before` and the slot comes back at the end.
export function readSentence(root: HTMLElement, slot: HTMLElement): Sentence {
  const sentence = { before: "", after: "" };
  let isAfterSlot = false;
  for (const node of root.childNodes) {
    if (node === slot) {
      isAfterSlot = true;
      continue;
    }
    const text = cleanText(node.textContent ?? "");
    if (isAfterSlot) sentence.after += text;
    else sentence.before += text;
  }
  return sentence;
}

function lengthOf(node: Node, slot: HTMLElement): number {
  return node === slot ? 1 : cleanText(node.textContent ?? "").length;
}

export function offsetAt(
  root: HTMLElement,
  slot: HTMLElement,
  { node, offset }: DomPosition,
): number {
  const children = [...root.childNodes];
  if (node === root) {
    return children
      .slice(0, offset)
      .reduce((total, child) => total + lengthOf(child, slot), 0);
  }
  let total = 0;
  for (const child of children) {
    if (child === node || child.contains(node)) {
      if (child === slot) return total + 1;
      const range = document.createRange();
      range.setStart(child, 0);
      range.setEnd(node, offset);
      return total + cleanText(range.toString()).length;
    }
    total += lengthOf(child, slot);
  }
  return total;
}

// Where in `raw` the `clean`-th character ends, stepping over fillers.
function rawOffset(raw: string, clean: number): number {
  let index = 0;
  let seen = 0;
  while (index < raw.length && (seen < clean || raw[index] === FILLER)) {
    if (raw[index] !== FILLER) seen += 1;
    index += 1;
  }
  return index;
}

export function positionAt(
  root: HTMLElement,
  slot: HTMLElement,
  offset: number,
): DomPosition {
  const children = [...root.childNodes];
  let remaining = offset;
  for (const [index, child] of children.entries()) {
    if (child === slot) {
      if (remaining === 0) return { node: root, offset: index };
      remaining -= 1;
      continue;
    }
    const length = lengthOf(child, slot);
    if (remaining <= length) {
      const text = child instanceof Text ? child : (child.firstChild ?? child);
      return {
        node: text,
        offset: rawOffset(text.textContent ?? "", remaining),
      };
    }
    remaining -= length;
  }
  return { node: root, offset: children.length };
}

export function markActiveLabel(
  root: HTMLElement,
  activeLabel: string | null,
): void {
  for (const mark of root.querySelectorAll<HTMLElement>(`.${TOKEN_CLASS}`)) {
    mark.toggleAttribute("data-active", mark.dataset.label === activeLabel);
  }
}
