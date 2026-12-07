import { focusManager, QueryClient } from '@tanstack/react-query'
import { AppState, Platform } from 'react-native'
import { ApiError } from './api-error'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Business errors (4xx) will not change on retry.
      retry: (count, error) => !(error instanceof ApiError && error.status && error.status < 500) && count < 2,
    },
  },
})

/** Refetch when the app comes back to the foreground. */
AppState.addEventListener('change', (status) => {
  if (Platform.OS !== 'web') focusManager.setFocused(status === 'active')
})
