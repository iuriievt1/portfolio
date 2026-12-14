"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { usePhoto } from "@/features/photo/photo-provider";
import { routes } from "@/lib/routes";

import { Studio } from "./studio";

// The photo lives in the browser, so the way back to the start is taken there
// too: the server never has a photo to render the studio with.
export function StudioScreen() {
  const { photo } = usePhoto();
  const router = useRouter();

  useEffect(() => {
    if (!photo) router.replace(routes.start);
  }, [photo, router]);

  return photo ? <Studio key={photo.url} photo={photo} /> : null;
}
