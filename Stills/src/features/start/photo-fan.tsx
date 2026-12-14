import Image from "next/image";

import { EXAMPLES } from "@/content/examples";
import { cx } from "@/lib/cx";

const FAN = [
  { example: EXAMPLES.cliffs, placement: "-translate-x-21 -rotate-11" },
  { example: EXAMPLES.lighthouse, placement: "z-1 -translate-y-1.5" },
  { example: EXAMPLES.jellyfish, placement: "translate-x-21 rotate-10" },
];

export function PhotoFan() {
  return (
    <span aria-hidden className="relative block h-34 w-75">
      {FAN.map(({ example, placement }) => (
        <span
          key={example.src}
          className={cx(
            "absolute top-1.5 left-1/2 -ml-13 h-32 w-26 overflow-hidden rounded-xl border-4 border-white shadow-print",
            placement,
          )}
        >
          <Image
            src={example.src}
            alt=""
            fill
            sizes="104px"
            loading="eager"
            className="object-cover"
          />
        </span>
      ))}
    </span>
  );
}
