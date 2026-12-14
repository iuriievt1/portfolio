import { RefreshCw } from "lucide-react";
import { useRef } from "react";

import { Glass } from "@/components/glass";
import {
  PHOTO_RULES,
  breaksPhotoRules,
  describePhotoProblem,
} from "@/features/photo/describe-photo-problem";
import { PhotoFileInput } from "@/features/photo/photo-file-input";
import { usePhotoIntake } from "@/features/photo/use-photo-intake";

export function PhotoReplace() {
  const { intake, openFile } = usePhotoIntake();
  const inputRef = useRef<HTMLInputElement>(null);
  const isOpening = intake.status === "opening";

  return (
    <span className="flex items-center gap-2">
      {intake.status === "failed" && (
        <span role="alert">
          <Glass tone="alert">
            {describePhotoProblem(intake.problem)}
            {breaksPhotoRules(intake.problem) && (
              <span className="text-white/75">· {PHOTO_RULES}</span>
            )}
          </Glass>
        </span>
      )}
      <button
        type="button"
        disabled={isOpening}
        onClick={() => inputRef.current?.click()}
        className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <Glass>
          <RefreshCw aria-hidden size={14} />
          {isOpening ? "Opening…" : "Replace"}
        </Glass>
      </button>
      <PhotoFileInput ref={inputRef} onFile={openFile} />
    </span>
  );
}
