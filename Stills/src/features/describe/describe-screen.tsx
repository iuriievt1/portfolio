import { HeroScreen } from "@/components/hero-screen";

import { SceneComposer } from "./scene-composer";

export function DescribeScreen() {
  return (
    <HeroScreen
      eyebrow="Text to video"
      title="Describe a scene."
      lede="We'll make four stills. Pick one, then bring it to life."
    >
      <SceneComposer />
    </HeroScreen>
  );
}
