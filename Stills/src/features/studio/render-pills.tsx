import type { ChangeEvent, ReactNode } from "react";

import type { SegmentedOption } from "@/components/segmented-control";
import {
  DRAFT_SAVING,
  RENDER_QUALITIES,
  type RenderQualityId,
  type VideoFormatId,
  type VideoLength,
} from "@/domain/video";
import { cx } from "@/lib/cx";
import { formatFactor, formatSeconds } from "@/lib/format";

import {
  FORMAT_OPTIONS,
  LENGTH_OPTIONS,
  QUALITY_OPTIONS,
} from "./render-options";

type PillSelectProps<Value extends string | number> = {
  label: string;
  options: readonly SegmentedOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  children: ReactNode;
};

// A pill that opens the platform's own picker.
function PillSelect<Value extends string | number>({
  label,
  options,
  value,
  onChange,
  children,
}: PillSelectProps<Value>) {
  function handleChange(event: ChangeEvent<HTMLSelectElement>): void {
    const option = options[event.currentTarget.selectedIndex];
    if (option) onChange(option.value);
  }

  return (
    <span className="relative flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.75 text-note font-medium whitespace-nowrap shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-accent">
      {children}
      <select
        aria-label={label}
        value={value}
        onChange={handleChange}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </span>
  );
}

type RenderPillsProps = {
  length: VideoLength;
  format: VideoFormatId;
  quality: RenderQualityId;
  onLengthChange: (length: VideoLength) => void;
  onFormatChange: (format: VideoFormatId) => void;
  onQualityChange: (quality: RenderQualityId) => void;
  className?: string;
};

export function RenderPills({
  length,
  format,
  quality,
  onLengthChange,
  onFormatChange,
  onQualityChange,
  className,
}: RenderPillsProps) {
  return (
    <div className={cx("flex flex-wrap gap-2", className)}>
      <PillSelect
        label="Length"
        options={LENGTH_OPTIONS}
        value={length}
        onChange={onLengthChange}
      >
        {formatSeconds(length)}
      </PillSelect>
      <PillSelect
        label="Format"
        options={FORMAT_OPTIONS}
        value={format}
        onChange={onFormatChange}
      >
        {format}
      </PillSelect>
      <PillSelect
        label="Quality"
        options={QUALITY_OPTIONS}
        value={quality}
        onChange={onQualityChange}
      >
        {RENDER_QUALITIES[quality].label}
        {quality === "draft" && (
          <span className="font-normal text-ink-3">
            · {formatFactor(DRAFT_SAVING)} cheaper
          </span>
        )}
      </PillSelect>
    </div>
  );
}
