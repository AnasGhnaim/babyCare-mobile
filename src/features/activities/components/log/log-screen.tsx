import { useLocalSearchParams, useRouter } from 'expo-router'
import { FormProvider, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScreenHeader } from '@/components/ui/screen-header'
import { Screen } from '@/components/ui/screen'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorState } from '@/components/ui/states'
import { Text } from '@/components/ui/text'
import { useTimezone } from '@/features/auth/hooks'
import { useTeacherChild } from '@/features/children/hooks'
import type { TeacherChildDetail } from '@/features/children/types'
import { toast } from '@/components/ui/toast'
import { useActivity, useCreateActivity, useUpdateActivity } from '../../hooks'
import { activityInputSchema } from '../../input'
import { activityMeta } from '../../meta'
import { activityTypeSchema, type ActivityType, type ActivityView } from '../../types'
import { DiaperFields, FeedingFields, MealFields, SleepFields } from './basic-fields'
import { HealthFields } from './health-fields'
import { MedicationFields } from './medication-fields'
import { PhotoFields } from './photo-fields'
import { TimeField } from './time-field'
import { defaultValues, fieldOf, toInput, valuesFrom, type LogValues } from './values'

type Params = { type: string; childId: string; activityId?: string; authId?: string }

/** One screen per activity type: big chips, time = now, optional note, save at the bottom. */
export function LogScreen() {
  const params = useLocalSearchParams<Params>()
  const type = activityTypeSchema.safeParse(params.type).data
  const child = useTeacherChild(params.childId)
  const existing = useActivity(params.activityId)

  if (!type) return <ErrorState error={null} />
  const loading = child.isPending || (!!params.activityId && existing.isPending)
  const error = child.error ?? existing.error

  return loading ? (
    <Screen>
      <Skeleton className="h-10 w-1/2" />
      <Skeleton className="h-40 rounded-2xl" />
    </Screen>
  ) : error || !child.data ? (
    <Screen>
      <ErrorState error={error} onRetry={() => void child.refetch()} />
    </Screen>
  ) : (
    <LogForm type={type} detail={child.data} activity={existing.data} authId={params.authId} />
  )
}

function LogForm({ type, detail, activity, authId }: { type: ActivityType; detail: TeacherChildDetail; activity?: ActivityView; authId?: string }) {
  const { t } = useTranslation()
  const router = useRouter()
  const timeZone = useTimezone()
  const create = useCreateActivity()
  const update = useUpdateActivity()
  const medication = detail.medications.find((m) => m.id === authId) ?? (detail.medications.length === 1 ? detail.medications[0] : undefined)
  const form = useForm<LogValues>({
    defaultValues: activity ? valuesFrom(activity, timeZone) : defaultValues(timeZone, medication),
  })
  const occurredAt = useWatch({ control: form.control, name: 'occurredAt' })
  const endedAt = useWatch({ control: form.control, name: 'endedAt' })
  const note = useWatch({ control: form.control, name: 'note' })
  const { icon: Icon, color, tint } = activityMeta(type)

  const submit = form.handleSubmit((values) => {
    const parsed = activityInputSchema.safeParse(toInput(type, detail.child.id, values))
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = fieldOf(issue.path)
        const message = field === 'photoUrls' ? 'log.photo.required' : field === 'doseGiven' ? 'validation.required' : 'validation.chooseOne'
        if (field === 'form') toast.error(t('errors.unknown'))
        else form.setError(field, { message })
      }
      return
    }
    const done = { onSuccess: () => router.back() }
    if (activity) update.mutate({ id: activity.id, input: parsed.data }, done)
    else create.mutate(parsed.data, done)
  })

  const label = type === 'SLEEP' ? t('log.sleep.fellAsleep') : t('log.time')
  const saveLabel = activity ? t('common.save') : type === 'SLEEP' && !endedAt ? t('log.sleep.start') : t('log.save')

  return (
    <FormProvider {...form}>
      <Screen
        footer={<Button label={saveLabel} onPress={() => void submit()} loading={create.isPending || update.isPending} fullWidth />}
      >
        <ScreenHeader title={t(activity ? 'log.editTitle' : 'log.newTitle', { type: t(`activityTypes.${type}`) })} />
        <View className="flex-row items-center gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: tint }}>
            <Icon size={22} color={color} />
          </View>
          <Text variant="heading" className="flex-1">
            {detail.child.name}
          </Text>
        </View>
        <TimeField label={label} value={occurredAt} timeZone={timeZone} onChange={(v) => form.setValue('occurredAt', v)} />
        {type === 'FEEDING' && <FeedingFields />}
        {type === 'SLEEP' && <SleepFields timeZone={timeZone} editing={!!activity} />}
        {type === 'DIAPER' && <DiaperFields />}
        {type === 'MEAL' && <MealFields />}
        {type === 'HEALTH' && <HealthFields />}
        {type === 'MEDICATION' && <MedicationFields medications={detail.medications} />}
        {type === 'PHOTO' && <PhotoFields />}
        <Input
          label={t('log.note')}
          placeholder={t('log.notePlaceholder')}
          value={note}
          onChangeText={(v) => form.setValue('note', v)}
          multiline
          className="h-24 py-3"
          textAlignVertical="top"
        />
      </Screen>
    </FormProvider>
  )
}
