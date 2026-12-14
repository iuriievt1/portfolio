import { Info } from "lucide-react";
import { useId, type ReactNode } from "react";

import { SegmentedControl } from "@/components/segmented-control";
import {
  DRAFT_SAVING,
  type RenderQualityId,
  type VideoFormatId,
  type VideoLength,
} from "@/domain/video";
import { cx } from "@/lib/cx";
import { formatFactor } from "@/lib/format";

import {
  FORMAT_OPTIONS,
  LENGTH_OPTIONS,
  QUALITY_OPTIONS,
} from "./render-options";

const QUALITY_HINTS: Record<RenderQualityId, string> = {
  draft: `Draft is ${formatFactor(DRAFT_SAVING)} cheaper. Check the motion, then render Final.`,
  final: "Final renders in full quality. Check the motion with a draft first.",
};

type RenderSettingsProps = {
  length: VideoLength;
  format: VideoFormatId;
  quality: RenderQualityId;
  // Set when the format crops the photo, as "cropped from 4:3".
  cropNote: string | null;
  onLengthChange: (length: VideoLength) => void;
  onFormatChange: (format: VideoFormatId) => void;
  onQualityChange: (quality: RenderQualityId) => void;
  className?: string;
};

function SettingRow({
  label,
  note,
  children,
}: {
  label: string;
  note?: string | null;
  children: (labelId: string) => ReactNode;
}) {
  const labelId = useId();
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span className="flex items-center gap-2 text-caption text-ink-2">
        <span id={labelId}>{label}</span>
        {note && (
          <span className="rounded-full bg-ink/5 px-1.75 py-px text-tag text-ink-3">
            {note}
          </span>
        )}
      </span>
      {children(labelId)}
    </div>
  );
}

export function RenderSettings({
  length,
  format,
  quality,
  cropNote,
  onLengthChange,
  onFormatChange,
  onQualityChange,
  className,
}: RenderSettingsProps) {
  return (
    <div className={cx("border-t border-line pt-1.5", className)}>
      <SettingRow label="Length">
        {(labelId) => (
          <SegmentedControl
            labelledBy={labelId}
            options={LENGTH_OPTIONS}
            value={length}
            onChange={onLengthChange}
          />
        )}
      </SettingRow>
      <SettingRow label="Format" note={cropNote}>
        {(labelId) => (
          <SegmentedControl
            labelledBy={labelId}
            options={FORMAT_OPTIONS}
            value={format}
            onChange={onFormatChange}
          />
        )}
      </SettingRow>
      <SettingRow label="Quality">
        {(labelId) => (
          <SegmentedControl
            labelledBy={labelId}
            options={QUALITY_OPTIONS}
            value={quality}
            onChange={onQualityChange}
          />
        )}
      </SettingRow>
      <p className="mt-0.5 flex items-center gap-1.75 text-small text-ink-3">
        <Info aria-hidden size={14} className="flex-none" />
        {QUALITY_HINTS[quality]}
      </p>
    </div>
  );
}
