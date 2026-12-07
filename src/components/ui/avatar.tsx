import { Image } from 'expo-image'
import { View } from 'react-native'
import { cn } from '@/lib/cn'
import { Text } from './text'

// Soft, calm fills; the initial stays in the main text color for contrast.
const fills = ['#E6F0EC', '#F5E6E0', '#F3EBDD', '#E8E6F2', '#E2ECF4', '#F4E3EA']

const sizes = { sm: 36, md: 48, lg: 64, xl: 88 } as const

function fillFor(name: string) {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return fills[Math.abs(hash) % fills.length]!
}

export function Avatar({
  name,
  uri,
  size = 'md',
  className,
}: {
  name: string
  uri?: string | null
  size?: keyof typeof sizes
  className?: string
}) {
  const px = sizes[size]
  return (
    <View
      className={cn('items-center justify-center overflow-hidden rounded-full', className)}
      style={{ width: px, height: px, backgroundColor: fillFor(name) }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {uri ? (
        <Image source={{ uri }} style={{ width: px, height: px }} contentFit="cover" transition={150} />
      ) : (
        <Text variant="heading" style={{ fontSize: px * 0.4, lineHeight: px * 0.55 }}>
          {name.trim().charAt(0)}
        </Text>
      )}
    </View>
  )
}
