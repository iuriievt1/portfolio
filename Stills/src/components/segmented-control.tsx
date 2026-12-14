import { useId } from "react";

import { cx } from "@/lib/cx";

export type SegmentedOption<Value extends string | number> = {
  value: Value;
  label: string;
};

const TONES = {
  // On the page.
  light: {
    group: "rounded-segment bg-ink/5",
    item: "rounded-segment-item py-1.25 font-medium text-ink-2 peer-checked:bg-surface peer-checked:text-ink peer-checked:shadow-sm peer-focus-visible:outline-accent",
  },
  // Over a photo.
  glass: {
    group: "gap-0.5 rounded-full bg-glass backdrop-blur-md",
    item: "rounded-full py-1 text-white/75 peer-checked:bg-white peer-checked:text-ink peer-focus-visible:outline-white",
  },
} as const;

type SegmentedControlProps<Value extends string | number> = {
  options: readonly SegmentedOption<Value>[];
  value: Value;
  tone?: keyof typeof TONES;
  onChange: (value: Value) => void;
} & (
  { labelledBy: string; label?: never } | { label: string; labelledBy?: never }
);

export function SegmentedControl<Value extends string | number>({
  labelledBy,
  label,
  options,
  value,
  tone = "light",
  onChange,
}: SegmentedControlProps<Value>) {
  const groupName = useId();
  const styles = TONES[tone];

  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      aria-label={label}
      className={cx("flex flex-none p-0.75", styles.group)}
    >
      {options.map((option) => (
        <label key={option.value} className="cursor-pointer">
          <input
            type="radio"
            name={groupName}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="peer sr-only"
          />
          <span
            className={cx(
              "block px-2.75 text-small whitespace-nowrap peer-focus-visible:outline-2",
              styles.item,
            )}
          >
            {option.label}
          </span>
        </label>
      ))}
    </div>
  );
}
