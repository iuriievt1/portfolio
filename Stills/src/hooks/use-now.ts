import { useEffect, useState } from "react";

const TICK_MS = 1000;

// The time, kept fresh to the second while the component is on screen.
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, []);

  return now;
}
