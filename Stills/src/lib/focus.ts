// Call as a focused control is about to be removed: once it is gone and focus
// has fallen back to the page, `fallback` places it somewhere useful.
export function handOffFocus(element: HTMLElement, fallback: () => void): void {
  if (element !== document.activeElement) return;
  queueMicrotask(() => {
    if (!element.isConnected && document.activeElement === document.body) {
      fallback();
    }
  });
}
