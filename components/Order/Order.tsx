import Image, { getImageProps } from "next/image";

import { fluidWidth } from "@/lib/fluid";
import { items, order, orderId } from "@/lib/order";
import snowDesktop from "@/public/images/order-snow.webp";
import snowMobile from "@/public/images/order-snow-mobile.webp";

import OrderPanel from "./OrderPanel";
import styles from "./Order.module.css";

/**
 * Portrait phones get the tall painted snow, everything else the wide one.
 * Wider portrait screens (tablets) use the wide one too: scaled to their width,
 * the phone image's drift would rise into the story's button. Keep in step
 * with Order.module.css.
 */
const snowPhoneMedia = "(orientation: portrait) and (max-width: 599px)";

const snowCommon = { alt: "", sizes: "100vw", loading: "lazy" } as const;
const snowWide = getImageProps({ ...snowCommon, src: snowDesktop }).props;
const snowTall = getImageProps({ ...snowCommon, src: snowMobile }).props;

/** Enough copies for the tallest section on the narrowest screen. */
const snowCopies = 6;

/** The painted snow. Every copy has the same srcSet and sizes: one download. */
function Snow() {
  return (
    <picture>
      <source media={snowPhoneMedia} srcSet={snowTall.srcSet} sizes="100vw" />
      {/* Art direction needs a plain <img> inside <picture> (next/image docs). */}
      <img {...snowWide} alt="" style={undefined} className={styles.snowImage} />
    </picture>
  );
}

/** Item image height: 74px on phones, 112px on desktop. */
const itemHeight = { phone: 74, desktop: 112 };
/** Glass baubles: the red one in front, the gold one smaller, behind it. */
const baubleHeights = [0.9, 0.75];

/**
 * "It all comes with the tree": what is in the delivery, and the order panel.
 * A server component; only the panel is interactive.
 */
export default function Order() {
  return (
    <section id={orderId} className={styles.section} aria-labelledby="order-title">
      <div className={styles.snow}>
        <Snow />
        {/* Where the section is taller than the image: its plain lower half,
            mirrored on every other copy, so it runs on with no seam or end. */}
        {Array.from({ length: snowCopies }, (_, k) => (
          <div key={k} className={styles.snowCopy} data-flip={k % 2 === 0 || undefined}>
            <Snow />
          </div>
        ))}
      </div>

      <div className={styles.inner}>
        <div className={styles.intro}>
          {/* Focused (without scrolling) when a story button brings you here. */}
          <h2 id="order-title" className={styles.headline} tabIndex={-1}>
            {order.headline[0]}
            <br />
            {order.headline[1]}
          </h2>
          <p className={styles.caption}>{order.caption}</p>

          <ul className={styles.items}>
            {items.map((item) => (
              <li key={item.name} className={styles.item}>
                <span className={styles.art}>
                  {item.images.map((src, i) => {
                    const share = item.images.length > 1 ? baubleHeights[i] : 1;
                    const aspect = (src.width / src.height) * share;
                    return (
                      <Image
                        key={src.src}
                        src={src}
                        alt=""
                        quality={90}
                        sizes={fluidWidth(itemHeight.phone * aspect, itemHeight.desktop * aspect)}
                        className={styles.artImage}
                        style={{ height: `${share * 100}%` }}
                      />
                    );
                  })}
                </span>
                <span className={styles.name}>{item.name}</span>
                <span className={styles.detail}>{item.detail}</span>
              </li>
            ))}
          </ul>
        </div>

        <OrderPanel />

        <footer className={styles.credit}>
          {order.credit.text}{" "}
          <a href={order.credit.href} className={styles.creditLink}>
            {order.credit.name}
          </a>
        </footer>
      </div>
    </section>
  );
}
