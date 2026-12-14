import type { SegmentedOption } from "@/components/segmented-control";
import {
  RENDER_QUALITIES,
  VIDEO_FORMATS,
  VIDEO_LENGTHS,
  type RenderQualityId,
  type VideoFormatId,
  type VideoLength,
} from "@/domain/video";
import { formatSeconds } from "@/lib/format";

export const LENGTH_OPTIONS: readonly SegmentedOption<VideoLength>[] =
  VIDEO_LENGTHS.map((length) => ({
    value: length,
    label: formatSeconds(length),
  }));

export const FORMAT_OPTIONS: readonly SegmentedOption<VideoFormatId>[] =
  Object.values(VIDEO_FORMATS).map(({ id }) => ({ value: id, label: id }));

export const QUALITY_OPTIONS: readonly SegmentedOption<RenderQualityId>[] =
  Object.values(RENDER_QUALITIES).map(({ id, label }) => ({
    value: id,
    label,
  }));
