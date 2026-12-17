const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function cleanText(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

async function payload(request) {
  const type = request.headers.get("content-type") || "";
  if (type.includes("application/json")) return request.json();
  if (type.includes("form")) {
    const form = await request.formData();
    return Object.fromEntries(form.entries());
  }
  return null;
}

async function contact(request, env) {
  if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
  if (!env.DB) return json({ ok: false, error: "storage_unavailable", message: "Message storage is temporarily unavailable. Please email support@keyfinder.app." }, 503);
  let data;
  try { data = await payload(request); } catch { return json({ ok: false, error: "invalid_body", message: "We could not read that message. Please try again." }, 400); }
  if (!data) return json({ ok: false, error: "invalid_body", message: "Send the form as JSON or form data." }, 415);
  // A filled honeypot is accepted without storing anything, so automated senders get no useful signal.
  if (cleanText(data.website, 200)) return json({ ok: true, stored: true, message: "Your message has been stored." });
  const email = cleanText(data.email, 254).toLowerCase();
  const message = cleanText(data.message, 12000);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: "invalid_email", field: "email", message: "Enter a valid reply email address." }, 422);
  if (message.length < 10) return json({ ok: false, error: "message_too_short", field: "message", message: "Tell us a little more so we can help (at least 10 characters)." }, 422);
  const name = cleanText(data.name, 120);
  const topic = cleanText(data.topic, 40) || "support";
  if (!["support", "feedback", "billing", "privacy", "refund", "other"].includes(topic)) return json({ ok: false, error: "invalid_topic", field: "topic", message: "Choose a valid topic." }, 422);
  const id = crypto.randomUUID();
  await env.DB.prepare("INSERT INTO shipsite_contact_messages (id, created_at, name, email, subject, message, path, locale, consent) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(id, new Date().toISOString(), name || null, email, topic, message, data.path || null, data.locale || "en", 1).run();
  return json({ ok: true, stored: true, id, message: "Message stored. We will reply to the email address you provided." }, 201);
}

async function events(request, env) {
  if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
  if (!env.DB) return json({ ok: false, error: "storage_unavailable" }, 503);
  let data;
  try { data = await request.json(); } catch { return json({ ok: false, error: "invalid_body" }, 400); }
  const name = cleanText(data?.name, 80);
  const path = cleanText(data?.path, 500) || "/";
  if (!name || name === "trial_task" || name.length > 80) return json({ ok: false, error: "invalid_event" }, 422);
  // Aggregate mode deliberately retains no sid, attempt id, checkout reference or request identifiers.
  const source = data?.props && typeof data.props === "object" && !Array.isArray(data.props) ? data.props : {};
  const props = {};
  for (const [key, value] of Object.entries(source).slice(0, 40)) {
    if (["sid", "attempt_id", "checkout_reference", "email", "message"].includes(key)) continue;
    if (["string", "number", "boolean"].includes(typeof value) || value === null) props[cleanText(key, 80)] = typeof value === "string" ? value.slice(0, 1000) : value;
  }
  await env.DB.prepare("INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, '')")
      .bind(crypto.randomUUID(), name, path, JSON.stringify(props), new Date().toISOString()).run();
  return json({ ok: true }, 202);
}

export async function handleSiteApi(request, env, _ctx, url) {
  if (url.pathname === "/api/_site/contact") return contact(request, env);
  if (url.pathname === "/api/_site/events") return events(request, env);
  if (url.pathname === "/api/pay/status") return json({ ready: false, keysBound: false, mode: "setup", publicSalesAllowed: false, project: env.SHIPSITE_PROJECT_ID || null, products: [] });
  if (url.pathname.startsWith("/api/")) return json({ ok: false, error: "not_found" }, 404);
  return null;
}
