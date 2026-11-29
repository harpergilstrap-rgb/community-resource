(() => {
  const config = window.COMMON_GROUND_SUPABASE_CONFIG || {};
  const messageForm = document.querySelector("#contact-form");
  const messageFallback = document.querySelector("#contact-fallback");
  const messageStatus = document.querySelector("#contact-status");
  const coordinatorOpen = document.querySelector("#coordinator-open");
  const coordinatorDialog = document.querySelector("#coordinator-dialog");
  const coordinatorClose = document.querySelector("#coordinator-close");
  const coordinatorLoginForm = document.querySelector("#coordinator-login-form");
  const coordinatorLoginStatus = document.querySelector("#coordinator-login-status");
  const coordinatorInbox = document.querySelector("#coordinator-inbox");
  const coordinatorInboxStatus = document.querySelector("#coordinator-inbox-status");
  const coordinatorMessageList = document.querySelector("#coordinator-message-list");
  const coordinatorSignOut = document.querySelector("#coordinator-sign-out");
  const columns = "id,sender_name,sender_email,message,status,created_at";
  let supabaseClient = null;
  let messages = [];

  function announce(element, message, isError = false) {
    element.textContent = message;
    element.classList.toggle("error", isError);
    window.applyCommunityLanguage?.();
  }

  function publicKeyIsValid(value) {
    if (typeof value !== "string" || value.includes("YOUR_")) return false;
    if (value.startsWith("sb_publishable_") && value.length > "sb_publishable_".length) return true;
    if (value.startsWith("sb_secret_")) return false;

    const parts = value.split(".");
    if (parts.length !== 3) return false;
    try {
      const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
      return JSON.parse(atob(padded)).role === "anon";
    } catch {
      return false;
    }
  }

  function configurationError() {
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      return "The Supabase JavaScript client could not be loaded. Check the network connection and refresh.";
    }
    if (typeof config.projectUrl !== "string" || config.projectUrl.includes("YOUR_")) {
      return "Add your Supabase Project URL in public/supabase-config.js.";
    }
    try {
      const projectUrl = new URL(config.projectUrl);
      if (projectUrl.protocol !== "https:"
        || !projectUrl.hostname.endsWith(".supabase.co")
        || projectUrl.username
        || projectUrl.password
        || projectUrl.port
        || projectUrl.search
        || projectUrl.hash
        || projectUrl.pathname !== "/") {
        return "Use your HTTPS Supabase Project URL in public/supabase-config.js.";
      }
    } catch {
      return "Add a valid HTTPS Supabase Project URL in public/supabase-config.js.";
    }
    if (!publicKeyIsValid(config.publishableKey)) {
      return "Add a Supabase publishable key (or legacy anon key) in public/supabase-config.js. Never use a secret or service-role key.";
    }
    return "";
  }

  function ensureClient() {
    if (supabaseClient) return supabaseClient;
    const problem = configurationError();
    if (problem) throw new Error(problem);
    supabaseClient = window.supabase.createClient(config.projectUrl, config.publishableKey, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        persistSession: true,
      },
    });
    return supabaseClient;
  }

  function createTextElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    element.textContent = text;
    return element;
  }

  function formatTimestamp(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Date not available";
    return new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  }

  function renderInbox(focusTarget) {
    coordinatorMessageList.replaceChildren();
    if (!messages.length) {
      coordinatorMessageList.append(createTextElement("p", "inbox-empty", "No messages available. If you expected messages, check this account's coordinator RLS access."));
      window.applyCommunityLanguage?.();
      return;
    }

    let buttonToFocus = null;
    messages.forEach((message) => {
      const card = createTextElement("article", "inbox-item", "");
      card.setAttribute("data-message-id", message.id);
      const heading = createTextElement("h3", "", message.sender_name || "Community message");
      const email = createTextElement("p", "inbox-email", message.sender_email || "");
      const date = createTextElement("p", "inbox-date", formatTimestamp(message.created_at));
      const isRead = message.status === "read";
      const isResolved = message.status === "resolved";
      const state = createTextElement(
        "p",
        "message-state",
        message.status === "new" ? "New" : message.status === "read" ? "Read" : message.status === "resolved" ? "Resolved" : `Unknown status: ${message.status}`,
      );
      const body = createTextElement("p", "message-body", message.message || "");
      const actions = createTextElement("div", "message-actions", "");
      const readButton = createTextElement("button", "calendar-manage", isRead ? "Mark as unread" : "Mark as read");
      readButton.type = "button";
      readButton.setAttribute("data-message-action", "read");
      readButton.setAttribute("aria-pressed", String(isRead));

      const resolvedButton = createTextElement("button", "calendar-manage", isResolved ? "Reopen" : "Mark resolved");
      resolvedButton.type = "button";
      resolvedButton.setAttribute("data-message-action", "resolve");
      resolvedButton.setAttribute("aria-pressed", String(isResolved));
      readButton.disabled = !["new", "read", "resolved"].includes(message.status);
      resolvedButton.disabled = readButton.disabled;
      readButton.addEventListener("click", () => updateMessage(
        message,
        message.status === "read" ? "new" : "read",
        "read",
        readButton,
        resolvedButton,
      ));
      resolvedButton.addEventListener("click", () => updateMessage(
        message,
        message.status === "resolved" ? "new" : "resolved",
        "resolve",
        resolvedButton,
        readButton,
      ));

      heading.classList.add("private-content");
      email.classList.add("private-content");
      date.classList.add("private-content");
      state.classList.add("private-content");
      body.classList.add("private-content");
      if (focusTarget?.messageId === message.id) {
        buttonToFocus = focusTarget.action === "read" ? readButton : resolvedButton;
      }
      actions.append(readButton, resolvedButton);
      card.append(heading, email, date, state, body, actions);
      coordinatorMessageList.append(card);
    });
    window.applyCommunityLanguage?.();
    buttonToFocus?.focus();
  }

  async function loadInbox(focusTarget) {
    announce(coordinatorInboxStatus, "Loading messages...");
    try {
      const { data, error } = await ensureClient()
        .from("private_messages")
        .select(columns)
        .order("created_at", { ascending: false });
      if (error) throw error;
      messages = Array.isArray(data) ? data : [];
      renderInbox(focusTarget);
      announce(
        coordinatorInboxStatus,
        messages.length
          ? `${messages.length} ${messages.length === 1 ? "message" : "messages"} loaded.`
          : "No messages available. If you expected messages, check this account's coordinator RLS access.",
      );
      return true;
    } catch (error) {
      console.error("Could not load Supabase coordinator inbox.", error);
      messages = [];
      coordinatorMessageList.replaceChildren();
      announce(
        coordinatorInboxStatus,
        "Could not load the inbox. Check coordinator access and the private_messages table/RLS configuration.",
        true,
      );
      return false;
    }
  }

  async function updateMessage(message, status, action, button, otherButton) {
    button.disabled = true;
    otherButton.disabled = true;
    announce(coordinatorInboxStatus, "Updating message...");
    try {
      const update = { status };
      const { data, error } = await ensureClient()
        .from("private_messages")
        .update(update)
        .eq("id", message.id)
        .select("id,status")
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error("No message was updated; coordinator RLS access may be missing.");
      if (!await loadInbox({ messageId: message.id, action })) return;
      announce(coordinatorInboxStatus, "Message status updated.");
    } catch (error) {
      console.error("Could not update Supabase message status.", error);
      announce(coordinatorInboxStatus, "Could not update this message. Check coordinator RLS permissions and try again.", true);
      button.disabled = false;
      otherButton.disabled = false;
    }
  }

  messageForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = messageForm.querySelector('button[type="submit"]');
    const formData = new FormData(messageForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();
    const website = String(formData.get("website") || "").trim();
    if (website) {
      announce(messageStatus, "Your message was not sent.", true);
      return;
    }
    if (!name || name.length > 80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || message.length < 5 || message.length > 3000) {
      announce(messageStatus, "Enter your name, a valid email address, and a message between 5 and 3,000 characters.", true);
      return;
    }

    button.disabled = true;
    announce(messageStatus, "Sending message...");
    try {
      const { error } = await ensureClient()
        .from("private_messages")
        .insert({ sender_name: name, sender_email: email, message });
      if (error) throw error;
      messageForm.reset();
      announce(messageStatus, "Your message was sent. Only approved coordinators can read it through the private inbox.");
    } catch (error) {
      console.error("Could not insert Supabase private message.", error);
      const problem = configurationError();
      announce(
        messageStatus,
        problem || "Your message was not sent. Check the connection and Supabase insert/RLS configuration, then try again.",
        true,
      );
    } finally {
      button.disabled = false;
      window.applyCommunityLanguage?.();
    }
  });

  coordinatorOpen.addEventListener("click", async () => {
    coordinatorDialog.showModal();
    coordinatorLoginForm.hidden = false;
    coordinatorInbox.hidden = true;
    const problem = configurationError();
    if (problem) {
      announce(coordinatorLoginStatus, problem, true);
      return;
    }
    announce(coordinatorLoginStatus, "");
    try {
      const { data, error } = await ensureClient().auth.getSession();
      if (error) throw error;
      if (data.session) {
        coordinatorLoginForm.hidden = true;
        coordinatorInbox.hidden = false;
        await loadInbox();
      }
    } catch (error) {
      console.error("Could not check Supabase coordinator session.", error);
      announce(coordinatorLoginStatus, "Could not check the sign-in session. Try again.", true);
    }
  });

  coordinatorLoginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = coordinatorLoginForm.querySelector('button[type="submit"]');
    const formData = new FormData(coordinatorLoginForm);
    button.disabled = true;
    announce(coordinatorLoginStatus, "Signing in...");
    try {
      const { data, error } = await ensureClient().auth.signInWithPassword({
        email: String(formData.get("email") || "").trim(),
        password: String(formData.get("password") || ""),
      });
      if (error) throw error;
      if (!data.session) throw new Error("Supabase did not return an authenticated session.");
      coordinatorLoginForm.reset();
      coordinatorLoginForm.hidden = true;
      coordinatorInbox.hidden = false;
      announce(coordinatorLoginStatus, "");
      await loadInbox();
    } catch (error) {
      console.error("Supabase coordinator sign-in failed.", error);
      announce(coordinatorLoginStatus, "Sign-in failed. Check the coordinator credentials and try again.", true);
    } finally {
      button.disabled = false;
      window.applyCommunityLanguage?.();
    }
  });

  coordinatorSignOut.addEventListener("click", async () => {
    coordinatorSignOut.disabled = true;
    try {
      const { error } = await ensureClient().auth.signOut();
      if (error) throw error;
      messages = [];
      coordinatorMessageList.replaceChildren();
      coordinatorInbox.hidden = true;
      coordinatorLoginForm.hidden = false;
      announce(coordinatorLoginStatus, "You have signed out.");
      announce(coordinatorInboxStatus, "");
      coordinatorLoginForm.querySelector("#coordinator-email").focus();
    } catch (error) {
      console.error("Supabase coordinator sign-out failed.", error);
      announce(coordinatorInboxStatus, "Could not sign out. Try again.", true);
    } finally {
      coordinatorSignOut.disabled = false;
    }
  });

  coordinatorClose.addEventListener("click", () => coordinatorDialog.close());
  coordinatorDialog.addEventListener("click", (event) => {
    if (event.target === coordinatorDialog) coordinatorDialog.close();
  });

  messageForm.hidden = false;
  messageFallback.hidden = true;
  coordinatorOpen.hidden = false;
  const problem = configurationError();
  if (problem) announce(messageStatus, problem, true);
})();
