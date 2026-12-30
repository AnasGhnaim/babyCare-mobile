import axios, { isAxiosError, type AxiosRequestConfig, type AxiosResponse } from 'axios'
import { ApiError, isApiErrorCode, type ApiErrorCode } from './api-error'
import { noteServerDate } from './server-time'
import { tokenStorage } from './storage'

/**
 * Server origin only (`EXPO_PUBLIC_API_URL`). OpenAPI paths already start with `/api/v1`.
 * The bearer token is the mobile session from SecureStore.
 */
export const http = axios.create({ baseURL: process.env.EXPO_PUBLIC_API_URL, timeout: 15_000 })

/** When each request left, to read the server clock from its response (lib/server-time). */
const sentAt = new WeakMap<object, number>()

http.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  sentAt.set(config, Date.now())
  return config
})

function noteClock(response: AxiosResponse | undefined) {
  if (!response) return
  const sent = sentAt.get(response.config)
  if (sent !== undefined) noteServerDate(response.headers.date, sent, Date.now())
}

/** The body's `code` wins. A 404 is not `notFound` unless the body says so. */
function codeOf(data: unknown): ApiErrorCode {
  if (!data || typeof data !== 'object' || !('code' in data)) return 'unknown'
  return isApiErrorCode(data.code) ? data.code : 'unknown'
}

function fieldsOf(data: unknown): Record<string, string> | undefined {
  if (!data || typeof data !== 'object' || !('fields' in data)) return undefined
  const fields = data.fields
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) return undefined
  const entries = Object.entries(fields).filter((entry): entry is [string, string] => typeof entry[1] === 'string')
  return entries.length ? Object.fromEntries(entries) : undefined
}

http.interceptors.response.use(
  (response) => {
    noteClock(response)
    return response
  },
  (error: unknown) => {
    if (!isAxiosError(error)) throw error
    noteClock(error.response)
    if (!error.response) throw new ApiError('network')
    const data: unknown = error.response.data
    throw new ApiError(codeOf(data), error.response.status, fieldsOf(data))
  },
)

/** Orval mutator. Resolves to the response body; failures reject with ApiError. */
export function apiRequest<T>(config: AxiosRequestConfig, options?: AxiosRequestConfig): Promise<T> {
  return http({ ...config, ...options }).then(({ data }) => data as T)
}
