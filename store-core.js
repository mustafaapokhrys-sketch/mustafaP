/**
 * Glass Gold Core & Security Engine
 * - PBKDF2 / SHA-256 salted password hashing via Web Crypto API
 * - Strict XSS sanitization for all user-supplied strings
 * - Brute-force login rate-limiting & session tokens
 * - Unified localStorage database sync across index.html & admin.html
 */
window.GlassGoldCore = (function () {
  const STORAGE_KEY = "glass_gold_prod_db_v2";
  const SESSION_KEY = "glass_gold_session_v2";
  const LOCK_KEY = "glass_gold_lockout_v2";

  // Sanitize text before rendering into DOM to neutralize XSS
  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Generate random cryptographic salt (hex)
  function randomHex(bytesLen = 16) {
    const arr = new Uint8Array(bytesLen);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
  }

  // PBKDF2-SHA256 password derivation (100,000 iterations)
  async function hashPassword(password, saltHex) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      enc.encode(password),
      { name: "PBKDF2" },
      false,
      ["deriveBits"]
    );
    const saltBytes = new Uint8Array(saltHex.match(/.{1,2}/g).map((b) => parseInt(b, 16)));
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: saltBytes, iterations: 100000, hash: "SHA-256" },
      keyMaterial,
      256
    );
    return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, "0")).join("");
  }

  function validatePasswordStrength(pw) {
    if (typeof pw !== "string" || pw.length < 8) return false;
    const hasLetter = /[A-Za-z؀-ۿ]/.test(pw);
    const hasDigit = /\d/.test(pw);
    return hasLetter && hasDigit;
  }

  // Brute-force lockout protection (5 failed attempts -> 60s cooldown)
  function checkLockout(scope) {
    try {
      const raw = JSON.parse(localStorage.getItem(LOCK_KEY) || "{}");
      const rec = raw[scope];
      if (!rec) return { locked: false, remainingSec: 0 };
      if (rec.until && Date.now() < rec.until) {
        return { locked: true, remainingSec: Math.ceil((rec.until - Date.now()) / 1000) };
      }
      return { locked: false, remainingSec: 0 };
    } catch (e) {
      return { locked: false, remainingSec: 0 };
    }
  }

  function recordAuthAttempt(scope, success) {
    try {
      const raw = JSON.parse(localStorage.getItem(LOCK_KEY) || "{}");
      if (success) {
        delete raw[scope];
      } else {
        const cur = raw[scope] || { fails: 0, until: 0 };
        cur.fails += 1;
        if (cur.fails >= 5) {
          cur.until = Date.now() + 60 * 1000;
          cur.fails = 0;
        }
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
    orders: [
      {
        id: "ORD-1001",
        customerEmail: "vip@glassgold.store",
        customerName: "عميل مميز",
        phone: "0500000000",
        location: "الرياض",
        stage: 2,
        createdAt: new Date().toLocaleDateString("en-CA"),
        items: [{ id: "p1", nameAr: "ساعة زجاجية ذهبية", nameEn: "Golden Glass Watch", price: 450, cost: 260, qty: 1 }],
        revenue: 450,
        cogs: 260,
        profit: 190
      }
    ],
    expenses: [
      { id: "EXP-1", title: "شحن وتغليف وتجهيز", amount: 65, date: new Date().toLocaleDateString("en-CA") }
    ],
    tickets: [
      {
        id: "TKT-201",
        type: "inquiry",
        senderName: "سارة أحمد",
        senderEmail: "sara@example.com",
        subject: "مدة التوصيل داخل المدينة",
        body: "كم تستغرق الشحنة للوصول؟",
        status: "answered",
        reply: "من 24 إلى 48 ساعة عمل.",
        createdAt: new Date().toLocaleDateString("en-CA")
      }
    ],
    messages: [
      {
        id: "MSG-101",
        senderName: "أحمد محمد",
        senderEmail: "ahmed@example.com",
        text: "هل يتوفر تغليف هدايا للساعة الذهبية؟",
        attachment: "",
        adminReply: "نعم، يتوفر تغليف فاخر مجاناً مع كل طلب.",
        read: false,
        createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }
    ],
    // 1 Customer account bound to this device
    deviceCustomer: null, // { name, email, phone, location, salt, hash, createdAt }
    // Admin credentials initialized on first setup or default strong setup
    adminAuth: null, // { username, salt, hash }
    settings: {
      storeNameAr: "Glass Gold",
      storeNameEn: "Glass Gold",
      aboutAr: "متجر Glass Gold يجمع بين التصميم الزجاجي العائم والإدارة المالية المتكاملة.",
      aboutEn: "Glass Gold blends floating glass aesthetics with complete financial management.",
      contact: "support@glassgold.store | +966 50 000 0000",
      policyAr: "نطبق تشفير كلمات المرور PBKDF2 وحماية الجلسات وتنقية المدخلات لحماية بياناتك.",
      policyEn: "Protected with PBKDF2 password hashing, session tokens, and strict input sanitization.",
      copyrightAr: "© 2026 Glass Gold Store. جميع الحقوق محفوظة.",
      copyrightEn: "© 2026 Glass Gold Store. All rights reserved."
    }
  };

  function getDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = structuredClone(SEED_DB);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      const parsed = JSON.parse(raw);
      return { ...structuredClone(SEED_DB), ...parsed };
    } catch (e) {
      return structuredClone(SEED_DB);
    }
  }

  function saveDB(db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {}
  }

  function getSession() {
    try {
      const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
      if (!s || (s.expiresAt && Date.now() > s.expiresAt)) {
        sessionStorage.removeItem(SESSION_KEY);
        return null;
      }
      return s;
    } catch (e) {
      return null;
    }
  }

  function setSession(role, identity) {
    const token = randomHex(24);
    const payload = {
      role,
      identity,
      token,
      expiresAt: Date.now() + 2 * 60 * 60 * 1000 // 2 hours session TTL
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload));
    return payload;
  }

  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  return {
    esc,
    randomHex,
    hashPassword,
    validatePasswordStrength,
    checkLockout,
    recordAuthAttempt,
    getDB,
    saveDB,
    getSession,
    setSession,
    clearSession
  };
})();
