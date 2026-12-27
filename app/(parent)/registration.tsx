import { Redirect } from 'expo-router'
import { RegistrationWizard } from '@/features/registration/components/registration-wizard'
import { usePendingRegistration } from '@/features/registration/hooks'

/** The first-login registration form. The parent layout only allows this route while one is due. */
export default function RegistrationRoute() {
  const { child } = usePendingRegistration()
  // Submitted for the last child: on to Home. Another child left: a fresh form for that child.
  if (!child) return <Redirect href="/home" />
  return <RegistrationWizard key={child.id} child={child} />
}
