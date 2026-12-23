import { House, Star } from 'lucide-react-native'
import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { Text } from '@/components/ui/text'
import { flipStyle } from '@/lib/rtl'
import { colors } from '@/theme/tokens'

/** Soft curved shapes in two corners of the sign-in card. Purely decorative. Drawn for LTR, mirrored in RTL. */
export function CornerShapes() {
  return (
    <>
      <View className="absolute -end-2 -top-2" pointerEvents="none" style={flipStyle()}>
        <Svg width={140} height={120} viewBox="0 0 140 120">
          <Path
            d="M140 0 V96 C112 82 96 104 72 92 C46 80 54 40 30 26 C18 18 6 10 0 0 Z"
            fill={colors.primaryTint}
            opacity={0.9}
          />
        </Svg>
      </View>
      <View className="absolute -bottom-2 -start-2" pointerEvents="none" style={flipStyle()}>
        <Svg width={150} height={110} viewBox="0 0 150 110">
          <Path
            d="M0 110 V30 C24 40 36 18 62 30 C88 42 92 78 120 88 C132 92 142 100 150 110 Z"
            fill={colors.primaryTint}
            opacity={0.9}
          />
          <Path d="M0 110 V64 C22 70 34 56 56 68 C76 80 84 98 104 110 Z" fill={colors.primary} opacity={0.08} />
        </Svg>
      </View>
    </>
  )
}

/** Stand-in for the BabyCare logo: a house with a gold star. Replace with the logo image when it exists. */
export function SignInLogo() {
  return (
    <View className="h-20 w-24 items-center justify-center" accessible={false}>
      <House size={64} color={colors.primary} strokeWidth={2.25} />
      <View className="absolute end-2 top-0">
        <Star size={20} color={colors.accent} fill={colors.accent} />
      </View>
      <View className="h-1 w-20 rounded-full bg-accent" />
    </View>
  )
}

/** A hairline, a word, a hairline. */
export function OrDivider({ label }: { label: string }) {
  return (
    <View className="flex-row items-center gap-3" accessible={false}>
      <View className="h-px flex-1 bg-border" />
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <View className="h-px flex-1 bg-border" />
    </View>
  )
}
