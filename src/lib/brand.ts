import { colors } from '@/theme/tokens'

/** BabyCare's own colors: a nursery that sets none looks like the platform. Same as web `src/lib/brand.ts`. */
export const DEFAULT_BRAND = { primaryColor: '#2f6b5e', accentColor: '#c9a66b' } as const

export interface BrandColors {
  primaryColor: string | null
  accentColor: string | null
}

/** Every color the app derives from a nursery's two brand colors (#rrggbb). */
export interface BrandPalette {
  primary: string
  primaryPressed: string
  primaryTint: string
  primaryForeground: string
  accent: string
  accentForeground: string
}

const WHITE = '#ffffff'
/** Design-system foreground, used on light brand colors. */
const INK = colors.text

type Rgb = [number, number, number]

const isHex = (value: string | null | undefined): value is string => !!value && /^#[0-9a-f]{6}$/i.test(value)
const toRgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb
const toHex = (rgb: Rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
const mix = (rgb: Rgb, other: Rgb, amount: number): Rgb =>
  rgb.map((value, i) => value + (other[i]! - value) * amount) as Rgb

function luminance(rgb: Rgb) {
  const [r, g, b] = rgb.map((value) => {
    const c = value / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as Rgb
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(a: string, b: string) {
  const [light, dark] = [luminance(toRgb(a)), luminance(toRgb(b))].sort((x, y) => y - x) as [number, number]
  return (light + 0.05) / (dark + 0.05)
}

/** White or ink, whichever reads better on the color. */
export const readableOn = (hex: string) => (contrastRatio(hex, WHITE) >= contrastRatio(hex, INK) ? WHITE : INK)

export const DEFAULT_PALETTE: BrandPalette = {
  primary: colors.primary,
  primaryPressed: colors.primaryPressed,
  primaryTint: colors.primaryTint,
  primaryForeground: colors.primaryForeground,
  accent: colors.accent,
  accentForeground: readableOn(colors.accent),
}

/**
 * A nursery's palette. Missing or invalid colors fall back to BabyCare's; pressed and tint are
 * derived the way the web derives hover and tint (≈ 22% darker, ≈ 88% lighter).
 */
export function brandPalette(brand: BrandColors | null | undefined): BrandPalette {
  const primary = isHex(brand?.primaryColor) ? brand.primaryColor.toLowerCase() : DEFAULT_BRAND.primaryColor
  const accent = isHex(brand?.accentColor) ? brand.accentColor.toLowerCase() : DEFAULT_BRAND.accentColor
  const rgb = toRgb(primary)
  const custom = primary !== DEFAULT_BRAND.primaryColor
  return {
    primary: custom ? primary : DEFAULT_PALETTE.primary,
    primaryPressed: custom ? toHex(mix(rgb, [0, 0, 0], 0.22)) : DEFAULT_PALETTE.primaryPressed,
    primaryTint: custom ? toHex(mix(rgb, [255, 255, 255], 0.88)) : DEFAULT_PALETTE.primaryTint,
    primaryForeground: custom ? readableOn(primary) : DEFAULT_PALETTE.primaryForeground,
    accent,
    accentForeground: readableOn(accent),
  }
}

/** Space-separated channels, the format of the CSS variables in global.css. */
const channels = (hex: string) => toRgb(hex).join(' ')

/** CSS variables for NativeWind's `vars()`: `bg-primary`, `text-accent`… follow the palette. */
export const paletteVars = (p: BrandPalette) => ({
  '--primary': channels(p.primary),
  '--primary-pressed': channels(p.primaryPressed),
  '--primary-tint': channels(p.primaryTint),
  '--primary-foreground': channels(p.primaryForeground),
  '--accent': channels(p.accent),
  '--accent-foreground': channels(p.accentForeground),
})
