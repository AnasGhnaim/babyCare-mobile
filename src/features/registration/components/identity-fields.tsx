import { Check, ChevronDown, Search, X } from 'lucide-react-native'
import { useState } from 'react'
import { Controller, useFormContext, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FlatList, Modal, Pressable, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ChipGroup } from '@/components/ui/chip'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/cn'
import { toAsciiDigits } from '@/lib/phone'
import { useLocale } from '@/lib/use-locale'
import { useBrandColors } from '@/theme/brand'
import { colors as tokens } from '@/theme/tokens'
import { countryName, JORDAN, searchCountries } from '../countries'
import { RELIGIONS, type RegistrationForm } from '../types'
import { ChoiceError, TextField, useLabel } from './form-fields'

type Section = 'child' | 'father' | 'mother'

/** A field that opens the country list; the whole field is one big target. */
export function NationalityField({ section }: { section: Section }) {
  const { t } = useTranslation()
  const locale = useLocale()
  const colors = useBrandColors()
  const { control, getValues, trigger } = useFormContext<RegistrationForm>()
  const label = useLabel(`${section}.nationality`)
  const [open, setOpen] = useState(false)
  return (
    <Controller
      control={control}
      name={`${section}.nationality`}
      render={({ field, fieldState }) => (
        <View className="gap-2">
          <Text variant="label">{label}</Text>
          <Pressable
            onPress={() => setOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`${label}: ${field.value ? countryName(field.value, locale) : t('registration.chooseCountry')}`}
            className={cn(
              'h-14 flex-row items-center gap-2 rounded-2xl border bg-card px-4',
              fieldState.error ? 'border-destructive' : 'border-border',
            )}
          >
            <Text className="flex-1" tone={field.value ? 'default' : 'muted'} numberOfLines={1}>
              {field.value ? countryName(field.value, locale) : t('registration.chooseCountry')}
            </Text>
            <ChevronDown size={20} color={colors.primary} />
          </Pressable>
          <ChoiceError message={fieldState.error?.message} />
          <CountryPicker
            visible={open}
            selected={field.value}
            title={label}
            onClose={() => setOpen(false)}
            onSelect={(code) => {
              field.onChange(code)
              setOpen(false)
              // The ID rule follows the nationality: recheck an ID already typed.
              if (getValues(`${section}.idNumber`)) void trigger(`${section}.idNumber`)
            }}
          />
        </View>
      )}
    />
  )
}

function CountryPicker({
  visible,
  selected,
  title,
  onClose,
  onSelect,
}: {
  visible: boolean
  selected: string
  title: string
  onClose: () => void
  onSelect: (code: string) => void
}) {
  const { t } = useTranslation()
  const locale = useLocale()
  const colors = useBrandColors()
  const [query, setQuery] = useState('')
  const results = searchCountries(query)
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
      onDismiss={() => setQuery('')}
    >
      <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-background">
        <View className="flex-row items-center gap-2 px-5 pb-2 pt-3">
          <Text variant="heading" className="flex-1">
            {title}
          </Text>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={t('common.close')}
            className="h-11 w-11 items-center justify-center rounded-full bg-primary-tint"
          >
            <X size={20} color={colors.primary} />
          </Pressable>
        </View>
        <View className="px-5 pb-2">
          <Input
            value={query}
            onChangeText={setQuery}
            placeholder={t('registration.searchCountry')}
            accessibilityLabel={t('registration.searchCountry')}
            leading={<Search size={20} color={tokens.muted} />}
            autoCorrect={false}
            returnKeyType="search"
          />
        </View>
        <FlatList
          data={results}
          keyExtractor={([code]) => code}
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="px-5 pb-6"
          ListEmptyComponent={
            <Text tone="muted" className="py-8 text-center">
              {t('registration.noCountry')}
            </Text>
          }
          renderItem={({ item: [code] }) => {
            const isSelected = code === selected
            return (
              <Pressable
                onPress={() => onSelect(code)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                className={cn(
                  'min-h-14 flex-row items-center gap-3 border-b-hairline border-border px-1',
                  isSelected && 'bg-primary-tint',
                )}
              >
                <Text className={cn('flex-1', isSelected && 'font-plex-semibold text-primary')}>
                  {countryName(code, locale)}
                </Text>
                {isSelected && <Check size={20} color={colors.primary} />}
              </Pressable>
            )
          }}
        />
      </SafeAreaView>
    </Modal>
  )
}

export function ReligionField({ section }: { section: 'father' | 'mother' }) {
  const { t } = useTranslation()
  const { control } = useFormContext<RegistrationForm>()
  const label = useLabel(`${section}.religion`)
  return (
    <Controller
      control={control}
      name={`${section}.religion`}
      render={({ field, fieldState }) => (
        <View className="gap-2">
          <Text variant="label">{label}</Text>
          <ChipGroup
            options={RELIGIONS}
            value={field.value as (typeof RELIGIONS)[number] | null}
            onChange={field.onChange}
            label={(v) => t(`registration.religions.${v}`)}
            columns={2}
          />
          <ChoiceError message={fieldState.error?.message} />
        </View>
      )}
    />
  )
}

// Filter first, then cut: a pasted '079-…' or 'N 123…' keeps every allowed character up to the limit.
const digitsOnly = (v: string) => toAsciiDigits(v).replace(/\D/g, '').slice(0, 10)
const passportChars = (v: string) =>
  toAsciiDigits(v)
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 15)

/**
 * Jordanian: the 10-digit national number, on a number pad. Any other nationality: the
 * passport number, letters and digits. The hint says which one is asked for.
 */
export function IdNumberField({ section }: { section: Section }) {
  const { t } = useTranslation()
  const { control } = useFormContext<RegistrationForm>()
  const nationality = useWatch({ control, name: `${section}.nationality` })
  const jordanian = nationality === JORDAN
  return (
    <TextField
      key={jordanian ? 'national' : 'passport'}
      name={`${section}.idNumber`}
      keyboardType={jordanian ? 'number-pad' : 'default'}
      autoCapitalize="characters"
      sanitize={jordanian ? digitsOnly : passportChars}
      hint={t(jordanian ? 'registration.hints.nationalId' : 'registration.hints.passport')}
    />
  )
}
