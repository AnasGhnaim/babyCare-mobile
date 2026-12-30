import { addMinutes } from 'date-fns'
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Chip } from '@/components/ui/chip'
import { Stepper } from '@/components/ui/stepper'
import { Text } from '@/components/ui/text'
import { formatTime, todayInZone } from '@/lib/format'
import { useLocale } from '@/lib/use-locale'
import { serverNow } from '@/lib/server-time'

const EARLIER = [5, 15, 30] as const

interface TimeFieldProps {
  label: string
  value: string
  onChange: (iso: string) => void
  timeZone: string
  /** Earliest allowed time (e.g. wake-up can't be before falling asleep). */
  min?: string
}

/** "Now" by default, quick "earlier" chips, and a custom step picker. Always today, never in the future. */
export function TimeField({ label, value, onChange, timeZone, min }: TimeFieldProps) {
  const { t } = useTranslation()
  const locale = useLocale()
  const [custom, setCustom] = useState(false)
  const [preset, setPreset] = useState<number | null>(0)

  const startOfDay = fromZonedTime(`${todayInZone(timeZone)}T00:00:00`, timeZone)
  const clamp = (date: Date) => {
    const lower = Math.max(startOfDay.getTime(), min ? new Date(min).getTime() : 0)
    return new Date(Math.min(serverNow().getTime(), Math.max(lower, date.getTime()))).toISOString()
  }
  const choose = (minutesAgo: number) => {
    setPreset(minutesAgo)
    setCustom(false)
    onChange(clamp(addMinutes(serverNow(), -minutesAgo)))
  }

  const hours = Number(formatInTimeZone(value, timeZone, 'H'))
  const minutes = Number(formatInTimeZone(value, timeZone, 'm'))
  const setClock = (h: number, m: number) => {
    const local = `${todayInZone(timeZone)}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`
    onChange(clamp(fromZonedTime(local, timeZone)))
  }

  return (
    <View className="gap-3">
      <View className="flex-row items-baseline justify-between">
        <Text variant="label">{label}</Text>
        <Text variant="title">{formatTime(value, locale, timeZone)}</Text>
      </View>
      <View className="flex-row flex-wrap gap-2">
        <Chip label={t('log.now')} selected={!custom && preset === 0} onPress={() => choose(0)} />
        {EARLIER.map((m) => (
          <Chip key={m} label={t('log.minutesAgo', { count: m })} selected={!custom && preset === m} onPress={() => choose(m)} />
        ))}
        <Chip label={t('log.custom')} selected={custom} onPress={() => setCustom(true)} />
      </View>
      {custom && (
        <View className="flex-row gap-2">
          <View className="flex-1">
            <Stepper label={t('log.hour')} value={hours} step={1} min={0} max={23} onChange={(h) => setClock(h, minutes)} format={(h) => String(h).padStart(2, '0')} />
          </View>
          <View className="flex-1">
            <Stepper
              label={t('log.minute')}
              value={minutes}
              step={5}
              min={0}
              max={55}
              onChange={(m) => setClock(hours, m)}
              format={(m) => String(m).padStart(2, '0')}
            />
          </View>
        </View>
      )}
    </View>
  )
}
