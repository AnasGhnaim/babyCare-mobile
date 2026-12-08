// Copied from babycare-web/src/mocks (import paths only). Mobile changes live in seed-mobile.ts.
import { addDays, subDays } from 'date-fns'
import type { Invitation, NurseryMember, User } from '@/features/auth/types'
import type { Nursery } from '@/features/nursery/types'
import { DEFAULT_BRAND } from '@/lib/brand'

/** Every seeded account signs in with this password. */
export const MOCK_PASSWORD = 'babycare123'

/** Test addresses use the reserved .test domain. */
export const testEmail = (local: string) => `${local}@babycare.test`

const user = (id: string, email: string, phone: string, name: string, extra?: Partial<User>): User => ({
  id,
  email: testEmail(email),
  phone,
  name,
  locale: 'ar',
  platformRole: 'NONE',
  ...extra,
})

export const seedUsers: User[] = [
  user('u-super', 'super', '+962790000001', 'ليان الخطيب', { platformRole: 'SUPER_ADMIN' }),
  user('u-admin-1', 'admin1', '+962790000101', 'رنا العبدالله'),
  user('u-admin-2', 'admin2', '+962790000102', 'هبة النسور'),
  user('u-admin-3', 'admin3', '+962790000103', 'سمر حداد'),
  user('u-admin-4', 'admin4', '+962790000104', 'نور المجالي'),
  user('u-admin-6', 'admin6', '+962790000106', 'عبير الزعبي'),
  user('u-admin-7', 'admin7', '+962790000107', 'لمى القضاة'),
  user('u-admin-8', 'admin8', '+962790000108', 'ديما شاهين'),
  // Teacher: mobile app only, so web sign-in is refused.
  user('u-teacher-1', 'teacher1', '+962790000301', 'دانا عودة'),
]

const nursery = (
  id: string,
  name: string,
  city: string,
  address: string,
  phone: string,
  extra?: Partial<Nursery>,
): Nursery => ({
  id,
  name,
  logoUrl: null,
  ...DEFAULT_BRAND,
  phone,
  address,
  city,
  timezone: 'Asia/Amman',
  status: 'ACTIVE',
  createdAt: '2026-02-10T08:00:00.000Z',
  ...extra,
})

export const seedNurseries: Nursery[] = [
  nursery('n-1', 'حضانة براعم الياسمين', 'عمّان', 'عبدون، شارع القاهرة', '+962790000901'),
  nursery('n-2', 'حضانة بيت الزيتون', 'إربد', 'شارع الجامعة', '+962790000902', { primaryColor: '#56642b', accentColor: '#d4a24c' }),
  nursery('n-3', 'حضانة نجوم الغد', 'الزرقاء', 'الزرقاء الجديدة', '+962790000903', { status: 'SUSPENDED' }),
  nursery('n-4', 'حضانة غيمة', 'السلط', 'شارع الستين', '+962790000904', { primaryColor: '#3d6890', accentColor: '#e3b5a4' }),
  nursery('n-5', 'حضانة ضحكة', 'عمّان', 'خلدا', '+962790000905', { createdAt: subDays(new Date(), 2).toISOString() }),
  nursery('n-6', 'حضانة الأرجوحة', 'عمّان', 'دابوق', '+962790000906'),
  nursery('n-7', 'حضانة ورد الشام', 'مادبا', 'شارع الملك عبدالله', '+962790000907', { createdAt: '2025-01-20T08:00:00.000Z' }),
  nursery('n-8', 'حضانة سنابل', 'العقبة', 'المنطقة الثالثة', '+962790000908', { createdAt: '2026-06-03T08:00:00.000Z' }),
]

const member = (
  id: string,
  nurseryId: string,
  userId: string,
  role: NurseryMember['role'] = 'ADMIN',
): NurseryMember => ({ id, nurseryId, userId, role, active: true })

export const seedMembers: NurseryMember[] = [
  member('m-1', 'n-1', 'u-admin-1'),
  member('m-2', 'n-2', 'u-admin-2'),
  member('m-3', 'n-3', 'u-admin-3'),
  member('m-4', 'n-4', 'u-admin-4'),
  member('m-6', 'n-6', 'u-admin-6'),
  member('m-7', 'n-7', 'u-admin-7'),
  member('m-8', 'n-8', 'u-admin-8'),
  member('m-5', 'n-1', 'u-teacher-1', 'TEACHER'),
]

/** n-5 was just onboarded: its owner creates an account with this email and becomes NURSERY_ADMIN. */
export const seedInvitations: Invitation[] = [
  {
    id: 'i-1',
    nurseryId: 'n-5',
    email: testEmail('owner5'),
    phone: '+962790000201',
    role: 'ADMIN',
    expiresAt: addDays(new Date(), 7).toISOString(),
    acceptedAt: null,
    invitedBy: 'u-super',
  },
  {
    id: 'i-2',
    nurseryId: 'n-1',
    email: testEmail('teacher2'),
    phone: '+962790000302',
    role: 'TEACHER',
    expiresAt: addDays(new Date(), 3).toISOString(),
    acceptedAt: null,
    invitedBy: 'u-admin-1',
  },
]
