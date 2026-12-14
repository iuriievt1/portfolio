import { ArrowRight, RotateCcw } from "lucide-react";
import Image from "next/image";
import { useId, useState, type FormEvent } from "react";

import { Button } from "@/components/button";
import { STILLS_BATCH_PRICE, type Still } from "@/domain/generation";
import type { PhotoIntake } from "@/features/photo/use-photo-intake";
import { formatCreditCount } from "@/lib/format";

import { STILL_GRID } from "./still-grid";

type StillPickerProps = {
  stills: readonly Still[];
  intake: PhotoIntake;
  onBringToLife: (still: Still) => void;
  onTryAgain: () => void;
};

export function StillPicker({
  stills,
  intake,
  onBringToLife,
  onTryAgain,
}: StillPickerProps) {
  const groupName = useId();
  const [selected, setSelected] = useState(stills[0]);
  const isOpening = intake.status === "opening";

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (selected && !isOpening) onBringToLife(selected);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-7.5 text-left">
      <fieldset>
        <legend className="mb-3 text-note text-ink-3">
          Pick one to bring to life
        </legend>
        <div className={STILL_GRID}>
          {stills.map((still) => (
            <label key={still.src} className="block cursor-pointer">
              <input
                type="radio"
                name={groupName}
                value={still.src}
                checked={still === selected}
                onChange={() => setSelected(still)}
                className="peer sr-only"
              />
              <span className="relative block aspect-video overflow-hidden rounded-thumb bg-skeleton ring-ink ring-offset-2 ring-offset-canvas peer-checked:ring-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-5 peer-focus-visible:outline-accent">
                <Image
                  src={still.src}
                  alt={still.alt}
                  fill
                  sizes="(min-width: 48rem) 178px, 50vw"
                  className="object-cover"
                />
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-6 flex flex-col-reverse gap-4 md:flex-row md:items-center md:justify-end md:gap-6">
        <button
          type="button"
          onClick={onTryAgain}
          className="flex items-center justify-center gap-1.5 text-ink-2 hover:text-ink"
        >
          <RotateCcw aria-hidden size={14} />
          Try again
          <span className="text-ink-3">
            · {formatCreditCount(STILLS_BATCH_PRICE)}
          </span>
        </button>
        <Button type="submit" tone="dark" disabled={isOpening}>
          {isOpening ? "Opening…" : "Bring this one to life"}
          <ArrowRight aria-hidden />
        </Button>
      </div>
      {intake.status === "failed" && (
        <p
          role="alert"
          className="mt-3 text-note text-accent-ink md:text-right"
        >
          {"This still didn't open. Try it once more."}
        </p>
      )}
    </form>
  );
}
