/**
 * Glass Gold Core & Security Engine (v3)
 * - PBKDF2-SHA256 salted hashing + constant-time comparison
 * - XSS escaping, strict import/validation of stored data
 * - Progressive brute-force lockout, verified sessions with idle timeout
 * - Merge-safe localStorage DB (no lost orders/messages from stale tabs)
 * NOTE: this is a static, browser-only store. Data lives in each visitor's own
 * browser (localStorage). A real multi-device store needs a server backend.
 */
window.GlassGoldCore = (function () {
  "use strict";
  const STORAGE_KEY = "glass_gold_prod_db_v2";
  const SESSION_KEY = "glass_gold_session_v2";
  const TOKEN_KEY = "glass_gold_tokens_v2";
  const LOCK_KEY = "glass_gold_lockout_v2";
  const DEVICE_KEY = "glass_gold_device_v2";
  const COLLECTIONS = ["products", "orders", "expenses", "tickets", "messages", "coupons"];
  const snapshots = new WeakMap();
  const throttles = {};

  const copy = (o) => JSON.parse(JSON.stringify(o));
  const readJSON = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v === null ? d : v; } catch (e) { return d; } };

  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function randomHex(n = 16) {
    const a = new Uint8Array(n);
    crypto.getRandomValues(a);
    return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  function uid(prefix) { return prefix + "-" + Date.now().toString(36).toUpperCase() + randomHex(3).toUpperCase(); }

  async function hashPassword(password, saltHex) {
    const enc = new TextEncoder();
    const km = await crypto.subtle.importKey("raw", enc.encode(password), { name: "PBKDF2" }, false, ["deriveBits"]);
    const salt = new Uint8Array(saltHex.match(/.{1,2}/g).map((b) => parseInt(b, 16)));
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, km, 256);
    return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, "0")).join("");
  }

  // constant-time string comparison
  function safeEqual(a, b) {
    a = String(a); b = String(b);
    let diff = a.length ^ b.length;
    for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
    return diff === 0;
  }

  const COMMON = ["password", "12345678", "123456789", "1234567890", "qwerty123", "admin123", "admin1234", "password1", "11111111", "iloveyou1", "glassgold1", "glassgold123"];
  function validatePasswordStrength(pw, min = 8) {
    if (typeof pw !== "string" || pw.length < min || pw.length > 128) return false;
    if (!/[A-Za-z\u0600-\u06FF]/.test(pw) || !/\d/.test(pw)) return false;
    if (/^(.)\1+$/.test(pw)) return false;
    const low = pw.toLowerCase();
    return !COMMON.some((c) => low === c || low.includes(c));
  }
  const validateAdminPassword = (pw) => validatePasswordStrength(pw, 12);

  // Progressive lockout: 5 failures -> 60s, doubling on every further lock (max 1h)
  function checkLockout(scope) {
    const rec = readJSON(LOCK_KEY, {})[scope];
    if (rec && rec.until && Date.now() < rec.until) return { locked: true, remainingSec: Math.ceil((rec.until - Date.now()) / 1000) };
    return { locked: false, remainingSec: 0 };
  }
  function recordAuthAttempt(scope, success) {
    try {
      const raw = readJSON(LOCK_KEY, {});
      if (success) delete raw[scope];
      else {
        const cur = raw[scope] || { fails: 0, until: 0, level: 0 };
        cur.fails += 1;
        if (cur.fails >= 5) { cur.until = Date.now() + Math.min(3600, 60 * Math.pow(2, cur.level)) * 1000; cur.level += 1; cur.fails = 0; }
        raw[scope] = cur;
      }
      localStorage.setItem(LOCK_KEY, JSON.stringify(raw));
    } catch (e) {}
  }

  const SEED_DB = {
    products: [
      { id: "p1", nameAr: "ساعة زجاجية ذهبية", nameEn: "Golden Glass Watch", category: "Accessories", price: 450, cost: 260, stock: 12, minStock: 3, rating: 4.9, descAr: "تصميم عصري بإطار ذهبي مصقول وميناء شفاف أنيق.", descEn: "Modern frame with brushed gold finish and clear dial." },
      { id: "p2", nameAr: "مصباح طاولة عنبري", nameEn: "Amber Desk Lamp", category: "Lighting", price: 320, cost: 185, stock: 8, minStock: 3, rating: 4.8, descAr: "إضاءة دافئة قابلة للتحكم بقاعدة زجاجية ثقيلة.", descEn: "Warm dimmable glow on a weighted glass base." },
      { id: "p3", nameAr: "مبخرة كريستال فاخرة", nameEn: "Crystal Incense Burner", category: "Home", price: 240, cost: 130, stock: 15, minStock: 4, rating: 4.7, descAr: "لمسات زجاجية شفافة تمنح المجالس حضوراً مميزاً.", descEn: "Translucent crystal accents crafted for refined spaces." },
      { id: "p4", nameAr: "محفظة جلدية أنيقة", nameEn: "Slim Leather Wallet", category: "Accessories", price: 190, cost: 105, stock: 2, minStock: 3, rating: 4.6, descAr: "خياطة دقيقة وتقسيم ذكي للبطاقات والنقود.", descEn: "Precision stitching with smart card & cash slots." }
    ],
    orders: [], expenses: [], tickets: [], messages: [], coupons: [],
    deviceCustomer: null,
    adminAuth: null,
    settings: {
      storeNameAr: "Glass Gold", storeNameEn: "Glass Gold",
      aboutAr: "متجر Glass Gold يجمع بين التصميم الزجاجي العائم والإدارة المالية المتكاملة.",
      aboutEn: "Glass Gold blends floating glass aesthetics with complete financial management.",
      contact: "support@glassgold.store | +966 50 000 0000",
      policyAr: "نطبق تشفير كلمات المرور PBKDF2 وحماية الجلسات وتنقية المدخلات لحماية بياناتك.",
      policyEn: "Protected with PBKDF2 password hashing, session tokens, and strict input sanitization.",
      copyrightAr: "© 2026 Glass Gold Store. جميع الحقوق محفوظة.",
      copyrightEn: "© 2026 Glass Gold Store. All rights reserved.",
      logoData: ""
    }
  };

  function normalize(parsed) {
    const m = { ...copy(SEED_DB), ...parsed, settings: { ...SEED_DB.settings, ...((parsed && parsed.settings) || {}) } };
    COLLECTIONS.forEach((k) => { if (!Array.isArray(m[k])) m[k] = []; });
    return m;
  }
  function readStored() {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? normalize(JSON.parse(raw)) : null;
  }

  function getDB() {
    let db;
    try {
      db = readStored();
      if (!db) { db = copy(SEED_DB); localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); }
    } catch (e) { db = copy(SEED_DB); }
    snapshots.set(db, copy(db));
    return db;
  }

  // 3-way merge by id: apply only MY changes on top of what is currently stored
  function mergeById(fresh, base, mine) {
    const bMap = new Map(base.map((x) => [x.id, JSON.stringify(x)]));
    const mMap = new Map(mine.map((x) => [x.id, x]));
    const fIds = new Set(fresh.map((x) => x.id));
    let res = fresh.filter((x) => !(bMap.has(x.id) && !mMap.has(x.id)));
    res = res.map((x) => (mMap.has(x.id) && bMap.has(x.id) && JSON.stringify(mMap.get(x.id)) !== bMap.get(x.id) ? mMap.get(x.id) : x));
    const added = mine.filter((x) => !bMap.has(x.id) && !fIds.has(x.id));
    return mine.length && added.includes(mine[0]) ? added.concat(res) : res.concat(added);
  }

  function saveDB(db) {
    try {
      const base = snapshots.get(db);
      let out = db;
      if (base) {
        out = readStored() || normalize({});
        COLLECTIONS.forEach((k) => { out[k] = mergeById(out[k], base[k] || [], db[k] || []); });
        ["settings", "adminAuth", "deviceCustomer"].forEach((k) => { if (JSON.stringify(db[k]) !== JSON.stringify(base[k])) out[k] = db[k]; });
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(out));
      Object.assign(db, out);
      snapshots.set(db, copy(out));
      return true;
    } catch (e) { return false; }
  }

  // ---------- sessions (token verified, absolute + idle expiry) ----------
  function getSession() {
    try {
      const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
      const now = Date.now();
      const ok = s && (s.role === "admin" || s.role === "customer") && typeof s.token === "string" &&
        now < s.expiresAt && now < s.idleUntil && safeEqual((readJSON(TOKEN_KEY, {})[s.role]) || "", s.token);
      if (ok) {
        const stored = readStored() || {};
        const ref = s.role === "admin" ? stored.adminAuth && stored.adminAuth.username : stored.deviceCustomer && stored.deviceCustomer.email;
        if (!ref || ref !== s.identity) { clearSession(); return null; }
        return s;
      }
      clearSession();
      return null;
    } catch (e) { return null; }
  }
  const idleMs = (role) => (role === "admin" ? 30 : 120) * 60000;
  function setSession(role, identity) {
    const now = Date.now();
    const payload = { role, identity, token: randomHex(24), expiresAt: now + 2 * 3600000, idleUntil: now + idleMs(role) };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload));
    const t = readJSON(TOKEN_KEY, {}); t[role] = payload.token;
    localStorage.setItem(TOKEN_KEY, JSON.stringify(t));
    return payload;
  }
  function touchSession() {
    const s = getSession();
    if (s) { s.idleUntil = Date.now() + idleMs(s.role); sessionStorage.setItem(SESSION_KEY, JSON.stringify(s)); }
  }
  function clearSession() {
    try {
      const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
      if (s && s.role) { const t = readJSON(TOKEN_KEY, {}); delete t[s.role]; localStorage.setItem(TOKEN_KEY, JSON.stringify(t)); }
    } catch (e) {}
    sessionStorage.removeItem(SESSION_KEY);
  }

  // Stable per-device id: orders/messages/tickets are tied to it, not shared
  function ownerId() {
    let id = null;
    try { id = localStorage.getItem(DEVICE_KEY); if (!id) { id = "dev-" + randomHex(12); localStorage.setItem(DEVICE_KEY, id); } } catch (e) {}
    return id || "dev-unknown";
  }

  function throttle(key, ms) {
    const now = Date.now();
    if (throttles[key] && now - throttles[key] < ms) return false;
    throttles[key] = now;
    return true;
  }

  const SAFE_DATA_URL = /^data:(image\/(png|jpeg|webp)|application\/pdf);base64,[A-Za-z0-9+/=]+$/;
  const isImageDataUrl = (s) => typeof s === "string" && s.startsWith("data:image/") && isSafeDataUrl(s);
  const isSafeDataUrl = (s) => typeof s === "string" && s.length < 700000 && SAFE_DATA_URL.test(s);

  // ---------- strict import validation (never imports credentials) ----------
  const S = "s", N = "n", I = "i", B = "b";
  const SCHEMA = {
    products: { id: S, nameAr: S, nameEn: S, category: S, descAr: S, descEn: S, price: N, cost: N, stock: I, minStock: I, rating: N, image: S, salePercent: N },
    orders: { id: S, ownerId: S, customerEmail: S, customerName: S, phone: S, location: S, createdAt: S, stage: I, revenue: N, cogs: N, profit: N, discount: N, couponCode: S, items: [{ id: S, nameAr: S, nameEn: S, price: N, cost: N, qty: I }] },
    expenses: { id: S, title: S, date: S, amount: N },
    tickets: { id: S, type: S, ownerId: S, senderName: S, senderEmail: S, subject: S, body: S, status: S, reply: S, createdAt: S },
    coupons: { id: S, code: S, type: S, value: N, minTotal: N, maxUses: I, uses: I, expires: S, active: B },
    messages: { id: S, ownerId: S, senderName: S, senderEmail: S, text: S, attachment: S, attachmentData: S, adminReply: S, read: B, createdAt: S }
  };
  function clean(o, schema) {
    const out = {};
    for (const k in schema) {
      const t = schema[k], v = o ? o[k] : undefined;
      if (Array.isArray(t)) out[k] = (Array.isArray(v) ? v : []).slice(0, 200).map((x) => clean(x, t[0]));
      else if (t === S) out[k] = String(v == null ? "" : v).slice(0, (k === "attachmentData" || k === "image") ? 700000 : 2000);
      else if (t === N) out[k] = Number.isFinite(Number(v)) ? Math.max(-1e9, Math.min(1e9, Number(v))) : 0;
      else if (t === I) out[k] = Number.isFinite(Number(v)) ? Math.max(0, Math.min(1e6, Math.trunc(Number(v)))) : 0;
      else out[k] = !!v;
    }
    return out;
  }
  function sanitizeImport(parsed) {
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.products)) return null;
    const cur = readStored() || normalize({});
    const out = { ...cur };
    COLLECTIONS.forEach((k) => {
      out[k] = (Array.isArray(parsed[k]) ? parsed[k] : []).slice(0, 5000).map((x) => clean(x, SCHEMA[k])).filter((x) => x.id);
    });
    out.messages.forEach((m) => { if (!isSafeDataUrl(m.attachmentData)) m.attachmentData = ""; });
    out.products.forEach((p) => { if (!isImageDataUrl(p.image)) p.image = ""; p.salePercent = Math.min(90, Math.max(0, p.salePercent)); });
    out.coupons.forEach((x) => { x.code = x.code.toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 20); x.type = x.type === "fixed" ? "fixed" : "percent"; });
    out.coupons = out.coupons.filter((x) => x.code);
    out.orders.forEach((o) => { o.stage = Math.min(3, Math.max(1, o.stage)); });
    out.tickets.forEach((t) => { if (t.type !== "complaint") t.type = "inquiry"; });
    const ps = parsed.settings || {};
    out.settings = { ...SEED_DB.settings };
    Object.keys(SEED_DB.settings).forEach((k) => { if (typeof ps[k] === "string") out.settings[k] = ps[k].slice(0, 600); });
    out.settings.logoData = isImageDataUrl(ps.logoData) ? ps.logoData : "";
    return out; // adminAuth + deviceCustomer intentionally kept from current DB
  }

  return { esc, uid, randomHex, hashPassword, safeEqual, validatePasswordStrength, validateAdminPassword, checkLockout, recordAuthAttempt, getDB, saveDB, getSession, setSession, touchSession, clearSession, ownerId, throttle, isSafeDataUrl, isImageDataUrl, sanitizeImport };
})();
