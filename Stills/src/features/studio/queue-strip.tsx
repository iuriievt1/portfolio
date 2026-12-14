import { Check, ChevronRight } from "lucide-react";

import { takeLabel, type Take } from "@/domain/take";
import { formatCount, formatPercent } from "@/lib/format";

import { Pulse } from "./pulse";

type QueueStripProps = {
  take: Take;
  // Takes waiting behind it.
  waiting: number;
  onShow: () => void;
};

// The way back to the takes while the next one is being written.
export function QueueStrip({ take, waiting, onShow }: QueueStripProps) {
  const isDone = take.status === "done";

  return (
    <button
      type="button"
      onClick={onShow}
      className="flex w-full items-center gap-2.5 rounded-xl bg-ink/4 px-3.5 py-3 text-left text-caption hover:bg-ink/6"
    >
      {isDone ? (
        <Check aria-hidden size={14} className="flex-none text-ink-2" />
      ) : (
        <Pulse size="small" />
      )}
      <span className="min-w-0 flex-1 truncate">
        <span className="font-medium">
          Take {formatCount(take.number)} · {takeLabel(take)}
        </span>
        <span className="text-ink-2">
          {" "}
          ·{" "}
          {isDone ? (
            "Ready"
          ) : (
            <>
              Developing{" "}
              <span className="font-mono">{formatPercent(take.progress)}</span>
            </>
          )}
        </span>
        {waiting > 0 && (
          <span className="text-ink-3">
            {" "}
            · {formatCount(waiting)} more queued
          </span>
        )}
      </span>
      <span className="flex flex-none items-center gap-0.5 text-ink-3">
        Show
        <ChevronRight aria-hidden size={14} />
      </span>
    </button>
  );
}
