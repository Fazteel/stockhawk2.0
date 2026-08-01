/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        appBg: '#F8FAFC',
        appSurface: '#FFFFFF',
        primary: '#1E3A8A',
        primaryHover: '#1D4ED8',
        appBorder: '#E2E8F0',
        appText: '#0F172A',
        secondaryText: '#64748B',
      },
    },
  },
  plugins: [],
}
