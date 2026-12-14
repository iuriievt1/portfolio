import { MEGABYTE } from "@/lib/units";

export type Photo = {
  name: string;
  url: string;
  width: number;
  height: number;
};

export type PhotoFormat = {
  id: "jpeg" | "png" | "heic";
  label: string;
  mimeTypes: readonly string[];
  extensions: readonly string[];
};

export const PHOTO_FORMATS: readonly PhotoFormat[] = [
  {
    id: "jpeg",
    label: "JPG",
    mimeTypes: ["image/jpeg"],
    extensions: [".jpg", ".jpeg"],
  },
  { id: "png", label: "PNG", mimeTypes: ["image/png"], extensions: [".png"] },
  {
    id: "heic",
    label: "HEIC",
    mimeTypes: ["image/heic", "image/heif"],
    extensions: [".heic", ".heif"],
  },
];

export const PHOTO_MAX_BYTES = 20 * MEGABYTE;

export const PHOTO_ACCEPT = PHOTO_FORMATS.flatMap(
  ({ mimeTypes, extensions }) => [...mimeTypes, ...extensions],
).join(",");

export type PhotoProblem =
  { kind: "format" } | { kind: "size"; bytes: number } | { kind: "unreadable" };

type PhotoCheck =
  { ok: true; format: PhotoFormat } | { ok: false; problem: PhotoProblem };

export function checkPhotoFile(file: {
  name: string;
  type: string;
  size: number;
}): PhotoCheck {
  const name = file.name.toLowerCase();
  const format = PHOTO_FORMATS.find(
    ({ mimeTypes, extensions }) =>
      mimeTypes.includes(file.type) ||
      extensions.some((extension) => name.endsWith(extension)),
  );

  if (!format) return { ok: false, problem: { kind: "format" } };
  if (file.size > PHOTO_MAX_BYTES)
    return { ok: false, problem: { kind: "size", bytes: file.size } };
  return { ok: true, format };
}
