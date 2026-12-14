import type { Scene, Sentence } from "@/domain/scene";

export const BLANK_SENTENCE: Sentence = { before: "The camera ", after: "." };

// For a photo of the user's own: nothing is claimed about what is in it.
export const GENERIC_SCENE: Scene = {
  isPrepared: false,
  focus: { x: 0.5, y: 0.5 },
  motion: "push-in",
  sentence: BLANK_SENTENCE,
  labels: [],
  additions: [
    "clouds drift slowly",
    "water ripples",
    "leaves sway in the wind",
    "light flickers softly",
  ],
  keepStill: { kept: [], suggested: ["the main subject", "the background"] },
};

export const LIGHTHOUSE_SCENE: Scene = {
  isPrepared: true,
  focus: { x: 0.5, y: 0.39 },
  motion: "push-in",
  sentence: {
    before:
      "The light beam sweeps slowly to the right while stars drift across the night sky, and the camera ",
    after: " toward the lamp.",
  },
  labels: [
    { phrase: "light beam", point: { x: 0.602, y: 0.304 } },
    { phrase: "stars", point: { x: 0.17, y: 0.352 } },
    { phrase: "night sky", point: { x: 0.843, y: 0.625 } },
  ],
  additions: [
    "thin clouds drift",
    "beam flickers",
    "a shooting star",
    "sea mist rolls in",
  ],
  keepStill: { kept: ["the lighthouse"], suggested: ["the horizon"] },
};

export const FJORD_SCENE: Scene = {
  isPrepared: true,
  focus: { x: 0.62, y: 0.45 },
  motion: "pan",
  sentence: {
    before:
      "The water glitters as clouds drift over the ridges and people wander the plateau, and the camera ",
    after: " along the fjord.",
  },
  labels: [
    { phrase: "water", point: { x: 0.66, y: 0.56 } },
    { phrase: "clouds", point: { x: 0.45, y: 0.17 } },
    { phrase: "people", point: { x: 0.38, y: 0.72 } },
  ],
  additions: [
    "a boat cuts a wake",
    "mist lifts off the water",
    "cloud shadows slide over the hills",
    "birds glide past",
  ],
  keepStill: { kept: ["the cliff edge"], suggested: ["the mountains"] },
};

export const JELLYFISH_SCENE: Scene = {
  isPrepared: true,
  focus: { x: 0.56, y: 0.36 },
  motion: "handheld",
  sentence: {
    before:
      "The bell pulses softly while the tentacles trail through the deep blue, and the camera ",
    after: " beside it.",
  },
  labels: [
    { phrase: "bell", point: { x: 0.62, y: 0.27 } },
    { phrase: "tentacles", point: { x: 0.3, y: 0.55 } },
    { phrase: "deep blue", point: { x: 0.85, y: 0.7 } },
  ],
  additions: [
    "particles float past",
    "light ripples from above",
    "a second jellyfish drifts in",
  ],
  keepStill: { kept: [], suggested: ["the background"] },
};

export const CLIFFS_SCENE: Scene = {
  isPrepared: true,
  focus: { x: 0.55, y: 0.5 },
  motion: "crane-up",
  sentence: {
    before:
      "Waves wash around the sea stacks as clouds roll in from the ocean, and the camera ",
    after: " over the cliffs.",
  },
  labels: [
    { phrase: "waves", point: { x: 0.25, y: 0.7 } },
    { phrase: "sea stacks", point: { x: 0.46, y: 0.47 } },
    { phrase: "clouds", point: { x: 0.45, y: 0.2 } },
  ],
  additions: [
    "spray bursts off the rocks",
    "seabirds circle",
    "grass ripples in the wind",
    "sunlight breaks through",
  ],
  keepStill: { kept: ["the cliffs"], suggested: ["the horizon"] },
};
