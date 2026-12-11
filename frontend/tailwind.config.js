/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        // Chatbot typography (kept unchanged).
        display: ["Space Grotesk", "Inter", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
        // Website typography — matches the official ISRO/ISSDC system font stack.
        site: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "Noto Sans",
          "Liberation Sans",
          "sans-serif",
        ],
      },
      colors: {
        // Chatbot palette (kept unchanged).
        space: {
          950: "#03070f",
          900: "#060c18",
          850: "#081120",
          800: "#0b1628",
          700: "#122238",
        },
        saffron: {
          50: "#fff7ed",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#ffa14a",
          500: "#ff8a3d",
          600: "#f4761f",
        },
        aurora: {
          300: "#7ef0e2",
          400: "#4fd1c5",
          500: "#2bb8ad",
        },
        // ISSDC website palette.
        navy: {
          950: "#030b16",
          900: "#071b33",
          850: "#08213d",
          800: "#0b2745",
          700: "#123b64",
          600: "#174c7d",
          500: "#1d5e97",
        },
        sci: {
          50: "#eef8fe",
          100: "#d8f0fc",
          200: "#b8e3f9",
          300: "#7cc4ec",
          400: "#39a0de",
          500: "#1684c7",
          600: "#116ba5",
          700: "#115685",
          800: "#12476d",
          900: "#133c5b",
        },
        teal: {
          50: "#eefcfb",
          100: "#d3f7f4",
          200: "#aaeee9",
          300: "#70dfd8",
          400: "#2fc2bf",
          500: "#12a6a6",
          600: "#0c8587",
          700: "#0e6a6c",
          800: "#105557",
          900: "#124748",
        },
        mist: "#F3F6FA",
        ink: "#0b1a2b",
      },
      maxWidth: {
        "8xl": "88rem",
      },
      opacity: {
        12: "0.12",
        15: "0.15",
        18: "0.18",
        22: "0.22",
        35: "0.35",
        45: "0.45",
        55: "0.55",
        65: "0.65",
        85: "0.85",
        92: "0.92",
      },
      boxShadow: {
        panel: "0 24px 80px -24px rgba(0, 0, 0, 0.65)",
        "panel-light": "0 20px 50px -24px rgba(7, 27, 51, 0.28)",
        blueglow: "0 0 0 1px rgba(22, 132, 199, 0.28), 0 20px 60px -20px rgba(22, 132, 199, 0.35)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(10px) scale(0.99)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "70%": { transform: "scale(1.45)", opacity: "0" },
          "100%": { transform: "scale(1.45)", opacity: "0" },
        },
        twinkle: {
          "0%, 100%": { opacity: "0.35" },
          "50%": { opacity: "1" },
        },
        orbit: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        blink: {
          "0%, 80%, 100%": { opacity: "0.25", transform: "translateY(0)" },
          "40%": { opacity: "1", transform: "translateY(-3px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
        "slow-drift": {
          "0%": { backgroundPosition: "0 0, 0 0" },
          "100%": { backgroundPosition: "-1200px 700px, -800px 460px" },
        },
        "scan-line": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(500%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
        "slide-up": "slide-up 0.4s cubic-bezier(0.22, 1, 0.36, 1)",
        "pulse-ring": "pulse-ring 2.4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        twinkle: "twinkle 4s ease-in-out infinite",
        orbit: "orbit 28s linear infinite",
        blink: "blink 1.2s infinite",
        shimmer: "shimmer 2.4s linear infinite",
        "slow-drift": "slow-drift 240s linear infinite",
        "scan-line": "scan-line 7s linear infinite",
      },
    },
  },
  plugins: [],
};
