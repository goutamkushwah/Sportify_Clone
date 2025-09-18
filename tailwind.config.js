/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        spotify: {
          green: '#1db954',
          dark: '#191414',
          gray: '#121212',
          lightgray: '#282828',
          text: '#b3b3b3',
        }
      },
    },
  },
  plugins: [],
}






