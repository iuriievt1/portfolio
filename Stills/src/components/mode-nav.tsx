"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cx } from "@/lib/cx";
import { routes } from "@/lib/routes";

type Mode = {
  label: string;
  href: string;
  paths: readonly string[];
};

const MODES: readonly Mode[] = [
  {
    label: "Photo to video",
    href: routes.start,
    paths: [routes.start, routes.studio],
  },
  { label: "Text to video", href: routes.describe, paths: [routes.describe] },
];

export function ModeNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Modes"
      className="absolute left-1/2 hidden -translate-x-1/2 gap-0.5 rounded-full bg-ink/5 p-1 md:flex"
    >
      {MODES.map((mode) => {
        const isActive = mode.paths.includes(pathname);
        return (
          <Link
            key={mode.href}
            href={mode.href}
            aria-current={isActive ? "page" : undefined}
            className={cx(
              "rounded-full px-3.75 py-1.75 font-medium",
              isActive ? "bg-surface text-ink shadow-sm" : "text-ink-2",
            )}
          >
            {mode.label}
          </Link>
        );
      })}
    </nav>
  );
}
