import type { ReactNode } from 'react'
import { useWatch, useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Text } from '@/components/ui/text'
import type { RegistrationForm } from '../types'
import { DateField, MaritalStatusField, PhoneField, TextField, YesNoField } from './form-fields'
import { IdNumberField, NationalityField, ReligionField } from './identity-fields'

/** Two fields side by side (short ones, like name parts). */
function Pair({ children }: { children: [ReactNode, ReactNode] }) {
  return (
    <View className="flex-row gap-3">
      <View className="min-w-0 flex-1">{children[0]}</View>
      <View className="min-w-0 flex-1">{children[1]}</View>
    </View>
  )
}

/** First, father's, grandfather's and family name, as on Jordanian documents. */
function NameFields({ section }: { section: 'child' | 'father' | 'mother' }) {
  return (
    <>
      <Pair>
        <TextField name={`${section}.firstName`} autoCapitalize="words" />
        <TextField name={`${section}.fatherName`} autoCapitalize="words" />
      </Pair>
      <Pair>
        <TextField name={`${section}.grandfatherName`} autoCapitalize="words" />
        <TextField name={`${section}.familyName`} autoCapitalize="words" />
      </Pair>
    </>
  )
}

export function ChildStep() {
  return (
    <>
      <NameFields section="child" />
      <TextField name="child.nickname" optional />
      <DateField name="child.birthDate" />
      <Pair>
        <TextField name="child.birthPlace" />
        <NationalityField section="child" />
      </Pair>
      <IdNumberField section="child" />
    </>
  )
}

export function HealthStep() {
  const { control } = useFormContext<RegistrationForm>()
  const hasConditions = useWatch({ control, name: 'health.hasConditions' })
  const hasInsurance = useWatch({ control, name: 'health.hasInsurance' })
  return (
    <>
      <YesNoField name="health.hasConditions" />
      {hasConditions && <TextField name="health.conditions" multiline placeholder="conditions" />}
      <YesNoField name="health.hasInsurance" />
      {hasInsurance && <TextField name="health.insuranceCompany" />}
      <Pair>
        <TextField name="health.familySize" keyboardType="number-pad" />
        <TextField name="health.childOrder" keyboardType="number-pad" />
      </Pair>
      <TextField name="health.previousNursery" optional />
      <TextField name="health.traits" optional multiline placeholder="traits" />
    </>
  )
}

export function ParentStep({ section }: { section: 'father' | 'mother' }) {
  return (
    <>
      <NameFields section={section} />
      <DateField name={`${section}.birthDate`} />
      <Pair>
        <TextField name={`${section}.birthPlace`} />
        <NationalityField section={section} />
      </Pair>
      <ReligionField section={section} />
      <IdNumberField section={section} />
      <MaritalStatusField name={`${section}.maritalStatus`} />
      <PhoneField name={`${section}.mobile`} placeholder="mobile" />
      <TextField name={`${section}.email`} optional keyboardType="email-address" autoCapitalize="none" />
      <TextField name={`${section}.address`} multiline />
      <TextField name={`${section}.workplace`} optional />
      <PhoneField name={`${section}.workPhone`} optional />
    </>
  )
}

export function EmergencyStep() {
  const { t } = useTranslation()
  return (
    <>
      <Text tone="muted">{t('registration.emergencyHint')}</Text>
      <TextField name="emergency.name" autoCapitalize="words" />
      <TextField name="emergency.relation" placeholder="relation" />
      <PhoneField name="emergency.phone" />
    </>
  )
}
