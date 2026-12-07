import { useRouter } from 'expo-router'
import { Pill } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { activityMeta } from '@/features/activities/meta'
import type { TeacherChildDetail } from '../types'

/** Medications authorized by a guardian for today, with a one-tap "Give dose". */
export function MedicationsDue({ detail }: { detail: TeacherChildDetail }) {
  const { t } = useTranslation()
  const router = useRouter()
  if (!detail.medications.length) return null
  const { color, tint } = activityMeta('MEDICATION')
  const present = detail.presence === 'PRESENT'

  return (
    <View className="gap-2">
      <Text variant="heading">{t('child.medicationsDue')}</Text>
      {detail.medications.map((m) => (
        <Card key={m.id} className="flex-row items-center gap-3">
          <View className="h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: tint }}>
            <Pill size={20} color={color} />
          </View>
          <View className="flex-1 gap-0.5">
            <Text variant="label">{m.medication}</Text>
            <Text variant="caption" tone="muted">
              {m.dosage}
            </Text>
            {m.dosesToday > 0 && (
              <Text variant="caption" tone="success">
                {t('child.dosesGiven', { count: m.dosesToday })}
              </Text>
            )}
          </View>
          <Button
            label={t('child.giveDose')}
            size="sm"
            disabled={!present}
            onPress={() =>
              router.push({
                pathname: '/log/[type]',
                params: { type: 'MEDICATION', childId: detail.child.id, authId: m.id },
              })
            }
          />
        </Card>
      ))}
    </View>
  )
}
