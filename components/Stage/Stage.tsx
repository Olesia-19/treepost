import type { CSSProperties } from "react";
import Image, { type StaticImageData } from "next/image";

import {
  baubles,
  cta,
  gifts,
  price,
  scenes,
  scrollHint,
  skyBackground,
  snowGround,
  stage,
  star,
  sweets,
  tree,
  treeFront,
  type ImageName,
  type Ornament,
  type SceneId,
} from "@/lib/scenes";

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

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** `sizes` for an image that is `width` stage px wide (the stage spans the viewport). */
function sizesFor(width: number): string {
  return `${Math.ceil((width / stage.width) * 100)}vw`;
}

const scale = (n: number) => n * tree.scale;

interface StageProps {
  /**
   * TEMPORARY: which finished scene to show, 1 to 6.
   * Step 2 replaces this with scroll progress.
   */
  scene: SceneId;
}

export default function Stage({ scene }: StageProps) {
  // Progress in the prototype's terms: 0 is scene 1, 5 is scene 6.
  const p = scene - 1;
  const current = scenes[p];
  const isLast = scene === scenes.length;
  const showStar = p >= 4;

  return (
    <div className={styles.viewport}>
      <div className={styles.stage}>
        {/* 1. Skies, cross-faded with opacity only. */}
        {scenes.map((s, n) => (
          <div
            key={s.id}
            className={`${styles.bleed} ${styles.sky}`}
            style={{ background: skyBackground(s), opacity: n <= p ? 1 : 0 }}
          />
        ))}

        {/* 2. Light burst behind the star. */}
        <div className={styles.burst} style={{ opacity: showStar ? 1 : 0 }} />

        {/* 3. Brush strokes, slowly rotating with scroll. */}
        <div
          className={`${styles.bleed} ${styles.brush}`}
          style={{ "--brush-rotate": `${p * 1.1 - 2.7}deg` } as Vars}
        >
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
          style={{ top: snowGround.top, height: snowGround.height }}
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
          style={{
            left: tree.left,
            top: tree.top,
            width: tree.width,
            height: tree.height,
            transform: `scale(${tree.scale})`,
            transformOrigin: tree.origin,
          }}
        >
          <Image
            src={treeBare}
            alt="Christmas tree"
            className={styles.fill}
            sizes={sizesFor(scale(tree.width))}
            preload
          />
          <Image
            src={treeLights}
            alt=""
            className={`${styles.fill} ${styles.lights}`}
            sizes={sizesFor(scale(tree.width))}
            style={{ "--lit": p >= 1 ? "125%" : "0%" } as Vars}
          />
          {baubles.map((o, i) => (
            <OrnamentImage key={`b${i}`} ornament={o} visible={p >= 2} />
          ))}
          {sweets.map((o, i) => (
            <OrnamentImage key={`s${i}`} ornament={o} visible={p >= 3} />
          ))}
          <Image
            src={starImage}
            alt=""
            className={styles.star}
            sizes={sizesFor(scale(star.width))}
            style={{
              left: star.left,
              top: star.top,
              width: star.width,
              opacity: showStar ? 1 : 0,
              transform: showStar ? undefined : "translateY(-190px)",
            }}
          />
          <Image
            src={treeFrontImage}
            alt=""
            className={styles.layer}
            sizes={sizesFor(scale(treeFront.width))}
            style={{
              left: treeFront.left,
              top: treeFront.top,
              width: treeFront.width,
              height: treeFront.height,
              opacity: showStar ? 1 : 0,
            }}
          />
        </div>

        {/* 6. Gifts. */}
        <Image
          src={giftsImage}
          alt=""
          className={styles.layer}
          sizes={sizesFor(gifts.width)}
          style={{
            left: gifts.left,
            top: gifts.top,
            width: gifts.width,
            height: gifts.height,
            opacity: isLast ? 1 : 0,
            transform: isLast ? undefined : "translateY(60px)",
          }}
        />

        {/* 7. Snowflakes: two stacked copies for the seamless loop (static for now). */}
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
        <div className={styles.text}>
          <h1 className={styles.headline}>
            {current.headline.map((line, i) => (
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
          </h1>
          <p className={styles.caption}>{current.caption}</p>
          {isLast && (
            <div className={styles.priceRow}>
              <p className={styles.price}>{price.amount}</p>
              <p className={styles.priceNote}>{price.note}</p>
            </div>
          )}
        </div>

        <a href={cta.href} className={styles.button}>
          {isLast ? cta.last : cta.default}
        </a>

        <p className={styles.hint} style={{ opacity: p === 0 ? 1 : 0 }}>
          {scrollHint}
        </p>

        {/* Visual only for now; step 2 turns these into buttons. */}
        <div className={styles.dots} aria-hidden="true">
          {scenes.map((s, n) => (
            <span key={s.id} className={styles.dotSlot}>
              <span
                className={`${styles.dot} ${n === p ? styles.dotActive : ""}`}
              />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function OrnamentImage({
  ornament,
  visible,
}: {
  ornament: Ornament;
  visible: boolean;
}) {
  return (
    <Image
      src={images[ornament.image]}
      alt=""
      className={styles.ornament}
      sizes={sizesFor(scale(ornament.width))}
      style={{
        left: ornament.left,
        top: ornament.top,
        width: ornament.width,
        opacity: visible ? 1 : 0,
        transform: `rotate(${ornament.rotate}deg)`,
      }}
    />
  );
}
