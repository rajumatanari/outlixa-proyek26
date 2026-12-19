import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "rgb(var(--c-primary) / <alpha-value>)",
          dark: "rgb(var(--c-primary-dark) / <alpha-value>)",
          light: "rgb(var(--c-primary-light) / <alpha-value>)",
          soft: "rgb(var(--c-primary-soft) / <alpha-value>)",
          foreground: "rgb(var(--c-primary-foreground) / <alpha-value>)",
        },
        secondary: "rgb(var(--c-secondary) / <alpha-value>)",
        accent: {
          DEFAULT: "rgb(var(--c-accent) / <alpha-value>)",
          dark: "rgb(var(--c-accent-dark) / <alpha-value>)",
          soft: "rgb(var(--c-accent-soft) / <alpha-value>)",
        },
        ink: {
          DEFAULT: "rgb(var(--c-ink) / <alpha-value>)",
          soft: "rgb(var(--c-ink-soft) / <alpha-value>)",
          faint: "rgb(var(--c-ink-faint) / <alpha-value>)",
        },
        app: {
          DEFAULT: "rgb(var(--c-app) / <alpha-value>)",
          dark: "rgb(var(--c-app-dark) / <alpha-value>)",
        },
        surface: {
          DEFAULT: "rgb(var(--c-surface) / <alpha-value>)",
          muted: "rgb(var(--c-surface-muted) / <alpha-value>)",
          light: "rgb(var(--c-surface) / <alpha-value>)",
          dark: "rgb(var(--c-surface-dark) / <alpha-value>)",
          darkmuted: "rgb(var(--c-surface-darkmuted) / <alpha-value>)",
        },
        line: {
          DEFAULT: "rgb(var(--c-line) / <alpha-value>)",
          strong: "rgb(var(--c-line-strong) / <alpha-value>)",
          dark: "rgb(var(--c-line-dark) / <alpha-value>)",
        },
        success: "rgb(var(--c-success) / <alpha-value>)",
        warning: "rgb(var(--c-warning) / <alpha-value>)",
        danger: "rgb(var(--c-danger) / <alpha-value>)",
        destructive: "rgb(var(--c-danger) / <alpha-value>)",
        pv: {
          ink: "#191A23",
          "ink-soft": "#292A32",
          lime: "#B9FF66",
          "lime-dark": "#A2DF59",
          mist: "#F3F3F3",
          line: "#D9D9D9",
        },
      },
      fontFamily: {
        heading: ["var(--font-space)", "var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        data: ["var(--font-data)", "ui-monospace", "monospace"],
        pv: ["var(--font-space)", "var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "4xl": "2rem",
        pv: "45px",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(25,26,35,0.05)",
        card: "0 1px 2px rgba(25,26,35,0.05), 0 10px 26px -12px rgba(25,26,35,0.14)",
        lift: "0 20px 44px -22px rgba(25,26,35,0.32)",
        pv: "0 5px 0 0 #191A23",
        "pv-lg": "0 10px 0 0 #191A23",
        "pv-soft": "0 6px 16px rgba(25,26,35,0.08)",
      },
      keyframes: {
        floaty: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "floaty-slow": {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-16px)" },
        },
        "pulse-soft": {
          "0%,100%": { opacity: "0.55", transform: "scale(1)" },
          "50%": { opacity: "0.85", transform: "scale(1.05)" },
        },
      },
      animation: {
        floaty: "floaty 6s ease-in-out infinite",
        "floaty-slow": "floaty-slow 9s ease-in-out infinite",
        "pulse-soft": "pulse-soft 7s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
