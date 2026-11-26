/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        tmj: {
          green: '#29A74A',
          lightgreen: '#BFD730',
          orange: '#F79420',
          red: '#C3282D',
          blue: '#1C75BC',
          lightblue: '#27AAE1',
          darkgray: '#505050',
          mediumgray: '#B4B4B4',
          lightgray: '#F8FAFC'
        }
      },
      fontFamily: {
        sans: ['"Sarabun"', '"Prompt"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace']
      }
    },
  },
  plugins: [],
}
