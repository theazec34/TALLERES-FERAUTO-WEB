/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ferauto: {
          50: "#fff7ed",
          500: "#f97316",
          600: "#ea580c",
          900: "#7c2d12"
        }
      }
    }
  },
  plugins: []
};
