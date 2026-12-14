# مقارنة النسخة الحية مع المستودع (`LIVE_DIFF.md`)

تاريخ التحقق: 2026-12-14  
المصدر الحي: `https://fakhr.me/farz/` (محفوظ محلياً في `live/`)  
معرّف البناء الحي: `<meta name="farz-app-version" content="ee882a4b17ca">`

## 1. تطابق البناء والالتزام (Commit Match)
- يطابق البناء الحي (`ee882a4b17ca`) التزام المستودع **`bdb7e60`** (*"build: output compiled static assets, index.html, and sw.js to repo root for static hosting"*) المدمج في `origin/main` عند **`03c4527`**.
- ملفا `live/sw.js` و `live/manifest.json` متطابقان تماماً (0 اختلافات) مع `sw.js` و `manifest.json` في المستودع.

## 2. الفروقات بين `live/index.html` و `index.html` (قبل تعديلات G5)

| البند | في النسخة الحية (`live/index.html`) | في المستودع (`index.html`) | السبب |
|---|---|---|---|
| وسوم Cloudflare AI Search (`agent:instructions`, `agent:endpoint`, `agent:method`, `agent:documentation`) | موجودة في `<head>` | غير موجودة | حقن تلقائي من شبكة Cloudflare عند التقديم على نطاق `fakhr.me`. |
| سكربت Cloudflare Bot Management (`/cdn-cgi/challenge-platform/scripts/jsd/main.js`) | محقون قبل `</body>` | غير موجود | حقن تلقائي من Cloudflare على النطاق الحي. |
| الروابط البرمجية (`G1` الدمج، `G2` المطابقة، `G3` SHA-256، `G4` `farz-app-version`) | موجودة ومبنية | موجودة ومطابقة تماماً | تم دمجها مسبقاً في `03c4527`. |
| العناصر النائبة (`G5`: `href="#"` على روابط ZIP، ونص «متابعة في المتصفح (لاحقاً)») | موجودة في DOM | موجودة في `src/index.html` و `index.html` | سيتم إصلاحها في الخطوة التالية وإضافة اختبارات التحقق. |

## 3. الفروقات المتبقية بعد التعديلات (Post-Changes)
- بعد إصلاح `G5` وإعادة البناء (`npm run build`):
  - **وسوم وسكربتات Cloudflare**: تبقى مقتصرة على الخادم الحي (`fakhr.me`) ولا تُضاف إلى المستودع (التزاماً بقاعدة عدم وجود أي اعتمادية شبكية خارجية).
  - **إزالة `href="#"` و«(لاحقاً)»**: أُخفيت روابط ZIP (`#directZipBlobLink`, `#directZipDataLink`) حتى يتم توليد روابط `blob:` / `data:` فعلية، واستُبدل نص «متابعة في المتصفح (لاحقاً)» بـ «إغلاق ومتابعة التصفح».
  - **تغيّر `farz-app-version`**: سيتحدث معرّف البناء الجديد من `ee882a4b17ca` إلى تجزئة البناء المحدّثة تلقائياً عند التشغيل القادم للنشر.
