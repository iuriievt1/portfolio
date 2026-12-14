import type { ComponentProps } from "react";

import { cx } from "@/lib/cx";

type ButtonTone = "dark" | "light";

const TONES = {
  dark: "bg-ink text-white",
  light: "border border-line-2 bg-surface",
} as const;

// For a link that looks like a button.
export function buttonClassName(tone: ButtonTone, className?: string): string {
  return cx(
    "flex h-11.5 items-center justify-center gap-2 rounded-button px-4 font-medium whitespace-nowrap disabled:opacity-40",
    TONES[tone],
    className,
  );
}

type ButtonProps = ComponentProps<"button"> & {
  tone: ButtonTone;
};

export function Button({
  tone,
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName(tone, className)}
      {...props}
    />
  );
}
