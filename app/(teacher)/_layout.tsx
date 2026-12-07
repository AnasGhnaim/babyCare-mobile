import { Stack } from 'expo-router'
import { colors } from '@/theme/tokens'

/** Tabs at the root; the child screen and log forms open above them. */
export default function TeacherLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="child/[id]" />
      <Stack.Screen name="log/[type]" options={{ animation: 'slide_from_bottom' }} />
    </Stack>
  )
}
