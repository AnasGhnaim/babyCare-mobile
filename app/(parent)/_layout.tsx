import { Stack } from 'expo-router'
import { colors } from '@/theme/tokens'

/** Tabs at the root; profile, reports, notifications, settings and the medication form open above them. */
export default function ParentLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="medication-new" options={{ animation: 'slide_from_bottom' }} />
    </Stack>
  )
}
