import { HeartPulse, Milk, TriangleAlert, type LucideIcon } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Text } from '@/components/ui/text'
import type { Child } from '../types'

/** Allergy and medical banner (red), feeding instructions (blue). Hidden when empty. */
export function ChildAlerts({ child }: { child: Child }) {
  const { t } = useTranslation()
  const health = [child.allergies, child.medicalNotes].filter(Boolean)
  if (!health.length && !child.feedingInstructions) return null
  return (
    <View className="gap-2">
      {!!child.allergies && <Alert icon={TriangleAlert} title={t('child.allergies')} body={child.allergies} tone="danger" />}
      {!!child.medicalNotes && <Alert icon={HeartPulse} title={t('child.medicalNotes')} body={child.medicalNotes} tone="danger" />}
      {!!child.feedingInstructions && (
        <Alert icon={Milk} title={t('child.feedingInstructions')} body={child.feedingInstructions} tone="info" />
      )}
    </View>
  )
}

function Alert({ icon: Icon, title, body, tone }: { icon: LucideIcon; title: string; body: string; tone: 'danger' | 'info' }) {
  const danger = tone === 'danger'
  return (
    <View
      className={danger ? 'flex-row gap-3 rounded-2xl bg-[#F8E3DE] p-4' : 'flex-row gap-3 rounded-2xl bg-[#E2ECF4] p-4'}
      accessibilityRole={danger ? 'alert' : undefined}
    >
      <Icon size={20} color={danger ? '#C8553D' : '#4A7FA7'} />
      <View className="flex-1 gap-0.5">
        <Text variant="label" tone={danger ? 'destructive' : 'default'}>
          {title}
        </Text>
        <Text>{body}</Text>
      </View>
    </View>
  )
}
