const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

class FakeElement {
  constructor() {
    this.children = [];
    this.attributes = new Map();
    this.listeners = new Map();
    this.dataset = {};
    this._text = "";
    this._classNames = new Set();
    this.classList = {
      add: (...names) => names.forEach((name) => this._classNames.add(name)),
      remove: (...names) => names.forEach((name) => this._classNames.delete(name)),
      contains: (name) => this._classNames.has(name),
    };
  }
  set className(value) { this._classNames = new Set(String(value).split(/\s+/).filter(Boolean)); }
  get className() { return [...this._classNames].join(" "); }
  set textContent(value) { this._text = String(value); this.children = []; }
  get textContent() { return this._text + this.children.map((child) => child.textContent).join(""); }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this._text = ""; this.children = [...children]; }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  addEventListener(type, callback) {
    const listeners = this.listeners.get(type) || [];
    listeners.push(callback);
    this.listeners.set(type, listeners);
  }
  fire(type, event = {}) {
    let result;
    for (const callback of this.listeners.get(type) || []) result = callback({ target: this, ...event });
    return result;
  }
}

function descendants(element) {
  return element.children.flatMap((child) => [child, ...descendants(child)]);
}

test("club filters, favorites, published-event bookmarks, and project-relative links work", async () => {
  const elements = {
    "#club-grid": new FakeElement(),
    "#club-favorites-status": new FakeElement(),
    "#club-event-list": new FakeElement(),
  };
  const filters = ["all", "sports", "community", "volunteer", "favorites"].map((category) => {
    const button = new FakeElement();
    button.dataset.clubFilter = category;
    return button;
  });
  const future = new Date(Date.now() + 10 * 86400000);
  const eventDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(future);
  const event = {
    id: "published-basketball-date",
    title: "Basketball evaluations",
    category: "sport",
    clubId: "youth-basketball",
    startsAt: `${eventDate}T18:00:00-05:00`,
    place: "City gym",
    description: "Published youth basketball evaluations.",
    rsvpUrl: "https://www.cartersvillega.gov/basketball",
    status: "scheduled",
  };
  const pictureDay = {
    id: "published-picture-day",
    title: "Youth Basketball Picture Day",
    category: "sport",
    clubId: "youth-basketball",
    dateKey: eventDate,
    allDay: true,
    timeLabel: "Time not published",
    place: "Maurice Heard Gym",
    description: "The City has not published the schedule yet.",
    rsvpUrl: "https://www.cartersvillega.gov/basketball",
    status: "scheduled",
  };
  const values = new Map();
  const fetchCalls = [];
  const window = { location: { origin: "https://example.github.io" }, applyCommunityLanguage() {} };
  const document = {
    baseURI: "https://example.github.io/community-resource/clubs.html",
    querySelector(selector) { return elements[selector]; },
    querySelectorAll(selector) { return selector === "[data-club-filter]" ? filters : []; },
    createElement() { return new FakeElement(); },
  };
  const localStorage = {
    getItem(key) { return values.get(key) ?? null; },
    setItem(key, value) { values.set(key, value); },
  };
  const context = vm.createContext({
    document,
    window,
    localStorage,
    URL,
    fetch: async (url) => {
      fetchCalls.push(url);
      return { ok: true, json: async () => ({ events: [event, pictureDay] }) };
    },
    console,
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../public/clubs-data.js"), "utf8"), context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../public/clubs.js"), "utf8"), context);
  await new Promise((resolve) => setImmediate(resolve));

  assert.equal(elements["#club-grid"].children.length, 8);
  filters.find((button) => button.dataset.clubFilter === "sports").fire("click");
  assert.equal(elements["#club-grid"].children.length, 5);
  filters.find((button) => button.dataset.clubFilter === "community").fire("click");
  assert.equal(elements["#club-grid"].children.length, 2);

  filters.find((button) => button.dataset.clubFilter === "all").fire("click");
  const youthCard = elements["#club-grid"].children.find((card) => card.dataset.clubId === "youth-basketball");
  const favorite = descendants(youthCard).find((element) => element.classList.contains("favorite-club"));
  favorite.fire("click");
  assert.deepEqual(JSON.parse(values.get("common-ground-favorite-clubs")), ["youth-basketball"]);
  filters.find((button) => button.dataset.clubFilter === "favorites").fire("click");
  assert.equal(elements["#club-grid"].children.length, 1);
  assert.equal(elements["#club-grid"].children[0].dataset.clubId, "youth-basketball");

  filters.find((button) => button.dataset.clubFilter === "all").fire("click");
  const studentCard = elements["#club-grid"].children.find((card) => card.dataset.clubId === "cartersville-high-volunteers");
  const internalLink = descendants(studentCard).find((element) => element.href === "./#calendar");
  assert.ok(internalLink);
  assert.notEqual(internalLink.target, "_blank");
  const myCalendar = descendants(studentCard).find((element) => element.href === "./?calendar=my-clubs#calendar");
  assert.ok(myCalendar);
  assert.equal(new URL(myCalendar.href, document.baseURI).pathname, "/community-resource/");

  assert.equal(elements["#club-event-list"].children.length, 2);
  const eventCard = elements["#club-event-list"].children.find((card) => card.textContent.includes("Basketball evaluations"));
  const allDayCard = elements["#club-event-list"].children.find((card) => card.textContent.includes("Picture Day"));
  assert.match(eventCard.textContent, /Basketball evaluations/);
  assert.match(allDayCard.textContent, /Time not published/);
  const bookmark = descendants(eventCard).find((element) => element.classList.contains("favorite-club"));
  bookmark.fire("click");
  assert.deepEqual(JSON.parse(values.get("common-ground-event-bookmarks")), ["published-basketball-date"]);
  assert.deepEqual(fetchCalls, ["./community-events.json"]);
});
