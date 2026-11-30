/** @type {import('tailwindcss').Config} */
/*
 * SurgiPro — Premium Medical Professional
 * Color tokens are driven by CSS variables in src/index.css.
 * Changing theme = edit :root (light) or [data-theme="dark"] in index.css.
 *
 * Old wood-era color names (walnut, ivory, cream, forest, copper, charcoal)
 * are kept as aliases to the new medical tokens so legacy components
 * keep working during the phased redesign. They will be progressively
 * migrated to the new semantic names (primary/accent/surface/etc.).
 */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        // ─── NEW SEMANTIC TOKENS (preferred going forward) ───
        bg:          'rgb(var(--rgb-bg) / <alpha-value>)',
        surface:     'rgb(var(--rgb-surface) / <alpha-value>)',
        'surface-alt': 'rgb(var(--rgb-surface-alt) / <alpha-value>)',
        'surface-deep': 'rgb(var(--rgb-surface-deep) / <alpha-value>)',
        ink:         'rgb(var(--rgb-text) / <alpha-value>)',
        muted:       'rgb(var(--rgb-text-muted) / <alpha-value>)',
        subtle:      'rgb(var(--rgb-text-subtle) / <alpha-value>)',
        line:        'rgb(var(--rgb-border) / <alpha-value>)',
        'line-strong': 'rgb(var(--rgb-border-strong) / <alpha-value>)',

        primary: {
          DEFAULT: 'rgb(var(--rgb-primary) / <alpha-value>)',
          hover:   'rgb(var(--rgb-primary-hover) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--rgb-accent) / <alpha-value>)',
          hover:   'rgb(var(--rgb-accent-hover) / <alpha-value>)',
        },
        'on-primary': 'rgb(var(--rgb-on-primary) / <alpha-value>)',
        'on-accent':  'rgb(var(--rgb-on-accent) / <alpha-value>)',

        footer:  'rgb(var(--rgb-footer) / <alpha-value>)',
        sale:    'rgb(var(--rgb-sale) / <alpha-value>)',
        success: 'rgb(var(--rgb-success) / <alpha-value>)',
        warning: 'rgb(var(--rgb-warning) / <alpha-value>)',

        // ─── LEGACY ALIASES (wood-era → remapped to medical palette) ───
        // Kept so existing components render without breaking during
        // the phased redesign. Deprecated — migrate off these over time.
        ivory: 'rgb(var(--rgb-bg) / <alpha-value>)',       // was warm off-white → now cool white
        cream: 'rgb(var(--rgb-surface-alt) / <alpha-value>)', // was warm beige → now surface alt
        charcoal: 'rgb(var(--rgb-text) / <alpha-value>)',  // body text

        walnut: {
          light:   'rgb(var(--rgb-primary-hover) / <alpha-value>)',
          DEFAULT: 'rgb(var(--rgb-primary) / <alpha-value>)',
          dark:    'rgb(var(--rgb-footer) / <alpha-value>)',
        },
        forest: {
          light:   'rgb(var(--rgb-accent-hover) / <alpha-value>)',
          DEFAULT: 'rgb(var(--rgb-accent) / <alpha-value>)',
          dark:    'rgb(var(--rgb-primary) / <alpha-value>)',
        },
        copper: {
          light:   'rgb(var(--rgb-accent-hover) / <alpha-value>)',
          DEFAULT: 'rgb(var(--rgb-accent) / <alpha-value>)',
          dark:    'rgb(var(--rgb-accent-hover) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['Fraunces', '"Playfair Display"', 'Georgia', 'serif'],
        body:    ['Inter', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', '"SF Mono"', 'Menlo', 'monospace'],
      },
      fontSize: {
        '2xs': ['11px', { lineHeight: '1.4' }],
      },
      letterSpacing: {
        tightest: '-0.03em',
        widest2:  '0.18em',
        widest3:  '0.25em',
      },
      boxShadow: {
        'xs':     '0 1px 2px rgba(18, 48, 74, 0.04)',
        'soft':   '0 2px 6px rgba(18, 48, 74, 0.05), 0 1px 2px rgba(18, 48, 74, 0.03)',
        'medium': '0 8px 20px rgba(18, 48, 74, 0.07), 0 2px 6px rgba(18, 48, 74, 0.04)',
        'lifted': '0 24px 48px rgba(18, 48, 74, 0.10), 0 4px 12px rgba(18, 48, 74, 0.06)',
        'dramatic': '0 40px 80px rgba(18, 48, 74, 0.14)',
      },
      borderRadius: {
        'xl2': '1.25rem',
        'pill': '9999px',
      },
      transitionTimingFunction: {
        'premium': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      maxWidth: {
        'editorial': '1400px',
      },
    },
  },
  plugins: [],
};
