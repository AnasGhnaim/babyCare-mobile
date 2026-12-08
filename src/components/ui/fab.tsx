import type { LucideIcon } from 'lucide-react-native'
import { Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useBrandColors } from '@/theme/brand'
import { Text } from './text'

/** Primary action at the bottom end of the screen, within thumb reach. */
export function Fab({ label, icon: Icon, onPress }: { label: string; icon: LucideIcon; onPress: () => void }) {
  const colors = useBrandColors()
  const insets = useSafeAreaInsets()
  return (
    <View pointerEvents="box-none" className="absolute end-5" style={{ bottom: insets.bottom + 20 }}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
        {({ pressed }) => (
          <View
            className="h-14 flex-row items-center gap-2 rounded-full px-6"
            style={{
              backgroundColor: pressed ? colors.primaryPressed : colors.primary,
              shadowColor: '#000',
              shadowOpacity: 0.15,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 4 },
              elevation: 6,
            }}
          >
            <Icon size={22} color={colors.primaryForeground} />
            <Text variant="label" tone="inverse" className="text-[15px]">
              {label}
            </Text>
          </View>
        )}
      </Pressable>
    </View>
  )
}
