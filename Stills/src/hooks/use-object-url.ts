import { useCallback, useSyncExternalStore } from "react";

// Object URLs shared by everything that shows the same blob. A URL is let go
// once nothing on screen uses it, and made again when something does.
const urls = new Map<Blob, { url: string; users: number }>();

function acquire(blob: Blob): void {
  const entry = urls.get(blob);
  if (entry) entry.users += 1;
  else urls.set(blob, { url: URL.createObjectURL(blob), users: 1 });
}

function release(blob: Blob): void {
  const entry = urls.get(blob);
  if (!entry) return;
  entry.users -= 1;
  if (entry.users > 0) return;
  urls.delete(blob);
  URL.revokeObjectURL(entry.url);
}

// A URL for the blob while the component is on screen; null before that.
export function useObjectUrl(blob: Blob): string | null {
  const subscribe = useCallback(() => {
    acquire(blob);
    return () => release(blob);
  }, [blob]);
  return useSyncExternalStore(
    subscribe,
    () => urls.get(blob)?.url ?? null,
    () => null,
  );
}
