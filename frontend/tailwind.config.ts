import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#07070A",
          900: "#0B0B10",
          800: "#11111A",
        },
        gold: {
          50: "#FFF8E6",
          200: "#FDE7A7",
          400: "#F4C95D",
          500: "#D4AF37",
          600: "#B6922E",
        },
      },
      boxShadow: {
        soft: "0 10px 30px rgba(0,0,0,0.25)",
        glow: "0 0 0 1px rgba(212,175,55,0.28), 0 18px 40px rgba(0,0,0,0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
