import { useRef, type ReactNode } from "react";

import { Kbd } from "@/components/kbd";
import {
  PHOTO_RULES,
  describePhotoProblem,
} from "@/features/photo/describe-photo-problem";
import { PhotoFileInput } from "@/features/photo/photo-file-input";
import type { PhotoIntake } from "@/features/photo/use-photo-intake";
import { useShortcutLabel } from "@/hooks/use-shortcut-label";
import { cx } from "@/lib/cx";

import { PhotoFan } from "./photo-fan";

type PhotoDropZoneProps = {
  intake: PhotoIntake;
  isDragging: boolean;
  onFile: (file: File) => void;
};

export function PhotoDropZone({
  intake,
  isDragging,
  onFile,
}: PhotoDropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pasteShortcut = useShortcutLabel("V");

  return (
    <div className="mt-9 h-72.5 rounded-drop bg-surface p-2.5 shadow-lg">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        aria-busy={intake.status === "opening"}
        className={cx(
          "flex size-full flex-col items-center justify-center rounded-stage border-stroke border-dashed transition-colors",
          isDragging ? "border-accent bg-accent-soft" : "border-line-2",
        )}
      >
        <PhotoFan />
        <span
          aria-live="polite"
          className={cx(
            "mt-5.5 text-title font-medium",
            intake.status === "failed" && "text-accent-ink",
          )}
        >
          {describeIntake(intake)}
        </span>
        <span className="mt-1.5 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 px-4 text-ink-3">
          <span className="whitespace-nowrap pointer-coarse:hidden">
            or{" "}
            <span className="text-ink underline decoration-line-2 underline-offset-3">
              choose a file
            </span>
          </span>
          <span className="flex items-center gap-1.5 whitespace-nowrap pointer-coarse:hidden">
            · paste with <Kbd>{pasteShortcut}</Kbd>
          </span>
          <span>
            <span className="pointer-coarse:hidden">· </span>
            {PHOTO_RULES}
          </span>
        </span>
      </button>
      <PhotoFileInput ref={inputRef} onFile={onFile} />
    </div>
  );
}

function describeIntake(intake: PhotoIntake): ReactNode {
  switch (intake.status) {
    // A touch screen can't drop a file, only pick one.
    case "idle":
      return (
        <>
          <span className="pointer-coarse:hidden">Drop a photo here</span>
          <span className="hidden pointer-coarse:inline">Choose a photo</span>
        </>
      );
    case "opening":
      return `Opening ${intake.name}…`;
    case "failed":
      return describePhotoProblem(intake.problem);
  }
}
