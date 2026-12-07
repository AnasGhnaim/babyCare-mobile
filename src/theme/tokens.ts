// Colors for places NativeWind classes can't reach (icons, charts, navigation options).
// eslint-disable-next-line @typescript-eslint/no-require-imports
const tokens = require('./colors.js') as {
  colors: Record<
    | 'primary' | 'primaryPressed' | 'primaryForeground' | 'primaryTint' | 'accent' | 'soft' | 'background'
    | 'card' | 'border' | 'text' | 'muted' | 'success' | 'warning' | 'destructive' | 'info',
    string
  >
  activityColors: Record<'FEEDING' | 'SLEEP' | 'DIAPER' | 'MEAL' | 'HEALTH' | 'MEDICATION' | 'PHOTO' | 'ATTENDANCE', string>
}

export const colors = tokens.colors
export const activityColors = tokens.activityColors
