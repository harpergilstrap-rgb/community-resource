# Common Ground: Design and Evaluation Report

## Planning and design

### Problem, audience, and project scope

Common Ground addresses the 2026–2027 FBLA Web Design community-resource topic: helping people move from a local need to a trustworthy organization, event, or next step. The primary audience is Cartersville-area residents and families seeking services, recreation, events, or volunteer opportunities. Secondary audiences are residents looking for public leadership information and Cartersville High students exploring the local volunteer-event demo.

The goal is to shorten the path from a local need to a trustworthy next step without presenting Common Ground as the service provider. Listings link to the responsible organization and flag uncertain or unpublished event details. Visitors are asked to confirm changing information with the host. The site does not guarantee third-party service availability, collect school credentials, or publish student demo submissions.

The audience and task model is a planning hypothesis based on the topic and source review. This report contains no resident interviews, surveys, usability results, or production analytics. Validate these assumptions with community members before treating them as established needs.

### Information architecture and task flows

The three-page structure separates related tasks while retaining a shared brand, header, navigation, and footer:

- **Home:** find a local resource; browse current organizer links and the community calendar; find volunteer listings; send a coordinator message.
- **Clubs & Teams:** browse eight local group listings, filter by category, save favorites, and follow published dates.
- **Mayor:** read a sourced public-service summary and follow official links for current information and contact details.

The intended task flow is need → relevant listing or date → official host details. The home page prioritizes the resource directory and calendar, keeps 211 visible, and distinguishes dated events from live organizer searches. The Mayor and Clubs pages separate public information from participation tasks and link summaries to official sources.

### Planning-to-implementation traceability

| User need / requirement | Interface and implementation response | Verification evidence and limit |
| --- | --- | --- |
| Find a local starting point | Home directory cards link to community resources and identify source organizations. | Static-link and deployment-path checks; no measured resident task-completion study |
| Find a date and take a next step | Published event feed, date selection, category/My clubs filters, bookmarks, organizer detail links, and federal holidays. | Calendar/date/filter/holiday flows covered by Node tests; no rendered browser or user study |
| Explore clubs and volunteer options | Eight source-linked club listings, category/favorite filters, event links, and volunteer directory pages. | Club filters, favorites, feed rendering, and descriptions covered by tests; source schedules still require manual checking |
| Submit a volunteer idea | Clearly labeled browser-only school demo with date, location, description, duplicate-title, and RSVP-link validation. | Validation and local-state behavior tested; submissions are not sent or published |
| Contact the coordinator | Supabase message form, password sign-in, coordinator inbox, and `new`/`read`/`resolved` status controls. | Mocked Supabase tests cover field mapping, Auth, row-ID updates, and error paths; deployed RLS remains unverified |
| Use the site with access preferences or Spanish | Persistent text-size, contrast, link-decoration, and motion controls; selected Spanish/other dictionary translations. | Preference persistence and translation dictionaries tested; full keyboard, screen-reader, and human translation reviews remain |

### Design rationale and constraints

Manrope headings and DM Sans interface text establish typographic hierarchy. Deep green marks primary actions, lime highlights selected states, and pale blue-green separates event planning from the directory. Reusable cards present individual resources, events, clubs, and volunteer listings. Shared spacing and control styles keep pages consistent. Local photographs establish place but are illustrative; they do not verify service locations.

Responsive breakpoints reflow resource, event, club, and volunteer layouts. The calendar keeps seven keyboard-operable day buttons per week while the surrounding layout stacks on narrower screens. The design includes visible focus, semantic landmarks, accessible names, live status messages, and reduced-motion preferences. These features do not establish full WCAG conformance or compatibility with every device.

## Content and source decisions

The event feed in `public/community-events.json` is maintained manually, not synchronized with organizer calendars. The home page hides past featured events; the calendar retains them as historical references. Updating dates requires checking the source and redeploying the site.

City meeting entries link to individual City of Cartersville event pages and advise visitors to confirm venues. On November 18, 2026, the City pages for the [November 10 Planning Commission](https://www.cartersvillega.gov/Calendar.aspx?EID=847), [November 12 Board of Zoning Appeals](https://www.cartersvillega.gov/Calendar.aspx?EID=849), [November 17 Historic Preservation Commission](https://www.cartersvillega.gov/Calendar.aspx?EID=805), and [November 19 City Council](https://www.cartersvillega.gov/Calendar.aspx?EID=792) listed their dates, times, and the third floor of City Hall. Those dates have passed and remain as historical references. Event details can change.

The calendar generates U.S. federal holidays by year, including observed weekdays when a holiday falls on a weekend, using the [U.S. Office of Personnel Management schedule](https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/). OPM uses the statutory name Columbus Day; the site uses Indigenous Peoples' Day and notes that employer closures vary. The City calendar links to additional downtown events, office closures, and local listings.

The site links to ACTIVE's Cartersville running directory for races and to the City's Downtown Community Events calendar for parades and festivals. These are discovery sources, not dated event records. No unpublished dates, times, venues, or registration details are invented.

The volunteer section links to [Cartersville Parks & Recreation's Pine Mountain page](https://www.cartersvillega.gov/300/Volunteer-Opportunities) and location-filtered searches for Rome and Emerson. Search results may include nearby towns; visitors should confirm each host's address and travel distance.

The Mayor page summarizes the [City's profile of Matt Santini](https://www.cartersvillega.gov/286/Mayor), including his tenure, education, professional background, public-service roles, official email, and office and mailing addresses. It omits unrelated family details and does not invent a direct phone number.

The Clubs & Teams page has eight sports, community, and school-volunteer listings. An automated test checks that each English description contains exactly 50 words. Primary sources include the City's [basketball](https://www.cartersvillega.gov/303/Basketball-2026), [baseball](https://www.cartersvillega.gov/305/Boys-Baseball-2026), [softball](https://www.cartersvillega.gov/308/Girls-Softball-2026), and [adult programs](https://www.cartersvillega.gov/200/Adult-Programs) pages and individual club sites. The November 2026 basketball evaluations have passed. The City lists picture day for December 5, 2026, at Maurice Heard Gym; its schedule is not yet published. Other listed 2026 signup periods have closed. Future dates are not guessed, and search results and student-demo submissions are not independently verified.

## Asset and rights documentation

Seven stock photographs were replaced with Cartersville images from Wikimedia Commons. Their file pages credit the creators and state a [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) release; those statements were checked on November 19, 2026. Resized thumbnails are stored locally and may be cropped. Photos are illustrative, not proof of a service location.

| Placement | Original file and creator | Rights |
| --- | --- | --- |
| Hero | [Downtown Main Street, 2017](https://commons.wikimedia.org/wiki/File:Downtown_Main_Street_Cartersville,_Feb_2017.jpg), Thomson200 | CC0 1.0 |
| Parks card | [Dellinger Park, 2018](https://commons.wikimedia.org/wiki/File:Dellinger_Park,_Cartersville_GA_April_2018_1.jpg), Thomson200 | CC0 1.0 |
| Events card | [Downtown from Pine Mountain, 2015](https://commons.wikimedia.org/wiki/File:Downtown_Cartersville_viewed_from_Pine_Mountain,_April_2015.jpg), Thomson200 | CC0 1.0 |
| City services card | [Cartersville City Hall, 2015](https://commons.wikimedia.org/wiki/File:Cartersville_Georgia_City_Hall_2015.jpg), Thomson200 | CC0 1.0 |
| Community support card | [Cartersville Public Library, 2017](https://commons.wikimedia.org/wiki/File:Cartersville_Public_Library,_Cartersville,_GA_Dec_2017.jpg), Thomson200 | CC0 1.0 |
| Activities card | [Dellinger Park pavilion, 2018](https://commons.wikimedia.org/wiki/File:Dellinger_Park,_Cartersville_GA_April_2018_2.jpg), Thomson200 | CC0 1.0 |
| Facility reservations card | [Dellinger Park pavilion, 2023](https://commons.wikimedia.org/wiki/File:Dellinger_Park_pavillion.jpg), Clifflandis | CC0 1.0 |

The Mayor page links to the official portrait instead of embedding it. The City's [copyright notice](https://www.cartersvillega.gov/copyright) reserves rights to its site content; linking does not grant image-reuse permission. Site summaries are original wording based on cited sources.

The site loads [DM Sans](https://github.com/google/fonts/blob/main/ofl/dmsans/OFL.txt) and [Manrope](https://github.com/google/fonts/blob/main/ofl/manrope/OFL.txt) from Google Fonts; both use the SIL Open Font License 1.1. The Common Ground letter mark is original CSS artwork. Third-party names identify their respective services and do not imply endorsement or grant rights to reproduce their logos or content.

## Interaction and accessibility

- **Community calendar:** navigate months, select dates, filter categories or My clubs, bookmark events, open host details, and RSVP locally. Published events load from `public/community-events.json`; federal holidays are generated in JavaScript. Bookmarks, favorites, and RSVP counts stay in the visitor's browser and are not shared across devices.
- **Club discovery:** filter eight source-linked listings by sport, community, volunteering, or favorites. Favorite club events appear in the My clubs calendar filter.
- **Student volunteer demo:** a browser-only simulation, not school authentication or a public submission service. It collects no school credentials and stores demo events only on the current device. Client-side checks validate dates, locations, descriptions, RSVP hosts, and duplicate titles; they are not a server-side security or moderation boundary.
- **Private messages:** the form maps `name` to `sender_name` and `email` to `sender_email`, then inserts those fields and `message` into Supabase. Coordinators sign in with Supabase Auth. The inbox reads the existing schema and updates the selected row by `id` using `new`, `read`, or `resolved` status values. RLS controls access. Sender threads, coordinator replies, and email notifications are not implemented.
- **Accessibility preferences:** the shared utility bar saves larger-text, high-contrast, underline-link, and reduced-motion settings. Semantic landmarks, skip links, visible focus, labeled controls, live regions, `aria-pressed`/`aria-expanded`, Escape-dismissable menus, image alt text, and keyboard-operable controls support access across pages.
- **Language selection:** hand-authored Spanish, French, and German dictionaries translate selected interface text, the Mayor biography, and club descriptions. This is partial translation, not automatic full-page translation. Private message content and identifiers are excluded. The selected language is stored in browser storage.

The Supabase Project URL and publishable key in `public/supabase-config.js` are public browser configuration; no service-role key is included. Client validation improves feedback but can be bypassed. Enforce column access, input limits, anonymous insert-only access, and coordinator authorization with database grants, constraints, and RLS. Anonymous inserts can attract spam; add CAPTCHA or trusted rate limiting if operational needs require it.

Styles target at least 12px for visible supporting text, labels, and controls. Representative WCAG contrast calculations are 12.45:1 for primary text on the page background, 5.92:1 for muted text on that background, 5.49:1 for coral on paper, 5.10:1 for coral on blue, 8.82:1 for dark green on lime, and 7.76:1 for white on green. The dark outer focus ring measures 11.15:1 against the page background. These token-pair calculations are not a rendered-page or full WCAG audit.

## Development and technical decisions

| Decision | Implementation | Rationale and trade-off |
| --- | --- | --- |
| Static deployment | GitHub Actions publishes `public/`; assets and internal links use project-relative paths. `public/community-events.json` is the published event feed. | Keeps the main site deployable to GitHub Pages without a custom application server. Event data must be updated and redeployed manually. |
| Client-side interactions | Vanilla JavaScript renders the calendar, club listings, navigation, and featured events. `localStorage` stores browser-specific preferences, favorites, bookmarks, demo events, and RSVP counts. | Avoids an application backend for public-site interactions; local state is not cross-device, shared, or a public submission. |
| Hosted messaging | Supabase JS v2.119.2 is loaded from jsDelivr. Supabase Auth handles coordinator sessions; the Supabase Data API handles inserts, selects, and status updates. | Makes messaging compatible with static hosting. The public publishable key is intended for browser use; the service-role key is never used. RLS is the actual authorization boundary. |
| Supabase data contract | `private_messages` uses `id`, `sender_name`, `sender_email`, `message`, `status`, and `created_at`. The form maps `name` → `sender_name` and `email` → `sender_email`; coordinator status changes update the selected row by `id` and use `new`, `read`, or `resolved`. | Matches the existing schema without database changes. Inbox access still depends on the deployed project's RLS grants and policies. |
| Visual system | Manrope headings, DM Sans interface text, shared color/spacing tokens, and a common responsive subpage stylesheet. | Supports consistent hierarchy and interaction patterns across the Home, Mayor, and Clubs pages. |

The local Node preview serves static files and the event feed, and its Content Security Policy allows the Supabase CDN and project endpoints. It no longer reads or writes `data/private-messages.json` and has no message-specific API routes. The home page defines breakpoints at 850px, 650px, 390px, and 360px; the subpages share breakpoints at 850px and 650px with additional narrow-screen refinements. These CSS rules describe the intended responsive behavior; they are not a substitute for real-browser/device verification.

The documented development process has five stages:

1. Define the topic, audiences, tasks, and scope.
2. Verify local content against primary sources and document asset rights.
3. Organize page roles, navigation, and user flows.
4. Build the shared visual system, accessible interactions, static event feed, and Supabase messaging integration.
5. Run feature-regression and static-hosting tests.

This sequence summarizes the project artifacts. It does not claim Agile ceremonies, stakeholder sign-off, or user-tested iterations.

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
- **Browser and accessibility:** manual keyboard checks confirmed visible Tab focus, Enter activation of navigation links, Escape closing the accessibility menu, arrow-key and Enter operation of the language selector and page translation, and keyboard use of the message form. No screen-reader test, automated accessibility scan, cross-browser test, or real-device validation is recorded.
- **Usability and analytics:** no resident interview, participant usability, production analytics, or real-user Core Web Vitals results are documented here. User research and telemetry remain future evaluation work.
- **Content freshness:** `public/community-events.json` is manually maintained and is not synchronized with organizer calendars; event links and schedules may change.
- A prior point-in-time check returned HTTP 200 or 206 for 41 external content URLs. That check does not guarantee future availability and did not verify Supabase authorization or delivery from the deployed GitHub Pages site.

## Success indicators

These are proposed acceptance targets, not measured results. Current evidence appears in the final column; no participant study or production metric is reported.

| Indicator | Proposed target | Definition and measurement method | Current evidence |
| --- | --- | --- | --- |
| Resource discovery task completion | At least 4 of 5 participants find a relevant resource and open its source page within 60 seconds | Planned moderated task test; completion rate = successful tasks ÷ attempted tasks | Not measured |
| Calendar task completion | At least 4 of 5 participants find a published event and open host details within 60 seconds | Planned moderated task test; record completion and time-on-task | Not measured |
| Responsive compatibility | No horizontal overflow at 320px, 390px, 768px, and 1440px | Browser viewport tests on mobile, tablet, and desktop layouts | CSS breakpoints exist; browser measurements pending |
| Keyboard/accessibility operation | All primary navigation, calendar, filter, form, and coordinator-inbox flows can be completed using a keyboard | Manual keyboard test; supplement with automated WCAG checks and screen-reader review | Visible focus, navigation links, accessibility-menu dismissal, language selection/translation, and message-form keyboard use were manually tested; screen-reader and automated audits remain pending |
| Supabase authorization | Anonymous users cannot read/update messages; only RLS-approved coordinators can read/update status | Test the deployed project with anonymous, unapproved, and approved accounts; verify database responses | Mocked permission/error paths pass; live RLS test pending |
| Client-side functional regression | All repository tests pass; no uncaught errors in supported browser flows | `node --test` for code regressions, then browser console/page-error checks | 21/21 Node tests passed; browser runtime check pending |
| Core Web Vitals | At the 75th percentile: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 | Collect field data after deployment or run repeatable lab measurements; report p75 separately | Not measured; no production telemetry configured |
| Translation coverage | Selected interface text and documented content remain understandable in Spanish, French, and German | Per-language review of translated strings and dynamic content | Dictionary behavior is covered by tests; human translation review pending |

## Local run

```sh
node server.js
```

Open `http://localhost:4173`. The browser UI uses the same static feed and browser-only state as GitHub Pages. Configure `public/supabase-config.js` and the Supabase table/Auth/RLS setup before testing private messaging. Legacy records in the ignored `data/private-messages.json` are not automatically migrated or imported.
