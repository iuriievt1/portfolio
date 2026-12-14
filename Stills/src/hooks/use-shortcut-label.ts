import { useSyncExternalStore } from "react";

const APPLE_PLATFORM = /Mac|iPhone|iPad|iPod/;

function subscribe(): () => void {
  return () => {};
}

function isApplePlatform(): boolean {
  return APPLE_PLATFORM.test(navigator.userAgent);
}

function assumeApplePlatform(): boolean {
  return true;
}

export function useShortcutLabel(key: string): string {
  const isApple = useSyncExternalStore(
    subscribe,
    isApplePlatform,
    assumeApplePlatform,
  );
  return isApple ? `⌘${key}` : `Ctrl+${key}`;
}
