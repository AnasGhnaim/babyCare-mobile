import type { LucideIcon } from 'lucide-react-native'
import { View } from 'react-native'
import { cn } from '@/lib/cn'
import { colors } from '@/theme/tokens'
import { Text } from './text'

const tones = {
  neutral: { box: 'bg-background border-hairline border-border', text: 'text-muted', icon: colors.muted },
  primary: { box: 'bg-primary-tint', text: 'text-primary', icon: colors.primary },
  success: { box: 'bg-[#E3F1EA]', text: 'text-success', icon: colors.success },
  warning: { box: 'bg-[#FBEFDC]', text: 'text-[#9A6620]', icon: '#9A6620' },
  destructive: { box: 'bg-[#F8E3DE]', text: 'text-destructive', icon: colors.destructive },
  info: { box: 'bg-[#E2ECF4]', text: 'text-info', icon: colors.info },
  soft: { box: 'bg-soft', text: 'text-text', icon: colors.text },
} as const

export type BadgeTone = keyof typeof tones

export function Badge({
  label,
  tone = 'neutral',
  icon: Icon,
  className,
}: {
  label: string
  tone?: BadgeTone
  icon?: LucideIcon
  className?: string
}) {
  const style = tones[tone]
  return (
    <View className={cn('flex-row items-center gap-1 self-start rounded-full px-3 py-1', style.box, className)}>
      {Icon && <Icon size={14} color={style.icon} />}
      <Text variant="caption" className={cn('font-plex-medium', style.text)}>
        {label}
      </Text>
    </View>
  )
}
