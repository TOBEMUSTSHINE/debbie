/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#3D00B7",
        neutral: {
          100: "#FFFFFF",
          200: "#f7f9fb",
          300: "#f2f3f5",
          400: "#EFEFEF",
          500: "#A4A4A4",
          600: "#636363",
          900: "#000000",
        },
      },
      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        display: ["Integral CF", "sans-serif"],
      },
    },
  },
  plugins: [],
};
