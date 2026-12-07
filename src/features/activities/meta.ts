import { Baby, Camera, Milk, Moon, Pill, Thermometer, Utensils, type LucideIcon } from 'lucide-react-native'
import { activityColors } from '@/theme/tokens'
import type { ActivityType } from './types'

/** Order of the "Log activity" sheet: most frequent first. */
export const ACTIVITY_TYPES: ActivityType[] = ['FEEDING', 'DIAPER', 'SLEEP', 'MEAL', 'PHOTO', 'MEDICATION', 'HEALTH']

const icons: Record<ActivityType, LucideIcon> = {
  FEEDING: Milk,
  SLEEP: Moon,
  DIAPER: Baby,
  MEAL: Utensils,
  HEALTH: Thermometer,
  MEDICATION: Pill,
  PHOTO: Camera,
}

/** Icon, color and a soft tint (12% alpha) per type. Same as the web. */
export const activityMeta = (type: ActivityType) => ({
  icon: icons[type],
  color: activityColors[type],
  tint: `${activityColors[type]}1F`,
})
