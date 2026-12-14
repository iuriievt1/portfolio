"use client";

import { formatCount } from "@/lib/format";

import { useCredits } from "./credits-provider";

export function CreditBalance() {
  const { balance } = useCredits();

  return (
    <span className="flex items-center gap-2 rounded-full bg-surface px-3.25 py-1.75 font-medium shadow-sm">
      <span aria-hidden className="size-2 rounded-full bg-accent" />
      <span className="font-mono tabular-nums">{formatCount(balance)}</span>
      <span className="font-normal text-ink-3 max-md:sr-only">credits</span>
    </span>
  );
}
