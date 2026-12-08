import { Image } from 'expo-image'
import { View } from 'react-native'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/cn'
import type { NurseryBrand } from '../types'

/**
 * The nursery's logo, or its first letter on its main color (same rule as the web).
 * Decorative: the nursery's name is always shown beside it.
 */
export function NurseryLogo({ brand, size = 44 }: { brand: Pick<NurseryBrand, 'name' | 'logoUrl'>; size?: number }) {
  const box = { width: size, height: size }
  if (brand.logoUrl) {
    return (
      <Image
        source={{ uri: brand.logoUrl }}
        style={[box, { borderRadius: 12 }]}
        contentFit="contain"
        className="border-hairline border-border bg-card"
        accessible={false}
      />
    )
  }
  // Skips the usual "حضانة" (nursery) prefix, which would give every nursery the same letter.
  const letter = brand.name.replace(/^حضانة\s+/, '').charAt(0) || '#'
  return (
    <View style={box} className={cn('items-center justify-center rounded-xl bg-primary')} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Text className="font-plex-semibold text-primary-foreground" style={{ fontSize: size * 0.42, lineHeight: size * 0.62 }}>
        {letter}
      </Text>
    </View>
  )
}
