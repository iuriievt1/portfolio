import {
  ArrowRightToLine,
  ChevronRight,
  ImageDown,
  Shuffle,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { EXTENSION_SECONDS } from "@/domain/camera-path";
import { requestEstimate } from "@/domain/generation";
import { extensionDraft, finalDraft, variationDrafts } from "@/domain/retakes";
import {
  takeFileName,
  takeFrame,
  type DoneTake,
  type TakeDraft,
} from "@/domain/take";
import { VIDEO_FORMATS } from "@/domain/video";
import { describePhotoProblem } from "@/features/photo/describe-photo-problem";
import { usePhotoIntake } from "@/features/photo/use-photo-intake";
import { captureFrame } from "@/infra/frame-capture";
import {
  creditUnit,
  formatCount,
  formatCreditCount,
  formatList,
  formatSeconds,
} from "@/lib/format";

const LAST_FRAME_ENDING = "-last-frame.jpg";

type RetakeActionsProps = {
  take: DoneTake;
  balance: number;
  onQueue: (drafts: readonly TakeDraft[]) => void;
  className?: string;
};

type Retake = {
  icon: LucideIcon;
  title: string;
  detail: string;
  drafts: readonly TakeDraft[];
};

function draftsCredits(drafts: readonly TakeDraft[]): number {
  return drafts.reduce(
    (sum, { request }) => sum + requestEstimate(request).credits,
    0,
  );
}

// What to do with a take that came out: each new take joins the queue.
export function RetakeActions({
  take,
  balance,
  onQueue,
  className,
}: RetakeActionsProps) {
  const { intake, openFile } = usePhotoIntake();
  const [frameCapture, setFrameCapture] = useState<
    "idle" | "capturing" | "failed"
  >("idle");
  const variations = variationDrafts(take);
  const retakes: readonly Retake[] = [
    ...(take.request.quality === "draft"
      ? [
          {
            icon: Sparkles,
            title: "Render final",
            detail: "Same motion, full quality",
            drafts: [finalDraft(take)],
          },
        ]
      : []),
    {
      icon: ArrowRightToLine,
      title: `Extend by ${formatSeconds(EXTENSION_SECONDS)}`,
      detail: "Continues from the last frame",
      drafts: [extensionDraft(take)],
    },
    {
      icon: Shuffle,
      title: "Three variations",
      detail: `Same prompt: ${formatList(variations.map(({ label }) => label))}`,
      drafts: variations.map(({ draft }) => draft),
    },
  ];
  const isOpening = frameCapture === "capturing" || intake.status === "opening";
  const hasFrameFailed =
    frameCapture === "failed" || intake.status === "failed";

  // The last frame, cut from the photo at its own resolution, opens as a
  // new photo in the prompt window.
  async function openLastFrame(): Promise<void> {
    setFrameCapture("capturing");
    try {
      const file = await captureFrame(
        take.request.photo,
        VIDEO_FORMATS[take.request.format],
        takeFrame(take.request, 1),
        takeFileName(take, LAST_FRAME_ENDING),
      );
      setFrameCapture("idle");
      openFile(file);
    } catch {
      setFrameCapture("failed");
    }
  }

  return (
    <ul className={className}>
      {retakes.map(({ icon, title, detail, drafts }) => {
        const credits = draftsCredits(drafts);
        const canAfford = credits <= balance;
        return (
          <li key={title}>
            <ActionRow
              icon={icon}
              title={title}
              detail={
                canAfford ? (
                  detail
                ) : (
                  <span className="text-accent-ink">
                    Not enough credits: you have {formatCreditCount(balance)}
                  </span>
                )
              }
              disabled={!canAfford}
              onClick={() => onQueue(drafts)}
            >
              <span className="text-small whitespace-nowrap text-ink-3">
                <span className="font-mono">{formatCount(credits)}</span>{" "}
                {creditUnit(credits)}
              </span>
            </ActionRow>
          </li>
        );
      })}
      <li>
        <ActionRow
          icon={ImageDown}
          title="Use the last frame as a photo"
          detail={
            isOpening
              ? "Opening the frame…"
              : "Start the next shot where this one ends"
          }
          disabled={isOpening}
          onClick={() => void openLastFrame()}
        >
          <ChevronRight aria-hidden className="flex-none text-ink-3" />
        </ActionRow>
        {hasFrameFailed && (
          <p role="alert" className="pb-3 pl-13 text-small text-accent-ink">
            {intake.status === "failed"
              ? describePhotoProblem(intake.problem)
              : "That frame couldn't be saved"}
          </p>
        )}
      </li>
    </ul>
  );
}

type ActionRowProps = {
  icon: LucideIcon;
  title: string;
  // Says why when the row can't be used.
  detail: ReactNode;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
};

function ActionRow({
  icon: Icon,
  title,
  detail,
  disabled,
  onClick,
  children,
}: ActionRowProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="group flex w-full items-center gap-3.5 border-t border-line py-3.25 text-left"
    >
      <span className="grid size-9.5 flex-none place-items-center rounded-icon bg-ink/5 group-enabled:group-hover:bg-ink/8 group-disabled:opacity-40">
        <Icon aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-option font-medium group-disabled:opacity-40">
          {title}
        </span>
        <span className="block text-small text-ink-3">{detail}</span>
      </span>
      {children}
    </button>
  );
}
