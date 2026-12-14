import { useEffect } from 'react'
import type { FieldPath, FieldValues, UseFormReturn } from 'react-hook-form'
import { ApiError } from '@/lib/api-error'

/** Shows `fields` values (i18n keys) on the matching inputs. */
export function useApiFieldErrors<T extends FieldValues>(form: UseFormReturn<T>, error: unknown) {
  useEffect(() => {
    if (!(error instanceof ApiError) || !error.fields) return
    const values = form.getValues()
    for (const [name, message] of Object.entries(error.fields)) {
      if (name in values) form.setError(name as FieldPath<T>, { message })
    }
  }, [error, form])
}
