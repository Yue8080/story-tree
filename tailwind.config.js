/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#faf8f5',
        ink: '#1a1a1a',
        branch: '#8b5e3c',
        leaf: '#2d6a4f',
        gold: '#d4a843'
      }
    }
  },
  plugins: []
}
