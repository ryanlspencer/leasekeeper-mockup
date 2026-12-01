/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: { DEFAULT: '#1F2E24', 2: '#2C4234' },
        cream: '#F3EEE2',
        paper: '#F8F7F3',
        surface: '#FFFFFF',
        ink: '#18201B',
        muted: '#5B655E',
        line: '#E4E2DA',
        amber: '#B4621B',
        'amber-bg': '#F7E8D6',
        blue: '#2F5FA8',
        'blue-bg': '#E2EAF5',
        sage: '#3E7D5A',
        'sage-bg': '#E2EEE6',
        clause: '#FFF4CC',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        card: '12px',
        control: '8px',
      },
      maxWidth: {
        content: '1200px',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(24,32,27,0.04), 0 8px 20px -16px rgba(24,32,27,0.25)',
      },
    },
  },
  plugins: [],
}
