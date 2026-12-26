import type { Config } from "tailwindcss";

const color = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./features/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-schibsted)", "Segoe UI", "system-ui", "sans-serif"],
      },
      colors: {
        ground: color("ground"),
        ink: color("ink"),
        soft: color("soft"),
        line: color("line"),
        sky: color("sky"),
        blue: color("blue"),
        yellow: color("yellow"),

        background: color("background"),
        foreground: color("foreground"),
        card: { DEFAULT: color("card"), foreground: color("card-foreground") },
        popover: { DEFAULT: color("popover"), foreground: color("popover-foreground") },
        primary: { DEFAULT: color("primary"), foreground: color("primary-foreground") },
        secondary: { DEFAULT: color("secondary"), foreground: color("secondary-foreground") },
        muted: { DEFAULT: color("muted"), foreground: color("muted-foreground") },
        accent: { DEFAULT: color("accent"), foreground: color("accent-foreground") },
        destructive: { DEFAULT: color("destructive"), foreground: color("destructive-foreground") },
        border: color("border"),
        input: color("input"),
        ring: color("ring"),
      },
      maxWidth: {
        page: "1360px",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      transitionTimingFunction: {
        hoist: "cubic-bezier(.3,.9,.3,1)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        wave: {
          "0%, 100%": { transform: "skewY(0) scaleX(1)" },
          "30%": { transform: "skewY(3deg) scaleX(.97)" },
          "70%": { transform: "skewY(-3deg) scaleX(.98)" },
        },
        sway: {
          "0%, 100%": { transform: "rotate(-2deg) skewX(1deg)" },
          "50%": { transform: "rotate(2.4deg) skewX(-2deg)" },
        },
        land: { from: { transform: "translateY(-10px)", opacity: ".2" } },
        arrive: { from: { transform: "translateY(12px)", opacity: "0" } },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        wave: "wave 2.6s ease-in-out infinite",
        sway: "sway 3.4s ease-in-out infinite",
        land: "land .35s ease-out",
        arrive: "arrive .4s cubic-bezier(.2,.8,.2,1)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
