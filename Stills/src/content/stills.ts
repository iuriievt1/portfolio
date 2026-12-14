export const STILL_TAGS = {
  lighthouse: ["lighthouses", "beacon"],
  night: ["nights", "nighttime", "dark", "midnight", "blue hour"],
  stars: ["star", "starry", "galaxy", "milky way", "cosmos"],
  sky: ["skies"],
  sea: ["seas", "ocean", "oceans", "wave", "waves", "surf"],
  coast: ["coastline", "coastal", "shore", "seaside"],
  cliffs: ["cliff", "rocks", "rocky"],
  clouds: ["cloud", "cloudy", "overcast", "storm"],
  aurora: ["auroras", "northern lights"],
  mountains: ["mountain", "peak", "peaks", "alps", "summit", "hill", "hills"],
  city: [
    "cities",
    "town",
    "skyline",
    "downtown",
    "urban",
    "buildings",
    "skyscrapers",
  ],
  bridge: ["bridges"],
  river: ["rivers", "stream", "creek"],
  street: ["streets", "avenue", "neon"],
  sunset: ["sunsets", "sunrise", "dusk", "dawn", "golden hour"],
  snow: ["snowy", "winter", "ice", "frozen", "frost"],
  forest: ["forests", "woods", "tree", "trees", "pine", "pines"],
  lake: ["lakes", "pond"],
  fog: ["foggy", "mist", "misty", "haze"],
  autumn: ["fall", "leaves"],
  waterfall: ["waterfalls", "falls"],
  desert: ["deserts", "dune", "dunes", "sand"],
  flowers: ["flower", "tulip", "tulips", "bloom", "blossom", "wildflowers"],
  tulips: ["tulip"],
  field: ["fields", "meadow", "meadows", "grass"],
  animal: [
    "animals",
    "wildlife",
    "bear",
    "bears",
    "horse",
    "horses",
    "dog",
    "dogs",
    "wolf",
    "deer",
    "fox",
    "cat",
  ],
  bear: ["bears"],
  horse: ["horses"],
  dog: ["dogs", "puppy", "husky"],
  beach: ["beaches"],
  pier: ["piers", "jetty", "dock"],
} as const satisfies Record<string, readonly string[]>;

export type StillTag = keyof typeof STILL_TAGS;

export type CatalogStill = {
  src: string;
  alt: string;
  tags: readonly StillTag[];
};

export const STILL_CATALOG: readonly CatalogStill[] = [
  {
    src: "/stills/lighthouse-stars.jpg",
    alt: "Lighthouse under a starry night sky",
    tags: ["lighthouse", "night", "stars", "sky"],
  },
  {
    src: "/stills/lighthouse-cliff.jpg",
    alt: "Red and white lighthouse below chalk cliffs",
    tags: ["lighthouse", "sea", "coast", "cliffs"],
  },
  {
    src: "/stills/lighthouse-coast.jpg",
    alt: "Black and white lighthouse on a rocky coast",
    tags: ["lighthouse", "coast", "clouds"],
  },
  {
    src: "/stills/milky-way.jpg",
    alt: "Person standing under the Milky Way",
    tags: ["night", "stars", "sky"],
  },
  {
    src: "/stills/aurora.jpg",
    alt: "Northern lights over dark hills",
    tags: ["night", "aurora", "sky", "mountains"],
  },
  {
    src: "/stills/bridge-night.jpg",
    alt: "Brooklyn Bridge and the Manhattan skyline at night",
    tags: ["city", "night", "bridge", "river"],
  },
  {
    src: "/stills/times-square.jpg",
    alt: "Neon signs in Times Square at night",
    tags: ["city", "night", "street"],
  },
  {
    src: "/stills/golden-gate.jpg",
    alt: "Golden Gate Bridge at sunset",
    tags: ["city", "bridge", "sunset", "sea"],
  },
  {
    src: "/stills/snowy-peaks.jpg",
    alt: "Snow-covered peaks under a clear sky",
    tags: ["mountains", "snow", "sky"],
  },
  {
    src: "/stills/snowy-forest.jpg",
    alt: "Snowy path through a winter forest",
    tags: ["snow", "forest"],
  },
  {
    src: "/stills/mountain-lake.jpg",
    alt: "Wooden pier on a mountain lake",
    tags: ["lake", "mountains", "forest", "pier"],
  },
  {
    src: "/stills/pine-forest.jpg",
    alt: "Tall pines in a green forest",
    tags: ["forest"],
  },
  {
    src: "/stills/foggy-forest.jpg",
    alt: "Autumn path through a foggy forest",
    tags: ["forest", "fog", "autumn"],
  },
  {
    src: "/stills/waterfall.jpg",
    alt: "Waterfall in a mossy green gorge",
    tags: ["waterfall", "river", "forest"],
  },
  {
    src: "/stills/dunes.jpg",
    alt: "Sand dunes with a lone jeep",
    tags: ["desert"],
  },
  {
    src: "/stills/desert-dusk.jpg",
    alt: "Desert dunes at dusk",
    tags: ["desert", "sunset"],
  },
  {
    src: "/stills/tulips.jpg",
    alt: "Orange tulips in bloom",
    tags: ["flowers", "tulips"],
  },
  {
    src: "/stills/flower-field.jpg",
    alt: "Field of blue wildflowers",
    tags: ["flowers", "field"],
  },
  {
    src: "/stills/bear.jpg",
    alt: "Brown bear looking into the camera",
    tags: ["animal", "bear"],
  },
  {
    src: "/stills/horses.jpg",
    alt: "Horses grazing on a meadow",
    tags: ["animal", "horse", "field"],
  },
  {
    src: "/stills/husky.jpg",
    alt: "Husky in a harness",
    tags: ["animal", "dog"],
  },
  {
    src: "/stills/beach-waves.jpg",
    alt: "Waves rolling onto a sandy beach",
    tags: ["sea", "beach"],
  },
  {
    src: "/stills/sunset-coast.jpg",
    alt: "Rock off the coast at sunset",
    tags: ["sea", "coast", "sunset"],
  },
  {
    src: "/stills/foggy-pier.jpg",
    alt: "Long pier fading into fog",
    tags: ["sea", "pier", "fog"],
  },
];
