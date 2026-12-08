const { colors, activityColors } = require('./src/theme/colors.js')

const brand = (name) => `rgb(var(--${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  // The app is light-only. 'class' stops NativeWind on web from throwing when the color scheme is set.
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand colors are CSS variables (defaults in src/global.css) so a nursery can repaint them; see src/theme/brand.tsx.
        primary: {
          DEFAULT: brand('primary'),
          pressed: brand('primary-pressed'),
          foreground: brand('primary-foreground'),
          tint: brand('primary-tint'),
        },
        accent: { DEFAULT: brand('accent'), foreground: brand('accent-foreground') },
        soft: colors.soft,
        background: colors.background,
        card: colors.card,
        border: colors.border,
        text: colors.text,
        muted: colors.muted,
        success: colors.success,
        warning: colors.warning,
        destructive: colors.destructive,
        info: colors.info,
        activity: activityColors,
      },
      fontFamily: {
        plex: ['IBMPlexSansArabic_400Regular'],
        'plex-medium': ['IBMPlexSansArabic_500Medium'],
        'plex-semibold': ['IBMPlexSansArabic_600SemiBold'],
      },
      borderWidth: { hairline: '0.5px' },
    },
  },
  plugins: [],
}
