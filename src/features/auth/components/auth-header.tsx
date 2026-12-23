import { Baby, type LucideIcon } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { View } from 'react-native'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/cn'
import { colors } from '@/theme/tokens'

interface AuthHeaderProps {
  title: string
  subtitle?: string
  icon?: LucideIcon
  /** Replaces the icon tile (e.g. the full logo on sign in). */
  logo?: ReactNode
  /** Below a back button: less space on top. */
  compact?: boolean
  /** Centered, larger green title, for a vertically centered screen (sign in). */
  centered?: boolean
}

/** Brand mark + title for the sign-in screens. Always BabyCare's colors, never a nursery's. */
export function AuthHeader({ title, subtitle, icon: Icon = Baby, logo, compact, centered }: AuthHeaderProps) {
  return (
    <View className={cn('gap-3 pb-4', compact || centered ? 'pt-0' : 'pt-10', centered && 'items-center')}>
      {logo ?? (
        <View className="h-14 w-14 items-center justify-center rounded-2xl bg-primary-tint">
          <Icon size={28} color={colors.primary} />
        </View>
      )}
      <Text variant="display" className={cn(centered && 'text-center text-[34px] leading-[48px] text-primary')}>
        {title}
      </Text>
      {subtitle && (
        <Text tone="muted" className={cn(centered && 'text-center')}>
          {subtitle}
        </Text>
      )}
    </View>
  )
}
