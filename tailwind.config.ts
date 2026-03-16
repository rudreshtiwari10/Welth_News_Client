import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cream: '#fbfbfd',
        'accent-violet': '#7c3aed',
        'accent-indigo': '#6366f1',
        primary: {
          50: '#f0f9ff', 100: '#e0f2fe', 200: '#bae6fd', 300: '#7dd3fc',
          400: '#38bdf8', 500: '#0ea5e9', 600: '#0284c7', 700: '#0369a1',
          800: '#075985', 900: '#0c4a6e', 950: '#082f49',
        },
        secondary: {
          50: '#f5f3ff', 100: '#ede9fe', 200: '#ddd6fe', 300: '#c4b5fd',
          400: '#a78bfa', 500: '#8b5cf6', 600: '#7c3aed', 700: '#6d28d9',
          800: '#5b21b6', 900: '#4c1d95', 950: '#2e1065',
        },
        accent: { cyan: '#0ff', purple: '#8b5cf6', blue: '#3b82f6' },
        dark: {
          50: '#1E2329', 100: '#121820', 200: '#0F141B',
          300: '#0C1016', 400: '#090C11', 500: '#06080C',
        },
        background: {
          primary: '#121820', secondary: '#0F141B', tertiary: '#0C1016',
        },
        light: {
          50: '#F9FAFB', 100: '#F3F4F6', 200: '#E5E7EB',
          300: '#D1D5DB', 400: '#9CA3AF', 500: '#6B7280',
        },
        'light-bg': {
          primary: '#FFFFFF', secondary: '#F9FAFB', tertiary: '#F3F4F6',
        },
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};

export default config;
