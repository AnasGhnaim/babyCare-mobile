import { zodResolver } from '@hookform/resolvers/zod'
import { addDays, differenceInCalendarDays, format } from 'date-fns'
import { useRouter } from 'expo-router'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { ChipGroup } from '@/components/ui/chip'
import { Input } from '@/components/ui/input'
import { ScreenHeader } from '@/components/ui/screen-header'
import { Screen } from '@/components/ui/screen'
import { Stepper } from '@/components/ui/stepper'
import { Text } from '@/components/ui/text'
import { useApiFieldErrors } from '@/features/auth/form-error'
import { useSelectedChild } from '@/features/children/parent-hooks'
import { formatDay, todayInZone } from '@/lib/format'
import { useLocale } from '@/lib/use-locale'
import { useCreateMedication } from '../hooks'
import { medicationInputSchema, type MedicationInput } from '../input'

const DURATIONS = [1, 3, 5, 7] as const
const MAX_START_IN = 30
const MAX_DAYS = 90

const toDay = (date: Date) => format(date, 'yyyy-MM-dd')
const fromDay = (day: string) => new Date(`${day}T12:00:00`)

/** Parent authorizes a medication; `approvedBy` = me. Dates use steppers and chips, no typing. */
export function NewMedicationScreen() {
  const { t } = useTranslation()
  const locale = useLocale()
  const router = useRouter()
  const { child } = useSelectedChild()
  const create = useCreateMedication()
  const today = todayInZone(child?.timezone)
  const form = useForm<MedicationInput>({
    resolver: zodResolver(medicationInputSchema),
    defaultValues: { childId: child?.id ?? '', medication: '', dosage: '', startDate: today, endDate: today, note: '' },
  })
  useApiFieldErrors(form, create.error)
  const startDate = useWatch({ control: form.control, name: 'startDate' })
  const endDate = useWatch({ control: form.control, name: 'endDate' })
  const days = differenceInCalendarDays(fromDay(endDate), fromDay(startDate)) + 1
  const submit = () => void form.handleSubmit((values) => create.mutate(values, { onSuccess: () => router.back() }))()

  const setStart = (offset: number) => {
    const start = toDay(addDays(fromDay(today), offset))
    form.setValue('startDate', start)
    form.setValue('endDate', toDay(addDays(fromDay(start), Math.max(days, 1) - 1)))
  }

  return (
    <Screen footer={<Button label={t('medications.submit')} onPress={submit} loading={create.isPending} fullWidth />}>
      <ScreenHeader title={t('medications.new')} />
      {child && <Text tone="muted">{t('medications.forChild', { name: child.name })}</Text>}
      {(['medication', 'dosage'] as const).map((name) => (
        <Controller
          key={name}
          control={form.control}
          name={name}
          render={({ field, fieldState }) => (
            <Input
              label={t(`medications.fields.${name}`)}
              placeholder={t(`medications.placeholders.${name}`)}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
      ))}
      <Stepper
        label={t('medications.fields.startDate')}
        value={differenceInCalendarDays(fromDay(startDate), fromDay(today))}
        step={1}
        min={0}
        max={MAX_START_IN}
        compact
        onChange={setStart}
        format={(offset) => (offset === 0 ? t('common.today') : formatDay(toDay(addDays(fromDay(today), offset)), locale))}
      />
      <View className="gap-2">
        <Text variant="label">{t('medications.fields.duration')}</Text>
        <ChipGroup
          options={DURATIONS}
          value={days}
          onChange={(d) => form.setValue('endDate', toDay(addDays(fromDay(startDate), d - 1)))}
          label={(d) => t('medications.days', { count: d })}
          columns={2}
        />
        <Stepper
          value={days}
          step={1}
          min={1}
          max={MAX_DAYS}
          compact
          onChange={(d) => form.setValue('endDate', toDay(addDays(fromDay(startDate), d - 1)))}
          format={(d) => t('medications.until', { date: formatDay(toDay(addDays(fromDay(startDate), d - 1)), locale) })}
        />
      </View>
      <Controller
        control={form.control}
        name="note"
        render={({ field, fieldState }) => (
          <Input
            label={t('medications.fields.note')}
            placeholder={t('medications.placeholders.note')}
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
            multiline
            className="h-24 py-3"
            textAlignVertical="top"
          />
        )}
      />
    </Screen>
  )
}
