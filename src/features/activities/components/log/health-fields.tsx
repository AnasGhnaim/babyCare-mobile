import { useFormContext, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Chip, ChipGroup } from '@/components/ui/chip'
import { Stepper } from '@/components/ui/stepper'
import { Text } from '@/components/ui/text'
import { SYMPTOMS } from '../../types'
import type { LogValues } from './values'

const NORMAL_TEMP = 37

export function HealthFields() {
  const { t } = useTranslation()
  const { control, setValue } = useFormContext<LogValues>()
  const temperature = useWatch({ control, name: 'temperatureC' })
  const symptoms = useWatch({ control, name: 'symptoms' })

  const toggle = (symptom: (typeof SYMPTOMS)[number]) =>
    setValue('symptoms', symptoms.includes(symptom) ? symptoms.filter((s) => s !== symptom) : [...symptoms, symptom])

  return (
    <View className="gap-5">
      <View className="gap-2">
        <Chip
          label={t('log.health.addTemperature')}
          selected={temperature != null}
          onPress={() => setValue('temperatureC', temperature == null ? NORMAL_TEMP : null)}
          className="self-start"
        />
        {temperature != null && (
          <Stepper
            label={t('log.health.temperature')}
            value={temperature}
            step={0.1}
            min={35}
            max={42}
            onChange={(v) => setValue('temperatureC', v)}
            format={(v) => t('units.celsius', { value: v.toFixed(1) })}
          />
        )}
      </View>
      <View className="gap-2">
        <Text variant="label">{t('log.health.symptoms')}</Text>
        <ChipGroup options={SYMPTOMS} value={symptoms} onChange={toggle} label={(s) => t(`enums.symptom.${s}`)} columns={2} />
      </View>
    </View>
  )
}
