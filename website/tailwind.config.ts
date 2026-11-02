import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#6366F1",
          dark: "#4F46E5",
          foreground: "#FFFFFF",
        },
        secondary: "#818CF8",
        accent: {
          DEFAULT: "#059669",
          dark: "#047857",
        },
        destructive: "#DC2626",
        surface: {
          light: "#FFFFFF",
          dark: "#111C33",
        },
      },
      fontFamily: {
        heading: ["var(--font-heading)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        data: ["var(--font-data)", "monospace"],
      },
      backgroundImage: {
        "mesh-gradient":
          "radial-gradient(at 0% 0%, rgba(99,102,241,0.25) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(5,150,105,0.18) 0px, transparent 50%), radial-gradient(at 50% 100%, rgba(129,140,248,0.22) 0px, transparent 50%)",
      },
    },
  },
  plugins: [],
};

export default config;
