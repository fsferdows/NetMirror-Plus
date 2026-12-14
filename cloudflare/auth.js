/**
 * Authentication (Google Identity Services), Automatic 1-Month Free Trial,
 * VIP Passcodes & 99 BDT bKash Payment Gateway Backend
 * Uses Cloudflare D1 (`env.DB`) and Web Crypto HMAC-SHA256 signed cookies.
 */

const ONE_MONTH_MS = 30 * 24 * 60 * 60 * 1000;
const SESSION_TTL_MS = 365 * 24 * 60 * 60 * 1000;
const BD_OFFSET_MS = 6 * 60 * 60 * 1000;
const SESSION_COOKIE_NAME = "mh_session";
const ADMIN_SESSION_COOKIE_NAME = "mh_admin_session";
const ADMIN_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const VALID_VIP_PASSCODES = ["FSFERDOWS", "FARDIN KHAN", "ILOVEUU"];
const DEFAULT_BKASH_NUMBER = "01633309081";
const VIP_PRICE_BDT = 99;

const JSON_NO_STORE = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "X-Content-Type-Options": "nosniff",
};

function formatBdDateTime(ms) {
  const num = Number(ms || 0);
  if (!num || !Number.isFinite(num)) return "";
  const bd = new Date(num + BD_OFFSET_MS);
  const yyyy = bd.getUTCFullYear();
  const mm = String(bd.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(bd.getUTCDate()).padStart(2, "0");
  const hh = String(bd.getUTCHours()).padStart(2, "0");
  const mi = String(bd.getUTCMinutes()).padStart(2, "0");
  const ss = String(bd.getUTCSeconds()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss} +06:00`;
}

function timingSafeEqualStr(a, b) {
  const sA = String(a || "");
  const sB = String(b || "");
  if (sA.length !== sB.length || sA.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < sA.length; i++) {
    diff |= sA.charCodeAt(i) ^ sB.charCodeAt(i);
  }
  return diff === 0;
}

let schemaInitialized = false;

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...JSON_NO_STORE, ...extraHeaders },
  });
}

function getGoogleClientId(env) {
  return String(env?.GOOGLE_CLIENT_ID || "").trim();
}

function getSigningSecret(env) {
  return String(env?.AUTH_SECRET || env?.GOOGLE_CLIENT_ID || "moviehub-stream-d1-session-key");
}

function getBkashNumber(env) {
  return String(env?.BKASH_NUMBER || DEFAULT_BKASH_NUMBER).trim();
}

function getBkashMerchantConfig(env) {
  const appKey = String(env?.BKASH_APP_KEY || "").trim();
  const appSecret = String(env?.BKASH_APP_SECRET || "").trim();
  const username = String(env?.BKASH_USERNAME || "").trim();
  const password = String(env?.BKASH_PASSWORD || "").trim();
  const baseUrl = String(
    env?.BKASH_BASE_URL || "https://tokenized.pay.bka.sh/v1.2.0-beta"
  ).replace(/\/+$/g, "");
  return {
    configured: Boolean(appKey && appSecret && username && password),
    appKey,
    appSecret,
    username,
    password,
    baseUrl,
  };
}

function normalizePasscode(raw) {
  return String(raw || "").trim().toUpperCase().replace(/\s+/g, " ");
}

function isPasscodeValid(raw) {
  const norm = normalizePasscode(raw);
  const compact = norm.replace(/\s+/g, "");
  return VALID_VIP_PASSCODES.some((code) => {
    const cNorm = normalizePasscode(code);
    return norm === cNorm || compact === cNorm.replace(/\s+/g, "");
  });
}

function normalizeBdPhone(raw) {
  let digits = String(raw || "").replace(/\D+/g, "");
  if (digits.startsWith("8801") && digits.length === 13) {
    digits = digits.slice(2);
  }
  return /^01[3-9]\d{8}$/.test(digits) ? digits : "";
}

function normalizeTrxId(raw) {
  const clean = String(raw || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{8,16}$/.test(clean)) return "";
  // Reject obvious dummy strings like 00000000 or 12345678
  if (/^(.)\1{7,}$/.test(clean) || clean === "12345678" || clean === "123456789" || clean === "TEST1234") {
    return "";
  }
  return clean;
}

function getAdminCredentials(env) {
  const username = String(env?.ADMIN_USERNAME || "").trim();
  const password = String(env?.ADMIN_PASSWORD || "");
  return {
    configured: Boolean(username && password),
    username,
    password,
  };
}

async function getAdminCredentialFingerprint(creds, env) {
  const digest = await hmacSign(`${creds.username}:${creds.password}`, getSigningSecret(env));
  return digest.slice(0, 20);
}

async function createAdminSessionToken(creds, env) {
  const fp = await getAdminCredentialFingerprint(creds, env);
  const payload = toBase64Url(
    new TextEncoder().encode(
      JSON.stringify({
        sub: creds.username,
        role: "admin",
        fp,
        exp: Date.now() + ADMIN_SESSION_TTL_MS,
      })
    )
  );
  const sig = await hmacSign(payload, `${getSigningSecret(env)}:admin`);
  return `${payload}.${sig}`;
}

function buildAdminSessionCookie(token) {
  return `${ADMIN_SESSION_COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${Math.floor(ADMIN_SESSION_TTL_MS / 1000)}`;
}

function clearAdminSessionCookie() {
  return `${ADMIN_SESSION_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

function readNamedCookie(request, name) {
  const cookieHeader = request.headers.get("Cookie") || "";
  for (const part of cookieHeader.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return rest.join("=");
  }
  return "";
}

function readAdminToken(request) {
  const cookieToken = readNamedCookie(request, ADMIN_SESSION_COOKIE_NAME);
  if (cookieToken) return cookieToken;
  const authHeader = request.headers.get("Authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (bearer && bearer.includes(".")) return bearer;
  }
  return "";
}

async function authorizeAdmin(request, env) {
  const creds = getAdminCredentials(env);
  if (!creds.configured) {
    return { authorized: false, configured: false, username: null };
  }
  const token = readAdminToken(request);
  if (!token || !token.includes(".")) {
    return { authorized: false, configured: true, username: null };
  }
  const [payload, sig] = token.split(".");
  if (!payload || !sig) {
    return { authorized: false, configured: true, username: null };
  }
  const expectedSig = await hmacSign(payload, `${getSigningSecret(env)}:admin`);
  if (!timingSafeEqualStr(sig, expectedSig)) {
    return { authorized: false, configured: true, username: null };
  }
  try {
    const data = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    const expectedFp = await getAdminCredentialFingerprint(creds, env);
    const roleOk = data?.role === "admin";
    const subOk = timingSafeEqualStr(String(data?.sub || ""), creds.username);
    const fpOk = timingSafeEqualStr(String(data?.fp || ""), expectedFp);
    const expOk = Number(data?.exp || 0) > Date.now();
    if (roleOk && subOk && fpOk && expOk) {
      return { authorized: true, configured: true, username: creds.username };
    }
  } catch {
    // malformed payload
  }
  return { authorized: false, configured: true, username: null };
}

function formatRemainingDuration(expiresAt, now = Date.now()) {
  const diff = Number(expiresAt || 0) - now;
  if (diff <= 0) return "Expired";
  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  if (days > 0) return `${days}d ${hours}h left`;
  const mins = Math.max(1, Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000)));
  return hours > 0 ? `${hours}h ${mins}m left` : `${mins}m left`;
}

function toBase64Url(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(str) {
  const pad = "=".repeat((4 - (str.length % 4)) % 4);
  const b64 = (str + pad).replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function hmacSign(message, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return toBase64Url(new Uint8Array(sig));
}

async function createSessionToken(sub, secret) {
  const payload = toBase64Url(
    new TextEncoder().encode(JSON.stringify({ sub, exp: Date.now() + SESSION_TTL_MS }))
  );
  const sig = await hmacSign(payload, secret);
  return `${payload}.${sig}`;
}

function buildSessionCookie(token) {
  return `${SESSION_COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`;
}

async function verifySessionToken(token, secret) {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = await hmacSign(payload, secret);
  if (!timingSafeEqualStr(sig, expected)) return null;
  try {
    const data = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    if (!data?.sub || !data?.exp || data.exp < Date.now()) return null;
    return data.sub;
  } catch {
    return null;
  }
}

function readSessionCookie(request) {
  const cookieHeader = request.headers.get("Cookie") || "";
  for (const part of cookieHeader.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === SESSION_COOKIE_NAME) return rest.join("=");
  }
  return "";
}

function readAuthToken(request) {
  const cookieToken = readSessionCookie(request);
  if (cookieToken) return cookieToken;
  const authHeader = request.headers.get("Authorization") || "";
  if (authHeader.startsWith("Bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (bearer && bearer.includes(".")) return bearer;
  }
  return "";
}

function buildVipState(row) {
  const now = Date.now();
  const expiresAt = Number(row?.vip_expires_at || 0);
  const activatedAt = Number(row?.vip_activated_at || 0);
  const trialUsed = Number(row?.trial_used || 0) === 1;
  const rawPlan = String(row?.plan_type || "free");
  const active = expiresAt > now;
  const daysRemaining = active ? Math.max(1, Math.ceil((expiresAt - now) / (24 * 60 * 60 * 1000))) : 0;
  const planType = active
    ? (rawPlan === "trial" || row?.vip_code === "FREE-TRIAL-30D" ? "trial" : "vip")
    : "free";

  return {
    active,
    planType,
    isTrial: planType === "trial",
    trialUsed,
    trialExpired: trialUsed && !active,
    code: active ? row?.vip_code || null : null,
    activatedAt: active ? activatedAt : null,
    expiresAt: active ? expiresAt : null,
    daysRemaining,
    durationDays: 30,
    priceBdt: VIP_PRICE_BDT,
  };
}

function sanitizeUser(row) {
  if (!row) return null;
  return {
    sub: row.google_sub,
    email: row.email,
    name: row.name || row.email,
    avatarUrl: row.avatar_url || "",
    trialUsed: Number(row.trial_used || 0) === 1,
    planType: row.plan_type || "free",
  };
}

async function ensureSchema(db) {
  if (schemaInitialized) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS users (
        google_sub TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        name TEXT,
        avatar_url TEXT,
        trial_used INTEGER NOT NULL DEFAULT 0,
        plan_type TEXT NOT NULL DEFAULT 'free',
        vip_code TEXT,
        vip_activated_at INTEGER,
        vip_expires_at INTEGER,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )`
    )
    .run();

  const migrations = [
    "ALTER TABLE users ADD COLUMN trial_used INTEGER NOT NULL DEFAULT 0",
    "ALTER TABLE users ADD COLUMN plan_type TEXT NOT NULL DEFAULT 'free'",
    "ALTER TABLE users ADD COLUMN login_count INTEGER NOT NULL DEFAULT 1",
    "ALTER TABLE users ADD COLUMN last_login_at INTEGER",
    "ALTER TABLE users ADD COLUMN login_date_time TEXT",
    "ALTER TABLE users ADD COLUMN vip_started_date_time TEXT",
    "ALTER TABLE users ADD COLUMN vip_expires_date_time TEXT",
    "ALTER TABLE users ADD COLUMN subscription_status TEXT NOT NULL DEFAULT 'free'",
    "ALTER TABLE users ADD COLUMN renewed_count INTEGER NOT NULL DEFAULT 0",
  ];
  for (const sql of migrations) {
    try {
      await db.prepare(sql).run();
    } catch {
      // Column already exists
    }
  }

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS subscription_history (
        id TEXT PRIMARY KEY,
        google_sub TEXT NOT NULL,
        email TEXT NOT NULL,
        name TEXT,
        event_type TEXT NOT NULL,
        plan_type TEXT NOT NULL,
        vip_code TEXT,
        amount_bdt INTEGER NOT NULL DEFAULT 0,
        trx_id TEXT,
        started_at INTEGER NOT NULL,
        expires_at INTEGER,
        started_date_time TEXT NOT NULL,
        expires_date_time TEXT,
        created_at INTEGER NOT NULL
      )`
    )
    .run();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS bkash_payments (
        id TEXT PRIMARY KEY,
        google_sub TEXT NOT NULL,
        email TEXT,
        amount_bdt INTEGER NOT NULL DEFAULT 99,
        receiver_number TEXT NOT NULL,
        sender_number TEXT,
        trx_id TEXT UNIQUE,
        payment_mode TEXT NOT NULL DEFAULT 'personal_bkash',
        gateway_payment_id TEXT,
        status TEXT NOT NULL,
        activated_at INTEGER,
        expires_at INTEGER,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )`
    )
    .run();

  const paymentMigrations = [
    "ALTER TABLE bkash_payments ADD COLUMN submitted_date_time TEXT",
    "ALTER TABLE bkash_payments ADD COLUMN reviewed_date_time TEXT",
    "ALTER TABLE bkash_payments ADD COLUMN reviewed_by TEXT",
    "ALTER TABLE bkash_payments ADD COLUMN admin_note TEXT",
  ];
  for (const sql of paymentMigrations) {
    try {
      await db.prepare(sql).run();
    } catch {
      // Column already exists
    }
  }

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS admin_login_attempts (
        ip TEXT PRIMARY KEY,
        failures INTEGER NOT NULL DEFAULT 0,
        first_failed_at INTEGER NOT NULL,
        blocked_until INTEGER NOT NULL DEFAULT 0
      )`
    )
    .run();

  schemaInitialized = true;
}

function serializeBkashPayment(row) {
  if (!row) return null;
  return {
    id: row.id,
    trxId: row.trx_id || "",
    senderNumber: row.sender_number || "",
    receiverNumber: row.receiver_number || DEFAULT_BKASH_NUMBER,
    amountBdt: Number(row.amount_bdt || VIP_PRICE_BDT),
    status: row.status || "pending_review",
    submittedDateTime: row.submitted_date_time || formatBdDateTime(row.created_at),
    reviewedDateTime: row.reviewed_date_time || "",
    adminNote: row.admin_note || "",
    createdAt: Number(row.created_at || 0),
    updatedAt: Number(row.updated_at || 0),
  };
}

async function getLatestUserBkashPayment(db, googleSub) {
  if (!db || !googleSub) return null;
  await ensureSchema(db);
  const row = await db
    .prepare(
      `SELECT * FROM bkash_payments
       WHERE google_sub = ? AND status IN ('pending_review', 'verified', 'completed', 'declined', 'revoked')
       ORDER BY created_at DESC LIMIT 1`
    )
    .bind(googleSub)
    .first();
  return serializeBkashPayment(row);
}

async function recordSubscriptionEvent(db, evt) {
  if (!db) return;
  const now = evt.createdAt || Date.now();
  await db
    .prepare(
      `INSERT INTO subscription_history
       (id, google_sub, email, name, event_type, plan_type, vip_code, amount_bdt, trx_id, started_at, expires_at, started_date_time, expires_date_time, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      crypto.randomUUID(),
      evt.googleSub,
      evt.email || "",
      evt.name || "",
      evt.eventType,
      evt.planType,
      evt.vipCode || null,
      Number(evt.amountBdt || 0),
      evt.trxId || null,
      evt.startedAt,
      evt.expiresAt || null,
      formatBdDateTime(evt.startedAt),
      evt.expiresAt ? formatBdDateTime(evt.expiresAt) : null,
      now
    )
    .run();
}

export async function syncExpiredSubscriptions(db, now = Date.now(), targetSub = null) {
  if (!db) return 0;
  await ensureSchema(db);
  const query = targetSub
    ? `SELECT google_sub, email, name, plan_type, vip_code, vip_activated_at, vip_expires_at
       FROM users
       WHERE google_sub = ? AND vip_expires_at IS NOT NULL AND vip_expires_at <= ?
         AND (plan_type IN ('trial', 'vip') OR subscription_status IN ('trial_active', 'vip_active'))`
    : `SELECT google_sub, email, name, plan_type, vip_code, vip_activated_at, vip_expires_at
       FROM users
       WHERE vip_expires_at IS NOT NULL AND vip_expires_at <= ?
         AND (plan_type IN ('trial', 'vip') OR subscription_status IN ('trial_active', 'vip_active'))`;

  const stmt = targetSub ? db.prepare(query).bind(targetSub, now) : db.prepare(query).bind(now);
  const { results } = await stmt.all();
  const expiredRows = results || [];

  for (const row of expiredRows) {
    await recordSubscriptionEvent(db, {
      googleSub: row.google_sub,
      email: row.email,
      name: row.name,
      eventType: "vip_expired",
      planType: row.plan_type || "free",
      vipCode: row.vip_code || null,
      amountBdt: 0,
      startedAt: Number(row.vip_activated_at || now),
      expiresAt: Number(row.vip_expires_at || now),
      createdAt: now,
    });
  }

  if (expiredRows.length > 0) {
    if (targetSub) {
      await db
        .prepare(
          `UPDATE users
           SET plan_type = 'free', subscription_status = 'expired', vip_code = NULL, updated_at = ?
           WHERE google_sub = ? AND vip_expires_at IS NOT NULL AND vip_expires_at <= ?`
        )
        .bind(now, targetSub, now)
        .run();
    } else {
      await db
        .prepare(
          `UPDATE users
           SET plan_type = 'free', subscription_status = 'expired', vip_code = NULL, updated_at = ?
           WHERE vip_expires_at IS NOT NULL AND vip_expires_at <= ?
             AND (plan_type IN ('trial', 'vip') OR subscription_status IN ('trial_active', 'vip_active'))`
        )
        .bind(now, now)
        .run();
    }
  }
  return expiredRows.length;
}

async function applyPaidVipRenewal(db, userRow, { vipCode, amountBdt = 0, trxId = null, eventType = "vip_renewed_bkash", now = Date.now() }) {
  const baseStart = Math.max(now, Number(userRow?.vip_expires_at || 0));
  const expiresAt = baseStart + ONE_MONTH_MS;
  const startedStr = formatBdDateTime(now);
  const expiresStr = formatBdDateTime(expiresAt);

  await db
    .prepare(
      `UPDATE users
       SET plan_type = 'vip',
           subscription_status = 'vip_active',
           vip_code = ?,
           vip_activated_at = ?,
           vip_expires_at = ?,
           vip_started_date_time = ?,
           vip_expires_date_time = ?,
           trial_used = 1,
           renewed_count = COALESCE(renewed_count, 0) + 1,
           updated_at = ?
       WHERE google_sub = ?`
    )
    .bind(vipCode, now, expiresAt, startedStr, expiresStr, now, userRow.google_sub)
    .run();

  await recordSubscriptionEvent(db, {
    googleSub: userRow.google_sub,
    email: userRow.email,
    name: userRow.name,
    eventType,
    planType: "vip",
    vipCode,
    amountBdt,
    trxId,
    startedAt: now,
    expiresAt,
    createdAt: now,
  });

  return expiresAt;
}

async function getAuthenticatedUserRow(request, env) {
  if (!env?.DB) return null;
  const token = readAuthToken(request);
  if (!token) return null;
  const sub = await verifySessionToken(token, getSigningSecret(env));
  if (!sub) return null;
  await ensureSchema(env.DB);
  await syncExpiredSubscriptions(env.DB, Date.now(), sub);
  return env.DB.prepare("SELECT * FROM users WHERE google_sub = ?").bind(sub).first();
}

async function requestBkashGrantToken(cfg) {
  const res = await fetch(`${cfg.baseUrl}/tokenized/checkout/token/grant`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      username: cfg.username,
      password: cfg.password,
    },
    body: JSON.stringify({
      app_key: cfg.appKey,
      app_secret: cfg.appSecret,
    }),
  });
  const data = await res.json();
  if (!res.ok || !data?.id_token) {
    throw new Error(data?.statusMessage || "Failed to obtain bKash checkout token");
  }
  return data.id_token;
}

async function createBkashTokenizedPayment(cfg, idToken, orderId, payerRef, callbackURL) {
  const res = await fetch(`${cfg.baseUrl}/tokenized/checkout/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      authorization: idToken,
      "x-app-key": cfg.appKey,
    },
    body: JSON.stringify({
      mode: "0011",
      payerReference: String(payerRef),
      callbackURL,
      amount: String(VIP_PRICE_BDT),
      currency: "BDT",
      intent: "sale",
      merchantInvoiceNumber: orderId,
    }),
  });
  const data = await res.json();
  if (!res.ok || !data?.bkashURL || !data?.paymentID) {
    throw new Error(data?.statusMessage || "bKash Create Payment failed");
  }
  return data;
}

async function executeBkashTokenizedPayment(cfg, idToken, paymentID) {
  const res = await fetch(`${cfg.baseUrl}/tokenized/checkout/execute`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      authorization: idToken,
      "x-app-key": cfg.appKey,
    },
    body: JSON.stringify({ paymentID }),
  });
  return res.json();
}

function generateOrderId() {
  const rand = crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  return `MH-${rand}`;
}

export async function handleAuthAndVipRoutes(request, env, pathname) {
  const googleClientId = getGoogleClientId(env);
  const bkashNumber = getBkashNumber(env);
  const bkashMerchant = getBkashMerchantConfig(env);

  if (pathname === "/api/auth/config" && request.method === "GET") {
    return jsonResponse({
      googleEnabled: Boolean(googleClientId),
      googleClientId,
      subscriptionDays: 30,
      freeTrialDays: 30,
      vipPriceBdt: VIP_PRICE_BDT,
      bkashEnabled: true,
      bkashNumber,
      bkashMode: bkashMerchant.configured ? "tokenized_api" : "personal_bkash",
    });
  }

  if (pathname === "/api/payment/bkash/config" && request.method === "GET") {
    return jsonResponse({
      enabled: true,
      amountBdt: VIP_PRICE_BDT,
      durationDays: 30,
      bkashNumber,
      gatewayMode: bkashMerchant.configured ? "tokenized_api" : "personal_bkash",
      merchantReady: bkashMerchant.configured,
    });
  }

  if (pathname === "/api/auth/logout" && request.method === "POST") {
    return jsonResponse(
      { ok: true },
      200,
      { "Set-Cookie": `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` }
    );
  }

  if (pathname === "/api/auth/google" && request.method === "POST") {
    if (!googleClientId) {
      return jsonResponse(
        { error: "Google Auth is not configured on the server (missing GOOGLE_CLIENT_ID)." },
        503
      );
    }
    if (!env?.DB) {
      return jsonResponse({ error: "Account database binding (DB) is not configured." }, 500);
    }

    let body = {};
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON body" }, 400);
    }
    const credential = String(body?.credential || "").trim();
    if (!credential) {
      return jsonResponse({ error: "Missing Google credential token" }, 400);
    }

    const verifyRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    if (!verifyRes.ok) {
      return jsonResponse({ error: "Invalid or expired Google Sign-In token" }, 401);
    }
    const profile = await verifyRes.json();
    if (profile.aud !== googleClientId) {
      return jsonResponse({ error: "Google token audience mismatch" }, 401);
    }
    if (!profile.sub || !profile.email || (profile.email_verified !== "true" && profile.email_verified !== true)) {
      return jsonResponse({ error: "Verified Google email is required" }, 401);
    }

    const now = Date.now();
    await ensureSchema(env.DB);

    const existing = await env.DB.prepare(
      "SELECT * FROM users WHERE google_sub = ? OR LOWER(email) = LOWER(?)"
    )
      .bind(profile.sub, profile.email)
      .first();

    let isNewUser = false;
    let trialGranted = false;

    const loginDateStr = formatBdDateTime(now);

    if (!existing) {
      // Brand new Google user -> grant automatic 1-month (30-day) Free Trial
      isNewUser = true;
      trialGranted = true;
      const trialExpiresAt = now + ONE_MONTH_MS;
      const trialExpStr = formatBdDateTime(trialExpiresAt);
      await env.DB.prepare(
        `INSERT INTO users
         (google_sub, email, name, avatar_url, trial_used, plan_type, subscription_status, vip_code,
          vip_activated_at, vip_expires_at, vip_started_date_time, vip_expires_date_time,
          login_count, last_login_at, login_date_time, renewed_count, created_at, updated_at)
         VALUES (?, ?, ?, ?, 1, 'trial', 'trial_active', 'FREE-TRIAL-30D', ?, ?, ?, ?, 1, ?, ?, 0, ?, ?)`
      )
        .bind(
          profile.sub,
          profile.email,
          profile.name || profile.email,
          profile.picture || "",
          now,
          trialExpiresAt,
          loginDateStr,
          trialExpStr,
          now,
          loginDateStr,
          now,
          now
        )
        .run();

      await recordSubscriptionEvent(env.DB, {
        googleSub: profile.sub,
        email: profile.email,
        name: profile.name || profile.email,
        eventType: "trial_activated",
        planType: "trial",
        vipCode: "FREE-TRIAL-30D",
        amountBdt: 0,
        startedAt: now,
        expiresAt: trialExpiresAt,
        createdAt: now,
      });
    } else {
      await syncExpiredSubscriptions(env.DB, now, existing.google_sub);
      const refreshedExisting = await env.DB.prepare("SELECT * FROM users WHERE google_sub = ?")
        .bind(existing.google_sub)
        .first();
      const targetRow = refreshedExisting || existing;
      const alreadyHadTrial = Number(targetRow.trial_used || 0) === 1;
      const currentlyActive = Number(targetRow.vip_expires_at || 0) > now;
      if (!alreadyHadTrial && !currentlyActive && !targetRow.vip_code) {
        trialGranted = true;
        const trialExpiresAt = now + ONE_MONTH_MS;
        const trialExpStr = formatBdDateTime(trialExpiresAt);
        await env.DB.prepare(
          `UPDATE users
           SET email = ?, name = ?, avatar_url = ?, trial_used = 1, plan_type = 'trial',
               subscription_status = 'trial_active', vip_code = 'FREE-TRIAL-30D',
               vip_activated_at = ?, vip_expires_at = ?, vip_started_date_time = ?, vip_expires_date_time = ?,
               login_count = COALESCE(login_count, 0) + 1, last_login_at = ?, login_date_time = ?, updated_at = ?
           WHERE google_sub = ?`
        )
          .bind(
            profile.email,
            profile.name || profile.email,
            profile.picture || "",
            now,
            trialExpiresAt,
            loginDateStr,
            trialExpStr,
            now,
            loginDateStr,
            now,
            existing.google_sub
          )
          .run();

        await recordSubscriptionEvent(env.DB, {
          googleSub: existing.google_sub,
          email: profile.email,
          name: profile.name || profile.email,
          eventType: "trial_activated",
          planType: "trial",
          vipCode: "FREE-TRIAL-30D",
          amountBdt: 0,
          startedAt: now,
          expiresAt: trialExpiresAt,
          createdAt: now,
        });
      } else {
        await env.DB.prepare(
          `UPDATE users
           SET email = ?, name = ?, avatar_url = ?,
               login_count = COALESCE(login_count, 0) + 1, last_login_at = ?, login_date_time = ?, updated_at = ?
           WHERE google_sub = ?`
        )
          .bind(profile.email, profile.name || profile.email, profile.picture || "", now, loginDateStr, now, existing.google_sub)
          .run();
      }
    }

    const row = await env.DB.prepare("SELECT * FROM users WHERE google_sub = ?")
      .bind(existing?.google_sub || profile.sub)
      .first();
    const sessionToken = await createSessionToken(row.google_sub, getSigningSecret(env));
    const latestBkashPayment = await getLatestUserBkashPayment(env.DB, row.google_sub);

    return jsonResponse(
      {
        ok: true,
        isNewUser,
        trialGranted,
        sessionToken,
        user: sanitizeUser(row),
        vip: buildVipState(row),
        latestBkashPayment,
      },
      200,
      {
        "Set-Cookie": buildSessionCookie(sessionToken),
      }
    );
  }

  if (pathname === "/api/auth/me" && request.method === "GET") {
    const row = await getAuthenticatedUserRow(request, env);
    if (!row) {
      return jsonResponse({
        authenticated: false,
        user: null,
        latestBkashPayment: null,
        vip: {
          active: false,
          planType: "free",
          isTrial: false,
          trialUsed: false,
          trialExpired: false,
          daysRemaining: 0,
          durationDays: 30,
          priceBdt: VIP_PRICE_BDT,
        },
      });
    }
    const refreshedToken = await createSessionToken(row.google_sub, getSigningSecret(env));
    const latestBkashPayment = await getLatestUserBkashPayment(env.DB, row.google_sub);
    return jsonResponse(
      {
        authenticated: true,
        sessionToken: refreshedToken,
        user: sanitizeUser(row),
        vip: buildVipState(row),
        latestBkashPayment,
      },
      200,
      {
        "Set-Cookie": buildSessionCookie(refreshedToken),
      }
    );
  }

  if (pathname === "/api/vip/status" && request.method === "GET") {
    const row = await getAuthenticatedUserRow(request, env);
    const latestBkashPayment = row ? await getLatestUserBkashPayment(env.DB, row.google_sub) : null;
    return jsonResponse({ vip: buildVipState(row), linkedToAccount: Boolean(row), latestBkashPayment });
  }

  if (pathname === "/api/payment/bkash/status" && request.method === "GET") {
    const row = await getAuthenticatedUserRow(request, env);
    if (!row) {
      return jsonResponse({ authenticated: false, vip: buildVipState(null), latestBkashPayment: null }, 200);
    }
    const latestBkashPayment = await getLatestUserBkashPayment(env.DB, row.google_sub);
    return jsonResponse({
      authenticated: true,
      vip: buildVipState(row),
      latestBkashPayment,
    });
  }

  if (pathname === "/api/vip/activate" && request.method === "POST") {
    let body = {};
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON body" }, 400);
    }
    const rawCode = normalizePasscode(body?.passcode || "");
    if (!isPasscodeValid(rawCode)) {
      return jsonResponse({ error: "Invalid VIP passcode. Please verify your code and try again." }, 400);
    }

    const now = Date.now();
    const row = await getAuthenticatedUserRow(request, env);

    if (row && env?.DB) {
      const expiresAt = await applyPaidVipRenewal(env.DB, row, {
        vipCode: rawCode,
        amountBdt: 0,
        eventType: "vip_activated_code",
        now,
      });
      const updated = await env.DB.prepare("SELECT * FROM users WHERE google_sub = ?")
        .bind(row.google_sub)
        .first();
      return jsonResponse({
        ok: true,
        linkedToAccount: true,
        vip: buildVipState(updated),
        expiresAt,
      });
    }

    const activatedAt = now;
    const expiresAt = activatedAt + ONE_MONTH_MS;
    return jsonResponse({
      ok: true,
      linkedToAccount: false,
      vip: {
        active: true,
        planType: "vip",
        isTrial: false,
        trialUsed: false,
        trialExpired: false,
        code: rawCode,
        activatedAt,
        expiresAt,
        daysRemaining: 30,
        durationDays: 30,
        priceBdt: VIP_PRICE_BDT,
      },
    });
  }

  // Create a 99 BDT bKash Payment Checkout Session
  if (pathname === "/api/payment/bkash/create" && request.method === "POST") {
    const row = await getAuthenticatedUserRow(request, env);
    if (!row || !env?.DB) {
      return jsonResponse(
        { error: "Please sign in with your Google Account before starting a bKash subscription payment." },
        401
      );
    }

    await ensureSchema(env.DB);
    const now = Date.now();
    const orderId = generateOrderId();
    const origin = new URL(request.url).origin;

    if (bkashMerchant.configured) {
      try {
        const idToken = await requestBkashGrantToken(bkashMerchant);
        const created = await createBkashTokenizedPayment(
          bkashMerchant,
          idToken,
          orderId,
          row.google_sub,
          `${origin}/api/payment/bkash/callback`
        );
        await env.DB.prepare(
          `INSERT INTO bkash_payments
           (id, google_sub, email, amount_bdt, receiver_number, payment_mode, gateway_payment_id, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, 'tokenized_gateway', ?, 'pending', ?, ?)`
        )
          .bind(orderId, row.google_sub, row.email, VIP_PRICE_BDT, bkashNumber, created.paymentID, now, now)
          .run();

        return jsonResponse({
          ok: true,
          mode: "tokenized_api",
          paymentOrderId: orderId,
          bkashURL: created.bkashURL,
          amountBdt: VIP_PRICE_BDT,
          durationDays: 30,
        });
      } catch (err) {
        return jsonResponse({ error: err?.message || "Failed to initialize bKash gateway." }, 502);
      }
    }

    await env.DB.prepare(
      `INSERT INTO bkash_payments
       (id, google_sub, email, amount_bdt, receiver_number, payment_mode, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'personal_bkash', 'pending', ?, ?)`
    )
      .bind(orderId, row.google_sub, row.email, VIP_PRICE_BDT, bkashNumber, now, now)
      .run();

    return jsonResponse({
      ok: true,
      mode: "personal_bkash",
      paymentOrderId: orderId,
      reference: orderId,
      bkashNumber,
      amountBdt: VIP_PRICE_BDT,
      durationDays: 30,
    });
  }

  // Callback handler when official bKash Merchant Tokenized Checkout redirects back
  if (pathname === "/api/payment/bkash/callback" && request.method === "GET") {
    const url = new URL(request.url);
    const paymentID = url.searchParams.get("paymentID") || "";
    const status = url.searchParams.get("status") || "";
    const origin = url.origin;

    if (!bkashMerchant.configured || !env?.DB || !paymentID || status !== "success") {
      return Response.redirect(`${origin}/?bkash=cancelled`, 302);
    }

    try {
      await ensureSchema(env.DB);
      const idToken = await requestBkashGrantToken(bkashMerchant);
      const execData = await executeBkashTokenizedPayment(bkashMerchant, idToken, paymentID);
      if (execData?.transactionStatus !== "Completed" || Number(execData?.amount) !== VIP_PRICE_BDT) {
        return Response.redirect(`${origin}/?bkash=failed`, 302);
      }

      const orderRow = await env.DB.prepare("SELECT * FROM bkash_payments WHERE gateway_payment_id = ?")
        .bind(paymentID)
        .first();
      if (!orderRow) {
        return Response.redirect(`${origin}/?bkash=notfound`, 302);
      }

      const now = Date.now();
      const userRow = await env.DB.prepare("SELECT * FROM users WHERE google_sub = ?")
        .bind(orderRow.google_sub)
        .first();
      const resolvedTrx = execData.trxID || orderRow.id;
      const expiresAt = await applyPaidVipRenewal(env.DB, userRow, {
        vipCode: `BKASH-${resolvedTrx}`,
        amountBdt: VIP_PRICE_BDT,
        trxId: resolvedTrx,
        eventType: "vip_renewed_bkash",
        now,
      });

      await env.DB.prepare(
        `UPDATE bkash_payments
         SET trx_id = ?, sender_number = ?, status = 'completed', activated_at = ?, expires_at = ?, updated_at = ?
         WHERE id = ?`
      )
        .bind(execData.trxID || paymentID, execData.customerMsisdn || "", now, expiresAt, now, orderRow.id)
        .run();

      return Response.redirect(`${origin}/?bkash=success`, 302);
    } catch {
      return Response.redirect(`${origin}/?bkash=error`, 302);
    }
  }

  // Personal bKash (01633309081) Send Money TrxID Verification & 30-Day Activation
  if (pathname === "/api/payment/bkash/verify" && request.method === "POST") {
    const row = await getAuthenticatedUserRow(request, env);
    if (!row || !env?.DB) {
      return jsonResponse(
        { error: "Please sign in with your Google Account first so your ৳99 VIP plan links to your account." },
        401
      );
    }

    let body = {};
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON body" }, 400);
    }

    const senderNumber = normalizeBdPhone(body?.senderNumber || "");
    const trxId = normalizeTrxId(body?.trxId || "");
    const paymentOrderId = String(body?.paymentOrderId || "").trim().toUpperCase();

    if (!senderNumber) {
      return jsonResponse(
        { error: "Enter a valid 11-digit Bangladeshi bKash number (e.g. 017XXXXXXXX)." },
        400
      );
    }
    if (!trxId) {
      return jsonResponse(
        { error: "Enter a valid bKash Transaction ID (TrxID, 8-16 alphanumeric characters)." },
        400
      );
    }

    await ensureSchema(env.DB);

    const duplicate = await env.DB.prepare("SELECT id, status FROM bkash_payments WHERE trx_id = ?")
      .bind(trxId)
      .first();
    if (duplicate) {
      return jsonResponse(
        { error: "This bKash Transaction ID (TrxID) has already been used." },
        409
      );
    }

    const now = Date.now();
    const submittedDateStr = formatBdDateTime(now);
    const orderId = paymentOrderId || generateOrderId();

    const existingOrder = await env.DB.prepare(
      "SELECT id FROM bkash_payments WHERE id = ? AND google_sub = ?"
    )
      .bind(orderId, row.google_sub)
      .first();

    if (existingOrder) {
      await env.DB.prepare(
        `UPDATE bkash_payments
         SET sender_number = ?, trx_id = ?, receiver_number = ?, amount_bdt = ?,
             status = 'pending_review', submitted_date_time = ?, admin_note = NULL,
             reviewed_date_time = NULL, reviewed_by = NULL, updated_at = ?
         WHERE id = ?`
      )
        .bind(senderNumber, trxId, bkashNumber, VIP_PRICE_BDT, submittedDateStr, now, orderId)
        .run();
    } else {
      await env.DB.prepare(
        `INSERT INTO bkash_payments
         (id, google_sub, email, amount_bdt, receiver_number, sender_number, trx_id, payment_mode,
          status, submitted_date_time, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'personal_bkash', 'pending_review', ?, ?, ?)`
      )
        .bind(
          orderId,
          row.google_sub,
          row.email,
          VIP_PRICE_BDT,
          bkashNumber,
          senderNumber,
          trxId,
          submittedDateStr,
          now,
          now
        )
        .run();
    }

    await recordSubscriptionEvent(env.DB, {
      googleSub: row.google_sub,
      email: row.email,
      name: row.name,
      eventType: "bkash_submitted",
      planType: row.plan_type || "free",
      vipCode: `BKASH-${trxId}`,
      amountBdt: VIP_PRICE_BDT,
      trxId,
      startedAt: now,
      expiresAt: null,
      createdAt: now,
    });

    const savedPayment = await env.DB.prepare("SELECT * FROM bkash_payments WHERE id = ?")
      .bind(orderId)
      .first();

    return jsonResponse({
      ok: true,
      pending: true,
      vip: buildVipState(row),
      payment: serializeBkashPayment(savedPayment),
    });
  }

  // Dedicated Admin Username/Password Session Endpoints (Zero Google Auth)
  if (pathname === "/api/admin/session" && request.method === "GET") {
    const adminAuth = await authorizeAdmin(request, env);
    return jsonResponse({
      authenticated: Boolean(adminAuth.authorized),
      configured: Boolean(adminAuth.configured),
      username: adminAuth.authorized ? adminAuth.username : null,
    });
  }

  if (pathname === "/api/admin/login" && request.method === "POST") {
    const creds = getAdminCredentials(env);
    if (!creds.configured) {
      return jsonResponse({ error: "Admin credentials are not configured on the server." }, 503);
    }
    const clientIp =
      String(request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "unknown")
        .split(",")[0]
        .trim()
        .slice(0, 64) || "unknown";
    const now = Date.now();
    if (env?.DB) {
      await ensureSchema(env.DB);
      const attemptRow = await env.DB.prepare(
        "SELECT failures, first_failed_at, blocked_until FROM admin_login_attempts WHERE ip = ?"
      )
        .bind(clientIp)
        .first();
      if (attemptRow && Number(attemptRow.blocked_until || 0) > now) {
        const minsLeft = Math.max(1, Math.ceil((Number(attemptRow.blocked_until) - now) / 60000));
        return jsonResponse(
          { error: `Too many failed attempts. Please wait ${minsLeft} minute(s) before trying again.` },
          429
        );
      }
    }

    const body = await request.json().catch(() => ({}));
    const enteredUser = String(body?.username || "").trim();
    const enteredPass = String(body?.password || "");

    const userMatch = timingSafeEqualStr(enteredUser, creds.username);
    const passMatch = timingSafeEqualStr(enteredPass, creds.password);

    if (!userMatch || !passMatch) {
      if (env?.DB) {
        const row = await env.DB.prepare(
          "SELECT failures, first_failed_at FROM admin_login_attempts WHERE ip = ?"
        )
          .bind(clientIp)
          .first();
        const windowMs = 15 * 60 * 1000;
        const withinWindow = row && now - Number(row.first_failed_at || 0) < windowMs;
        const nextFailures = withinWindow ? Number(row.failures || 0) + 1 : 1;
        const firstFailedAt = withinWindow ? Number(row.first_failed_at) : now;
        const blockedUntil = nextFailures >= 8 ? now + windowMs : 0;
        await env.DB.prepare(
          `INSERT INTO admin_login_attempts (ip, failures, first_failed_at, blocked_until)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(ip) DO UPDATE SET
             failures = excluded.failures,
             first_failed_at = excluded.first_failed_at,
             blocked_until = excluded.blocked_until`
        )
          .bind(clientIp, nextFailures, firstFailedAt, blockedUntil)
          .run();
      }
      return jsonResponse({ error: "Invalid admin username or password." }, 401);
    }

    if (env?.DB) {
      await env.DB.prepare("DELETE FROM admin_login_attempts WHERE ip = ?").bind(clientIp).run().catch(() => {});
    }
    const adminToken = await createAdminSessionToken(creds, env);
    return jsonResponse(
      {
        ok: true,
        adminToken,
        admin: { username: creds.username },
      },
      200,
      { "Set-Cookie": buildAdminSessionCookie(adminToken) }
    );
  }

  if (pathname === "/api/admin/logout" && request.method === "POST") {
    return jsonResponse(
      { ok: true },
      200,
      { "Set-Cookie": clearAdminSessionCookie() }
    );
  }

  // Admin Management Endpoints (Strictly requires Username + Password session)
  if (pathname === "/api/admin/overview" && request.method === "GET") {
    const adminAuth = await authorizeAdmin(request, env);
    if (!adminAuth.authorized) {
      return jsonResponse({ error: "Admin login required. Please sign in with your admin username and password." }, 401);
    }
    if (!env?.DB) return jsonResponse({ error: "DB not configured" }, 500);
    const now = Date.now();
    await syncExpiredSubscriptions(env.DB, now);

    const { results: rawUsers } = await env.DB.prepare(
      `SELECT google_sub, email, name, avatar_url, plan_type, subscription_status, trial_used, vip_code,
              vip_activated_at, vip_expires_at, vip_started_date_time, vip_expires_date_time,
              COALESCE(login_count, 1) AS login_count, COALESCE(renewed_count, 0) AS renewed_count,
              last_login_at, login_date_time, created_at, updated_at
       FROM users ORDER BY COALESCE(last_login_at, updated_at) DESC LIMIT 500`
    ).all();

    const { results: rawPayments } = await env.DB.prepare(
      `SELECT p.*, u.name AS user_name
       FROM bkash_payments p
       LEFT JOIN users u ON p.google_sub = u.google_sub
       ORDER BY CASE WHEN p.status = 'pending_review' THEN 0 ELSE 1 END, p.created_at DESC
       LIMIT 300`
    ).all();

    const { results: rawHistory } = await env.DB.prepare(
      `SELECT id, email, name, event_type, plan_type, vip_code, amount_bdt, trx_id,
              started_date_time, expires_date_time, created_at
       FROM subscription_history ORDER BY created_at DESC LIMIT 150`
    ).all();

    const users = (rawUsers || []).map((u) => {
      const exp = Number(u.vip_expires_at || 0);
      const isActive = exp > now;
      return {
        ...u,
        active: isActive,
        remainingLabel: isActive ? formatRemainingDuration(exp, now) : (exp > 0 ? "Expired" : "Free"),
        loginDateDisplay: u.login_date_time || formatBdDateTime(u.last_login_at || u.updated_at),
        vipStartedDisplay: u.vip_started_date_time || (u.vip_activated_at ? formatBdDateTime(u.vip_activated_at) : "—"),
        vipExpiresDisplay: u.vip_expires_date_time || (u.vip_expires_at ? formatBdDateTime(u.vip_expires_at) : "—"),
      };
    });

    const payments = (rawPayments || []).map((p) => ({
      ...serializeBkashPayment(p),
      googleSub: p.google_sub,
      email: p.email || "",
      userName: p.user_name || p.email || "User",
    }));

    const pendingCount = payments.filter((p) => p.status === "pending_review").length;
    const approvedCount = payments.filter((p) => p.status === "verified" || p.status === "completed").length;
    const declinedCount = payments.filter((p) => p.status === "declined").length;

    return jsonResponse({
      admin: { username: adminAuth.username },
      summary: {
        totalUsers: users.length,
        activeVipCount: users.filter((u) => u.active && u.plan_type === "vip").length,
        activeTrialCount: users.filter((u) => u.active && u.plan_type === "trial").length,
        expiredCount: users.filter((u) => !u.active && Number(u.vip_expires_at || 0) > 0).length,
        pendingPaymentsCount: pendingCount,
        approvedPaymentsCount: approvedCount,
        declinedPaymentsCount: declinedCount,
        approvedRevenueBdt: approvedCount * VIP_PRICE_BDT,
      },
      users,
      payments,
      history: rawHistory || [],
    });
  }

  if (pathname === "/api/admin/bkash/approve" && request.method === "POST") {
    const adminAuth = await authorizeAdmin(request, env);
    if (!adminAuth.authorized) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }
    if (!env?.DB) return jsonResponse({ error: "DB not configured" }, 500);
    await ensureSchema(env.DB);
    const body = await request.json().catch(() => ({}));
    const paymentId = String(body?.paymentId || "").trim();
    const trxIdInput = normalizeTrxId(body?.trxId || "");
    if (!paymentId && !trxIdInput) {
      return jsonResponse({ error: "Missing paymentId or trxId" }, 400);
    }

    const payRow = paymentId
      ? await env.DB.prepare("SELECT * FROM bkash_payments WHERE id = ?").bind(paymentId).first()
      : await env.DB.prepare("SELECT * FROM bkash_payments WHERE trx_id = ?").bind(trxIdInput).first();
    if (!payRow) return jsonResponse({ error: "Payment request not found" }, 404);
    if (payRow.status === "verified" || payRow.status === "completed") {
      return jsonResponse({ error: "This payment has already been approved" }, 409);
    }

    const userRow = await env.DB.prepare("SELECT * FROM users WHERE google_sub = ?")
      .bind(payRow.google_sub)
      .first();
    if (!userRow) return jsonResponse({ error: "User account not found" }, 404);

    const now = Date.now();
    const trx = payRow.trx_id || payRow.id;
    const expiresAt = await applyPaidVipRenewal(env.DB, userRow, {
      vipCode: `BKASH-${trx}`,
      amountBdt: Number(payRow.amount_bdt || VIP_PRICE_BDT),
      trxId: trx,
      eventType: "vip_renewed_bkash",
      now,
    });

    await env.DB.prepare(
      `UPDATE bkash_payments
       SET status = 'verified', activated_at = ?, expires_at = ?,
           reviewed_date_time = ?, reviewed_by = ?, admin_note = ?, updated_at = ?
       WHERE id = ?`
    )
      .bind(
        now,
        expiresAt,
        formatBdDateTime(now),
        adminAuth.username || "admin",
        String(body?.note || "Approved by admin").slice(0, 200),
        now,
        payRow.id,
      )
      .run();

    return jsonResponse({
      ok: true,
      status: "verified",
      paymentId: payRow.id,
      trxId: trx,
      expiresAt,
      expiresDateTime: formatBdDateTime(expiresAt),
    });
  }

  if (pathname === "/api/admin/bkash/decline" && request.method === "POST") {
    const adminAuth = await authorizeAdmin(request, env);
    if (!adminAuth.authorized) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }
    if (!env?.DB) return jsonResponse({ error: "DB not configured" }, 500);
    await ensureSchema(env.DB);
    const body = await request.json().catch(() => ({}));
    const paymentId = String(body?.paymentId || "").trim();
    const trxIdInput = normalizeTrxId(body?.trxId || "");
    const note = String(body?.note || "Transaction ID or amount could not be verified").trim().slice(0, 200);
    if (!paymentId && !trxIdInput) {
      return jsonResponse({ error: "Missing paymentId or trxId" }, 400);
    }

    const payRow = paymentId
      ? await env.DB.prepare("SELECT * FROM bkash_payments WHERE id = ?").bind(paymentId).first()
      : await env.DB.prepare("SELECT * FROM bkash_payments WHERE trx_id = ?").bind(trxIdInput).first();
    if (!payRow) return jsonResponse({ error: "Payment request not found" }, 404);
    if (payRow.status === "verified" || payRow.status === "completed") {
      return jsonResponse({ error: "Cannot decline an already approved payment (use revoke instead)" }, 409);
    }

    const now = Date.now();
    await env.DB.prepare(
      `UPDATE bkash_payments
       SET status = 'declined', reviewed_date_time = ?, reviewed_by = ?, admin_note = ?, updated_at = ?
       WHERE id = ?`
    )
      .bind(formatBdDateTime(now), adminAuth.username || "admin", note, now, payRow.id)
      .run();

    await recordSubscriptionEvent(env.DB, {
      googleSub: payRow.google_sub,
      email: payRow.email,
      name: "",
      eventType: "bkash_declined",
      planType: "free",
      vipCode: payRow.trx_id ? `BKASH-${payRow.trx_id}` : null,
      amountBdt: Number(payRow.amount_bdt || VIP_PRICE_BDT),
      trxId: payRow.trx_id || null,
      startedAt: now,
      expiresAt: null,
      createdAt: now,
    });

    return jsonResponse({
      ok: true,
      status: "declined",
      paymentId: payRow.id,
      trxId: payRow.trx_id || "",
    });
  }

  if (pathname === "/api/admin/users" && request.method === "GET") {
    const adminAuth = await authorizeAdmin(request, env);
    if (!adminAuth.authorized) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }
    if (!env?.DB) return jsonResponse({ error: "DB not configured" }, 500);
    await syncExpiredSubscriptions(env.DB, Date.now());
    const { results } = await env.DB.prepare(
      `SELECT google_sub, email, name, plan_type, subscription_status, trial_used, vip_code,
              vip_activated_at, vip_expires_at, vip_started_date_time, vip_expires_date_time,
              COALESCE(login_count, 1) AS login_count, COALESCE(renewed_count, 0) AS renewed_count,
              last_login_at, login_date_time, created_at, updated_at
       FROM users ORDER BY COALESCE(last_login_at, updated_at) DESC LIMIT 500`
    ).all();
    return jsonResponse({ users: results || [] });
  }

  if (pathname === "/api/admin/subscriptions/history" && request.method === "GET") {
    const adminAuth = await authorizeAdmin(request, env);
    if (!adminAuth.authorized) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }
    if (!env?.DB) return jsonResponse({ error: "DB not configured" }, 500);
    await ensureSchema(env.DB);
    const { results } = await env.DB.prepare(
      `SELECT id, email, name, event_type, plan_type, vip_code, amount_bdt, trx_id,
              started_date_time, expires_date_time, created_at
       FROM subscription_history ORDER BY created_at DESC LIMIT 200`
    ).all();
    return jsonResponse({ history: results || [] });
  }

  if (pathname === "/api/admin/bkash/payments" && request.method === "GET") {
    const adminAuth = await authorizeAdmin(request, env);
    if (!adminAuth.authorized) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }
    if (!env?.DB) return jsonResponse({ error: "DB not configured" }, 500);
    await ensureSchema(env.DB);
    const { results } = await env.DB.prepare(
      `SELECT id, google_sub, email, amount_bdt, receiver_number, sender_number, trx_id, status,
              submitted_date_time, reviewed_date_time, admin_note, activated_at, expires_at, created_at
       FROM bkash_payments ORDER BY created_at DESC LIMIT 100`
    ).all();
    return jsonResponse({ payments: results || [] });
  }

  if (pathname === "/api/admin/bkash/revoke" && request.method === "POST") {
    const adminAuth = await authorizeAdmin(request, env);
    if (!adminAuth.authorized) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }
    if (!env?.DB) return jsonResponse({ error: "DB not configured" }, 500);
    const body = await request.json().catch(() => ({}));
    const trxId = normalizeTrxId(body?.trxId || "");
    if (!trxId) return jsonResponse({ error: "Missing trxId" }, 400);
    await ensureSchema(env.DB);
    const payRow = await env.DB.prepare("SELECT * FROM bkash_payments WHERE trx_id = ?").bind(trxId).first();
    if (!payRow) return jsonResponse({ error: "Payment not found" }, 404);
    const now = Date.now();
    await env.DB.prepare("UPDATE bkash_payments SET status = 'revoked', updated_at = ? WHERE trx_id = ?")
      .bind(now, trxId)
      .run();
    await env.DB.prepare(
      `UPDATE users SET plan_type = 'free', subscription_status = 'expired', vip_code = NULL, vip_expires_at = ?, updated_at = ? WHERE google_sub = ? AND vip_code = ?`
    )
      .bind(now - 1000, now, payRow.google_sub, `BKASH-${trxId}`)
      .run();
    return jsonResponse({ ok: true, revokedTrxId: trxId });
  }

  return null;
}
