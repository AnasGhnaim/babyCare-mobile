# Mobile → Web sync

Changes made in `babycare-mobile` that the web (and later `babycare-api`) must mirror. Newest first. Remove an entry once the web has it.

Already on the web (web README, "Synced from mobile (2026-12)"), so removed from here: the mobile error codes, typed activity payloads, hidden deleted activities, check-out by guardian name and "Collected by", the medication `note`, setting a guardian's relation, and the mobile demo data in the web seed.

## Child registration form (2026-12-27)

New in mobile: the nursery's paper registration form, filled once per child by a guardian on their first sign-in. Until it is submitted, the parent app shows only the form. It can be read back afterwards in Settings under "Child registration information". The API has the endpoints (babycare-api `registrations` module) and mobile calls them from `src/features/registration/api.ts`.

**Submitting renames the child (2026-12-30, owner decision).** The child's `name` becomes the form's first, father's and family name, for example "ليان أحمد العمري"; the grandfather's name stays on the form only. The API does it in the same transaction and audits it as `child.updated` with `changes: { name, from, source: 'registration' }`. Nothing is renamed or audited when the name is unchanged. The admin can still edit the name on the web afterwards. **Web:** the child's name can now change without an admin edit. The audit log should show "renamed from the registration form".

**The form's parents are offered at check-out (2026-12-30).** Submitting the form also makes its father and mother choosable at check-out, through the existing tables, with no new fields:
- **Has an account on the child:** a parent who already has an account on the child stays that `ChildGuardian`. If the guardian's `relation` was empty, it is set to `الأب` or `الأم`. The account is found, in this order, by:
  1. its relation: a guardian marked الأب, والد or Father is the form's father, whatever the names (the same goes for the mother);
  2. the same email;
  3. the same name, with أ/ا, ة/ه and ى/ي treated alike;
  4. the parent filling in the form, by first name, when only one form parent has it.
- **No account:** any other parent becomes an `AuthorizedPickup` with relation `الأب` / `الأم` and the form's mobile, audited as `pickup.created` with `source: 'registration'`. This is skipped if an active pickup already is that parent, by the same relation or the same name.
- **Emergency contact:** not added, because being someone to call does not authorize someone to collect the child.
- **Web:** nothing to build. These pickups appear in the child's pickup list, where the admin can edit or remove them as usual.

**Stricter fields, Jordan rules (2026-12-31).** Enforced by the mobile form and the API:
- **`nationality`** (child, father, mother) is an ISO 3166-1 alpha-2 code from a fixed list, for example `JO` or `SY`. The list is `src/features/registration/countries.ts`, which has the Arabic and English names; the API keeps the same codes in `registrations/countries.ts`.
- **`religion`** (father, mother) is `MUSLIM` or `CHRISTIAN`.
- **`idNumber`** is exactly 10 digits for a Jordanian (`nationality: JO`). For anyone else it's a passport number of 6–15 letters and digits. It's stored without spaces, in capitals and ASCII digits.
- **Names** (the four parts, and the emergency contact's name) are letters only, in any script, plus spaces, `-` and `'`.
- **Mobile** is a Jordanian mobile: 07 followed by 7, 8 or 9, then 7 digits. **Work and emergency phones** can be a mobile or a landline (02, 03, 05 or 06, then 7 digits).
- **New validation codes:** `validation.mobileJo`, `validation.phoneJo`, `validation.nationalIdJo`, `validation.passport`, `validation.nameLetters`, `validation.chooseNationality`.

**Web:** show `nationality` by its country name and `religion` translated. Forms submitted before this change hold free text in both fields; show those as stored.

**Endpoints:**
- `GET /api/v1/parent/children/:childId/registration` returns the `ChildRegistration`, or 404 `notFound` when none has been submitted.
- `POST /api/v1/parent/children/:childId/registration` saves it once. A second submission gets 409 `registrationSubmitted` (a new error code for both apps); corrections go through the nursery.
- `GET /api/v1/nursery/children/:childId/registration` is the admin's read-only copy for the web (404 `notFound` until submitted). Each read is audited.

On the wire `familySize` and `childOrder` are integers, and the response adds `submittedByName`.

**`ChildRegistration`**, one per child and shared by every guardian. The schema is `src/features/registration/types.ts`. Text is trimmed, phones are E.164 and dates are `yyyy-MM-dd`.

| Section | Fields |
|---|---|
| `child` | `firstName`, `fatherName`, `grandfatherName`, `familyName`, `nickname`?, `birthDate`, `birthPlace`, `nationality`, `idNumber` (national ID or passport) |
| `health` | `hasConditions` (illnesses or food allergies), `conditions` (required if yes), `hasInsurance`, `insuranceCompany` (required if yes), `familySize`, `childOrder` (≤ familySize), `previousNursery`?, `traits`? (what makes the child special) |
| `father`, `mother` | the four name parts, `birthDate`, `birthPlace`, `nationality`, `religion`, `idNumber`, `mobile` (Jordanian mobile), `workplace`?, `workPhone`?, `maritalStatus` (`MARRIED`/`DIVORCED`/`WIDOWED`/`SEPARATED`), `address`, `email`? |
| `emergency` | `name`, `relation`, `phone` |
| `declarations` | `medicalResponsibility`, `pickupPolicy`, `accurate` (all must be `true`), `signatureName` (the typed full name stands in for the signature) |
| metadata | `childId`, `submittedAt` (UTC, the paper's "Date"), `submittedBy` (user id) |

`?` marks an optional field: it may be empty, because "none" is a valid answer.

**Web screens, suggested:** the child's page shows the registration read-only (the admin's copy of the paper form), with a "not submitted yet" state.

Mobile now follows the web's email + password contract (web README §2, §3). What mobile decided where the web README is silent:

- **Signing in accepts every pending, unexpired TEACHER and PARENT invitation for that email.** The web does the same only for ADMIN invitations. The API should accept all of them, whichever app the person signs in to.
- **Creating an account from an ADMIN invitation in mobile gives `webOnly`.** This mirrors the web refusing TEACHER and PARENT invitations with `mobileOnly`.
- **Linking a teacher added on the web:** the existing user (without a password) gets the password, and the **name typed at sign-up replaces** the name the admin entered. The member, `TeacherProfile` and assignments are kept, and no second member is created.
- **A teacher invitation without a member** creates the `NurseryMember` when the account is created. The demo invitation `i-m-2` (`teacher3@babycare.test`) is like this because it predates "Add teacher", so teacher3 has no `TeacherProfile`.
  - **Web seed, suggested:** give `teacher3` a passwordless user, a member and a profile, like "Add teacher" would, so both apps demo the real flow.
- **A signed-in account with no mobile role** (for example a deactivated teacher) gets one of these errors and is signed out:
  - `webOnly` for an admin;
  - `invitationExpired` if its only invitation expired;
  - `noInvitation` otherwise.

## Nursery branding in mobile (2026-12-08)

The teacher and parent apps are painted in the nursery's `logoUrl`, `primaryColor` and `accentColor`, the same way the web dashboard is. Nothing changes on the web. The API needs to return the branding fields in two places:
- for a teacher, with their nursery (mobile reads it from `Me.teacher.brand`);
- for a parent, with each child's nursery (`ParentChildItem.brand`), because a parent's children can be in different nurseries.

Colors that are null or invalid fall back to BabyCare's, as on the web.

## Teacher's own profile in mobile (2026-12-08)

Teacher Settings shows "My profile", read-only, from their `TeacherProfile`: name, birth date, degree, address and room name. It's empty when there is no profile yet. Only the admin edits it, on the web.

The API needs an endpoint for the signed-in teacher's own profile. It must **leave out `medicalNotes` and `degreeFile`**, which stay with the admin.

## For the API (from steps 2 and 3)

The web doesn't need to change for these. The API must enforce them the way the mobile mocks do.

**Activities** (`src/features/activities/api.ts`). Check these rules in this order:
1. The time is today (nursery tz) and not in the future (`activityLocked`).
2. A `PHOTO` needs `photoConsent` (`photoConsentMissing`).
3. The child is checked in and not checked out, except for `HEALTH` (`childNotPresent`).
4. A `MEDICATION` needs that authorization `ACTIVE` today (`medicationNotAuthorized`).

Then:
- **Edit, delete and "woke up"** are allowed only for the teacher who recorded the activity, on the same nursery day (`activityLocked`).
  - Delete is soft (`deletedAt`).
  - An edit never changes `recordedAt`, so a late recording stays late.
- **Create is idempotent** on a client-generated `id`: a retry returns the saved activity. The offline queue relies on this.
- **The activity view** returns `medicationName` on MEDICATION activities.

**Attendance** (`src/features/attendance/api.ts`):
- **Undo check-in** deletes today's row. It is allowed only before check-out.

**Medications:**
- **Dates:** an authorization can't start before today (`invalidDates`). The form also limits end ≥ start and at most 90 days.
- **Revoking:** any guardian may revoke an `ACTIVE` or `UPCOMING` authorization. Revoking an ended or already revoked one gives `medicationNotAuthorized`.

**Notifications** are mobile-only for now. The model is `Notification { id, userId, childId, category, messageKey, params, createdAt, readAt }` with `category` = `ATTENDANCE|ACTIVITIES|PHOTOS|MEDICATIONS|REPORTS`.
- Every guardian of the child gets each notification, except for categories they muted.
- The events are:
  - check-in and check-out → `ATTENDANCE`;
  - a photo → `PHOTOS`;
  - a medication dose → `MEDICATIONS`;
  - a health note → `ACTIVITIES`.

  The API produces the same events as push notifications in step 5.

**Parents** can read their child's past days (up to 30 days back), read-only. A future date falls back to today.
