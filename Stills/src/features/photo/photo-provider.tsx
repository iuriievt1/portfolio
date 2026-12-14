"use client";

import { createContext, use, useEffect, useState, type ReactNode } from "react";

import type { Photo } from "@/domain/photo";
import { holdPhoto, releasePhoto } from "@/infra/photo-loader";

type PhotoContextValue = {
  photo: Photo | null;
  setPhoto: (photo: Photo) => void;
};

const PhotoContext = createContext<PhotoContextValue | null>(null);

export function PhotoProvider({ children }: { children: ReactNode }) {
  const [photo, setPhoto] = useState<Photo | null>(null);

  useEffect(() => {
    if (!photo) return;
    holdPhoto(photo);
    return () => releasePhoto(photo);
  }, [photo]);

  return <PhotoContext value={{ photo, setPhoto }}>{children}</PhotoContext>;
}

export function usePhoto(): PhotoContextValue {
  const context = use(PhotoContext);
  if (!context) throw new Error("usePhoto must be used within PhotoProvider");
  return context;
}
