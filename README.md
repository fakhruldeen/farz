<div align="center">

<img src="./icon-192.png" alt="شعار تطبيق فرز / Farz Logo" width="112" height="112" />

# فرز (Farz) — نظام الفرز الإلكتروني للأصوات الورقية

**تطبيق ويب تقدمي يعمل دون اتصال بالإنترنت (Offline-First Arabic RTL PWA) للجان الانتخابية والجمعيات والنقابات**  
**Offline-First Arabic RTL Progressive Web App for Civic Election & Committee Paper Ballot Counting**

[![Offline First](https://img.shields.io/badge/Offline-100%25%20PWA-047857?style=flat-square)](#)
[![Integrity](https://img.shields.io/badge/Audit-SHA--256%20%2B%20ECDSA%20P--256-102a43?style=flat-square)](#)
[![Accessibility](https://img.shields.io/badge/WCAG%202.1-AA%20Verified-059669?style=flat-square)](#)
[![Privacy](https://img.shields.io/badge/Privacy-GDPR%20%7C%20ePrivacy%20%7C%20CCPA-1d4ed8?style=flat-square)](#)
[![License](https://img.shields.io/badge/License-Non--Commercial-b45309?style=flat-square)](./LICENSE)

[🌐 التشغيل الحي (Live)](https://fakhr.me/farz/) · [📦 المستودع](https://github.com/fakhruldeen/farz) · [📄 الرخصة](./LICENSE) · [🔒 الخصوصية](./PRIVACY_POLICY.md) · [📜 شروط الخدمة](./TERMS_OF_SERVICE.md) · [🍪 ملفات الارتباط](./COOKIE_POLICY.md)

[العربية](#-النسخة-العربية) · [English](#-english-documentation)

</div>

---

# 🇸🇦 النسخة العربية

## نبذة عن التطبيق

**فرز** هو نظام إلكتروني مجاني للجهات غير الهادفة للربح صُمّم لإدارة عمليات فرز الأصوات الورقية في الانتخابات واللجان **بدون أي اتصال بالإنترنت** أثناء العمل. يجمع التطبيق بين سهولة الاستخدام لأعضاء اللجان والانضباط التشفيري والقانوني لضمان الشفافية الكاملة، مع اعتبار **الورق الفعلي هو المرجع الأعلى** عند المطابقة والاعتماد.

### سياق التشغيل (كيف يعمل فرز؟)
- **جهاز واحد أو عدة أجهزة غير متصلة بالإنترنت:** يمكن فرز جميع الصناديق على جهاز واحد، أو توزيع الصناديق على عدة أجهزة منفصلة (كل صندوق يُفرز على جهاز واحد فقط) ثم دمج النتائج لاحقاً على **جهاز المنسق** عبر ملفات JSON منقولة بذاكرة USB أو شبكة محلية، دون الحاجة للإنترنت مطلقاً.
- **حماية البيانات والخصوصية:** لا توجد خوادم خلفية ولا تحليلات ولا ملفات تتبع؛ كل البيانات تبقى محلياً على جهازك.

---

### المعمارية والإمكانيات التقنية

| الميزة التقنية | التفاصيل |
|---|---|
| **عمل 100% بدون إنترنت** | جميع الأنماط (`Tailwind CSS` المجمّع) وخطوط `Cairo` (`woff2`/`woff`) والأيقونات مضمّنة محلياً ومخزّنة مسبقاً عبر `Service Worker` (`sw.js`). |
| **أمان الشبكة (CSP)** | سياسة أمان المحتوى تمنع أي طلبات شبكية خارجية وقت التشغيل، مع طلب ديمومة التخزين (`navigator.storage.persist()`). |
| **سجل أحداث ملحق فقط (`SHA-256`)** | كل إجراء (`BALLOT_ADD`, `BALLOT_VOID`, `TALLY_PAUSE`, `TALLY_FINISH`, `RECONCILIATION_OVERRIDE`, `RESULT_APPROVE`, `KEY_ROTATED`) يُسجّل برقم تسلسلي مترابط عبر `prevHash` و`hash` ولا يُحذف منه شيء. |
| **توقيع رقمي للأجهزة (`ECDSA P-256`)** | معرّف فريد لكل جهاز (`crypto.randomUUID()`) ومفتاح توقيع غير قابل للاستخراج (`extractable: false`) في `IndexedDB`، مع رصد إعادة توليد المفتاح (`KEY_ROTATED`) عند مسح بيانات المتصفح. |
| **دمج المنسق متعدد الأجهزة** | التحقق من `schemaVersion` و`settingsFingerprint` وتطابق المرشحين وسلسلة الأحداث والتوقيعات، مع رفض تضارب الصناديق بين جهازين والسماح بتحديث أحدث من نفس الجهاز بعد التحذير. |
| **بصمة المحضر الرسمي (`SHA-256`)** | تُحسب لحمولة المحضر القانونية عند الاعتماد النهائي، وتُحفظ في سجل الأحداث، وتُطبع في رأس كل صفحة A4. |
| **إمكانية الوصول (`WCAG 2.1 AA`)** | دعم كامل للوحة المفاتيح، حصر التركيز داخل النوافذ المنبثقة، وسوم `aria-label`، وتباين لوني محقق آلياً بـ `axe-core` (`0` انتهاكات حرجة أو خطيرة). |
| **الامتثال القانوني والخصوصية** | نافذة إقرار قانوني عند أول زيارة مع وثائق ثنائية اللغة (العربية والإنجليزية) متوافقة مع **GDPR** و**ePrivacy** و**CCPA/CPRA** وغيرها. |

---

## دليل الاستخدام خطوة بخطوة

### 0️⃣ الإقرار القانوني عند بدء التشغيل
عند فتح التطبيق لأول مرة، تظهر نافذة الإقرار القانوني (بالعربية والإنجليزية) لمراجعة وقبول **شروط الخدمة**، **رخصة الاستخدام غير التجاري**، **سياسة الخصوصية (GDPR / ePrivacy / CCPA)**، و**سياسة التخزين المحلي**. يمكن مراجعة جميع هذه السياسات في أي وقت من الفوتر.

### 1️⃣ المرحلة الأولى: الإعداد السلس متعدد الصفحات
تم تنظيم صفحة الإعداد في **5 صفحات متسلسلة** مع **عمود تنقل جانبي على اليسار** يعرض ملخصاً حياً لكل قسم، بالإضافة إلى أزرار **السابق / التالي** في الأسفل:
1. **بيانات اللجنة والضوابط**: اسم الانتخابات، عدد المقاعد، إجمالي من لهم حق التصويت (اختياري؛ وعند تركه فارغاً تُخفى بطاقة نسبة الحضور تلقائياً)، ضابط صحة الورقة (نطاق أو رقم ثابت)، النصاب القانوني، الحد الأدنى للفوز، وخيار إخفاء النتائج أثناء الفرز.
   - **✨ بيانات تجريبية**: زر في الصفحة الأولى يملأ نموذجاً انتخابياً متكاملاً (**10 مرشحين، 10 صناديق بأعداد مختلفة، 560 ورقة اقتراع بنسب شبه واقعية، و560 حدثاً موثقاً في سجل التدقيق**) للتجربة الفورية.
2. **التواريخ والمواعيد**: يوم انتخابي واحد أو عدة أيام، تاريخ وموعد بدء الفرز، والتسجيل التلقائي أو اليدوي لنهاية الفرز.
3. **صناديق الاقتراع**: صندوق واحد أو صناديق متعددة مع التوليد السريع وسعة اختيارية لكل صندوق.
4. **قائمة المرشحين**: إضافة فردية أو دفعة واحدة، إعادة الترتيب، والتعديل.
5. **لجنة الفرز والحضور**: أعضاء لجنة الفرز، والمراقبون، والمرشحون الحاضرون، وممثلو/وكلاء المرشحين.

- **القفل التلقائي (🔒)**: بمجرد بدء الفرز، تُقفل أقسام الضوابط والتواريخ والصناديق والمرشحين لمنع التعديل مع بقاء جميع البيانات ظاهرة للقراءة فقط.

### 2️⃣ المرحلة الثانية: الفرز المباشر
- تسجيل الأوراق كـ **صوت صحيح** أو **ورقة فارغة** أو **صوت باطل** مع مؤثرات صوتية قابلة للكتم.
- **شريط التراجع السريع**: يظهر بعد تسجيل كل ورقة للتراجع الفوري مع توثيق الإبطال (`BALLOT_VOID`) في سجل التدقيق.
- **إيقاف واستئناف الفرز (⏸️ / ▶️)**: إيقاف مؤقت مع ذكر السبب وتوثيق الأوقات في السجل وملفات التصدير.

#### ⌨️ اختصارات لوحة المفاتيح (مع تجاهل التكرار التلقائي `e.repeat`)

| الاختصار | الوظيفة |
|---|---|
| `1` – `9` | اختيار/إلغاء اختيار المرشحين (تُعطّل تلقائياً إذا زاد العدد عن 9) |
| `Enter` | اعتماد الورقة (صحيح أو باطل حسب الضابط) |
| `0` | تسجيل ورقة فارغة (بيضاء) |
| `X` أو `ء` | تسجيل صوت باطل |
| `Ctrl + Z` | التراجع عن آخر ورقة (وتوثيق الإبطال) |
| `Ctrl + Enter` | الانتقال إلى شاشة النتيجة (مع نافذة تأكيد) |
| `Escape` | إغلاق أي نافذة منبثقة مفتوحة |

### 3️⃣ المرحلة الثالثة: المطابقة الورقية والاعتماد النهائي
- **مطابقة العدد الورقي الفعلي**: إدخال عدد الأوراق الورقية الفعلي لكل صندوق؛ يُحظر الاعتماد النهائي عند وجود فرق غير مبرر إلا بعد كتابة سبب التجاوز وحفظه في سجل الأحداث.
- **إنهاء الفرز (🏁) وإعادة الفتح (🔓)**: إصدار نتيجة أولية قابلة للمعاينة والطباعة، مع إمكانية إعادة فتح الفرز بذكر السبب قبل الاعتماد النهائي.
- **الاعتماد النهائي (✅)**: قفل جميع المدخلات نهائياً (للقراءة فقط)، وحساب بصمة `SHA-256` للمحضر، وإصدار وثيقة رسمية معتمدة.

### 4️⃣ التقارير وإدارة البيانات (من الفوتر)
- **محضر الفرز الرسمي (A4 / PDF)**: ترويسة متكررة تحمل اسم اللجنة وبصمة `SHA-256`، تفاصيل الصناديق، توقيعات اللجنة والحضور، بطاقتَي الاعتماد والختم الرسمي، وترقيم الصفحات (`صفحة X من Y`).
- **ملف الإكسل (`CSV`)**: تصدير كامل الإعدادات، النتائج، تفصيل الصناديق، اللجنة والحضور، وسجل الأوراق والأحداث.
- **نوافذ الفوتر التفاعلية (مع الشرح والسحب والإفلات)**:
  - **📤 تصدير**: تنزيل حزمة JSON موقّعة رقمياً (`ECDSA P-256`) لنقلها عبر USB أو شبكة محلية.
  - **🔀 دمج ملفات الأجهزة**: نافذة سحب وإفلات لدمج ملفات عدة أجهزة على جهاز المنسق والتحقق من عدم تعارض الصناديق.
  - **📥 استعادة نسخة**: نافذة سحب وإفلات لاستعادة نسخة احتياطية كاملة (بما فيها ملفات `v3` السابقة مع ترحيل تلقائي).
  - **🗑️ تصفير**: مسح البيانات المحلية بحماية تأكيدين متتاليين (زر التأكيد + كتابة كلمة «تأكيد»).

---

# 🇬🇧 English Documentation

## About Farz

**Farz** (*فرز*, meaning "sorting/counting") is a free, non-profit, **offline-first Arabic RTL Progressive Web App (PWA)** built for election committees, syndicates, NGOs, and civic associations to count paper ballots transparently **with zero internet dependency during operation**.

### Operating Context
- **Single-device or multi-device offline counting:** Count all ballot boxes on one device, or assign separate boxes to separate offline devices (one box per device) and merge their signed JSON exports later on a **Coordinator** device via USB or local transfer.
- **Paper ballots are the source of truth:** Physical paper counts are reconciled per box before final approval is allowed.
- **Zero servers, zero tracking:** All data stays locally in the browser (`localStorage` and `IndexedDB`).

---

### Architecture & Technical Capabilities

| Capability | Details |
|---|---|
| **100% Offline PWA** | Bundled `Tailwind CSS`, self-hosted `Cairo` fonts (`woff2`/`woff`), and icons precached via `Service Worker` (`sw.js`). Zero runtime CDN or API calls. |
| **Network Security (CSP)** | Content Security Policy blocks external runtime requests; requests persistent browser storage via `navigator.storage.persist()`. |
| **Append-Only Event Log (`SHA-256`)** | Every action (`BALLOT_ADD`, `BALLOT_VOID`, `TALLY_PAUSE`, `TALLY_FINISH`, `RECONCILIATION_OVERRIDE`, `RESULT_APPROVE`, `KEY_ROTATED`) is hash-chained (`seq`, `prevHash`, `hash`). Nothing is deleted. |
| **Device Signing (`ECDSA P-256`)** | Persistent per-device UUID (`crypto.randomUUID()`) and non-extractable ECDSA P-256 key in `IndexedDB`, with automatic `KEY_ROTATED` detection if site data is cleared. |
| **Coordinator Multi-Device Merge** | Verifies `schemaVersion`, `settingsFingerprint`, candidate parity, hash-chain integrity, and ECDSA signatures across files; rejects duplicate `boxId` conflicts across different devices while allowing newer exports from the same `deviceId` after confirmation. |
| **Official Minutes Digest (`SHA-256`)** | Computed over the canonical report payload at final approval, logged as an event, and printed in the A4 report header. |
| **Accessibility (`WCAG 2.1 AA`)** | Full keyboard navigation, modal focus management, `aria-label` coverage, and automated `axe-core` verification (`0` critical and `0` color-contrast violations). |
| **Legal & Privacy Compliance** | Startup bilingual consent modal and root legal documents covering **GDPR**, **ePrivacy**, **CCPA/CPRA & More**, **Terms of Service**, **Cookie & Local Storage Policy**, and **Non-Commercial License**. |

---

## Step-by-Step Workflow

### 0️⃣ Startup Legal Consent
On first visit (`farz_legal_consent_v1`), a bilingual Arabic/English consent modal requires acknowledging the **Terms of Service**, **Non-Commercial License**, **Privacy Policy (GDPR, ePrivacy, CCPA & More)**, and **Cookie / Local Storage Policy**. Full policies can also be opened anytime from the footer.

### 1️⃣ Stage 1: Multi-Page Setup
The Setup stage is organized into **5 smooth sequential sub-pages** with a dedicated **left-hand navigation column** showing live summaries and readiness status:
1. **Committee Data & Voting Rules**: Election title, seats/winners count, optional eligible voters count, ballot validity rule (`range` or `exact`), quorum, minimum votes threshold, and option to hide live results during tallying.
   - **✨ Sample Data**: Located on Page 1; populates **10 candidates, 10 boxes with varied counts, 560 realistic ballots, and 560 SHA-256 hash-chained events** for immediate testing.
2. **Election & Tally Schedule**: Single or multi-day dates, tally start date/time, and automatic or manual tally end timestamp.
3. **Ballot Boxes**: Single-box direct mode or multi-box sequential mode with quick batch generation.
4. **Candidates List**: Single or bulk entry, reordering, and editing.
5. **Tally Committee & Observers**: Committee members, external observers, candidates present, and candidate representatives.

- **Automatic Lock (🔒)**: Once tallying begins, rules, schedules, boxes, and candidates are locked read-only while remaining visible for inspection.

### 2️⃣ Stage 2: Live Ballot Tallying
- Record ballots as **Valid**, **Blank**, or **Invalid** with optional audio feedback.
- **Quick Undo Bar**: Appears after each recorded ballot and logs an explicit `BALLOT_VOID` event.
- **Pause & Resume (⏸️ / ▶️)**: Logs pause reasons and timestamps into the audit trail and reports.

#### ⌨️ Keyboard Shortcuts (`e.repeat` ignored)
- `1`–`9`: Toggle candidates (auto-disabled if > 9 candidates)
- `Enter`: Record ballot (valid/invalid per configured rules)
- `0`: Record blank ballot
- `X` / `ء`: Record invalid ballot
- `Ctrl + Z`: Undo last ballot (logged as `BALLOT_VOID`)
- `Ctrl + Enter`: Open confirmation modal to view results
- `Escape`: Close any open modal

### 3️⃣ Stage 3: Paper Reconciliation & Final Approval
- **Physical Paper Count Reconciliation**: Enter the physical paper count for each box. Unjustified discrepancies block final approval until an override reason is typed and logged.
- **Finish (`🏁`) & Reopen (`🔓`)**: Generates preliminary results with an option to reopen tallying (with a logged reason) prior to final approval.
- **Final Approval (`✅`)**: Locks the entire election read-only, computes the `SHA-256` minutes fingerprint, and enables official certified printing.

### 4️⃣ Reports & Data Management (Footer)
- **Official A4 Minutes / PDF**: Repeating header with committee name and `SHA-256` digest, per-box breakdown, committee/observer signatures, approval & stamp boxes, and page numbering.
- **Excel-compatible `CSV` Export**: Full settings, results, box breakdown, committee/observers, ballots, and events.
- **Interactive Footer Modals (with Drag & Drop)**:
  - **📤 Export**: Download a signed JSON bundle (`ECDSA P-256`) for USB/offline transfer.
  - **🔀 Merge Devices**: Drag-and-drop multiple device files on the coordinator device.
  - **📥 Restore Backup**: Drag-and-drop full backup restoration (including automatic migration of legacy `v3` files).
  - **🗑️ Reset**: Two-step protected local data reset.

---

## هيكلة المشروع / Project Structure

```text
farz/
├── index.html          # Built production entry (ready for static/PWA hosting)
├── sw.js               # Generated Service Worker with precache manifest
├── manifest.json       # PWA Web App Manifest
├── robots.txt          # Search engine directives
├── sitemap.xml         # Sitemap for SEO
├── LICENSE             # Bilingual Non-Commercial / Non-Profit License
├── PRIVACY_POLICY.md   # Bilingual Privacy Policy (GDPR, ePrivacy, CCPA & More)
├── TERMS_OF_SERVICE.md # Bilingual Terms of Service
├── COOKIE_POLICY.md    # Bilingual Cookie & Local Storage Policy
├── assets/             # Bundled CSS, JS, and self-hosted Cairo fonts
├── icon-192.png        # 192x192 app icon
├── icon-512.png        # 512x512 app icon
├── fakhr-sm.jpg        # Bundled author avatar for footer
├── src/
│   ├── index.html      # Source HTML template (Vite entry)
│   ├── main.js         # Application entry point
│   ├── app.js          # UI logic, state management, and modals
│   ├── styles.css      # Tailwind v4 & Cairo font imports
│   ├── sw.template.js  # Service Worker template
│   └── core/           # Pure core modules (Counting, Crypto, EventLog, Merge, Validation, Reconciliation)
├── tests/              # Vitest unit/golden tests & Playwright E2E + axe-core suite
└── docs/               # Plans, test reports, a11y evidence, and ADRs
```

---

## التشغيل والتطوير والاختبار / Development & Testing

```bash
# تثبيت الاعتماديات / Install dev & build dependencies
npm install

# تشغيل خادم التطوير المحلي / Start local dev server
npm run dev

# بناء الحزمة النهائية / Build production bundle & update root static assets
npm run build

# التدقيق الساكن / Run ESLint
npm run lint

# اختبارات الوحدة والاختبارات الذهبية / Run Vitest unit & golden tests
npm test

# اختبارات الطرف إلى الطرف وإمكانية الوصول / Run Playwright E2E & axe-core checks
npm run test:e2e
```

---

## الترخيص والوثائق القانونية / License & Legal

هذا المشروع متاح بموجب ترخيص **الاستخدام غير الربحي / غير التجاري** الموضح في [LICENSE](./LICENSE)، مع التزام كامل بوثائق [سياسة الخصوصية (GDPR / ePrivacy / CCPA)](./PRIVACY_POLICY.md)، و[شروط الخدمة](./TERMS_OF_SERVICE.md)، و[سياسة ملفات الارتباط والتخزين المحلي](./COOKIE_POLICY.md).  
This software is licensed strictly for **non-commercial, non-profit, educational, personal, or civic election-counting use** under [LICENSE](./LICENSE). Commercial use is prohibited without prior written permission from the author.

<div align="center">

تم تطوير تطبيق (**فرز**) بواسطة **محمد فؤاد فخرالدين** ([fakhr.me](https://fakhr.me))  
وإتاحته مجاناً للمؤسسات غير الهادفة للربح وذلك دون أدنى مسؤولية عليه.  
Developed by **Mohamed Fouad Fakhruldeen** ([fakhr.me](https://fakhr.me)) — Provided free for non-profit organizations "AS IS" without liability.

</div>
