// Scene data for the Treepost story, moved from docs/scene-data.json.
// Every position is in px on the 1440x810 stage. Bauble, sweet, star and
// tree-front positions are relative to the 588x730 tree box, before its scale.

export type ImageName =
  | "bauble-red.webp"
  | "bauble-gold.webp"
  | "bow.webp"
  | "gingerbread.webp"
  | "star.webp"
  | "tree-front.webp"
  | "gifts.webp"
  | "snow-ground.webp";

export type SceneId = 1 | 2 | 3 | 4 | 5 | 6;

export interface Scene {
  id: SceneId;
  /** Headline lines, rendered with a line break between each. */
  headline: readonly string[];
  caption: string;
  /** Sky base colour. */
  background: string;
  /** Wide halo behind the tree. */
  halo: string;
  /** Small warm glow behind the tree. */
  glow: string;
}

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Ornament {
  image: ImageName;
  left: number;
  top: number;
  width: number;
  /** Resting rotation in degrees. */
  rotate: number;
}

export interface PlacedImage {
  image: ImageName;
  left: number;
  top: number;
  width: number;
  height?: number;
}

export const stage = { width: 1440, height: 810 } as const;

export const tree = {
  left: 716,
  top: 72,
  width: 588,
  height: 730,
  scale: 1.05,
  origin: "50% 100%",
} as const;

/** Centre of the sky halo and glow, behind the tree. */
export const glowCentre = { x: 1010, y: 480 } as const;

export const scenes: readonly Scene[] = [
  {
    id: 1,
    headline: ["Fresh", "from the", "forest"],
    caption: "A real tree, ready to dress up",
    background: "#2C6473",
    halo: "#BA7078",
    glow: "#FFCB7D",
  },
  {
    id: 2,
    headline: ["Let there", "be light"],
    caption: "Warm gold lights, no tangles",
    background: "#14283F",
    halo: "#7C5560",
    glow: "#FFB95A",
  },
  {
    id: 3,
    headline: ["Hang the", "red &", "gold"],
    caption: "Glass baubles in berry and gold",
    background: "#6B1830",
    halo: "#C04A45",
    glow: "#FFB46A",
  },
  {
    id: 4,
    headline: ["Then add", "something", "sweet"],
    caption: "Velvet bows and gingerbread men",
    background: "#6E3A1C",
    halo: "#C67F3E",
    glow: "#FFDC98",
  },
  {
    id: 5,
    headline: ["Reach", "for the", "star"],
    caption: "One gold star to finish it off",
    background: "#1B2560",
    halo: "#6A519C",
    glow: "#FFD37A",
  },
  {
    id: 6,
    headline: ["Take me", "home"],
    caption: "All dressed up and ready to go",
    background: "#1D4A3A",
    halo: "#8C9A50",
    glow: "#FFDF92",
  },
];

export const baubles: readonly Ornament[] = [
  { image: "bauble-red.webp", left: 255, top: 215, width: 42, rotate: -5 },
  { image: "bauble-gold.webp", left: 315, top: 266, width: 40, rotate: 5 },
  { image: "bauble-red.webp", left: 344, top: 339, width: 46, rotate: -6 },
  { image: "bauble-gold.webp", left: 222, top: 369, width: 44, rotate: -6 },
  { image: "bauble-red.webp", left: 279, top: 431, width: 48, rotate: -3 },
  { image: "bauble-red.webp", left: 134, top: 449, width: 50, rotate: 5 },
  { image: "bauble-gold.webp", left: 187, top: 515, width: 50, rotate: -3 },
  { image: "bauble-gold.webp", left: 351, top: 555, width: 50, rotate: 5 },
  { image: "bauble-red.webp", left: 267, top: 580, width: 54, rotate: -5 },
];

export const sweets: readonly Ornament[] = [
  { image: "gingerbread.webp", left: 214, top: 263, width: 42, rotate: -8 },
  { image: "bow.webp", left: 269, top: 310, width: 56, rotate: 0 },
  { image: "bow.webp", left: 140, top: 372, width: 56, rotate: 7 },
  { image: "bow.webp", left: 403, top: 350, width: 52, rotate: -7 },
  { image: "gingerbread.webp", left: 341, top: 405, width: 48, rotate: 8 },
  { image: "gingerbread.webp", left: 196, top: 434, width: 48, rotate: -7 },
  { image: "bow.webp", left: 277, top: 493, width: 64, rotate: 3 },
  { image: "gingerbread.webp", left: 366, top: 474, width: 50, rotate: -6 },
  { image: "gingerbread.webp", left: 121, top: 526, width: 52, rotate: 8 },
  { image: "bow.webp", left: 445, top: 515, width: 56, rotate: -8 },
];

export const star: PlacedImage = {
  image: "star.webp",
  left: 226,
  top: -14,
  width: 136,
};

export const treeFront: PlacedImage & Box = {
  image: "tree-front.webp",
  left: 0,
  top: 0,
  width: 588,
  height: 186,
};

export const gifts: PlacedImage & Box = {
  image: "gifts.webp",
  left: 758,
  top: 632,
  width: 500,
  height: 170,
};

export const snowGround: PlacedImage & Box = {
  image: "snow-ground.webp",
  left: 0,
  top: 600,
  width: 1440,
  height: 210,
};

export const colors = {
  text: "#FDEFD2",
  button: "#8E1B2C",
  buttonText: "#FFF3DC",
} as const;

export const scrollPxPerScene = 800;

export const price = {
  amount: "€150",
  note: "Tree, lights and every ornament, delivered by 20\u00a0December",
} as const;

export const cta = {
  default: "Order for €150",
  last: "Send me this tree",
  href: "#order",
} as const;

export const scrollHint = "Scroll to dress the tree";

/** A length of `n` stage px (--u is one stage px, set on the stage). */
export const u = (n: number) => `calc(var(--u) * ${n})`;

/** Sky background for a scene: dark text-side gradient, glow, halo, base colour. */
export function skyBackground(scene: Scene): string {
  const at = `at calc(var(--bleed-x) + ${u(glowCentre.x)}) calc(var(--bleed-y) + ${u(glowCentre.y)})`;
  return [
    "linear-gradient(105deg, rgba(0,0,0,.28), rgba(0,0,0,0) 60%)",
    `radial-gradient(${u(420)} ${u(400)} ${at}, ${scene.glow}, transparent)`,
    `radial-gradient(${u(760)} ${u(660)} ${at}, ${scene.halo} 26%, transparent 100%)`,
    scene.background,
  ].join(", ");
}
