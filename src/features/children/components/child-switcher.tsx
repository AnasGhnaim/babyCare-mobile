import { Pressable, ScrollView, View } from 'react-native'
import { Avatar } from '@/components/ui/avatar'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/cn'
import type { ParentChildItem } from '../types'

/** Avatars to switch between children. Hidden when there is only one child. */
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
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-3">
      {list.map((child) => {
        const selected = child.id === selectedId
        return (
          <Pressable
            key={child.id}
            onPress={() => onSelect(child.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={child.name}
            className={cn('items-center gap-1 rounded-2xl px-2 py-2', selected && 'bg-primary-tint')}
          >
            <View className={cn('rounded-full border-2', selected ? 'border-primary' : 'border-transparent')}>
              <Avatar name={child.name} uri={child.photoUrl} />
            </View>
            <Text variant="caption" tone={selected ? 'primary' : 'muted'} className={cn(selected && 'font-plex-semibold')}>
              {child.name.split(' ')[0]}
            </Text>
          </Pressable>
        )
      })}
    </ScrollView>
  )
}
