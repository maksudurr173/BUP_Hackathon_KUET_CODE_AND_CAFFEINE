import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        graphite: "#172126",
        midnight: "#111B24",
        teal: {
          grid: "#149E9A",
          hover: "#0F8581",
        },
        solar: "#E5A93D",
        mint: "#DCEFE8",
        clay: "#A8443B",
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "system-ui", "sans-serif"],
        sans: ["var(--font-instrument-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
