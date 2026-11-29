# Common Ground
# FBLA Web Design 2026-2027

See [PROJECT_REPORT.md](PROJECT_REPORT.md) for the planning rationale, accessibility choices, source documentation, and verification notes.

## Pages

- `/` — community directory, calendar, volunteer links, and a browser-only event demo.
- `/mayor.html` — official public biography and contact information for Mayor Matt Santini.
- `/clubs.html` — clubs, teams, signup links, and browser-saved favorites.

## GitHub Pages

The workflow in `.github/workflows/pages.yml` deploys the `public/` directory when changes are pushed to `main`. Configure the repository's Pages source to **GitHub Actions**. The website itself is static and does not require a Node server; private messages use the hosted Supabase API directly from the browser.

`public/community-events.json` contains the published event feed; update it when organizers publish new dates. Event suggestions, RSVP counts, bookmarks, club favorites, accessibility preferences, and the selected language are stored in the visitor's browser; they are not shared across visitors or devices. Student event creation is a local demo, not school sign-in or a public submission system.

### Supabase private messages

The public message form and coordinator inbox connect directly to Supabase, so they run on static GitHub Pages without the Node server. Before deployment, set `public/supabase-config.js` to the intended Supabase Project URL and **publishable** key. These are public browser configuration; never put a secret or service-role key in this file or any frontend asset.

1. The frontend uses your existing columns: `id`, `sender_name`, `sender_email`, `message`, `status`, and `created_at`. The website's `name` input maps to `sender_name`, and its `email` input maps to `sender_email`. The `status` column must accept `new`, `read`, and `resolved`; configure its database default as `new` so anonymous inserts can omit the coordinator-managed status. No schema changes are made by this repository.
2. Keep Row Level Security enabled. Verify anonymous users can `INSERT` only the form fields `sender_name`, `sender_email`, and `message`, cannot `SELECT` or `UPDATE` messages, and cannot set the `status` column. Only approved, authenticated coordinators should be able to `SELECT` messages and `UPDATE` `status`. Use database grants, constraints, or policies to enforce column access and input limits because browser validation can be bypassed. Use the project's existing policies and grants; this code does not create, weaken, or bypass them.
3. Disable public sign-ups in Supabase Auth and provision approved coordinator accounts there. The website offers password sign-in only; it does not offer account registration.

Coordinator sessions are managed by Supabase Auth in the browser and persisted by supabase-js; coordinators should sign out on shared devices. RLS is the security boundary for inbox reads and status updates; a hidden button or client-side login check is not authorization. If a signed-in account is not approved by RLS, it must not receive message rows. The `status` field is a single state (`new`, `read`, or `resolved`), so resolving replaces the previous read state; reopening sets it to `new`. The site does not provide coordinator replies, sender threads, or email notifications.

Because anonymous inserts are intentionally allowed, browser-side validation is not spam protection. If abuse becomes a concern, add CAPTCHA/rate limiting through a trusted server or edge function; keep any privileged key server-side.

The Supabase JavaScript client v2.119.2 is loaded from jsDelivr. The local Node preview's Content Security Policy permits this script and the project's standard `*.supabase.co` HTTPS/WebSocket endpoints. If you add a custom Content Security Policy to GitHub Pages, allow `cdn.jsdelivr.net` in `script-src` and the Supabase project host in `connect-src`.

The old ignored `data/private-messages.json` file is no longer read by the server and is not automatically migrated. Keep any existing local copy private; migrate records only through a deliberate, authorized process.

The built-in Spanish, French, and German options translate selected interface text only. Provider-backed full-page translation is not available on the static site.

## Local preview

Run the existing Node server to preview the site at `http://localhost:4173`:

```sh
node server.js
```

The browser UI uses the same static event feed and browser-only state as the GitHub Pages deployment. Supabase messaging is loaded from static frontend assets and does not use a Node API.

## Event links

The November 2026 meeting and basketball-evaluation dates are retained for reference but have passed. The City lists youth basketball picture day on December 5, 2026, at Maurice Heard Gym; its schedule had not been published when checked on November 29. Verify current schedules, locations, and attendance requirements with each organizer.
