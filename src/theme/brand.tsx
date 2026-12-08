import { vars } from 'nativewind'
import { createContext, use, useMemo, type ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { brandPalette, DEFAULT_PALETTE, paletteVars, type BrandColors, type BrandPalette } from '@/lib/brand'
import { colors } from './tokens'

const BrandContext = createContext<BrandPalette>(DEFAULT_PALETTE)

interface BrandProviderProps {
  /** The nursery's colors; null (or still loading) means BabyCare's. */
  brand?: BrandColors | null
  /** An already-resolved palette, e.g. to carry it into a portal. Wins over `brand`. */
  palette?: BrandPalette
  style?: StyleProp<ViewStyle>
  children: ReactNode
}

/**
 * Paints everything below in a nursery's colors: NativeWind classes (`bg-primary`, `text-primary`…)
 * through CSS variables, and icons or navigation options through `useBrandColors()`.
 */
export function BrandProvider({ brand, palette, style = { flex: 1 }, children }: BrandProviderProps) {
  const primaryColor = brand?.primaryColor ?? null
  const accentColor = brand?.accentColor ?? null
  const value = useMemo(() => palette ?? brandPalette({ primaryColor, accentColor }), [palette, primaryColor, accentColor])
  return (
    <BrandContext value={value}>
      <View style={[style, vars(paletteVars(value))]}>{children}</View>
    </BrandContext>
  )
}

/** The current palette, for code that has to re-provide it (portals such as bottom sheets). */
export const useBrandPalette = () => use(BrandContext)

/**
 * Design tokens with the nursery's colors: use this, not `theme/tokens`, for any color NativeWind
 * can't reach (lucide icons, tab bar, refresh spinners) so they match the nursery.
 */
export function useBrandColors() {
  const palette = use(BrandContext)
  return useMemo(() => ({ ...colors, ...palette }), [palette])
}
