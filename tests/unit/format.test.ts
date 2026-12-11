import { describe, expect, it } from "vitest";
import { BRAND_COLOR_TOKENS } from "@/lib/design/tokens";
import {
  clampProgress,
  formatNgnFromKobo,
  getContrastRatio,
  getRelativeLuminance,
} from "@/lib/utils/format";

describe("formatNgnFromKobo", () => {
  it("returns 'Free' for zero kobo", () => {
    expect(formatNgnFromKobo(0)).toBe("Free");
  });

  it("formats whole Naira amounts without decimals", () => {
    expect(formatNgnFromKobo(3500000)).toBe("₦35,000");
    expect(formatNgnFromKobo(100)).toBe("₦1");
  });

  it("formats fractional kobo amounts with two decimals", () => {
    expect(formatNgnFromKobo(3500050)).toBe("₦35,000.50");
    expect(formatNgnFromKobo(75)).toBe("₦0.75");
  });

  it("throws RangeError for negative or non-integer values", () => {
    expect(() => formatNgnFromKobo(-100)).toThrow(RangeError);
    expect(() => formatNgnFromKobo(12.5)).toThrow(RangeError);
    expect(() => formatNgnFromKobo(Number.NaN)).toThrow(RangeError);
  });
});

describe("clampProgress", () => {
  it("clamps and rounds values into 0..100", () => {
    expect(clampProgress(45.6)).toBe(46);
    expect(clampProgress(-10)).toBe(0);
    expect(clampProgress(150)).toBe(100);
    expect(clampProgress(Number.NaN)).toBe(0);
    expect(clampProgress(Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe("WCAG contrast utilities & brand tokens", () => {
  it("computes luminance and contrast ratios accurately", () => {
    expect(getRelativeLuminance("#000000")).toBe(0);
    expect(getRelativeLuminance("#FFFFFF")).toBe(1);
    expect(getContrastRatio("#000000", "#FFFFFF")).toBe(21);
  });

  it("throws for malformed hex strings", () => {
    expect(() => getRelativeLuminance("#123")).toThrow(/Invalid hex color/);
    expect(() => getRelativeLuminance("not-a-color")).toThrow(/Invalid hex color/);
  });

  it("ensures every Buckle Up brand token meets WCAG AA (>= 4.5:1 text, >= 3.0:1 graphical)", () => {
    for (const token of BRAND_COLOR_TOKENS) {
      const ratio = getContrastRatio(token.textHex, token.hex);
      const minRequired = token.usage === "text" ? 4.5 : 3.0;
      expect(ratio, `${token.name} (${token.textHex} on ${token.hex})`).toBeGreaterThanOrEqual(
        minRequired
      );
    }
  });
});
