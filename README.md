# Common Ground
# FBLA Web Design 2026-2027

See [PROJECT_REPORT.md](PROJECT_REPORT.md) for the planning rationale, accessibility choices, source documentation, and verification notes.

## Pages

- `/` — community directory, calendar, volunteer links, and a browser-only event demo.
- `/mayor.html` — official public biography and contact information for Mayor Matt Santini.
- `/clubs.html` — clubs, teams, signup links, and browser-saved favorites.

## GitHub Pages

The workflow in `.github/workflows/pages.yml` deploys the `public/` directory when changes are pushed to `main`. Configure the repository's Pages source to **GitHub Actions**. The published site is static and does not require a Node server or backend API.

`public/community-events.json` contains the published event feed; update it when organizers publish new dates. Event suggestions, RSVP counts, bookmarks, club favorites, accessibility preferences, and the selected language are stored in the visitor's browser; they are not shared across visitors or devices. Student event creation is a local demo, not school sign-in or a public submission system.

The built-in Spanish, French, and German options translate selected interface text only. Provider-backed full-page translation is not available on the static site. The site UI does not provide secure private messages or a coordinator inbox in static or local preview; GitHub Pages cannot provide the required private server-side storage, and the page does not collect or send messages.

## Local preview

Run the existing Node server to preview the site at `http://localhost:4173`:

```sh
node server.js
```

The browser UI uses the same static event feed and browser-only state as the GitHub Pages deployment. The legacy API routes in `server.js` are not wired to the site UI; private messaging is unavailable in both the static build and local preview.

## Event links

The November 2026 meeting and basketball-evaluation dates are retained for reference but have passed. The City lists youth basketball picture day on December 5, 2026, at Maurice Heard Gym; its schedule had not been published when checked on November 29. Verify current schedules, locations, and attendance requirements with each organizer.
