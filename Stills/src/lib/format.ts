import { MEGABYTE } from "@/lib/units";

const NO_BREAK_SPACE = " ";
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;
// A video clock counts tenths of a second.
const CLOCK_STEPS_PER_SECOND = 10;

const integerFormat = new Intl.NumberFormat("en-US");
// Pixel sizes and ratios read as plain figures: "4032 × 3024", not "4,032".
const figureFormat = new Intl.NumberFormat("en-US", { useGrouping: false });
const decimalFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
});
const ratioFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});
const timecodeFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const clockSecondsFormat = new Intl.NumberFormat("en-US", {
  minimumIntegerDigits: 2,
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const percentFormat = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 0,
});
const pluralRules = new Intl.PluralRules("en-US");
// en-GB lists without a serial comma: "JPG, PNG or HEIC".
const alternativesFormat = new Intl.ListFormat("en-GB", {
  type: "disjunction",
});
const listFormat = new Intl.ListFormat("en-GB", { type: "conjunction" });

export function formatCount(count: number): string {
  return integerFormat.format(count);
}

export function creditUnit(credits: number): string {
  return pluralRules.select(credits) === "one" ? "credit" : "credits";
}

export function formatCreditCount(credits: number): string {
  return `${formatCount(credits)} ${creditUnit(credits)}`;
}

export function formatMegabytes(bytes: number): string {
  return `${decimalFormat.format(bytes / MEGABYTE)} MB`;
}

export function formatAlternatives(items: readonly string[]): string {
  return alternativesFormat.format(items);
}

// "4, 5 and 6"
export function formatList(items: readonly string[]): string {
  return listFormat.format(items);
}

export function formatFactor(factor: number): string {
  return `${decimalFormat.format(factor)}×`;
}

export function formatSeconds(seconds: number): string {
  return seconds < SECONDS_PER_MINUTE
    ? `${decimalFormat.format(seconds)}${NO_BREAK_SPACE}s`
    : `${decimalFormat.format(seconds / SECONDS_PER_MINUTE)}${NO_BREAK_SPACE}min`;
}

// A wait, rounded up so it never promises too little: "15 s", "2 min".
export function formatWait(seconds: number): string {
  return formatSeconds(
    seconds < SECONDS_PER_MINUTE
      ? Math.ceil(seconds)
      : Math.ceil(seconds / SECONDS_PER_MINUTE) * SECONDS_PER_MINUTE,
  );
}

// A moment of a clip, "0.7 s".
export function formatTimecode(seconds: number): string {
  return `${timecodeFormat.format(seconds)}${NO_BREAK_SPACE}s`;
}

// A point in a video, "0:02.1". Rounds down, like a player's clock.
export function formatClock(seconds: number): string {
  const steps = Math.floor(seconds * CLOCK_STEPS_PER_SECOND);
  const minutes = Math.floor(
    steps / (SECONDS_PER_MINUTE * CLOCK_STEPS_PER_SECOND),
  );
  const rest = steps / CLOCK_STEPS_PER_SECOND - minutes * SECONDS_PER_MINUTE;
  return `${formatCount(minutes)}:${clockSecondsFormat.format(rest)}`;
}

// How long ago something happened: "12 s ago", "3 min ago".
export function formatAge(seconds: number): string {
  if (seconds < 1) return "just now";
  if (seconds < SECONDS_PER_MINUTE) {
    return `${formatCount(Math.floor(seconds))}${NO_BREAK_SPACE}s ago`;
  }
  if (seconds < SECONDS_PER_HOUR) {
    return `${formatCount(Math.floor(seconds / SECONDS_PER_MINUTE))}${NO_BREAK_SPACE}min ago`;
  }
  return `${formatCount(Math.floor(seconds / SECONDS_PER_HOUR))}${NO_BREAK_SPACE}h ago`;
}

// Rounds down, so nothing reads 100% before it is done.
export function formatPercent(fraction: number): string {
  return percentFormat.format(Math.floor(fraction * 100) / 100);
}

export function formatDimensions(width: number, height: number): string {
  return `${figureFormat.format(width)} × ${figureFormat.format(height)}`;
}

const COMMON_RATIOS: readonly (readonly [number, number])[] = [
  [1, 1],
  [5, 4],
  [4, 3],
  [3, 2],
  [16, 10],
  [16, 9],
  [2, 1],
  [21, 9],
];
const RATIO_TOLERANCE = 0.02;

// Names a photo's shape by the nearest common ratio, "4:3" or "9:16".
export function formatAspectRatio(width: number, height: number): string {
  const isLandscape = width >= height;
  const ratio = isLandscape ? width / height : height / width;
  const [long, short] = COMMON_RATIOS.reduce((best, candidate) =>
    Math.abs(candidate[0] / candidate[1] - ratio) <
    Math.abs(best[0] / best[1] - ratio)
      ? candidate
      : best,
  );
  if (Math.abs(long / short - ratio) / ratio > RATIO_TOLERANCE) {
    return `${ratioFormat.format(width / height)}:1`;
  }
  const [first, second] = isLandscape ? [long, short] : [short, long];
  return `${figureFormat.format(first)}:${figureFormat.format(second)}`;
}
