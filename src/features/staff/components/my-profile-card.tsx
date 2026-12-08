import { IdCard } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ErrorState } from '@/components/ui/states'
import { Text } from '@/components/ui/text'
import { formatDay } from '@/lib/format'
import { useLocale } from '@/lib/use-locale'
import { useBrandColors } from '@/theme/brand'
import { useMyTeacherProfile } from '../hooks'

/** Teacher Settings: their profile as the nursery recorded it. Read-only; the admin edits it on the web. */
export function MyProfileCard() {
  const { t } = useTranslation()
  const locale = useLocale()
  const colors = useBrandColors()
  const query = useMyTeacherProfile()
  const profile = query.data

  return (
    <Card className="gap-4">
      <View className="flex-row items-center gap-2">
        <IdCard size={18} color={colors.primary} />
        <Text variant="heading">{t('myProfile.title')}</Text>
      </View>
      {query.isPending ? (
        <View className="gap-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-10 w-full rounded-xl" />
          ))}
        </View>
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : !profile ? (
        <Text tone="muted">{t('myProfile.empty')}</Text>
      ) : (
        <View className="gap-3">
          <Row label={t('myProfile.name')} value={`${profile.firstName} ${profile.lastName}`} />
          <Row label={t('myProfile.birthDate')} value={formatDay(profile.birthDate, locale)} />
          <Row label={t('myProfile.degree')} value={profile.degree} />
          <Row label={t('myProfile.address')} value={profile.address} />
          <Row label={t('myProfile.room')} value={profile.roomName ?? t('myProfile.noRoom')} />
        </View>
      )}
      <Text variant="caption" tone="muted">
        {t('myProfile.managedByNursery')}
      </Text>
    </Card>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="gap-0.5">
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <Text>{value}</Text>
    </View>
  )
}
