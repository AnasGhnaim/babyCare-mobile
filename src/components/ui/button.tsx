import type { LucideIcon } from 'lucide-react-native'
import { ActivityIndicator, Pressable, View, type PressableProps } from 'react-native'
import { cn } from '@/lib/cn'
import { colors } from '@/theme/tokens'
import { Text } from './text'

const variants = {
  primary: { box: 'bg-primary', pressed: 'bg-primary-pressed', text: 'inverse', icon: colors.primaryForeground },
  secondary: { box: 'bg-primary-tint', pressed: 'bg-[#D5E6DF]', text: 'primary', icon: colors.primary },
  outline: { box: 'bg-card border border-border', pressed: 'bg-background', text: 'default', icon: colors.text },
  ghost: { box: 'bg-transparent', pressed: 'bg-primary-tint', text: 'primary', icon: colors.primary },
  destructive: { box: 'bg-destructive', pressed: 'bg-[#A9442F]', text: 'inverse', icon: colors.primaryForeground },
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
  loading,
  disabled,
  fullWidth,
  className,
  ...props
}: ButtonProps) {
  const style = variants[variant]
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
            <ActivityIndicator color={style.icon} />
          ) : (
            <>
              {Icon && <Icon size={20} color={style.icon} />}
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
