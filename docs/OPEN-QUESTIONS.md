# Outstanding decisions and approvals

The new website deliberately **does not guess**. Everything below was missing, ambiguous or contradictory on the old site, so it is currently hidden, left blank, or shown with careful "being confirmed" wording. Each item says who can answer it and where to record the answer in `/admin`. The live version of this list is **Admin → Dashboard → To confirm**.

Nothing here blocks the site from running. Items marked **before launch** should be settled first; the rest can follow.

## Board / president

| # | Question | Where to answer | Current behaviour |
| --- | --- | --- | --- |
| 1 | **Which registration form is official for 2026–27**, and is registration open? Three links exist (legacy `forms.gle/5VMaoBipV2Zfk9Tr8`; `forms.gle/eT4SbYXfSbLhD5Rk7`; `forms.gle/jJy4vAxtQS5sAXnn7`). **Before launch.** | Settings → Registration: *Official registration form URL*, *Registration status*, *Season label* | Join page says details are being confirmed and offers email. Program badges read "Contact us to register". |
| 2 | **Official name of the rehearsal venue** ("Kirkland Covenant Church", "The Korean Kirkland Covenant Church" or "Kirkland Central Church"; all at 14220 Juanita Woodinville Way NE), and confirm the address. | Settings → Contact & venues; Programs → Chamber, Music Education | Newest name ("Kirkland Central Church") shown and flagged. |
| 3 | **Administrative office address.** | Settings → Contact & venues | Not shown. |
| 4 | **Additional contact email**: which address, and what is it for? (Assumed "Education Director" from announcement signatures.) | Settings → Contact & venues | Flagged. |
| 5 | **Season opening day**: September 12 (newest announcement) or September 6 (old Key Dates page)? And the real publication date of that announcement (dated Sept 14, refers to Sept 12 as upcoming). | Events → 2026–27 Season Opening Day; Announcements | September 12 shown, flagged. |
| 6 | **Harbor Pointe concert**: May 23 or May 30, 2026, or were there two concerts? | Events → Harbor Pointe Concert; Announcements | May 30 shown, flagged. |
| 7 | **Choir in 2026–27**: status, rehearsal time, eligibility, registration. (Absent from the weekly schedule, yet performing in December.) | Programs → NWCC Choir; Teams → Choir Team | "Contact us to register"; times marked not yet published. |
| 8 | **Academic enrichment** (math, creative writing, book club, Spanish, Korean) and **Academic Aid**: what runs this season? | Programs → each group | Shown with "last confirmed" wording and flagged. |
| 9 | **Summer Strings** date and venue. | Programs → Summer Strings; Events | "In development". |
| 10 | **Student Board**: how are members chosen? **Enrichment Team** and **Choir Team** make-up. | Teams | Flagged. |
| 11 | **Biographies and photos** for President/Conductor, Vice President/Education Director, Treasurer, Enrichment Lead, Choir Instructor; spelling of "Ashley Sim/Shim"; full name of "Sim"; whether the website developer is a minor and has consented to being listed. | Board & team leads | Names and roles only. |
| 12 | **About page**: founding date, history, community partners. | Pages → About NWCC | No history claimed. |
| 13 | **Volunteer recognition**: current program, award thresholds, whether PVSA has resumed, and 2026–27 service-hour values (figures shown are from 2025–26 posts). | Pages → Volunteer Recognition | Dated to 2025–26 and flagged. |
| 14 | **Impact figures** the board is willing to publish and can source: students served per year, community performances per year, volunteer hours. | Impact figures | The three unsourced figures are hidden. |
| 15 | **Photo permissions** for the seven gallery photos (most show minors) and any photos added later. **Before launch.** | Gallery → *Photo permission* | Shown as "already public on the old site"; re-confirm. |
| 16 | **Privacy Policy and Accessibility Statement**: board review, counsel review if desired, effective dates, and the date of the first manual accessibility audit. **Before launch.** | Pages | Plain-language drafts describing what the site actually does. |
| 17 | **Mailing-list consent wording** and who is allowed to email the list. | Settings → Social & mailing list | Default wording provided. |
| 18 | **Alumni network**: who reviews submissions, and how is the program announced to families and alumni? | Alumni approvals | Empty state; no sample profiles. |
| 19 | **Social links**: YouTube channel (a parent created one in June 2025; no URL was published), Instagram, Facebook. | Settings → Social & mailing list | Not shown. |

## Treasurer

| # | Question | Where to answer | Current behaviour |
| --- | --- | --- | --- |
| 20 | **Federal EIN** for the footer and donation page. | Settings → Organization | Not shown. |
| 21 | **Verify the Zelle QR code** and bank account announced in the November 2025 newsletter; provide the **Zelle recipient** as text so people who cannot scan a QR can still give. **Before launch.** | Settings → Donations: QR image, recipient, "Treasurer has verified the QR code" | No QR is shown; page says details are being re-confirmed and offers email. |
| 22 | **Receipts wording** (paraphrased from the April 2025 announcement). | Settings → Donations | Flagged. |
| 23 | **Final donation total** reported to Cocoon House (Final Concert 2024–25). | Events → Final Concert 2024–25 | Figure from the June 2025 announcement ($611), flagged. |
| 24 | Any **other donation channel** (card/online platform) the board wants to offer. | Settings → Donations: *Other verified donation link* | Not shown. |

## Education and music directors

| # | Question | Where to answer | Current behaviour |
| --- | --- | --- | --- |
| 25 | **Verify each IMSLP work** in the starter music library (licence status, territory, edition) before marking it verified. Decide what belongs in *Beginner-friendly* and *NWCC current repertoire* (both empty). | Music library; Music collections | All 12 works marked "Not yet reviewed". |
| 26 | **Rehearsal PDFs and octavos** that were publicly linked from the old homepage (Drive/Dropbox, third-party recordings): are they licensed for public sharing, or should they move to a members-only area? Also confirm the Ave Verum Corpus Alto and All-parts links (both point to one video). | Events → Advent Concert at St. Anne | Preserved as published, flagged. |
| 27 | **Eligibility, instrument loan policy, group sizes, contribution** for String Music Education; **2026–27 contribution** for Chamber (the 2025–26 notice said $500; none is shown now). | Programs | No amount shown. |
| 28 | **Concert details**: street address, call time and program for the Winter Concert at Third Place Commons; recap, program and photos for the Harbour Pointe concert; confirm "St. Anne Catholic Church" naming. | Events | Date, time and venue name only. |
| 29 | **Missing media**: YouTube clips and photos from the December 2025 update and the February 2026 concert page (see [media-manifest.json](media-manifest.json)). | Announcements; Events | Not shown. |

## Technical owner

| # | Question | Notes |
| --- | --- | --- |
| 30 | Who **owns the Vercel and Supabase accounts**, and who are the first administrators and editors? Use organisation-owned accounts, not a volunteer's personal one. | See [SETUP.md](SETUP.md). |
| 31 | **Map provider** for the alumni map (OpenStreetMap tiles are for light use only). | [DEPLOYMENT.md](DEPLOYMENT.md#maps) |
| 32 | **Email notifications** when a message or alumni profile arrives, and **who checks the inbox**. | The site stores submissions for the inbox; it does not email anyone yet. |
| 33 | **Analytics**: none today. If wanted, choose a cookie-free tool and update the Privacy Policy. | |
| 34 | **Hardening** choices: CAPTCHA or firewall rules, multi-factor for staff, CSP. | [DEPLOYMENT.md](DEPLOYMENT.md#hardening) |

## How an answer is recorded

1. Open the place named above in `/admin`.
2. Enter or correct the value.
3. Untick **Needs confirmation by the board** (or tick **I have confirmed this value** on a setting) and save.

The item leaves the dashboard list. Public wording follows the values themselves: for example, the Join page switches from "details are being confirmed" to the registration button as soon as the status is *Open* and a form URL is set, and the Donate page shows the QR code only once it is marked verified.
