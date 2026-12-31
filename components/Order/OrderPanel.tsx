"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";

import { fluidWidth } from "@/lib/fluid";
import {
  dayBauble,
  dayLabel,
  days,
  defaultDay,
  fields,
  isValid,
  order,
  panelBow,
  type Day,
  type FieldName,
} from "@/lib/order";
import panelTexture from "@/public/images/order-panel.webp";

import styles from "./Order.module.css";

/** Panel width: full width (at most 520px) when stacked, 342 to 480 beside the items. */
const panelSizes = `(min-width: 1200px) ${fluidWidth(342, 480)}, min(calc(100vw - 48px), 520px)`;
const bowSizes = fluidWidth(80, 104);
/** The chosen bauble is drawn 1.16x larger. */
const baubleSizes = fluidWidth(54 * 1.16, 66 * 1.16);

const fieldNames = Object.keys(fields) as FieldName[];
type Values = Record<FieldName, string>;
type Errors = Partial<Record<FieldName, true>>;
type FocusTarget = "message" | "day" | FieldName;

/**
 * Phones: while a field has focus, scroll snapping is off (html[data-typing],
 * app/globals.css), so the keyboard opening, switching fields or closing does
 * not make snapping move the page. It comes back once focus has left the
 * fields and the keyboard has had time to close.
 */
const TYPING_GRACE_MS = 600;

/**
 * The order panel: pick a day, give an address and a phone, press the button,
 * see the "sent" message. What is typed stays in this component's state: no
 * form, no field names, no request, no storage, no logging. Both states share
 * one grid cell, so the panel keeps its height; the hidden one is inert and
 * invisible. Each field keeps room for its error line, so errors do not change
 * the height either.
 */
export default function OrderPanel() {
  const [day, setDay] = useState<Day>(defaultDay);
  const [values, setValues] = useState<Values>({ address: "", phone: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  /** Where focus goes once the next render is on screen (aria-invalid set, inert lifted). */
  const focusNext = useRef<FocusTarget | null>(null);
  const message = useRef<HTMLDivElement>(null);
  const choice = useRef<HTMLFieldSetElement>(null);
  const inputs = useRef<Partial<Record<FieldName, HTMLInputElement | null>>>({});
  const typingTimer = useRef(0);
  const id = useId();

  useEffect(() => {
    const next = focusNext.current;
    focusNext.current = null;
    if (!next) return;
    const target =
      next === "message"
        ? message.current
        : next === "day"
          ? choice.current?.querySelector<HTMLInputElement>("input:checked")
          : inputs.current[next];
    target?.focus({ preventScroll: true });
  });

  useEffect(
    () => () => {
      window.clearTimeout(typingTimer.current);
      delete document.documentElement.dataset.typing;
    },
    [],
  );

  const onFieldFocus = () => {
    window.clearTimeout(typingTimer.current);
    document.documentElement.dataset.typing = "";
  };
  const onFieldBlur = () => {
    window.clearTimeout(typingTimer.current);
    typingTimer.current = window.setTimeout(() => {
      const active = document.activeElement;
      if (active && Object.values(inputs.current).includes(active as HTMLInputElement)) return;
      delete document.documentElement.dataset.typing;
    }, TYPING_GRACE_MS);
  };

  const send = () => {
    const found: Errors = {};
    for (const name of fieldNames) if (!isValid[name](values[name])) found[name] = true;
    setErrors(found);
    const first = fieldNames.find((name) => found[name]);
    if (first) {
      focusNext.current = first;
      return;
    }
    focusNext.current = "message";
    setSent(true);
  };

  const onFieldKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    e.preventDefault();
    send();
  };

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

          <p className={styles.privacy}>{order.privacyNote}</p>

          {fieldNames.map((name) => {
            const f = fields[name];
            const inputId = `${id}-${name}`;
            const errorId = `${inputId}-error`;
            const invalid = Boolean(errors[name]);
            return (
              <div key={name} className={styles.field}>
                <label htmlFor={inputId} className={styles.fieldLabel}>
                  {f.label}
                </label>
                {/* No name and no form: nothing here can be submitted. */}
                <input
                  ref={(el) => {
                    inputs.current[name] = el;
                  }}
                  id={inputId}
                  type={name === "phone" ? "tel" : "text"}
                  autoComplete={f.autoComplete}
                  maxLength={f.maxLength}
                  spellCheck={false}
                  value={values[name]}
                  onChange={(e) => {
                    const value = e.target.value;
                    setValues((v) => ({ ...v, [name]: value }));
                    // An error clears as soon as the value is fixed.
                    if (invalid && isValid[name](value)) {
                      setErrors((er) => ({ ...er, [name]: undefined }));
                    }
                  }}
                  onKeyDown={onFieldKey}
                  onFocus={onFieldFocus}
                  onBlur={onFieldBlur}
                  aria-invalid={invalid || undefined}
                  aria-describedby={invalid ? errorId : undefined}
                  className={styles.input}
                />
                <p id={errorId} className={styles.error}>
                  {invalid ? f.error : ""}
                </p>
              </div>
            );
          })}

          <button type="button" className={styles.send} onClick={send}>
            {order.send(day)}
          </button>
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
            {order.change}
          </button>
        </div>
      </div>
    </div>
  );
}
