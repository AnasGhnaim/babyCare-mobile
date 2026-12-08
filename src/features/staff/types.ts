import { z } from 'zod'

/** An uploaded file (web: degree certificate). Mobile never shows it. */
export const attachmentSchema = z.object({ name: z.string(), size: z.number(), type: z.string(), url: z.string() })
export type Attachment = z.infer<typeof attachmentSchema>

/** What the admin records about a teacher on the web. Teachers only; read-only in mobile. Same as web. */
export const teacherProfileSchema = z.object({
  memberId: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  /** yyyy-MM-dd */
  birthDate: z.string(),
  /** Bachelor's degree, e.g. "Early childhood education". */
  degree: z.string(),
  degreeFile: attachmentSchema.nullable(),
  /** Where they live. */
  address: z.string(),
  medicalNotes: z.string(),
  /** Null once the room is deleted. */
  roomId: z.string().nullable(),
})
export type TeacherProfile = z.infer<typeof teacherProfileSchema>

/** The signed-in teacher's own profile, read-only (only the admin edits it, on the web). */
export interface MyTeacherProfile {
  firstName: string
  lastName: string
  birthDate: string
  degree: string
  address: string
  /** Null when no room is set, or the room was deleted. */
  roomName: string | null
}
