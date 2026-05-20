import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: { 100: "#fffefc" },
        navy: {
          10: "#ecf2f6",
          20: "#dae6ed",
          40: "#b4ccdb",
          90: "#578daf",
          130: "#1b3342",
        },
        salmon: {
          10: "#fef5f3",
          20: "#fcebe7",
          40: "#fad7cf",
          60: "#f7c3b8",
          90: "#f3a594",
          110: "#c27c6d",
        },
        ink: {
          DEFAULT: "#232323",
          muted: "#7b7b7b",
          line: "#e9e9e9",
        },
        brand: {
          DEFAULT: "#1b3342",
          accent: "#f3a594",
        },
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
