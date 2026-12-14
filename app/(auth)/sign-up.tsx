import { useLocalSearchParams } from 'expo-router'
import { SignUpScreen } from '@/features/auth/components/sign-up-screen'

/** `babycare://sign-up?token=` — the invitation link. The email is not typed. */
export default function SignUpRoute() {
  const { token } = useLocalSearchParams<{ token?: string | string[] }>()
  const invitationToken = Array.isArray(token) ? token[0] : token
  return <SignUpScreen invitationToken={invitationToken || undefined} />
}
