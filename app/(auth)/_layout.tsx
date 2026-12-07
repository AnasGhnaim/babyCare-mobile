import { Stack } from 'expo-router'
import { useAuthGate } from '@/features/auth/hooks'
import { colors } from '@/theme/tokens'

export default function AuthLayout() {
  const { gate } = useAuthGate()
  const signedOut = gate === 'signedOut' || gate === 'loading' || gate === 'error'

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Protected guard={signedOut}>
        <Stack.Screen name="index" />
        <Stack.Screen name="otp" />
      </Stack.Protected>
      <Stack.Protected guard={gate === 'invitations'}>
        <Stack.Screen name="invitations" />
      </Stack.Protected>
      <Stack.Protected guard={gate === 'profile'}>
        <Stack.Screen name="complete-profile" />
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
