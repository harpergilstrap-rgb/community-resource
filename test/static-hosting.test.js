const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const pages = ["index.html", "mayor.html", "clubs.html"];
const baseOrigin = "https://example.github.io";
const projectPrefix = "/community-resource/";

function localFile(url) {
  assert.equal(url.origin, baseOrigin);
  assert.ok(url.pathname.startsWith(projectPrefix), `${url.pathname} must stay under the project Pages path.`);
  const relativePath = decodeURIComponent(url.pathname.slice(projectPrefix.length));
  const pagePath = relativePath && !url.pathname.endsWith("/")
    ? relativePath
    : path.join(relativePath, "index.html");
  const resolved = path.resolve(publicDir, pagePath);
  assert.ok(resolved.startsWith(`${publicDir}${path.sep}`), `${pagePath} must stay inside public/.`);
  return resolved;
}

test("Pages publishes only static files and client code has no backend API calls", () => {
  const workflow = fs.readFileSync(path.join(root, ".github/workflows/pages.yml"), "utf8");
  assert.match(workflow, /path:\s*public\b/);

  const files = fs.readdirSync(publicDir)
    .filter((name) => /\.(?:html|js|css)$/.test(name))
    .map((name) => path.join(publicDir, name));
  for (const file of files) {
    const source = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(source, /\/api\/[a-z-]+/i, `${path.basename(file)} must not call unsupported APIs.`);
    assert.doesNotMatch(source, /(?:href|src)\s*=\s*["']\//i, `${path.basename(file)} must not use root-relative assets.`);
    if (file.endsWith(".js")) new vm.Script(source, { filename: file });
  }

  for (const page of pages) {
    const source = fs.readFileSync(path.join(publicDir, page), "utf8");
    const scripts = [...source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
    for (const [, attributes, inlineScript] of scripts) {
      if (!/\bsrc\s*=/.test(attributes)) new vm.Script(inlineScript, { filename: `${page}:inline` });
    }

    const pageUrl = new URL(`${projectPrefix}${page}`, baseOrigin);
    const ids = new Set([...source.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
    for (const [image] of source.matchAll(/<img\b[^>]*>/gi)) {
      assert.match(image, /\balt="[^"]+"/i, `${page} images need descriptive alt text.`);
    }
    for (const [anchor] of source.matchAll(/<a\b[^>]*>/gi)) {
      if (/\btarget="_blank"/i.test(anchor)) {
        assert.match(anchor, /\brel="[^"]*noopener/i, `${page} external links opening new tabs need noopener.`);
      }
    }
    for (const [, href] of source.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)) {
      if (/^(?:https?:|mailto:|tel:|data:)/i.test(href)) continue;
      const target = new URL(href, pageUrl);
      const targetFile = localFile(target);
      assert.ok(fs.existsSync(targetFile), `${page} link ${href} points to a missing file.`);
      if (target.hash) {
        const targetSource = fs.readFileSync(targetFile, "utf8");
        const targetIds = targetFile === path.join(publicDir, page)
          ? ids
          : new Set([...targetSource.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
        assert.ok(targetIds.has(decodeURIComponent(target.hash.slice(1))), `${page} link ${href} points to a missing anchor.`);
      }
    }

    for (const [, attribute] of source.matchAll(/<(?:script|img|link)\b[^>]*\b(?:src|href)="([^"]+)"/gi)) {
      if (/^(?:https?:|data:)/i.test(attribute)) continue;
      const target = new URL(attribute, pageUrl);
      assert.ok(fs.existsSync(localFile(target)), `${page} asset ${attribute} is missing.`);
    }
  }
});

test("the published event feed is valid, public, and consumed through a relative URL", () => {
  const payload = JSON.parse(fs.readFileSync(path.join(publicDir, "community-events.json"), "utf8"));
  assert.ok(Array.isArray(payload.events));
  assert.ok(payload.events.length > 0);
  const ids = new Set();
  const todayParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const currentDate = `${todayParts.find((part) => part.type === "year").value}-${todayParts.find((part) => part.type === "month").value}-${todayParts.find((part) => part.type === "day").value}`;
  for (const event of payload.events) {
    assert.ok(event.id && !ids.has(event.id), `event ID ${event.id} must be unique.`);
    ids.add(event.id);
    assert.ok(event.title && event.category && event.place && event.description);
    const hasStartTime = typeof event.startsAt === "string" && !Number.isNaN(Date.parse(event.startsAt));
    const hasAllDayDate = event.allDay === true && /^\d{4}-\d{2}-\d{2}$/.test(event.dateKey);
    assert.ok(hasStartTime || hasAllDayDate, `${event.id} must have a valid start time or all-day date.`);
    assert.ok(event.rsvpUrl === null || new URL(event.rsvpUrl).protocol === "https:");
    const isPast = hasAllDayDate ? event.dateKey < currentDate : Date.parse(event.startsAt) < Date.now();
    if (isPast) assert.equal(event.status, "done", `${event.id} is past and must not appear as upcoming.`);
    assert.equal("createdBy" in event, false);
    assert.equal("rsvps" in event, false);
  }
  const pictureDay = payload.events.find((event) => event.id === "youth-basketball-picture-day-2026-12-05");
  assert.ok(pictureDay?.allDay);
  assert.equal(pictureDay.dateKey, "2026-12-05");
  assert.equal(pictureDay.timeLabel, "Time not published");
  assert.equal("startsAt" in pictureDay, false);

  for (const file of ["index.html", "calendar.js", "clubs.js"]) {
    assert.match(fs.readFileSync(path.join(publicDir, file), "utf8"), /fetch\("\.\/community-events\.json"/);
  }
  const myClubsUrl = new URL("./?calendar=my-clubs#calendar", `${baseOrigin}${projectPrefix}clubs.html`);
  assert.equal(myClubsUrl.pathname, projectPrefix);
  assert.equal(myClubsUrl.searchParams.get("calendar"), "my-clubs");
});

test("Supabase messaging is static-hosted, RLS-backed, and never uses a secret key", () => {
  const home = fs.readFileSync(path.join(publicDir, "index.html"), "utf8");
  const subpageStyles = fs.readFileSync(path.join(publicDir, "subpages.css"), "utf8");
  assert.match(home, /id="contact-form"/);
  assert.match(home, /id="coordinator-login-form"/);
  assert.match(home, /id="coordinator-message-list"/);
  assert.match(home, /id="contact-fallback"/);
  assert.match(home, /id="contact-form" method="post" action="\.\/"[^>]*hidden/);
  assert.match(home, /id="coordinator-login-form" method="post" action="\.\/" hidden/);
  assert.match(home, /class="honeypot"/);
  assert.match(home, /cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@2\./);
  assert.match(home, /Supabase powers messaging on this GitHub Pages site/);
  assert.match(home, /only coordinator accounts allowed by this project's Row Level Security policies can read the inbox/);
  assert.match(home, /The message form submits to Supabase/);
  assert.doesNotMatch(home, /Private messages unavailable|GitHub Pages serves static files and cannot provide secure message storage|They are disabled on this static GitHub Pages site/);
  assert.match(home, /RSVP counts are saved only in your browser/);
  assert.match(home, /saved events are visible only on this device/);
  assert.match(home, /class="calendar-filters" role="group"/);
  assert.match(home, /html\.high-contrast \.connect\{[^}]*background-image:none!important/);
  assert.match(subpageStyles, /html\.high-contrast \.mayor-layout figure\{[^}]*background-image:none!important/);
  const clubsPage = fs.readFileSync(path.join(publicDir, "clubs.html"), "utf8");
  assert.match(clubsPage, /class="club-filters" role="group"/);

  const configSource = fs.readFileSync(path.join(publicDir, "supabase-config.js"), "utf8");
  const configContext = vm.createContext({ window: {} });
  vm.runInContext(configSource, configContext);
  const { projectUrl, publishableKey } = configContext.window.COMMON_GROUND_SUPABASE_CONFIG;
  assert.match(projectUrl, /^https:\/\/[^/]+\.supabase\.co$/);
  assert.ok(typeof publishableKey === "string" && publishableKey.length > 0);
  assert.doesNotMatch(configSource, /service_role|sb_secret_/i);
  if (!publishableKey.startsWith("sb_publishable_")) {
    const payload = JSON.parse(Buffer.from(publishableKey.split(".")[1], "base64url").toString("utf8"));
    assert.equal(payload.role, "anon");
  }
  const messagingSource = fs.readFileSync(path.join(publicDir, "private-messages.js"), "utf8");
  assert.match(messagingSource, /\.from\("private_messages"\)\s*\.insert\(\{ sender_name: name, sender_email: email, message \}\)/);
  assert.match(messagingSource, /\.select\(columns\)/);
  assert.match(messagingSource, /const columns = "id,sender_name,sender_email,message,status,created_at"/);
  assert.doesNotMatch(messagingSource, /is_read|is_resolved|\bname,email\b/);
  assert.match(messagingSource, /\.auth\.signInWithPassword/);
  assert.doesNotMatch(messagingSource, /\.auth\.signUp/);
  assert.match(messagingSource, /\.update\(update\)/);
  assert.match(messagingSource, /if \(website\)/);
  assert.match(messagingSource, /value\.startsWith\("sb_secret_"\)/);
  assert.match(messagingSource, /private-content/);

  const serverSource = fs.readFileSync(path.join(root, "server.js"), "utf8");
  assert.doesNotMatch(serverSource, /private-messages\.json|saveMessages|\/api\/messages|\/api\/admin\/messages|\/api\/thread/);
  assert.match(serverSource, /https:\/\/cdn\.jsdelivr\.net/);
  assert.match(serverSource, /https:\/\/\*\.supabase\.co/);

  const clubSource = fs.readFileSync(path.join(publicDir, "clubs-data.js"), "utf8");
  const context = { window: {} };
  vm.runInNewContext(clubSource, context);
  assert.equal(context.window.communityClubs.length, 8);
  for (const club of context.window.communityClubs) {
    assert.equal(club.description.trim().split(/\s+/).length, 50, `${club.id} must retain its 50-word description.`);
  }
});
