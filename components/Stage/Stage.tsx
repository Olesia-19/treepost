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

/** `sizes` for an image that is `width` stage px wide (the stage spans the viewport). */
function sizesFor(width: number): string {
  return `${Math.ceil((width / stage.width) * 100)}vw`;
}

const scale = (n: number) => n * tree.scale;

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
      <div className={styles.viewport}>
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
          <div className={`${styles.bleed} ${styles.brush}`} {...anim("brush", "scale(1.12)")}>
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
              className={styles.star}
              sizes={sizesFor(scale(star.width))}
              data-anim="star"
              style={{
                left: star.left,
                top: star.top,
                width: star.width,
                ...initialStyle("star"),
              }}
            />
            <Image
              src={treeFrontImage}
              alt=""
              className={styles.layer}
              sizes={sizesFor(scale(treeFront.width))}
              data-anim="front"
              style={{
                left: treeFront.left,
                top: treeFront.top,
                width: treeFront.width,
                height: treeFront.height,
                ...initialStyle("front"),
              }}
            />
          </div>

          {/* 6. Gifts. */}
          <Image
            src={giftsImage}
            alt=""
            className={styles.layer}
            sizes={sizesFor(gifts.width)}
            data-anim="gifts"
            style={{
              left: gifts.left,
              top: gifts.top,
              width: gifts.width,
              height: gifts.height,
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
      className={styles.ornament}
      sizes={sizesFor(scale(ornament.width))}
      data-anim={target}
      style={{
        left: ornament.left,
        top: ornament.top,
        width: ornament.width,
        ...initialStyle(target),
      }}
    />
  );
}
