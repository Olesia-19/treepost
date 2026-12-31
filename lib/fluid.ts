// Fluid sizes for the order section (docs/ORDER.md). A value is given at the
// 390 phone width and the 1440 desktop width; between them it scales with the
// width, above 1440 it keeps growing at half speed. Order.module.css does the
// same with --p and --g; these build matching `sizes` for next/image.

const phoneWidth = 390;
const desktopWidth = 1440;

const round = (n: number) => Math.round(n * 1000) / 1000;

/**
 * `sizes` entries (without a fallback) for an image whose rendered width is
 * `phone` px at 390 and `desktop` px at 1440.
 */
export function fluidWidth(phone: number, desktop: number): string {
  const slope = round((desktop - phone) / (desktopWidth - phoneWidth));
  const wide = `(min-width: ${desktopWidth}px) calc(${round(desktop / 2)}px + ${round(desktop / (2 * desktopWidth))} * 100vw)`;
  const between = `clamp(${round(phone)}px, calc(${round(phone)}px + ${slope} * (100vw - ${phoneWidth}px)), ${round(desktop)}px)`;
  return `${wide}, ${between}`;
}
