import { z } from 'zod'

export const requiredText = (max: number) =>
  z.string().trim().min(1, 'validation.required').max(max, 'validation.tooLong')

export const optionalText = (max: number) => z.string().trim().max(max, 'validation.tooLong')
