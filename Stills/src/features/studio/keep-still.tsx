import { X } from "lucide-react";

import { SuggestionChip } from "@/components/suggestion-chip";

import { SectionHeading } from "./section-heading";

type KeepStillProps = {
  kept: readonly string[];
  candidates: readonly string[];
  onKeep: (item: string) => void;
  onRelease: (item: string) => void;
  className?: string;
};

export function KeepStill({
  kept,
  candidates,
  onKeep,
  onRelease,
  className,
}: KeepStillProps) {
  const suggested = candidates.filter((item) => !kept.includes(item));

  return (
    <section className={className}>
      <SectionHeading>Keep still</SectionHeading>
      <ul className="mt-2.5 flex flex-wrap gap-2">
        {kept.map((item) => (
          <li key={item}>
            <button
              type="button"
              aria-label={`Let ${item} move`}
              onClick={() => onRelease(item)}
              className="flex items-center gap-1.5 rounded-full bg-ink/6 py-1.5 pr-2.25 pl-3 text-note text-ink hover:bg-ink/10"
            >
              {item}
              <X aria-hidden size={13} className="text-ink-3" />
            </button>
          </li>
        ))}
        {suggested.map((item) => (
          <li key={item}>
            <SuggestionChip onClick={() => onKeep(item)}>{item}</SuggestionChip>
          </li>
        ))}
      </ul>
    </section>
  );
}
