import { Pill } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Badge, type BadgeTone } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { activityMeta } from '@/features/activities/meta'
import { dayInZone, formatDay, formatTime } from '@/lib/format'
import { useLocale } from '@/lib/use-locale'
import type { MedicationStatus, MedicationView } from '../types'

const tones: Record<MedicationStatus, BadgeTone> = { ACTIVE: 'success', UPCOMING: 'info', ENDED: 'neutral', REVOKED: 'destructive' }
const MAX_DOSES = 5

export function MedicationCard({ medication: m, timeZone, onRevoke }: { medication: MedicationView; timeZone: string; onRevoke: () => void }) {
  const { t } = useTranslation()
  const locale = useLocale()
  const { color, tint } = activityMeta('MEDICATION')
  const range = m.startDate === m.endDate ? formatDay(m.startDate, locale) : `${formatDay(m.startDate, locale)} – ${formatDay(m.endDate, locale)}`

  return (
    <Card className="gap-3">
      <View className="flex-row items-start gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: tint }}>
          <Pill size={20} color={color} />
        </View>
        <View className="min-w-0 flex-1 gap-0.5">
          <Text variant="heading">{m.medication}</Text>
          <Text>{m.dosage}</Text>
          <Text variant="caption" tone="muted">
            {range}
          </Text>
        </View>
        <Badge label={t(`medications.status.${m.status}`)} tone={tones[m.status]} />
      </View>
      {!!m.note && <Text tone="muted">{m.note}</Text>}
      <Text variant="caption" tone="muted">
        {t('medications.approvedBy', { name: m.approvedByName })}
      </Text>
      {m.doses.length > 0 && (
        <View className="gap-1 rounded-xl bg-background p-3">
          <Text variant="label">{t('medications.doses', { count: m.doses.length })}</Text>
          {m.doses.slice(0, MAX_DOSES).map((d) => (
            <Text key={d.id} variant="caption" tone="muted">
              {formatDay(dayInZone(d.occurredAt, timeZone), locale)} · {formatTime(d.occurredAt, locale, timeZone)} · {d.doseGiven} · {d.recordedByName}
            </Text>
          ))}
        </View>
      )}
      {m.canRevoke && <Button label={t('medications.revoke')} variant="outline" size="md" onPress={onRevoke} />}
    </Card>
  )
}
