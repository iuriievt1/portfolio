import { HeroScreen } from "@/components/hero-screen";

import { PhotoPicker } from "./photo-picker";

export function StartScreen() {
  return (
    <HeroScreen
      eyebrow="Photo to video"
      title={
        <>
          Bring a still to <em>life</em>.
        </>
      }
      lede="Drop a photo, say what should move, aim the camera."
    >
      <PhotoPicker />
    </HeroScreen>
  );
}
