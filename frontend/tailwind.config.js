/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./admin/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    screens: {
      "mobile-sm": "320px",
      "mobile-md": "375px",
      "mobile-lg": "425px",
      tablet: "768px",
      laptop: "1024px",
      "laptop-lg": "1440px",
    },
    container: {
      center: true,
      padding: { DEFAULT: "1.5rem" },
      screens: { "laptop-lg": "1360px" },
    },
    colors: {
      inherit: "inherit",
      transparent: "transparent",
      current: "currentColor",
      primary: "#000000",
      brown: "#8B5E3C",
      accent: {
        300: "#8B5E3C",
        400: "#8B5E3C",
        900: "#FF002E",
      },
      neutral: {
        100: "#FFFFFF",
        200: "#F3F4F6",
        300: "#E8EAEE",
        400: "#E5E7EB",
        500: "#A4A4A4",
        600: "#636363",
        900: "#000000",
      },
    },
    fontSize: {
      200: "0.6875rem",
      300: "0.75rem",
      400: "0.875rem",
      500: "1rem",
      600: "1.25rem",
      700: "1.5rem",
      800: "2rem",
      900: "2.5rem",
    },
    extend: {},
  },
  plugins: [],
};
