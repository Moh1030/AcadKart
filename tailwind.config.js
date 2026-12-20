/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Exact 3-color palette (RGB channel tokens for opacity modifier support)
        plum: 'rgb(var(--plum) / <alpha-value>)',
        mint: 'rgb(var(--mint) / <alpha-value>)',
        cream: 'rgb(var(--cream) / <alpha-value>)',

        // Semantic theme layer (switches cleanly under [data-theme="dark"])
        bg: 'rgb(var(--bg) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        fill: 'rgb(var(--fill) / <alpha-value>)',

        // Legacy semantic names remapped strictly to the 3-color palette
        surface: 'rgb(var(--bg) / <alpha-value>)',
        'surface-container-lowest': 'rgb(var(--bg) / <alpha-value>)',
        'surface-container-low': 'rgb(var(--ink) / 0.04)',
        'surface-container': 'rgb(var(--ink) / 0.07)',
        'surface-container-high': 'rgb(var(--ink) / 0.12)',
        'on-surface': 'rgb(var(--ink) / <alpha-value>)',
        'on-surface-variant': 'rgb(var(--ink) / 0.72)',
        outline: 'rgb(var(--ink) / 0.35)',
        'outline-variant': 'rgb(var(--ink) / 0.18)',
        primary: 'rgb(var(--fill) / <alpha-value>)',
        'primary-container': 'rgb(var(--mint) / 0.35)',
        'on-primary': 'rgb(var(--bg) / <alpha-value>)',
        secondary: 'rgb(var(--plum) / <alpha-value>)',
        'secondary-container': 'rgb(var(--mint) / 0.45)',
        'on-secondary': 'rgb(var(--cream) / <alpha-value>)',
        'tertiary-container': 'rgb(var(--mint) / 0.5)',
        'on-tertiary-container': 'rgb(var(--plum) / <alpha-value>)',
        error: 'rgb(var(--plum) / <alpha-value>)',
        'error-container': 'rgb(var(--plum) / 0.12)',
        background: 'rgb(var(--bg) / <alpha-value>)',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"DM Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        'display-lg': ['44px', { lineHeight: '1.05', letterSpacing: '-0.03em', fontWeight: '800' }],
        'headline-lg': ['32px', { lineHeight: '1.12', letterSpacing: '-0.025em', fontWeight: '700' }],
        'headline-lg-mobile': ['24px', { lineHeight: '1.18', letterSpacing: '-0.02em', fontWeight: '700' }],
        'title-md': ['20px', { lineHeight: '1.25', letterSpacing: '-0.015em', fontWeight: '700' }],
        'body-lg': ['16px', { lineHeight: '1.5', fontWeight: '400' }],
        'body-sm': ['14px', { lineHeight: '1.5', fontWeight: '400' }],
        'body-xs': ['12px', { lineHeight: '1.45', fontWeight: '400' }],
        'label-bold': ['12px', { lineHeight: '1.2', letterSpacing: '0.02em', fontWeight: '600' }],
        'price-display': ['22px', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '500' }],
      },
      borderRadius: {
        card: '14px',
        btn: '10px',
        chip: '9999px',
        pill: '9999px',
      },
      boxShadow: {
        hard: '4px 4px 0 rgb(var(--ink))',
        'hard-sm': '2px 2px 0 rgb(var(--ink))',
        'hard-lg': '6px 6px 0 rgb(var(--ink))',
        'hard-plum': '4px 4px 0 rgb(var(--plum))',
        'hard-plum-on-dark': '4px 4px 0 rgb(var(--mint))',
        'elev-1': '2px 2px 0 rgb(var(--ink))',
        'elev-2': '4px 4px 0 rgb(var(--ink))',
      },
      spacing: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
        xl: '32px',
      },
    },
  },
  plugins: [],
};
