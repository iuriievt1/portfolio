import { useEffect, useEffectEvent, useState } from "react";

function carriesFiles(event: DragEvent): boolean {
  return event.dataTransfer?.types.includes("Files") ?? false;
}

export function useWindowFileDrop(onFile: (file: File) => void): boolean {
  const [isDragging, setIsDragging] = useState(false);
  const handleFile = useEffectEvent(onFile);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let depth = 0;

    window.addEventListener(
      "dragenter",
      (event) => {
        if (!carriesFiles(event)) return;
        depth += 1;
        setIsDragging(true);
      },
      { signal },
    );
    window.addEventListener(
      "dragleave",
      (event) => {
        if (!carriesFiles(event)) return;
        depth -= 1;
        if (depth === 0) setIsDragging(false);
      },
      { signal },
    );
    window.addEventListener(
      "dragover",
      (event) => {
        if (carriesFiles(event)) event.preventDefault();
      },
      { signal },
    );
    window.addEventListener(
      "drop",
      (event) => {
        if (!carriesFiles(event)) return;
        event.preventDefault();
        depth = 0;
        setIsDragging(false);
        const file = event.dataTransfer?.files.item(0);
        if (file) handleFile(file);
      },
      { signal },
    );

    return () => controller.abort();
  }, []);

  return isDragging;
}
