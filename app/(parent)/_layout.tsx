import { Stack } from 'expo-router'
import { useSelectedChild } from '@/features/children/parent-hooks'
import { BrandProvider } from '@/theme/brand'
import { colors } from '@/theme/tokens'

/**
 * Tabs at the root; profile, reports, notifications, settings and the medication form open above them.
 * Painted in the selected child's nursery colors.
 */
export default function ParentLayout() {
  const { child } = useSelectedChild()
  return (
    <BrandProvider brand={child?.brand}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="medication-new" options={{ animation: 'slide_from_bottom' }} />
      </Stack>
    </BrandProvider>
  )
}
