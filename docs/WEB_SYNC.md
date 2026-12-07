# Mobile → Web sync

Changes made in `babycare-mobile` that the web (and later `babycare-api`) must mirror. Newest first. Remove an entry once the web has it.

## Step 3 — parent app (2026-12-02)

- **`MedicationAuth.note`** (optional string) holds the guardian's instructions. The web medication list should show it.
- **New error code `invalidDates`:** a medication authorization can't start before today (nursery tz). The form also enforces end ≥ start and at most 90 days.
- **Any guardian may revoke** an `ACTIVE` or `UPCOMING` authorization. Revoking an ended or already revoked one gives `medicationNotAuthorized`.
- **Notifications** (mock, mobile-only for now) go to every guardian of the child, except for categories that guardian muted:
  - check-in and check-out → `ATTENDANCE`
  - a photo → `PHOTOS`
  - a medication dose → `MEDICATIONS`
  - a health note → `ACTIVITIES`

  The API should produce the same events for push notifications in step 5.
- **Parents read past days** of their child's timeline (up to 30 days back), read-only. A future date falls back to today.

## Step 2 — teacher app (2026-12-02)

Server rules the mobile mocks now enforce (`src/features/activities/api.ts`, `src/features/attendance/api.ts`). The API must enforce the same, in this order:

- **Create or edit an activity:** time is today (nursery tz) and not in the future (`activityLocked`) → `PHOTO` needs `photoConsent` (`photoConsentMissing`) → the child is checked in and not checked out, except for `HEALTH` (`childNotPresent`) → `MEDICATION` needs that authorization `ACTIVE` today (`medicationNotAuthorized`).
- **Edit, delete, or "woke up":** only the teacher who recorded it, same nursery day (`activityLocked`). Delete is soft (`deletedAt`). `recordedAt` is never changed by an edit, so a late recording stays late.
- **Create is idempotent** on a client-generated `id`: a retry returns the saved activity. The offline queue in step 4 relies on this.
- **Check-out** takes `{ guardianUserId }` or `{ pickupId }`. A removed pickup, or a user who isn't a guardian, gets `pickupNotAuthorized`.
- **Undo check-in** deletes today's attendance row. It is only allowed before check-out.

**Web display:** a MEDICATION activity shows the authorization's `medication` name. The mobile API returns it as `medicationName` on the activity view.

## Step 1 — scaffold, mocks, auth (2026-12-02)

### 1. New error codes
Add to web `src/lib/api-error.ts` and to the `errors` block of both locale files (texts are in mobile `src/locales/*.json`):

| Code | When |
|---|---|
| `webOnly` | An admin or super admin signs in to the mobile app. Mirror of the web's `mobileOnly`. |
| `activityLocked` | A teacher edits or deletes an activity that isn't theirs, or isn't from today. |
| `medicationNotAuthorized` | A `MEDICATION` activity has no `ACTIVE` `MedicationAuth` today. |
| `photoConsentMissing` | A `PHOTO` activity is logged for a child without `photoConsent`. |
| `childNotPresent` | An activity (other than `HEALTH`) is logged for a child who isn't checked in today. |

### 2. Data model additions
- **`Activity.payload` is typed by `type`.** It is a discriminated union, and every payload has an optional `note`. See mobile `src/features/activities/types.ts`:
  - `FEEDING` `{ milkType: BREAST|FORMULA|MIXED, offeredMl }`. `consumedMl` stays a top-level column.
  - `SLEEP` `{}`. `endedAt` is `null` while the child is asleep.
  - `DIAPER` `{ kind: WET|DIRTY|BOTH|DRY }`
  - `MEAL` `{ mealType: BREAKFAST|SNACK|LUNCH|DINNER, items, amount: ALL|MOST|HALF|LITTLE|NONE }`
  - `HEALTH` `{ temperatureC?, symptoms: string[] }`
  - `MEDICATION` `{ medicationAuthId, doseGiven }`
  - `PHOTO` `{ photoUrls: string[], caption? }`
- **`Activity.deletedAt`** (`string | null`) is a soft delete. Deleted activities are hidden everywhere.
- **`Attendance.collectedByUserId`** (`string | null`) is the guardian who collected the child. It is `null` when an authorized pickup did (`pickupId` set).
- **`Notification`** is new and mobile-only for now: `{ id, userId, childId, category, messageKey, params, createdAt, readAt }`. `category` is one of `ATTENDANCE|ACTIVITIES|PHOTOS|MEDICATIONS|REPORTS`. The web doesn't need screens for it.

**Web screens to update:**
- Activity timeline: show the typed payload details, not just `note`, and hide deleted activities.
- Attendance table: add a "Collected by" column. Show the guardian's name from `collectedByUserId`, or the pickup's name from `pickupId`. A removed pickup still shows by name, never as "Guardian".

### 3. Seed changes (keep IDs identical in both apps)
Mobile applies these on top of the web seed in `src/mocks/seed-mobile.ts`. The web's `seed-records.ts` must also switch to the typed payloads, `deletedAt: null`, and `collectedByUserId`. The mobile `src/mocks/seed-records.ts` is the reference: same IDs and times.

| Change | Details |
|---|---|
| Invitation `i-2` (`+962790000302`, TEACHER, n-1) | **Accepted.** That phone is now user `u-teacher-2` "سلمى النابلسي", member `m-t2` (TEACHER, n-1). |
| New users | `u-teacher-2` (0302), `u-parent-1` رهام الخطيب (0401), `u-parent-1-b` أحمد العمري (`+962770000411`), `u-parent-4` طارق الزعبي (0404) |
| New children in n-1 (52 → 55) | `c-m-lian` ليان أحمد العمري (20 months, egg allergy, room `r-n-1-1`), `c-m-adam` آدم أحمد العمري (8 months, `r-n-1-0`), `c-m-jood` جود رامي النابلسي (30 months, `r-n-1-2`) |
| Guardians | ليان and آدم: `u-parent-1` (الأم, primary) and `u-parent-1-b` (الأب). جود: `u-teacher-2` (الأم, primary). The first child of n-3: `u-parent-4` (الأب). |
| Assignments | ليان and آدم: PRIMARY `m-t2`, BACKUP `m-5`. جود: PRIMARY `m-5`. |
| Pickups | ليان and آدم each have نورة العمري (الجدة, active) and سامي الخطيب (الخال, **removed** 10 days ago). |
| Invitations | `i-m-1` 0402 PARENT for `c-2` (pending). `i-m-2` 0403 TEACHER n-1 (pending). `i-m-3` 0405 PARENT for `c-3` (**expired**). |
| Records | Attendance and activities for the last 4 working days, 4 medication authorizations (active, ended, upcoming, revoked), 6 reports and 6 notifications. See `seed-mobile.ts`. |

### 4. Decisions applied (CLAUDE.md "Decisions for handoff §8")
- Any guardian may create or revoke a medication authorization. `approvedBy` records who did.
- Teachers see all active children of their nursery. "My children" means PRIMARY or BACKUP.
- A PARENT invitation accepted in mobile creates a `ChildGuardian` with `relation: ''` and `isPrimary: false`. **The web should let the admin set the relation afterwards.**
