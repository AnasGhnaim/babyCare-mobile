import type { ReactNode } from 'react'
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, View } from 'react-native'
import { SafeAreaView, type Edge } from 'react-native-safe-area-context'
import { cn } from '@/lib/cn'
import { useBrandColors } from '@/theme/brand'

interface ScreenProps {
  children: ReactNode
  /** Pinned to the bottom, within thumb reach (primary actions). */
  footer?: ReactNode
  scroll?: boolean
  refreshing?: boolean
  onRefresh?: () => void
  edges?: Edge[]
  className?: string
  /** Drawn behind everything, edge to edge (e.g. a full-screen image). */
  background?: ReactNode
}

export function Screen({
  children,
  footer,
  scroll = true,
  refreshing,
  onRefresh,
  edges = ['top'],
  className,
  background,
}: ScreenProps) {
  const colors = useBrandColors()
  const body = scroll ? (
    <ScrollView
      contentContainerClassName={cn('grow gap-4 px-5 pb-8 pt-4', className)}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={!!refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  ) : (
    <View className={cn('flex-1 gap-4 px-5 pt-4', className)}>{children}</View>
  )

  return (
    <SafeAreaView edges={edges} className="flex-1 bg-background">
      {background && <View className="absolute inset-0">{background}</View>}
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {body}
        {footer && <View className="gap-2 border-t-hairline border-border bg-background px-5 pb-4 pt-3">{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
