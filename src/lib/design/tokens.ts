export interface BrandToken {
  name: string;
  cssVar: string;
  hex: string;
  role: string;
  textHex: string;
  usage: "text" | "graphical";
}

export const BRAND_COLOR_TOKENS: BrandToken[] = [
  {
    name: "Brand Orange",
    cssVar: "--color-brand-orange",
    hex: "#ED7D31",
    role: "Primary action buttons, progress bars, active highlights (pair with Navy text for AA/AAA)",
    textHex: "#16213D",
    usage: "text",
  },
  {
    name: "Brand Orange Accessible",
    cssVar: "--color-brand-orange-accessible",
    hex: "#B44E0C",
    role: "Small orange text & inline accents on white backgrounds (WCAG AA >= 4.5:1)",
    textHex: "#FFFFFF",
    usage: "text",
  },
  {
    name: "Deep Navy",
    cssVar: "--color-navy",
    hex: "#16213D",
    role: "Structural headers, navigation bar, footer, primary headings",
    textHex: "#FFFFFF",
    usage: "text",
  },
  {
    name: "Navy Surface",
    cssVar: "--color-navy-light",
    hex: "#212C4D",
    role: "Secondary dark bands, sidebar panels, dark table headers",
    textHex: "#FFFFFF",
    usage: "text",
  },
  {
    name: "Heading Slate",
    cssVar: "--color-slate-heading",
    hex: "#44546A",
    role: "Section headings, metadata labels, secondary copy",
    textHex: "#FFFFFF",
    usage: "text",
  },
  {
    name: "Brand Blue",
    cssVar: "--color-blue",
    hex: "#1F478F",
    role: "Text links, focus rings, secondary actions, primary chart series",
    textHex: "#FFFFFF",
    usage: "text",
  },
  {
    name: "Soft Blue",
    cssVar: "--color-blue-soft",
    hex: "#6C84BF",
    role: "Secondary chart bars & non-text accents (WCAG 1.4.11 >= 3.0:1; do not use for small text)",
    textHex: "#16213D",
    usage: "graphical",
  },
  {
    name: "Tint Strong",
    cssVar: "--color-tint-strong",
    hex: "#ABB8E5",
    role: "Input borders, active outline borders",
    textHex: "#16213D",
    usage: "text",
  },
  {
    name: "Tint Mid",
    cssVar: "--color-tint-mid",
    hex: "#DADEEF",
    role: "Card borders, table dividers, progress bar track",
    textHex: "#16213D",
    usage: "text",
  },
  {
    name: "Tint Soft",
    cssVar: "--color-tint-soft",
    hex: "#F3F4F9",
    role: "Page alternate sections, subtle card fills, table header rows",
    textHex: "#16213D",
    usage: "text",
  },
  {
    name: "Danger Red",
    cssVar: "--color-danger",
    hex: "#F23243",
    role: "Error borders & icon accents (non-text WCAG 1.4.11 >= 3.0:1; pair with #B81D2B for small text)",
    textHex: "#16213D",
    usage: "graphical",
  },
  {
    name: "Danger Text",
    cssVar: "--color-danger-text",
    hex: "#B81D2B",
    role: "Destructive buttons & small error text on white backgrounds (WCAG AA >= 4.5:1)",
    textHex: "#FFFFFF",
    usage: "text",
  },
  {
    name: "Highlight Orange",
    cssVar: "--color-brand-orange-light",
    hex: "#FEA167",
    role: "Single accent bars (use sparingly)",
    textHex: "#16213D",
    usage: "text",
  },
];
