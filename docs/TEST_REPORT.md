# تقرير الاختبارات والأداء — تطبيق فرز (Test Report)

تاريخ التشغيل: 2026-12-15  
الفرع: `feature/confidentiality-and-docs` (مبني على `6dd6040`)

## 1. الاختبارات المنفذة والنتائج

### أ. التدقيق الأمني للاعتماديات، التدقيق الساكن، والبناء
- `npm ci`: **نجاح (`added 126 packages, audited 133 packages, found 0 vulnerabilities`)**.
- `npm audit --omit=dev`: **`found 0 vulnerabilities`**.
- `npm run lint` (`eslint src tests`): **نجاح (0 أخطاء، 0 تحذيرات)**.
- `npm run build` (`vite build` + تحديث الأصول الجذرية): **نجاح**.
- **التحقق من تطابق `farz-app-version`:**
  - `index.html` (في الجذر): `888aa36193bd`
  - `dist/index.html` (من البناء النظيف لنفس الكود): `888aa36193bd`
  - **النتيجة:** متطابقان تماماً (`888aa36193bd === 888aa36193bd`).

### ب. اختبارات الوحدة والاختبارات الأمنية والخصائص (Vitest — 58/58)
- **58/58 اختباراً ناجحاً** عبر 7 ملفات:
  - `tests/buildMeta.test.js` (1 اختبار): تطابق `farz-app-version` مع `CACHE_NAME` في `dist/sw.js`.
  - `tests/core.test.js` (10 اختبارات): قواعد صحة الورقة، نتائج الفرز، التعادل، النصاب، والاختبار الذهبي.
  - `tests/eventLog.test.js` (7 اختبارات): KAT لـ SHA-256، سلسلة الأحداث الملحقة، كشف التلاعب ببايت واحد، وتوقيع ECDSA P-256.
  - `tests/mergeAndReconcile.test.js` (18 اختباراً): دمج جهازين مسجلين، تضارب `boxId`، استبدال أقدم لنفس الجهاز، `KEY_ROTATED`، اختلاف `settingsFingerprint`، التوقيع الفاسد، الربط الصارم لسجل الأجهزة (M3b)، إيصالات إغلاق الصناديق (H3)، والمطابقة الورقية.
  - `tests/securityAudit.test.js` (9 اختبارات): رفض غير الموقّع (A1)، سجل المفاتيح الموثوقة (A2)، ملكية الصناديق (A3)، تجاهل مطابقة الجهاز (A4)، ورفض `schemaVersion: 2` نهائياً (`v3 only`).
  - `tests/hardeningAudit.test.js` (10 اختبارات): `STATUS_OVERRIDE` (H1)، التوقيع الكامل للحزمة (H2)، إيصال إغلاق الصندوق (H3)، اكتمال `settingsFingerprint` (M3)، حدود الحجم والعمق (M4)، رفض اختلاف `appVersion`، تحييد XSS، اختبار الخصائص لإعادة تشغيل تسلسل أحداث عشوائي، والنسخ الاحتياطي المشفّر للمفتاح بكلمة مرور (M2).
  - `tests/confidentiality.test.js` (3 اختبارات): التصدير المشفّر (`farz-encrypted-export` v1) ذهاباً وإياباً، رفض كلمة المرور الخاطئة والعبث، الاختبار الذهبي لـ `v3` العادي، خلو الملف المشفّر من الأسماء كنص صريح (C2)، وتجزئة وقفل رمز PIN (C3).

### ج. اختبارات الطرف إلى الطرف وإمكانية الوصول (`npm run test:e2e`)
- **نجاح كامل (`ALL E2E & AXE-CORE CHECKS PASSED!`)**:
  - نافذة القبول القانوني وزر الرفض (`https://fakhr.me`).
  - المسار الكامل (Setup ← Tally ← Keyboard ← Reconciliation ← Approve ← Report) + وضع Offline (`0` طلبات خارجية).
  - تسجيل جهازين ← تصدير ← رفض 5 نسخ متلاعب بها (`ballot`, `statusOverrides`, `reconciliation`, `committee`, `settingsDate`) ← الدمج على المنسق ← إدخال المطابقة الورقية على المنسق والاعتماد.
  - التحقق من عدم وجود زر البيانات التجريبية في نسخة الإنتاج، وتحييد XSS (`<img src=x onerror=...>` كـ نص)، وحظر تسجيل الأوراق عند محاكاة فشل IndexedDB (`__FARZ_SIMULATE_IDB_FAIL__`).
  - التصدير المشفّر بكلمة مرور (C2) واستعادته، قفل الشاشة برمز PIN والقفل التلقائي بعد الخمول والتحقق من عدم تخزين PIN كنص صريح في `IndexedDB` أو `localStorage` (C3)، ومسح مخزن الأحداث في `IndexedDB` عند التصفير (C4).
- **`axe-core`:** `0` انتهاكات حرجة (`critical`)، `0` انتهاكات خطيرة (`serious`)، و`0` انتهاكات تباين لوني في جميع المراحل (`legalConsent`, `setup`, `tally`, `results`).

## 2. اختبار الحجم والأداء الآلي (`npm run test:scale`)
يُشغَّل الاختبار الآلي عبر الأمر `npm run test:scale` (`node scripts/scale-test.mjs`) في متصفح Chromium فعلي (بميزانية زمنية 60 ثانية دون اشتراط توقيت صارم لتفادي التذبذب):
- **النتيجة الفعلية (`SCALE_TEST_50K_PASSED`):**
  - عدد الأحداث المكتوبة في `IndexedDB` (`farz_app_db_v1`) والمقروءة بعد `page.reload()`: **50,000 حدث**
  - زمن توليد وتجزئة السلسلة (`genMs`): **1,082 ms**
  - زمن الكتابة في `IndexedDB` (`idbWriteMs`): **2,687 ms**
  - زمن إعادة التحميل والقراءة (`reloadAndReadMs`): **4,889 ms**
  - زمن التحقق الكامل من سلسلة الهاش (`verifyChainMs`): **950 ms**
  - الزمن الإجمالي (`totalMs`): **10,659 ms**

## 3. ما لم يُختبر في بيئة الاختبار الآلي (Not tested in CI)
- الأجهزة الفعلية المنفصلة ونقل الملفات الحقيقي عبر USB أو شبكة Wi-Fi محلية.
- الطباعة الفعلية على طابعة ورقية A4.
- تثبيت التطبيق كـ PWA على هواتف iOS و Android.
