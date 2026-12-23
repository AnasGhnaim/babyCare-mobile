import { Pressable, ScrollView, View } from 'react-native'
import { Avatar } from '@/components/ui/avatar'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/cn'
import type { ParentChildItem } from '../types'

/**
 * Avatars to switch between children, like story highlights: a ring around each photo
 * (brand color when selected) and the first name below. Hidden when there is only one child.
 * The row bleeds to the screen edges (`-mx-5`) so it scrolls edge to edge.
 */
export function ChildSwitcher({
  list,
  selectedId,
  onSelect,
}: {
  list: ParentChildItem[]
  selectedId: string | undefined
  onSelect: (id: string) => void
}) {
  if (list.length < 2) return null
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      // Without grow-0 the row stretches to fill the screen's free height.
      className="-mx-5 grow-0"
      contentContainerClassName="items-start gap-4 px-5"
    >
      {list.map((child) => {
        const selected = child.id === selectedId
        return (
          <Pressable
            key={child.id}
            onPress={() => onSelect(child.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={child.name}
            className="w-20 items-center gap-1.5"
          >
            {({ pressed }) => (
              <>
                <View
                  className={cn(
                    'rounded-full',
                    // Ring + gap is 5.5pt either way, so the photo doesn't shift when selected.
                    selected ? 'border-[2.5px] border-primary p-[3px]' : 'border border-border p-[4.5px]',
                    pressed && 'opacity-70',
                  )}
                >
                  <Avatar name={child.name} uri={child.photoUrl} size="lg" />
                </View>
                <Text
                  variant="caption"
                  tone={selected ? 'primary' : 'default'}
                  numberOfLines={1}
                  className={cn('text-center', selected && 'font-plex-semibold')}
                >
                  {child.name.split(' ')[0]}
                </Text>
              </>
            )}
          </Pressable>
        )
      })}
    </ScrollView>
  )
}
