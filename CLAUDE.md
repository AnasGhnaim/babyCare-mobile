# BabyCare Mobile — Project Guide

Mobile app for **teachers and parents** of **BabyCare**, a multi-tenant SaaS for children's nurseries (daycares) in Jordan.

Sibling repos:
- `babycare-web` — admin dashboard (super admin + nursery admin). Built, on in-memory mocks. Its handoff is in `docs/WEB_HANDOFF.md` — **read it; it is the source of truth for the shared data model, business rules and error codes.**
- `babycare-api` — NestJS + PostgreSQL + Prisma, REST + OpenAPI. Not built yet.

**There is no backend yet.** Like the web, this app reads and writes an in-memory mock database through a service layer (`src/features/*/api.ts`), with the **same entity names, fields, rules and error codes** as the web. Both apps will switch to the real API later via OpenAPI-generated clients.

## Who uses this app
| Role | Scope |
|---|---|
| `TEACHER` (`NurseryMember.role = TEACHER`, active) | One nursery. Logs activities, does attendance. |
| `PARENT` (has `ChildGuardian` rows) | Their own children only. Follows the day, approves medications, reads reports. |

- `SUPER_ADMIN` and nursery `ADMIN` accounts are refused at login with `webOnly` ("use the web dashboard").
- One account can be **both** a teacher and a parent (a teacher whose own child is enrolled). Then show a role picker after login and a "switch role" action in Settings.

## Tech stack (do not swap without asking)
- Expo (latest SDK) + **development build** (`expo-dev-client`) — not Expo Go (MMKV and push need native modules)
- TypeScript strict, **Expo Router** (file-based, typed routes)
- **NativeWind** (Tailwind for RN) with the design tokens below
- TanStack Query (all server state), Zustand (session, selected role, selected child)
- react-hook-form + zod (every form)
- i18next + react-i18next + expo-localization — Arabic (default, RTL) + English
- react-native-mmkv (persisted storage), expo-secure-store (auth token)
- expo-image, expo-image-picker / expo-camera (photos), expo-notifications (later)
- @expo-google-fonts/ibm-plex-sans-arabic
- date-fns + date-fns-tz, lucide-react-native, @gorhom/bottom-sheet
- pnpm, EAS Build (profiles: `development`, `preview` → APK, `production`)

## Architecture
```
app/                        # Expo Router routes only — thin, compose feature components
  _layout.tsx               # providers, fonts, i18n, auth gate
  (auth)/                   # index (sign in), sign-up, forgot-password, choose-role, suspended
  (teacher)/                # tabs: today, attendance, settings + child/[id] stack + log/[type]
  (parent)/                 # tabs: home (timeline), photos, medications, more + reports, notifications
src/
  features/<feature>/       # api.ts, hooks.ts, types.ts (zod), components/
    auth, children, attendance, activities, medications, reports, notifications, nursery
  components/ui/            # Button, Card, Text, Input, Badge, Avatar, Sheet, Skeleton, EmptyState, ErrorState, ConfirmDialog, PasswordInput
  lib/                      # http.ts (axios, EXPO_PUBLIC_API_URL), query-client.ts, i18n.ts, format.ts (dates/phone), rtl.ts, storage.ts
  mocks/                    # seed + in-memory db + delay helper (mirrors web mocks)
  locales/                  # ar.json, en.json
  theme/                    # tokens.ts (colors used outside NativeWind, e.g. charts/icons)
docs/WEB_HANDOFF.md
```

### Hard rules
1. **Components never import from `mocks/`.** Data flows `mocks → features/*/api.ts → hooks.ts → components`. Switching to the real API must be a change inside `api.ts` only.
2. `api.ts` functions **throw `ApiError` with the shared codes** (copied from web `src/lib/api-error.ts`); UI shows `t('errors.<code>')`.
3. **No hardcoded UI strings.** Everything through `t()`, keys in both `ar.json` and `en.json`. Copy the web's `errors` block verbatim.
4. **RTL-safe styling only:** `ms-/me-/ps-/pe-/start-/end-`, `flexDirection: 'row'` is fine (RN flips it), never `left/right` or `ml-/mr-`. Flip directional icons in RTL.
5. Every screen handles **loading (skeleton), empty, error (retry)** and pull-to-refresh on lists.
6. Touch targets ≥ 44pt. Teachers use the app one-handed while holding a baby — primary actions within thumb reach (bottom of screen / FAB), minimum typing.
7. Destructive actions (undo check-in, delete activity, revoke medication) need a confirm dialog.
8. Keep components small; extract once a file passes ~200 lines.

### Language / RTL
- Arabic default (RTL), English LTR. Changing language calls `I18nManager.forceRTL(isArabic)` and **reloads the app** (`Updates.reloadAsync()`) — RN only applies direction on restart. Persist the choice in MMKV and also save it to `User.locale`.
- Dates: Arabic uses `ar-JO-u-nu-latn` (Latin digits, Jordanian month names, e.g. "1 كانون الأول 2026").
- Phones displayed `+962 79 123 4567`, always LTR even in Arabic.

## Design system — "premium, calm, elegant" (not childish). Same tokens as web.
Font: IBM Plex Sans Arabic (Regular 400, Medium 500, SemiBold 600). Rounded-2xl cards, hairline borders, soft surfaces, generous spacing.

| Token | Hex |
|---|---|
| primary | `#2F6B5E` (pressed `#245349`) |
| primary-foreground | `#FFFFFF` |
| primary tint | `#E6F0EC` |
| accent | `#C9A66B` |
| secondary / soft | `#F5E6E0` |
| background | `#FAF8F5` |
| card | `#FFFFFF` |
| border | `#E8E3DB` |
| text | `#1F2A2E` |
| muted text | `#6B7672` |
| success | `#3F8F6B` |
| warning | `#D99A3D` |
| destructive | `#C8553D` |
| info | `#4A7FA7` |

### Nursery branding
A nursery can set `logoUrl`, `primaryColor` and `accentColor` on the web. Like the web dashboard, the app is painted in them:
- **Teachers** see their nursery's colors. **Parents** see the colors of the selected child's nursery. The `(auth)` screens always use BabyCare's colors.
- `primary` (with `pressed`, `tint` and `foreground`) and `accent` (with `foreground`) are CSS variables. Their defaults are in `src/global.css`, and `tailwind.config.js` maps them to `rgb(var(--primary) / <alpha-value>)`.
- `<BrandProvider>` (`src/theme/brand.tsx`) sets those variables with NativeWind `vars()` at the root of the `(teacher)` and `(parent)` layouts. The palette is built by `src/lib/brand.ts`, the same math as the web's `brand.ts`:
  - pressed is about 22% darker and tint about 88% lighter than the primary;
  - foreground is white or ink, whichever has more contrast;
  - a missing or invalid color falls back to BabyCare's.
- **Colors outside NativeWind** (lucide icon colors, the tab bar, refresh spinners, switches) come from `useBrandColors()`. Never take the brand colors from `theme/tokens`; use `theme/tokens` only for colors that never change, such as the auth screens, muted text and borders.
- Text on a non-brand color (toasts, the red destructive button, the photo viewer) uses `text-white`, not `primary-foreground`.
- The bottom sheet renders in a portal outside the provider, so `Sheet` passes the palette back in. RN `Modal` keeps React context and needs nothing extra.
- `NurseryLogo` (`src/features/nursery/components`) shows the logo, or the first letter after "حضانة" on the primary color. It appears in the Today and Home headers.

Activity colors + icons (shared with web):
| Type | Color | Icon (lucide) |
|---|---|---|
| FEEDING | `#5B8DB8` | `milk` |
| SLEEP | `#8B7FB8` | `moon` |
| DIAPER | `#C9A66B` | `baby` |
| MEAL | `#D9895B` | `utensils` |
| HEALTH | `#C8553D` | `thermometer` |
| MEDICATION | `#B5557A` | `pill` |
| PHOTO | `#2F6B5E` | `camera` |
| ATTENDANCE | `#3F8F6B` | `log-in` / `log-out` |

## Data model
Use the exact entities in `docs/WEB_HANDOFF.md` §5. Timestamps are UTC ISO strings; `birthDate/startDate/endDate/fromDate/toDate` are `yyyy-MM-dd`.

### Contract additions owned by mobile (must be mirrored in web + API — see "Sync back to web")
1. **Typed activity payloads** (web currently has `payload: { note? }`). Zod discriminated union on `type`; every payload has optional `note`:
   - `FEEDING` { milkType: `BREAST|FORMULA|MIXED`, offeredMl } — `consumedMl` stays a top-level column. Completed = `consumedMl >= offeredMl` (derived, not stored).
   - `SLEEP` {} — `occurredAt` = fell asleep, `endedAt` = woke up (`null` while sleeping). Duration derived.
   - `DIAPER` { kind: `WET|DIRTY|BOTH|DRY` }
   - `MEAL` { mealType: `BREAKFAST|SNACK|LUNCH|DINNER`, items (string), amount: `ALL|MOST|HALF|LITTLE|NONE` }
   - `HEALTH` { temperatureC?, symptoms: string[] }
   - `MEDICATION` { medicationAuthId, doseGiven } — only allowed when that `MedicationAuth` is `ACTIVE` today (`medicationNotAuthorized`).
   - `PHOTO` { photoUrls: string[], caption? } — only if `child.photoConsent` (`photoConsentMissing`).
2. `Activity.deletedAt` — soft delete. Teachers may edit/delete **their own** activities **the same nursery day only** (`activityLocked` otherwise).
3. `Attendance.collectedByUserId` — at check-out the choices are: each **guardian by name** (stores `collectedByUserId`, `pickupId: null`) or an authorized pickup (stores `pickupId`). Resolves handoff §8.3.

## Business rules (same as web — see handoff §6; summary + mobile-specific)
- **Nursery day** = calendar day in `Nursery.timezone` (default `Asia/Amman`), never the phone's timezone.
- **Attendance:** max one check-in per child per day; no re-check-in after check-out; times are always "now"; check-out requires choosing who collected (nothing preselected); undo check-out / undo check-in same day only; past days read-only (`attendanceClosed`). Errors `alreadyCheckedIn`, `alreadyCheckedOut`, `pickupNotAuthorized`.
- **Archived children** (`archivedAt`) are hidden everywhere in mobile and read-only (`childArchived`).
- **Removed pickups** (`removedAt`) are not offered at check-out but still show by name in history — never as "Guardian".
- **Recorded late** = `recordedAt − (endedAt ?? occurredAt) > 10 min` → badge.
- **Activities require the child to be checked in today** (`childNotPresent`), except `HEALTH` notes.
- **Medication status** from today in nursery tz: REVOKED if `revokedAt`, else UPCOMING / ACTIVE / ENDED by dates.
- **Suspended nursery** (`nurserySuspended`) → teachers and parents see a full "Nursery suspended" screen, nothing else.
- **Invitations:** expire after 7 days; withdrawn or expired → `invitationExpired`. After accepting, if `User.name` is empty → ask for name.

### Decisions for handoff §8 (owner-approved defaults — change here if the owner decides otherwise)
1. **Teacher visibility:** a teacher sees **all active children of their nursery**. Default filter is "My children" (`TeacherAssignment` PRIMARY or BACKUP); "All" is one tap away, because teachers cover for each other.
2. **Guardians:** every guardian of a child sees everything about that child and gets the same notifications (each can mute categories). **Any guardian** can create or revoke a medication authorization; `approvedBy` records who.
3. **Who collected:** add `collectedByUserId` (see contract additions).
4. **Teachers do attendance:** yes — check-in, check-out and same-day undo, same rules as the admin.
5. **Real-time:** mock phase = TanStack Query `refetchInterval: 30s` on the parent timeline + refetch on focus. Later: push notifications + Socket.IO room per child invalidating queries.

## Screens

### Auth `(auth)`
Email + password for everyone (web handoff §2, changed 2026-12-08). The phone is contact information only.
- **Sign in** (`index`): email + password with a show/hide toggle. An unknown email and a wrong password both give `invalidCredentials`. Admins and the super admin get `webOnly`. **Signing in accepts every pending, unexpired TEACHER/PARENT invitation for that email**; there is no separate Accept step. Links to Create account and Forgot password.
- **Create account** (`sign-up`): the invited email, name, and password + confirm (at least 8 characters, a letter and a number). Errors: `noInvitation`, `emailTaken`, `invitationExpired`; an ADMIN invitation gets `webOnly`.
  - TEACHER: the web's "Add teacher" already created the user (without a password), the member, the profile and the assignments, so the account is linked to that user. Never create a second member.
  - PARENT: creates the `ChildGuardian` (`relation: ''`, `isPrimary: false`).
- **Forgot password**: asks for an email and always shows success.
- **Change password** (`change-password` in both groups, opened from Settings): current, new and confirm; `wrongPassword` if the current one is wrong.
- **Choose role** if the user is both teacher and parent.
- **Suspended** full-screen state. **webOnly** error for admins.

### Teacher `(teacher)` — tabs
- **Today**: greeting + nursery name; counters (present / not arrived / checked out); segmented "My children | All"; room filter chips; search; child cards (photo, name, age, room, presence chip, allergy icon, last activity "Milk 120 ml · 10:30"). Tap → child screen. Long-press → quick actions.
- **Child screen** `child/[id]`: header (photo, name, age, room, **allergy + medical banner**, feeding instructions); today summary strip (milk total ml, sleep total, diapers, meals); active medications due today with a "Give dose" button; today's timeline; **FAB "Log activity"** → bottom sheet with the 7 types.
- **Log forms** `log/[type]`: one screen per type, big tap targets, chips instead of typing, time defaults to now with "earlier" quick picks (−5 / −15 / −30 min / custom), note optional. Sleep: "Start sleep" creates an open sleep; the child card then shows "Sleeping since 12:10" with a "Woke up" button.
- **Attendance**: list grouped Not arrived / Present / Checked out; check-in in one tap; check-out opens a sheet to choose who collected (guardians by name + active pickups with relation); same-day undo with confirm.
- **Settings**: **My profile** (read-only from `TeacherProfile`: name, birth date, degree, address, room; the admin edits it on the web; medical notes and the degree file are not shown), profile name, email and phone, change password, language, switch role, logout.

### Parent `(parent)` — tabs
- **Home**: child switcher (avatars) if more than one child; presence card ("Arrived 8:05 · with Teacher Sara"); today summary (milk total, sleep total, last diaper, meals); **live timeline** with activity cards (type color, time, teacher name, details, recorded-late badge, photo thumbnails); date picker for past days.
- **Photos**: grid by date, full-screen viewer, save to device.
- **Medications**: list with status (Active/Upcoming/Ended/Revoked); **"New authorization"** form (medication, dosage, start/end dates, note) → creates `MedicationAuth` with `approvedBy` = me; revoke with confirm; doses given (MEDICATION activities) under each.
- **More**: child profile (read-only info, allergies, room, teachers, authorized pickups), Reports (list, open PDF; "being prepared" when `pdfUrl` null), Notifications (in-app list), Settings (profile, change password, language, notification preferences per category, switch role, logout).

## Mock data
Mirror the web seed (`babycare-web/src/mocks`) so IDs, nurseries, rooms and children match. The web seed is the reference, with the same IDs: `seed.ts`, `seed-people.ts` and `seed-staff.ts` are copies with only the import paths changed. Every account's password is **`babycare123`**, kept in the mock-only `db.credentials` map, never on `User`.

| Email | Account |
|---|---|
| `teacher1@babycare.test` | دانا عودة, teacher in n-1 |
| `teacher2@babycare.test` | سلمى النابلسي, teacher who is also the mother of جود (role picker) |
| `parent1@babycare.test` | رهام الخطيب, mother of ليان and آدم, rich activity history today |
| `parent2@babycare.test` | Pending PARENT invitation → Create account |
| `teacher3@babycare.test` | Pending TEACHER invitation → Create account |
| `parent4@babycare.test` | Parent in the suspended nursery |
| `parent5@babycare.test` | Expired invitation → `invitationExpired` |

Mobile-only data lives in `src/mocks/seed-mobile.ts`. Admin emails (`super@`, `admin1@`, …) are refused with `webOnly`. The mock DB lives in memory, so it resets on every app restart, including the restart after a language change.

## Running
- `pnpm install` (`.npmrc` sets `node-linker=hoisted`, which React Native needs)
- First time, or after adding a native module: `pnpm android` (`expo run:android`) builds and installs the dev client. Or use `eas build --profile development`.
- Then `pnpm start` (Metro for the dev client), and `pnpm typecheck`, `pnpm lint`
- **Expo Go preview** (Expo Go 58): `pnpm start:go`, then scan the QR code from inside the Expo Go app. In Expo Go, storage falls back from MMKV to `expo-sqlite/kv-store` (`src/lib/storage.ts`). Push notifications and any new native module need the dev build.
- **Web preview** (no phone build needed): `pnpm web`, then open http://localhost:8081 and use the browser's mobile view. This is for preview only; the product ships on Android/iOS. Web-only files: `src/lib/rtl.web.ts` (direction from `<html dir>`, reload instead of restart) and `src/lib/token-storage.web.ts` (localStorage).
- Styling: NativeWind 4.2.7 + Tailwind 3 (stable line). Tokens are in `src/theme/colors.js`, shared by `tailwind.config.js` and `src/theme/tokens.ts`.

## Build order
1. Scaffold, tokens, fonts, i18n + RTL reload, UI kit, mocks, auth + role routing
2. Teacher: Today, child screen, log forms (all 7 types), attendance
3. Parent: Home timeline, photos, medications, more (profile, reports, notifications, settings)
4. Polish: offline queue for teacher logs (persisted mutations + client-generated ids), haptics, empty states, RTL audit
5. Real API + push notifications (after `babycare-api` exists)

## Sync back to web
When something in "Contract additions" or "Decisions" is implemented, also list it in `docs/WEB_SYNC.md` (what changed, which web screens must update: activity timeline payload display, attendance "collected by" column, deleted activities hidden).

## Conventions
- Conventional Commits (`feat(teacher): feeding log form`).
- Before declaring a task done: `pnpm typecheck && pnpm lint` pass, and the screen is checked in **both Arabic and English** on a small Android screen.
