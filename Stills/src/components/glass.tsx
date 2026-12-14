import type { ReactNode } from "react";

import { cx } from "@/lib/cx";

const TONES = {
  plain: "bg-glass",
  alert: "bg-accent/85",
} as const;

type GlassProps = {
  tone?: keyof typeof TONES;
  className?: string;
  children: ReactNode;
};

export function Glass({ tone = "plain", className, children }: GlassProps) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.75 rounded-full px-2.75 py-1.5 text-small whitespace-nowrap text-white backdrop-blur-md",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
