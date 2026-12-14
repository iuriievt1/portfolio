"use client";

import { usePhotoIntake } from "@/features/photo/use-photo-intake";
import { useWindowFileDrop } from "@/hooks/use-window-file-drop";
import { useWindowFilePaste } from "@/hooks/use-window-file-paste";

import { ExampleList } from "./example-list";
import { PhotoDropZone } from "./photo-drop-zone";

export function PhotoPicker() {
  const { intake, openFile, openUrl } = usePhotoIntake();
  const isDragging = useWindowFileDrop(openFile);
  useWindowFilePaste(openFile);

  return (
    <>
      <PhotoDropZone
        intake={intake}
        isDragging={isDragging}
        onFile={openFile}
      />
      <ExampleList onPick={(example) => openUrl(example.src, example.title)} />
    </>
  );
}
