const { colors, activityColors } = require('./src/theme/colors.js')

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  // The app is light-only. 'class' stops NativeWind on web from throwing when the color scheme is set.
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: colors.primary, pressed: colors.primaryPressed, foreground: colors.primaryForeground, tint: colors.primaryTint },
        accent: colors.accent,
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
