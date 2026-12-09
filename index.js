try { if (window.top !== window.self) { window.top.location = window.self.location; } } catch (e) { document.documentElement.innerHTML = ""; }
    (function () {
      const Core = window.GlassGoldCore;
      const esc = Core.esc;
      const THEME_KEY = "theme";
      const LANG_KEY = "gg_lang";

      const I18N = {
        ar: {
          navProducts: "المنتجات", navOrders: "تتبع الطلبات", navSupport: "الدعم والرسائل", navAccount: "حسابي", navAdmin: "لوحة الإدارة 🔒",
          heroBadge: "متجر آمن بطبقات زجاجية عائمة",
          heroTitle: "فخامة الطبقات الشبه زجاجية",
          heroDesc: "تسوق بسهولة وأمان، أنشئ حسابك المحمي بكلمة مرور مشفرة، وتابع طلباتك ورسائلك مباشرة مع الإدارة.",
          searchPlaceholder: "ابحث عن منتج...", resetBtn: "الكل",
          productsHeading: "المنتجات المتاحة", productsSub: "بطاقات متناسقة تعرض السعر والتقييم وحالة التوفر اللحظية.",
          addToCart: "أضف للسلة", detailsBtn: "التفاصيل", inStock: "متوفر", outOfStock: "نفد المخزون",
          ordersHeading: "التتبع الحي للطلبات والفواتير", ordersSub: "تابع مراحل طلبك واطبع فاتورتك مباشرة.",
          printInvoice: "طباعة الفاتورة",
          step1: "تم الاستلام", step2: "جاري التجهيز", step3: "قيد الإرسال",
          noOrders: "لا توجد طلبات مسجلة حتى الآن.",
          supportHeading: "المراسلة المباشرة والشكاوى", supportSub: "تصل رسائلك وتذاكرك مباشرة إلى صندوق وارد الإدارة ويظهر رد الإدارة هنا فوراً.",
          liveChatTitle: "المحادثة المباشرة مع الإدارة", chatPlaceholder: "اكتب رسالتك للإدارة...", sendBtn: "إرسال",
          complaintsTitle: "تقديم شكوى أو استفسار", ticketTypeLabel: "النوع",
          typeComplaint: "شكوى", typeInquiry: "استفسار", ticketSubjectLabel: "الموضوع", ticketBodyLabel: "التفاصيل",
          submitTicket: "إرسال التذكرة",
          accountHeading: "حساب العميل وبيانات الشحن الآمنة", accountSub: "حساب واحد لكل جهاز محمي بتشفير PBKDF2-SHA256 مع تعبئة تلقائية عند الطلب.",
          deviceLocked: "حساب واحد لكل جهاز مفعل",
          fullName: "الاسم الكامل", email: "البريد الإلكتروني", password: "كلمة المرور (8 أحرف وأرقام على الأقل)",
          phone: "رقم التواصل", location: "المدينة / العنوان",
          saveProfile: "حفظ التعديلات", createAccount: "إنشاء حساب الجهاز", loginBtn: "تسجيل الدخول", logoutBtn: "تسجيل الخروج",
          cartTitle: "سلة المشتريات", shippingTitle: "بيانات الشحن", totalLabel: "الإجمالي:", placeOrderBtn: "تأكيد الطلب",
          emptyCart: "السلة فارغة حالياً.", currency: "ر.س",
          footerContact: "معلومات التواصل", footerPolicies: "السياسات والأمان"
        },
        en: {
          navProducts: "Products", navOrders: "Order Tracking", navSupport: "Support & Inbox", navAccount: "Account", navAdmin: "Admin Panel 🔒",
          heroBadge: "Secure Floating Glass Store",
          heroTitle: "Floating Glassmorphism Elegance",
          heroDesc: "Shop securely with PBKDF2-encrypted customer accounts, live order tracking, and direct admin messaging.",
          searchPlaceholder: "Search products...", resetBtn: "All",
          productsHeading: "Available Products", productsSub: "Uniform cards displaying live pricing, ratings, and availability.",
          addToCart: "Add to Cart", detailsBtn: "Details", inStock: "In Stock", outOfStock: "Out of Stock",
          ordersHeading: "Live Order Tracking & Invoices", ordersSub: "Track your order stages and print receipts anytime.",
          printInvoice: "Print Invoice",
          step1: "Received", step2: "Preparing", step3: "Out for Delivery",
          noOrders: "No orders placed yet.",
          supportHeading: "Direct Messaging & Tickets", supportSub: "Messages and tickets go straight to the Admin Inbox with live replies.",
          liveChatTitle: "Live Chat with Admin", chatPlaceholder: "Write a message to admin...", sendBtn: "Send",
          complaintsTitle: "Submit Complaint or Inquiry", ticketTypeLabel: "Type",
          typeComplaint: "Complaint", typeInquiry: "Inquiry", ticketSubjectLabel: "Subject", ticketBodyLabel: "Details",
          submitTicket: "Submit Ticket",
          accountHeading: "Secure Customer Account & Shipping", accountSub: "1 account per device protected with PBKDF2-SHA256 password hashing.",
          deviceLocked: "1 Account / Device Active",
          fullName: "Full Name", email: "Email Address", password: "Password (min 8 chars + numbers)",
          phone: "Phone Number", location: "City / Address",
          saveProfile: "Save Changes", createAccount: "Create Device Account", loginBtn: "Sign In", logoutBtn: "Sign Out",
          cartTitle: "Shopping Cart", shippingTitle: "Shipping Details", totalLabel: "Total:", placeOrderBtn: "Place Order",
          emptyCart: "Your cart is currently empty.", currency: "SAR",
          footerContact: "Contact Info", footerPolicies: "Policies & Security"
        }
      };

      let db = Core.getDB();
      let cart = (function () {
        try {
          const c = JSON.parse(localStorage.getItem("gg_cart") || "[]");
          return Array.isArray(c) ? c.filter((x) => x && typeof x.id === "string").map((x) => ({ id: x.id, qty: Math.max(1, Math.trunc(Number(x.qty) || 1)) })) : [];
        } catch (e) { return []; }
      })();
      let selectedCategory = "ALL";
      let searchQuery = "";
      let lang = localStorage.getItem(LANG_KEY) === "en" ? "en" : "ar";

      let appliedCoupon = null;
      let cartName = (function () { try { return (localStorage.getItem("gg_cart_name") || "").slice(0, 40); } catch (e) { return ""; } })();
      let sharedCart = null;
      try {
        const hp = new URLSearchParams(location.hash.slice(1));
        if (hp.has("cart")) {
          const items = hp.get("cart").split("~").map((s) => s.split(".")).filter((a) => /^[\w-]{1,40}$/.test(a[0]) && Number(a[1]) >= 1 && Number(a[1]) <= 99).slice(0, 30).map((a) => ({ id: a[0], qty: Math.trunc(Number(a[1])) }));
          if (items.length) sharedCart = { name: (hp.get("n") || "").slice(0, 40), items };
        }
      } catch (e) {}
      const eff = (p) => { const s = Number(p.salePercent) || 0; return s > 0 ? Math.round(Number(p.price) * (100 - s)) / 100 : Number(p.price); };
      const priceHtml = (p) => ((Number(p.salePercent) || 0) > 0
        ? `<s class="muted" style="font-size:0.85rem;">${Number(p.price)}</s> ${eff(p)} <small>${t("currency")}</small>`
        : `${Number(p.price)} <small>${t("currency")}</small>`);
      const imgHtml = (p) => `<div class="pimg">${(Number(p.salePercent) || 0) > 0 ? `<span class="sale-ribbon">-${Number(p.salePercent)}%</span>` : ""}${Core.isImageDataUrl(p.image) ? `<img src="${p.image}" alt="" loading="lazy" />` : "✦"}</div>`;
      function findCoupon(code) {
        const d = Core.getDB();
        const c = (d.coupons || []).find((x) => x.active && x.code === String(code || "").trim().toUpperCase());
        if (!c) return null;
        if (c.expires && new Date(c.expires + "T23:59:59") < new Date()) return null;
        if (c.maxUses && c.uses >= c.maxUses) return null;
        return c;
      }
      function calcDiscount(sub) {
        if (!appliedCoupon) return 0;
        const c = findCoupon(appliedCoupon.code);
        if (!c || sub < c.minTotal) return 0;
        return Math.min(sub, c.type === "percent" ? Math.round(sub * c.value) / 100 : c.value);
      }
      function applyShared() {
        if (!sharedCart) return;
        const sc = sharedCart; sharedCart = null;
        const d = Core.getDB();
        const items = sc.items.filter((i) => d.products.some((p) => p.id === i.id && p.stock > 0)).map((i) => ({ id: i.id, qty: Math.min(i.qty, d.products.find((p) => p.id === i.id).stock) }));
        try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
        if (!items.length) { toast(lang === "ar" ? "منتجات السلة المشتركة غير متوفرة في هذا المتجر" : "Shared cart items are unavailable"); return; }
        if (cart.length && !window.confirm(lang === "ar" ? "استبدال سلتك الحالية بالسلة المشتركة؟" : "Replace your cart with the shared cart?")) return;
        cart = items; cartName = sc.name; updateCartBadge();
        renderCartModal(); document.getElementById("cart-modal").classList.add("is-open");
      }
      function viewerLocked() {
        const d = Core.getDB();
        const s = Core.getSession();
        return !!d.deviceCustomer && !(s && s.role === "customer");
      }
      function mine(list) {
        if (viewerLocked()) return [];
        const id = Core.ownerId();
        return list.filter((x) => x.ownerId === id);
      }
      function t(k) { return (I18N[lang] && I18N[lang][k]) || k; }

      function toast(msg) {
        const area = document.getElementById("toast-area");
        const el = document.createElement("div");
        el.className = "glass glass-strong toast";
        el.textContent = msg;
        area.appendChild(el);
        setTimeout(() => el.remove(), 2800);
      }

      function applyLang() {
        db = Core.getDB();
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
        document.getElementById("lang-toggle").textContent = lang === "ar" ? "EN" : "AR";
        localStorage.setItem(LANG_KEY, lang);

        document.querySelectorAll("[data-i18n]").forEach((el) => {
          el.textContent = t(el.getAttribute("data-i18n"));
        });
        document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
          el.placeholder = t(el.getAttribute("data-i18n-placeholder"));
        });

        const s = db.settings;
        const brandName = lang === "ar" ? s.storeNameAr : s.storeNameEn;
        document.getElementById("nav-brand-name").textContent = brandName;
        document.title = brandName + " | " + (lang === "ar" ? "المتجر" : "Store");
        const bm = document.querySelector(".brand-mark");
        bm.textContent = "✦";
        if (Core.isImageDataUrl(s.logoData)) {
          const im = document.createElement("img"); im.src = s.logoData; im.alt = ""; bm.textContent = ""; bm.appendChild(im);
          let ic = document.querySelector("link[rel=icon]");
          if (!ic) { ic = document.createElement("link"); ic.rel = "icon"; document.head.appendChild(ic); }
          ic.href = s.logoData;
        }
        document.getElementById("footer-brand").textContent = brandName;
        document.getElementById("footer-about").textContent = lang === "ar" ? s.aboutAr : s.aboutEn;
        document.getElementById("footer-contact").textContent = s.contact;
        document.getElementById("footer-policy").textContent = lang === "ar" ? s.policyAr : s.policyEn;
        document.getElementById("footer-copyright").textContent = lang === "ar" ? s.copyrightAr : s.copyrightEn;

        renderAll();
      }

      function renderCategories() {
        const cats = ["ALL", ...new Set(db.products.map((p) => p.category))];
        const wrap = document.getElementById("category-chips");
        wrap.innerHTML = "";
        cats.forEach((c) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "chip" + (selectedCategory === c ? " active" : "");
          btn.textContent = c === "ALL" ? t("resetBtn") : c;
          btn.addEventListener("click", () => {
            selectedCategory = c;
            renderCategories();
            renderProducts();
          });
          wrap.appendChild(btn);
        });
      }

      function renderProducts() {
        const grid = document.getElementById("products-grid");
        const filtered = db.products.filter((p) => {
          const name = (lang === "ar" ? p.nameAr : p.nameEn).toLowerCase();
          const matchCat = selectedCategory === "ALL" || p.category === selectedCategory;
          const matchQ = !searchQuery || name.includes(searchQuery.toLowerCase()) || p.category.toLowerCase().includes(searchQuery.toLowerCase());
          return matchCat && matchQ;
        });

        grid.innerHTML = "";
        filtered.forEach((p) => {
          const card = document.createElement("article");
          card.className = "card product-card";
          const name = esc(lang === "ar" ? p.nameAr : p.nameEn);
          const desc = esc(lang === "ar" ? p.descAr : p.descEn);
          const avail = Number(p.stock) > 0;

          card.innerHTML = `
            <div class="stack" style="gap:0.6rem;">
              ${imgHtml(p)}
              <div class="product-top">
                <span class="badge">${esc(p.category)}</span>
                <span class="badge ${avail ? "badge-success" : "badge-danger"}">${avail ? `${t("inStock")} (${Number(p.stock)})` : t("outOfStock")}</span>
              </div>
              <h3 class="mt-0">${name}</h3>
              <p>${desc}</p>
              <div class="row between" style="margin-top:auto; padding-top:0.5rem;">
                <span class="product-price">${priceHtml(p)}</span>
                <span class="muted">★ ${Number(p.rating || 4.8)}</span>
              </div>
            </div>
            <div class="row" style="gap:0.5rem; margin-top:0.5rem;">
              <button type="button" class="btn btn-primary btn-sm w-full add-cart-btn" data-id="${esc(p.id)}" ${!avail ? "disabled" : ""}>${t("addToCart")}</button>
              <button type="button" class="btn btn-glass btn-sm detail-btn" data-id="${esc(p.id)}">${t("detailsBtn")}</button>
            </div>
          `;
          grid.appendChild(card);
        });

        grid.querySelectorAll(".add-cart-btn").forEach((b) => b.addEventListener("click", () => addToCart(b.dataset.id)));
        grid.querySelectorAll(".detail-btn").forEach((b) => b.addEventListener("click", () => openProductModal(b.dataset.id)));
      }

      function openProductModal(id) {
        db = Core.getDB();
        const p = db.products.find((x) => x.id === id);
        if (!p) return;
        const avail = Number(p.stock) > 0;
        document.getElementById("product-modal-content").innerHTML = `
          <div class="pd-wrap">
            <div class="pd-media">${imgHtml(p)}</div>
            <div class="pd-info stack">
              <span class="badge">${esc(p.category)}</span>
              <h1 class="mt-0" style="font-size:clamp(1.6rem,4vw,2.4rem);">${esc(lang === "ar" ? p.nameAr : p.nameEn)}</h1>
              <div class="muted">★ ${Number(p.rating || 4.8)} · <span class="badge ${avail ? "badge-success" : "badge-danger"}">${avail ? `${t("inStock")} (${Number(p.stock)})` : t("outOfStock")}</span></div>
              <div class="product-price" style="font-size:2rem;">${priceHtml(p)}</div>
              <p style="line-height:1.9;">${esc(lang === "ar" ? p.descAr : p.descEn)}</p>
              <button type="button" class="btn btn-primary btn-block btn-lg" id="modal-add-btn" ${avail ? "" : "disabled"}>${t("addToCart")}</button>
              <button type="button" class="btn btn-glass btn-block" id="modal-back-btn">${lang === "ar" ? "← العودة للمتجر" : "← Back to store"}</button>
            </div>
          </div>`;
        const modal = document.getElementById("product-modal");
        document.getElementById("modal-add-btn").addEventListener("click", () => addToCart(p.id));
        document.getElementById("modal-back-btn").addEventListener("click", () => modal.classList.remove("is-open"));
        modal.classList.add("is-open");
        modal.scrollTop = 0;
      }

      function addToCart(id) {
        db = Core.getDB();
        const prod = db.products.find((p) => p.id === id);
        if (!prod || prod.stock <= 0) return;
        const existing = cart.find((c) => c.id === id);
        if (existing) {
          if (existing.qty >= prod.stock) {
            toast(lang === "ar" ? "وصلت للحد الأقصى للمخزون" : "Max stock reached");
            return;
          }
          existing.qty += 1;
        } else {
          cart.push({ id: prod.id, qty: 1 });
        }
        updateCartBadge();
        toast(lang === "ar" ? "تمت الإضافة إلى السلة" : "Added to cart");
      }

      function updateCartBadge() {
        document.getElementById("cart-count").textContent = String(cart.reduce((s, i) => s + i.qty, 0));
        try { localStorage.setItem("gg_cart", JSON.stringify(cart)); } catch (e) {}
      }

      function renderCartModal() {
        db = Core.getDB();
        const view = document.getElementById("cart-items-view");
        let total = 0;

        if (!cart.length) {
          view.innerHTML = `<p class="muted text-center">${t("emptyCart")}</p>`;
          document.getElementById("cart-total").textContent = `0 ${t("currency")}`;
          return;
        }

        view.innerHTML = "";
        cart.forEach((item, idx) => {
          const prod = db.products.find((p) => p.id === item.id);
          if (!prod) return;
          const line = eff(prod) * item.qty;
          total += line;
          const row = document.createElement("div");
          row.className = "glass glass-soft pad row between";
          row.style.padding = "0.75rem 1rem";
          row.innerHTML = `
            <div>
              <strong>${esc(lang === "ar" ? prod.nameAr : prod.nameEn)}</strong>
              <div class="muted" style="font-size:0.85rem;">${eff(prod)} × ${Number(item.qty)} = ${Number(line)} ${t("currency")}</div>
            </div>
            <div class="row" style="gap:0.35rem;">
              <button type="button" class="btn btn-glass btn-xs qty-dec" data-idx="${idx}">-</button>
              <button type="button" class="btn btn-glass btn-xs qty-inc" data-idx="${idx}">+</button>
              <button type="button" class="btn btn-danger btn-xs qty-rm" data-idx="${idx}">✕</button>
            </div>
          `;
          view.appendChild(row);
        });

        const disc = calcDiscount(total);
        document.getElementById("discount-line").textContent = disc ? `-${disc} ${t("currency")}` : "0";
        document.getElementById("cart-total").textContent = `${Math.max(0, total - disc)} ${t("currency")}`;
        document.getElementById("cart-name").value = cartName;

        const sess = Core.getSession();
        if (sess && sess.role === "customer" && db.deviceCustomer) {
          document.getElementById("ship-name").value = db.deviceCustomer.name || "";
          document.getElementById("ship-phone").value = db.deviceCustomer.phone || "";
          document.getElementById("ship-location").value = db.deviceCustomer.location || "";
        }

        view.querySelectorAll(".qty-dec").forEach((b) => b.addEventListener("click", () => {
          const i = Number(b.dataset.idx);
          if (cart[i].qty > 1) cart[i].qty -= 1; else cart.splice(i, 1);
          updateCartBadge();
          renderCartModal();
        }));
        view.querySelectorAll(".qty-inc").forEach((b) => b.addEventListener("click", () => {
          const i = Number(b.dataset.idx);
          const prod = db.products.find((p) => p.id === cart[i].id);
          if (prod && cart[i].qty < prod.stock) cart[i].qty += 1;
          updateCartBadge();
          renderCartModal();
        }));
        view.querySelectorAll(".qty-rm").forEach((b) => b.addEventListener("click", () => {
          cart.splice(Number(b.dataset.idx), 1);
          updateCartBadge();
          renderCartModal();
        }));
      }

      document.getElementById("checkout-form").addEventListener("submit", (e) => {
        e.preventDefault();
        if (!cart.length) { toast(t("emptyCart")); return; }
        if (!Core.throttle("order", 3000)) return;
        db = Core.getDB();

        const customerName = document.getElementById("ship-name").value.trim();
        const phone = document.getElementById("ship-phone").value.trim();
        const location = document.getElementById("ship-location").value.trim();

        if (!/^[+\d][\d\s\-]{6,24}$/.test(phone) || customerName.length < 2 || location.length < 3) {
          toast(lang === "ar" ? "تحقق من الاسم ورقم الجوال والعنوان" : "Please check name, phone and address");
          return;
        }
        let revenue = 0;
        let cogs = 0;
        const orderItems = [];

        cart.forEach((c) => {
          const prod = db.products.find((p) => p.id === c.id);
          if (!prod || prod.stock <= 0) return;
          const qty = Math.min(Math.max(1, Math.trunc(Number(c.qty) || 1)), Number(prod.stock));
          prod.stock -= qty;
          revenue += eff(prod) * qty;
          cogs += (prod.cost || 0) * qty;
          orderItems.push({
            id: prod.id,
            nameAr: prod.nameAr,
            nameEn: prod.nameEn,
            price: eff(prod),
            cost: prod.cost || 0,
            qty
          });
        });

        if (!orderItems.length) {
          cart = []; updateCartBadge(); renderProducts();
          toast(lang === "ar" ? "نفدت الكمية المطلوبة" : "Requested items are out of stock");
          return;
        }
        const disc = calcDiscount(revenue);
        const sess = Core.getSession();
        const newOrder = {
          id: Core.uid("ORD"),
          ownerId: Core.ownerId(),
          customerEmail: (sess && sess.role === "customer") ? sess.identity : "guest@store",
          customerName,
          phone,
          location,
          stage: 1,
          createdAt: new Date().toLocaleDateString("en-CA"),
          items: orderItems,
          revenue: revenue - disc,
          cogs,
          discount: disc,
          couponCode: disc && appliedCoupon ? appliedCoupon.code : "",
          profit: revenue - disc - cogs
        };

        if (disc && appliedCoupon) { const cp = db.coupons.find((x) => x.id === appliedCoupon.id); if (cp) cp.uses += 1; }
        appliedCoupon = null;
        db.orders.unshift(newOrder);
        if (sess && sess.role === "customer" && db.deviceCustomer) {
          db.deviceCustomer.name = customerName;
          db.deviceCustomer.phone = phone;
          db.deviceCustomer.location = location;
        }
        if (!Core.saveDB(db)) { toast(lang === "ar" ? "تعذّر حفظ الطلب (مساحة التخزين ممتلئة)" : "Could not save order (storage full)"); return; }

        cart = [];
        updateCartBadge();
        document.getElementById("cart-modal").classList.remove("is-open");
        renderProducts();
        renderOrders();
        toast(lang === "ar" ? "تم تأكيد طلبك وخصم الكمية من المخزون!" : "Order confirmed & stock updated!");
      });

      function renderOrders() {
        db = Core.getDB();
        const myOrders = mine(db.orders);
        const select = document.getElementById("order-select");
        const box = document.getElementById("order-tracker-view");
        if (!myOrders.length) {
          select.innerHTML = "";
          box.innerHTML = `<p class="muted">${viewerLocked() ? (lang === "ar" ? "سجّل الدخول من قسم «حسابي» لعرض طلباتك." : "Sign in from “Account” to view your orders.") : t("noOrders")}</p>`;
          return;
        }
        const prev = select.value;
        select.innerHTML = myOrders.map((o) => `<option value="${esc(o.id)}">${esc(o.id)} — ${esc(o.customerName)}</option>`).join("");
        if (prev && myOrders.some((o) => o.id === prev)) select.value = prev;

        const cur = myOrders.find((o) => o.id === select.value) || myOrders[0];
        const st = Number(cur.stage || 1);

        box.innerHTML = `
          <div class="stepper">
            <div class="step-pill ${st >= 1 ? "done" : ""}">1. ${t("step1")}</div>
            <div class="step-pill ${st >= 2 ? "done" : ""}">2. ${t("step2")}</div>
            <div class="step-pill ${st >= 3 ? "done" : ""}">3. ${t("step3")}</div>
          </div>
          <div class="glass glass-soft pad">
            <div class="row between" style="flex-wrap:wrap;">
              <div>
                <strong>${esc(cur.id)}</strong>
                <div class="muted" style="font-size:0.88rem;">${esc(cur.createdAt)} | ${esc(cur.customerName)} (${esc(cur.phone)})</div>
                <div class="muted" style="font-size:0.88rem;">${esc(cur.location)}</div>
              </div>
              <strong class="product-price">${Number(cur.revenue)} ${t("currency")}</strong>
            </div>
            <hr />
            <ul class="list-check">
              ${cur.items.map((it) => `<li>${esc(lang === "ar" ? it.nameAr : it.nameEn)} × ${Number(it.qty)} — ${Number(it.price) * Number(it.qty)} ${t("currency")}</li>`).join("")}
            </ul>
          </div>
        `;
      }

      document.getElementById("order-select").addEventListener("change", renderOrders);
      document.getElementById("print-invoice-btn").addEventListener("click", () => window.print());

      function renderChat() {
        db = Core.getDB();
        const box = document.getElementById("chat-messages");
        const html = [];
        mine(db.messages).forEach((m) => {
          html.push(`
            <div class="msg user">
              <div style="font-size:0.75rem; opacity:0.85;">${esc(m.senderName)} • ${esc(m.createdAt)}</div>
              <div>${esc(m.text)}</div>
              ${m.attachment ? `<div style="font-size:0.78rem; margin-top:4px;">📎 ${esc(m.attachment)}</div>` : ""}
            </div>
          `);
          if (m.adminReply) {
            html.push(`
              <div class="msg bot">
                <div style="font-size:0.75rem; color:var(--accent); font-weight:700;">${lang === "ar" ? "رد الإدارة" : "Admin Reply"}</div>
                <div>${esc(m.adminReply)}</div>
              </div>
            `);
          }
        });
        box.innerHTML = html.join("");
        box.scrollTop = box.scrollHeight;
      }

      document.getElementById("chat-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const input = document.getElementById("chat-input");
        const fileInput = document.getElementById("chat-file");
        const text = input.value.trim();
        const f = fileInput.files && fileInput.files[0];
        let attachment = "", attachmentData = "";
        if (f) {
          const badMsg = lang === "ar" ? "المرفق غير مدعوم (PNG/JPG/WEBP/PDF حتى 400KB)" : "Unsupported attachment (PNG/JPG/WEBP/PDF up to 400KB)";
          if (!/^(image\/(png|jpeg|webp)|application\/pdf)$/.test(f.type) || f.size > 400 * 1024) { toast(badMsg); return; }
          attachmentData = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => res(""); r.readAsDataURL(f); });
          if (!Core.isSafeDataUrl(attachmentData)) { toast(badMsg); return; }
          attachment = f.name.slice(0, 80);
        }
        if (!text && !attachment) return;
        if (!Core.throttle("chat", 2500)) { toast(lang === "ar" ? "الرجاء الانتظار قليلاً قبل الإرسال" : "Please wait a moment"); return; }

        db = Core.getDB();
        const sess = Core.getSession();
        const senderName = (sess && sess.role === "customer" && db.deviceCustomer) ? db.deviceCustomer.name : (lang === "ar" ? "زائر" : "Visitor");
        const senderEmail = (sess && sess.role === "customer") ? sess.identity : "guest@store";

        db.messages.push({
          id: Core.uid("MSG"),
          ownerId: Core.ownerId(),
          senderName,
          senderEmail,
          text: text || (lang === "ar" ? "مرفق مرسل" : "Attachment"),
          attachment,
          attachmentData,
          adminReply: "",
          read: false,
          createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        });
        Core.saveDB(db);
        input.value = "";
        fileInput.value = "";
        renderChat();
        toast(lang === "ar" ? "تم إرسال رسالتك إلى صندوق وارد الإدارة" : "Message delivered to Admin Inbox");
      });

      function renderTickets() {
        db = Core.getDB();
        const list = document.getElementById("my-tickets-list");
        list.innerHTML = mine(db.tickets).slice(0, 4).map((tk) => `
          <div class="glass glass-soft pad" style="padding:0.75rem 1rem;">
            <div class="row between">
              <strong>${esc(tk.subject)}</strong>
              <span class="badge">${tk.type === "complaint" ? t("typeComplaint") : t("typeInquiry")}</span>
            </div>
            <p class="muted mt-4 mb-0" style="font-size:0.88rem;">${esc(tk.body)}</p>
            ${tk.reply ? `<div class="mt-4" style="font-size:0.88rem; color:var(--accent);"><strong>${lang === "ar" ? "رد الإدارة:" : "Admin Reply:"}</strong> ${esc(tk.reply)}</div>` : ""}
          </div>
        `).join("");
      }

      document.getElementById("complaint-form").addEventListener("submit", (e) => {
        e.preventDefault();
        if (!Core.throttle("ticket", 4000)) { toast(lang === "ar" ? "الرجاء الانتظار قليلاً" : "Please wait a moment"); return; }
        db = Core.getDB();
        const sess = Core.getSession();
        const senderName = (sess && sess.role === "customer" && db.deviceCustomer) ? db.deviceCustomer.name : (lang === "ar" ? "عميل" : "Customer");
        const senderEmail = (sess && sess.role === "customer") ? sess.identity : "guest@store";

        db.tickets.unshift({
          id: Core.uid("TKT"),
          ownerId: Core.ownerId(),
          type: document.getElementById("ticket-type").value,
          senderName,
          senderEmail,
          subject: document.getElementById("ticket-subject").value.trim(),
          body: document.getElementById("ticket-body").value.trim(),
          status: "open",
          reply: "",
          createdAt: new Date().toLocaleDateString("en-CA")
        });
        Core.saveDB(db);
        e.target.reset();
        renderTickets();
        toast(lang === "ar" ? "تم إرسال التذكرة للإدارة بنجاح" : "Ticket submitted to Admin");
      });

      // إدارة حساب العميل بكلمة مرور مشفرة PBKDF2-SHA256
      function renderAccount() {
        db = Core.getDB();
        document.getElementById("device-lock-badge").textContent = t("deviceLocked");
        const panel = document.getElementById("account-panel");
        const sess = Core.getSession();
        const loggedIn = !!(sess && sess.role === "customer");
        document.body.classList.toggle("gated", !loggedIn);
        if (loggedIn) setTimeout(applyShared, 0);

        // الحالة 1: لا يوجد حساب مسجل على هذا الجهاز بعد -> نموذج تسجيل مع كلمة مرور قوية
        if (!db.deviceCustomer) {
          panel.innerHTML = `
            <form id="cust-register-form" class="grid grid-2">
              <input type="text" id="reg-name" class="input input-sm" maxlength="80" placeholder="${t("fullName")}" required />
              <input type="email" id="reg-email" class="input input-sm" maxlength="100" placeholder="${t("email")}" required />
              <input type="password" id="reg-pass" class="input input-sm" minlength="8" placeholder="${t("password")}" required />
              <input type="tel" id="reg-phone" class="input input-sm" maxlength="25" placeholder="${t("phone")}" required />
              <input type="text" id="reg-loc" class="input input-sm" maxlength="160" placeholder="${t("location")}" style="grid-column:1/-1;" required />
              <button type="submit" class="btn btn-primary btn-sm" style="max-width:260px;">${t("createAccount")}</button>
            </form>
          `;
          document.getElementById("cust-register-form").addEventListener("submit", async (e) => {
            e.preventDefault();
            const pw = document.getElementById("reg-pass").value;
            if (!Core.validatePasswordStrength(pw)) {
              toast(lang === "ar" ? "كلمة المرور يجب أن تكون 8 خانات وتحتوي أحرفاً وأرقاماً" : "Password must be 8+ chars with letters & numbers");
              return;
            }
            const salt = Core.randomHex(16);
            const hash = await Core.hashPassword(pw, salt);
            const email = document.getElementById("reg-email").value.trim().toLowerCase();

            db.deviceCustomer = {
              name: document.getElementById("reg-name").value.trim(),
              email,
              phone: document.getElementById("reg-phone").value.trim(),
              location: document.getElementById("reg-loc").value.trim(),
              salt,
              hash,
              createdAt: new Date().toISOString()
            };
            Core.saveDB(db);
            Core.setSession("customer", email);
            renderAccount();
            toast(lang === "ar" ? "تم إنشاء الحساب وتشفير كلمة المرور بنجاح" : "Encrypted account created");
          });
          return;
        }

        // الحالة 2: يوجد حساب مسجل على الجهاز لكن المستخدم غير مسجل الدخول حالياً
        if (!sess || sess.role !== "customer") {
          panel.innerHTML = `
            <div class="alert mb-4">
              <span>🔒 ${lang === "ar" ? "هذا الجهاز مرتبط بالحساب:" : "Device bound to:"} <strong>${esc(db.deviceCustomer.email)}</strong></span>
            </div>
            <form id="cust-login-form" class="grid grid-3">
              <input type="email" id="login-email" class="input input-sm" value="${esc(db.deviceCustomer.email)}" readonly />
              <input type="password" id="login-pass" class="input input-sm" placeholder="${t("password")}" required />
              <button type="submit" class="btn btn-primary btn-sm">${t("loginBtn")}</button>
            </form>
          `;
          document.getElementById("cust-login-form").addEventListener("submit", async (e) => {
            e.preventDefault();
            const lock = Core.checkLockout("customer");
            if (lock.locked) {
              toast(lang === "ar" ? `تم قفل المحاولات مؤقتاً لمدة ${lock.remainingSec} ثانية` : `Locked for ${lock.remainingSec}s`);
              return;
            }
            const pw = document.getElementById("login-pass").value;
            const computed = await Core.hashPassword(pw, db.deviceCustomer.salt);
            if (Core.safeEqual(computed, db.deviceCustomer.hash)) {
              Core.recordAuthAttempt("customer", true);
              Core.setSession("customer", db.deviceCustomer.email);
              renderAccount();
              toast(lang === "ar" ? "تم تسجيل الدخول بنجاح" : "Signed in successfully");
            } else {
              Core.recordAuthAttempt("customer", false);
              toast(lang === "ar" ? "كلمة المرور غير صحيحة" : "Invalid password");
            }
          });
          return;
        }

        // الحالة 3: مسجل الدخول -> تحديث البيانات أو كلمة المرور أو تسجيل الخروج
        const c = db.deviceCustomer;
        panel.innerHTML = `
          <form id="cust-update-form" class="grid grid-2">
            <input type="text" id="upd-name" class="input input-sm" value="${esc(c.name)}" placeholder="${t("fullName")}" required />
            <input type="email" class="input input-sm" value="${esc(c.email)}" readonly />
            <input type="tel" id="upd-phone" class="input input-sm" value="${esc(c.phone)}" placeholder="${t("phone")}" required />
            <input type="text" id="upd-loc" class="input input-sm" value="${esc(c.location)}" placeholder="${t("location")}" required />
            <input type="password" id="upd-pass" class="input input-sm" placeholder="${lang === "ar" ? "كلمة مرور جديدة (اختياري)" : "New password (optional)"}" />
          </form>
          <div class="cluster mt-4">
            <button type="submit" form="cust-update-form" class="btn btn-primary btn-sm">${t("saveProfile")}</button>
            <button type="button" id="cust-logout-btn" class="btn btn-danger btn-sm">${t("logoutBtn")}</button>
          </div>
        `;

        document.getElementById("cust-update-form").addEventListener("submit", async (e) => {
          e.preventDefault();
          db.deviceCustomer.name = document.getElementById("upd-name").value.trim();
          db.deviceCustomer.phone = document.getElementById("upd-phone").value.trim();
          db.deviceCustomer.location = document.getElementById("upd-loc").value.trim();
          const newPw = document.getElementById("upd-pass").value;
          if (newPw) {
            if (!Core.validatePasswordStrength(newPw)) {
              toast(lang === "ar" ? "كلمة المرور الجديدة ضعيفة (8 خانات وأحرف وأرقام)" : "Weak password");
              return;
            }
            const salt = Core.randomHex(16);
            db.deviceCustomer.salt = salt;
            db.deviceCustomer.hash = await Core.hashPassword(newPw, salt);
          }
          Core.saveDB(db);
          toast(lang === "ar" ? "تم حفظ التحديثات بأمان" : "Profile saved securely");
        });

        document.getElementById("cust-logout-btn").addEventListener("click", () => {
          Core.clearSession();
          renderAccount();
          toast(lang === "ar" ? "تم تسجيل الخروج" : "Signed out");
        });
      }

      function renderAll() {
        renderCategories();
        renderProducts();
        renderOrders();
        renderChat();
        renderTickets();
        renderAccount();
        updateCartBadge();
      }

      document.getElementById("search-input").addEventListener("input", (e) => {
        searchQuery = e.target.value;
        renderProducts();
      });
      document.getElementById("clear-search-btn").addEventListener("click", () => {
        searchQuery = "";
        selectedCategory = "ALL";
        document.getElementById("search-input").value = "";
        renderCategories();
        renderProducts();
      });
      document.getElementById("lang-toggle").addEventListener("click", () => {
        lang = lang === "ar" ? "en" : "ar";
        applyLang();
      });
      document.getElementById("open-cart-btn").addEventListener("click", () => {
        renderCartModal();
        document.getElementById("cart-modal").classList.add("is-open");
      });
      document.getElementById("cart-name").addEventListener("input", (e) => { cartName = e.target.value.slice(0, 40); try { localStorage.setItem("gg_cart_name", cartName); } catch (x) {} });
      document.getElementById("share-cart-btn").addEventListener("click", async () => {
        if (!cart.length) { toast(t("emptyCart")); return; }
        const q = new URLSearchParams({ cart: cart.map((i) => i.id + "." + i.qty).join("~"), n: cartName });
        const url = location.origin + location.pathname + "#" + q.toString();
        try { await navigator.clipboard.writeText(url); toast(lang === "ar" ? "تم نسخ رابط السلة 🔗" : "Cart link copied 🔗"); }
        catch (e) { window.prompt(lang === "ar" ? "انسخ الرابط:" : "Copy link:", url); }
      });
      document.getElementById("apply-coupon-btn").addEventListener("click", () => {
        const c = findCoupon(document.getElementById("coupon-input").value);
        if (!c) { appliedCoupon = null; toast(lang === "ar" ? "كود غير صالح أو منتهي" : "Invalid or expired code"); }
        else { appliedCoupon = { id: c.id, code: c.code }; toast(lang === "ar" ? "تم تطبيق الكود ✓" : "Code applied ✓"); }
        renderCartModal();
      });
      document.getElementById("close-cart-modal").addEventListener("click", () => {
        document.getElementById("cart-modal").classList.remove("is-open");
      });
      document.getElementById("close-product-modal").addEventListener("click", () => {
        document.getElementById("product-modal").classList.remove("is-open");
      });

      try {
        if (localStorage.getItem(THEME_KEY) === "charcoal") document.documentElement.dataset.theme = "charcoal";
      } catch (e) {}
      document.addEventListener("click", function (e) {
        if (!e.target.closest(".theme-toggle")) return;
        const root = document.documentElement;
        const dark = root.dataset.theme === "charcoal";
        if (dark) delete root.dataset.theme; else root.dataset.theme = "charcoal";
        try { localStorage.setItem(THEME_KEY, dark ? "gold" : "charcoal"); } catch (err) {}
      });

      document.querySelectorAll(".modal").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) m.classList.remove("is-open"); }));
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.querySelectorAll(".modal.is-open").forEach((m) => m.classList.remove("is-open")); });
      window.addEventListener("storage", (e) => {
        if (e.key === "glass_gold_prod_db_v2") { db = Core.getDB(); renderProducts(); renderOrders(); renderChat(); renderTickets(); }
      });

      applyLang();
    })();
  