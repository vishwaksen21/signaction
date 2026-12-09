import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';
import defaultTheme from 'tailwindcss/defaultTheme';

const config: Config = {
  future: {
    hoverOnlyWhenSupported: true,
  },
  darkMode: ['class'],
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    // xs must come before sm so larger breakpoints override it in the generated CSS
    screens: {
      xs: '380px',
      ...defaultTheme.screens,
    },
    extend: {
      colors: {
        // Design system tokens (see globals.css). Prefer these over raw hex values.
        canvas: 'rgb(var(--c-canvas) / <alpha-value>)',
        tint: 'rgb(var(--c-tint) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        fill: 'rgb(var(--c-fill) / <alpha-value>)',
        separator: 'rgb(var(--c-separator) / <alpha-value>)',
        label: {
          DEFAULT: 'rgb(var(--c-label) / <alpha-value>)',
          secondary: 'rgb(var(--c-label-secondary) / <alpha-value>)',
          tertiary: 'rgb(var(--c-label-tertiary) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--c-accent) / <alpha-value>)',
          fill: 'rgb(var(--c-accent-fill) / <alpha-value>)',
          'fill-pressed': 'rgb(var(--c-accent-fill-pressed) / <alpha-value>)',
          on: 'rgb(var(--c-on-accent) / <alpha-value>)',
        },
        success: 'rgb(var(--c-success) / <alpha-value>)',
        warning: 'rgb(var(--c-warning) / <alpha-value>)',
        danger: 'rgb(var(--c-danger) / <alpha-value>)',
        stage: 'rgb(var(--c-stage) / <alpha-value>)',

        // SignAction Official Brand Palette
        'sign-navy': '#062B87',
        'sign-blue': '#0757E8',
        'sign-bright': '#087FF5',
        'sign-cyan': '#12CFF3',
        'sign-lightcyan': '#7DEBFA',
        'sign-verylight': '#EAF9FF',
        'sign-soft': '#F4FAFF',
        'sign-darktext': '#062B5C',
        'sign-muted': '#60759A',
        'sign-border': 'rgba(7, 87, 232, 0.14)',

        // Legacy compatibility mappings
        'apple-primary': '#0757E8',
        'apple-primary-focus': '#087FF5',
        'apple-primary-on-dark': '#12CFF3',
        'apple-ink': '#062B5C',
        'apple-body': '#062B5C',
        'apple-body-on-dark': '#ffffff',
        'apple-body-muted': '#60759A',
        'apple-ink-muted-80': '#334155',
        'apple-ink-muted-48': '#60759A',
        'apple-divider-soft': 'rgba(7, 87, 232, 0.08)',
        'apple-hairline': 'rgba(7, 87, 232, 0.12)',
        'apple-canvas': '#ffffff',
        'apple-canvas-parchment': '#F4FAFF',
        'apple-surface-pearl': '#EAF9FF',
        'apple-surface-tile-1': '#062B87',
        'apple-surface-tile-2': '#041c5c',
        'apple-surface-tile-3': '#021038',
        'apple-surface-black': '#03143f',
        // Editorial & Warm Human Palette
        'warm-ivory': '#FAF9F6',
        'warm-surface': '#F0F4F8',
        'brand-navy': '#0A192F',
        'brand-blue': '#0757E8',
        'brand-cyan': '#12CFF3',
        'brand-turquoise': '#00B4D8',
      },
      fontFamily: {
        heading: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },

      borderRadius: {
        'card': '20px',
        'card-lg': '28px',
        'pill': '9999px',
      },
      boxShadow: {
        '2xs': '0 1px 2px rgba(7, 87, 232, 0.06)',
        'xs': '0 1px 3px rgba(7, 87, 232, 0.08)',
        'sign-card': '0 10px 40px rgba(7, 87, 232, 0.08)',
        'sign-card-hover': '0 14px 44px rgba(7, 87, 232, 0.15)',
        'sign-glow': '0 0 24px rgba(18, 207, 243, 0.35)',
        'sign-button': '0 6px 20px rgba(7, 87, 232, 0.28)',
        'apple-product': '0 10px 40px rgba(7, 87, 232, 0.08)',
        // The only elevation in the design system: sheets and popovers
        sheet: '0 -1px 0 rgba(0,0,0,0.04), 0 12px 40px rgba(0,0,0,0.18)',
        card: 'var(--shadow-card)',
        glow: 'var(--shadow-glow)',
      },
      backdropBlur: {
        'xs': '2px',
      },

      backgroundImage: {
        'sign-gradient': 'linear-gradient(135deg, #0757E8 0%, #12CFF3 100%)',
        'sign-gradient-hover': 'linear-gradient(135deg, #064ad1 0%, #0ebde0 100%)',
        'sign-gradient-soft': 'linear-gradient(135deg, #EAF9FF 0%, #F4FAFF 100%)',
        'sign-gradient-dark': 'linear-gradient(135deg, #062B87 0%, #03184f 100%)',
      },
      fontSize: {
        // Design system type scale (rem, so it follows the user's font-size setting)
        'display-1': ['3.5rem', { lineHeight: '3.75rem', letterSpacing: '-0.03em', fontWeight: '700' }],
        'display-2': ['2.5rem', { lineHeight: '2.75rem', letterSpacing: '-0.025em', fontWeight: '700' }],
        'large-title': ['2.125rem', { lineHeight: '2.5625rem', letterSpacing: '-0.022em', fontWeight: '700' }],
        'title-1': ['1.75rem', { lineHeight: '2.125rem', letterSpacing: '-0.02em', fontWeight: '700' }],
        'title-2': ['1.375rem', { lineHeight: '1.75rem', letterSpacing: '-0.015em', fontWeight: '700' }],
        'title-3': ['1.25rem', { lineHeight: '1.5625rem', letterSpacing: '-0.01em', fontWeight: '600' }],
        headline: ['1.0625rem', { lineHeight: '1.375rem', letterSpacing: '-0.01em', fontWeight: '600' }],
        body: ['1.0625rem', { lineHeight: '1.5rem', letterSpacing: '-0.01em', fontWeight: '400' }],
        callout: ['1rem', { lineHeight: '1.3125rem', letterSpacing: '-0.005em', fontWeight: '400' }],
        subhead: ['0.9375rem', { lineHeight: '1.25rem', letterSpacing: '-0.005em', fontWeight: '400' }],
        footnote: ['0.8125rem', { lineHeight: '1.125rem', letterSpacing: '0', fontWeight: '400' }],
        caption: ['0.75rem', { lineHeight: '1rem', letterSpacing: '0', fontWeight: '400' }],

        'apple-hero': ['56px', { lineHeight: '1.07', letterSpacing: '-0.28px', fontWeight: '600' }],
        'apple-display-lg': ['40px', { lineHeight: '1.1', letterSpacing: '0px', fontWeight: '600' }],
        'apple-display-md': ['34px', { lineHeight: '1.47', letterSpacing: '-0.374px', fontWeight: '600' }],
        'apple-lead': ['28px', { lineHeight: '1.14', letterSpacing: '0.196px', fontWeight: '400' }],
        'apple-lead-airy': ['24px', { lineHeight: '1.5', letterSpacing: '0px', fontWeight: '300' }],
        'apple-tagline': ['21px', { lineHeight: '1.19', letterSpacing: '0.231px', fontWeight: '600' }],
        'apple-body-strong': ['17px', { lineHeight: '1.24', letterSpacing: '-0.374px', fontWeight: '600' }],
        'apple-body': ['17px', { lineHeight: '1.47', letterSpacing: '-0.374px', fontWeight: '400' }],
        'apple-dense-link': ['17px', { lineHeight: '2.41', letterSpacing: '0px', fontWeight: '400' }],
        'apple-caption': ['14px', { lineHeight: '1.43', letterSpacing: '-0.224px', fontWeight: '400' }],
        'apple-caption-strong': ['14px', { lineHeight: '1.29', letterSpacing: '-0.224px', fontWeight: '600' }],
        'apple-button-large': ['18px', { lineHeight: '1.0', letterSpacing: '0px', fontWeight: '500' }],
        'apple-button-utility': ['14px', { lineHeight: '1.29', letterSpacing: '-0.224px', fontWeight: '500' }],
        'apple-fine-print': ['12px', { lineHeight: '1.0', letterSpacing: '-0.12px', fontWeight: '400' }],
        'apple-micro-legal': ['10px', { lineHeight: '1.3', letterSpacing: '-0.08px', fontWeight: '400' }],
        'apple-nav-link': ['12px', { lineHeight: '1.0', letterSpacing: '-0.12px', fontWeight: '400' }],
      },
      transitionTimingFunction: {
        'apple': 'cubic-bezier(0.23, 1, 0.32, 1)',
        'apple-in-out': 'cubic-bezier(0.77, 0, 0.175, 1)',
        'apple-drawer': 'cubic-bezier(0.32, 0.72, 0, 1)',
      },
      transitionDuration: {
        '120': '120ms',
        '140': '140ms',
        '160': '160ms',
      },
    },
  },
  plugins: [
    plugin(function ({ addVariant }) {
      addVariant('light', 'html.light &');
    }),
  ],
};

export default config;
