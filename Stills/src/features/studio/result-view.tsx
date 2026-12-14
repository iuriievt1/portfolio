import { Download, Plus } from "lucide-react";
import type { Ref } from "react";

import { Button, buttonClassName } from "@/components/button";
import {
  isTakeOf,
  takeFileName,
  takeSeconds,
  type DoneTake,
  type Take,
  type TakeDraft,
} from "@/domain/take";
import { RENDER_QUALITIES, VIDEO_CONTAINERS } from "@/domain/video";
import { useNow } from "@/hooks/use-now";
import { useObjectUrl } from "@/hooks/use-object-url";
import { formatAge, formatCount, formatSeconds } from "@/lib/format";
import { MILLISECONDS_PER_SECOND } from "@/lib/units";

import { ResultStage } from "./result-stage";
import { RetakeActions } from "./retake-actions";
import { SectionHeading } from "./section-heading";
import { StudioLayout } from "./studio-layout";
import { TakeGrid } from "./take-grid";

type ResultViewProps = {
  take: DoneTake;
  takes: readonly Take[];
  balance: number;
  titleRef: Ref<HTMLHeadingElement>;
  onShow: (id: number) => void;
  onQueue: (drafts: readonly TakeDraft[]) => void;
  onNewTake: () => void;
};

// A finished take: its video, the other takes of its photo, and what to do
// next with it.
export function ResultView({
  take,
  takes,
  balance,
  titleRef,
  onShow,
  onQueue,
  onNewTake,
}: ResultViewProps) {
  const now = useNow();
  const videoUrl = useObjectUrl(take.video.blob);
  const container = VIDEO_CONTAINERS[take.video.container];
  const { photo, quality, format, prompt } = take.request;

  return (
    <StudioLayout
      canvas={
        <>
          <ResultStage
            key={take.id}
            take={take}
            className="order-1 lg:order-none"
          />
          <TakeGrid
            takes={takes.filter((other) => isTakeOf(other, photo))}
            shownId={take.id}
            onShow={onShow}
            className="order-4 mt-7 px-5 lg:order-none lg:mt-6.5 lg:px-0"
          />
        </>
      }
      panel={
        <>
          <section className="order-2 px-5 pt-4.5 lg:order-none lg:p-0">
            <div className="flex items-baseline justify-between gap-3">
              <SectionHeading as="p">
                {RENDER_QUALITIES[quality].label} ·{" "}
                {formatSeconds(takeSeconds(take))} · {format}
              </SectionHeading>
              <time
                dateTime={new Date(take.finishedAt).toISOString()}
                className="text-note whitespace-nowrap text-ink-3"
              >
                {formatAge((now - take.finishedAt) / MILLISECONDS_PER_SECOND)}
              </time>
            </div>
            <h2
              ref={titleRef}
              tabIndex={-1}
              className="mt-3 font-serif text-heading outline-none"
            >
              Take {formatCount(take.number)}
            </h2>
            <p className="mt-3.5 font-serif text-quote text-ink-2">
              “{prompt}”
            </p>
          </section>
          <RetakeActions
            take={take}
            balance={balance}
            onQueue={onQueue}
            className="order-3 mt-5.5 px-5 lg:order-none lg:px-0"
          />
          <div aria-hidden className="min-h-6 flex-1 max-lg:hidden" />
        </>
      }
      action={
        <div className="flex gap-2.5">
          <a
            href={videoUrl ?? undefined}
            download={takeFileName(take, `.${container.extension}`)}
            className={buttonClassName("dark", "flex-1 shadow-action")}
          >
            <Download aria-hidden />
            Download {container.label}
          </a>
          <Button tone="light" onClick={onNewTake}>
            <Plus aria-hidden />
            New take
          </Button>
        </div>
      }
    />
  );
}
