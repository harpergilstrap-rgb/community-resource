const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

class FakeElement {
  constructor(tagName = "div") {
    this.tagName = tagName;
    this.children = [];
    this.attributes = new Map();
    this.listeners = new Map();
    this.dataset = {};
    this.hidden = false;
    this.disabled = false;
    this.value = "";
    this.formValues = {};
    this._textContent = "";
    this._classNames = new Set();
    this.classList = {
      add: (...names) => names.forEach((name) => this._classNames.add(name)),
      remove: (...names) => names.forEach((name) => this._classNames.delete(name)),
      contains: (name) => this._classNames.has(name),
      toggle: (name, force) => {
        const enabled = force === undefined ? !this._classNames.has(name) : Boolean(force);
        if (enabled) this._classNames.add(name);
        else this._classNames.delete(name);
        return enabled;
      },
    };
  }

  set className(value) { this._classNames = new Set(String(value).split(/\s+/).filter(Boolean)); }
  get className() { return [...this._classNames].join(" "); }
  set textContent(value) { this._textContent = String(value); this.children = []; }
  get textContent() { return this._textContent + this.children.map((child) => child.textContent).join(""); }

  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this._textContent = ""; this.children = [...children]; }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  addEventListener(type, callback) {
    const listeners = this.listeners.get(type) || [];
    listeners.push(callback);
    this.listeners.set(type, listeners);
  }
  fire(type, event = {}) {
    let result;
    for (const callback of this.listeners.get(type) || []) {
      result = callback({ target: this, preventDefault() {}, ...event });
    }
    return result;
  }
  querySelector() {
    if (!this.submitButton) this.submitButton = new FakeElement("button");
    return this.submitButton;
  }
  reset() { this.formValues = {}; }
  focus() {}
  showModal() { this.open = true; }
  close() { this.open = false; }
}

function descendants(element) {
  return element.children.flatMap((child) => [child, ...descendants(child)]);
}

function localDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function createFutureDate(daysFromNow) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date;
}

function eventDateTime(date, hour = 18) {
  const key = localDateKey(date);
  return `${key}T${String(hour).padStart(2, "0")}:00-05:00`;
}

function createCalendar(events, search = "", initialValues = new Map()) {
  const selectors = [
    "#calendar-status", "#calendar-month-title", "#calendar-grid", "#calendar-day-title",
    "#calendar-day-events", "#calendar-saved-toggle", "#calendar-saved-label",
    "#student-demo-login", "#student-demo-logout", "#student-note", "#student-event-form",
    "#student-event-status", "#student-description", "#description-count", "#rsvp-dialog",
    "#rsvp-form", "#rsvp-status", "#rsvp-event-id", "#rsvp-event-title", "#rsvp-close",
    "#calendar-prev", "#calendar-next", "#calendar-today",
  ];
  const elements = Object.fromEntries(selectors.map((selector) => [selector, new FakeElement()]));
  const filterButtons = ["all", "sport", "club", "volunteer", "community", "holiday", "my-clubs"].map((filter) => {
    const button = new FakeElement("button");
    button.dataset.calendarFilter = filter;
    return button;
  });
  const values = new Map(initialValues);
  if (!values.has("common-ground-favorite-clubs")) {
    values.set("common-ground-favorite-clubs", JSON.stringify(["youth-basketball"]));
  }
  const fetchCalls = [];
  const location = { origin: "https://example.github.io", search, hash: "" };
  const window = {
    location,
    communityClubs: [{ id: "youth-basketball", title: "Youth basketball", calendar: "https://example.org/basketball" }],
    applyCommunityLanguage() {},
  };
  const document = {
    baseURI: "https://example.github.io/community-resource/index.html",
    querySelector(selector) { return elements[selector]; },
    querySelectorAll(selector) { return selector === "[data-calendar-filter]" ? filterButtons : []; },
    createElement(tagName) { return new FakeElement(tagName); },
  };
  const localStorage = {
    getItem(key) { return values.get(key) ?? null; },
    setItem(key, value) { values.set(key, value); },
    removeItem(key) { values.delete(key); },
  };
  class FormDataFake {
    constructor(form) { this.form = form; }
    get(name) {
      if (this.form === elements["#rsvp-form"] && name === "eventId") return elements["#rsvp-event-id"].value;
      return this.form.formValues[name] ?? "";
    }
  }
  const context = vm.createContext({
    document,
    window,
    location,
    localStorage,
    FormData: FormDataFake,
    URL,
    URLSearchParams,
    fetch: async (url) => {
      fetchCalls.push(url);
      return { ok: true, json: async () => ({ events }) };
    },
    crypto: { randomUUID: () => "local-demo-event-1" },
    console,
  });
  elements["#rsvp-form"].reset = () => {
    elements["#rsvp-form"].formValues = {};
    elements["#rsvp-event-id"].value = "";
  };
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../public/calendar.js"), "utf8"), context);
  return { elements, filterButtons, values, fetchCalls, window };
}

function findDayButton(grid, key) {
  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const label = new Intl.DateTimeFormat("en-US", { dateStyle: "full" }).format(date);
  return descendants(grid).find((element) => element.classList.contains("calendar-day")
    && element.getAttribute("aria-label").startsWith(label));
}

function findEventCard(dayEvents, id) {
  return descendants(dayEvents).find((element) => element.classList.contains("calendar-event-card")
    && element.textContent.includes(id));
}

test("calendar navigation, category/My clubs filters, and event bookmarks work with static data", async () => {
  const date = createFutureDate(2);
  const startsAt = eventDateTime(date);
  const events = [
    { id: "community-one", title: "Community meeting", category: "community", startsAt, place: "City Hall", description: "Public meeting", rsvpUrl: "https://cityofcartersville.org/event", status: "scheduled", rsvpCount: 0 },
    { id: "basketball-one", title: "Basketball evaluation", category: "sport", clubId: "youth-basketball", startsAt, place: "Gym", description: "Youth evaluation", rsvpUrl: "https://cityofcartersville.org/basketball", status: "scheduled", rsvpCount: 0 },
    { id: "local-rsvp", title: "Park cleanup", category: "volunteer", clubId: "cartersville-high-volunteers", startsAt, place: "Dellinger Park", description: "Local demo event", rsvpUrl: null, status: "scheduled", rsvpCount: 0 },
  ];
  const app = createCalendar(events);
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(app.fetchCalls, ["./community-events.json"]);

  const monthTitle = app.elements["#calendar-month-title"];
  const initialMonth = monthTitle.textContent;
  app.elements["#calendar-next"].fire("click");
  assert.notEqual(monthTitle.textContent, initialMonth);
  app.elements["#calendar-prev"].fire("click");
  app.elements["#calendar-today"].fire("click");
  assert.equal(monthTitle.textContent, initialMonth);

  const day = findDayButton(app.elements["#calendar-grid"], localDateKey(date));
  assert.ok(day);
  day.fire("click");
  assert.ok(findEventCard(app.elements["#calendar-day-events"], "Community meeting"));

  const sportFilter = app.filterButtons.find((button) => button.dataset.calendarFilter === "sport");
  sportFilter.fire("click");
  assert.ok(findEventCard(app.elements["#calendar-day-events"], "Basketball evaluation"));
  assert.equal(findEventCard(app.elements["#calendar-day-events"], "Community meeting"), undefined);

  const myClubsFilter = app.filterButtons.find((button) => button.dataset.calendarFilter === "my-clubs");
  myClubsFilter.fire("click");
  assert.ok(findEventCard(app.elements["#calendar-day-events"], "Basketball evaluation"));
  assert.equal(descendants(app.elements["#calendar-day-events"])
    .filter((element) => element.classList.contains("calendar-event-card")).length, 1);

  const allFilter = app.filterButtons.find((button) => button.dataset.calendarFilter === "all");
  allFilter.fire("click");
  const communityCard = findEventCard(app.elements["#calendar-day-events"], "Community meeting");
  const bookmark = descendants(communityCard).find((element) => element.classList.contains("calendar-bookmark"));
  bookmark.fire("click");
  assert.deepEqual(JSON.parse(app.values.get("common-ground-event-bookmarks")), ["community-one"]);

  app.elements["#calendar-saved-toggle"].fire("click");
  assert.equal(app.elements["#calendar-saved-toggle"].getAttribute("aria-pressed"), "true");
  assert.ok(findEventCard(app.elements["#calendar-day-events"], "Community meeting"));
  assert.equal(allFilter.getAttribute("aria-pressed"), "true");
  assert.equal(app.fetchCalls.every((url) => url === "./community-events.json"), true);

  const reloaded = createCalendar(events, "", app.values);
  await new Promise((resolve) => setImmediate(resolve));
  findDayButton(reloaded.elements["#calendar-grid"], localDateKey(date)).fire("click");
  reloaded.elements["#calendar-saved-toggle"].fire("click");
  assert.ok(findEventCard(reloaded.elements["#calendar-day-events"], "Community meeting"));
  assert.equal(findEventCard(reloaded.elements["#calendar-day-events"], "Basketball evaluation"), undefined);
});

test("browser RSVP is unique per event and student demo validates and manages local events", async () => {
  const date = createFutureDate(2);
  const startsAt = eventDateTime(date);
  const events = [
    { id: "local-rsvp", title: "Park cleanup", category: "volunteer", startsAt, place: "Dellinger Park", description: "Local demo event", rsvpUrl: null, status: "scheduled", rsvpCount: 0 },
  ];
  const app = createCalendar(events);
  await new Promise((resolve) => setImmediate(resolve));
  const day = findDayButton(app.elements["#calendar-grid"], localDateKey(date));
  day.fire("click");
  const rsvpButton = descendants(findEventCard(app.elements["#calendar-day-events"], "Park cleanup"))
    .find((element) => element.classList.contains("calendar-rsvp-link"));
  rsvpButton.fire("click");
  assert.equal(app.elements["#rsvp-dialog"].open, true);
  assert.equal(app.elements["#rsvp-event-id"].value, "local-rsvp");
  await app.elements["#rsvp-form"].fire("submit");
  assert.deepEqual(JSON.parse(app.values.get("common-ground-rsvped-events")), ["local-rsvp"]);
  assert.equal(JSON.parse(app.values.get("common-ground-local-rsvp-counts"))["local-rsvp"], 1);
  await app.elements["#rsvp-form"].fire("submit");
  assert.equal(JSON.parse(app.values.get("common-ground-local-rsvp-counts"))["local-rsvp"], 1);
  assert.match(app.elements["#rsvp-status"].textContent, /already RSVP'd/);

  app.elements["#student-demo-login"].fire("click");
  assert.equal(app.elements["#student-event-form"].hidden, false);
  assert.equal(JSON.parse(app.values.get("common-ground-student-demo")), true);
  const future = createFutureDate(12);
  const formValues = {
    title: "Student service day",
    startsAt: `${localDateKey(future)}T18:00`,
    place: "Dellinger Park pavilion",
    description: "Students will clean the park trails and collect litter for community service hours.",
    rsvpUrl: "",
  };
  app.elements["#student-event-form"].formValues = {
    ...formValues,
    description: "Too few words.",
  };
  await app.elements["#student-event-form"].fire("submit");
  assert.equal(app.values.has("common-ground-local-events"), false);
  assert.match(app.elements["#student-event-status"].textContent, /10 words/);

  app.elements["#student-event-form"].formValues = {
    ...formValues,
    rsvpUrl: "http://example.com/signup",
  };
  await app.elements["#student-event-form"].fire("submit");
  assert.equal(app.values.has("common-ground-local-events"), false);
  assert.match(app.elements["#student-event-status"].textContent, /approved partner/);

  app.elements["#student-event-form"].formValues = formValues;
  await app.elements["#student-event-form"].fire("submit");
  const localEvents = JSON.parse(app.values.get("common-ground-local-events"));
  assert.equal(localEvents.length, 1);
  assert.equal(localEvents[0].createdBy, "local-demo");
  assert.match(app.elements["#student-event-status"].textContent, /not published for other visitors/);

  app.elements["#student-event-form"].formValues = {
    ...formValues,
    startsAt: `${localDateKey(createFutureDate(13))}T18:00`,
  };
  await app.elements["#student-event-form"].fire("submit");
  assert.equal(JSON.parse(app.values.get("common-ground-local-events")).length, 1);
  assert.match(app.elements["#student-event-status"].textContent, /similar active event/i);

  const localParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(localEvents[0].startsAt))
    .filter((part) => part.type !== "literal")
    .reduce((parts, part) => ({ ...parts, [part.type]: part.value }), {});
  const localKey = `${localParts.year}-${localParts.month}-${localParts.day}`;
  const localDay = findDayButton(app.elements["#calendar-grid"], localKey);
  localDay.fire("click");
  const localCard = findEventCard(app.elements["#calendar-day-events"], "Student service day");
  const markDone = descendants(localCard).find((element) => element.classList.contains("calendar-manage")
    && element.textContent === "Mark done");
  await markDone.fire("click");
  assert.equal(JSON.parse(app.values.get("common-ground-local-events"))[0].status, "done");
  assert.equal(app.fetchCalls.every((url) => url === "./community-events.json"), true);
});

test("the project-relative My clubs calendar deep link activates its filter", async () => {
  const date = createFutureDate(2);
  const events = [
    { id: "basketball-one", title: "Basketball evaluation", category: "sport", clubId: "youth-basketball", startsAt: eventDateTime(date), place: "City gym", description: "Youth evaluation", rsvpUrl: "https://cityofcartersville.org/basketball", status: "scheduled", rsvpCount: 0 },
  ];
  const app = createCalendar(events, "?calendar=my-clubs");
  await new Promise((resolve) => setImmediate(resolve));
  const filter = app.filterButtons.find((button) => button.dataset.calendarFilter === "my-clubs");
  assert.equal(filter.getAttribute("aria-pressed"), "true");
  findDayButton(app.elements["#calendar-grid"], localDateKey(date)).fire("click");
  assert.ok(findEventCard(app.elements["#calendar-day-events"], "Basketball evaluation"));
});

test("the calendar generates and filters annual federal holidays", async () => {
  const app = createCalendar([]);
  await new Promise((resolve) => setImmediate(resolve));
  const today = new Date();
  const year = today.getMonth() === 11 && today.getDate() > 25 ? today.getFullYear() + 1 : today.getFullYear();
  const targetMonth = new Date(year, 11, 1);
  const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthsToAdvance = (targetMonth.getFullYear() - currentMonth.getFullYear()) * 12
    + targetMonth.getMonth() - currentMonth.getMonth();
  for (let month = 0; month < monthsToAdvance; month += 1) app.elements["#calendar-next"].fire("click");
  app.filterButtons.find((button) => button.dataset.calendarFilter === "holiday").fire("click");
  findDayButton(app.elements["#calendar-grid"], `${year}-12-25`).fire("click");
  assert.ok(findEventCard(app.elements["#calendar-day-events"], "Christmas Day"));
});

test("published all-day events render without an invented start time", async () => {
  const date = createFutureDate(6);
  const event = {
    id: "picture-day",
    title: "Youth Basketball Picture Day",
    category: "sport",
    clubId: "youth-basketball",
    dateKey: localDateKey(date),
    allDay: true,
    place: "Maurice Heard Gym",
    description: "The City will publish the event schedule later.",
    rsvpUrl: "https://www.cartersvillega.gov/303/Basketball-2026",
    status: "scheduled",
    rsvpCount: 0,
  };
  const app = createCalendar([event]);
  await new Promise((resolve) => setImmediate(resolve));
  findDayButton(app.elements["#calendar-grid"], event.dateKey).fire("click");
  const card = findEventCard(app.elements["#calendar-day-events"], "Youth Basketball Picture Day");
  assert.match(card.textContent, /All day/);
  assert.match(card.textContent, /Maurice Heard Gym/);
});
