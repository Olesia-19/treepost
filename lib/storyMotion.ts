// Scroll story motion, ported from the timing and easing maths in
// docs/scroll-prototype.txt.
//
// Every animated value is a Track: it goes from `from` to `to` following
// `curve(p)`, where p is story progress from 0 (scene 1) to 5 (scene 6).
// The server renders each track at p = 0 for the first frame, and the client
// turns each track into a scrubbed GSAP tween on one timeline.

import { baubles, scenes, sweets } from "./scenes";

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Smoothstep. */
export const smooth = (t: number) => t * t * (3 - 2 * t);
/** Ease out with a small overshoot, used for drops. */
export const back = (t: number) =>
  1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

/** Number of scene transitions. */
export const transitions = scenes.length - 1;

/**
 * Story progress p for raw scroll progress (0 to `transitions`, linear in
 * scroll). Each scene rests for the first and last 10% of its segment.
 */
export function storyProgress(raw: number): number {
  const r = clamp(raw, 0, transitions);
  const i = Math.min(transitions - 1, Math.floor(r));
  return i + smooth(clamp((r - i - 0.1) / 0.8));
}

/** Index (0-based) of the scene closest to progress p. */
export const sceneIndexAt = (p: number) => Math.round(p);

export type TrackProp = "y" | "rotation" | "opacity" | "--lit";

export interface Track {
  /** Value of the element's data-anim attribute. */
  target: string;
  prop: TrackProp;
  from: number;
  to: number;
  /** 0 = from, 1 = to; may overshoot. */
  curve: (p: number) => number;
  /** "motion": only without reduced motion. "reduced": only with it. */
  only?: "motion" | "reduced";
  /** Value to hold when a motion track is off (reduced motion). */
  rest?: number;
  /** Coordinate space of a y offset: stage px (default) or tree-box px. */
  space?: "stage" | "tree";
  /**
   * A drop: its start is raised by the layout's --drop-lift (tree-box px, 0 on
   * desktop), so it starts above the visible screen on phones too.
   */
  lift?: boolean;
  /**
   * Text (headlines, hint, price note): in the timeline only where it is
   * scrubbed (desktop). On phones the text cross-fades on its own when the
   * target scene changes, so the new headline shows at once.
   */
  text?: boolean;
}

/** CSS variable holding one px of each coordinate space. */
export const spaceVar = (t: Track) => (t.space === "tree" ? "--t" : "--u");

export const unitOf = (prop: TrackProp) =>
  prop === "y" ? "px" : prop === "rotation" ? "deg" : prop === "--lit" ? "%" : "";

export const valueAt = (t: Track, p: number, lift = 0) => {
  const from = t.lift ? t.from - lift : t.from;
  return from + (t.to - from) * t.curve(p);
};

const star = (p: number) => clamp((p - 3.15) / 0.75);
const gift = (p: number) => clamp((p - 4.3) / 0.6);

function ornamentTracks(): Track[] {
  const out: Track[] = [];
  const groups = [
    { list: baubles, group: 1, key: "bauble" },
    { list: sweets, group: 2, key: "sweet" },
  ];
  for (const { list, group, key } of groups) {
    list.forEach((o, j) => {
      const t = (p: number) => clamp((p - group - 0.06 - j * 0.05) / 0.42);
      const target = `${key}-${j}`;
      out.push(
        { target, prop: "opacity", from: 0, to: 1, curve: (p) => clamp(t(p) * 5) },
        {
          target,
          prop: "y",
          from: -(o.top + 160),
          to: 0,
          curve: (p) => back(t(p)),
          only: "motion",
          rest: 0,
          space: "tree",
          lift: true,
        },
        {
          target,
          prop: "rotation",
          from: o.rotate + 28,
          to: o.rotate,
          curve: (p) => back(t(p)),
          only: "motion",
          rest: o.rotate,
        },
      );
    });
  }
  return out;
}

function sceneTracks(): Track[] {
  const out: Track[] = [];
  scenes.forEach((_, n) => {
    // Skies cross-fade in; sky 1 is always fully visible underneath.
    if (n > 0) {
      out.push({
        target: `sky-${n}`,
        prop: "opacity",
        from: 0,
        to: 1,
        curve: (p) => clamp(p - n + 1),
      });
    }
    // Text: old moves up and fades, new rises from below.
    out.push(
      {
        target: `text-${n}`,
        prop: "opacity",
        from: 0,
        to: 1,
        curve: (p) => smooth(clamp(1 - Math.abs(p - n) * 1.9)),
        text: true,
      },
      {
        target: `text-${n}`,
        prop: "y",
        from: n * 150,
        to: (n - transitions) * 150,
        curve: (p) => p / transitions,
        only: "motion",
        rest: 0,
        text: true,
      },
    );
  });
  return out;
}

export const tracks: readonly Track[] = [
  ...sceneTracks(),
  {
    target: "brush",
    prop: "rotation",
    from: -2.7,
    to: transitions * 1.1 - 2.7,
    curve: (p) => p / transitions,
    only: "motion",
    rest: -2.7,
  },
  // Lights reveal top to bottom with a soft mask; with reduced motion they fade.
  {
    target: "lights",
    prop: "--lit",
    from: 0,
    to: 125,
    curve: (p) => clamp(p),
    only: "motion",
    rest: 125,
  },
  {
    target: "lights",
    prop: "opacity",
    from: 0,
    to: 1,
    curve: (p) => clamp(p),
    only: "reduced",
  },
  ...ornamentTracks(),
  {
    target: "star",
    prop: "y",
    from: -190,
    to: 0,
    curve: (p) => back(star(p)),
    only: "motion",
    rest: 0,
    space: "tree",
    lift: true,
  },
  { target: "star", prop: "opacity", from: 0, to: 1, curve: (p) => clamp(star(p) * 4) },
  {
    target: "front",
    prop: "opacity",
    from: 0,
    to: 1,
    curve: (p) => (star(p) > 0 ? 1 : 0),
  },
  {
    target: "burst",
    prop: "opacity",
    from: 0,
    to: 1,
    curve: (p) => smooth(clamp((star(p) - 0.6) / 0.4)),
  },
  {
    target: "gifts",
    prop: "y",
    from: 60,
    to: 0,
    curve: (p) => smooth(gift(p)),
    only: "motion",
    rest: 0,
  },
  { target: "gifts", prop: "opacity", from: 0, to: 1, curve: (p) => smooth(gift(p)) },
  {
    target: "hint",
    prop: "opacity",
    from: 0,
    to: 1,
    curve: (p) => clamp(1 - p * 5),
    text: true,
  },
  // Phone layout only: the price line above the button, the hint's mirror image.
  {
    target: "note",
    prop: "opacity",
    from: 0,
    to: 1,
    curve: (p) => clamp((p - transitions + 0.2) * 5),
    text: true,
  },
];

/**
 * Inline style for the first frame (p = 0, full motion), so the server HTML
 * matches what the timeline renders on hydration.
 */
export function initialStyle(
  target: string,
  baseTransform = "",
): Record<string, string | number> {
  const style: Record<string, string | number> = {};
  const transform: string[] = [];
  for (const t of tracks) {
    if (t.target !== target || t.only === "reduced") continue;
    const v = Math.round(valueAt(t, 0) * 1000) / 1000;
    // A drop's lift scales with (1 - curve(0)), the share of the drop still to go.
    const lift = t.lift ? Math.round((1 - t.curve(0)) * 1000) / 1000 : 0;
    const by = lift ? `(${v} - var(--drop-lift) * ${lift})` : v;
    if (t.prop === "y") transform.unshift(`translateY(calc(var(${spaceVar(t)}) * ${by}))`);
    else if (t.prop === "rotation") transform.push(`rotate(${v}deg)`);
    else if (t.prop === "opacity") style.opacity = v;
    else style[t.prop] = `${v}%`;
  }
  if (baseTransform) transform.push(baseTransform);
  if (transform.length) style.transform = transform.join(" ");
  return style;
}
