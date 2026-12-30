import { Fragment, type CSSProperties } from "react";
import { preload } from "react-dom";
import Image, { getImageProps, type StaticImageData } from "next/image";

import {
  baubles,
  cta,
  gifts,
  headlineRuns,
  phone,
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
import snowGroundMobile from "@/public/images/snow-ground-mobile.webp";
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

const pct = (n: number) => Math.ceil(n * 100) / 100;

/** CSS width of `width` px on a stage that fits the viewport ("contain"). */
function fit(width: number, on: { width: number; height: number }): string {
  return `min(${pct((width / on.width) * 100)}vw, ${pct((width / on.height) * 100)}vh)`;
}

/**
 * `sizes` for an image that is `desktop` px wide on the 1440x810 stage and
 * `phoneWidth` px wide on the 390x844 phone stage. One stage px is
 * min(100vw / 1440, 100vh / 810) on desktop and min(100vw / 390, 100vh / 844)
 * on phones, so the image renders at exactly this width.
 */
function sizesFor(desktop: number, phoneWidth: number): string {
  return `${phone.media} ${fit(phoneWidth, phone.stage)}, ${fit(desktop, stage)}`;
}

/**
 * `sizes` for the tree layers (bare, lights, front). Below 2x, this claims a
 * width 1.3 times larger than the tree is drawn, so the browser fetches a wider
 * file. A file only slightly wider than the tree (640px for 617px) is shrunk by
 * a few percent, which visibly blurs the needles; a 1.3x file stays crisp.
 * At 2x and above the real width already gets the full source file, so that
 * delivery is unchanged.
 */
function treeSizesFor(boxWidth: number): string {
  const d = boxWidth * tree.scale;
  const p = boxWidth * phone.treeScale;
  const low = "(max-resolution: 1.99dppx)";
  return [
    `${phone.media} and ${low} ${fit(p * 1.3, phone.stage)}`,
    `${phone.media} ${fit(p, phone.stage)}`,
    `${low} ${fit(d * 1.3, stage)}`,
    fit(d, stage),
  ].join(", ");
}

/** `sizes` for an image `n` tree-box px wide. */
const treeItemSizes = (n: number) => sizesFor(n * tree.scale, n * phone.treeScale);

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
      style={{ "--scroll": `${transitions * scrollPxPerScene}px` } as CSSProperties}
    >
      <div className={styles.viewport} data-viewport>
        <div className={styles.stage} data-stage>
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
              sizes={`${phone.media} 200vh, 112vw`}
              preload
              className={`${styles.cover} ${styles.brushImage}`}
            />
          </div>

          {/* 4. Snow ground, and plain snow below it that fills the extra
              height when a mobile browser bar hides. */}
          <div
            className={styles.ground}
            style={
              { "--y": u(snowGround.top), "--h": u(snowGround.height) } as CSSProperties
            }
          >
            <SnowGround />
            {[0, 1, 2].map((n) => (
              <div
                key={n}
                className={styles.groundFill}
                style={{ "--n": n } as CSSProperties}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- same file as the phone ground */}
                <img {...groundFill} alt="" className={styles.fillImage} style={undefined} />
              </div>
            ))}
          </div>

          {/* 5. Tree box. */}
          <div
            className={styles.tree}
            data-tree-box
            style={
              {
                "--scale": tree.scale,
                "--x": u(treeBox.left),
                "--y": u(treeBox.top),
                "--w": u(treeBox.width),
                "--h": u(treeBox.height),
              } as CSSProperties
            }
          >
            <Image
              src={treeBare}
              alt="Christmas tree"
              quality={SHARP}
              className={styles.fill}
              sizes={treeSizesFor(tree.width)}
              preload
            />
            <Image
              src={treeLights}
              alt=""
              quality={SHARP}
              className={`${styles.fill} ${styles.lights}`}
              sizes={treeSizesFor(tree.width)}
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
              sizes={treeItemSizes(star.width)}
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
              sizes={treeSizesFor(treeFront.width)}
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
            className={`${styles.layer} ${styles.gifts}`}
            sizes={sizesFor(gifts.width, phone.gifts.width * phone.treeScale)}
            data-anim="gifts"
            style={
              {
                "--x": u(gifts.left),
                "--y": u(gifts.top),
                "--w": u(gifts.width),
                "--h": u(gifts.height),
                ...initialStyle("gifts"),
              } as CSSProperties
            }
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
                    sizes={`${phone.media} 178vh, 100vw`}
                    className={styles.cover}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 8. Text, button, scene dots. */}
          {scenes.map((s, n) => {
            const Heading = n === 0 ? "h1" : "h2";
            const a = anim(`text-${n}`);
            const runs = headlineRuns(s);
            return (
              <div
                key={s.id}
                className={styles.text}
                {...a}
                style={
                  { ...a.style, "--phone-size": s.phoneHeadlineSize } as CSSProperties
                }
              >
                {/* One heading, read once: each layout hides the other's breaks. */}
                <Heading className={styles.headline}>
                  {runs.map((r, i) => (
                    <Fragment key={i}>
                      {i > 0 && " "}
                      {r.breakDesktop && <br className={styles.desktopBreak} />}
                      {r.breakPhone && <br className={styles.phoneBreak} />}
                      {r.text}
                    </Fragment>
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
          <p className={styles.note} {...anim("note")}>
            {price.phoneNote}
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

      {/* Phones: one snap point per scene, where that scene is at rest. */}
      {scenes.map((s, n) => (
        <div
          key={s.id}
          aria-hidden
          className={styles.snap}
          style={{ top: `${n * scrollPxPerScene}px` }}
        />
      ))}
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
      sizes={treeItemSizes(ornament.width)}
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

const groundCommon = { alt: "", fill: true } as const;
const groundDesktop = getImageProps({ ...groundCommon, src: snowGroundImage, sizes: "100vw" }).props;
// Phones: at least 430 stage px wide, and as wide as the screen.
const groundPhoneSizes = `max(100vw, ${fit(phone.ground.width, phone.stage)})`;
const groundPhone = getImageProps({
  ...groundCommon,
  src: snowGroundMobile,
  sizes: groundPhoneSizes,
}).props;
// The filler under the ground uses the plain lower half of the phone image.
const groundFill = getImageProps({
  ...groundCommon,
  src: snowGroundMobile,
  sizes: `${phone.media} ${groundPhoneSizes}, 100vw`,
}).props;
const desktopMedia = `not all and ${phone.media}`;

/** The snow ground: a phone crop of it on phones, so each layout loads one file. */
function SnowGround() {
  preload(groundPhone.src, {
    as: "image",
    imageSrcSet: groundPhone.srcSet,
    imageSizes: groundPhoneSizes,
    media: phone.media,
    fetchPriority: "high",
  });
  preload(groundDesktop.src, {
    as: "image",
    imageSrcSet: groundDesktop.srcSet,
    imageSizes: "100vw",
    media: desktopMedia,
    fetchPriority: "high",
  });
  return (
    <picture>
      <source media={phone.media} srcSet={groundPhone.srcSet} sizes={groundPhoneSizes} />
      {/* Art direction needs a plain <img> inside <picture> (next/image docs). */}
      <img
        {...groundDesktop}
        alt=""
        style={undefined}
        className={`${styles.cover} ${styles.groundImage}`}
        fetchPriority="high"
        loading="eager"
      />
    </picture>
  );
}
