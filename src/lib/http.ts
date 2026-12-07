import axios from 'axios'
import { ApiError, isApiErrorCode } from './api-error'
import { tokenStorage } from './storage'

/** Real API client. Unused while the feature api.ts files read the mocks. */
export const http = axios.create({ baseURL: process.env.EXPO_PUBLIC_API_URL, timeout: 15_000 })

http.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(undefined, (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const code: unknown = error.response?.data?.code
    if (!error.response) throw new ApiError('network')
    throw new ApiError(isApiErrorCode(code) ? code : 'unknown', error.response.status)
  }
  throw error
})
