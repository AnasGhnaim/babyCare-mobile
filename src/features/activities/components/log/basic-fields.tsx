import { Controller, useFormContext, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Chip, ChipGroup } from '@/components/ui/chip'
import { Input } from '@/components/ui/input'
import { Stepper } from '@/components/ui/stepper'
import { Text } from '@/components/ui/text'
import { formatNumber } from '@/lib/format'
import { useLocale } from '@/lib/use-locale'
import { TimeField } from './time-field'
import type { LogValues } from './values'
import { serverNow } from '@/lib/server-time'

const MILK_TYPES = ['FORMULA', 'BREAST', 'MIXED'] as const
const DIAPER_KINDS = ['WET', 'DIRTY', 'BOTH', 'DRY'] as const
const MEAL_TYPES = ['BREAKFAST', 'SNACK', 'LUNCH', 'DINNER'] as const
const AMOUNTS = ['ALL', 'MOST', 'HALF', 'LITTLE', 'NONE'] as const

function FieldError({ name }: { name: keyof LogValues }) {
  const { t } = useTranslation()
  const { formState } = useFormContext<LogValues>()
  const message = formState.errors[name]?.message
  return message ? (
    <Text variant="caption" tone="destructive">
      {t(message as never)}
    </Text>
  ) : null
}

export function FeedingFields() {
  const { t } = useTranslation()
  const locale = useLocale()
  const { control, setValue } = useFormContext<LogValues>()
  const offered = useWatch({ control, name: 'offeredMl' })
  const consumed = useWatch({ control, name: 'consumedMl' })
  const ml = (v: number) => t('units.ml', { value: formatNumber(v, locale) })
  return (
    <View className="gap-5">
      <Controller
        control={control}
        name="milkType"
        render={({ field }) => (
          <ChipGroup options={MILK_TYPES} value={field.value} onChange={field.onChange} label={(o) => t(`enums.milkType.${o}`)} size="lg" columns={3} />
        )}
      />
      <Stepper
        label={t('log.feeding.offered')}
        value={offered}
        step={10}
        min={10}
        max={400}
        format={ml}
        onChange={(v) => {
          // Keep "drank everything" in sync while the offered amount changes.
          if (consumed >= offered || consumed > v) setValue('consumedMl', v)
          setValue('offeredMl', v)
        }}
      />
      <View className="gap-2">
        <Stepper label={t('log.feeding.consumed')} value={consumed} step={10} min={0} max={offered} format={ml} onChange={(v) => setValue('consumedMl', v)} />
        <Chip label={t('log.feeding.finished')} selected={consumed >= offered} onPress={() => setValue('consumedMl', offered)} className="self-start" />
      </View>
    </View>
  )
}

export function SleepFields({ timeZone, editing }: { timeZone: string; editing: boolean }) {
  const { t } = useTranslation()
  const { control, setValue } = useFormContext<LogValues>()
  const occurredAt = useWatch({ control, name: 'occurredAt' })
  const endedAt = useWatch({ control, name: 'endedAt' })
  return (
    <View className="gap-4">
      {!editing && !endedAt && (
        <Text tone="muted">{t('log.sleep.openHint')}</Text>
      )}
      <Chip
        label={t('log.sleep.alreadyAwake')}
        selected={!!endedAt}
        onPress={() => setValue('endedAt', endedAt ? null : serverNow().toISOString())}
        className="self-start"
      />
      {endedAt && (
        <TimeField label={t('log.sleep.wokeAt')} value={endedAt} min={occurredAt} timeZone={timeZone} onChange={(v) => setValue('endedAt', v)} />
      )}
    </View>
  )
}

export function DiaperFields() {
  const { t } = useTranslation()
  const { control } = useFormContext<LogValues>()
  return (
    <View className="gap-2">
      <Controller
        control={control}
        name="kind"
        render={({ field }) => (
          <ChipGroup options={DIAPER_KINDS} value={field.value} onChange={field.onChange} label={(o) => t(`enums.diaperKind.${o}`)} size="lg" columns={2} />
        )}
      />
      <FieldError name="kind" />
    </View>
  )
}

export function MealFields() {
  const { t } = useTranslation()
  const { control } = useFormContext<LogValues>()
  return (
    <View className="gap-5">
      <Controller
        control={control}
        name="mealType"
        render={({ field }) => (
          <ChipGroup options={MEAL_TYPES} value={field.value} onChange={field.onChange} label={(o) => t(`enums.mealType.${o}`)} columns={2} />
        )}
      />
      <View className="gap-2">
        <Text variant="label">{t('log.meal.amount')}</Text>
        <Controller
          control={control}
          name="amount"
          render={({ field }) => (
            <ChipGroup options={AMOUNTS} value={field.value} onChange={field.onChange} label={(o) => t(`enums.mealAmount.${o}`)} size="lg" columns={2} />
          )}
        />
        <FieldError name="amount" />
      </View>
      <Controller
        control={control}
        name="items"
        render={({ field }) => (
          <Input label={t('log.meal.items')} placeholder={t('log.meal.itemsPlaceholder')} value={field.value} onChangeText={field.onChange} />
        )}
      />
    </View>
  )
}

export { FieldError }
