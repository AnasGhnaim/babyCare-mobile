import { Baby, type LucideIcon } from 'lucide-react-native'
import { View } from 'react-native'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/cn'
import { colors } from '@/theme/tokens'

interface AuthHeaderProps {
  title: string
  subtitle?: string
  icon?: LucideIcon
  /** Below a back button: less space on top. */
  compact?: boolean
}

/** Brand mark + title for the sign-in screens. Always BabyCare's colors, never a nursery's. */
export function AuthHeader({ title, subtitle, icon: Icon = Baby, compact }: AuthHeaderProps) {
  return (
    <View className={cn('gap-3 pb-4', compact ? 'pt-0' : 'pt-10')}>
      <View className="h-14 w-14 items-center justify-center rounded-2xl bg-primary-tint">
        <Icon size={28} color={colors.primary} />
      </View>
      <Text variant="display">{title}</Text>
      {subtitle && <Text tone="muted">{subtitle}</Text>}
    </View>
  )
}
