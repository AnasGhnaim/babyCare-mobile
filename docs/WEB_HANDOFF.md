# BabyCare Web — handoff for the mobile app

BabyCare is a multi-tenant SaaS for children's nurseries (daycares) in Jordan. It is split into three repos:

| Repo | What it is | Status |
|---|---|---|
| `babycare-web` (this repo) | Admin dashboard for the platform owner and nursery admins. React 18 + TypeScript + Vite. | Built, running on in-memory mock data |
| `babycare-mobile` | Expo (React Native) app for **teachers and parents** | Not started |
| `babycare-api` | NestJS + PostgreSQL + Prisma, REST + OpenAPI | Not started |

This file tells the mobile app what the web already does, so both apps agree on the data model and the business rules. The full web project guide is [CLAUDE.md](CLAUDE.md).

**There is no backend yet.** The web reads and writes an in-memory mock database through a service layer (`src/features/*/api.ts`), and the data resets on page reload. The mobile app should do the same: typed mocks behind its own `api.ts` functions, using the **same names and fields** listed below, so both apps can later switch to the real API with OpenAPI-generated clients.

---

## 1. Who uses what

| Role | App | Scope |
|---|---|---|
| `SUPER_ADMIN` (platform owner) | Web `/platform` | All nurseries, plans, subscriptions and payments. Sees counts only, never child activity data or photos. |
| `NURSERY_ADMIN` | Web `/dashboard` | One nursery: children, staff, rooms, attendance, subscription and settings. |
| `TEACHER` | **Mobile** | One nursery. |
| `PARENT` (guardian) | **Mobile** | Their own children only. |

- The web refuses teachers and parents at sign-in with the error `mobileOnly` ("use the mobile app").
- The web has no screens for teachers or parents, and must not get any.

## 2. Login (shared by both apps)

- Everyone signs in with **email + password**. Phone + SMS code is gone (changed 2026-12-08; mobile must follow).
- Emails are trimmed and stored lower-case; they are unique per user.
- **Every mock account's password is `babycare123`.**
- A wrong email and a wrong password give the same error, `invalidCredentials`, so the form doesn't reveal who has an account.
- New passwords: at least 8 characters, with at least one letter and one number.
- "Forgot password?" asks for an email and always reports success (the API will email a reset link).
- A signed-in user can change their password (current password required; `wrongPassword` if it's wrong).
- The phone number stays on the account as **contact information** only:
  - stored in E.164 format, for example `+962791234567`;
  - only Jordanian mobile numbers are valid. They start with 77, 78 or 79 and have 9 digits after `+962`;
  - accept any typed form: `079…`, `79…`, `00962…`, `+962…`, and Arabic-Indic digits;
  - display as `+962 79 123 4567`, always left-to-right, even in Arabic.
- `User.locale` is `ar` or `en`.

## 3. How people join (invitations)

Nobody signs up on their own; every account starts from an invitation.

| Invitation `role` | Who sends it | Where it is accepted |
|---|---|---|
| `ADMIN` | Super admin, when creating a nursery | Web: the owner creates an account ("Create your account") and becomes the nursery admin |
| `TEACHER` | Nursery admin, on the web Staff page ("Add teacher") | **Mobile**: creates an account. The `NurseryMember`, `TeacherProfile` and assignments already exist from "Add teacher"; the account is linked to that user |
| `PARENT` (with `childId`) | Nursery admin, on the web child profile (Guardians tab) | **Mobile**: creates an account and becomes a `ChildGuardian` of that child |

Invitation rules:
- An invitation carries an **email** (the account's sign-in) and a **phone** (contact), and **expires after 7 days**.
- Creating an account: the invited person enters the invited email, their name and a password. Errors:
  - no pending invitation for that email: `noInvitation`;
  - an account with that email already exists: `emailTaken` (they sign in instead; signing in accepts a pending invitation for their email);
  - expired: `invitationExpired`.
- The web's "Create your account" accepts only `ADMIN` invitations; teacher and parent invitations get `mobileOnly`.
- It is "pending" while `acceptedAt` is null.
- An invitation can be withdrawn before it is accepted, so mobile must reject an invitation that has been withdrawn or has expired (`invitationExpired`).
- The web refuses to send:
  - a second pending invitation to the same email (`alreadyInvited`);
  - a teacher invitation to someone who is already a staff member (`alreadyMember`);
  - a parent invitation to someone who is already a guardian of that child (`alreadyGuardian`).

## 4. What the web already does

### Super admin (`/platform`)
- **Overview**: platform totals and revenue.
- **Nurseries**:
  - list and search;
  - a create wizard: nursery details → plan and subscription → owner's email and phone (`emailInUse` if that email already owns or is invited to a nursery);
  - a details page with tabs;
  - suspend and reactivate a nursery.
- **Plans**: create, edit and delete. A plan that is in use can't be deleted.
- **Payments**: record a payment with an invoice number. Recording a payment renews the subscription and reactivates a suspended nursery.

### Nursery admin (`/dashboard`)
- **Home**:
  - present, checked out and not arrived today;
  - presence by room;
  - today's medications for children who are present;
  - the latest activities;
  - alerts: forgotten check-outs (last 7 days), pending invitations, subscription ending.
- **Children**:
  - list, add, edit, archive and restore;
  - a profile with tabs: Info, Medical, Guardians, Teachers, Pickups, Activities, Attendance, Reports.
- **Staff**: add teachers with their profile (first and last name, date of birth, bachelor's degree, where they live, phone, medical notes, room) and the children they look after; deactivate and reactivate them. Staff count is limited by the plan.
- **Rooms**: create, edit and delete. A room with children can't be deleted, and its capacity can't go below its current children.
- **Attendance**:
  - check in, check out and undo for today;
  - earlier days are view-only.
- **Subscription**: plan, usage, renewal date and payments, all read-only.
- **Settings**: the nursery's details and the admin's own name.

### What the web only displays, because mobile creates it
| Data | Created in mobile by | The web shows it as |
|---|---|---|
| `Activity` (feeding, sleep, diaper, meal, health, medication, photo) | Teachers | A read-only timeline per child and day, with a "Recorded late" badge |
| `MedicationAuth` | Parents (`approvedBy` = guardian user) | A read-only list with status Active / Upcoming / Ended / Revoked |
| `Report` (daily, weekly or monthly PDF) | The API, later | A read-only list. `pdfUrl` is null while the PDF is being prepared. |
| `Attendance` | Teachers **and** admins | Admins can check children in and out on the web too |

## 5. Data model (use these exact names)

```ts
Plan            { id, name, priceMonthly, priceYearly, maxChildren, maxStaff }
Nursery         { id, name, logoUrl, primaryColor, accentColor, phone, address, city, timezone, status: 'ACTIVE'|'SUSPENDED', createdAt }
Subscription    { id, nurseryId, planId, interval: 'MONTHLY'|'YEARLY', status: 'ACTIVE'|'GRACE'|'SUSPENDED', periodStart, periodEnd }
Payment         { id, subscriptionId, nurseryId, amount, invoiceNo, paidAt, note }
User            { id, email, phone, name, locale: 'ar'|'en', platformRole: 'NONE'|'SUPER_ADMIN' }  // password: API-only hash
NurseryMember   { id, nurseryId, userId, role: 'ADMIN'|'TEACHER', active }
TeacherProfile  { memberId, firstName, lastName, birthDate, degree, degreeFile, address, medicalNotes, roomId }  // teachers only; roomId null once the room is deleted
Attachment      { name, size, type, url }  // degreeFile: PDF/JPG/PNG, at most 5 MB, optional
Invitation      { id, nurseryId, email, phone, role: 'ADMIN'|'TEACHER'|'PARENT', childId?, expiresAt, acceptedAt, invitedBy }
Room            { id, nurseryId, name, capacity }
Child           { id, nurseryId, roomId, name, birthDate, photoUrl, allergies, medicalNotes, feedingInstructions, photoConsent, archivedAt }
ChildGuardian   { childId, userId, relation, isPrimary }
TeacherAssignment { childId, memberId, kind: 'PRIMARY'|'BACKUP' }
AuthorizedPickup  { id, childId, name, relation, phone, removedAt }
Attendance      { id, childId, checkInAt, checkInBy, checkOutAt, checkOutBy, pickupId, collectedByUserId }
Activity        { id, childId, type, occurredAt, endedAt, recordedAt, recordedBy, consumedMl, payload, deletedAt }
MedicationAuth  { id, childId, medication, dosage, startDate, endDate, approvedBy, revokedAt, note? }
Report          { id, childId, period: 'DAILY'|'WEEKLY'|'MONTHLY', fromDate, toDate, pdfUrl }
```

- Timestamps are ISO strings in UTC.
- `birthDate`, `startDate`, `endDate`, `fromDate` and `toDate` are calendar dates (`yyyy-MM-dd`).
- `Activity.type` is one of `FEEDING | SLEEP | DIAPER | MEAL | HEALTH | MEDICATION | PHOTO`.
- `consumedMl` is used for feeding. `endedAt` is used for timed activities such as sleep, and is `null` while the child is asleep.
- `Activity.payload` is typed by `type` (every payload may also have a `note`):
  - `FEEDING` `{ milkType: BREAST|FORMULA|MIXED, offeredMl }`
  - `SLEEP` `{}`
  - `DIAPER` `{ kind: WET|DIRTY|BOTH|DRY }`
  - `MEAL` `{ mealType: BREAKFAST|SNACK|LUNCH|DINNER, items, amount: ALL|MOST|HALF|LITTLE|NONE }`
  - `HEALTH` `{ temperatureC?, symptoms: string[] }`
  - `MEDICATION` `{ medicationAuthId, doseGiven }`
  - `PHOTO` `{ photoUrls: string[], caption? }`
- `Activity.deletedAt` is a soft delete; deleted activities are hidden everywhere.
- `Attendance` stores **either** `collectedByUserId` (a guardian) **or** `pickupId` (an authorized pickup), never both.
- `archivedAt`, `removedAt`, `deletedAt`, `collectedByUserId` and `MedicationAuth.note` were added to the original model. The API needs them too.

## 6. Business rules (mobile must behave the same way)

### 6.1 Days and time
- A "day" is always the **nursery's** calendar day in `Nursery.timezone` (default `Asia/Amman`), never the phone's timezone.
- Display every date and time in the nursery's timezone, formatted for the user's language.
- Arabic uses Latin digits and the Jordanian month names (`ar-JO-u-nu-latn`, for example "1 كانون الأول 2026").

### 6.2 Attendance
- A child has **at most one check-in per day**, and can't be checked in again after being checked out.
- Check-in and check-out times are always "now". They can't be typed in or edited.
- **At check-out, whoever records it must choose who collected the child**, and nothing is preselected. The choices are:
  - each of the child's guardians **by name**, sent as `{ guardianUserId }` and stored as `collectedByUserId`;
  - each of the child's current `AuthorizedPickup` people, sent as `{ pickupId }` and stored as `pickupId`.
- A removed pickup, or a user who isn't one of the child's guardians, gets `pickupNotAuthorized`.
- Older rows that recorded neither field show "Guardian".
- A mistake can be undone **on the same day only**:
  - "Undo check-out" clears the check-out;
  - "Undo check-in" deletes the record.
- Earlier days are read-only (`attendanceClosed`). A forgotten check-out stays as it is, and the web flags it for 7 days.
- Errors: `alreadyCheckedIn`, `alreadyCheckedOut`, `pickupNotAuthorized`.

### 6.3 Archived children
- Children are **never deleted, only archived** (`archivedAt` is set).
- An archived child:
  - disappears from lists, today's attendance and rooms;
  - stops counting toward the plan's child limit;
  - keeps their attendance, activities and reports.
- An archived child is **read-only**: any change is refused with `childArchived`.
- Mobile should hide archived children from teachers and stop adding activities for them.
- **A child who is checked in can't be archived** (`childPresent`).
- Archiving withdraws the child's pending parent invitations.
- Only the web admin can restore a child, choosing a room that has space.

### 6.4 Authorized pickups
- Removing a pickup person sets `removedAt`; the record is never deleted.
- A removed person:
  - is no longer offered at check-out;
  - **still appears by name in past attendance**.
- Attendance history must never show a removed person as "Guardian".

### 6.5 Activities
- **"Recorded late"** means `recordedAt − (endedAt ?? occurredAt) > 10 minutes`. Show a badge when it applies.
  - Sleep is measured from when it ends.
- `PHOTO` activities are only allowed for children with `photoConsent: true`.
- Activity colors are shared by both apps:

| Type | Color |
|---|---|
| FEEDING | `#5B8DB8` |
| SLEEP | `#8B7FB8` |
| DIAPER | `#C9A66B` |
| MEAL | `#D9895B` |
| HEALTH | `#C8553D` |
| MEDICATION | `#B5557A` |
| PHOTO | `#2F6B5E` |
| ATTENDANCE | `#3F8F6B` |

### 6.6 Guardians and teachers
- Each child has one **primary guardian**, who can't be removed (`primaryGuardian`).
- A parent who accepts an invitation in mobile is saved with `relation: ''` and `isPrimary: false`. The web admin sets the relation afterwards on the Guardians tab.
- Each child has **one PRIMARY teacher** and may have BACKUP teachers. Assigning a new primary replaces the old one.
- When a teacher is deactivated, their assignments are removed.

### 6.7 Medications (`MedicationAuth`)
- The status is computed from today's date in the nursery's timezone:
  - `REVOKED` if `revokedAt` is set;
  - otherwise `UPCOMING` before `startDate`;
  - `ENDED` after `endDate`;
  - `ACTIVE` in between.

### 6.8 Suspended nurseries and plan limits
- When `Nursery.status` is `SUSPENDED`, **every request is refused** with `nurserySuspended`, except the subscription.
  - The web admin can still log in, but only sees the Subscription page.
  - Mobile should show a "nursery suspended" screen to teachers and parents.
- Plan limits: `maxChildren` (`childLimitReached`) and `maxStaff` (`staffLimitReached`).
- Subscription status colors: ACTIVE = green, GRACE = amber, SUSPENDED = red.

### 6.9 Error codes
Errors are returned as codes that also serve as translation keys (`errors.<code>`).

The full list is in [src/lib/api-error.ts](src/lib/api-error.ts); its messages in Arabic and English are under `errors` in [src/locales/ar.json](src/locales/ar.json) and [src/locales/en.json](src/locales/en.json). Copy that list so the same code shows the same message in both apps.

## 7. Language and design (keep the apps consistent)

- **Arabic is the default and is right-to-left**; English is left-to-right.
  - Every user-facing text is translated.
  - Directional icons such as arrows and chevrons are flipped in Arabic.
- Money is JOD with 3 decimals (`1.000 JD`). Mobile probably won't show money.
- The look is **"premium, calm, elegant" — not childish**:
  - font: IBM Plex Sans Arabic, for both Arabic and Latin text;
  - rounded cards, subtle borders rather than heavy shadows, plenty of white space.

| Token | Hex |
|---|---|
| primary | `#2F6B5E` (pressed `#245349`) |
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

## 8. Not decided yet (decide with the owner, then keep both apps aligned)

Decided in the mobile app (see `babycare-mobile/docs/WEB_SYNC.md`):
- Teachers see all active children of their nursery; "my children" means PRIMARY or BACKUP.
- Any guardian may create or revoke a medication authorization; `approvedBy` records who did.
- Who collected the child is recorded by name (`collectedByUserId`, see 6.2).
- Teachers check children in and out, and can undo on the same day.

Still open:
1. **Real-time updates** between the apps (polling or push). Not designed yet.

## Synced from mobile (2026-12)

The web now follows the contract the mobile app changed:
- **Error codes:** added `webOnly`, `activityLocked`, `medicationNotAuthorized`, `photoConsentMissing`, `childNotPresent` and `invalidDates`, with the same Arabic and English texts. The web doesn't throw most of them.
- **Activities:** payloads are typed per activity type, and deleted activities (`deletedAt`) are hidden on the timeline and on Home. Each timeline row shows its type's details:
  - feeding: milk type, amount, and "finished";
  - sleep: duration, or "sleeping since";
  - diaper: kind;
  - meal: meal, items and amount;
  - health: temperature and symptoms;
  - medication: medication name and dose;
  - photo: thumbnails and caption.
- **Attendance:** check-out lists each guardian by name plus the authorized pickups and sends `{ guardianUserId }` or `{ pickupId }`. "Collected by" shows the person's name.
- **Medications:** the guardian's `note` is shown under each authorization.
- **Guardians:** the admin can set or edit a guardian's relationship.
- **Demo data:** the web seed now includes mobile's demo nursery with the same IDs, so n-1 has 55 children. That covers:
  - ليان, آدم and جود, with their parents, teachers and pickups;
  - their attendance, activities, medications and reports;
  - the accepted teacher invitation `i-2`.

  Teacher and parent accounts are still refused on the web with `mobileOnly`.

### Changed on the web (2026-12-08)

- **Email + password sign-in** for everyone, replacing phone + SMS code (see section 2). Mobile must switch too.
  - Error codes removed: `notRegistered`, `invalidOtp`, `phoneInUse`.
  - Error codes added: `invalidCredentials`, `noInvitation`, `emailTaken`, `wrongPassword`, `emailInUse`.
  - New screens: Create your account (`/signup`), Forgot password (`/forgot-password`), Change password (user menu).
- **Invitations carry `email` and `phone`.** Duplicate checks (`alreadyInvited`, `alreadyMember`, `alreadyGuardian`, `emailInUse`) compare emails.
- **View buttons**: every children-table row has "View" (opens the profile); every staff row has "View" (a dialog with email, phone, role, status and, for teachers, their profile and assigned children).
- **Nurseries table "View" button** on every row (opens the nursery's details).
- **Nursery branding** (super admin): a new "Branding" step in the create wizard (Details → Branding → Plan → Owner → Review) and a "Branding" card with "Edit branding" on the nursery's Overview tab.
  - Optional logo (PNG, JPG or WebP, ≤ 2 MB) and two colors: main (`primaryColor`, must reach 4.5:1 contrast on white so links and buttons stay readable) and accent (`accentColor`). Both default to BabyCare's. A live preview shows them.
  - The nursery admin's dashboard uses them: the sidebar shows the logo (or the first letter on the main color), and buttons, links, the active menu item and highlights take the nursery's colors. The platform keeps BabyCare's.
  - Mocked uploads use blob URLs and reset on reload; the API needs a multipart upload for the logo.
- **Add teacher** (`/dashboard/staff/new`) replaces "Invite teacher":
  - a two-step form. Step 1 has the profile, an optional degree certificate (PDF, JPG or PNG, at most 5 MB: `validation.fileType`, `validation.fileTooLarge`), a sign-in email and a phone. Step 2 has a room, and the children of that room to assign as primary or backup;
  - the teacher becomes a `NurseryMember` straight away, so they can be assigned and count as staff;
  - someone without an account gets a user with no password and a `TEACHER` invitation; the staff list shows them as "Invited" until they create their account in the app;
  - the teacher must be at least 18 (`validation.teacherAge`);
  - errors: `alreadyMember`, `alreadyInvited`, `staffLimitReached`.
- **Edit teacher** (`/dashboard/staff/:memberId/edit`, the "Edit" button on active teacher rows and in their details) uses the same two steps:
  - the email can't change, because it is the sign-in;
  - the checklist is the truth for the teacher's room: ticked children are assigned (new ones with the chosen kind), unticked ones unassigned, and assignments in other rooms are kept;
  - deactivated teachers can't be edited (`memberInactive`).

## 9. Running the web app (for reference)

```bash
corepack pnpm install
corepack pnpm dev        # http://localhost:5173
```

Mock logins (password `babycare123`):

| Email | Account |
|---|---|
| `super@babycare.test` | Super admin |
| `admin1@babycare.test` | Nursery admin, full nursery with attendance and activity history |
| `admin2@babycare.test` | Nursery admin, nursery in grace period |
| `admin3@babycare.test` | Nursery admin, suspended nursery |
| `owner5@babycare.test` | Invited owner of a brand-new empty nursery: use "Create your account" with this email |

Teachers and parents (`teacher1`, `teacher2`, `parent1`… `@babycare.test`) are refused on the web with `mobileOnly`.

Code layout:
- `src/features/<feature>/` holds `api.ts`, `hooks.ts`, `types.ts` (zod schemas), `components/` and `pages/`;
- `src/mocks/` holds the seed data and the in-memory database;
- `src/locales/` holds `ar.json` and `en.json`.
