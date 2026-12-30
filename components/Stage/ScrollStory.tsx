"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import { scrollPxPerScene, tree } from "@/lib/scenes";
import {
  sceneIndexAt,
  storyProgress,
  tracks,
  transitions,
  type Track,
  unitOf,
  valueAt,
} from "@/lib/storyMotion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ScrollStoryProps {
  className: string;
  style?: CSSProperties;
  children: ReactNode;
}

/**
 * The tall scroll wrapper. Builds one scrubbed GSAP timeline from the motion
 * tracks and keeps the current scene index in `data-scene` (no React state).
 * Elements to animate are found by their `data-anim` attribute; scene dots by
 * `data-scene-dot`.
 *
 * The layout (desktop or phone) is pure CSS. Offsets are measured from it on
 * every refresh: one stage px from [data-stage] and its --stage-w, one tree-box
 * px from [data-tree-box], and the drop lift from --drop-lift.
 */
export default function ScrollStory({ className, style, children }: ScrollStoryProps) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;

      const stageEl = el.querySelector<HTMLElement>("[data-stage]");
      const treeEl = el.querySelector<HTMLElement>("[data-tree-box]");
      if (!stageEl || !treeEl) return;
      const cssNumber = (name: string) =>
        parseFloat(getComputedStyle(stageEl).getPropertyValue(name)) || 0;
      /** One stage px in CSS px (--u). */
      const stagePx = () => stageEl.getBoundingClientRect().width / cssNumber("--stage-w");
      /** One tree-box px in CSS px (--t). */
      const treePx = () => treeEl.getBoundingClientRect().width / tree.width;
      const pxPer = (t: Track) => (t.space === "tree" ? treePx() : stagePx());
      const lift = () => cssNumber("--drop-lift");

      const dots = Array.from(
        el.querySelectorAll<HTMLButtonElement>("[data-scene-dot]"),
      );
      let trigger: ScrollTrigger | undefined;
      let reduce = false;
      let current = -1;

      const showScene = (n: number) => {
        if (n === current) return;
        current = n;
        el.dataset.scene = String(n);
        dots.forEach((d, i) =>
          i === n
            ? d.setAttribute("aria-current", "step")
            : d.removeAttribute("aria-current"),
        );
      };

      const mm = gsap.matchMedia();
      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          reduce = Boolean(ctx.conditions?.reduce);

          const tl = gsap.timeline({
            // 2D transforms only: force3D would keep every animated element on
            // its own GPU layer, rasterised once and then scaled.
            defaults: { duration: transitions, force3D: false },
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: () => `+=${transitions * scrollPxPerScene}`,
              scrub: reduce ? true : 0.4,
              // Offsets are in stage px; re-measure them after a resize.
              invalidateOnRefresh: true,
              // A refresh re-renders the timeline at 0 (firing onUpdate) and
              // then restores it silently, so sync the scene from the scroll.
              onRefresh: (self) =>
                showScene(sceneIndexAt(storyProgress(self.progress * transitions))),
            },
            onUpdate: () =>
              showScene(sceneIndexAt(storyProgress(tl.progress() * transitions))),
          });

          for (const t of tracks) {
            const targets = el.querySelectorAll(`[data-anim="${t.target}"]`);
            if (!targets.length) continue;
            const unit = unitOf(t.prop);

            if (t.only === "motion" && reduce) {
              gsap.set(targets, { [t.prop]: `${t.rest ?? t.to}${unit}` });
              continue;
            }
            if (t.only === "reduced" && !reduce) continue;

            // Each tween spans the whole timeline. Its ease maps the linear
            // timeline position to the track's value, so every value follows
            // the prototype's maths exactly. GSAP renders the start from the
            // `from` value without the ease, so the tween runs between the real
            // start and end values; a track that ends where it started (text
            // fading in and out) gets a nominal span of 1. The ease does not
            // depend on the start value, so a drop's lift only moves its ends.
            const v0 = valueAt(t, 0);
            const span = valueAt(t, transitions) - v0 || 1;
            const at = (p: number, v: number) =>
              t.prop === "y"
                ? () => valueAt(t, p, lift()) * pxPer(t)
                : `${v}${unit}`;
            tl.fromTo(
              targets,
              { [t.prop]: at(0, v0) },
              {
                [t.prop]: at(transitions, v0 + span),
                ease: (x: number) =>
                  (valueAt(t, storyProgress(x * transitions)) - v0) / span,
              },
              0,
            );
          }

          trigger = tl.scrollTrigger;
          showScene(sceneIndexAt(storyProgress(tl.progress() * transitions)));
        },
      );

      const onDot = (e: MouseEvent) => {
        const n = Number((e.currentTarget as HTMLElement).dataset.sceneDot);
        if (!trigger || Number.isNaN(n)) return;
        window.scrollTo({
          top: trigger.start + n * scrollPxPerScene,
          behavior: reduce ? "auto" : "smooth",
        });
      };
      dots.forEach((d) => d.addEventListener("click", onDot));

      return () => {
        dots.forEach((d) => d.removeEventListener("click", onDot));
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className={className} style={style} data-scene="0">
      {children}
    </div>
  );
}
