import type { ReactNode } from "react";

import { cx } from "@/lib/cx";

type SectionHeadingProps = {
  as?: "h2" | "p";
  id?: string;
  className?: string;
  children: ReactNode;
};

export function SectionHeading({
  as: Tag = "h2",
  id,
  className,
  children,
}: SectionHeadingProps) {
  return (
    <Tag
      id={id}
      className={cx(
        "text-label leading-5 font-medium tracking-widest text-ink-3 uppercase",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
