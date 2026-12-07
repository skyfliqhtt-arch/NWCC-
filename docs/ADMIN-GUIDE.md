# Admin guide

For NWCC board members and volunteers who keep the website up to date. No coding is needed. Sign in at **`your-site/admin`**.

## The five-minute tour

- **Dashboard** — counts of new alumni profiles and messages, and **To confirm**: every setting or record the website still marks as unverified, grouped by type, each linking straight to the place to fix it.
- **Content** (left menu) — Programs, Announcements, Events & performances, Gallery, Teams, Board & team leads, Impact figures, Music library, Music collections, Pages.
- **Community** — Alumni approvals; Inbox & mailing list.
- **Site → Settings** — contact details, venues, registration, donations, social links.

Changes go live immediately after you press **Save**. The only gate is each record's **Published** tick-box (announcements use a *Draft / Published / Archived* status instead).

## Roles

| Role | Can do |
| --- | --- |
| **Administrator** | Everything: all content, settings, alumni approvals, inbox, mailing list download. |
| **Editor** | Edit website content (programs, announcements, events, gallery, teams, people, impact figures, pages, music). **Not** settings, alumni approvals, inbox or mailing list. |
| **Music director** | Music library and music collections only. |

Roles are enforced twice: by the pages and by the database (Row Level Security), so a hand-crafted request cannot exceed them. To add or remove staff, see "Adding staff" below.

## Editing content

1. Open a content type, then pick a record (or **Add …**).
2. Change the fields, then **Save changes**. Errors appear under the field that needs fixing.
3. Use **View on the public site** at the top of the page to check the result.

Things worth knowing:

- Unticking **Published** hides a record from the public without deleting it. Prefer this to deleting.
- **Announcements:** set old posts to status *Archived (visible, marked old)* rather than deleting; they stay in the public archive with an "archived" label.
- **Dates and times** are entered in Pacific time. An event that happens in "Summer 2025" with no exact date: tick *Date is approximate* and fill in the date label; it then appears in the archive but not on the calendar grid or in calendar downloads.
- **Slugs** (web addresses) are made from the title if left blank. Changing one later is safe for announcements and performances: the old address redirects, as long as you list it under *Old web addresses that should redirect here* (one per line).
- **Photos:** paste an image link or **upload** (JPEG, PNG, WebP or AVIF, up to 5 MB). Always fill in the **Photo description (alt text)**: one sentence describing what the photo shows for someone who cannot see it. Do not put names of students in alt text or captions unless the family has agreed.
- **Photo permission** (Gallery): *Permission confirmed* (the family or subject agreed in writing), *Already public on the old site* (re-confirm over time) or *Pending (hidden from the website)*. Pending photos are never shown, and a photo must also be **Published** to appear.
- **Delete** is at the bottom of each record, is permanent, and asks first.

### "Needs confirming" flags

Records and settings that were migrated or drafted but not yet verified carry **Needs confirmation** and a note explaining what to check. When you have checked it:

1. Fix the content if needed.
2. Untick **Needs confirmation by the board**, then Save. (On Settings, tick **I have confirmed this value** under the field.)

It then disappears from the dashboard. Nothing flagged is invented: unknown facts are blank or worded as "being confirmed".

## Settings

Admin only. Groups: Organization, Contact & venues, Registration, Donations, Social & mailing list.

### Registration

The Join page shows the registration button **only if** *Registration status* is **Open** *and* *Official registration form URL* is filled in. Otherwise visitors are told details are being confirmed and are offered email. Program badges ("Registration open") follow the same rule, so the site can never advertise a form the board has not approved.

The old website had three different form links (see [OPEN-QUESTIONS.md](OPEN-QUESTIONS.md)). They are listed under *Candidate registration URLs (for review)*, an internal list never shown to visitors. Choose one and paste it into *Official registration form URL*; do this only once the board has decided.

### Donations and the Zelle QR code

The November 2025 newsletter announced a **new** bank account and QR code. The new site does not publish any QR until the treasurer has verified it. To publish it: upload or link the QR image, add the **Zelle recipient** as text (for people who cannot scan), then tick **Treasurer has verified the QR code**. Until then the Donate page tells visitors the details are being re-confirmed.

## Alumni approvals

Admin only. People submit their own profile at `/alumni`; nothing is public until you approve it.

For each submission, check:

- They confirmed they are an adult (the form requires it; the database enforces it).
- Nothing in the text is private (no home address, phone, or details about minors).
- The campus location looks right. Only the campus point and a metro area are ever shown; contact email and the free-text reflection fields are never public (the public API cannot read them).

Then choose a **Decision**: *Approve (publish)*, *Reject*, *Remove from site*, or leave *Pending*. If someone asks to be taken down, choose *Remove from site*; the "Removal requested" box records that they asked.

There are no sample alumni. The page shows an honest empty state until real, approved profiles exist.

## Inbox and mailing list

Admin only.

- **Messages & requests** — contact messages and **Invite NWCC to Perform** requests. Mark each *read* or *archived*.
- **Mailing list** — people who ticked consent. **Download CSV** exports them (spreadsheet-formula characters are neutralised so the file is safe to open in Excel or Sheets). Treat the list as private; use it only for NWCC announcements, as the consent wording says.

## Music library

Editors and music directors maintain it. NWCC **links to IMSLP; it never hosts, copies or mirrors scores**. The link fields accept only `imslp.org` addresses.

For each work record:

- **IMSLP page** (required), plus optional full-score and parts links on IMSLP.
- **Composition license:** *Public domain*, *Creative Commons*, *Uncertain* or *Not yet reviewed*, with **License notes** and the **Territory / jurisdiction** the status applies to (copyright terms differ by country).
- **Review status:** *Not yet reviewed*, *Reviewed and verified* or *Needs attention*, and the **Date reviewed** (when someone last checked the specific IMSLP edition).

A work can be public domain while a particular edition or arrangement is not, so choose *Reviewed and verified* only after a music director has opened the IMSLP page and checked the specific edition. Public pages always tell visitors to check the license before they download.

**Collections** group works (for example *String Quartets*). Add a work to a collection by listing its slug (one per line) under *Works in this collection*.

## Adding staff

Administrators who can open the Supabase dashboard can add people (the website has no self-service sign-up on purpose). See [SETUP.md](SETUP.md#6-create-the-first-administrator): create the user, then insert one `profiles` row with the role. To remove someone, delete their profile row and their auth user. Reset a forgotten password from **Authentication → Users** in Supabase.

## Good habits

- Check **Dashboard → To confirm** monthly.
- Never paste a student's surname, phone number or home address into any public field.
- When a season changes, update the **Season label** and registration settings first, then programs, then the calendar. Do not leave last season's schedule as if it were current: mark old events *Completed* (they move to the archive) and unpublish anything that no longer applies.
- After a large edit, open the public page in a private window to check it.
