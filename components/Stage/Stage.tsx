import type { CSSProperties } from "react";
import Image, { type StaticImageData } from "next/image";

import {
  baubles,
  cta,
  gifts,
  price,
  scenes,
  scrollHint,
  scrollPxPerScene,
  skyBackground,
  snowGround,
  stage,
  star,
  sweets,
  tree,
  treeFront,
  type ImageName,
  type Ornament,
  u,
} from "@/lib/scenes";
import { initialStyle, transitions } from "@/lib/storyMotion";

import baubleGold from "@/public/images/bauble-gold.webp";
import baubleRed from "@/public/images/bauble-red.webp";
import bow from "@/public/images/bow.webp";
import brushStrokes from "@/public/images/brush-strokes.webp";
import giftsImage from "@/public/images/gifts.webp";
import gingerbread from "@/public/images/gingerbread.webp";
import snowGroundImage from "@/public/images/snow-ground.webp";
import snowflakes from "@/public/images/snowflakes.webp";
import starImage from "@/public/images/star.webp";
import treeBare from "@/public/images/tree-bare.webp";
import treeFrontImage from "@/public/images/tree-front.webp";
import treeLights from "@/public/images/tree-lights.webp";

import ScrollStory from "./ScrollStory";
import styles from "./Stage.module.css";

const images: Record<ImageName, StaticImageData> = {
  "bauble-red.webp": baubleRed,
  "bauble-gold.webp": baubleGold,
  "bow.webp": bow,
  "gingerbread.webp": gingerbread,
  "star.webp": starImage,
  "tree-front.webp": treeFrontImage,
  "gifts.webp": giftsImage,
  "snow-ground.webp": snowGroundImage,
};

/** Quality for the tree and everything hung on it (allowed in next.config). */
const SHARP = 90;

/**
 * `sizes` for an image that is `width` stage px wide. One stage px is
 * min(100vw / 1440, 100vh / 810), so the image renders at exactly this width.
 */
function sizesFor(width: number): string {
  const pct = (n: number) => Math.ceil(n * 100) / 100;
  return `min(${pct((width / stage.width) * 100)}vw, ${pct((width / stage.height) * 100)}vh)`;
}

/**
 * `sizes` for the tree layers (bare, lights, front). Below 2x, this claims a
 * width 1.3 times larger than the tree is drawn, so the browser fetches a wider
 * file. A file only slightly wider than the tree (640px for 617px) is shrunk by
 * a few percent, which visibly blurs the needles; a 1.3x file stays crisp.
 * At 2x and above the real width already gets the full source file, so that
 * delivery is unchanged.
 */
function treeSizesFor(width: number): string {
  return `(max-resolution: 1.99dppx) ${sizesFor(width * 1.3)}, ${sizesFor(width)}`;
}

const scale = (n: number) => n * tree.scale;

/** A length of `n` tree-box px (--t is set on the tree box). */
const t = (n: number) => `calc(var(--t) * ${n})`;

// The tree box is laid out at its scaled size rather than with scale(), so the
// tree is drawn at full resolution. Same box as scale(1.05) about its bottom centre.
const treeBox = {
  left: tree.left - (scale(tree.width) - tree.width) / 2,
  top: tree.top + tree.height - scale(tree.height),
  width: scale(tree.width),
  height: scale(tree.height),
};

/** Props that put an element under a motion track, in its first-frame state. */
function anim(target: string, baseTransform?: string) {
  return {
    "data-anim": target,
    style: initialStyle(target, baseTransform) as CSSProperties,
  };
}

export default function Stage() {
  const last = scenes.length - 1;

  return (
    <ScrollStory
      className={styles.story}
      style={{ height: `calc(100dvh + ${transitions * scrollPxPerScene}px)` }}
    >
      <div className={styles.viewport} data-viewport>
        <div className={styles.stage}>
          {/* 1. Skies, cross-faded with opacity only. */}
          {scenes.map((s, n) => {
            const a = anim(`sky-${n}`);
            return (
              <div
                key={s.id}
                {...a}
                className={`${styles.bleed} ${styles.sky}`}
                style={{ ...a.style, background: skyBackground(s) }}
              />
            );
          })}

          {/* 2. Light burst behind the star. */}
          <div className={styles.burst} {...anim("burst")} />

          {/* 3. Brush strokes, slowly rotating with scroll. */}
          <div className={styles.brush} {...anim("brush")}>
            <Image
              src={brushStrokes}
              alt=""
              fill
              sizes="112vw"
              preload
              className={styles.cover}
              style={{ objectPosition: "70% 59%" }}
            />
          </div>

          {/* 4. Snow ground. */}
          <div
            className={styles.ground}
            style={{ top: u(snowGround.top), height: u(snowGround.height) }}
          >
            <Image
              src={snowGroundImage}
              alt=""
              fill
              sizes="100vw"
              preload
              className={styles.cover}
              style={{ objectPosition: "50% 0" }}
            />
          </div>

          {/* 5. Tree box. */}
          <div
            className={styles.tree}
            style={
              {
                "--t": `calc(var(--u) * ${tree.scale})`,
                left: u(treeBox.left),
                top: u(treeBox.top),
                width: u(treeBox.width),
                height: u(treeBox.height),
              } as CSSProperties
            }
          >
            <Image
              src={treeBare}
              alt="Christmas tree"
              quality={SHARP}
              className={styles.fill}
              sizes={treeSizesFor(scale(tree.width))}
              preload
            />
            <Image
              src={treeLights}
              alt=""
              quality={SHARP}
              className={`${styles.fill} ${styles.lights}`}
              sizes={treeSizesFor(scale(tree.width))}
              {...anim("lights")}
            />
            {baubles.map((o, i) => (
              <OrnamentImage key={`b${i}`} ornament={o} target={`bauble-${i}`} />
            ))}
            {sweets.map((o, i) => (
              <OrnamentImage key={`s${i}`} ornament={o} target={`sweet-${i}`} />
            ))}
            <Image
              src={starImage}
              alt=""
              quality={SHARP}
              className={styles.star}
              sizes={sizesFor(scale(star.width))}
              data-anim="star"
              style={{
                left: t(star.left),
                top: t(star.top),
                width: t(star.width),
                ...initialStyle("star"),
              }}
            />
            <Image
              src={treeFrontImage}
              alt=""
              quality={SHARP}
              className={styles.layer}
              sizes={treeSizesFor(scale(treeFront.width))}
              data-anim="front"
              style={{
                left: t(treeFront.left),
                top: t(treeFront.top),
                width: t(treeFront.width),
                height: t(treeFront.height),
                ...initialStyle("front"),
              }}
            />
          </div>

          {/* 6. Gifts. */}
          <Image
            src={giftsImage}
            alt=""
            quality={SHARP}
            className={styles.layer}
            sizes={sizesFor(gifts.width)}
            data-anim="gifts"
            style={{
              left: u(gifts.left),
              top: u(gifts.top),
              width: u(gifts.width),
              height: u(gifts.height),
              ...initialStyle("gifts"),
            }}
          />

          {/* 7. Snowflakes: two stacked copies in a seamless CSS loop. */}
          <div className={`${styles.bleed} ${styles.snow}`}>
            <div className={styles.snowfall}>
              {[0, 1].map((n) => (
                <div key={n} className={styles.snowCopy}>
                  <Image
                    src={snowflakes}
                    alt=""
                    fill
                    sizes="100vw"
                    className={styles.cover}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 8. Text, button, scene dots. */}
          {scenes.map((s, n) => {
            const Heading = n === 0 ? "h1" : "h2";
            return (
              <div key={s.id} className={styles.text} {...anim(`text-${n}`)}>
                <Heading className={styles.headline}>
                  {s.headline.map((line, i) => (
                    <span key={line}>
                      {i > 0 && (
                        <>
                          {" "}
                          <br />
                        </>
                      )}
                      {line}
                    </span>
                  ))}
                </Heading>
                <p className={styles.caption}>{s.caption}</p>
                {n === last && (
                  <div className={styles.priceRow}>
                    <p className={styles.price}>{price.amount}</p>
                    <p className={styles.priceNote}>{price.note}</p>
                  </div>
                )}
              </div>
            );
          })}

          <a href={cta.href} className={styles.button}>
            <span className={styles.ctaDefault}>{cta.default}</span>
            <span className={styles.ctaLast}>{cta.last}</span>
          </a>

          <p className={styles.hint} {...anim("hint")}>
            {scrollHint}
          </p>

          <nav className={styles.dots} aria-label="Scenes">
            {scenes.map((s, n) => (
              <button
                key={s.id}
                type="button"
                className={styles.dotButton}
                data-scene-dot={n}
                aria-label={`Scene ${s.id}: ${s.headline.join(" ")}`}
                aria-current={n === 0 ? "step" : undefined}
              >
                <span className={styles.dot} />
              </button>
            ))}
          </nav>
        </div>
      </div>
    </ScrollStory>
  );
}

function OrnamentImage({ ornament, target }: { ornament: Ornament; target: string }) {
  return (
    <Image
      src={images[ornament.image]}
      alt=""
      quality={SHARP}
      className={styles.ornament}
      sizes={sizesFor(scale(ornament.width))}
      data-anim={target}
      style={{
        left: t(ornament.left),
        top: t(ornament.top),
        width: t(ornament.width),
        ...initialStyle(target),
      }}
    />
  );
}
