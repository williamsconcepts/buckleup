/**
 * Format an integer kobo amount into Nigerian Naira (₦).
 * Prices are always stored in integer kobo to prevent floating-point drift.
 */
export function formatNgnFromKobo(kobo: number): string {
  if (!Number.isInteger(kobo) || kobo < 0) {
    throw new RangeError("Price in kobo must be a non-negative integer.");
  }

  if (kobo === 0) {
    return "Free";
  }

  const naira = kobo / 100;
  const hasKobo = kobo % 100 !== 0;

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: hasKobo ? 2 : 0,
    maximumFractionDigits: hasKobo ? 2 : 0,
  }).format(naira);
}

/**
 * Clamp and round a progress percentage between 0 and 100.
 */
export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(100, Math.max(0, Math.round(value)));
}

/**
 * Compute relative luminance of a 6-digit hex color per WCAG 2.1.
 */
export function getRelativeLuminance(hex: string): number {
  const cleaned = hex.replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }

  const r = parseInt(cleaned.slice(0, 2), 16) / 255;
  const g = parseInt(cleaned.slice(2, 4), 16) / 255;
  const b = parseInt(cleaned.slice(4, 6), 16) / 255;

  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Calculate WCAG 2.1 contrast ratio between two 6-digit hex colors.
 */
export function getContrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = getRelativeLuminance(foregroundHex);
  const l2 = getRelativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

