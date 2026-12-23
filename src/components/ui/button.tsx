import type { LucideIcon } from 'lucide-react-native'
import { ActivityIndicator, Pressable, View, type PressableProps } from 'react-native'
import { cn } from '@/lib/cn'
import { flipStyle } from '@/lib/rtl'
import { useBrandColors } from '@/theme/brand'
import { Text } from './text'

/** `icon` names a color of useBrandColors(), so icons follow the nursery. */
const variants = {
  primary: { box: 'bg-primary', pressed: 'bg-primary-pressed', text: 'inverse', icon: 'primaryForeground' },
  secondary: { box: 'bg-primary-tint', pressed: 'bg-primary/20', text: 'primary', icon: 'primary' },
  outline: { box: 'bg-card border border-border', pressed: 'bg-background', text: 'default', icon: 'text' },
  ghost: { box: 'bg-transparent', pressed: 'bg-primary-tint', text: 'primary', icon: 'primary' },
  destructive: { box: 'bg-destructive', pressed: 'bg-[#A9442F]', text: 'white', icon: '#FFFFFF' },
} as const

const sizes = {
  lg: 'h-14 px-6 rounded-2xl',
  md: 'h-12 px-5 rounded-xl',
  sm: 'h-11 px-4 rounded-xl',
} as const

export interface ButtonProps extends Omit<PressableProps, 'children'> {
  label: string
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  icon?: LucideIcon
  /** Mirror a directional icon (arrows) in RTL. */
  flipIcon?: boolean
  loading?: boolean
  fullWidth?: boolean
  className?: string
}

/** Touch target is always ≥ 44pt. */
export function Button({
  label,
  variant = 'primary',
  size = 'lg',
  icon: Icon,
  flipIcon,
  loading,
  disabled,
  fullWidth,
  className,
  ...props
}: ButtonProps) {
  const style = variants[variant]
  const colors = useBrandColors()
  const iconColor = style.icon.startsWith('#') ? style.icon : colors[style.icon as keyof typeof colors]
  const inactive = disabled || loading
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      {...props}
    >
      {({ pressed }) => (
        <View
          className={cn(
            'flex-row items-center justify-center gap-2',
            sizes[size],
            pressed ? style.pressed : style.box,
            fullWidth && 'w-full',
            inactive && 'opacity-50',
            className,
          )}
        >
          {loading ? (
            <ActivityIndicator color={iconColor} />
          ) : (
            <>
              {Icon && <Icon size={20} color={iconColor} style={flipIcon ? flipStyle() : undefined} />}
              <Text variant="label" tone={style.text} className="text-center text-[15px]">
                {label}
              </Text>
            </>
          )}
        </View>
      )}
    </Pressable>
  )
}
