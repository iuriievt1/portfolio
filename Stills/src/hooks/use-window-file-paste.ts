import { useEffect, useEffectEvent } from "react";

export function useWindowFilePaste(onFile: (file: File) => void): void {
  const handleFile = useEffectEvent(onFile);

  useEffect(() => {
    const controller = new AbortController();

    window.addEventListener(
      "paste",
      (event) => {
        const file = event.clipboardData?.files.item(0);
        if (!file) return;
        event.preventDefault();
        handleFile(file);
      },
      { signal: controller.signal },
    );

    return () => controller.abort();
  }, []);
}
