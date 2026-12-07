import { Pressable, View, type PressableProps, type ViewProps } from 'react-native'
import { cn } from '@/lib/cn'

const base = 'rounded-2xl border-hairline border-border bg-card p-4'

export function Card({ className, ...props }: ViewProps & { className?: string }) {
  return <View className={cn(base, className)} {...props} />
}

/** A card that is also a button (child cards, list rows). */
export function PressableCard({ className, children, ...props }: PressableProps & { className?: string }) {
  return (
    <Pressable accessibilityRole="button" {...props}>
      {(state) => (
        <View className={cn(base, state.pressed && 'bg-background', className)}>
          {typeof children === 'function' ? children(state) : children}
        </View>
      )}
    </Pressable>
  )
}
