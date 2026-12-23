import { useState, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { Sheet, type SheetRef } from '@/components/ui/sheet'
import { SkeletonList } from '@/components/ui/skeleton'
import { ErrorState } from '@/components/ui/states'
import { Text } from '@/components/ui/text'
import { useCheckOut, useCollectors } from '../hooks'
import type { CheckOutInput, Collector } from '../types'

interface CheckOutSheetProps {
  ref: Ref<SheetRef>
  child: { id: string; name: string } | null
  onDone: () => void
}

const keyOf = (c: Collector) => (c.kind === 'GUARDIAN' ? `g:${c.userId}` : `p:${c.pickupId}`)

/** "Who collected?" — guardians by name, then active pickups. Nothing is preselected. */
export function CheckOutSheet({ ref, child, onDone }: CheckOutSheetProps) {
  const { t } = useTranslation()
  const collectors = useCollectors(child?.id ?? null)
  const checkOut = useCheckOut()
  const [selected, setSelected] = useState<Collector | null>(null)

  const confirm = () => {
    if (!child || !selected) return
    const input: CheckOutInput =
      selected.kind === 'GUARDIAN' ? { guardianUserId: selected.userId } : { pickupId: selected.pickupId }
    checkOut.mutate({ childId: child.id, input }, { onSuccess: onDone })
  }

  const label = (c: Collector) => (c.relation ? `${c.name} (${c.relation})` : c.name)
  const guardians = collectors.data?.filter((c) => c.kind === 'GUARDIAN') ?? []
  const pickups = collectors.data?.filter((c) => c.kind === 'PICKUP') ?? []

  return (
    <Sheet
      ref={ref}
      title={t('attendance.whoCollected', { name: child?.name ?? '' })}
      onDismiss={() => setSelected(null)}
      scrollable
      footer={
        <Button
          label={t('attendance.confirmCheckOut')}
          onPress={confirm}
          disabled={!selected}
          loading={checkOut.isPending}
          fullWidth
        />
      }
    >
      {collectors.isPending ? (
        <SkeletonList count={2} />
      ) : collectors.error ? (
        <ErrorState error={collectors.error} onRetry={() => void collectors.refetch()} />
      ) : (
        <>
          <Group
            title={t('attendance.guardians')}
            items={guardians}
            selected={selected}
            onSelect={setSelected}
            label={label}
          />
          {pickups.length > 0 && (
            <Group
              title={t('attendance.pickups')}
              items={pickups}
              selected={selected}
              onSelect={setSelected}
              label={label}
            />
          )}
        </>
      )}
    </Sheet>
  )
}

function Group({
  title,
  items,
  selected,
  onSelect,
  label,
}: {
  title: string
  items: Collector[]
  selected: Collector | null
  onSelect: (c: Collector) => void
  label: (c: Collector) => string
}) {
  return (
    <View className="gap-2">
      <Text variant="label" tone="muted">
        {title}
      </Text>
      {items.map((c) => (
        <Chip
          key={keyOf(c)}
          label={label(c)}
          size="lg"
          selected={!!selected && keyOf(selected) === keyOf(c)}
          onPress={() => onSelect(c)}
          className="justify-start"
        />
      ))}
    </View>
  )
}
