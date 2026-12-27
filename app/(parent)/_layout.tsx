import { Stack } from 'expo-router'
import { Screen } from '@/components/ui/screen'
import { Skeleton, SkeletonList } from '@/components/ui/skeleton'
import { ErrorState } from '@/components/ui/states'
import { useSelectedChild } from '@/features/children/parent-hooks'
import { usePendingRegistration } from '@/features/registration/hooks'
import { BrandProvider } from '@/theme/brand'
import { colors } from '@/theme/tokens'

/**
 * Tabs at the root; profile, reports, notifications, settings and the medication form open above them.
 * Painted in the selected child's nursery colors.
 *
 * While a child has no submitted registration form, the registration wizard is the only route:
 * every other screen is behind `Stack.Protected`, so links and notifications can't skip it.
 */
export default function ParentLayout() {
  const { child } = useSelectedChild()
  const pending = usePendingRegistration()

  if (pending.isPending || pending.error) {
    return (
      <BrandProvider brand={child?.brand}>
        <Screen>
          {pending.error ? (
            <ErrorState error={pending.error} onRetry={pending.retry} />
          ) : (
            <>
              <Skeleton className="h-10 w-2/3" />
              <SkeletonList count={3} />
            </>
          )}
        </Screen>
      </BrandProvider>
    )
  }

  const mustRegister = !!pending.child
  return (
    <BrandProvider brand={(pending.child ?? child)?.brand}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Protected guard={!mustRegister}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="medication-new" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="account" />
          <Stack.Screen name="change-password" />
          <Stack.Screen name="child-profile" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="reports" />
          <Stack.Screen name="registration-info" />
        </Stack.Protected>
        <Stack.Protected guard={mustRegister}>
          <Stack.Screen name="registration" options={{ gestureEnabled: false }} />
        </Stack.Protected>
      </Stack>
    </BrandProvider>
  )
}
