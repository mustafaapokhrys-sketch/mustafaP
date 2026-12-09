try { if (window.top !== window.self) { window.top.location = window.self.location; } } catch (e) { document.documentElement.innerHTML = ""; }
    (function () {
      const Core = window.GlassGoldCore;
      const esc = Core.esc;
      const THEME_KEY = "theme";
      const LANG_KEY = "gg_lang";

      const I18N = {
        ar: {
          adminBrand: "لوحة إدارة Glass Gold",
          navPnl: "الأرباح والخسائر", navInv: "المخزون", navOrd: "الطلبات", navInbox: "الرسائل والشكاوى", navSet: "الإعدادات والأمان", navStore: "المتجر ↗", logoutBtn: "خروج",
          pnlHeading: "قائمة الأرباح والخسائر والمؤشرات المالية (P&L)", pnlSub: "تحليل لحظي للإيرادات، تكلفة البضاعة المباعة، المصروفات التشغيلية، وصافي الربح أو الخسارة.", liveSync: "تحديث فوري",
          kpiRev: "إجمالي الإيرادات", kpiCogs: "تكلفة البضاعة", kpiExp: "المصروفات التشغيلية", kpiNet: "صافي الربح / الخسارة",
          incomeStmtTitle: "ملخص بيان الأرباح والخسائر", expensesTitle: "المصروفات التشغيلية (تُخصم من صافي الربح)", addExpBtn: "+ إضافة",
          invHeading: "إدارة المخزون والمنتجات", invSub: "تعديل سريع للكميات والأسعار مع تنبيهات انخفاض المخزون.", addProdBtn: "+ منتج جديد",
          colProduct: "المنتج", colCat: "الفئة", colPrice: "سعر البيع", colCost: "التكلفة", colStock: "المخزون", colActions: "إجراءات",
          editBtn: "تعديل", deleteBtn: "حذف",
          ordHeading: "إدارة الطلبات والفواتير المالية", ordSub: "متابعة بيانات التوصيل، تحديث حالة الشحن، وإصدار فواتير رسمية للطباعة.",
          colOrderId: "رقم الطلب", colCustomer: "العميل والعنوان", colTotal: "الإيراد", colProfit: "الربح الإجمالي", colStage: "المرحلة", colInvoice: "الفاتورة",
          stage1: "تم الاستلام", stage2: "جاري التجهيز", stage3: "قيد الإرسال", viewInvoice: "الفاتورة", printBtn: "طباعة الفاتورة",
          inboxHeading: "صندوق وصول الرسائل والشكاوى", inboxSub: "جميع رسائل العملاء الفورية والمرفقات والشكاوى تصل هنا للرد المباشر.",
          directMsgsTitle: "الرسائل المباشرة الواردة", ticketsTitle: "الشكاوى والاستفسارات",
          setHeading: "إعدادات المتجر والأمان", storeInfoSub: "هوية المتجر والسياسات", secSub: "تحديث كلمة مرور الإدارة (PBKDF2-SHA256)",
          saveSettingsBtn: "حفظ إعدادات المتجر", updatePassBtn: "تحديث بيانات الدخول", backupSub: "النسخ الاحتياطي الآمن للبيانات (JSON)",
          exportBtn: "تصدير نسخة احتياطية", importBtn: "استيراد نسخة", saveProdBtn: "حفظ المنتج", currency: "ر.س"
        },
        en: {
          adminBrand: "Glass Gold Admin",
          navPnl: "Profit & Loss", navInv: "Inventory", navOrd: "Orders", navInbox: "Inbox & Tickets", navSet: "Settings & Security", navStore: "Storefront ↗", logoutBtn: "Sign Out",
          pnlHeading: "Profit & Loss Statement & KPIs (P&L)", pnlSub: "Real-time breakdown of revenue, COGS, operating expenses, and net profit/loss.", liveSync: "Live Sync",
          kpiRev: "Total Revenue", kpiCogs: "COGS", kpiExp: "Operating Expenses", kpiNet: "Net Profit / Loss",
          incomeStmtTitle: "Income Statement Summary", expensesTitle: "Operating Expenses (Deducted from Net Profit)", addExpBtn: "+ Add",
          invHeading: "Inventory & Product Management", invSub: "Quick stock adjustments, pricing, and low-stock alerts.", addProdBtn: "+ New Product",
          colProduct: "Product", colCat: "Category", colPrice: "Price", colCost: "Cost", colStock: "Stock", colActions: "Actions",
          editBtn: "Edit", deleteBtn: "Delete",
          ordHeading: "Orders & Financial Billing", ordSub: "Manage customer shipping, update delivery stages, and print official invoices.",
          colOrderId: "Order ID", colCustomer: "Customer & Address", colTotal: "Revenue", colProfit: "Gross Profit", colStage: "Stage", colInvoice: "Invoice",
          stage1: "Received", stage2: "Preparing", stage3: "Out for Delivery", viewInvoice: "Invoice", printBtn: "Print Invoice",
          inboxHeading: "Messages & Complaints Inbox", inboxSub: "All customer live messages, attachments, and tickets arrive here for direct response.",
          directMsgsTitle: "Incoming Live Messages", ticketsTitle: "Complaints & Inquiries",
          setHeading: "Store Settings & Security", storeInfoSub: "Store Branding & Policies", secSub: "Update Admin Password (PBKDF2-SHA256)",
          saveSettingsBtn: "Save Store Settings", updatePassBtn: "Update Credentials", backupSub: "Encrypted/JSON Data Backup",
          exportBtn: "Export Backup", importBtn: "Import Backup", saveProdBtn: "Save Product", currency: "SAR"
        }
      };

      let db = Core.getDB();
      let lang = localStorage.getItem(LANG_KEY) === "en" ? "en" : "ar";

      function t(k) { return (I18N[lang] && I18N[lang][k]) || k; }

      let pendingLogo = null, pendingProdImage = "";
      function readImage(file, maxKB) {
        return new Promise((res) => {
          if (!file || !/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > maxKB * 1024) return res(null);
          const r = new FileReader();
          r.onload = () => res(Core.isImageDataUrl(String(r.result)) ? String(r.result) : null);
          r.onerror = () => res(null);
          r.readAsDataURL(file);
        });
      }
      function showPrev(id, src) { const el = document.getElementById(id); if (src && Core.isImageDataUrl(src)) { el.src = src; el.style.display = "block"; } else { el.removeAttribute("src"); el.style.display = "none"; } }
      function toast(msg) {
        const area = document.getElementById("toast-area");
        const el = document.createElement("div");
        el.className = "glass glass-strong toast";
        el.textContent = msg;
        area.appendChild(el);
        setTimeout(() => el.remove(), 2700);
      }

      // بوابة المصادقة للإدارة (إنشاء كلمة مرور أول مرة أو تسجيل الدخول)
      function checkAdminAuth() {
        db = Core.getDB();
        const sess = Core.getSession();
        const gate = document.getElementById("admin-auth-gate");
        const app = document.getElementById("admin-app");

        if (sess && sess.role === "admin" && db.adminAuth) {
          gate.classList.add("hidden");
          app.classList.remove("hidden");
          applyLang();
          return;
        }

        gate.classList.remove("hidden");
        app.classList.add("hidden");

        const container = document.getElementById("gate-form-container");
        const title = document.getElementById("gate-title");
        const desc = document.getElementById("gate-desc");

        if (!db.adminAuth) {
          title.textContent = lang === "ar" ? "إعداد حساب المدير لأول مرة" : "Initial Admin Setup";
          desc.textContent = lang === "ar"
            ? "أنشئ اسم مستخدم وكلمة مرور قوية (12 خانة وأحرف وأرقام) لتأمين لوحة التحكم."
            : "Create a strong admin username and password (12+ chars with letters & numbers).";

          container.innerHTML = `
            <form id="admin-setup-form" class="stack">
              <input type="text" id="setup-user" class="input input-sm" autocomplete="username" placeholder="اسم المستخدم" required />
              <input type="password" id="setup-pass" autocomplete="new-password" class="input input-sm" minlength="12" placeholder="كلمة المرور القوية" required />
              <input type="password" id="setup-pass2" class="input input-sm" minlength="12" placeholder="تأكيد كلمة المرور" required />
              <button type="submit" class="btn btn-primary btn-block">${lang === "ar" ? "حفظ وتفعيل الحماية" : "Activate Admin Security"}</button>
            </form>
          `;

          document.getElementById("admin-setup-form").addEventListener("submit", async (e) => {
            e.preventDefault();
            if (Core.getDB().adminAuth) { checkAdminAuth(); return; }
            const user = document.getElementById("setup-user").value.trim();
            const pw1 = document.getElementById("setup-pass").value;
            const pw2 = document.getElementById("setup-pass2").value;
            if (pw1 !== pw2) {
              toast(lang === "ar" ? "كلمتا المرور غير متطابقتين" : "Passwords do not match");
              return;
            }
            if (!Core.validateAdminPassword(pw1)) {
              toast(lang === "ar" ? "يجب أن تتكون كلمة المرور من 12 خانة بأحرف وأرقام" : "Password must be 12+ chars with letters & numbers");
              return;
            }
            const salt = Core.randomHex(16);
            const hash = await Core.hashPassword(pw1, salt);
            db.adminAuth = { username: user, salt, hash };
            Core.saveDB(db);
            Core.setSession("admin", user);
            toast(lang === "ar" ? "تم تأمين لوحة الإدارة بنجاح" : "Admin panel secured");
            checkAdminAuth();
          });
          return;
        }

        title.textContent = lang === "ar" ? "تسجيل دخول الإدارة" : "Admin Sign In";
        desc.textContent = lang === "ar"
          ? "أدخل بيانات المدير للوصول إلى التقارير المالية والمخزون وصندوق الرسائل."
          : "Enter admin credentials to access financials, inventory, and inbox.";

        container.innerHTML = `
          <form id="admin-login-form" class="stack">
            <input type="text" id="adm-user" class="input input-sm" placeholder="${lang === "ar" ? "اسم المستخدم" : "Username"}" required />
            <input type="password" id="adm-pass" class="input input-sm" placeholder="${lang === "ar" ? "كلمة المرور" : "Password"}" required />
            <button type="submit" class="btn btn-primary btn-block">${lang === "ar" ? "دخول آمن" : "Secure Login"}</button>
          </form>
        `;

        document.getElementById("admin-login-form").addEventListener("submit", async (e) => {
          e.preventDefault();
          const lock = Core.checkLockout("admin");
          if (lock.locked) {
            toast(lang === "ar" ? `تم حظر المحاولات مؤقتاً لمدة ${lock.remainingSec} ثانية` : `Locked out for ${lock.remainingSec}s`);
            return;
          }
          const u = document.getElementById("adm-user").value.trim();
          const p = document.getElementById("adm-pass").value;
          const computed = await Core.hashPassword(p, db.adminAuth.salt);

          if (Core.safeEqual(u, db.adminAuth.username) & Core.safeEqual(computed, db.adminAuth.hash)) {
            Core.recordAuthAttempt("admin", true);
            Core.setSession("admin", u);
            toast(lang === "ar" ? "مرحباً بك في لوحة الإدارة" : "Welcome to Admin Dashboard");
            checkAdminAuth();
          } else {
            Core.recordAuthAttempt("admin", false);
            toast(lang === "ar" ? "بيانات الدخول غير صحيحة" : "Invalid credentials");
          }
        });
      }

      document.getElementById("gate-lang-btn").addEventListener("click", () => {
        lang = lang === "ar" ? "en" : "ar";
        localStorage.setItem(LANG_KEY, lang);
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
        document.getElementById("gate-lang-btn").textContent = lang === "ar" ? "EN" : "AR";
        checkAdminAuth();
      });

      document.getElementById("admin-logout-btn").addEventListener("click", () => {
        Core.clearSession();
        checkAdminAuth();
      });

      // 1. الأرباح والخسائر P&L
      function renderPnL() {
        db = Core.getDB();
        const totalRevenue = db.orders.reduce((s, o) => s + Number(o.revenue || 0), 0);
        const totalCogs = db.orders.reduce((s, o) => s + Number(o.cogs || 0), 0);
        const grossProfit = totalRevenue - totalCogs;
        const totalExpenses = db.expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
        const netProfit = grossProfit - totalExpenses;
        const invCostValue = db.products.reduce((s, p) => s + (Number(p.cost || 0) * Number(p.stock || 0)), 0);

        const kpis = [
          { label: t("kpiRev"), val: `${totalRevenue} ${t("currency")}` },
          { label: t("kpiCogs"), val: `${totalCogs} ${t("currency")}` },
          { label: t("kpiExp"), val: `${totalExpenses} ${t("currency")}` },
          { label: t("kpiNet"), val: `${netProfit} ${t("currency")}` }
        ];

        document.getElementById("kpi-grid").innerHTML = kpis.map((k) => `
          <div class="glass pad stat lift">
            <b>${k.val}</b>
            <span class="muted">${k.label}</span>
          </div>
        `).join("");

        const isProfit = netProfit >= 0;
        document.getElementById("pnl-table").innerHTML = `
          <tbody>
            <tr><td>${lang === "ar" ? "إجمالي المبيعات (الإيرادات)" : "Total Sales Revenue"}</td><td><strong>+${totalRevenue} ${t("currency")}</strong></td></tr>
            <tr><td>${lang === "ar" ? "تكلفة البضاعة المباعة (COGS)" : "Cost of Goods Sold"}</td><td>-${totalCogs} ${t("currency")}</td></tr>
            <tr><td>${lang === "ar" ? "مجمل الربح التشغيلي" : "Gross Profit"}</td><td><strong>${grossProfit} ${t("currency")}</strong></td></tr>
            <tr><td>${lang === "ar" ? "المصروفات التشغيلية" : "Operating Expenses"}</td><td>-${totalExpenses} ${t("currency")}</td></tr>
            <tr><td>${lang === "ar" ? "قيمة المخزون الحالي (بالتكلفة)" : "Current Inventory Valuation"}</td><td>${invCostValue} ${t("currency")}</td></tr>
            <tr>
              <td><strong>${isProfit ? (lang === "ar" ? "صافي الربح" : "Net Profit") : (lang === "ar" ? "صافي الخسارة" : "Net Loss")}</strong></td>
              <td><span class="badge ${isProfit ? "badge-success" : "badge-danger"}">${netProfit} ${t("currency")}</span></td>
            </tr>
          </tbody>
        `;

        const expList = document.getElementById("expenses-list");
        expList.innerHTML = db.expenses.map((ex) => `
          <div class="glass glass-soft pad row between" style="padding:0.55rem 0.9rem;">
            <div>
              <strong>${esc(ex.title)}</strong>
              <span class="muted" style="font-size:0.8rem; margin-inline-start:6px;">(${esc(ex.date)})</span>
            </div>
            <div class="row" style="gap:0.5rem;">
              <strong>${Number(ex.amount)} ${t("currency")}</strong>
              <button type="button" class="btn btn-danger btn-xs del-exp-btn" data-id="${esc(ex.id)}">✕</button>
            </div>
          </div>
        `).join("");

        expList.querySelectorAll(".del-exp-btn").forEach((b) => b.addEventListener("click", () => {
          if (!window.confirm(lang === "ar" ? "حذف هذا المصروف؟" : "Delete this expense?")) return;
          db.expenses = db.expenses.filter((x) => x.id !== b.dataset.id);
          Core.saveDB(db);
          renderPnL();
        }));
      }

      document.getElementById("expense-form").addEventListener("submit", (e) => {
        e.preventDefault();
        db = Core.getDB();
        db.expenses.unshift({
          id: Core.uid("EXP"),
          title: document.getElementById("exp-title").value.trim(),
          amount: Number(document.getElementById("exp-amount").value),
          date: new Date().toLocaleDateString("en-CA")
        });
        Core.saveDB(db);
        e.target.reset();
        renderPnL();
        toast(lang === "ar" ? "تم تسجيل المصروف وتحديث صافي الربح" : "Expense recorded");
      });

      // 2. إدارة المخزون
      function renderInventory() {
        db = Core.getDB();
        const tbody = document.getElementById("inventory-tbody");
        tbody.innerHTML = db.products.map((p) => {
          const low = Number(p.stock) <= Number(p.minStock || 3);
          return `
            <tr>
              <td>
                <strong>${esc(lang === "ar" ? p.nameAr : p.nameEn)}</strong>
                ${low ? `<span class="badge badge-warn" style="margin-inline-start:6px;">${lang === "ar" ? "مخزون منخفض" : "Low Stock"}</span>` : ""}
              </td>
              <td><span class="badge">${esc(p.category)}</span></td>
              <td>${Number(p.price)} ${t("currency")}</td>
              <td>${Number(p.cost || 0)} ${t("currency")}</td>
              <td>
                <div class="row" style="gap:0.35rem;">
                  <button type="button" class="btn btn-glass btn-xs stock-dec" data-id="${esc(p.id)}">-</button>
                  <span class="badge ${p.stock > 0 ? "badge-success" : "badge-danger"}">${Number(p.stock)}</span>
                  <button type="button" class="btn btn-glass btn-xs stock-inc" data-id="${esc(p.id)}">+</button>
                </div>
              </td>
              <td>
                <div class="row" style="gap:0.4rem;">
                  <button type="button" class="btn btn-secondary btn-xs edit-prod" data-id="${esc(p.id)}">${t("editBtn")}</button>
                  <button type="button" class="btn btn-danger btn-xs del-prod" data-id="${esc(p.id)}">${t("deleteBtn")}</button>
                </div>
              </td>
            </tr>
          `;
        }).join("");

        tbody.querySelectorAll(".stock-dec").forEach((b) => b.addEventListener("click", () => {
          const prod = db.products.find((x) => x.id === b.dataset.id);
          if (prod && prod.stock > 0) { prod.stock -= 1; Core.saveDB(db); renderInventory(); renderPnL(); }
        }));
        tbody.querySelectorAll(".stock-inc").forEach((b) => b.addEventListener("click", () => {
          const prod = db.products.find((x) => x.id === b.dataset.id);
          if (prod) { prod.stock += 1; Core.saveDB(db); renderInventory(); renderPnL(); }
        }));
        tbody.querySelectorAll(".edit-prod").forEach((b) => b.addEventListener("click", () => openProductForm(b.dataset.id)));
        tbody.querySelectorAll(".del-prod").forEach((b) => b.addEventListener("click", () => {
          if (!window.confirm(lang === "ar" ? "حذف المنتج نهائياً؟" : "Delete this product permanently?")) return;
          db.products = db.products.filter((x) => x.id !== b.dataset.id);
          Core.saveDB(db);
          renderInventory();
          renderPnL();
          toast(lang === "ar" ? "تم حذف المنتج" : "Product deleted");
        }));
      }

      function openProductForm(id = null) {
        const p = id ? db.products.find((x) => x.id === id) : null;
        document.getElementById("prod-modal-title").textContent = p ? (lang === "ar" ? "تعديل منتج" : "Edit Product") : (lang === "ar" ? "منتج جديد" : "New Product");
        document.getElementById("prod-id").value = p ? p.id : "";
        document.getElementById("prod-name-ar").value = p ? p.nameAr : "";
        document.getElementById("prod-name-en").value = p ? p.nameEn : "";
        document.getElementById("prod-cat").value = p ? p.category : "";
        document.getElementById("prod-price").value = p ? p.price : "";
        document.getElementById("prod-cost").value = p ? (p.cost || 0) : "";
        document.getElementById("prod-stock").value = p ? p.stock : "";
        document.getElementById("prod-min-stock").value = p ? (p.minStock || 3) : 3;
        document.getElementById("prod-desc-ar").value = p ? p.descAr : "";
        document.getElementById("prod-desc-en").value = p ? p.descEn : "";
        document.getElementById("prod-sale").value = p ? (p.salePercent || 0) : 0;
        pendingProdImage = p && p.image ? p.image : "";
        showPrev("prod-img-preview", pendingProdImage);
        document.getElementById("prod-image").value = "";
        document.getElementById("prod-modal").classList.add("is-open");
      }

      document.getElementById("open-new-prod-btn").addEventListener("click", () => openProductForm(null));
      document.getElementById("close-prod-modal").addEventListener("click", () => document.getElementById("prod-modal").classList.remove("is-open"));

      document.getElementById("prod-form").addEventListener("submit", (e) => {
        e.preventDefault();
        db = Core.getDB();
        const id = document.getElementById("prod-id").value;
        const payload = {
          id: id || "p" + Date.now(),
          nameAr: document.getElementById("prod-name-ar").value.trim(),
          nameEn: document.getElementById("prod-name-en").value.trim(),
          category: document.getElementById("prod-cat").value.trim(),
          price: Number(document.getElementById("prod-price").value),
          cost: Number(document.getElementById("prod-cost").value),
          stock: Number(document.getElementById("prod-stock").value),
          minStock: Number(document.getElementById("prod-min-stock").value),
          rating: 4.8,
          image: pendingProdImage,
          salePercent: Math.min(90, Math.max(0, Number(document.getElementById("prod-sale").value) || 0)),
          descAr: document.getElementById("prod-desc-ar").value.trim(),
          descEn: document.getElementById("prod-desc-en").value.trim()
        };
        if (id) {
          const idx = db.products.findIndex((x) => x.id === id);
          if (idx > -1) db.products[idx] = payload;
        } else {
          db.products.unshift(payload);
        }
        Core.saveDB(db);
        document.getElementById("prod-modal").classList.remove("is-open");
        renderInventory();
        renderPnL();
        toast(lang === "ar" ? "تم حفظ المنتج في المخزون" : "Product saved");
      });

      // 3. الطلبات والفواتير
      function renderOrders() {
        db = Core.getDB();
        const tbody = document.getElementById("orders-tbody");
        tbody.innerHTML = db.orders.map((o) => `
          <tr>
            <td><strong>${esc(o.id)}</strong><div class="muted" style="font-size:0.8rem;">${esc(o.createdAt)}</div></td>
            <td>
              <strong>${esc(o.customerName)}</strong>
              <div class="muted" style="font-size:0.82rem;">${esc(o.phone)} — ${esc(o.location)}</div>
            </td>
            <td><strong>${Number(o.revenue)} ${t("currency")}</strong></td>
            <td><span class="badge badge-success">${Number(o.profit || 0)} ${t("currency")}</span></td>
            <td>
              <select class="select input-sm stage-select" data-id="${esc(o.id)}" style="min-width:155px;">
                <option value="1" ${Number(o.stage) === 1 ? "selected" : ""}>1. ${t("stage1")}</option>
                <option value="2" ${Number(o.stage) === 2 ? "selected" : ""}>2. ${t("stage2")}</option>
                <option value="3" ${Number(o.stage) === 3 ? "selected" : ""}>3. ${t("stage3")}</option>
              </select>
            </td>
            <td><div class="row" style="gap:0.35rem;"><button type="button" class="btn btn-glass btn-xs open-inv-btn" data-id="${esc(o.id)}">${t("viewInvoice")}</button><button type="button" class="btn btn-danger btn-xs del-ord-btn" data-id="${esc(o.id)}">✕</button></div></td>
          </tr>
        `).join("");

        tbody.querySelectorAll(".del-ord-btn").forEach((btn) => btn.addEventListener("click", () => {
          if (!window.confirm(lang === "ar" ? "إلغاء الطلب وإرجاع الكميات للمخزون؟" : "Cancel order and restock items?")) return;
          const o = db.orders.find((x) => x.id === btn.dataset.id);
          if (!o) return;
          o.items.forEach((it) => { const p = db.products.find((x) => x.id === it.id); if (p) p.stock += Number(it.qty); });
          db.orders = db.orders.filter((x) => x.id !== o.id);
          Core.saveDB(db);
          renderOrders(); renderInventory(); renderPnL(); renderCustomers();
          toast(lang === "ar" ? "تم إلغاء الطلب وإرجاع المخزون" : "Order cancelled & restocked");
        }));
        tbody.querySelectorAll(".stage-select").forEach((sel) => sel.addEventListener("change", () => {
          const ord = db.orders.find((x) => x.id === sel.dataset.id);
          if (ord) { ord.stage = Number(sel.value); Core.saveDB(db); toast(lang === "ar" ? "تم تحديث مرحلة الطلب" : "Stage updated"); }
        }));

        tbody.querySelectorAll(".open-inv-btn").forEach((btn) => btn.addEventListener("click", () => {
          const o = db.orders.find((x) => x.id === btn.dataset.id);
          if (!o) return;
          document.getElementById("invoice-modal-body").innerHTML = `
            <div class="row between">
              <h3 class="mt-0">${esc(db.settings.storeNameAr)} — ${esc(o.id)}</h3>
              <span class="badge badge-solid">${esc(o.createdAt)}</span>
            </div>
            <p class="muted mb-0">${esc(o.customerName)} | ${esc(o.phone)}</p>
            <p class="muted">${esc(o.location)}</p>
            <hr />
            <table class="table">
              <thead><tr><th>${t("colProduct")}</th><th>Qty</th><th>${t("colPrice")}</th></tr></thead>
              <tbody>
                ${o.items.map((it) => `<tr><td>${esc(lang === "ar" ? it.nameAr : it.nameEn)}</td><td>${Number(it.qty)}</td><td>${Number(it.price) * Number(it.qty)} ${t("currency")}</td></tr>`).join("")}
              </tbody>
            </table>
            <hr />
            <div class="row between">
              <span>${Number(o.discount) ? `${lang === "ar" ? "خصم" : "Discount"}: -${Number(o.discount)} ${t("currency")} (${esc(o.couponCode)})` : ""}</span>
              <strong style="font-size:1.3rem; color:var(--accent);">${t("colTotal")}: ${Number(o.revenue)} ${t("currency")}</strong>
            </div>
          `;
          document.getElementById("invoice-print-modal").classList.add("is-open");
        }));
      }

      document.getElementById("close-inv-modal").addEventListener("click", () => {
        document.getElementById("invoice-print-modal").classList.remove("is-open");
      });

      function attachHtml(m) {
        if (!m.attachment) return "";
        const name = esc(m.attachment);
        if (Core.isSafeDataUrl(m.attachmentData)) {
          if (m.attachmentData.startsWith("data:image/")) return `<div class="mt-4"><img src="${m.attachmentData}" alt="${name}" style="max-width:100%;max-height:200px;border-radius:12px;" /><div class="muted" style="font-size:0.78rem;">📎 ${name}</div></div>`;
          return `<a class="badge mt-4" href="${m.attachmentData}" download="${name}">📎 ${name}</a>`;
        }
        return `<div class="badge mt-4">📎 ${name}</div>`;
      }

      function renderCoupons() {
        db = Core.getDB();
        const ar = lang === "ar";
        const wrap = document.getElementById("coupons-list");
        wrap.innerHTML = db.coupons.length ? db.coupons.map((c) => `
          <tr>
            <td><strong>${esc(c.code)}</strong></td>
            <td>${c.type === "percent" ? Number(c.value) + "%" : Number(c.value) + " " + t("currency")}</td>
            <td>${Number(c.minTotal)}</td>
            <td>${Number(c.uses)}/${c.maxUses ? Number(c.maxUses) : "∞"}</td>
            <td>${esc(c.expires || "—")}</td>
            <td><div class="row" style="gap:0.35rem;">
              <button type="button" class="btn btn-xs ${c.active ? "btn-success" : "btn-glass"} cp-toggle" data-id="${esc(c.id)}">${c.active ? (ar ? "مفعّل" : "On") : (ar ? "موقوف" : "Off")}</button>
              <button type="button" class="btn btn-danger btn-xs cp-del" data-id="${esc(c.id)}">✕</button></div></td>
          </tr>`).join("") : `<tr><td colspan="6" class="muted">${ar ? "لا توجد كوبونات بعد." : "No coupons yet."}</td></tr>`;
        wrap.querySelectorAll(".cp-toggle").forEach((b) => b.addEventListener("click", () => {
          const c = db.coupons.find((x) => x.id === b.dataset.id);
          if (c) { c.active = !c.active; Core.saveDB(db); renderCoupons(); }
        }));
        wrap.querySelectorAll(".cp-del").forEach((b) => b.addEventListener("click", () => {
          if (!window.confirm(ar ? "حذف الكوبون؟" : "Delete coupon?")) return;
          db.coupons = db.coupons.filter((x) => x.id !== b.dataset.id);
          Core.saveDB(db); renderCoupons();
        }));
      }

      function renderCustomers() {
        db = Core.getDB();
        const ar = lang === "ar", cur = t("currency");
        const map = new Map();
        const prodMap = new Map();
        let rev = 0;
        db.orders.forEach((o) => {
          const k = o.ownerId || o.customerEmail || o.phone;
          const c = map.get(k) || { name: "", phone: "", location: "", n: 0, sum: 0, last: "" };
          c.name = o.customerName; c.phone = o.phone; c.location = o.location; c.n += 1; c.sum += Number(o.revenue) || 0;
          if (o.createdAt > c.last) c.last = o.createdAt;
          map.set(k, c); rev += Number(o.revenue) || 0;
          o.items.forEach((it) => { const p = prodMap.get(it.id) || { name: ar ? it.nameAr : it.nameEn, qty: 0, sum: 0 }; p.qty += Number(it.qty); p.sum += Number(it.price) * Number(it.qty); prodMap.set(it.id, p); });
        });
        const rows = [...map.values()].sort((a, b) => b.sum - a.sum);
        const stats = [
          [ar ? "عدد الطلبات" : "Orders", db.orders.length],
          [ar ? "عدد العملاء" : "Customers", rows.length],
          [ar ? "متوسط الطلب" : "Avg order", (db.orders.length ? Math.round(rev / db.orders.length) : 0) + " " + cur],
          [ar ? "مخزون منخفض" : "Low stock", db.products.filter((p) => Number(p.stock) <= Number(p.minStock || 3)).length]
        ];
        document.getElementById("stats-grid").innerHTML = stats.map((x) => `<div class="glass pad stat"><b>${esc(x[1])}</b><span class="muted">${x[0]}</span></div>`).join("");
        document.getElementById("customers-tbody").innerHTML = rows.length ? rows.map((c) => `<tr><td><strong>${esc(c.name)}</strong></td><td>${esc(c.phone)}<div class="muted" style="font-size:0.8rem;">${esc(c.location)}</div></td><td>${c.n}</td><td>${c.sum} ${cur}</td><td>${esc(c.last)}</td></tr>`).join("") : `<tr><td colspan="5" class="muted">${ar ? "لا يوجد عملاء بعد." : "No customers yet."}</td></tr>`;
        const top = [...prodMap.values()].sort((a, b) => b.qty - a.qty).slice(0, 5);
        document.getElementById("top-products").innerHTML = top.length ? top.map((p) => `<div class="glass glass-soft pad row between" style="padding:0.6rem 1rem;"><strong>${esc(p.name)}</strong><span>${p.qty} × — ${p.sum} ${cur}</span></div>`).join("") : `<p class="muted">—</p>`;
      }

      document.getElementById("coupon-form").addEventListener("submit", (e) => {
        e.preventDefault();
        db = Core.getDB();
        const ar = lang === "ar";
        const code = document.getElementById("cp-code").value.trim().toUpperCase();
        const type = document.getElementById("cp-type").value === "fixed" ? "fixed" : "percent";
        const value = Number(document.getElementById("cp-value").value);
        if (!/^[A-Z0-9_-]{3,20}$/.test(code) || !(value > 0) || (type === "percent" && value > 100)) { toast(ar ? "تحقق من الكود والقيمة" : "Check code and value"); return; }
        if (db.coupons.some((c) => c.code === code)) { toast(ar ? "الكود موجود مسبقاً" : "Code already exists"); return; }
        db.coupons.unshift({ id: Core.uid("CP"), code, type, value, minTotal: Number(document.getElementById("cp-min").value) || 0, maxUses: Math.trunc(Number(document.getElementById("cp-max").value) || 0), uses: 0, expires: document.getElementById("cp-exp").value || "", active: true });
        Core.saveDB(db); e.target.reset(); renderCoupons();
        toast(ar ? "تمت إضافة الكوبون" : "Coupon added");
      });
      document.getElementById("set-logo-file").addEventListener("change", async (e) => {
        const img = await readImage(e.target.files[0], 200);
        if (!img) { toast(lang === "ar" ? "صورة غير صالحة (PNG/JPG/WEBP حتى 200KB)" : "Invalid image (max 200KB)"); e.target.value = ""; return; }
        pendingLogo = img; showPrev("logo-preview", img);
        toast(lang === "ar" ? "اضغط «حفظ إعدادات المتجر» لتثبيت الشعار" : "Press Save to apply the logo");
      });
      document.getElementById("logo-remove-btn").addEventListener("click", () => { pendingLogo = ""; showPrev("logo-preview", ""); });
      document.getElementById("prod-image").addEventListener("change", async (e) => {
        const img = await readImage(e.target.files[0], 150);
        if (!img) { toast(lang === "ar" ? "صورة غير صالحة (PNG/JPG/WEBP حتى 150KB)" : "Invalid image (max 150KB)"); e.target.value = ""; return; }
        pendingProdImage = img; showPrev("prod-img-preview", img);
      });

      // 4. صندوق وصول الرسائل المباشرة والشكاوى
      function renderInbox() {
        db = Core.getDB();
        const unreadMsgs = db.messages.filter((m) => !m.read).length;
        const openTickets = db.tickets.filter((tk) => !tk.reply).length;
        document.getElementById("unread-counter").textContent = `${unreadMsgs + openTickets} ${lang === "ar" ? "جديد" : "New"}`;

        const msgWrap = document.getElementById("admin-messages-list");
        msgWrap.innerHTML = db.messages.slice().reverse().map((m) => `
          <div class="glass pad" style="padding:0.9rem;">
            <div class="row between">
              <div>
                ${!m.read ? `<span class="unread-dot"></span>` : ""}
                <strong>${esc(m.senderName)}</strong>
                <span class="muted" style="font-size:0.8rem;">(${esc(m.senderEmail)})</span>
              </div>
              <span class="muted" style="font-size:0.8rem;">${esc(m.createdAt)}</span>
            </div>
            <p class="mt-4 mb-0">${esc(m.text)}</p>
            ${attachHtml(m)}
            <div class="row mt-4" style="gap:0.4rem;">
              <input type="text" class="input input-sm msg-reply-input" data-id="${esc(m.id)}" value="${esc(m.adminReply || "")}" placeholder="${lang === "ar" ? "رد الإدارة..." : "Admin reply..."}" />
              <button type="button" class="btn btn-primary btn-sm send-msg-reply" data-id="${esc(m.id)}">${lang === "ar" ? "رد" : "Reply"}</button>
            </div>
          </div>
        `).join("");

        msgWrap.querySelectorAll(".send-msg-reply").forEach((btn) => btn.addEventListener("click", () => {
          const id = btn.dataset.id;
          const inp = msgWrap.querySelector(`.msg-reply-input[data-id="${id}"]`);
          const msg = db.messages.find((x) => x.id === id);
          if (msg && inp) {
            msg.adminReply = inp.value.trim();
            msg.read = true;
            Core.saveDB(db);
            renderInbox();
            toast(lang === "ar" ? "تم إرسال الرد للعميل فوراً" : "Reply sent to customer");
          }
        }));

        const tktWrap = document.getElementById("admin-tickets-list");
        tktWrap.innerHTML = db.tickets.map((tk) => `
          <div class="glass pad" style="padding:0.9rem;">
            <div class="row between">
              <strong>${esc(tk.id)} — ${esc(tk.subject)}</strong>
              <span class="badge ${tk.type === "complaint" ? "badge-danger" : "badge-info"}">${esc(tk.type)}</span>
            </div>
            <div class="muted" style="font-size:0.8rem;">${esc(tk.senderName)} (${esc(tk.senderEmail)})</div>
            <p class="mt-4 mb-0">${esc(tk.body)}</p>
            <div class="row mt-4" style="gap:0.4rem;">
              <input type="text" class="input input-sm tkt-reply-input" data-id="${esc(tk.id)}" value="${esc(tk.reply || "")}" placeholder="${lang === "ar" ? "اكتب حل الشكوى أو الرد..." : "Write ticket response..."}" />
              <button type="button" class="btn btn-secondary btn-sm save-tkt-reply" data-id="${esc(tk.id)}">${lang === "ar" ? "حفظ" : "Save"}</button>
            </div>
          </div>
        `).join("");

        tktWrap.querySelectorAll(".save-tkt-reply").forEach((btn) => btn.addEventListener("click", () => {
          const id = btn.dataset.id;
          const inp = tktWrap.querySelector(`.tkt-reply-input[data-id="${id}"]`);
          const tk = db.tickets.find((x) => x.id === id);
          if (tk && inp) {
            tk.reply = inp.value.trim();
            tk.status = "answered";
            Core.saveDB(db);
            renderInbox();
            toast(lang === "ar" ? "تم حفظ الرد على التذكرة" : "Ticket reply saved");
          }
        }));
      }

      // 5. الإعدادات والأمان والنسخ الاحتياطي
      function populateSettings() {
        db = Core.getDB();
        const s = db.settings;
        document.getElementById("set-name-ar").value = s.storeNameAr || "";
        document.getElementById("set-name-en").value = s.storeNameEn || "";
        document.getElementById("set-contact").value = s.contact || "";
        document.getElementById("set-policy-ar").value = s.policyAr || "";
        document.getElementById("set-policy-en").value = s.policyEn || "";
        document.getElementById("set-about-ar").value = s.aboutAr || "";
        document.getElementById("set-about-en").value = s.aboutEn || "";
        showPrev("logo-preview", s.logoData);
        document.getElementById("sec-user").value = db.adminAuth ? db.adminAuth.username : "admin";
      }

      document.getElementById("settings-form").addEventListener("submit", (e) => {
        e.preventDefault();
        db = Core.getDB();
        db.settings.storeNameAr = document.getElementById("set-name-ar").value.trim();
        db.settings.storeNameEn = document.getElementById("set-name-en").value.trim();
        db.settings.contact = document.getElementById("set-contact").value.trim();
        db.settings.policyAr = document.getElementById("set-policy-ar").value.trim();
        db.settings.policyEn = document.getElementById("set-policy-en").value.trim();
        db.settings.aboutAr = document.getElementById("set-about-ar").value.trim();
        db.settings.aboutEn = document.getElementById("set-about-en").value.trim();
        if (pendingLogo !== null) db.settings.logoData = pendingLogo;
        pendingLogo = null;
        Core.saveDB(db);
        toast(lang === "ar" ? "تم حفظ إعدادات المتجر" : "Store settings saved");
      });

      document.getElementById("admin-pass-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const user = document.getElementById("sec-user").value.trim();
        const pw = document.getElementById("sec-new-pass").value;
        const curPw = document.getElementById("sec-cur-pass").value;
        const lockC = Core.checkLockout("admin");
        if (lockC.locked) { toast(lang === "ar" ? `محاولات كثيرة، انتظر ${lockC.remainingSec} ثانية` : `Too many attempts, wait ${lockC.remainingSec}s`); return; }
        db = Core.getDB();
        const curHash = await Core.hashPassword(curPw, db.adminAuth.salt);
        if (!Core.safeEqual(curHash, db.adminAuth.hash)) {
          Core.recordAuthAttempt("admin", false);
          toast(lang === "ar" ? "كلمة المرور الحالية غير صحيحة" : "Current password is incorrect");
          return;
        }
        Core.recordAuthAttempt("admin", true);
        if (!Core.validateAdminPassword(pw)) {
          toast(lang === "ar" ? "كلمة المرور يجب أن تكون 12 خانة بأحرف وأرقام" : "Password must be 12+ chars with letters & numbers");
          return;
        }
        const salt = Core.randomHex(16);
        const hash = await Core.hashPassword(pw, salt);
        db.adminAuth = { username: user, salt, hash };
        Core.saveDB(db);
        Core.setSession("admin", user);
        document.getElementById("sec-new-pass").value = "";
        document.getElementById("sec-cur-pass").value = "";
        toast(lang === "ar" ? "تم تحديث كلمة مرور الإدارة وتشفيرها بنجاح" : "Admin password updated");
      });

      document.getElementById("export-db-btn").addEventListener("click", () => {
        const blob = new Blob([JSON.stringify(Core.getDB(), null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `glass-gold-backup-${new Date().toLocaleDateString("en-CA")}.json`;
        a.click();
      });

      document.getElementById("import-db-input").addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            if (file.size > 5 * 1024 * 1024) throw new Error("too big");
            const clean = Core.sanitizeImport(JSON.parse(String(reader.result)));
            if (!clean) throw new Error("Invalid schema");
            if (!window.confirm(lang === "ar" ? "سيتم استبدال المنتجات والطلبات والرسائل الحالية بالنسخة المستوردة. متابعة؟" : "This replaces current products, orders and messages. Continue?")) { e.target.value = ""; return; }
            Core.saveDB(clean);
            e.target.value = "";
            applyLang();
            toast(lang === "ar" ? "تم استعادة النسخة الاحتياطية بنجاح" : "Backup restored");
          } catch (err) {
            toast(lang === "ar" ? "ملف النسخة الاحتياطية غير صالح" : "Invalid backup JSON");
          }
        };
        reader.readAsText(file);
      });

      function applyLang() {
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
        document.getElementById("lang-toggle").textContent = lang === "ar" ? "EN" : "AR";
        localStorage.setItem(LANG_KEY, lang);
        document.querySelectorAll("[data-i18n]").forEach((el) => {
          el.textContent = t(el.getAttribute("data-i18n"));
        });
        renderPnL();
        renderInventory();
        renderOrders();
        renderInbox();
        renderCoupons();
        renderCustomers();
        populateSettings();
      }

      document.getElementById("lang-toggle").addEventListener("click", () => {
        lang = lang === "ar" ? "en" : "ar";
        applyLang();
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

      document.getElementById("print-inv-btn").addEventListener("click", () => window.print());
      document.querySelectorAll(".modal").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) m.classList.remove("is-open"); }));
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.querySelectorAll(".modal.is-open").forEach((m) => m.classList.remove("is-open")); });
      ["click", "keydown"].forEach((ev) => document.addEventListener(ev, () => Core.touchSession(), { passive: true }));
      setInterval(() => {
        if (!document.getElementById("admin-app").classList.contains("hidden") && !Core.getSession()) checkAdminAuth();
      }, 15000);
      window.addEventListener("storage", (e) => {
        if (e.key !== "glass_gold_prod_db_v2" || document.getElementById("admin-app").classList.contains("hidden")) return;
        renderPnL(); renderInventory(); renderOrders();
        const ae = document.activeElement;
        if (!(ae && ae.closest && ae.closest("#inbox-sec"))) renderInbox();
      });

      checkAdminAuth();
    })();
  