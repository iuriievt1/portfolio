import { Plus } from "lucide-react";
import type { ReactNode } from "react";

type SuggestionChipProps = {
  onClick: () => void;
  children: ReactNode;
};

export function SuggestionChip({ onClick, children }: SuggestionChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-full border border-dashed border-line-2 py-1.5 pr-3 pl-2.25 text-note text-ink-2 hover:border-ink-4 hover:text-ink"
    >
      <Plus aria-hidden size={14} className="text-ink-3" />
      {children}
    </button>
  );
}
