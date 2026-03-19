/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['ABCDiatypeSemiMono', 'sans-serif'],
        mono: ['ABCDiatypeSemiMono', 'monospace'],
      }
    },
  },
  plugins: [],
}

