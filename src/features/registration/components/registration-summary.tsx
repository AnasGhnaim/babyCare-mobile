import { Pencil } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { LtrText, Text } from '@/components/ui/text'
import { formatDay } from '@/lib/format'
import { formatPhone, toE164 } from '@/lib/phone'
import { useLocale } from '@/lib/use-locale'
import { countryName } from '../countries'
import { RELIGIONS, STEPS, type Religion, type RegistrationView, type StoredParent, type Step } from '../types'
import type { FieldLabel } from './form-fields'

type Value = { kind: 'text' | 'date' | 'phone'; value: string } | { kind: 'bool'; value: boolean | null }
type Row = [FieldLabel, Value]

const text = (value: string): Value => ({ kind: 'text', value })
const date = (value: string): Value => ({ kind: 'date', value })
const phone = (value: string): Value => ({ kind: 'phone', value })
const bool = (value: boolean | null): Value => ({ kind: 'bool', value })

const nameRows = (p: { firstName: string; fatherName: string; grandfatherName: string; familyName: string }): Row[] => [
  ['firstName', text(p.firstName)],
  ['fatherName', text(p.fatherName)],
  ['grandfatherName', text(p.grandfatherName)],
  ['familyName', text(p.familyName)],
]

function parentRows(p: StoredParent, marital: string, country: string, religion: string): Row[] {
  return [
    ...nameRows(p),
    ['birthDate', date(p.birthDate)],
    ['birthPlace', text(p.birthPlace)],
    ['nationality', text(country)],
    ['religion', text(religion)],
    ['idNumber', text(p.idNumber)],
    ['maritalStatus', text(marital)],
    ['mobile', phone(p.mobile)],
    ['email', text(p.email)],
    ['address', text(p.address)],
    ['workplace', text(p.workplace)],
    ['workPhone', phone(p.workPhone)],
  ]
}

/** Everything entered, section by section. With `onEdit`, each section links back to its step. */
export function RegistrationSummary({ data, onEdit }: { data: RegistrationView; onEdit?: (step: number) => void }) {
  const { t } = useTranslation()
  const locale = useLocale()
  const marital = (p: StoredParent) => (p.maritalStatus ? t(`registration.marital.${p.maritalStatus}`) : '')
  // Codes from the lists show by name; free text from older forms shows as typed.
  const religion = (v: string | null) =>
    !v ? '' : (RELIGIONS as readonly string[]).includes(v) ? t(`registration.religions.${v as Religion}`) : v
  const parent = (p: StoredParent) =>
    parentRows(p, marital(p), countryName(p.nationality, locale), religion(p.religion))
  const { child, health, father, mother, emergency } = data

  const sections: [Step, Row[]][] = [
    [
      'child',
      [
        ...nameRows(child),
        ['nickname', text(child.nickname)],
        ['birthDate', date(child.birthDate)],
        ['birthPlace', text(child.birthPlace)],
        ['nationality', text(countryName(child.nationality, locale))],
        ['idNumber', text(child.idNumber)],
      ],
    ],
    [
      'health',
      [
        ['hasConditions', bool(health.hasConditions)],
        ...(health.hasConditions ? ([['conditions', text(health.conditions)]] as Row[]) : []),
        ['hasInsurance', bool(health.hasInsurance)],
        ...(health.hasInsurance ? ([['insuranceCompany', text(health.insuranceCompany)]] as Row[]) : []),
        ['familySize', text(health.familySize)],
        ['childOrder', text(health.childOrder)],
        ['previousNursery', text(health.previousNursery)],
        ['traits', text(health.traits)],
      ],
    ],
    ['father', parent(father)],
    ['mother', parent(mother)],
    [
      'emergency',
      [
        ['name', text(emergency.name)],
        ['relation', text(emergency.relation)],
        ['phone', phone(emergency.phone)],
      ],
    ],
  ]

  return (
    <View className="gap-3">
      {sections.map(([step, rows]) => (
        <Card key={step} className="gap-3">
          <View className="flex-row items-center justify-between gap-2">
            <Text variant="heading" className="flex-1">
              {t(`registration.steps.${step}`)}
            </Text>
            {onEdit && (
              <Button
                label={t('registration.edit')}
                icon={Pencil}
                variant="ghost"
                size="sm"
                accessibilityLabel={`${t('registration.edit')}: ${t(`registration.steps.${step}`)}`}
                onPress={() => onEdit(STEPS.indexOf(step))}
              />
            )}
          </View>
          {rows.map(([label, value]) => (
            <SummaryRow key={label} label={t(`registration.fields.${label}`)} value={value} />
          ))}
        </Card>
      ))}
    </View>
  )
}

function SummaryRow({ label, value }: { label: string; value: Value }) {
  const { t } = useTranslation()
  const locale = useLocale()
  const empty = t('registration.notProvided')
  let content
  if (value.kind === 'bool') {
    content = <Text>{value.value === null ? empty : t(value.value ? 'registration.yes' : 'registration.no')}</Text>
  } else if (!value.value.trim()) {
    content = <Text tone="muted">{empty}</Text>
  } else if (value.kind === 'phone') {
    // Phones read LTR even in Arabic.
    content = <LtrText>{formatPhone(toE164(value.value))}</LtrText>
  } else if (value.kind === 'date') {
    content = <Text>{/^\d{4}-\d{2}-\d{2}$/.test(value.value) ? formatDay(value.value, locale) : value.value}</Text>
  } else {
    content = <Text>{value.value}</Text>
  }
  return (
    <View className="gap-0.5 border-t-hairline border-border pt-2">
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      {/* Values sit at the start of the row whatever their script (an email or ID in Arabic). */}
      <View className="items-start">{content}</View>
    </View>
  )
}
