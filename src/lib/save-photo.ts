import { Directory, File, Paths } from 'expo-file-system'
import * as MediaLibrary from 'expo-media-library/legacy'

/** Saves a photo (remote or local) to the phone's gallery. Returns false if permission was refused. */
export async function savePhoto(url: string): Promise<boolean> {
  const permission = await MediaLibrary.requestPermissionsAsync(true)
  if (!permission.granted) return false
  const uri = url.startsWith('http') ? (await File.downloadFileAsync(url, new Directory(Paths.cache), { idempotent: true })).uri : url
  await MediaLibrary.saveToLibraryAsync(uri)
  return true
}
