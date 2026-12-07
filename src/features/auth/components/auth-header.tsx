import { Baby, type LucideIcon } from 'lucide-react-native'
import { View } from 'react-native'
import { Text } from '@/components/ui/text'
import { colors } from '@/theme/tokens'

/** Brand mark + title for the sign-in and onboarding screens. */
export function AuthHeader({ title, subtitle, icon: Icon = Baby }: { title: string; subtitle?: string; icon?: LucideIcon }) {
  return (
    <View className="gap-3 pb-4 pt-10">
      <View className="h-14 w-14 items-center justify-center rounded-2xl bg-primary-tint">
        <Icon size={28} color={colors.primary} />
      </View>
      <Text variant="display">{title}</Text>
      {subtitle && <Text tone="muted">{subtitle}</Text>}
    </View>
  )
}
