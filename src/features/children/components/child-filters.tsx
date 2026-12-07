import { Search } from 'lucide-react-native'
import { useTranslation } from 'react-i18next'
import { ScrollView, TextInput, View } from 'react-native'
import { Chip } from '@/components/ui/chip'
import { Segmented } from '@/components/ui/segmented'
import { colors } from '@/theme/tokens'
import { useChildFilters, useRooms, type ChildScope } from '../hooks'

/** "My children | All", room chips and search. Shared by Today and Attendance. */
export function ChildFilters() {
  const { t } = useTranslation()
  const { scope, roomId, search, setScope, setRoom, setSearch } = useChildFilters()
  const rooms = useRooms()

  return (
    <View className="gap-3">
      <Segmented<ChildScope>
        value={scope}
        onChange={setScope}
        options={[
          { value: 'MINE', label: t('today.mine') },
          { value: 'ALL', label: t('today.all') },
        ]}
      />
      {(rooms.data?.length ?? 0) > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
          <Chip label={t('today.allRooms')} selected={!roomId} onPress={() => setRoom(null)} />
          {rooms.data?.map((room) => (
            <Chip
              key={room.id}
              label={room.name}
              selected={roomId === room.id}
              onPress={() => setRoom(roomId === room.id ? null : room.id)}
            />
          ))}
        </ScrollView>
      )}
      <View className="h-12 flex-row items-center gap-2 rounded-2xl border border-border bg-card px-4">
        <Search size={18} color={colors.muted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder={t('today.searchPlaceholder')}
          placeholderTextColor={colors.muted}
          className="h-full min-w-0 flex-1 text-start font-plex text-[15px] text-text outline-none"
          returnKeyType="search"
          accessibilityLabel={t('common.search')}
        />
      </View>
    </View>
  )
}
