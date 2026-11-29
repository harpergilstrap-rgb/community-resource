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
    this.hidden = false;
    this.disabled = false;
    this.value = "";
    this.formValues = {};
    this._text = "";
    this._classNames = new Set();
    this.classList = {
      add: (...names) => names.forEach((name) => this._classNames.add(name)),
      remove: (...names) => names.forEach((name) => this._classNames.delete(name)),
      contains: (name) => this._classNames.has(name),
      toggle: (name, force) => {
        const enabled = force === undefined ? !this._classNames.has(name) : Boolean(force);
        if (enabled) this._classNames.add(name);
        else this._classNames.delete(name);
      },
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
  async fire(type, event = {}) {
    let result;
    for (const callback of this.listeners.get(type) || []) {
      result = await callback({ target: this, preventDefault() {}, ...event });
    }
    return result;
  }
  querySelector(selector) {
    if (selector === 'button[type="submit"]') {
      if (!this.submitButton) this.submitButton = new FakeElement("button");
      return this.submitButton;
    }
    return this.querySelectors?.[selector];
  }
  reset() { this.formValues = {}; }
  focus() { this.focused = true; }
  showModal() { this.open = true; }
  close() { this.open = false; }
}

function findElements(element, predicate) {
  return element.children.flatMap((child) => [
    ...(predicate(child) ? [child] : []),
    ...findElements(child, predicate),
  ]);
}

function createHarness(options = {}) {
  const selectors = [
    "#contact-form", "#contact-fallback", "#contact-status", "#coordinator-open", "#coordinator-dialog",
    "#coordinator-close", "#coordinator-login-form", "#coordinator-login-status",
    "#coordinator-inbox", "#coordinator-inbox-status", "#coordinator-message-list",
    "#coordinator-sign-out", "#coordinator-email", "#coordinator-password",
  ];
  const elements = Object.fromEntries(selectors.map((selector) => [selector, new FakeElement()]));
  elements["#contact-form"].submitButton = new FakeElement("button");
  elements["#coordinator-login-form"].submitButton = new FakeElement("button");
  elements["#coordinator-login-form"].querySelectors = {
    "#coordinator-email": elements["#coordinator-email"],
  };
  elements["#contact-form"].reset = () => {
    elements["#contact-form"].formValues = {};
  };
  const calls = [];
  const rows = options.rows || [{
    id: "message-1",
    sender_name: "Neighbor",
    sender_email: "neighbor@example.com",
    message: "Please add a local resource.",
    status: "new",
    created_at: "2026-11-29T12:00:00.000Z",
  }];
  let session = options.session || null;
  let insertError = null;
  const client = {
    from(table) {
      assert.equal(table, "private_messages");
      return {
        insert(payload) {
          calls.push({ operation: "insert", payload });
          return Promise.resolve({ error: insertError });
        },
        select(columns) {
          calls.push({ operation: "select", columns });
          return {
            order: async (column, optionsArg) => {
              calls.push({ operation: "order", column, options: optionsArg });
              return { data: rows, error: options.selectError || null };
            },
          };
        },
        update(payload) {
          calls.push({ operation: "update", payload });
          return {
            eq(column, id) {
              calls.push({ operation: "eq", column, id });
              return {
                select(columns) {
                  calls.push({ operation: "update-select", columns });
                  return {
                    maybeSingle: async () => {
                      if (options.updateError) return { data: null, error: options.updateError };
                      const row = rows.find((item) => item.id === id);
                      if (!row) return { data: null, error: null };
                      Object.assign(row, payload);
                      return {
                        data: { id: row.id, status: row.status },
                        error: null,
                      };
                    },
                  };
                },
              };
            },
          };
        },
      };
    },
    auth: {
      async getSession() {
        calls.push({ operation: "getSession" });
        return { data: { session }, error: null };
      },
      async signInWithPassword(credentials) {
        calls.push({ operation: "signInWithPassword", credentials });
        if (options.signInError) return { data: { session: null }, error: options.signInError };
        session = { access_token: "mock-session-token", user: { email: credentials.email } };
        return { data: { session }, error: null };
      },
      async signOut() {
        calls.push({ operation: "signOut" });
        if (options.signOutError) return { error: options.signOutError };
        session = null;
        return { error: null };
      },
    },
  };
  const createClientCalls = [];
  const window = {
    COMMON_GROUND_SUPABASE_CONFIG: options.config || {
      projectUrl: "https://example-project.supabase.co",
      publishableKey: "sb_publishable_example-public-key-123456789",
    },
    supabase: {
      createClient(projectUrl, key, clientOptions) {
        createClientCalls.push({ projectUrl, key, clientOptions });
        return client;
      },
    },
    applyCommunityLanguage() {},
  };
  const document = {
    querySelector(selector) { return elements[selector]; },
    createElement(tagName) { return new FakeElement(tagName); },
  };
  class FormDataFake {
    constructor(form) { this.form = form; }
    get(name) { return this.form.formValues[name] ?? ""; }
  }
  const errors = [];
  const context = vm.createContext({
    window,
    document,
    URL,
    Intl,
    Date,
    FormData: FormDataFake,
    console: { error(...args) { errors.push(args); } },
    atob: (value) => Buffer.from(value, "base64").toString("binary"),
  });
  vm.runInContext(
    fs.readFileSync(path.join(__dirname, "../public/private-messages.js"), "utf8"),
    context,
    { filename: "private-messages.js" },
  );
  return { elements, calls, rows, createClientCalls, errors, setInsertError(error) { insertError = error; } };
}

test("public message submission inserts only the allowed fields and never requests a row", async () => {
  const app = createHarness();
  app.elements["#contact-form"].formValues = {
    name: " Neighbor ",
    email: " neighbor@example.com ",
    message: " Please add a local resource. ",
  };
  await app.elements["#contact-form"].fire("submit");

  assert.equal(app.elements["#contact-form"].hidden, false);
  assert.equal(app.elements["#contact-fallback"].hidden, true);
  assert.equal(app.elements["#coordinator-open"].hidden, false);
  assert.deepEqual(JSON.parse(JSON.stringify(app.createClientCalls[0])), {
    projectUrl: "https://example-project.supabase.co",
    key: "sb_publishable_example-public-key-123456789",
    clientOptions: {
      auth: { autoRefreshToken: true, detectSessionInUrl: true, persistSession: true },
    },
  });
  assert.deepEqual(JSON.parse(JSON.stringify(app.calls.find((call) => call.operation === "insert").payload)), {
    sender_name: "Neighbor",
    sender_email: "neighbor@example.com",
    message: "Please add a local resource.",
  });
  assert.deepEqual(Object.keys(app.calls.find((call) => call.operation === "insert").payload).sort(), ["message", "sender_email", "sender_name"]);
  assert.equal(app.calls.some((call) => call.operation === "select"), false);
  assert.equal(app.elements["#contact-form"].textContent, "");
  assert.match(app.elements["#contact-status"].textContent, /message was sent/i);
});

test("message validation rejects malformed input and Supabase errors are surfaced", async () => {
  const app = createHarness();
  app.elements["#contact-form"].formValues = { name: "Neighbor", email: "invalid", message: "Hello" };
  await app.elements["#contact-form"].fire("submit");
  assert.equal(app.calls.some((call) => call.operation === "insert"), false);
  assert.match(app.elements["#contact-status"].textContent, /valid email address/i);

  app.elements["#contact-form"].formValues = {
    name: "Neighbor",
    email: "neighbor@example.com",
    message: "Please add a local resource.",
    website: "filled-by-automated-submission",
  };
  await app.elements["#contact-form"].fire("submit");
  assert.equal(app.calls.some((call) => call.operation === "insert"), false);
  assert.match(app.elements["#contact-status"].textContent, /message was not sent/i);

  app.setInsertError({ code: "42501", message: "RLS denied insert" });
  app.elements["#contact-form"].formValues = {
    name: "Neighbor",
    email: "neighbor@example.com",
    message: "Please add a local resource.",
  };
  await app.elements["#contact-form"].fire("submit");
  assert.match(app.elements["#contact-status"].textContent, /message was not sent/i);
  assert.equal(app.errors.length, 1);
});

test("Supabase Auth gates inbox access and coordinators can update valid status values", async () => {
  const app = createHarness();
  await app.elements["#coordinator-open"].fire("click");
  assert.equal(app.elements["#coordinator-dialog"].open, true);
  assert.equal(app.elements["#coordinator-inbox"].hidden, true);
  assert.equal(app.calls.some((call) => call.operation === "select"), false);

  app.elements["#coordinator-login-form"].formValues = {
    email: "coordinator@example.com",
    password: "example-password",
  };
  await app.elements["#coordinator-login-form"].fire("submit");
  assert.deepEqual(
    JSON.parse(JSON.stringify(app.calls.find((call) => call.operation === "signInWithPassword").credentials)),
    { email: "coordinator@example.com", password: "example-password" },
  );
  assert.equal(app.elements["#coordinator-inbox"].hidden, false);
  assert.equal(app.calls.find((call) => call.operation === "select").columns, "id,sender_name,sender_email,message,status,created_at");
  assert.deepEqual(JSON.parse(JSON.stringify(app.calls.find((call) => call.operation === "order"))), {
    operation: "order",
    column: "created_at",
    options: { ascending: false },
  });
  assert.match(app.elements["#coordinator-message-list"].textContent, /Please add a local resource/);
  assert.match(app.elements["#coordinator-message-list"].textContent, /Neighbor/);
  assert.match(app.elements["#coordinator-message-list"].textContent, /neighbor@example\.com/);

  let buttons = findElements(
    app.elements["#coordinator-message-list"],
    (element) => element.tagName === "button",
  );
  const markReadButton = buttons.find((button) => button.textContent === "Mark as read");
  await markReadButton.fire("click");
  assert.deepEqual(JSON.parse(JSON.stringify(app.calls.find((call) => call.operation === "update").payload)), { status: "read" });
  assert.deepEqual(app.calls.find((call) => call.operation === "eq"), { operation: "eq", column: "id", id: "message-1" });
  assert.equal(app.rows[0].status, "read");
  buttons = findElements(
    app.elements["#coordinator-message-list"],
    (element) => element.tagName === "button",
  );
  const markUnreadButton = buttons.find((button) => button.textContent === "Mark as unread");
  assert.equal(markUnreadButton.disabled, false);
  assert.equal(markUnreadButton.focused, true);
  assert.equal(markUnreadButton.getAttribute("aria-pressed"), "true");
  buttons = findElements(
    app.elements["#coordinator-message-list"],
    (element) => element.tagName === "button",
  );
  const markResolvedButton = buttons.find((button) => button.textContent === "Mark resolved");
  await markResolvedButton.fire("click");
  assert.deepEqual(JSON.parse(JSON.stringify(app.calls.filter((call) => call.operation === "update")[1].payload)), { status: "resolved" });
  assert.equal(app.rows[0].status, "resolved");

  buttons = findElements(
    app.elements["#coordinator-message-list"],
    (element) => element.tagName === "button",
  );
  const reopenButton = buttons.find((button) => button.textContent === "Reopen");
  await reopenButton.fire("click");
  assert.deepEqual(JSON.parse(JSON.stringify(app.calls.filter((call) => call.operation === "update")[2].payload)), { status: "new" });
  assert.equal(app.rows[0].status, "new");
  assert.deepEqual(app.calls.filter((call) => call.operation === "eq")[2], { operation: "eq", column: "id", id: "message-1" });
  buttons = findElements(
    app.elements["#coordinator-message-list"],
    (element) => element.tagName === "button",
  );
  const reopenedResolvedButton = buttons.find((button) => button.textContent === "Mark resolved");
  assert.equal(reopenedResolvedButton.getAttribute("aria-pressed"), "false");
  assert.match(app.elements["#coordinator-message-list"].textContent, /New/);

  await app.elements["#coordinator-sign-out"].fire("click");
  assert.ok(app.calls.some((call) => call.operation === "signOut"));
  assert.equal(app.elements["#coordinator-inbox"].hidden, true);
  assert.equal(app.elements["#coordinator-login-form"].hidden, false);
});

test("inbox actions update the selected row id and reload current statuses", async () => {
  const rows = [
    {
      id: "message-1",
      sender_name: "First neighbor",
      sender_email: "first@example.com",
      message: "First message contents.",
      status: "new",
      created_at: "2026-11-29T11:00:00.000Z",
    },
    {
      id: "message-2",
      sender_name: "Second neighbor",
      sender_email: "second@example.com",
      message: "Second message contents.",
      status: "new",
      created_at: "2026-11-29T12:00:00.000Z",
    },
  ];
  const app = createHarness({ session: { access_token: "mock-coordinator-session" }, rows });
  await app.elements["#coordinator-open"].fire("click");

  const cards = findElements(app.elements["#coordinator-message-list"], (element) => element.classList.contains("inbox-item"));
  const secondCard = cards.find((card) => card.getAttribute("data-message-id") === "message-2");
  const secondReadButton = findElements(secondCard, (element) => element.tagName === "button")
    .find((button) => button.textContent === "Mark as read");
  await secondReadButton.fire("click");
  assert.deepEqual(app.calls.filter((call) => call.operation === "eq").at(-1), {
    operation: "eq",
    column: "id",
    id: "message-2",
  });
  assert.equal(rows[1].status, "read");
  assert.equal(rows[0].status, "new");
  assert.equal(app.calls.filter((call) => call.operation === "select").length, 2);

  const refreshedFirstCard = findElements(app.elements["#coordinator-message-list"], (element) => element.classList.contains("inbox-item"))
    .find((card) => card.getAttribute("data-message-id") === "message-1");
  const firstResolveButton = findElements(refreshedFirstCard, (element) => element.tagName === "button")
    .find((button) => button.textContent === "Mark resolved");
  await firstResolveButton.fire("click");
  assert.deepEqual(app.calls.filter((call) => call.operation === "eq").at(-1), {
    operation: "eq",
    column: "id",
    id: "message-1",
  });
  assert.equal(rows[0].status, "resolved");
  assert.equal(rows[1].status, "read");
  assert.equal(app.calls.filter((call) => call.operation === "select").length, 3);
  assert.match(app.elements["#coordinator-message-list"].textContent, /Resolved/);
});

test("inbox rows remain subject to RLS for authenticated non-coordinator accounts", async () => {
  const app = createHarness({ session: { access_token: "mock-unapproved-session" }, rows: [] });
  await app.elements["#coordinator-open"].fire("click");
  assert.equal(app.elements["#coordinator-inbox"].hidden, false);
  assert.equal(app.elements["#coordinator-message-list"].textContent, "No messages available. If you expected messages, check this account's coordinator RLS access.");
  assert.equal(app.calls.some((call) => call.operation === "insert"), false);
});

test("RLS read and update failures are surfaced without exposing inbox rows", async () => {
  const deniedRead = createHarness({
    session: { access_token: "mock-unapproved-session" },
    selectError: { code: "42501", message: "RLS denied select" },
  });
  await deniedRead.elements["#coordinator-open"].fire("click");
  assert.match(deniedRead.elements["#coordinator-inbox-status"].textContent, /Could not load the inbox/);
  assert.equal(deniedRead.elements["#coordinator-message-list"].children.length, 0);

  const deniedUpdate = createHarness({
    session: { access_token: "mock-coordinator-session" },
    updateError: { code: "42501", message: "RLS denied update" },
  });
  await deniedUpdate.elements["#coordinator-open"].fire("click");
  const readButton = findElements(
    deniedUpdate.elements["#coordinator-message-list"],
    (element) => element.tagName === "button",
  ).find((button) => button.textContent === "Mark as read");
  await readButton.fire("click");
  assert.equal(deniedUpdate.rows[0].status, "new");
  assert.match(deniedUpdate.elements["#coordinator-inbox-status"].textContent, /Could not update this message/);
});

test("placeholder and service-role keys never initialize Supabase", async () => {
  const placeholder = createHarness({
    config: {
      projectUrl: "https://YOUR_PROJECT_ID.supabase.co",
      publishableKey: "YOUR_SUPABASE_PUBLISHABLE_KEY",
    },
  });
  placeholder.elements["#contact-form"].formValues = {
    name: "Neighbor",
    email: "neighbor@example.com",
    message: "Please add a local resource.",
  };
  await placeholder.elements["#contact-form"].fire("submit");
  assert.equal(placeholder.createClientCalls.length, 0);
  assert.match(placeholder.elements["#contact-status"].textContent, /Project URL/i);

  const secretKey = createHarness({
    config: {
      projectUrl: "https://example-project.supabase.co",
      publishableKey: "sb_secret_never-use-this-key",
    },
  });
  secretKey.elements["#contact-form"].formValues = {
    name: "Neighbor",
    email: "neighbor@example.com",
    message: "Please add a local resource.",
  };
  await secretKey.elements["#contact-form"].fire("submit");
  assert.equal(secretKey.createClientCalls.length, 0);
  assert.match(secretKey.elements["#contact-status"].textContent, /Never use a secret or service-role key/);

  const serviceRoleJwt = createHarness({
    config: {
      projectUrl: "https://example-project.supabase.co",
      publishableKey: `header.${Buffer.from(JSON.stringify({ role: "service_role" })).toString("base64url")}.signature`,
    },
  });
  serviceRoleJwt.elements["#contact-form"].formValues = {
    name: "Neighbor",
    email: "neighbor@example.com",
    message: "Please add a local resource.",
  };
  await serviceRoleJwt.elements["#contact-form"].fire("submit");
  assert.equal(serviceRoleJwt.createClientCalls.length, 0);
  assert.match(serviceRoleJwt.elements["#contact-status"].textContent, /Never use a secret or service-role key/);
});
