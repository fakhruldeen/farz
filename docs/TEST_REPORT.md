# تقرير الاختبارات — تطبيق فرز (Test Report)

تاريخ التشغيل: 2026-12-14  
الفرع: `fix/a11y-contrast`

## 1. الاختبارات المنفذة والنتائج

### أ. التدقيق الساكن والبناء (Lint & Build)
- `npm run lint` (`eslint src tests`): **نجاح (0 أخطاء، 0 تحذيرات)**.
- `npm run build` (`vite build` + تحديث الأصول الجذرية): **نجاح** — تم بناء `dist/` ونسخ الأصول إلى الجذر مع حزمة Tailwind CSS وخطوط `Cairo` محلياً وتوليد قائمة precache في `sw.js`.

### ب. اختبارات الوحدة والاختبارات الذهبية (Vitest — `npm test` مع `pretest: vite build`)
- **28/28 اختباراً ناجحاً** عبر 4 ملفات (بما في ذلك التشغيل من `dist/` فارغ):
  - `tests/buildMeta.test.js` (1 اختبار): التحقق من وجود `<meta name="farz-app-version">` وتطابقه مع تجزئة `CACHE_NAME` في `dist/sw.js`.
  - `tests/core.test.js` (10 اختبارات): `evaluateBallotValidity` (أوضاع `range` و `exact`)، `computeResultsData` (التعادل، النصاب، كل أنواع الحد الأدنى للأصوات، الاختبار الذهبي)، و `escapeHtml`.
  - `tests/eventLog.test.js` (7 اختبارات): اختبار Known-Answer (KAT) لتجزئة `sha256Hex('abc')`، توليد `deviceId`، سلسلة الأحداث الملحقة فقط، كشف التلاعب ببايت واحد، وتوقيع ECDSA P-256.
  - `tests/mergeAndReconcile.test.js` (10 اختبارات): دمج جهازين، رفض تعارض `boxId` بين جهازين، استبدال التصدير الأقدم لنفس `deviceId` بعد التأكيد، رصد حدث `KEY_ROTATED` وإظهار التنبيه، رفض اختلاف `settingsFingerprint`، رفض التوقيع الفاسد، رفض المخطط غير الصالح، ومطابقة العدد الورقي.

### ج. اختبارات الطرف إلى الطرف وإمكانية الوصول (Playwright + axe-core — `npm run test:e2e`)
- **نجاح كامل (`ALL E2E & AXE-CORE CHECKS PASSED!`)**:
  - المسار الكامل: إعداد مرشحين ← التحقق من عدم وجود أي رابط مرئي يشير إلى `#` ← فرز مباشر بلوحة المفاتيح (`1`, `2`, `Enter`, `0`, `X`) ← تجاهل `e.repeat` ← تأكيد `Ctrl+Enter` ← إنهاء الفرز ← حظر الاعتماد قبل المطابقة الورقية ← إدخال العدد الورقي (4) والاعتماد النهائي ← ظهور بصمة `SHA-256` في معاينة المحضر.
  - وضع Offline بعد الزيارة الأولى (`context.setOffline(true)`): إعادة التحميل من `Service Worker` مع **0 طلبات شبكية خارجية**.
  - الدمج متعدد الأجهزة: التصدير من سياقي متصفح منفصلين ودمجهما في سياق المنسق (`2 جهاز`).

#### نتائج `axe-core` قبل وبعد إصلاح التباين
- **قبل (`docs/a11y/axe-before.txt`)**: `0` انتهاكات حرجة (`critical`)، و`6` عقد تباين لوني خطيرة (`serious` — `color-contrast`):
  - `setup` (1 عقدة): `.py-2\.5.hover\:bg-emerald-700[onclick="handleSmartPwaInstallClick()"] > span` (`fg=#ffffff bg=#009966 ratio=3.65 < 4.5:1`)
  - `tally` (3 عقد):
    - `button[onclick="recordBlankBallot()"] > span:nth-child(1)` (`fg=#ffffff bg=#fe9a00 ratio=2.13 < 4.5:1`)
    - `#pauseTallyBtn` (`fg=#ffffff bg=#fe9a00 ratio=2.13 < 4.5:1`)
    - `.py-2\.5.hover\:bg-emerald-700[onclick="handleSmartPwaInstallClick()"] > span` (`fg=#ffffff bg=#009966 ratio=3.65 < 4.5:1`)
  - `results` (2 عقدتان):
    - `button[onclick="exportCsv()"]` (`fg=#ffffff bg=#009966 ratio=3.65 < 4.5:1`)
    - `.py-2\.5.hover\:bg-emerald-700[onclick="handleSmartPwaInstallClick()"] > span` (`fg=#ffffff bg=#009966 ratio=3.65 < 4.5:1`)
- **بعد (`docs/a11y/axe-after.txt`)**: **`0` انتهاكات حرجة (`critical`) و `0` انتهاكات تباين لوني (`serious`) في المراحل الثلاث (`setup`, `tally`, `results`)**.

## 2. ما لم يُختبر في بيئة الاختبار الآلي (Not tested in CI)
- **نقل الملفات الفعلي بين أجهزة متعددة** عبر USB أو شبكة Wi-Fi محلية حقيقية.
- **الطباعة الفعلية على طابعة ورقية A4** (تم التحقق من بناء HTML للمحضر ومعاينته داخل iframe فقط).
- **تثبيت التطبيق كـ PWA على هواتف iOS و Android**.
