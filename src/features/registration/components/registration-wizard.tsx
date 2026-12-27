import { zodResolver } from '@hookform/resolvers/zod'
import { LogOut } from 'lucide-react-native'
import { useEffect, useRef, useState } from 'react'
import { FormProvider, useForm, type FieldErrors } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import type { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Screen } from '@/components/ui/screen'
import { Text } from '@/components/ui/text'
import { LanguageSwitch } from '@/features/auth/components/language-switch'
import { useAuthGate, useSignOut } from '@/features/auth/hooks'
import type { ParentChildItem } from '@/features/children/types'
import { loadDraft, saveDraft, useSubmitRegistration } from '../hooks'
import { emptyRegistration, registrationSchema, STEP_SECTION, STEPS, type RegistrationForm } from '../types'
import { ReviewStep } from './review-step'
import { StepProgress } from './step-progress'
import { ChildStep, EmergencyStep, HealthStep, ParentStep } from './steps'

type Output = z.output<typeof registrationSchema>

/**
 * The paper registration form as a 6-step wizard, filled once per child before the parent
 * app opens. Each step is validated before Next; answers are kept on the device as a draft
 * until submitted, so Back, a restart or a language change lose nothing.
 */
export function RegistrationWizard({ child }: { child: ParentChildItem }) {
  const { t } = useTranslation()
  const { me } = useAuthGate()
  const signOut = useSignOut()
  const submit = useSubmitRegistration()
  const [draft] = useState(() => loadDraft(child.id))
  const [step, setStep] = useState(() => Math.min(draft?.step ?? 0, STEPS.length - 1))
  const stepRef = useRef(step)
  const form = useForm<RegistrationForm, unknown, Output>({
    resolver: zodResolver(registrationSchema),
    defaultValues: draft?.form ?? emptyRegistration(child),
    mode: 'onTouched',
  })

  // Changes are saved as a draft for this child, half a second after typing stops.
  // Submitting cancels a pending save, so the draft isn't written back after it is cleared.
  const { subscribe } = form
  const draftTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => {
    const unsubscribe = subscribe({
      formState: { values: true },
      callback: ({ values }) => {
        clearTimeout(draftTimer.current)
        draftTimer.current = setTimeout(() => saveDraft(child.id, values, stepRef.current), 500)
      },
    })
    return () => {
      clearTimeout(draftTimer.current)
      unsubscribe()
    }
  }, [subscribe, child.id])

  const goTo = (next: number) => {
    stepRef.current = next
    setStep(next)
    saveDraft(child.id, form.getValues(), next)
  }
  const isReview = STEPS[step] === 'review'

  const next = async () => {
    if (await form.trigger(STEP_SECTION[STEPS[step]!])) goTo(step + 1)
  }

  // On submit, a problem left in an earlier step (an edited draft) opens that step.
  const onInvalid = (errors: FieldErrors<RegistrationForm>) => {
    const first = STEPS.findIndex((s) => errors[STEP_SECTION[s]])
    if (first >= 0 && first !== step) goTo(first)
  }
  const send = () =>
    void form.handleSubmit((values) => {
      if (!me) return
      clearTimeout(draftTimer.current)
      submit.mutate({ childId: child.id, form: values, userId: me.user.id })
    }, onInvalid)()

  const footer = (
    <View className="flex-row gap-3">
      {step > 0 && (
        <View className="flex-1">
          <Button label={t('registration.back')} variant="outline" onPress={() => goTo(step - 1)} fullWidth />
        </View>
      )}
      <View className="flex-[2]">
        {isReview ? (
          <Button label={t('registration.submit')} onPress={send} loading={submit.isPending} fullWidth />
        ) : (
          <Button label={t('registration.next')} onPress={() => void next()} fullWidth />
        )}
      </View>
    </View>
  )

  return (
    <FormProvider {...form}>
      {/* A new Screen per step starts each step at the top. */}
      <Screen key={step} footer={footer}>
        <View className="flex-row items-center justify-between">
          <LanguageSwitch className="-ms-3" />
          <Button label={t('auth.signOut')} icon={LogOut} variant="ghost" size="sm" flipIcon onPress={signOut} />
        </View>
        {step === 0 && (
          <View className="gap-1">
            <Text variant="display">{t('registration.title')}</Text>
            <Text tone="muted">{t('registration.intro', { name: child.name })}</Text>
          </View>
        )}
        <StepProgress step={step} />
        {STEPS[step] === 'child' && <ChildStep />}
        {STEPS[step] === 'health' && <HealthStep />}
        {STEPS[step] === 'father' && <ParentStep section="father" />}
        {STEPS[step] === 'mother' && <ParentStep section="mother" />}
        {STEPS[step] === 'emergency' && <EmergencyStep />}
        {isReview && <ReviewStep onEdit={goTo} />}
      </Screen>
    </FormProvider>
  )
}
