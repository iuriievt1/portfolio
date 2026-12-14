import { useId, type FormEvent, type KeyboardEvent, type Ref } from "react";

import { Button } from "@/components/button";
import { Kbd } from "@/components/kbd";
import { STILLS_BATCH_PRICE, STILLS_PER_BATCH } from "@/domain/generation";
import { useShortcutLabel } from "@/hooks/use-shortcut-label";
import { formatCreditCount } from "@/lib/format";

import { SceneHints } from "./scene-hints";

type SceneFormProps = {
  ref: Ref<HTMLTextAreaElement>;
  prompt: string;
  isMaking: boolean;
  onPromptChange: (prompt: string) => void;
  onAddHint: (hint: string) => void;
  onSubmit: () => void;
};

export function SceneForm({
  ref,
  prompt,
  isMaking,
  onPromptChange,
  onAddHint,
  onSubmit,
}: SceneFormProps) {
  const fieldId = useId();
  const shortcut = useShortcutLabel("↵");
  const canSubmit = prompt.trim() !== "" && !isMaking;

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (canSubmit) onSubmit();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>): void {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-9 rounded-drop bg-surface p-5 text-left shadow-lg md:p-7"
    >
      <label htmlFor={fieldId} className="sr-only">
        Scene
      </label>
      <textarea
        ref={ref}
        id={fieldId}
        value={prompt}
        onChange={(event) => onPromptChange(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={3}
        placeholder="A lighthouse at blue hour, stars over a calm sea…"
        className="block w-full resize-none bg-transparent font-serif text-prompt-sm caret-accent placeholder:text-ink-3 focus:outline-none md:text-prompt"
      />
      <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <SceneHints prompt={prompt} onAdd={onAddHint} />
        <Button type="submit" tone="dark" disabled={!canSubmit}>
          Make {STILLS_PER_BATCH} stills
          <span className="font-normal text-white/62">
            · {formatCreditCount(STILLS_BATCH_PRICE)}
          </span>
          <span className="max-md:hidden">
            <Kbd tone="dark">{shortcut}</Kbd>
          </span>
        </Button>
      </div>
    </form>
  );
}
