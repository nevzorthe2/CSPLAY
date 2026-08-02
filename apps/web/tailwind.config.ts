import type { Config } from "tailwindcss";

// Design tokens straight from the brief's design system (section 2). Keep this
// file as the single place those hex values live — everything else references
// the Tailwind names below, never a raw hex.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#0A0B0F",
        panel: {
          DEFAULT: "#12141A",
          raised: "#171A22",
        },
        foreground: "#E7E9EE",
        accent: "#C6F547",
        positive: "#7BE38B",
        danger: "#E3766B",
        live: "#FF5C5C",
        medal: {
          gold: "#D4AF37",
          silver: "#C0C0C0",
          bronze: "#CD7F32",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Inter",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      borderRadius: {
        panel: "12px",
      },
    },
  },
  plugins: [],
};

export default config;
