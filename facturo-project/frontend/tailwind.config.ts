import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#174B40",
          dark: "#0B3D2E",
          mid: "#123F35",
          light: "#205E50",
          soft: "#E8F1EE",
        },
        accent: "#F94D0A",
        bg: "#F4F5F7",
        ink: "#174B40",
        muted: "#6B7080",
        line: "#E7E9EE",
        ok: "#1f8a5b",
        okbg: "#e2f4ea",
        warn: "#b8620f",
        warnbg: "#fdeedd",
        danger: "#b83a3a",
        dangerbg: "#fbe6e6",
        info: "#2d5fa8",
        infobg: "#e4edf9",
      },
      boxShadow: {
        card: "0 1px 3px rgba(23,75,64,.08)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Manrope", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl2: "14px",
      },
    },
  },
  plugins: [],
};

export default config;
