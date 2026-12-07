/* ============================================================
   المرشد التقني — منطق التطبيق الكامل (HTML/CSS/JS)
   تحويل 1:1 لوظائف المشروع الأصلي (Next.js + React + PostgreSQL)
   إلى تطبيق ثابت يعمل بالكامل في المتصفح بدون خادم أو قاعدة بيانات.
   البيانات تُحفظ محلياً عبر LocalStorage.
   (تم إزالة أي واجهات لحساب/تسجيل الدخول بناءً على الطلب)
   ============================================================ */
(function () {
  "use strict";

  /* ============================================================
     أدوات مساعدة
     ============================================================ */
  function $(sel) { return document.querySelector(sel); }

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function num(v) {
    var n = Number(v);
    return isNaN(n) ? 0 : n;
  }

  function fixed2(v) {
    return num(v).toFixed(2);
  }

  function icon(name, cls) {
    return window.icon(name, cls);
  }

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  /* ============================================================
     قاعدة البيانات المحلية (بديل PostgreSQL)
     ============================================================ */
  var DB_KEY = "tg_db_v1";

  var DB = {
    data: null,

    load: function () {
      try {
        var raw = localStorage.getItem(DB_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && parsed.compatibilities && parsed.invoices) {
            this.data = parsed;
            return;
          }
        }
      } catch (e) { /* تجاهل الأخطاء */ }
      this.seed();
    },

    seed: function () {
      var seed = window.SEED_DATA;
      var now = Date.now();
      function withMeta(list, order) {
        return list.map(function (item, i) {
          var copy = JSON.parse(JSON.stringify(item));
          copy.id = order === "asc" ? i + 1 : list.length - i;
          copy.createdAt = new Date(now - i * 3600000).toISOString();
          return copy;
        });
      }
      this.data = {
        compatibilities: withMeta(seed.compatibilities, "asc"),
        specs: withMeta(seed.specs, "asc"),
        lostDevices: withMeta(seed.lostDevices, "asc"),
        invoices: withMeta(seed.invoices, "asc"),
        services: withMeta(seed.services, "asc"),
        serviceOrders: [],
        reviews: withMeta(seed.reviews, "asc"),
        notifications: withMeta(seed.notifications, "asc")
      };
      this.save();
    },

    save: function () {
      try {
        localStorage.setItem(DB_KEY, JSON.stringify(this.data));
      } catch (e) { /* التخزين ممتلئ أو معطل */ }
    },

    nextId: function (table) {
      var list = this.data[table] || [];
      var max = 0;
      for (var i = 0; i < list.length; i++) {
        if (list[i].id > max) max = list[i].id;
      }
      return max + 1;
    }
  };

  /* استعلامات بنفس ترتيب المشروع الأصلي */
  function qCompat() {
    return DB.data.compatibilities.slice().sort(function (a, b) {
      return (b.upvotes - a.upvotes) || (b.id - a.id);
    });
  }
  function qSpecs() {
    return DB.data.specs.slice().sort(function (a, b) {
      return (b.releaseYear - a.releaseYear) || (b.id - a.id);
    });
  }
  function qDescId(table) {
    return DB.data[table].slice().sort(function (a, b) { return b.id - a.id; });
  }
  function qServices() {
    return DB.data.services.slice().sort(function (a, b) { return a.id - b.id; });
  }
  function findItem(table, id) {
    var list = DB.data[table];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === Number(id)) return list[i];
    }
    return null;
  }

  /* ============================================================
     حالة الواجهة
     ============================================================ */
  var state = {
    tab: "home",
    bannerIndex: 0,
    overlay: null,          // نوع النافذة المنبثقة الحالية
    overlayPayload: null,   // بيانات إضافية للنافذة
    toastMsg: null,

    compat: { q: "", brand: "الكل", category: "الكل", status: "all" },
    specs: { mq: "", sq: "", brand: "الكل" },
    lost: { imei: "", checkedQuery: "", matchId: null, hasChecked: false, filter: "all" },
    invoices: { q: "", filter: "all" },
    keyboard: { text: "سديل", copied: null },
    review: { rating: 5, name: "", shop: "", comment: "" },
    invDraft: null,         // مسودة نموذج الفاتورة
    editingInvoiceId: null,
    restoreBackup: null     // نسخة احتياطية مُحمّلة من ملف JSON
  };

  /* ============================================================
     المظهر: الوضع الداكن + اللون الرئيسي
     ============================================================ */
  var darkMode = true;
  var accentColor = "#F48907";

  function hexToRgb(hex) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var v = parseInt(h, 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function applyTheme() {
    document.body.classList.toggle("theme-dark", darkMode);
    document.body.classList.toggle("theme-light", !darkMode);
    var rgb = hexToRgb(accentColor);
    document.documentElement.style.setProperty("--accent", accentColor);
    document.documentElement.style.setProperty("--accent-rgb", rgb.join(", "));
  }

  function loadPrefs() {
    try {
      var savedTheme = localStorage.getItem("tg_dark_mode");
      if (savedTheme !== null) darkMode = savedTheme === "true";
      var savedAccent = localStorage.getItem("tg_accent_color");
      if (savedAccent) accentColor = savedAccent;
    } catch (e) { /* ignore */ }
    applyTheme();
  }

  function toggleDarkMode() {
    darkMode = !darkMode;
    try { localStorage.setItem("tg_dark_mode", String(darkMode)); } catch (e) {}
    applyTheme();
    render();
  }

  function changeAccent(hex) {
    accentColor = hex;
    try { localStorage.setItem("tg_accent_color", hex); } catch (e) {}
    applyTheme();
    toast("تم تغيير لون التطبيق وحفظه بنجاح 🎨");
    render();
  }

  /* ============================================================
     التنبيه العائم (Toast)
     ============================================================ */
  var toastTimer = null;
  function toast(msg) {
    state.toastMsg = msg;
    renderToast();
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      state.toastMsg = null;
      renderToast();
    }, 3200);
  }

  function renderToast() {
    var root = $("#toast-root");
    if (!state.toastMsg) { root.innerHTML = ""; return; }
    root.innerHTML =
      '<div class="toast">' +
      icon("check-circle-2") +
      "<span>" + esc(state.toastMsg) + "</span>" +
      "</div>";
  }

  /* ============================================================
     التنقل
     ============================================================ */
  var NAV_ITEMS = [
    { id: "home", label: "الرئيسية", icon: "home" },
    { id: "compatibilities", label: "التوافقات", icon: "wrench" },
    { id: "specs", label: "المواصفات", icon: "smartphone" },
    { id: "lost", label: "المفقودات", icon: "shield-alert" },
    { id: "invoices", label: "الفواتير والديون", icon: "receipt" },
    { id: "keyboard", label: "محول الكيبورد", icon: "keyboard" },
    { id: "services", label: "السوفتوير", icon: "cpu" },
    { id: "about", label: "حول التطبيق", icon: "info" }
  ];

  var DOCK_ITEMS = [
    { id: "home", label: "الرئيسية", icon: "home" },
    { id: "compatibilities", label: "التوافقات", icon: "wrench" },
    { id: "specs", label: "المواصفات", icon: "smartphone" },
    { id: "lost", label: "المفقودات", icon: "shield-alert" },
    { id: "invoices", label: "الفواتير", icon: "receipt" },
    { id: "keyboard", label: "الكيبورد", icon: "keyboard" }
  ];

  function goto(tab) {
    if (tab !== "compatibilities") state.compat.q = "";
    state.tab = tab;
    window.scrollTo({ top: 0, behavior: "smooth" });
    render();
  }

  /* ============================================================
     الهيدر والقوائم الثابتة
     ============================================================ */
  function renderShell() {
    // الشعار والأيقونات الثابتة
    $("#brand-logo").innerHTML = icon("wrench");
    $("#bell-icon").innerHTML = icon("bell");
    $("#palette-icon").innerHTML = icon("palette");
    $("#theme-icon").innerHTML = icon(darkMode ? "sun" : "moon");

    var unread = DB.data.notifications.filter(function (n) { return !n.isRead; }).length;
    var badge = $("#notif-count");
    if (unread > 0) {
      badge.classList.remove("hidden");
      badge.textContent = unread > 9 ? "9+" : String(unread);
    } else {
      badge.classList.add("hidden");
    }

    // أزرار التنقل
    $("#nav-pills").innerHTML = NAV_ITEMS.map(function (item) {
      return (
        '<button type="button" class="nav-pill' + (state.tab === item.id ? " active" : "") +
        '" data-action="goto" data-tab="' + item.id + '">' +
        icon(item.icon) + "<span>" + item.label + "</span></button>"
      );
    }).join("");

    $("#subnav").innerHTML = NAV_ITEMS.map(function (item) {
      return (
        '<button type="button" class="nav-pill' + (state.tab === item.id ? " active" : "") +
        '" data-action="goto" data-tab="' + item.id + '">' +
        icon(item.icon) + "<span>" + item.label + "</span></button>"
      );
    }).join("");

    $("#mobile-dock").innerHTML = DOCK_ITEMS.map(function (item) {
      return (
        '<button type="button" class="dock-btn' + (state.tab === item.id ? " active" : "") +
        '" data-action="goto" data-tab="' + item.id + '">' +
        icon(item.icon) + "<span>" + item.label + "</span></button>"
      );
    }).join("");
  }

  /* ============================================================
     الصفحة الرئيسية
     ============================================================ */
  var BANNERS = [
    {
      badge: "خدمة جديدة",
      title: "سجل فحص الأجهزة المفقودة والمسروقة",
      desc: "تأكد من سلامة الهواتف المستعملة برقم الـ IMEI أو السيريال قبل شرائها أو صيانتها بسهولة.",
      cta: "فحص الآن",
      grad: "grad-rose",
      icon: "shield-alert",
      action: "banner-lost"
    },
    {
      badge: "تواصل ومتابعة",
      title: "قناة المرشد التقني الرسمية",
      desc: "انضم إلينا لمتابعة أحدث المخططات اليومية وحلول الهاردوير وبدائل القطع فور نزولها.",
      cta: "انضمام الآن",
      grad: "grad-sky",
      icon: "send",
      href: window.OFFICIAL_LINKS.telegramChannel
    },
    {
      badge: "مساحة إعلانية",
      title: "أعلن عن متجرك أو منتجاتك هنا",
      desc: "احصل على وصول مباشر إلى آلاف الفنيين ومراكز صيانة الهواتف وقطع الغيار يومياً.",
      cta: "تواصل للإعلان",
      grad: "grad-amber",
      icon: "megaphone",
      href: window.OFFICIAL_LINKS.whatsappAds
    }
  ];

  function renderHome() {
    var compatList = qCompat();
    var specsList = qSpecs();
    var lostList = qDescId("lostDevices");
    var invoiceList = qDescId("invoices");
    var servicesList = qServices();

    var activeBanner = BANNERS[state.bannerIndex];

    var featureCards = [
      {
        id: "compatibilities", title: "التوافقات",
        subtitle: "فحص توافق قطع الغيار والآيسيهات والبدائل بين الأجهزة",
        badge: "الأساسي", stat: compatList.length + " توافق موثق",
        grad: "grad2-amber", icon: "wrench"
      },
      {
        id: "specs", title: "المواصفات",
        subtitle: "مواصفات وتفاصيل الأجهزة وأكواد مكونات البوردة",
        badge: "محدث", stat: specsList.length + " جهاز مفصل",
        grad: "grad2-sky", icon: "smartphone"
      },
      {
        id: "lost", title: "المفقودات",
        subtitle: "سجل الأجهزة المفقودة وفحص السيريال ورقم IMEI",
        badge: "أمان",
        stat: lostList.filter(function (d) { return d.status === "lost"; }).length + " بلاغ نشط",
        grad: "grad2-rose", icon: "shield-alert"
      },
      {
        id: "invoices", title: "ديون وأقساط",
        subtitle: "سجل الفواتير، الديون، الأقساط، والنسخ الاحتياطي JSON",
        badge: "عام", stat: invoiceList.length + " فاتورة مسجلة",
        grad: "grad2-emerald", icon: "receipt"
      },
      {
        id: "keyboard", title: "محول الكيبورد",
        subtitle: "تحويل كلمات السر العربية لفك قفل الهواتف و FRP",
        badge: "ذكي", stat: "Byte + QWERTY",
        grad: "grad2-purple", icon: "keyboard"
      },
      {
        id: "services", title: "خدمات السوفتوير",
        subtitle: "بيع وتفعيل أدوات السوفتوير والمخططات وفك الشفرات",
        badge: "متاح الآن", stat: servicesList.length + " خدمات فورية",
        grad: "grad2-cyan", icon: "cpu"
      }
    ];

    var totalDebts = invoiceList.reduce(function (s, i) { return s + num(i.remainingAmount); }, 0);

    return (
      '<div class="stack">' +

      /* البانر الدوار */
      '<div>' +
        '<div class="promo-banner ' + activeBanner.grad + '">' +
          '<div class="promo-inner">' +
            '<div class="promo-text">' +
              '<span class="promo-badge">' + esc(activeBanner.badge) + "</span>" +
              '<h2 class="promo-title">' + esc(activeBanner.title) + "</h2>" +
              '<p class="promo-desc">' + esc(activeBanner.desc) + "</p>" +
            "</div>" +
            '<div class="promo-side">' +
              '<div class="promo-icon">' + icon(activeBanner.icon) + "</div>" +
              (activeBanner.href
                ? '<a class="promo-cta" href="' + esc(activeBanner.href) + '" target="_blank" rel="noreferrer">' + esc(activeBanner.cta) + "</a>"
                : '<button type="button" class="promo-cta" data-action="banner-lost">' + esc(activeBanner.cta) + "</button>") +
            "</div>" +
          "</div>" +
        "</div>" +
        '<div class="banner-dots">' +
          BANNERS.map(function (_, idx) {
            return '<button type="button" class="banner-dot' + (state.bannerIndex === idx ? " active" : "") +
              '" data-action="banner-dot" data-index="' + idx + '" aria-label="شريحة ' + (idx + 1) + '"></button>';
          }).join("") +
        "</div>" +
      "</div>" +

      /* البحث السريع */
      '<form class="card card-pad toolbar" data-form="quick-search" style="padding:12px 16px">' +
        '<div class="flex gap-2" style="flex-direction:column">' +
          '<div class="search-wrap grow">' +
            icon("search", "search-ic") +
            '<input class="input" type="text" id="quick-search-input" data-live value="' + esc(state.compat.q) + '" ' +
            'placeholder="بحث سريع عن توافق شاشة، آيسي شحن (مثل S2MU106X، A15) أو أدخل IMEI للفحص الأمني..." />' +
          "</div>" +
          '<button type="submit" class="btn btn-accent">بحث فوري</button>' +
        "</div>" +
      "</form>" +

      /* الأقسام والخدمات */
      '<div class="stack">' +
        '<div class="sec-head">' +
          '<div class="sec-title-row">' +
            '<span class="accent-bar"></span>' +
            '<h2 class="sec-title">الأقسام والخدمات</h2>' +
          "</div>" +
          '<span class="small muted">' + window.SUPPORTED_BRANDS.length + "+ شركة عالمية مدعومة</span>" +
        "</div>" +
        '<div class="grid grid-3">' +
          featureCards.map(function (fc) {
            return (
              '<button type="button" class="feature-card" data-action="goto" data-tab="' + fc.id + '">' +
                "<div>" +
                  '<div class="feature-top">' +
                    '<div class="feature-icon ' + fc.grad + '">' + icon(fc.icon) + "</div>" +
                    '<span class="chip">' + esc(fc.badge) + "</span>" +
                  "</div>" +
                  '<h3 class="feature-title">' + esc(fc.title) + "</h3>" +
                  '<p class="feature-sub">' + esc(fc.subtitle) + "</p>" +
                "</div>" +
                '<div class="feature-foot">' +
                  '<span class="muted">' + esc(fc.stat) + "</span>" +
                  '<span class="accent-text">دخول القسم ←</span>' +
                "</div>" +
              "</button>"
            );
          }).join("") +
        "</div>" +
      "</div>" +

      /* أحدث البدائل + ملخص الورشة */
      '<div class="grid grid-12">' +
        '<div class="card card-pad lg-8">' +
          '<div class="flex items-center justify-between mb-4">' +
            '<h3 class="font-xbold flex items-center gap-2" style="font-size:15px">' +
              icon("sparkles", "amber-text") + " أحدث بدائل القطع والآيسيهات الأكثر طلباً" +
            "</h3>" +
            '<button type="button" class="link-btn" data-action="goto" data-tab="compatibilities">' +
              "عرض الكل (" + compatList.length + ") ←</button>" +
          "</div>" +
          '<div class="stack-sm">' +
            compatList.slice(0, 4).map(function (c) {
              return (
                '<div class="card card-pad card-hover" style="padding:14px;cursor:pointer" data-action="open-compat-item" data-id="' + c.id + '">' +
                  '<div class="flex items-center justify-between gap-2" style="flex-wrap:wrap">' +
                    "<div>" +
                      '<div class="flex items-center gap-2">' +
                        '<span class="chip" style="background:var(--accent);color:#fff">' + esc(c.partCategory) + "</span>" +
                        '<span class="font-bold" style="font-size:14px">' + esc(c.sourceModel) + "</span>" +
                      "</div>" +
                      '<p class="small muted mt-1">البديل: <strong class="emerald-text">' + esc(c.compatibleModel) + "</strong></p>" +
                    "</div>" +
                    (c.partCode ? '<span class="chip mono">' + esc(c.partCode) + "</span>" : "") +
                  "</div>" +
                "</div>"
              );
            }).join("") +
          "</div>" +
        "</div>" +

        '<div class="card card-pad lg-4 flex" style="flex-direction:column;justify-content:space-between">' +
          "<div>" +
            '<h3 class="font-xbold mb-3">ملخص الورشة السريع</h3>' +
            '<div class="stack-sm">' +
              '<div class="card card-pad" style="padding:14px">' +
                '<span class="small muted">إجمالي الديون المستحقة للتحصيل</span>' +
                '<p class="stat-strong rose-text">' + fixed2(totalDebts) + ' <span class="small" style="font-family:var(--font-main)">د.ل</span></p>' +
              "</div>" +
              '<div class="card card-pad" style="padding:14px">' +
                '<span class="small muted">محول كلمات السر العربية (FRP)</span>' +
                '<p class="small mt-1">مثال: <strong>سديل</strong> ← ' +
                '<span class="ltr mono emerald-text font-bold">3/JD</span></p>' +
              "</div>" +
            "</div>" +
          "</div>" +
          '<button type="button" class="btn btn-ghost btn-block mt-4" data-action="goto" data-tab="about">' +
            "حول التطبيق وتقييمات الفنيين ⭐</button>" +
        "</div>" +
      "</div>" +

      /* الدعم الفني */
      '<div class="card card-pad flex items-center justify-between gap-4" ' +
        'style="flex-wrap:wrap;border-color:rgba(16,185,129,0.3);background:rgba(16,185,129,0.1)">' +
        '<div class="flex items-center gap-3">' +
          '<div class="feature-icon grad2-emerald">' + icon("message-circle") + "</div>" +
          "<div>" +
            '<h3 class="font-xbold">الدعم الفني والاستفسارات</h3>' +
            '<p class="small muted-2">فريق المرشد التقني جاهز لمساعدتك عبر واتساب لتفعيلات السوفتوير والاستفسارات الفنية</p>' +
          "</div>" +
        "</div>" +
        '<a class="wa-btn" href="' + esc(window.OFFICIAL_LINKS.whatsappSupport) + '" target="_blank" rel="noreferrer">تواصل الآن</a>' +
      "</div>" +

      "</div>"
    );
  }

  /* ============================================================
     قسم التوافقات
     ============================================================ */
  function compatFiltered() {
    var f = state.compat;
    var q = f.q.trim().toLowerCase();
    return qCompat().filter(function (item) {
      if (f.brand !== "الكل" && item.brand.toLowerCase() !== f.brand.toLowerCase()) return false;
      if (f.category !== "الكل" && item.partCategory !== f.category) return false;
      if (f.status !== "all" && item.compatibilityStatus !== f.status) return false;
      if (q) {
        var hay = (item.sourceModel + " " + item.compatibleModel + " " + item.partCategory + " " +
          item.brand + " " + (item.partCode || "") + " " + item.technicalNotes).toLowerCase();
        return hay.indexOf(q) !== -1;
      }
      return true;
    });
  }

  function renderCompat() {
    var items = DB.data.compatibilities;
    var filtered = compatFiltered();
    var f = state.compat;
    var counts = {
      full: items.filter(function (i) { return i.compatibilityStatus === "full"; }).length,
      partial: items.filter(function (i) { return i.compatibilityStatus === "partial"; }).length,
      incompatible: items.filter(function (i) { return i.compatibilityStatus === "incompatible"; }).length
    };
    var filtersActive = f.brand !== "الكل" || f.category !== "الكل" || f.status !== "all" || f.q;

    return (
      '<div class="stack">' +

      /* بطاقة العنوان والفلاتر */
      '<div class="card card-pad card-pad-lg" style="position:relative;overflow:hidden;box-shadow:var(--shadow)">' +
        '<div style="position:absolute;top:0;right:0;left:0;height:6px;background:var(--accent)"></div>' +
        '<div class="flex items-center justify-between gap-4" style="flex-wrap:wrap">' +
          "<div>" +
            '<div class="module-badge badge-amber">' + icon("layers") + " قاعدة بدائل القطع والآيسيهات المعتمدة</div>" +
            '<h2 class="module-title">فحص توافق قطع الغيار والبدائل بين الأجهزة</h2>' +
            '<p class="module-desc">اختر نوع قطعة الغيار أو الشركة المصنعة أو ابحث مباشرة برقم الموديل أو كود الآيسي لمعرفة البدائل المتوافقة كلياً أو جزئياً وتجنب أخطاء التركيب.</p>' +
          "</div>" +
          '<button type="button" class="btn btn-accent" data-action="open-add-compat">' +
            icon("plus") + " إضافة توافق مجرب</button>" +
        "</div>" +

        /* البحث والفلاتر */
        '<div class="mt-5 grid grid-3">' +
          '<div class="search-wrap" style="grid-column:span 3">' +
            icon("search", "search-ic") +
            '<input class="input" type="text" id="compat-q" data-live value="' + esc(f.q) + '" ' +
            'placeholder="أدخل اسم الجهاز أو كود الآيسي (مثال: A15, Note 11, S2MU106X, BN5D)..." />' +
            (f.q ? '<button type="button" class="search-clear" data-action="clear-compat-q">' + icon("x") + "</button>" : "") +
          "</div>" +
          '<div style="grid-column:span 3" class="grid grid-2">' +
            '<select class="select" id="compat-category">' +
              '<option value="الكل"' + (f.category === "الكل" ? " selected" : "") + ">اختر نوع قطعة الغيار (الكل)</option>" +
              window.PART_CATEGORIES.map(function (cat) {
                return '<option value="' + esc(cat) + '"' + (f.category === cat ? " selected" : "") + ">" + esc(cat) + "</option>";
              }).join("") +
            "</select>" +
            '<select class="select" id="compat-brand">' +
              '<option value="الكل"' + (f.brand === "الكل" ? " selected" : "") + ">اختر الشركة المصنعة (الكل)</option>" +
              window.SUPPORTED_BRANDS.map(function (b) {
                return '<option value="' + esc(b.id) + '"' + (f.brand === b.id ? " selected" : "") + ">" + esc(b.nameAr) + " (" + esc(b.name) + ")</option>";
              }).join("") +
            "</select>" +
          "</div>" +
        "</div>" +

        /* شريط الشركات السريع */
        '<div class="strip-scroll no-scrollbar mt-4">' +
          '<button type="button" class="chip-btn' + (f.brand === "الكل" ? " active" : "") + '" data-action="compat-brand" data-brand="الكل">' +
            "كل الشركات (" + window.SUPPORTED_BRANDS.length + ")</button>" +
          window.SUPPORTED_BRANDS.slice(0, 16).map(function (brand) {
            var active = f.brand === brand.id;
            return (
              '<button type="button" class="chip-btn' + (active ? " active" : "") +
              '" data-action="compat-brand" data-brand="' + esc(brand.id) + '">' +
              '<span class="brand-dot" style="background:' + (active ? "#fff" : esc(brand.color)) + '"></span>' +
              esc(brand.nameAr) + "</button>"
            );
          }).join("") +
        "</div>" +

        /* فلاتر الحالة */
        '<div class="mt-4 flex items-center justify-between gap-2 flex-wrap" style="padding-top:12px;border-top:1px solid var(--border-soft)">' +
          '<div class="flex flex-wrap items-center gap-2">' +
            '<button type="button" class="status-pill-btn sp-all' + (f.status === "all" ? " active" : "") + '" data-action="compat-status" data-status="all">' +
              "الجميع (" + items.length + ")</button>" +
            '<button type="button" class="status-pill-btn sp-full' + (f.status === "full" ? " active" : "") + '" data-action="compat-status" data-status="full">' +
              icon("check-circle-2") + " متوافق كليًا (" + counts.full + ")</button>" +
            '<button type="button" class="status-pill-btn sp-partial' + (f.status === "partial" ? " active" : "") + '" data-action="compat-status" data-status="partial">' +
              icon("alert-triangle") + " متوافق جزئيًا (" + counts.partial + ")</button>" +
            '<button type="button" class="status-pill-btn sp-incompatible' + (f.status === "incompatible" ? " active" : "") + '" data-action="compat-status" data-status="incompatible">' +
              icon("x-circle") + " غير متوافق / تنبيه (" + counts.incompatible + ")</button>" +
          "</div>" +
          (filtersActive
            ? '<button type="button" class="link-btn" data-action="reset-compat">' + icon("rotate-ccw") + " إعادة ضبط البحث</button>"
            : "") +
        "</div>" +
      "</div>" +

      /* عدد النتائج */
      '<div class="flex items-center justify-between" style="padding-inline:4px">' +
        '<h3 class="font-bold">نتائج التوافق (' + filtered.length + ")</h3>" +
        '<span class="small muted">مرتبة حسب الأكثر تأكيداً من الفنيين</span>' +
      "</div>" +

      /* النتائج */
      (filtered.length === 0
        ? '<div class="empty-state">' + icon("cpu") +
          '<p class="font-bold" style="font-size:17px">لا توجد توافقات مطابقة لبحثك حالياً</p>' +
          '<p class="small muted mt-1">جرّب اختيار شركة أخرى أو مسح الفلتر، أو أضف هذا التوافق إذا قمت بتجربته في ورشتك!</p>' +
          "</div>"
        : '<div class="grid grid-2">' +
          filtered.map(function (item) {
            var isFull = item.compatibilityStatus === "full";
            var isPartial = item.compatibilityStatus === "partial";
            var statusLabel = isFull ? "متوافق كليًا" : isPartial ? "متوافق جزئيًا" : "غير متوافق";
            var statusClass = isFull ? "sb-full" : isPartial ? "sb-partial" : "sb-incompatible";
            var statusIcon = isFull ? "check-circle-2" : isPartial ? "alert-triangle" : "x-circle";
            var colorCls = isFull ? "full-color" : isPartial ? "partial-color" : "incompatible-color";

            return (
              '<div class="card card-pad card-hover flex" style="flex-direction:column;justify-content:space-between">' +
                "<div>" +
                  '<div class="flex items-center justify-between gap-2 flex-wrap mb-3">' +
                    '<div class="flex items-center gap-2 flex-wrap">' +
                      '<span class="chip" style="background:var(--accent);color:#fff">' + esc(item.partCategory) + "</span>" +
                      '<span class="chip">' + esc(item.brand) + "</span>" +
                      (item.partCode
                        ? '<span class="chip mono" style="background:var(--chip-bg);font-weight:600">' + esc(item.partCode) + "</span>"
                        : "") +
                    "</div>" +
                    '<span class="status-badge ' + statusClass + '">' + icon(statusIcon) + " " + statusLabel + "</span>" +
                  "</div>" +

                  '<div class="compat-models card" style="background:var(--surface-2);border-color:var(--border-soft)">' +
                    "<div>" +
                      '<span class="sub-label">الجهاز الأساسي</span>' +
                      "<p>" + esc(item.sourceModel) + "</p>" +
                    "</div>" +
                    '<div class="divider">' +
                      '<span class="sub-label">الأجهزة والبدائل المطابقة</span>' +
                      '<p class="' + colorCls + '">' + esc(item.compatibleModel) + "</p>" +
                    "</div>" +
                  "</div>" +

                  '<p class="tech-note"><strong class="font-bold">ملاحظة فنية: </strong>' + esc(item.technicalNotes) + "</p>" +
                "</div>" +

                '<div class="card-foot">' +
                  '<span class="muted">توثيق: <strong>' + esc(item.verifiedBy) + "</strong></span>" +
                  '<div class="flex items-center gap-2">' +
                    '<button type="button" class="mini-btn" data-action="upvote-compat" data-id="' + item.id + '" title="تأكيد صحة التوافق">' +
                      icon("thumbs-up", "amber-text") + ' <span class="mono">' + item.upvotes + "</span></button>" +
                    '<button type="button" class="mini-btn" data-action="copy-compat" data-id="' + item.id + '">' +
                      (state.compat.copiedId === item.id
                        ? icon("check", "emerald-text") + " تم النسخ"
                        : icon("copy") + " نسخ") +
                    "</button>" +
                  "</div>" +
                "</div>" +
              "</div>"
            );
          }).join("") +
          "</div>") +

      "</div>"
    );
  }

  /* ============================================================
     قسم المواصفات
     ============================================================ */
  function specsFiltered() {
    var f = state.specs;
    var mq = f.mq.trim().toLowerCase();
    var sq = f.sq.trim().toLowerCase();
    return qSpecs().filter(function (dev) {
      if (f.brand !== "الكل" && dev.brand.toLowerCase() !== f.brand.toLowerCase()) return false;
      if (mq) {
        var modelHay = (dev.name + " " + dev.modelNumbers + " " + dev.brand + " " + dev.brandAr).toLowerCase();
        if (modelHay.indexOf(mq) === -1) return false;
      }
      if (sq) {
        var specHay = (dev.displaySize + " " + dev.displayType + " " + dev.chipset + " " + dev.cpuGpu + " " +
          dev.ramStorage + " " + dev.battery + " " + dev.charging + " " + dev.boardRepairInfo + " " + dev.mainCamera).toLowerCase();
        if (specHay.indexOf(sq) === -1) return false;
      }
      return true;
    });
  }

  function renderSpecs() {
    var f = state.specs;
    var items = DB.data.specs;
    var filtered = specsFiltered();
    var filtersActive = f.brand !== "الكل" || f.mq || f.sq;

    return (
      '<div class="stack">' +

      '<div class="card card-pad card-pad-lg">' +
        '<div class="flex items-center justify-between gap-4" style="flex-wrap:wrap">' +
          "<div>" +
            '<div class="module-badge badge-sky">' + icon("smartphone") + " موسوعة الهواتف وتفاصيل العتاد والآيسيهات</div>" +
            '<h2 class="module-title">مواصفات الأجهزة وتفاصيل مكونات البوردة</h2>' +
            '<p class="module-desc">استعرض المواصفات الدقيقة، أرقام الموديلات الفرعية، أكواد البطاريات، وأرقام آيسيهات الشحن والباور لكل جهاز.</p>' +
          "</div>" +
          '<button type="button" class="btn btn-accent" data-action="open-add-spec">' + icon("plus") + " إضافة جهاز جديد</button>" +
        "</div>" +

        '<div class="mt-5 grid grid-2">' +
          '<div class="search-wrap">' +
            icon("search", "search-ic") +
            '<input class="input" type="text" id="specs-mq" data-live value="' + esc(f.mq) + '" ' +
            'placeholder="ابحث عن أي موديل (مثال: S24, iPhone 15, SM-A556E, Note 13)..." />' +
          "</div>" +
          '<div class="search-wrap">' +
            icon("cpu", "search-ic") +
            '<input class="input" type="text" id="specs-sq" data-live value="' + esc(f.sq) + '" ' +
            'placeholder="ابحث داخل المواصفات والبوردة (مثال: PM8550, S2MU106X, OLED, 5000)..." />' +
          "</div>" +
        "</div>" +

        '<div class="strip-scroll no-scrollbar mt-4">' +
          '<button type="button" class="chip-btn' + (f.brand === "الكل" ? " active" : "") + '" data-action="specs-brand" data-brand="الكل">' +
            "جميع الهواتف المتوفرة (" + items.length + ")</button>" +
          window.SUPPORTED_BRANDS.slice(0, 14).map(function (b) {
            return (
              '<button type="button" class="chip-btn' + (f.brand === b.id ? " active" : "") +
              '" data-action="specs-brand" data-brand="' + esc(b.id) + '">' + esc(b.nameAr) + "</button>"
            );
          }).join("") +
          (filtersActive
            ? '<button type="button" class="chip-btn" data-action="reset-specs" style="color:var(--accent)">' +
              icon("rotate-ccw") + " إعادة ضبط</button>"
            : "") +
        "</div>" +
      "</div>" +

      (filtered.length === 0
        ? '<div class="empty-state">' + icon("smartphone") +
          '<p class="font-bold" style="font-size:17px">لم يتم العثور على أجهزة مطابقة</p>' +
          '<p class="small muted mt-1">جرّب كتابة اسم الموديل بطريقة أخرى أو اختر ماركة مختلفة</p></div>'
        : '<div class="grid grid-3">' +
          filtered.map(function (dev) {
            var acc = dev.accentHex || accentColor;
            return (
              '<div class="card card-pad card-hover" style="cursor:pointer;display:flex;flex-direction:column;justify-content:space-between" data-action="open-spec-detail" data-id="' + dev.id + '">' +
                "<div>" +
                  '<div class="flex items-start justify-between gap-3">' +
                    '<div class="flex items-center gap-3">' +
                      '<div class="phone-avatar" style="border-color:' + esc(acc) + ";color:" + esc(acc) +
                        ";background:linear-gradient(145deg," + esc(acc) + "22,transparent)\">" +
                        '<div class="notch"></div>' +
                        '<div class="p-ic">' + icon("smartphone") + "</div>" +
                        '<span class="p-year">' + esc(dev.releaseYear) + "</span>" +
                      "</div>" +
                      "<div>" +
                        '<span class="chip" style="background:' + esc(acc) + "20;color:" + esc(acc) + ';margin-bottom:4px;display:inline-block">' + esc(dev.brandAr) + "</span>" +
                        '<h3 class="font-xbold" style="font-size:15px;line-height:1.5">' + esc(dev.name) + "</h3>" +
                        '<p class="mono small muted line-2" style="margin-top:2px">' + esc(dev.modelNumbers) + "</p>" +
                      "</div>" +
                    "</div>" +
                  "</div>" +

                  '<div class="mini-spec-grid">' +
                    '<div class="ms-item">' + icon("monitor", "sky-text") + "<span>" + esc(dev.displaySize) + "</span></div>" +
                    '<div class="ms-item">' + icon("battery-charging", "emerald-text") + "<span>" + esc(dev.battery.split("(")[0]) + "</span></div>" +
                    '<div class="ms-item ms-wide">' + icon("cpu", "amber-text") + "<span>" + esc(dev.chipset) + "</span></div>" +
                  "</div>" +

                  '<div class="board-note">' + icon("wrench") + "<p>" + esc(dev.boardRepairInfo) + "</p></div>" +
                "</div>" +

                '<div class="card-foot">' +
                  '<span class="font-bold emerald-text">' + esc(dev.estimatedPrice) + "</span>" +
                  '<span class="font-bold accent-text">اضغط لكامل المواصفات ←</span>' +
                "</div>" +
              "</div>"
            );
          }).join("") +
          "</div>") +

      "</div>"
    );
  }

  function renderSpecDetail(dev) {
    var acc = dev.accentHex || accentColor;
    var sections = [
      {
        color: "#0ea5e9", icon: "monitor", title: "📱 الشاشة",
        rows: [["الحجم", dev.displaySize], ["النوع", dev.displayType], ["الدقة والحماية", dev.displayResolution]]
      },
      {
        color: "#a855f7", icon: "cpu", title: "🧠 المعالج والنظام",
        rows: [["المعالج (Chipset)", dev.chipset], ["الأنوية والرسوميات", dev.cpuGpu], ["النظام", dev.os]],
        monoFirst: true
      },
      {
        color: "#10b981", icon: "battery-charging", title: "⚡ البطارية والشحن",
        rows: [["السعة والكود", dev.battery], ["الشحن والقدرة", dev.charging]]
      },
      {
        color: "#6366f1", icon: "hard-drive", title: "💾 الذاكرة والهيكل",
        rows: [["التخزين والرام", dev.ramStorage], ["الهيكل والأبعاد", dev.bodyDimensions]]
      },
      {
        color: "#f43f5e", icon: "camera", title: "📸 الكاميرات",
        rows: [["الأساسية", dev.mainCamera], ["الأمامية (سيلفي)", dev.selfieCamera]]
      },
      {
        color: "#06b6d4", icon: "wifi", title: "📡 الشبكات ومعلومات السوق",
        rows: [["الاتصال", dev.networkConnectivity], ["الألوان", dev.colors], ["السعر التقديري", dev.estimatedPrice]]
      }
    ];

    return (
      '<div class="modal modal-xl">' +
        '<div class="modal-head" style="position:sticky;top:0;background:var(--surface);z-index:5;padding-bottom:12px;border-bottom:1px solid var(--border)">' +
          "<div>" +
            '<span class="small font-bold amber-text">' + esc(dev.brandAr) + " • إصدار " + esc(dev.releaseYear) + "</span>" +
            '<h3 class="modal-title">' + esc(dev.name) + "</h3>" +
            '<p class="mono small muted">الموديلات: ' + esc(dev.modelNumbers) + "</p>" +
          "</div>" +
          '<button type="button" class="modal-x" data-action="close-overlay">' + icon("x") + "</button>" +
        "</div>" +

        '<div class="stack-sm mt-4">' +
          '<div class="board-highlight">' +
            '<div class="bh-title">' + icon("wrench") + " 🔧 بيانات البوردة والآيسيهات وملاحظات الصيانة للفنيين</div>" +
            "<p>" + esc(dev.boardRepairInfo) + "</p>" +
          "</div>" +

          '<div class="grid grid-2">' +
            sections.map(function (s) {
              return (
                '<div class="spec-section">' +
                  '<div class="ss-head" style="color:' + s.color + '">' + icon(s.icon) + " " + esc(s.title) + "</div>" +
                  s.rows.map(function (r, ri) {
                    var val = (s.monoFirst && ri === 0)
                      ? '<span class="mono" style="font-size:11px">' + esc(r[1]) + "</span>"
                      : (s.title.indexOf("السوق") !== -1 && r[0] === "السعر التقديري"
                        ? '<strong class="emerald-text">' + esc(r[1]) + "</strong>"
                        : esc(r[1]));
                    return "<p>" + (ri > 0 ? '<strong>' + esc(r[0]) + ":</strong> " : "<strong>" + esc(r[0]) + ":</strong> ") + val + "</p>";
                  }).join("") +
                "</div>"
              );
            }).join("") +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  /* ============================================================
     قسم المفقودات
     ============================================================ */
  function runLostCheck(rawValue) {
    var q = (rawValue !== undefined ? rawValue : state.lost.imei).trim();
    if (!q) {
      toast("يرجى إدخال رقم IMEI أو السيريال نمبر للفحص");
      return;
    }
    state.lost.imei = q;
    state.lost.checkedQuery = q;
    var norm = q.toLowerCase();
    var match = DB.data.lostDevices.find(function (d) {
      return d.status === "lost" &&
        (d.imei.toLowerCase() === norm ||
          (d.serialNumber && d.serialNumber.toLowerCase() === norm) ||
          d.model.toLowerCase() === norm);
    });
    state.lost.matchId = match ? match.id : null;
    state.lost.hasChecked = true;
    render();
  }

  function renderLost() {
    var f = state.lost;
    var items = qDescId("lostDevices");
    var match = f.matchId ? findItem("lostDevices", f.matchId) : null;
    var visible = items.filter(function (item) {
      return f.filter === "all" ? true : item.status === f.filter;
    });

    return (
      '<div class="stack">' +

      /* بطاقة الفحص */
      '<div class="card card-pad card-pad-lg" style="box-shadow:var(--shadow)">' +
        '<div class="flex items-center justify-between gap-4" style="flex-wrap:wrap">' +
          "<div>" +
            '<div class="module-badge badge-rose">' + icon("shield-alert") + " حماية الفنيين وأصحاب المحلات والمشترين</div>" +
            '<h2 class="module-title">سجل الأجهزة المفقودة والمسروقة وفحص IMEI</h2>' +
            '<p class="module-desc">خدمة تقنية لمساعدة الفنيين وأصحاب المحلات على فحص الهواتف المستعملة قبل شرائها أو صيانتها أو فك شفرتها.</p>' +
          "</div>" +
          '<button type="button" class="btn btn-red" data-action="open-add-lost">' + icon("plus") + " إبلاغ عن جهاز مفقود</button>" +
        "</div>" +

        /* إدخال الفحص */
        '<div class="mt-5 flex gap-3" style="flex-direction:column">' +
          '<div class="search-wrap grow">' +
            icon("search", "search-ic") +
            '<input class="input mono" type="text" id="imei-input" data-live value="' + esc(f.imei) + '" ' +
            'placeholder="فحص رقم IMEI أو السيريال (SN) (مثال: 358472091234567)..." ' +
            'style="padding-block:12px" />' +
          "</div>" +
          '<button type="button" class="btn btn-accent" data-action="run-imei-check" style="padding-block:12px">فحص الجهاز الآن</button>' +
        "</div>" +

        /* أمثلة سريعة */
        '<div class="mt-3 flex flex-wrap items-center gap-2 small">' +
          '<span class="muted">فحص سريع للتجربة:</span>' +
          '<button type="button" class="quick-demo-btn red" data-action="demo-imei" data-imei="358472091234567">358472091234567 (بلاغ مسجل)</button>' +
          '<button type="button" class="quick-demo-btn green" data-action="demo-imei" data-imei="359900112233445">359900112233445 (جهاز سليم)</button>' +
        "</div>" +

        /* نتيجة الفحص */
        (f.hasChecked
          ? (match
            ? '<div class="check-box-danger mt-5">' +
                '<div class="flex items-center justify-between gap-2 flex-wrap">' +
                  '<div class="flex items-center gap-2 rose-text">' +
                    icon("shield-alert") +
                    "<div>" +
                      '<h3 class="font-xbold">🚨 موجود عليه بلاغ! هذا الجهاز مسجل كجهاز مفقود أو مسروق</h3>' +
                      '<p class="mono small">رقم البحث المطابق: ' + esc(f.checkedQuery) + "</p>" +
                    "</div>" +
                  "</div>" +
                  '<a class="wa-btn" style="font-size:12px;padding:8px 16px" target="_blank" rel="noreferrer" ' +
                    'href="https://wa.me/' + esc(match.ownerPhone.replace(/^0/, "218")) + "?text=" +
                    encodeURIComponent("السلام عليكم، بخصوص جهازك المبلغ عنه (" + match.deviceName + " - IMEI: " + match.imei + ") عبر تطبيق المرشد التقني، تم العثور على الجهاز أو الاستفسار عنه.") + '">' +
                    icon("message-circle") + " مراسلة المالك فوراً</a>" +
                "</div>" +

                '<div class="owner-grid mt-4">' +
                  '<div class="owner-box">' +
                    '<p class="ob-title rose-text">📋 بيانات الجهاز:</p>' +
                    "<p><strong>الجهاز:</strong> " + esc(match.deviceName) + " (" + esc(match.model) + ")</p>" +
                    '<p class="mono"><strong>IMEI:</strong> ' + esc(match.imei) + "</p>" +
                    (match.serialNumber ? '<p class="mono"><strong>SN:</strong> ' + esc(match.serialNumber) + "</p>" : "") +
                    "<p><strong>اللون:</strong> " + esc(match.color) + "</p>" +
                    '<p class="mt-1"><strong>الحالة:</strong> ' + esc(match.conditionDesc) + "</p>" +
                  "</div>" +
                  '<div class="owner-box">' +
                    '<p class="ob-title amber-text">📍 تفاصيل الفقدان:</p>' +
                    "<p><strong>التاريخ:</strong> " + esc(match.lostDate) + "</p>" +
                    '<p class="mt-1"><strong>المكان:</strong> ' + esc(match.lostLocation) + "</p>" +
                    '<p class="mt-1"><strong>السبب:</strong> ' + esc(match.lossReason) + "</p>" +
                  "</div>" +
                  '<div class="owner-box">' +
                    '<p class="ob-title emerald-text">👤 المالك الشرعي:</p>' +
                    "<p><strong>الاسم:</strong> " + esc(match.ownerName) + "</p>" +
                    '<p class="mt-1"><strong>العنوان:</strong> ' + esc(match.ownerAddress) + "</p>" +
                    '<p class="mono mt-1 font-bold"><strong>الهاتف:</strong> ' + esc(match.ownerPhone) + "</p>" +
                  "</div>" +
                "</div>" +
              "</div>"
            : '<div class="check-box-safe mt-5">' +
                icon("shield-check", "emerald-text") +
                "<div>" +
                  '<h4 class="font-xbold emerald-text">✅ الجهاز سليم - لا يوجد عليه أي بلاغ مسجل</h4>' +
                  '<p class="small mt-1 opacity-90">لم يتم العثور على أي بلاغ فقدان أو سرقة مسجل في قاعدة البيانات برقم السيريال أو الـ IMEI المدخل: ' +
                  '<span class="mono font-bold">' + esc(f.checkedQuery) + "</span></p>" +
                "</div>" +
              "</div>")
          : "") +
      "</div>" +

      /* نصيحة */
      '<div class="tip-box">' + icon("info") +
        '<p><strong>كيف تستفيد من سجل المفقودات؟</strong> اطلب الرمز ' +
        '<span class="code-inline-slate">*#06#</span> على الهاتف المستعمل قبل الشراء أو الصيانة وأدخل رقم الـ IMEI المكون من 15 رقماً للتأكد من خلوه من أي بلاغ سرقة أو فقدان.</p>' +
      "</div>" +

      /* البلاغات */
      '<div class="stack-sm">' +
        '<div class="flex items-center justify-between gap-2 flex-wrap">' +
          '<h3 class="font-xbold">أحدث البلاغات المسجلة (' + visible.length + ")</h3>" +
          '<div class="flex items-center gap-2">' +
            [
              { id: "all", label: "الكل" },
              { id: "lost", label: "مفقود حالياً" },
              { id: "recovered", label: "تم العثور عليه" }
            ].map(function (tab) {
              return (
                '<button type="button" class="chip-btn' + (f.filter === tab.id ? " active" : "") +
                '" data-action="lost-filter" data-filter="' + tab.id + '">' + tab.label + "</button>"
              );
            }).join("") +
          "</div>" +
        "</div>" +

        '<div class="grid grid-2">' +
          visible.map(function (rep) {
            var isLost = rep.status === "lost";
            return (
              '<div class="card card-pad flex" style="flex-direction:column;justify-content:space-between">' +
                "<div>" +
                  '<div class="flex items-start justify-between gap-2">' +
                    "<div>" +
                      '<h4 class="font-xbold">' + esc(rep.deviceName) + "</h4>" +
                      '<p class="mono small muted">الموديل: ' + esc(rep.model) + " • اللون: " + esc(rep.color) + "</p>" +
                    "</div>" +
                    '<span class="status-tag ' + (isLost ? "lost" : "recovered") + '">' +
                      (isLost ? "🚨 مفقود / مسروق" : "✅ تم العثور عليه") + "</span>" +
                  "</div>" +

                  '<div class="imei-box">' +
                    "<span><strong>IMEI:</strong> " + esc(rep.imei) + "</span>" +
                    (rep.serialNumber ? "<span><strong>SN:</strong> " + esc(rep.serialNumber) + "</span>" : "") +
                  "</div>" +

                  '<p class="tech-note"><strong>علامات مميزة:</strong> ' + esc(rep.conditionDesc) + "</p>" +

                  '<div class="stack-xs mt-3 small muted">' +
                    "<span>📍 " + esc(rep.lostLocation) + " • " + esc(rep.lostDate) + "</span><br/>" +
                    "<span>👤 المالك: " + esc(rep.ownerName) + " (" + esc(rep.ownerAddress) + ")</span>" +
                  "</div>" +
                "</div>" +

                '<div class="card-foot">' +
                  '<a class="btn btn-green btn-sm" href="tel:' + esc(rep.ownerPhone) + '">' +
                    icon("phone") + " اتصال بالمالك (" + esc(rep.ownerPhone) + ")</a>" +
                  '<button type="button" class="mini-btn" data-action="toggle-lost-status" data-id="' + rep.id + '">' +
                    icon("check-circle-2", "emerald-text") +
                    (isLost ? " تحديد كـ تم العثور عليه" : " إعادة تفعيل البلاغ") + "</button>" +
                "</div>" +
              "</div>"
            );
          }).join("") +
        "</div>" +
      "</div>" +

      "</div>"
    );
  }

  /* ============================================================
     قسم الفواتير والديون
     ============================================================ */
  function invoicesFiltered() {
    var f = state.invoices;
    var q = f.q.trim().toLowerCase();
    return qDescId("invoices").filter(function (inv) {
      if (f.filter === "debt" && inv.remainingAmount <= 0) return false;
      if (f.filter === "settled" && inv.remainingAmount > 0) return false;
      if (["فاتورة صيانة", "فاتورة قطع غيار", "فاتورة مبيعات"].indexOf(f.filter) !== -1 &&
        inv.invoiceType !== f.filter) return false;
      if (q) {
        var hay = (inv.customerName + " " + inv.invoiceNumber + " " + inv.customerPhone + " " +
          inv.customerAddress + " " + inv.guarantor).toLowerCase();
        return hay.indexOf(q) !== -1;
      }
      return true;
    });
  }

  function renderInvoices() {
    var items = qDescId("invoices");
    var filtered = invoicesFiltered();
    var f = state.invoices;

    var total = items.reduce(function (s, i) { return s + num(i.totalAmount); }, 0);
    var paid = items.reduce(function (s, i) { return s + num(i.paidAmount); }, 0);
    var remaining = items.reduce(function (s, i) { return s + num(i.remainingAmount); }, 0);

    return (
      '<div class="stack">' +

      /* مؤشرات */
      '<div class="kpi-grid">' +
        '<div class="kpi-card"><span class="kpi-label">عدد الفواتير</span><p class="kpi-value">' + items.length + "</p></div>" +
        '<div class="kpi-card"><span class="kpi-label">إجمالي المبالغ</span><p class="kpi-value sky-text">' + fixed2(total) +
          ' <span class="unit">د.ل</span></p></div>' +
        '<div class="kpi-card"><span class="kpi-label">إجمالي المسدد</span><p class="kpi-value emerald-text">' + fixed2(paid) +
          ' <span class="unit">د.ل</span></p></div>' +
        '<div class="kpi-card"><span class="kpi-label">الديون المتبقية</span><p class="kpi-value rose-text">' + fixed2(remaining) +
          ' <span class="unit">د.ل</span></p></div>' +
      "</div>" +

      /* شريط الأدوات */
      '<div class="card card-pad card-pad-lg">' +
        '<div class="toolbar">' +
          "<div>" +
            '<h2 class="module-title" style="display:flex;align-items:center;gap:8px">' +
              icon("receipt", "amber-text") + " سجل الفواتير، الديون، والأقساط</h2>" +
            '<p class="module-desc">إدارة متكاملة لفواتير الصيانة ومبيعات قطع الغيار ومستحقات العملاء مع الطباعة والنسخ الاحتياطي JSON.</p>' +
          "</div>" +
          '<div class="toolbar-actions">' +
            '<button type="button" class="btn btn-accent" data-action="open-invoice-form">' + icon("plus") + " إضافة عميل وفاتورة</button>" +
            '<button type="button" class="btn btn-ghost btn-sm" data-action="export-backup">' + icon("download", "emerald-text") + " أخذ نسخة احتياطية</button>" +
            '<button type="button" class="btn btn-ghost btn-sm" data-action="open-restore">' + icon("upload", "sky-text") + " استعادة نسخة</button>" +
          "</div>" +
        "</div>" +

        '<div class="mt-5 flex gap-3" style="flex-direction:column">' +
          '<div class="search-wrap grow">' +
            icon("search", "search-ic") +
            '<input class="input" type="text" id="invoices-q" data-live value="' + esc(f.q) + '" ' +
            'placeholder="بحث باسم العميل أو رقم الفاتورة أو الهاتف..." />' +
          "</div>" +
          '<div class="strip-scroll no-scrollbar">' +
            [
              { id: "all", label: "الكل" },
              { id: "debt", label: "ديون متبقية" },
              { id: "settled", label: "خالصة" },
              { id: "فاتورة صيانة", label: "صيانة" },
              { id: "فاتورة قطع غيار", label: "قطع غيار" }
            ].map(function (tab) {
              return (
                '<button type="button" class="chip-btn' + (f.filter === tab.id ? " active" : "") +
                '" data-action="invoices-filter" data-filter="' + esc(tab.id) + '">' + esc(tab.label) + "</button>"
              );
            }).join("") +
          "</div>" +
        "</div>" +
      "</div>" +

      /* قائمة الفواتير */
      (filtered.length === 0
        ? '<div class="empty-state">' + icon("receipt") +
          '<p class="font-bold" style="font-size:17px">لا توجد فواتير مطابقة للبحث</p></div>'
        : '<div class="grid grid-2">' +
          filtered.map(function (inv) {
            var isSettled = inv.remainingAmount <= 0;
            var paidPct = inv.totalAmount > 0
              ? Math.min(100, Math.round((inv.paidAmount / inv.totalAmount) * 100))
              : 100;
            return (
              '<div class="card card-pad flex" style="flex-direction:column;justify-content:space-between">' +
                "<div>" +
                  '<div class="flex items-center justify-between gap-2 flex-wrap">' +
                    '<div class="flex items-center gap-2">' +
                      '<span class="chip mono amber-text" style="background:rgba(245,158,11,0.15)">#' + esc(inv.invoiceNumber) + "</span>" +
                      '<span class="chip">' + esc(inv.invoiceType) + "</span>" +
                    "</div>" +
                    '<span class="status-tag ' + (isSettled ? "recovered" : "lost") + '">' +
                      (isSettled ? "✅ مسددة بالكامل" : "⚠️ متبقي دين: " + esc(inv.remainingAmount) + " د.ل") +
                    "</span>" +
                  "</div>" +

                  '<div class="mt-3">' +
                    '<h3 class="font-xbold">' + esc(inv.customerName) + "</h3>" +
                    '<p class="small muted mt-1">' +
                      (inv.customerPhone ? "الهاتف: " + esc(inv.customerPhone) + " • " : "") +
                      esc(inv.customerAddress || "بدون عنوان مسجل") +
                    "</p>" +
                  "</div>" +

                  '<div class="line-items-box">' +
                    (inv.itemsJson || []).map(function (line) {
                      return (
                        '<div class="line-row"><span class="l-name">• ' + esc(line.name) + " × " + esc(line.quantity) + "</span>" +
                        '<span class="mono font-bold">' + esc(line.quantity * line.unitPrice) + " د.ل</span></div>"
                      );
                    }).join("") +
                  "</div>" +

                  '<div class="stack-xs mt-3">' +
                    '<div class="flex items-center justify-between small font-bold">' +
                      "<span>المسدد: <strong class='emerald-text mono'>" + esc(inv.paidAmount) + " د.ل</strong> من أصل <strong class='mono'>" + esc(inv.totalAmount) + " د.ل</strong></span>" +
                      '<span class="mono">' + paidPct + "%</span>" +
                    "</div>" +
                    '<div class="progress-track"><div class="progress-fill" style="width:' + paidPct + "%;background:" +
                      (isSettled ? "#10B981" : "var(--accent)") + '"></div></div>' +
                  "</div>" +

                  ((inv.guaranteeDoc || inv.guarantor || inv.notes)
                    ? '<div class="mt-3 small muted stack-xs">' +
                      (inv.guaranteeDoc ? "<p><strong>الضمان:</strong> " + esc(inv.guaranteeDoc) + "</p>" : "") +
                      (inv.guarantor ? "<p><strong>الكفيل:</strong> " + esc(inv.guarantor) + "</p>" : "") +
                      (inv.notes ? "<p><strong>ملاحظات:</strong> " + esc(inv.notes) + "</p>" : "") +
                      "</div>"
                    : "") +
                "</div>" +

                '<div class="card-foot">' +
                  '<div class="flex items-center gap-2">' +
                    (!isSettled
                      ? '<button type="button" class="btn btn-green btn-sm" data-action="open-pay" data-id="' + inv.id + '">' +
                        icon("credit-card") + " تسجيل سداد</button>"
                      : "") +
                    '<button type="button" class="mini-btn" data-action="open-print" data-id="' + inv.id + '">' +
                      icon("printer") + " طباعة</button>" +
                  "</div>" +
                  '<div class="flex items-center gap-2">' +
                    '<button type="button" class="mini-btn sky-text" data-action="edit-invoice" data-id="' + inv.id + '" title="تعديل الفاتورة">' +
                      icon("edit-3") + "</button>" +
                    '<button type="button" class="mini-btn rose-text" data-action="delete-invoice" data-id="' + inv.id + '" title="حذف الفاتورة">' +
                      icon("trash-2") + "</button>" +
                  "</div>" +
                "</div>" +
              "</div>"
            );
          }).join("") +
          "</div>") +

      "</div>"
    );
  }

  function renderInvoiceForm() {
    var d = state.invDraft;
    var editing = state.editingInvoiceId !== null;
    var draftTotal = d.lines.reduce(function (s, it) {
      return s + (num(it.quantity) || 0) * (num(it.unitPrice) || 0);
    }, 0);

    return (
      '<div class="modal modal-lg">' +
        '<div class="modal-head">' +
          '<h3 class="modal-title">' + (editing ? "تعديل الفاتورة" : "إضافة عميل وفاتورة جديدة") + "</h3>" +
          '<button type="button" class="modal-x" data-action="close-overlay">' + icon("x") + "</button>" +
        "</div>" +

        '<form data-form="invoice-form" class="stack-sm">' +
          '<div class="grid grid-2">' +
            "<div>" +
              '<label class="field-label">نوع الفاتورة *</label>' +
              '<select class="select" id="inv-type">' +
                ["فاتورة صيانة", "فاتورة قطع غيار", "فاتورة مبيعات", "خدمات أخرى"].map(function (t) {
                  return '<option value="' + esc(t) + '"' + (d.invoiceType === t ? " selected" : "") + ">" + esc(t) + "</option>";
                }).join("") +
              "</select>" +
            "</div>" +
            "<div>" +
              '<label class="field-label">نوع المستحق *</label>' +
              '<select class="select" id="inv-terms">' +
                [["نقدي", "نقدي مكتمل"], ["دفعة أولى", "دفعة أولى"], ["أقساط", "أقساط"], ["مؤجل", "مؤجل / دين"]].map(function (t) {
                  return '<option value="' + esc(t[0]) + '"' + (d.paymentTerms === t[0] ? " selected" : "") + ">" + esc(t[1]) + "</option>";
                }).join("") +
              "</select>" +
            "</div>" +
          "</div>" +

          '<div class="grid grid-3">' +
            "<div>" +
              '<label class="field-label">اسم العميل *</label>' +
              '<input class="input" type="text" id="inv-customer" data-live data-draft="customerName" value="' + esc(d.customerName) + '" placeholder="أدخل اسم العميل" />' +
            "</div>" +
            "<div>" +
              '<label class="field-label">رقم الهاتف</label>' +
              '<input class="input mono" type="text" id="inv-phone" data-live data-draft="customerPhone" value="' + esc(d.customerPhone) + '" placeholder="0912345678" />' +
            "</div>" +
            "<div>" +
              '<label class="field-label">العنوان / المدينة</label>' +
              '<input class="input" type="text" id="inv-address" data-live data-draft="customerAddress" value="' + esc(d.customerAddress) + '" placeholder="مثال: طرابلس - زاوية الدهماني" />' +
            "</div>" +
          "</div>" +

          /* البنود */
          '<div class="stack-sm" style="padding-top:8px;border-top:1px solid var(--border)">' +
            '<div class="flex items-center justify-between">' +
              '<label class="field-label" style="margin:0">تفاصيل المنتجات والخدمات *</label>' +
              '<button type="button" class="link-btn" data-action="add-line">+ إضافة منتج آخر</button>' +
            "</div>" +
            d.lines.map(function (line, index) {
              return (
                '<div class="line-row-edit">' +
                  '<div class="c6"><input class="input" type="text" id="line-' + index + '-name" data-live data-line="' + index + '" data-line-field="name" value="' + esc(line.name) + '" placeholder="اسم القطعة أو الهاتف أو الخدمة *" /></div>' +
                  '<div class="c2"><input class="input mono" type="number" min="1" id="line-' + index + '-quantity" data-live data-line="' + index + '" data-line-field="quantity" value="' + esc(line.quantity) + '" placeholder="الكمية" /></div>' +
                  '<div class="c3"><input class="input mono" type="number" min="0" step="0.5" id="line-' + index + '-price" data-live data-line="' + index + '" data-line-field="unitPrice" value="' + esc(line.unitPrice || "") + '" placeholder="السعر (د.ل)" /></div>' +
                  '<div class="c1">' +
                    (d.lines.length > 1
                      ? '<button type="button" class="line-del" data-action="remove-line" data-index="' + index + '">' + icon("trash-2") + "</button>"
                      : "") +
                  "</div>" +
                "</div>"
              );
            }).join("") +
          "</div>" +

          /* الدفع والضمان */
          '<div class="grid grid-3" style="padding-top:8px;border-top:1px solid var(--border)">' +
            "<div>" +
              '<label class="field-label">المدفوع مقدماً / المستلم (د.ل)</label>' +
              '<input class="input mono" type="number" min="0" step="0.5" id="inv-paid" data-live data-draft="paidAmount" value="' + esc(d.paidAmount) + '" />' +
            "</div>" +
            "<div>" +
              '<label class="field-label">الضمان</label>' +
              '<input class="input" type="text" id="inv-guarantee" data-live data-draft="guaranteeDoc" value="' + esc(d.guaranteeDoc) + '" placeholder="شيك، كمبيالة، بطاقة..." />' +
            "</div>" +
            "<div>" +
              '<label class="field-label">الكفيل</label>' +
              '<input class="input" type="text" id="inv-guarantor" data-live data-draft="guarantor" value="' + esc(d.guarantor) + '" placeholder="اسم الكفيل ورقمه إن وجد" />' +
            "</div>" +
          "</div>" +

          "<div>" +
            '<label class="field-label">ملاحظات وتفاصيل السداد</label>' +
            '<input class="input" type="text" id="inv-notes" data-live data-draft="notes" value="' + esc(d.notes) + '" placeholder="أقساط شهرية، موعد السداد النهائي..." />' +
          "</div>" +

          /* الملخص الحي */
          '<div class="live-summary">' +
            "<span>المبلغ الكلي: <strong class='mono'>" + draftTotal.toFixed(2) + " د.ل</strong></span>" +
            "<span>المبلغ المتبقي (الدين): <strong class='mono rose-text'>" +
              Math.max(0, draftTotal - (num(d.paidAmount) || 0)).toFixed(2) + " د.ل</strong></span>" +
          "</div>" +

          '<div class="flex justify-end gap-2" style="padding-top:8px">' +
            '<button type="button" class="btn btn-outline" data-action="close-overlay">تراجع</button>' +
            '<button type="submit" class="btn btn-accent">حفظ الفاتورة</button>' +
          "</div>" +
        "</form>" +
      "</div>"
    );
  }

  function renderPayModal(inv) {
    return (
      '<div class="modal modal-sm">' +
        '<div class="modal-head">' +
          '<h3 class="modal-title">تسجيل دفعة سداد (' + esc(inv.invoiceNumber) + ")</h3>" +
          '<button type="button" class="modal-x" data-action="close-overlay">' + icon("x") + "</button>" +
        "</div>" +
        '<p class="small muted mb-4">العميل: <strong>' + esc(inv.customerName) + "</strong> • المتبقي حالياً: " +
          '<strong class="rose-text mono">' + esc(inv.remainingAmount) + " د.ل</strong></p>" +
        '<form data-form="pay-form" class="stack-sm">' +
          "<div>" +
            '<label class="field-label">المبلغ المسدد (د.ل) *</label>' +
            '<input class="input mono" type="number" step="0.5" min="0.5" max="' + esc(inv.remainingAmount) + '" required id="pay-amount" value="' + esc(inv.remainingAmount) + '" />' +
          "</div>" +
          "<div>" +
            '<label class="field-label">بيان السداد</label>' +
            '<input class="input" type="text" id="pay-note" placeholder="مثال: قسط نقدي ثاني..." />' +
          "</div>" +
          '<div class="flex justify-end gap-2" style="padding-top:8px">' +
            '<button type="button" class="btn btn-outline" data-action="close-overlay">إلغاء</button>' +
            '<button type="submit" class="btn btn-green">تأكيد السداد</button>' +
          "</div>" +
        "</form>" +
      "</div>"
    );
  }

  function renderPrintModal(inv) {
    return (
      '<div class="modal modal-sm" style="background:#fff;padding:0">' +
        '<div class="receipt-sheet" id="printable-invoice-area">' +
          '<div class="receipt-head">' +
            "<div>" +
              '<h3 style="font-size:20px;font-weight:800">المرشد التقني للصيانة</h3>' +
              '<p style="font-size:12px;color:#475569">إيصال رسمي • ' + esc(inv.invoiceType) + "</p>" +
            "</div>" +
            '<div class="receipt-meta">' +
              '<p style="font-weight:700;font-size:14px">#' + esc(inv.invoiceNumber) + "</p>" +
              "<p>" + esc(new Date(inv.createdAt).toLocaleDateString("ar-LY")) + "</p>" +
            "</div>" +
          "</div>" +

          '<div class="receipt-info mt-3">' +
            "<p><strong>العميل:</strong> " + esc(inv.customerName) + "</p>" +
            (inv.customerPhone ? "<p><strong>الهاتف:</strong> " + esc(inv.customerPhone) + "</p>" : "") +
            (inv.customerAddress ? "<p><strong>العنوان:</strong> " + esc(inv.customerAddress) + "</p>" : "") +
            (inv.guaranteeDoc ? "<p><strong>الضمان:</strong> " + esc(inv.guaranteeDoc) + "</p>" : "") +
          "</div>" +

          '<table class="receipt-table mt-3">' +
            "<thead><tr><th>البيان / القطعة</th><th class='ta-c'>الكمية</th><th class='ta-l'>الإجمالي</th></tr></thead>" +
            "<tbody>" +
              (inv.itemsJson || []).map(function (it) {
                return (
                  "<tr><td>" + esc(it.name) + "</td>" +
                  '<td class="ta-c mono">' + esc(it.quantity) + "</td>" +
                  '<td class="ta-l mono" style="font-weight:700">' + esc(it.quantity * it.unitPrice) + " د.ل</td></tr>"
                );
              }).join("") +
            "</tbody>" +
          "</table>" +

          '<div class="receipt-totals mt-3">' +
            '<div class="rt-row"><span>المبلغ الكلي:</span><span class="mono">' + esc(inv.totalAmount) + " د.ل</span></div>" +
            '<div class="rt-row" style="color:#047857"><span>المبلغ المسدد:</span><span class="mono">' + esc(inv.paidAmount) + " د.ل</span></div>" +
            '<div class="rt-row" style="color:#be123c;font-size:16px"><span>المبلغ المتبقي (الدين):</span><span class="mono">' + esc(inv.remainingAmount) + " د.ل</span></div>" +
          "</div>" +

          (inv.notes ? '<p style="font-size:12px;color:#475569;padding-top:6px"><strong>ملاحظات:</strong> ' + esc(inv.notes) + "</p>" : "") +
        "</div>" +

        '<div class="flex justify-end gap-2" style="margin-top:18px;padding-top:12px;border-top:1px solid var(--border)">' +
          '<button type="button" class="btn btn-outline" data-action="close-overlay">إغلاق</button>' +
          '<button type="button" class="btn btn-accent" data-action="do-print">' + icon("printer") + " طباعة الآن (PDF / حراري)</button>" +
        "</div>" +
      "</div>"
    );
  }

  function renderRestoreModal() {
    var b = state.restoreBackup;
    return (
      '<div class="modal">' +
        '<div class="modal-head">' +
          '<h3 class="modal-title" style="display:flex;align-items:center;gap:8px">' +
            icon("file-json", "sky-text") + " استعادة نسخة احتياطية للفواتير (.json)</h3>" +
          '<button type="button" class="modal-x" data-action="close-overlay">' + icon("x") + "</button>" +
        "</div>" +
        '<p class="small muted mb-4">اختر ملف النسخة الاحتياطية المحفوظ مسبقاً على جهازك لاسترجاع الفواتير والديون بالدمج الذكي أو الاستبدال الكامل.</p>' +

        '<input type="file" id="restore-file" accept=".json,application/json" class="hidden" />' +
        '<button type="button" class="w-full" data-action="pick-restore-file" ' +
          'style="padding:22px;border:2px dashed var(--input-border);border-radius:12px;font-weight:700;font-size:14px;' +
          'display:flex;flex-direction:column;align-items:center;gap:6px;background:var(--surface-2)">' +
          icon("upload", "amber-text") + " 📁 اختيار ملف النسخة الاحتياطية (.json)" +
        "</button>" +

        (b
          ? '<div class="card card-pad mt-4" style="border-color:rgba(16,185,129,0.4);background:rgba(16,185,129,0.1)">' +
              '<p class="font-bold emerald-text small">✅ تم اختيار الملف بنجاح! جاهز للاستعادة:</p>' +
              '<p class="small mt-2">📄 <strong>اسم الملف:</strong> ' + esc(b.fileName) + "</p>" +
              '<p class="small mt-1">📊 <strong>عدد الفواتير داخل الملف:</strong> ' + b.invoices.length + " فاتورة</p>" +
              '<div class="grid grid-2 mt-3">' +
                '<button type="button" class="btn btn-green" data-action="do-restore" data-mode="merge">استعادة ودمج (بدون مسح القديم)</button>' +
                '<button type="button" class="btn btn-red" data-action="do-restore" data-mode="replace">استبدال كامل للسجل الحالي</button>' +
              "</div>" +
            "</div>"
          : "") +
      "</div>"
    );
  }

  /* ============================================================
     محول الكيبورد
     ============================================================ */
  function renderKeyboard() {
    var text = state.keyboard.text;
    var byteResult = window.convertArabicByteMapping(text);
    var qwertyResult = window.convertArabicQwertyMapping(text);
    var charSteps = window.analyzeArabicPasswordChars(text);

    return (
      '<div class="stack">' +

      '<div class="card card-pad card-pad-lg">' +
        '<div class="flex items-center justify-between gap-4" style="flex-wrap:wrap">' +
          "<div>" +
            '<div class="module-badge badge-purple">' + icon("sparkles") + " أداة فك قفل الشاشات العربية و FRP</div>" +
            '<h2 class="module-title" style="display:flex;align-items:center;gap:8px">' +
              icon("keyboard", "amber-text") + " محول الكيبورد الذكي لفك قفل الهواتف</h2>" +
            '<p class="module-desc">يحل مشكلة كلمات السر العربية التي تظهر كرموز أو ترفض اللغة العربية عند إدخالها في شاشات قفل الهواتف وأنظمة فك الحماية (Android Lockscreen / Recovery / FRP).</p>' +
          "</div>" +
          (text
            ? '<button type="button" class="btn btn-outline btn-sm" data-action="clear-keyboard">' + icon("rotate-ccw") + " مسح الحقل</button>"
            : "") +
        "</div>" +

        /* الإدخال */
        '<div class="mt-6">' +
          '<label class="field-label" style="font-size:14px">الكلمة بالعربية (مثل: سديل):</label>' +
          '<input class="input" type="text" id="keyboard-input" data-live value="' + esc(text) + '" ' +
            'placeholder="اكتب الكلمة العربية هنا..." ' +
            'style="padding:14px 16px;font-size:18px;font-weight:700;border-radius:16px;' +
            (text ? "border-color:var(--accent);border-width:2px;" : "") + '" />' +
          '<div class="mt-3 flex flex-wrap items-center gap-2 small">' +
            '<span class="muted">أمثلة سريعة:</span>' +
            ["سديل", "محمد", "ليبيا2025", "سراج123", "الحمدلله"].map(function (s) {
              return '<button type="button" class="sample-chip' + (text === s ? " active" : "") +
                '" data-action="keyboard-sample" data-sample="' + esc(s) + '">' + esc(s) + "</button>";
            }).join("") +
          "</div>" +
        "</div>" +

        /* النتيجتان */
        '<div class="grid grid-2 mt-6">' +
          /* Byte Mapping */
          '<div class="out-byte">' +
            "<div>" +
              '<div class="flex items-center justify-between gap-2 mb-2">' +
                '<span class="small font-xbold emerald-text">✅ النتيجة الصحيحة لفك القفل (Byte Mapping)</span>' +
                '<span class="tag-emerald">الأندرويد / FRP</span>' +
              "</div>" +
              '<div class="converter-output">' + esc(byteResult || "—") + "</div>" +
              '<p class="small mt-3 opacity-90">التحويل الثنائي المباشر للبايت السفلي (UTF-16 Low-Byte) المعتمد في نظام قفل شاشة الأندرويد عند اختفاء الكيبورد العربي.</p>' +
            "</div>" +
            '<button type="button" class="btn btn-green btn-block mt-4" data-action="copy-result" data-kind="byte"' +
              (byteResult ? "" : " disabled") + ">" +
              (state.keyboard.copied === "byte"
                ? icon("check") + " تم النسخ بنجاح!"
                : icon("copy") + " نسخ النتيجة (" + esc(byteResult || "...") + ")") +
            "</button>" +
          "</div>" +

          /* QWERTY Mapping */
          '<div class="out-qwerty">' +
            "<div>" +
              '<div class="flex items-center justify-between gap-2 mb-2">' +
                '<span class="small font-xbold sky-text">⌨️ تطابق مفاتيح الكيبورد (QWERTY Layout)</span>' +
                '<span class="tag-sky">كيبورد خارجي OTG</span>' +
              "</div>" +
              '<div class="converter-output">' + esc(qwertyResult || "—") + "</div>" +
              '<p class="small mt-3 muted-2">المقابل الفيزيائي لمواضع الحروف على لوحة مفاتيح الكمبيوتر أو كيبورد USB المتصل عبر وصلة OTG.</p>' +
            "</div>" +
            '<button type="button" class="btn btn-accent btn-block mt-4" data-action="copy-result" data-kind="qwerty"' +
              (qwertyResult ? "" : " disabled") + ">" +
              (state.keyboard.copied === "qwerty"
                ? icon("check") + " تم نسخ البديل!"
                : icon("copy") + " نسخ البديل (" + esc(qwertyResult || "...") + ")") +
            "</button>" +
          "</div>" +
        "</div>" +

        /* التحليل التقني */
        (charSteps.length > 0
          ? '<div class="mt-6 divider-top-dark">' +
              '<h3 class="small font-xbold muted mb-3" style="letter-spacing:0.06em">التحليل التقني لتحويل الحروف (حرفاً بحرف):</h3>' +
              '<div class="char-steps no-scrollbar">' +
                charSteps.map(function (step) {
                  return (
                    '<div class="char-step">' +
                      '<div class="cs-char">' + esc(step.char) + "</div>" +
                      '<div class="cs-code">' + esc(step.unicodeHex) + " → " + esc(step.lowByteHex) + "</div>" +
                      '<div class="cs-out">' + esc(step.mappedByteChar) + "</div>" +
                    "</div>"
                  );
                }).join("") +
              "</div>" +
            "</div>"
          : "") +
      "</div>" +

      /* الشرح */
      '<div class="card card-pad">' +
        '<h3 class="font-xbold flex items-center gap-2 mb-3">' + icon("help-circle", "amber-text") + " متى يُستخدم هذا المحول؟</h3>" +
        '<ul class="steps-list muted-2">' +
          "<li>1️⃣ عندما يضع المستخدم كلمة سر للهاتف باللغة العربية (مثلاً: <strong class='amber-text'>سديل</strong>).</li>" +
          "<li>2️⃣ عند إعادة تشغيل الهاتف أو الدخول لوضع الاستعادة أو طلب كلمة المرور أثناء تخطي حساب جوجل (FRP)، الكيبورد قد لا يتيح اللغة العربية أو يقارن النظام البايت السفلي فقط من الحرف.</li>" +
          "<li>3️⃣ قم بكتابة الكلمة العربية هنا، وانسخ النتيجة الإنجليزية/الرمزية <span class='code-inline'>3/JD</span> وأدخلها بالترتيب من اليسار إلى اليمين في خانة قفل الهاتف لفتحه مباشرة!</li>" +
        "</ul>" +
      "</div>" +

      "</div>"
    );
  }

  /* ============================================================
     قسم الخدمات (السوفتوير)
     ============================================================ */
  function renderServices() {
    var services = qServices();
    var orders = qDescId("serviceOrders");

    return (
      '<div class="stack">' +

      '<div class="card card-pad card-pad-lg">' +
        '<div class="flex items-center justify-between gap-4" style="flex-wrap:wrap">' +
          "<div>" +
            '<div class="module-badge badge-emerald">' + icon("cpu") + " متاح الآن • تسليم فوري ودعم مباشر</div>" +
            '<h2 class="module-title">خدمات السوفتوير والأدوات التقنية (' + services.length + ")</h2>" +
            '<p class="module-desc">نوفر لك أفضل خدمات تفعيل الدونجلات، برامج المخططات، فك الشفرات الدولية، وتخطي الحمايات بأفضل أسعار الجملة للفنيين.</p>' +
          "</div>" +
          '<a class="wa-btn" href="' + esc(window.OFFICIAL_LINKS.whatsappSupport) + '" target="_blank" rel="noreferrer">' +
            icon("message-circle") + " طلب خدمة مخصصة عبر واتساب</a>" +
        "</div>" +
      "</div>" +

      /* بطاقات الخدمات */
      '<div class="grid grid-2">' +
        services.map(function (srv) {
          return (
            '<div class="card card-pad card-hover flex" style="flex-direction:column;justify-content:space-between">' +
              "<div>" +
                '<div class="flex items-center justify-between gap-2 mb-3">' +
                  '<span class="chip" style="background:var(--accent);color:#fff">' + esc(srv.category) + "</span>" +
                  '<span class="chip badge-emerald" style="display:inline-flex;align-items:center;gap:5px">' +
                    icon("clock") + esc(srv.badge) + "</span>" +
                "</div>" +
                '<h3 class="font-xbold" style="font-size:16px">' + esc(srv.title) + "</h3>" +
                '<p class="tech-note" style="margin-top:8px">' + esc(srv.description) + "</p>" +
                '<div class="flex flex-wrap gap-1 mt-3">' +
                  srv.supportedTools.split(",").map(function (tool) {
                    return '<span class="tool-chip">' + esc(tool.trim()) + "</span>";
                  }).join("") +
                "</div>" +
              "</div>" +

              '<div class="card-foot">' +
                "<div>" +
                  '<span class="xsmall muted" style="display:block">السعر والتسليم</span>' +
                  '<span class="font-bold emerald-text">' + esc(srv.priceLabel) + "</span>" +
                "</div>" +
                '<button type="button" class="btn btn-accent btn-sm" data-action="open-service-order" data-id="' + srv.id + '">' +
                  icon("send") + " طلب التفعيل الآن</button>" +
              "</div>" +
            "</div>"
          );
        }).join("") +
      "</div>" +

      /* الطلبات المرسلة */
      (orders.length > 0
        ? '<div class="card card-pad">' +
            '<h3 class="font-xbold mb-3 flex items-center gap-2">' + icon("check-circle-2", "emerald-text") +
            " طلبات التفعيل والخدمات المرسلة مؤخراً (" + orders.length + ")</h3>" +
            '<div class="stack-sm">' +
              orders.slice(0, 6).map(function (ord) {
                return (
                  '<div class="card card-pad flex items-center justify-between gap-2 flex-wrap" style="padding:14px">' +
                    "<div>" +
                      '<span class="font-xbold" style="font-size:13px">' + esc(ord.serviceTitle) + "</span>" +
                      '<p class="small muted mt-1">الفني: ' + esc(ord.technicianName) + " • البيانات: " +
                      '<span class="mono">' + esc(ord.deviceOrSerial) + "</span></p>" +
                    "</div>" +
                    '<span class="chip amber-text" style="background:rgba(245,158,11,0.15)">' + esc(ord.status) + "</span>" +
                  "</div>"
                );
              }).join("") +
            "</div>" +
          "</div>"
        : "") +

      "</div>"
    );
  }

  function renderServiceOrderModal(srv) {
    return (
      '<div class="modal">' +
        '<div class="modal-head">' +
          '<h3 class="modal-title">طلب خدمة سوفتوير / تفعيل</h3>' +
          '<button type="button" class="modal-x" data-action="close-overlay">' + icon("x") + "</button>" +
        "</div>" +
        '<p class="small font-bold amber-text mb-4">' + esc(srv.title) + "</p>" +
        '<form data-form="order-form" class="stack-sm">' +
          "<div>" +
            '<label class="field-label">اسم الفني أو المحل *</label>' +
            '<input class="input" type="text" required id="order-name" placeholder="مثال: م. عبد السلام - ورشة التقنية" />' +
          "</div>" +
          "<div>" +
            '<label class="field-label">رقم الهاتف / واتساب *</label>' +
            '<input class="input mono" type="text" required id="order-phone" placeholder="0912345678" />' +
          "</div>" +
          "<div>" +
            '<label class="field-label">اسم المستخدم للأداة / الإيميل / أو رقم IMEI *</label>' +
            '<input class="input mono" type="text" required id="order-device" placeholder="Username / Email / IMEI" />' +
          "</div>" +
          "<div>" +
            '<label class="field-label">ملاحظات إضافية (اختياري)</label>' +
            '<input class="input" type="text" id="order-notes" placeholder="مدة التفعيل المطلوبة (3 أشهر / سنة) أو نوع الحماية..." />' +
          "</div>" +
          '<div class="flex justify-end gap-2" style="padding-top:12px">' +
            '<button type="button" class="btn btn-outline" data-action="close-overlay">إلغاء</button>' +
            '<button type="submit" class="btn btn-accent">تأكيد وإرسال الطلب</button>' +
          "</div>" +
        "</form>" +
      "</div>"
    );
  }

  /* ============================================================
     قسم حول التطبيق والتقييمات
     ============================================================ */
  function renderAbout() {
    var reviews = qDescId("reviews");
    var links = window.OFFICIAL_LINKS;
    var r = state.review;

    return (
      '<div class="stack">' +

      /* البطل */
      '<div class="card card-pad card-pad-lg">' +
        '<div class="flex items-center justify-between gap-4" style="flex-wrap:wrap">' +
          "<div>" +
            '<span class="hero-badge">الإصدار الكامل للويب والموبايل v2.5</span>' +
            '<h2 class="module-title">حول تطبيق المرشد التقني</h2>' +
            '<p class="module-desc" style="max-width:768px">المنصة العربية المتكاملة الأولى المصممة خصيصاً لمهندسي صيانة الهاردوير والسوفتوير وأصحاب محلات الهواتف: تجمع بين موسوعة توافقات قطع الغيار والآيسيهات، مواصفات البوردة، سجل حماية الهواتف المفقودة، نظام محاسبة الفواتير والديون، وأدوات فك القفل الذكية.</p>' +
          "</div>" +
        "</div>" +

        /* القنوات الرسمية */
        '<div class="grid grid-3 mt-6">' +
          '<a class="channel-card ch-sky" href="' + esc(links.telegramChannel) + '" target="_blank" rel="noreferrer">' +
            "<div><p class='font-xbold'>قناة التيليجرام الرسمية</p><p class='cc-sub'>المخططات اليومية وبدائل القطع</p></div>" +
            icon("external-link") + "</a>" +
          '<a class="channel-card ch-emerald" href="' + esc(links.whatsappSupport) + '" target="_blank" rel="noreferrer">' +
            "<div><p class='font-xbold'>الدعم الفني عبر واتساب</p><p class='cc-sub'>استفسارات التفعيلات والدعم المباشر</p></div>" +
            icon("message-circle") + "</a>" +
          '<a class="channel-card ch-amber" href="' + esc(links.whatsappAds) + '" target="_blank" rel="noreferrer">' +
            "<div><p class='font-xbold'>أعلن عن متجرك أو مركزك</p><p class='cc-sub'>وصول مباشر لآلاف الفنيين يومياً</p></div>" +
            icon("megaphone") + "</a>" +
        "</div>" +

        /* الشركات */
        '<div class="mt-6 divider-top">' +
          '<h3 class="font-xbold mb-3">📱 الشركات المدعومة (' + window.SUPPORTED_BRANDS.length + " شركة عالمية):</h3>" +
          '<div class="brand-cloud">' +
            window.SUPPORTED_BRANDS.map(function (b) {
              return '<span class="bc-item">' + esc(b.nameAr) + " • " + esc(b.name) + "</span>";
            }).join("") +
          "</div>" +
        "</div>" +
      "</div>" +

      /* التقييمات */
      '<div class="grid grid-12">' +
        '<div class="card card-pad lg-5" style="grid-column:auto">' +
          '<h3 class="font-xbold flex items-center gap-2 mb-1">' + icon("award", "amber-text") + " ما رأيك في المرشد التقني؟ 🌟</h3>" +
          '<p class="small muted mb-4">شارك تجربتك واقتراحاتك مع مجتمع الفنيين</p>' +

          '<form data-form="review-form" class="stack-sm">' +
            '<div class="flex items-center gap-1">' +
              [1, 2, 3, 4, 5].map(function (star) {
                return (
                  '<button type="button" class="star-btn' + (star <= r.rating ? " on" : "") +
                  '" data-action="set-rating" data-rating="' + star + '">' + icon("star") + "</button>"
                );
              }).join("") +
            "</div>" +
            '<input class="input" type="text" required id="rev-name" data-live data-review="name" value="' + esc(r.name) + '" placeholder="الاسم الكامل *" />' +
            '<input class="input" type="text" id="rev-shop" data-live data-review="shop" value="' + esc(r.shop) + '" placeholder="اسم الورشة / المدينة (اختياري)" />' +
            '<textarea class="textarea" rows="3" required id="rev-comment" data-live data-review="comment" placeholder="ملاحظاتك ورأيك في التطبيق...">' + esc(r.comment) + "</textarea>" +
            '<button type="submit" class="btn btn-accent btn-block">إرسال التقييم</button>' +
          "</form>" +
        "</div>" +

        '<div class="card card-pad lg-7" style="grid-column:auto">' +
          '<h3 class="font-xbold mb-3">آراء وتقييمات الفنيين (' + reviews.length + ")</h3>" +
          '<div class="stack-sm reviews-wall">' +
            reviews.map(function (rev) {
              return (
                '<div class="review-card">' +
                  '<div class="flex items-center justify-between gap-2">' +
                    "<div>" +
                      '<p class="font-xbold" style="font-size:13px">' + esc(rev.reviewerName) + "</p>" +
                      (rev.shopOrCity ? '<p class="small muted">' + esc(rev.shopOrCity) + "</p>" : "") +
                    "</div>" +
                    '<div class="flex items-center gap-1 stars-row">' +
                      Array.apply(null, Array(Math.max(0, rev.rating))).map(function () {
                        return icon("star");
                      }).join("") +
                    "</div>" +
                  "</div>" +
                  '<p class="small mt-2 opacity-90" style="line-height:2">' + esc(rev.comment) + "</p>" +
                "</div>"
              );
            }).join("") +
          "</div>" +
        "</div>" +
      "</div>" +

      "</div>"
    );
  }

  /* ============================================================
     الطبقات: الإشعارات + الإعدادات + النوافذ
     ============================================================ */
  function renderOverlay() {
    var root = $("#overlay-root");
    if (!state.overlay) { root.innerHTML = ""; return; }

    var html = "";

    if (state.overlay === "notifications") {
      var notifications = qDescId("notifications");
      html =
        '<div class="overlay drawer-overlay" data-action="noop">' +
          '<div class="drawer">' +
            "<div>" +
              '<div class="flex items-center justify-between mb-3" style="padding-bottom:12px;border-bottom:1px solid var(--border)">' +
                '<h3 class="font-xbold" style="font-size:17px">' + icon("bell", "amber-text") + " الإشعارات (" + notifications.length + ")</h3>" +
                '<div class="flex items-center gap-2">' +
                  (notifications.length > 0
                    ? '<button type="button" class="link-btn rose-text" data-action="clear-notifications">' + icon("trash-2") + " حذف الكل</button>"
                    : "") +
                  '<button type="button" class="modal-x" data-action="close-overlay">' + icon("x") + "</button>" +
                "</div>" +
              "</div>" +
              '<div class="drawer-body">' +
                (notifications.length === 0
                  ? '<div class="text-center" style="padding:64px 0;color:var(--text-4)">' +
                    icon("bell") + '<p class="small font-bold mt-2">لا توجد إشعارات بعد</p></div>'
                  : notifications.map(function (n) {
                      return (
                        '<div class="notif-item">' +
                          '<p class="font-xbold" style="font-size:13px">' + esc(n.title) + "</p>" +
                          '<p class="mt-1 opacity-90" style="line-height:1.9">' + esc(n.message) + "</p>" +
                        "</div>"
                      );
                    }).join("")) +
              "</div>" +
            "</div>" +
            '<button type="button" class="btn btn-accent btn-block" data-action="close-overlay">إغلاق</button>' +
          "</div>" +
        "</div>";
    }

    if (state.overlay === "theme") {
      html =
        '<div class="overlay">' +
          '<div class="modal">' +
            '<div class="modal-head">' +
              '<h3 class="modal-title">الإعدادات وتخصيص المظهر</h3>' +
              '<button type="button" class="modal-x" data-action="close-overlay">' + icon("x") + "</button>" +
            "</div>" +
            '<div class="stack-sm">' +
              '<div class="settings-row">' +
                '<span class="font-bold" style="font-size:14px">تفعيل الوضع الداكن</span>' +
                '<button type="button" class="theme-toggle-btn" data-action="toggle-dark"' +
                  (darkMode ? ' style="background:var(--accent);color:#fff"' : "") + ">" +
                  (darkMode ? "مفعّل (داكن)" : "فاتح") + "</button>" +
              "</div>" +
              "<div>" +
                '<label class="field-label">تغيير اللون الرئيسي:</label>' +
                '<div class="stack-sm">' +
                  window.THEME_ACCENTS.map(function (acc) {
                    var selected = accentColor === acc.hex;
                    return (
                      '<button type="button" class="accent-option' + (selected ? " selected" : "") +
                      '" data-action="set-accent" data-hex="' + esc(acc.hex) + '"' +
                      (selected ? ' style="border-color:' + esc(acc.hex) + '"' : "") + ">" +
                      '<div class="flex items-center gap-2">' +
                        '<span class="accent-dot" style="background:' + esc(acc.hex) + '"></span>' +
                        "<span>" + esc(acc.name) + "</span>" +
                      "</div>" +
                      (selected ? icon("check-circle-2") : "") +
                      "</button>"
                    );
                  }).join("") +
                "</div>" +
              "</div>" +
            "</div>" +
          "</div>" +
        "</div>";
    }

    if (state.overlay === "addCompat") {
      html =
        '<div class="overlay">' +
          '<div class="modal">' +
            '<div class="modal-head">' +
              '<h3 class="modal-title">إضافة وتوثيق توافق قطعة غيار جديد</h3>' +
              '<button type="button" class="modal-x" data-action="close-overlay">' + icon("x") + "</button>" +
            "</div>" +
            '<form data-form="add-compat-form" class="stack-sm">' +
              '<div class="grid grid-2">' +
                "<div>" +
                  '<label class="field-label">نوع قطعة الغيار *</label>' +
                  '<select class="select" id="ac-category">' +
                    window.PART_CATEGORIES.map(function (c) {
                      return '<option value="' + esc(c) + '">' + esc(c) + "</option>";
                    }).join("") +
                  "</select>" +
                "</div>" +
                "<div>" +
                  '<label class="field-label">الشركة المصنعة *</label>' +
                  '<select class="select" id="ac-brand">' +
                    window.SUPPORTED_BRANDS.map(function (b) {
                      return '<option value="' + esc(b.id) + '">' + esc(b.nameAr) + " (" + esc(b.name) + ")</option>";
                    }).join("") +
                  "</select>" +
                "</div>" +
              "</div>" +
              "<div>" +
                '<label class="field-label">الجهاز الأساسي *</label>' +
                '<input class="input" type="text" required id="ac-source" placeholder="مثال: Samsung Galaxy A24 4G" />' +
              "</div>" +
              "<div>" +
                '<label class="field-label">الجهاز أو البديل المطابق *</label>' +
                '<input class="input" type="text" required id="ac-compatible" placeholder="مثال: Galaxy A25 / M34 (بدون فريم)" />' +
              "</div>" +
              '<div class="grid grid-2">' +
                "<div>" +
                  '<label class="field-label">درجة التوافق *</label>' +
                  '<select class="select" id="ac-status">' +
                    '<option value="full">متوافق كليًا ✅</option>' +
                    '<option value="partial">متوافق جزئيًا ⚠️</option>' +
                    '<option value="incompatible">غير متوافق (تنبيه فني) ❌</option>' +
                  "</select>" +
                "</div>" +
                "<div>" +
                  '<label class="field-label">كود القطعة / الآيسي (اختياري)</label>' +
                  '<input class="input mono" type="text" id="ac-code" placeholder="مثال: PM7250B أو BN5D" />' +
                "</div>" +
              "</div>" +
              "<div>" +
                '<label class="field-label">الملاحظات الفنية للفنيين *</label>' +
                '<textarea class="textarea" rows="3" required id="ac-notes" placeholder="اشرح تفاصيل التركيب (مع فريم أو بدون فريم، تطابق الأرجل، ملاحظة البصمة...)"></textarea>' +
              "</div>" +
              "<div>" +
                '<label class="field-label">اسم الفني أو الورشة (اختياري)</label>' +
                '<input class="input" type="text" id="ac-verified" placeholder="مثال: م. سالم - مركز النخبة" />' +
              "</div>" +
              '<div class="flex justify-end gap-2" style="padding-top:12px">' +
                '<button type="button" class="btn btn-outline" data-action="close-overlay">إلغاء</button>' +
                '<button type="submit" class="btn btn-accent">حفظ وتوثيق التوافق</button>' +
              "</div>" +
            "</form>" +
          "</div>" +
        "</div>";
    }

    if (state.overlay === "addSpec") {
      html =
        '<div class="overlay">' +
          '<div class="modal modal-lg">' +
            '<div class="modal-head">' +
              '<h3 class="modal-title" style="display:flex;align-items:center;gap:8px">' +
                icon("info", "amber-text") + " إضافة جهاز جديد لدليل المواصفات</h3>" +
              '<button type="button" class="modal-x" data-action="close-overlay">' + icon("x") + "</button>" +
            "</div>" +
            '<form data-form="add-spec-form" class="stack-sm">' +
              '<div class="grid grid-2">' +
                "<div>" +
                  '<label class="field-label">الشركة *</label>' +
                  '<select class="select" id="as-brand">' +
                    window.SUPPORTED_BRANDS.map(function (b) {
                      return '<option value="' + esc(b.id) + '">' + esc(b.nameAr) + " (" + esc(b.name) + ")</option>";
                    }).join("") +
                  "</select>" +
                "</div>" +
                "<div>" +
                  '<label class="field-label">اسم الجهاز *</label>' +
                  '<input class="input" type="text" required id="as-name" placeholder="مثال: Galaxy A35 5G" />' +
                "</div>" +
              "</div>" +
              '<div class="grid grid-2">' +
                "<div>" +
                  '<label class="field-label">أرقام الموديل *</label>' +
                  '<input class="input mono" type="text" required id="as-models" placeholder="مثال: SM-A356E, SM-A356B" />' +
                "</div>" +
                "<div>" +
                  '<label class="field-label">المعالج (Chipset) *</label>' +
                  '<input class="input" type="text" required id="as-chipset" placeholder="مثال: Exynos 1380 (5 nm)" />' +
                "</div>" +
              "</div>" +
              '<div class="grid grid-2">' +
                "<div>" +
                  '<label class="field-label">البطارية وكودها</label>' +
                  '<input class="input" type="text" id="as-battery" value="5000 مللي أمبير" />' +
                "</div>" +
                "<div>" +
                  '<label class="field-label">السعر التقديري</label>' +
                  '<input class="input" type="text" id="as-price" placeholder="مثال: 1,350 د.ل" />' +
                "</div>" +
              "</div>" +
              "<div>" +
                '<label class="field-label">معلومات البوردة والآيسيهات للفنيين</label>' +
                '<textarea class="textarea" rows="2" id="as-board" placeholder="مثال: آيسي الشحن S2MU106X | فلاتة شحن منفصلة..."></textarea>' +
              "</div>" +
              '<div class="flex justify-end gap-2" style="padding-top:8px">' +
                '<button type="button" class="btn btn-outline" data-action="close-overlay">إلغاء</button>' +
                '<button type="submit" class="btn btn-accent">حفظ الجهاز</button>' +
              "</div>" +
            "</form>" +
          "</div>" +
        "</div>";
    }

    if (state.overlay === "specDetail") {
      var dev = findItem("specs", state.overlayPayload);
      if (dev) {
        html = '<div class="overlay">' + renderSpecDetail(dev) + "</div>";
      }
    }

    if (state.overlay === "addLost") {
      html =
        '<div class="overlay">' +
          '<div class="modal modal-lg">' +
            '<div class="modal-head">' +
              "<div>" +
                '<h3 class="modal-title">تسجيل بلاغ عن جهاز مفقود أو مسروق</h3>' +
                '<p class="small muted mt-1">يرجى ملء جميع الحقول الموسومة بعلامة (*) بدقة لتسهيل التعرف على جهازك من قبل الورش ومحلات الصيانة.</p>' +
              "</div>" +
              '<button type="button" class="modal-x" data-action="close-overlay">' + icon("x") + "</button>" +
            "</div>" +
            '<form data-form="add-lost-form" class="stack-sm">' +
              '<div class="grid grid-2">' +
                "<div>" +
                  '<label class="field-label">اسم الجهاز *</label>' +
                  '<input class="input" type="text" required id="al-name" placeholder="مثال: iPhone 15 Pro Max أو Galaxy S24 Ultra" />' +
                "</div>" +
                "<div>" +
                  '<label class="field-label">الموديل *</label>' +
                  '<input class="input mono" type="text" required id="al-model" placeholder="مثال: A3106 أو SM-S928B" />' +
                "</div>" +
              "</div>" +
              '<div class="grid grid-3">' +
                "<div>" +
                  '<label class="field-label">رقم (IMEI) المكون من 15 رقماً *</label>' +
                  '<input class="input mono" type="text" required id="al-imei" placeholder="358472091234567" />' +
                "</div>" +
                "<div>" +
                  '<label class="field-label">الرقم التسلسلي (SN) اختياري</label>' +
                  '<input class="input mono" type="text" id="al-serial" placeholder="Serial Number" />' +
                "</div>" +
                "<div>" +
                  '<label class="field-label">اللون *</label>' +
                  '<input class="input" type="text" required id="al-color" placeholder="مثال: أسود تيتانيوم، أزرق" />' +
                "</div>" +
              "</div>" +
              "<div>" +
                '<label class="field-label">وصف حالة الجهاز والعلامات المميزة *</label>' +
                '<textarea class="textarea" rows="2" required id="al-condition" placeholder="اكتب علامات مميزة للجهاز (كسر في الشاشة، خدوش معينة، نوع الغلاف، لاصقة حماية...)"></textarea>' +
              "</div>" +
              '<div class="grid grid-3">' +
                "<div>" +
                  '<label class="field-label">تاريخ ووقت الفقدان *</label>' +
                  '<input class="input" type="text" required id="al-date" value="' +
                    esc(new Date().toISOString().slice(0, 16).replace("T", " ")) + '" />' +
                "</div>" +
                "<div>" +
                  '<label class="field-label">عنوان / مكان الفقدان *</label>' +
                  '<input class="input" type="text" required id="al-location" placeholder="مثال: طرابلس - سوق الجمعة" />' +
                "</div>" +
                "<div>" +
                  '<label class="field-label">سبب الفقدان / السرقة *</label>' +
                  '<input class="input" type="text" required id="al-reason" placeholder="سرقة من سيارة، سقوط..." />' +
                "</div>" +
              "</div>" +
              '<div class="grid grid-3" style="padding-top:8px;border-top:1px solid var(--border)">' +
                "<div>" +
                  '<label class="field-label">اسم المالك الثلاثي *</label>' +
                  '<input class="input" type="text" required id="al-owner" />' +
                "</div>" +
                "<div>" +
                  '<label class="field-label">رقم الهاتف للتواصل *</label>' +
                  '<input class="input mono" type="text" required id="al-phone" placeholder="0912345678" />' +
                "</div>" +
                "<div>" +
                  '<label class="field-label">العنوان / المدينة *</label>' +
                  '<input class="input" type="text" required id="al-address" placeholder="مثال: بنغازي - حي الحدائق" />' +
                "</div>" +
              "</div>" +
              '<div class="flex justify-end gap-2" style="padding-top:12px">' +
                '<button type="button" class="btn btn-outline" data-action="close-overlay">إلغاء</button>' +
                '<button type="submit" class="btn btn-red">إرسال وتوثيق البلاغ</button>' +
              "</div>" +
            "</form>" +
          "</div>" +
        "</div>";
    }

    if (state.overlay === "invoiceForm" && state.invDraft) {
      html = '<div class="overlay">' + renderInvoiceForm() + "</div>";
    }

    if (state.overlay === "invoicePay") {
      var payInv = findItem("invoices", state.overlayPayload);
      if (payInv) html = '<div class="overlay">' + renderPayModal(payInv) + "</div>";
    }

    if (state.overlay === "invoicePrint") {
      var printInv = findItem("invoices", state.overlayPayload);
      if (printInv) html = '<div class="overlay">' + renderPrintModal(printInv) + "</div>";
    }

    if (state.overlay === "invoiceRestore") {
      html = '<div class="overlay">' + renderRestoreModal() + "</div>";
    }

    if (state.overlay === "serviceOrder") {
      var srv = findItem("services", state.overlayPayload);
      if (srv) html = '<div class="overlay">' + renderServiceOrderModal(srv) + "</div>";
    }

    root.innerHTML = html;
  }

  /* ============================================================
     العرض الرئيسي + حفظ التركيز
     ============================================================ */
  function render() {
    // حفظ حالة التركيز قبل إعادة البناء
    var active = document.activeElement;
    var focusId = active && active.id ? active.id : null;
    var selStart = null, selEnd = null;
    if (focusId && typeof active.selectionStart === "number") {
      selStart = active.selectionStart;
      selEnd = active.selectionEnd;
    }

    renderShell();

    var view = $("#view");
    var html = "";
    switch (state.tab) {
      case "home": html = renderHome(); break;
      case "compatibilities": html = renderCompat(); break;
      case "specs": html = renderSpecs(); break;
      case "lost": html = renderLost(); break;
      case "invoices": html = renderInvoices(); break;
      case "keyboard": html = renderKeyboard(); break;
      case "services": html = renderServices(); break;
      case "about": html = renderAbout(); break;
    }
    view.innerHTML = html;

    renderOverlay();

    // استعادة التركيز
    if (focusId) {
      var el = document.getElementById(focusId);
      if (el) {
        el.focus();
        if (selStart !== null && typeof el.setSelectionRange === "function") {
          try { el.setSelectionRange(selStart, selEnd); } catch (e) {}
        }
      }
    }
  }

  /* ============================================================
     الأحداث: النقر
     ============================================================ */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action]");
    if (!el) return;
    var action = el.getAttribute("data-action");

    switch (action) {
      case "goto":
        goto(el.getAttribute("data-tab"));
        break;

      case "toggle-dark":
        toggleDarkMode();
        break;

      case "open-theme":
        state.overlay = "theme";
        renderOverlay();
        break;

      case "set-accent":
        changeAccent(el.getAttribute("data-hex"));
        break;

      case "open-notifications":
        state.overlay = "notifications";
        DB.data.notifications.forEach(function (n) { n.isRead = true; });
        DB.save();
        render();
        break;

      case "clear-notifications":
        DB.data.notifications = [];
        DB.save();
        toast("تم مسح جميع الإشعارات");
        render();
        break;

      case "close-overlay":
        state.overlay = null;
        state.overlayPayload = null;
        renderOverlay();
        break;

      /* البانر */
      case "banner-lost":
        goto("lost");
        break;
      case "banner-dot":
        state.bannerIndex = Number(el.getAttribute("data-index"));
        render();
        break;

      /* التوافقات */
      case "open-compat-item": {
        var cItem = findItem("compatibilities", el.getAttribute("data-id"));
        if (cItem) {
          state.compat.q = cItem.sourceModel.split("(")[0].trim();
          goto("compatibilities");
        }
        break;
      }
      case "compat-brand":
        state.compat.brand = el.getAttribute("data-brand");
        render();
        break;
      case "compat-status":
        state.compat.status = el.getAttribute("data-status");
        render();
        break;
      case "clear-compat-q":
        state.compat.q = "";
        render();
        break;
      case "reset-compat":
        state.compat = { q: "", brand: "الكل", category: "الكل", status: "all" };
        render();
        break;
      case "open-add-compat":
        state.overlay = "addCompat";
        renderOverlay();
        break;
      case "upvote-compat": {
        var ci = findItem("compatibilities", el.getAttribute("data-id"));
        if (ci) {
          ci.upvotes += 1;
          DB.save();
          toast("تم تسجيل تأكيدك الفني للتوافق بنجاح 👍");
          render();
        }
        break;
      }
      case "copy-compat": {
        var cc = findItem("compatibilities", el.getAttribute("data-id"));
        if (cc) {
          var statusAr = cc.compatibilityStatus === "full" ? "متوافق كليًا ✅"
            : cc.compatibilityStatus === "partial" ? "متوافق جزئيًا ⚠️" : "غير متوافق ❌";
          var text = "[المرشد التقني - فحص التوافق]\nالقطعة: " + cc.partCategory + " (" + cc.brand + ")\n" +
            "الجهاز الأساسي: " + cc.sourceModel + "\nالبديل: " + cc.compatibleModel + "\n" +
            "الحالة: " + statusAr + "\nملاحظة فنية: " + cc.technicalNotes;
          copyText(text);
          state.compat.copiedId = cc.id;
          toast("تم نسخ تفاصيل التوافق إلى الحافظة");
          render();
          setTimeout(function () {
            if (state.compat.copiedId === cc.id) {
              state.compat.copiedId = null;
              if (state.tab === "compatibilities") render();
            }
          }, 1800);
        }
        break;
      }

      /* المواصفات */
      case "specs-brand":
        state.specs.brand = el.getAttribute("data-brand");
        render();
        break;
      case "reset-specs":
        state.specs = { mq: "", sq: "", brand: "الكل" };
        render();
        break;
      case "open-add-spec":
        state.overlay = "addSpec";
        renderOverlay();
        break;
      case "open-spec-detail":
        state.overlay = "specDetail";
        state.overlayPayload = Number(el.getAttribute("data-id"));
        renderOverlay();
        break;

      /* المفقودات */
      case "run-imei-check":
        runLostCheck();
        break;
      case "demo-imei":
        runLostCheck(el.getAttribute("data-imei"));
        break;
      case "lost-filter":
        state.lost.filter = el.getAttribute("data-filter");
        render();
        break;
      case "open-add-lost":
        state.overlay = "addLost";
        renderOverlay();
        break;
      case "toggle-lost-status": {
        var rep = findItem("lostDevices", el.getAttribute("data-id"));
        if (rep) {
          var nextStatus = rep.status === "lost" ? "recovered" : "lost";
          rep.status = nextStatus;
          if (state.lost.matchId === rep.id && nextStatus === "recovered") {
            state.lost.matchId = null;
          }
          DB.save();
          toast(nextStatus === "recovered"
            ? "الحمد لله! تم تحديث حالة الجهاز إلى (تم العثور عليه)"
            : "تمت إعادة تفعيل البلاغ كجهاز مفقود");
          render();
        }
        break;
      }

      /* الفواتير */
      case "invoices-filter":
        state.invoices.filter = el.getAttribute("data-filter");
        render();
        break;
      case "open-invoice-form":
        state.editingInvoiceId = null;
        state.invDraft = {
          invoiceType: "فاتورة صيانة",
          paymentTerms: "دفعة أولى",
          customerName: "", customerPhone: "", customerAddress: "",
          guarantor: "", guaranteeDoc: "", paidAmount: "0", notes: "",
          lines: [{ name: "", quantity: 1, unitPrice: 0 }]
        };
        state.overlay = "invoiceForm";
        renderOverlay();
        break;
      case "edit-invoice": {
        var inv = findItem("invoices", el.getAttribute("data-id"));
        if (inv) {
          state.editingInvoiceId = inv.id;
          state.invDraft = {
            invoiceType: inv.invoiceType,
            paymentTerms: inv.paymentTerms,
            customerName: inv.customerName,
            customerPhone: inv.customerPhone,
            customerAddress: inv.customerAddress,
            guarantor: inv.guarantor,
            guaranteeDoc: inv.guaranteeDoc,
            paidAmount: String(inv.paidAmount),
            notes: inv.notes,
            lines: (inv.itemsJson && inv.itemsJson.length)
              ? JSON.parse(JSON.stringify(inv.itemsJson))
              : [{ name: "خدمة صيانة", quantity: 1, unitPrice: inv.totalAmount }]
          };
          state.overlay = "invoiceForm";
          renderOverlay();
        }
        break;
      }
      case "add-line":
        state.invDraft.lines.push({ name: "", quantity: 1, unitPrice: 0 });
        renderOverlay();
        break;
      case "remove-line":
        state.invDraft.lines.splice(Number(el.getAttribute("data-index")), 1);
        renderOverlay();
        break;
      case "delete-invoice": {
        var id = Number(el.getAttribute("data-id"));
        var target = findItem("invoices", id);
        if (target && window.confirm("هل أنت متأكد من حذف الفاتورة " + target.invoiceNumber + "؟")) {
          DB.data.invoices = DB.data.invoices.filter(function (x) { return x.id !== id; });
          DB.save();
          toast("تم حذف الفاتورة " + target.invoiceNumber);
          render();
        }
        break;
      }
      case "open-pay":
        state.overlay = "invoicePay";
        state.overlayPayload = Number(el.getAttribute("data-id"));
        renderOverlay();
        break;
      case "open-print":
        state.overlay = "invoicePrint";
        state.overlayPayload = Number(el.getAttribute("data-id"));
        renderOverlay();
        break;
      case "do-print":
        window.print();
        break;
      case "export-backup":
        exportBackup();
        break;
      case "open-restore":
        state.restoreBackup = null;
        state.overlay = "invoiceRestore";
        renderOverlay();
        break;
      case "pick-restore-file": {
        var fileInput = document.getElementById("restore-file");
        if (fileInput) fileInput.click();
        break;
      }
      case "do-restore":
        executeRestore(el.getAttribute("data-mode"));
        break;

      /* الكيبورد */
      case "keyboard-sample":
        state.keyboard.text = el.getAttribute("data-sample");
        render();
        break;
      case "clear-keyboard":
        state.keyboard.text = "";
        render();
        break;
      case "copy-result": {
        var kind = el.getAttribute("data-kind");
        var val = kind === "byte"
          ? window.convertArabicByteMapping(state.keyboard.text)
          : window.convertArabicQwertyMapping(state.keyboard.text);
        if (!val) return;
        copyText(val);
        state.keyboard.copied = kind;
        toast("تم نسخ: " + val + " بنجاح");
        render();
        setTimeout(function () {
          if (state.keyboard.copied === kind) {
            state.keyboard.copied = null;
            if (state.tab === "keyboard") render();
          }
        }, 1800);
        break;
      }

      /* الخدمات */
      case "open-service-order":
        state.overlay = "serviceOrder";
        state.overlayPayload = Number(el.getAttribute("data-id"));
        renderOverlay();
        break;

      /* التقييمات */
      case "set-rating":
        state.review.rating = Number(el.getAttribute("data-rating"));
        render();
        break;

      default:
        break;
    }
  });

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)["catch"](function () {});
    } else {
      var ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  /* ============================================================
     الأحداث: الإدخال الحي
     ============================================================ */
  document.addEventListener("input", function (e) {
    if (e.isComposing) return; // لا نعطل الكتابة بالIME
    var t = e.target;
    if (!t.hasAttribute || !t.hasAttribute("data-live")) return;

    if (t.id === "quick-search-input") state.compat.q = t.value;
    else if (t.id === "compat-q") state.compat.q = t.value;
    else if (t.id === "specs-mq") state.specs.mq = t.value;
    else if (t.id === "specs-sq") state.specs.sq = t.value;
    else if (t.id === "imei-input") state.lost.imei = t.value;
    else if (t.id === "invoices-q") state.invoices.q = t.value;
    else if (t.id === "keyboard-input") state.keyboard.text = t.value;
    else if (t.hasAttribute("data-draft")) {
      state.invDraft[t.getAttribute("data-draft")] = t.value;
    } else if (t.hasAttribute("data-line")) {
      var idx = Number(t.getAttribute("data-line"));
      var field = t.getAttribute("data-line-field");
      state.invDraft.lines[idx][field] = field === "name" ? t.value : num(t.value);
    } else if (t.hasAttribute("data-review")) {
      state.review[t.getAttribute("data-review")] = t.value;
      return; // لا حاجة لإعادة البناء لكل حرف في نموذج التقييم
    } else {
      return;
    }
    render();
  });

  /* تغيير القوائم المنسدلة */
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "compat-category") { state.compat.category = t.value; render(); }
    else if (t.id === "compat-brand") { state.compat.brand = t.value; render(); }
    else if (t.id === "restore-file") { handleRestoreFile(t); }
  });

  /* Enter داخل حقل IMEI يشغّل الفحص */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target && e.target.id === "imei-input") {
      e.preventDefault();
      runLostCheck();
    }
    if (e.key === "Escape" && state.overlay) {
      state.overlay = null;
      state.overlayPayload = null;
      renderOverlay();
    }
  });

  /* ============================================================
     الأحداث: النماذج
     ============================================================ */
  document.addEventListener("submit", function (e) {
    var form = e.target;
    var kind = form.getAttribute("data-form");
    if (!kind) return;
    e.preventDefault();

    switch (kind) {
      case "quick-search": {
        var q = state.compat.q.trim();
        if (!q) return;
        if (/^\d{10,17}$/.test(q)) {
          state.tab = "lost";
          render();
          runLostCheck(q);
        } else {
          goto("compatibilities");
        }
        break;
      }

      case "add-compat-form": {
        var sourceModel = val("ac-source");
        var compatibleModel = val("ac-compatible");
        var technicalNotes = val("ac-notes");
        if (!sourceModel.trim() || !compatibleModel.trim() || !technicalNotes.trim()) {
          toast("يرجى ملء اسم الجهاز والبديل والملاحظة الفنية");
          return;
        }
        var newItem = {
          id: DB.nextId("compatibilities"),
          partCategory: val("ac-category"),
          brand: val("ac-brand"),
          sourceModel: sourceModel,
          compatibleModel: compatibleModel,
          compatibilityStatus: val("ac-status"),
          partCode: val("ac-code"),
          technicalNotes: technicalNotes,
          verifiedBy: val("ac-verified") || "فريق المرشد التقني",
          upvotes: 0,
          createdAt: new Date().toISOString()
        };
        DB.data.compatibilities.push(newItem);
        DB.save();
        state.overlay = null;
        toast("تمت إضافة وتوثيق التوافق بنجاح في قاعدة البيانات!");
        render();
        break;
      }

      case "add-spec-form": {
        var name = val("as-name");
        var modelNumbers = val("as-models");
        var chipset = val("as-chipset");
        if (!name.trim() || !modelNumbers.trim() || !chipset.trim()) {
          toast("يرجى ملء اسم الجهاز ورقم الموديل والمعالج");
          return;
        }
        var brandId = val("as-brand");
        var brandObj = window.SUPPORTED_BRANDS.filter(function (b) { return b.id === brandId; })[0];
        var newDev = {
          id: DB.nextId("specs"),
          brand: brandId,
          brandAr: (brandObj ? brandObj.nameAr : brandId),
          name: name,
          modelNumbers: modelNumbers,
          releaseYear: new Date().getFullYear(),
          displaySize: "6.67 بوصة",
          displayType: "AMOLED, 120Hz",
          displayResolution: "1080 × 2400 بكسل",
          chipset: chipset,
          cpuGpu: "ثماني النواة",
          os: "Android 14",
          ramStorage: "8GB RAM | 256GB",
          mainCamera: "50MP رئيسية + 8MP واسعة",
          selfieCamera: "16MP أمامية",
          battery: val("as-battery") || "5000 مللي أمبير",
          charging: "شحن سريع 45W Type-C",
          bodyDimensions: "161 × 75 × 8.1 ملم",
          networkConnectivity: "4G LTE / 5G | Wi-Fi | Bluetooth 5.3 | NFC",
          boardRepairInfo: val("as-board"),
          colors: "أسود، أزرق، فضي",
          estimatedPrice: val("as-price"),
          accentHex: (brandObj ? brandObj.color : accentColor),
          createdAt: new Date().toISOString()
        };
        DB.data.specs.push(newDev);
        DB.save();
        state.overlay = null;
        toast("تمت إضافة مواصفات الجهاز بنجاح!");
        render();
        break;
      }

      case "add-lost-form": {
        var rep = {
          id: DB.nextId("lostDevices"),
          deviceName: val("al-name"),
          model: val("al-model"),
          imei: val("al-imei"),
          serialNumber: val("al-serial"),
          color: val("al-color"),
          conditionDesc: val("al-condition"),
          lostDate: val("al-date"),
          lostLocation: val("al-location"),
          lossReason: val("al-reason"),
          ownerName: val("al-owner"),
          ownerPhone: val("al-phone"),
          ownerAddress: val("al-address"),
          status: "lost",
          createdAt: new Date().toISOString()
        };
        DB.data.lostDevices.push(rep);
        DB.save();
        state.overlay = null;
        toast("تم حفظ وتوثيق بيانات الجهاز (" + rep.deviceName + ") بنجاح في سجل المفقودات!");
        render();
        break;
      }

      case "invoice-form": {
        var d = state.invDraft;
        var validLines = d.lines.filter(function (l) { return String(l.name).trim(); })
          .map(function (l) {
            return {
              name: String(l.name).trim(),
              quantity: Math.max(1, num(l.quantity) || 1),
              unitPrice: Math.max(0, num(l.unitPrice) || 0)
            };
          });
        if (!String(d.customerName).trim()) {
          toast("يرجى إدخال اسم العميل");
          return;
        }
        if (validLines.length === 0) {
          toast("يرجى إضافة منتج أو خدمة واحدة على الأقل في تفاصيل الفاتورة");
          return;
        }

        var totalAmount = Number(validLines.reduce(function (s, it) {
          return s + it.quantity * it.unitPrice;
        }, 0).toFixed(2));
        var paidAmount = Math.min(totalAmount, Math.max(0, num(d.paidAmount)));
        var remainingAmount = Number(Math.max(0, totalAmount - paidAmount).toFixed(2));

        if (state.editingInvoiceId) {
          var ex = findItem("invoices", state.editingInvoiceId);
          if (ex) {
            ex.invoiceType = d.invoiceType;
            ex.paymentTerms = d.paymentTerms;
            ex.customerName = String(d.customerName).trim();
            ex.customerPhone = String(d.customerPhone || "").trim();
            ex.customerAddress = String(d.customerAddress || "").trim();
            ex.guarantor = String(d.guarantor || "").trim();
            ex.guaranteeDoc = String(d.guaranteeDoc || "").trim();
            ex.itemsJson = validLines;
            ex.totalAmount = totalAmount;
            ex.paidAmount = paidAmount;
            ex.remainingAmount = remainingAmount;
            ex.notes = String(d.notes || "").trim();
            DB.save();
            state.overlay = null;
            state.invDraft = null;
            state.editingInvoiceId = null;
            toast("تم تحديث الفاتورة (" + ex.invoiceNumber + ") بنجاح!");
            render();
          }
        } else {
          var seq = 1001 + DB.data.invoices.length + Math.floor(Math.random() * 9);
          var inv = {
            id: DB.nextId("invoices"),
            invoiceNumber: "INV-" + seq,
            invoiceType: d.invoiceType,
            paymentTerms: d.paymentTerms,
            customerName: String(d.customerName).trim(),
            customerPhone: String(d.customerPhone || "").trim(),
            customerAddress: String(d.customerAddress || "").trim(),
            guarantor: String(d.guarantor || "").trim(),
            guaranteeDoc: String(d.guaranteeDoc || "").trim(),
            itemsJson: validLines,
            totalAmount: totalAmount,
            paidAmount: paidAmount,
            remainingAmount: remainingAmount,
            notes: String(d.notes || "").trim(),
            paymentHistoryJson: paidAmount > 0
              ? [{ amount: paidAmount, date: todayStr(), note: "دفعة عند إنشاء الفاتورة" }]
              : [],
            createdAt: new Date().toISOString()
          };
          DB.data.invoices.push(inv);
          DB.save();
          state.overlay = null;
          state.invDraft = null;
          toast("تم حفظ الفاتورة (" + inv.invoiceNumber + ") بنجاح!");
          render();
        }
        break;
      }

      case "pay-form": {
        var payInv = findItem("invoices", state.overlayPayload);
        if (!payInv) return;
        var amt = num(val("pay-amount"));
        if (!amt || amt <= 0) {
          toast("يرجى إدخال مبلغ سداد صحيح أكبر من صفر");
          return;
        }
        var applied = Math.min(payInv.remainingAmount, amt);
        payInv.paidAmount = Number((payInv.paidAmount + applied).toFixed(2));
        payInv.remainingAmount = Number(Math.max(0, payInv.totalAmount - payInv.paidAmount).toFixed(2));
        payInv.paymentHistoryJson = (payInv.paymentHistoryJson || []).concat([{
          amount: applied,
          date: todayStr(),
          note: val("pay-note") || "دفعة سداد مسجلة"
        }]);
        if (payInv.remainingAmount === 0) payInv.paymentTerms = "نقدي";
        DB.save();
        state.overlay = null;
        state.overlayPayload = null;
        toast("تم تسجيل دفعة السداد وتحديث الرصيد المتبقي بنجاح!");
        render();
        break;
      }

      case "order-form": {
        var order = {
          id: DB.nextId("serviceOrders"),
          serviceId: state.overlayPayload,
          serviceTitle: (findItem("services", state.overlayPayload) || {}).title || "خدمة سوفتوير",
          technicianName: val("order-name"),
          phone: val("order-phone"),
          deviceOrSerial: val("order-device"),
          notes: val("order-notes"),
          status: "قيد المراجعة",
          createdAt: new Date().toISOString()
        };
        DB.data.serviceOrders.push(order);
        DB.save();
        state.overlay = null;
        state.overlayPayload = null;
        toast("تم تسجيل طلب الخدمة بنجاح! سيتواصل معك فريق السوفتوير فوراً.");
        render();
        break;
      }

      case "review-form": {
        var r = state.review;
        if (!String(r.name).trim() || !String(r.comment).trim()) {
          toast("يرجى إدخال اسمك ورأيك حول التطبيق");
          return;
        }
        DB.data.reviews.push({
          id: DB.nextId("reviews"),
          reviewerName: String(r.name).trim(),
          shopOrCity: String(r.shop || "").trim(),
          rating: r.rating,
          comment: String(r.comment).trim(),
          createdAt: new Date().toISOString()
        });
        DB.save();
        state.review = { rating: 5, name: "", shop: "", comment: "" };
        toast("شكراً لتقييمك! 🌟 رأيك يساعدنا على تطوير المرشد التقني.");
        render();
        break;
      }
    }
  });

  function val(id) {
    var el = document.getElementById(id);
    return el ? el.value : "";
  }

  /* ============================================================
     النسخ الاحتياطي والاستعادة (JSON)
     ============================================================ */
  function exportBackup() {
    var items = qDescId("invoices");
    if (items.length === 0) {
      toast("لا توجد فواتير أو ديون مسجلة لحفظها حالياً");
      return;
    }
    var payload = {
      app: "TechGuide_AlMurshid",
      exportedAt: new Date().toISOString(),
      invoiceCount: items.length,
      invoices: items
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "TechGuide_Backups_" + todayStr() + ".json";
    a.click();
    URL.revokeObjectURL(url);
    toast("تم إنشاء وتنزيل ملف النسخة الاحتياطية (.json) بنجاح!");
  }

  function handleRestoreFile(input) {
    var file = input.files && input.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var json = JSON.parse(String(reader.result));
        var list = Array.isArray(json) ? json : (Array.isArray(json && json.invoices) ? json.invoices : null);
        if (!list || list.length === 0) {
          toast("الملف المختار لا يحتوي على فواتير صالحة لتطبيق المرشد التقني");
          return;
        }
        state.restoreBackup = { fileName: file.name, invoices: list };
        renderOverlay();
      } catch (err) {
        toast("صيغة ملف النسخ الاحتياطي غير صالحة");
      }
    };
    reader.readAsText(file);
  }

  function executeRestore(mode) {
    var b = state.restoreBackup;
    if (!b) return;

    if (mode === "replace") {
      DB.data.invoices = [];
    }
    var existingNums = {};
    DB.data.invoices.forEach(function (inv) { existingNums[inv.invoiceNumber] = true; });

    var insertedCount = 0;
    b.invoices.forEach(function (raw, i) {
      if (!raw || !raw.customerName) return;
      var invNum = String(raw.invoiceNumber || ("INV-" + String(Date.now()).slice(-4) + "-" + i));
      if (mode === "merge" && existingNums[invNum]) return;

      var rawItems = Array.isArray(raw.itemsJson)
        ? raw.itemsJson.map(function (it) {
            return {
              name: String((it && it.name) || "بند"),
              quantity: Math.max(1, num(it && it.quantity) || 1),
              unitPrice: Math.max(0, num(it && it.unitPrice) || 0)
            };
          })
        : [{ name: "بند مسترجع", quantity: 1, unitPrice: num(raw.totalAmount) }];

      var total = num(raw.totalAmount) || rawItems.reduce(function (acc, it) {
        return acc + it.quantity * it.unitPrice;
      }, 0);
      var paid = Math.min(total, Math.max(0, num(raw.paidAmount)));
      var remaining = Math.max(0, Number((total - paid).toFixed(2)));

      DB.data.invoices.push({
        id: DB.nextId("invoices"),
        invoiceNumber: invNum,
        invoiceType: String(raw.invoiceType || "فاتورة صيانة"),
        paymentTerms: String(raw.paymentTerms || (remaining > 0 ? "دين" : "نقدي")),
        customerName: String(raw.customerName),
        customerPhone: String(raw.customerPhone || ""),
        customerAddress: String(raw.customerAddress || ""),
        guarantor: String(raw.guarantor || ""),
        guaranteeDoc: String(raw.guaranteeDoc || ""),
        itemsJson: rawItems,
        totalAmount: total,
        paidAmount: paid,
        remainingAmount: remaining,
        notes: String(raw.notes || ""),
        paymentHistoryJson: Array.isArray(raw.paymentHistoryJson) ? raw.paymentHistoryJson : [],
        createdAt: raw.createdAt || new Date().toISOString()
      });
      insertedCount++;
    });

    DB.save();
    state.overlay = null;
    state.restoreBackup = null;
    toast(mode === "replace"
      ? "تم استبدال واسترجاع (" + insertedCount + ") فاتورة بنجاح!"
      : "تم دمج وإضافة (" + insertedCount + ") فاتورة جديدة بنجاح!");
    render();
  }

  /* ============================================================
     التشغيل
     ============================================================ */
  loadPrefs();
  DB.load();
  render();

  // تدوير البانر التلقائي (نفس توقيت المشروع الأصلي: 5.5 ثانية)
  setInterval(function () {
    if (state.tab === "home" && !state.overlay && !document.hidden) {
      state.bannerIndex = (state.bannerIndex + 1) % BANNERS.length;
      render();
    }
  }, 5500);
})();
