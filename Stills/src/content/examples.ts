import type { Scene } from "@/domain/scene";

import {
  CLIFFS_SCENE,
  FJORD_SCENE,
  JELLYFISH_SCENE,
  LIGHTHOUSE_SCENE,
} from "./scenes";

export type Example = {
  title: string;
  motion: string;
  src: string;
  scene: Scene;
};

export const EXAMPLES = {
  lighthouse: {
    title: "Lighthouse",
    motion: "push in",
    src: "/examples/lighthouse.jpg",
    scene: LIGHTHOUSE_SCENE,
  },
  fjord: {
    title: "Fjord",
    motion: "drone pass",
    src: "/examples/fjord.jpg",
    scene: FJORD_SCENE,
  },
  jellyfish: {
    title: "Jellyfish",
    motion: "slow drift",
    src: "/examples/jellyfish.jpg",
    scene: JELLYFISH_SCENE,
  },
  cliffs: {
    title: "Cliffs",
    motion: "crane up",
    src: "/examples/cliffs.jpg",
    scene: CLIFFS_SCENE,
  },
} satisfies Record<string, Example>;

export function findExampleScene(url: string): Scene | undefined {
  return Object.values(EXAMPLES).find((example) => example.src === url)?.scene;
}
