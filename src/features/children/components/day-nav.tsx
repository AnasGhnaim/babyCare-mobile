import { addDays, format } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import { Text } from '@/components/ui/text'
import { formatDay } from '@/lib/format'
import { flipStyle } from '@/lib/rtl'
import { useLocale } from '@/lib/use-locale'
import { colors } from '@/theme/tokens'

const MAX_DAYS_BACK = 30

const shift = (day: string, by: number) => format(addDays(new Date(`${day}T12:00:00`), by), 'yyyy-MM-dd')

/** ‹ Today › — earlier days only, never the future. `value` null means today. */
export function DayNav({ today, value, onChange }: { today: string; value: string | null; onChange: (day: string | null) => void }) {
  const { t } = useTranslation()
  const locale = useLocale()
  const day = value ?? today
  const oldest = shift(today, -MAX_DAYS_BACK)
  const go = (by: number) => {
    const next = shift(day, by)
    onChange(next >= today ? null : next)
  }

  return (
    <View className="h-12 flex-row items-center rounded-2xl border border-border bg-card">
      <NavButton label={t('home.previousDay')} disabled={day <= oldest} onPress={() => go(-1)} icon="back" />
      <Text variant="label" className="flex-1 text-center">
        {day === today ? t('common.today') : day === shift(today, -1) ? t('home.yesterday') : formatDay(day, locale)}
      </Text>
      <NavButton label={t('home.nextDay')} disabled={day >= today} onPress={() => go(1)} icon="forward" />
    </View>
  )
}

function NavButton({ label, disabled, onPress, icon }: { label: string; disabled: boolean; onPress: () => void; icon: 'back' | 'forward' }) {
  const Icon = icon === 'back' ? ChevronLeft : ChevronRight
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="h-12 w-12 items-center justify-center"
      style={{ opacity: disabled ? 0.3 : 1 }}
    >
      <View style={flipStyle()}>
        <Icon size={22} color={colors.text} />
      </View>
    </Pressable>
  )
}
