import type { Point } from "@/domain/camera";
import { isInShot } from "@/domain/video";
import { cx } from "@/lib/cx";
import { formatCount } from "@/lib/format";

import { percent } from "./percent";

// Room a label needs right of its pin; with less it goes on the left.
const LABEL_ROOM_PX = 120;

export type ScenePin = {
  phrase: string;
  number: number;
  point: Point;
};

type ScenePinsProps = {
  pins: readonly ScenePin[];
  shotWidth: number | undefined;
  activeLabel: string | null;
  onActiveLabelChange: (phrase: string | null) => void;
};

export function ScenePins({
  pins,
  shotWidth,
  activeLabel,
  onActiveLabelChange,
}: ScenePinsProps) {
  return pins
    .filter((pin) => isInShot(pin.point))
    .map((pin) => {
      const isActive = pin.phrase === activeLabel;
      const hasRoomRight =
        shotWidth === undefined ||
        (1 - pin.point.x) * shotWidth >= LABEL_ROOM_PX;
      return (
        <span
          key={pin.phrase}
          aria-hidden
          onPointerEnter={() => onActiveLabelChange(pin.phrase)}
          onPointerLeave={() => onActiveLabelChange(null)}
          className="absolute touch-none"
          style={{ left: percent(pin.point.x), top: percent(pin.point.y) }}
        >
          <b
            className={cx(
              "absolute grid size-5 -translate-1/2 place-items-center rounded-full text-tiny font-semibold ring-4 lg:size-6 lg:text-label lg:ring-5",
              isActive
                ? "bg-accent text-white ring-accent/30"
                : "bg-white text-ink ring-white/22",
            )}
          >
            {formatCount(pin.number)}
          </b>
          <span
            className={cx(
              "absolute top-0 -translate-y-1/2 rounded-full px-2.5 py-0.75 text-small whitespace-nowrap text-white backdrop-blur-md max-lg:hidden",
              hasRoomRight ? "left-4.75" : "right-4.75",
              isActive ? "bg-accent/85" : "bg-glass",
            )}
          >
            {pin.phrase}
          </span>
        </span>
      );
    });
}
