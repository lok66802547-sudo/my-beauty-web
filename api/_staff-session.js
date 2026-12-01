import crypto from "node:crypto";
import { getCampaignRuntime, json } from "./_campaign-test-db.js";
const stores = {
  red_market: { name: "紅街市", env: "STORE_PASSWORD_RED_MARKET" },
  hac_sa_wan: { name: "黑沙環", env: "STORE_PASSWORD_HAC_SA_WAN" },
  taipa: { name: "氹仔", env: "STORE_PASSWORD_TAIPA" },
  fai_chi_kei: { name: "筷子基", env: "STORE_PASSWORD_FAI_CHI_KEI" },
};

export const STAFF_STORES = Object.freeze(stores);

function secret(scope) {
  const value = process.env[scope?.secretEnv ?? getCampaignRuntime().sessionSecretEnv];
  if (!value || value.length < 24) throw new Error("STAFF_SESSION_SECRET_MISSING");
  return value;
}

export function staffCredentialId(storeId) {
  return `${getCampaignRuntime().staffCredentialPrefix}${storeId.toUpperCase()}`;
}

function sign(payload, scope) {
  return crypto.createHmac("sha256", secret(scope)).update(scope ? scope.cookie + ':' + payload : payload).digest("base64url");
}

function safeEqual(a, b) {
  const aa = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}

export function authenticateStore(storeId, password, scope) {
  if (!scope) getCampaignRuntime();
  const store = stores[storeId];
  if (!store) return null;
  const expected = process.env[store.env];
  if (!expected || !safeEqual(expected, password)) return null;
  return { storeId, storeName: store.name };
}

export function setStaffSession(res, store, scope) {
  const cookie = scope?.cookie ?? getCampaignRuntime().staffCookie;
  const age = scope?.age ?? 28800;
  const payload = Buffer.from(JSON.stringify({ ...store, ...(scope && { audience: cookie }), exp: Date.now() + age * 1000 })).toString("base64url");
  res.setHeader("Set-Cookie", `${cookie}=${payload}.${sign(payload, scope)}; Path=${scope?.path ?? '/'}; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`);
}

export function clearStaffSession(res, scope) {
  const cookie = scope?.cookie ?? getCampaignRuntime().staffCookie;
  res.setHeader("Set-Cookie", `${cookie}=; Path=${scope?.path ?? '/'}; HttpOnly; Secure; SameSite=Strict; Max-Age=0`);
}

export function requireStaff(req, res, scope) {
  const cookie = scope?.cookie ?? getCampaignRuntime().staffCookie;
  const raw = String(req.headers.cookie || "").split(";").map(v => v.trim()).find(v => v.startsWith(`${cookie}=`))?.slice(cookie.length + 1);
  if (!raw) { json(res, 401, { error: "STAFF_LOGIN_REQUIRED" }); return null; }
  const [payload, signature] = raw.split(".");
  if (!payload || !signature || !safeEqual(sign(payload, scope), signature)) { json(res, 401, { error: "STAFF_SESSION_INVALID" }); return null; }
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!stores[session.storeId] || !Number.isFinite(session.exp) || Date.now() >= session.exp || session.audience !== scope?.cookie) throw new Error();
    return session;
  } catch {
    json(res, 401, { error: "STAFF_SESSION_EXPIRED" });
    return null;
  }
}

export { stores };
