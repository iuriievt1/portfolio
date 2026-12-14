import { SuggestionChip } from "@/components/suggestion-chip";
import { mentions } from "@/lib/text";

import { SectionHeading } from "./section-heading";

type SceneAdditionsProps = {
  title: string;
  additions: readonly string[];
  prompt: string;
  onAdd: (phrase: string) => void;
  className?: string;
};

export function SceneAdditions({
  title,
  additions,
  prompt,
  onAdd,
  className,
}: SceneAdditionsProps) {
  const available = additions.filter((phrase) => !mentions(prompt, phrase));
  if (available.length === 0) return null;

  return (
    <section className={className}>
      <SectionHeading className="max-lg:sr-only">{title}</SectionHeading>
      <ul className="flex flex-wrap gap-2 lg:mt-2.5">
        {available.map((phrase) => (
          <li key={phrase}>
            <SuggestionChip onClick={() => onAdd(phrase)}>
              {phrase}
            </SuggestionChip>
          </li>
        ))}
      </ul>
    </section>
  );
}
