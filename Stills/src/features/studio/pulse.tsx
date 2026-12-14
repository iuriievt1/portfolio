import { cx } from "@/lib/cx";

const SIZES = {
  small: "size-1.5",
  large: "size-2 ring-4 ring-accent/30",
} as const;

type PulseProps = {
  size: keyof typeof SIZES;
};

// The dot that marks a take as developing.
export function Pulse({ size }: PulseProps) {
  return (
    <span
      aria-hidden
      className={cx(
        "flex-none rounded-full bg-accent motion-safe:animate-pulse",
        SIZES[size],
      )}
    />
  );
}
