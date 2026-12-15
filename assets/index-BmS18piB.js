(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e){return String(e??``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function t(e,t,n){let r={};return(t||[]).forEach(e=>{r[e.id]=0}),(e||[]).forEach(e=>{e.type===n&&Array.isArray(e.candidateIds)&&e.candidateIds.forEach(e=>{r[e]!==void 0&&r[e]++})}),r}function n(e,n){return t(e,n,`valid`)}function r(e,n){return t(e,n,`invalid`)}function i(e,t){let n=t||{};if((n.ballotChoicesMode===`exact`?`exact`:`range`)==`exact`){let t=Math.max(1,parseInt(n.exactChoices,10)||1),r=e===t;return{valid:r,reason:r?``:`عدد المختارين (${e}) لا يطابق العدد الثابت المطلوب (${t}) لاعتبار الصوت صحيحاً`,badgeText:`المختار: ${e} (المطلوب بالضبط: ${t})`}}let r=Math.max(0,parseInt(n.minChoices,10)||0),i=Math.max(0,parseInt(n.maxChoices,10)||0),a=e>0,o=``;e>0&&r>0&&e<r?(a=!1,o=`عدد المختارين (${e}) أقل من الحد الأدنى المطلوب (${r}) لاعتبار الصوت صحيحاً`):e>0&&i>0&&e>i&&(a=!1,o=`عدد المختارين (${e}) تجاوز الحد الأقصى المسموح به (${i}) لاعتبار الصوت صحيحاً`);let s=`المختار: ${e}`;return r>1&&i>0?s=`المختار: ${e} (من ${r} إلى ${i})`:i>0?s=`المختار: ${e} / ${i}`:r>1&&(s=`المختار: ${e} (الحد الأدنى: ${r})`),{valid:a,reason:o,badgeText:s}}function a(e,t,n){let r={};return(e||[]).forEach(e=>{let i={},a={};(n||[]).forEach(e=>{i[e.id]=0,a[e.id]=0});let o=0,s=0,c=0,l=0,u=0,d=(t||[]).filter(t=>t.boxId===e.id);d.forEach(e=>{e.type===`valid`?(c++,(e.candidateIds||[]).forEach(e=>{i[e]!==void 0&&(i[e]++,o++)})):e.type===`blank`?l++:e.type===`invalid`&&(u++,(e.candidateIds||[]).forEach(e=>{a[e]!==void 0&&(a[e]++,s++)}))});let f=(n||[]).map(e=>{let t=i[e.id]||0,n=a[e.id]||0,r=c>0?(t/c*100).toFixed(1):`0.0`;return{...e,votes:t,invalidVotes:n,pctValid:r}}).sort((e,t)=>t.votes-e.votes);r[e.id]={validMap:i,invalidMap:a,ranked:f,totalValidVotes:o,totalInvalidVotes:s,totalBallots:d.length,validBallots:c,blankBallots:l,invalidBallots:u}}),r}function o(e){let t=e.ballots||[],i=e.candidates||[],a=e.settings||{},o=e.statusOverrides||{},s=t.length,c=t.filter(e=>e.type===`valid`).length,l=t.filter(e=>e.type===`blank`).length,u=t.filter(e=>e.type===`invalid`).length,d=parseInt(a.eligibleVoters,10)||0,f=d>0?(s/d*100).toFixed(1):null,p=!!a.quorumEnabled,m=parseInt(a.quorumMinAttendees,10)||0,h=!p||s>=m,g=0;a.minVotesType===`fixed`?g=Math.ceil(parseFloat(a.minVotesValue)||0):a.minVotesType===`pct_attendees`?g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*s):a.minVotesType===`pct_eligible`&&d>0?g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*d):a.minVotesType===`pct_valid`&&(g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*c));let _=n(t,i),v=r(t,i),y=i.map(e=>{let t=_[e.id]||0,n=v[e.id]||0,r=c>0?(t/c*100).toFixed(1):`0.0`;return{...e,votes:t,invalidVotes:n,pctValid:r}}).sort((e,t)=>t.votes-e.votes),b=Math.max(1,parseInt(a.winnersCount,10)||1);return y.forEach((e,t)=>{if(!h)e.autoStatus=`no_quorum`;else if(e.votes===0)e.autoStatus=`lost`;else if(!(g<=0||e.votes>=g))e.autoStatus=t<b?`runoff`:`lost`;else if(t<b){let t=y[b-1]?.votes??0;e.autoStatus=y.length>b&&y[b].votes===t&&e.votes===t?`runoff`:`winner`}else{let t=y[b-1]?.votes??0;e.autoStatus=t>0&&(g<=0||t>=g)&&e.votes===t?`runoff`:`lost`}}),y.forEach(e=>{let t=o[e.id];e.finalStatus=t&&t!==`auto`?t:e.autoStatus}),{totalBallots:s,validBallots:c,blankBallots:l,invalidBallots:u,eligible:d,turnoutPct:f,quorumEnabled:p,quorumMin:m,quorumMet:h,requiredMinVotes:g,ranked:y}}var s=`farz_device_id_v1`,c=`farz_crypto_v1`,l=`keys`,u=`device_signing_keypair`;function d(e){if(typeof e!=`object`||!e)return JSON.stringify(e);if(Array.isArray(e))return`[`+e.map(e=>d(e)).join(`,`)+`]`;let t=Object.keys(e).sort(),n=[];for(let r of t)e[r]!==void 0&&n.push(JSON.stringify(r)+`:`+d(e[r]));return`{`+n.join(`,`)+`}`}async function f(e){let t=new TextEncoder().encode(String(e??``)),n=await crypto.subtle.digest(`SHA-256`,t);return Array.from(new Uint8Array(n)).map(e=>e.toString(16).padStart(2,`0`)).join(``)}async function p(e){return!e||typeof e!=`object`?``:f(d(e.kty===`EC`?{crv:e.crv||``,kty:e.kty,x:e.x||``,y:e.y||``}:e))}function m(e=typeof localStorage<`u`?localStorage:null){if(e){let t=e.getItem(s);if(t&&typeof t==`string`&&t.length>=8)return t}let t=crypto.randomUUID();if(e)try{e.setItem(s,t)}catch{}return t}function h(e,t){return`${e}_${String(t||`local`).replace(/[^a-zA-Z0-9-]/g,``).slice(0,8)||`local`}_${crypto.randomUUID()}`}function g(e){let t=``;for(let n=0;n<e.length;n++)t+=String.fromCharCode(e[n]);return btoa(t)}function _(e){let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n}function v(){return new Promise((e,t)=>{if(typeof indexedDB>`u`){t(Error(`IndexedDB unavailable`));return}let n=indexedDB.open(c,1);n.onupgradeneeded=()=>{let e=n.result;e.objectStoreNames.contains(l)||e.createObjectStore(l)},n.onsuccess=()=>e(n.result),n.onerror=()=>t(n.error||Error(`IndexedDB open failed`))})}function y(e,t){return new Promise((n,r)=>{let i=e.transaction(l,`readonly`).objectStore(l).get(t);i.onsuccess=()=>n(i.result||null),i.onerror=()=>r(i.error)})}function b(e,t,n){return new Promise((r,i)=>{let a=e.transaction(l,`readwrite`).objectStore(l).put(n,t);a.onsuccess=()=>r(),a.onerror=()=>i(a.error)})}var x=`farz_signing_pub_thumbprint_v1`,S=`key_rotation_state`;async function C(e=typeof localStorage<`u`?localStorage:null){if(typeof crypto>`u`||!crypto.subtle||typeof indexedDB>`u`)return null;try{let t=await v(),n=await y(t,u),r=await y(t,S);if(n&&n.privateKey&&n.publicKeyJwk){let t=await p(n.publicKeyJwk);if(e&&!e.getItem(x))try{e.setItem(x,t)}catch{}let i=!!(r&&r.rotated&&r.newThumbprint===t);return{...n,rotated:i,...i&&r.previousThumbprint?{previousThumbprint:r.previousThumbprint}:{},newThumbprint:t}}let i=e&&e.getItem(x)||``,a=await crypto.subtle.generateKey({name:`ECDSA`,namedCurve:`P-256`},!0,[`sign`,`verify`]),o=await crypto.subtle.exportKey(`jwk`,a.publicKey),s=await p(o),c={privateKey:a.privateKey,publicKeyJwk:o};await b(t,u,c);let l=!!(i&&i!==s);if(l&&await b(t,S,{rotated:!0,previousThumbprint:i,newThumbprint:s,detectedAt:new Date().toISOString()}),e)try{e.setItem(x,s)}catch{}return{...c,rotated:l,...l?{previousThumbprint:i}:{},newThumbprint:s}}catch{return null}}async function w(){try{await b(await v(),S,{rotated:!1})}catch{}}async function T(e,t,n=25e4,r=[`wrapKey`]){let i=await crypto.subtle.importKey(`raw`,new TextEncoder().encode(e),`PBKDF2`,!1,[`deriveKey`]);return crypto.subtle.deriveKey({name:`PBKDF2`,salt:t,iterations:n,hash:`SHA-256`},i,{name:`AES-GCM`,length:256},!1,r)}async function E({privateKey:e,publicKeyJwk:t,deviceId:n,passphrase:r}){if(!e||!t)throw Error(`مفتاح التوقيع غير متاح على هذا الجهاز.`);if(typeof r!=`string`||r.length<8)throw Error(`كلمة المرور يجب أن تكون 8 أحرف على الأقل.`);let i=crypto.getRandomValues(new Uint8Array(16)),a=crypto.getRandomValues(new Uint8Array(12)),o=25e4,s=await T(r,i,o,[`wrapKey`]),c=await crypto.subtle.wrapKey(`jwk`,e,s,{name:`AES-GCM`,iv:a}),l=await p(t);return{backupVersion:1,algorithm:`PBKDF2-SHA256-AES256GCM`,iterations:o,deviceId:String(n||``),thumbprint:l,publicKeyJwk:t,saltB64:g(i),ivB64:g(a),wrappedKeyB64:g(new Uint8Array(c)),exportedAt:new Date().toISOString()}}async function D({backupObj:e,passphrase:t,storage:n=typeof localStorage<`u`?localStorage:null}){if(!e||typeof e!=`object`||e.backupVersion!==1)throw Error(`ملف النسخة الاحتياطية للمفتاح غير صالح.`);if(typeof t!=`string`||t.length<8)throw Error(`يرجى إدخال كلمة المرور الصحيحة (8 أحرف على الأقل).`);let r=await p(e.publicKeyJwk);if(!r||r!==e.thumbprint)throw Error(`بصمة المفتاح العام في النسخة الاحتياطية غير متطابقة.`);let i=_(e.saltB64),a=_(e.ivB64),o=_(e.wrappedKeyB64),s=await T(t,i,Number(e.iterations)||25e4,[`unwrapKey`]),c;try{c=await crypto.subtle.unwrapKey(`jwk`,o,s,{name:`AES-GCM`,iv:a},{name:`ECDSA`,namedCurve:`P-256`},!0,[`sign`])}catch{throw Error(`تعذر فك تشفير المفتاح: كلمة المرور غير صحيحة أو الملف تالف.`)}let l=await v();if(await b(l,u,{privateKey:c,publicKeyJwk:e.publicKeyJwk}),await b(l,S,{rotated:!1}),n)try{n.setItem(x,r)}catch{}return{thumbprint:r,publicKeyJwk:e.publicKeyJwk}}async function O(e,t){let n=new TextEncoder().encode(e),r=await crypto.subtle.sign({name:`ECDSA`,hash:{name:`SHA-256`}},t,n);return g(new Uint8Array(r))}async function ee(e,t,n){try{if(!e||!t||!n)return!1;let r=await crypto.subtle.importKey(`jwk`,n,{name:`ECDSA`,namedCurve:`P-256`},!1,[`verify`]),i=new TextEncoder().encode(e),a=_(t);return await crypto.subtle.verify({name:`ECDSA`,hash:{name:`SHA-256`}},r,a,i)}catch{return!1}}var te=`farz-encrypted-export`,ne=25e4;function re(e){return!(!e||typeof e!=`object`||Array.isArray(e)||e.format!==`farz-encrypted-export`||e.version!==1)}async function ie({pkg:e,passphrase:t}){if(!e||typeof e!=`object`)throw Error(`حزمة التصدير غير صالحة.`);if(typeof t!=`string`||t.length<12)throw Error(`كلمة مرور التشفير يجب أن تكون 12 حرفاً على الأقل.`);let n=crypto.getRandomValues(new Uint8Array(16)),r=crypto.getRandomValues(new Uint8Array(12)),i=await T(t,n,ne,[`encrypt`]),a=new TextEncoder().encode(JSON.stringify(e)),o=await crypto.subtle.encrypt({name:`AES-GCM`,iv:r},i,a);return{format:te,version:1,kdf:{name:`PBKDF2`,hash:`SHA-256`,iterations:ne,saltB64:g(n)},cipher:{name:`AES-GCM`,ivB64:g(r)},ciphertextB64:g(new Uint8Array(o)),encryptedAt:new Date().toISOString()}}async function ae({container:e,passphrase:t}){if(!re(e))throw Error(`تنسيق الملف المشفّر غير معروف أو غير مدعوم.`);if(typeof t!=`string`||!t)throw Error(`يرجى إدخال كلمة مرور فك التشفير.`);let n=e.kdf||{},r=e.cipher||{};if(!n.saltB64||!r.ivB64||!e.ciphertextB64)throw Error(`بيانات التشفير داخل الملف غير مكتملة.`);let i=_(n.saltB64),a=_(r.ivB64),o=_(e.ciphertextB64),s=await T(t,i,Number(n.iterations)||25e4,[`decrypt`]),c;try{c=await crypto.subtle.decrypt({name:`AES-GCM`,iv:a},s,o)}catch{throw Error(`كلمة المرور غير صحيحة أو تم العبث بمحتوى الملف المشفّر.`)}try{let e=new TextDecoder().decode(c);return JSON.parse(e)}catch{throw Error(`تعذر قراءة حزمة JSON بعد فك التشفير.`)}}var oe=25e4;function se(e){return typeof e==`string`&&/^\d{4,8}$/.test(e)}async function ce(e,t=null){if(!se(e))throw Error(`رمز القفل (PIN) يجب أن يتكون من 4 إلى 8 أرقام فقط.`);let n=t?_(t):crypto.getRandomValues(new Uint8Array(16)),r=await crypto.subtle.importKey(`raw`,new TextEncoder().encode(e),`PBKDF2`,!1,[`deriveBits`]),i=await crypto.subtle.deriveBits({name:`PBKDF2`,salt:n,iterations:oe,hash:`SHA-256`},r,256);return{algorithm:`PBKDF2-SHA256`,iterations:oe,saltB64:g(n),hashB64:g(new Uint8Array(i))}}async function le(e,t){if(!se(e)||!t||!t.saltB64||!t.hashB64)return!1;let n=await ce(e,t.saltB64);if(n.hashB64.length!==t.hashB64.length)return!1;let r=0;for(let e=0;e<n.hashB64.length;e++)r|=n.hashB64.charCodeAt(e)^t.hashB64.charCodeAt(e);return r===0}var ue=`0`.repeat(64);async function de(e){return f(d({seq:e.seq,deviceId:e.deviceId,boxId:e.boxId??null,type:e.type,payload:e.payload??{},ts:e.ts,prevHash:e.prevHash}))}async function fe(e,{deviceId:t,boxId:n=null,type:r,payload:i={},ts:a=new Date().toISOString()}){let o=e.length>0?e[e.length-1]:null,s={seq:o?o.seq+1:1,deviceId:t,boxId:n,type:r,payload:i,ts:a,prevHash:o?o.hash:ue};return s.hash=await de(s),e.push(s),s}async function pe(e){if(!Array.isArray(e))return{valid:!1,error:`سجل الأحداث ليس مصفوفة صالحة`,chainHead:ue};if(e.length===0)return{valid:!0,chainHead:ue};let t=ue;for(let n=0;n<e.length;n++){let r=e[n];if(!r||typeof r!=`object`)return{valid:!1,error:`الحدث رقم ${n+1} غير صالح`,brokenIndex:n,chainHead:t};if(r.seq!==n+1)return{valid:!1,error:`تسلسل الحدث غير متطابق عند الموضع ${n+1}`,brokenIndex:n,chainHead:t};if(r.prevHash!==t)return{valid:!1,error:`انقطاع سلسلة التجزئة عند الحدث ${n+1}`,brokenIndex:n,chainHead:t};let i=await de(r);if(r.hash!==i)return{valid:!1,error:`تعديل غير مصرح به في الحدث رقم ${n+1}`,brokenIndex:n,chainHead:t};t=r.hash}return{valid:!0,chainHead:t}}function me(e){let t=new Map,n=[],r=new Set,i=0,a=0;for(let o of e||[])if(o.type===`BALLOT_ADD`&&o.payload&&o.payload.ballotId){let e={id:o.payload.ballotId,type:o.payload.ballotType,candidateIds:Array.isArray(o.payload.candidateIds)?[...o.payload.candidateIds]:[],...o.payload.invalidReason?{invalidReason:o.payload.invalidReason}:{},boxId:o.boxId||o.payload.boxId||`box_1`,timestamp:o.ts};t.set(e.id,e),n.push(e.id),i++}else o.type===`BALLOT_VOID`&&o.payload&&o.payload.targetBallotId&&t.has(o.payload.targetBallotId)&&!r.has(o.payload.targetBallotId)&&(r.add(o.payload.targetBallotId),a++);let o=[];for(let e of n)r.has(e)||o.push(t.get(e));return{ballots:o,voidedIds:r,totalAdded:i,totalVoided:a}}function he(e){let t={};for(let n of e||[]){if(!n||n.type!==`STATUS_OVERRIDE`||!n.payload)continue;let e=n.payload.candidateId,r=n.payload.newValue;e&&typeof e==`string`&&(!r||r===`auto`?delete t[e]:t[e]=r)}return t}async function ge(e,t,n={}){let r=e||{},i={title:String(r.title||``).trim(),eligibleVoters:Math.max(0,parseInt(r.eligibleVoters,10)||0),winnersCount:Math.max(1,parseInt(r.winnersCount,10)||1),ballotChoicesMode:r.ballotChoicesMode===`exact`?`exact`:`range`,minChoices:Math.max(0,parseInt(r.minChoices,10)||0),maxChoices:Math.max(0,parseInt(r.maxChoices,10)||0),exactChoices:Math.max(1,parseInt(r.exactChoices,10)||1),hideResultsDuringTally:!!r.hideResultsDuringTally,quorumEnabled:!!r.quorumEnabled,quorumMinAttendees:parseInt(r.quorumMinAttendees,10)||0,minVotesType:r.minVotesType||`none`,minVotesValue:parseFloat(r.minVotesValue)||0,electionDurationMode:r.electionDurationMode||`single`,electionStartDate:String(r.electionStartDate||``),electionEndDate:String(r.electionEndDate||``),votingOpenTime:String(r.votingOpenTime||``),votingCloseTime:String(r.votingCloseTime||``),tallyDate:String(r.tallyDate||``),tallyStartTime:String(r.tallyStartTime||``),tallyEndAuto:r.tallyEndAuto!==!1,tallyEndDate:String(r.tallyEndDate||``),tallyEndTime:String(r.tallyEndTime||``),boxMode:r.boxMode||`single`,committeeDecisionType:String(r.committeeDecisionType||``)},a=(t||[]).map(e=>({id:e.id,name:e.name,symbol:e.symbol||``}));return n.includeRegistry===!1?f(d({rules:i,candidates:a})):f(d({rules:i,candidates:a,deviceKeyRegistry:Array.isArray(r.deviceKeyRegistry)?r.deviceKeyRegistry.filter(e=>e&&typeof e.deviceId==`string`&&typeof e.thumbprint==`string`).map(e=>({deviceId:e.deviceId.trim(),thumbprint:e.thumbprint.trim()})).sort((e,t)=>e.deviceId.localeCompare(t.deviceId)):[]}))}async function _e({deviceId:e,label:t=``,publicKeyJwk:n}){if(!e||!n||typeof n!=`object`)throw Error(`معرّف الجهاز والمفتاح العام مطلوبان لإنشاء ملف تسجيل الجهاز.`);let r=await p(n);return{enrollmentVersion:1,deviceId:String(e).trim(),label:String(t||``).trim(),thumbprint:r,publicKeyJwk:n,exportedAt:new Date().toISOString()}}function ve(e){if(!e||typeof e!=`object`)return`{}`;let{signature:t,...n}=e;return d(n)}async function ye({chainHead:e,eventCount:t}){let n=String(e||ue),r=Number.isInteger(t)&&t>=0?t:0;return{chainHead:n,eventCount:r,checksum:(await f(`${n}:${r}`)).slice(0,8).toUpperCase()}}async function be({state:e,deviceId:t,appVersion:n,keyPair:r=null,legalConsent:i=null}){let a=Array.isArray(e.events)?e.events:[],o=a.length>0?a[a.length-1].hash:ue,s=await ye({chainHead:o,eventCount:a.length}),c=Array.from(new Set([...(e.boxes||[]).map(e=>e.id),...(e.ballots||[]).map(e=>e.boxId).filter(Boolean)])),l=await ge(e.settings,e.candidates),u=new Date().toISOString(),d=i||e.legalConsent||null,f={schemaVersion:3,appVersion:n||`dev`,deviceId:t,exportedAt:u,boxIds:c,settingsFingerprint:l,...d?{legalConsent:d}:{},boxCloseReceipt:s,settings:e.settings,boxes:e.boxes||[],candidates:e.candidates||[],committeeMembers:e.committeeMembers||[],observers:e.observers||[],ballots:e.ballots||[],statusOverrides:e.statusOverrides||{},pauseLogs:e.pauseLogs||[],workflowLogs:e.workflowLogs||[],reconciliation:e.reconciliation||{},events:a,chainHead:o,signature:{status:`unsigned`,reason:`لم تتوفر مفاتيح التوقيع الرقمي`}};if(r&&r.privateKey&&r.publicKeyJwk)try{let e=await O(ve(f),r.privateKey);f.signature={status:`signed`,algorithm:`ECDSA-P256-SHA256`,publicKeyJwk:r.publicKeyJwk,value:e}}catch(e){f.signature={status:`unsigned`,reason:e&&e.message?e.message:`تعذر توقيع الحزمة`}}return f}var xe=/^[a-zA-Z0-9_-]{1,128}$/,Se=/^[0-9a-f]{64}$/,Ce=new Set([`valid`,`blank`,`invalid`]),we=new Set([`none`,`fixed`,`pct_attendees`,`pct_eligible`,`pct_valid`]),Te=new Set([`BALLOT_ADD`,`BALLOT_VOID`,`TALLY_PAUSE`,`TALLY_RESUME`,`TALLY_FINISH`,`TALLY_REOPEN`,`RESULT_APPROVE`,`RECONCILIATION_SET`,`RECONCILIATION_OVERRIDE`,`KEY_ROTATED`,`UNSIGNED_EXPORT_OVERRIDE`,`SCHEMA_V2_OVERRIDE`,`STATUS_OVERRIDE`,`CHAIN_HEAD_OVERRIDE`,`KEY_RESTORED`,`SETUP_CHANGE`,`LEGAL_CONSENT_ACCEPTED`]);function Ee(e,t={}){let n=t.maxBytes??52428800,r=t.maxDepth??32,i=t.maxArrayLength??2e5;if(typeof e!=`string`)return{ok:!1,error:`محتوى الملف غير صالح.`};if(new TextEncoder().encode(e).length>n)return{ok:!1,error:`حجم الملف يتجاوز الحد الأقصى المسموح به (${(n/1048576).toFixed(1).replace(/\.0$/,``)} ميجابايت).`};let a=0,o=!1,s=!1;for(let t=0;t<e.length;t++){let n=e[t];if(o)s?s=!1:n===`\\`?s=!0:n===`"`&&(o=!1);else if(n===`"`)o=!0;else if(n===`{`||n===`[`){if(a++,a>r)return{ok:!1,error:`عمق بنية JSON يتجاوز الحد الأقصى المسموح به (${r}).`}}else(n===`}`||n===`]`)&&(a=Math.max(0,a-1))}let c;try{c=JSON.parse(e)}catch{return{ok:!1,error:`تعذر تحليل ملف JSON؛ تأكد من سلامة تنسيق الملف.`}}let l=[c];for(;l.length>0;){let e=l.pop();if(Array.isArray(e)){if(e.length>i)return{ok:!1,error:`طول المصفوفة داخل الملف يتجاوز الحد الأقصى المسموح به (${i}).`};for(let t=0;t<e.length;t++)e[t]&&typeof e[t]==`object`&&l.push(e[t])}else if(e&&typeof e==`object`){let t=Object.values(e);for(let e=0;e<t.length;e++)t[e]&&typeof t[e]==`object`&&l.push(t[e])}}return{ok:!0,value:c}}function De(e){return typeof e==`string`&&xe.test(e)}function Oe(e){let t=[];if(!e||typeof e!=`object`||Array.isArray(e))return t.push(`إعدادات الانتخابات مفقودة أو غير صالحة.`),t;if(e.winnersCount!==void 0){let n=Number(e.winnersCount);(!Number.isInteger(n)||n<1)&&t.push(`عدد الناجحين المطلوب يجب أن يكون عدداً صحيحاً موجباً.`)}e.ballotChoicesMode!==void 0&&e.ballotChoicesMode!==`range`&&e.ballotChoicesMode!==`exact`&&t.push(`نمط اختيارات الورقة غير صالح.`),e.minVotesType!==void 0&&!we.has(e.minVotesType)&&t.push(`نوع الحد الأدنى للأصوات غير صالح.`);for(let n of[`eligibleVoters`,`minChoices`,`maxChoices`,`exactChoices`,`quorumMinAttendees`])if(e[n]!==void 0&&e[n]!==``){let r=Number(e[n]);(!Number.isFinite(r)||r<0)&&t.push(`قيمة الإعداد (${n}) يجب أن تكون رقماً غير سالب.`)}return t}function ke(e){let t=[];if(!e||typeof e!=`object`||Array.isArray(e))return{valid:!1,errors:[`الملف المستورد لا يحتوي على كائن JSON صالح.`],format:`invalid`};let n=e.schemaVersion===2||e.schemaVersion===3,r=!n&&e.data&&typeof e.data==`object`?e.data:e,i=n?`v${e.schemaVersion}`:`legacy`;if(n){if((typeof r.deviceId!=`string`||r.deviceId.trim().length<4)&&t.push(`معرّف الجهاز (deviceId) مفقود أو غير صالح.`),!Array.isArray(r.boxIds)||r.boxIds.length===0)t.push(`قائمة معرفات الصناديق (boxIds) مفقودة أو فارغة.`);else for(let e of r.boxIds)De(e)||t.push(`معرّف الصندوق (${String(e)}) غير صالح.`);typeof r.settingsFingerprint==`string`&&Se.test(r.settingsFingerprint)||t.push(`بصمة الإعدادات (settingsFingerprint) مفقودة أو غير صالحة.`),typeof r.chainHead==`string`&&Se.test(r.chainHead)||t.push(`رأس سلسلة الأحداث (chainHead) مفقود أو غير صالح.`)}(r.settings!==void 0||n)&&t.push(...Oe(r.settings));let a=new Set;Array.isArray(r.candidates)?r.candidates.forEach((e,n)=>{!e||typeof e!=`object`?t.push(`بيانات المرشح رقم ${n+1} غير صالحة.`):(De(e.id)?a.has(e.id)?t.push(`معرّف المرشح (${e.id}) مكرر.`):a.add(e.id):t.push(`معرّف المرشح رقم ${n+1} غير صالح.`),typeof e.name==`string`&&e.name.trim()||t.push(`اسم المرشح رقم ${n+1} مفقود.`))}):t.push(`قائمة المرشحين غير صالحة أو مفقودة.`);let o=new Set;return r.boxes!==void 0&&(Array.isArray(r.boxes)?r.boxes.forEach((e,n)=>{!e||typeof e!=`object`?t.push(`بيانات الصندوق رقم ${n+1} غير صالحة.`):(De(e.id)?o.has(e.id)?t.push(`معرّف الصندوق (${e.id}) مكرر.`):o.add(e.id):t.push(`معرّف الصندوق رقم ${n+1} غير صالح.`),typeof e.name==`string`&&e.name.trim()||t.push(`اسم الصندوق رقم ${n+1} مفقود.`))}):t.push(`قائمة الصناديق غير صالحة.`)),o.size===0&&!n&&o.add(`box_1`),r.ballots!==void 0&&(Array.isArray(r.ballots)?r.ballots.forEach((e,n)=>{if(!e||typeof e!=`object`)t.push(`الورقة رقم ${n+1} غير صالحة.`);else{if(De(e.id)||t.push(`معرّف الورقة رقم ${n+1} غير صالح.`),Ce.has(e.type)||t.push(`نوع الورقة رقم ${n+1} غير صالح.`),!Array.isArray(e.candidateIds))t.push(`قائمة اختيارات المرشحين في الورقة رقم ${n+1} غير صالحة.`);else for(let r of e.candidateIds)if(typeof r!=`string`||!a.has(r)){t.push(`الورقة رقم ${n+1} تشير إلى معرّف مرشح غير موجود (${String(r)}).`);break}e.boxId===void 0||typeof e.boxId==`string`&&o.has(e.boxId)||t.push(`الورقة رقم ${n+1} تشير إلى صندوق غير موجود (${String(e.boxId)}).`)}}):t.push(`قائمة الأوراق (ballots) غير صالحة.`)),n&&(Array.isArray(r.events)?r.events.forEach((e,n)=>{if(!e||typeof e!=`object`)t.push(`الحدث رقم ${n+1} غير صالح.`);else if((!Number.isInteger(e.seq)||e.seq<1)&&t.push(`رقم تسلسل الحدث (${n+1}) غير صالح.`),Te.has(e.type)||t.push(`نوع الحدث (${String(e.type)}) غير معروف.`),typeof e.prevHash==`string`&&Se.test(e.prevHash)||t.push(`تجزئة الحدث السابق للحدث رقم ${n+1} غير صالحة.`),typeof e.hash==`string`&&Se.test(e.hash)||t.push(`تجزئة الحدث رقم ${n+1} غير صالحة.`),e.boxId!==null&&e.boxId!==void 0&&!o.has(e.boxId)&&t.push(`الحدث رقم ${n+1} يشير إلى صندوق غير موجود (${String(e.boxId)}).`),e.type===`BALLOT_ADD`&&e.payload&&Array.isArray(e.payload.candidateIds)){for(let r of e.payload.candidateIds)if(!a.has(r)){t.push(`حدث إضافة ورقة رقم ${n+1} يشير إلى مرشح غير موجود (${String(r)}).`);break}}}):t.push(`سجل الأحداث (events) مفقود في حزمة الإصدار الثاني.`)),{valid:t.length===0,errors:t,format:i}}async function Ae(e,t={}){let n=[],r=[],i=[];if(!Array.isArray(e)||e.length===0)return{ok:!1,errors:[`يرجى اختيار ملف واحد على الأقل للدمج.`],warnings:r};if(!Array.isArray(t.deviceKeyRegistry))return{ok:!1,errors:[`سجل مفاتيح الأجهزة الموثوقة مفقود لدى المنسق؛ يجب تمرير سجل الأجهزة المعتمد للدمج.`],warnings:r};let a=e=>(Array.isArray(e)?e:[]).filter(e=>e&&typeof e.deviceId==`string`&&typeof e.thumbprint==`string`).map(e=>({deviceId:e.deviceId.trim(),thumbprint:e.thumbprint.trim()})).sort((e,t)=>e.deviceId<t.deviceId?-1:e.deviceId>t.deviceId?1:e.thumbprint<t.thumbprint?-1:+(e.thumbprint>t.thumbprint)),s=(e,t)=>{let n=new Map(e.map(e=>[e.deviceId,e.thumbprint])),r=new Map(t.map(e=>[e.deviceId,e.thumbprint]));for(let[e,t]of n.entries())if(!r.has(e)||r.get(e)!==t)return e;for(let e of r.keys())if(!n.has(e))return e;return`غير معروف`},c=null,l=null,u=[],f=t.deviceKeyRegistry,m=a(f),h=d(m),g=new Map(f.filter(e=>e&&typeof e.deviceId==`string`&&typeof e.thumbprint==`string`).map(e=>[e.deviceId.trim(),e]));for(let i=0;i<e.length;i++){let o=e[i],f=`ملف #${i+1}`;if(!o||typeof o!=`object`){n.push(`${f}: حزمة غير صالحة.`);continue}if(o.schemaVersion!==3){n.push(`${f}: إصدار المخطط غير مدعوم للدمج (المطلوب schemaVersion=3 فقط؛ الحزم القديمة v2 غير مقبولة).`);continue}let _=ke(o);if(!_.valid){n.push(`${f}: ${_.errors[0]}`);continue}let v=await ge(o.settings,o.candidates);if(v!==o.settingsFingerprint){n.push(`${f}: بصمة الإعدادات لا تطابق الإعدادات والمرشحين داخل الملف.`);continue}let y=a(o.settings?.deviceKeyRegistry);if(d(y)!==h){let e=s(m,y);n.push(`${f}: سجل الأجهزة الموثوقة في الملف لا يطابق سجل المنسق (أول جهاز مختلف: ${e}). يجب توحيد السجل وإعادة تصدير جميع الأجهزة.`);continue}if(c===null)c=v;else if(v!==c){n.push(`${f}: اختلاف ضوابط التصويت أو قائمة المرشحين عن الملفات الأخرى (settingsFingerprint mismatch).`);continue}if(l===null)l=o.appVersion||`unknown`;else if((o.appVersion||`unknown`)!==l){n.push(`${f}: إصدار التطبيق (${o.appVersion||`unknown`}) يختلف عن الملف الأول (${l}) — يجب توحيد إصدار التطبيق عبر جميع الأجهزة.`);continue}let b=new Set(o.boxIds),x=!1;for(let e of o.events||[])if(e&&e.boxId!==null&&e.boxId!==void 0&&e.boxId!==``&&!b.has(e.boxId)){n.push(`${f}: الحدث #${e.seq} (${e.type}) يشير إلى صندوق (${e.boxId}) خارج قائمة boxIds المصرح بها للملف.`),x=!0;break}if(x)continue;let S=await pe(o.events);if(!S.valid){n.push(`${f}: فشل التحقق من سلسلة الأحداث (${S.error}).`);continue}if(S.chainHead!==o.chainHead){n.push(`${f}: رأس سلسلة الأحداث (chainHead) لا يطابق نهاية السجل.`);continue}let C=o.signature;if(!C||typeof C!=`object`){n.push(`${f}: بيانات التوقيع مفقودة.`);continue}let w=``;if(C.status===`signed`){let e=await p(C.publicKeyJwk),t=g.get(o.deviceId);if(!t){n.push(`${f}: الجهاز (${o.deviceId}) غير مسجل في سجل المفاتيح الموثوقة للجنة.`);continue}if(!e||t.thumbprint!==e){n.push(`${f}: بصمة المفتاح العام للجهاز (${o.deviceId}) لا تطابق المفتاح المسجل في سجل الثقة.`);continue}let r=t.publicKeyJwk||C.publicKeyJwk;if(!await ee(ve(o),C.value,r)){n.push(`${f}: التوقيع الرقمي للملف غير صالح أو تم التلاعب بالبيانات.`);continue}}else if(C.status===`unsigned`){let e=t.unsignedOverrides&&t.unsignedOverrides[o.deviceId];if(w=e&&typeof e.reason==`string`?e.reason.trim():``,!w){n.push(`${f} (جهاز ${o.deviceId}): الملف غير موقّع رقمياً؛ يُرفض الدمج إلا بتجاوز صريح ومسبب من المنسق.`);continue}r.push(`${f} (جهاز ${o.deviceId}): تم قبول ملف غير موقّع بتجاوز صريح من المنسق (${w}).`)}else{n.push(`${f}: حالة توقيع غير معروفة.`);continue}let T=he(o.events);if(d(o.statusOverrides&&typeof o.statusOverrides==`object`&&!Array.isArray(o.statusOverrides)?Object.fromEntries(Object.entries(o.statusOverrides).filter(([,e])=>e&&e!==`auto`)):{})!==d(T)){n.push(`${f}: تعديلات حالات المرشحين (statusOverrides) لا تطابق أحداث STATUS_OVERRIDE في السجل.`);continue}let E=t.expectedBoxReceipts&&typeof t.expectedBoxReceipts==`object`?t.expectedBoxReceipts:null;if(E){let e=await ye({chainHead:o.chainHead,eventCount:(o.events||[]).length}),t=!1;for(let i of o.boxIds){let a=E[i];if(!a||typeof a!=`object`)continue;let o=a.chainHead&&String(a.chainHead).trim().toLowerCase()!==e.chainHead.toLowerCase(),s=a.eventCount!==void 0&&a.eventCount!==null&&Number(a.eventCount)!==e.eventCount,c=a.checksum&&String(a.checksum).trim().toUpperCase()!==e.checksum;if(o||s||c){let e=typeof a.overrideReason==`string`?a.overrideReason.trim():``;if(!e){n.push(`${f} (صندوق ${i}): عدم تطابق إيصال إغلاق الصندوق (chainHead / عدد الأحداث / رمز التحقق) مع الملف المُصدّر.`),t=!0;break}r.push(`${f} (صندوق ${i}): تم تجاوز فرق إيصال إغلاق الصندوق بمبرر مسجل (${e}).`)}}if(t)continue}u.push({pkg:o,fileLabel:f,unsignedOverrideReason:w,derivedOverrides:T})}if(n.length>0)return{ok:!1,errors:n,warnings:r};let _=new Map;for(let e of u){let n=e.pkg.deviceId;if(!_.has(n)){_.set(n,e);continue}let a=_.get(n),o=Date.parse(a.pkg.exportedAt||``)||0,s=Date.parse(e.pkg.exportedAt||``)||0,c=s>o||s===o&&e.pkg.events.length>=a.pkg.events.length,l=c?e:a,u=c?a:e;i.push({deviceId:n,boxIds:[...l.pkg.boxIds],olderExportedAt:u.pkg.exportedAt||``,newerExportedAt:l.pkg.exportedAt||``}),t.allowSameDeviceReplace&&(_.set(n,l),r.push(`تم استبدال التصدير الأقدم للجهاز (${n}) بالتصدير الأحدث (${l.pkg.exportedAt||``}).`))}if(i.length>0&&!t.allowSameDeviceReplace)return{ok:!1,needsConfirmation:!0,sameDeviceConflicts:i,errors:[`تم اكتشاف أكثر من ملف تصدير لنفس الجهاز (${i.map(e=>e.deviceId).join(`, `)}) لنفس الصندوق. هل تريد استبدال التصدير الأقدم بالتصدير الأحدث؟`],warnings:r};let v=new Map,y=[],b=[],x=[],S=[],C=[],w=[],T={},E={},D={},O=[],te=new Set,ne=new Set;for(let{pkg:e,fileLabel:t,unsignedOverrideReason:i,derivedOverrides:a}of _.values()){let o=new Map((e.boxes||[]).map(e=>[e.id,e])),s=!1;for(let r of e.boxIds)if(v.has(r)){let i=v.get(r),a=o.get(r)?.name||r;n.push(`تعارض صناديق: الصندوق "${a}" (${r}) موجود في ملف الجهاز (${i.deviceId}) وفي ${t} (${e.deviceId}).`),s=!0}if(s)continue;for(let t of e.boxIds){let n=o.get(t);n&&(v.set(t,{deviceId:e.deviceId,boxName:n.name}),y.push(n))}let c=new Set(e.boxIds),l=me(e.events),u=l.ballots.find(e=>!c.has(e.boxId));if(u){n.push(`${t}: ورقة اقتراع مشتقة تشير إلى صندوق (${u.boxId}) خارج قائمة boxIds للملف.`);continue}b.push(...l.ballots);for(let t of e.committeeMembers||[])t&&t.id&&!te.has(t.id)&&(te.add(t.id),x.push(t));for(let t of e.observers||[])t&&t.id&&!ne.has(t.id)&&(ne.add(t.id),S.push(t));if(Array.isArray(e.pauseLogs)&&C.push(...e.pauseLogs),Array.isArray(e.workflowLogs)&&w.push(...e.workflowLogs),e.reconciliation&&typeof e.reconciliation==`object`)for(let t of e.boxIds){let n=e.reconciliation[t];n&&typeof n==`object`&&typeof n.physicalCount==`number`&&(E[t]={deviceId:e.deviceId,physicalCount:n.physicalCount,overrideReason:typeof n.overrideReason==`string`?n.overrideReason:``})}for(let[e,t]of Object.entries(a||{}))D[e]&&D[e]!==t?n.push(`تعارض تعديلات حالات المرشحين للمرشح (${e}) بين الأجهزة؛ يُحسم القرار مركزياً على جهاز المنسق.`):D[e]=t;let d=(e.events||[]).some(e=>e.type===`KEY_ROTATED`);d&&r.push(`جهاز (${e.deviceId}): تم رصد إعادة توليد مفتاح التوقيع الرقمي (KEY_ROTATED) — يُرجى مراجعة المطابقة الورقية.`),O.push({deviceId:e.deviceId,boxIds:[...e.boxIds],chainHead:e.chainHead,signatureStatus:e.signature.status,unsignedOverrideReason:i||``,keyRotated:d,appVersion:e.appVersion||`unknown`,exportedAt:e.exportedAt,eventCount:e.events.length,ballotCount:l.ballots.length})}if(n.length>0)return{ok:!1,errors:n,warnings:r};let re=e[0],ie={stage:`results`,soundEnabled:!0,settings:{...re.settings,boxMode:y.length>1?`multiple`:re.settings?.boxMode||`single`},boxes:y,activeBoxId:y[0]?.id||`box_1`,candidates:re.candidates,committeeMembers:x,observers:S,ballots:b,statusOverrides:D,tallyPaused:!1,pauseLogs:C,tallyFinished:!0,tallyFinishedIso:new Date().toISOString(),resultApproved:!1,approvedIso:``,workflowLogs:w,reconciliation:T,deviceReportedReconciliation:E,events:[],mergedFromSources:O,mergedSettingsFingerprint:c};return{ok:!0,errors:[],warnings:r,mergedState:ie,results:o(ie),sources:O}}function je(e,t,n={}){let r=Array.isArray(e)?e:[],i=Array.isArray(t)?t:[],a=n&&typeof n==`object`?n:{},o=[],s=[];for(let e of r){let t=i.filter(t=>t.boxId===e.id).length,n=a[e.id]||{},r=typeof n.physicalCount==`number`&&Number.isInteger(n.physicalCount)&&n.physicalCount>=0,c=r?n.physicalCount:null,l=r?t-c:null,u=typeof n.overrideReason==`string`?n.overrideReason.trim():``,d=`missing`;r?l===0?d=`matched`:u.length>0?d=`mismatch_overridden`:(d=`mismatch_blocked`,s.push(`يوجد فرق في "${e.name}": المسجل (${t}) مقابل الورقي (${c}). يلزم كتابة سبب التجاوز قبل الاعتماد.`)):(d=`missing`,s.push(`لم يتم إدخال عدد الأوراق الورقية الفعلي للصندوق "${e.name}".`)),o.push({boxId:e.id,boxName:e.name,recordedCount:t,physicalCount:c,diff:l,status:d,overrideReason:u})}return{allClear:s.length===0,boxes:o,blockingReasons:s}}var Me=`farz_app_db_v1`,k=`events`,A=`snapshots`,j=`settings`,Ne=!1;function Pe(e){Ne=!!e}function M(){return new Promise((e,t)=>{if(typeof indexedDB>`u`){t(Error(`IndexedDB غير متاح في هذا المتصفح.`));return}let n=indexedDB.open(Me,1);n.onupgradeneeded=()=>{let e=n.result;e.objectStoreNames.contains(`events`)||e.createObjectStore(k,{keyPath:`seq`}),e.objectStoreNames.contains(`snapshots`)||e.createObjectStore(A,{keyPath:`id`}),e.objectStoreNames.contains(`settings`)||e.createObjectStore(j,{keyPath:`id`})},n.onsuccess=()=>e(n.result),n.onerror=()=>t(n.error||Error(`فشل فتح قاعدة بيانات IndexedDB.`))})}function Fe(e){return new Promise((t,n)=>{e.oncomplete=()=>t(),e.onerror=()=>n(e.error||Error(`فشل تنفيذ معاملة IndexedDB.`)),e.onabort=()=>n(e.error||Error(`تم إلغاء معاملة IndexedDB.`))})}function Ie(e){return new Promise((t,n)=>{e.onsuccess=()=>t(e.result),e.onerror=()=>n(e.error||Error(`فشل قراءة IndexedDB.`))})}async function Le(e){if(Ne)throw Error(`فشل محاكى في الكتابة إلى IndexedDB.`);let t=await M(),n=t.transaction(k,`readwrite`);n.objectStore(k).put(e),await Fe(n),t.close()}async function Re(e){if(Ne)throw Error(`فشل محاكى في الكتابة إلى IndexedDB.`);let t=await M(),{settings:n,events:r,...i}=e,a=t.transaction([A,j],`readwrite`);a.objectStore(A).put({id:`current`,...i}),a.objectStore(j).put({id:`current`,...n||{}}),await Fe(a),t.close()}async function ze(){let e=await M(),t=e.transaction([A,j,k],`readonly`),n=t.objectStore(A).get(`current`),r=t.objectStore(j).get(`current`),i=t.objectStore(k).getAll(),[a,o,s]=await Promise.all([Ie(n),Ie(r),Ie(i)]);if(e.close(),!a)return null;let{id:c,...l}=a,u={};if(o){let{id:e,...t}=o;u=t}let d=Array.isArray(s)?s.sort((e,t)=>(e.seq||0)-(t.seq||0)):[];return{...l,settings:u,events:d}}async function Be(){let e=await M(),t=e.transaction([A,j,k],`readwrite`);t.objectStore(A).clear(),t.objectStore(j).clear(),t.objectStore(k).clear(),await Fe(t),e.close()}async function Ve(e){if(Ne)throw Error(`فشل محاكى في الكتابة إلى IndexedDB.`);let t=await M(),n=Array.isArray(e.events)?e.events:[],{settings:r,events:i,...a}=e,o=t.transaction([A,j,k],`readwrite`),s=o.objectStore(A),c=o.objectStore(j),l=o.objectStore(k);s.clear(),c.clear(),l.clear(),s.put({id:`current`,...a}),c.put({id:`current`,...r||{}});for(let e of n)l.put(e);await Fe(o),t.close()}async function He(e){if(Ne)throw Error(`فشل محاكى أثناء الترحيل إلى IndexedDB.`);let t=await M(),n=Array.isArray(e.events)?e.events:[],{settings:r,events:i,...a}=e,o=t.transaction([A,j,k],`readwrite`);o.objectStore(A).put({id:`current`,...a}),o.objectStore(j).put({id:`current`,...r||{}});let s=o.objectStore(k);for(let e of n)s.put(e);await Fe(o);let c=await Ie(t.transaction(k,`readonly`).objectStore(k).count());if(t.close(),c!==n.length)throw Error(`فشل التحقق من الترحيل: عدد الأحداث (${c}) لا يطابق الأصل (${n.length}).`);return{migrated:!0,eventCount:c}}var Ue=`app_lock`;async function We(e){let t=await M(),n=t.transaction(j,`readwrite`);n.objectStore(j).put({id:Ue,...e}),await Fe(n),t.close()}async function Ge(){let e=await M(),t=await Ie(e.transaction(j,`readonly`).objectStore(j).get(Ue));if(e.close(),!t)return null;let{id:n,...r}=t;return r}async function Ke(){let e=await M(),t=e.transaction(j,`readwrite`);t.objectStore(j).delete(Ue),await Fe(t),e.close()}var N=`farz_election_app_v3`,qe=`farz_pwa_modal_seen_v1`,Je=`farz_pwa_banner_dismissed_v1`,Ye=`./icon-192.png`,P=m(),Xe=25,F=null,Ze=null,I=new Set,Qe=Promise.resolve(),$e=``,et=!1,tt=!1,L=!1;function nt(e){et=!0;let t=document.getElementById(`storageBlockedBanner`),n=document.getElementById(`storageBlockedBannerText`);n&&e&&(n.textContent=`${e} — تم إيقاف تسجيل أي أوراق جديدة حمايةً للأصوات. يُرجى تصدير نسخة احتياطية فوراً.`),t&&t.classList.remove(`hidden`),W(`⛔ توقف التسجيل: تعذر حفظ البيانات في IndexedDB!`,`error`)}function rt(){let e=document.querySelector(`meta[name="farz-app-version"]`),t=e?e.getAttribute(`content`):``;return t&&t!==`__FARZ_APP_VERSION__`?t:`dev`}function it(e,t,n=``){let r=((V.settings?.title||`الانتخابات`).trim()||`الانتخابات`).replace(/[\\/:*?"<>|]+/g,`-`).replace(/\s+/g,`-`).replace(/-+/g,`-`).replace(/^-|-$/g,``)||`الانتخابات`,i=new Date,a=e=>String(e).padStart(2,`0`);return`${r}_${i.getFullYear()}-${a(i.getMonth()+1)}-${a(i.getDate())}_${a(i.getHours())}-${a(i.getMinutes())}-${a(i.getSeconds())}_${e}${n?`_${n}`:``}.${t}`}function R(e,t,n){return Qe=Qe.then(async()=>{if(et)throw Error(`التخزين متوقف بسبب خطأ سابق في قاعدة البيانات.`);Array.isArray(V.events)||(V.events=[]),await Le(await fe(V.events,{deviceId:P,boxId:t??null,type:e,payload:n})),H(),V.events.length>0&&V.events.length%Xe===0&&W(`تم تسجيل ${V.events.length} حدثاً — يُنصح بتصدير نسخة احتياطية JSON الآن.`,`info`)}).catch(t=>{console.error(`فشل تسجيل الحدث في سجل التدقيق:`,t),e===`BALLOT_ADD`&&n&&n.ballotId&&(V.ballots=(V.ballots||[]).filter(e=>e.id!==n.ballotId),X()),nt(t&&t.message?t.message:`فشل الكتابة في IndexedDB`)})}function z(){let e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`}function B(){let e=new Date;return`${String(e.getHours()).padStart(2,`0`)}:${String(e.getMinutes()).padStart(2,`0`)}`}function at(){let e=z();return{schemaVersion:2,deviceId:P,stage:`setup`,soundEnabled:!0,settings:{title:`فرز أصوات الانتخابات`,eligibleVoters:0,winnersCount:1,ballotChoicesMode:`range`,minChoices:1,maxChoices:1,exactChoices:1,hideResultsDuringTally:!1,quorumEnabled:!1,quorumMinAttendees:50,minVotesType:`none`,minVotesValue:0,electionDurationMode:`single`,electionStartDate:e,electionEndDate:e,votingOpenTime:``,votingCloseTime:``,tallyDate:e,tallyStartTime:B(),tallyEndAuto:!0,tallyEndDate:e,tallyEndTime:``,boxMode:`single`,deviceKeyRegistry:[],committeeDecisionType:`اعتماد النتيجة وإعلانها`,committeeDecision:``,resultsTallyEndMode:`now`,approvalMode:`now`,approvalDate:``,approvalTime:``},boxes:[{id:`box_1`,name:`صندوق 1`,capacity:0}],activeBoxId:`box_1`,candidates:[],committeeMembers:[],observers:[],ballots:[],statusOverrides:{},tallyPaused:!1,pauseLogs:[],tallyFinished:!1,tallyFinishedIso:``,resultApproved:!1,approvedIso:``,approvedReportSha256:``,workflowLogs:[],reconciliation:{},events:[],mergedFromSources:null}}var ot=!1,V=st();function st(){let e=null;try{if(e=localStorage.getItem(N),!e)return at();let t=JSON.parse(e);if(!t.schemaVersion)try{let t=`${N}_backup_${Date.now()}`;localStorage.getItem(`${N}_migrated_v2`)||(localStorage.setItem(t,e),localStorage.setItem(`${N}_migrated_v2`,`1`))}catch{}let n=at();return{...n,...t,schemaVersion:2,deviceId:t.deviceId||P,settings:{...n.settings,...t.settings||{}},boxes:Array.isArray(t.boxes)&&t.boxes.length?t.boxes:n.boxes,candidates:Array.isArray(t.candidates)?t.candidates:[],committeeMembers:Array.isArray(t.committeeMembers)?t.committeeMembers:[],observers:Array.isArray(t.observers)?t.observers:[],ballots:Array.isArray(t.ballots)?t.ballots:[],statusOverrides:t.statusOverrides||{},tallyPaused:!!t.tallyPaused,pauseLogs:Array.isArray(t.pauseLogs)?t.pauseLogs:[],tallyFinished:!!(t.tallyFinished||t.resultApproved),tallyFinishedIso:t.tallyFinishedIso||``,resultApproved:!!t.resultApproved,approvedIso:t.approvedIso||``,approvedReportSha256:t.approvedReportSha256||``,workflowLogs:Array.isArray(t.workflowLogs)?t.workflowLogs:[],reconciliation:t.reconciliation&&typeof t.reconciliation==`object`?t.reconciliation:{},events:Array.isArray(t.events)?t.events:[],mergedFromSources:Array.isArray(t.mergedFromSources)?t.mergedFromSources:null}}catch(t){if(console.warn(`تعذر قراءة البيانات المحفوظة:`,t),ot=!0,e)try{localStorage.setItem(`${N}_corrupt_${Date.now()}`,e)}catch{}return at()}}var ct=!1;function H(){typeof indexedDB<`u`&&Re(V).catch(e=>{console.error(`تعذر حفظ لقطة الحالة في IndexedDB:`,e),nt(e&&e.message?e.message:`فشل الحفظ في IndexedDB`)});try{localStorage.setItem(N,JSON.stringify(V)),ct=!1}catch(e){console.warn(`تعذر حفظ البيانات في localStorage:`,e),typeof indexedDB>`u`&&!ct&&(ct=!0,W(`تحذير: تعذر حفظ البيانات في المتصفح (قد تكون الذاكرة ممتلئة) — يُرجى تصدير نسخة JSON فوراً!`,`error`))}}function lt(){if(typeof indexedDB<`u`){let e=JSON.parse(JSON.stringify(V));Qe=Qe.then(()=>Ve(e)).catch(e=>{console.error(`تعذر استبدال الحالة الكاملة وسجل الأحداث في IndexedDB:`,e),nt(e&&e.message?e.message:`فشل حفظ السجل الكامل في IndexedDB`)})}try{localStorage.setItem(N,JSON.stringify(V)),ct=!1}catch(e){console.warn(`تعذر حفظ البيانات في localStorage:`,e),typeof indexedDB>`u`&&!ct&&(ct=!0,W(`تحذير: تعذر حفظ البيانات في المتصفح (قد تكون الذاكرة ممتلئة) — يُرجى تصدير نسخة JSON فوراً!`,`error`))}}function U(e){return h(e,P)}var ut=!1;function W(e,t=`info`){let n=document.getElementById(`toastContainer`);if(!n||Array.from(n.children).some(t=>t.textContent===e))return;let r={success:`bg-emerald-700 text-white border-emerald-700`,error:`bg-rose-600 text-white border-rose-700`,warning:`bg-amber-500 text-slate-950 border-amber-600`,info:`bg-civic-900 text-white border-civic-800`},i=document.createElement(`div`);i.className=`pointer-events-auto px-4 py-3 rounded-xl shadow-lg border text-xs sm:text-sm font-extrabold transition ${r[t]||r.info}`,i.textContent=e,n.appendChild(i),setTimeout(()=>{i.style.opacity=`0`,setTimeout(()=>i.remove(),250)},2800)}function dt(e=520,t=.09,n=`sine`){if(V.soundEnabled)try{let r=window.AudioContext||window.webkitAudioContext;if(!r)return;let i=new r,a=i.createOscillator(),o=i.createGain();a.type=n,a.frequency.setValueAtTime(e,i.currentTime),o.gain.setValueAtTime(.08,i.currentTime),o.gain.exponentialRampToValueAtTime(.001,i.currentTime+t),a.connect(o),o.connect(i.destination),a.start(),a.stop(i.currentTime+t)}catch{}}function ft(){V.soundEnabled=!V.soundEnabled,H(),pt(),W(V.soundEnabled?`تم تفعيل المؤثرات الصوتية`:`تم كتم المؤثرات الصوتية`,`info`)}function pt(){document.querySelectorAll(`.sound-toggle-btn`).forEach(e=>{e.textContent=V.soundEnabled?`🔊`:`🔇`})}function mt(e){(e===`tally`||e===`results`)&&V.candidates.length===0&&(W(`يرجى إضافة مرشح واحد على الأقل قبل الانتقال للفرز.`,`warning`),e=`setup`),V.stage=e,H(),G(),window.scrollTo({top:0,behavior:`smooth`})}function ht(){V.candidates.length===0?(W(`أضف مرشحاً واحداً على الأقل للبدء في الفرز.`,`warning`),sn=`candidates`,V.stage===`setup`&&J()):(V.settings.boxMode===`multiple`&&V.boxes.length===0&&(V.boxes=[{id:U(`box`),name:`صندوق 1`,capacity:0}],V.activeBoxId=V.boxes[0].id),mt(`tally`))}function G(){let e=V.settings.title.trim()||`فرز أصوات الانتخابات`,t=document.getElementById(`headerElectionTitle`);t&&(t.textContent=e);let n=document.getElementById(`navTallyCount`);n&&(n.textContent=V.ballots.length),[`setup`,`tally`,`results`].forEach(e=>{let t=document.getElementById(`stage-${e}`),n=document.getElementById(`nav-${e}`);t&&t.classList.toggle(`hidden`,V.stage!==e),n&&(n.className=V.stage===e?`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 bg-white text-civic-900 shadow-sm`:`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 text-slate-300 hover:bg-civic-700 hover:text-white`)}),V.stage===`setup`&&J(),V.stage===`tally`&&X(),V.stage===`results`&&or(),ir()}var gt=new Set([`title`,`eligibleVoters`,`hideResultsDuringTally`,`winnersCount`,`ballotChoicesMode`,`minChoices`,`maxChoices`,`exactChoices`,`quorumEnabled`,`quorumMinAttendees`,`minVotesType`,`minVotesValue`,`electionDurationMode`,`electionStartDate`,`electionEndDate`,`votingOpenTime`,`votingCloseTime`,`tallyDate`,`tallyStartTime`,`tallyEndAuto`,`tallyEndDate`,`tallyEndTime`,`boxMode`]);function _t(){return V.ballots.length>0||!!V.tallyFinished||!!V.resultApproved||!!V.tallyPaused}function K(){return _t()?(ut||(ut=!0,W(`لا يمكن تعديل ضوابط التصويت والفوز أو قائمة المرشحين بعد بدء عملية الفرز.`,`warning`)),!1):(ut=!1,!0)}function vt(e,t){if(!V.resultApproved){if(gt.has(e)&&_t())J(),ir();else{if(V.settings[e]=t,H(),e===`title`){let e=document.getElementById(`headerElectionTitle`);e&&(e.textContent=t.trim()||`فرز أصوات الانتخابات`)}dn()}}}function yt(e){K()?(V.settings.quorumEnabled=e,H(),document.getElementById(`quorumInputBox`).classList.toggle(`hidden`,!e)):(J(),ir())}function bt(e){let t=document.getElementById(`minVotesValueBox`),n=document.getElementById(`minVotesValueLabel`);t&&n&&(e===`none`?t.classList.add(`hidden`):(t.classList.remove(`hidden`),n.textContent=e===`fixed`?`الحد الأدنى لعدد الأصوات`:`النسبة المئوية المطلوبة (%)`))}function xt(e){K()?(V.settings.minVotesType=e,H(),bt(e)):(J(),ir())}function St(e){let t=document.getElementById(`electionEndDateBox`),n=document.getElementById(`electionStartDateLabel`);t&&n&&(e===`multi`?(t.classList.remove(`hidden`),n.textContent=`من تاريخ`):(t.classList.add(`hidden`),n.textContent=`تاريخ إجراء الانتخابات`))}function Ct(e){K()?(V.settings.electionDurationMode=e,H(),St(e)):(J(),ir())}function wt(e){let t=document.getElementById(`tallyEndManualBox`);t&&t.classList.toggle(`hidden`,e)}function Tt(e){K()?(V.settings.tallyEndAuto=e,H(),wt(e)):(J(),ir())}function Et(e){K()?(V.settings.boxMode=e,e===`multiple`&&V.boxes.length===0&&(V.boxes=[{id:U(`box`),name:`صندوق 1`,capacity:0}],V.activeBoxId=V.boxes[0].id),H(),jt()):(J(),ir())}function Dt(){if(!K())return;let e=document.getElementById(`newBoxNameInput`),t=document.getElementById(`newBoxCapacityInput`),n=e.value.trim()||`صندوق ${V.boxes.length+1}`,r=Math.max(0,parseInt(t.value,10)||0),i={id:U(`box`),name:n,capacity:r};V.boxes.push(i),V.activeBoxId||(V.activeBoxId=i.id),e.value=``,t.value=``,H(),R(`SETUP_CHANGE`,i.id,{action:`box_add`,name:n,capacity:r}),jt(),W(`تمت إضافة "${n}"`,`success`)}function Ot(){if(!K())return;let e=Math.min(50,Math.max(1,parseInt(document.getElementById(`quickBoxCountInput`).value,10)||2)),t=Math.max(0,parseInt(document.getElementById(`quickBoxCapInput`).value,10)||0);V.boxes=[];for(let n=1;n<=e;n++)V.boxes.push({id:U(`box`),name:`صندوق ${n}`,capacity:t});V.activeBoxId=V.boxes[0].id,H(),R(`SETUP_CHANGE`,null,{action:`boxes_bulk_generate`,count:e,capacity:t}),jt(),W(`تم إنشاء ${e} صناديق بنجاح`,`success`)}function kt(e){K()&&(V.boxes.length<=1?W(`يجب وجود صندوق واحد على الأقل.`,`warning`):(V.boxes=V.boxes.filter(t=>t.id!==e),V.activeBoxId===e&&(V.activeBoxId=V.boxes[0].id),H(),jt()))}function At(e,t){if(!K())return;let n=e+t;if(n<0||n>=V.boxes.length)return;let r=V.boxes[e];V.boxes[e]=V.boxes[n],V.boxes[n]=r,H(),jt()}function jt(){let t=document.getElementById(`multipleBoxesPanel`),n=document.getElementById(`boxesListContainer`);document.querySelectorAll(`input[name="boxMode"]`).forEach(e=>{e.checked=e.value===V.settings.boxMode}),V.settings.boxMode===`multiple`?(t.classList.remove(`hidden`),n.innerHTML=V.boxes.map((t,n)=>`
        <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-6 h-6 rounded-lg bg-civic-900 text-white text-xs font-black flex items-center justify-center shrink-0">${n+1}</span>
            <span class="text-xs sm:text-sm font-extrabold text-slate-900 truncate">${e(t.name)}</span>
            <span class="text-[11px] text-slate-500 font-semibold">${t.capacity>0?`(${t.capacity} ورقة)`:`(عدد مفتوح)`}</span>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" data-ev="click" data-fn="moveBox" data-arg="${n}" data-arg2="-1" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أعلى">↑</button>
            <button type="button" data-ev="click" data-fn="moveBox" data-arg="${n}" data-arg2="1" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أسفل">↓</button>
            <button type="button" data-ev="click" data-fn="removeBox" data-arg="${e(t.id)}" class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" title="حذف" aria-label="حذف الصندوق">✕</button>
          </div>
        </div>
      `).join(``),dn()):t.classList.add(`hidden`)}var Mt=`export`;function Nt(e){Mt=e===`import`?`import`:`export`;let t=document.getElementById(`keyBackupModal`),n=document.getElementById(`keyBackupModalTitle`),r=document.getElementById(`keyBackupModalDesc`),i=document.getElementById(`keyBackupFileWrap`),a=document.getElementById(`keyBackupFileInput`),o=document.getElementById(`keyBackupPassphraseInput`),s=document.getElementById(`keyBackupSubmitBtn`);t&&n&&r&&s&&(a&&(a.value=``),o&&(o.value=``),Mt===`export`?(n.textContent=`🔐 تصدير نسخة احتياطية مشفّرة للمفتاح`,r.textContent=`يتم تغليف المفتاح الخاص للجهاز بكلمة مرور (PBKDF2 + AES-256-GCM) دون كشفه كنص صريح، لحفظه واستعادته عند مسح بيانات المتصفح.`,i&&i.classList.add(`hidden`),s.textContent=`🔐 تنزيل النسخة المشفّرة`):(n.textContent=`🗝️ استعادة مفتاح التوقيع المشفّر`,r.textContent=`اختر ملف النسخة المشفّرة للمفتاح وأدخل كلمة المرور لاستعادة مفتاح التوقيع إلى IndexedDB.`,i&&i.classList.remove(`hidden`),s.textContent=`🗝️ فك التشفير والاستعادة`),t.classList.remove(`hidden`),o&&setTimeout(()=>o.focus(),50))}function Pt(){let e=document.getElementById(`keyBackupModal`);e&&e.classList.add(`hidden`)}async function Ft(){let e=document.getElementById(`keyBackupPassphraseInput`),t=document.getElementById(`keyBackupFileInput`),n=e?e.value:``;if(!n||n.length<8)W(`كلمة المرور يجب أن تكون 8 أحرف على الأقل.`,`warning`),e&&e.focus();else try{if(Mt===`export`){let e=await C();if(!e){W(`مفتاح التوقيع غير متاح على هذا المتصفح.`,`error`);return}let t=await E({privateKey:e.privateKey,publicKeyJwk:e.publicKeyJwk,deviceId:P,passphrase:n}),r=new Blob([JSON.stringify(t,null,2)],{type:`application/json;charset=utf-8`}),i=URL.createObjectURL(r),a=document.createElement(`a`);a.href=i,a.download=it(`key_backup`,`json`,P.slice(0,8)),document.body.appendChild(a),a.click(),document.body.removeChild(a),URL.revokeObjectURL(i),Pt(),W(`تم تصدير النسخة الاحتياطية المشفّرة للمفتاح بنجاح.`,`success`)}else{let e=t&&t.files&&t.files[0];if(!e){W(`يرجى اختيار ملف النسخة المشفّرة للمفتاح.`,`warning`);return}if(e.size>52428800){W(`حجم الملف يتجاوز الحد الأقصى المسموح به.`,`error`);return}let r=Ee(await e.text());if(!r.ok){W(r.error||`ملف JSON غير صالح.`,`error`);return}let i=await D({backupObj:r.value,passphrase:n});L=!1,tt=!1,await R(`KEY_RESTORED`,null,{thumbprint:i.thumbprint,deviceId:P}),Pt(),W(`تمت استعادة مفتاح التوقيع المشفّر إلى IndexedDB بنجاح.`,`success`)}}catch(e){W(e&&e.message?e.message:`فشلت عملية النسخ الاحتياطي للمفتاح.`,`error`)}}async function It(){try{let e=await C();if(!e||!e.publicKeyJwk){W(`تعذر توليد أو الوصول إلى مفتاح التوقيع الرقمي على هذا المتصفح.`,`error`);return}let t=await _e({deviceId:P,label:V.settings.title||`جهاز فرز`,publicKeyJwk:e.publicKeyJwk}),n=new Blob([JSON.stringify(t,null,2)],{type:`application/json;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=it(`device_enrollment`,`json`,P.slice(0,8)),document.body.appendChild(i),i.click(),document.body.removeChild(i),URL.revokeObjectURL(r),await w(),L=!1,W(`تم تصدير ملف تعريف الجهاز والمفتاح العام بنجاح.`,`success`)}catch(e){W(e&&e.message?e.message:`فشل تصدير ملف تعريف الجهاز.`,`error`)}}async function Lt(e){if(!K()){e&&(e.value=``);return}let t=Array.from(e&&e.files||[]);if(t.length===0)return;Array.isArray(V.settings.deviceKeyRegistry)||(V.settings.deviceKeyRegistry=[]);let n=0;for(let e of t)try{let t=JSON.parse(await e.text());if(!t||typeof t!=`object`||typeof t.deviceId!=`string`||!t.publicKeyJwk||typeof t.publicKeyJwk!=`object`){W(`الملف "${e.name}" ليس ملف تعريف جهاز صالحاً.`,`error`);continue}let r=t.deviceId.trim(),i=await p(t.publicKeyJwk);if(!i){W(`تعذر حساب بصمة المفتاح في "${e.name}".`,`error`);continue}if(t.thumbprint&&t.thumbprint!==i){W(`بصمة المفتاح في "${e.name}" غير متطابقة.`,`error`);continue}let a=V.settings.deviceKeyRegistry.findIndex(e=>e.deviceId===r),o={deviceId:r,label:typeof t.label==`string`?t.label.trim():``,thumbprint:i,publicKeyJwk:t.publicKeyJwk,enrolledAt:new Date().toISOString()};a>=0?V.settings.deviceKeyRegistry[a]=o:V.settings.deviceKeyRegistry.push(o),n++}catch{W(`تعذر قراءة ملف تعريف الجهاز "${e.name}".`,`error`)}e&&(e.value=``),n>0&&(H(),zt(),W(`تم تسجيل ${n} جهاز في سجل المفاتيح الموثوقة.`,`success`))}function Rt(e){K()&&Array.isArray(V.settings.deviceKeyRegistry)&&(V.settings.deviceKeyRegistry=V.settings.deviceKeyRegistry.filter(t=>t.deviceId!==e),H(),zt())}function zt(){let t=document.getElementById(`deviceRegistryListContainer`),n=document.getElementById(`deviceRegistryCountBadge`),r=Array.isArray(V.settings?.deviceKeyRegistry)?V.settings.deviceKeyRegistry:[];n&&(n.textContent=`${r.length} جهاز`),t&&(t.innerHTML=r.length===0?`<p class="text-[11px] text-slate-500">لم يُسجّل أي جهاز موثوق بعد (اختياري للفرز على جهاز واحد، وإلزامي للدمج).</p>`:r.map(t=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <div class="min-w-0">
            <span class="font-extrabold text-slate-900">${e(t.deviceId.slice(0,12))}</span>
            <span class="text-[11px] text-slate-600 mr-1.5 font-mono" dir="ltr">${e(t.thumbprint.slice(0,14))}…</span>
          </div>
          <button type="button" data-ev="click" data-fn="removeEnrolledDevice" data-arg="${e(t.deviceId)}" class="p-1 rounded-lg hover:bg-rose-100 text-rose-700 font-bold text-xs" aria-label="إزالة الجهاز الموثوق">✕</button>
        </div>
      `).join(``))}function Bt(e){if(e.preventDefault(),!K())return;let t=document.getElementById(`candidateNameInput`),n=document.getElementById(`candidateSymbolInput`),r=t.value.trim(),i=n.value.trim();r?(V.candidates.push({id:U(`cand`),name:r,symbol:i}),t.value=``,n.value=``,H(),R(`SETUP_CHANGE`,null,{action:`candidate_add`,name:r,symbol:i}),Xt(),q(),dt(620,.07)):W(`يرجى إدخال اسم المرشح أولاً.`,`warning`)}function Vt(){K()&&(document.getElementById(`bulkCandidatesTextarea`).value=``,document.getElementById(`bulkModal`).classList.remove(`hidden`))}function Ht(){document.getElementById(`bulkModal`).classList.add(`hidden`)}function Ut(){if(!K())return;let e=document.getElementById(`bulkCandidatesTextarea`).value.split(`
`).map(e=>e.trim()).filter(Boolean);e.length===0?W(`يرجى كتابة اسم مرشح واحد على الأقل.`,`warning`):(e.forEach(e=>{let t=e.split(/\s*[-–—|]\s*/),n=t[0].trim(),r=t[1]?t[1].trim():``;n&&V.candidates.push({id:U(`cand`),name:n,symbol:r})}),H(),Ht(),Xt(),q(),W(`تمت إضافة ${e.length} مرشح بنجاح`,`success`))}async function Wt(){W(`البيانات التجريبية معطّلة في نسخة الإنتاج.`,`warning`)}function Gt(e){if(!K())return;let t=V.candidates.find(t=>t.id===e);t&&(document.getElementById(`editCandidateIdInput`).value=t.id,document.getElementById(`editCandidateNameInput`).value=t.name,document.getElementById(`editCandidateSymbolInput`).value=t.symbol||``,document.getElementById(`editModal`).classList.remove(`hidden`))}function Kt(){document.getElementById(`editModal`).classList.add(`hidden`)}function qt(){if(!K())return;let e=document.getElementById(`editCandidateIdInput`).value,t=document.getElementById(`editCandidateNameInput`).value.trim(),n=document.getElementById(`editCandidateSymbolInput`).value.trim();if(!t){W(`اسم المرشح لا يمكن أن يكون فارغاً.`,`warning`);return}let r=V.candidates.find(t=>t.id===e);r&&(r.name=t,r.symbol=n,H(),R(`SETUP_CHANGE`,null,{action:`candidate_edit`,candidateId:e,name:t,symbol:n}),Xt(),q(),W(`تم تحديث بيانات المرشح`,`success`)),Kt()}function Jt(e,t){if(!K())return;let n=e+t;if(n<0||n>=V.candidates.length)return;let r=V.candidates[e];V.candidates[e]=V.candidates[n],V.candidates[n]=r,H(),Xt(),q()}function Yt(e){K()&&(V.ballots.some(t=>Array.isArray(t.candidateIds)&&t.candidateIds.includes(e))?W(`لا يمكن حذف مرشح تم تسجيل أصوات له بالفعل.`,`error`):(V.candidates=V.candidates.filter(t=>t.id!==e),I.delete(e),H(),R(`SETUP_CHANGE`,null,{action:`candidate_remove`,candidateId:e}),Xt(),q()))}function Xt(){let t=document.getElementById(`candidatesCountBadge`),n=document.getElementById(`candidatesListContainer`);t&&(t.textContent=V.candidates.length),n&&(V.candidates.length===0?(n.innerHTML=`
          <div class="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs sm:text-sm text-slate-500">
            لم يتم إضافة أي مرشحين بعد. أضف أسماء المرشحين أعلاه.
          </div>`,dn()):(n.innerHTML=V.candidates.map((t,n)=>`
        <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-7 h-7 rounded-lg bg-civic-900 text-white text-xs font-black flex items-center justify-center shrink-0">${n+1}</span>
            <div class="min-w-0">
              <p class="text-xs sm:text-sm font-extrabold text-slate-900 truncate">${e(t.name)}</p>
              ${t.symbol?`<span class="text-[11px] text-slate-500 font-semibold">${e(t.symbol)}</span>`:``}
            </div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" data-ev="click" data-fn="moveCandidate" data-arg="${n}" data-arg2="-1" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أعلى">↑</button>
            <button type="button" data-ev="click" data-fn="moveCandidate" data-arg="${n}" data-arg2="1" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أسفل">↓</button>
            <button type="button" data-ev="click" data-fn="openEditModal" data-arg="${e(t.id)}" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="تعديل" aria-label="تعديل المرشح">✏️</button>
            <button type="button" data-ev="click" data-fn="removeCandidate" data-arg="${e(t.id)}" class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" title="حذف" aria-label="حذف المرشح">✕</button>
          </div>
        </div>
      `).join(``),dn()))}function Zt(e){e.preventDefault();let t=document.getElementById(`committeeNameInput`),n=document.getElementById(`committeeRoleSelect`),r=t.value.trim();r?(V.committeeMembers.push({id:U(`comm`),name:r,role:n.value}),t.value=``,H(),$t()):W(`يرجى إدخال اسم عضو اللجنة.`,`warning`)}function Qt(e){V.committeeMembers=V.committeeMembers.filter(t=>t.id!==e),H(),$t()}function $t(){let t=document.getElementById(`committeeListContainer`);t&&(V.committeeMembers.length===0?(t.innerHTML=`<p class="text-xs text-slate-400">لم يتم إضافة أعضاء لجنة الفرز بعد.</p>`,dn()):(t.innerHTML=V.committeeMembers.map(t=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
          <div class="min-w-0">
            <span class="text-xs sm:text-sm font-extrabold text-slate-900">${e(t.name)}</span>
            <span class="mr-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-civic-100 text-civic-900">${e(t.role)}</span>
          </div>
          <button type="button" data-ev="click" data-fn="removeCommitteeMember" data-arg="${e(t.id)}" class="p-1 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" aria-label="حذف عضو اللجنة">✕</button>
        </div>
      `).join(``),dn()))}function en(){let e=document.getElementById(`observerRoleSelect`).value,t=document.getElementById(`observerNameTextInput`),n=document.getElementById(`observerCandidateSelect`),r=document.getElementById(`observerNoteInput`),i=document.getElementById(`observerRepCandidateSelect`);e===`مرشح حاضر بنفسه`?(t.classList.add(`hidden`),n.classList.remove(`hidden`),i&&i.classList.add(`hidden`),r.classList.remove(`hidden`),q(),r.placeholder=`الرمز / الرقم الانتخابي للمرشح...`):e===`ممثل مرشح / وكيل`?(n.classList.add(`hidden`),t.classList.remove(`hidden`),t.placeholder=`اسم ممثل المرشح / الوكيل...`,r.classList.add(`hidden`),i&&i.classList.remove(`hidden`),q()):(n.classList.add(`hidden`),t.classList.remove(`hidden`),t.placeholder=`اسم الحاضر...`,i&&i.classList.add(`hidden`),r.classList.remove(`hidden`),r.placeholder=`الجهة الإشرافية / الصفة...`)}function q(){let t=document.getElementById(`observerCandidateSelect`),n=document.getElementById(`observerRepCandidateSelect`);if(t){let n=new Set(V.observers.filter(e=>e.role===`مرشح حاضر بنفسه`&&e.candidateId).map(e=>e.candidateId)),r=t.value;t.innerHTML=`<option value="">-- اختر المرشح من القائمة --</option>`+V.candidates.map((t,r)=>{let i=n.has(t.id),a=`${r+1}. ${t.name}${t.symbol?` — ${t.symbol}`:``}${i?` [مسجل مسبقاً]`:``}`;return`<option value="${t.id}" ${i?`disabled`:``}>${e(a)}</option>`}).join(``),r&&!n.has(r)&&(t.value=r)}if(n){let t=n.value;n.innerHTML=`<option value="">-- اختر المرشح المُوكِّل (الرقم / الاسم / الرمز) --</option>`+V.candidates.map((t,n)=>{let r=`#${n+1} — ${t.name}${t.symbol?` (الرمز/الرقم: ${t.symbol})`:``}`;return`<option value="${t.id}">${e(r)}</option>`}).join(``),t&&V.candidates.some(e=>e.id===t)&&(n.value=t)}}function tn(){let e=document.getElementById(`observerCandidateSelect`).value,t=document.getElementById(`observerNoteInput`),n=V.candidates.find(t=>t.id===e);n&&n.symbol&&(t.value=n.symbol)}function nn(e){e.preventDefault();let t=document.getElementById(`observerRoleSelect`).value,n=document.getElementById(`observerNoteInput`),r=n.value.trim(),i=``,a=``;if(t===`مرشح حاضر بنفسه`){let e=document.getElementById(`observerCandidateSelect`);a=e.value;let t=V.candidates.find(e=>e.id===a);if(!t){W(`يرجى اختيار المرشح من القائمة.`,`warning`);return}i=t.name,e.value=``}else if(t===`ممثل مرشح / وكيل`){let e=document.getElementById(`observerNameTextInput`),t=document.getElementById(`observerRepCandidateSelect`);if(i=e.value.trim(),!i){W(`يرجى إدخال اسم ممثل المرشح / الوكيل.`,`warning`);return}if(V.candidates.length===0){W(`يرجى إضافة المرشحين أولاً لتحديد المرشح المُوكِّل.`,`warning`);return}a=t?t.value:``;let n=V.candidates.findIndex(e=>e.id===a),o=n>=0?V.candidates[n]:null;if(!o){W(`يرجى اختيار المرشح المُوكِّل من القائمة.`,`warning`);return}r=`عن المرشح: #${n+1} ${o.name}${o.symbol?` (${o.symbol})`:``}`,e.value=``,t&&(t.value=``)}else{let e=document.getElementById(`observerNameTextInput`);if(i=e.value.trim(),!i){W(`يرجى إدخال اسم الحاضر.`,`warning`);return}e.value=``}V.observers.push({id:U(`obs`),role:t,name:i,candidateId:a,note:r}),n.value=``,H(),an(),q()}function rn(e){V.observers=V.observers.filter(t=>t.id!==e),H(),an(),q()}function an(){let t=document.getElementById(`observersListContainer`);t&&(V.observers.length===0?t.innerHTML=`<p class="text-xs text-slate-400">لم يتم تسجيل حضور مراقبين أو مرشحين بعد.</p>`:(t.innerHTML=V.observers.map(t=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
          <div class="min-w-0">
            <span class="text-xs sm:text-sm font-extrabold text-slate-900">${e(t.name)}</span>
            <span class="mr-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">${e(t.role)}</span>
            ${t.note?`<span class="block text-[11px] text-slate-500 mt-0.5">${e(t.note)}</span>`:``}
          </div>
          <button type="button" data-ev="click" data-fn="removeObserver" data-arg="${e(t.id)}" class="p-1 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" aria-label="حذف الحاضر">✕</button>
        </div>
      `).join(``),dn()))}function on(e){if(!K()){J(),ir();return}V.settings.ballotChoicesMode=e===`exact`?`exact`:`range`,H();let t=document.getElementById(`ballotChoicesRangeBox`),n=document.getElementById(`ballotChoicesExactBox`);t&&t.classList.toggle(`hidden`,V.settings.ballotChoicesMode===`exact`),n&&n.classList.toggle(`hidden`,V.settings.ballotChoicesMode!==`exact`)}function J(){let e=V.settings;document.getElementById(`electionTitleInput`).value=e.title||``,document.getElementById(`eligibleVotersInput`).value=e.eligibleVoters||``,document.getElementById(`winnersCountInput`).value=e.winnersCount||1;let t=e.ballotChoicesMode===`exact`?`exact`:`range`,n=document.getElementById(`ballotChoicesModeSelect`);n&&(n.value=t);let r=document.getElementById(`minChoicesInput`);r&&(r.value=e.minChoices??1),document.getElementById(`maxChoicesInput`).value=e.maxChoices??1;let i=document.getElementById(`exactChoicesInput`);i&&(i.value=e.exactChoices??1);let a=document.getElementById(`ballotChoicesRangeBox`),o=document.getElementById(`ballotChoicesExactBox`);a&&a.classList.toggle(`hidden`,t===`exact`),o&&o.classList.toggle(`hidden`,t!==`exact`),document.getElementById(`hideResultsCheckbox`).checked=!!e.hideResultsDuringTally,document.getElementById(`quorumEnabledCheckbox`).checked=!!e.quorumEnabled,document.getElementById(`quorumMinInput`).value=e.quorumMinAttendees||50,document.getElementById(`quorumInputBox`).classList.toggle(`hidden`,!e.quorumEnabled),document.getElementById(`minVotesTypeSelect`).value=e.minVotesType||`none`,document.getElementById(`minVotesValueInput`).value=e.minVotesValue||``,bt(e.minVotesType||`none`),document.querySelectorAll(`input[name="electionDurationMode"]`).forEach(t=>{t.checked=t.value===(e.electionDurationMode||`single`)}),document.getElementById(`electionStartDateInput`).value=e.electionStartDate||z(),document.getElementById(`electionEndDateInput`).value=e.electionEndDate||e.electionStartDate||z(),document.getElementById(`votingOpenTimeInput`).value=e.votingOpenTime||``,document.getElementById(`votingCloseTimeInput`).value=e.votingCloseTime||``,St(e.electionDurationMode||`single`),document.getElementById(`tallyDateInput`).value=e.tallyDate||z(),document.getElementById(`tallyStartTimeInput`).value=e.tallyStartTime||B(),document.getElementById(`tallyEndAutoCheckbox`).checked=e.tallyEndAuto!==!1,document.getElementById(`tallyEndDateInput`).value=e.tallyEndDate||z(),document.getElementById(`tallyEndTimeInput`).value=e.tallyEndTime||``,wt(e.tallyEndAuto!==!1),jt(),zt(),Xt(),$t(),an(),en(),fn()}var Y=[{id:`rules`,cardId:`votingRulesCard`},{id:`schedule`,cardId:`scheduleCard`},{id:`boxes`,cardId:`boxesCard`},{id:`candidates`,cardId:`candidatesCard`},{id:`committee`,cardId:`committeeCard`}],sn=`rules`;function cn(e){Y.some(t=>t.id===e)&&(sn=e,fn())}function ln(){let e=Y.findIndex(e=>e.id===sn);e>=0&&e<Y.length-1&&(sn=Y[e+1].id,fn())}function un(){let e=Y.findIndex(e=>e.id===sn);e>0&&(sn=Y[e-1].id,fn())}function dn(){let e=V.settings,t=document.getElementById(`setupSummaryRules`);t&&(t.textContent=e.title&&e.title.trim()?e.title.trim():`عدد المقاعد: ${e.winnersCount||1}`);let n=document.getElementById(`setupSummarySchedule`);n&&(n.textContent=e.tallyDate||z());let r=document.getElementById(`setupSummaryBoxes`);r&&(r.textContent=e.boxMode===`multiple`?`${V.boxes.length} صناديق`:`صندوق واحد`);let i=document.getElementById(`setupSummaryCandidates`);i&&(i.textContent=`${V.candidates.length} مرشح`);let a=document.getElementById(`setupSummaryCommittee`);a&&(a.textContent=`${(V.committeeMembers||[]).length} أعضاء • ${(V.observers||[]).length} حضور`);let o=document.getElementById(`setupReadinessHint`);o&&(V.candidates.length===0?(o.className=`p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-900`,o.textContent=`أضف مرشحاً واحداً على الأقل قبل بدء الفرز.`):(o.className=`p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-900`,o.textContent=`جاهز لبدء الفرز (${V.candidates.length} مرشح).`))}function fn(){let e=Math.max(0,Y.findIndex(e=>e.id===sn)),t=Y[e];sn=t.id,Y.forEach(e=>{let n=document.getElementById(e.cardId);n&&n.classList.toggle(`hidden`,e.id!==t.id)}),document.querySelectorAll(`.setup-step-btn`).forEach(e=>{let n=e.getAttribute(`data-setup-step`)===t.id,r=e.querySelector(`.setup-step-num`),i=e.querySelector(`.setup-step-sub`);n?(e.className=`setup-step-btn w-full text-right p-3 rounded-xl border transition flex items-start gap-2.5 bg-civic-900 text-white border-civic-900 shadow-sm`,e.setAttribute(`aria-current`,`step`),r&&(r.className=`setup-step-num w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 bg-white text-civic-900`),i&&(i.className=`setup-step-sub block text-[11px] truncate mt-0.5 text-civic-100`)):(e.className=`setup-step-btn w-full text-right p-3 rounded-xl border transition flex items-start gap-2.5 bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200`,e.removeAttribute(`aria-current`),r&&(r.className=`setup-step-num w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 bg-civic-100 text-civic-900`),i&&(i.className=`setup-step-sub block text-[11px] truncate mt-0.5 text-slate-600`))});let n=document.getElementById(`setupSidebarProgress`);n&&(n.textContent=`${e+1} / ${Y.length}`);let r=document.getElementById(`setupStepCounter`);r&&(r.textContent=`صفحة ${e+1} من ${Y.length}`);let i=document.getElementById(`setupPrevBtn`);i&&(i.disabled=e===0);let a=document.getElementById(`setupNextBtn`);a&&a.classList.toggle(`hidden`,e===Y.length-1);let o=document.getElementById(`setupFinishToTallyBtn`);o&&o.classList.toggle(`hidden`,e!==Y.length-1),dn()}function pn(){return n(V.ballots,V.candidates)}function mn(){return r(V.ballots,V.candidates)}function hn(){return et?(W(`⛔ تم إيقاف الفرز بسبب فشل الحفظ في قاعدة بيانات المتصفح (IndexedDB).`,`error`),!1):V.resultApproved?(W(`تم اعتماد النتيجة نهائياً ولا يمكن تعديل الفرز.`,`warning`),!1):V.tallyFinished?(W(`تم إنهاء عملية الفرز؛ لتعديل الفرز اضغط "إعادة فتح الفرز".`,`warning`),!1):!V.tallyPaused||(W(`عملية الفرز متوقفة مؤقتاً؛ اضغط "استئناف عملية الفرز" للمتابعة.`,`warning`),!1)}function gn(e){hn()&&(I.has(e)?(I.delete(e),dt(420,.05)):(I.add(e),dt(620,.06)),bn())}function _n(){I.clear(),bn()}function vn(){let e=V.settings;if((e.ballotChoicesMode===`exact`?`exact`:`range`)==`exact`){let t=Math.max(1,parseInt(e.exactChoices,10)||1);return t===1?`رقم ثابت: مرشح واحد (1) بالضبط`:`رقم ثابت: ${t} مرشحين بالضبط`}let t=Math.max(0,parseInt(e.minChoices,10)||0),n=Math.max(0,parseInt(e.maxChoices,10)||0);return t>0&&n>0?t===n?t===1?`مرشح واحد (1)`:`${t} مرشحين`:`من ${t} إلى ${n} مرشحين`:t>0?`الحد الأدنى ${t} (بدون حد أقصى)`:n>0?n===1?`الحد الأقصى: مرشح واحد (1)`:`الحد الأقصى: ${n} مرشحين`:``}function yn(e){return i(e,V.settings)}function bn(){let e=I.size,t=yn(e),n=e>0&&!t.valid,r=document.getElementById(`selectedCountBadge`);r&&(r.textContent=t.badgeText);let i=document.getElementById(`overLimitAlert`),a=document.getElementById(`overLimitAlertText`);i&&i.classList.toggle(`hidden`,!n),a&&n&&(a.textContent=`⚠️ ${t.reason} — ستُسجّل الورقة كـ «ورقة باطلة» مع تجميع صوت باطل لكل مرشح من المختارين (${e}).`);let o=document.getElementById(`submitValidBtn`);o&&(o.disabled=e===0,o.classList.toggle(`opacity-50`,e===0),n?(o.className=`py-3.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-black shadow-sm transition flex items-center justify-center gap-2`,o.innerHTML=`<span>⚠️ تسجيل ورقة باطلة (${e})</span><span class="text-[11px] opacity-80">(Enter)</span>`):(o.className=`py-3.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black shadow-sm transition flex items-center justify-center gap-2`+(e===0?` opacity-50`:``),o.innerHTML=`<span>✅ اعتماد صوت صحيح</span><span class="text-[11px] opacity-80">(Enter)</span>`)),document.querySelectorAll(`[data-tally-cand-id]`).forEach(e=>{let t=e.getAttribute(`data-tally-cand-id`),n=I.has(t);e.classList.toggle(`candidate-card-selected`,n);let r=e.querySelector(`.cand-check-indicator`);r&&(r.textContent=n?`✓`:``,r.className=n?`cand-check-indicator w-6 h-6 rounded-lg bg-emerald-700 text-white text-xs font-black flex items-center justify-center shrink-0`:`cand-check-indicator w-6 h-6 rounded-lg border border-slate-300 bg-white text-xs font-black flex items-center justify-center shrink-0`)})}function xn(e){if(V.settings.boxMode!==`multiple`)return;let t=V.boxes.find(t=>t.id===e);if(!t||!t.capacity||t.capacity<=0)return;let n=V.ballots.filter(t=>t.boxId===e).length;n>=t.capacity&&W(`اكتمل عدد أوراق "${t.name}" (${n}/${t.capacity}). يمكنك الانتقال للصندوق التالي.`,`warning`)}function Sn(e){$e=e||``;let t=document.getElementById(`quickUndoBanner`),n=document.getElementById(`quickUndoText`);t&&n&&($e&&!V.tallyFinished&&!V.resultApproved&&!V.tallyPaused?(n.textContent=$e,t.classList.remove(`hidden`)):t.classList.add(`hidden`))}function Cn(){if(!hn())return;let e=I.size;if(e===0){W(`اختر مرشحاً واحداً على الأقل لاعتماد الصوت الصحيح، أو اختر "ورقة فارغة".`,`warning`);return}let t=yn(e),n=V.settings.boxMode===`multiple`?V.activeBoxId:V.boxes[0]?.id||`box_1`;if(!t.valid){let e=Array.from(I),r=U(`bal`);V.ballots.push({id:r,type:`invalid`,candidateIds:e,invalidReason:t.reason,boxId:n,timestamp:new Date().toISOString()}),I.clear(),H(),R(`BALLOT_ADD`,n,{ballotId:r,ballotType:`invalid`,candidateIds:e,invalidReason:t.reason}),dt(260,.12,`sawtooth`),X(),Sn(`تم تسجيل الورقة #${V.ballots.length} كـ «ورقة باطلة» (${e.length} اختيار).`),xn(n),W(`تم تسجيل الورقة كـ «ورقة باطلة» وإضافة صوت باطل لكل مرشح من المختارين (${e.length}).`,`warning`);return}let r=Array.from(I),i=U(`bal`);V.ballots.push({id:i,type:`valid`,candidateIds:r,boxId:n,timestamp:new Date().toISOString()}),I.clear(),H(),R(`BALLOT_ADD`,n,{ballotId:i,ballotType:`valid`,candidateIds:r}),dt(760,.09),X(),Sn(`تم اعتماد الورقة #${V.ballots.length} (صوت صحيح — ${r.length} مرشح).`),xn(n)}function wn(){if(!hn())return;let e=V.settings.boxMode===`multiple`?V.activeBoxId:V.boxes[0]?.id||`box_1`,t=U(`bal`);V.ballots.push({id:t,type:`blank`,candidateIds:[],boxId:e,timestamp:new Date().toISOString()}),I.clear(),H(),R(`BALLOT_ADD`,e,{ballotId:t,ballotType:`blank`,candidateIds:[]}),dt(480,.09),X(),Sn(`تم تسجيل الورقة #${V.ballots.length} (ورقة فارغة).`),xn(e)}function Tn(){if(!hn())return;let e=V.settings.boxMode===`multiple`?V.activeBoxId:V.boxes[0]?.id||`box_1`,t=Array.from(I),n=t.length>0?yn(t.length):{valid:!0,reason:``},r=U(`bal`),i=n.valid?``:n.reason;V.ballots.push({id:r,type:`invalid`,candidateIds:t,invalidReason:i,boxId:e,timestamp:new Date().toISOString()}),I.clear(),H(),R(`BALLOT_ADD`,e,{ballotId:r,ballotType:`invalid`,candidateIds:t,invalidReason:i}),dt(260,.12,`sawtooth`),X(),Sn(`تم تسجيل الورقة #${V.ballots.length} (صوت باطل).`),xn(e),t.length>0&&W(`تم تسجيل الورقة كـ «ورقة باطلة» وإضافة صوت باطل لكل مرشح من المختارين (${t.length}).`,`warning`)}function En(){V.tallyFinished||V.resultApproved?W(`عملية الفرز منتهية بالفعل.`,`info`):V.tallyPaused?An():Dn()}function Dn(){let e=document.getElementById(`pauseReasonInput`);e&&(e.value=``);let t=document.getElementById(`pauseTallyModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function On(){let e=document.getElementById(`pauseTallyModal`);e&&e.classList.add(`hidden`)}function kn(){let e=document.getElementById(`pauseReasonInput`),t=e?e.value.trim():``;if(!t){W(`يرجى ذكر سبب إيقاف عملية الفرز.`,`warning`),e&&e.focus();return}Array.isArray(V.pauseLogs)||(V.pauseLogs=[]);let n=U(`pause`),r=z(),i=B();V.pauseLogs.push({id:n,reason:t,pausedDate:r,pausedAt:i,pausedIso:new Date().toISOString(),resumedDate:``,resumedAt:``,resumedIso:``}),V.tallyPaused=!0,I.clear(),On(),H(),R(`TALLY_PAUSE`,null,{pauseId:n,reason:t,pausedDate:r,pausedAt:i}),X(),Sn(``),W(`تم إيقاف عملية الفرز مؤقتاً وتعطيل لوحة التصويت.`,`warning`)}function An(){if(!V.tallyPaused)return;Array.isArray(V.pauseLogs)||(V.pauseLogs=[]);let e=null;for(let t=V.pauseLogs.length-1;t>=0;t--)if(!V.pauseLogs[t].resumedIso){V.pauseLogs[t].resumedDate=z(),V.pauseLogs[t].resumedAt=B(),V.pauseLogs[t].resumedIso=new Date().toISOString(),e=V.pauseLogs[t];break}V.tallyPaused=!1,H(),e&&R(`TALLY_RESUME`,null,{pauseId:e.id,resumedDate:e.resumedDate,resumedAt:e.resumedAt}),X();let t=document.getElementById(`pauseTallyBtn`);t&&document.activeElement===t&&t.blur(),document.activeElement&&document.activeElement.closest&&document.activeElement.closest(`#tallyPausedBanner`)&&document.activeElement.blur(),W(`تم استئناف عملية الفرز وتفعيل لوحة التصويت.`,`success`)}function jn(){if(!hn())return;if(V.ballots.length===0){W(`لا توجد أوراق مسجلة للتراجع عنها.`,`info`);return}let e=V.ballots.pop();I.clear(),Xn(`void_undo`,`↩️ تراجع عن آخر ورقة`,`إلغاء الورقة (${e.id})`),H(),R(`BALLOT_VOID`,e.boxId||null,{targetBallotId:e.id,reason:`undo`}),dt(360,.08),X(),Sn(``),W(`تم التراجع عن آخر ورقة مسجلة وتوثيق الإجراء في السجل`,`info`)}function Mn(e){if(!hn())return;let t=V.ballots.find(t=>t.id===e);t&&(V.ballots=V.ballots.filter(t=>t.id!==e),Xn(`void_delete`,`🗑️ حذف ورقة من السجل`,`حذف الورقة (${t.id})`),H(),R(`BALLOT_VOID`,t.boxId||null,{targetBallotId:t.id,reason:`delete`}),X(),Sn(``),W(`تم حذف الورقة من السجل وإعادة الحساب وتوثيق الإجراء`,`info`))}function Nn(e){V.activeBoxId=e,H(),X()}function Pn(){let e=V.boxes.findIndex(e=>e.id===V.activeBoxId);e>=0&&e<V.boxes.length-1?(V.activeBoxId=V.boxes[e+1].id,H(),X(),W(`تم الانتقال إلى "${V.boxes[e+1].name}"`,`success`)):W(`هذا هو الصندوق الأخير في القائمة.`,`info`)}function Fn(){V.settings.tallyEndAuto!==!1&&(V.settings.tallyEndDate=z(),V.settings.tallyEndTime=B(),H()),mt(`results`)}function X(){let t=V.ballots.length,n=V.ballots.filter(e=>e.type===`valid`).length,r=V.ballots.filter(e=>e.type===`blank`).length,i=V.ballots.filter(e=>e.type===`invalid`).length;document.getElementById(`statTotalBallots`).textContent=t,document.getElementById(`statValidBallots`).textContent=n,document.getElementById(`statBlankBallots`).textContent=r,document.getElementById(`statInvalidBallots`).textContent=i,document.getElementById(`navTallyCount`).textContent=t,document.getElementById(`currentBallotNumber`).textContent=t+1;let a=vn();document.getElementById(`tallyRuleHint`).textContent=a?`شرط صحة الورقة: ${a} — وأي اختيار يخالف الشرط يُسجّل كورقة باطلة مع تجميع الأصوات الباطلة لكل مرشح.`:`الاختيار مفتوح لأي عدد من المرشحين في الورقة الواحدة`;let o=document.getElementById(`activeBoxBanner`);if(V.settings.boxMode===`multiple`&&V.boxes.length>0){o.classList.remove(`hidden`),V.boxes.some(e=>e.id===V.activeBoxId)||(V.activeBoxId=V.boxes[0].id);let t=V.boxes.find(e=>e.id===V.activeBoxId)||V.boxes[0],n=V.boxes.findIndex(e=>e.id===t.id),r=V.ballots.filter(e=>e.boxId===t.id).length;document.getElementById(`activeBoxTitle`).textContent=`${t.name} (${n+1} من ${V.boxes.length})`,document.getElementById(`activeBoxProgressText`).textContent=t.capacity>0?`تم فرز ${r} من أصل ${t.capacity} ورقة`:`تم فرز ${r} ورقة في هذا الصندوق`;let i=document.getElementById(`activeBoxSelector`);i.innerHTML=V.boxes.map(n=>{let r=V.ballots.filter(e=>e.boxId===n.id).length;return`<option value="${n.id}" ${n.id===t.id?`selected`:``}>${e(n.name)} (${r}${n.capacity>0?`/`+n.capacity:``})</option>`}).join(``),document.getElementById(`nextBoxBtn`).classList.toggle(`hidden`,n>=V.boxes.length-1);let a=document.getElementById(`activeBoxProgressBarWrap`),s=document.getElementById(`activeBoxProgressBar`);if(t.capacity>0){a.classList.remove(`hidden`);let e=Math.min(100,Math.round(r/t.capacity*100));s.style.width=`${e}%`}else a.classList.add(`hidden`)}else o.classList.add(`hidden`);let s=pn(),c=mn(),l=!!V.settings.hideResultsDuringTally,u=document.getElementById(`tallyCandidatesGrid`),d=V.candidates.length<=9;u.innerHTML=V.candidates.map((t,n)=>{let r=d&&n<9?`<span class="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-black">${n+1}</span>`:`<span></span>`,i=c[t.id]||0,a=l?`<span class="text-[11px] text-slate-400 font-semibold">مخفي</span>`:`<div class="flex items-center gap-1.5 flex-wrap justify-end">
              <span class="px-2 py-0.5 rounded-full bg-civic-50 text-civic-900 text-xs font-extrabold">${s[t.id]||0} صوت</span>
              ${i>0?`<span class="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-extrabold">باطل: ${i}</span>`:``}
            </div>`;return`
          <button type="button" data-tally-cand-id="${t.id}" data-ev="click" data-fn="toggleCandidateSelection" data-arg="${t.id}"
            class="text-right p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border-2 border-slate-200 transition flex flex-col justify-between gap-2">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="text-sm font-black text-slate-900 leading-snug">${e(t.name)}</p>
                ${t.symbol?`<span class="text-xs text-slate-500 font-semibold block mt-0.5">${e(t.symbol)}</span>`:``}
              </div>
              <span class="cand-check-indicator w-6 h-6 rounded-lg border border-slate-300 bg-white text-xs font-black flex items-center justify-center shrink-0"></span>
            </div>
            <div class="flex items-center justify-between pt-2 border-t border-slate-200/70">
              ${r}
              ${a}
            </div>
          </button>`}).join(``),bn();let f=document.getElementById(`tallyTopCandidatesCard`),p=document.getElementById(`tallyTopCandidatesList`);if(f&&p){if(l)f.classList.add(`hidden`);else{f.classList.remove(`hidden`);let t=V.candidates.map(e=>({...e,votes:s[e.id]||0,invalidVotes:c[e.id]||0})).sort((e,t)=>t.votes-e.votes).slice(0,5);p.innerHTML=t.length===0||n===0?`<p class="text-xs text-slate-400 text-center py-3">لم تُسجل أصوات صحيحة بعد.</p>`:t.map((t,r)=>{let i=n>0?(t.votes/n*100).toFixed(1):`0.0`;return`
                <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-6 h-6 rounded-lg ${r===0&&t.votes>0?`bg-emerald-700 text-white`:`bg-slate-200 text-slate-700`} text-[11px] font-black flex items-center justify-center shrink-0">${r+1}</span>
                    <div class="min-w-0">
                      <p class="text-xs font-extrabold text-slate-900 truncate">${e(t.name)}</p>
                      ${t.symbol?`<span class="text-[10px] text-slate-500 font-semibold block truncate">${e(t.symbol)}</span>`:``}
                    </div>
                  </div>
                  <div class="text-left shrink-0">
                    <span class="block text-xs font-black text-civic-900">${t.votes} صوت</span>
                    <span class="block text-[10px] font-bold text-slate-500">${i}%${t.invalidVotes>0?` · <span class="text-rose-700">باطل: ${t.invalidVotes}</span>`:``}</span>
                  </div>
                </div>`}).join(``)}}let m=!!V.resultApproved,h=!!(V.tallyFinished||m),g=!h&&!!V.tallyPaused,_=h||g,v=Array.isArray(V.pauseLogs)?V.pauseLogs:[],y=Array.isArray(V.workflowLogs)?V.workflowLogs:[],b=document.getElementById(`tallyFinishedBanner`),x=document.getElementById(`tallyPausedBanner`),S=document.getElementById(`tallyBoardArea`),C=document.getElementById(`pauseTallyBtn`),w=document.getElementById(`undoBallotBtn`);if(b&&(b.classList.toggle(`hidden`,!h),h)){let e=document.getElementById(`tallyFinishedTitle`),t=document.getElementById(`tallyFinishedSubtext`),n=document.getElementById(`tallyReopenFromBannerBtn`);e&&(e.textContent=m?`🔒 تم اعتماد النتيجة نهائياً — لوحة الفرز مغلقة تماماً`:`🔒 تم إنهاء عملية الفرز (نتيجة أولية) — لوحة الفرز غير نشطة`),t&&(t.textContent=m?`لا يمكن إعادة فتح الفرز أو تعديل البيانات بعد الاعتماد النهائي.`:`يمكنك معاينة وطباعة النتيجة الأولية من صفحة النتيجة، أو إعادة فتح الفرز مع ذكر السبب.`),n&&n.classList.toggle(`hidden`,m)}if(x&&(x.classList.toggle(`hidden`,!g),g)){let e=v.slice().reverse().find(e=>!e.resumedIso)||v[v.length-1],t=document.getElementById(`tallyPausedReasonText`),n=document.getElementById(`tallyPausedTimeText`);t&&(t.textContent=e?`السبب: ${e.reason}`:``),n&&(n.textContent=e?`وقت الإيقاف: ${e.pausedDate} ${e.pausedAt}`:``)}S&&(_?(S.style.opacity=`0.45`,S.style.pointerEvents=`none`,S.style.filter=`grayscale(45%)`,S.setAttribute(`aria-disabled`,`true`),S.querySelectorAll(`button`).forEach(e=>{e.disabled=!0})):(S.style.opacity=``,S.style.pointerEvents=``,S.style.filter=``,S.removeAttribute(`aria-disabled`),S.querySelectorAll(`button`).forEach(e=>{e.id!==`submitValidBtn`&&(e.disabled=!1)}))),w&&(w.disabled=_,w.style.opacity=_?`0.45`:``,w.style.pointerEvents=_?`none`:``),C&&(C.disabled=h,C.style.opacity=h?`0.45`:``,C.style.pointerEvents=h?`none`:``,g?(C.textContent=`▶️ استئناف عملية الفرز`,C.className=`px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black shadow-sm transition`):(C.textContent=`⏸️ إيقاف عملية الفرز`,C.className=`px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-black shadow-sm transition`)),document.getElementById(`logCountBadge`).textContent=`${t} ورقة`;let T=document.getElementById(`ballotLogContainer`),E={};V.candidates.forEach(e=>{E[e.id]=e.name});let D={};V.boxes.forEach(e=>{D[e.id]=e.name});let O=[];V.ballots.forEach((e,t)=>{O.push({kind:`ballot`,num:t+1,item:e,sortMs:e.timestamp&&Date.parse(e.timestamp)||t})}),v.forEach((e,t)=>{O.push({kind:`pause`,item:e,sortMs:e.pausedIso&&Date.parse(e.pausedIso)||t+.1}),e.resumedIso&&O.push({kind:`resume`,item:e,sortMs:Date.parse(e.resumedIso)||t+.2})}),y.forEach((e,t)=>{O.push({kind:`workflow`,item:e,sortMs:e.iso&&Date.parse(e.iso)||t+.3})}),O.length===0?T.innerHTML=`<p class="text-xs text-slate-400 text-center py-6">لا توجد أوراق مسجلة بعد.</p>`:(O.sort((e,t)=>t.sortMs-e.sortMs),T.innerHTML=O.map(t=>{if(t.kind===`workflow`){let n=t.item,r=n.action===`approve`?`bg-emerald-700 text-white`:n.action===`reopen`?`bg-amber-500 text-slate-950`:`bg-civic-900 text-white`;return`
            <div class="p-2.5 rounded-xl border ${n.action===`approve`?`bg-emerald-50 border-emerald-200`:n.action===`reopen`?`bg-amber-50 border-amber-300`:`bg-civic-50 border-civic-200`} space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${r}">${e(n.label||n.action)}</span>
                <span class="text-[10px] font-bold text-slate-600">${e(n.date||``)} ${e(n.time||``)}</span>
              </div>
              ${n.reason?`<p class="text-xs font-bold text-slate-800 leading-snug">السبب / البيان: ${e(n.reason)}</p>`:``}
            </div>`}if(t.kind===`pause`){let n=t.item;return`
            <div class="p-2.5 rounded-xl bg-amber-50 border border-amber-300 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500 text-slate-950">⏸️ إيقاف الفرز</span>
                <span class="text-[10px] font-bold text-amber-800">${e(n.pausedDate||``)} ${e(n.pausedAt||``)}</span>
              </div>
              <p class="text-xs font-bold text-amber-950 leading-snug">السبب: ${e(n.reason||`-`)}</p>
            </div>`}if(t.kind===`resume`){let n=t.item;return`
            <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-700 text-white">▶️ استئناف الفرز</span>
                <span class="text-[10px] font-bold text-emerald-800">${e(n.resumedDate||``)} ${e(n.resumedAt||``)}</span>
              </div>
              <p class="text-[11px] font-semibold text-emerald-900 truncate">استئناف بعد: ${e(n.reason||`-`)}</p>
            </div>`}let n=t.item,r=t.num,i=``,a=``;if(n.type===`valid`)i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">صحيح</span>`,a=(n.candidateIds||[]).map(t=>e(E[t]||``)).join(`، `);else if(n.type===`blank`)i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">فارغ</span>`,a=`ورقة بيضاء بدون اختيارات`;else{i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800">باطل</span>`;let t=(n.candidateIds||[]).map(t=>e(E[t]||``)).filter(Boolean).join(`، `);a=t?`المختارون (غير صحيح): ${t}`:`صوت غير صحيح`}let o=V.settings.boxMode===`multiple`&&D[n.boxId]?`<span class="text-[10px] text-slate-400 font-bold">[${e(D[n.boxId])}]</span>`:``;return`
          <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-xs font-black text-slate-800">#${r}</span>
                ${i}
                ${o}
              </div>
              <p class="text-xs text-slate-600 truncate mt-0.5">${a}</p>
            </div>
            ${_?``:`<button type="button" data-ev="click" data-fn="deleteBallotById" data-arg="${e(n.id)}" title="حذف الورقة" aria-label="حذف الورقة"
              class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold shrink-0">✕</button>`}
          </div>`}).join(``))}function In(){return o(V)}var Ln=null;function Rn(e,t){if(V.resultApproved){or();return}let n=(V.candidates||[]).find(t=>t.id===e),r=V.statusOverrides[e]||`auto`;if(r===t)return;Ln={candId:e,prevVal:r,newVal:t};let i=document.getElementById(`statusOverrideSummary`),a=document.getElementById(`statusOverrideReasonInput`);i&&(i.textContent=`المرشح: ${n?n.name:e} — من "${Hn(r===`auto`?`lost`:r)}" إلى "${t===`auto`?`تلقائي`:Hn(t)}"`),a&&(a.value=``);let o=document.getElementById(`statusOverrideModal`);o&&o.classList.remove(`hidden`),a&&setTimeout(()=>a.focus(),50)}function zn(){Ln=null;let e=document.getElementById(`statusOverrideModal`);e&&e.classList.add(`hidden`),or()}async function Bn(){if(!Ln)return;let e=document.getElementById(`statusOverrideReasonInput`),t=e?e.value.trim():``;if(!t){W(`يرجى كتابة السبب الرسمي لتعديل حالة المرشح.`,`warning`),e&&e.focus();return}let{candId:n,prevVal:r,newVal:i}=Ln;Ln=null;let a=document.getElementById(`statusOverrideModal`);a&&a.classList.add(`hidden`),await R(`STATUS_OVERRIDE`,null,{candidateId:n,previousValue:r,newValue:i,reason:t,coordinatorId:P}),V.statusOverrides=he(V.events),H(),or(),W(`تم توثيق تعديل حالة المرشح في سجل الأحداث.`,`success`)}function Vn(e){return e===`winner`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">🏆 فائز</span>`:e===`runoff`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800">🔄 جولة إعادة</span>`:e===`no_quorum`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-200 text-slate-700">معلق (عدم اكتمال النصاب)</span>`:`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">لم يوفق</span>`}function Hn(e){return e===`winner`?`فائز`:e===`runoff`?`جولة إعادة`:e===`no_quorum`?`معلق (عدم اكتمال النصاب)`:`لم يوفق`}function Un(){let e=V.settings;return{electionDateStr:e.electionDurationMode===`multi`?`من ${e.electionStartDate||`-`} إلى ${e.electionEndDate||`-`}`:`${e.electionStartDate||`-`}`,votingHoursStr:e.votingOpenTime||e.votingCloseTime?`فتح اللجان: ${e.votingOpenTime||`-`} — إغلاق اللجان: ${e.votingCloseTime||`-`}`:``,startStr:`${e.tallyDate||`-`} الساعة ${e.tallyStartTime||`-`}`,endStr:e.tallyEndDate?`${e.tallyEndDate}${e.tallyEndTime?` الساعة `+e.tallyEndTime:``}`:`جاري الفرز`,approvalStr:e.approvalDate?`${e.approvalDate}${e.approvalTime?` الساعة `+e.approvalTime:``}`:``}}function Wn(){let e=z(),t=B();V.settings.resultsTallyEndMode=`now`,V.settings.tallyEndDate=e,V.settings.tallyEndTime=t,H(),or(),W(`تم ضبط تاريخ وساعة نهاية الفرز على الوقت الحالي (الآن).`,`info`)}function Gn(){let e=V.settings;e.resultsTallyEndMode=`setup`,e.tallyEndDate=e.tallyEndDate||e.tallyDate||e.electionStartDate||z(),e.tallyEndTime=e.tallyEndTime||e.tallyStartTime||B(),H(),or(),W(`تم استيراد تاريخ وساعة نهاية الفرز من بيانات الصفحة الأولى.`,`info`)}function Kn(){let e=document.getElementById(`resultsTallyEndDate`),t=document.getElementById(`resultsTallyEndTime`);V.settings.resultsTallyEndMode=`manual`,e&&(V.settings.tallyEndDate=e.value),t&&(V.settings.tallyEndTime=t.value),H();let n=Un(),r=document.getElementById(`resultsMetaSubtitle`);if(r){let e=n.votingHoursStr?` (${n.votingHoursStr})`:``;r.textContent=`تاريخ الانتخابات: ${n.electionDateStr}${e} | بدء الفرز: ${n.startStr} | نهاية الفرز: ${n.endStr}`}}function qn(){let e=z(),t=B();V.settings.approvalMode=`now`,V.settings.approvalDate=e,V.settings.approvalTime=t,H(),or(),W(`تم ضبط تاريخ وساعة الاعتماد والإعلان على الوقت الحالي (الآن).`,`info`)}function Jn(){let e=V.settings;e.approvalMode=`setup`,e.approvalDate=e.tallyEndDate||e.tallyDate||e.electionStartDate||z(),e.approvalTime=e.tallyEndTime||e.tallyStartTime||B(),H(),or(),W(`تم استيراد تاريخ وساعة الاعتماد والإعلان من الصفحة الأولى.`,`info`)}function Yn(){let e=document.getElementById(`resultsApprovalDate`),t=document.getElementById(`resultsApprovalTime`);V.settings.approvalMode=`manual`,e&&(V.settings.approvalDate=e.value),t&&(V.settings.approvalTime=t.value),H()}function Xn(e,t,n=``){Array.isArray(V.workflowLogs)||(V.workflowLogs=[]),V.workflowLogs.push({id:U(`wf`),action:e,label:t,reason:(n||``).trim(),date:z(),time:B(),iso:new Date().toISOString()})}function Zn(){if(V.resultApproved)return;let e=V.settings,t=z(),n=B();if(e.resultsTallyEndMode!==`now`&&e.tallyEndDate&&e.tallyEndTime||(e.tallyEndDate=e.tallyEndDate&&e.resultsTallyEndMode!==`now`?e.tallyEndDate:t,e.tallyEndTime=e.tallyEndTime&&e.resultsTallyEndMode!==`now`?e.tallyEndTime:n),V.tallyPaused&&Array.isArray(V.pauseLogs)){for(let e=V.pauseLogs.length-1;e>=0;e--)if(!V.pauseLogs[e].resumedIso){V.pauseLogs[e].resumedDate=t,V.pauseLogs[e].resumedAt=n,V.pauseLogs[e].resumedIso=new Date().toISOString();break}V.tallyPaused=!1}V.tallyFinished=!0,V.tallyFinishedIso=new Date().toISOString(),Xn(`finish`,`🏁 إنهاء عملية الفرز (نتيجة أولية)`,`نهاية الفرز: ${e.tallyEndDate} ${e.tallyEndTime}`),H(),R(`TALLY_FINISH`,null,{tallyEndDate:e.tallyEndDate,tallyEndTime:e.tallyEndTime}),G(),W(`تم إنهاء عملية الفرز بنجاح؛ التقرير جاهز للطباعة كنتيجة أولية، ويمكنك الآن اعتماد النتيجة نهائياً أو إعادة فتح الفرز.`,`success`)}function Qn(){if(V.resultApproved){W(`لا يمكن إعادة فتح الفرز بعد اعتماد النتيجة نهائياً.`,`error`);return}let e=document.getElementById(`reopenReasonInput`);e&&(e.value=``);let t=document.getElementById(`reopenTallyModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function $n(){let e=document.getElementById(`reopenTallyModal`);e&&e.classList.add(`hidden`)}function er(){if(V.resultApproved){$n();return}let e=document.getElementById(`reopenReasonInput`),t=e?e.value.trim():``;t?(V.tallyFinished=!1,Xn(`reopen`,`🔓 إعادة فتح عملية الفرز`,t),$n(),H(),R(`TALLY_REOPEN`,null,{reason:t}),mt(`tally`),W(`تمت إعادة فتح عملية الفرز وتسجيل السبب والوقت في السجل.`,`info`)):(W(`يرجى ذكر سبب إعادة فتح عملية الفرز.`,`warning`),e&&e.focus())}function tr(){if(!V.tallyFinished){W(`يرجى إنهاء عملية الفرز أولاً قبل الاعتماد النهائي.`,`warning`);return}if(V.resultApproved)return;let e=je(V.boxes,V.ballots,V.reconciliation);if(e.allClear)Nr(`تأكيد اعتماد النتيجة نهائياً`,`تنبيه هام: بعد اعتماد النتيجة نهائياً لا يمكن إعادة فتح الفرز أو تعديل القرارات أو الملاحظات أو أي بيانات أخرى، وستتحول كافة خانات الإدخال إلى وضع غير نشط (للقراءة فقط). هل أنت متأكد من الاعتماد النهائي؟`,()=>{rr()});else{W(e.blockingReasons[0]||`يرجى استكمال مطابقة العدد الورقي لكل صندوق قبل الاعتماد النهائي.`,`error`);let t=document.getElementById(`reconciliationCard`);t&&t.scrollIntoView&&t.scrollIntoView({behavior:`smooth`,block:`center`})}}async function nr(){let e=In(),t=V.settings,n=Un();return f(d({title:t.title||``,status:V.resultApproved?`approved`:`preliminary`,schedule:n,totals:{total:e.totalBallots,valid:e.validBallots,blank:e.blankBallots,invalid:e.invalidBallots},ranked:e.ranked.map(e=>({id:e.id,name:e.name,symbol:e.symbol||``,votes:e.votes,invalidVotes:e.invalidVotes||0,status:e.finalStatus})),decisionType:t.committeeDecisionType||``,decisionNotes:t.committeeDecision||``,committee:V.committeeMembers,observers:V.observers,reconciliation:V.reconciliation||{},statusOverrides:fr(),pauseLogs:V.pauseLogs||[],workflowLogs:V.workflowLogs||[]}))}async function rr(){let e=V.settings,t=z(),n=B();e.approvalMode!==`now`&&e.approvalDate&&e.approvalTime||(e.approvalDate=e.approvalDate&&e.approvalMode!==`now`?e.approvalDate:t,e.approvalTime=e.approvalTime&&e.approvalMode!==`now`?e.approvalTime:n),V.tallyFinished=!0,V.resultApproved=!0,V.approvedIso=new Date().toISOString();let r=await nr();V.approvedReportSha256=r,Xn(`approve`,`✅ اعتماد النتيجة نهائياً`,`${e.committeeDecisionType||`اعتماد النتيجة وإعلانها`} (${e.approvalDate} ${e.approvalTime}) | SHA-256: ${r.slice(0,16)}...`),H(),await R(`RESULT_APPROVE`,null,{decisionType:e.committeeDecisionType||`اعتماد النتيجة وإعلانها`,approvalDate:e.approvalDate,approvalTime:e.approvalTime,reportSha256:r}),G(),W(`تم اعتماد النتيجة نهائياً وتوثيق بصمة SHA-256 في سجل الأحداث؛ المحضر النهائي جاهز للطباعة PDF.`,`success`)}function ir(){let e=!!V.resultApproved,t=_t();[`stage-setup`,`stage-results`].forEach(t=>{let n=document.getElementById(t);n&&n.querySelectorAll(`input, select, textarea`).forEach(t=>{t.type!==`file`&&(t.closest&&t.closest(`#appLockSection`)||(t.disabled=e,t.style.opacity=e?`0.65`:``,t.style.cursor=e?`not-allowed`:``))})});let n=document.getElementById(`stage-results`);n&&n.querySelectorAll(`button[data-fn^="setResults"], button[data-fn^="importResults"]`).forEach(t=>{t.disabled=e,t.style.opacity=e?`0.45`:``,t.style.pointerEvents=e?`none`:``});let r=document.getElementById(`stage-setup`);r&&r.querySelectorAll(`button[type="submit"], button[data-fn*="add"], button[data-fn*="remove"], button[data-fn*="delete"], button[data-fn*="openBulk"], button[data-fn*="openEdit"], button[data-fn*="moveCandidate"]`).forEach(t=>{t.disabled=e,t.style.opacity=e?`0.45`:``,t.style.pointerEvents=e?`none`:``});let i=document.getElementById(`votingRulesCard`);if(i){let n=e||t;i.querySelectorAll(`input, select, textarea`).forEach(e=>{e.closest&&e.closest(`#appLockSection`)||(e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``)});let r=document.getElementById(`loadSampleDataBtn`);r&&(r.disabled=n,r.style.opacity=n?`0.45`:``,r.style.pointerEvents=n?`none`:``,r.style.cursor=n?`not-allowed`:``)}let a=document.getElementById(`votingRulesLockedBadge`);a&&a.classList.toggle(`hidden`,!t);let o=document.getElementById(`candidatesCard`);if(o){let n=e||t;o.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``}),o.querySelectorAll(`button`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.45`:``,e.style.pointerEvents=n?`none`:``,e.style.cursor=n?`not-allowed`:``})}let s=document.getElementById(`candidatesLockedBadge`);s&&s.classList.toggle(`hidden`,!t);let c=document.getElementById(`scheduleCard`);if(c){let n=e||t;c.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``})}let l=document.getElementById(`scheduleLockedBadge`);l&&l.classList.toggle(`hidden`,!t);let u=document.getElementById(`boxesCard`);if(u){let n=e||t;u.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``}),u.querySelectorAll(`button`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.45`:``,e.style.pointerEvents=n?`none`:``,e.style.cursor=n?`not-allowed`:``})}let d=document.getElementById(`boxesLockedBadge`);d&&d.classList.toggle(`hidden`,!t)}function ar(){return a(V.boxes,V.ballots,V.candidates)}function or(){let t=In(),n=V.settings,r=Un();document.getElementById(`resultsElectionTitle`).textContent=n.title||`النتيجة النهائية للفرز`;let i=r.votingHoursStr?` (${r.votingHoursStr})`:``;document.getElementById(`resultsMetaSubtitle`).textContent=`تاريخ الانتخابات: ${r.electionDateStr}${i} | بدء الفرز: ${r.startStr} | نهاية الفرز: ${r.endStr}`;let a=!!(V.tallyFinished||V.resultApproved),o=!!V.resultApproved,s=document.getElementById(`openPrintPreviewBtn`);s&&(s.disabled=!a,s.style.opacity=a?``:`0.45`,s.style.cursor=a?`pointer`:`not-allowed`,s.title=o?`معاينة وطباعة محضر الفرز النهائي المعتمد (PDF)`:a?`معاينة وطباعة النتيجة الأولية (PDF)`:`اضغط «إنهاء عملية الفرز» أسفل الصفحة لتفعيل المعاينة والطباعة`,s.innerHTML=o?`🖨️ معاينة وطباعة محضر الفرز المعتمد / PDF`:a?`🖨️ معاينة وطباعة النتيجة الأولية / PDF`:`🖨️ معاينة وطباعة محضر الفرز / PDF`);let c=document.getElementById(`resultApprovalStatusBox`),l=document.getElementById(`resultApprovalStatusText`),u=document.getElementById(`resultApprovalStatusBadge`),d=document.getElementById(`finishTallyProcessBtn`),f=document.getElementById(`postFinishActionsBox`);d&&d.classList.toggle(`hidden`,a),f&&f.classList.toggle(`hidden`,!a||o),c&&l&&u&&(o?(c.classList.remove(`hidden`),c.className=`p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2`,l.textContent=`✅ تم اعتماد النتيجة نهائياً (${n.committeeDecisionType||`اعتماد النتيجة وإعلانها`}) بتاريخ ${r.approvalStr||r.endStr} — كافة الخانات مغلقة للقراءة فقط.`,u.textContent=`معتمد نهائياً 🔒`,u.className=`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-700 text-white`):a?(c.classList.remove(`hidden`),c.className=`p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2`,l.textContent=`⏳ تم إنهاء عملية الفرز (${r.endStr}) — التقرير جاهز للطباعة كـ "نتيجة أولية"، ويمكنك الاعتماد النهائي أو إعادة فتح الفرز.`,u.textContent=`نتيجة أولية`,u.className=`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-500 text-slate-950`):c.classList.add(`hidden`));let p=document.getElementById(`quorumAlertBanner`);t.quorumMet?p.classList.add(`hidden`):(p.classList.remove(`hidden`),document.getElementById(`quorumAlertText`).textContent=`إجمالي الحضور الفعلي (${t.totalBallots} ورقة) أقل من الحد الأدنى المطلوب للنصاب القانوني (${t.quorumMin} ورقة). لذلك تم عرض نتائج الفرز دون إعلان فائزين، ويُرجى تدوين قرار اللجنة أدناه.`);let m=document.getElementById(`resultsSummaryGrid`);m.className=t.turnoutPct===null?`grid grid-cols-2 md:grid-cols-4 gap-3`:`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3`,m.innerHTML=`
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <span class="text-xs font-bold text-slate-500 block">إجمالي الأوراق</span>
          <span class="text-2xl font-black text-civic-900 mt-1 block">${t.totalBallots}</span>
        </div>
        <div class="bg-emerald-50 rounded-2xl border border-emerald-200 p-4 shadow-sm">
          <span class="text-xs font-bold text-emerald-700 block">الأصوات الصحيحة</span>
          <span class="text-2xl font-black text-emerald-800 mt-1 block">${t.validBallots}</span>
        </div>
        <div class="bg-amber-50 rounded-2xl border border-amber-200 p-4 shadow-sm">
          <span class="text-xs font-bold text-amber-700 block">الأوراق الفارغة</span>
          <span class="text-2xl font-black text-amber-800 mt-1 block">${t.blankBallots}</span>
        </div>
        <div class="bg-rose-50 rounded-2xl border border-rose-200 p-4 shadow-sm">
          <span class="text-xs font-bold text-rose-700 block">الأصوات الباطلة</span>
          <span class="text-2xl font-black text-rose-800 mt-1 block">${t.invalidBallots}</span>
        </div>
        ${t.turnoutPct===null?``:`
        <div class="bg-civic-50 rounded-2xl border border-civic-200 p-4 shadow-sm">
          <span class="text-xs font-bold text-civic-700 block">نسبة الحضور</span>
          <span class="text-2xl font-black text-civic-900 mt-1 block">${t.turnoutPct}%</span>
        </div>`}
      `;let h=`عدد المقاعد المطلوبة: ${n.winnersCount||1}`;t.requiredMinVotes>0&&(h+=` | الحد الأدنى المطلوب للفوز: ${t.requiredMinVotes} صوت`),document.getElementById(`resultsRuleSummary`).textContent=h;let g=document.getElementById(`resultsTableBody`);g.innerHTML=t.ranked.map((t,n)=>{let r=V.statusOverrides[t.id]||`auto`;return`
          <tr class="${t.finalStatus===`winner`?`bg-emerald-50/60`:t.finalStatus===`runoff`?`bg-amber-50/60`:``}">
            <td class="p-3 font-black text-slate-900">${n+1}</td>
            <td class="p-3 font-extrabold text-slate-900">${e(t.name)}</td>
            <td class="p-3 text-slate-600 font-semibold">${e(t.symbol||`-`)}</td>
            <td class="p-3 font-black text-civic-900 text-base">${t.votes}</td>
            <td class="p-3 font-extrabold ${t.invalidVotes>0?`text-rose-700`:`text-slate-400`}">${t.invalidVotes||0}</td>
            <td class="p-3 font-bold text-slate-700">${t.pctValid}%</td>
            <td class="p-3">${Vn(t.finalStatus)}</td>
            <td class="p-3">
              <select aria-label="تعديل حالة المرشح ${e(t.name)}" data-ev="change" data-fn="setCandidateStatusOverride" data-arg="${e(t.id)}" data-val="value" class="text-xs font-bold py-1 px-2 rounded-lg">
                <option value="auto" ${r===`auto`?`selected`:``}>تلقائي (${Hn(t.autoStatus)})</option>
                <option value="winner" ${r===`winner`?`selected`:``}>فائز</option>
                <option value="runoff" ${r===`runoff`?`selected`:``}>إعادة</option>
                <option value="lost" ${r===`lost`?`selected`:``}>لم يوفق</option>
              </select>
            </td>
          </tr>`}).join(``);let _=document.getElementById(`resultsBoxesSection`),v=document.getElementById(`resultsBoxesGrid`),y=document.getElementById(`resultsBoxesCandidatesWrap`);if(n.boxMode===`multiple`&&V.boxes.length>1){_.classList.remove(`hidden`);let n=ar();v.innerHTML=V.boxes.map(t=>{let r=n[t.id];return`
            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="font-black text-sm text-civic-900">${e(t.name)}</div>
              <div class="text-xs text-slate-600">الإجمالي: <strong>${r.totalBallots}</strong> | صحيح: <strong>${r.validBallots}</strong> | فارغ: <strong>${r.blankBallots}</strong> | باطل: <strong>${r.invalidBallots}</strong></div>
            </div>`}).join(``),y&&(V.boxes.length>1&&t.ranked.length>0?(y.classList.remove(`hidden`),y.innerHTML=`
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h4 class="text-sm font-black text-civic-900">نتائج وترتيب المرشحين في كل صندوق على حدة</h4>
                <span class="text-xs text-slate-500">ترتيب مستقل للمرشحين داخل كل صندوق حسب الأصوات الصحيحة (الأصوات غير الصحيحة منفصلة ولا تُحتسب)</span>
              </div>
              <div class="space-y-4">${V.boxes.map(t=>{let r=n[t.id],i=r.ranked.map((t,n)=>`
                <tr class="hover:bg-slate-50">
                  <td class="p-2.5 font-black text-slate-700">${n+1}</td>
                  <td class="p-2.5 font-black text-slate-900">${e(t.name)}</td>
                  <td class="p-2.5 text-slate-600 font-semibold">${e(t.symbol||`-`)}</td>
                  <td class="p-2.5 font-black text-civic-900 text-sm">${t.votes}</td>
                  <td class="p-2.5 font-extrabold ${t.invalidVotes>0?`text-rose-700`:`text-slate-400`}">${t.invalidVotes}</td>
                  <td class="p-2.5 font-bold text-slate-700">${t.pctValid}%</td>
                </tr>`).join(``);return`
                <div class="rounded-xl border border-slate-200 overflow-hidden bg-white">
                  <div class="bg-slate-50 border-b border-slate-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div class="font-black text-sm text-civic-900">📦 ${e(t.name)}</div>
                    <div class="text-xs text-slate-600">
                      إجمالي الأوراق: <strong>${r.totalBallots}</strong> |
                      صحيح: <strong class="text-emerald-700">${r.validBallots}</strong> |
                      فارغ: <strong>${r.blankBallots}</strong> |
                      باطل: <strong class="text-rose-700">${r.invalidBallots}</strong>
                    </div>
                  </div>
                  <div class="overflow-x-auto">
                    <table class="w-full text-right text-xs sm:text-sm">
                      <thead class="bg-slate-50 text-slate-700 border-b border-slate-200">
                        <tr>
                          <th class="p-2.5 font-extrabold">الترتيب</th>
                          <th class="p-2.5 font-extrabold">اسم المرشح</th>
                          <th class="p-2.5 font-extrabold">الرمز / الرقم</th>
                          <th class="p-2.5 font-extrabold">أصوات صحيحة</th>
                          <th class="p-2.5 font-extrabold">أصوات غير صحيحة</th>
                          <th class="p-2.5 font-extrabold">النسبة (من الصحيحة)</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-slate-100">${i}</tbody>
                      <tfoot class="bg-slate-50 border-t border-slate-200">
                        <tr>
                          <td colspan="3" class="p-2.5 font-black text-slate-800">إجمالي الأصوات الممنوحة للمرشحين في الصندوق</td>
                          <td class="p-2.5 font-black text-civic-900">${r.totalValidVotes}</td>
                          <td class="p-2.5 font-extrabold ${r.totalInvalidVotes>0?`text-rose-700`:`text-slate-400`}">${r.totalInvalidVotes}</td>
                          <td class="p-2.5 text-slate-500 text-xs">—</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>`}).join(``)}</div>`):(y.classList.add(`hidden`),y.innerHTML=``))}else _.classList.add(`hidden`),y&&(y.classList.add(`hidden`),y.innerHTML=``);let b=document.getElementById(`committeeDecisionTypeSelect`);b&&(b.value=n.committeeDecisionType||`اعتماد النتيجة وإعلانها`),document.getElementById(`committeeDecisionInput`).value=n.committeeDecision||``;let x=document.getElementById(`resultsTallyEndDate`),S=document.getElementById(`resultsTallyEndTime`);x&&(x.value=n.tallyEndDate||z()),S&&(S.value=n.tallyEndTime||B());let C=document.getElementById(`resultsApprovalDate`),w=document.getElementById(`resultsApprovalTime`);C&&(C.value=n.approvalDate||z()),w&&(w.value=n.approvalTime||B());let T=document.getElementById(`resultsCommitteeList`);T.innerHTML=V.committeeMembers.length>0?V.committeeMembers.map(t=>`<div>• <strong>${e(t.name)}</strong> (${e(t.role)})</div>`).join(``):`<span class="text-slate-400">لم تُسجّل بيانات أعضاء اللجنة.</span>`;let E=document.getElementById(`resultsObserversList`);E.innerHTML=V.observers.length>0?V.observers.map(t=>`<div>• <strong>${e(t.name)}</strong> — ${e(t.role)}${t.note?` (${e(t.note)})`:``}</div>`).join(``):`<span class="text-slate-400">لم يُسجّل حضور مراقبين أو مرشحين.</span>`,lr(),ur()}function sr(e,t){if(V.resultApproved)return;V.reconciliation&&typeof V.reconciliation==`object`||(V.reconciliation={});let n=t===``?null:parseInt(t,10),r=n!==null&&Number.isInteger(n)&&n>=0?n:null,i=V.reconciliation[e]||{};V.reconciliation[e]={...i,physicalCount:r,updatedAt:new Date().toISOString()};let a=V.ballots.filter(t=>t.boxId===e).length;H(),R(`RECONCILIATION_SET`,e,{boxId:e,physicalCount:r,recordedCount:a,matched:r!==null&&r===a}),lr()}function cr(e){if(V.resultApproved)return;let t=document.getElementById(`recOverrideReason_${e}`),n=t?t.value.trim():``;if(!n){W(`يرجى كتابة سبب التجاوز قبل الحفظ.`,`warning`),t&&t.focus();return}V.reconciliation&&typeof V.reconciliation==`object`||(V.reconciliation={});let r=V.reconciliation[e]||{},i=V.ballots.filter(t=>t.boxId===e).length;V.reconciliation[e]={...r,overrideReason:n,updatedAt:new Date().toISOString()},Xn(`reconciliation_override`,`⚠️ تجاوز فرق مطابقة الصندوق`,`${e}: ${n}`),H(),R(`RECONCILIATION_OVERRIDE`,e,{boxId:e,physicalCount:r.physicalCount??null,recordedCount:i,reason:n}),lr(),W(`تم حفظ مبرر التجاوز وتسجيله في سجل الأحداث.`,`info`)}function lr(){let t=document.getElementById(`reconciliationBoxesList`),n=document.getElementById(`reconciliationStatusBadge`);if(!t||!n)return;let r=je(V.boxes,V.ballots,V.reconciliation);r.allClear?(n.className=`px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800`,n.textContent=`المطابقة مكتملة ✓`):(n.className=`px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800`,n.textContent=`تتطلب المطابقة قبل الاعتماد`);let i=new Map;if(Array.isArray(V.mergedFromSources))for(let e of V.mergedFromSources)for(let t of e.boxIds||[])i.set(t,e.deviceId);let a=V.deviceReportedReconciliation&&typeof V.deviceReportedReconciliation==`object`?V.deviceReportedReconciliation:{};t.innerHTML=r.boxes.map(t=>{let n=e(t.boxId),r=i.get(t.boxId),o=a[t.boxId],s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">بانتظار الإدخال</span>`;t.status===`matched`?s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800">مطابق ✓</span>`:t.status===`mismatch_blocked`?s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-800">فرق: ${t.diff>0?`+`+t.diff:t.diff} (مقفل)</span>`:t.status===`mismatch_overridden`&&(s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800">فرق مبرر: ${t.diff>0?`+`+t.diff:t.diff}</span>`);let c=t.status===`mismatch_blocked`||t.status===`mismatch_overridden`,l=o&&typeof o.physicalCount==`number`&&t.physicalCount!==null&&o.physicalCount!==t.physicalCount,u=o&&typeof o.physicalCount==`number`&&t.physicalCount===null;return`
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="text-xs sm:text-sm font-extrabold text-slate-900">
                ${e(t.boxName)}
                <span class="text-xs font-semibold text-slate-600">(المسجل: ${t.recordedCount} ورقة)</span>
                ${r?`<span class="mr-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-civic-100 text-civic-900">جهاز: ${e(r.slice(0,8))}</span>`:``}
              </div>
              ${s}
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <label for="recPhysical_${n}" class="text-xs font-bold text-slate-700">العدد الورقي الفعلي:</label>
              <input type="number" id="recPhysical_${n}" min="0" value="${t.physicalCount===null?t.recordedCount:t.physicalCount}" data-ev="change" data-fn="updateBoxPhysicalCount" data-arg="${n}" data-val="value" placeholder="أدخل العدد الورقي..." class="w-36 text-xs font-bold" ${V.resultApproved?`disabled`:``}>
              ${t.physicalCount===null&&!V.resultApproved?`<button type="button" data-ev="click" data-fn="confirmBoxPhysicalCount" data-arg="${n}" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold">✓ تأكيد</button>`:``}
            </div>
            ${u?`<p class="text-[11px] font-semibold text-slate-600">ℹ️ العدد المُبلّغ من الجهاز المُصدِّر (معلوماتي فقط): ${o.physicalCount} — يلزم إدخال وتأكيد المنسق.</p>`:``}
            ${l?`<p class="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">⚠️ ملاحظة: الجهاز المُصدِّر (${e(o.deviceId.slice(0,8))}) سجّل عدداً ورقياً (${o.physicalCount}) يختلف عن إدخال المنسق (${t.physicalCount}).</p>`:``}
            ${c?`
              <div class="flex flex-wrap items-center gap-2 pt-1">
                <input type="text" id="recOverrideReason_${n}" aria-label="سبب تجاوز فرق الصندوق" value="${e(t.overrideReason)}" placeholder="اكتب سبب الفرق لتبرير التجاوز..." class="flex-1 min-w-0 text-xs font-semibold" ${V.resultApproved?`disabled`:``}>
                <button type="button" data-ev="click" data-fn="saveReconciliationOverride" data-arg="${n}" class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold" ${V.resultApproved?`disabled`:``}>حفظ التبرير</button>
              </div>
            `:``}
          </div>
        `}).join(``)}function ur(){let t=document.getElementById(`mergeSourcesCard`),n=document.getElementById(`mergeSourcesList`),r=document.getElementById(`mergeSourcesBadge`);if(!t||!n||!r)return;let i=V.mergedFromSources;!Array.isArray(i)||i.length===0?t.classList.add(`hidden`):(t.classList.remove(`hidden`),r.textContent=`${i.length} جهاز`,n.innerHTML=i.map((t,n)=>{let r=t.signatureStatus===`signed`?`<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold">موقّع ECDSA ✓</span>`:`<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-extrabold">غير موقّع (unsigned)</span>`,i=t.keyRotated?`<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-extrabold">🔑 مفتاح مُعاد توليده</span>`:``;return`
          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="font-extrabold text-slate-900">جهاز #${n+1}: ${e(t.deviceId)}</span>
              <span class="text-slate-600 mr-2">الصناديق: ${e((t.boxIds||[]).join(`, `))} | الأوراق: ${t.ballotCount}</span>
            </div>
            <div class="flex items-center gap-1.5">${i}${r}</div>
          </div>
        `}).join(``))}function dr(){let e=je(V.boxes,V.ballots,V.reconciliation),t={matched:`مطابق ✓`,overridden:`تجاوز مبرر`,mismatch:`فرق غير مبرر`,pending:`بانتظار المطابقة`};return(e.perBox||[]).map(e=>({boxName:e.boxName,recordedCount:e.recordedCount,physicalCount:e.physicalCount===null?null:e.physicalCount,diff:e.diff===null?null:e.diff,statusLabel:t[e.status]||e.status,overrideReason:e.overrideReason||``}))}function fr(){let e=new Map((V.candidates||[]).map(e=>[e.id,e.name+(e.symbol?` (${e.symbol})`:``)]));return(Array.isArray(V.events)?V.events:[]).filter(e=>e&&e.type===`STATUS_OVERRIDE`&&e.payload).map(t=>({candidateName:e.get(t.payload.candidateId)||t.payload.candidateId||`-`,prevStatus:Hn(t.payload.previousValue||t.payload.prevStatus||`auto`),newStatus:Hn(t.payload.newValue||t.payload.newStatus||`auto`),reason:t.payload.reason||`-`,ts:t.ts||`-`}))}async function pr(t=!1){let n=In(),r=V.settings,i=Un(),a=n.ranked.reduce((e,t)=>e+t.votes,0),o=n.ranked.reduce((e,t)=>e+(t.invalidVotes||0),0),s=V.approvedReportSha256||await nr(),c=n.ranked.map((t,n)=>{let r=t.finalStatus===`winner`?`background:#ecfdf5;color:#065f46;`:t.finalStatus===`runoff`?`background:#fffbeb;color:#92400e;`:`color:#334155;`,i=(t.invalidVotes||0)>0?`font-weight:800;color:#9f1239;background:#fff1f2;`:`color:#94a3b8;`;return`
        <tr>
          <td style="font-weight:800;">${n+1}</td>
          <td style="text-align:right;font-weight:800;color:#0f172a;">${e(t.name)}</td>
          <td>${e(t.symbol||`-`)}</td>
          <td style="font-weight:900;font-size:14px;color:#102a43;">${t.votes}</td>
          <td style="${i}">${t.invalidVotes||0}</td>
          <td style="font-weight:700;">${t.pctValid}%</td>
          <td style="font-weight:800;${r}">${e(Hn(t.finalStatus))}</td>
        </tr>`}).join(``),l=r.boxMode===`multiple`&&V.boxes.length>1?(()=>{let t=ar(),r=`
          <h3>تفصيل الفرز حسب صناديق الاقتراع</h3>
          <table>
            <thead>
              <tr>
                <th>اسم / رقم الصندوق</th>
                <th>إجمالي الأوراق</th>
                <th>الأصوات الصحيحة</th>
                <th>الأوراق الفارغة</th>
                <th>الأصوات الباطلة</th>
              </tr>
            </thead>
            <tbody>
              ${V.boxes.map(n=>{let r=t[n.id];return`
                  <tr>
                    <td style="font-weight:700;">${e(n.name)}${Number(n.capacity)>0?` <span style="font-weight:600;color:#475569;font-size:11px;">(السعة: ${Number(n.capacity)})</span>`:``}</td>
                    <td style="font-weight:700;">${r.totalBallots}</td>
                    <td>${r.validBallots}</td>
                    <td>${r.blankBallots}</td>
                    <td>${r.invalidBallots}</td>
                  </tr>`}).join(``)}
            </tbody>
          </table>`;return V.boxes.length<=1||n.ranked.length===0?r:r+V.boxes.map(n=>{let r=t[n.id],i=r.ranked.map((t,n)=>{let r=t.invalidVotes>0?`font-weight:800;color:#9f1239;background:#fff1f2;`:`color:#94a3b8;`;return`
              <tr>
                <td style="font-weight:800;">${n+1}</td>
                <td style="text-align:right;font-weight:800;color:#0f172a;">${e(t.name)}</td>
                <td>${e(t.symbol||`-`)}</td>
                <td style="font-weight:900;font-size:13px;color:#102a43;">${t.votes}</td>
                <td style="${r}">${t.invalidVotes}</td>
                <td style="font-weight:700;">${t.pctValid}%</td>
              </tr>`}).join(``);return`
            <div style="margin-top:12px;page-break-inside:avoid;break-inside:avoid;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;background:#f8fafc;border:1px solid #cbd5e1;border-bottom:none;padding:6px 10px;border-radius:6px 6px 0 0;">
                <span style="font-weight:900;color:#102a43;font-size:12.5px;">نتائج وترتيب المرشحين في: ${e(n.name)}</span>
                <span style="font-size:11px;color:#475569;font-weight:700;">إجمالي الأوراق: ${r.totalBallots} | صحيح: ${r.validBallots} | فارغ: ${r.blankBallots} | باطل: ${r.invalidBallots}</span>
              </div>
              <table style="margin-top:0;">
                <thead>
                  <tr>
                    <th style="width:9%;">الترتيب</th>
                    <th style="text-align:right;">اسم المرشح</th>
                    <th style="width:16%;">الرمز / الرقم</th>
                    <th style="width:15%;">أصوات صحيحة</th>
                    <th style="width:16%;">أصوات غير صحيحة</th>
                    <th style="width:15%;">النسبة (من الصحيحة)</th>
                  </tr>
                </thead>
                <tbody>
                  ${i}
                  <tr style="background:#f1f5f9;">
                    <td colspan="3" style="text-align:right;font-weight:800;color:#0f172a;">إجمالي الأصوات الممنوحة للمرشحين في الصندوق</td>
                    <td style="font-weight:900;color:#102a43;">${r.totalValidVotes}</td>
                    <td style="${r.totalInvalidVotes>0?`font-weight:800;color:#9f1239;background:#fff1f2;`:`color:#94a3b8;`}">${r.totalInvalidVotes}</td>
                    <td style="color:#64748b;">—</td>
                  </tr>
                </tbody>
              </table>
            </div>`}).join(``)})():``,u=`
        <h3>توقيعات رئيس وأعضاء لجنة الفرز</h3>
        <table>
          <thead>
            <tr>
              <th style="width:7%;">م</th>
              <th style="width:35%;">الاسم</th>
              <th style="width:26%;">الصفة في اللجنة</th>
              <th style="width:32%;">التوقيع</th>
            </tr>
          </thead>
          <tbody>
            ${(V.committeeMembers.length>0?V.committeeMembers:[{name:``,role:`رئيس لجنة الفرز`},{name:``,role:`عضو لجنة الفرز`},{name:``,role:`عضو لجنة الفرز`}]).map((t,n)=>`
              <tr>
                <td>${n+1}</td>
                <td style="text-align:right;font-weight:700;height:34px;">${e(t.name)}</td>
                <td style="font-weight:700;color:#102a43;">${e(t.role)}</td>
                <td style="height:34px;"></td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `,d=V.observers.length>0?`
        <h3>توقيعات الحضور (المراقبون وممثلو المرشحين والمرشحون)</h3>
        <table>
          <thead>
            <tr>
              <th style="width:6%;">م</th>
              <th style="width:30%;">الاسم</th>
              <th style="width:22%;">الصفة</th>
              <th style="width:20%;">البيان / التوكيل</th>
              <th style="width:22%;">التوقيع</th>
            </tr>
          </thead>
          <tbody>
            ${V.observers.map((t,n)=>`
              <tr>
                <td>${n+1}</td>
                <td style="text-align:right;font-weight:700;">${e(t.name)}</td>
                <td>${e(t.role)}</td>
                <td>${e(t.note||`-`)}</td>
                <td style="height:32px;"></td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `:``,f=dr(),p=f.length>0?`
        <h3>مطابقة العدد الورقي الفعلي للصناديق</h3>
        <table>
          <thead>
            <tr>
              <th>الصندوق</th>
              <th>العدد الإلكتروني</th>
              <th>العدد الورقي الفعلي</th>
              <th>الفرق</th>
              <th>الحالة</th>
              <th>مبرر التجاوز (إن وجد)</th>
            </tr>
          </thead>
          <tbody>
            ${f.map(t=>`
              <tr>
                <td style="text-align:right;font-weight:700;">${e(t.boxName)}</td>
                <td>${t.recordedCount}</td>
                <td>${t.physicalCount===null?`غير مُدخل`:t.physicalCount}</td>
                <td style="font-weight:700;${t.diff&&t.diff!==0?`color:#9f1239;`:``}">${t.diff===null?`-`:t.diff>0?`+${t.diff}`:t.diff}</td>
                <td style="font-weight:800;">${e(t.statusLabel)}</td>
                <td style="text-align:right;">${e(t.overrideReason||`-`)}</td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `:``,m=fr(),h=m.length>0?`
        <h3>تعديلات حالة المرشحين اليدوية (STATUS_OVERRIDE)</h3>
        <table>
          <thead>
            <tr>
              <th style="width:6%;">م</th>
              <th style="width:24%;">المرشح</th>
              <th style="width:15%;">الحالة السابقة</th>
              <th style="width:15%;">الحالة الجديدة</th>
              <th style="width:26%;">السبب الموثق</th>
              <th style="width:14%;">التوقيت</th>
            </tr>
          </thead>
          <tbody>
            ${m.map((t,n)=>`
              <tr>
                <td>${n+1}</td>
                <td style="text-align:right;font-weight:700;">${e(t.candidateName)}</td>
                <td>${e(t.prevStatus)}</td>
                <td style="font-weight:800;">${e(t.newStatus)}</td>
                <td style="text-align:right;">${e(t.reason)}</td>
                <td style="font-size:10px;">${e(t.ts)}</td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `:``,g=Array.isArray(V.pauseLogs)&&V.pauseLogs.length>0?`
        <h3>سجل إيقاف واستئناف عملية الفرز</h3>
        <table>
          <thead>
            <tr>
              <th style="width:7%;">م</th>
              <th style="width:41%;">سبب الإيقاف</th>
              <th style="width:26%;">وقت الإيقاف</th>
              <th style="width:26%;">وقت الاستئناف</th>
            </tr>
          </thead>
          <tbody>
            ${V.pauseLogs.map((t,n)=>`
              <tr>
                <td>${n+1}</td>
                <td style="text-align:right;font-weight:700;">${e(t.reason||`-`)}</td>
                <td>${e([t.pausedDate,t.pausedAt].filter(Boolean).join(` `)||`-`)}</td>
                <td>${e([t.resumedDate,t.resumedAt].filter(Boolean).join(` `)||`متوقف حالياً`)}</td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `:``,_=n.quorumMet?``:`
        <div class="alert-box">
          ⚠️ تنبيه عدم اكتمال النصاب القانوني: إجمالي الحضور الفعلي (${n.totalBallots} ورقة) أقل من الحد الأدنى المطلوب للنصاب (${n.quorumMin} ورقة)، لذا لم يتم إعلان فائزين وتُعرض نتيجة الفرز لقرار اللجنة.
        </div>
      `,v=r.committeeDecisionType||`اعتماد النتيجة وإعلانها`,y=r.committeeDecision&&r.committeeDecision.trim()?`<p style="margin:6px 0 0;white-space:pre-line;font-weight:600;">${e(r.committeeDecision.trim())}</p>`:`<p style="margin:6px 0 0;color:#475569;font-weight:600;">لا توجد ملاحظات او قرارات اضافية</p>`,b=`<p style="margin:6px 0 0;font-weight:900;color:#102a43;">القرار: ${e(v)}</p>${y}`,x=[];if(i.electionDateStr&&i.electionDateStr.trim()&&i.electionDateStr!==`غير محدد`&&x.push({label:`تاريخ الانتخابات`,html:`<strong>${e(i.electionDateStr)}</strong>`}),i.votingHoursStr&&x.push({label:`مواعيد التصويت باللجان`,html:`<strong>${e(i.votingHoursStr)}</strong>`}),x.push({label:`عدد المرشحين / المقاعد`,html:`<strong>${V.candidates.length}</strong> مرشح — <strong>${r.winnersCount||1}</strong> ${(r.winnersCount||1)===1?`مقعد مطلوب`:`مقاعد مطلوبة`}`}),i.startStr&&i.startStr.trim()&&i.startStr!==`غير محدد`&&x.push({label:`بدء عملية الفرز`,html:`<strong>${e(i.startStr)}</strong>`}),i.endStr&&i.endStr.trim()&&i.endStr!==`غير محدد`&&x.push({label:`نهاية عملية الفرز`,html:`<strong>${e(i.endStr)}</strong>`}),n.quorumEnabled&&n.quorumMin>0&&x.push({label:`الحد الأدنى للنصاب`,html:`<strong>${n.quorumMin}</strong> ورقة / ناخب <span style="font-weight:800;color:${n.quorumMet?`#065f46`:`#9f1239`};">(${n.quorumMet?`مكتمل ✓`:`غير مكتمل ✗`})</span>`}),r.minVotesType&&r.minVotesType!==`none`&&n.requiredMinVotes>0){let t=``;r.minVotesType===`fixed`?t=`<strong>${n.requiredMinVotes}</strong> صوت (رقم ثابت)`:r.minVotesType===`pct_valid`?t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% من الأصوات الصحيحة)`:r.minVotesType===`pct_attendees`?t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% من إجمالي الحضور)`:r.minVotesType===`pct_eligible`&&n.eligible>0&&(t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% ممن لهم حق التصويت)`),t&&x.push({label:`عدد الأصوات اللازمة للفوز`,html:t})}let S=vn();S&&x.push({label:`ضابط الاختيارات بالورقة`,html:`<strong>${e(S)}</strong>`});let C=r.boxMode===`multiple`?`صناديق متعددة (${V.boxes.length} ${V.boxes.length===1?`صندوق`:`صناديق`})`:`صندوق واحد`;x.push({label:`نظام صناديق الاقتراع`,html:`<strong>${e(C)}</strong>`}),n.eligible>0&&x.push({label:`من لهم حق التصويت`,html:`<strong>${n.eligible}</strong> ناخب`}),n.turnoutPct!==null&&x.push({label:`نسبة الحضور (المشاركة)`,html:`<strong>${n.turnoutPct}%</strong> (${n.totalBallots} من ${n.eligible})`});let w=Array.isArray(V.events)?V.events.length:0,T=await ye({chainHead:w>0?V.events[w-1].hash:`0`.repeat(64),eventCount:w});x.push({label:`إيصال إغلاق السجل`,html:`<strong style="font-family:monospace;">${e(T.checksum)}</strong> (${T.eventCount} حدث • <span style="font-family:monospace;">${e(T.chainHead.slice(0,16))}…</span>)`});let E=``;for(let e=0;e<x.length;e+=2){let t=x[e],n=x[e+1];E+=n?`
        <tr>
          <td class="lbl">${t.label}</td>
          <td>${t.html}</td>
          <td class="lbl">${n.label}</td>
          <td>${n.html}</td>
        </tr>`:`
        <tr>
          <td class="lbl">${t.label}</td>
          <td colspan="3">${t.html}</td>
        </tr>`}let D=t?`<script>window.onload = function () { setTimeout(function () { window.print(); }, 350); };<\/script>`:``;return`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>محضر فرز - ${e(r.title||`الانتخابات`)}</title>
  <style>
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      font-family: 'Cairo', 'Segoe UI', Tahoma, Arial, sans-serif;
      direction: rtl;
      color: #0f172a;
      background: #cbd5e1;
      margin: 0;
      padding: 18px 12px;
      line-height: 1.55;
    }
    .a4-sheet {
      max-width: 210mm;
      min-height: 297mm;
      margin: 0 auto;
      background: #ffffff;
      padding: 13mm 15mm;
      border-radius: 4px;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.22);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .doc-header {
      border: 2px solid #102a43;
      border-radius: 10px;
      padding: 12px 16px;
      text-align: center;
      background: #f8fafc;
      margin-bottom: 12px;
    }
    .doc-header .doc-badge {
      display: inline-block;
      background: #102a43;
      color: #ffffff;
      font-size: 11px;
      font-weight: 800;
      padding: 2px 14px;
      border-radius: 999px;
      margin-bottom: 6px;
    }
    .doc-header h1 {
      margin: 0 0 6px;
      font-size: 20px;
      font-weight: 900;
      color: #102a43;
    }
    .meta-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 12px;
      font-size: 12px;
    }
    .meta-table td {
      border: 1px solid #cbd5e1;
      padding: 5px 9px;
      text-align: right;
      background: #ffffff;
    }
    .meta-table td.lbl {
      background: #f1f5f9;
      font-weight: 800;
      color: #102a43;
      width: 22%;
    }
    .preamble {
      font-size: 12.5px;
      color: #1e293b;
      margin: 0 0 12px;
      text-align: justify;
    }
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 8px;
      margin: 10px 0 14px;
    }
    .summary-box {
      border: 1.5px solid #cbd5e1;
      border-radius: 8px;
      padding: 7px 6px;
      text-align: center;
      background: #f8fafc;
    }
    .summary-box span {
      display: block;
      font-size: 11px;
      font-weight: 700;
      color: #475569;
    }
    .summary-box strong {
      display: block;
      font-size: 18px;
      font-weight: 900;
      color: #102a43;
      margin-top: 2px;
    }
    .summary-box.valid { background: #ecfdf5; border-color: #6ee7b7; }
    .summary-box.valid strong { color: #065f46; }
    .summary-box.blank { background: #fffbeb; border-color: #fcd34d; }
    .summary-box.blank strong { color: #92400e; }
    .summary-box.invalid { background: #fff1f2; border-color: #fda4af; }
    .summary-box.invalid strong { color: #9f1239; }
    .alert-box {
      border: 1.5px solid #d97706;
      background: #fffbeb;
      color: #78350f;
      padding: 8px 12px;
      border-radius: 8px;
      margin: 10px 0;
      font-size: 12px;
      font-weight: 800;
    }
    h3 {
      font-size: 13.5px;
      font-weight: 900;
      color: #102a43;
      margin: 14px 0 6px;
      border-right: 4px solid #102a43;
      padding-right: 8px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 10px;
      font-size: 12px;
    }
    th, td {
      border: 1px solid #94a3b8;
      padding: 6px 8px;
      text-align: center;
    }
    th {
      background: #e2e8f0;
      color: #0f172a;
      font-weight: 800;
    }
    tr:nth-child(even) td {
      background: #f8fafc;
    }
    tfoot td {
      background: #f1f5f9 !important;
      font-weight: 900;
      color: #102a43;
    }
    .decision-box {
      border: 1.5px solid #94a3b8;
      background: #f8fafc;
      padding: 8px 12px;
      border-radius: 8px;
      margin: 10px 0;
      font-size: 12px;
    }
    .ruled-lines div {
      border-bottom: 1px dashed #94a3b8;
      height: 22px;
    }
    .endorsement-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 0.95fr;
      gap: 10px;
      margin-top: 12px;
      page-break-inside: avoid;
    }
    .endorsement-card {
      border: 1.5px solid #64748b;
      border-radius: 8px;
      padding: 8px 10px;
      background: #ffffff;
      min-height: 112px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      font-size: 11.5px;
    }
    .endorsement-card .card-title {
      font-weight: 900;
      color: #102a43;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 4px;
      margin-bottom: 6px;
      text-align: center;
      background: #f1f5f9;
      margin: -8px -10px 6px;
      padding: 5px 8px;
      border-radius: 6px 6px 0 0;
    }
    .endorsement-field {
      margin: 4px 0;
      color: #334155;
      font-weight: 700;
    }
    .stamp-card {
      border: 1.5px dashed #475569;
      border-radius: 8px;
      padding: 8px;
      background: #f8fafc;
      min-height: 112px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      text-align: center;
    }
    .stamp-circle {
      width: 72px;
      height: 72px;
      border: 1.5px dashed #94a3b8;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 10px;
      color: #64748b;
      font-weight: 700;
      margin: auto;
    }
    .footer-dev {
      margin-top: 14px;
      padding-top: 8px;
      border-top: 1px solid #cbd5e1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      font-size: 10.5px;
      color: #475569;
      text-align: center;
    }
    .footer-dev img {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      object-fit: cover;
      border: 1px solid #cbd5e1;
    }
    .footer-dev a {
      color: #102a43;
      font-weight: 800;
      text-decoration: underline;
    }
    table.print-layout-table {
      width: 100%;
      border-collapse: collapse;
      margin: 0;
      border: none;
    }
    table.print-layout-table > thead > tr > td.layout-cell,
    table.print-layout-table > tbody > tr > td.layout-cell,
    table.print-layout-table > tfoot > tr > td.layout-cell {
      border: none !important;
      padding: 0 !important;
      background: transparent !important;
      text-align: right;
      vertical-align: top;
      font-weight: normal;
      color: inherit;
    }
    .running-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      padding-bottom: 6px;
      margin-bottom: 10px;
      border-bottom: 1.5px solid #102a43;
      font-size: 11px;
      color: #102a43;
    }
    .running-header .rh-title {
      font-weight: 900;
      font-size: 12px;
      color: #102a43;
    }
    .running-header .rh-md5 {
      font-size: 10px;
      font-weight: 700;
      color: #334155;
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      padding: 2px 8px;
      border-radius: 6px;
    }
    .running-header .rh-md5 code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      direction: ltr;
      unicode-bidi: embed;
      font-weight: 800;
      color: #102a43;
    }
    .running-footer {
      margin-top: 12px;
      padding-top: 7px;
      border-top: 1px solid #cbd5e1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 10px;
      color: #475569;
    }
    .end-of-report-bar {
      margin-top: 14px;
      padding: 6px 12px;
      border-top: 1.5px solid #102a43;
      border-bottom: 1.5px solid #102a43;
      background: #f8fafc;
      text-align: center;
      font-size: 11px;
      font-weight: 800;
      color: #102a43;
      page-break-inside: avoid;
    }
    .running-footer .rf-credit {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      text-align: right;
      gap: 6px;
    }
    .running-footer img {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      object-fit: cover;
      border: 1px solid #cbd5e1;
    }
    .running-footer a {
      color: #102a43;
      font-weight: 800;
      text-decoration: underline;
    }
    .screen-page-hint {
      font-size: 10px;
      font-weight: 800;
      color: #102a43;
      background: #f1f5f9;
      padding: 2px 8px;
      border-radius: 999px;
      border: 1px solid #cbd5e1;
    }
    @page {
      size: A4 portrait;
      margin: 10mm 10mm 16mm 10mm;
      @bottom-right {
        content: "تم تطوير تطبيق (فرز) بواسطة محمد فؤاد فخرالدين (fakhr.me/farz)، واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه";
        font-family: 'Cairo', 'Segoe UI', Tahoma, Arial, sans-serif;
        font-size: 8.5px;
        font-weight: 700;
        color: #475569;
        border-top: 1px solid #cbd5e1;
        padding-top: 4px;
        vertical-align: top;
        text-align: right;
      }
      @bottom-left {
        content: "صفحة " counter(page) " من " counter(pages);
        font-family: 'Cairo', 'Segoe UI', Tahoma, Arial, sans-serif;
        font-size: 9px;
        font-weight: 800;
        color: #102a43;
        border-top: 1px solid #cbd5e1;
        padding-top: 4px;
        vertical-align: top;
        text-align: left;
        white-space: nowrap;
      }
    }
    @media print {
      body {
        background: #ffffff !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      .a4-sheet {
        max-width: 100% !important;
        width: 100% !important;
        min-height: auto !important;
        box-shadow: none !important;
        border-radius: 0 !important;
        padding: 0 !important;
        margin: 0 !important;
        display: block !important;
      }
      table.print-layout-table > tfoot {
        display: none !important;
      }
      .screen-page-hint {
        display: none !important;
      }
    }
    @media (max-width: 640px) {
      .a4-sheet { padding: 12px; }
      .summary-grid { grid-template-columns: repeat(2, 1fr); }
      .endorsement-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="a4-sheet">
    <table class="print-layout-table">
      <thead>
        <tr>
          <td class="layout-cell">
            <div class="running-header">
              <div class="rh-title">${e(r.title||`محضر فرز أصوات الانتخابات`)}</div>
              <div class="rh-md5">بصمة SHA-256 للمحضر (${V.resultApproved?`محفوظة عند الاعتماد`:`أولية`}): <code>${s}</code></div>
            </div>
          </td>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="layout-cell">
      <div class="doc-header">
        ${V.resultApproved?`<span class="doc-badge">وثيقة رسمية — محضر فرز وإعلان نتيجة معتمدة</span>`:`<span class="doc-badge" style="background:#d97706;">نتيجة أولية — غير معتمدة نهائياً</span>`}
        <h1>${e(r.title||`محضر فرز أصوات الانتخابات`)}</h1>
      </div>

      <table class="meta-table">${E}
      </table>

      <p class="preamble">
        أُغلق باب التصويت وتم فتح صناديق الاقتراع ومراجعة أوراق التصويت ورقةً تلو الأخرى بحضور رئيس وأعضاء لجنة الفرز والحاضرين الموقّعين أدناه، وقد أسفرت أعمال الفرز والحصر العددي عن النتائج التالية:
      </p>

      ${_}

      <div class="summary-grid" style="${n.turnoutPct===null?`grid-template-columns: repeat(4, 1fr);`:``}">
        <div class="summary-box"><span>إجمالي الأوراق المفروزة</span><strong>${n.totalBallots}</strong></div>
        <div class="summary-box valid"><span>الأصوات الصحيحة</span><strong>${n.validBallots}</strong></div>
        <div class="summary-box blank"><span>الأوراق الفارغة</span><strong>${n.blankBallots}</strong></div>
        <div class="summary-box invalid"><span>الأصوات الباطلة</span><strong>${n.invalidBallots}</strong></div>
        ${n.turnoutPct===null?``:`<div class="summary-box"><span>نسبة الحضور</span><strong>${n.turnoutPct}%</strong></div>`}
      </div>

      <h3>أولاً: بيان نتائج فرز أصوات المرشحين</h3>
      <table>
        <thead>
          <tr>
            <th style="width:7%;">الترتيب</th>
            <th style="width:32%;">اسم المرشح</th>
            <th style="width:15%;">الرمز / الرقم</th>
            <th style="width:11%;">أصوات صحيحة</th>
            <th style="width:11%;">أصوات غير صحيحة</th>
            <th style="width:10%;">النسبة</th>
            <th style="width:14%;">النتيجة</th>
          </tr>
        </thead>
        <tbody>
          ${c}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="3" style="text-align:right;">إجمالي الأصوات الممنوحة للمرشحين</td>
            <td>${a}</td>
            <td style="color:#9f1239;">${o}</td>
            <td>100%</td>
            <td>—</td>
          </tr>
        </tfoot>
      </table>

      ${l}
      ${p}
      ${h}
      ${g}

      <div class="decision-box">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;border-bottom:1px solid #cbd5e1;padding-bottom:5px;margin-bottom:4px;">
          <strong style="color:#102a43;">قرار وملاحظات لجنة الفرز:</strong>
          ${i.approvalStr?`<span style="font-size:11.5px;color:#334155;font-weight:700;">تاريخ وساعة الاعتماد والإعلان: <strong style="color:#102a43;">${e(i.approvalStr)}</strong></span>`:``}
        </div>
        ${b}
      </div>

      ${u}
      ${d}

      <h3>الاعتماد النهائي والأختام الرسمية</h3>
      <div class="endorsement-grid">
        <div class="endorsement-card">
          <div class="card-title">اعتماد رئيس لجنة الفرز</div>
          <div class="endorsement-field">يُعتمد، الصفة: ............................</div>
          <div class="endorsement-field">الاسم: ....................................</div>
          <div class="endorsement-field">التوقيع: ..................................</div>
          <div class="endorsement-field">التاريخ: ........ / ........ / ........</div>
        </div>

        <div class="endorsement-card">
          <div class="card-title">اعتماد اللجنة العليا / الجهة المشرفة</div>
          <div class="endorsement-field">يُعتمد، الصفة: ............................</div>
          <div class="endorsement-field">الاسم: ....................................</div>
          <div class="endorsement-field">التوقيع: ..................................</div>
          <div class="endorsement-field">التاريخ: ........ / ........ / ........</div>
        </div>

        <div class="stamp-card">
          <div style="font-weight:900;font-size:11.5px;color:#102a43;">الختم الرسمي</div>
          <div class="stamp-circle">مكان الختم<br/>الرسمي</div>
          <div style="font-size:10px;color:#64748b;">خاتم اللجنة / الجهة</div>
        </div>
      </div>

      <div class="end-of-report-bar">
        نهاية محضر الفرز — أي محتوى أو إضافات أسفل هذا الخط لا تُعدّ جزءاً من المحضر النهائي
      </div>
          </td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <td class="layout-cell">
            <div class="running-footer">
              <div class="rf-credit">
                <div>
                  تم تطوير تطبيق (<a href="https://fakhr.me/farz" target="_blank" rel="noopener noreferrer">فرز</a>) بواسطة
                  <a href="https://fakhr.me" target="_blank" rel="noopener noreferrer">محمد فؤاد فخرالدين</a>,
                  واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه
                </div>
              </div>
              <span class="screen-page-hint">A4 — ترقيم الصفحات تلقائي عند الطباعة</span>
            </div>
          </td>
        </tr>
      </tfoot>
    </table>
  </div>
  ${D}
</body>
</html>`}async function mr(){if(!V.tallyFinished&&!V.resultApproved){W(`يرجى الضغط على "إنهاء عملية الفرز" أولاً لتفعيل معاينة وطباعة المحضر.`,`warning`);return}let e=await pr(!1),t=document.getElementById(`printPreviewFrame`);if(document.getElementById(`printPreviewModal`).classList.remove(`hidden`),t)try{let n=t.contentWindow.document;n.open(),n.write(e),n.close()}catch{t.srcdoc=e}}function hr(){document.getElementById(`printPreviewModal`).classList.add(`hidden`)}async function gr(){let e=document.getElementById(`printPreviewModal`),t=document.getElementById(`printPreviewFrame`);if(e&&!e.classList.contains(`hidden`)&&t&&t.contentWindow)try{t.contentWindow.focus(),t.contentWindow.print();return}catch{}let n=await pr(!1);try{let e=document.getElementById(`hiddenPrintFrame`),t=e.contentWindow.document;t.open(),t.write(n),t.close(),setTimeout(()=>{e.contentWindow.focus(),e.contentWindow.print()},350)}catch{_r()}}async function _r(){let e=await pr(!0),t=new Blob([e],{type:`text/html;charset=utf-8`}),n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=it(`official_minutes_html`,`html`),document.body.appendChild(r),r.click(),document.body.removeChild(r),setTimeout(()=>URL.revokeObjectURL(n),1e3),W(`تم تحميل ملف محضر الفرز؛ افتحه في المتصفح للطباعة أو الحفظ كـ PDF.`,`success`)}function vr(){let e=In(),t=V.settings,n=Un(),r=[`محضر فرز أصوات: ${t.title||`الانتخابات`}`,`تاريخ الانتخابات: ${n.electionDateStr}`,...n.votingHoursStr?[`مواعيد التصويت: ${n.votingHoursStr}`]:[],`بدء الفرز: ${n.startStr} | نهاية الفرز: ${n.endStr}`,`----------------------------------------`,`إجمالي الأوراق المفروزة: ${e.totalBallots}`,`الأصوات الصحيحة: ${e.validBallots}`,`الأوراق الفارغة: ${e.blankBallots}`,`الأصوات الباطلة: ${e.invalidBallots}`,`----------------------------------------`,`نتائج المرشحين:`];e.ranked.forEach((e,t)=>{let n=(e.invalidVotes||0)>0?` | غير صحيح: ${e.invalidVotes}`:``;r.push(`${t+1}. ${e.name}${e.symbol?` (`+e.symbol+`)`:``}: ${e.votes} صوت صحيح (${e.pctValid}%)${n} - [${Hn(e.finalStatus)}]`)}),t.committeeDecision&&t.committeeDecision.trim()&&(r.push(`----------------------------------------`),r.push(`قرار اللجنة: ${t.committeeDecision.trim()}`)),r.push(`----------------------------------------`),r.push(`تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me), واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه`);let i=r.join(`
`),a=document.createElement(`textarea`);a.value=i,a.style.position=`fixed`,a.style.opacity=`0`,document.body.appendChild(a),a.select();try{document.execCommand(`copy`),W(`تم نسخ نص المحضر إلى الحافظة بنجاح`,`success`)}catch{W(`تعذر النسخ التلقائي، يمكنك تحديد النص يدوياً.`,`warning`)}document.body.removeChild(a)}async function yr(){let e=In(),t=V.settings,n=Un(),r=V.approvedReportSha256||await nr(),i=Array.isArray(V.events)?V.events.length:0,a=await ye({chainHead:i>0?V.events[i-1].hash:`0`.repeat(64),eventCount:i}),o=await ge(t,V.candidates),s=_i(),c=e.ranked.reduce((e,t)=>e+t.votes,0),l=e.ranked.reduce((e,t)=>e+(t.invalidVotes||0),0),u=e.totalBallots>0?(e.validBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,d=e.totalBallots>0?(e.blankBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,f=e.totalBallots>0?(e.invalidBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,p=[[`بيانات وضوابط محضر الفرز`,`القيمة`],[`اسم الانتخابات / اللجنة`,t.title||`الانتخابات`],[`تاريخ الانتخابات`,n.electionDateStr],...n.votingHoursStr?[[`مواعيد فتح وإغلاق اللجان للتصويت`,n.votingHoursStr]]:[],[`موعد بدء الفرز`,n.startStr],[`موعد نهاية الفرز`,n.endStr],[`حالة الفرز والاعتماد`,V.resultApproved?`معتمد نهائياً`:V.tallyFinished?`نتيجة أولية (تم إنهاء الفرز قبل الاعتماد)`:`جاري الفرز`],[`قرار لجنة الفرز`,t.committeeDecisionType||`اعتماد النتيجة وإعلانها`],[`عدد المرشحين`,V.candidates.length],[`عدد المقاعد / الفائزين المطلوبين`,t.winnersCount||1],[`نظام صناديق الاقتراع`,t.boxMode===`multiple`?`صناديق متعددة (${V.boxes.length})`:`صندوق واحد`]];n.approvalStr&&p.splice(6,0,[`تاريخ وساعة الاعتماد والإعلان`,n.approvalStr]);let m=vn();if(m&&p.push([`ضابط الاختيارات بالورقة`,m]),e.quorumEnabled&&e.quorumMin>0&&p.push([`الحد الأدنى للنصاب القانوني`,`${e.quorumMin} (${e.quorumMet?`مكتمل`:`غير مكتمل`})`]),t.minVotesType&&t.minVotesType!==`none`&&e.requiredMinVotes>0){let n=`${e.requiredMinVotes} صوت`;t.minVotesType===`fixed`?n+=` (رقم ثابت)`:t.minVotesType===`pct_valid`?n+=` (${t.minVotesValue||0}% من الأصوات الصحيحة)`:t.minVotesType===`pct_attendees`?n+=` (${t.minVotesValue||0}% من إجمالي الحضور)`:t.minVotesType===`pct_eligible`&&(n+=` (${t.minVotesValue||0}% ممن لهم حق التصويت)`),p.push([`عدد الأصوات اللازمة للفوز`,n])}if(e.eligible>0&&p.push([`إجمالي من لهم حق التصويت`,e.eligible]),e.turnoutPct!==null&&p.push([`نسبة الحضور (المشاركة)`,`${e.turnoutPct}% (${e.totalBallots} من ${e.eligible})`]),p.push([`بصمة المحضر (SHA-256)`,`${r} (${V.resultApproved?`محفوظة عند الاعتماد`:`أولية`})`],[`رمز إغلاق السجل (Checksum)`,a.checksum],[`عدد الأحداث في السجل`,a.eventCount],[`رأس سلسلة الأحداث (chainHead)`,a.chainHead],[`بصمة الإعدادات (settingsFingerprint)`,o],[`إصدار التطبيق (appVersion)`,rt()],[`معرّف الجهاز (deviceId)`,P],[`الموافقة القانونية على الشروط`,s?`موافق (${s.version||`-`} | ${s.ts||`-`})`:`غير مسجلة`]),p.push([],[`ملخص الأصوات`,`العدد`,`النسبة من الإجمالي`],[`إجمالي الأوراق المفروزة`,e.totalBallots,`100%`],[`الأصوات الصحيحة`,e.validBallots,u],[`الأوراق الفارغة`,e.blankBallots,d],[`الأصوات الباطلة`,e.invalidBallots,f],[],[`الترتيب`,`اسم المرشح`,`الرمز / الرقم`,`الأصوات الصحيحة`,`الأصوات غير الصحيحة`,`النسبة من الصحيحة`,`النتيجة`]),e.ranked.forEach((e,t)=>{p.push([t+1,e.name,e.symbol||`-`,e.votes,e.invalidVotes||0,`${e.pctValid}%`,Hn(e.finalStatus)])}),p.push([``,`إجمالي الأصوات الممنوحة للمرشحين`,``,c,l,`100%`,``]),t.boxMode===`multiple`&&V.boxes.length>1){let t=ar();p.push([]),p.push([`تفصيل صناديق الاقتراع`,`السعة التقديرية`,`إجمالي الأوراق`,`صحيح`,`فارغ`,`باطل`]),V.boxes.forEach(e=>{let n=t[e.id];p.push([e.name,Number(e.capacity)>0?Number(e.capacity):`-`,n.totalBallots,n.validBallots,n.blankBallots,n.invalidBallots])}),e.ranked.length>0&&V.boxes.forEach(e=>{let n=t[e.id];p.push([]),p.push([`نتائج وترتيب المرشحين في الصندوق`,e.name,`إجمالي الأوراق: ${n.totalBallots}`,`صحيح: ${n.validBallots}`,`فارغ: ${n.blankBallots}`,`باطل: ${n.invalidBallots}`]),p.push([`الترتيب في الصندوق`,`اسم المرشح`,`الرمز / الرقم`,`أصوات صحيحة`,`أصوات غير صحيحة`,`النسبة (من الصحيحة)`]),n.ranked.forEach((e,t)=>{p.push([t+1,e.name,e.symbol||`-`,e.votes,e.invalidVotes,`${e.pctValid}%`])}),p.push([``,`إجمالي الأصوات الممنوحة للمرشحين في الصندوق`,``,n.totalValidVotes,n.totalInvalidVotes,``])})}let h=dr();h.length>0&&(p.push([]),p.push([`مطابقة العدد الورقي الفعلي للصناديق`]),p.push([`الصندوق`,`العدد الإلكتروني`,`العدد الورقي الفعلي`,`الفرق`,`الحالة`,`مبرر التجاوز`]),h.forEach(e=>{p.push([e.boxName,e.recordedCount,e.physicalCount===null?`غير مُدخل`:e.physicalCount,e.diff===null?`-`:e.diff,e.statusLabel,e.overrideReason||`-`])}));let g=fr();if(g.length>0&&(p.push([]),p.push([`تعديلات حالة المرشحين اليدوية (STATUS_OVERRIDE)`]),p.push([`م`,`المرشح`,`الحالة السابقة`,`الحالة الجديدة`,`السبب الموثق`,`التوقيت (ISO)`]),g.forEach((e,t)=>{p.push([t+1,e.candidateName,e.prevStatus,e.newStatus,e.reason,e.ts])})),p.push([]),p.push([`أعضاء اللجنة الانتخابية (لجنة الفرز)`]),p.push([`م`,`الاسم`,`الصفة في اللجنة`]),V.committeeMembers.length>0?V.committeeMembers.forEach((e,t)=>p.push([t+1,e.name,e.role])):p.push([`-`,`لم يتم تسجيل أعضاء لجنة الفرز`,`-`]),p.push([]),p.push([`المراقبون والحضور أثناء الفرز (مراقبون / ممثلو مرشحين / مرشحون)`]),p.push([`م`,`الاسم`,`الصفة`,`البيان / التوكيل`]),V.observers.length>0?V.observers.forEach((e,t)=>p.push([t+1,e.name,e.role,e.note||`-`])):p.push([`-`,`لم يتم تسجيل حضور مراقبين أو ممثلين`,`-`,`-`]),p.push([]),p.push([`قرار لجنة الفرز`,t.committeeDecisionType||`اعتماد النتيجة وإعلانها`]),p.push([`ملاحظات لجنة الفرز`,t.committeeDecision&&t.committeeDecision.trim()?t.committeeDecision.trim():`لا توجد ملاحظات او قرارات اضافية`]),Array.isArray(V.pauseLogs)&&V.pauseLogs.length>0&&(p.push([]),p.push([`سجل إيقاف واستئناف عملية الفرز`]),p.push([`م`,`سبب الإيقاف`,`تاريخ ووقت الإيقاف`,`تاريخ ووقت الاستئناف`,`الحالة`]),V.pauseLogs.forEach((e,t)=>{let n=[e.pausedDate,e.pausedAt].filter(Boolean).join(` `)||`-`,r=[e.resumedDate,e.resumedAt].filter(Boolean).join(` `)||`-`,i=e.resumedIso?`تم الاستئناف`:`متوقف حالياً`;p.push([t+1,e.reason||`-`,n,r,i])})),Array.isArray(V.workflowLogs)&&V.workflowLogs.length>0&&(p.push([]),p.push([`سجل مراحل إنهاء وإعادة فتح واعتماد الفرز`]),p.push([`م`,`الإجراء`,`السبب / البيان`,`التاريخ`,`الوقت`,`الطابع الزمني (ISO)`]),V.workflowLogs.forEach((e,t)=>{p.push([t+1,e.label||e.action||`-`,e.reason||`-`,e.date||`-`,e.time||`-`,e.iso||`-`])})),V.ballots.length>0){let e=new Map(V.boxes.map(e=>[e.id,e.name])),n=new Map(V.candidates.map(e=>[e.id,e.name+(e.symbol?` (${e.symbol})`:``)]));p.push([]),p.push([`سجل الأوراق المفروزة التفصيلي`]),p.push([`رقم الورقة`,`الصندوق`,`النوع`,`المرشحون المختارون`,`وقت التسجيل`]),V.ballots.forEach((r,i)=>{let a=r.type===`valid`?`صوت صحيح`:r.type===`blank`?`ورقة فارغة`:`صوت باطل`,o=Array.isArray(r.candidateIds)&&r.candidateIds.length>0?r.candidateIds.map(e=>n.get(e)||e).join(` + `):`-`,s=t.boxMode===`multiple`&&r.boxId?e.get(r.boxId)||r.boxId:`صندوق 1`;p.push([i+1,s,a,o,r.timestamp||`-`])})}Array.isArray(V.events)&&V.events.length>0&&(p.push([]),p.push([`سجل التدقيق التشفيري الكامل (events)`]),p.push([`م (seq)`,`نوع الحدث`,`الصندوق`,`التفاصيل`,`الطابع الزمني (ISO)`,`التجزئة السابقة (prevHash)`,`التجزئة (hash)`]),V.events.forEach(e=>{p.push([e.seq??`-`,e.type||`-`,e.boxId||`-`,e.payload?JSON.stringify(e.payload):`-`,e.ts||`-`,e.prevHash||`-`,e.hash||`-`])}));let _=p.reduce((e,t)=>Math.max(e,t.length),0),v=Array(_).fill(``);v.push(`تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me), واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه`),p.unshift(v,[]);let y=e=>{let t=String(e??``);return`"${(/^[=+@\t\r]/.test(t)||/^-/.test(t)&&!/^-[0-9]+(\.[0-9]+)?%?$/.test(t)&&t!==`-`?`'${t}`:t).replace(/"/g,`""`)}"`},b=`﻿`+p.map(e=>e.map(y).join(`,`)).join(`\r
`),x=new Blob([b],{type:`text/csv;charset=utf-8;`}),S=URL.createObjectURL(x),C=document.createElement(`a`);C.href=S,C.download=it(`results_csv`,`csv`),document.body.appendChild(C),C.click(),document.body.removeChild(C),setTimeout(()=>URL.revokeObjectURL(S),1e3),W(`تم تصدير ملف الإكسل (CSV) بكافة البيانات بنجاح`,`success`)}async function br(){let e=await C();if(!e)return tt=!0,W(`⛔ تعذر الوصول إلى مفتاح التوقيع الرقمي (IndexedDB / WebCrypto غير متاح) — التصدير معطّل.`,`error`),null;tt=!1;let t=(Array.isArray(V.settings?.deviceKeyRegistry)?V.settings.deviceKeyRegistry:[]).find(e=>e.deviceId===P),n=!!(t&&t.thumbprint!==e.newThumbprint);return e.rotated||n?(L=!0,(V.events||[]).some(t=>t.type===`KEY_ROTATED`&&t.payload&&t.payload.newThumbprint===e.newThumbprint)||(Xn(`key_rotated`,`🔑 إعادة توليد مفتاح التوقيع الرقمي`,`تم فقدان المفتاح السابق (${(e.previousThumbprint||t?.thumbprint||``).slice(0,12)}...) وتوليد مفتاح جديد`),H(),await R(`KEY_ROTATED`,null,{previousThumbprint:e.previousThumbprint||t?.thumbprint||``,newThumbprint:e.newThumbprint||``,reason:`indexeddb_key_lost`})),W(`تنبيه أمني: تغيّر مفتاح التوقيع الرقمي؛ يُحظر التصدير حتى إعادة تسجيل المفتاح الجديد لدى المنسق.`,`warning`)):L=!1,e}async function xr({passphrase:e=``}={}){await Qe;let t=await br();if(!t||tt){W(`⛔ لا يمكن التصدير بدون مفتاح توقيع رقمي صالح (IndexedDB / WebCrypto مطلوب).`,`error`);return}if(L){W(`⛔ تم تدوير مفتاح الجهاز؛ صدّر ملف تعريف الجهاز الجديد وأعد تسجيله لدى المنسق أولاً.`,`error`);return}let n=await be({state:V,deviceId:P,appVersion:rt(),keyPair:t,legalConsent:_i()});if(!n.signature||n.signature.status!==`signed`){W(`⛔ تعذر توقيع الحزمة رقمياً؛ تم إلغاء التصدير.`,`error`);return}let r=n,i=P.slice(0,8);e&&(r=await ie({pkg:n,passphrase:e}),i=`${P.slice(0,8)}_encrypted`);let a=JSON.stringify(r,null,2),o=new Blob([a],{type:`application/json;charset=utf-8`}),s=URL.createObjectURL(o),c=document.createElement(`a`);c.href=s,c.download=it(`full_export`,`json`,i),document.body.appendChild(c),c.click(),document.body.removeChild(c),setTimeout(()=>URL.revokeObjectURL(s),1e3),W(e?`تم تصدير حزمة الجهاز موقّعة ومشفّرة بكلمة مرور (PBKDF2 + AES-GCM) بنجاح`:`تم تصدير حزمة الجهاز موقّعة رقمياً (ECDSA P-256) بنجاح`,`success`)}function Sr(e,t,n=[]){V={...at(),...e.mergedState,schemaVersion:2,deviceId:P},Array.isArray(n)&&n.length>0&&Xn(`merge_receipt_warning_override`,`⚠️ متابعة الدمج بدون إيصال إغلاق لبعض الصناديق`,n.join(`، `)),I.clear(),pt(),lt(),G(),e.warnings&&e.warnings.length>0?W(`تم دمج ${t} ملف بنجاح مع تنبيهات: ${e.warnings[0]}`,`warning`):W(`تم دمج ${t} ملف بنجاح والتحقق من التوقيعات وسلاسل الأحداث!`,`success`)}var Z=[],Cr=``,wr=[];function Tr(){let e={},t=[];for(let n of wr){let r=document.querySelector(`[data-receipt-checksum-box="${n.boxId}"]`),i=document.querySelector(`[data-receipt-count-box="${n.boxId}"]`),a=r?r.value.trim():``,o=i?i.value.trim():``;!a&&o===``?t.push(`${n.boxName} (${n.boxId})`):e[n.boxId]={...a?{checksum:a}:{},...o===``?{}:{eventCount:Number(o)}}}return{expectedBoxReceipts:e,missingReceiptBoxes:t}}async function Er(){let t=document.getElementById(`mergeBoxReceiptsWrap`),n=document.getElementById(`mergeBoxReceiptsList`);if(wr=[],!t||!n)return;if(Cr!==`merge`||Z.length===0){t.classList.add(`hidden`),n.innerHTML=``;return}let r=[],i=new Set;for(let e of Z)if(!(!e||e.size>52428800))try{let t=Ee(await e.text());if(!t.ok||!t.value||typeof t.value!=`object`)continue;let n=t.value,a=Array.isArray(n.boxes)?n.boxes:[],o=Array.isArray(n.boxIds)?n.boxIds:a.map(e=>e.id).filter(Boolean);for(let e of o){if(!e||i.has(e))continue;i.add(e);let t=a.find(t=>t&&t.id===e);r.push({boxId:String(e),boxName:t&&t.name?String(t.name):String(e)})}}catch{}wr=r,r.length===0?(t.classList.add(`hidden`),n.innerHTML=``):(n.innerHTML=r.map(t=>`
        <div class="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1.5">
          <div class="text-xs font-extrabold text-slate-800">${e(t.boxName)} <span class="text-[11px] font-mono text-slate-500">(${e(t.boxId)})</span></div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input type="text" data-receipt-checksum-box="${e(t.boxId)}" placeholder="رمز التحقق (مثال: A1B2C3D4)" aria-label="رمز تحقق إغلاق ${e(t.boxName)}" class="w-full text-xs font-mono" dir="ltr">
            <input type="number" min="0" data-receipt-count-box="${e(t.boxId)}" placeholder="عدد الأحداث (اختياري)" aria-label="عدد أحداث إغلاق ${e(t.boxName)}" class="w-full text-xs font-mono" dir="ltr">
          </div>
        </div>
      `).join(``),t.classList.remove(`hidden`))}function Dr(){let e=document.getElementById(`dataSelectedFilesInfo`);e&&(Z.length===0?(e.classList.add(`hidden`),e.textContent=``):(e.classList.remove(`hidden`),e.textContent=`الملفات المختارة (${Z.length}): ${Z.map(e=>e.name).join(`، `)}`),Er())}function Or(e){Cr=e,Z=[];let t=document.getElementById(`dataActionModal`),n=document.getElementById(`dataActionModalTitle`),r=document.getElementById(`dataActionModalDesc`),i=document.getElementById(`dataActionMetaInfo`),a=document.getElementById(`dataDropzoneWrap`),o=document.getElementById(`dataDropzoneInput`),s=document.getElementById(`dataDropzoneTitle`),c=document.getElementById(`dataDropzoneHint`),l=document.getElementById(`exportEncryptedWrap`),u=document.getElementById(`exportEncryptedCheckbox`),d=document.getElementById(`exportEncryptedPassphraseBox`),f=document.getElementById(`exportPassphraseInput`),p=document.getElementById(`exportPassphraseConfirmInput`),m=document.getElementById(`dataActionPrimaryBtn`);if(t&&n&&r&&m){if(o&&(o.value=``),u&&(u.checked=!1),d&&d.classList.add(`hidden`),f&&(f.value=``),p&&(p.value=``),l&&l.classList.toggle(`hidden`,e!==`export`),Dr(),e===`export`){if(n.textContent=`📤 تصدير بيانات الجهاز (JSON)`,tt?(r.textContent=`⛔ التصدير معطّل: IndexedDB أو WebCrypto غير متاح لتوقيع الحزمة رقمياً. لا يُسمح بتصدير بيانات غير موقّعة بصمت.`,m.disabled=!0,m.className=`px-5 py-2 rounded-xl bg-slate-300 text-slate-600 text-xs sm:text-sm font-extrabold cursor-not-allowed`):L?(r.textContent=`⛔ التصدير متوقف: تغيّر مفتاح التوقيع الرقمي لهذا الجهاز. الخطوات المطلوبة: (1) انتقل إلى الإعداد ← الصناديق ← تصدير ملف تعريف هذا الجهاز الجديد، (2) سجّله لدى المنسق، ثم أعد التصدير.`,m.disabled=!0,m.className=`px-5 py-2 rounded-xl bg-slate-300 text-slate-600 text-xs sm:text-sm font-extrabold cursor-not-allowed`):(r.textContent=`يُصدر هذا الخيار ملف JSON يحتوي على الصناديق والأوراق وسجل الأحداث المتسلسل (SHA-256)، ويُوقَّع رقمياً بمفتاح الجهاز (ECDSA P-256) لنقله عبر USB أو الشبكة المحلية إلى جهاز المنسق.`,m.disabled=!1,m.className=`px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-extrabold`),i){i.classList.remove(`hidden`);let e=(V.events||[]).length,t=e>0?V.events[e-1].hash:`0`.repeat(64);i.textContent=`معرّف الجهاز: ${P.slice(0,8)}... | الصناديق: ${(V.boxes||[]).length} | الأوراق: ${(V.ballots||[]).length} | الأحداث: ${e} | سلسلة: ${t.slice(0,12)}...`,ye({chainHead:t,eventCount:e}).then(e=>{Cr===`export`&&i&&(i.textContent=`معرّف الجهاز: ${P.slice(0,8)}... | الصناديق: ${(V.boxes||[]).length} | الأوراق: ${(V.ballots||[]).length} | الأحداث: ${e.eventCount} | رمز الإغلاق: ${e.checksum} (${e.chainHead.slice(0,12)}...)`)})}a&&a.classList.add(`hidden`),m.textContent=`📤 تنزيل ملف التصدير`,m.onclick=async()=>{if(tt||L)return;let e=``;if(u&&u.checked){let t=f?f.value:``,n=p?p.value:``;if(t.length<12){W(`كلمة مرور التشفير يجب أن تكون 12 حرفاً على الأقل.`,`error`),f&&f.focus();return}if(t!==n){W(`كلمتا مرور التشفير غير متطابقتين.`,`error`),p&&p.focus();return}e=t}f&&(f.value=``),p&&(p.value=``),kr(),await xr({passphrase:e})}}else e===`merge`?(n.textContent=`🔀 دمج ملفات الأجهزة (جهاز المنسق)`,r.textContent=`ارفع ملفات التصدير (JSON) القادمة من عدة أجهزة عدّ؛ يتحقق التطبيق من تطابق الإعدادات وسلامة التوقيعات الرقمية وسلاسل الأحداث، ويرفض أي تعارض في أرقام الصناديق قبل حساب النتيجة المجمّعة.`,i&&i.classList.add(`hidden`),a&&a.classList.remove(`hidden`),o&&(o.multiple=!0),s&&(s.textContent=`اسحب ملفات الأجهزة (JSON) وأفلتها هنا، أو اضغط لاختيار عدة ملفات`),c&&(c.textContent=`يمكنك اختيار ملف واحد أو عدة ملفات معاً من أجهزة مختلفة`),m.textContent=`🔀 بدء الدمج والتحقق`,m.disabled=!1,m.className=`px-5 py-2 rounded-xl bg-civic-900 hover:bg-civic-800 text-white text-xs sm:text-sm font-extrabold`,m.onclick=async()=>{if(Z.length===0){W(`يرجى اختيار أو إفلات ملف JSON واحد على الأقل للدمج.`,`warning`);return}let e=[...Z],{expectedBoxReceipts:t,missingReceiptBoxes:n}=Tr();kr(),n.length>0?Nr(`⚠️ تنبيه: لم يُدخل إيصال إغلاق لبعض الصناديق`,`لم يتم إدخال إيصال إغلاق الصندوق المطبوع للصناديق التالية:\n• ${n.join(`
• `)}\n\nهل تريد المتابعة في الدمج بدون التحقق من إيصالات هذه الصناديق؟ (سيتم تسجيل هذا الاختيار في سجل المراحل).`,async()=>{await jr(e,t,n)}):await jr(e,t,[])}):e===`restore`&&(n.textContent=`📥 استعادة نسخة احتياطية (إعادة ضبط)`,r.textContent=`يستعيد هذا الخيار نسخة احتياطية كاملة (JSON) من هذا الإصدار أو من الإصدار السابق (v3). تنبيه: ستُستبدل البيانات الحالية على هذا الجهاز بعد خطوة التأكيد.`,i&&i.classList.add(`hidden`),a&&a.classList.remove(`hidden`),o&&(o.multiple=!1),s&&(s.textContent=`اسحب ملف النسخة الاحتياطية (JSON) وأفلته هنا، أو اضغط للاختيار`),c&&(c.textContent=`يتم التحقق من صحة جميع الحقول قبل استبدال البيانات`),m.textContent=`📥 استعادة النسخة`,m.disabled=!1,m.className=`px-5 py-2 rounded-xl bg-civic-900 hover:bg-civic-800 text-white text-xs sm:text-sm font-extrabold`,m.onclick=()=>{if(Z.length===0){W(`يرجى اختيار أو إفلات ملف النسخة الاحتياطية (JSON).`,`warning`);return}let e=Z[0];kr(),Mr(e)});t.classList.remove(`hidden`)}}function kr(){let e=document.getElementById(`dataActionModal`);e&&e.classList.add(`hidden`),Z=[],Cr=``}function Ar(){let e=document.getElementById(`dataDropzone`),t=document.getElementById(`dataDropzoneInput`);e&&t&&(t.addEventListener(`change`,e=>{Z=Array.from(e.target&&e.target.files||[]),Dr()}),e.addEventListener(`dragover`,t=>{t.preventDefault(),e.classList.add(`border-civic-600`,`bg-civic-100`)}),e.addEventListener(`dragleave`,()=>{e.classList.remove(`border-civic-600`,`bg-civic-100`)}),e.addEventListener(`drop`,t=>{t.preventDefault(),e.classList.remove(`border-civic-600`,`bg-civic-100`);let n=Array.from(t.dataTransfer&&t.dataTransfer.files||[]);n.length!==0&&(Z=Cr===`restore`?[n[0]]:n,Dr())}))}async function jr(e,t=null,n=[]){let r=e&&e.target,i=r?Array.from(e.target.files||[]):Array.from(e||[]);if(i.length!==0){try{for(let t of i)if(t.size>52428800){W(`الملف "${t.name}" يتجاوز الحد الأقصى المسموح به (50 ميجابايت).`,`error`),r&&(e.target.value=``);return}let a=[],o=!1;for(let t of i){let n=Ee(await t.text());if(!n.ok){W(`${t.name}: ${n.error}`,`error`),r&&(e.target.value=``);return}let i=n.value;if(re(i)&&(o=!0,i=await Mi(i,t.name),!i)){r&&(e.target.value=``);return}a.push(i)}let s=Array.isArray(n)?[...n]:[];if(o&&(!t||Object.keys(t).length===0)){let t=[],n=new Set;for(let e of a){let r=Array.isArray(e?.boxes)?e.boxes:[],i=Array.isArray(e?.boxIds)?e.boxIds:r.map(e=>e.id).filter(Boolean);for(let e of i){if(!e||n.has(e))continue;n.add(e);let i=r.find(t=>t&&t.id===e);t.push(`${i?.name||e} (${e})`)}}if(t.length>0&&s.length===0&&(s=t,!await new Promise(e=>{Nr(`⚠️ تنبيه: لم يُدخل إيصال إغلاق للصناديق المشفّرة`,`لم يتم إدخال إيصال إغلاق الصندوق المطبوع للصناديق التالية:\n• ${t.join(`
• `)}\n\nهل تريد المتابعة في الدمج بدون التحقق من إيصالات هذه الصناديق؟ (سيتم تسجيل هذا الاختيار في سجل المراحل).`,()=>e(!0)),document.querySelectorAll(`#confirmModal button[data-fn="closeConfirmModal"]`).forEach(t=>{t.addEventListener(`click`,()=>e(!1),{once:!0})})}))){r&&(e.target.value=``);return}}let c={deviceKeyRegistry:Array.isArray(V.settings?.deviceKeyRegistry)?V.settings.deviceKeyRegistry:[],...t&&Object.keys(t).length>0?{expectedBoxReceipts:t}:{}},l=await Ae(a,c);if(!l.ok&&l.needsConfirmation){Nr(`تحذير: استبدال تصدير أقدم لنفس الجهاز`,l.errors.join(`
`),async()=>{let e=await Ae(a,{allowSameDeviceReplace:!0,...c});e.ok?Sr(e,i.length,s):W(e.errors[0]||`فشل دمج الملفات.`,`error`)}),r&&(e.target.value=``);return}if(!l.ok){W(l.errors[0]||`فشل دمج الملفات؛ راجع التفاصيل.`,`error`),Nr(`فشل دمج ملفات الأجهزة`,l.errors.join(`
`),()=>{}),r&&(e.target.value=``);return}Sr(l,i.length,s)}catch{W(`تعذر قراءة أحد ملفات JSON المختارة للدمج.`,`error`)}r&&(e.target.value=``)}}function Mr(e){let t=e&&e.target,n=t?e.target.files&&e.target.files[0]:e;if(!n)return;if(n.size>52428800){W(`حجم الملف يتجاوز الحد الأقصى المسموح به (50 ميجابايت).`,`error`),t&&(e.target.value=``);return}let r=new FileReader;r.onload=async r=>{try{let i=Ee(r.target.result);if(!i.ok){W(i.error||`ملف JSON غير صالح.`,`error`),t&&(e.target.value=``);return}let a=i.value;if(re(a)&&(a=await Mi(a,n.name),!a)){t&&(e.target.value=``);return}let o=ke(a);if(!o.valid){W(o.errors[0]||`ملف JSON غير صالح.`,`error`),t&&(e.target.value=``);return}let s=o.format===`legacy`&&a.data&&typeof a.data==`object`?a.data:a;if(Array.isArray(s.events)&&s.events.length>0){let n=await pe(s.events);if(!n.valid){W(`فشل استعادة النسخة: سلسلة الأحداث تالفة أو تم التلاعب بها (${n.error}).`,`error`),t&&(e.target.value=``);return}if(a.chainHead&&n.chainHead!==a.chainHead){W(`فشل استعادة النسخة: رأس سلسلة الأحداث (chainHead) لا يطابق نهاية السجل.`,`error`),t&&(e.target.value=``);return}}Nr(`تأكيد استعادة نسخة كاملة (إعادة ضبط)`,`تنبيه: استعادة النسخة ستستبدل كافة البيانات الحالية على هذا الجهاز. إذا كنت تريد دمج صناديق عدة أجهزة، استخدم زر «دمج ملفات الأجهزة». هل تريد المتابعة؟`,()=>{let e=at(),t=Array.isArray(s.boxes)&&s.boxes.length?s.boxes:e.boxes,n=Array.isArray(s.events)?s.events:[],r=n.length>0?he(n):s.statusOverrides&&typeof s.statusOverrides==`object`?s.statusOverrides:{};V={...e,...s,schemaVersion:2,deviceId:P,settings:{...e.settings,...s.settings||{}},boxes:t,activeBoxId:s.activeBoxId&&t.some(e=>e.id===s.activeBoxId)?s.activeBoxId:t[0].id,candidates:Array.isArray(s.candidates)?s.candidates:[],committeeMembers:Array.isArray(s.committeeMembers)?s.committeeMembers:[],observers:Array.isArray(s.observers)?s.observers:[],ballots:Array.isArray(s.ballots)?s.ballots:[],statusOverrides:r,tallyPaused:!!s.tallyPaused,pauseLogs:Array.isArray(s.pauseLogs)?s.pauseLogs:[],tallyFinished:!!(s.tallyFinished||s.resultApproved),tallyFinishedIso:s.tallyFinishedIso||``,resultApproved:!!s.resultApproved,approvedIso:s.approvedIso||``,approvedReportSha256:s.approvedReportSha256||``,workflowLogs:Array.isArray(s.workflowLogs)?s.workflowLogs:[],reconciliation:s.reconciliation&&typeof s.reconciliation==`object`?s.reconciliation:{},events:n,mergedFromSources:Array.isArray(s.mergedFromSources)?s.mergedFromSources:null},I.clear(),pt(),lt(),G(),W(`تمت استعادة النسخة بنجاح`,`success`)})}catch{W(`تعذر قراءة الملف؛ تأكد أنه ملف JSON صحيح تم تصديره من تطبيق فرز.`,`error`)}t&&(e.target.value=``)},r.readAsText(n)}function Nr(e,t,n){document.getElementById(`confirmModalTitle`).textContent=e,document.getElementById(`confirmModalMessage`).textContent=t,Ze=n,document.getElementById(`confirmModal`).classList.remove(`hidden`)}function Pr(){document.getElementById(`confirmModal`).classList.add(`hidden`),Ze=null}document.getElementById(`confirmModalActionBtn`).addEventListener(`click`,()=>{typeof Ze==`function`&&Ze(),Pr()});function Fr(){Nr(`تأكيد أول: مسح كافة النتائج والبدء من جديد`,`سيتم مسح جميع النتائج والمرشحين والأصوات وكافة البيانات المخزنة محلياً على جهازك والبدء من جديد. هل تريد المتابعة للخطوة الثانية؟`,()=>{Ir()})}function Ir(){let e=document.getElementById(`resetConfirmWordInput`);e&&(e.value=``,e.dataset.enterBound||(e.dataset.enterBound=`1`,e.addEventListener(`keydown`,e=>{e.key===`Enter`&&(e.preventDefault(),Br())}))),zr();let t=document.getElementById(`resetWordConfirmModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function Lr(){let e=document.getElementById(`resetWordConfirmModal`);e&&e.classList.add(`hidden`)}function Rr(e){let t=String(e||``).trim();return t===`تأكيد`||t===`تاكيد`}function zr(){let e=document.getElementById(`resetConfirmWordInput`),t=document.getElementById(`resetConfirmWordBtn`),n=e?Rr(e.value):!1;return t&&(t.disabled=!n,t.style.opacity=n?``:`0.45`,t.style.cursor=n?`pointer`:`not-allowed`),n}function Br(){if(!zr()){W(`يرجى كتابة كلمة (تأكيد) بشكل صحيح لإتمام المسح.`,`warning`);let e=document.getElementById(`resetConfirmWordInput`);e&&e.focus();return}Lr();try{localStorage.removeItem(N)}catch{}typeof indexedDB<`u`&&(Be().catch(()=>{}),w().catch(()=>{})),et=!1,L=!1,Q=null,$&&=(clearTimeout($),null),Fi();let e=document.getElementById(`storageBlockedBanner`);e&&e.classList.add(`hidden`),I.clear(),V=at(),pt(),H(),G(),window.scrollTo({top:0,behavior:`smooth`}),W(`تم مسح كافة البيانات المخزنة محلياً والبدء من جديد`,`info`)}function Vr(){let e=document.getElementById(`helpGuideModal`);e&&e.classList.remove(`hidden`)}function Hr(){let e=document.getElementById(`helpGuideModal`);e&&e.classList.add(`hidden`)}function Ur(){let e=document.getElementById(`aboutFarzModal`);e&&e.classList.remove(`hidden`)}function Wr(){let e=document.getElementById(`aboutFarzModal`);e&&e.classList.add(`hidden`)}function Gr(){let e=document.getElementById(`licenseModal`);e&&e.classList.remove(`hidden`)}function Kr(){let e=document.getElementById(`licenseModal`);e&&e.classList.add(`hidden`)}function qr(){for(let e of[`appLockOverlay`,`decryptExportModal`,`bulkModal`,`editCandidateModal`,`printPreviewModal`,`dataActionModal`,`confirmModal`,`pauseTallyModal`,`reopenTallyModal`,`resetWordConfirmModal`,`helpGuideModal`,`aboutFarzModal`,`licenseModal`,`installPwaModal`,`zipPackageModal`]){let t=document.getElementById(e);if(t&&!t.classList.contains(`hidden`))return t}return null}function Jr(){return qr()!==null}document.addEventListener(`keydown`,e=>{if(e.key===`Tab`){let t=qr();if(t){let n=Array.from(t.querySelectorAll(`button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])`)).filter(e=>e.offsetParent!==null);if(n.length>0){let t=n[0],r=n[n.length-1];e.shiftKey&&document.activeElement===t?(e.preventDefault(),r.focus()):!e.shiftKey&&document.activeElement===r&&(e.preventDefault(),t.focus())}return}}if(e.key===`Escape`){Ht(),Kt(),hr(),kr(),Pr(),On(),$n(),Lr(),Hr(),Wr(),Kr(),ni(),li(),Ni();return}if(e.repeat||Jr()||V.stage!==`tally`)return;let t=e.target&&e.target.tagName?e.target.tagName.toUpperCase():``;if(t!==`INPUT`&&t!==`TEXTAREA`&&t!==`SELECT`){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()===`z`)e.preventDefault(),jn();else if((e.ctrlKey||e.metaKey)&&e.key===`Enter`)e.preventDefault(),Nr(`الانتقال إلى شاشة النتيجة`,`هل تريد إنهاء الفرز المباشر والانتقال إلى شاشة النتيجة؟`,()=>Fn());else if(!(e.ctrlKey||e.metaKey||e.altKey)&&!(V.tallyPaused||V.tallyFinished||V.resultApproved)){if(e.key===`0`||e.key===`٠`||e.code===`Digit0`||e.code===`Numpad0`)e.preventDefault(),wn();else if(e.key>=`1`&&e.key<=`9`){if(V.candidates.length<=9){let t=parseInt(e.key,10)-1;V.candidates[t]&&(e.preventDefault(),gn(V.candidates[t].id))}}else if(e.key===`Enter`){if(e.target&&e.target.id===`pauseTallyBtn`)return;e.preventDefault(),Cn()}else(e.key.toLowerCase()===`x`||e.key===`ء`||e.code===`KeyX`)&&(e.preventDefault(),Tn())}}});function Yr(e){return new Promise(t=>{try{let n=document.createElement(`canvas`);n.width=e,n.height=e;let r=n.getContext(`2d`);r.fillStyle=`#102a43`,r.fillRect(0,0,e,e),r.fillStyle=`#10b981`,r.font=`bold ${Math.round(e*.42)}px Cairo, sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(`فرز`,e/2,e/2),n.toBlob(e=>t(e),`image/png`)}catch{t(null)}})}async function Xr(){try{if((window.location.protocol===`http:`||window.location.protocol===`https:`)&&window.location.href!==`about:srcdoc`){let e=document.getElementById(`pwaManifestLink`);e&&e.getAttribute(`href`)!==`./manifest.json`&&e.setAttribute(`href`,`./manifest.json`),`serviceWorker`in navigator&&navigator.serviceWorker.register(`./sw.js`,{scope:`./`}).catch(e=>{console.warn(`تعذر تسجيل Service Worker:`,e)});return}let e=document.getElementById(`appleTouchIconLink`),t=document.getElementById(`faviconLink`);e&&(e.href=Ye),t&&(t.href=Ye);let n=await new Promise(e=>{let t=new Image;t.onload=()=>e(!0),t.onerror=()=>e(!1),t.src=Ye}),r=[];if(n)r=[{src:Ye,sizes:`192x192`,type:`image/jpeg`,purpose:`any`},{src:Ye,sizes:`512x512`,type:`image/jpeg`,purpose:`any maskable`}];else{let[e,t]=await Promise.all([Yr(192),Yr(512)]);e&&r.push({src:URL.createObjectURL(e),sizes:`192x192`,type:`image/png`,purpose:`any`}),t&&r.push({src:URL.createObjectURL(t),sizes:`512x512`,type:`image/png`,purpose:`any maskable`})}let i={name:`فرز | تطبيق فرز أصوات الانتخابات الإلكتروني`,short_name:`فرز`,description:`تطبيق الفرز الإلكتروني للأصوات الورقية في الانتخابات واللجان - يعمل بدون إنترنت`,start_url:window.location.href,display:`standalone`,orientation:`any`,dir:`rtl`,lang:`ar`,background_color:`#f8fafc`,theme_color:`#102a43`,icons:r},a=`data:application/manifest+json;charset=utf-8,`+encodeURIComponent(JSON.stringify(i)),o=document.getElementById(`pwaManifestLink`);o&&o.setAttribute(`href`,a)}catch(e){console.warn(`تعذر إعداد ملف تعريف PWA الديناميكي:`,e)}}function Zr(){return window.matchMedia(`(display-mode: standalone)`).matches||window.navigator.standalone===!0}function Qr(){let e=navigator.userAgent||``,t=`desktop`;/iPad|iPhone|iPod/.test(e)||navigator.platform===`MacIntel`&&navigator.maxTouchPoints>1?t=`ios`:/Android/i.test(e)&&(t=`android`);let n={android:document.getElementById(`pwaGuideAndroid`),ios:document.getElementById(`pwaGuideIos`),desktop:document.getElementById(`pwaGuideDesktop`)};Object.entries(n).forEach(([e,n])=>{if(!n)return;let r=n.querySelector(`.device-current-badge`);e===t?(n.classList.add(`border-emerald-500`,`bg-emerald-50`),r&&r.classList.remove(`hidden`)):(n.classList.remove(`border-emerald-500`,`bg-emerald-50`),r&&r.classList.add(`hidden`))})}function $r(){let e=document.getElementById(`pwaConnectionBadge`);e&&(navigator.onLine?(e.className=`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200/80`,e.innerHTML=`<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span><span>جاهز للعمل بدون إنترنت</span>`):(e.className=`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200`,e.innerHTML=`<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span><span>وضع الأوفلاين (محفوظ محلياً)</span>`))}function ei(){let e=Zr(),t=document.getElementById(`nativeInstallPromptBox`),n=document.getElementById(`alreadyInstalledBox`),r=document.getElementById(`installPwaBtnLabel`),i=document.getElementById(`pwaSwStatusTitle`),a=document.getElementById(`pwaSwStatusSub`),o=document.getElementById(`pwaPromoBanner`);if(n&&n.classList.toggle(`hidden`,!e),t&&t.classList.toggle(`hidden`,e||!F),r&&(r.textContent=e?`مثبّت ✓`:F?`تثبيت التطبيق الآن`:`تثبيت التطبيق`),i&&a&&(e?(i.textContent=`✓ مُثبّت ويعمل`,a.textContent=`وضع التطبيق المستقل`):(i.textContent=`جاهز للتثبيت`,a.textContent=`Standalone PWA`)),o){let t=localStorage.getItem(Je)===`1`;o.classList.toggle(`hidden`,e||t)}}function ti(){Qr(),ei();let e=document.getElementById(`installPwaModal`);e&&e.classList.remove(`hidden`)}function ni(){let e=document.getElementById(`installPwaModal`);e&&e.classList.add(`hidden`);try{localStorage.setItem(qe,`1`)}catch{}}function ri(){let e=document.getElementById(`pwaPromoBanner`);e&&e.classList.add(`hidden`);try{localStorage.setItem(Je,`1`)}catch{}}async function ii(){if(!F)ti();else try{F.prompt();let e=await F.userChoice;e&&e.outcome===`accepted`&&(W(`جاري تثبيت تطبيق (فرز) على جهازك...`,`success`),ni())}catch(e){console.warn(`تعذر تشغيل مطالبة التثبيت:`,e)}finally{F=null,ei()}}function ai(){F?ii():ti()}window.addEventListener(`beforeinstallprompt`,e=>{e.preventDefault(),F=e,ei()}),window.addEventListener(`appinstalled`,()=>{F=null,ei(),ni(),W(`تم تثبيت تطبيق (فرز) على جهازك بنجاح!`,`success`)}),window.addEventListener(`online`,$r),window.addEventListener(`offline`,$r);function oi(e){let t=new TextEncoder,n=new Uint32Array(256);for(let e=0;e<256;e++){let t=e;for(let e=0;e<8;e++)t=t&1?0xedb88320^t>>>1:t>>>1;n[e]=t>>>0}function r(e){let t=0xffffffff;for(let r=0;r<e.length;r++)t=n[(t^e[r])&255]^t>>>8;return(t^0xffffffff)>>>0}let i=new Date,a=(i.getHours()&31)<<11|(i.getMinutes()&63)<<5|Math.floor(i.getSeconds()/2)&31,o=(Math.max(1980,i.getFullYear())-1980&127)<<9|(i.getMonth()+1&15)<<5|i.getDate()&31,s=[],c=[],l=0;for(let n of e){let e=t.encode(n.name),i=t.encode(n.content),u=r(i),d=i.length,f=new Uint8Array(30+e.length),p=new DataView(f.buffer);p.setUint32(0,67324752,!0),p.setUint16(4,20,!0),p.setUint16(6,2048,!0),p.setUint16(8,0,!0),p.setUint16(10,a,!0),p.setUint16(12,o,!0),p.setUint32(14,u,!0),p.setUint32(18,d,!0),p.setUint32(22,d,!0),p.setUint16(26,e.length,!0),p.setUint16(28,0,!0),f.set(e,30),s.push(f,i);let m=new Uint8Array(46+e.length),h=new DataView(m.buffer);h.setUint32(0,33639248,!0),h.setUint16(4,20,!0),h.setUint16(6,20,!0),h.setUint16(8,2048,!0),h.setUint16(10,0,!0),h.setUint16(12,a,!0),h.setUint16(14,o,!0),h.setUint32(16,u,!0),h.setUint32(20,d,!0),h.setUint32(24,d,!0),h.setUint16(28,e.length,!0),h.setUint16(30,0,!0),h.setUint16(32,0,!0),h.setUint16(34,0,!0),h.setUint16(36,0,!0),h.setUint32(38,0,!0),h.setUint32(42,l,!0),m.set(e,46),c.push(m),l+=f.length+i.length}let u=c.reduce((e,t)=>e+t.length,0),d=new Uint8Array(22),f=new DataView(d.buffer);return f.setUint32(0,0x6054b50,!0),f.setUint16(4,0,!0),f.setUint16(6,0,!0),f.setUint16(8,e.length,!0),f.setUint16(10,e.length,!0),f.setUint32(12,u,!0),f.setUint32(16,l,!0),f.setUint16(20,0,!0),new Blob([...s,...c,d],{type:`application/zip`})}function si(){let e=document.documentElement.cloneNode(!0);[`bulkModal`,`editModal`,`printPreviewModal`,`confirmModal`,`installPwaModal`,`zipPackageModal`].forEach(t=>{let n=e.querySelector(`#`+t);n&&n.classList.add(`hidden`)});let t=e.querySelector(`#pwaManifestLink`);t&&t.setAttribute(`href`,`./manifest.json`);let n=e.querySelector(`#toastContainer`);return n&&(n.innerHTML=``),`<!DOCTYPE html>
`+e.outerHTML}var ci=[];function li(){let e=document.getElementById(`zipPackageModal`);e&&e.classList.add(`hidden`)}function ui(e){let t=ci[e];if(!t)return;let n=new Blob([t.content],{type:`text/plain;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=t.shortName,document.body.appendChild(i),i.click(),document.body.removeChild(i),setTimeout(()=>URL.revokeObjectURL(r),1e3),W(`تم تنزيل ${t.shortName}`,`success`)}function di(e){let t=ci[e];if(!t)return;let n=document.createElement(`textarea`);n.value=t.content,n.style.position=`fixed`,n.style.opacity=`0`,document.body.appendChild(n),n.select();try{document.execCommand(`copy`),W(`تم نسخ محتوى ${t.shortName} إلى الحافظة`,`success`)}catch{W(`تعذر النسخ التلقائي.`,`warning`)}document.body.removeChild(n)}function fi(e){return new Promise(t=>{let n=new FileReader;n.onloadend=()=>t(n.result||`#`),n.onerror=()=>t(`#`),n.readAsDataURL(e)})}async function pi(){let t=`const CACHE_NAME = 'farz-pwa-v3';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  '${Ye}'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request).then((response) => {
        if (response && (response.status === 200 || response.type === 'opaque')) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => cached || caches.match('./index.html'));
      return cached || networkFetch;
    })
  );
});
`,n=JSON.stringify({name:`فرز | تطبيق فرز أصوات الانتخابات الإلكتروني`,short_name:`فرز`,description:`تطبيق الفرز الإلكتروني للأصوات الورقية في الانتخابات واللجان - يعمل بدون إنترنت`,start_url:`./index.html`,scope:`./`,display:`standalone`,orientation:`any`,dir:`rtl`,lang:`ar`,background_color:`#f8fafc`,theme_color:`#102a43`,categories:[`utilities`,`productivity`],icons:[{src:Ye,sizes:`192x192`,type:`image/jpeg`,purpose:`any`},{src:Ye,sizes:`512x512`,type:`image/jpeg`,purpose:`any maskable`}]},null,2);try{ci=[{name:`farz-app/index.html`,shortName:`index.html`,desc:`الصفحة الرئيسية والتطبيق الكامل`,content:si()},{name:`farz-app/manifest.json`,shortName:`manifest.json`,desc:`ملف تعريف PWA وأيقونة التطبيق`,content:n},{name:`farz-app/sw.js`,shortName:`sw.js`,desc:`ملف العمل بدون إنترنت (Service Worker)`,content:t},{name:`farz-app/README.md`,shortName:`README.md`,desc:`دليل التشغيل والرفع على الاستضافة`,content:`# تطبيق (فرز) — نظام فرز أصوات الانتخابات الإلكتروني (PWA)

## محتويات الحزمة:
1. index.html : الواجهة والمنطق البرمجي الكامل للتطبيق.
2. manifest.json : ملف تعريف التطبيق التقدمي (PWA Manifest) والأيقونات.
3. sw.js : ملف Service Worker لتخزين الملفات والعمل بدون إنترنت (Offline).

## طريقة التشغيل والاستضافة:
- للتشغيل المحلي المباشر: افتح ملف index.html في أي متصفح حديث.
- للنشر كتطبيق ويب تقدمي (PWA) قابل للتثبيت على الهواتف والكمبيوتر:
  ارفع جميع الملفات الموجودة في هذا المجلد إلى أي استضافة تدعم HTTPS (مثل GitHub Pages أو Netlify أو Vercel أو استضافة موقعك).

---
تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me)، وإتاحته مجاناً للمؤسسات غير الهادفة للربح وذلك دون أدنى مسؤولية عليه.
`}];let r=oi(ci),i=URL.createObjectURL(r),a=await fi(r),o=document.getElementById(`directZipBlobLink`),s=document.getElementById(`directZipDataLink`);o&&(i?(o.href=i,o.classList.remove(`hidden`)):(o.removeAttribute(`href`),o.classList.add(`hidden`))),s&&(a?(s.href=a,s.classList.remove(`hidden`)):(s.removeAttribute(`href`),s.classList.add(`hidden`)));let c=document.getElementById(`zipFilesListContainer`);c&&(c.innerHTML=ci.map((t,n)=>`
            <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <div class="min-w-0">
                <span class="text-xs sm:text-sm font-black text-civic-900" dir="ltr">${e(t.shortName)}</span>
                <span class="block text-[11px] text-slate-500">${e(t.desc)}</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" data-ev="click" data-fn="downloadSinglePackageFile" data-arg="${n}"
                  class="px-2.5 py-1.5 rounded-lg bg-civic-900 hover:bg-civic-800 text-white text-xs font-bold">
                  ⬇️ تنزيل
                </button>
                <button type="button" data-ev="click" data-fn="copySinglePackageFile" data-arg="${n}"
                  class="px-2.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold">
                  📋 نسخ
                </button>
              </div>
            </div>
          `).join(``));let l=document.getElementById(`zipPackageModal`);l&&l.classList.remove(`hidden`);let u=document.createElement(`a`);u.href=i,u.download=`farz-pwa-app.zip`,document.body.appendChild(u),u.click(),document.body.removeChild(u),W(`تم تجهيز حزمة التطبيق المضغوطة (farz-pwa-app.zip)!`,`success`)}catch(e){console.error(`خطأ أثناء إنشاء ملف ZIP:`,e),W(`حدث خطأ أثناء تجهيز الملف المضغوط.`,`error`)}}async function mi(){let e=document.getElementById(`storagePersistBadge`);if(!navigator.storage||typeof navigator.storage.persist!=`function`)e&&(e.textContent=`تخزين محلي (يُنصح بالتصدير)`);else try{let t=await navigator.storage.persisted()||await navigator.storage.persist();e&&(e.textContent=t?`🔒 تخزين محمي`:`⚠️ تخزين مؤقت — صدّر دورياً`)}catch{e&&(e.textContent=`تخزين محلي`)}}async function hi(){if(!Array.isArray(V.events)||V.events.length===0)return;let e=await pe(V.events);if(!e.valid){W(`تحذير أمني: ${e.error}`,`error`);return}let t=me(V.events);t.ballots.length!==V.ballots.length&&(W(`تنبيه: تم اكتشاف اختلاف بين سجل الأحداث وقائمة الأوراق؛ تمت المزامنة من سجل الأحداث.`,`warning`),V.ballots=t.ballots,H(),G())}var gi=`farz_legal_consent_v1`;function _i(){try{let e=localStorage.getItem(gi);if(!e)return null;let t=JSON.parse(e);return t&&t.accepted===!0?t:null}catch{return null}}function vi(){return _i()!==null}function yi(){let e=document.getElementById(`consentTermsLicenseCheck`),t=document.getElementById(`consentPrivacyCookiesCheck`),n=document.getElementById(`acceptLegalConsentBtn`);n&&(n.disabled=!(e&&e.checked&&t&&t.checked))}function bi(){let e=document.getElementById(`consentTermsLicenseCheck`),t=document.getElementById(`consentPrivacyCookiesCheck`);if(!(e&&e.checked&&t&&t.checked)){W(`يرجى الموافقة على الشروط والرخصة وسياسات الخصوصية للمتابعة.`,`warning`);return}let n={accepted:!0,version:`2026-12-14`,ts:new Date().toISOString()};try{localStorage.setItem(gi,JSON.stringify(n))}catch{}V.legalConsent=n,H(),R(`LEGAL_CONSENT_ACCEPTED`,null,n);let r=document.getElementById(`legalConsentModal`);r&&r.classList.add(`hidden`)}function xi(){window.location.assign(`https://fakhr.me`)}function Si(){if(vi())return;let e=document.getElementById(`legalConsentModal`);e&&(e.classList.remove(`hidden`),yi())}function Ci(e){[{id:`privacy`,btnId:`legalTabPrivacy`,panelId:`legalPanelPrivacy`},{id:`terms`,btnId:`legalTabTerms`,panelId:`legalPanelTerms`},{id:`cookies`,btnId:`legalTabCookies`,panelId:`legalPanelCookies`}].forEach(t=>{let n=document.getElementById(t.btnId),r=document.getElementById(t.panelId),i=t.id===e;r&&r.classList.toggle(`hidden`,!i),n&&(n.className=i?`px-3 py-1.5 rounded-xl text-xs font-extrabold transition bg-civic-900 text-white`:`px-3 py-1.5 rounded-xl text-xs font-extrabold transition bg-white text-slate-700 border border-slate-200 hover:bg-slate-100`)})}function wi(e=`privacy`){Ci(e);let t=document.getElementById(`legalDocsModal`);t&&t.classList.remove(`hidden`)}function Ti(){let e=document.getElementById(`legalDocsModal`);e&&e.classList.add(`hidden`)}function Ei(e){let t=document.getElementById(`recPhysical_${e}`);t&&sr(e,t.value)}function Di(){Hr(),Ur()}function Oi(){let e=(e,t)=>{let n=e.dataset.val;if(n===`this`)return e;if(n===`value`)return e.value;if(n===`checked`)return e.checked;if(n===`int0`)return parseInt(e.value,10)||0;if(n===`int1`)return Math.max(1,parseInt(e.value,10)||1);if(n===`float0`)return Math.max(0,parseFloat(e.value)||0);if(n===`event`)return t};[`click`,`change`,`input`,`submit`].forEach(t=>{document.addEventListener(t,n=>{if(t===`click`&&n.target&&n.target.hasAttribute&&n.target.hasAttribute(`data-backdrop-close`)){let e=n.target.getAttribute(`data-backdrop-close`),t=window[e];typeof t==`function`&&t();return}let r=n.target&&n.target.closest?n.target.closest(`[data-ev="${t}"][data-fn]`):null;if(!r)return;let i=r.dataset.fn,a=window[i];if(typeof a!=`function`)return;t===`submit`&&n.preventDefault();let o=r.dataset.arg!==void 0,s=r.dataset.arg2!==void 0,c=r.dataset.val!==void 0;o&&s?a(Number(r.dataset.arg),Number(r.dataset.arg2)):o&&c?a(r.dataset.arg,e(r,n)):o?a(i===`downloadSinglePackageFile`||i===`copySinglePackageFile`?Number(r.dataset.arg):r.dataset.arg):c?a(e(r,n)):a()})}),document.addEventListener(`error`,e=>{let t=e.target;t&&t.dataset&&t.dataset.imgFallback&&(t.dataset.imgFallback===`next`?(t.classList.add(`hidden`),t.nextElementSibling&&t.nextElementSibling.classList.remove(`hidden`)):t.dataset.imgFallback===`hide`&&(t.style.display=`none`))},!0)}async function ki(){if(typeof indexedDB>`u`)tt=!0;else try{let e=await ze();if(e){let t=at();V={...t,...e,settings:{...t.settings,...e.settings||{}},boxes:Array.isArray(e.boxes)&&e.boxes.length?e.boxes:t.boxes,candidates:Array.isArray(e.candidates)?e.candidates:[],committeeMembers:Array.isArray(e.committeeMembers)?e.committeeMembers:[],observers:Array.isArray(e.observers)?e.observers:[],ballots:Array.isArray(e.ballots)?e.ballots:[],events:Array.isArray(e.events)?e.events:[]},V.statusOverrides=he(V.events),G()}else{let e=localStorage.getItem(N);if(e){try{localStorage.setItem(`${N}_migrated_backup`,e)}catch{}let t=await He(V);t.migrated&&t.eventCount>0&&W(`تم ترحيل البيانات (${t.eventCount} حدثاً) إلى IndexedDB بنجاح مع الاحتفاظ بنسخة احتياطية.`,`info`)}}}catch(e){console.error(`فشل تهيئة أو ترحيل IndexedDB:`,e),nt(e&&e.message?e.message:`تعذر فتح قاعدة بيانات IndexedDB`)}}var Ai=null;function ji(){let e=document.getElementById(`exportEncryptedCheckbox`),t=document.getElementById(`exportEncryptedPassphraseBox`);t&&t.classList.toggle(`hidden`,!(e&&e.checked))}function Mi(e,t){return new Promise(n=>{let r=document.getElementById(`decryptExportModal`),i=document.getElementById(`decryptExportFileLabel`),a=document.getElementById(`decryptExportPassphraseInput`);!r||!a?n(null):(Ai={container:e,resolve:n},i&&(i.textContent=`الملف «${t||`تصدير مشفّر`}» محمي بكلمة مرور. أدخل كلمة المرور لفك التشفير والتحقق من التوقيع.`),a.value=``,r.classList.remove(`hidden`),setTimeout(()=>a.focus(),50))})}function Ni(){let e=document.getElementById(`decryptExportModal`),t=document.getElementById(`decryptExportPassphraseInput`);if(t&&(t.value=``),e&&e.classList.add(`hidden`),Ai){let{resolve:e}=Ai;Ai=null,e(null)}}async function Pi(){if(!Ai)return;let e=document.getElementById(`decryptExportPassphraseInput`),t=document.getElementById(`decryptExportModal`),n=e?e.value:``;if(!n)W(`يرجى إدخال كلمة مرور فك التشفير.`,`warning`),e&&e.focus();else try{let r=await ae({container:Ai.container,passphrase:n});e&&(e.value=``),t&&t.classList.add(`hidden`);let{resolve:i}=Ai;Ai=null,i(r)}catch(t){W(t&&t.message?t.message:`كلمة المرور غير صحيحة أو الملف تالف.`,`error`),e&&e.select()}}var Q=null,$=null;function Fi(){let e=document.getElementById(`appLockToggleCheckbox`),t=document.getElementById(`appLockConfigBox`),n=document.getElementById(`appLockStatusBadge`),r=document.getElementById(`lockAppNowBtn`),i=document.getElementById(`disableAppLockBtn`),a=document.getElementById(`appLockIdleMinutesInput`),o=!!(Q&&Q.enabled);e&&(e.checked=o),t&&t.classList.toggle(`hidden`,!o&&!(e&&e.checked)),r&&r.classList.toggle(`hidden`,!o),i&&i.classList.toggle(`hidden`,!o),a&&Q&&Q.idleMinutes&&(a.value=String(Q.idleMinutes)),n&&(n.textContent=o?`مفعّل (${Q.idleMinutes||10} د خمول)`:`غير مفعّل`,n.className=o?`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-700 text-white`:`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-slate-100 text-slate-700`)}function Ii(){let e=document.getElementById(`appLockToggleCheckbox`),t=document.getElementById(`appLockConfigBox`);t&&e&&t.classList.toggle(`hidden`,!e.checked)}function Li(){if($&&=(clearTimeout($),null),!Q||!Q.enabled)return;let e=document.getElementById(`appLockOverlay`);if(e&&!e.classList.contains(`hidden`))return;let t=Math.max(1,parseInt(Q.idleMinutes,10)||10);$=setTimeout(()=>{Bi()},t*60*1e3)}async function Ri(){let e=document.getElementById(`appLockPinInput`),t=document.getElementById(`appLockPinConfirmInput`),n=document.getElementById(`appLockIdleMinutesInput`),r=e?e.value.trim():``,i=t?t.value.trim():``,a=Math.max(1,parseInt(n?n.value:`10`,10)||10);if(!se(r)){W(`رمز القفل (PIN) يجب أن يتكون من 4 إلى 8 أرقام فقط.`,`error`),e&&e.focus();return}if(r!==i){W(`رمزا القفل (PIN) غير متطابقين.`,`error`),t&&t.focus();return}let o={enabled:!0,...await ce(r),idleMinutes:a};await We(o),Q=o,e&&(e.value=``),t&&(t.value=``),Fi(),Li(),W(`تم تفعيل قفل الشاشة برمز PIN (قفل تلقائي بعد ${a} دقيقة).`,`success`)}function zi(e){document.querySelectorAll(`body > header, body > main, body > footer`).forEach(t=>{e?(t.setAttribute(`aria-hidden`,`true`),t.inert=!0):(t.removeAttribute(`aria-hidden`),t.inert=!1)})}function Bi(){if(!Q||!Q.enabled)return;let e=document.getElementById(`appLockOverlay`),t=document.getElementById(`appLockUnlockInput`),n=document.getElementById(`appLockUnlockError`);n&&n.classList.add(`hidden`),t&&(t.value=``),e&&e.classList.remove(`hidden`),zi(!0),$&&=(clearTimeout($),null),setTimeout(()=>{t&&t.focus()},50)}async function Vi(){if(!Q||!Q.enabled)return;let e=document.getElementById(`appLockUnlockInput`),t=document.getElementById(`appLockUnlockError`),n=document.getElementById(`appLockOverlay`);await le(e?e.value.trim():``,Q)?(e&&(e.value=``),t&&t.classList.add(`hidden`),n&&n.classList.add(`hidden`),zi(!1),Li()):(t&&(t.textContent=`رمز PIN غير صحيح.`,t.classList.remove(`hidden`)),e&&e.select())}async function Hi(){await Ke(),Q=null,$&&=(clearTimeout($),null),Fi(),W(`تم إلغاء قفل الشاشة برمز PIN.`,`info`)}async function Ui(){if(typeof indexedDB<`u`){try{let e=await Ge();e&&e.enabled?(Q=e,Fi(),Bi()):Fi()}catch{}[`pointerdown`,`keydown`,`touchstart`].forEach(e=>{document.addEventListener(e,()=>Li(),{passive:!0})})}}window.addEventListener(`DOMContentLoaded`,()=>{Oi();{let e=document.getElementById(`loadSampleDataBtn`);e&&e.remove()}pt(),$r(),Xr(),ei(),mi(),Ar(),ki().then(()=>Ui()).then(()=>hi()).then(()=>br()),G(),Si(),ot&&W(`تحذير: تعذر قراءة البيانات المحفوظة السابقة (تم حفظ نسخة احتياطية خام منها في المتصفح) — بدأ التطبيق بحالة جديدة.`,`error`)}),window.__FARZ_SIMULATE_IDB_FAIL__=e=>Pe(e),Object.assign(window,{acceptLegalConsent:bi,addBox:Dt,addSampleCandidates:Wt,cancelDecryptExportModal:Ni,disableAppLock:Hi,lockAppNow:Bi,saveAppLockSettings:Ri,submitDecryptExportModal:Pi,toggleAppLockPanel:Ii,toggleExportEncryptedInputs:ji,unlockAppWithPin:Vi,clearCurrentSelection:_n,closeBulkModal:Ht,closeAboutModal:Wr,closeConfirmModal:Pr,closeDataActionModal:kr,closeEditModal:Kt,closeHelpModal:Hr,closeInstallPwaModal:ni,closeKeyBackupModal:Pt,closeLegalDocsModal:Ti,closeLicenseModal:Kr,closePauseTallyModal:On,closePrintPreviewModal:hr,closeReopenTallyModal:$n,closeResetWordConfirmModal:Lr,closeStatusOverrideModal:zn,closeZipPackageModal:li,confirmApproveResults:tr,confirmBoxPhysicalCount:Ei,confirmPauseTally:kn,confirmReopenTally:er,confirmResetAll:Fr,confirmStatusOverride:Bn,copyReportText:vr,copySinglePackageFile:di,declineLegalConsent:xi,deleteBallotById:Mn,dismissPwaBanner:ri,downloadFullAppZip:pi,downloadPrintHtml:_r,downloadSinglePackageFile:ui,executeResetAll:Br,exportBackupJson:xr,exportDeviceEnrollment:It,exportCsv:yr,finishTallyAndShowResults:Fn,finishTallyProcess:Zn,generateQuickBoxes:Ot,goToNextBox:Pn,handleAddCandidate:Bt,handleAddCommitteeMember:Zt,handleAddObserver:nn,handleCoordinatorMergeFiles:jr,handleEnrollmentFilesImport:Lt,handleObserverCandidateSelectChange:tn,handleObserverRoleChange:en,handlePauseResumeClick:En,handleSmartPwaInstallClick:ai,importBackupJson:Mr,importResultsApprovalFromSetup:Jn,importResultsTallyEndFromSetup:Gn,moveBox:At,moveCandidate:Jt,nextSetupStep:ln,openBulkModal:Vt,openAboutFromHelp:Di,openAboutModal:Ur,openDataActionModal:Or,openEditModal:Gt,openHelpModal:Vr,openInstallPwaModal:ti,openKeyBackupModal:Nt,openLegalDocsModal:wi,openLicenseModal:Gr,openPrintPreviewModal:mr,openReopenTallyModal:Qn,prevSetupStep:un,printOfficialReportNow:gr,recordBlankBallot:wn,recordInvalidBallot:Tn,recordValidBallot:Cn,removeBox:kt,removeCandidate:Yt,removeCommitteeMember:Qt,removeEnrolledDevice:Rt,removeObserver:rn,resumeTally:An,saveBulkCandidates:Ut,saveEditCandidate:qt,saveReconciliationOverride:cr,selectActiveBox:Nn,setBoxMode:Et,setCandidateStatusOverride:Rn,setElectionDurationMode:Ct,setResultsApprovalNow:qn,setResultsTallyEndNow:Wn,setSetupStep:cn,startTallyStage:ht,submitKeyBackupAction:Ft,switchLegalDocTab:Ci,switchStage:mt,toggleCandidateSelection:gn,toggleQuorumSetting:yt,toggleSound:ft,toggleTallyEndAuto:Tt,triggerNativePwaInstall:ii,undoLastBallot:jn,updateBallotChoicesMode:on,updateBoxPhysicalCount:sr,updateLegalConsentButtonState:yi,updateMinVotesType:xt,updateResultsApprovalManual:Yn,updateResultsTallyEndManual:Kn,updateSetting:vt,validateResetConfirmWord:zr});