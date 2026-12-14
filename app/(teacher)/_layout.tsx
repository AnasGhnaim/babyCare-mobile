import { Stack } from 'expo-router'
import { useActivityQueue } from '@/features/activities/hooks'
import { useAuthGate } from '@/features/auth/hooks'
import { BrandProvider } from '@/theme/brand'
import { colors } from '@/theme/tokens'

/** Tabs at the root; the child screen and log forms open above them. Painted in the teacher's nursery colors. */
export default function TeacherLayout() {
  const { me } = useAuthGate()
  useActivityQueue()
  return (
    <BrandProvider brand={me?.teacher?.brand}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="child/[id]" />
        <Stack.Screen name="log/[type]" options={{ animation: 'slide_from_bottom' }} />
      </Stack>
    </BrandProvider>
  )
}
