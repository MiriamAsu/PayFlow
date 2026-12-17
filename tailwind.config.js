/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        brand: {
          50: "#effdf6",
          100: "#d9fbe8",
          200: "#b4f3d1",
          300: "#79e7ad",
          400: "#35d88a",
          500: "#14c77a",
          600: "#0ca968",
          700: "#078752",
          800: "#086b43",
          900: "#075638",
        },

        ink: {
          50: "#f6f8f7",
          100: "#e9eeeb",
          500: "#64736c",
          700: "#34423b",
          900: "#111a16",
        },
      },

      boxShadow: {
        soft: "0 8px 30px rgba(17, 24, 39, 0.06)",
        lifted: "0 18px 45px rgba(17, 24, 39, 0.12)",
      },

      borderRadius: {
        "4xl": "2rem",
      },
    },
  },

  plugins: [],
};