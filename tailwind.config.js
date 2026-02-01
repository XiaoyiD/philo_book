/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#2a2a2a',
        secondary: '#666',
        muted: '#888',
        background: '#fafaf8',
        border: '#e8e8e8',
      },
      fontFamily: {
        serif: ["'Times New Roman'", "'Songti SC'", 'serif'],
      },
      letterSpacing: {
        'widest-xl': '8px',
        'widest-2xl': '12px',
      },
      keyframes: {
        'slide-up': {
          '0%': { opacity: '0', transform: 'translate(-50%, 20px)' },
          '100%': { opacity: '1', transform: 'translate(-50%, 0)' },
        },
      },
      animation: {
        'slide-up': 'slide-up 0.3s ease-out',
      },
    },
  },
  plugins: [],
}
