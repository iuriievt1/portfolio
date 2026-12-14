import { useSyncExternalStore, type RefObject } from "react";

function subscribe(onChange: () => void): () => void {
  document.addEventListener("fullscreenchange", onChange);
  return () => document.removeEventListener("fullscreenchange", onChange);
}

function subscribeToNothing(): () => void {
  return () => undefined;
}

// Full screen for one element. Unavailable where the browser allows it only
// for a video, as on an iPhone.
export function useFullscreen(target: RefObject<HTMLElement | null>) {
  const isAvailable = useSyncExternalStore(
    subscribeToNothing,
    () => document.fullscreenEnabled,
    () => false,
  );
  const isActive = useSyncExternalStore(
    subscribe,
    () => document.fullscreenElement !== null,
    () => false,
  );

  function toggle(): void {
    // A refused request leaves the page as it was, which is all there is to
    // show for it.
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined);
    } else {
      target.current?.requestFullscreen().catch(() => undefined);
    }
  }

  return { isAvailable, isActive, toggle };
}
