import { Image } from 'expo-image'
import { Images } from 'lucide-react-native'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, useWindowDimensions, View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Screen } from '@/components/ui/screen'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState, ErrorState } from '@/components/ui/states'
import { Text } from '@/components/ui/text'
import { dayInZone, formatDay } from '@/lib/format'
import { useLocale } from '@/lib/use-locale'
import { useChildPhotos, useSelectedChild } from '../parent-hooks'
import { ChildSwitcher } from './child-switcher'
import { PhotoViewer } from './photo-viewer'

const COLUMNS = 3
const GAP = 6
const PADDING = 20

export function PhotosScreen() {
  const { t } = useTranslation()
  const locale = useLocale()
  const { width } = useWindowDimensions()
  const { list, child, select } = useSelectedChild()
  const photos = useChildPhotos(child?.id)
  const [open, setOpen] = useState<number | null>(null)
  const size = Math.floor((Math.min(width, 600) - PADDING * 2 - GAP * (COLUMNS - 1)) / COLUMNS)
  const items = useMemo(() => photos.data?.pages.flatMap((page) => page.items) ?? [], [photos.data])

  /** Grouped by nursery day; keeps each photo's index in the flat list for the viewer. */
  const groups = useMemo(() => {
    const result: { day: string; items: { index: number; url: string; key: string }[] }[] = []
    items.forEach((p, index) => {
      const day = dayInZone(p.occurredAt, child?.timezone)
      const last = result.at(-1)
      const item = { index, url: p.url, key: p.url + p.activityId }
      if (last?.day === day) last.items.push(item)
      else result.push({ day, items: [item] })
    })
    return result
  }, [items, child?.timezone])

  return (
    <Screen refreshing={photos.isRefetching && !photos.isFetchingNextPage} onRefresh={() => void photos.refetch()}>
      <Text variant="display" className="pt-2">
        {t('photos.title')}
      </Text>
      <ChildSwitcher list={list} selectedId={child?.id} onSelect={select} />
      {photos.isPending ? (
        <View className="flex-row flex-wrap" style={{ gap: GAP }}>
          {Array.from({ length: 9 }, (_, i) => (
            <Skeleton key={i} className="h-24 w-24 rounded-xl" />
          ))}
        </View>
      ) : photos.error ? (
        <ErrorState error={photos.error} onRetry={() => void photos.refetch()} />
      ) : (
        <>
          {groups.length === 0 ? (
            <EmptyState icon={Images} title={t('photos.empty')} body={t('photos.emptyBody')} />
          ) : (
            groups.map((group) => (
              <View key={group.day} className="gap-2">
                <Text variant="label" tone="muted">
                  {formatDay(group.day, locale)}
                </Text>
                <View className="flex-row flex-wrap" style={{ gap: GAP }}>
                  {group.items.map((item) => (
                    <Pressable
                      key={item.key}
                      onPress={() => setOpen(item.index)}
                      accessibilityRole="imagebutton"
                      accessibilityLabel={t('photos.open')}
                    >
                      <Image
                        source={{ uri: item.url }}
                        style={{ width: size, height: size, borderRadius: 12 }}
                        contentFit="cover"
                        transition={150}
                      />
                    </Pressable>
                  ))}
                </View>
              </View>
            ))
          )}
          {photos.hasNextPage ? (
            <Button
              label={t('common.loadMore')}
              variant="ghost"
              size="sm"
              loading={photos.isFetchingNextPage}
              onPress={() => void photos.fetchNextPage()}
            />
          ) : null}
        </>
      )}
      <PhotoViewer photos={items} index={open} timeZone={child?.timezone ?? 'Asia/Amman'} onClose={() => setOpen(null)} />
    </Screen>
  )
}
