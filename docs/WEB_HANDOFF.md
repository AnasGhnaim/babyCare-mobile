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

- The web refuses teachers and parents at login with the error `mobileOnly` ("use the mobile app").
- The web has no screens for teachers or parents, and must not get any.

## 2. Login (shared by both apps)

- The user enters a Jordanian mobile number, then a 6-digit one-time code sent by SMS.
- **The mock code is `123456`** and always works.
- Phone numbers are stored in E.164 format, for example `+962791234567`.
  - Only Jordanian mobile numbers are valid. They start with 77, 78 or 79 and have 9 digits after `+962`.
  - Accept any typed form: `079…`, `79…`, `00962…`, `+962…`, and Arabic-Indic digits.
- Display numbers as `+962 79 123 4567`, always left-to-right, even in Arabic.
- `User.locale` is `ar` or `en`.

## 3. How people join (invitations)

Nobody signs up on their own; every account starts from an invitation.

| Invitation `role` | Who sends it | Where it is accepted |
|---|---|---|
| `ADMIN` | Super admin, when creating a nursery | Web: the owner logs in with the code and becomes the nursery admin |
| `TEACHER` | Nursery admin, on the web Staff page | **Mobile**: logs in with the code and becomes a `NurseryMember` with role `TEACHER` |
| `PARENT` (with `childId`) | Nursery admin, on the web child profile (Guardians tab) | **Mobile**: logs in with the code and becomes a `ChildGuardian` of that child |

Invitation rules:
- An invitation is sent to a phone number and **expires after 7 days**.
- It is "pending" while `acceptedAt` is null.
- An invitation can be withdrawn before it is accepted, so mobile must reject an invitation that has been withdrawn or has expired (`invitationExpired`).
- People invited by phone have no name at first, so mobile should ask for their name after they accept.
- The web refuses to send:
  - a second pending invitation to the same phone (`alreadyInvited`);
  - a teacher invitation to someone who is already a staff member (`alreadyMember`);
  - a parent invitation to someone who is already a guardian of that child (`alreadyGuardian`).

## 4. What the web already does

### Super admin (`/platform`)
- **Overview**: platform totals and revenue.
- **Nurseries**:
  - list and search;
  - a create wizard: nursery details → plan and subscription → owner's phone;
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
- **Staff**: invite teachers, deactivate and reactivate them. Staff count is limited by the plan.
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
Nursery         { id, name, logoUrl, phone, address, city, timezone, status: 'ACTIVE'|'SUSPENDED', createdAt }
Subscription    { id, nurseryId, planId, interval: 'MONTHLY'|'YEARLY', status: 'ACTIVE'|'GRACE'|'SUSPENDED', periodStart, periodEnd }
Payment         { id, subscriptionId, nurseryId, amount, invoiceNo, paidAt, note }
User            { id, phone, name, locale: 'ar'|'en', platformRole: 'NONE'|'SUPER_ADMIN' }
NurseryMember   { id, nurseryId, userId, role: 'ADMIN'|'TEACHER', active }
Invitation      { id, nurseryId, phone, role: 'ADMIN'|'TEACHER'|'PARENT', childId?, expiresAt, acceptedAt, invitedBy }
Room            { id, nurseryId, name, capacity }
Child           { id, nurseryId, roomId, name, birthDate, photoUrl, allergies, medicalNotes, feedingInstructions, photoConsent, archivedAt }
ChildGuardian   { childId, userId, relation, isPrimary }
TeacherAssignment { childId, memberId, kind: 'PRIMARY'|'BACKUP' }
AuthorizedPickup  { id, childId, name, relation, phone, removedAt }
Attendance      { id, childId, checkInAt, checkInBy, checkOutAt, checkOutBy, pickupId }
Activity        { id, childId, type, occurredAt, endedAt, recordedAt, recordedBy, consumedMl, payload: { note? } }
MedicationAuth  { id, childId, medication, dosage, startDate, endDate, approvedBy, revokedAt }
Report          { id, childId, period: 'DAILY'|'WEEKLY'|'MONTHLY', fromDate, toDate, pdfUrl }
```

- Timestamps are ISO strings in UTC.
- `birthDate`, `startDate`, `endDate`, `fromDate` and `toDate` are calendar dates (`yyyy-MM-dd`).
- `Activity.type` is one of `FEEDING | SLEEP | DIAPER | MEAL | HEALTH | MEDICATION | PHOTO`.
- `consumedMl` is used for feeding. `endedAt` is used for timed activities such as sleep.
- `archivedAt` and `removedAt` were added to the original model. The API will need them too (see rules 6.3 and 6.4).

## 6. Business rules (mobile must behave the same way)

### 6.1 Days and time
- A "day" is always the **nursery's** calendar day in `Nursery.timezone` (default `Asia/Amman`), never the phone's timezone.
- Display every date and time in the nursery's timezone, formatted for the user's language.
- Arabic uses Latin digits and the Jordanian month names (`ar-JO-u-nu-latn`, for example "1 كانون الأول 2026").

### 6.2 Attendance
- A child has **at most one check-in per day**, and can't be checked in again after being checked out.
- Check-in and check-out times are always "now". They can't be typed in or edited.
- **At check-out, whoever records it must choose who collected the child**, and nothing is preselected. The choices are:
  - "Guardian", stored as `pickupId: null`;
  - one of the child's current `AuthorizedPickup` people, stored as their `pickupId`.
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

1. **Which children a teacher sees**: all children in the nursery, their room, or only children assigned to them through `TeacherAssignment`.
2. **What each guardian sees and gets notified about**, and whether a non-primary guardian can approve medications.
3. **Recording who collected the child**: when a guardian collects, attendance stores only "Guardian", not which guardian (`pickupId` is null). If you want the exact person, the model needs a new field, for example `collectedByUserId`, in both apps and the API.
4. **Can teachers undo or check in children**, or only the admin? The web assumes teachers can do attendance (`checkInBy` can be any staff member).
5. **Real-time updates** between the apps (polling or push). Not designed yet.

## 9. Running the web app (for reference)

```bash
corepack pnpm install
corepack pnpm dev        # http://localhost:5173
```

Mock logins (code `123456`):

| Phone | Account |
|---|---|
| `79 000 0001` | Super admin |
| `79 000 0101` | Nursery admin, full nursery with attendance and activity history |
| `79 000 0102` | Nursery admin, nursery in grace period |
| `79 000 0103` | Nursery admin, suspended nursery |
| `79 000 0201` | Nursery admin, brand-new empty nursery |

Code layout:
- `src/features/<feature>/` holds `api.ts`, `hooks.ts`, `types.ts` (zod schemas), `components/` and `pages/`;
- `src/mocks/` holds the seed data and the in-memory database;
- `src/locales/` holds `ar.json` and `en.json`.
