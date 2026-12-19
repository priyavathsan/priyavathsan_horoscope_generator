import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: "#FFFDF8",
          100: "#FAF6EE",
          200: "#F3EBDC",
          300: "#E8DBC3",
          400: "#D7C29E",
        },
        maroon: {
          50: "#FBF2F3",
          100: "#F5DFE2",
          200: "#E6B8BF",
          600: "#8A1C2A",
          700: "#6B1420",
          800: "#520E18",
          900: "#3A0810",
          950: "#240409",
        },
        gold: {
          50: "#FDF9ED",
          100: "#F9EFD0",
          200: "#F1DC9E",
          300: "#E5C267",
          400: "#D4A843",
          500: "#B8860B",
          600: "#966B08",
          700: "#735107",
          800: "#543B06",
        },
        temple: {
          ink: "#2B1810",
          muted: "#6B5344",
          border: "#DFCCA8",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "var(--font-noto-tamil)", "system-ui", "sans-serif"],
        tamil: ["var(--font-noto-tamil)", "var(--font-noto-serif-tamil)", "sans-serif"],
        tamilSerif: ["var(--font-noto-serif-tamil)", "var(--font-noto-tamil)", "serif"],
        display: ["var(--font-cinzel)", "var(--font-noto-serif-tamil)", "Georgia", "serif"],
      },
      boxShadow: {
        temple: "0 4px 20px -4px rgba(82, 14, 24, 0.10), 0 2px 6px -2px rgba(184, 134, 11, 0.12)",
        "temple-lg": "0 10px 35px -8px rgba(82, 14, 24, 0.16), 0 4px 12px -4px rgba(184, 134, 11, 0.18)",
        gold: "0 0 0 1px rgba(212, 168, 67, 0.35), 0 6px 24px -6px rgba(184, 134, 11, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
