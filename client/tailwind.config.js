/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        display: ['"Bricolage Grotesque"', '"Plus Jakarta Sans"', "ui-sans-serif", "sans-serif"],
      },
      colors: {
        canvas: "var(--bg-canvas)",
        surface: "var(--bg-surface)",
        subtle: "var(--bg-subtle)",
        ink: "#111317",
        mist: "#F6F6F3",
        ember: {
          50: "#FFF4ED",
          100: "#FFE6D5",
          500: "#D95D24",
          600: "#C24B16",
        },
        brand: {
          50: "#EEF2FF",
          100: "#DCE4FF",
          200: "#B8C7FF",
          300: "#8CA3FF",
          400: "#5B77FF",
          500: "#3B57F5",
          600: "#2541E5",
          700: "#1D35C7",
          950: "#101B5E",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(17, 19, 23, 0.04), 0 8px 24px -8px rgba(17, 19, 23, 0.08)",
        premium: "0 20px 50px -15px rgba(17, 19, 23, 0.14)",
        glow: "0 12px 30px -8px rgba(37, 65, 229, 0.32)",
      },
    },
  },
  plugins: [],
};
