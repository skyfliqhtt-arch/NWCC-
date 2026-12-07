# Content migration report

How the old Wix site (`northwest-cc.org`) became this site: what moved where, what was changed, what was deliberately left out, and which facts the old pages contradicted. The legacy HTML and extracted text were saved in a temporary working folder during the migration and are **not** part of this repository; the images and videos found on each old page are listed in [media-manifest.json](media-manifest.json). If anything must be re-checked against the old site, do it while the Wix site is still live.

## Principles used

1. **Nothing was deleted from history.** Every announcement and every concert page found on the old site has a new home and keeps its original date.
2. **Nothing was invented.** Where the old site did not say something (EIN, biographies, founding date, statistics, venue street address for some concerts, call times), the field is empty or worded "to be announced", and the record is flagged *Needs confirmation*.
3. **Outdated information is labelled, not published as current.** The 2025–26 recruitment details (a $500 contribution, a September 6, 2025 start) remain in the archived announcement, marked as 2025–26. The program pages show no 2026–27 financial amount because none has been published.
4. **Private details were removed.** See [Redactions](#redactions).
5. **Conflicts were not resolved silently.** Each is recorded in the record's *What needs confirming* note, shown on the admin dashboard, and listed below.

## Legacy address map

All redirects are permanent (HTTP 308) and defined in `next.config.mjs`, except the per-post and per-concert ones, which are resolved from each record's *Old web addresses* list.

| Old address | New address |
| --- | --- |
| `/about-us` | `/about` |
| `/announcements` | `/announcements` (same address, rebuilt with search, categories, pagination) |
| `/announcements/<old-slug>` | `/announcements/<canonical-slug>` (redirect, see below) |
| `/key-dates` | `/calendar` |
| `/newsletter-nov-2025` | `/announcements/nwcc-newsletter-november-2025` |
| `/about-4` ("Chamber and Choir Update") | `/programs` (the update itself is the archived post `/announcements/chamber-choir-update`) |
| `/team-3` | `/leadership#board` |
| `/teammembers` | `/leadership#teams` |
| `/registration` | `/join` |
| `/donation` | `/donate` |
| `/recent-performances` | `/performances` |
| `/projects` | `/performances#archive` |
| `/projects/<old-slug>` | `/performances/<canonical-slug>` (redirect, see below) |
| `/gallery` | `/gallery` (same address, rebuilt) |
| `/contact-us` | `/contact` |

### Announcements (13)

| New address | Old slugs that redirect to it |
| --- | --- |
| `/announcements/st-anne-advent-concert` | `st-anne-advent-concert` |
| `/announcements/nwcc-2026-27-season-is-opening` | `nwcc-2026–27-season-is-opening` |
| `/announcements/may-23rd-community-concert-at-harbour-pointe-senior-living` | (same) |
| `/announcements/january-2026-update` | (same) |
| `/announcements/korean-language-course` | (same) |
| `/announcements/december-2025-update` | (same) |
| `/announcements/nwcc-newsletter-november-2025` | `nwcc-newsletter---november-2025`, `newsletter-nov-2025` |
| `/announcements/chamber-choir-update` | `join-nwcc-–-chamber-&-choir!-`, `join-nwcc-chamber-choir`, `about-4` |
| `/announcements/thank-you-final-nwcc-meeting-invitation` | `thank-you-&-final-nwcc-meeting-invitation` |
| `/announcements/nwcc-june-updates` | `nwcc-june-updates!` |
| `/announcements/the-final-concert` | `the-final-concert!!!` |
| `/announcements/spring-updates` | `spring-updates!!!!` |
| `/announcements/spring-break-collaborative-concert-and-more` | `nwcc-spring-updates-–-spring-break,-collaborative-concert-&-more` |

### Concert / project pages (13 performances and events)

| New address | Old `/projects/` slugs that redirect to it |
| --- | --- |
| `/performances/advent-concert-st-anne-2026` | `st-anne-advent-concert` |
| `/performances/winter-concert-third-place-commons-2026` | (new; from the 2026–27 schedule) |
| `/performances/harbour-pointe-concert-2026-11-14` | (new; from the 2026–27 schedule) |
| `/performances/aegis-living-concert-2026-10-17` | `1017-aegis-living-concert` |
| `/performances/season-opening-2026-09-12` | (new; from the 2026–27 announcement) |
| `/performances/harbor-pointe-concert-2026-05-30` | `530-harbor-pointe-concert`, `5-30-harbor-pointe-concert` |
| `/performances/harbor-pointe-concert-2026-02-21` | `test` (the legacy page was published at `/projects/test`) |
| `/performances/fatima-collaborative-concert-2025-12-04` | `our-lady-of-fatima-performance---fall-2025` |
| `/performances/aegis-living-concert-2025-11-15` | `aegis-living-concert---fall-2025` |
| `/performances/kirkland-central-church-concert-2025-05-04` | `event-4-gallery` |
| `/performances/final-concert-2025-06-07` | `the-final-concert` |
| `/performances/easter-mass-our-lady-of-fatima-2025-04-19` | (no separate legacy page) |
| `/performances/summer-neighbor-concert-2025` | `summer-neighbor-concert` |

`/projects/<slug>` also still works as a route and redirects to the matching performance. A legacy slug that matches nothing shows the site's 404 page with links back to the main sections.

## What was migrated

| Content | Count | Notes |
| --- | --- | --- |
| Announcements and newsletters | 13 | Full text, original dates, categories. Seven carry review flags. |
| Performances and events | 13 | Includes the 2026–27 season schedule from the newest announcement. Past events are in the archive; future ones feed the calendar. |
| Programs | 11 | Chamber, Choir, String Music Education, Academic Enrichment and its groups, Summer Strings, Academic Aid. All flagged where status or eligibility is unclear. |
| Gallery photos | 7 | Each has alt text and a permission status (*already public on the old site*; re-confirm). |
| Teams and people | 8 + 8 | Roles as printed on the old Team pages. Bios and photos were not published, so none are shown. |
| Site pages | 4 | About, Volunteer Recognition, Privacy, Accessibility. About and Volunteer Recognition are rewritten from old copy and announcements; Privacy and Accessibility are new drafts for board review. |
| Impact figures | 5 | Only two have a published source (students recognised 2025–26; Final Concert funds raised). Three are hidden until a board member verifies them. |
| Settings | see Settings in `/admin` | Contact details come from the old Contact page; unknown values are empty. |

## What is new (not on the old site)

- **Music library:** 12 starter works and 8 collections, entirely linking to IMSLP pages. These were **curated for this build, not migrated**. All are marked *Not yet reviewed*; a music director must verify each IMSLP edition before marking it verified. Each IMSLP link was checked to resolve (HTTP 200) on 6 December 2026; that does not confirm licence or edition. Two collections (*Beginner-friendly*, *NWCC current repertoire*) are empty on purpose: NWCC has not said what belongs in them.
- **Alumni network:** empty. No alumni were invented; it fills as real people opt in and are approved.
- **Calendar and `.ics` export, search, categories, archive, mailing list, "Invite NWCC to Perform", admin portal**, and the privacy and accessibility pages.

## Redactions

| Where | What was removed | Why |
| --- | --- | --- |
| November 2025 newsletter | A personal mobile number for the Education Director | Personal contact details do not belong on a public page. Contact goes through the office phone/email settings. |
| November 2025 newsletter | First names of four students on the Outreach Team | Minors' names. Team roles are shown without student names. |
| Registration announcement | The `?utm_source=chatgpt.com` tracking parameter and both form URLs | The announcement now points to `/join`, which uses the single *Official registration form URL* setting. |

## Not migrated

| Item | Reason |
| --- | --- |
| Zelle QR code image (Nov 2025 newsletter) | The newsletter announced a *new* bank account. The treasurer must verify the current QR before it is published (setting *Treasurer has verified the QR code*). |
| 2025–26 application QR image | Belongs to a closed recruitment period. |
| Embedded YouTube clips and photos in the December 2025 update; two recordings on the February 2026 concert page | They could not be extracted from the Wix page automatically. They are listed in [media-manifest.json](media-manifest.json) to re-add by hand. |
| Rehearsal PDFs/octavos hosted on third-party drives | Links are preserved as published on the Advent concert page, but flagged: check the licence of the hosted PDFs and consider a member-only area. |
| Wix site chrome, icons and unreferenced images | Not content. |

## Conflicts and oddities found in the legacy content

Each appears in the relevant record's *What needs confirming* note and on the admin dashboard.

1. **Three different registration form links** (legacy `forms.gle/5VMaoBipV2Zfk9Tr8`; 2026–27 `forms.gle/eT4SbYXfSbLhD5Rk7` and `forms.gle/jJy4vAxtQS5sAXnn7`). The season announcement showed one as text and another as the button, the latter with an AI-chat tracking tag. **None was chosen**; they sit in an internal "candidates" setting.
2. **Venue name:** "Kirkland Covenant Church" (2025–26 pages), "The Korean Kirkland Covenant Church" (June 2025) and "Kirkland Central Church" (September 2026 announcement), all at 14220 Juanita Woodinville Way NE. The newest name is shown, flagged.
3. **Harbor Pointe concert date:** an announcement says **May 23**; the Performances and project pages say **May 30, 2026**. The announcement is linked to the May 30 event until confirmed.
4. **Season opening:** the Key Dates page still said the first meeting is **September 6, 2026** ("Season 25/26"); the newest announcement says **September 12**. September 12 is used. That announcement is dated Sept 14 yet calls Sept 12 "this year's opening day", so its publication date is also in question.
5. **Announcement dates:** the January 2026 letter appears in the legacy list as March 8, 2026; the Korean Language Course post appears as May 11, 2026 but is dated January 1, 2026 in its body. Body dates are used.
6. **Names:** "Ashley Sim" vs "Ashley Shim"; a team member listed only as "Sim" (announcements say "Music Director Sung Lee"); "Ages Living Bellevue" in a newsletter is a typo for Aegis Living (the address matches).
7. **Advent concert:** the legacy page links *Alto* and *All parts* for Ave Verum Corpus to the same YouTube video; preserved as published.
8. **Summer Neighbor Concert (UNICEF fundraiser):** no date or location on the old page. A placeholder sort date of 1 July 2025 is used internally; visitors see only "Summer 2025".
9. **Choir:** absent from the 2026–27 weekly schedule, but performing in the December 2026 Advent concert. Status is flagged.
10. **Academic enrichment groups** (math, writing, book club, Spanish): last confirmed April 2025; Korean ran January–April 2026. None appear in the 2026–27 schedule. They are shown with "last confirmed" wording and flagged.
11. **Legacy URL `/projects/test`** was a real published concert page named "test"; it redirects to the February 2026 Harbor Pointe concert.

## How to re-run or verify

- `npm run check:data` verifies slugs are unique, every image has alt text, no personal email or phone number appears in public content, no registration form URL appears outside the settings field, impact figures are sourced, event dates are valid, and every seed and admin field maps to a real database column.
- To re-import after editing seed files: `npm run seed:supabase -- --dry-run`, then without the flag. Existing rows are kept unless you add `--force`.
