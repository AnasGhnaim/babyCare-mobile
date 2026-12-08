import { Stack } from 'expo-router'
import { useAuthGate } from '@/features/auth/hooks'
import { colors } from '@/theme/tokens'

/** Sign-in screens. Always BabyCare's colors: the nursery isn't known yet. */
export default function AuthLayout() {
  const { gate } = useAuthGate()
  const signedOut = gate === 'signedOut' || gate === 'loading' || gate === 'error'

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Protected guard={signedOut}>
        <Stack.Screen name="index" />
        <Stack.Screen name="sign-up" />
        <Stack.Screen name="forgot-password" />
      </Stack.Protected>
      <Stack.Protected guard={gate === 'suspended'}>
        <Stack.Screen name="suspended" />
      </Stack.Protected>
      <Stack.Protected guard={gate === 'chooseRole'}>
        <Stack.Screen name="choose-role" />
      </Stack.Protected>
    </Stack>
  )
}
