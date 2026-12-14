import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { buttonClassName } from "@/components/button";
import { HeroScreen } from "@/components/hero-screen";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Not found",
};

export default function NotFound() {
  return (
    <HeroScreen
      eyebrow="Not found"
      title="Nothing here."
      lede="This page doesn't exist. Start from a photo instead."
    >
      <Link
        href={routes.start}
        className={buttonClassName("dark", "mx-auto mt-9 w-fit")}
      >
        Back to the start
        <ArrowRight aria-hidden />
      </Link>
    </HeroScreen>
  );
}
