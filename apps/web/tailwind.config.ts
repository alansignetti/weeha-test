import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#7C3AED",
          50: "#F5F3FF",
          100: "#EDE9FE",
          600: "#7C3AED",
          700: "#6D28D9",
        },
      },
    },
  },
  plugins: [],
};

export default config;
