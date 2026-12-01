import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        olive: {
          deep: "#34452E",
          DEFAULT: "#65764B",
          sage: "#9BA887",
          light: "#AEC09B",
          dark: "#253221",
        },
        cream: {
          warm: "#E8E7D8",
          ivory: "#F7F5ED",
          soft: "#FDFCF8",
        },
        content: {
          dark: "#262B23",
          muted: "#777B70",
          subtle: "#9DA197",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"],
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(52, 69, 46, 0.08)",
        "glass-sm": "0 4px 16px 0 rgba(52, 69, 46, 0.05)",
        "glass-lg": "0 12px 48px 0 rgba(52, 69, 46, 0.12)",
        subtle: "0 2px 10px rgba(52, 69, 46, 0.04)",
        card: "0 10px 30px -5px rgba(52, 69, 46, 0.07)",
      },
      backdropBlur: {
        xs: "2px",
      },
      borderRadius: {
        "3xl": "1.75rem",
        "4xl": "2.25rem",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        pulseSlow: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
      },
      animation: {
        float: "float 4s ease-in-out infinite",
        "pulse-slow": "pulseSlow 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
