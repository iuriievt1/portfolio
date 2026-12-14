import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";

import {
  isSameSentence,
  type Sentence,
  type SentenceLabel,
} from "@/domain/scene";
import { cx } from "@/lib/cx";
import type { TextRange } from "@/lib/text";

import {
  isRendered,
  markActiveLabel,
  offsetAt,
  positionAt,
  readSentence,
  renderSentence,
  sentenceLength,
} from "./sentence-dom";

export type SentenceEditorHandle = {
  focus: (at: "start" | "end") => void;
  select: (part: keyof Sentence, range: TextRange) => void;
};

type Snapshot = {
  sentence: Sentence;
  caret: number;
};

// Keystrokes closer together than this undo as one step.
const TYPING_PAUSE_MS = 1000;

type SentenceEditorProps = {
  ref: Ref<SentenceEditorHandle>;
  value: Sentence;
  labels: readonly SentenceLabel[];
  activeLabel: string | null;
  labelledBy: string;
  camera: ReactNode;
  className?: string;
  onChange: (value: Sentence) => void;
  onActiveLabelChange: (phrase: string | null) => void;
};

// The browser edits the text; the editor then reads it back, re-marks label
// phrases where needed and keeps its own undo history, since redrawing the
// marks would break the browser's.
export function SentenceEditor({
  ref,
  value,
  labels,
  activeLabel,
  labelledBy,
  camera,
  className,
  onChange,
  onActiveLabelChange,
}: SentenceEditorProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);
  const shown = useRef<Snapshot>({
    sentence: value,
    caret: sentenceLength(value),
  });
  const past = useRef<Snapshot[]>([]);
  const future = useRef<Snapshot[]>([]);
  const typedAt = useRef(0);
  const isComposing = useRef(false);
  const hovered = useRef<string | null>(null);
  const labelsKey = labels
    .map(({ number, phrase }) => `${number}:${phrase}`)
    .join("|");

  function elements() {
    const root = rootRef.current;
    const slot = slotRef.current;
    return root && slot ? { root, slot } : null;
  }

  function select(start: number, end = start): void {
    const dom = elements();
    if (!dom) return;
    const from = positionAt(dom.root, dom.slot, start);
    const to = positionAt(dom.root, dom.slot, end);
    document
      .getSelection()
      ?.setBaseAndExtent(from.node, from.offset, to.node, to.offset);
  }

  function caret(): number | null {
    const dom = elements();
    const selection = document.getSelection();
    const node = selection?.focusNode;
    if (!dom || !selection || !node || !dom.root.contains(node)) return null;
    return offsetAt(dom.root, dom.slot, {
      node,
      offset: selection.focusOffset,
    });
  }

  function show(snapshot: Snapshot, withCaret: boolean): void {
    const dom = elements();
    if (!dom) return;
    renderSentence(dom.root, dom.slot, snapshot.sentence, labels, activeLabel);
    if (withCaret) select(snapshot.caret);
  }

  function commit(next: Snapshot, isTyping: boolean): void {
    if (isSameSentence(next.sentence, shown.current.sentence)) {
      shown.current = next;
      return;
    }
    const now = performance.now();
    if (!isTyping || now - typedAt.current >= TYPING_PAUSE_MS) {
      past.current.push(shown.current);
    }
    typedAt.current = isTyping ? now : 0;
    future.current = [];
    shown.current = next;
  }

  function travel(from: Snapshot[], to: Snapshot[]): void {
    const snapshot = from.pop();
    if (!snapshot) return;
    to.push(shown.current);
    typedAt.current = 0;
    shown.current = snapshot;
    show(snapshot, true);
    onChange(snapshot.sentence);
  }

  function sync(): void {
    const dom = elements();
    if (!dom) return;
    const at = caret();
    const sentence = readSentence(dom.root, dom.slot);
    if (!isRendered(dom.root, dom.slot, sentence, labels)) {
      renderSentence(dom.root, dom.slot, sentence, labels, activeLabel);
      if (at !== null) select(at);
    }
    const changed = !isSameSentence(sentence, shown.current.sentence);
    commit({ sentence, caret: at ?? sentenceLength(sentence) }, true);
    if (changed) onChange(sentence);
  }

  const renderShown = useEffectEvent(() => show(shown.current, false));

  useLayoutEffect(() => renderShown(), [labelsKey]);

  const applyValue = useEffectEvent(() => {
    if (isSameSentence(value, shown.current.sentence)) return;
    const isFocused = document.activeElement === rootRef.current;
    commit({ sentence: value, caret: sentenceLength(value) }, false);
    show(shown.current, isFocused);
  });

  useLayoutEffect(() => applyValue(), [value]);

  useEffect(() => {
    const root = rootRef.current;
    if (root) markActiveLabel(root, activeLabel);
  }, [activeLabel]);

  const handleBeforeInput = useEffectEvent((event: InputEvent) => {
    switch (event.inputType) {
      case "insertParagraph":
      case "insertLineBreak":
        event.preventDefault();
        break;
      case "historyUndo":
        event.preventDefault();
        travel(past.current, future.current);
        break;
      case "historyRedo":
        event.preventDefault();
        travel(future.current, past.current);
        break;
    }
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const controller = new AbortController();
    root.addEventListener("beforeinput", (event) => handleBeforeInput(event), {
      signal: controller.signal,
    });
    return () => controller.abort();
  }, []);

  useImperativeHandle(ref, () => ({
    focus(at) {
      rootRef.current?.focus();
      select(at === "start" ? 0 : sentenceLength(shown.current.sentence));
    },
    select(part, range) {
      rootRef.current?.focus();
      const base =
        part === "before" ? 0 : shown.current.sentence.before.length + 1;
      select(base + range.start, base + range.end);
    },
  }));

  function isFromSlot(target: EventTarget): boolean {
    return target instanceof Node && slotRef.current?.contains(target) === true;
  }

  function handleInput(event: FormEvent<HTMLDivElement>): void {
    if (!isFromSlot(event.target) && !isComposing.current) sync();
  }

  function handleCompositionEnd(): void {
    isComposing.current = false;
    sync();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (isFromSlot(event.target)) return;
    const isCommand = event.metaKey || event.ctrlKey;
    const key = event.key.toLowerCase();
    if (isCommand && key === "z") {
      event.preventDefault();
      if (event.shiftKey) travel(future.current, past.current);
      else travel(past.current, future.current);
    } else if (event.ctrlKey && key === "y") {
      event.preventDefault();
      travel(future.current, past.current);
    }
  }

  function hover(phrase: string | null): void {
    if (phrase === hovered.current) return;
    hovered.current = phrase;
    onActiveLabelChange(phrase);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>): void {
    const mark =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>("mark")
        : null;
    hover(mark?.dataset.label ?? null);
  }

  return (
    <div
      ref={rootRef}
      role="textbox"
      aria-labelledby={labelledBy}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      onCompositionStart={() => {
        isComposing.current = true;
      }}
      onCompositionEnd={handleCompositionEnd}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => hover(null)}
      className={cx(
        "cursor-text font-serif text-prompt-sm wrap-break-word whitespace-pre-wrap caret-accent outline-none lg:text-prompt",
        className,
      )}
    >
      <span ref={slotRef} contentEditable={false} className="whitespace-nowrap">
        {camera}
      </span>
    </div>
  );
}
