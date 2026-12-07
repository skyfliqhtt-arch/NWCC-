// Editable long-form pages (light Markdown). Edited in /admin → Pages.
import type { Page } from "../../../types";

type Seed = Omit<Page, "id">;

export const pages: Seed[] = [
  {
    slug: "about",
    title: "About NWCC",
    summary: "An all-volunteer 501(c)(3) nonprofit in Kirkland, Washington, bringing music and education to all.",
    published: true,
    needs_review: true,
    review_note:
      "Built from the legacy About Us page and announcements. No founding date or history was published, so none is claimed. Add an approved history and 'community partners' list.",
    body: `## Who we are

Northwest Collaborative Center (NWCC) is a 501(c)(3) nonprofit organization based in Kirkland, Washington, serving the surrounding regions. We are an all-volunteer organization, funded entirely by public donations.

NWCC is committed to increasing educational access for socioeconomically disadvantaged youth, primarily through music. We give these young people opportunities to engage in music and to collaborate with fellow youth musicians. By equipping our local communities with resources and tools, we aim to foster positive social change. We believe that through the power of music and education, we can cultivate stronger families and healthier communities.

## What we do

We offer weekly music instrument lessons for young people, allowing them to practice individually or as part of a chamber. Each session typically lasts one to two hours, and we emphasize the importance of sharing talents and fostering gratitude through music.

Many of our program participants go on to volunteer, helping to teach new students. Building on that success, we are expanding our offerings to include an academic aid program for underprivileged students who face barriers to learning because of financial limitations. We are developing a curriculum for core subjects to give these students academic resources and help them reach their educational goals.

## Our purpose

Our chamber is dedicated to serving the community by performing for non-profit organizations and hosting fundraising events to support local causes.

We believe music should be accessible to everyone, regardless of who you are. We provide music lessons for youth and teens — including those with and without financial needs or disabilities. Our inclusive environment allows every participant to express themselves, connect with others and contribute to musical ensembles. Through the transformative power of music, we aim to inspire personal growth, foster community involvement and enrich the lives of all children.

## Educational equity

NWCC works to improve educational equity. In 2026–27 we are returning to our original purpose — creating opportunities for more students to experience, learn and share string music together — with a special focus on making string music more accessible and inclusive for students who have had fewer opportunities to take part in traditional music programs.

## A volunteer-run, student-led community

Everyone who runs NWCC volunteers their time. Students do far more than play: they teach, organize concerts, manage the website and help decide what we do next. See [Leadership](/leadership) for our board and teams, and [Volunteer recognition](/service) for how service is tracked and honored.

## Community partners

Our concerts have been hosted by or held with: Aegis Living Bellevue, Harbor Pointe Senior Living, Our Lady of Fatima Parish and the Northwest Seattle Catholic Choir, St. Anne Catholic Church, Kirkland Central Church, and a UNICEF fundraiser in a local neighborhood. We raised funds for Cocoon House at our June 2025 final concert. Would your organization like to host us? [Invite NWCC to perform](/contact#perform).

## Recent milestones

- **June 2025:** the 2024–25 season ended with a fundraising concert for Cocoon House that raised $611.
- **2025–26:** a Community Concert Series at senior-living communities, a collaboration with the Northwest Seattle Catholic Choir, a Korean language course for STAMP preparation, and 20 students recognized for volunteer service.
- **2026–27:** expanded small-group string education, monthly community performances, and a student-led Summer Strings project planned for 2027.`,
  },
  {
    slug: "service",
    title: "Volunteer Recognition",
    summary: "How NWCC tracks, verifies and recognizes student volunteer service.",
    published: true,
    needs_review: true,
    review_note:
      "Built from the June 2025, January 2026 and September 2026 announcements. Confirm: the current recognition program and its award thresholds, whether PVSA has resumed, and the 2026–27 service-hour values (the figures below are from 2025–26 posts).",
    body: `Serving others is at the heart of NWCC. Students earn recognition for the time they give to their community through music and teaching — and NWCC keeps careful records so that recognition is credible.

## Current recognition program

For the 2025–26 season NWCC registered as a non-profit organization authorized to track and verify volunteer service hours through **National Service Honor**, a nationally recognized volunteer-recognition platform. Last season, 20 NWCC students had their service recognized through it: 3 received Gold, 5 received Silver and 12 received Bronze awards. NWCC continues to provide recognition through National Service Honor for 2026–27.

## The Presidential Volunteer Service Award (PVSA)

NWCC previously conferred the President's Volunteer Service Award. The program was **suspended nationwide on May 27, 2025** by AmeriCorps, and NWCC has not announced that it has resumed. NWCC will keep accurate service records so it can apply promptly if PVSA is reinstated. We do not promise any award that is not currently being issued.

## How service is tracked

NWCC maintains records of all student volunteer hours, including the date of service, the hours completed, and the type of service (music outreach, education, community events and so on). NWCC tracks, verifies and submits hours itself, so families and students can focus on serving.

## What counts

Regular chamber participation, community concerts, outreach activities, leadership roles, teaching and special projects all provide ways to serve. Examples published for 2025–26: weekly Saturday practice earned 2 service hours (plus an extra 20 minutes for helping set up chairs and stands), community concerts earned 3 to 5 hours, and teaching assistants in the Korean course earned 2 hours per week.

## How students take part

Join the chamber, volunteer to teach, help with outreach or join the Student Board — see [Leadership](/leadership) and [Programs](/programs). Questions about your student's hours? [Contact us](/contact).

## How students receive documentation

Award levels are based on total verified hours within a 12-month period and match the thresholds previously used for the PVSA. NWCC submits verified hours for recognition, and students receive an official certificate they can include in school records, college applications or scholarship portfolios. In 2025 NWCC also issued its own Volunteer Service Certificate listing hours, service details and dates.`,
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    summary: "What information this website collects, why, and how you can control it.",
    published: true,
    needs_review: true,
    review_note: "Plain-language draft describing what the site actually does. Have the board (and counsel, if desired) review before launch, and add the correct effective date.",
    body: `NWCC takes the privacy of the young people and families it serves seriously. This page explains what this website collects and what it does not.

## What we collect

- **Contact and performance-request forms:** your name, email, optional phone and organization, and your message. We use it only to reply.
- **Mailing list:** your email address and a record that you agreed to receive updates. You can unsubscribe at any time by emailing us.
- **Alumni profiles:** only if you choose to submit one. You give your name, university and optional details, and a private contact email so we can verify and follow up. Nothing is published until you have given explicit consent and an NWCC administrator has approved it. Only the fields you submit for publication appear on the website; your email address and consent record are never shown publicly.
- **Administrator accounts:** staff sign in with email; sessions use essential cookies only.

## What we don't do

- We do not sell or share your information.
- We do not use advertising trackers.
- We do not publish home addresses or exact locations for alumni — only a campus or metropolitan area.
- Current students and minors are not listed on the public alumni map.

## Photographs

Photographs of students are published only with appropriate permission from the student and their family. If you would like a photo removed, contact us and we will take it down promptly.

## Your choices

You can ask us to correct or remove anything you submitted, including an alumni profile, by emailing [admin@northwest-cc.org](mailto:admin@northwest-cc.org).

## Third-party services

Pages may embed or link to YouTube recordings, IMSLP (the Petrucci Music Library), Google Forms and map tiles from OpenStreetMap. Those services have their own privacy practices.`,
  },
  {
    slug: "accessibility",
    title: "Accessibility Statement",
    summary: "Our commitment to a website everyone can use, and how to tell us about a barrier.",
    published: true,
    needs_review: true,
    review_note: "States the goal and the measures built into the site. Update after a manual accessibility audit (keyboard, screen reader, zoom) and record the date.",
    body: `NWCC is committed to making music education accessible to everyone, and our website should be too. We design to **WCAG 2.2 Level AA**.

## What we've built in

- Semantic page structure, a skip link and a logical heading order.
- Everything works with a keyboard alone, with visible focus indicators.
- Text and controls are designed for strong contrast, and information is never conveyed by color alone.
- Pages reflow on phones and when text is enlarged.
- Every photograph needs descriptive alternative text before it can be published.
- All forms have visible labels, clear error messages and announced status updates.
- The alumni map has a full list view with the same information and filters.
- Animation is minimal and is switched off if your device asks for reduced motion.
- Recordings are never played automatically.
- QR codes are always accompanied by a text alternative.

## Known limitations

This site has not yet had a third-party accessibility audit. Some PDFs and recordings we link to were created by partners and may not be fully accessible. Interactive map tiles come from a third party.

## Tell us about a barrier

If something doesn't work for you, email [admin@northwest-cc.org](mailto:admin@northwest-cc.org) or call (206) 349-6421. Tell us the page and what happened, and we'll respond and fix it.`,
  },
];
