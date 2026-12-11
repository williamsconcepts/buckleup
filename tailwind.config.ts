import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1rem",
        sm: "1.5rem",
        lg: "2rem",
      },
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      colors: {
        /* Buckle Up Academy Brand Tokens */
        "brand-orange": {
          DEFAULT: "var(--color-brand-orange)",
          hover: "var(--color-brand-orange-hover)",
          accessible: "var(--color-brand-orange-accessible)",
          light: "var(--color-brand-orange-light)",
          soft: "var(--color-brand-orange-soft)",
        },
        navy: {
          DEFAULT: "var(--color-navy)",
          light: "var(--color-navy-light)",
          muted: "var(--color-navy-muted)",
        },
        slate: {
          heading: "var(--color-slate-heading)",
          body: "var(--color-slate-body)",
          muted: "var(--color-slate-muted)",
        },
        "brand-blue": {
          DEFAULT: "var(--color-blue)",
          soft: "var(--color-blue-soft)",
        },
        tint: {
          strong: "var(--color-tint-strong)",
          mid: "var(--color-tint-mid)",
          soft: "var(--color-tint-soft)",
        },
        danger: {
          DEFAULT: "var(--color-danger)",
          text: "var(--color-danger-text)",
          soft: "var(--color-danger-soft)",
        },
        success: {
          DEFAULT: "var(--color-success)",
          text: "var(--color-success-text)",
          soft: "var(--color-success-soft)",
        },
        warning: {
          DEFAULT: "var(--color-warning)",
          text: "var(--color-warning-text)",
          soft: "var(--color-warning-soft)",
        },
        /* Semantic shadcn-compatible mappings */
        background: "var(--color-background)",
        foreground: "var(--color-foreground)",
        surface: "var(--color-surface)",
        border: "var(--color-border)",
        input: "var(--color-input)",
        ring: "var(--color-ring)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
      },
      fontSize: {
        display: [
          "2.25rem",
          { lineHeight: "2.75rem", letterSpacing: "-0.02em", fontWeight: "700" },
        ],
        h1: ["1.875rem", { lineHeight: "2.375rem", letterSpacing: "-0.015em", fontWeight: "700" }],
        h2: ["1.5rem", { lineHeight: "2rem", letterSpacing: "-0.01em", fontWeight: "600" }],
        h3: ["1.25rem", { lineHeight: "1.75rem", fontWeight: "600" }],
        h4: ["1.0625rem", { lineHeight: "1.5rem", fontWeight: "600" }],
        body: ["0.9375rem", { lineHeight: "1.5rem", fontWeight: "400" }],
        small: ["0.875rem", { lineHeight: "1.25rem", fontWeight: "400" }],
        caption: ["0.75rem", { lineHeight: "1rem", fontWeight: "500" }],
      },
      borderRadius: {
        sm: "0.25rem",
        md: "0.375rem",
        lg: "0.5rem",
        xl: "0.75rem",
      },
      boxShadow: {
        subtle: "0 1px 2px 0 rgba(22, 33, 61, 0.06)",
        card: "0 1px 3px 0 rgba(22, 33, 61, 0.08), 0 1px 2px -1px rgba(22, 33, 61, 0.04)",
        modal: "0 12px 32px -4px rgba(22, 33, 61, 0.18)",
      },
    },
  },
  plugins: [animate],
};

export default config;
