import axios, { isAxiosError } from 'axios'
import { Directory, File, Paths } from 'expo-file-system'
import { randomUUID } from 'expo-crypto'
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator'
import { filesControllerComplete, filesControllerCreate } from '@/api/generated/files/files'
import type { UploadResultDtoHeaders } from '@/api/generated/model'
import { ApiError } from '@/lib/api-error'

const MAX_BYTES = 10 * 1024 * 1024

export interface LocalPhoto {
  localUri: string
  size: number
  /** Set after the bytes are stored. A retry completes this id instead of uploading again. */
  fileId?: string
  ready?: boolean
}

export const isRemoteUri = (uri: string) => uri.startsWith('http://') || uri.startsWith('https://')

function photoDir(): Directory {
  const dir = new Directory(Paths.document, 'activity-photos')
  dir.create({ intermediates: true, idempotent: true })
  return dir
}

/** Picked images (including HEIC) become a JPEG in app documents, under the 10 MB upload limit. */
export async function toJpeg(uri: string): Promise<{ uri: string; size: number }> {
  let width = 1600
  let compress = 0.7
  let saved = await manipulateAsync(uri, [{ resize: { width } }], { compress, format: SaveFormat.JPEG })
  let size = new File(saved.uri).size
  while (size > MAX_BYTES && (compress > 0.4 || width > 800)) {
    compress = Math.max(0.4, Math.round((compress - 0.15) * 100) / 100)
    width = Math.max(800, Math.round(width * 0.75))
    saved = await manipulateAsync(uri, [{ resize: { width } }], { compress, format: SaveFormat.JPEG })
    size = new File(saved.uri).size
  }
  if (size < 1 || size > MAX_BYTES) throw new ApiError('fileInvalid')

  const dest = new File(photoDir(), `${randomUUID()}.jpg`)
  const produced = new File(saved.uri)
  await produced.copy(dest)
  if (produced.uri !== dest.uri && produced.exists) produced.delete()
  const stored = dest.size
  if (stored < 1 || stored > MAX_BYTES) throw new ApiError('fileInvalid')
  return { uri: dest.uri, size: stored }
}

export function deleteLocalPhoto(uri: string) {
  try {
    const file = new File(uri)
    if (file.exists) file.delete()
  } catch {
    // The cache file is already gone. The queue can drop the path.
  }
}

async function putJpeg(url: string, headers: UploadResultDtoHeaders, uri: string, size: number) {
  const body = await new File(uri).arrayBuffer()
  // The presign includes this length. A different body would be rejected.
  if (body.byteLength !== size) throw new ApiError('fileInvalid')
  try {
    await axios.put(url, body, {
      headers: { ...headers, 'Content-Length': String(size) },
      transformRequest: [(data) => data],
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
      timeout: 60_000,
    })
  } catch (error) {
    if (!isAxiosError(error) || !error.response || error.response.status >= 500) throw new ApiError('network')
    throw new ApiError('fileInvalid', error.response.status)
  }
}

/**
 * Upload one JPEG, or finish an upload that already has a file id.
 * `fileInvalid` on complete clears the id so the caller can send the bytes again.
 */
export async function ensureActivityPhoto(childId: string, photo: LocalPhoto): Promise<string> {
  if (photo.ready && photo.fileId) return photo.fileId
  if (photo.fileId) {
    try {
      await filesControllerComplete(photo.fileId)
      return photo.fileId
    } catch (error) {
      if (!(error instanceof ApiError) || error.code !== 'fileInvalid') throw error
      photo.fileId = undefined
    }
  }

  const intent = await filesControllerCreate({
    purpose: 'ACTIVITY_PHOTO',
    contentType: 'image/jpeg',
    size: photo.size,
    childId,
  })
  await putJpeg(intent.uploadUrl, intent.headers, photo.localUri, photo.size)
  photo.fileId = intent.fileId
  await filesControllerComplete(intent.fileId)
  return intent.fileId
}
