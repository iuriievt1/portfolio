import type { ReactNode } from "react";

type HeroScreenProps = {
  eyebrow: string;
  title: ReactNode;
  lede: string;
  children: ReactNode;
};

export function HeroScreen({
  eyebrow,
  title,
  lede,
  children,
}: HeroScreenProps) {
  return (
    <main className="mx-auto mt-8 w-full max-w-200 px-5 pb-16 text-center md:mt-13">
      <p className="text-eyebrow font-medium text-ink-3 uppercase">{eyebrow}</p>
      <h1 className="mt-3.5 font-serif text-heading md:text-display">
        {title}
      </h1>
      <p className="mt-4.5 text-lede text-balance text-ink-2">{lede}</p>
      {children}
    </main>
  );
}
