import type { ReactNode } from "react";

import { cx } from "@/lib/cx";

type KbdProps = {
  tone?: "light" | "dark";
  children: ReactNode;
};

const TONES = {
  light: "bg-ink/6 px-1.5 py-0.5 text-ink-2",
  dark: "bg-white/12 px-2 py-1 text-white/80",
} as const;

export function Kbd({ tone = "light", children }: KbdProps) {
  return (
    <kbd
      className={cx("rounded-kbd font-mono text-kbd font-medium", TONES[tone])}
    >
      {children}
    </kbd>
  );
}
