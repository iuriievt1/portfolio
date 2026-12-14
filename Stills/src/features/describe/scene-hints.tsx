import { SuggestionChip } from "@/components/suggestion-chip";
import { SCENE_HINTS } from "@/content/scene-hints";
import { mentions } from "@/lib/text";

type SceneHintsProps = {
  prompt: string;
  onAdd: (hint: string) => void;
};

export function SceneHints({ prompt, onAdd }: SceneHintsProps) {
  const hints = SCENE_HINTS.filter((hint) => !mentions(prompt, hint));

  return (
    <ul aria-label="Add to the scene" className="flex flex-wrap gap-2">
      {hints.map((hint) => (
        <li key={hint}>
          <SuggestionChip onClick={() => onAdd(hint)}>{hint}</SuggestionChip>
        </li>
      ))}
    </ul>
  );
}
