/* ============================================================
   المرشد التقني — قاعدة البيانات والثوابت (نسخة HTML/CSS/JS)
   المحتوى مستخرج بالكامل من المشروع الأصلي (Next.js + PostgreSQL)
   ويُحفظ الآن محلياً في المتصفح عبر LocalStorage.
   ============================================================ */

/* ---------- الشركات المدعومة ---------- */
window.SUPPORTED_BRANDS = [
  { id: "Samsung", name: "Samsung", nameAr: "سامسونج", shortCode: "SAM", color: "#1428A0" },
  { id: "Apple", name: "Apple", nameAr: "آبل", shortCode: "IOS", color: "#334155" },
  { id: "Xiaomi", name: "Xiaomi", nameAr: "شاومي", shortCode: "MI", color: "#FF6900" },
  { id: "Redmi", name: "Redmi", nameAr: "ريدمي", shortCode: "RDM", color: "#EA580C" },
  { id: "POCO", name: "POCO", nameAr: "بوكو", shortCode: "POCO", color: "#CA8A04" },
  { id: "Infinix", name: "Infinix", nameAr: "إنفينيكس", shortCode: "INF", color: "#16A34A" },
  { id: "Tecno", name: "Tecno", nameAr: "تكنو", shortCode: "TCN", color: "#2563EB" },
  { id: "Realme", name: "Realme", nameAr: "ريلمي", shortCode: "RLM", color: "#D97706" },
  { id: "Oppo", name: "Oppo", nameAr: "أوبو", shortCode: "OPPO", color: "#059669" },
  { id: "Vivo", name: "Vivo", nameAr: "فيفو", shortCode: "VIVO", color: "#4F46E5" },
  { id: "Honor", name: "Honor", nameAr: "هونر", shortCode: "HNR", color: "#0891B2" },
  { id: "Huawei", name: "Huawei", nameAr: "هواوي", shortCode: "HUA", color: "#DC2626" },
  { id: "Google", name: "Google Pixel", nameAr: "جوجل بيكسل", shortCode: "PXL", color: "#4285F4" },
  { id: "OnePlus", name: "OnePlus", nameAr: "ون بلس", shortCode: "1+", color: "#E11D48" },
  { id: "Nokia", name: "Nokia", nameAr: "نوكيا", shortCode: "NOK", color: "#1D4ED8" },
  { id: "Motorola", name: "Motorola", nameAr: "موتورولا", shortCode: "MOTO", color: "#0284C7" },
  { id: "Itel", name: "Itel", nameAr: "أيتل", shortCode: "ITEL", color: "#E11D48" },
  { id: "Sony", name: "Sony", nameAr: "سوني", shortCode: "SONY", color: "#475569" },
  { id: "Lenovo", name: "Lenovo", nameAr: "لينوفو", shortCode: "LEN", color: "#DC2626" },
  { id: "Asus", name: "Asus", nameAr: "أسوس", shortCode: "ASUS", color: "#1E40AF" },
  { id: "ZTE", name: "ZTE", nameAr: "زد تي إي", shortCode: "ZTE", color: "#0369A1" },
  { id: "TCL", name: "TCL", nameAr: "تي سي إل", shortCode: "TCL", color: "#B91C1C" },
  { id: "Blackview", name: "Blackview", nameAr: "بلاك فيو", shortCode: "BV", color: "#374151" },
  { id: "Meizu", name: "Meizu", nameAr: "ميزو", shortCode: "MZU", color: "#0EA5E9" },
  { id: "Alcatel", name: "Alcatel", nameAr: "ألكاتيل", shortCode: "ALC", color: "#0284C7" },
  { id: "HTC", name: "HTC", nameAr: "إتش تي سي", shortCode: "HTC", color: "#65A30D" },
  { id: "LG", name: "LG", nameAr: "إل جي", shortCode: "LG", color: "#BE123C" },
  { id: "Lava", name: "Lava", nameAr: "لافا", shortCode: "LAVA", color: "#EA580C" },
  { id: "Microsoft", name: "Microsoft", nameAr: "مايكروسوفت", shortCode: "MS", color: "#0284C7" },
  { id: "Acer", name: "Acer", nameAr: "أيسر", shortCode: "ACER", color: "#15803D" },
  { id: "Fly", name: "Fly", nameAr: "فلاي", shortCode: "FLY", color: "#7C3AED" },
  { id: "Allcall", name: "Allcall", nameAr: "أول كول", shortCode: "ALL", color: "#4338CA" },
  { id: "OneClick", name: "OneClick", nameAr: "ون كليك", shortCode: "1CLK", color: "#D97706" }
];

/* ---------- أنواع قطع الغيار ---------- */
window.PART_CATEGORIES = [
  "شاشة",
  "باغة / حماية شاشة",
  "بطارية",
  "فلاتة شحن",
  "مدخل شحن",
  "آيسي شحن",
  "آيسي باور",
  "آيسي صوت",
  "آيسي واي فاي",
  "فلاتة رئيسية",
  "فلاتة شاشة",
  "فلاتة باور",
  "فلاتة أزرار الصوت",
  "كاميرا خلفية",
  "كاميرا أمامية",
  "عدسات الكاميرا",
  "سماعة خارجية",
  "سماعة المكالمات",
  "ميكروفون",
  "هيكل / فريم / ظهر",
  "بيت الشريحة",
  "بصمة",
  "رجاج"
];

/* ---------- ألوان التطبيق (الثيمات) ---------- */
window.THEME_ACCENTS = [
  { id: "amber", name: "البرتقالي التقني (الأصلي)", hex: "#F48907" },
  { id: "blue", name: "الأزرق الملكي", hex: "#2563EB" },
  { id: "emerald", name: "الأخضر الزمردي", hex: "#10B981" },
  { id: "cyan", name: "السماوي الرقمي", hex: "#0891B2" },
  { id: "rose", name: "الياقوتي الحديث", hex: "#E11D48" }
];

/* ---------- الروابط الرسمية ---------- */
window.OFFICIAL_LINKS = {
  whatsappPhone: "218926677853",
  whatsappSupport:
    "https://wa.me/218926677853?text=" +
    encodeURIComponent("السلام عليكم، أحتاج إلى الدعم الفني والاستفسار بخصوص تطبيق المرشد التقني."),
  whatsappAds:
    "https://wa.me/218926677853?text=" +
    encodeURIComponent("السلام عليكم، أرغب في الاستفسار عن المساحة الإعلانية في تطبيق المرشد التقني."),
  telegramChannel: "https://t.me/almurshid_tech",
  facebookPage: "https://www.facebook.com/share/1Az9MHuACm/?mibextid=wwXIfr"
};

/* ============================================================
   محول الكيبورد — خرائط التحويل ودوال التحليل التقني
   ============================================================ */
window.ARABIC_TO_QWERTY_MAP = {
  "ض": "q", "ص": "w", "ث": "e", "ق": "r", "ف": "t", "غ": "y", "ع": "u", "ه": "i",
  "خ": "o", "ح": "p", "ج": "[", "د": "]", "ش": "a", "س": "s", "ي": "d", "ب": "f",
  "ل": "g", "ا": "h", "ت": "j", "ن": "k", "م": "l", "ك": ";", "ط": "'", "ئ": "z",
  "ء": "x", "ؤ": "c", "ر": "v", "ى": "n", "ة": "m", "و": ",", "ز": ".", "ظ": "/",
  "ذ": "`", "َ": "Q", "ً": "W", "ُ": "E", "ٌ": "R", "إ": "Y", "‘": "U", "÷": "I",
  "×": "O", "؛": "P", "ِ": "A", "ٍ": "S", "أ": "H", "ـ": "J", "،": "K", "ْ": "X",
  "آ": "N", "؟": "?"
};

/**
 * التحويل الدقيق لبايت Gatekeeper (UTF-16 Low-Byte Mapping) — code & 0xFF
 * عندما تحتوي كلمة سر قفل شاشة أندرويد على حروف عربية (U+0600..U+06FF)،
 * يقتصر النظام على البايت السفلي من كل حرف.
 * مثال: "سديل" -> "3/JD"
 */
window.convertArabicByteMapping = function (input) {
  if (!input) return "";
  var out = "";
  for (var i = 0; i < input.length; i++) {
    var code = input.charCodeAt(i);
    if (code >= 0x0600 && code < 0x0700) {
      out += String.fromCharCode(code & 0xff);
    } else {
      out += input[i];
    }
  }
  return out;
};

/**
 * التحويل حسب مواضع مفاتيح الكيبورد الفيزيائي QWERTY
 * مثال: "سديل" -> "s]dg"
 */
window.convertArabicQwertyMapping = function (input) {
  if (!input) return "";
  var out = "";
  var MAP = window.ARABIC_TO_QWERTY_MAP;
  for (var i = 0; i < input.length; i++) {
    var twoChar = input.slice(i, i + 2);
    if (twoChar === "لا") { out += "b"; i++; continue; }
    if (twoChar === "لإ") { out += "T"; i++; continue; }
    if (twoChar === "لأ") { out += "G"; i++; continue; }
    if (twoChar === "لآ") { out += "B"; i++; continue; }
    var ch = input[i];
    out += MAP[ch] !== undefined ? MAP[ch] : ch;
  }
  return out;
};

/**
 * التحليل التقني حرفاً بحرف: الترميز Unicode، البايت السفلي، والنتيجة المقابلة.
 */
window.analyzeArabicPasswordChars = function (input) {
  var steps = [];
  var MAP = window.ARABIC_TO_QWERTY_MAP;
  for (var i = 0; i < input.length; i++) {
    var ch = input[i];
    var code = input.charCodeAt(i);
    var lowByte = code & 0xff;
    var isArabicRange = code >= 0x0600 && code < 0x0700;
    var mappedByteChar = isArabicRange ? String.fromCharCode(lowByte) : ch;
    steps.push({
      char: ch === " " ? "مسافة" : ch,
      unicodeHex: "U+" + code.toString(16).toUpperCase().padStart(4, "0"),
      lowByteHex: "0x" + lowByte.toString(16).toUpperCase().padStart(2, "0"),
      mappedByteChar: mappedByteChar === " " ? "␣" : mappedByteChar,
      mappedQwertyChar: MAP[ch] !== undefined ? MAP[ch] : ch
    });
  }
  return steps;
};

/* ============================================================
   البيانات الأولية (Seed) — محتوى المشروع الكامل
   ============================================================ */
window.SEED_DATA = {

  /* ---------- 1) التوافقات: بدائل القطع والآيسيهات (18 توافق) ---------- */
  compatibilities: [
    {
      partCategory: "شاشة",
      brand: "Samsung",
      sourceModel: "Samsung Galaxy A15 4G (SM-A155F)",
      compatibleModel: "Samsung Galaxy A15 5G (SM-A156B) / Galaxy M15 5G (بدون فريم)",
      compatibilityStatus: "partial",
      partCode: "GH82-33312A",
      technicalNotes: "الشاشة نفسها (OLED 90Hz) تركب بدون فريم وتعمل بكفاءة، أما مع الفريم فيوجد اختلاف بسيط في أماكن مسامير البوردة وأنتينا الـ 5G.",
      verifiedBy: "فريق المرشد التقني",
      upvotes: 64
    },
    {
      partCategory: "شاشة",
      brand: "Samsung",
      sourceModel: "Samsung Galaxy A12 (SM-A125F)",
      compatibleModel: "Galaxy A02 / Galaxy M12 / Galaxy A32 5G (SM-A326B)",
      compatibilityStatus: "full",
      partCode: "GH81-20130A",
      technicalNotes: "توافق كلي في الشاشة بدون فريم مع مراعاة فرز بوردة M01/M02 لبعض الإصدارات؛ تأكد من فيرجن الفلاتة قبل التقفيل النهائي.",
      verifiedBy: "م. عبدالرحمن - ورشة النخبة",
      upvotes: 92
    },
    {
      partCategory: "باغة / حماية شاشة",
      brand: "Apple",
      sourceModel: "iPhone 13 / iPhone 13 Pro",
      compatibleModel: "iPhone 14 (6.1 بوصة) / iPhone 16e",
      compatibilityStatus: "full",
      partCode: "GL-IP13-61",
      technicalNotes: "الاسكرينة والباغة الأمامية متطابقة تماماً من حيث الأبعاد (6.1 إنش) وموضع سماعة المكالمات العلوية وفتحة السنسور.",
      verifiedBy: "فريق المرشد التقني",
      upvotes: 78
    },
    {
      partCategory: "بطارية",
      brand: "Xiaomi",
      sourceModel: "Redmi Note 11 4G / Redmi Note 11S",
      compatibleModel: "POCO M4 Pro 4G / Redmi Note 12S",
      compatibilityStatus: "full",
      partCode: "BN5D (5000mAh)",
      technicalNotes: "نفس موديل البطارية الأصلي BN5D وبنفس موقع كونكتر الفلاتة وقدرة الشحن السريع 33W دون أي رسالة خطأ.",
      verifiedBy: "فريق المرشد التقني",
      upvotes: 85
    },
    {
      partCategory: "آيسي شحن",
      brand: "Samsung",
      sourceModel: "Samsung Galaxy A50 / A51 / A70",
      compatibleModel: "Galaxy A21s / M31 / M21 / A31",
      compatibilityStatus: "full",
      partCode: "S2MU106X01",
      technicalNotes: "آيسي الشحن والباور الفرعي S2MU106X01 متطابق تماماً في توزيع الأرجل والجهود ويعالج عطل مثلث الحرارة والشحن الوهمي.",
      verifiedBy: "م. سالم الورفلي",
      upvotes: 110
    },
    {
      partCategory: "آيسي باور",
      brand: "Xiaomi",
      sourceModel: "Redmi Note 10 Pro / POCO X3 NFC",
      compatibleModel: "Samsung Galaxy A52 / A72 / Realme 8 Pro",
      compatibilityStatus: "full",
      partCode: "Qualcomm PM7150A / PM7250B",
      technicalNotes: "تأكد من تطابق الرقم الفرعي (002 أو 000) أسفل كود PM7250B قبل التركيب لتفادي فقدان إقلاع الشبكة.",
      verifiedBy: "فريق المرشد التقني",
      upvotes: 73
    },
    {
      partCategory: "شاشة",
      brand: "Infinix",
      sourceModel: "Infinix Hot 30i (X669)",
      compatibleModel: "Tecno Spark 10 / Spark 10C (KI5k) / Itel S23",
      compatibilityStatus: "full",
      partCode: "TXD-656-HD",
      technicalNotes: "تطابق تام 100% في الفلاتة، الإضاءة، التاتش، والأبعاد الخارجية (منصة Transsion المشتركة).",
      verifiedBy: "مركز التقنية الحديثة",
      upvotes: 68
    },
    {
      partCategory: "شاشة",
      brand: "Infinix",
      sourceModel: "Infinix Hot 40 / Hot 40 Pro",
      compatibleModel: "Tecno Spark 20 Pro / Infinix Note 30 (6.78 بوصة IPS)",
      compatibilityStatus: "full",
      partCode: "TR-678-FHD-120",
      technicalNotes: "توافق كلي في شاشات 6.78 بوصة IPS بتردد 120Hz بين أجهزة Hot 40 Pro و Spark 20 Pro و Note 30 4G.",
      verifiedBy: "فريق المرشد التقني",
      upvotes: 59
    },
    {
      partCategory: "فلاتة شحن",
      brand: "Samsung",
      sourceModel: "Samsung Galaxy A34 5G (SM-A346E)",
      compatibleModel: "Samsung Galaxy A54 5G (SM-A546E)",
      compatibilityStatus: "incompatible",
      partCode: "SUB-A346 vs SUB-A546",
      technicalNotes: "تنبيه فني هام: رغم تشابه الشكل، فلاتة شحن A34 تختلف عن A54 في عدد خطوط كونكتر الفلاتة الرئيسية وموضع قارئ البصمة الضوئي.",
      verifiedBy: "فريق المرشد التقني",
      upvotes: 95
    },
    {
      partCategory: "مدخل شحن",
      brand: "Samsung",
      sourceModel: "Samsung Galaxy A13 / A14 / A23 / A04s",
      compatibleModel: "Galaxy M13 / A05s / A15 (سوكت Type-C 16-Pin)",
      compatibilityStatus: "full",
      partCode: "TYPEC-16P-SAM",
      technicalNotes: "سوكت الشحن المعدني Type-C ذو الـ 16 رجل متطابق بالكامل ويدعم نقل البيانات والشحن السريع 25W.",
      verifiedBy: "ورشة المدار للصيانة",
      upvotes: 82
    },
    {
      partCategory: "بطارية",
      brand: "Infinix",
      sourceModel: "Infinix Smart 7 / Smart 8",
      compatibleModel: "Tecno Pop 7 / Pop 8 / Spark Go 2023 / Spark Go 2024",
      compatibilityStatus: "full",
      partCode: "BL-49NX (5000mAh)",
      technicalNotes: "البطارية BL-49NX تركب بشكل مباشر وتعمل بكامل السعة على كافة هذه الموديلات من إنفينيكس وتكنو وأيتل.",
      verifiedBy: "فريق المرشد التقني",
      upvotes: 51
    },
    {
      partCategory: "بصمة",
      brand: "Xiaomi",
      sourceModel: "Redmi Note 11 / Note 11S",
      compatibleModel: "Redmi Note 12 4G / POCO M4 Pro",
      compatibilityStatus: "partial",
      partCode: "FP-RN11-SIDE",
      technicalNotes: "فلاتة البصمة الجانبية تعمل كزر باور وبصمة على Note 12 4G لكن يختلف لون الإطار الخارجي وميله بشكل طفيف.",
      verifiedBy: "م. معاذ الترهوني",
      upvotes: 43
    },
    {
      partCategory: "آيسي شحن",
      brand: "Infinix",
      sourceModel: "Infinix Hot 10 / Hot 11 / Tecno Spark 7",
      compatibleModel: "Redmi 9A / 9C / Realme C11 / C21Y",
      compatibilityStatus: "full",
      partCode: "BQ25601 / SGM41511",
      technicalNotes: "آيسي الشحن السداسي 24 رجل SGM41511 هو البديل المباشر والأكثر استقراراً لآيسي BQ25601 في أغلب أجهزة معالجات MediaTek.",
      verifiedBy: "فريق المرشد التقني",
      upvotes: 104
    },
    {
      partCategory: "كاميرا خلفية",
      brand: "Apple",
      sourceModel: "iPhone 12 (6.1)",
      compatibleModel: "iPhone 12 Pro (6.1)",
      compatibilityStatus: "incompatible",
      partCode: "CAM-IP12",
      technicalNotes: "غير متوافقة؛ كاميرا 12 Pro ثلاثية مع حساس LiDAR وكونكتر مختلف تماماً، كما تظهر رسالة Unknown Part إذا استبدلت بغير أصلية بدون نقل الفلاتة.",
      verifiedBy: "فريق المرشد التقني",
      upvotes: 49
    },
    {
      partCategory: "سماعة خارجية",
      brand: "Realme",
      sourceModel: "Realme C55 / Realme C53",
      compatibleModel: "Oppo A58 4G / Oppo A78 / Realme 11 4G",
      compatibilityStatus: "full",
      partCode: "SPK-BOX-1511",
      technicalNotes: "جرس الصوت السفلي داخل الشاسيه متطابق، ويمكن نقل كبسولة الجرس الداخلية مباشرة مع الحفاظ على نقاء الصوت.",
      verifiedBy: "مركز السرايا التقني",
      upvotes: 37
    },
    {
      partCategory: "بيت الشريحة",
      brand: "Samsung",
      sourceModel: "Samsung Galaxy A54 5G",
      compatibleModel: "Samsung Galaxy A34 5G",
      compatibilityStatus: "incompatible",
      partCode: "SIM-A546",
      technicalNotes: "درج الشريحة في A54 علوي بعرض مختلف بمقدار 0.8 ملم عن A34 ولا يغلق بإحكام مع فريم الجهاز.",
      verifiedBy: "فريق المرشد التقني",
      upvotes: 33
    },
    {
      partCategory: "شاشة",
      brand: "Realme",
      sourceModel: "Realme C30 / C33 / Narzo 50i Prime",
      compatibleModel: "Realme C30s (الإصدار الحديث)",
      compatibilityStatus: "partial",
      partCode: "RMX3581-LCD",
      technicalNotes: "شاشة C30 تركب على C33 بشكل كامل، لكن في C30s تأكد من رقم المعالج (Unisoc SC9863A) لأن بعض الدفعات تحتاج تفليش ملف شاشة لتعمل اللمس.",
      verifiedBy: "فريق المرشد التقني",
      upvotes: 46
    },
    {
      partCategory: "فلاتة رئيسية",
      brand: "Xiaomi",
      sourceModel: "Redmi Note 10 4G",
      compatibleModel: "Redmi Note 10S",
      compatibilityStatus: "full",
      partCode: "M2101K7A-MAIN-FPC",
      technicalNotes: "الفلاتة الموصلة بين البوردة العلوية وبوردة الشحن متطابقة تماماً (78 خط) وتحل مشكلة فقدان الشحن السريع والمايك السفلي.",
      verifiedBy: "ورشة الدقة",
      upvotes: 62
    }
  ],

  /* ---------- 2) مواصفات الأجهزة (10 أجهزة) ---------- */
  specs: [
    {
      brand: "Samsung",
      brandAr: "سامسونج",
      name: "Samsung Galaxy S24 Ultra",
      modelNumbers: "SM-S928B, SM-S928B/DS, SM-S928U",
      releaseYear: 2024,
      displaySize: "6.8 بوصة",
      displayType: "Dynamic LTPO AMOLED 2X, 120Hz, HDR10+, 2600 nits",
      displayResolution: "1440 × 3120 بكسل | حماية Corning Gorilla Armor",
      chipset: "Qualcomm SM8650-AC Snapdragon 8 Gen 3 (4 nm)",
      cpuGpu: "ثماني النواة حتى 3.39GHz | معالج رسوميات Adreno 750",
      os: "Android 14 قابل للتحديث إلى Android 15 مع One UI 6.1",
      ramStorage: "12GB LPDDR5X | تخزين 256GB / 512GB / 1TB UFS 4.0",
      mainCamera: "رباعية: 200MP رئيسية OIS + 50MP بيريسكوب 5x + 10MP تقريب 3x + 12MP واسعة",
      selfieCamera: "12MP بفتحة f/2.2 مع تركيز تلقائي Dual Pixel PDAF",
      battery: "5000 مللي أمبير (موديل البطارية: EB-BS928ABY)",
      charging: "شحن سلكي سريع 45W PD3.0 + لاسلكي 15W + عكسي 4.5W",
      bodyDimensions: "162.3 × 79.0 × 8.6 ملم | الوزن: 232 جرام | إطار تيتانيوم IP68",
      networkConnectivity: "2G / 3G / 4G LTE / 5G | Wi-Fi 7 | Bluetooth 5.3 | NFC | UWB | USB-C 3.2",
      boardRepairInfo: "آيسي الباور الرئيسي: PM8550 | آيسي الشحن: MAX77779 / S2MU107X | بوردة شحن سفلية منفصلة مع قارئ SIM مزدوج | بصمة Ultrasonic مدمجة بالشاشة",
      colors: "تيتانيوم أسود، تيتانيوم رمادي، تيتانيوم بنفسجي، تيتانيوم أصفر",
      estimatedPrice: "5,650 د.ل / $1,120",
      accentHex: "#F48907"
    },
    {
      brand: "Apple",
      brandAr: "آبل",
      name: "iPhone 15 Pro Max",
      modelNumbers: "A3106, A2849, A3105, A3108",
      releaseYear: 2023,
      displaySize: "6.7 بوصة",
      displayType: "LTPO Super Retina XDR OLED, 120Hz ProMotion, 2000 nits",
      displayResolution: "1290 × 2796 بكسل | طبقة Ceramic Shield",
      chipset: "Apple A17 Pro (تكنولوجيا 3 نانومتر)",
      cpuGpu: "سداسي النواة 3.78GHz | معالج Apple GPU سداسي الأنوية",
      os: "iOS 17 قابل للتحديث إلى iOS 18",
      ramStorage: "8GB RAM | تخزين 256GB / 512GB / 1TB NVMe",
      mainCamera: "ثلاثية: 48MP رئيسية Sensor-shift OIS + 12MP بيريسكوب 5x + 12MP واسعة + LiDAR",
      selfieCamera: "12MP بفتحة f/1.9 مع حساس SL 3D لبصمة الوجه Face ID",
      battery: "4441 مللي أمبير (موديل البطارية: A3090)",
      charging: "مدخل USB Type-C 3.2 Gen 2 شحن سريع PD2.0 + MagSafe 15W",
      bodyDimensions: "159.9 × 76.7 × 8.3 ملم | الوزن: 221 جرام | هيكل تيتانيوم درجة 5",
      networkConnectivity: "2G / 3G / 4G / 5G | Wi-Fi 6E | Bluetooth 5.3 | NFC | eSIM + Nano-SIM",
      boardRepairInfo: "بوردة ساندوتش (طبقتين) | آيسي شحن USB-C: SN2012027 (CD3217 بديل محدث) | الظهر الزجاجي ينفك بشكل مستقل عن الشاشة في هذا الجيل لتسهيل الصيانة!",
      colors: "تيتانيوم طبيعي، تيتانيوم أزرق، تيتانيوم أبيض، تيتانيوم أسود",
      estimatedPrice: "5,900 د.ل / $1,199",
      accentHex: "#3B82F6"
    },
    {
      brand: "Samsung",
      brandAr: "سامسونج",
      name: "Samsung Galaxy A55 5G",
      modelNumbers: "SM-A556E, SM-A556B, SM-A556E/DS",
      releaseYear: 2024,
      displaySize: "6.6 بوصة",
      displayType: "Super AMOLED, 120Hz, HDR10+, 1000 nits",
      displayResolution: "1080 × 2340 بكسل | حماية Gorilla Glass Victus+",
      chipset: "Samsung Exynos 1480 (4 nm)",
      cpuGpu: "ثماني النواة | معالج رسوميات Xclipse 530 (معمارية AMD)",
      os: "Android 14 مع واجهة One UI 6.1",
      ramStorage: "8GB / 12GB RAM | تخزين 128GB / 256GB UFS 3.1 + منفذ MicroSD",
      mainCamera: "ثلاثية: 50MP رئيسية OIS + 12MP واسعة + 5MP ماكرو",
      selfieCamera: "32MP بفتحة عدسة f/2.2 وتصوير 4K",
      battery: "5000 مللي أمبير (موديل البطارية: EB-BA556ABY)",
      charging: "شحن سريع 25W عبر منفذ USB Type-C 2.0",
      bodyDimensions: "161.1 × 77.4 × 8.2 ملم | الوزن: 213 جرام | إطار ألمنيوم IP67",
      networkConnectivity: "2G / 3G / 4G / 5G | Wi-Fi 6 | Bluetooth 5.3 | NFC | eSIM",
      boardRepairInfo: "آيسي الباور: S2MPU15 | آيسي الشحن: S2MU106X | انتبه عند فك الظهر الزجاجي لمسار فلاتة الـ NFC العلوية وفلاتة الشحن العريضة.",
      colors: "كحلي داكن، أزرق ثلجي، بنفسجي فاتح، أصفر ليموني",
      estimatedPrice: "1,780 د.ل / $360",
      accentHex: "#0EA5E9"
    },
    {
      brand: "Samsung",
      brandAr: "سامسونج",
      name: "Samsung Galaxy A15 4G",
      modelNumbers: "SM-A155F, SM-A155F/DSN, SM-A155M",
      releaseYear: 2023,
      displaySize: "6.5 بوصة",
      displayType: "Super AMOLED, 90Hz, 800 nits",
      displayResolution: "1080 × 2340 بكسل (~396 ppi)",
      chipset: "MediaTek Helio G99 (6 nm)",
      cpuGpu: "ثماني النواة 2.2GHz | Mali-G57 MC2",
      os: "Android 14 مع One UI 6",
      ramStorage: "4GB / 6GB / 8GB RAM | 128GB / 256GB",
      mainCamera: "ثلاثية: 50MP رئيسية + 5MP واسعة + 2MP ماكرو",
      selfieCamera: "13MP بفتحة f/2.0",
      battery: "5000 مللي أمبير (EB-BA156ABY)",
      charging: "شحن سريع 25W Type-C",
      bodyDimensions: "160.1 × 76.8 × 8.4 ملم | 200 جرام",
      networkConnectivity: "2G / 3G / 4G LTE | Wi-Fi ac | Bluetooth 5.3 | منفذ 3.5 ملم",
      boardRepairInfo: "آيسي الباور: MT6358VW / MT6366 | آيسي الشحن: SGM41513 | البصمة مدمجة بزر الباور الجانبي وموصولة بكونكتر كبس على البوردة العلوية.",
      colors: "أسود مزرق، أزرق فاتح، أصفر",
      estimatedPrice: "780 د.ل / $155",
      accentHex: "#6366F1"
    },
    {
      brand: "Xiaomi",
      brandAr: "شاومي / ريدمي",
      name: "Redmi Note 13 Pro 5G",
      modelNumbers: "2312DRA50G, 2312DRA50I, 2312DRA50C",
      releaseYear: 2024,
      displaySize: "6.67 بوصة",
      displayType: "AMOLED, 68B colors, 120Hz, Dolby Vision, 1800 nits",
      displayResolution: "1220 × 2712 بكسل (1.5K) | Gorilla Glass Victus",
      chipset: "Qualcomm SM7435-AB Snapdragon 7s Gen 2 (4 nm)",
      cpuGpu: "ثماني النواة 2.4GHz | Adreno 710",
      os: "Android 13 / HyperOS",
      ramStorage: "8GB / 12GB RAM | 256GB / 512GB UFS 2.2",
      mainCamera: "ثلاثية: 200MP رئيسية OIS + 8MP واسعة + 2MP ماكرو",
      selfieCamera: "16MP بفتحة f/2.4",
      battery: "5100 مللي أمبير (موديل البطارية: BM5V)",
      charging: "شحن توربو سريع 67W PD3.0",
      bodyDimensions: "161.2 × 74.2 × 8.0 ملم | 187 جرام | مقاومة رذاذ IP54",
      networkConnectivity: "2G / 3G / 4G / 5G | Wi-Fi ac | Bluetooth 5.2 | IR Blaster | 3.5mm",
      boardRepairInfo: "آيسي الباور: PM7250B / PM6450 | آيسي الشحن السريع: SC8551A | متوافق في الشاشة والبطارية مع POCO X6 5G العادي!",
      colors: "أسود منتصف الليل، بنفسجي أورورا، أزرق محيطي",
      estimatedPrice: "1,490 د.ل / $295",
      accentHex: "#F97316"
    },
    {
      brand: "Infinix",
      brandAr: "إنفينيكس",
      name: "Infinix Note 40 Pro 4G",
      modelNumbers: "X6850",
      releaseYear: 2024,
      displaySize: "6.78 بوصة منحنية",
      displayType: "AMOLED منحني, 1B colors, 120Hz, 1300 nits",
      displayResolution: "1080 × 2436 بكسل | Gorilla Glass",
      chipset: "MediaTek Helio G99 Ultimate (6 nm)",
      cpuGpu: "ثماني النواة | Mali-G57 MC2",
      os: "Android 14 مع واجهة XOS 14",
      ramStorage: "8GB / 12GB RAM | 256GB UFS 2.2",
      mainCamera: "ثلاثية: 108MP رئيسية OIS + 2MP + 2MP",
      selfieCamera: "32MP بفتحة f/2.2 مع فلاش أمامي مزدوج",
      battery: "5000 مللي أمبير (موديل BL-49LX)",
      charging: "شحن فائق 70W سلكي + شحن لاسلكي مغناطيسي MagCharge 20W",
      bodyDimensions: "164.4 × 74.6 × 7.8 ملم | 190 جرام | IP54",
      networkConnectivity: "2G / 3G / 4G LTE | Wi-Fi ac | NFC | راديو FM | سماعات JBL ستيريو",
      boardRepairInfo: "شريحة إدارة الشحن المخصصة Cheetah X1 + آيسي الباور MT6366 | انتبه لفلاتة الشحن المغناطيسي الملصقة بالغطاء الخلفي عند التسخين.",
      colors: "أخضر عتيق، ذهبي تيتان",
      estimatedPrice: "1,250 د.ل / $245",
      accentHex: "#10B981"
    },
    {
      brand: "Tecno",
      brandAr: "تكنو",
      name: "Tecno Camon 30 Premier 5G",
      modelNumbers: "CL9",
      releaseYear: 2024,
      displaySize: "6.77 بوصة",
      displayType: "LTPO AMOLED, 120Hz, 1400 nits",
      displayResolution: "1264 × 2780 بكسل | Gorilla Glass 5",
      chipset: "MediaTek Dimensity 8200 Ultimate (4 nm)",
      cpuGpu: "ثماني النواة 3.1GHz | Mali-G610 MC6",
      os: "Android 14 مع واجهة HIOS 14",
      ramStorage: "12GB RAM | 512GB UFS 3.1",
      mainCamera: "ثلاثية 50MP رئيسية OIS + 50MP بيريسكوب 3x + 50MP واسعة",
      selfieCamera: "50MP مع تركيز تلقائي للعين AF",
      battery: "5000 مللي أمبير (BL-49TX)",
      charging: "شحن فائق 70W Type-C",
      bodyDimensions: "162.7 × 76.2 × 7.9 ملم | 210 جرام | ظهر جلد نباتي",
      networkConnectivity: "2G / 3G / 4G / 5G | Wi-Fi 6 | Bluetooth 5.3 | IR Blaster | NFC",
      boardRepairInfo: "آيسي الباور: MT6368 + MT6319 | معالج تصوير مستقل Sony CXD5622GG بجانب الكاميرات الخلفية.",
      colors: "رمادي ألبي، أسود بازلتي",
      estimatedPrice: "2,150 د.ل / $420",
      accentHex: "#2563EB"
    },
    {
      brand: "Realme",
      brandAr: "ريلمي",
      name: "Realme 12 Pro+ 5G",
      modelNumbers: "RMX3840",
      releaseYear: 2024,
      displaySize: "6.7 بوصة",
      displayType: "AMOLED منحني, 1B colors, 120Hz, 950 nits",
      displayResolution: "1080 × 2412 بكسل",
      chipset: "Qualcomm SM7435-AB Snapdragon 7s Gen 2 (4 nm)",
      cpuGpu: "ثماني النواة | Adreno 710",
      os: "Android 14 مع Realme UI 5.0",
      ramStorage: "8GB / 12GB RAM | 256GB / 512GB",
      mainCamera: "50MP Sony IMX890 OIS + 64MP بيريسكوب 3x + 8MP واسعة",
      selfieCamera: "32MP Sony بفتحة f/2.4",
      battery: "5000 مللي أمبير (BLPA39)",
      charging: "شحن فائق SuperVOOC 67W",
      bodyDimensions: "161.5 × 74.0 × 8.8 ملم | 196 جرام | IP65",
      networkConnectivity: "2G / 3G / 4G / 5G | Wi-Fi 6 | Bluetooth 5.2 | NFC | بصمة تحت الشاشة",
      boardRepairInfo: "بطارية ثنائية الخلية لنظام SuperVOOC؛ لا تقم بتركيب بطارية تجارية أحادية المسار حتى لا يتوقف الشحن عند 50%.",
      colors: "أزرق غواصة، بيج ملاح، أحمر مستكشف",
      estimatedPrice: "1,850 د.ل / $370",
      accentHex: "#EAB308"
    },
    {
      brand: "Honor",
      brandAr: "هونر",
      name: "Honor X9b 5G",
      modelNumbers: "ALI-NX1, ALI-AN00",
      releaseYear: 2023,
      displaySize: "6.78 بوصة",
      displayType: "AMOLED مقاوم للصدمات Ultra-Bounce, 120Hz, 1200 nits",
      displayResolution: "1200 × 2652 بكسل (1.5K)",
      chipset: "Qualcomm SM6450 Snapdragon 6 Gen 1 (4 nm)",
      cpuGpu: "ثماني النواة 2.2GHz | Adreno 710",
      os: "Android 13 / MagicOS 7.2",
      ramStorage: "8GB / 12GB RAM | 256GB",
      mainCamera: "ثلاثية: 108MP رئيسية + 5MP واسعة + 2MP ماكرو",
      selfieCamera: "16MP بفتحة f/2.5",
      battery: "5800 مللي أمبير (موديل HB516689EGW)",
      charging: "شحن سريع 35W سلكي",
      bodyDimensions: "163.6 × 75.5 × 8.0 ملم | 185 جرام | مقاومة IP53",
      networkConnectivity: "2G / 3G / 4G / 5G | Wi-Fi ac | Bluetooth 5.1 | NFC",
      boardRepairInfo: "نقطة Test Point للـ EDL تقع يمين كونكتر البطارية مباشرة لتخطي FRP وحساب Honor ID على أداة UnlockTool / Chimera.",
      colors: "برتقالي شروق الشمس، أسود منتصف الليل، أخضر زمردي",
      estimatedPrice: "1,520 د.ل / $305",
      accentHex: "#EA580C"
    },
    {
      brand: "POCO",
      brandAr: "بوكو",
      name: "POCO X6 Pro 5G",
      modelNumbers: "2311DRK48G, 2311DRK48I",
      releaseYear: 2024,
      displaySize: "6.67 بوصة",
      displayType: "AMOLED, 68B colors, 120Hz, HDR10+, 1800 nits",
      displayResolution: "1220 × 2712 بكسل | Gorilla Glass 5",
      chipset: "MediaTek Dimensity 8300 Ultra (4 nm)",
      cpuGpu: "ثماني النواة 3.35GHz | Mali G615-MC6",
      os: "Android 14 مع HyperOS",
      ramStorage: "8GB / 12GB LPDDR5X | 256GB / 512GB UFS 4.0",
      mainCamera: "64MP رئيسية OIS + 8MP واسعة + 2MP ماكرو",
      selfieCamera: "16MP بفتحة f/2.4",
      battery: "5000 مللي أمبير (BM5W)",
      charging: "شحن توربو سريع 67W",
      bodyDimensions: "160.5 × 74.3 × 8.3 ملم | 186 جرام | IP54",
      networkConnectivity: "2G / 3G / 4G / 5G | Wi-Fi 6 | Bluetooth 5.4 | NFC | IR Blaster",
      boardRepairInfo: "مطابق عتادياً لجهاز Redmi K70E؛ شاشة AMOLED نفس مقاس وفلاتة Redmi Note 13 Pro 5G مع انتباه لإطار الفريم.",
      colors: "أصفر بوكو جلد، أسود، رمادي",
      estimatedPrice: "1,690 د.ل / $335",
      accentHex: "#CA8A04"
    }
  ],

  /* ---------- 3) سجل الأجهزة المفقودة (4 بلاغات) ---------- */
  lostDevices: [
    {
      deviceName: "iPhone 15 Pro Max",
      model: "A3106",
      imei: "358472091234567",
      serialNumber: "K9X4M72Q1L",
      color: "تيتانيوم طبيعي",
      conditionDesc: "عليه كفر شفاف MagSafe وخدش بسيط جداً في الزاوية السفلية اليسرى قرب منفذ الشحن واسكرينة خصوصية (Privacy).",
      lostDate: "2025-02-14 19:30",
      lostLocation: "طرابلس - سوق الجمعة (بالقرب من جزيرة عرادة)",
      lossReason: "سرقة من داخل السيارة أثناء التوقف",
      ownerName: "محمد عبد السلام الزوي",
      ownerPhone: "0912345678",
      ownerAddress: "طرابلس - زاوية الدهماني",
      status: "lost"
    },
    {
      deviceName: "Samsung Galaxy S24 Ultra",
      model: "SM-S928B",
      imei: "354910882300419",
      serialNumber: "R5CX2198KPA",
      color: "تيتانيوم أسود",
      conditionDesc: "قلم الـ S-Pen بلون رمادي مختلف عن لون الجهاز الأصلي، وكسر شعري صغير أعلى زجاج عدسة التقريب الأخيرة.",
      lostDate: "2025-02-18 14:15",
      lostLocation: "بنغازي - شارع فينيسيا",
      lossReason: "فقدان ونسيان في مقهى",
      ownerName: "أنس فرج العقوري",
      ownerPhone: "0925567890",
      ownerAddress: "بنغازي - حي الحدائق",
      status: "lost"
    },
    {
      deviceName: "Redmi Note 13 Pro 5G",
      model: "2312DRA50G",
      imei: "867304061192834",
      serialNumber: "48291/74QA0192",
      color: "بنفسجي أورورا",
      conditionDesc: "ملصق كربوني شفاف على الظهر الخلفي مع صورة خلفية شاشة قفل لمسجد الملك فيصل.",
      lostDate: "2025-02-20 21:00",
      lostLocation: "مصراتة - شارع طرابلس",
      lossReason: "سقوط أثناء الركوب في السيارة",
      ownerName: "خالد مفتاح السويحلي",
      ownerPhone: "0918876543",
      ownerAddress: "مصراتة - الرويسات",
      status: "lost"
    },
    {
      deviceName: "Samsung Galaxy A55 5G",
      model: "SM-A556E",
      imei: "351987440012985",
      serialNumber: "RF8X409L2MA",
      color: "أزرق ثلجي",
      conditionDesc: "الجهاز جديد بالكامل بدون خدوش، تم العثور عليه وتسليمه لصاحبه عبر ورشة متعاونة.",
      lostDate: "2025-01-29 11:00",
      lostLocation: "الزاوية - وسط البلاد",
      lossReason: "فقدان في السوق العام",
      ownerName: "عمر بشير القمودي",
      ownerPhone: "0923344556",
      ownerAddress: "الزاوية - الحارة",
      status: "recovered"
    }
  ],

  /* ---------- 4) الفواتير والديون (4 فواتير) ---------- */
  invoices: [
    {
      invoiceNumber: "INV-1001",
      invoiceType: "فاتورة صيانة",
      paymentTerms: "دفعة أولى",
      customerName: "سراج الدين الفيتوري",
      customerPhone: "0914452210",
      customerAddress: "طرابلس - حي الأندلس",
      guarantor: "وليد الفيتوري - 0924452210",
      guaranteeDoc: "إيصال استلام صيانة + صورة بطاقة شخصية",
      itemsJson: [
        { name: "تغيير شاشة أصلية وكالة Galaxy S23 Ultra", quantity: 1, unitPrice: 1150 },
        { name: "اسكرينة UV حرارية أصلية + تنظيف سماعات", quantity: 1, unitPrice: 60 }
      ],
      totalAmount: 1210,
      paidAmount: 800,
      remainingAmount: 410,
      notes: "يسدد المبلغ المتبقي عند استلام الجهاز يوم الخميس القادم",
      paymentHistoryJson: [
        { amount: 800, date: "2025-02-18", note: "دفعة أولى عند تسليم الجهاز للصيانة" }
      ]
    },
    {
      invoiceNumber: "INV-1002",
      invoiceType: "فاتورة قطع غيار",
      paymentTerms: "أقساط",
      customerName: "محل النجم الساطع للصيانة (م. أيمن)",
      customerPhone: "0927788991",
      customerAddress: "مصراتة - وسط المدينة",
      guarantor: "حساب ورشة معتمد",
      guaranteeDoc: "شيك مصدق رقم 448921",
      itemsJson: [
        { name: "شاشة Samsung A15 OLED أصلية (جملة)", quantity: 4, unitPrice: 185 },
        { name: "بطارية Redmi Note 11 BN5D أصلية", quantity: 6, unitPrice: 45 },
        { name: "فلاتة شحن Infinix Hot 40 أصلية", quantity: 5, unitPrice: 18 }
      ],
      totalAmount: 1100,
      paidAmount: 650,
      remainingAmount: 450,
      notes: "سداد أسبوعي كل يوم سبت للورشة المتعاقدة",
      paymentHistoryJson: [
        { amount: 500, date: "2025-02-10", note: "دفعة مقدمة نقداً" },
        { amount: 150, date: "2025-02-17", note: "القسط الأسبوعي الأول" }
      ]
    },
    {
      invoiceNumber: "INV-1003",
      invoiceType: "فاتورة صيانة",
      paymentTerms: "نقدي",
      customerName: "طارق المبروك الشريف",
      customerPhone: "0913321098",
      customerAddress: "بنغازي - الفويهات",
      guarantor: "",
      guaranteeDoc: "ضمان صيانة بوردة 30 يوماً",
      itemsJson: [
        { name: "تغيير آيسي شحن S2MU106X لجهاز Galaxy A51", quantity: 1, unitPrice: 140 },
        { name: "تغيير سوكت شحن Type-C أصلي", quantity: 1, unitPrice: 35 }
      ],
      totalAmount: 175,
      paidAmount: 175,
      remainingAmount: 0,
      notes: "تم التسليم والفحص أمام العميل بنجاح - الفاتورة خالصة",
      paymentHistoryJson: [
        { amount: 175, date: "2025-02-21", note: "سداد نقدي كامل عند الاستلام" }
      ]
    },
    {
      invoiceNumber: "INV-1004",
      invoiceType: "خدمات أخرى",
      paymentTerms: "مؤجل",
      customerName: "معتز الصادق الغرياني",
      customerPhone: "0945512309",
      customerAddress: "طرابلس - جنزور",
      guarantor: "معرفة شخصية - زبون دائم",
      guaranteeDoc: "كمبيالة سداد",
      itemsJson: [
        { name: "تخطي حساب FRP Samsung S24 حماية حديثة عبر السيرفر", quantity: 1, unitPrice: 120 },
        { name: "نسخ احتياطي واسترجاع بيانات الذاكرة", quantity: 1, unitPrice: 70 }
      ],
      totalAmount: 190,
      paidAmount: 50,
      remainingAmount: 140,
      notes: "موعد السداد بداية الشهر",
      paymentHistoryJson: [
        { amount: 50, date: "2025-02-22", note: "عربون فتح سيرفر" }
      ]
    }
  ],

  /* ---------- 5) خدمات السوفتوير (6 خدمات) ---------- */
  services: [
    {
      title: "تفعيل وتجديد أدوات السوفتوير (Dongle & Tool Activations)",
      category: "تفعيلات دونجلات",
      description: "تفعيل سنوي، نصف سنوي، وشهري لجميع أدوات وبوكسات السوفتوير العالمية للفنيين بأسعار الجملة وتنشيط فوري على الإيميل أو اليوزر.",
      priceLabel: "حسب الأداة والمدة (تبدأ من 85 د.ل)",
      deliveryTime: "تسليم فوري (5 - 15 دقيقة)",
      badge: "تسليم فوري",
      supportedTools: "UnlockTool, Chimera Tool, DFT Pro, Pandora Online, EFT Pro, CM2, Octoplus, Hydra"
    },
    {
      title: "تخطي وتجاوز حساب جوجل والشركات (FRP & Mi Account Bypass)",
      category: "تخطي FRP",
      description: "فتح وتخطي حسابات Google FRP وحسابات Xiaomi Mi Account و Honor ID لجميع الحمايات الحديثة عن بُعد عبر USB Redirector أو بالسيرفر بالـ IMEI.",
      priceLabel: "تبدأ من 20 د.ل",
      deliveryTime: "10 - 30 دقيقة",
      badge: "الأكثر طلباً",
      supportedTools: "Samsung FRP Server, Xiaomi HyperOS Auth, Honor X9b/X8b FRP, Huawei ID, Infinix & Tecno MDM"
    },
    {
      title: "فك شفرات الشبكة الدولية (Official Network / SIM Unlock)",
      category: "فك شفرات شبكة",
      description: "فك قفل الشبكة رسمياً ودائماً للأجهزة المستوردة والمقفلة على شبكات أمريكا وأوروبا لتعمل على ليبيانا والمدار وكافة الشبكات العربية.",
      priceLabel: "حسب المشغل والموديل",
      deliveryTime: "1 - 48 ساعة عمل",
      badge: "رسمي ودائم",
      supportedTools: "AT&T USA, T-Mobile, Verizon, Vodafone UK, Orange, iPhone Carrier Unlock, Samsung Region Unlock"
    },
    {
      title: "مخططات الصيانة الاحترافية (Hardware Schematics & Bitmap)",
      category: "مخططات هاردوير",
      description: "تفعيلات رسمية لبرامج المخططات وتتبع المسارات وأعطال البوردة التي لا غنى عنها لأي فني هاردوير محترف.",
      priceLabel: "تبدأ من 65 د.ل",
      deliveryTime: "تسليم كود التفعيل فوراً",
      badge: "للهاردوير",
      supportedTools: "Borneo Schematics, Pragmafix, XinZhiZao (XZZ), JC Intelligent Drawing, Wuxinji, DZKJ"
    },
    {
      title: "إصلاح السيريال والشبكة (Baseband & CPID / IMEI Solutions)",
      category: "إصلاح سيريال",
      description: "حلول برمجية وملفات QCN / EFS / NVData المعتمدة لإصلاح مشاكل اختفاء البيسباند (Unknown Baseband) وانقطاع التغطية بعد التفليش الخاطئ.",
      priceLabel: "حسب الموديل والحالة",
      deliveryTime: "دعم مباشر عبر TeamViewer / AnyDesk",
      badge: "دعم فني مباشر",
      supportedTools: "Samsung CPID, Qualcomm QCN, MediaTek NVRAM, Pixel Network Fix, iPhone Baseband Diagnostics"
    },
    {
      title: "كريدت وسيرفرات فك الشفرة (Wholesale Server Credits)",
      category: "كريدت سيرفرات",
      description: "شحن كريدت فوري لحسابات السيرفرات المعتمدة للفنيين وأصحاب المحلات بأسعار الجملة وبدون عمولات إضافية.",
      priceLabel: "أسعار جملة للفنيين",
      deliveryTime: "شحن فوري للحساب",
      badge: "جملة",
      supportedTools: "SamKEY Credits, Xiaomi Auth Credits, Apple GSX Check, Magma Tool, Cheetah Tool, Griffin-Unlocker"
    }
  ],

  /* ---------- 6) طلبات الخدمات (تبدأ فارغة) ---------- */
  serviceOrders: [],

  /* ---------- 7) تقييمات الفنيين (3 تقييمات) ---------- */
  reviews: [
    {
      reviewerName: "م. عبد المهيمن الترهوني",
      shopOrCity: "مركز الترهوني للصيانة - طرابلس",
      rating: 5,
      comment: "والله تطبيق وفّر علينا ساعات من البحث والتجربة، خصوصاً قسم توافقات الشاشات والآيسيهات ومحول الكيبورد لفك قفل الأندرويد!"
    },
    {
      reviewerName: "أكرم الورفلي",
      shopOrCity: "ورشة المدار الحديث - بنغازي",
      rating: 5,
      comment: "سجل المفقودات وفحص الـ IMEI قبل شراء أي هاتف مستعمل فكرة ممتازة جداً وتحمي أصحاب المحلات من المساءلة."
    },
    {
      reviewerName: "صهيب المصراتي",
      shopOrCity: "مصراتة",
      rating: 5,
      comment: "نظام الفواتير والديون مع النسخ الاحتياطي JSON والطباعة مريح جداً ومصمم بالضبط لطريقة شغل محلات الصيانة عندنا."
    }
  ],

  /* ---------- 8) الإشعارات (3 إشعارات) ---------- */
  notifications: [
    {
      title: "تحديث قاعدة بيانات التوافقات 🔧",
      message: "تمت إضافة بدائل شاشات وآيسيهات سلسلة Galaxy A15 / A55 و Redmi Note 13 Pro و Infinix Note 40.",
      type: "compatibility",
      isRead: false
    },
    {
      title: "تفعيل فوري لأدوات السوفتوير والمخططات ⚡",
      message: "متاح الآن تجديد وتفعيل UnlockTool و Borneo Schematics و Chimera Tool بتسليم فوري على مدار الساعة.",
      type: "service",
      isRead: false
    },
    {
      title: "تنبيه أمني للفنيين وأصحاب المحلات 🛡️",
      message: "يرجى دائماً فحص رقم الـ IMEI في قسم المفقودات قبل شراء الأجهزة المستعملة أو فك شفرتها لضمان سلامة موقفك القانوني.",
      type: "security",
      isRead: false
    }
  ]
};
