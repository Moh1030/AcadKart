/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Exact 3-color palette — strict roles, RGB channels for opacity modifiers
        plum: 'rgb(var(--plum) / <alpha-value>)',
        mint: 'rgb(var(--mint) / <alpha-value>)',
        cream: 'rgb(var(--cream) / <alpha-value>)',

        // Legacy semantic names remapped strictly to the 3-color roles (NO dark mode)
        background: 'rgb(var(--cream) / <alpha-value>)',
        surface: 'rgb(var(--mint) / 0.3)',
        'surface-container-lowest': 'rgb(var(--mint) / 0.25)',
        'surface-container-low': 'rgb(var(--mint) / 0.3)',
        'surface-container': 'rgb(var(--mint) / 0.4)',
        'surface-container-high': 'rgb(var(--mint) / 0.55)',
        'on-surface': 'rgb(var(--plum) / <alpha-value>)',
        'on-surface-variant': 'rgb(var(--plum) / 0.72)',
        outline: 'rgb(var(--plum) / 0.4)',
        'outline-variant': 'rgb(var(--plum) / 0.2)',
        primary: 'rgb(var(--plum) / <alpha-value>)',
        'primary-container': 'rgb(var(--mint) / 0.35)',
        'on-primary': 'rgb(var(--cream) / <alpha-value>)',
        secondary: 'rgb(var(--mint) / <alpha-value>)',
        'secondary-container': 'rgb(var(--mint) / 0.5)',
        'on-secondary': 'rgb(var(--plum) / <alpha-value>)',
        'tertiary-container': 'rgb(var(--mint) / <alpha-value>)',
        'on-tertiary-container': 'rgb(var(--plum) / <alpha-value>)',
        error: 'rgb(var(--plum) / <alpha-value>)',
        'error-container': 'rgb(var(--plum) / <alpha-value>)',
      },
      fontFamily: {
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Manrope"', 'system-ui', 'sans-serif'],
        mono: ['"DM Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        'display-hero': ['clamp(3.5rem, 9vw, 7.5rem)', { lineHeight: '0.92', letterSpacing: '-0.035em', fontWeight: '400' }],
        'display-section': ['clamp(2.25rem, 5vw, 4rem)', { lineHeight: '1', letterSpacing: '-0.025em', fontWeight: '400' }],
        'display-lg': ['44px', { lineHeight: '1', letterSpacing: '-0.025em', fontWeight: '400' }],
        'headline-lg': ['34px', { lineHeight: '1.08', letterSpacing: '-0.02em', fontWeight: '400' }],
        'headline-lg-mobile': ['26px', { lineHeight: '1.12', letterSpacing: '-0.02em', fontWeight: '400' }],
        'title-md': ['20px', { lineHeight: '1.25', letterSpacing: '-0.015em', fontWeight: '700' }],
        'body-lg': ['17px', { lineHeight: '1.6', fontWeight: '400' }],
        'body-sm': ['14px', { lineHeight: '1.55', fontWeight: '400' }],
        'body-xs': ['12px', { lineHeight: '1.45', fontWeight: '500' }],
        'label-bold': ['12px', { lineHeight: '1.2', letterSpacing: '0.14em', fontWeight: '700' }],
        'price-display': ['20px', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '500' }],
      },
      borderRadius: {
        card: '14px',
        btn: '9999px',
        chip: '9999px',
        pill: '9999px',
        input: '10px',
      },
      boxShadow: {
        hard: '4px 4px 0 rgb(var(--plum) / 0.9)',
        'hard-sm': '2px 2px 0 rgb(var(--plum) / 0.9)',
        'hard-lg': '6px 6px 0 rgb(var(--plum) / 0.9)',
        'elev-1': '2px 2px 0 rgb(var(--plum) / 0.9)',
        'elev-2': '4px 4px 0 rgb(var(--plum) / 0.9)',
      },
    },
  },
  plugins: [],
};
