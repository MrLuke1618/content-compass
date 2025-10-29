/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./{App,components,services}/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'background': '#0d0c1b',
        'primary': '#1e1a3a', // Card background
        'secondary': '#865DFF', // Accent purple
        'text-primary': '#E0E0E0',
        'text-secondary': '#a7a3b3',
        'border-color': '#3a3561',
      },
    },
  },
  plugins: [],
}