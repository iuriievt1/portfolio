import { useId } from "react";

import { CAMERA_MOTIONS, type CameraMotionId } from "@/domain/camera-motion";
import { cx } from "@/lib/cx";

import { MotionDiagram } from "./motion-diagram";

type CameraMotionsProps = {
  value: CameraMotionId | null;
  onChange: (motion: CameraMotionId) => void;
  className?: string;
};

export function CameraMotions({
  value,
  onChange,
  className,
}: CameraMotionsProps) {
  const groupName = useId();

  return (
    <fieldset className={cx("min-w-0", className)}>
      <legend className="sr-only">Camera move</legend>
      <div className="flex gap-2 overflow-x-auto px-5 py-1 lg:grid lg:grid-cols-7 lg:gap-2.5 lg:overflow-visible lg:p-0">
        {CAMERA_MOTIONS.map((motion) => (
          <label
            key={motion.id}
            className="group relative w-20.5 flex-none cursor-pointer lg:w-auto"
          >
            <input
              type="radio"
              name={groupName}
              value={motion.id}
              checked={motion.id === value}
              onChange={() => onChange(motion.id)}
              className="peer sr-only"
            />
            <span className="block rounded-thumb border border-line bg-surface px-1.5 pt-2.5 pb-2 text-center peer-checked:border-ink peer-checked:ring-3 peer-checked:ring-ink/7 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent lg:px-2 lg:pt-3 lg:pb-2.5">
              <MotionDiagram
                motion={motion.id}
                className="mx-auto mb-1.5 h-7.75 w-12.5 overflow-visible lg:mb-2 lg:h-10 lg:w-16"
              />
              <span className="block text-meta font-medium text-ink-2 group-has-checked:text-ink lg:text-small">
                {motion.label}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
