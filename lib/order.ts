// The order section after the story (docs/ORDER.md): its days, items and texts.
// The price comes from the story's own constant, so the two never disagree.

import type { StaticImageData } from "next/image";

import baubleGold from "@/public/images/bauble-gold.webp";
import baubleRed from "@/public/images/bauble-red.webp";
import bow from "@/public/images/bow.webp";
import gingerbread from "@/public/images/gingerbread.webp";
import lightString from "@/public/images/light-string.webp";
import star from "@/public/images/star.webp";
import treeBare from "@/public/images/tree-bare.webp";

import { price } from "./scenes";

export const orderId = "order";

export interface OrderItem {
  name: string;
  detail: string;
  /** One image, or the red bauble drawn over the gold one. */
  images: readonly StaticImageData[];
}

export const items: readonly OrderItem[] = [
  { name: "A real tree", detail: "About 2 metres tall", images: [treeBare] },
  { name: "Warm gold lights", detail: "Already on the tree", images: [lightString] },
  { name: "Glass baubles", detail: "Berry and gold", images: [baubleRed, baubleGold] },
  { name: "Velvet bows", detail: "Deep red", images: [bow] },
  { name: "Gingerbread men", detail: "Iced by hand", images: [gingerbread] },
  { name: "A gold star", detail: "For the very top", images: [star] },
];

/** Delivery days in December, in order. */
export const days = [8, 11, 14, 17, 20] as const;
export type Day = (typeof days)[number];
export const defaultDay: Day = 17;

/** "17 December", with a no-break space so the two never part. */
export const dayLabel = (day: Day) => `${day}\u00a0December`;

export const order = {
  headline: ["It all comes", "with the tree"],
  caption: "Everything you just watched, in one delivery",
  price: price.amount,
  priceNote: "Tree, lights, every ornament and delivery",
  pickDay: "Pick your day in December",
  /** Above the fields. True: nothing typed is sent, stored or logged. */
  privacyNote: "A concept project: nothing you type leaves this page",
  send: (day: Day) => `Send it on ${dayLabel(day)}`,
  sentTitle: (day: Day) => ["See you on", dayLabel(day)] as const,
  sentText:
    "Or we would, if Treepost were real. This is a concept project, so nothing was sold or sent. Thank you for dressing the tree.",
  change: "Change something",
  credit: {
    text: "Treepost is a concept site, designed and built by",
    name: "Olesia",
    href: "https://olesiadev.com",
  },
} as const;

/** The two fields: kept in the page's memory only, never sent or stored. */
export const fields = {
  address: {
    label: "Your address",
    autoComplete: "address-line1",
    maxLength: 120,
    error: "Tell us where to bring the tree",
  },
  phone: {
    label: "Your phone",
    autoComplete: "tel",
    maxLength: 20,
    error: "Add a phone number we could call",
  },
} as const;
export type FieldName = keyof typeof fields;

/** Digits, spaces, +, - and brackets, with at least 7 digits. */
const phoneChars = /^[\d\s+\-()]*$/;
export const isValid: Record<FieldName, (value: string) => boolean> = {
  address: (v) => v.trim().length > 0,
  phone: (v) => phoneChars.test(v) && (v.match(/\d/g)?.length ?? 0) >= 7,
};

/** Images for the day baubles and the panel. */
export const dayBauble = { gold: baubleGold, red: baubleRed } as const;
export { bow as panelBow };
