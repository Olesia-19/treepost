"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";

import { fluidWidth } from "@/lib/fluid";
import { dayBauble, dayLabel, days, defaultDay, order, panelBow, type Day } from "@/lib/order";
import panelTexture from "@/public/images/order-panel.webp";

import styles from "./Order.module.css";

/** Panel width: full width (at most 520px) when stacked, 342 to 480 beside the items. */
const panelSizes = `(min-width: 1200px) ${fluidWidth(342, 480)}, min(calc(100vw - 48px), 520px)`;
const bowSizes = fluidWidth(80, 104);
/** The chosen bauble is drawn 1.16x larger. */
const baubleSizes = fluidWidth(54 * 1.16, 66 * 1.16);

/**
 * The order panel: pick a day, press the button, see the "sent" message.
 * Nothing is submitted, stored or sent. Both states share one grid cell, so
 * the panel keeps its height; the hidden one is inert and invisible.
 */
export default function OrderPanel() {
  const [day, setDay] = useState<Day>(defaultDay);
  const [sent, setSent] = useState(false);
  /** Where focus goes once the next state has rendered (it is inert until then). */
  const focusNext = useRef<"message" | "day" | null>(null);
  const message = useRef<HTMLDivElement>(null);
  const choice = useRef<HTMLFieldSetElement>(null);
  const id = useId();

  useEffect(() => {
    const next = focusNext.current;
    focusNext.current = null;
    if (next === "message") message.current?.focus({ preventScroll: true });
    if (next === "day") {
      choice.current
        ?.querySelector<HTMLInputElement>("input:checked")
        ?.focus({ preventScroll: true });
    }
  }, [sent]);

  const titleId = `${id}-title`;
  const textId = `${id}-text`;
  const [seeYou, onDay] = order.sentTitle(day);

  return (
    <div className={styles.panel}>
      <div className={styles.panelTexture}>
        <Image src={panelTexture} alt="" fill sizes={panelSizes} className={styles.panelTextureImage} />
      </div>
      <Image src={panelBow} alt="" sizes={bowSizes} quality={90} className={styles.bow} />

      <div className={styles.states}>
        <div className={styles.state} data-hidden={sent || undefined} inert={sent}>
          <div className={styles.priceRow}>
            <p className={styles.price}>{order.price}</p>
            <p className={styles.priceNote}>{order.priceNote}</p>
          </div>

          <fieldset ref={choice} className={styles.days}>
            <legend className={styles.daysLegend}>{order.pickDay}</legend>
            <div className={styles.baubles}>
              {days.map((d) => (
                <label key={d} className={styles.bauble}>
                  <input
                    type="radio"
                    name={`${id}-day`}
                    value={d}
                    checked={d === day}
                    onChange={() => setDay(d)}
                    aria-label={dayLabel(d)}
                    className={styles.baubleInput}
                  />
                  <span className={styles.baubleArt} aria-hidden>
                    <Image src={dayBauble.gold} alt="" sizes={baubleSizes} className={styles.baubleGold} />
                    <Image src={dayBauble.red} alt="" sizes={baubleSizes} className={styles.baubleRed} />
                    <span className={styles.baubleNumber}>{d}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <button
            type="button"
            className={styles.send}
            onClick={() => {
              focusNext.current = "message";
              setSent(true);
            }}
          >
            {order.send(day)}
          </button>
          <p className={styles.note}>{order.note}</p>
        </div>

        {/* Focused when it appears, so screen readers read it (no live region:
            that would announce it twice). */}
        <div
          ref={message}
          className={`${styles.state} ${styles.sent}`}
          data-hidden={!sent || undefined}
          inert={!sent}
          role="group"
          tabIndex={-1}
          aria-labelledby={titleId}
          aria-describedby={textId}
        >
          <h3 id={titleId} className={styles.sentTitle}>
            {seeYou}
            <br />
            {onDay}
          </h3>
          <p id={textId} className={styles.sentText}>
            {order.sentText}
          </p>
          <button
            type="button"
            className={styles.change}
            onClick={() => {
              focusNext.current = "day";
              setSent(false);
            }}
          >
            {order.changeDay}
          </button>
        </div>
      </div>
    </div>
  );
}
