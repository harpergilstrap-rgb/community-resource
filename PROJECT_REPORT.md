# Common Ground: Design and Evaluation Report

## Planning and design

### Problem, audience, and project scope

Common Ground addresses the 2026–2027 FBLA Web Design community-resource topic: helping people move from a local need to a trustworthy organization, event, or next step. The primary audience is Cartersville-area residents and families seeking services, recreation, events, or volunteer opportunities. Secondary audiences are residents looking for public leadership information and Cartersville High students exploring the local volunteer-event demo.

The design objective is to reduce search friction without presenting Common Ground as the service provider or source of record. The site aggregates concise starting points and links to the responsible organization, identifies uncertain or unpublished event details, and asks visitors to verify changing information with the host. The site does not promise that third-party services are available, collect student credentials, or publish student demo submissions.

The audience and task model is a planning hypothesis based on the project topic and source review. No resident interview, survey, moderated usability, or production-analytics results are documented here; these assumptions still need validation with community members.

### Information architecture and task flows

The three-page structure separates related tasks while retaining a shared brand, header, navigation, and footer:

- **Home:** find a local resource; browse current organizer links and the community calendar; find volunteer listings; send a coordinator message.
- **Clubs & Teams:** browse eight local group listings, filter by category, save favorites, and follow published dates.
- **Mayor:** read a sourced public-service summary and follow official links for current information and contact details.

The intended task flow is need → relevant listing or date → official host details. The home page puts the resource directory and calendar near the top-level navigation, keeps 211 visible for referral needs, and distinguishes dated events from live organizer search pages. The Mayor and Clubs pages keep public-information and participation content separate so visitors do not confuse editorial summaries with official records.

### Design rationale and constraints

The visual hierarchy uses Manrope for headings and DM Sans for interface text. Deep green identifies primary actions, lime highlights selected or high-priority states, and a pale blue-green surface distinguishes event planning from the directory. Reusable cards are reserved for individual resources, events, clubs, and volunteer listings; shared spacing and control styles reduce page-to-page variation. The local photographs establish place, but are explicitly illustrative and do not verify a service location.

Responsive CSS reflows resource, event, club, and volunteer layouts at defined breakpoints. The calendar retains seven keyboard-operable day buttons per week while its surrounding layout stacks at narrower widths. Keyboard focus, semantic landmarks, accessible names, live status messages, and reduced-motion preferences are included as design requirements. These are implementation decisions, not evidence of full WCAG conformance or testing on every device.

## Content and source decisions

The published event feed is maintained in `public/community-events.json`; it is not automatically synchronized with organizer calendars. The homepage filters out past featured events, while the calendar keeps historical dates for reference. Event updates therefore require a source check and a code change before deployment.

City meeting entries link to their individual City of Cartersville calendar pages and ask visitors to confirm the venue. On November 18, 2026, the City pages for the [November 10 Planning Commission](https://www.cartersvillega.gov/Calendar.aspx?EID=847), [November 12 Board of Zoning Appeals](https://www.cartersvillega.gov/Calendar.aspx?EID=849), [November 17 Historic Preservation Commission](https://www.cartersvillega.gov/Calendar.aspx?EID=805), and [November 19 City Council](https://www.cartersvillega.gov/Calendar.aspx?EID=792) listed their dates, times, and the third floor of City Hall. These dates have passed; the entries remain historical references. Event details can change.

The calendar generates U.S. federal holidays by year, including observed weekday dates when the holiday falls on a weekend, based on the [U.S. Office of Personnel Management federal holiday schedule](https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/). OPM uses the statutory name Columbus Day for the October holiday; the site uses the alternative name Indigenous Peoples' Day. An accompanying note explains that employers can set different closure schedules. The City calendar is linked for downtown events, office closures, and additional city listings.

Current 5K and running opportunities are linked to ACTIVE's Cartersville running directory; parade and festival announcements are linked to the City's Downtown Community Events calendar. These are discovery sources, not dated event records. No parade or 5K date, start time, venue, or registration was invented where an organizer had not published it.

The volunteer section links to [Cartersville Parks & Recreation's Pine Mountain volunteer page](https://www.cartersvillega.gov/300/Volunteer-Opportunities) and location-filtered volunteer searches for Rome and Emerson. The searches can include nearby towns, so visitors are asked to confirm the host address and travel distance.

The Mayor page summarizes the [City of Cartersville's published profile for Matt Santini](https://www.cartersvillega.gov/286/Mayor), including his mayoral tenure, education, professional background, cited public-service roles, official email, and office/mailing addresses. It omits unrelated family details and does not invent a direct phone number.

The Clubs & Teams page includes eight local sports, community, and school-volunteer listings. Every English description is exactly 50 words; an automated test checks this requirement. The City's [basketball](https://www.cartersvillega.gov/303/Basketball-2026), [baseball](https://www.cartersvillega.gov/305/Boys-Baseball-2026), [softball](https://www.cartersvillega.gov/308/Girls-Softball-2026), and [adult programs](https://www.cartersvillega.gov/200/Adult-Programs) pages and individual club links are the primary sources. The City's November 2026 basketball evaluations have passed. The City lists December 5, 2026 picture day at Maurice Heard Gym, with its schedule still to be released; check the official page for updates. Other 2026 signup periods shown by the City have closed; future dates are not guessed. Search directories and student demo submissions are not independently verified.

## Asset and rights documentation

Seven previously unverified stock photographs were replaced with Cartersville images from Wikimedia Commons. Each original file page identifies its creator and states that the copyright holder released it under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/); these statements were checked on November 19, 2026. Images are stored locally as resized Wikimedia thumbnails and may be cropped by the page layout. Photographs are illustrative, not confirmation of the location of a particular service.

| Placement | Original file and creator | Rights |
| --- | --- | --- |
| Hero | [Downtown Main Street, 2017](https://commons.wikimedia.org/wiki/File:Downtown_Main_Street_Cartersville,_Feb_2017.jpg), Thomson200 | CC0 1.0 |
| Parks card | [Dellinger Park, 2018](https://commons.wikimedia.org/wiki/File:Dellinger_Park,_Cartersville_GA_April_2018_1.jpg), Thomson200 | CC0 1.0 |
| Events card | [Downtown from Pine Mountain, 2015](https://commons.wikimedia.org/wiki/File:Downtown_Cartersville_viewed_from_Pine_Mountain,_April_2015.jpg), Thomson200 | CC0 1.0 |
| City services card | [Cartersville City Hall, 2015](https://commons.wikimedia.org/wiki/File:Cartersville_Georgia_City_Hall_2015.jpg), Thomson200 | CC0 1.0 |
| Community support card | [Cartersville Public Library, 2017](https://commons.wikimedia.org/wiki/File:Cartersville_Public_Library,_Cartersville,_GA_Dec_2017.jpg), Thomson200 | CC0 1.0 |
| Activities card | [Dellinger Park pavilion, 2018](https://commons.wikimedia.org/wiki/File:Dellinger_Park,_Cartersville_GA_April_2018_2.jpg), Thomson200 | CC0 1.0 |
| Facility reservations card | [Dellinger Park pavilion, 2023](https://commons.wikimedia.org/wiki/File:Dellinger_Park_pavillion.jpg), Clifflandis | CC0 1.0 |

The mayor portrait previously embedded from the City site has been replaced with a link to the official profile. The City's [copyright notice](https://www.cartersvillega.gov/copyright) reserves rights to site content; a link does not establish permission to reuse its images. The site's summaries are original wording based on cited sources.

The site loads [DM Sans](https://github.com/google/fonts/blob/main/ofl/dmsans/OFL.txt) (© The DM Sans Project Authors) and [Manrope](https://github.com/google/fonts/blob/main/ofl/manrope/OFL.txt) (© The Manrope Project Authors) from Google Fonts; both are licensed under the SIL Open Font License 1.1. The Common Ground letter mark is drawn with site CSS, not a third-party logo. Names such as Microsoft, Unsplash, Rotary, and 211 identify their respective organizations or services; their appearance does not imply affiliation or endorsement. Links to external sites do not grant rights to reproduce their content or logos.

## Interaction and accessibility

- **Community calendar:** month navigation, Today, date selection, category filters, My clubs, event bookmarks, event details, and a browser-local RSVP counter. Published dates load from `public/community-events.json`; federal holidays are generated in JavaScript. Bookmarks, favorites, and RSVP counts persist only in that browser and are not shared across visitors or devices.
- **Club discovery:** eight source-linked listings can be filtered by sports, community, volunteering, or favorites. Favorite club dates are included in the My clubs calendar filter.
- **Student volunteer demo:** this is a local-browser simulation, not school authentication or a public event-submission service. It collects no school credentials and stores submitted demo events only on the visitor's device. Client-side checks validate date/time, location, description length, RSVP host, and duplicate titles; because no server accepts the submission, these checks are not a security or moderation boundary.
- **Private messages:** the browser maps the form's name and email fields to Supabase columns `sender_name` and `sender_email`, and inserts only those fields plus `message`. The coordinator dialog signs in with Supabase Auth; the inbox selects the existing message columns and updates the row selected by `id`. Its `status` values are `new`, `read`, and `resolved`. Supabase Row Level Security (RLS), not frontend visibility, determines which authenticated coordinator may read or update rows. There are no sender threads, coordinator replies, or email notifications.
- **Accessibility preferences:** the shared utility bar offers persistent larger text, high contrast, underlined links, and reduced motion. Semantic landmarks, skip links, visible focus styles, labels, live regions, stateful `aria-pressed`/`aria-expanded` attributes, Escape-dismissable menus, image alt text, and keyboard-operable controls are used across the page family.
- **Language selection:** built-in Spanish, French, and German dictionaries translate selected interface strings, the Mayor biography, and club descriptions. This is partial, hand-authored translation, not automatic full-page translation. Private message content and identifiers are excluded from translation. The selected language is stored in browser storage.

The public Supabase Project URL and publishable key are browser-visible configuration in `public/supabase-config.js`; no service-role key is included. Client validation improves form feedback but can be bypassed. The database must enforce column access, length constraints, anonymous insert-only access, and coordinator authorization with its existing grants and RLS policies. Public anonymous inserts can attract spam; consider a CAPTCHA or trusted rate-limited endpoint if operational experience shows abuse.

Visible supporting text, labels, and controls use a 12px minimum, with display text larger. Representative WCAG contrast ratios calculated from the current interface colors are 12.45:1 for primary text on the page background, 5.92:1 for muted text on that background, 5.49:1 for coral text on paper, 5.10:1 for coral on the blue section, 8.82:1 for dark green on lime, and 7.76:1 for white on green. The keyboard focus indicator includes a dark outer ring with 11.15:1 contrast against the page background. These calculations are targeted checks, not a full WCAG conformance audit.

## Development and technical decisions

| Decision | Implementation | Rationale and trade-off |
| --- | --- | --- |
| Static deployment | GitHub Actions publishes `public/`; assets and internal links use project-relative paths. `public/community-events.json` is the published event feed. | Keeps the main site deployable to GitHub Pages without a custom application server. Event data must be updated and redeployed manually. |
| Client-side interactions | Vanilla JavaScript renders the calendar, club listings, navigation, and featured events. `localStorage` stores browser-specific preferences, favorites, bookmarks, demo events, and RSVP counts. | Avoids an application backend for public-site interactions; local state is not cross-device, shared, or a public submission. |
| Hosted messaging | Supabase JS v2.119.2 is loaded from jsDelivr. Supabase Auth handles coordinator sessions; the Supabase Data API handles inserts, selects, and status updates. | Makes messaging compatible with static hosting. The public publishable key is intended for browser use; the service-role key is never used. RLS is the actual authorization boundary. |
| Supabase data contract | `private_messages` uses `id`, `sender_name`, `sender_email`, `message`, `status`, and `created_at`. The form maps `name` → `sender_name` and `email` → `sender_email`; coordinator status changes update the selected row by `id` and use `new`, `read`, or `resolved`. | Matches the existing schema without database changes. Inbox access still depends on the deployed project's RLS grants and policies. |
| Visual system | Manrope headings, DM Sans interface text, shared color/spacing tokens, and a common responsive subpage stylesheet. | Supports consistent hierarchy and interaction patterns across the Home, Mayor, and Clubs pages. |

The local Node preview serves static files and the event feed, and its Content Security Policy allows the Supabase CDN and project endpoints. It no longer reads or writes `data/private-messages.json` and has no message-specific API routes. The home page defines breakpoints at 850px, 650px, 390px, and 360px; the subpages share breakpoints at 850px and 650px with additional narrow-screen refinements. These CSS rules describe the intended responsive behavior; they are not a substitute for real-browser/device verification.

## FBLA Website Design 2026–2027 alignment

The review follows the [official Website Design guideline and rating sheet](https://connect.fbla.org/headquarters/files/High%20School%20Competitive%20Events%20Resources/Individual%20Guidelines/Presentation%20Events/Website-Design.pdf). The table maps its criteria to project evidence and verification status; it is not a predicted or awarded competition score.

| Criterion | Project evidence | Review status |
| --- | --- | --- |
| Planning and development | Defines the community problem, audiences, scope, user-task flows, information architecture, source policy, technical constraints, and design rationale. | Documented; assumptions are not validated by user research |
| Content and relevance | Local services, municipal information, events, clubs, and volunteering are linked to cited sources; dated content is maintained in a static feed. | In scope; event updates require manual source review |
| Design and user experience | Shared typography, palette, spacing, navigation, responsive CSS, labeled forms, keyboard focus, and accessibility preferences. | Implemented; actual browser/assistive-technology review remains |
| Functionality and compatibility | GitHub Pages deployment, relative project paths, localStorage-backed features, and a Supabase-powered messaging integration. | Automated simulations pass; live Supabase/RLS and multi-device browser checks remain |
| Interactivity | Calendar/date/category filters, event bookmarks, club favorites, browser-only RSVP/demo flows, language selection, Supabase messaging, coordinator sign-in, and message status actions. | Covered by Node tests with mocked browser/Supabase clients; live-service behavior not verified |
| Consistency across pages | Shared navigation/footer, type and color tokens, accessibility controls, and responsive subpage stylesheet. | Verified structurally; visual consistency still needs browser review |
| Metrics and industry language | Defines task completion, responsiveness, WCAG-oriented checks, RLS authorization, and Core Web Vitals targets. | Targets and methods documented; no user or production measurements collected |

## Verification

### Automated test evidence

The latest `node --test` run used Node.js v24.22.2 and passed **21 tests with 0 failures**. Tests use Node's test runner, `node:vm`, lightweight DOM fakes, a mocked Supabase client, and a temporary local server. They verify program logic and selected HTTP/static-hosting behavior; they do not render pages in a browser.

| Test file | Coverage |
| --- | --- |
| `test/navigation.test.js` | Home and subpage menu open/close, Escape handling, featured event loading |
| `test/calendar.test.js` | Month/date navigation, category and My clubs filters, saved events, local RSVP deduplication, student-demo validation/duplicate handling/status changes, holidays, all-day events |
| `test/clubs.test.js` | Category/favorite filters, favorite persistence, event bookmarks, project-relative links, upcoming-event rendering |
| `test/languages.test.js` | Built-in translations, saved language restore, switching back to English, private message content excluded from translation |
| `test/accessibility.test.js` | Accessibility preference toggles, persistence, reset |
| `test/private-messages.test.js` | Exact insert payload, form validation, Supabase Auth flow, inbox column selection, updates by message ID, valid status transitions, sign-out, simulated RLS denials, rejection of placeholder/secret keys |
| `test/static-hosting.test.js` | GitHub Pages artifact path, relative assets/anchors, event-feed structure, absence of frontend backend API calls, Supabase config safety |
| `test/images.test.js` | Local preview image/feed responses and CSP; legacy message API routes return 404 |

### Verification limits

- **Live Supabase:** tests use a mock client; no live insert, authentication, inbox query, or status update was run. The actual project's RLS policies, grants, status default, and approved coordinator account must be checked before release.
- **Browser and accessibility:** no browser executable was available during this review. There is no fresh viewport rendering, cross-browser test, automated accessibility scan, screen-reader test, or real-device validation recorded here.
- **Usability and analytics:** no resident interview, participant usability, production analytics, or real-user Core Web Vitals results are documented here. User research and telemetry remain future evaluation work.
- **Content freshness:** `public/community-events.json` is manually maintained and is not synchronized with organizer calendars; event links and schedules may change.
- A prior point-in-time check returned HTTP 200 or 206 for 41 external content URLs. That check does not guarantee future availability and did not verify Supabase authorization or delivery from the deployed GitHub Pages site.

## Success indicators

Every numeric value below is a **proposed acceptance target**, not an observed statistic or user result. The measurement plans have not yet been carried out unless explicitly listed under verification above.

| Indicator | Proposed target | Definition and measurement method | Current evidence |
| --- | --- | --- | --- |
| Resource discovery task completion | At least 4 of 5 planned participants find a relevant resource and open its source page within 60 seconds | Moderated task test; completion rate = successful tasks ÷ attempted tasks | Not measured |
| Calendar task completion | At least 4 of 5 planned participants find a published event and open the host details within 60 seconds | Moderated task test; record completion and time-on-task | Not measured |
| Responsive compatibility | No horizontal overflow at 320px, 390px, 768px, and 1440px | Browser viewport tests on mobile, tablet, and desktop layouts | CSS breakpoints exist; browser measurements pending |
| Keyboard/accessibility operation | All primary navigation, calendar, filter, form, and coordinator-inbox flows can be completed using a keyboard | Manual keyboard test; supplement with automated WCAG checks and screen-reader review | Preference-control logic is covered by Node tests; full audit pending |
| Supabase authorization | Anonymous users cannot read/update messages; only RLS-approved coordinators can read/update status | Test the deployed project with anonymous, unapproved, and approved accounts; verify database responses | Mocked permission/error paths pass; live RLS test pending |
| Client-side functional regression | All repository tests pass; no uncaught errors in supported browser flows | `node --test` for code regressions, then browser console/page-error checks | 21/21 Node tests passed; browser runtime check pending |
| Core Web Vitals | At the 75th percentile: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 | Collect field data after deployment or run repeatable lab measurements; report p75 separately | Not measured; no production telemetry configured |
| Translation coverage | Selected interface text and documented content remain understandable in Spanish, French, and German | Per-language review of translated strings and dynamic content | Dictionary behavior is covered by tests; human translation review pending |

## Local run

```sh
node server.js
```

Open `http://localhost:4173`. The browser UI uses the same static feed and browser-only state as GitHub Pages. Configure `public/supabase-config.js` and the Supabase table/Auth/RLS setup before testing private messaging. Legacy records in the ignored `data/private-messages.json` are not automatically migrated or imported.
