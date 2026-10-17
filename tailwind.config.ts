import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "var(--ink)",
        paper: "var(--paper)",
        canvas: "var(--canvas)",
        hazard: "var(--hazard)",
        primary: {
          DEFAULT: "var(--primary)",
          hover: "var(--primary-hover)",
          foreground: "var(--primary-foreground)",
        },
        status: {
          verified: "var(--status-verified)",
          unchecked: "var(--status-unchecked)",
          revoked: "var(--status-revoked)",
        },
        badge: {
          bronze: "#cd7f32",
          silver: "#c0c0c0",
          gold: "#f59e0b",
          platinum: "#06b6d4",
        },
      },
      boxShadow: {
        brutal: "4px 4px 0px var(--ink)",
        "brutal-lg": "6px 6px 0px var(--ink)",
        "brutal-xl": "8px 8px 0px var(--ink)",
        "brutal-sm": "2px 2px 0px var(--ink)",
        "brutal-canvas": "6px 6px 0px var(--canvas)",
        "brutal-hazard": "6px 6px 0px var(--hazard)",
        "brutal-paper": "6px 6px 0px var(--paper)",
        "brutal-primary": "6px 6px 0px var(--primary)",
      },
      borderWidth: {
        "3": "3px",
      },
      fontFamily: {
        display: ["var(--font-display)", '"Pixelify Sans"', "monospace"],
        sans: ["var(--font-body)", '"Space Grotesk"', "sans-serif"],
        mono: ["var(--font-mono)", '"Space Mono"', "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
