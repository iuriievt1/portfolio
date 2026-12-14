import type { Ref } from "react";

import { Kbd } from "@/components/kbd";
import { useShortcutLabel } from "@/hooks/use-shortcut-label";
import { cx } from "@/lib/cx";
import { creditUnit, formatCount, formatSeconds } from "@/lib/format";

type LaunchButtonProps = {
  tone: "solid" | "outline";
  label: string;
  credits: number;
  // How long the render takes, when the button starts one.
  seconds?: number;
  disabled?: boolean;
  ref?: Ref<HTMLButtonElement>;
  onClick: () => void;
};

const TONES = {
  solid: {
    button:
      "bg-ink text-white shadow-action disabled:bg-ink-4 disabled:shadow-none",
    detail: "text-white/62",
    kbd: "dark",
  },
  outline: {
    button: "border border-line-2 bg-surface text-ink",
    detail: "text-ink-3",
    kbd: "light",
  },
} as const;

// The panel's main action, with its price before it is pressed.
export function LaunchButton({
  tone,
  label,
  credits,
  seconds,
  disabled,
  ref,
  onClick,
}: LaunchButtonProps) {
  const shortcut = useShortcutLabel("↵");
  const styles = TONES[tone];

  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cx(
        "flex h-14 w-full items-center justify-between gap-3 rounded-2xl pr-3 pl-5.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent lg:h-14.5",
        styles.button,
      )}
    >
      <span className="text-action font-semibold">{label}</span>
      <span
        className={cx(
          "flex items-center gap-3 text-note whitespace-nowrap",
          styles.detail,
        )}
      >
        <span>
          <span className="font-mono">{formatCount(credits)}</span>{" "}
          {creditUnit(credits)}
          {seconds !== undefined && ` · ~${formatSeconds(seconds)}`}
        </span>
        <span className="max-lg:hidden">
          <Kbd tone={styles.kbd}>{shortcut}</Kbd>
        </span>
      </span>
    </button>
  );
}
