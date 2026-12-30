import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker'
import { CalendarDays } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Platform, Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useLocale } from '@/lib/use-locale'
import { useBrandColors } from '@/theme/brand'
import { colors as tokens } from '@/theme/tokens'
import { Button } from './button'

interface CalendarButtonProps {
  /** The date to open on (today when the field is empty). */
  value: Date | null
  onPick: (date: Date) => void
  minimumDate?: Date
  maximumDate?: Date
  /** Screen-reader label, e.g. "Date of birth, choose from calendar". */
  label: string
}

/**
 * Opens the phone's date picker: the system dialog on Android, a bottom panel with the wheel on
 * iOS (Cancel / Done). The web build has its own file without it.
 */
export function CalendarButton({ value, onPick, minimumDate, maximumDate, label }: CalendarButtonProps) {
  const { t } = useTranslation()
  const locale = useLocale()
  const colors = useBrandColors()
  const insets = useSafeAreaInsets()
  const [draft, setDraft] = useState<Date | null>(null)
  const start = value ?? maximumDate ?? new Date()

  const open = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: start,
        mode: 'date',
        minimumDate,
        maximumDate,
        onValueChange: (_event, date) => onPick(date),
      })
    } else {
      setDraft(start)
    }
  }

  return (
    <>
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={label}
        hitSlop={4}
        className="h-14 w-14 items-center justify-center rounded-2xl border border-border bg-card active:bg-primary-tint"
      >
        <CalendarDays size={22} color={colors.primary} />
      </Pressable>
      {Platform.OS === 'ios' && (
        <Modal visible={!!draft} transparent animationType="slide" onRequestClose={() => setDraft(null)}>
          <Pressable
            className="flex-1 bg-black/35"
            onPress={() => setDraft(null)}
            accessibilityLabel={t('common.cancel')}
          />
          <View className="gap-3 rounded-t-[28px] bg-card px-5 pt-4" style={{ paddingBottom: insets.bottom + 16 }}>
            {draft && (
              <DateTimePicker
                value={draft}
                mode="date"
                display="spinner"
                // Latin digits in Arabic, like every date in the app.
                locale={locale === 'ar' ? 'ar_JO@numbers=latn' : 'en_GB'}
                themeVariant="light"
                textColor={tokens.text}
                minimumDate={minimumDate}
                maximumDate={maximumDate}
                onValueChange={(_event, date) => setDraft(date)}
              />
            )}
            <View className="flex-row gap-3">
              <View className="flex-1">
                <Button label={t('common.cancel')} variant="outline" onPress={() => setDraft(null)} fullWidth />
              </View>
              <View className="flex-1">
                <Button
                  label={t('common.done')}
                  onPress={() => {
                    if (draft) onPick(draft)
                    setDraft(null)
                  }}
                  fullWidth
                />
              </View>
            </View>
          </View>
        </Modal>
      )}
    </>
  )
}
