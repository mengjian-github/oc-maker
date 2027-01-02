// Oc Maker API: contact, site events, and the Stripe checkout/plan endpoints.
// Mounted from worker.mjs before the static ASSETS fetch.

const EVENT_NAME_RE = /^[a-z][a-z0-9_]{1,39}$/;
const SERVER_ONLY_EVENTS = new Set([
  "purchase",
  "refund",
  "paid_task",
  "checkout_started",
  "checkout_completed",
  "checkout_expired",
  "payment_failed",
  "checkout_error",
  "payment_succeeded",
]);

const TIERS = [
  {
    id: "free",
    name: "Free",
    billingPeriod: "none",
    priceUsd: 0,
    limits: { export_px: 1024, transparent_png: true, saved_characters: 0, expression_packs_per_month: 0 },
    entitlements: [
      "Compose a full-body character from 7 layered parts with live preview — no sign-up needed",
      "Lock any layer and randomize the rest, undo and reset as often as you like",
      "Download a 1024 × 1024 transparent PNG and a character sheet with your picks",
      "Export as many times as you want — rendering happens in your browser, with no export count metered",
    ],
    checkout: "disabled",
  },
  {
    id: "pro",
    name: "Pro",
    billingPeriod: "month",
    priceUsd: 4.99,
    mostPopular: true,
    limits: { export_px: 2048, transparent_png: true, saved_characters: 30, expression_packs_per_month: 10 },
    entitlements: [
      "Take your own character home at 2048 × 2048 with a transparent background — sharper linework and a print-usable file",
      "Get a matching expression set (at least 4 expressions: neutral, happy, angry, sad) rendered from your character",
      "Keep up to 30 characters saved in this browser and pick any of them up again",
      "Same instant, ad-free editing you already used for free",
    ],
    checkout: "enabled",
    introOffer: {
      kind: "first_period_price",
      priceUsd: 1.99,
      label: "$1.99 for your first month — new customers only, then $4.99/month",
    },
  },
  {
    id: "pro-annual",
    name: "Pro",
    billingPeriod: "year",
    annualOf: "pro",
    priceUsd: 49.99,
    limits: { export_px: 2048, transparent_png: true, saved_characters: 30, expression_packs_per_month: 10 },
    entitlements: [
      "Take your own character home at 2048 × 2048 with a transparent background — sharper linework and a print-usable file",
      "Get a matching expression set (at least 4 expressions: neutral, happy, angry, sad) rendered from your character",
      "Keep up to 30 characters saved in this browser and pick any of them up again",
      "Same instant, ad-free editing you already used for free",
    ],
    checkout: "enabled",
  },
  {
    id: "studio",
    name: "Studio",
    billingPeriod: "month",
    priceUsd: 9.99,
    limits: { export_px: 4096, transparent_png: true, saved_characters: 100, expression_packs_per_month: 30 },
    entitlements: [
      "Ship at 4096 × 4096 transparent PNG — high enough for covers, posters and printed sheets",
      "Get up to 30 expression sets a month for comic panels, reaction images and commission sheets",
      "Keep 100 characters saved in this browser, each editable when you come back",
      "Everything in Pro, with more room for a whole cast",
    ],
    checkout: "enabled",
  },
  {
    id: "studio-annual",
    name: "Studio",
    billingPeriod: "year",
    annualOf: "studio",
    priceUsd: 99.99,
    limits: { export_px: 4096, transparent_png: true, saved_characters: 100, expression_packs_per_month: 30 },
    entitlements: [
      "Ship at 4096 × 4096 transparent PNG — high enough for covers, posters and printed sheets",
      "Get up to 30 expression sets a month for comic panels, reaction images and commission sheets",
      "Keep 100 characters saved in this browser, each editable when you come back",
      "Everything in Pro, with more room for a whole cast",
    ],
    checkout: "enabled",
  },
  {
    id: "pro-pass",
    name: "7-Day Pro Pass",
    billingPeriod: "none",
    priceUsd: 2.99,
    passDays: 7,
    limits: { export_px: 2048, transparent_png: true, saved_characters: 30, expression_packs_per_month: 10 },
    entitlements: [
      "Finish this week's character at 2048 × 2048 transparent and grab an expression set — for 7 days",
      "Keep up to 30 characters saved in this browser during your pass",
      "One payment of $2.99, no subscription and no renewal",
    ],
    checkout: "enabled",
  },
];

const ENTRY_OFFER = { id: "pro-intro", tierId: "pro" };

const PRICE_ENV = {
  pro: "STRIPE_PRICE_PRO",
  "pro-annual": "STRIPE_PRICE_PRO_ANNUAL",
  studio: "STRIPE_PRICE_STUDIO",
  "studio-annual": "STRIPE_PRICE_STUDIO_ANNUAL",
  "pro-pass": "STRIPE_PRICE_PRO_PASS",
};

function isProduction(env) {
  return String(env.SHIPSITE_ENVIRONMENT ?? "").toLowerCase() === "production";
}

function paymentConfig(env) {
  const live = isProduction(env);
  const key = live ? env.PAYMENT_SECRET_KEY : env.PAYMENT_TEST_SECRET_KEY;
  const webhookSecret = live ? env.PAYMENT_WEBHOOK_SECRET : env.PAYMENT_TEST_WEBHOOK_SECRET;
  const prices = {};
  for (const [tier, name] of Object.entries(PRICE_ENV)) {
    const value = env[name];
    if (value) prices[tier] = value;
  }
  return {
    live,
    mode: live ? "live" : "test",
    key: key || "",
    webhookSecret: webhookSecret || "",
    prices,
    // First-month Pro offer: a Stripe promotion code restricted to
    // first-time customers (restrictions.first_time_transaction), never a
    // plain coupon every returning buyer could reuse.
    introPromo: env.STRIPE_INTRO_PROMO || "",
  };
}

function siteOrigin(request, env) {
  const configured = env.NEXT_PUBLIC_SITE_URL;
  if (configured) return String(configured).replace(/\/+$/, "");
  const url = new URL(request.url);
  return url.origin;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function html(title, body, status = 200) {
  const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><style>body{margin:0;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;background:#f7f4ef;color:#241f1c;display:grid;place-items:center;min-height:100vh;padding:24px}main{max-width:32rem;background:#fff;border:1px solid #ded7cf;border-radius:16px;padding:28px 28px 24px;box-shadow:0 2px 0 #e6e0d8}h1{font-size:1.4rem;margin:0 0 10px}p{line-height:1.55;margin:0 0 12px}a{color:#1d4ed8;font-weight:600}</style></head><body><main><h1>${title}</h1>${body}<p><a href="/">Back to the OC maker</a></p></main></body></html>`;
  return new Response(page, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function redirect(location, status = 302) {
  return new Response(null, { status, headers: { Location: location, "Cache-Control": "no-store" } });
}

async function readJson(request, limit = 64 * 1024) {
  const text = await request.text();
  if (text.length > limit) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function newId(prefix) {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return prefix + [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function cleanEmail(value) {
  const email = String(value ?? "").trim();
  if (!email || email.length > 254) return "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "";
  return email;
}

// ---------------------------------------------------------------------------
// contact
// ---------------------------------------------------------------------------
async function handleContact(request, env) {
  const body = await readJson(request);
  if (!body || typeof body !== "object") return json({ ok: false, error: "bad_request" }, 400);
  const email = cleanEmail(body.email);
  const message = String(body.message ?? "").trim();
  const name = String(body.name ?? "").trim().slice(0, 120);
  if (!email) return json({ ok: false, error: "email_required" }, 400);
  if (!message || message.length > 5000) return json({ ok: false, error: "message_required" }, 400);
  if (!env.DB) return json({ ok: false, error: "not_configured" }, 503);
  const id = newId("msg_");
  const createdAt = new Date().toISOString();
  const path = typeof body.path === "string" ? body.path.slice(0, 200) : "/contact/";
  try {
    await env.DB.prepare(
      "INSERT INTO shipsite_contact_messages (id, path, payload, created_at) VALUES (?, ?, ?, ?)",
    )
      .bind(id, path, JSON.stringify({ name, email, message }), createdAt)
      .run();
  } catch {
    return json({ ok: false, error: "store_failed" }, 500);
  }
  return json({ ok: true, id });
}

// ---------------------------------------------------------------------------
// site events
// ---------------------------------------------------------------------------
async function handleEvent(request, env) {
  const body = await readJson(request);
  if (!body || typeof body !== "object") return json({ ok: false, error: "bad_request" }, 400);
  const name = String(body.name ?? "");
  if (!name) return json({ ok: false, error: "name_required" }, 400);
  if (SERVER_ONLY_EVENTS.has(name)) return json({ ok: false, error: "server_only_event" }, 400);
  if (!EVENT_NAME_RE.test(name)) return json({ ok: false, error: "invalid_event" }, 400);
  const path = typeof body.path === "string" ? body.path.slice(0, 300) : "/";
  const sid = typeof body.sid === "string" && body.sid ? body.sid.slice(0, 80) : "";
  const rawProps = body.props && typeof body.props === "object" ? body.props : {};
  const props = { ...rawProps };
  if (!sid) {
    delete props.attempt_id;
    delete props.checkout_ref;
    delete props.checkout_session_id;
  }
  if (env.SHIPSITE_EVENT_VERSION) props.site_version_id = env.SHIPSITE_EVENT_VERSION;
  else if (!props.site_version_id) props.site_version_id = null;
  if (!env.DB) return json({ ok: false, error: "events_not_configured" }, 503);
  try {
    await env.DB.prepare("INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(newId("evt_"), name, path, JSON.stringify(props), new Date().toISOString(), sid)
      .run();
  } catch {
    return json({ ok: false, error: "event_store_failed" }, 500);
  }
  return json({ ok: true, stored: true });
}

// ---------------------------------------------------------------------------
// payments
// ---------------------------------------------------------------------------
async function stripeFetch(config, path, params, method = "POST") {
  const form = new URLSearchParams();
  const add = (key, value) => {
    if (value === undefined || value === null) return;
    form.append(key, String(value));
  };
  for (const [key, value] of Object.entries(params ?? {})) {
    if (Array.isArray(value)) value.forEach((item, index) => add(`${key}[${index}]`, item));
    else if (value && typeof value === "object") {
      for (const [inner, innerValue] of Object.entries(value)) add(`${key}[${inner}]`, innerValue);
    } else add(key, value);
  }
  const url = `https://api.stripe.com/v1${path}`;
  const init =
    method === "GET"
      ? { method: "GET", headers: { Authorization: `Bearer ${config.key}` } }
      : {
          method: "POST",
          headers: {
            Authorization: `Bearer ${config.key}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: form.toString(),
        };
  const res = await fetch(url, init);
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  return { ok: res.ok, status: res.status, data };
}

async function handlePayStatus(env) {
  const config = paymentConfig(env);
  const products = {};
  for (const [tier, priceId] of Object.entries(config.prices)) products[tier] = priceId;
  const keysBound = Boolean(config.key && Object.keys(config.prices).length > 0);
  return json({
    ready: keysBound,
    keysBound,
    mode: config.key ? config.mode : "setup",
    project: env.SHIPSITE_PROJECT_ID ?? null,
    products,
    entryOffer: ENTRY_OFFER,
  });
}

async function handlePayPlan() {
  return json({
    project: null,
    tiers: TIERS,
    plans: TIERS,
    offers: [
      {
        id: ENTRY_OFFER.id,
        tierId: ENTRY_OFFER.tierId,
        kind: "first_period_price",
        priceUsd: 1.99,
        regularPriceUsd: 4.99,
        period: "month",
        label: "$1.99 for your first month — new customers only, then $4.99/month",
      },
    ],
    entryOffer: ENTRY_OFFER,
    free: TIERS[0].limits,
  });
}

async function insertEvent(env, name, path, props, sid = "") {
  if (!env.DB) return;
  try {
    await env.DB.prepare("INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(newId("evs_"), name, path, JSON.stringify(props), new Date().toISOString(), sid)
      .run();
  } catch {
    /* event storage is best effort */
  }
}

async function handlePayCheckout(request, env) {
  const url = new URL(request.url);
  const plan = String(url.searchParams.get("plan") ?? "").trim();
  const tier = TIERS.find((item) => item.id === plan && item.checkout === "enabled");
  if (!tier) {
    return html(
      "That plan is not available",
      `<p>We could not find a plan called “${plan.replace(/[<>&"]/g, "")}”. The plans on sale are Pro, Studio and the 7-Day Pro Pass.</p>`,
      404,
    );
  }
  const config = paymentConfig(env);
  const priceId = config.prices[tier.id];
  if (!config.key || !priceId) {
    return html(
      "Payments are not connected yet",
      "<p>Checkout opens as soon as payments are switched on for this site. The OC maker and its free transparent PNG export work right now and need no account.</p>",
      503,
    );
  }
  const origin = siteOrigin(request, env);
  const orderId = newId("ord_");
  const mode = tier.billingPeriod === "none" ? "payment" : "subscription";
  const metadata = {
    shipsite_project_id: env.SHIPSITE_PROJECT_ID ?? "",
    shipsite_tier_id: tier.id,
    order_id: orderId,
  };
  const params = {
    mode,
    line_items: undefined,
    success_url: `${origin}/api/pay/return?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/pricing/`,
    client_reference_id: orderId,
    metadata,
    "line_items[0][price]": priceId,
    "line_items[0][quantity]": 1,
  };
  if (mode === "subscription") params["subscription_data[metadata]"] = metadata;
  if (tier.id === "pro" && config.introPromo) params["discounts[0][promotion_code]"] = config.introPromo;
  const result = await stripeFetch(config, "/checkout/sessions", params);
  if (!result.ok || !result.data?.url) {
    return html(
      "Checkout could not start",
      "<p>The payment provider did not answer. Nothing was charged — please try again in a minute.</p>",
      502,
    );
  }
  if (env.DB) {
    try {
      await env.DB.prepare(
        "INSERT INTO shipsite_orders (order_id, project_id, mode, tier_id, period, amount_usd, currency, status, provider, provider_session_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
        .bind(
          orderId,
          env.SHIPSITE_PROJECT_ID ?? "",
          config.mode,
          tier.id,
          tier.billingPeriod,
          tier.priceUsd,
          "usd",
          "pending",
          "stripe",
          result.data.id ?? "",
          new Date().toISOString(),
        )
        .run();
    } catch {
      /* the order row is recreated on return if needed */
    }
  }
  return redirect(result.data.url, 303);
}

async function grantForSession(env, config, session) {
  const metadata = session?.metadata ?? {};
  const project = env.SHIPSITE_PROJECT_ID ?? "";
  if (!project || metadata.shipsite_project_id !== project) return { granted: false, reason: "project_mismatch" };
  if (session.payment_status !== "paid" && session.status !== "complete") return { granted: false, reason: "unpaid" };
  const tierId = metadata.shipsite_tier_id;
  const tier = TIERS.find((item) => item.id === tierId);
  if (!tier) return { granted: false, reason: "unknown_tier" };
  const orderId = metadata.order_id || session.client_reference_id || session.id;
  if (!env.DB) return { granted: false, reason: "no_db" };
  const now = new Date().toISOString();
  try {
    await env.DB.prepare(
      "INSERT INTO shipsite_orders (order_id, project_id, mode, tier_id, period, amount_usd, currency, status, provider, provider_session_id, buyer_email, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(order_id) DO UPDATE SET status = 'paid', provider_session_id = excluded.provider_session_id, buyer_email = COALESCE(excluded.buyer_email, shipsite_orders.buyer_email)",
    )
      .bind(
        orderId,
        project,
        config.mode,
        tier.id,
        tier.billingPeriod,
        (session.amount_total ?? Math.round(tier.priceUsd * 100)) / 100,
        String(session.currency ?? "usd"),
        "paid",
        "stripe",
        session.id ?? "",
        session.customer_details?.email ?? null,
        now,
      )
      .run();
    const entitlementId = `ent_${config.mode}_${orderId}`;
    await env.DB.prepare(
      "INSERT OR IGNORE INTO shipsite_entitlements (id, order_id, tier_id, mode, buyer_email, granted_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
      .bind(entitlementId, orderId, tier.id, config.mode, session.customer_details?.email ?? null, now, null)
      .run();
    await insertEvent(
      env,
      "purchase",
      "/api/pay/return",
      {
        tier_id: tier.id,
        amount_usd: (session.amount_total ?? Math.round(tier.priceUsd * 100)) / 100,
        currency: String(session.currency ?? "usd"),
        provider: "stripe",
        order_id: orderId,
        site_version_id: env.SHIPSITE_EVENT_VERSION ?? null,
      },
      "",
    );
    // One payment_succeeded per order, even when both the webhook and the
    // return page reach this grant for the same checkout session.
    const alreadyPaid = await env.DB.prepare(
      "SELECT id FROM shipsite_events WHERE name = 'payment_succeeded' AND props LIKE ? LIMIT 1",
    )
      .bind(`%"order_id":"${orderId}"%`)
      .first();
    if (!alreadyPaid) {
      await insertEvent(
        env,
        "payment_succeeded",
        "/api/pay/webhook",
        {
          tier_id: tier.id,
          provider: "stripe",
          order_id: orderId,
          site_version_id: env.SHIPSITE_EVENT_VERSION ?? null,
        },
        "",
      );
    }
  } catch {
    return { granted: false, reason: "store_failed" };
  }
  return { granted: true, tierId: tier.id, orderId };
}

async function handlePayReturn(request, env) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("session_id") ?? "";
  const origin = siteOrigin(request, env);
  const config = paymentConfig(env);
  if (!sessionId || !config.key) return redirect(`${origin}/?checkout=pending`, 302);
  const result = await stripeFetch(config, `/checkout/sessions/${encodeURIComponent(sessionId)}`, null, "GET");
  if (!result.ok || !result.data) return redirect(`${origin}/?checkout=pending`, 302);
  const grant = await grantForSession(env, config, result.data);
  return redirect(grant.granted ? `${origin}/?checkout=success&tier=${encodeURIComponent(grant.tierId)}` : `${origin}/?checkout=pending`, 302);
}

async function verifyStripeSignature(payload, header, secret) {
  if (!header || !secret) return false;
  const parts = String(header)
    .split(",")
    .map((part) => part.trim().split("="));
  const timestamp = parts.find(([key]) => key === "t")?.[1];
  const signatures = parts.filter(([key]) => key === "v1").map(([, value]) => value);
  if (!timestamp || !signatures.length) return false;
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > 300) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${timestamp}.${payload}`));
  const expected = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return signatures.some((candidate) => {
    if (candidate.length !== expected.length) return false;
    let diff = 0;
    for (let i = 0; i < candidate.length; i += 1) diff |= candidate.charCodeAt(i) ^ expected.charCodeAt(i);
    return diff === 0;
  });
}

async function handlePayWebhook(request, env) {
  const config = paymentConfig(env);
  const payload = await request.text();
  const signature = request.headers.get("stripe-signature") ?? "";
  // Direct Stripe delivery is disabled on an unregistered preview. Never use a live secret there.
  const preview = env.SHIPSITE_ENVIRONMENT === "preview";
  const secret = preview
    ? env.PAYMENT_TEST_WEBHOOK_SECRET || env.STRIPE_TEST_WEBHOOK_SECRET
    : env.SHIPSITE_ENVIRONMENT === "production" ? config.webhookSecret || env.STRIPE_WEBHOOK_SECRET : undefined;
  if (!secret) {
    if (preview) return json({ ok: false, error: "direct_webhook_disabled" }, 403);
    return json({ ok: false, error: "webhook_not_configured" }, 503);
  }
  const valid = await verifyStripeSignature(payload, signature, secret);
  if (!valid) return json({ ok: false, error: "bad_signature" }, 400);
  let event = null;
  try {
    event = JSON.parse(payload);
  } catch {
    return json({ ok: false, error: "bad_payload" }, 400);
  }
  const type = String(event?.type ?? "");
  const object = event?.data?.object ?? {};
  if (type === "checkout.session.completed" || type === "checkout.session.async_payment_succeeded") {
    await grantForSession(env, config, object);
  } else if (type === "checkout.session.expired") {
    await insertEvent(env, "checkout_expired", "/api/pay/webhook", {
      tier_id: object?.metadata?.shipsite_tier_id ?? null,
      provider: "stripe",
      order_id: object?.metadata?.order_id ?? null,
      site_version_id: env.SHIPSITE_EVENT_VERSION ?? null,
    });
  } else if (type === "charge.refunded") {
    const refundId = object?.id ?? "";
    if (env.DB && refundId) {
      try {
        await env.DB.prepare(
          "INSERT OR IGNORE INTO shipsite_refunds (id, order_id, amount_usd, created_at) VALUES (?, ?, ?, ?)",
        )
          .bind(`rf_${refundId}`, object?.metadata?.order_id ?? object?.payment_intent ?? "", (object?.amount_refunded ?? 0) / 100, new Date().toISOString())
          .run();
      } catch {
        /* refund bookkeeping is best effort */
      }
    }
    await insertEvent(env, "refund", "/api/pay/webhook", {
      provider: "stripe",
      refund_id: refundId,
      amount_usd: (object?.amount_refunded ?? 0) / 100,
      site_version_id: env.SHIPSITE_EVENT_VERSION ?? null,
    });
  }
  return json({ received: true });
}

async function handlePayPortal(request, env) {
  const config = paymentConfig(env);
  if (!config.key) {
    return html(
      "Payments are not connected yet",
      "<p>Billing management opens when payments are switched on. Nothing to cancel right now.</p>",
      503,
    );
  }
  const url = new URL(request.url);
  const orderId = url.searchParams.get("order") ?? "";
  const origin = siteOrigin(request, env);
  if (!orderId || !env.DB) return redirect(`${origin}/pricing/`, 302);
  let customer = "";
  try {
    const row = await env.DB.prepare("SELECT provider_customer_id FROM shipsite_orders WHERE order_id = ?").bind(orderId).first();
    customer = row?.provider_customer_id ?? "";
  } catch {
    customer = "";
  }
  if (!customer) return redirect(`${origin}/pricing/`, 302);
  const result = await stripeFetch(config, "/billing_portal/sessions", {
    customer,
    return_url: `${origin}/pricing/`,
  });
  if (result.ok && result.data?.url) return redirect(result.data.url, 303);
  return redirect(`${origin}/pricing/`, 302);
}

// Shared with the platform relay mount (lib/shipsite-relay.mjs): receives an
// already signature-verified, project-checked Stripe event and applies the
// same business effect as the direct webhook below.
export async function fulfillRelayEvent(event, env) {
  const config = paymentConfig(env);
  const type = String(event?.type ?? "");
  const object = event?.data?.object ?? {};
  if (type === "checkout.session.completed" || type === "checkout.session.async_payment_succeeded") {
    const grant = await grantForSession(env, config, object);
    if (!grant.granted && grant.reason !== "unpaid") return { received: false, error: grant.reason };
  } else if (type === "checkout.session.expired") {
    await insertEvent(env, "checkout_expired", "/api/pay/relay", {
      tier_id: object?.metadata?.shipsite_tier_id ?? null,
      provider: "stripe",
      order_id: object?.metadata?.order_id ?? null,
      site_version_id: env.SHIPSITE_EVENT_VERSION ?? null,
    });
  } else if (type === "charge.refunded") {
    const refundId = object?.id ?? "";
    if (env.DB && refundId) {
      try {
        await env.DB.prepare(
          "INSERT OR IGNORE INTO shipsite_refunds (id, order_id, amount_usd, created_at) VALUES (?, ?, ?, ?)",
        )
          .bind(`rf_${refundId}`, object?.metadata?.order_id ?? object?.payment_intent ?? "", (object?.amount_refunded ?? 0) / 100, new Date().toISOString())
          .run();
      } catch {
        /* refund bookkeeping is best effort */
      }
    }
    await insertEvent(env, "refund", "/api/pay/relay", {
      provider: "stripe",
      refund_id: refundId,
      amount_usd: (object?.amount_refunded ?? 0) / 100,
      site_version_id: env.SHIPSITE_EVENT_VERSION ?? null,
    });
  }
  return { received: true };
}

// ---------------------------------------------------------------------------
export async function handleApi(request, env) {
  const url = new URL(request.url);
  const pathname = url.pathname.replace(/\/+$/, "") || "/";
  if (!pathname.startsWith("/api/")) return null;
  const method = request.method.toUpperCase();
  const allow = (methods) => (methods.includes(method) ? null : json({ ok: false, error: "method_not_allowed" }, 405));

  if (pathname === "/api/auth/config") {
      return json({ sign_in_ready: false, unified_broker: false, providers: [] });
    }
    if (pathname === "/api/auth/me") {
      return json({ signedIn: false, user: null }, 401);
    }
    if (pathname === "/api/auth/logout") {
      return json({ ok: true });
    }
    if (pathname === "/api/contact" || pathname === "/api/_site/contact") {
    const bad = allow(["POST"]);
    if (bad) return bad;
    return handleContact(request, env);
  }
  if (pathname === "/api/_site/events") {
    const bad = allow(["POST"]);
    if (bad) return bad;
    return handleEvent(request, env);
  }
  if (pathname === "/api/pay/status") {
    const bad = allow(["GET", "HEAD"]);
    if (bad) return bad;
    return handlePayStatus(env);
  }
  if (pathname === "/api/pay/plan") {
    const bad = allow(["GET", "HEAD"]);
    if (bad) return bad;
    return handlePayPlan();
  }
  if (pathname === "/api/pay/checkout") {
    const bad = allow(["GET"]);
    if (bad) return bad;
    return handlePayCheckout(request, env);
  }
  if (pathname === "/api/pay/return") {
    const bad = allow(["GET"]);
    if (bad) return bad;
    return handlePayReturn(request, env);
  }
  if (pathname === "/api/pay/webhook") {
    const bad = allow(["POST"]);
    if (bad) return bad;
    return handlePayWebhook(request, env);
  }
  if (pathname === "/api/pay/portal") {
    const bad = allow(["GET", "POST"]);
    if (bad) return bad;
    return handlePayPortal(request, env);
  }
  return null;
}
