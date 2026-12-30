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
  /** Headline lines on desktop, rendered with a line break between each. */
  headline: readonly string[];
  /** The same words in two lines, for the phone layout (docs/MOBILE.md). */
  phoneHeadline: readonly [string, string];
  /** Phone headline size in phone stage px, when not the default 56. */
  phoneHeadlineSize?: number;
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

/**
 * Phone layout (docs/MOBILE.md): portrait screens up to 1024px wide, on a
 * 390x844 stage. Stage.module.css lays it out; these numbers give the images
 * their `sizes` and must match it.
 */
export const phone = {
  media: "(orientation: portrait) and (max-width: 1024px)",
  stage: { width: 390, height: 844 },
  treeScale: 0.7,
  /** Gifts in tree-box px, before the tree's scale. */
  gifts: { left: 40, top: 542, width: 508, height: 173 },
  /** snow-ground-mobile.webp in stage px; it widens to cover wider screens. */
  ground: { width: 430, height: 300 },
} as const;

export const scenes: readonly Scene[] = [
  {
    id: 1,
    headline: ["Fresh", "from the", "forest"],
    phoneHeadline: ["Fresh from", "the forest"],
    caption: "A real tree, ready to dress up",
    background: "#2C6473",
    halo: "#BA7078",
    glow: "#FFCB7D",
  },
  {
    id: 2,
    headline: ["Let there", "be light"],
    phoneHeadline: ["Let there", "be light"],
    caption: "Warm gold lights, no tangles",
    background: "#14283F",
    halo: "#7C5560",
    glow: "#FFB95A",
  },
  {
    id: 3,
    headline: ["Hang the", "red &", "gold"],
    phoneHeadline: ["Hang the", "red & gold"],
    caption: "Glass baubles in berry and gold",
    background: "#6B1830",
    halo: "#C04A45",
    glow: "#FFB46A",
  },
  {
    id: 4,
    headline: ["Then add", "something", "sweet"],
    phoneHeadline: ["Then add", "something sweet"],
    phoneHeadlineSize: 41,
    caption: "Velvet bows and gingerbread men",
    background: "#6E3A1C",
    halo: "#C67F3E",
    glow: "#FFDC98",
  },
  {
    id: 5,
    headline: ["Reach", "for the", "star"],
    phoneHeadline: ["Reach for", "the star"],
    caption: "One gold star to finish it off",
    background: "#1B2560",
    halo: "#6A519C",
    glow: "#FFD37A",
  },
  {
    id: 6,
    headline: ["Take me", "home"],
    phoneHeadline: ["Take me", "home"],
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

/**
 * Phone playback (docs/MOBILE.md): each swipe chooses a scene and the story
 * plays to it at its own pace. Seconds for each transition going forward,
 * named by what it adds; going back takes `backFactor` as long.
 */
export const phoneSceneSeconds = {
  lights: 1.4,
  baubles: 2,
  sweets: 2.2,
  star: 1.5,
  gifts: 1.5,
  /** Going back, as a share of the forward time. */
  backFactor: 0.5,
  /** A new target before the last one is reached: the rest plays this much faster. */
  catchUpFactor: 0.6,
  /** Reduced motion: every change is a short cross-fade of this length. */
  reduced: 0.4,
  /** Headline cross-fade: the old text fades out, then the new one fades in. */
  textOut: 0.2,
  textIn: 0.3,
} as const;

/** Forward seconds of each transition, in order (scene 1 to 2 first). */
export const phoneTransitionSeconds = [
  phoneSceneSeconds.lights,
  phoneSceneSeconds.baubles,
  phoneSceneSeconds.sweets,
  phoneSceneSeconds.star,
  phoneSceneSeconds.gifts,
] as const;

const amount = "€150";
const deliveredBy = "delivered by 20\u00a0December";

export const price = {
  amount,
  note: `Tree, lights and every ornament, ${deliveredBy}`,
  /** Line above the button in the last scene, phone layout only. */
  phoneNote: `${amount}, ${deliveredBy}`,
} as const;

export const cta = {
  default: `Order for ${amount}`,
  last: "Send me this tree",
  href: "#order",
} as const;

export const scrollHint = "Scroll to dress the tree";

/** A length of `n` stage px (--u is one stage px, set on the stage). */
export const u = (n: number) => `calc(var(--u) * ${n})`;

/**
 * Sky background for a scene: dark gradient behind the text, glow, halo, base
 * colour. The geometry (--sky-shade, --glow-at, --glow-size, --halo-size) is
 * set per layout in Stage.module.css; only the colours are per scene.
 */
export function skyBackground(scene: Scene): string {
  return [
    "var(--sky-shade)",
    `radial-gradient(var(--glow-size) at var(--glow-at), ${scene.glow}, transparent)`,
    `radial-gradient(var(--halo-size) at var(--glow-at), ${scene.halo} 26%, transparent 100%)`,
    scene.background,
  ].join(", ");
}

export interface HeadlineRun {
  /** Words with no line break between them in either layout. */
  text: string;
  /** Line break before this run on desktop / on phones. */
  breakDesktop: boolean;
  breakPhone: boolean;
}

/**
 * The headline as runs of words, each marked with where the desktop and phone
 * lines break. Rendered once, so it is one heading and read once; each layout
 * hides the other layout's breaks.
 */
export function headlineRuns(scene: Scene): HeadlineRun[] {
  const ends = (lines: readonly string[]) => {
    const out = new Set<number>();
    let n = 0;
    for (const line of lines.slice(0, -1)) out.add((n += line.split(" ").length) - 1);
    return out;
  };
  const words = scene.headline.join(" ").split(" ");
  if (scene.phoneHeadline.join(" ") !== words.join(" ")) {
    throw new Error(`Scene ${scene.id}: phone headline must use the same words`);
  }
  const desktop = ends(scene.headline);
  const phone = ends(scene.phoneHeadline);
  const runs: HeadlineRun[] = [];
  words.forEach((text, i) => {
    const breakDesktop = desktop.has(i - 1);
    const breakPhone = phone.has(i - 1);
    const last = runs.at(-1);
    if (last && !breakDesktop && !breakPhone) last.text += ` ${text}`;
    else runs.push({ text, breakDesktop, breakPhone });
  });
  return runs;
}
