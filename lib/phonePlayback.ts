// Phone playback (docs/MOBILE.md): the swipe chooses the scene and the
// timeline plays to it at its own pace. Pure functions, used by ScrollStory.
//
// "raw" is scroll progress in scenes: 0 at scene 1, 1 at scene 2, and so on.
// Timeline time uses the same scale (the timeline is `transitions` long).

import { phoneTransitionSeconds } from "./scenes";
import { clamp, smooth, tracks, transitions, valueAt } from "./storyMotion";

/** How far (in scenes) the scroll must move toward a scene to choose it. */
export const COMMIT = 0.15;
/** Scroll that must go the other way before the direction counts as reversed. */
export const HYSTERESIS = 0.04;
/** Scroll within this of a scene, at rest, counts as resting on it. */
export const AT_SCENE = 0.02;

/**
 * Follows the real scroll and chooses the target scene. Moving forward, the
 * target is the scene the scroll has gone COMMIT past; moving back, likewise
 * in reverse, so several quick swipes move the target with the scroll. The
 * direction only flips after HYSTERESIS of scroll the other way, so a finger
 * resting near the threshold does not make the target flicker.
 */
export class TargetTracker {
  target: number;
  private dir = 0;
  private turn: number;

  constructor(raw: number) {
    this.target = this.rest(raw) ?? Math.round(clamp(raw, 0, transitions));
    this.turn = raw;
  }

  /** New scroll position; returns the target. */
  update(raw: number): number {
    const r = clamp(raw, 0, transitions);
    // `turn` is the furthest point reached in the current direction (or the
    // resting point before any): moving HYSTERESIS back from it flips the
    // direction.
    if (this.dir >= 0 && r > this.turn + (this.dir === 0 ? HYSTERESIS : 0)) {
      this.dir = 1;
      this.turn = r;
    } else if (this.dir <= 0 && r < this.turn - (this.dir === 0 ? HYSTERESIS : 0)) {
      this.dir = -1;
      this.turn = r;
    } else if (this.dir > 0 && r < this.turn - HYSTERESIS) {
      this.dir = -1;
      this.turn = r;
    } else if (this.dir < 0 && r > this.turn + HYSTERESIS) {
      this.dir = 1;
      this.turn = r;
    }
    if (this.dir > 0) this.target = Math.max(this.target, Math.ceil(r - COMMIT));
    if (this.dir < 0) this.target = Math.min(this.target, Math.floor(r + COMMIT));
    return this.target;
  }

  /** The scroll has come to rest: on a scene, that scene is the target. */
  rest(raw: number): number | undefined {
    const r = clamp(raw, 0, transitions);
    const n = Math.round(r);
    if (Math.abs(r - n) > AT_SCENE) return undefined;
    this.target = n;
    this.dir = 0;
    this.turn = r;
    return n;
  }
}

/**
 * Where, in story progress, transition k's own motion ends (the last bauble
 * landing, the gifts rising...). Found from the tracks; the skies, brush and
 * text change all the way through, so they do not count.
 */
function motionEnd(k: number): number {
  const moving = tracks.filter(
    (t) => !t.text && !t.target.startsWith("sky-") && t.target !== "brush",
  );
  const step = 0.002;
  let end = k;
  for (let p = k; p <= k + 1; p += step) {
    if (moving.some((t) => Math.abs(valueAt(t, p + step) - valueAt(t, p)) > 1e-6)) end = p + step;
  }
  return Math.min(end, k + 1);
}

/** x for which smooth(x) = y (smooth is increasing on 0..1). */
function unsmooth(y: number): number {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (smooth(mid) < y) lo = mid;
    else hi = mid;
  }
  return hi;
}

/**
 * Seconds for each whole transition, so that its own motion takes the time in
 * phoneSceneSeconds; the sky finishes its cross-fade after it.
 */
const segmentSeconds = phoneTransitionSeconds.map(
  (s, k) => s / unsmooth(motionEnd(k) - k),
);

/** Seconds of playback from scene 1 up to the start of each transition. */
const cumulative = segmentSeconds.reduce<number[]>(
  (acc, s) => [...acc, acc[acc.length - 1] + s],
  [0],
);

/**
 * Playback position in seconds for a timeline time. Each scene rests for the
 * first and last 10% of its stretch of the timeline; those parts take no
 * seconds, so playback never waits on a still picture.
 */
export function secondsAt(time: number): number {
  const t = clamp(time, 0, transitions);
  const k = Math.min(transitions - 1, Math.floor(t));
  const f = clamp((t - k - 0.1) / 0.8);
  return cumulative[k] + f * segmentSeconds[k];
}

/** Timeline time for a playback position in seconds (inverse of secondsAt). */
export function timeAt(seconds: number): number {
  const s = clamp(seconds, 0, cumulative[transitions]);
  let k = 0;
  while (k < transitions - 1 && s > cumulative[k + 1]) k++;
  const f = (s - cumulative[k]) / segmentSeconds[k];
  if (f <= 0) return k;
  if (f >= 1) return k + 1;
  return k + 0.1 + 0.8 * f;
}
