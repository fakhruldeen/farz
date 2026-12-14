# Cookie & Local Storage Policy (ePrivacy / GDPR / CCPA)
# سياسة ملفات تعريف الارتباط والتخزين المحلي (ePrivacy وGDPR وCCPA)

**Last Updated / آخر تحديث:** 2026-12-14  
**Application / التطبيق:** Farz (فرز) — https://fakhr.me

---

## PART 1: ENGLISH TEXT

### 1. Zero Tracking or Advertising Cookies
Farz does **not** set any HTTP cookies, third-party cookies, advertising identifiers, analytics beacons, or cross-site tracking mechanisms.

### 2. Strictly Necessary Client-Side Storage
To operate 100% offline as a Progressive Web Application (PWA), Farz uses only strictly necessary browser storage mechanisms on your local device:

| Storage Mechanism | Key / Store Name | Purpose (Strictly Necessary) | Retention |
|---|---|---|---|
| `localStorage` | `farz_election_app_v3` | Stores local election configuration, candidates, boxes, ballots, and hash-chained audit events | Until user resets or clears browser data |
| `localStorage` | `farz_device_id_v1` | Stores a random local UUID identifying this offline counting device during multi-device merge | Until browser site data is cleared |
| `localStorage` | `farz_legal_consent_v1` | Records that the user accepted the Terms, License, and Privacy/Cookie policies | Until browser site data is cleared |
| `IndexedDB` | `farz_app_db_v1` (`events`, `snapshots`, `settings`) | Persists the append-only hash-chained event log, current election state snapshot, and settings offline | Until user resets or clears browser data |
| `IndexedDB` | `farz_crypto_v1` | Stores the non-extractable ECDSA P-256 key pair and key rotation state used to sign exported box files locally | Until browser site data is cleared |
| Service Worker Cache | `farz-cache-*` | Precaches HTML, CSS, JS, fonts, and icons so Farz loads with zero internet | Updated on app version upgrade |

### 3. Your Control
Under the EU ePrivacy Directive, GDPR, and CCPA, strictly necessary local storage required for a user-requested offline service does not require third-party consent tracking, and Farz presents an explicit startup notice so you are informed before proceeding. You may clear all stored data at any time via the in-app Reset button or your browser's site data settings.

---

## PART 2: النص باللغة العربية

### ١. انعدام ملفات التتبع والإعلانات
لا يستخدم تطبيق «فرز» أي ملفات تعريف ارتباط (Cookies) إعلانية أو تسويقية أو تحليلية أو ملفات طرف ثالث للتتبع عبر المواقع.

### ٢. التخزين المحلي الضروري تقنياً فقط
لتشغيل التطبيق محلياً بالكامل دون اتصال بالإنترنت (PWA)، يعتمد التطبيق فقط على آليات التخزين المحلية الضرورية داخل متصفحك:

| آلية التخزين | اسم المفتاح / المخزن | الغرض الضروري تقنياً | مدة الاحتفاظ |
|---|---|---|---|
| `localStorage` | `farz_election_app_v3` | حفظ إعدادات الانتخابات والمرشحين والصناديق والأصوات وسجل الأحداث محلياً | حتى التصفير أو مسح بيانات المتصفح |
| `localStorage` | `farz_device_id_v1` | معرّف عشوائي للجهاز لتمييز ملفاته عند الدمج دون اتصال | حتى مسح بيانات المتصفح |
| `localStorage` | `farz_legal_consent_v1` | توثيق موافقة المستخدم على الشروط والرخصة وسياسات الخصوصية | حتى مسح بيانات المتصفح |
| `IndexedDB` | `farz_app_db_v1` (`events`, `snapshots`, `settings`) | حفظ سجل الأحداث المتسلسل ولقطة حالة الانتخابات والإعدادات محلياً دون إنترنت | حتى التصفير أو مسح بيانات المتصفح |
| `IndexedDB` | `farz_crypto_v1` | حفظ مفتاح التوقيع الرقمي (ECDSA P-256) غير القابل للاستخراج وحالة تدوير المفتاح لتوقيع الملفات المُصدّرة | حتى مسح بيانات المتصفح |
| Service Worker | `farz-cache-*` | تخزين ملفات التطبيق والخطوط والأيقونات مسبقاً للعمل بدون إنترنت | يتحدث مع إصدارات التطبيق |

### ٣. تحكمك في البيانات
يمكنك في أي وقت مسح جميع البيانات المخزنة محلياً باستخدام زر التصفير داخل التطبيق أو من إعدادات مسح بيانات المواقع في متصفحك.
