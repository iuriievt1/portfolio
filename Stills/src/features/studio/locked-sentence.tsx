import { Fragment } from "react";

import type { CameraMove } from "@/domain/camera-motion";
import type { Sentence, SentenceLabel } from "@/domain/scene";
import { cx } from "@/lib/cx";
import { formatCount } from "@/lib/format";

import { CameraChip } from "./camera-chip";
import { splitRuns } from "./sentence-runs";

type LockedSentenceProps = {
  sentence: Sentence;
  labels: readonly SentenceLabel[];
  move: CameraMove;
  className?: string;
};

// The sentence a take was sent with. It can't be edited any more.
export function LockedSentence({
  sentence,
  labels,
  move,
  className,
}: LockedSentenceProps) {
  return (
    <p
      className={cx(
        "font-serif text-prompt-sm wrap-break-word whitespace-pre-wrap text-ink-2",
        className,
      )}
    >
      <SentenceText text={sentence.before} labels={labels} />
      <span className="whitespace-nowrap">
        <CameraChip move={move} />
      </span>
      <SentenceText text={sentence.after} labels={labels} />
    </p>
  );
}

type SentenceTextProps = {
  text: string;
  labels: readonly SentenceLabel[];
};

function SentenceText({ text, labels }: SentenceTextProps) {
  return splitRuns(text, labels).map((run, index) => (
    <Fragment key={index}>
      {run.label ? (
        <mark
          data-muted
          data-number={formatCount(run.label.number)}
          className="sentence-token"
        >
          {run.text}
        </mark>
      ) : (
        run.text
      )}
    </Fragment>
  ));
}
