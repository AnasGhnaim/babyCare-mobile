import { useRouter } from 'expo-router'
import { Pill, Plus } from 'lucide-react-native'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Fab } from '@/components/ui/fab'
import { Screen } from '@/components/ui/screen'
import { SkeletonList } from '@/components/ui/skeleton'
import { EmptyState, ErrorState } from '@/components/ui/states'
import { Text } from '@/components/ui/text'
import { ChildSwitcher } from '@/features/children/components/child-switcher'
import { useSelectedChild } from '@/features/children/parent-hooks'
import { useMedications, useRevokeMedication } from '../hooks'
import type { MedicationView } from '../types'
import { MedicationCard } from './medication-card'

export function MedicationsScreen() {
  const { t } = useTranslation()
  const router = useRouter()
  const { list, child, select } = useSelectedChild()
  const query = useMedications(child?.id)
  const revoke = useRevokeMedication()
  const [revoking, setRevoking] = useState<MedicationView | null>(null)

  return (
    <View className="flex-1 bg-background">
      <Screen refreshing={query.isRefetching} onRefresh={() => void query.refetch()} className="pb-28">
        <Text variant="display" className="pt-2">
          {t('medications.title')}
        </Text>
        <ChildSwitcher list={list} selectedId={child?.id} onSelect={select} />
        {query.isPending ? (
          <SkeletonList count={3} />
        ) : query.error ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : !query.data?.length ? (
          <EmptyState icon={Pill} title={t('medications.empty')} body={t('medications.emptyBody')} />
        ) : (
          query.data.map((m) => (
            <MedicationCard key={m.id} medication={m} timeZone={child?.timezone ?? 'Asia/Amman'} onRevoke={() => setRevoking(m)} />
          ))
        )}
      </Screen>
      {child && <Fab label={t('medications.new')} icon={Plus} onPress={() => router.push('/medication-new')} />}
      <ConfirmDialog
        open={!!revoking}
        title={t('medications.revokeTitle')}
        body={t('medications.revokeBody', { medication: revoking?.medication ?? '' })}
        confirmLabel={t('medications.revoke')}
        destructive
        loading={revoke.isPending}
        onCancel={() => setRevoking(null)}
        onConfirm={() => revoking && revoke.mutate(revoking.id, { onSettled: () => setRevoking(null) })}
      />
    </View>
  )
}
