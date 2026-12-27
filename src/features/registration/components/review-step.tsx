import { useFormContext, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Text } from '@/components/ui/text'
import type { RegistrationForm } from '../types'
import { CheckField, TextField } from './form-fields'
import { RegistrationSummary } from './registration-summary'

const DECLARATIONS = ['medicalResponsibility', 'pickupPolicy', 'accurate'] as const

/** Everything entered (each section links back to its step), the declarations, and the signature. */
export function ReviewStep({ onEdit }: { onEdit: (step: number) => void }) {
  const { t } = useTranslation()
  const { control } = useFormContext<RegistrationForm>()
  const data = useWatch({ control }) as RegistrationForm
  return (
    <>
      <RegistrationSummary data={data} onEdit={onEdit} />
      <View className="gap-3 pt-2">
        <Text variant="heading">{t('registration.declarationsTitle')}</Text>
        {DECLARATIONS.map((key) => (
          <CheckField key={key} name={`declarations.${key}`} text={t(`registration.declarations.${key}`)} />
        ))}
      </View>
      <View className="gap-2">
        <TextField name="declarations.signatureName" autoCapitalize="words" />
        <Text variant="caption" tone="muted">
          {t('registration.signatureHint')}
        </Text>
      </View>
    </>
  )
}
