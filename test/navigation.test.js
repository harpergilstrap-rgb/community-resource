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
    this._text = "";
    this._classes = new Set();
    this.classList = {
      add: (...names) => names.forEach((name) => this._classes.add(name)),
      remove: (...names) => names.forEach((name) => this._classes.delete(name)),
      contains: (name) => this._classes.has(name),
    };
  }
  set className(value) { this._classes = new Set(String(value).split(/\s+/).filter(Boolean)); }
  get className() { return [...this._classes].join(" "); }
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
    for (const callback of this.listeners.get(type) || []) callback({ target: this, ...event });
  }
  querySelectorAll() { return this.links || []; }
  focus() { this.focused = true; }
}

function runInlineScript(page, events = []) {
  const source = fs.readFileSync(path.join(__dirname, "../public", page), "utf8");
  const script = [...source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .find(([, attributes]) => !/\bsrc\s*=/.test(attributes))?.[2];
  assert.ok(script, `${page} should have its navigation script.`);

  const menuToggle = new FakeElement();
  const eventList = new FakeElement();
  const links = [new FakeElement(), new FakeElement()];
  const mainNav = new FakeElement();
  mainNav.links = links;
  const documentListeners = new Map();
  const elements = {
    "#menu-toggle": menuToggle,
    "#main-nav": mainNav,
    "#event-list": eventList,
  };
  const document = {
    querySelector(selector) { return elements[selector]; },
    createElement() { return new FakeElement(); },
    createTextNode(value) { const text = new FakeElement(); text.textContent = value; return text; },
    addEventListener(type, callback) { documentListeners.set(type, callback); },
  };
  const window = { applyCommunityLanguage() {} };
  const fetchCalls = [];
  const context = vm.createContext({
    document,
    window,
    URL,
    Intl,
    Date,
    fetch: async (url) => {
      fetchCalls.push(url);
      return { ok: true, json: async () => ({ events }) };
    },
  });
  vm.runInContext(script, context, { filename: `${page}:inline` });
  return { menuToggle, mainNav, links, documentListeners, eventList, fetchCalls };
}

test("home and subpage navigation toggles, closes on Escape, and closes after navigation", async () => {
  const future = new Date(Date.now() + 5 * 86400000).toISOString();
  const past = new Date(Date.now() - 5 * 86400000).toISOString();
  const app = runInlineScript("index.html", [
    { id: "future-city", title: "Future city meeting", category: "community", status: "scheduled", startsAt: future, place: "City Hall", rsvpUrl: "https://cityofcartersville.org/event" },
    { id: "past-city", title: "Past city meeting", category: "community", status: "scheduled", startsAt: past, place: "City Hall", rsvpUrl: "https://cityofcartersville.org/past" },
    { id: "completed-city", title: "Completed city meeting", category: "community", status: "done", startsAt: future, place: "City Hall", rsvpUrl: "https://cityofcartersville.org/completed" },
  ]);
  app.menuToggle.fire("click");
  assert.equal(app.menuToggle.getAttribute("aria-expanded"), "true");
  assert.equal(app.mainNav.classList.contains("is-open"), true);
  assert.equal(app.menuToggle.textContent, "×");

  app.documentListeners.get("keydown")({ key: "Escape" });
  assert.equal(app.menuToggle.getAttribute("aria-expanded"), "false");
  assert.equal(app.mainNav.classList.contains("is-open"), false);
  assert.equal(app.menuToggle.focused, true);

  app.menuToggle.fire("click");
  app.links[0].fire("click");
  assert.equal(app.menuToggle.getAttribute("aria-expanded"), "false");
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(app.fetchCalls, ["./community-events.json"]);
  assert.equal(app.eventList.children.length, 1);
  assert.match(app.eventList.textContent, /Future city meeting/);
  assert.doesNotMatch(app.eventList.textContent, /Past city meeting|Completed city meeting/);

  for (const page of ["mayor.html", "clubs.html"]) {
    const subpage = runInlineScript(page);
    subpage.menuToggle.fire("click");
    assert.equal(subpage.menuToggle.getAttribute("aria-expanded"), "true", page);
    subpage.documentListeners.get("keydown")({ key: "Escape" });
    assert.equal(subpage.menuToggle.getAttribute("aria-expanded"), "false", page);
    subpage.menuToggle.fire("click");
    subpage.links[0].fire("click");
    assert.equal(subpage.mainNav.classList.contains("is-open"), false, page);
  }
});
