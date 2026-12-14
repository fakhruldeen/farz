# تقرير الاختبارات — تطبيق فرز (Test Report)

تاريخ التشغيل: 2026-12-14  
الفرع: `fix/security-trust-anchor`

## 1. الاختبارات المنفذة والنتائج

### أ. التدقيق الساكن والبناء والتحقق من الأصول الجذرية (Lint, Build & Reproducibility)
- `npm run lint` (`eslint src tests`): **نجاح (0 أخطاء، 0 تحذيرات)**.
- `npm run build` (`vite build` + تحديث الأصول الجذرية): **نجاح** — تم بناء `dist/` ونسخ الأصول إلى الجذر مع حزمة Tailwind CSS وخطوط `Cairo` محلياً وتوليد قائمة precache في `sw.js`.
- **التحقق من تطابق `farz-app-version`:**
  - `index.html` (في الجذر): `928e91ec2db0`
  - `dist/index.html` (من البناء النظيف لنفس الكود): `928e91ec2db0`
  - **النتيجة:** متطابقان تماماً (`928e91ec2db0 === 928e91ec2db0`).

### ب. اختبارات الوحدة والاختبارات الذهبية والأمنية (Vitest — `npm test` مع `pretest: vite build`)
- **37/37 اختباراً ناجحاً** عبر 5 ملفات (من `dist/` نظيف):
  - `tests/buildMeta.test.js` (1 اختبار): التحقق من وجود `<meta name="farz-app-version">` وتطابقه مع تجزئة `CACHE_NAME` في `dist/sw.js`.
  - `tests/core.test.js` (10 اختبارات): `evaluateBallotValidity`، `computeResultsData` (التعادل، النصاب، كل أنواع الحد الأدنى للأصوات، الاختبار الذهبي)، و`escapeHtml`.
  - `tests/eventLog.test.js` (7 اختبارات): اختبار Known-Answer (KAT) لتجزئة `sha256Hex('abc')`، توليد `deviceId`، سلسلة الأحداث الملحقة فقط، كشف التلاعب ببايت واحد، وتوقيع ECDSA P-256.
  - `tests/mergeAndReconcile.test.js` (10 اختبارات): دمج جهازين مسجلين، رفض تعارض `boxId`، استبدال التصدير الأقدم لنفس `deviceId` بعد التأكيد، رصد `KEY_ROTATED`، رفض اختلاف `settingsFingerprint`، رفض التوقيع الفاسد، رفض المخطط غير الصالح، ومطابقة العدد الورقي.
  - `tests/securityAudit.test.js` (9 اختبارات): رفض الحزم غير الموقّعة (A1)، قبولها فقط بتجاوز صريح، رفض المفاتيح غير المسجلة أو المخالفة للـ `deviceId` (A2)، قبول المفاتيح المسجلة، `EXPORT_SCHEMA_VERSION === 3` وتغير `settingsFingerprint` بتغير السجل، رفض أحداث الصناديق خارج `boxIds` (A3)، تجاهل مطابقة الجهاز المصدّر لصالح مطابقة المنسق (A4)، ورفض `schemaVersion: 2` نهائياً (`v3 only`).

### ج. اختبارات الطرف إلى الطرف وإمكانية الوصول (Playwright + axe-core — `npm run test:e2e`)
- **نجاح كامل (`ALL E2E & AXE-CORE CHECKS PASSED!`)**:
  - نافذة القبول القانوني عند أول زيارة، فتح نافذة السياسات، والتحقق من توجيه زر الرفض إلى `https://fakhr.me`.
  - المسار الكامل (Setup ← Tally ← Keyboard ← Reconciliation ← Approve ← Report) مع التحقق من وجود بطاقات الفرز وأزرار الاعتماد في نطاق الشاشة الأول (`above the fold`)، وظهور الصندوق النشط في العمود الأيسر عند تعدد الصناديق.
  - وضع Offline بعد الزيارة الأولى (`context.setOffline(true)`) مع **0 طلبات شبكية خارجية**.
  - تسجيل جهازين (تصدير واستيراد ملفات تعريف المفاتيح)، الفرز والتصدير، رفض نسخة متلاعب بها من ملف التصدير، دمج الملفين السليمين على جهاز المنسق، حظر الاعتماد حتى إدخال المنسق للعدد الورقي للصندوقين، ثم الاعتماد النهائي.
  - التحقق من زر البيانات التجريبية (10 مرشحين، 10 صناديق، 560 ورقة، و560 حدثاً).

#### نتائج `axe-core`
- `legalConsent`: `total=0, critical=0, serious=0, color-contrast-nodes=0`
- `setup`: `total=0, critical=0, serious=0, color-contrast-nodes=0`
- `tally`: `total=0, critical=0, serious=0, color-contrast-nodes=0`
- `results`: `total=0, critical=0, serious=0, color-contrast-nodes=0`

## 2. ما لم يُختبر في بيئة الاختبار الآلي (Not tested in CI)
- **الأجهزة الفعلية المنفصلة ونقل الملفات الحقيقي** عبر USB أو شبكة Wi-Fi محلية.
- **الطباعة الفعلية على طابعة ورقية A4** (تم التحقق من بناء HTML للمحضر ومعاينته برمجياً فقط).
- **تثبيت التطبيق كـ PWA على هواتف iOS و Android**.
