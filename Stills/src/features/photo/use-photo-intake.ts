import { usePathname, useRouter } from "next/navigation";
import { startTransition, useEffect, useRef, useState } from "react";

import { checkPhotoFile, type Photo, type PhotoProblem } from "@/domain/photo";
import {
  loadPhotoFromFile,
  loadPhotoFromUrl,
  releasePhoto,
} from "@/infra/photo-loader";
import { routes } from "@/lib/routes";

import { usePhoto } from "./photo-provider";

export type PhotoIntake =
  | { status: "idle" }
  | { status: "opening"; name: string }
  | { status: "failed"; problem: PhotoProblem };

export function usePhotoIntake() {
  const router = useRouter();
  const pathname = usePathname();
  const { setPhoto } = usePhoto();
  const [intake, setIntake] = useState<PhotoIntake>({ status: "idle" });
  const latestAttempt = useRef(0);

  useEffect(() => {
    const attempts = latestAttempt;
    return () => {
      attempts.current += 1;
    };
  }, []);

  async function open(name: string, load: () => Promise<Photo>): Promise<void> {
    const attempt = ++latestAttempt.current;
    setIntake({ status: "opening", name });
    try {
      const photo = await load();
      if (attempt !== latestAttempt.current) {
        releasePhoto(photo);
        return;
      }
      startTransition(() => {
        setPhoto(photo);
        setIntake({ status: "idle" });
        if (pathname !== routes.studio) router.push(routes.studio);
      });
    } catch {
      if (attempt === latestAttempt.current) {
        setIntake({ status: "failed", problem: { kind: "unreadable" } });
      }
    }
  }

  function openFile(file: File): void {
    const check = checkPhotoFile(file);
    if (check.ok) {
      void open(file.name, () => loadPhotoFromFile(file, check.format));
      return;
    }
    latestAttempt.current += 1;
    setIntake({ status: "failed", problem: check.problem });
  }

  function openUrl(url: string, name: string): void {
    void open(name, () => loadPhotoFromUrl(url));
  }

  return { intake, openFile, openUrl };
}
