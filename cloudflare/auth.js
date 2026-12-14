/**
 * Authentication (Google Identity Services) & 1-Month VIP Subscription Backend
 * Uses Cloudflare D1 (`env.DB`) and Web Crypto HMAC-SHA256 signed cookies.
 */

const ONE_MONTH_MS = 30 * 24 * 60 * 60 * 1000;
const SESSION_COOKIE_NAME = "mh_session";
const VALID_VIP_PASSCODES = ["FSFERDOWS", "FARDIN KHAN", "ILOVEUU"];

const JSON_NO_STORE = {
  "Content-Type": "application/json",
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "Access-Control-Allow-Origin": "*",
};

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
    new TextEncoder().encode(JSON.stringify({ sub, exp: Date.now() + ONE_MONTH_MS }))
  );
  const sig = await hmacSign(payload, secret);
  return `${payload}.${sig}`;
}

async function verifySessionToken(token, secret) {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = await hmacSign(payload, secret);
  if (sig !== expected) return null;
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

function buildVipState(row) {
  const now = Date.now();
  const expiresAt = Number(row?.vip_expires_at || 0);
  const activatedAt = Number(row?.vip_activated_at || 0);
  const active = expiresAt > now;
  const daysRemaining = active ? Math.max(1, Math.ceil((expiresAt - now) / (24 * 60 * 60 * 1000))) : 0;
  return {
    active,
    code: active ? row?.vip_code || null : null,
    activatedAt: active ? activatedAt : null,
    expiresAt: active ? expiresAt : null,
    daysRemaining,
    durationDays: 30,
  };
}

function sanitizeUser(row) {
  if (!row) return null;
  return {
    sub: row.google_sub,
    email: row.email,
    name: row.name || row.email,
    avatarUrl: row.avatar_url || "",
  };
}

async function ensureUsersTable(db) {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS users (
        google_sub TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        name TEXT,
        avatar_url TEXT,
        vip_code TEXT,
        vip_activated_at INTEGER,
        vip_expires_at INTEGER,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )`
    )
    .run();
}

async function getAuthenticatedUserRow(request, env) {
  if (!env?.DB) return null;
  const token = readSessionCookie(request);
  if (!token) return null;
  const sub = await verifySessionToken(token, getSigningSecret(env));
  if (!sub) return null;
  await ensureUsersTable(env.DB);
  return env.DB.prepare("SELECT * FROM users WHERE google_sub = ?").bind(sub).first();
}

export async function handleAuthAndVipRoutes(request, env, pathname) {
  const googleClientId = getGoogleClientId(env);

  if (pathname === "/api/auth/config" && request.method === "GET") {
    return jsonResponse({
      googleEnabled: Boolean(googleClientId),
      googleClientId,
      subscriptionDays: 30,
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
    await ensureUsersTable(env.DB);
    await env.DB.prepare(
      `INSERT INTO users (google_sub, email, name, avatar_url, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(google_sub) DO UPDATE SET
         email = excluded.email,
         name = excluded.name,
         avatar_url = excluded.avatar_url,
         updated_at = excluded.updated_at`
    )
      .bind(profile.sub, profile.email, profile.name || profile.email, profile.picture || "", now, now)
      .run();

    const row = await env.DB.prepare("SELECT * FROM users WHERE google_sub = ?").bind(profile.sub).first();
    const sessionToken = await createSessionToken(profile.sub, getSigningSecret(env));

    return jsonResponse(
      { ok: true, user: sanitizeUser(row), vip: buildVipState(row) },
      200,
      {
        "Set-Cookie": `${SESSION_COOKIE_NAME}=${sessionToken}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${Math.floor(ONE_MONTH_MS / 1000)}`,
      }
    );
  }

  if (pathname === "/api/auth/me" && request.method === "GET") {
    const row = await getAuthenticatedUserRow(request, env);
    if (!row) {
      return jsonResponse({ user: null, vip: { active: false, daysRemaining: 0, durationDays: 30 } });
    }
    return jsonResponse({ user: sanitizeUser(row), vip: buildVipState(row) });
  }

  if (pathname === "/api/vip/status" && request.method === "GET") {
    const row = await getAuthenticatedUserRow(request, env);
    return jsonResponse({ vip: buildVipState(row), linkedToAccount: Boolean(row) });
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

    const activatedAt = Date.now();
    const expiresAt = activatedAt + ONE_MONTH_MS;
    const row = await getAuthenticatedUserRow(request, env);

    if (row && env?.DB) {
      await env.DB.prepare(
        `UPDATE users
         SET vip_code = ?, vip_activated_at = ?, vip_expires_at = ?, updated_at = ?
         WHERE google_sub = ?`
      )
        .bind(rawCode, activatedAt, expiresAt, activatedAt, row.google_sub)
        .run();
    }

    return jsonResponse({
      ok: true,
      linkedToAccount: Boolean(row),
      vip: {
        active: true,
        code: rawCode,
        activatedAt,
        expiresAt,
        daysRemaining: 30,
        durationDays: 30,
      },
    });
  }

  return null;
}
