import { Image } from 'expo-image'
import * as ImagePicker from 'expo-image-picker'
import { Camera, ImagePlus, X } from 'lucide-react-native'
import { Controller, useFormContext, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Platform, Pressable, View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from '@/components/ui/toast'
import { FieldError } from './basic-fields'
import type { LogValues } from './values'

const MAX_PHOTOS = 6
const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 }

export function PhotoFields() {
  const { t } = useTranslation()
  const { control, setValue, clearErrors } = useFormContext<LogValues>()
  const photos = useWatch({ control, name: 'photoUrls' })
  const room = MAX_PHOTOS - photos.length

  const add = (uris: string[]) => {
    setValue('photoUrls', [...photos, ...uris].slice(0, MAX_PHOTOS))
    clearErrors('photoUrls')
  }

  const fromCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync()
    if (!permission.granted) return toast.error(t('log.photo.permissionDenied'))
    const result = await ImagePicker.launchCameraAsync(options)
    if (!result.canceled) add(result.assets.map((a) => a.uri))
  }

  const fromLibrary = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ ...options, allowsMultipleSelection: true, selectionLimit: room })
    if (!result.canceled) add(result.assets.map((a) => a.uri))
  }

  return (
    <View className="gap-4">
      {photos.length > 0 && (
        <View className="flex-row flex-wrap gap-2">
          {photos.map((uri) => (
            <View key={uri}>
              <Image source={{ uri }} style={{ width: 96, height: 96, borderRadius: 16 }} contentFit="cover" />
              <Pressable
                onPress={() => setValue('photoUrls', photos.filter((p) => p !== uri))}
                accessibilityRole="button"
                accessibilityLabel={t('log.photo.remove')}
                className="absolute end-1 top-1 h-7 w-7 items-center justify-center rounded-full bg-black/60"
              >
                <X size={16} color="#fff" />
              </Pressable>
            </View>
          ))}
        </View>
      )}
      {room > 0 && (
        <View className="flex-row gap-2">
          {Platform.OS !== 'web' && (
            <Button label={t('log.photo.camera')} icon={Camera} variant="secondary" onPress={() => void fromCamera()} className="flex-1" />
          )}
          <Button label={t('log.photo.library')} icon={ImagePlus} variant="outline" onPress={() => void fromLibrary()} className="flex-1" />
        </View>
      )}
      <FieldError name="photoUrls" />
      <Controller
        control={control}
        name="caption"
        render={({ field }) => (
          <Input label={t('log.photo.caption')} placeholder={t('log.photo.captionPlaceholder')} value={field.value} onChangeText={field.onChange} />
        )}
      />
    </View>
  )
}
