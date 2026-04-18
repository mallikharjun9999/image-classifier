/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Syne'", "sans-serif"],
        body:    ["'DM Sans'", "sans-serif"],
        mono:    ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        ink:    "#0a0a0f",
        paper:  "#f5f3ee",
        accent: "#e8ff47",
        muted:  "#6b6b7a",
        glass:  "rgba(255,255,255,0.06)",
      },
      animation: {
        "spin-slow":  "spin 2s linear infinite",
        "fade-up":    "fadeUp 0.5s ease forwards",
        "pulse-bar":  "pulseBar 1.5s ease-in-out infinite",
        "shimmer":    "shimmer 2s linear infinite",
      },
      keyframes: {
        fadeUp: {
          "0%":   { opacity: 0, transform: "translateY(16px)" },
          "100%": { opacity: 1, transform: "translateY(0)"    },
        },
        pulseBar: {
          "0%, 100%": { opacity: 0.6 },
          "50%":      { opacity: 1   },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition:  "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
