import type { Metadata, Viewport } from "next";
import { Emilys_Candy, Newsreader } from "next/font/google";
import "./globals.css";

const display = Emilys_Candy({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
});

const body = Newsreader({
  weight: "500",
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "Treepost: a Christmas tree, delivered dressed",
  description:
    "A real Christmas tree with warm lights, glass baubles, bows, gingerbread and a gold star, delivered ready to stand by 20 December. Scroll to dress the tree.",
};

// "cover" lets the background fill the whole screen on notched phones; the
// safe-area insets keep the button and text clear of the notch and home bar.
export const viewport: Viewport = {
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
