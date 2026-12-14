import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useId } from "react";

import { EXAMPLES, type Example } from "@/content/examples";
import { routes } from "@/lib/routes";

type ExampleListProps = {
  onPick: (example: Example) => void;
};

export function ExampleList({ onPick }: ExampleListProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="mt-7.5 text-left">
      <div className="mb-3 flex justify-between text-note text-ink-3">
        <h2 id={titleId}>Or start from one of ours</h2>
        <Link
          href={routes.describe}
          className="-my-1 flex items-center gap-1.25 py-1 text-ink-2"
        >
          No photo? Describe a scene
          <ArrowRight />
        </Link>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {Object.values(EXAMPLES).map((example) => (
          <li key={example.src}>
            <button
              type="button"
              onClick={() => onPick(example)}
              className="block w-full text-left"
            >
              <span className="relative block h-27 overflow-hidden rounded-thumb">
                <Image
                  src={example.src}
                  alt=""
                  fill
                  sizes="178px"
                  loading="eager"
                  className="object-cover"
                />
              </span>
              <span className="mt-2.25 block text-caption font-medium">
                {example.title}{" "}
                <span className="font-normal whitespace-nowrap text-ink-3">
                  · {example.motion}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
