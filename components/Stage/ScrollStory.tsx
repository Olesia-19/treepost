"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import { phone, phoneSceneSeconds, scenes, scrollPxPerScene, tree } from "@/lib/scenes";
import { secondsAt, TargetTracker, timeAt } from "@/lib/phonePlayback";
import {
  clamp,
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
 * The tall scroll wrapper. Builds one GSAP timeline from the motion tracks and
 * keeps the current scene index in `data-scene` (no React state). Elements to
 * animate are found by their `data-anim` attribute; scene dots by
 * `data-scene-dot`.
 *
 * Desktop scrubs the timeline with the scroll. On phones (docs/MOBILE.md) CSS
 * snaps the scroll to one scene per swipe, and the timeline plays to the
 * chosen scene at its own pace; the text cross-fades on its own.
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

      /** Adds every track to `tl`, each tween spanning the whole timeline. */
      const addTracks = (tl: gsap.core.Timeline, withText: boolean) => {
        for (const t of tracks) {
          if (t.text && !withText) continue;
          const targets = el.querySelectorAll(`[data-anim="${t.target}"]`);
          if (!targets.length) continue;
          const unit = unitOf(t.prop);

          if (t.only === "motion" && reduce) {
            gsap.set(targets, { [t.prop]: `${t.rest ?? t.to}${unit}` });
            continue;
          }
          if (t.only === "reduced" && !reduce) continue;

          // Each tween's ease maps the linear timeline position to the track's
          // value, so every value follows the prototype's maths exactly. GSAP
          // renders the start from the `from` value without the ease, so the
          // tween runs between the real start and end values; a track that ends
          // where it started (text fading in and out) gets a nominal span of 1.
          // The ease does not depend on the start value, so a drop's lift only
          // moves its ends.
          const v0 = valueAt(t, 0);
          const span = valueAt(t, transitions) - v0 || 1;
          const at = (p: number, v: number) =>
            t.prop === "y" ? () => valueAt(t, p, lift()) * pxPer(t) : `${v}${unit}`;
          tl.fromTo(
            targets,
            { [t.prop]: at(0, v0) },
            {
              [t.prop]: at(transitions, v0 + span),
              ease: (x: number) => (valueAt(t, storyProgress(x * transitions)) - v0) / span,
            },
            0,
          );
        }
      };

      // 2D transforms only: force3D would keep every animated element on its
      // own GPU layer, rasterised once and then scaled.
      const defaults = { duration: transitions, force3D: false };

      const mm = gsap.matchMedia();
      mm.add(
        {
          phone: phone.media,
          motion: "(prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          reduce = Boolean(ctx.conditions?.reduce);
          if (ctx.conditions?.phone) return playOnPhone();

          // Desktop: the timeline is scrubbed by the scroll.
          const tl = gsap.timeline({
            defaults,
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
          addTracks(tl, true);
          trigger = tl.scrollTrigger;
          showScene(sceneIndexAt(storyProgress(tl.progress() * transitions)));
        },
      );

      /**
       * Phones: the swipe chooses the scene (TargetTracker follows the scroll)
       * and the paused timeline plays to it: each transition takes its time in
       * phoneSceneSeconds, going back half as long. A new target mid-play
       * carries on from where the story is, faster. The text cross-fades on its
       * own: the old headline fades out, then the new one fades in.
       */
      function playOnPhone() {
        const tl = gsap.timeline({ defaults, paused: true });
        addTracks(tl, false);
        trigger = undefined;

        const sec = phoneSceneSeconds;
        const byAnim = (name: string) =>
          Array.from(el!.querySelectorAll<HTMLElement>(`[data-anim="${name}"]`));
        // Each scene's text: its headline block, plus the line above the button.
        const textOf = scenes.map((_, n) => [
          ...byAnim(`text-${n}`),
          ...(n === 0 ? byAnim("hint") : []),
          ...(n === transitions ? byAnim("note") : []),
        ]);
        const allText = textOf.flat();
        const opacity = (e: HTMLElement) => Number(gsap.getProperty(e, "opacity"));

        let play: gsap.core.Tween | undefined;
        let fade: gsap.core.Timeline | undefined;
        let shown = -1;

        /** Show scene n's text: at once, or by a short cross-fade. */
        const showText = (n: number, instant = false) => {
          if (n === shown && !instant) return;
          shown = n;
          fade?.kill();
          const next = textOf[n];
          const old = allText.filter((e) => !next.includes(e));
          if (instant) {
            gsap.set(old, { opacity: 0, y: 0 });
            gsap.set(next, { opacity: 1, y: 0 });
            showScene(n);
            return;
          }
          const fading = old.filter((e) => opacity(e) > 0.001);
          const outFor = sec.textOut * Math.max(0, ...fading.map(opacity));
          const inFor = sec.textIn * (1 - Math.min(...next.map(opacity)));
          const move = reduce ? 0 : 1;
          fade = gsap.timeline();
          if (fading.length) {
            fade.to(fading, {
              opacity: 0,
              y: -10 * move,
              duration: outFor,
              ease: "power1.in",
            });
          }
          // The button label changes with the headline.
          fade.call(() => showScene(n));
          if (next.every((e) => opacity(e) < 0.001)) fade.set(next, { y: 14 * move });
          fade.to(next, { opacity: 1, y: 0, duration: inFor, ease: "power1.out" });
        };

        /** Play the timeline to scene n from wherever it is now. */
        const playTo = (n: number) => {
          const busy = Boolean(play?.isActive());
          play?.kill();
          const from = secondsAt(tl.time());
          const to = secondsAt(n);
          if (from === to) {
            tl.time(n);
            return;
          }
          const back = to < from;
          const duration = reduce
            ? sec.reduced
            : Math.abs(to - from) * (back ? sec.backFactor : 1) * (busy ? sec.catchUpFactor : 1);
          const pos = { s: from };
          play = gsap.to(pos, {
            s: to,
            duration,
            // Linear in playback seconds: each transition already eases in and
            // out (storyProgress), and carrying on mid-play only speeds up
            // (catchUpFactor), with no extra burst.
            ease: "none",
            onUpdate: () => {
              tl.time(timeAt(pos.s));
            },
            onComplete: () => {
              tl.time(n);
            },
          });
        };

        const rawAt = (self: ScrollTrigger) =>
          clamp((self.scroll() - self.start) / scrollPxPerScene, 0, transitions);
        let tracker: TargetTracker | undefined;
        let target = -1;
        const aim = (n: number) => {
          if (n === target) return;
          target = n;
          showText(n);
          playTo(n);
        };

        /** Show the scene at the scroll position at once (load, resize, rotation). */
        const jumpToScroll = (self: ScrollTrigger) => {
          play?.kill();
          const raw = rawAt(self);
          tracker = new TargetTracker(raw);
          target = tracker.target;
          // Offsets are in stage px: re-measure them, then render the scene.
          tl.invalidate();
          tl.time(0).time(target);
          showText(target, true);
        };

        let restTimer = 0;
        const onRest = () => {
          window.clearTimeout(restTimer);
          if (!watch || !tracker) return;
          const n = tracker.rest(rawAt(watch));
          if (n !== undefined) aim(n);
        };

        const watch = ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: () => `+=${transitions * scrollPxPerScene}`,
          onRefresh: (self) => jumpToScroll(self),
          onUpdate: (self) => {
            if (!tracker) return;
            aim(tracker.update(rawAt(self)));
            // scrollend where supported; a quiet moment otherwise.
            window.clearTimeout(restTimer);
            restTimer = window.setTimeout(onRest, 150);
          },
        });
        window.addEventListener("scrollend", onRest);
        jumpToScroll(watch);

        return () => {
          window.removeEventListener("scrollend", onRest);
          window.clearTimeout(restTimer);
          play?.kill();
          fade?.kill();
        };
      }

      const onDot = (e: MouseEvent) => {
        const n = Number((e.currentTarget as HTMLElement).dataset.sceneDot);
        if (!trigger || Number.isNaN(n)) return;
        window.scrollTo({
          top: trigger.start + n * scrollPxPerScene,
          behavior: reduce ? "auto" : "smooth",
        });
      };
      dots.forEach((d) => d.addEventListener("click", onDot));

      /**
       * The story's button links to a section after the story (#order): scroll
       * there smoothly from any scene (a jump with reduced motion), then move
       * focus to its heading. On phones the scene snap points have
       * scroll-snap-stop: always, which could stop a smooth scroll at the next
       * scene, so snapping is off until the scroll lands. A touch, wheel or
       * key on the way gives the scroll back to the reader.
       */
      const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
      let endFlight: ((arrived: boolean) => void) | undefined;
      const onLink = (e: MouseEvent) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const link = e.currentTarget as HTMLAnchorElement;
        const dest = document.getElementById(decodeURIComponent(link.hash.slice(1)));
        if (!dest) return;
        e.preventDefault();
        endFlight?.(false);

        // Land where the reader's own swipe would: the snap point after the story.
        const stop = dest.closest<HTMLElement>("[data-after-story]") ?? dest;
        const top = Math.round(stop.getBoundingClientRect().top + window.scrollY);
        const heading = dest.querySelector<HTMLElement>("h1, h2, h3") ?? dest;
        const html = document.documentElement;
        const interrupts = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
        let frame = 0;
        let last = window.scrollY;
        let still = 0;

        const finish = (arrived: boolean) => {
          endFlight = undefined;
          cancelAnimationFrame(frame);
          window.removeEventListener("scrollend", onEnd);
          interrupts.forEach((t) => window.removeEventListener(t, onInterrupt));
          html.style.removeProperty("scroll-snap-type");
          if (arrived) heading.focus({ preventScroll: true });
        };
        const arrivedNow = () => Math.abs(window.scrollY - top) < 2;
        const onEnd = () => {
          if (arrivedNow()) finish(true);
        };
        const onInterrupt = () => finish(false);
        // Where scrollend is missing: done once the scroll has been still a while.
        const poll = () => {
          const y = window.scrollY;
          still = y === last ? still + 1 : 0;
          last = y;
          if (arrivedNow() && still > 2) return finish(true);
          if (still > 30) return finish(arrivedNow());
          frame = requestAnimationFrame(poll);
        };

        endFlight = finish;
        html.style.setProperty("scroll-snap-type", "none");
        if (arrivedNow()) return finish(true);
        window.addEventListener("scrollend", onEnd);
        interrupts.forEach((t) => window.addEventListener(t, onInterrupt, { passive: true }));
        window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
        frame = requestAnimationFrame(poll);
      };
      links.forEach((a) => a.addEventListener("click", onLink));

      /**
       * A URL with one of those hashes (#order: a shared link, a tap before
       * hydration, an old tab) is left to the browser, which opens that section
       * once. Then the hash goes, without a new history entry or a scroll, so a
       * reload stays where the reader is instead of jumping back there.
       *
       * The existing history.state is kept, but without Next.js's own markers
       * (__NA, _N): with them, Next.js's patched replaceState takes the call for
       * its own and skips telling the router, which then writes its stored URL,
       * hash included, back on its next update. Without them it copies its
       * internal state back into the entry and updates the router's URL
       * (docs: "Native History API" in linking-and-navigating).
       */
      const hashes = new Set(links.map((a) => a.hash).filter(Boolean));
      const dropHash = () => {
        if (!hashes.has(window.location.hash)) return;
        const state: Record<string, unknown> = { ...window.history.state };
        delete state.__NA;
        delete state._N;
        const { pathname, search } = window.location;
        window.history.replaceState(state, "", pathname + search);
      };
      // The browser scrolls to the fragment while the page loads: wait for it.
      let hashFrame = 0;
      const onLoad = () => {
        hashFrame = requestAnimationFrame(dropHash);
      };
      if (document.readyState === "complete") onLoad();
      else window.addEventListener("load", onLoad, { once: true });
      // A hash added later by the browser itself (it jumps first).
      window.addEventListener("hashchange", dropHash);

      return () => {
        dots.forEach((d) => d.removeEventListener("click", onDot));
        links.forEach((a) => a.removeEventListener("click", onLink));
        window.removeEventListener("load", onLoad);
        window.removeEventListener("hashchange", dropHash);
        cancelAnimationFrame(hashFrame);
        endFlight?.(false);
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
