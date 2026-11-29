import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: { DEFAULT: "#FAF7F2", dark: "#F1EBE1" },
        gold: { DEFAULT: "#C9A96E", light: "#E8D9B5", dark: "#9C7B43" },
        rose: { DEFAULT: "#C98B9A", light: "#F3E3E6", dark: "#95596A" },
        charcoal: { DEFAULT: "#1F1B1A", soft: "#4A4341" },
      },
      fontFamily: {
        heading: ["var(--font-heading)"],
        body: ["var(--font-body)"],
      },
      boxShadow: {
        soft: "0 10px 30px -12px rgba(31, 27, 26, 0.18)",
        lift: "0 20px 45px -18px rgba(31, 27, 26, 0.28)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.6s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
