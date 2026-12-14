import { UserRound } from "lucide-react";
import Link from "next/link";

import { CreditBalance } from "@/features/credits/credit-balance";
import { routes } from "@/lib/routes";

import { ModeNav } from "./mode-nav";

export function AppHeader() {
  return (
    <header className="relative flex h-13 items-center justify-between px-5 md:h-16 md:px-10">
      <Link href={routes.start} className="flex items-baseline gap-0.75">
        <span className="font-serif text-wordmark">stills</span>
        <span aria-hidden className="size-1.75 rounded-full bg-accent" />
      </Link>
      <ModeNav />
      <div className="flex items-center gap-3">
        <CreditBalance />
        <span
          role="img"
          aria-label="Demo account"
          className="grid size-8.5 place-items-center rounded-full bg-stone text-ink-2"
        >
          <UserRound aria-hidden />
        </span>
      </div>
    </header>
  );
}
