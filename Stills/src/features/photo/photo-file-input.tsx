import type { ChangeEvent, Ref } from "react";

import { PHOTO_ACCEPT } from "@/domain/photo";

type PhotoFileInputProps = {
  ref: Ref<HTMLInputElement>;
  onFile: (file: File) => void;
};

export function PhotoFileInput({ ref, onFile }: PhotoFileInputProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.currentTarget.files?.item(0);
    event.currentTarget.value = "";
    if (file) onFile(file);
  }

  return (
    <input
      ref={ref}
      type="file"
      accept={PHOTO_ACCEPT}
      hidden
      onChange={handleChange}
    />
  );
}
