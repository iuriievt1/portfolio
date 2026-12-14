import { prefersReducedMotion } from "./motion";

// Scrolls a horizontal strip just enough to show one of its items whole,
// keeping the strip's own padding around it. The page itself stays put.
export function revealInStrip(strip: HTMLElement, item: Element): void {
  const { paddingLeft, paddingRight } = getComputedStyle(strip);
  const bounds = strip.getBoundingClientRect();
  const box = item.getBoundingClientRect();
  const start = bounds.left + parseFloat(paddingLeft);
  const end = bounds.right - parseFloat(paddingRight);
  const offset =
    box.left < start ? box.left - start : Math.max(0, box.right - end);
  if (offset === 0) return;
  strip.scrollBy({
    left: offset,
    behavior: prefersReducedMotion() ? "instant" : "smooth",
  });
}
