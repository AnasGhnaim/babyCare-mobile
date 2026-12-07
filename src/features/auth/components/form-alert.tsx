import { CircleAlert } from 'lucide-react-native'
import { View } from 'react-native'
import { Text } from '@/components/ui/text'
import { colors } from '@/theme/tokens'

/** Error message from the API, above a form. */
export function FormAlert({ message }: { message: string }) {
  return (
    <View
      className="flex-row items-start gap-3 rounded-2xl bg-[#F8E3DE] p-4"
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <CircleAlert size={20} color={colors.destructive} />
      <Text className="flex-1 text-destructive">{message}</Text>
    </View>
  )
}
