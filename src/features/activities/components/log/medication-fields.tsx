import { Controller, useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Chip } from '@/components/ui/chip'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import type { MedicationAuth } from '@/features/medications/types'
import { FieldError } from './basic-fields'
import type { LogValues } from './values'

/** Only medications a guardian authorized for today can be given. */
export function MedicationFields({ medications }: { medications: MedicationAuth[] }) {
  const { t } = useTranslation()
  const { control, setValue } = useFormContext<LogValues>()

  if (!medications.length) {
    return (
      <View className="rounded-2xl bg-soft p-4">
        <Text>{t('errors.medicationNotAuthorized')}</Text>
      </View>
    )
  }

  return (
    <View className="gap-5">
      <View className="gap-2">
        <Text variant="label">{t('log.medication.which')}</Text>
        <Controller
          control={control}
          name="medicationAuthId"
          render={({ field }) => (
            <View className="gap-2">
              {medications.map((m) => (
                <Chip
                  key={m.id}
                  label={`${m.medication} · ${m.dosage}`}
                  size="lg"
                  selected={field.value === m.id}
                  className="justify-start"
                  onPress={() => {
                    field.onChange(m.id)
                    setValue('doseGiven', m.dosage)
                  }}
                />
              ))}
            </View>
          )}
        />
        <FieldError name="medicationAuthId" />
      </View>
      <Controller
        control={control}
        name="doseGiven"
        render={({ field, fieldState }) => (
          <Input label={t('log.medication.dose')} value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} />
        )}
      />
    </View>
  )
}
