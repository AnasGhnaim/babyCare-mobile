import type { LucideIcon } from 'lucide-react-native'
import { View } from 'react-native'
import { cn } from '@/lib/cn'
import { useBrandColors } from '@/theme/brand'
import { Text } from './text'

/** `icon` names a color of useBrandColors(), or is a hex. */
const tones = {
  neutral: { box: 'bg-background border-hairline border-border', text: 'text-muted', icon: 'muted' },
  primary: { box: 'bg-primary-tint', text: 'text-primary', icon: 'primary' },
  success: { box: 'bg-[#E3F1EA]', text: 'text-success', icon: 'success' },
  warning: { box: 'bg-[#FBEFDC]', text: 'text-[#9A6620]', icon: '#9A6620' },
  destructive: { box: 'bg-[#F8E3DE]', text: 'text-destructive', icon: 'destructive' },
  info: { box: 'bg-[#E2ECF4]', text: 'text-info', icon: 'info' },
  soft: { box: 'bg-soft', text: 'text-text', icon: 'text' },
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
  const colors = useBrandColors()
  const iconColor = style.icon.startsWith('#') ? style.icon : colors[style.icon as keyof typeof colors]
  return (
    <View className={cn('flex-row items-center gap-1 self-start rounded-full px-3 py-1', style.box, className)}>
      {Icon && <Icon size={14} color={iconColor} />}
      <Text variant="caption" className={cn('font-plex-medium', style.text)}>
        {label}
      </Text>
    </View>
  )
}
