"use client";

import { RotateCcw } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/button";
import { HeroScreen } from "@/components/hero-screen";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

// Takes and credits live above the page, so they survive the error.
export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <HeroScreen
      eyebrow="Error"
      title="Something broke."
      lede="This page ran into a problem. Your takes and credits are still here."
    >
      <Button tone="dark" onClick={reset} className="mx-auto mt-9 w-fit">
        <RotateCcw aria-hidden />
        Try again
      </Button>
    </HeroScreen>
  );
}
