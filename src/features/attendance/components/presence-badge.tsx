import { useTranslation } from 'react-i18next'
import { Badge, type BadgeTone } from '@/components/ui/badge'
import type { Presence } from '../types'

const tones: Record<Presence, BadgeTone> = { NOT_ARRIVED: 'neutral', PRESENT: 'success', LEFT: 'info' }

export function PresenceBadge({ presence }: { presence: Presence }) {
  const { t } = useTranslation()
  return <Badge label={t(`presence.${presence}`)} tone={tones[presence]} />
}
