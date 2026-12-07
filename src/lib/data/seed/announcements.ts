// All 13 legacy announcement/newsletter posts. Body text is faithful to the originals with these deliberate changes,
// each recorded in `review_note` and in docs/MIGRATION-REPORT.md:
//   • personal mobile numbers / personal email addresses removed (use the Contact page)
//   • students' first names redacted (NWCC serves minors)
//   • form links replaced by a pointer to /join so the official registration URL lives in ONE editable setting
// Status rule: posts from before the 2026–27 season opened (Sept 2026) are `archived`.
import type { Announcement } from "../../../types";

type Seed = Omit<Announcement, "id">;

export const announcements: Seed[] = [
  {
    slug: "st-anne-advent-concert",
    legacy_slugs: ["st-anne-advent-concert"],
    title: "St. Anne Advent Concert",
    published_on: "2026-11-21",
    category: "performances",
    summary: "Sunday, December 6, 2026 at 2 pm (call time 12:30 pm) at St. Anne, Seattle — rehearsal schedule and full program order.",
    body: `**Advent Concert** — Sunday, December 6, 2026, 2 pm (call time 12:30 pm)

St. Anne — Seattle, 1411 1st Ave W, Seattle, WA 98119

The full rehearsal schedule, program order, parts and practice recordings are on the [concert page](/performances/advent-concert-st-anne-2026).`,
    image_url: "https://static.wixstatic.com/media/d6d5ff_dfa023b2b08641a58ed2d47a6f6764c6~mv2.jpg",
    image_alt: "A conductor leads a young string ensemble during a rehearsal in a church sanctuary.",
    featured: true,
    links: [],
    event_slug: "advent-concert-st-anne-2026",
    status: "published",
    is_newsletter: false,
    legacy_url: "https://www.northwest-cc.org/announcements/st-anne-advent-concert",
    needs_review: false,
    review_note: "The program order and rehearsal schedule now live on the event record so they appear in one place.",
  },
  {
    slug: "nwcc-2026-27-season-is-opening",
    legacy_slugs: ["nwcc-2026–27-season-is-opening", "nwcc-2026-27-season-is-opening"],
    title: "NWCC 2026–27 Season Is Opening!",
    published_on: "2026-09-14",
    category: "organization-updates",
    summary:
      "Weekly schedule, 2026–27 performance highlights, expanded string education, student leadership roles for Summer Strings, and volunteer recognition through National Service Honor.",
    body: `Dear NWCC Families,

We hope you are enjoying a wonderful summer! The NWCC 2026–27 Season is officially opening! This year the opening day is September 12 (Saturday) at 5 pm. We are meeting at the same place: Kirkland Central Church, 14220 Juanita Woodinville Way NE, Kirkland, WA 98034.

As we begin a new season, we are returning to NWCC's original purpose: creating opportunities for more students to experience, learn, and share string music together.

This year, we are expanding our educational opportunities with a special focus on making string music more accessible and inclusive. We hope to provide meaningful music-learning experiences for a wider range of students who may have had fewer opportunities to participate in traditional music programs, including students who benefit from additional learning and social support.

Through small-group string instruction, peer learning, and chamber music, both NWCC students and new students who learn from NWCC volunteers will have opportunities to develop musical skills while building confidence, cooperation, and a sense of belonging.

## Our weekly schedule

- 5:00–6:30 PM — Chamber Rehearsal Practice
- 6:30–7:30 PM — String Music Education & Enrichment
- 7:30–8:00 PM — Student Board Meeting (starting in October, following discussion with our students)

Please also share this opportunity with friends who may be interested in joining NWCC! We would love to welcome new students interested in learning, performing, serving, and growing through music together.

We are also expanding our community outreach through monthly performances, bringing live string music closer to people who may not always have easy access to live performances.

## 2026–27 performance highlights

- October 17 (Sat.) 4 pm — Community Concert at Aegis Living Bellevue
- November 14 (Sat.) 4 pm — Community Concert at Harbour Pointe Life Enrichment
- December 6 (Sun.) 2 pm — Collaborative Concert with NWCC Choir at Saint Anne Catholic Church
- December 12 (Sat.) 4 pm — Winter Concert at Third Place Commons

Details about our 2027 performances will be shared as plans are finalized.

In 2027, we are planning a special public project: **Summer Strings at Community Park**. Beginning in January, students will take on different roles and actively contribute to the project — not only as musicians, but also through music selection, promotion, website updates, social media, event planning, and community outreach. We hope to make Summer Strings a truly student-led community project, where every student can find a meaningful way to contribute and share their talents with the community.

## More opportunities for service & recognition

Last season, 20 NWCC students had their volunteer service recognized through the National Service Honor platform: 3 students received Gold, 5 received Silver, and 12 received Bronze awards.

This year, we have intentionally designed our Chamber program to provide more opportunities for students to earn and have their service hours recognized through NWCC activities. Regular Chamber participation, community concerts, outreach activities, leadership opportunities, and special projects will all provide meaningful ways for students to serve and contribute.

Our goal is not simply to increase service hours, but to give more students opportunities to serve, lead, share their talents, and have their contributions recognized.

We are also pleased to continue providing volunteer recognition through National Service Honor while we wait for the Presidential Volunteer Service Award (PVSA) program to resume.

## Registration for the 2026–27 season

We are now accepting registrations for the new season. Please register as soon as possible, and feel free to share the opportunity with friends who may be interested. Use the registration link on our [Join page](/join).

If you have any questions or would like more information about small-group music activities, please contact us at admin@northwest-cc.org or northwestcc.hyun@gmail.com.

We are excited about this new chapter of NWCC and hope you will join us as we learn, teach, perform, serve, and grow together. We look forward to seeing you in the 2026–27 season!

Warm regards,
NWCC
Yongwoon Chung, Music Director
Jeongwon Hyun, Education Director`,
    image_url: "https://static.wixstatic.com/media/d6d5ff_35ac8a1411eb43e38bc14618a8f76dfc~mv2.jpg",
    image_alt: "A large group portrait of NWCC's young string players and choir members with their conductor.",
    featured: true,
    links: [{ label: "Join NWCC", url: "/join" }],
    event_slug: "season-opening-2026-09-12",
    status: "published",
    is_newsletter: false,
    legacy_url: "https://www.northwest-cc.org/announcements/nwcc-2026%E2%80%9327-season-is-opening",
    needs_review: true,
    review_note:
      "REGISTRATION LINKS: the original contained two different form links (https://forms.gle/eT4SbYXfSbLhD5Rk7 as visible text, and https://forms.gle/jJy4vAxtQS5sAXnn7?utm_source=chatgpt.com as the button — the tracking parameter suggests it was pasted from an AI chat). Neither was chosen: the body now points to /join, which uses the single official-URL setting. Also: the post is dated Sept 14 but says the opening day 'is September 12', which had already passed — confirm the publication date.",
  },
  {
    slug: "may-23rd-community-concert-at-harbour-pointe-senior-living",
    legacy_slugs: ["may-23rd-community-concert-at-harbour-pointe-senior-living"],
    title: "May 23rd Community Concert at Harbour Pointe Senior Living",
    published_on: "2026-05-23",
    category: "performances",
    summary: "NWCC returns to Harbour Pointe Senior Living for another community concert.",
    body: `We will revisit Harbour Pointe Senior Living for another community concert. They truly enjoyed our last visit and kindly invited us back for another performance.

Please arrive by 3:30 PM.

**Please bring:**

- Black and white classic concert attire
- Your music
- A music stand

As we approach the end of the season, I encourage all students to stay strong, focused, and fully engaged as we finish this journey together. Thank you, as always, for your continued support.`,
    image_url: null,
    image_alt: null,
    featured: false,
    links: [],
    event_slug: "harbor-pointe-concert-2026-05-30",
    status: "archived",
    is_newsletter: false,
    legacy_url: "https://www.northwest-cc.org/announcements/may-23rd-community-concert-at-harbour-pointe-senior-living",
    needs_review: true,
    review_note: "Says 'May 23rd' while the Performances/project pages say May 30, 2026. Linked to the May 30 event until the date is confirmed.",
  },
  {
    slug: "january-2026-update",
    legacy_slugs: ["january-2026-update"],
    title: "January 2026 Update",
    published_on: "2026-03-08",
    category: "organization-updates",
    summary:
      "A new nationally recognized volunteer-hours system replaces the suspended Presidential Volunteer Service Award, and NWCC is registered to track and verify student service hours.",
    body: `Dear NWCC family,

Happy New Year! As we welcome 2026 — still very much in our wet season — I want to begin by sincerely thanking you for your continued engagement and support throughout last year. We are deeply grateful and excited to move forward together into this new year.

Our first meeting in 2026 is Saturday, January 10th at 5 pm (5–7 pm).

Starting 2026, I am excited to share an update regarding how NWCC recognizes students' volunteer service.

In the past, NWCC applied for the Presidential Volunteer Service Award, which was based on an honor system. As many families know, the PVSA program has been halted nationally, which unfortunately limited our students' opportunity to earn a nationally honored volunteer certification. To continue recognizing our students' meaningful service in a clear, credible, and structured way, we now use a new, nationally recognized volunteer system. It operates at the same level of rigor and credibility as previous national programs.

Over winter break, NWCC successfully completed the qualification process and is now officially registered as a non-profit organization authorized to earn and verify volunteer service hours.

## What this means for NWCC students

- **Official verification:** NWCC is qualified to track and verify students' volunteer hours this year (September 2025 to August 2026).
- **National recognition:** The award is recognized nationally and accepted by colleges and educational institutions as proof of verified volunteer service.
- **Structured awards:** Students' service is evaluated based on total hours contributed.
- **NWCC-managed:** All volunteer hours completed through NWCC programs will be tracked, verified, and submitted by NWCC to ensure proper recognition.

NWCC remains committed to our mission of "Bring Music and Education to All," and we are proud to provide students with a meaningful and respected way to have their service recognized.

To help manage service hours, I will share each member's earned volunteer hours at our upcoming meeting. We will also take time to brainstorm ways students can meet the required hours for this year's award.

## How are service hours verified?

NWCC maintains records of all student volunteer hours, including the date of service, hours completed, and type of service (music outreach, education, community events, etc.). This ensures all hours are accurately documented and eligible for national recognition.

## What are the award levels?

Students are recognized based on the total number of verified service hours. Award levels match the thresholds previously used by the Presidential Volunteer Service Award. Hours are based on verified service completed within a 12-month period.

## How will students receive the award?

NWCC submits all verified hours for national recognition. Students receive an official certificate acknowledging their service. Certificates can be included in school records, college applications, or scholarship portfolios.

## Is this award recognized by colleges?

Yes. The award is nationally recognized and accepted by colleges and educational institutions as a verified volunteer honor.

## Who manages the process?

NWCC manages the entire award process — tracking, verification, and submission — so families and students can focus on meaningful volunteer service.`,
    image_url: null,
    image_alt: null,
    featured: false,
    links: [{ label: "Volunteer recognition at NWCC", url: "/service" }],
    event_slug: null,
    status: "archived",
    is_newsletter: false,
    legacy_url: "https://www.northwest-cc.org/announcements/january-2026-update",
    needs_review: true,
    review_note:
      "The legacy list shows March 8, 2026 as the date although the text is a January letter; the date is preserved. The new award platform is named in the Sept 2026 announcement as 'National Service Honor'.",
  },
  {
    slug: "korean-language-course",
    legacy_slugs: ["korean-language-course"],
    title: "Korean Language Course",
    published_on: "2026-01-01",
    category: "educational-programs",
    summary: "A new 10-session Korean language course preparing high school students for the STAMP test, taught by a certified K-12 World Language teacher with student TAs.",
    body: `**New Korean Language Course**

We are excited to begin our Korean Language course next week! We currently have four students enrolled and three dedicated Teacher Assistants (TAs) to assist.

Our TAs are exceptional students who have achieved a Level 4 (the highest proficiency level) on the STAMP (Standards-Based Measurement of Proficiency) test and are on track to earn the Seal of Biliteracy. Combined with my experience as a certified K-12 World Language teacher (Korean) with 5 years of experience teaching Korean at various levels at the University of Washington and various Korean language schools, we are prepared to offer highly individualized instruction.

**Goal:** This course is designed to help high school students prepare for the STAMP test to earn high school world language credits without taking a year-long class. We will focus on vocabulary-building, reading comprehension, and writing skills.

**Expansion:** With our available TAs, we can now invite more students of various proficiency levels. If you are interested, please contact Mrs. Hyun to discuss how we can accommodate your child's level.

**Assessment:** We will prepare assessment materials on Jan 30th to check each student's level. Please email to let us know if you would like to participate so enough materials can be prepared.

## Course schedule — 10 sessions

The class runs from 4:00 PM to 4:50 PM starting January 31st. TAs receive 2 hours of service credit per week (1 hour for teaching and 1 hour for grading/feedback).

Tentative dates: 1/31 (placement test), 2/7, (2/14 break), 2/21, 2/28, 3/7, 3/15, 3/21, 3/28, (4/4 & 4/11 break), 4/18, 4/25.`,
    image_url: null,
    image_alt: null,
    featured: false,
    links: [{ label: "Academic enrichment programs", url: "/programs/enrichment" }],
    event_slug: null,
    status: "archived",
    is_newsletter: false,
    legacy_url: "https://www.northwest-cc.org/announcements/korean-language-course",
    needs_review: true,
    review_note:
      "The legacy list shows May 11, 2026 but the post itself is dated January 1, 2026 (and describes a course starting January 31). The post date is used. Confirm whether the course will run again.",
  },
  {
    slug: "december-2025-update",
    legacy_slugs: ["december-2025-update"],
    title: "December 2025 Update",
    published_on: "2025-12-14",
    category: "community-outreach",
    summary: "A season of gratitude: the Our Lady of Fatima collaboration with the Northwest Seattle Catholic Choir, and a second Aegis Living performance.",
    body: `Dear NWCC Families,

Happy Holidays! This is a season of gratitude, and I want to express my sincere appreciation for all of you. Thank you for your continued collaboration and support of NWCC.

Our focus is not only on musical excellence but also on discovering ways to serve our community through music. Aligned with our mission, "Music and Education for All," we are very proud to offer meaningful opportunities for our young musicians to collaborate and give back this year.

## Our Lady of Fatima

More recently, we performed at Our Lady of Fatima. Our Lady of Fatima is a beautiful church located in Seattle, and NWCC got the opportunity to experience the power of collaboration with the Northwest Seattle Catholic Choir, ultimately creating beautiful music. The music director of Our Lady of Fatima highly values our students and is truly grateful for this opportunity.

NWCC students once again felt proud of the music they created and understood the impact their contributions have on the community. It was wonderful to see the collaborative work between NWCC's young musicians and the Fatima Choir.

Examples of music played at the performance: *O Come, O Come Emmanuel* (arr. Teresa Jennings) and *The King Shall Come* (arr. Charlie Hiestand).

## More NWCC community service activities

Not only were we able to collaborate with other musician groups, NWCC was once again invited to perform at Aegis Living. The summer 2025 performance touched many in the audience, and the fall 2025 performance was another success! The audience wholeheartedly thanked the entire NWCC for their contribution to fill the halls of Aegis Living. Great job, team!`,
    image_url: "https://static.wixstatic.com/media/d6d5ff_dfa023b2b08641a58ed2d47a6f6764c6~mv2.jpg",
    image_alt: "A conductor leads a young string ensemble during a rehearsal in a church sanctuary.",
    featured: false,
    links: [
      { label: "Fatima collaborative concert", url: "/performances/fatima-collaborative-concert-2025-12-04" },
      { label: "Aegis Living concert (Fall 2025)", url: "/performances/aegis-living-concert-2025-11-15" },
    ],
    event_slug: "fatima-collaborative-concert-2025-12-04",
    status: "archived",
    is_newsletter: false,
    legacy_url: "https://www.northwest-cc.org/announcements/december-2025-update",
    needs_review: true,
    review_note: "The original embedded YouTube clips and photographs that could not be extracted automatically — re-add them from the Wix page (see media manifest).",
  },
  {
    slug: "nwcc-newsletter-november-2025",
    legacy_slugs: ["nwcc-newsletter---november-2025", "newsletter-nov-2025"],
    title: "NWCC Newsletter – November 2025",
    published_on: "2025-11-02",
    category: "organization-updates",
    summary: "Community Concert Series launch, outreach team update, financial update and receipts, and an open invitation to new musicians.",
    body: `**Northwest Collaborative Chamber Newsletter**

Time flies, and it is already the end of October. I hope all NWCC families are healthy and happy. We have several important announcements in this newsletter.

## 1. Upcoming performances

We are thrilled to announce the start of our Community Concert Series! Thank you all for your continued dedication and musicianship.

**November 15 (Saturday), 4 pm — Performance at Aegis Living Bellevue**
148 102nd Ave SE, Bellevue, WA 98004. Please arrive by 3:30 pm for setup and tuning. Dress code: black and white formal attire. Bring your music and music stand. This is our first official community concert of the 2025–26 season. Students will earn 3 service hours. We are delighted to return to this venue after last summer's wonderful concert — they invited us back with great excitement!

**November 22 (Saturday), 6:30 pm — Rehearsal at Our Lady of Fatima**
3218 West Barrett St., Seattle, WA 98199. Please arrive by 6:15 pm for tuning. This rehearsal is in preparation for our December performance. Due to the Thanksgiving holiday, rehearsal will be held on-site on the 22nd. Students will earn 3 service hours. We're happy to collaborate again with Our Lady of Fatima, who hosted us for the Easter concert last season.

**December 4 (Thursday), 7 pm — Performance at Our Lady of Fatima**
3218 West Barrett St., Seattle, WA 98199. Please arrive by 5:30 pm for the dress rehearsal. Dress code: black and white formal attire. Bring your music and music stand. This is a collaborative fundraising concert with Our Lady of Fatima Parish. Students will earn 5 service hours.

No regular practice on December 6 (Saturday) as we performed at Our Lady of Fatima on the 4th. No music lessons on November 15, November 22 and December 6 as we are not meeting at our regular practice location.

## 2. Community outreach

The NWCC Outreach Team (four students and our Education Director) has been diligently connecting with various community organizations to arrange our community concerts and fundraising events. Applause to our NWCC students for their leadership and dedication in sharing their talents with the community!

## 3. Financial update

The new NWCC bank account is now fully set up! We transitioned to the new account due to a security issue, and all checks and annual donations have been successfully deposited.

Donation receipts will be sent by mid-November. If you have not received your receipt by November 22, please contact us at northwestcc.hyun@gmail.com.

A new QR code that works with the new NWCC account was shared with families for the 2025–26 annual donation. (The current QR code is on the [Donate page](/donate) once verified by our treasurer.)

## 4. Open to new musicians

NWCC is always welcoming new young musicians who wish to share their talent and serve the community through music. If you have friends and classmates who might be interested, please invite them to join our NWCC chamber practice and performances!

**Contact:** Jeongwon Hyun, Vice-President of NorthWest Collaborative Chamber and Director of Education — northwestcc.hyun@gmail.com`,
    image_url: null,
    image_alt: null,
    featured: false,
    links: [
      { label: "Aegis Living concert, Nov 15 2025", url: "/performances/aegis-living-concert-2025-11-15" },
      { label: "Fatima collaborative concert, Dec 4 2025", url: "/performances/fatima-collaborative-concert-2025-12-04" },
    ],
    event_slug: null,
    status: "archived",
    is_newsletter: true,
    legacy_url: "https://www.northwest-cc.org/newsletter-nov-2025",
    needs_review: true,
    review_note:
      "Redacted: a personal mobile number for the Education Director, and four students' first names on the Outreach Team. The original QR image (new bank account) was NOT migrated — treasurer must verify it. The legacy site served this letter at two URLs (/newsletter-nov-2025 and /announcements/nwcc-newsletter---november-2025); both now redirect here. The legacy newsletter also said 'Ages Living Bellevue' (typo for Aegis).",
  },
  {
    slug: "chamber-choir-update",
    legacy_slugs: ["join-nwcc-–-chamber-&-choir!-", "join-nwcc-chamber-choir", "about-4"],
    title: "Chamber & Choir Update (2025–26 Recruitment)",
    published_on: "2025-11-01",
    category: "registration",
    summary: "The 2025–26 Chamber & Choir recruitment notice — kept for the record. See Programs and Join for current information.",
    body: `> **Archive notice:** this is the 2025–26 recruitment notice. For the current season, see [Programs](/programs) and [Join NWCC](/join).

**Join NWCC — Chamber & Choir!**

Northwest Collaborative Center (NWCC) is a non-profit organization in the Seattle area, bringing together students passionate about music and education through meaningful volunteer opportunities. We were recruiting members for the 2025–2026 season.

## Chamber & Choir opportunities

- **Chamber:** open to middle and high school students playing violin, viola, or cello.
- **Choir:** open to choir enthusiasts from 5th grade to high school.

## Program details (2025–26)

- Practice time: Saturdays, 5:00–7:00 PM
- Location: Kirkland Covenant Church
- Annual donation: $500
- First meeting: September 6, 2025

## Why join NWCC?

- Serve your community through music
- Develop leadership skills
- Earn volunteer hours (at the time: and qualify for the Presidential Volunteer Service Award — see [Volunteer recognition](/service) for the current status)
- Be part of a passionate, supportive, and inspiring musical community

Contact: admin@northwest-cc.org · northwestcc.hyun@gmail.com

*The original page invited families to scan a QR code for the 2025–26 application form; that form is superseded.*`,
    image_url: null,
    image_alt: null,
    featured: false,
    links: [
      { label: "Programs", url: "/programs" },
      { label: "Join NWCC", url: "/join" },
    ],
    event_slug: null,
    status: "archived",
    is_newsletter: false,
    legacy_url: "https://www.northwest-cc.org/about-4",
    needs_review: true,
    review_note:
      "Served on the legacy site at /about-4 ('Chamber and Choir Update') and as an announcement. The $500 annual donation, September 6, 2025 start and PVSA eligibility are 2025–26 information and must NOT be shown as current. The 2025–26 application QR image was not migrated.",
  },
  {
    slug: "thank-you-final-nwcc-meeting-invitation",
    legacy_slugs: ["thank-you-&-final-nwcc-meeting-invitation"],
    title: "Thank You & Final NWCC Meeting Invitation",
    published_on: "2025-06-13",
    category: "fundraising",
    summary: "Final meeting of the 2024–25 season, $611 raised for Cocoon House at the final concert, and a new NWCC YouTube channel.",
    body: `Dear NWCC Families,

We will have the NWCC final meeting at 5–6 pm this Saturday (6/14/25). It will be a grand closing meeting with all chamber, choir, and enrichment program groups together — so no separate hours for the programs, and no practice! Come and see what we've accomplished and how many service hours you've earned. It will be a time for recognition, reflection, and celebration.

Thank you for making our final concert such a memorable success! Thanks to your generosity, **we raised $611 during the event**. We will keep the donation period open for two more weeks. Any contributions marked "Summer Gift," "Cocoon House," or "NWCC Final Concert" will be added to our final donation total for Cocoon House. Checks can be made out to Northwest Collaborative Center.

Special thanks to a parent volunteer who beautifully captured the concert through photos and video. The family has launched an NWCC YouTube channel where you can relive our performances and share them with friends and family: [NWCC on YouTube](https://youtu.be/OuAMlz4Emrc). Please visit the channel, click "Like," and help us grow our audience and impact!

We are excited to welcome Christina Cuenca from Cocoon House, who will share more about their mission and how our students can begin building relationships with social organizations that support youth in need. NWCC students will also take a commemorative photo with Christina to mark this special collaboration.

Parents are warmly invited to stay and celebrate with us. During this gathering, we will also present a few awards to recognize students who have shown outstanding dedication this season.

Thank you again for walking with us on this meaningful journey. Your support has made all the difference.

With gratitude,
Jeongwon
Northwest Collaborative Center`,
    image_url: null,
    image_alt: null,
    featured: false,
    links: [{ label: "Final concert 2024–25", url: "/performances/final-concert-2025-06-07" }],
    event_slug: "final-concert-2025-06-07",
    status: "archived",
    is_newsletter: false,
    legacy_url: "https://www.northwest-cc.org/announcements/thank-you-%26-final-nwcc-meeting-invitation",
    needs_review: false,
    review_note: "Redacted: two students' names and a parent's name in the thank-you.",
  },
  {
    slug: "nwcc-june-updates",
    legacy_slugs: ["nwcc-june-updates!", "nwcc-june-updates"],
    title: "NWCC June Updates",
    published_on: "2025-05-31",
    category: "organization-updates",
    summary: "Final concert details, the final meeting, and the national suspension of the Presidential Volunteer Service Award with alternatives for recognizing service.",
    body: `Dear NWCC Families,

We are officially in June — rain or shine! It's hard to believe we've reached the final month of the 2024–25 season. Thank you for supporting your children's participation in the Northwest Collaborative Chamber and Choir, where they have grown not only in their musical talents but also in their service to the community.

## Final concert information

- **Date:** Saturday, June 7
- **Time:** 6:00 PM (families and friends arrive); performer call time 3:30 PM
- **Dress code:** Black and white concert attire
- **Location:** Kirkland Covenant Church (the Korean church), 14220 Juanita Woodinville Way NE, Kirkland, WA 98034

Dinner will be served for all student performers before the concert. We welcome and appreciate any parent help or food donations to support this effort.

## Final NWCC meeting — last day of the season

Saturday, June 14: we will celebrate the end of the year and share the total number of service hours earned by our students.

## Important update: President's Volunteer Service Award (PVSA)

As an officially certified organization under both state and federal standards, NWCC has proudly conferred the President's Volunteer Service Award to our students. However, due to a recent decision by AmeriCorps, the PVSA program has been temporarily suspended as of May 27, 2025. At that time, all award issuance — including certificates and medals — was halted nationwide for all certified organizations. More details: [presidentialserviceawards.gov](https://presidentialserviceawards.gov).

This is part of a broader federal review of educational and volunteer service programs. There was no official timeline for when or how the PVSA would resume, though AmeriCorps would notify organizations directly if reinstated.

In the meantime, NWCC prepared meaningful alternatives to ensure students' service continues to be recognized:

- **NWCC Volunteer Service Certificate** — an official certificate with total hours, service details, and dates, to support college applications, school records, and scholarship portfolios.
- **Possibility of retroactive PVSA recognition** — in the past, PVSA accepted retroactive applications for up to 12–24 months. NWCC will help families keep accurate service records so it can apply promptly if the program resumes.
- **Continue serving with passion and purpose.**

With warmest regards,
Jeongwon Hyun, Director of Education
Northwest Collaborative Center`,
    image_url: null,
    image_alt: null,
    featured: false,
    links: [
      { label: "Volunteer recognition", url: "/service" },
      { label: "PVSA program site", url: "https://presidentialserviceawards.gov" },
    ],
    event_slug: "final-concert-2025-06-07",
    status: "archived",
    is_newsletter: false,
    legacy_url: "https://www.northwest-cc.org/announcements/nwcc-june-updates!",
    needs_review: false,
    review_note: null,
  },
  {
    slug: "the-final-concert",
    legacy_slugs: ["the-final-concert!!!", "the-final-concert"],
    title: "The Final Concert",
    published_on: "2025-05-17",
    category: "fundraising",
    summary: "The 2024–25 final fundraising concert at Kirkland Central Church, supporting Cocoon House.",
    body: `**Final Concert** at Kirkland Central Church

- Concert at 6 pm
- Student arrival for rehearsal: 3:30 pm
- Dress code: white & black
- Fundraising concert supporting [Cocoon House](https://www.cocoonhouse.org/snococonnect)

Thank you!`,
    image_url: null,
    image_alt: null,
    featured: false,
    links: [{ label: "Cocoon House", url: "https://www.cocoonhouse.org/snococonnect" }],
    event_slug: "final-concert-2025-06-07",
    status: "archived",
    is_newsletter: false,
    legacy_url: "https://www.northwest-cc.org/announcements/the-final-concert!!!",
    needs_review: false,
    review_note: null,
  },
  {
    slug: "spring-updates",
    legacy_slugs: ["spring-updates!!!!", "spring-updates"],
    title: "Spring Updates",
    published_on: "2025-04-26",
    category: "organization-updates",
    summary: "Easter Mass at Our Lady of Fatima, spring break, the May 4 community concert at Kirkland Central Church, and plans for next year.",
    body: `Dear NWCC Family,

Seattle's spring is quite versatile — rainy, haily, thundery, windy, sunny, then back to rain again! Let's embrace this colorful season together.

## Easter Mass at Our Lady of Fatima

Thank you to everyone who reached out about the Easter Mass concert at Our Lady of Fatima. We had six students participate in this special collaboration, and we were excited to see them work with other musicians for a shared cause. We'll be sharing photos and videos of their performance soon!

## Upcoming events & important updates

1. **Spring break (April 5 & 12, 2025):** no chamber, choir, enrichment programs or music lessons; we return April 19 when all programs resume as usual.
2. **Updated schedule for April 19:** since we'll be attending the Easter Mass at Our Lady of Fatima, NWCC practice will end early at 6:00 PM. No music lessons or sectionals that day. Regular scheduling resumes April 26.
3. **Community concert at Kirkland Central Church (May 4, 2025):** NWCC's Chamber and Choir have been invited to perform at Kirkland Central Church, where we regularly hold practice. We will perform three pieces during the Sunday service, after which the church community will provide a warm meal. Arrival: 10:30 AM (Education Hall); service begins 11:00 AM; dress code: black & white, formal attire.
4. **Future plans:** in May, a community concert at a nursing home (if you know a facility that would welcome NWCC, let us know!). In June, our final fundraising concert is in the works — we're considering an outdoor venue or a concert hall. For 2025–26, NWCC has already received invitations to perform at various community events, including the [WABA Korea 2025 Expo](https://kaccwa.org/waba-expo/).
5. **Celebrating achievements:** we are incredibly proud of our NWCC musicians who have won competitions or been accepted into universities! Congratulations!

## Continuing our mission

Together, we remain committed to Bringing Music and Education to All. Thank you for being part of NWCC — we appreciate your dedication and support!

Best regards,
Jeongwon Hyun
Northwest Collaborative Center`,
    image_url: null,
    image_alt: null,
    featured: false,
    links: [
      { label: "Kirkland Central Church concert", url: "/performances/kirkland-central-church-concert-2025-05-04" },
      { label: "WABA Expo", url: "https://kaccwa.org/waba-expo/" },
    ],
    event_slug: "kirkland-central-church-concert-2025-05-04",
    status: "archived",
    is_newsletter: false,
    legacy_url: "https://www.northwest-cc.org/announcements/spring-updates!!!!",
    needs_review: false,
    review_note: "The original linked a sign-up form for the May 4 concert; that form is no longer relevant and was not carried over.",
  },
  {
    slug: "spring-break-collaborative-concert-and-more",
    legacy_slugs: ["nwcc-spring-updates-–-spring-break,-collaborative-concert-&-more", "nwcc-spring-updates-spring-break-collaborative-concert-more"],
    title: "Spring Break, Collaborative Concert and More",
    published_on: "2025-03-28",
    category: "organization-updates",
    summary: "Spring break dates, the Easter Mass collaboration, plans for a community concert and final fundraiser, donation receipts, and enrichment program openings.",
    body: `Dear NWCC Family,

Spring has arrived, bringing cherry blossoms and tulips — even in the chilly weather! We have a few important announcements to share with you.

## 1. Spring break (April 5 & 12, 2025)

We will observe spring break on April 5 and 12. During these two weeks there will be no chamber, choir, enrichment programs, or music lessons. Enjoy a restful break; we'll see you back on April 19.

## 2. Collaborative concert (Chamber) — April 19 & 20, 2025

Music Director Sung Lee has invited NWCC musicians to collaborate on a special performance for the Easter Mass at Our Lady of Fatima. Students who participate will earn extra service hours.

- April 19 (Saturday), 6:30–10:00 PM
- April 20 (Sunday), 8:00–10:00 AM

Interested students will travel to Our Lady of Fatima with Mr. Chung after our regular NWCC practice.

## 3. Future plans

- **May:** a community concert at a nursing home. If you know a facility that would welcome an NWCC performance, please reach out!
- **June:** our final NWCC fundraising concert is in the works — we are considering an outdoor venue or a concert hall.

## 4. Tax receipt for donations

If you need a receipt for your donation, please send us the student's name, the parent's name (taxpayer), home address and email address. We will email your receipt for your generous donation, which may qualify for tax benefits.

## 5. Enrichment program openings

We currently offer five enrichment groups: Middle Math, Elementary Math, Creative Writing (openings available), Book Club (openings available) and Spanish (openings available). If interested, please contact the Director of the Enrichment Program, or Jeongwon (Education Director) at northwestcc.hyun@gmail.com.

## Celebrating achievements

We are proud of our NWCC musicians who have won competitions or been accepted into universities. Congratulations! Thank you for sharing your successes — they inspire our community.

Together, we continue our mission: Bringing Music and Education to All.

Best regards,
Jeongwon Hyun
Northwest Collaborative Center`,
    image_url: null,
    image_alt: null,
    featured: false,
    links: [{ label: "Academic enrichment", url: "/programs/enrichment" }],
    event_slug: "easter-mass-our-lady-of-fatima-2025-04-19",
    status: "archived",
    is_newsletter: false,
    legacy_url: "https://www.northwest-cc.org/announcements/nwcc-spring-updates-%E2%80%93-spring-break%2C-collaborative-concert-%26-more",
    needs_review: false,
    review_note: "Redacted: a personal email address for the Enrichment Director.",
  },
];
