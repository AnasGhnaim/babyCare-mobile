import { Image } from 'expo-image'
import { Download, X } from 'lucide-react-native'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, Modal, Pressable, useWindowDimensions, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Text } from '@/components/ui/text'
import { toast } from '@/components/ui/toast'
import { notifyError, notifySuccess } from '@/lib/feedback'
import { formatDate, formatTime } from '@/lib/format'
import { savePhoto } from '@/lib/save-photo'
import { useLocale } from '@/lib/use-locale'
import type { PhotoItem } from '../types'

interface PhotoViewerProps {
  photos: PhotoItem[]
  index: number | null
  timeZone: string
  onClose: () => void
}

/** Full-screen, swipe between photos, save to the phone. */
export function PhotoViewer({ photos, index, timeZone, onClose }: PhotoViewerProps) {
  const { t } = useTranslation()
  const locale = useLocale()
  const { width, height } = useWindowDimensions()
  const [current, setCurrent] = useState(0)
  const [saving, setSaving] = useState(false)
  const list = useRef<FlatList<PhotoItem>>(null)
  const photo = photos[current]

  const save = async () => {
    if (!photo) return
    setSaving(true)
    try {
      if (await savePhoto(photo.url)) notifySuccess(t('photos.saved'))
      else toast.error(t('photos.permissionDenied'))
    } catch (error) {
      notifyError(error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal visible={index !== null} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <SafeAreaView className="flex-1 bg-black">
        <View className="flex-row items-center justify-between px-3 py-2">
          <IconButton label={t('common.close')} onPress={onClose}>
            <X size={24} color="#fff" />
          </IconButton>
          <IconButton label={t('photos.save')} onPress={() => void save()} disabled={saving}>
            <Download size={22} color="#fff" />
          </IconButton>
        </View>
        {index !== null && (
          <FlatList
            data={photos}
            horizontal
            pagingEnabled
            ref={list}
            // LTR paging: RTL horizontal paging offsets are unreliable on Android.
            style={{ flex: 1, direction: 'ltr' }}
            getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
            // Few photos per child: render them all, then jump to the tapped one once laid out.
            initialNumToRender={photos.length}
            onLayout={() => {
              list.current?.scrollToOffset({ offset: width * index, animated: false })
              setCurrent(index)
            }}
            keyExtractor={(p) => p.url + p.activityId}
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => setCurrent(Math.round(e.nativeEvent.contentOffset.x / width))}
            renderItem={({ item }) => (
              <View style={{ width }} className="flex-1 items-center justify-center">
                <Image source={{ uri: item.url }} style={{ width, height: height * 0.7 }} contentFit="contain" />
              </View>
            )}
          />
        )}
        {photo && (
          <View className="gap-1 px-5 pb-6">
            {photo.caption && <Text className="text-[16px] text-primary-foreground">{photo.caption}</Text>}
            <Text variant="caption" className="text-[#C9CFCD]">
              {formatDate(photo.occurredAt, locale, timeZone)} · {formatTime(photo.occurredAt, locale, timeZone)}
            </Text>
          </View>
        )}
      </SafeAreaView>
    </Modal>
  )
}

function IconButton({ label, onPress, disabled, children }: { label: string; onPress: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="h-11 w-11 items-center justify-center rounded-full bg-white/15"
      style={{ opacity: disabled ? 0.5 : 1 }}
    >
      {children}
    </Pressable>
  )
}
