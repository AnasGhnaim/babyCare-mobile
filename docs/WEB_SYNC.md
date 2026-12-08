# Mobile → Web sync

Changes made in `babycare-mobile` that the web (and later `babycare-api`) must mirror. Newest first. Remove an entry once the web has it.

The web picked up everything else on 2026-12-08 (see "Synced from mobile (2026-12)" in the web README):
- the new error codes;
- typed activity payloads and `deletedAt`;
- `collectedByUserId` and the check-out body;
- `MedicationAuth.note` and the medication name on activities;
- the seed changes;
- setting a guardian's relation.

What remains below is for the API or is mobile-only.

## Web → mobile: nursery branding (2026-12-08)

- `Nursery` gains `primaryColor` and `accentColor` (`#rrggbb`, lower-case; BabyCare's `#2f6b5e` / `#c9a66b` by default). `logoUrl` can now be set: the super admin uploads a PNG, JPG or WebP of at most 2 MB (the API needs a multipart upload).
- `primaryColor` is guaranteed to reach 4.5:1 contrast on white, so it is safe for text and button backgrounds with white labels. For text on `accentColor`, pick white or dark ink by contrast.
- Optional for the apps: show the nursery's logo and use its colors in place of the BabyCare primary and accent. The web applies them to the whole nursery dashboard.

## Web → mobile: "Add teacher" with a profile (2026-12-08)

- The admin now **adds** a teacher instead of only inviting one. The web creates, at once:
  - the `User` (no password yet);
  - the `NurseryMember` (`TEACHER`, active);
  - a `TeacherProfile` { memberId, firstName, lastName, birthDate, degree, degreeFile, address, medicalNotes, roomId }. `degreeFile` is an optional upload `{ name, size, type, url }`: PDF, JPG or PNG, at most 5 MB, so the API needs a multipart upload;
  - the chosen `TeacherAssignment`s;
  - a `TEACHER` invitation for the email.
- **Mobile sign-up must handle this case.** When the invited email already has a user **without a password**, set the password on that user and accept the invitation. Do not create a second user, and do not create a second membership. `emailTaken` is only for users that already have a password.
- The admin can edit a teacher later, which can change their name, phone, room and assigned children. New error code: `memberInactive` (a deactivated teacher can't be edited).
- Optional for the teacher app: show the teacher's room from `TeacherProfile.roomId`.

## Web → mobile: email + password sign-in (2026-12-08)

The other direction: the web changed and **mobile must follow**. Details are in section 2 and "Changed on the web (2026-12-08)" of the web README.

- **Sign-in is email + password for everyone.** Phone + SMS code is gone. Every mock password is `babycare123`.
  - Mock emails (`@babycare.test`): `teacher1` دانا, `teacher2` سلمى, `parent1` رهام, `parent1b` أحمد, `parent4` طارق; pending invitations `parent2`, `teacher3`; expired `parent5`. The web seed uses ids like `u-t-3` → `t-3@babycare.test`.
- **`User.email`** (unique, stored lower-case) and **`Invitation.email`** are new. `phone` stays on both as contact only.
- **Invited teachers and parents create their account in the app**: invited email + name + password (≥ 8 chars, a letter and a number). Signing in with an existing account accepts a pending invitation for that email.
- **Error codes:** removed `notRegistered`, `invalidOtp`, `phoneInUse`; added `invalidCredentials` (same for unknown email and wrong password), `noInvitation`, `emailTaken`, `wrongPassword`, `emailInUse`. The exact Arabic and English texts are in the web's `src/locales/*.json`.
- Forgot password always reports success; changing a password needs the current one.
- Duplicate invitation checks compare emails, not phones.

## Step 3 — parent app (2026-12-02)

- **`invalidDates` rule:** a medication authorization can't start before today (nursery tz). The form also enforces end ≥ start and at most 90 days.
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

## Step 1 — scaffold, mocks, auth (2026-12-02)

- **`Notification`** is new and mobile-only for now: `{ id, userId, childId, category, messageKey, params, createdAt, readAt }`. `category` is one of `ATTENDANCE|ACTIVITIES|PHOTOS|MEDICATIONS|REPORTS`. The web doesn't need screens for it.
- **Decisions applied:**
  - Any guardian may create or revoke a medication authorization. `approvedBy` records who did.
  - Teachers see all active children of their nursery. "My children" means PRIMARY or BACKUP.
