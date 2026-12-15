# Privacy Policy, GDPR, ePrivacy, CCPA & International Data Protection Notice
# سياسة الخصوصية وحماية البيانات (GDPR وePrivacy وCCPA وغيرها)

**Last Updated / آخر تحديث:** 2026-12-15  
**Application / التطبيق:** Farz (فرز) & Estelam (استعلام — `/checking`) — Offline Civic Election, Electoral-Roll Inquiry & Committee Ballot Counting PWA  
**Author & Publisher / المؤلف والناشر:** Mohamed Fouad Fakhruldeen (محمد فؤاد فخرالدين) — https://fakhr.me

---

## PART 1: ENGLISH LEGAL TEXT

### 1. Core Privacy Principle (100% Offline, Zero-Server Architecture)
Farz ("the Software", encompassing both the ballot-counting app `/` and the Estelam electoral-roll & station inquiry service `/checking`) is a strictly client-side, offline-first Progressive Web Application (PWA). Once loaded in your browser, it operates without any runtime network requests, remote APIs, telemetry, analytics, or external servers.

**The Author and Publisher of Farz does NOT collect, transmit, receive, store, access, sell, or share any personal data or election data entered into the Software.** All election settings, candidate names, committee member names, observer names, ballot records, **electoral-roll voter records (full names, membership/national/ID numbers, voting eligibility flags, station assignments, dependent/primary links `parent`, attendance check-ins, and inquiry/print logs)**, cryptographic audit logs, Admin PIN hashes, and ECDSA signing keys remain exclusively on your local device unless you explicitly export a JSON/CSV/HTML file and transfer it yourself (e.g., via USB or local offline media).

### 2. GDPR Notice (EU / EEA & UK GDPR)
Under the General Data Protection Regulation (Regulation (EU) 2016/679, "GDPR") and the UK GDPR:
- **No Publisher Processing:** Because Farz and Estelam run entirely in your local browser with no backend server, the Author/Publisher does not act as a Data Controller or Data Processor of any election or voter-registry data you enter.
- **Committee as Data Controller:** The election committee, organization, or individual operating the device is solely responsible as the Data Controller for ensuring lawful basis, transparency, minimization, retention limits, and security for any personal data (including candidate/committee names and electoral-roll voter records, ID numbers, and attendance timestamps) recorded locally or exported to JSON/CSV/printouts.
- **Data Subject Rights:** Since all data resides solely on your local device, individuals may exercise rights of access, rectification, erasure ("right to be forgotten"), and data portability directly on the device using the application's built-in edit/delete controls, export (JSON/CSV), reset/clear controls, or browser storage controls.
- **No International Transfers / No Profiling:** Zero data is transferred to third countries or third parties by the Software, and no automated profiling or advertising decisions occur.

### 3. ePrivacy Directive & Cookies / Local Storage Notice
Under the EU ePrivacy Directive (2002/58/EC) and equivalent laws:
- Farz uses **zero advertising, marketing, analytics, or third-party tracking cookies**.
- Farz uses strictly necessary client-side browser storage (`localStorage`, `IndexedDB`, and Service Worker `CacheStorage`) solely to persist your offline election session, cryptographic signing key, legal consent record, and precached application assets so the application functions offline.

### 4. CCPA / CPRA Notice (California) & Other Jurisdictions (& More)
Under the California Consumer Privacy Act as amended by the CPRA, as well as comparable privacy laws worldwide (including Egypt Personal Data Protection Law No. 151 of 2020, Canada PIPEDA, Brazil LGPD, and similar frameworks):
- **Categories Collected by Publisher:** None. The Publisher collects zero categories of personal information.
- **No Sale or Sharing:** We do not sell or share personal information for cross-context behavioral advertising or any commercial purpose.
- **Non-Discrimination:** All offline features of the Software are available free of charge for eligible non-profit/non-commercial use without any tracking-based restriction.

### 5. Security & User Responsibility
- Farz and Estelam generate isolated non-extractable ECDSA P-256 signing keys in `IndexedDB`, maintain SHA-256 hash-chained local event logs, support PBKDF2-hashed Admin PINs, and offer optional passphrase-encrypted JSON exports (`PBKDF2` + `AES-GCM`) to help protect and verify exported packages.
- Physical device security, access control, safeguarding exported voter rolls and backup files, and deleting sensitive election/voter data after completion remain the sole responsibility of the operating committee.

---

## PART 2: النص القانوني باللغة العربية

### ١. المبدأ الأساسي للخصوصية (تشغيل محلي بالكامل بدون خوادم)
تطبيق «فرز» (Farz) — ويشمل تطبيق فرز الأصوات (`/`) وخدمة «استعلام» لإدارة اللجان والمجمع الانتخابي (`/checking`) — هو تطبيق ويب تقدمي (PWA) يعمل محلياً بالكامل على جهاز المستخدم دون اتصال بالإنترنت (Offline-First). بعد تحميل التطبيق في المتصفح، لا يُجري أي اتصالات شبكية، ولا يعتمد على خوادم خارجية أو واجهات برمجة بعيدة أو أدوات تتبع أو إحصائيات.

**لا يقوم مؤلف التطبيق أو ناشره بجمع أو استقبال أو نقل أو تخزين أو الاطلاع على أو بيع أو مشاركة أي بيانات شخصية أو انتخابية يتم إدخالها في التطبيق.** تظل جميع إعدادات الانتخابات وأسماء المرشحين وأعضاء اللجنة والمراقبين وسجلات أوراق الاقتراع، **وكشوف المجمع الانتخابي في خدمة «استعلام» (الأسماء الكاملة، أرقام التعريف/العضوية/القومي، أهلية التصويت، اللجان، روابط التبعية `parent`، تسجيلات الحضور، وسجلات الاستعلام والطباعة)**، وسجل التدقيق وتجزئة رمز PIN ومفاتيح التوقيع محصورة داخل متصفح جهازك فقط، ما لم تقم أنت بتصدير ملف JSON/CSV/HTML ونقله يدوياً.

### ٢. إشعار اللائحة العامة لحماية البيانات الأوروبية (GDPR / UK GDPR)
وفقاً للائحة (EU) 2016/679 ولائحة المملكة المتحدة:
- **انعدام المعالجة من قِبل الناشر:** نظراً لعمل تطبيقي «فرز» و«استعلام» كلياً على جهاز المستخدم دون أي خادم خلفي، لا يُعد المؤلف أو الناشر متحكماً في البيانات (Data Controller) ولا معالجاً لها (Data Processor).
- **مسؤولية اللجنة المُشغّلة:** تقع مسؤولية الامتثال القانوني (الأساس القانوني، الشفافية، تقليل البيانات، مدة الاحتفاظ، وأمن الجهاز) على عاتق اللجنة أو الجهة غير الربحية التي تشغّل التطبيق وتُدخل أسماء المرشحين أو كشوف الناخبين وأرقامهم التعريفية وسجلات حضورهم محلياً أو تُصدّرها.
- **حقوق أصحاب البيانات:** نظراً لوجود البيانات محلياً فقط، يمكن ممارسة حقوق الوصول والتصحيح والمحو (الحق في النسيان) وقابلية نقل البيانات مباشرة عبر أدوات التعديل والحذف والتصدير (JSON/CSV) أو التصفير داخل التطبيق أو مسح بيانات المتصفح.
- **عدم وجود نقل دولي أو تنميط:** لا ينقل التطبيق أي بيانات عبر الحدود ولا يُجري أي تنميط آلي أو تتبع سلوكي.

### ٣. إشعار الخصوصية الإلكترونية (ePrivacy) وملفات تعريف الارتباط والتخزين المحلي
وفقاً لتوجيه الخصوصية الإلكترونية الأوروبي (2002/58/EC):
- لا يستخدم التطبيق **أي ملفات تعريف ارتباط (Cookies) إعلانية أو تسويقية أو تحليلية أو تتبعية من أي نوع**.
- يقتصر استخدام المتصفح على التخزين المحلي الضروري تقنياً (`localStorage` و`IndexedDB` وذاكرة Service Worker) لحفظ جلسة الفرز محلياً، ومفتاح التوقيع الرقمي غير القابل للاستخراج، وسجل الموافقة القانونية، وملفات التطبيق للعمل دون إنترنت.

### ٤. إشعار قانون خصوصية المستهلك في كاليفورنيا (CCPA / CPRA) والتشريعات المماثلة
وفقاً لقانون CCPA/CPRA في كاليفورنيا والتشريعات المماثلة عالمياً وإقليمياً (بما في ذلك قانون حماية البيانات الشخصية المصري رقم 151 لسنة 2020 وPIPEDA وLGPD وغيرها):
- **البيانات التي يجمعها الناشر:** لا شيء (صفر بيانات).
- **عدم البيع أو المشاركة:** لا يتم بيع أو مشاركة أي معلومات شخصية لأغراض تجارية أو إعلانية.

### ٥. أمن البيانات ومسؤولية المستخدم
- يوفّر تطبيقا «فرز» و«استعلام» سجل أحداث متسلسل بالتجزئة (SHA-256)، ومفاتيح توقيع رقمية معزولة (ECDSA P-256) في `IndexedDB`، وحفظاً مجزّأً لرمز PIN الإداري (`PBKDF2`)، وخيار تصدير مشفّر بكلمة مرور (`PBKDF2` + `AES-GCM`) للمساعدة في حماية الملفات المُصدّرة والتحقق من سلامتها.
- تظل حماية الجهاز الفعلي، وتأمين كشوف الناخبين والنسخ الاحتياطية المُصدّرة، ومسح البيانات بعد انتهاء أعمال اللجنة مسؤولية مباشرة للجنة المُشغّلة.
