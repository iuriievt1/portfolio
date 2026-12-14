import type { Photo, PhotoFormat } from "@/domain/photo";

export const JPEG_QUALITY = 0.92;

export async function loadPhotoFromFile(
  file: File,
  format: PhotoFormat,
): Promise<Photo> {
  try {
    return await loadPhotoFromBlob(file, file.name);
  } catch (error) {
    if (format.id !== "heic") throw error;
    const { heicTo } = await import("heic-to");
    const jpeg = await heicTo({
      blob: file,
      type: "image/jpeg",
      quality: JPEG_QUALITY,
    });
    return loadPhotoFromBlob(jpeg, file.name);
  }
}

export function loadPhotoFromUrl(url: string): Promise<Photo> {
  return decodePhoto(url, url.slice(url.lastIndexOf("/") + 1));
}

// How many holders each photo has. A photo's file is let go once nothing
// holds it: neither the studio nor a take.
const holders = new Map<string, number>();

export function holdPhoto(photo: Photo): void {
  holders.set(photo.url, (holders.get(photo.url) ?? 0) + 1);
}

export function releasePhoto(photo: Photo): void {
  const left = (holders.get(photo.url) ?? 0) - 1;
  if (left > 0) {
    holders.set(photo.url, left);
    return;
  }
  holders.delete(photo.url);
  if (photo.url.startsWith("blob:")) URL.revokeObjectURL(photo.url);
}

// The photo's pixels, ready to be drawn many times over.
export async function loadPhotoBitmap(
  photo: Photo,
  signal?: AbortSignal,
): Promise<ImageBitmap> {
  const response = await fetch(photo.url, { signal });
  if (!response.ok) throw new Error(`${photo.name} couldn't be read`);
  return createImageBitmap(await response.blob());
}

async function loadPhotoFromBlob(blob: Blob, name: string): Promise<Photo> {
  const url = URL.createObjectURL(blob);
  try {
    return await decodePhoto(url, name);
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

async function decodePhoto(url: string, name: string): Promise<Photo> {
  const image = new Image();
  image.src = url;
  await image.decode();
  return { name, url, width: image.naturalWidth, height: image.naturalHeight };
}
