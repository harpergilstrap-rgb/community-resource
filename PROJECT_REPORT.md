# Common Ground: Design and Evaluation Report

## Planning and design

The audience is residents looking for local services, public events, recreation, or volunteer work, plus Cartersville High School students proposing school volunteer events. The main design problem is reducing the effort between “I need something” and a useful next step. The home page therefore leads with a local directory, keeps urgent referrals visible through 211, and groups the calendar and volunteer links as distinct tasks.

The site is a small page family with a shared header and footer: the home directory/calendar, a Mayor profile, and a Clubs & Teams directory. This separates public leadership information from participation tasks while keeping navigation consistent. Cards are used only for individual listings. The wide calendar changes to a stacked layout at tablet width, while its seven-column day grid remains stable and dates stay individually keyboard-operable.

The visual system pairs Manrope headings with DM Sans interface text for clear hierarchy. Deep green carries primary actions, lime marks selected or high-priority controls, and a light blue band separates event planning from the resource directory. The photographs depict Cartersville scenes but are illustrative and do not necessarily show the locations of the listed services. Motion is brief and disabled when the visitor requests reduced motion.

## Content and source decisions

City meeting entries link to their individual City of Cartersville calendar pages and ask visitors to confirm the venue. On November 18, 2026, the City pages for the [November 10 Planning Commission](https://www.cartersvillega.gov/Calendar.aspx?EID=847), [November 12 Board of Zoning Appeals](https://www.cartersvillega.gov/Calendar.aspx?EID=849), [November 17 Historic Preservation Commission](https://www.cartersvillega.gov/Calendar.aspx?EID=805), and [November 19 City Council](https://www.cartersvillega.gov/Calendar.aspx?EID=792) listed their dates, times, and the third floor of City Hall. Event details can change.

The calendar generates U.S. federal holidays by year, including observed weekday dates when the holiday falls on a weekend, based on the [U.S. Office of Personnel Management federal holiday schedule](https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/). OPM uses the statutory name Columbus Day for the October holiday; the site uses the alternative name Indigenous Peoples' Day. An accompanying note explains that employers can set different closure schedules. The City calendar is linked for downtown events, office closures, and additional city listings.

Current 5K and running opportunities are linked to ACTIVE's Cartersville running directory; parade and festival announcements are linked to the City's Downtown Community Events calendar. These are discovery sources, not dated event records. No parade or 5K date, start time, venue, or registration was invented where an organizer had not published it.

The volunteer section links to [Cartersville Parks & Recreation's Pine Mountain volunteer page](https://www.cartersvillega.gov/300/Volunteer-Opportunities) and location-filtered volunteer searches for Rome and Emerson. The searches can include nearby towns, so visitors are asked to confirm the host address and travel distance.

The Mayor page summarizes the [City of Cartersville's published profile for Matt Santini](https://www.cartersvillega.gov/286/Mayor), including his mayoral tenure, education, professional background, cited public-service roles, official email, and office/mailing addresses. It omits unrelated family details and does not invent a direct phone number.

The Clubs & Teams page includes eight local sports, community, and school-volunteer listings. Every English description is exactly 50 words. The City's [basketball](https://www.cartersvillega.gov/303/Basketball-2026), [baseball](https://www.cartersvillega.gov/305/Boys-Baseball-2026), [softball](https://www.cartersvillega.gov/308/Girls-Softball-2026), and [adult programs](https://www.cartersvillega.gov/200/Adult-Programs) pages and individual club links are the primary sources. The City's November 2026 basketball evaluations have passed. The City lists December 5, 2026 picture day at Maurice Heard Gym, with its schedule still to be released; check the official page for updates. Other 2026 signup periods shown by the City have closed; future dates are not guessed. Search directories and student demo submissions are not independently verified.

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

- Calendar controls navigate months, jump to today, filter by sport/club/volunteer/community/holiday/favorite clubs, select a date, and show that day's events. Published events load from `public/community-events.json`; federal holidays are generated in the browser.
- Club favorites, event bookmarks, local student-demo events, and RSVP counts are stored in the visitor's browser. They are private to that browser and are not shared across visitors or devices. Favorite-linked events appear under the My clubs filter.
- Student event creation is an explicitly labeled local demo, not school authentication. It collects no school credentials, and submissions are not sent to or published for other visitors. Local events require a future Cartersville date and time, a place, at least ten description words, and an approved HTTPS RSVP host when an external link is supplied. Similar active titles are rejected; the demo creator can mark local events done or deleted.
- Private message submissions are sent directly from the browser to the Supabase `private_messages` table as `sender_name`, `sender_email`, and `message`. The coordinator dialog uses Supabase Auth password sign-in; the inbox selects the existing `id`, `sender_name`, `sender_email`, `message`, `status`, and `created_at` columns and updates only `status` using `new`, `read`, or `resolved`. Inbox access depends entirely on configured Supabase RLS; frontend visibility is not an authorization check. Message content and personal identifiers are excluded from page translation. This schema does not implement coordinator replies, sender threads, or email notifications; legacy local JSON data is not migrated.
- The browser validates required fields and size limits for usability, but clients can bypass this. The Supabase project must enforce insert limits, prevent anonymous status writes, and deny anonymous reads/updates through its grants, constraints, and RLS.
- The Supabase Project URL and publishable key are configured in `public/supabase-config.js` as browser-visible values. A publishable/anon key is intended for browser use; no secret or service-role key is present. The Supabase JavaScript client v2.119.2 is loaded from jsDelivr. Existing RLS policies are not changed by this repository.
- Anonymous `INSERT` is necessary for the public form, so client-side validation alone is not anti-spam protection. A CAPTCHA or rate-limited trusted endpoint may be needed if abuse occurs; privileged keys must remain server-side.
- Spanish, French, and German use built-in translations for selected interface text, the mayor's biography, and club descriptions. Full-page provider translation is not used by the static site. The language preference is saved in browser storage.
- Native buttons, visible focus rings, labeled forms, skip navigation, live status regions, `aria-expanded` and `aria-pressed` states, Escape-dismissable mobile menus, descriptive image text, and reduced-motion handling support keyboard and assistive-technology use. A shared top utility bar places language selection first and offers persistent larger-text, high-contrast, underline-link, and reduce-motion preferences.

Visible supporting text, labels, and controls use a 12px minimum, with display text larger. Representative WCAG contrast ratios calculated from the current interface colors are 12.45:1 for primary text on the page background, 5.92:1 for muted text on that background, 5.49:1 for coral text on paper, 5.10:1 for coral on the blue section, 8.82:1 for dark green on lime, and 7.76:1 for white on green. The keyboard focus indicator includes a dark outer ring with 11.15:1 contrast against the page background. These calculations are targeted checks, not a full WCAG conformance audit.

## Implementation

GitHub Pages publishes the `public/` directory through `.github/workflows/pages.yml`. The browser UI uses static files and client-side JavaScript; it does not call server APIs. `public/community-events.json` holds the published event feed. Interactive preferences, bookmarks, favorites, local demo events, and RSVP counts use browser storage. Private messages connect directly to Supabase from the browser. The Node preview serves the static Supabase client/config and permits the Supabase CDN and project endpoints through its Content Security Policy; it no longer reads or writes `data/private-messages.json` or exposes message APIs.

The home page uses responsive CSS media queries at 850px, 650px, 390px, and 360px; the Mayor and Clubs pages use a shared responsive subpage stylesheet. Resource cards, navigation, calendar controls, source links, and form patterns share the same type scale, spacing, focus treatment, and color tokens across all three pages.

## FBLA Website Design 2026–2027 alignment

The review follows the [official Website Design guideline and rating sheet](https://connect.fbla.org/headquarters/files/High%20School%20Competitive%20Events%20Resources/Individual%20Guidelines/Presentation%20Events/Website-Design.pdf). The table maps its published criteria to evidence in this project without claiming a score.

| Criterion | Project evidence | Review status |
| --- | --- | --- |
| Planning and development | Audience, task flow, design rationale, source choices, and proposed success measures are documented above. | Documented |
| Content and relevance | The resource directory, local events, volunteer links, mayor profile, and clubs address the community-resource topic; sources and image rights are recorded. | Implemented; event feed requires manual updates |
| Design and user experience | Shared type and color system, responsive layouts, consistent navigation, labeled controls, contrast checks, keyboard focus, and reduced-motion support. | Implemented; visual device check pending |
| Functionality and compatibility | GitHub Pages deploys `public/`; relative paths and browser-only feature flows are covered by Node tests. | Static and simulated interaction checks pass; desktop/tablet/mobile browser validation remains |
| Interactivity and consistency | Calendar filters, bookmarks, favorites, local RSVP/demo flows, language selection, and accessibility controls use consistent page patterns. | Covered by automated tests; real-browser checks remain |
| Metrics and industry language | Proposed task-success targets and standard LCP, INP, and CLS thresholds are listed below. | Targets documented; production measurements not collected |

## Verification

The Node built-in test suite exercises home and subpage navigation, featured-event loading, calendar month/category/My clubs/holiday filters, bookmarks, unique browser-only RSVPs, local event validation/duplicate handling/management, all-day event dates, club filters/favorites/bookmarks, language selection, accessibility preferences, static links/event data, local preview asset serving, and mocked Supabase insert/Auth/inbox/status-update and RLS-failure flows. All 20 tests passed after mapping inserts, reads, and status updates to the supplied schema. Supabase behavior is mocked: no live database request was made, and the configured project must still be tested with its actual RLS policies. Browser storage and event actions are local to the visitor's device. No browser executable was available for screenshot-based checks of the updated layout; viewport and assistive-technology compatibility should be rechecked in browsers before judging or release.

The static event feed is not automatically synchronized with organizer calendars. The homepage hides expired featured events while older dates remain available in the calendar. A point-in-time probe of 41 external HTTPS content URLs returned HTTP 200 or 206; those destinations can change. No production analytics or Core Web Vitals telemetry is configured.

## Success indicators

Targets below are proposed acceptance goals, not live-site measurements.

| Indicator | Target | Measurement method |
| --- | --- | --- |
| Responsive layout | Zero horizontal overflow at 320px, 390px, 768px, and 1440px | Automated browser viewport checks |
| Event submission quality | 100% of accepted local demo events include valid time, place, 10+ words, and safe RSVP handling | Client-side validation tests; events remain on-device |
| Duplicate prevention | Similar active local demo event titles are blocked until completion/deletion | Browser-state validation test |
| Calendar task success | At least 4 of 5 moderated participants find an event and open its host page within 60 seconds | Usability task observation |
| Resource discovery | At least 4 of 5 participants find a relevant local starting point within 60 seconds | Usability task observation |
| Browser runtime | Zero uncaught JavaScript errors in the supported interaction paths | Playwright console/page-error checks |
| Core Web Vitals | At the 75th percentile: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 | Measure after deployment with real-user monitoring or PageSpeed Insights; not currently measured |
| Translation coverage | Built-in Spanish, French, and German translations cover selected public interface text | Per-language smoke tests; no provider credentials or private-message translation |

## Local run

```sh
node server.js
```

Open `http://localhost:4173`. The browser UI uses the same static feed and browser-only state as GitHub Pages. Configure `public/supabase-config.js` and the Supabase table/Auth/RLS setup before testing private messaging. Legacy records in the ignored `data/private-messages.json` are not automatically migrated or imported.
