(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e){return String(e??``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function t(e,t,n){let r={};return(t||[]).forEach(e=>{r[e.id]=0}),(e||[]).forEach(e=>{e.type===n&&Array.isArray(e.candidateIds)&&e.candidateIds.forEach(e=>{r[e]!==void 0&&r[e]++})}),r}function n(e,n){return t(e,n,`valid`)}function r(e,n){return t(e,n,`invalid`)}function i(e,t){let n=t||{};if((n.ballotChoicesMode===`exact`?`exact`:`range`)==`exact`){let t=Math.max(1,parseInt(n.exactChoices,10)||1),r=e===t;return{valid:r,reason:r?``:`عدد المختارين (${e}) لا يطابق العدد الثابت المطلوب (${t}) لاعتبار الصوت صحيحاً`,badgeText:`المختار: ${e} (المطلوب بالضبط: ${t})`}}let r=Math.max(0,parseInt(n.minChoices,10)||0),i=Math.max(0,parseInt(n.maxChoices,10)||0),a=e>0,o=``;e>0&&r>0&&e<r?(a=!1,o=`عدد المختارين (${e}) أقل من الحد الأدنى المطلوب (${r}) لاعتبار الصوت صحيحاً`):e>0&&i>0&&e>i&&(a=!1,o=`عدد المختارين (${e}) تجاوز الحد الأقصى المسموح به (${i}) لاعتبار الصوت صحيحاً`);let s=`المختار: ${e}`;return r>1&&i>0?s=`المختار: ${e} (من ${r} إلى ${i})`:i>0?s=`المختار: ${e} / ${i}`:r>1&&(s=`المختار: ${e} (الحد الأدنى: ${r})`),{valid:a,reason:o,badgeText:s}}function a(e,t,n){let r={};return(e||[]).forEach(e=>{let i={},a={};(n||[]).forEach(e=>{i[e.id]=0,a[e.id]=0});let o=0,s=0,c=0,l=0,u=0,d=(t||[]).filter(t=>t.boxId===e.id);d.forEach(e=>{e.type===`valid`?(c++,(e.candidateIds||[]).forEach(e=>{i[e]!==void 0&&(i[e]++,o++)})):e.type===`blank`?l++:e.type===`invalid`&&(u++,(e.candidateIds||[]).forEach(e=>{a[e]!==void 0&&(a[e]++,s++)}))});let f=(n||[]).map(e=>{let t=i[e.id]||0,n=a[e.id]||0,r=c>0?(t/c*100).toFixed(1):`0.0`;return{...e,votes:t,invalidVotes:n,pctValid:r}}).sort((e,t)=>t.votes-e.votes);r[e.id]={validMap:i,invalidMap:a,ranked:f,totalValidVotes:o,totalInvalidVotes:s,totalBallots:d.length,validBallots:c,blankBallots:l,invalidBallots:u}}),r}function o(e){let t=e.ballots||[],i=e.candidates||[],a=e.settings||{},o=e.statusOverrides||{},s=t.length,c=t.filter(e=>e.type===`valid`).length,l=t.filter(e=>e.type===`blank`).length,u=t.filter(e=>e.type===`invalid`).length,d=parseInt(a.eligibleVoters,10)||0,f=d>0?(s/d*100).toFixed(1):null,p=!!a.quorumEnabled,m=parseInt(a.quorumMinAttendees,10)||0,h=!p||s>=m,g=0;a.minVotesType===`fixed`?g=Math.ceil(parseFloat(a.minVotesValue)||0):a.minVotesType===`pct_attendees`?g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*s):a.minVotesType===`pct_eligible`&&d>0?g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*d):a.minVotesType===`pct_valid`&&(g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*c));let _=n(t,i),v=r(t,i),y=i.map(e=>{let t=_[e.id]||0,n=v[e.id]||0,r=c>0?(t/c*100).toFixed(1):`0.0`;return{...e,votes:t,invalidVotes:n,pctValid:r}}).sort((e,t)=>t.votes-e.votes),b=Math.max(1,parseInt(a.winnersCount,10)||1);return y.forEach((e,t)=>{if(!h)e.autoStatus=`no_quorum`;else if(e.votes===0)e.autoStatus=`lost`;else if(!(g<=0||e.votes>=g))e.autoStatus=t<b?`runoff`:`lost`;else if(t<b){let t=y[b-1]?.votes??0;e.autoStatus=y.length>b&&y[b].votes===t&&e.votes===t?`runoff`:`winner`}else{let t=y[b-1]?.votes??0;e.autoStatus=t>0&&(g<=0||t>=g)&&e.votes===t?`runoff`:`lost`}}),y.forEach(e=>{let t=o[e.id];e.finalStatus=t&&t!==`auto`?t:e.autoStatus}),{totalBallots:s,validBallots:c,blankBallots:l,invalidBallots:u,eligible:d,turnoutPct:f,quorumEnabled:p,quorumMin:m,quorumMet:h,requiredMinVotes:g,ranked:y}}var s=`farz_device_id_v1`,c=`farz_crypto_v1`,l=`keys`,u=`device_signing_keypair`;function d(e){if(typeof e!=`object`||!e)return JSON.stringify(e);if(Array.isArray(e))return`[`+e.map(e=>d(e)).join(`,`)+`]`;let t=Object.keys(e).sort(),n=[];for(let r of t)e[r]!==void 0&&n.push(JSON.stringify(r)+`:`+d(e[r]));return`{`+n.join(`,`)+`}`}async function f(e){let t=new TextEncoder().encode(String(e??``)),n=await crypto.subtle.digest(`SHA-256`,t);return Array.from(new Uint8Array(n)).map(e=>e.toString(16).padStart(2,`0`)).join(``)}function p(e=typeof localStorage<`u`?localStorage:null){if(e){let t=e.getItem(s);if(t&&typeof t==`string`&&t.length>=8)return t}let t=crypto.randomUUID();if(e)try{e.setItem(s,t)}catch{}return t}function m(e,t){return`${e}_${String(t||`local`).replace(/[^a-zA-Z0-9-]/g,``).slice(0,8)||`local`}_${crypto.randomUUID()}`}function h(e){let t=``;for(let n=0;n<e.length;n++)t+=String.fromCharCode(e[n]);return btoa(t)}function g(e){let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n}function _(){return new Promise((e,t)=>{if(typeof indexedDB>`u`){t(Error(`IndexedDB unavailable`));return}let n=indexedDB.open(c,1);n.onupgradeneeded=()=>{let e=n.result;e.objectStoreNames.contains(l)||e.createObjectStore(l)},n.onsuccess=()=>e(n.result),n.onerror=()=>t(n.error||Error(`IndexedDB open failed`))})}function v(e,t){return new Promise((n,r)=>{let i=e.transaction(l,`readonly`).objectStore(l).get(t);i.onsuccess=()=>n(i.result||null),i.onerror=()=>r(i.error)})}function y(e,t,n){return new Promise((r,i)=>{let a=e.transaction(l,`readwrite`).objectStore(l).put(n,t);a.onsuccess=()=>r(),a.onerror=()=>i(a.error)})}var b=`farz_signing_pub_thumbprint_v1`;async function x(e=typeof localStorage<`u`?localStorage:null){if(typeof crypto>`u`||!crypto.subtle||typeof indexedDB>`u`)return null;try{let t=await _(),n=await v(t,u);if(n&&n.privateKey&&n.publicKeyJwk){let t=await f(d(n.publicKeyJwk));if(e&&!e.getItem(b))try{e.setItem(b,t)}catch{}return{...n,rotated:!1,newThumbprint:t}}let r=e&&e.getItem(b)||``,i=await crypto.subtle.generateKey({name:`ECDSA`,namedCurve:`P-256`},!1,[`sign`,`verify`]),a=await crypto.subtle.exportKey(`jwk`,i.publicKey),o=await f(d(a)),s={privateKey:i.privateKey,publicKeyJwk:a};if(await y(t,u,s),e)try{e.setItem(b,o)}catch{}let c=!!(r&&r!==o);return{...s,rotated:c,...c?{previousThumbprint:r}:{},newThumbprint:o}}catch{return null}}async function S(e,t){let n=new TextEncoder().encode(e),r=await crypto.subtle.sign({name:`ECDSA`,hash:{name:`SHA-256`}},t,n);return h(new Uint8Array(r))}async function C(e,t,n){try{if(!e||!t||!n)return!1;let r=await crypto.subtle.importKey(`jwk`,n,{name:`ECDSA`,namedCurve:`P-256`},!1,[`verify`]),i=new TextEncoder().encode(e),a=g(t);return await crypto.subtle.verify({name:`ECDSA`,hash:{name:`SHA-256`}},r,a,i)}catch{return!1}}var w=`0`.repeat(64);async function T(e){return f(d({seq:e.seq,deviceId:e.deviceId,boxId:e.boxId??null,type:e.type,payload:e.payload??{},ts:e.ts,prevHash:e.prevHash}))}async function ee(e,{deviceId:t,boxId:n=null,type:r,payload:i={},ts:a=new Date().toISOString()}){let o=e.length>0?e[e.length-1]:null,s={seq:o?o.seq+1:1,deviceId:t,boxId:n,type:r,payload:i,ts:a,prevHash:o?o.hash:w};return s.hash=await T(s),e.push(s),s}async function E(e){if(!Array.isArray(e))return{valid:!1,error:`سجل الأحداث ليس مصفوفة صالحة`,chainHead:w};if(e.length===0)return{valid:!0,chainHead:w};let t=w;for(let n=0;n<e.length;n++){let r=e[n];if(!r||typeof r!=`object`)return{valid:!1,error:`الحدث رقم ${n+1} غير صالح`,brokenIndex:n,chainHead:t};if(r.seq!==n+1)return{valid:!1,error:`تسلسل الحدث غير متطابق عند الموضع ${n+1}`,brokenIndex:n,chainHead:t};if(r.prevHash!==t)return{valid:!1,error:`انقطاع سلسلة التجزئة عند الحدث ${n+1}`,brokenIndex:n,chainHead:t};let i=await T(r);if(r.hash!==i)return{valid:!1,error:`تعديل غير مصرح به في الحدث رقم ${n+1}`,brokenIndex:n,chainHead:t};t=r.hash}return{valid:!0,chainHead:t}}function D(e){let t=new Map,n=[],r=new Set,i=0,a=0;for(let o of e||[])if(o.type===`BALLOT_ADD`&&o.payload&&o.payload.ballotId){let e={id:o.payload.ballotId,type:o.payload.ballotType,candidateIds:Array.isArray(o.payload.candidateIds)?[...o.payload.candidateIds]:[],...o.payload.invalidReason?{invalidReason:o.payload.invalidReason}:{},boxId:o.boxId||o.payload.boxId||`box_1`,timestamp:o.ts};t.set(e.id,e),n.push(e.id),i++}else o.type===`BALLOT_VOID`&&o.payload&&o.payload.targetBallotId&&t.has(o.payload.targetBallotId)&&!r.has(o.payload.targetBallotId)&&(r.add(o.payload.targetBallotId),a++);let o=[];for(let e of n)r.has(e)||o.push(t.get(e));return{ballots:o,voidedIds:r,totalAdded:i,totalVoided:a}}async function te(e,t){let n=e||{};return f(d({rules:{title:String(n.title||``).trim(),winnersCount:Math.max(1,parseInt(n.winnersCount,10)||1),ballotChoicesMode:n.ballotChoicesMode===`exact`?`exact`:`range`,minChoices:Math.max(0,parseInt(n.minChoices,10)||0),maxChoices:Math.max(0,parseInt(n.maxChoices,10)||0),exactChoices:Math.max(1,parseInt(n.exactChoices,10)||1),quorumEnabled:!!n.quorumEnabled,quorumMinAttendees:parseInt(n.quorumMinAttendees,10)||0,minVotesType:n.minVotesType||`none`,minVotesValue:parseFloat(n.minVotesValue)||0},candidates:(t||[]).map(e=>({id:e.id,name:e.name,symbol:e.symbol||``}))}))}function ne(e){return d({schemaVersion:e.schemaVersion,appVersion:e.appVersion,deviceId:e.deviceId,exportedAt:e.exportedAt,boxIds:e.boxIds,settingsFingerprint:e.settingsFingerprint,events:e.events,chainHead:e.chainHead})}async function re({state:e,deviceId:t,appVersion:n,keyPair:r=null}){let i=Array.isArray(e.events)?e.events:[],a=i.length>0?i[i.length-1].hash:w,o=Array.from(new Set([...(e.boxes||[]).map(e=>e.id),...(e.ballots||[]).map(e=>e.boxId).filter(Boolean)])),s=await te(e.settings,e.candidates),c=new Date().toISOString(),l={schemaVersion:2,appVersion:n||`dev`,deviceId:t,exportedAt:c,boxIds:o,settingsFingerprint:s,settings:e.settings,boxes:e.boxes||[],candidates:e.candidates||[],committeeMembers:e.committeeMembers||[],observers:e.observers||[],ballots:e.ballots||[],statusOverrides:e.statusOverrides||{},pauseLogs:e.pauseLogs||[],workflowLogs:e.workflowLogs||[],reconciliation:e.reconciliation||{},events:i,chainHead:a,signature:{status:`unsigned`,reason:`لم تتوفر مفاتيح التوقيع الرقمي`}};if(r&&r.privateKey&&r.publicKeyJwk)try{let e=await S(ne(l),r.privateKey);l.signature={status:`signed`,algorithm:`ECDSA-P256-SHA256`,publicKeyJwk:r.publicKeyJwk,value:e}}catch(e){l.signature={status:`unsigned`,reason:e&&e.message?e.message:`تعذر توقيع الحزمة`}}return l}var ie=/^[a-zA-Z0-9_-]{1,128}$/,ae=/^[0-9a-f]{64}$/,oe=new Set([`valid`,`blank`,`invalid`]),se=new Set([`none`,`fixed`,`pct_attendees`,`pct_eligible`,`pct_valid`]),ce=new Set([`BALLOT_ADD`,`BALLOT_VOID`,`TALLY_PAUSE`,`TALLY_RESUME`,`TALLY_FINISH`,`TALLY_REOPEN`,`RESULT_APPROVE`,`RECONCILIATION_SET`,`RECONCILIATION_OVERRIDE`,`KEY_ROTATED`]);function le(e){return typeof e==`string`&&ie.test(e)}function ue(e){let t=[];if(!e||typeof e!=`object`||Array.isArray(e))return t.push(`إعدادات الانتخابات مفقودة أو غير صالحة.`),t;if(e.winnersCount!==void 0){let n=Number(e.winnersCount);(!Number.isInteger(n)||n<1)&&t.push(`عدد الناجحين المطلوب يجب أن يكون عدداً صحيحاً موجباً.`)}e.ballotChoicesMode!==void 0&&e.ballotChoicesMode!==`range`&&e.ballotChoicesMode!==`exact`&&t.push(`نمط اختيارات الورقة غير صالح.`),e.minVotesType!==void 0&&!se.has(e.minVotesType)&&t.push(`نوع الحد الأدنى للأصوات غير صالح.`);for(let n of[`eligibleVoters`,`minChoices`,`maxChoices`,`exactChoices`,`quorumMinAttendees`])if(e[n]!==void 0&&e[n]!==``){let r=Number(e[n]);(!Number.isFinite(r)||r<0)&&t.push(`قيمة الإعداد (${n}) يجب أن تكون رقماً غير سالب.`)}return t}function de(e){let t=[];if(!e||typeof e!=`object`||Array.isArray(e))return{valid:!1,errors:[`الملف المستورد لا يحتوي على كائن JSON صالح.`],format:`invalid`};let n=e.schemaVersion===2,r=!n&&e.data&&typeof e.data==`object`?e.data:e,i=n?`v2`:`legacy`;if(n){if((typeof r.deviceId!=`string`||r.deviceId.trim().length<4)&&t.push(`معرّف الجهاز (deviceId) مفقود أو غير صالح.`),!Array.isArray(r.boxIds)||r.boxIds.length===0)t.push(`قائمة معرفات الصناديق (boxIds) مفقودة أو فارغة.`);else for(let e of r.boxIds)le(e)||t.push(`معرّف الصندوق (${String(e)}) غير صالح.`);typeof r.settingsFingerprint==`string`&&ae.test(r.settingsFingerprint)||t.push(`بصمة الإعدادات (settingsFingerprint) مفقودة أو غير صالحة.`),typeof r.chainHead==`string`&&ae.test(r.chainHead)||t.push(`رأس سلسلة الأحداث (chainHead) مفقود أو غير صالح.`)}(r.settings!==void 0||n)&&t.push(...ue(r.settings));let a=new Set;Array.isArray(r.candidates)?r.candidates.forEach((e,n)=>{!e||typeof e!=`object`?t.push(`بيانات المرشح رقم ${n+1} غير صالحة.`):(le(e.id)?a.has(e.id)?t.push(`معرّف المرشح (${e.id}) مكرر.`):a.add(e.id):t.push(`معرّف المرشح رقم ${n+1} غير صالح.`),typeof e.name==`string`&&e.name.trim()||t.push(`اسم المرشح رقم ${n+1} مفقود.`))}):t.push(`قائمة المرشحين غير صالحة أو مفقودة.`);let o=new Set;return r.boxes!==void 0&&(Array.isArray(r.boxes)?r.boxes.forEach((e,n)=>{!e||typeof e!=`object`?t.push(`بيانات الصندوق رقم ${n+1} غير صالحة.`):(le(e.id)?o.has(e.id)?t.push(`معرّف الصندوق (${e.id}) مكرر.`):o.add(e.id):t.push(`معرّف الصندوق رقم ${n+1} غير صالح.`),typeof e.name==`string`&&e.name.trim()||t.push(`اسم الصندوق رقم ${n+1} مفقود.`))}):t.push(`قائمة الصناديق غير صالحة.`)),o.size===0&&!n&&o.add(`box_1`),r.ballots!==void 0&&(Array.isArray(r.ballots)?r.ballots.forEach((e,n)=>{if(!e||typeof e!=`object`)t.push(`الورقة رقم ${n+1} غير صالحة.`);else{if(le(e.id)||t.push(`معرّف الورقة رقم ${n+1} غير صالح.`),oe.has(e.type)||t.push(`نوع الورقة رقم ${n+1} غير صالح.`),!Array.isArray(e.candidateIds))t.push(`قائمة اختيارات المرشحين في الورقة رقم ${n+1} غير صالحة.`);else for(let r of e.candidateIds)if(typeof r!=`string`||!a.has(r)){t.push(`الورقة رقم ${n+1} تشير إلى معرّف مرشح غير موجود (${String(r)}).`);break}e.boxId===void 0||typeof e.boxId==`string`&&o.has(e.boxId)||t.push(`الورقة رقم ${n+1} تشير إلى صندوق غير موجود (${String(e.boxId)}).`)}}):t.push(`قائمة الأوراق (ballots) غير صالحة.`)),n&&(Array.isArray(r.events)?r.events.forEach((e,n)=>{if(!e||typeof e!=`object`)t.push(`الحدث رقم ${n+1} غير صالح.`);else if((!Number.isInteger(e.seq)||e.seq<1)&&t.push(`رقم تسلسل الحدث (${n+1}) غير صالح.`),ce.has(e.type)||t.push(`نوع الحدث (${String(e.type)}) غير معروف.`),typeof e.prevHash==`string`&&ae.test(e.prevHash)||t.push(`تجزئة الحدث السابق للحدث رقم ${n+1} غير صالحة.`),typeof e.hash==`string`&&ae.test(e.hash)||t.push(`تجزئة الحدث رقم ${n+1} غير صالحة.`),e.boxId!==null&&e.boxId!==void 0&&!o.has(e.boxId)&&t.push(`الحدث رقم ${n+1} يشير إلى صندوق غير موجود (${String(e.boxId)}).`),e.type===`BALLOT_ADD`&&e.payload&&Array.isArray(e.payload.candidateIds)){for(let r of e.payload.candidateIds)if(!a.has(r)){t.push(`حدث إضافة ورقة رقم ${n+1} يشير إلى مرشح غير موجود (${String(r)}).`);break}}}):t.push(`سجل الأحداث (events) مفقود في حزمة الإصدار الثاني.`)),{valid:t.length===0,errors:t,format:i}}async function fe(e,t={}){let n=[],r=[],i=[];if(!Array.isArray(e)||e.length===0)return{ok:!1,errors:[`يرجى اختيار ملف واحد على الأقل للدمج.`],warnings:r};let a=null,s=null,c=[];for(let t=0;t<e.length;t++){let i=e[t],o=`ملف #${t+1}`;if(!i||typeof i!=`object`||i.schemaVersion!==2){n.push(`${o}: إصدار المخطط غير مدعوم للدمج (المطلوب schemaVersion=2).`);continue}let l=de(i);if(!l.valid){n.push(`${o}: ${l.errors[0]}`);continue}let u=await te(i.settings,i.candidates);if(u!==i.settingsFingerprint){n.push(`${o}: بصمة الإعدادات لا تطابق الإعدادات والمرشحين داخل الملف.`);continue}if(a===null)a=u;else if(u!==a){n.push(`${o}: اختلاف ضوابط التصويت أو قائمة المرشحين عن الملفات الأخرى (settingsFingerprint mismatch).`);continue}s===null?s=i.appVersion||`unknown`:(i.appVersion||`unknown`)!==s&&r.push(`${o}: إصدار التطبيق (${i.appVersion||`unknown`}) يختلف عن الملف الأول (${s}).`);let d=await E(i.events);if(!d.valid){n.push(`${o}: فشل التحقق من سلسلة الأحداث (${d.error}).`);continue}if(d.chainHead!==i.chainHead){n.push(`${o}: رأس سلسلة الأحداث (chainHead) لا يطابق نهاية السجل.`);continue}let f=i.signature;if(!f||typeof f!=`object`)n.push(`${o}: بيانات التوقيع مفقودة.`);else{if(f.status===`signed`){if(!await C(ne(i),f.value,f.publicKeyJwk)){n.push(`${o}: التوقيع الرقمي للملف غير صالح أو تم التلاعب بالبيانات.`);continue}}else if(f.status===`unsigned`)r.push(`${o} (جهاز ${i.deviceId}): الملف غير موقّع رقمياً (${f.reason||`unsigned`}).`);else{n.push(`${o}: حالة توقيع غير معروفة.`);continue}c.push({pkg:i,fileLabel:o})}}if(n.length>0)return{ok:!1,errors:n,warnings:r};let l=new Map;for(let e of c){let n=e.pkg.deviceId;if(!l.has(n)){l.set(n,e);continue}let a=l.get(n),o=Date.parse(a.pkg.exportedAt||``)||0,s=Date.parse(e.pkg.exportedAt||``)||0,c=s>o||s===o&&e.pkg.events.length>=a.pkg.events.length,u=c?e:a,d=c?a:e;i.push({deviceId:n,boxIds:[...u.pkg.boxIds],olderExportedAt:d.pkg.exportedAt||``,newerExportedAt:u.pkg.exportedAt||``}),t.allowSameDeviceReplace&&(l.set(n,u),r.push(`تم استبدال التصدير الأقدم للجهاز (${n}) بالتصدير الأحدث (${u.pkg.exportedAt||``}).`))}if(i.length>0&&!t.allowSameDeviceReplace)return{ok:!1,needsConfirmation:!0,sameDeviceConflicts:i,errors:[`تم اكتشاف أكثر من ملف تصدير لنفس الجهاز (${i.map(e=>e.deviceId).join(`, `)}) لنفس الصندوق. هل تريد استبدال التصدير الأقدم بالتصدير الأحدث؟`],warnings:r};let u=new Map,d=[],f=[],p=[],m=[],h=[],g=[],_={},v={},y=[],b=new Set,x=new Set;for(let{pkg:e,fileLabel:t}of l.values()){let i=new Map((e.boxes||[]).map(e=>[e.id,e])),a=!1;for(let r of e.boxIds)if(u.has(r)){let o=u.get(r),s=i.get(r)?.name||r;n.push(`تعارض صناديق: الصندوق "${s}" (${r}) موجود في ملف الجهاز (${o.deviceId}) وفي ${t} (${e.deviceId}).`),a=!0}if(a)continue;for(let t of e.boxIds){let n=i.get(t);n&&(u.set(t,{deviceId:e.deviceId,boxName:n.name}),d.push(n))}let o=D(e.events);f.push(...o.ballots);for(let t of e.committeeMembers||[])t&&t.id&&!b.has(t.id)&&(b.add(t.id),p.push(t));for(let t of e.observers||[])t&&t.id&&!x.has(t.id)&&(x.add(t.id),m.push(t));if(Array.isArray(e.pauseLogs)&&h.push(...e.pauseLogs),Array.isArray(e.workflowLogs)&&g.push(...e.workflowLogs),e.reconciliation&&typeof e.reconciliation==`object`)for(let t of e.boxIds)e.reconciliation[t]&&(_[t]=e.reconciliation[t]);e.statusOverrides&&typeof e.statusOverrides==`object`&&Object.assign(v,e.statusOverrides);let s=(e.events||[]).some(e=>e.type===`KEY_ROTATED`);s&&r.push(`جهاز (${e.deviceId}): تم رصد إعادة توليد مفتاح التوقيع الرقمي (KEY_ROTATED) — يُرجى مراجعة المطابقة الورقية.`),y.push({deviceId:e.deviceId,boxIds:[...e.boxIds],chainHead:e.chainHead,signatureStatus:e.signature.status,keyRotated:s,appVersion:e.appVersion||`unknown`,exportedAt:e.exportedAt,eventCount:e.events.length,ballotCount:o.ballots.length})}if(n.length>0)return{ok:!1,errors:n,warnings:r};let S=e[0],w={stage:`results`,soundEnabled:!0,settings:{...S.settings,boxMode:d.length>1?`multiple`:S.settings?.boxMode||`single`},boxes:d,activeBoxId:d[0]?.id||`box_1`,candidates:S.candidates,committeeMembers:p,observers:m,ballots:f,statusOverrides:v,tallyPaused:!1,pauseLogs:h,tallyFinished:!0,tallyFinishedIso:new Date().toISOString(),resultApproved:!1,approvedIso:``,workflowLogs:g,reconciliation:_,events:[],mergedFromSources:y,mergedSettingsFingerprint:a};return{ok:!0,errors:[],warnings:r,mergedState:w,results:o(w),sources:y}}function pe(e,t,n={}){let r=Array.isArray(e)?e:[],i=Array.isArray(t)?t:[],a=n&&typeof n==`object`?n:{},o=[],s=[];for(let e of r){let t=i.filter(t=>t.boxId===e.id).length,n=a[e.id]||{},r=typeof n.physicalCount==`number`&&Number.isInteger(n.physicalCount)&&n.physicalCount>=0,c=r?n.physicalCount:null,l=r?t-c:null,u=typeof n.overrideReason==`string`?n.overrideReason.trim():``,d=`missing`;r?l===0?d=`matched`:u.length>0?d=`mismatch_overridden`:(d=`mismatch_blocked`,s.push(`يوجد فرق في "${e.name}": المسجل (${t}) مقابل الورقي (${c}). يلزم كتابة سبب التجاوز قبل الاعتماد.`)):(d=`missing`,s.push(`لم يتم إدخال عدد الأوراق الورقية الفعلي للصندوق "${e.name}".`)),o.push({boxId:e.id,boxName:e.name,recordedCount:t,physicalCount:c,diff:l,status:d,overrideReason:u})}return{allClear:s.length===0,boxes:o,blockingReasons:s}}var O=`farz_election_app_v3`,me=`farz_pwa_modal_seen_v1`,he=`farz_pwa_banner_dismissed_v1`,k=`./icon-192.png`,A=p(),ge=25,j=null,_e=null,M=new Set,ve=Promise.resolve(),ye=``;function be(){let e=document.querySelector(`meta[name="farz-app-version"]`),t=e?e.getAttribute(`content`):``;return t&&t!==`__FARZ_APP_VERSION__`?t:`dev`}function N(e,t,n){return ve=ve.then(async()=>{Array.isArray(L.events)||(L.events=[]),await ee(L.events,{deviceId:A,boxId:t??null,type:e,payload:n}),R(),L.events.length>0&&L.events.length%ge===0&&B(`تم تسجيل ${L.events.length} حدثاً — يُنصح بتصدير نسخة احتياطية JSON الآن.`,`info`)}).catch(e=>{console.error(`فشل تسجيل الحدث في سجل التدقيق:`,e),B(`تعذر تحديث سجل التدقيق التشفيري!`,`error`)})}function P(){let e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`}function F(){let e=new Date;return`${String(e.getHours()).padStart(2,`0`)}:${String(e.getMinutes()).padStart(2,`0`)}`}function I(){let e=P();return{schemaVersion:2,deviceId:A,stage:`setup`,soundEnabled:!0,settings:{title:`فرز أصوات الانتخابات`,eligibleVoters:0,winnersCount:1,ballotChoicesMode:`range`,minChoices:1,maxChoices:1,exactChoices:1,hideResultsDuringTally:!1,quorumEnabled:!1,quorumMinAttendees:50,minVotesType:`none`,minVotesValue:0,electionDurationMode:`single`,electionStartDate:e,electionEndDate:e,tallyDate:e,tallyStartTime:F(),tallyEndAuto:!0,tallyEndDate:e,tallyEndTime:``,boxMode:`single`,committeeDecisionType:`اعتماد النتيجة وإعلانها`,committeeDecision:``,resultsTallyEndMode:`now`,approvalMode:`now`,approvalDate:``,approvalTime:``},boxes:[{id:`box_1`,name:`صندوق 1`,capacity:0}],activeBoxId:`box_1`,candidates:[],committeeMembers:[],observers:[],ballots:[],statusOverrides:{},tallyPaused:!1,pauseLogs:[],tallyFinished:!1,tallyFinishedIso:``,resultApproved:!1,approvedIso:``,approvedReportSha256:``,workflowLogs:[],reconciliation:{},events:[],mergedFromSources:null}}var L=xe();function xe(){try{let e=localStorage.getItem(O);if(!e)return I();let t=JSON.parse(e);if(!t.schemaVersion)try{let t=`${O}_backup_${Date.now()}`;localStorage.getItem(`${O}_migrated_v2`)||(localStorage.setItem(t,e),localStorage.setItem(`${O}_migrated_v2`,`1`))}catch{}let n=I();return{...n,...t,schemaVersion:2,deviceId:t.deviceId||A,settings:{...n.settings,...t.settings||{}},boxes:Array.isArray(t.boxes)&&t.boxes.length?t.boxes:n.boxes,candidates:Array.isArray(t.candidates)?t.candidates:[],committeeMembers:Array.isArray(t.committeeMembers)?t.committeeMembers:[],observers:Array.isArray(t.observers)?t.observers:[],ballots:Array.isArray(t.ballots)?t.ballots:[],statusOverrides:t.statusOverrides||{},tallyPaused:!!t.tallyPaused,pauseLogs:Array.isArray(t.pauseLogs)?t.pauseLogs:[],tallyFinished:!!(t.tallyFinished||t.resultApproved),tallyFinishedIso:t.tallyFinishedIso||``,resultApproved:!!t.resultApproved,approvedIso:t.approvedIso||``,approvedReportSha256:t.approvedReportSha256||``,workflowLogs:Array.isArray(t.workflowLogs)?t.workflowLogs:[],reconciliation:t.reconciliation&&typeof t.reconciliation==`object`?t.reconciliation:{},events:Array.isArray(t.events)?t.events:[],mergedFromSources:Array.isArray(t.mergedFromSources)?t.mergedFromSources:null}}catch(e){return console.warn(`تعذر قراءة البيانات المحفوظة:`,e),I()}}function R(){try{localStorage.setItem(O,JSON.stringify(L))}catch(e){console.warn(`تعذر حفظ البيانات في المتصفح:`,e)}}function z(e){return m(e,A)}function B(e,t=`info`){let n=document.getElementById(`toastContainer`);if(!n)return;let r={success:`bg-emerald-700 text-white border-emerald-700`,error:`bg-rose-600 text-white border-rose-700`,warning:`bg-amber-500 text-slate-950 border-amber-600`,info:`bg-civic-900 text-white border-civic-800`},i=document.createElement(`div`);i.className=`pointer-events-auto px-4 py-3 rounded-xl shadow-lg border text-xs sm:text-sm font-extrabold transition ${r[t]||r.info}`,i.textContent=e,n.appendChild(i),setTimeout(()=>{i.style.opacity=`0`,setTimeout(()=>i.remove(),250)},2800)}function V(e=520,t=.09,n=`sine`){if(L.soundEnabled)try{let r=window.AudioContext||window.webkitAudioContext;if(!r)return;let i=new r,a=i.createOscillator(),o=i.createGain();a.type=n,a.frequency.setValueAtTime(e,i.currentTime),o.gain.setValueAtTime(.08,i.currentTime),o.gain.exponentialRampToValueAtTime(.001,i.currentTime+t),a.connect(o),o.connect(i.destination),a.start(),a.stop(i.currentTime+t)}catch{}}function Se(){L.soundEnabled=!L.soundEnabled,R(),Ce(),B(L.soundEnabled?`تم تفعيل المؤثرات الصوتية`:`تم كتم المؤثرات الصوتية`,`info`)}function Ce(){document.querySelectorAll(`.sound-toggle-btn`).forEach(e=>{e.textContent=L.soundEnabled?`🔊`:`🔇`})}function we(e){(e===`tally`||e===`results`)&&L.candidates.length===0&&(B(`يرجى إضافة مرشح واحد على الأقل قبل الانتقال للفرز.`,`warning`),e=`setup`),L.stage=e,R(),H()}function Te(){L.candidates.length===0?B(`أضف مرشحاً واحداً على الأقل للبدء في الفرز.`,`warning`):(L.settings.boxMode===`multiple`&&L.boxes.length===0&&(L.boxes=[{id:z(`box`),name:`صندوق 1`,capacity:0}],L.activeBoxId=L.boxes[0].id),we(`tally`))}function H(){let e=L.settings.title.trim()||`فرز أصوات الانتخابات`,t=document.getElementById(`headerElectionTitle`);t&&(t.textContent=e);let n=document.getElementById(`navTallyCount`);n&&(n.textContent=L.ballots.length),[`setup`,`tally`,`results`].forEach(e=>{let t=document.getElementById(`stage-${e}`),n=document.getElementById(`nav-${e}`);t&&t.classList.toggle(`hidden`,L.stage!==e),n&&(n.className=L.stage===e?`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 bg-white text-civic-900 shadow-sm`:`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 text-slate-300 hover:bg-civic-700 hover:text-white`)}),L.stage===`setup`&&rt(),L.stage===`tally`&&Y(),L.stage===`results`&&Q(),Ht()}var Ee=new Set([`winnersCount`,`ballotChoicesMode`,`minChoices`,`maxChoices`,`exactChoices`,`quorumEnabled`,`quorumMinAttendees`,`minVotesType`,`minVotesValue`]);function De(){return L.ballots.length>0||!!L.tallyFinished||!!L.resultApproved||!!L.tallyPaused}function U(){return!De()||(B(`لا يمكن تعديل ضوابط التصويت والفوز أو قائمة المرشحين بعد بدء عملية الفرز.`,`warning`),!1)}function Oe(e,t){if(!L.resultApproved){if(Ee.has(e)&&De())rt(),Ht();else if(L.settings[e]=t,R(),e===`title`){let e=document.getElementById(`headerElectionTitle`);e&&(e.textContent=t.trim()||`فرز أصوات الانتخابات`)}}}function ke(e){U()?(L.settings.quorumEnabled=e,R(),document.getElementById(`quorumInputBox`).classList.toggle(`hidden`,!e)):(rt(),Ht())}function Ae(e){if(!U()){rt(),Ht();return}L.settings.minVotesType=e,R();let t=document.getElementById(`minVotesValueBox`),n=document.getElementById(`minVotesValueLabel`);e===`none`?t.classList.add(`hidden`):(t.classList.remove(`hidden`),n.textContent=e===`fixed`?`الحد الأدنى لعدد الأصوات`:`النسبة المئوية المطلوبة (%)`)}function je(e){L.settings.electionDurationMode=e,R();let t=document.getElementById(`electionEndDateBox`),n=document.getElementById(`electionStartDateLabel`);e===`multi`?(t.classList.remove(`hidden`),n.textContent=`من تاريخ`):(t.classList.add(`hidden`),n.textContent=`تاريخ إجراء الانتخابات`)}function Me(e){L.settings.tallyEndAuto=e,R(),document.getElementById(`tallyEndManualBox`).classList.toggle(`hidden`,e)}function Ne(e){L.settings.boxMode=e,e===`multiple`&&L.boxes.length===0&&(L.boxes=[{id:z(`box`),name:`صندوق 1`,capacity:0}],L.activeBoxId=L.boxes[0].id),R(),W()}function Pe(){let e=document.getElementById(`newBoxNameInput`),t=document.getElementById(`newBoxCapacityInput`),n=e.value.trim()||`صندوق ${L.boxes.length+1}`,r=Math.max(0,parseInt(t.value,10)||0),i={id:z(`box`),name:n,capacity:r};L.boxes.push(i),L.activeBoxId||(L.activeBoxId=i.id),e.value=``,t.value=``,R(),W(),B(`تمت إضافة "${n}"`,`success`)}function Fe(){let e=Math.min(50,Math.max(1,parseInt(document.getElementById(`quickBoxCountInput`).value,10)||2)),t=Math.max(0,parseInt(document.getElementById(`quickBoxCapInput`).value,10)||0);L.boxes=[];for(let n=1;n<=e;n++)L.boxes.push({id:z(`box`),name:`صندوق ${n}`,capacity:t});L.activeBoxId=L.boxes[0].id,R(),W(),B(`تم إنشاء ${e} صناديق بنجاح`,`success`)}function Ie(e){L.boxes.length<=1?B(`يجب وجود صندوق واحد على الأقل.`,`warning`):(L.boxes=L.boxes.filter(t=>t.id!==e),L.activeBoxId===e&&(L.activeBoxId=L.boxes[0].id),R(),W())}function Le(e,t){let n=e+t;if(n<0||n>=L.boxes.length)return;let r=L.boxes[e];L.boxes[e]=L.boxes[n],L.boxes[n]=r,R(),W()}function W(){let t=document.getElementById(`multipleBoxesPanel`),n=document.getElementById(`boxesListContainer`);document.querySelectorAll(`input[name="boxMode"]`).forEach(e=>{e.checked=e.value===L.settings.boxMode}),L.settings.boxMode===`multiple`?(t.classList.remove(`hidden`),n.innerHTML=L.boxes.map((t,n)=>`
        <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-6 h-6 rounded-lg bg-civic-900 text-white text-xs font-black flex items-center justify-center shrink-0">${n+1}</span>
            <span class="text-xs sm:text-sm font-extrabold text-slate-900 truncate">${e(t.name)}</span>
            <span class="text-[11px] text-slate-500 font-semibold">${t.capacity>0?`(${t.capacity} ورقة)`:`(عدد مفتوح)`}</span>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" onclick="moveBox(${n}, -1)" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أعلى">↑</button>
            <button type="button" onclick="moveBox(${n}, 1)" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أسفل">↓</button>
            <button type="button" onclick="removeBox('${e(t.id)}')" class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" title="حذف" aria-label="حذف الصندوق">✕</button>
          </div>
        </div>
      `).join(``)):t.classList.add(`hidden`)}function Re(e){if(e.preventDefault(),!U())return;let t=document.getElementById(`candidateNameInput`),n=document.getElementById(`candidateSymbolInput`),r=t.value.trim(),i=n.value.trim();r?(L.candidates.push({id:z(`cand`),name:r,symbol:i}),t.value=``,n.value=``,R(),G(),K(),V(620,.07)):B(`يرجى إدخال اسم المرشح أولاً.`,`warning`)}function ze(){U()&&(document.getElementById(`bulkCandidatesTextarea`).value=``,document.getElementById(`bulkModal`).classList.remove(`hidden`))}function Be(){document.getElementById(`bulkModal`).classList.add(`hidden`)}function Ve(){if(!U())return;let e=document.getElementById(`bulkCandidatesTextarea`).value.split(`
`).map(e=>e.trim()).filter(Boolean);e.length===0?B(`يرجى كتابة اسم مرشح واحد على الأقل.`,`warning`):(e.forEach(e=>{let t=e.split(/\s*[-–—|]\s*/),n=t[0].trim(),r=t[1]?t[1].trim():``;n&&L.candidates.push({id:z(`cand`),name:n,symbol:r})}),R(),Be(),G(),K(),B(`تمت إضافة ${e.length} مرشح بنجاح`,`success`))}function He(){if(!U())return;let e=P(),t=F(),n=I(),r={id:z(`cand`),name:`أحمد محمود عبد الرحمن`,symbol:`1 - النخلة`},i={id:z(`cand`),name:`سارة إبراهيم الشافعي`,symbol:`2 - الميزان`},a={id:z(`cand`),name:`خالد حسن مصطفى`,symbol:`3 - الكتاب`},o={id:z(`cand`),name:`مريم عادل سليمان`,symbol:`4 - الشمس`},s={id:z(`cand`),name:`يوسف طارق المنصور`,symbol:`5 - القلم`},c={id:z(`box`),name:`صندوق 1 - اللجنة أ`,capacity:20},l={id:z(`box`),name:`صندوق 2 - اللجنة ب`,capacity:20},u=Date.now()-24e5,d=[],f=(e,t,n)=>{for(let r=0;r<e;r++){let e=d.length;d.push({id:z(`bal`),type:t,candidateIds:n,boxId:e<16?c.id:l.id,timestamp:new Date(u+e*45e3).toISOString()})}};f(8,`valid`,[r.id,i.id]),f(8,`valid`,[r.id,a.id]),f(2,`valid`,[r.id]),f(4,`valid`,[i.id,o.id]),f(3,`valid`,[a.id,o.id]),f(1,`valid`,[a.id,s.id]),f(3,`valid`,[s.id]),f(2,`blank`,[]),f(1,`invalid`,[r.id,i.id,o.id]),L={...n,stage:`results`,soundEnabled:L.soundEnabled,settings:{...n.settings,title:`انتخابات مجلس الإدارة (نموذج تجريبي)`,eligibleVoters:40,winnersCount:2,maxChoices:2,hideResultsDuringTally:!1,quorumEnabled:!0,quorumMinAttendees:20,minVotesType:`fixed`,minVotesValue:10,electionDurationMode:`single`,electionStartDate:e,electionEndDate:e,tallyDate:e,tallyStartTime:t,tallyEndAuto:!0,tallyEndDate:e,tallyEndTime:t,boxMode:`multiple`,committeeDecisionType:`إعادة بين مرشحين`,committeeDecision:``},boxes:[c,l],activeBoxId:l.id,candidates:[r,i,a,o,s],committeeMembers:[{id:z(`cm`),name:`د. طارق عبد الله المنياوي`,role:`رئيس لجنة الفرز`},{id:z(`cm`),name:`أ. ندى سمير حسين`,role:`أمين السر`},{id:z(`cm`),name:`م. عمر فاروق السيد`,role:`عضو لجنة الفرز`}],observers:[{id:z(`obs`),role:`مراقب / جهة إشرافية`,name:`أ. حسام الدين الشريف`,candidateId:``,note:`ممثل الجهة الإدارية المشرفة`},{id:z(`obs`),role:`ممثل مرشح / وكيل`,name:`أ. كريم نبيل`,candidateId:r.id,note:`عن المرشح: #1 ${r.name} (${r.symbol})`},{id:z(`obs`),role:`مرشح حاضر بنفسه`,name:i.name,candidateId:i.id,note:i.symbol}],ballots:d,statusOverrides:{},tallyPaused:!1,pauseLogs:[],tallyFinished:!1,tallyFinishedIso:``,resultApproved:!1,approvedIso:``,workflowLogs:[]},M.clear(),R(),H(),B(`تم تحميل البيانات التجريبية (مقعدان: فائز واحد وإعادة بين مرشحين) — يمكنك الآن استكمال إنهاء الفرز والاعتماد.`,`success`)}function Ue(e){if(!U())return;let t=L.candidates.find(t=>t.id===e);t&&(document.getElementById(`editCandidateIdInput`).value=t.id,document.getElementById(`editCandidateNameInput`).value=t.name,document.getElementById(`editCandidateSymbolInput`).value=t.symbol||``,document.getElementById(`editModal`).classList.remove(`hidden`))}function We(){document.getElementById(`editModal`).classList.add(`hidden`)}function Ge(){if(!U())return;let e=document.getElementById(`editCandidateIdInput`).value,t=document.getElementById(`editCandidateNameInput`).value.trim(),n=document.getElementById(`editCandidateSymbolInput`).value.trim();if(!t){B(`اسم المرشح لا يمكن أن يكون فارغاً.`,`warning`);return}let r=L.candidates.find(t=>t.id===e);r&&(r.name=t,r.symbol=n,R(),G(),K(),B(`تم تحديث بيانات المرشح`,`success`)),We()}function Ke(e,t){if(!U())return;let n=e+t;if(n<0||n>=L.candidates.length)return;let r=L.candidates[e];L.candidates[e]=L.candidates[n],L.candidates[n]=r,R(),G(),K()}function qe(e){U()&&(L.ballots.some(t=>Array.isArray(t.candidateIds)&&t.candidateIds.includes(e))?B(`لا يمكن حذف مرشح تم تسجيل أصوات له بالفعل.`,`error`):(L.candidates=L.candidates.filter(t=>t.id!==e),M.delete(e),R(),G(),K()))}function G(){let t=document.getElementById(`candidatesCountBadge`),n=document.getElementById(`candidatesListContainer`);t&&(t.textContent=L.candidates.length),n&&(n.innerHTML=L.candidates.length===0?`
          <div class="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs sm:text-sm text-slate-500">
            لم يتم إضافة أي مرشحين بعد. أضف أسماء المرشحين أعلاه أو استخدم زر "بيانات تجريبية".
          </div>`:L.candidates.map((t,n)=>`
        <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-7 h-7 rounded-lg bg-civic-900 text-white text-xs font-black flex items-center justify-center shrink-0">${n+1}</span>
            <div class="min-w-0">
              <p class="text-xs sm:text-sm font-extrabold text-slate-900 truncate">${e(t.name)}</p>
              ${t.symbol?`<span class="text-[11px] text-slate-500 font-semibold">${e(t.symbol)}</span>`:``}
            </div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" onclick="moveCandidate(${n}, -1)" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أعلى">↑</button>
            <button type="button" onclick="moveCandidate(${n}, 1)" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أسفل">↓</button>
            <button type="button" onclick="openEditModal('${e(t.id)}')" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="تعديل" aria-label="تعديل المرشح">✏️</button>
            <button type="button" onclick="removeCandidate('${e(t.id)}')" class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" title="حذف" aria-label="حذف المرشح">✕</button>
          </div>
        </div>
      `).join(``))}function Je(e){e.preventDefault();let t=document.getElementById(`committeeNameInput`),n=document.getElementById(`committeeRoleSelect`),r=t.value.trim();r?(L.committeeMembers.push({id:z(`comm`),name:r,role:n.value}),t.value=``,R(),Xe()):B(`يرجى إدخال اسم عضو اللجنة.`,`warning`)}function Ye(e){L.committeeMembers=L.committeeMembers.filter(t=>t.id!==e),R(),Xe()}function Xe(){let t=document.getElementById(`committeeListContainer`);t&&(t.innerHTML=L.committeeMembers.length===0?`<p class="text-xs text-slate-400">لم يتم إضافة أعضاء لجنة الفرز بعد.</p>`:L.committeeMembers.map(t=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
          <div class="min-w-0">
            <span class="text-xs sm:text-sm font-extrabold text-slate-900">${e(t.name)}</span>
            <span class="mr-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-civic-100 text-civic-900">${e(t.role)}</span>
          </div>
          <button type="button" onclick="removeCommitteeMember('${e(t.id)}')" class="p-1 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" aria-label="حذف عضو اللجنة">✕</button>
        </div>
      `).join(``))}function Ze(){let e=document.getElementById(`observerRoleSelect`).value,t=document.getElementById(`observerNameTextInput`),n=document.getElementById(`observerCandidateSelect`),r=document.getElementById(`observerNoteInput`),i=document.getElementById(`observerRepCandidateSelect`);e===`مرشح حاضر بنفسه`?(t.classList.add(`hidden`),n.classList.remove(`hidden`),i&&i.classList.add(`hidden`),r.classList.remove(`hidden`),K(),r.placeholder=`الرمز / الرقم الانتخابي للمرشح...`):e===`ممثل مرشح / وكيل`?(n.classList.add(`hidden`),t.classList.remove(`hidden`),t.placeholder=`اسم ممثل المرشح / الوكيل...`,r.classList.add(`hidden`),i&&i.classList.remove(`hidden`),K()):(n.classList.add(`hidden`),t.classList.remove(`hidden`),t.placeholder=`اسم الحاضر...`,i&&i.classList.add(`hidden`),r.classList.remove(`hidden`),r.placeholder=`الجهة الإشرافية / الصفة...`)}function K(){let t=document.getElementById(`observerCandidateSelect`),n=document.getElementById(`observerRepCandidateSelect`);if(t){let n=new Set(L.observers.filter(e=>e.role===`مرشح حاضر بنفسه`&&e.candidateId).map(e=>e.candidateId)),r=t.value;t.innerHTML=`<option value="">-- اختر المرشح من القائمة --</option>`+L.candidates.map((t,r)=>{let i=n.has(t.id),a=`${r+1}. ${t.name}${t.symbol?` — ${t.symbol}`:``}${i?` [مسجل مسبقاً]`:``}`;return`<option value="${t.id}" ${i?`disabled`:``}>${e(a)}</option>`}).join(``),r&&!n.has(r)&&(t.value=r)}if(n){let t=n.value;n.innerHTML=`<option value="">-- اختر المرشح المُوكِّل (الرقم / الاسم / الرمز) --</option>`+L.candidates.map((t,n)=>{let r=`#${n+1} — ${t.name}${t.symbol?` (الرمز/الرقم: ${t.symbol})`:``}`;return`<option value="${t.id}">${e(r)}</option>`}).join(``),t&&L.candidates.some(e=>e.id===t)&&(n.value=t)}}function Qe(){let e=document.getElementById(`observerCandidateSelect`).value,t=document.getElementById(`observerNoteInput`),n=L.candidates.find(t=>t.id===e);n&&n.symbol&&(t.value=n.symbol)}function $e(e){e.preventDefault();let t=document.getElementById(`observerRoleSelect`).value,n=document.getElementById(`observerNoteInput`),r=n.value.trim(),i=``,a=``;if(t===`مرشح حاضر بنفسه`){let e=document.getElementById(`observerCandidateSelect`);a=e.value;let t=L.candidates.find(e=>e.id===a);if(!t){B(`يرجى اختيار المرشح من القائمة.`,`warning`);return}i=t.name,e.value=``}else if(t===`ممثل مرشح / وكيل`){let e=document.getElementById(`observerNameTextInput`),t=document.getElementById(`observerRepCandidateSelect`);if(i=e.value.trim(),!i){B(`يرجى إدخال اسم ممثل المرشح / الوكيل.`,`warning`);return}if(L.candidates.length===0){B(`يرجى إضافة المرشحين أولاً لتحديد المرشح المُوكِّل.`,`warning`);return}a=t?t.value:``;let n=L.candidates.findIndex(e=>e.id===a),o=n>=0?L.candidates[n]:null;if(!o){B(`يرجى اختيار المرشح المُوكِّل من القائمة.`,`warning`);return}r=`عن المرشح: #${n+1} ${o.name}${o.symbol?` (${o.symbol})`:``}`,e.value=``,t&&(t.value=``)}else{let e=document.getElementById(`observerNameTextInput`);if(i=e.value.trim(),!i){B(`يرجى إدخال اسم الحاضر.`,`warning`);return}e.value=``}L.observers.push({id:z(`obs`),role:t,name:i,candidateId:a,note:r}),n.value=``,R(),tt(),K()}function et(e){L.observers=L.observers.filter(t=>t.id!==e),R(),tt(),K()}function tt(){let t=document.getElementById(`observersListContainer`);t&&(t.innerHTML=L.observers.length===0?`<p class="text-xs text-slate-400">لم يتم تسجيل حضور مراقبين أو مرشحين بعد.</p>`:L.observers.map(t=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
          <div class="min-w-0">
            <span class="text-xs sm:text-sm font-extrabold text-slate-900">${e(t.name)}</span>
            <span class="mr-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">${e(t.role)}</span>
            ${t.note?`<span class="block text-[11px] text-slate-500 mt-0.5">${e(t.note)}</span>`:``}
          </div>
          <button type="button" onclick="removeObserver('${e(t.id)}')" class="p-1 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" aria-label="حذف الحاضر">✕</button>
        </div>
      `).join(``))}function nt(e){if(!U()){rt(),Ht();return}L.settings.ballotChoicesMode=e===`exact`?`exact`:`range`,R();let t=document.getElementById(`ballotChoicesRangeBox`),n=document.getElementById(`ballotChoicesExactBox`);t&&t.classList.toggle(`hidden`,L.settings.ballotChoicesMode===`exact`),n&&n.classList.toggle(`hidden`,L.settings.ballotChoicesMode!==`exact`)}function rt(){let e=L.settings;document.getElementById(`electionTitleInput`).value=e.title||``,document.getElementById(`eligibleVotersInput`).value=e.eligibleVoters||``,document.getElementById(`winnersCountInput`).value=e.winnersCount||1;let t=e.ballotChoicesMode===`exact`?`exact`:`range`,n=document.getElementById(`ballotChoicesModeSelect`);n&&(n.value=t);let r=document.getElementById(`minChoicesInput`);r&&(r.value=e.minChoices??1),document.getElementById(`maxChoicesInput`).value=e.maxChoices??1;let i=document.getElementById(`exactChoicesInput`);i&&(i.value=e.exactChoices??1);let a=document.getElementById(`ballotChoicesRangeBox`),o=document.getElementById(`ballotChoicesExactBox`);a&&a.classList.toggle(`hidden`,t===`exact`),o&&o.classList.toggle(`hidden`,t!==`exact`),document.getElementById(`hideResultsCheckbox`).checked=!!e.hideResultsDuringTally,document.getElementById(`quorumEnabledCheckbox`).checked=!!e.quorumEnabled,document.getElementById(`quorumMinInput`).value=e.quorumMinAttendees||50,document.getElementById(`quorumInputBox`).classList.toggle(`hidden`,!e.quorumEnabled),document.getElementById(`minVotesTypeSelect`).value=e.minVotesType||`none`,document.getElementById(`minVotesValueInput`).value=e.minVotesValue||``,Ae(e.minVotesType||`none`),document.querySelectorAll(`input[name="electionDurationMode"]`).forEach(t=>{t.checked=t.value===(e.electionDurationMode||`single`)}),document.getElementById(`electionStartDateInput`).value=e.electionStartDate||P(),document.getElementById(`electionEndDateInput`).value=e.electionEndDate||e.electionStartDate||P(),je(e.electionDurationMode||`single`),document.getElementById(`tallyDateInput`).value=e.tallyDate||P(),document.getElementById(`tallyStartTimeInput`).value=e.tallyStartTime||F(),document.getElementById(`tallyEndAutoCheckbox`).checked=e.tallyEndAuto!==!1,document.getElementById(`tallyEndDateInput`).value=e.tallyEndDate||P(),document.getElementById(`tallyEndTimeInput`).value=e.tallyEndTime||``,Me(e.tallyEndAuto!==!1),W(),G(),Xe(),tt(),Ze()}function it(){return n(L.ballots,L.candidates)}function at(){return r(L.ballots,L.candidates)}function q(){return L.resultApproved?(B(`تم اعتماد النتيجة نهائياً ولا يمكن تعديل الفرز.`,`warning`),!1):L.tallyFinished?(B(`تم إنهاء عملية الفرز؛ لتعديل الفرز اضغط "إعادة فتح الفرز".`,`warning`),!1):!L.tallyPaused||(B(`عملية الفرز متوقفة مؤقتاً؛ اضغط "استئناف عملية الفرز" للمتابعة.`,`warning`),!1)}function ot(e){q()&&(M.has(e)?(M.delete(e),V(420,.05)):(M.add(e),V(620,.06)),ut())}function st(){M.clear(),ut()}function ct(){let e=L.settings;if((e.ballotChoicesMode===`exact`?`exact`:`range`)==`exact`){let t=Math.max(1,parseInt(e.exactChoices,10)||1);return t===1?`رقم ثابت: مرشح واحد (1) بالضبط`:`رقم ثابت: ${t} مرشحين بالضبط`}let t=Math.max(0,parseInt(e.minChoices,10)||0),n=Math.max(0,parseInt(e.maxChoices,10)||0);return t>0&&n>0?t===n?t===1?`مرشح واحد (1)`:`${t} مرشحين`:`من ${t} إلى ${n} مرشحين`:t>0?`الحد الأدنى ${t} (بدون حد أقصى)`:n>0?n===1?`الحد الأقصى: مرشح واحد (1)`:`الحد الأقصى: ${n} مرشحين`:``}function lt(e){return i(e,L.settings)}function ut(){let e=M.size,t=lt(e),n=e>0&&!t.valid,r=document.getElementById(`selectedCountBadge`);r&&(r.textContent=t.badgeText);let i=document.getElementById(`overLimitAlert`),a=document.getElementById(`overLimitAlertText`);i&&i.classList.toggle(`hidden`,!n),a&&n&&(a.textContent=`⚠️ ${t.reason} — ستُسجّل الورقة كـ «ورقة باطلة» مع تجميع صوت باطل لكل مرشح من المختارين (${e}).`);let o=document.getElementById(`submitValidBtn`);o&&(o.disabled=e===0,o.classList.toggle(`opacity-50`,e===0),n?(o.className=`py-3.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-black shadow-sm transition flex items-center justify-center gap-2`,o.innerHTML=`<span>⚠️ تسجيل ورقة باطلة (${e})</span><span class="text-[11px] opacity-80">(Enter)</span>`):(o.className=`py-3.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black shadow-sm transition flex items-center justify-center gap-2`+(e===0?` opacity-50`:``),o.innerHTML=`<span>✅ اعتماد صوت صحيح</span><span class="text-[11px] opacity-80">(Enter)</span>`)),document.querySelectorAll(`[data-tally-cand-id]`).forEach(e=>{let t=e.getAttribute(`data-tally-cand-id`),n=M.has(t);e.classList.toggle(`candidate-card-selected`,n);let r=e.querySelector(`.cand-check-indicator`);r&&(r.textContent=n?`✓`:``,r.className=n?`cand-check-indicator w-6 h-6 rounded-lg bg-emerald-700 text-white text-xs font-black flex items-center justify-center shrink-0`:`cand-check-indicator w-6 h-6 rounded-lg border border-slate-300 bg-white text-xs font-black flex items-center justify-center shrink-0`)})}function dt(e){if(L.settings.boxMode!==`multiple`)return;let t=L.boxes.find(t=>t.id===e);if(!t||!t.capacity||t.capacity<=0)return;let n=L.ballots.filter(t=>t.boxId===e).length;n>=t.capacity&&B(`اكتمل عدد أوراق "${t.name}" (${n}/${t.capacity}). يمكنك الانتقال للصندوق التالي.`,`warning`)}function J(e){ye=e||``;let t=document.getElementById(`quickUndoBanner`),n=document.getElementById(`quickUndoText`);t&&n&&(ye&&!L.tallyFinished&&!L.resultApproved&&!L.tallyPaused?(n.textContent=ye,t.classList.remove(`hidden`)):t.classList.add(`hidden`))}function ft(){if(!q())return;let e=M.size;if(e===0){B(`اختر مرشحاً واحداً على الأقل لاعتماد الصوت الصحيح، أو اختر "ورقة فارغة".`,`warning`);return}let t=lt(e),n=L.settings.boxMode===`multiple`?L.activeBoxId:L.boxes[0]?.id||`box_1`;if(!t.valid){let e=Array.from(M),r=z(`bal`);L.ballots.push({id:r,type:`invalid`,candidateIds:e,invalidReason:t.reason,boxId:n,timestamp:new Date().toISOString()}),M.clear(),R(),N(`BALLOT_ADD`,n,{ballotId:r,ballotType:`invalid`,candidateIds:e,invalidReason:t.reason}),V(260,.12,`sawtooth`),Y(),J(`تم تسجيل الورقة #${L.ballots.length} كـ «ورقة باطلة» (${e.length} اختيار).`),dt(n),B(`تم تسجيل الورقة كـ «ورقة باطلة» وإضافة صوت باطل لكل مرشح من المختارين (${e.length}).`,`warning`);return}let r=Array.from(M),i=z(`bal`);L.ballots.push({id:i,type:`valid`,candidateIds:r,boxId:n,timestamp:new Date().toISOString()}),M.clear(),R(),N(`BALLOT_ADD`,n,{ballotId:i,ballotType:`valid`,candidateIds:r}),V(760,.09),Y(),J(`تم اعتماد الورقة #${L.ballots.length} (صوت صحيح — ${r.length} مرشح).`),dt(n)}function pt(){if(!q())return;let e=L.settings.boxMode===`multiple`?L.activeBoxId:L.boxes[0]?.id||`box_1`,t=z(`bal`);L.ballots.push({id:t,type:`blank`,candidateIds:[],boxId:e,timestamp:new Date().toISOString()}),M.clear(),R(),N(`BALLOT_ADD`,e,{ballotId:t,ballotType:`blank`,candidateIds:[]}),V(480,.09),Y(),J(`تم تسجيل الورقة #${L.ballots.length} (ورقة فارغة).`),dt(e)}function mt(){if(!q())return;let e=L.settings.boxMode===`multiple`?L.activeBoxId:L.boxes[0]?.id||`box_1`,t=Array.from(M),n=t.length>0?lt(t.length):{valid:!0,reason:``},r=z(`bal`),i=n.valid?``:n.reason;L.ballots.push({id:r,type:`invalid`,candidateIds:t,invalidReason:i,boxId:e,timestamp:new Date().toISOString()}),M.clear(),R(),N(`BALLOT_ADD`,e,{ballotId:r,ballotType:`invalid`,candidateIds:t,invalidReason:i}),V(260,.12,`sawtooth`),Y(),J(`تم تسجيل الورقة #${L.ballots.length} (صوت باطل).`),dt(e),t.length>0&&B(`تم تسجيل الورقة كـ «ورقة باطلة» وإضافة صوت باطل لكل مرشح من المختارين (${t.length}).`,`warning`)}function ht(){L.tallyFinished||L.resultApproved?B(`عملية الفرز منتهية بالفعل.`,`info`):L.tallyPaused?yt():gt()}function gt(){let e=document.getElementById(`pauseReasonInput`);e&&(e.value=``);let t=document.getElementById(`pauseTallyModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function _t(){let e=document.getElementById(`pauseTallyModal`);e&&e.classList.add(`hidden`)}function vt(){let e=document.getElementById(`pauseReasonInput`),t=e?e.value.trim():``;if(!t){B(`يرجى ذكر سبب إيقاف عملية الفرز.`,`warning`),e&&e.focus();return}Array.isArray(L.pauseLogs)||(L.pauseLogs=[]);let n=z(`pause`),r=P(),i=F();L.pauseLogs.push({id:n,reason:t,pausedDate:r,pausedAt:i,pausedIso:new Date().toISOString(),resumedDate:``,resumedAt:``,resumedIso:``}),L.tallyPaused=!0,M.clear(),_t(),R(),N(`TALLY_PAUSE`,null,{pauseId:n,reason:t,pausedDate:r,pausedAt:i}),Y(),J(``),B(`تم إيقاف عملية الفرز مؤقتاً وتعطيل لوحة التصويت.`,`warning`)}function yt(){if(!L.tallyPaused)return;Array.isArray(L.pauseLogs)||(L.pauseLogs=[]);let e=null;for(let t=L.pauseLogs.length-1;t>=0;t--)if(!L.pauseLogs[t].resumedIso){L.pauseLogs[t].resumedDate=P(),L.pauseLogs[t].resumedAt=F(),L.pauseLogs[t].resumedIso=new Date().toISOString(),e=L.pauseLogs[t];break}L.tallyPaused=!1,R(),e&&N(`TALLY_RESUME`,null,{pauseId:e.id,resumedDate:e.resumedDate,resumedAt:e.resumedAt}),Y(),B(`تم استئناف عملية الفرز وتفعيل لوحة التصويت.`,`success`)}function bt(){if(!q())return;if(L.ballots.length===0){B(`لا توجد أوراق مسجلة للتراجع عنها.`,`info`);return}let e=L.ballots.pop();M.clear(),Z(`void_undo`,`↩️ تراجع عن آخر ورقة`,`إلغاء الورقة (${e.id})`),R(),N(`BALLOT_VOID`,e.boxId||null,{targetBallotId:e.id,reason:`undo`}),V(360,.08),Y(),J(``),B(`تم التراجع عن آخر ورقة مسجلة وتوثيق الإجراء في السجل`,`info`)}function xt(e){if(!q())return;let t=L.ballots.find(t=>t.id===e);t&&(L.ballots=L.ballots.filter(t=>t.id!==e),Z(`void_delete`,`🗑️ حذف ورقة من السجل`,`حذف الورقة (${t.id})`),R(),N(`BALLOT_VOID`,t.boxId||null,{targetBallotId:t.id,reason:`delete`}),Y(),J(``),B(`تم حذف الورقة من السجل وإعادة الحساب وتوثيق الإجراء`,`info`))}function St(e){L.activeBoxId=e,R(),Y()}function Ct(){let e=L.boxes.findIndex(e=>e.id===L.activeBoxId);e>=0&&e<L.boxes.length-1?(L.activeBoxId=L.boxes[e+1].id,R(),Y(),B(`تم الانتقال إلى "${L.boxes[e+1].name}"`,`success`)):B(`هذا هو الصندوق الأخير في القائمة.`,`info`)}function wt(){L.settings.tallyEndAuto!==!1&&(L.settings.tallyEndDate=P(),L.settings.tallyEndTime=F(),R()),we(`results`)}function Y(){let t=L.ballots.length,n=L.ballots.filter(e=>e.type===`valid`).length,r=L.ballots.filter(e=>e.type===`blank`).length,i=L.ballots.filter(e=>e.type===`invalid`).length;document.getElementById(`statTotalBallots`).textContent=t,document.getElementById(`statValidBallots`).textContent=n,document.getElementById(`statBlankBallots`).textContent=r,document.getElementById(`statInvalidBallots`).textContent=i,document.getElementById(`navTallyCount`).textContent=t,document.getElementById(`currentBallotNumber`).textContent=t+1;let a=ct();document.getElementById(`tallyRuleHint`).textContent=a?`شرط صحة الورقة: ${a} — وأي اختيار يخالف الشرط يُسجّل كورقة باطلة مع تجميع الأصوات الباطلة لكل مرشح.`:`الاختيار مفتوح لأي عدد من المرشحين في الورقة الواحدة`;let o=document.getElementById(`activeBoxBanner`);if(L.settings.boxMode===`multiple`&&L.boxes.length>0){o.classList.remove(`hidden`),L.boxes.some(e=>e.id===L.activeBoxId)||(L.activeBoxId=L.boxes[0].id);let t=L.boxes.find(e=>e.id===L.activeBoxId)||L.boxes[0],n=L.boxes.findIndex(e=>e.id===t.id),r=L.ballots.filter(e=>e.boxId===t.id).length;document.getElementById(`activeBoxTitle`).textContent=`${t.name} (${n+1} من ${L.boxes.length})`,document.getElementById(`activeBoxProgressText`).textContent=t.capacity>0?`تم فرز ${r} من أصل ${t.capacity} ورقة`:`تم فرز ${r} ورقة في هذا الصندوق`;let i=document.getElementById(`activeBoxSelector`);i.innerHTML=L.boxes.map(n=>{let r=L.ballots.filter(e=>e.boxId===n.id).length;return`<option value="${n.id}" ${n.id===t.id?`selected`:``}>${e(n.name)} (${r}${n.capacity>0?`/`+n.capacity:``})</option>`}).join(``),document.getElementById(`nextBoxBtn`).classList.toggle(`hidden`,n>=L.boxes.length-1);let a=document.getElementById(`activeBoxProgressBarWrap`),s=document.getElementById(`activeBoxProgressBar`);if(t.capacity>0){a.classList.remove(`hidden`);let e=Math.min(100,Math.round(r/t.capacity*100));s.style.width=`${e}%`}else a.classList.add(`hidden`)}else o.classList.add(`hidden`);let s=it(),c=at(),l=!!L.settings.hideResultsDuringTally,u=document.getElementById(`tallyCandidatesGrid`),d=L.candidates.length<=9;u.innerHTML=L.candidates.map((t,n)=>{let r=d&&n<9?`<span class="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-black">${n+1}</span>`:`<span></span>`,i=c[t.id]||0,a=l?`<span class="text-[11px] text-slate-400 font-semibold">مخفي</span>`:`<div class="flex items-center gap-1.5 flex-wrap justify-end">
              <span class="px-2 py-0.5 rounded-full bg-civic-50 text-civic-900 text-xs font-extrabold">${s[t.id]||0} صوت</span>
              ${i>0?`<span class="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-extrabold">باطل: ${i}</span>`:``}
            </div>`;return`
          <button type="button" data-tally-cand-id="${t.id}" onclick="toggleCandidateSelection('${t.id}')"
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
          </button>`}).join(``),ut();let f=document.getElementById(`tallyTopCandidatesCard`),p=document.getElementById(`tallyTopCandidatesList`);if(f&&p){if(l)f.classList.add(`hidden`);else{f.classList.remove(`hidden`);let t=L.candidates.map(e=>({...e,votes:s[e.id]||0,invalidVotes:c[e.id]||0})).sort((e,t)=>t.votes-e.votes).slice(0,5);p.innerHTML=t.length===0||n===0?`<p class="text-xs text-slate-400 text-center py-3">لم تُسجل أصوات صحيحة بعد.</p>`:t.map((t,r)=>{let i=n>0?(t.votes/n*100).toFixed(1):`0.0`;return`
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
                </div>`}).join(``)}}let m=!!L.resultApproved,h=!!(L.tallyFinished||m),g=!h&&!!L.tallyPaused,_=h||g,v=Array.isArray(L.pauseLogs)?L.pauseLogs:[],y=Array.isArray(L.workflowLogs)?L.workflowLogs:[],b=document.getElementById(`tallyFinishedBanner`),x=document.getElementById(`tallyPausedBanner`),S=document.getElementById(`tallyBoardArea`),C=document.getElementById(`pauseTallyBtn`),w=document.getElementById(`undoBallotBtn`);if(b&&(b.classList.toggle(`hidden`,!h),h)){let e=document.getElementById(`tallyFinishedTitle`),t=document.getElementById(`tallyFinishedSubtext`),n=document.getElementById(`tallyReopenFromBannerBtn`);e&&(e.textContent=m?`🔒 تم اعتماد النتيجة نهائياً — لوحة الفرز مغلقة تماماً`:`🔒 تم إنهاء عملية الفرز (نتيجة أولية) — لوحة الفرز غير نشطة`),t&&(t.textContent=m?`لا يمكن إعادة فتح الفرز أو تعديل البيانات بعد الاعتماد النهائي.`:`يمكنك معاينة وطباعة النتيجة الأولية من صفحة النتيجة، أو إعادة فتح الفرز مع ذكر السبب.`),n&&n.classList.toggle(`hidden`,m)}if(x&&(x.classList.toggle(`hidden`,!g),g)){let e=v.slice().reverse().find(e=>!e.resumedIso)||v[v.length-1],t=document.getElementById(`tallyPausedReasonText`),n=document.getElementById(`tallyPausedTimeText`);t&&(t.textContent=e?`السبب: ${e.reason}`:``),n&&(n.textContent=e?`وقت الإيقاف: ${e.pausedDate} ${e.pausedAt}`:``)}S&&(_?(S.style.opacity=`0.45`,S.style.pointerEvents=`none`,S.style.filter=`grayscale(45%)`,S.setAttribute(`aria-disabled`,`true`)):(S.style.opacity=``,S.style.pointerEvents=``,S.style.filter=``,S.removeAttribute(`aria-disabled`))),w&&(w.disabled=_,w.style.opacity=_?`0.45`:``,w.style.pointerEvents=_?`none`:``),C&&(C.disabled=h,C.style.opacity=h?`0.45`:``,C.style.pointerEvents=h?`none`:``,g?(C.textContent=`▶️ استئناف عملية الفرز`,C.className=`px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black shadow-sm transition`):(C.textContent=`⏸️ إيقاف عملية الفرز`,C.className=`px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-black shadow-sm transition`)),document.getElementById(`logCountBadge`).textContent=`${t} ورقة`;let T=document.getElementById(`ballotLogContainer`),ee={};L.candidates.forEach(e=>{ee[e.id]=e.name});let E={};L.boxes.forEach(e=>{E[e.id]=e.name});let D=[];L.ballots.forEach((e,t)=>{D.push({kind:`ballot`,num:t+1,item:e,sortMs:e.timestamp&&Date.parse(e.timestamp)||t})}),v.forEach((e,t)=>{D.push({kind:`pause`,item:e,sortMs:e.pausedIso&&Date.parse(e.pausedIso)||t+.1}),e.resumedIso&&D.push({kind:`resume`,item:e,sortMs:Date.parse(e.resumedIso)||t+.2})}),y.forEach((e,t)=>{D.push({kind:`workflow`,item:e,sortMs:e.iso&&Date.parse(e.iso)||t+.3})}),D.length===0?T.innerHTML=`<p class="text-xs text-slate-400 text-center py-6">لا توجد أوراق مسجلة بعد.</p>`:(D.sort((e,t)=>t.sortMs-e.sortMs),T.innerHTML=D.map(t=>{if(t.kind===`workflow`){let n=t.item,r=n.action===`approve`?`bg-emerald-700 text-white`:n.action===`reopen`?`bg-amber-500 text-slate-950`:`bg-civic-900 text-white`;return`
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
            </div>`}let n=t.item,r=t.num,i=``,a=``;if(n.type===`valid`)i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">صحيح</span>`,a=(n.candidateIds||[]).map(t=>e(ee[t]||``)).join(`، `);else if(n.type===`blank`)i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">فارغ</span>`,a=`ورقة بيضاء بدون اختيارات`;else{i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800">باطل</span>`;let t=(n.candidateIds||[]).map(t=>e(ee[t]||``)).filter(Boolean).join(`، `);a=t?`المختارون (غير صحيح): ${t}`:`صوت غير صحيح`}let o=L.settings.boxMode===`multiple`&&E[n.boxId]?`<span class="text-[10px] text-slate-400 font-bold">[${e(E[n.boxId])}]</span>`:``;return`
          <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-xs font-black text-slate-800">#${r}</span>
                ${i}
                ${o}
              </div>
              <p class="text-xs text-slate-600 truncate mt-0.5">${a}</p>
            </div>
            ${_?``:`<button type="button" onclick="deleteBallotById('${e(n.id)}')" title="حذف الورقة" aria-label="حذف الورقة"
              class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold shrink-0">✕</button>`}
          </div>`}).join(``))}function Tt(){return o(L)}function Et(e,t){L.statusOverrides[e]=t,R(),Q()}function Dt(e){return e===`winner`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">🏆 فائز</span>`:e===`runoff`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800">🔄 جولة إعادة</span>`:e===`no_quorum`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-200 text-slate-700">معلق (عدم اكتمال النصاب)</span>`:`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">لم يوفق</span>`}function Ot(e){return e===`winner`?`فائز`:e===`runoff`?`جولة إعادة`:e===`no_quorum`?`معلق (عدم اكتمال النصاب)`:`لم يوفق`}function X(){let e=L.settings;return{electionDateStr:e.electionDurationMode===`multi`?`من ${e.electionStartDate||`-`} إلى ${e.electionEndDate||`-`}`:`${e.electionStartDate||`-`}`,startStr:`${e.tallyDate||`-`} الساعة ${e.tallyStartTime||`-`}`,endStr:e.tallyEndDate?`${e.tallyEndDate}${e.tallyEndTime?` الساعة `+e.tallyEndTime:``}`:`جاري الفرز`,approvalStr:e.approvalDate?`${e.approvalDate}${e.approvalTime?` الساعة `+e.approvalTime:``}`:``}}function kt(){let e=P(),t=F();L.settings.resultsTallyEndMode=`now`,L.settings.tallyEndDate=e,L.settings.tallyEndTime=t,R(),Q(),B(`تم ضبط تاريخ وساعة نهاية الفرز على الوقت الحالي (الآن).`,`info`)}function At(){let e=L.settings;e.resultsTallyEndMode=`setup`,e.tallyEndDate=e.tallyEndDate||e.tallyDate||e.electionStartDate||P(),e.tallyEndTime=e.tallyEndTime||e.tallyStartTime||F(),R(),Q(),B(`تم استيراد تاريخ وساعة نهاية الفرز من بيانات الصفحة الأولى.`,`info`)}function jt(){let e=document.getElementById(`resultsTallyEndDate`),t=document.getElementById(`resultsTallyEndTime`);L.settings.resultsTallyEndMode=`manual`,e&&(L.settings.tallyEndDate=e.value),t&&(L.settings.tallyEndTime=t.value),R();let n=X(),r=document.getElementById(`resultsMetaSubtitle`);r&&(r.textContent=`تاريخ الانتخابات: ${n.electionDateStr} | بدء الفرز: ${n.startStr} | نهاية الفرز: ${n.endStr}`)}function Mt(){let e=P(),t=F();L.settings.approvalMode=`now`,L.settings.approvalDate=e,L.settings.approvalTime=t,R(),Q(),B(`تم ضبط تاريخ وساعة الاعتماد والإعلان على الوقت الحالي (الآن).`,`info`)}function Nt(){let e=L.settings;e.approvalMode=`setup`,e.approvalDate=e.tallyEndDate||e.tallyDate||e.electionStartDate||P(),e.approvalTime=e.tallyEndTime||e.tallyStartTime||F(),R(),Q(),B(`تم استيراد تاريخ وساعة الاعتماد والإعلان من الصفحة الأولى.`,`info`)}function Pt(){let e=document.getElementById(`resultsApprovalDate`),t=document.getElementById(`resultsApprovalTime`);L.settings.approvalMode=`manual`,e&&(L.settings.approvalDate=e.value),t&&(L.settings.approvalTime=t.value),R()}function Z(e,t,n=``){Array.isArray(L.workflowLogs)||(L.workflowLogs=[]),L.workflowLogs.push({id:z(`wf`),action:e,label:t,reason:(n||``).trim(),date:P(),time:F(),iso:new Date().toISOString()})}function Ft(){if(L.resultApproved)return;let e=L.settings,t=P(),n=F();if(e.resultsTallyEndMode!==`now`&&e.tallyEndDate&&e.tallyEndTime||(e.tallyEndDate=e.tallyEndDate&&e.resultsTallyEndMode!==`now`?e.tallyEndDate:t,e.tallyEndTime=e.tallyEndTime&&e.resultsTallyEndMode!==`now`?e.tallyEndTime:n),L.tallyPaused&&Array.isArray(L.pauseLogs)){for(let e=L.pauseLogs.length-1;e>=0;e--)if(!L.pauseLogs[e].resumedIso){L.pauseLogs[e].resumedDate=t,L.pauseLogs[e].resumedAt=n,L.pauseLogs[e].resumedIso=new Date().toISOString();break}L.tallyPaused=!1}L.tallyFinished=!0,L.tallyFinishedIso=new Date().toISOString(),Z(`finish`,`🏁 إنهاء عملية الفرز (نتيجة أولية)`,`نهاية الفرز: ${e.tallyEndDate} ${e.tallyEndTime}`),R(),N(`TALLY_FINISH`,null,{tallyEndDate:e.tallyEndDate,tallyEndTime:e.tallyEndTime}),H(),B(`تم إنهاء عملية الفرز بنجاح؛ التقرير جاهز للطباعة كنتيجة أولية، ويمكنك الآن اعتماد النتيجة نهائياً أو إعادة فتح الفرز.`,`success`)}function It(){if(L.resultApproved){B(`لا يمكن إعادة فتح الفرز بعد اعتماد النتيجة نهائياً.`,`error`);return}let e=document.getElementById(`reopenReasonInput`);e&&(e.value=``);let t=document.getElementById(`reopenTallyModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function Lt(){let e=document.getElementById(`reopenTallyModal`);e&&e.classList.add(`hidden`)}function Rt(){if(L.resultApproved){Lt();return}let e=document.getElementById(`reopenReasonInput`),t=e?e.value.trim():``;t?(L.tallyFinished=!1,Z(`reopen`,`🔓 إعادة فتح عملية الفرز`,t),Lt(),R(),N(`TALLY_REOPEN`,null,{reason:t}),we(`tally`),B(`تمت إعادة فتح عملية الفرز وتسجيل السبب والوقت في السجل.`,`info`)):(B(`يرجى ذكر سبب إعادة فتح عملية الفرز.`,`warning`),e&&e.focus())}function zt(){if(!L.tallyFinished){B(`يرجى إنهاء عملية الفرز أولاً قبل الاعتماد النهائي.`,`warning`);return}if(L.resultApproved)return;let e=pe(L.boxes,L.ballots,L.reconciliation);if(e.allClear)$(`تأكيد اعتماد النتيجة نهائياً`,`تنبيه هام: بعد اعتماد النتيجة نهائياً لا يمكن إعادة فتح الفرز أو تعديل القرارات أو الملاحظات أو أي بيانات أخرى، وستتحول كافة خانات الإدخال إلى وضع غير نشط (للقراءة فقط). هل أنت متأكد من الاعتماد النهائي؟`,()=>{Vt()});else{B(e.blockingReasons[0]||`يرجى استكمال مطابقة العدد الورقي لكل صندوق قبل الاعتماد النهائي.`,`error`);let t=document.getElementById(`reconciliationCard`);t&&t.scrollIntoView&&t.scrollIntoView({behavior:`smooth`,block:`center`})}}async function Bt(){let e=Tt(),t=L.settings,n=X();return f(d({title:t.title||``,status:L.resultApproved?`approved`:`preliminary`,schedule:n,totals:{total:e.totalBallots,valid:e.validBallots,blank:e.blankBallots,invalid:e.invalidBallots},ranked:e.ranked.map(e=>({id:e.id,name:e.name,symbol:e.symbol||``,votes:e.votes,invalidVotes:e.invalidVotes||0,status:e.finalStatus})),decisionType:t.committeeDecisionType||``,decisionNotes:t.committeeDecision||``,committee:L.committeeMembers,observers:L.observers,reconciliation:L.reconciliation||{},pauseLogs:L.pauseLogs||[],workflowLogs:L.workflowLogs||[]}))}async function Vt(){let e=L.settings,t=P(),n=F();e.approvalMode!==`now`&&e.approvalDate&&e.approvalTime||(e.approvalDate=e.approvalDate&&e.approvalMode!==`now`?e.approvalDate:t,e.approvalTime=e.approvalTime&&e.approvalMode!==`now`?e.approvalTime:n),L.tallyFinished=!0,L.resultApproved=!0,L.approvedIso=new Date().toISOString();let r=await Bt();L.approvedReportSha256=r,Z(`approve`,`✅ اعتماد النتيجة نهائياً`,`${e.committeeDecisionType||`اعتماد النتيجة وإعلانها`} (${e.approvalDate} ${e.approvalTime}) | SHA-256: ${r.slice(0,16)}...`),R(),await N(`RESULT_APPROVE`,null,{decisionType:e.committeeDecisionType||`اعتماد النتيجة وإعلانها`,approvalDate:e.approvalDate,approvalTime:e.approvalTime,reportSha256:r}),H(),B(`تم اعتماد النتيجة نهائياً وتوثيق بصمة SHA-256 في سجل الأحداث؛ المحضر النهائي جاهز للطباعة PDF.`,`success`)}function Ht(){let e=!!L.resultApproved,t=De();[`stage-setup`,`stage-results`].forEach(t=>{let n=document.getElementById(t);n&&n.querySelectorAll(`input, select, textarea`).forEach(t=>{t.type!==`file`&&(t.disabled=e,t.style.opacity=e?`0.65`:``,t.style.cursor=e?`not-allowed`:``)})});let n=document.getElementById(`stage-results`);n&&n.querySelectorAll(`button[onclick^="setResults"], button[onclick^="importResults"]`).forEach(t=>{t.disabled=e,t.style.opacity=e?`0.45`:``,t.style.pointerEvents=e?`none`:``});let r=document.getElementById(`stage-setup`);r&&r.querySelectorAll(`button[type="submit"], button[onclick*="add"], button[onclick*="remove"], button[onclick*="delete"], button[onclick*="openBulk"], button[onclick*="openEdit"], button[onclick*="moveCandidate"]`).forEach(t=>{t.disabled=e,t.style.opacity=e?`0.45`:``,t.style.pointerEvents=e?`none`:``}),[`winnersCountInput`,`ballotChoicesModeSelect`,`minChoicesInput`,`maxChoicesInput`,`exactChoicesInput`,`quorumEnabledCheckbox`,`quorumMinInput`,`minVotesTypeSelect`,`minVotesValueInput`].forEach(n=>{let r=document.getElementById(n);if(!r)return;let i=e||t;r.disabled=i,r.style.opacity=i?`0.6`:``,r.style.cursor=i?`not-allowed`:``});let i=document.getElementById(`votingRulesLockedBadge`);i&&i.classList.toggle(`hidden`,!t);let a=document.getElementById(`candidatesCard`);if(a){let n=e||t;a.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``}),a.querySelectorAll(`button`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.45`:``,e.style.pointerEvents=n?`none`:``,e.style.cursor=n?`not-allowed`:``})}let o=document.getElementById(`candidatesLockedBadge`);o&&o.classList.toggle(`hidden`,!t)}function Ut(){return a(L.boxes,L.ballots,L.candidates)}function Q(){let t=Tt(),n=L.settings,r=X();document.getElementById(`resultsElectionTitle`).textContent=n.title||`النتيجة النهائية للفرز`,document.getElementById(`resultsMetaSubtitle`).textContent=`تاريخ الانتخابات: ${r.electionDateStr} | بدء الفرز: ${r.startStr} | نهاية الفرز: ${r.endStr}`;let i=!!(L.tallyFinished||L.resultApproved),a=!!L.resultApproved,o=document.getElementById(`openPrintPreviewBtn`);o&&(o.disabled=!i,o.style.opacity=i?``:`0.45`,o.style.cursor=i?`pointer`:`not-allowed`,o.title=a?`معاينة وطباعة محضر الفرز النهائي المعتمد (PDF)`:i?`معاينة وطباعة النتيجة الأولية (PDF)`:`اضغط «إنهاء عملية الفرز» أسفل الصفحة لتفعيل المعاينة والطباعة`,o.innerHTML=a?`🖨️ معاينة وطباعة محضر الفرز المعتمد / PDF`:i?`🖨️ معاينة وطباعة النتيجة الأولية / PDF`:`🖨️ معاينة وطباعة محضر الفرز / PDF`);let s=document.getElementById(`resultApprovalStatusBox`),c=document.getElementById(`resultApprovalStatusText`),l=document.getElementById(`resultApprovalStatusBadge`),u=document.getElementById(`finishTallyProcessBtn`),d=document.getElementById(`postFinishActionsBox`);u&&u.classList.toggle(`hidden`,i),d&&d.classList.toggle(`hidden`,!i||a),s&&c&&l&&(a?(s.classList.remove(`hidden`),s.className=`p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2`,c.textContent=`✅ تم اعتماد النتيجة نهائياً (${n.committeeDecisionType||`اعتماد النتيجة وإعلانها`}) بتاريخ ${r.approvalStr||r.endStr} — كافة الخانات مغلقة للقراءة فقط.`,l.textContent=`معتمد نهائياً 🔒`,l.className=`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-700 text-white`):i?(s.classList.remove(`hidden`),s.className=`p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2`,c.textContent=`⏳ تم إنهاء عملية الفرز (${r.endStr}) — التقرير جاهز للطباعة كـ "نتيجة أولية"، ويمكنك الاعتماد النهائي أو إعادة فتح الفرز.`,l.textContent=`نتيجة أولية`,l.className=`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-500 text-slate-950`):s.classList.add(`hidden`));let f=document.getElementById(`quorumAlertBanner`);t.quorumMet?f.classList.add(`hidden`):(f.classList.remove(`hidden`),document.getElementById(`quorumAlertText`).textContent=`إجمالي الحضور الفعلي (${t.totalBallots} ورقة) أقل من الحد الأدنى المطلوب للنصاب القانوني (${t.quorumMin} ورقة). لذلك تم عرض نتائج الفرز دون إعلان فائزين، ويُرجى تدوين قرار اللجنة أدناه.`);let p=document.getElementById(`resultsSummaryGrid`);p.className=t.turnoutPct===null?`grid grid-cols-2 md:grid-cols-4 gap-3`:`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3`,p.innerHTML=`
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
      `;let m=`عدد المقاعد المطلوبة: ${n.winnersCount||1}`;t.requiredMinVotes>0&&(m+=` | الحد الأدنى المطلوب للفوز: ${t.requiredMinVotes} صوت`),document.getElementById(`resultsRuleSummary`).textContent=m;let h=document.getElementById(`resultsTableBody`);h.innerHTML=t.ranked.map((t,n)=>{let r=L.statusOverrides[t.id]||`auto`;return`
          <tr class="${t.finalStatus===`winner`?`bg-emerald-50/60`:t.finalStatus===`runoff`?`bg-amber-50/60`:``}">
            <td class="p-3 font-black text-slate-900">${n+1}</td>
            <td class="p-3 font-extrabold text-slate-900">${e(t.name)}</td>
            <td class="p-3 text-slate-600 font-semibold">${e(t.symbol||`-`)}</td>
            <td class="p-3 font-black text-civic-900 text-base">${t.votes}</td>
            <td class="p-3 font-extrabold ${t.invalidVotes>0?`text-rose-700`:`text-slate-400`}">${t.invalidVotes||0}</td>
            <td class="p-3 font-bold text-slate-700">${t.pctValid}%</td>
            <td class="p-3">${Dt(t.finalStatus)}</td>
            <td class="p-3">
              <select aria-label="تعديل حالة المرشح ${e(t.name)}" onchange="setCandidateStatusOverride('${e(t.id)}', this.value)" class="text-xs font-bold py-1 px-2 rounded-lg">
                <option value="auto" ${r===`auto`?`selected`:``}>تلقائي (${Ot(t.autoStatus)})</option>
                <option value="winner" ${r===`winner`?`selected`:``}>فائز</option>
                <option value="runoff" ${r===`runoff`?`selected`:``}>إعادة</option>
                <option value="lost" ${r===`lost`?`selected`:``}>لم يوفق</option>
              </select>
            </td>
          </tr>`}).join(``);let g=document.getElementById(`resultsBoxesSection`),_=document.getElementById(`resultsBoxesGrid`),v=document.getElementById(`resultsBoxesCandidatesWrap`);if(n.boxMode===`multiple`&&L.boxes.length>1){g.classList.remove(`hidden`);let n=Ut();_.innerHTML=L.boxes.map(t=>{let r=n[t.id];return`
            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="font-black text-sm text-civic-900">${e(t.name)}</div>
              <div class="text-xs text-slate-600">الإجمالي: <strong>${r.totalBallots}</strong> | صحيح: <strong>${r.validBallots}</strong> | فارغ: <strong>${r.blankBallots}</strong> | باطل: <strong>${r.invalidBallots}</strong></div>
            </div>`}).join(``),v&&(L.boxes.length>1&&t.ranked.length>0?(v.classList.remove(`hidden`),v.innerHTML=`
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h4 class="text-sm font-black text-civic-900">نتائج وترتيب المرشحين في كل صندوق على حدة</h4>
                <span class="text-xs text-slate-500">ترتيب مستقل للمرشحين داخل كل صندوق حسب الأصوات الصحيحة (الأصوات غير الصحيحة منفصلة ولا تُحتسب)</span>
              </div>
              <div class="space-y-4">${L.boxes.map(t=>{let r=n[t.id],i=r.ranked.map((t,n)=>`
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
                </div>`}).join(``)}</div>`):(v.classList.add(`hidden`),v.innerHTML=``))}else g.classList.add(`hidden`),v&&(v.classList.add(`hidden`),v.innerHTML=``);let y=document.getElementById(`committeeDecisionTypeSelect`);y&&(y.value=n.committeeDecisionType||`اعتماد النتيجة وإعلانها`),document.getElementById(`committeeDecisionInput`).value=n.committeeDecision||``;let b=document.getElementById(`resultsTallyEndDate`),x=document.getElementById(`resultsTallyEndTime`);b&&(b.value=n.tallyEndDate||P()),x&&(x.value=n.tallyEndTime||F());let S=document.getElementById(`resultsApprovalDate`),C=document.getElementById(`resultsApprovalTime`);S&&(S.value=n.approvalDate||P()),C&&(C.value=n.approvalTime||F());let w=document.getElementById(`resultsCommitteeList`);w.innerHTML=L.committeeMembers.length>0?L.committeeMembers.map(t=>`<div>• <strong>${e(t.name)}</strong> (${e(t.role)})</div>`).join(``):`<span class="text-slate-400">لم تُسجّل بيانات أعضاء اللجنة.</span>`;let T=document.getElementById(`resultsObserversList`);T.innerHTML=L.observers.length>0?L.observers.map(t=>`<div>• <strong>${e(t.name)}</strong> — ${e(t.role)}${t.note?` (${e(t.note)})`:``}</div>`).join(``):`<span class="text-slate-400">لم يُسجّل حضور مراقبين أو مرشحين.</span>`,Kt(),qt()}function Wt(e,t){if(L.resultApproved)return;L.reconciliation&&typeof L.reconciliation==`object`||(L.reconciliation={});let n=t===``?null:parseInt(t,10),r=n!==null&&Number.isInteger(n)&&n>=0?n:null,i=L.reconciliation[e]||{};L.reconciliation[e]={...i,physicalCount:r,updatedAt:new Date().toISOString()};let a=L.ballots.filter(t=>t.boxId===e).length;R(),N(`RECONCILIATION_SET`,e,{boxId:e,physicalCount:r,recordedCount:a,matched:r!==null&&r===a}),Kt()}function Gt(e){if(L.resultApproved)return;let t=document.getElementById(`recOverrideReason_${e}`),n=t?t.value.trim():``;if(!n){B(`يرجى كتابة سبب التجاوز قبل الحفظ.`,`warning`),t&&t.focus();return}L.reconciliation&&typeof L.reconciliation==`object`||(L.reconciliation={});let r=L.reconciliation[e]||{},i=L.ballots.filter(t=>t.boxId===e).length;L.reconciliation[e]={...r,overrideReason:n,updatedAt:new Date().toISOString()},Z(`reconciliation_override`,`⚠️ تجاوز فرق مطابقة الصندوق`,`${e}: ${n}`),R(),N(`RECONCILIATION_OVERRIDE`,e,{boxId:e,physicalCount:r.physicalCount??null,recordedCount:i,reason:n}),Kt(),B(`تم حفظ مبرر التجاوز وتسجيله في سجل الأحداث.`,`info`)}function Kt(){let t=document.getElementById(`reconciliationBoxesList`),n=document.getElementById(`reconciliationStatusBadge`);if(!t||!n)return;let r=pe(L.boxes,L.ballots,L.reconciliation);r.allClear?(n.className=`px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800`,n.textContent=`المطابقة مكتملة ✓`):(n.className=`px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800`,n.textContent=`تتطلب المطابقة قبل الاعتماد`),t.innerHTML=r.boxes.map(t=>{let n=e(t.boxId),r=`<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">بانتظار الإدخال</span>`;t.status===`matched`?r=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800">مطابق ✓</span>`:t.status===`mismatch_blocked`?r=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-800">فرق: ${t.diff>0?`+`+t.diff:t.diff} (مقفل)</span>`:t.status===`mismatch_overridden`&&(r=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800">فرق مبرر: ${t.diff>0?`+`+t.diff:t.diff}</span>`);let i=t.status===`mismatch_blocked`||t.status===`mismatch_overridden`;return`
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="text-xs sm:text-sm font-extrabold text-slate-900">${e(t.boxName)} <span class="text-xs font-semibold text-slate-600">(المسجل: ${t.recordedCount} ورقة)</span></div>
              ${r}
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <label for="recPhysical_${n}" class="text-xs font-bold text-slate-700">العدد الورقي الفعلي:</label>
              <input type="number" id="recPhysical_${n}" min="0" value="${t.physicalCount===null?``:t.physicalCount}" onchange="updateBoxPhysicalCount('${n}', this.value)" placeholder="أدخل العدد الورقي..." class="w-36 text-xs font-bold" ${L.resultApproved?`disabled`:``}>
            </div>
            ${i?`
              <div class="flex flex-wrap items-center gap-2 pt-1">
                <input type="text" id="recOverrideReason_${n}" aria-label="سبب تجاوز فرق الصندوق" value="${e(t.overrideReason)}" placeholder="اكتب سبب الفرق لتبرير التجاوز..." class="flex-1 min-w-0 text-xs font-semibold" ${L.resultApproved?`disabled`:``}>
                <button type="button" onclick="saveReconciliationOverride('${n}')" class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold" ${L.resultApproved?`disabled`:``}>حفظ التبرير</button>
              </div>
            `:``}
          </div>
        `}).join(``)}function qt(){let t=document.getElementById(`mergeSourcesCard`),n=document.getElementById(`mergeSourcesList`),r=document.getElementById(`mergeSourcesBadge`);if(!t||!n||!r)return;let i=L.mergedFromSources;!Array.isArray(i)||i.length===0?t.classList.add(`hidden`):(t.classList.remove(`hidden`),r.textContent=`${i.length} جهاز`,n.innerHTML=i.map((t,n)=>{let r=t.signatureStatus===`signed`?`<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold">موقّع ECDSA ✓</span>`:`<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-extrabold">غير موقّع (unsigned)</span>`,i=t.keyRotated?`<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-extrabold">🔑 مفتاح مُعاد توليده</span>`:``;return`
          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="font-extrabold text-slate-900">جهاز #${n+1}: ${e(t.deviceId)}</span>
              <span class="text-slate-600 mr-2">الصناديق: ${e((t.boxIds||[]).join(`, `))} | الأوراق: ${t.ballotCount}</span>
            </div>
            <div class="flex items-center gap-1.5">${i}${r}</div>
          </div>
        `}).join(``))}async function Jt(t=!1){let n=Tt(),r=L.settings,i=X(),a=n.ranked.reduce((e,t)=>e+t.votes,0),o=n.ranked.reduce((e,t)=>e+(t.invalidVotes||0),0),s=L.approvedReportSha256||await Bt(),c=n.ranked.map((t,n)=>{let r=t.finalStatus===`winner`?`background:#ecfdf5;color:#065f46;`:t.finalStatus===`runoff`?`background:#fffbeb;color:#92400e;`:`color:#334155;`,i=(t.invalidVotes||0)>0?`font-weight:800;color:#9f1239;background:#fff1f2;`:`color:#94a3b8;`;return`
        <tr>
          <td style="font-weight:800;">${n+1}</td>
          <td style="text-align:right;font-weight:800;color:#0f172a;">${e(t.name)}</td>
          <td>${e(t.symbol||`-`)}</td>
          <td style="font-weight:900;font-size:14px;color:#102a43;">${t.votes}</td>
          <td style="${i}">${t.invalidVotes||0}</td>
          <td style="font-weight:700;">${t.pctValid}%</td>
          <td style="font-weight:800;${r}">${e(Ot(t.finalStatus))}</td>
        </tr>`}).join(``),l=r.boxMode===`multiple`&&L.boxes.length>1?(()=>{let t=Ut(),r=`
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
              ${L.boxes.map(n=>{let r=t[n.id];return`
                  <tr>
                    <td style="font-weight:700;">${e(n.name)}${Number(n.capacity)>0?` <span style="font-weight:600;color:#475569;font-size:11px;">(السعة: ${Number(n.capacity)})</span>`:``}</td>
                    <td style="font-weight:700;">${r.totalBallots}</td>
                    <td>${r.validBallots}</td>
                    <td>${r.blankBallots}</td>
                    <td>${r.invalidBallots}</td>
                  </tr>`}).join(``)}
            </tbody>
          </table>`;return L.boxes.length<=1||n.ranked.length===0?r:r+L.boxes.map(n=>{let r=t[n.id],i=r.ranked.map((t,n)=>{let r=t.invalidVotes>0?`font-weight:800;color:#9f1239;background:#fff1f2;`:`color:#94a3b8;`;return`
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
            ${(L.committeeMembers.length>0?L.committeeMembers:[{name:``,role:`رئيس لجنة الفرز`},{name:``,role:`عضو لجنة الفرز`},{name:``,role:`عضو لجنة الفرز`}]).map((t,n)=>`
              <tr>
                <td>${n+1}</td>
                <td style="text-align:right;font-weight:700;height:34px;">${e(t.name)}</td>
                <td style="font-weight:700;color:#102a43;">${e(t.role)}</td>
                <td style="height:34px;"></td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `,d=L.observers.length>0?`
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
            ${L.observers.map((t,n)=>`
              <tr>
                <td>${n+1}</td>
                <td style="text-align:right;font-weight:700;">${e(t.name)}</td>
                <td>${e(t.role)}</td>
                <td>${e(t.note||`-`)}</td>
                <td style="height:32px;"></td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `:``,f=Array.isArray(L.pauseLogs)&&L.pauseLogs.length>0?`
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
            ${L.pauseLogs.map((t,n)=>`
              <tr>
                <td>${n+1}</td>
                <td style="text-align:right;font-weight:700;">${e(t.reason||`-`)}</td>
                <td>${e([t.pausedDate,t.pausedAt].filter(Boolean).join(` `)||`-`)}</td>
                <td>${e([t.resumedDate,t.resumedAt].filter(Boolean).join(` `)||`متوقف حالياً`)}</td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `:``,p=n.quorumMet?``:`
        <div class="alert-box">
          ⚠️ تنبيه عدم اكتمال النصاب القانوني: إجمالي الحضور الفعلي (${n.totalBallots} ورقة) أقل من الحد الأدنى المطلوب للنصاب (${n.quorumMin} ورقة)، لذا لم يتم إعلان فائزين وتُعرض نتيجة الفرز لقرار اللجنة.
        </div>
      `,m=r.committeeDecisionType||`اعتماد النتيجة وإعلانها`,h=r.committeeDecision&&r.committeeDecision.trim()?`<p style="margin:6px 0 0;white-space:pre-line;font-weight:600;">${e(r.committeeDecision.trim())}</p>`:`<p style="margin:6px 0 0;color:#475569;font-weight:600;">لا توجد ملاحظات او قرارات اضافية</p>`,g=`<p style="margin:6px 0 0;font-weight:900;color:#102a43;">القرار: ${e(m)}</p>${h}`,_=[];if(i.electionDateStr&&i.electionDateStr.trim()&&i.electionDateStr!==`غير محدد`&&_.push({label:`تاريخ الانتخابات`,html:`<strong>${e(i.electionDateStr)}</strong>`}),_.push({label:`عدد المرشحين / المقاعد`,html:`<strong>${L.candidates.length}</strong> مرشح — <strong>${r.winnersCount||1}</strong> ${(r.winnersCount||1)===1?`مقعد مطلوب`:`مقاعد مطلوبة`}`}),i.startStr&&i.startStr.trim()&&i.startStr!==`غير محدد`&&_.push({label:`بدء عملية الفرز`,html:`<strong>${e(i.startStr)}</strong>`}),i.endStr&&i.endStr.trim()&&i.endStr!==`غير محدد`&&_.push({label:`نهاية عملية الفرز`,html:`<strong>${e(i.endStr)}</strong>`}),n.quorumEnabled&&n.quorumMin>0&&_.push({label:`الحد الأدنى للنصاب`,html:`<strong>${n.quorumMin}</strong> ورقة / ناخب <span style="font-weight:800;color:${n.quorumMet?`#065f46`:`#9f1239`};">(${n.quorumMet?`مكتمل ✓`:`غير مكتمل ✗`})</span>`}),r.minVotesType&&r.minVotesType!==`none`&&n.requiredMinVotes>0){let t=``;r.minVotesType===`fixed`?t=`<strong>${n.requiredMinVotes}</strong> صوت (رقم ثابت)`:r.minVotesType===`pct_valid`?t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% من الأصوات الصحيحة)`:r.minVotesType===`pct_attendees`?t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% من إجمالي الحضور)`:r.minVotesType===`pct_eligible`&&n.eligible>0&&(t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% ممن لهم حق التصويت)`),t&&_.push({label:`عدد الأصوات اللازمة للفوز`,html:t})}let v=ct();v&&_.push({label:`ضابط الاختيارات بالورقة`,html:`<strong>${e(v)}</strong>`});let y=r.boxMode===`multiple`?`صناديق متعددة (${L.boxes.length} ${L.boxes.length===1?`صندوق`:`صناديق`})`:`صندوق واحد`;_.push({label:`نظام صناديق الاقتراع`,html:`<strong>${e(y)}</strong>`}),n.eligible>0&&_.push({label:`من لهم حق التصويت`,html:`<strong>${n.eligible}</strong> ناخب`}),n.turnoutPct!==null&&_.push({label:`نسبة الحضور (المشاركة)`,html:`<strong>${n.turnoutPct}%</strong> (${n.totalBallots} من ${n.eligible})`});let b=``;for(let e=0;e<_.length;e+=2){let t=_[e],n=_[e+1];b+=n?`
        <tr>
          <td class="lbl">${t.label}</td>
          <td>${t.html}</td>
          <td class="lbl">${n.label}</td>
          <td>${n.html}</td>
        </tr>`:`
        <tr>
          <td class="lbl">${t.label}</td>
          <td colspan="3">${t.html}</td>
        </tr>`}let x=t?`<script>window.onload = function () { setTimeout(function () { window.print(); }, 350); };<\/script>`:``;return`<!DOCTYPE html>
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
              <div class="rh-md5">بصمة SHA-256 للمحضر (${L.resultApproved?`محفوظة عند الاعتماد`:`أولية`}): <code>${s}</code></div>
            </div>
          </td>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="layout-cell">
      <div class="doc-header">
        ${L.resultApproved?`<span class="doc-badge">وثيقة رسمية — محضر فرز وإعلان نتيجة معتمدة</span>`:`<span class="doc-badge" style="background:#d97706;">نتيجة أولية — غير معتمدة نهائياً</span>`}
        <h1>${e(r.title||`محضر فرز أصوات الانتخابات`)}</h1>
      </div>

      <table class="meta-table">${b}
      </table>

      <p class="preamble">
        أُغلق باب التصويت وتم فتح صناديق الاقتراع ومراجعة أوراق التصويت ورقةً تلو الأخرى بحضور رئيس وأعضاء لجنة الفرز والحاضرين الموقّعين أدناه، وقد أسفرت أعمال الفرز والحصر العددي عن النتائج التالية:
      </p>

      ${p}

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
      ${f}

      <div class="decision-box">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;border-bottom:1px solid #cbd5e1;padding-bottom:5px;margin-bottom:4px;">
          <strong style="color:#102a43;">قرار وملاحظات لجنة الفرز:</strong>
          ${i.approvalStr?`<span style="font-size:11.5px;color:#334155;font-weight:700;">تاريخ وساعة الاعتماد والإعلان: <strong style="color:#102a43;">${e(i.approvalStr)}</strong></span>`:``}
        </div>
        ${g}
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
  ${x}
</body>
</html>`}async function Yt(){if(!L.tallyFinished&&!L.resultApproved){B(`يرجى الضغط على "إنهاء عملية الفرز" أولاً لتفعيل معاينة وطباعة المحضر.`,`warning`);return}let e=await Jt(!1),t=document.getElementById(`printPreviewFrame`);if(document.getElementById(`printPreviewModal`).classList.remove(`hidden`),t)try{let n=t.contentWindow.document;n.open(),n.write(e),n.close()}catch{t.srcdoc=e}}function Xt(){document.getElementById(`printPreviewModal`).classList.add(`hidden`)}async function Zt(){let e=document.getElementById(`printPreviewModal`),t=document.getElementById(`printPreviewFrame`);if(e&&!e.classList.contains(`hidden`)&&t&&t.contentWindow)try{t.contentWindow.focus(),t.contentWindow.print();return}catch{}let n=await Jt(!1);try{let e=document.getElementById(`hiddenPrintFrame`),t=e.contentWindow.document;t.open(),t.write(n),t.close(),setTimeout(()=>{e.contentWindow.focus(),e.contentWindow.print()},350)}catch{Qt()}}async function Qt(){let e=await Jt(!0),t=new Blob([e],{type:`text/html;charset=utf-8`}),n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=`محضر-فرز-الانتخابات.html`,document.body.appendChild(r),r.click(),document.body.removeChild(r),setTimeout(()=>URL.revokeObjectURL(n),1e3),B(`تم تحميل ملف محضر الفرز؛ افتحه في المتصفح للطباعة أو الحفظ كـ PDF.`,`success`)}function $t(){let e=Tt(),t=L.settings,n=X(),r=[`محضر فرز أصوات: ${t.title||`الانتخابات`}`,`تاريخ الانتخابات: ${n.electionDateStr}`,`بدء الفرز: ${n.startStr} | نهاية الفرز: ${n.endStr}`,`----------------------------------------`,`إجمالي الأوراق المفروزة: ${e.totalBallots}`,`الأصوات الصحيحة: ${e.validBallots}`,`الأوراق الفارغة: ${e.blankBallots}`,`الأصوات الباطلة: ${e.invalidBallots}`,`----------------------------------------`,`نتائج المرشحين:`];e.ranked.forEach((e,t)=>{let n=(e.invalidVotes||0)>0?` | غير صحيح: ${e.invalidVotes}`:``;r.push(`${t+1}. ${e.name}${e.symbol?` (`+e.symbol+`)`:``}: ${e.votes} صوت صحيح (${e.pctValid}%)${n} - [${Ot(e.finalStatus)}]`)}),t.committeeDecision&&t.committeeDecision.trim()&&(r.push(`----------------------------------------`),r.push(`قرار اللجنة: ${t.committeeDecision.trim()}`)),r.push(`----------------------------------------`),r.push(`تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me), واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه`);let i=r.join(`
`),a=document.createElement(`textarea`);a.value=i,a.style.position=`fixed`,a.style.opacity=`0`,document.body.appendChild(a),a.select();try{document.execCommand(`copy`),B(`تم نسخ نص المحضر إلى الحافظة بنجاح`,`success`)}catch{B(`تعذر النسخ التلقائي، يمكنك تحديد النص يدوياً.`,`warning`)}document.body.removeChild(a)}function en(){let e=Tt(),t=L.settings,n=X(),r=e.ranked.reduce((e,t)=>e+t.votes,0),i=e.ranked.reduce((e,t)=>e+(t.invalidVotes||0),0),a=e.totalBallots>0?(e.validBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,o=e.totalBallots>0?(e.blankBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,s=e.totalBallots>0?(e.invalidBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,c=[[`بيانات وضوابط محضر الفرز`,`القيمة`],[`اسم الانتخابات / اللجنة`,t.title||`الانتخابات`],[`تاريخ الانتخابات`,n.electionDateStr],[`موعد بدء الفرز`,n.startStr],[`موعد نهاية الفرز`,n.endStr],[`حالة الفرز والاعتماد`,L.resultApproved?`معتمد نهائياً`:L.tallyFinished?`نتيجة أولية (تم إنهاء الفرز قبل الاعتماد)`:`جاري الفرز`],[`قرار لجنة الفرز`,t.committeeDecisionType||`اعتماد النتيجة وإعلانها`],[`عدد المرشحين`,L.candidates.length],[`عدد المقاعد / الفائزين المطلوبين`,t.winnersCount||1],[`نظام صناديق الاقتراع`,t.boxMode===`multiple`?`صناديق متعددة (${L.boxes.length})`:`صندوق واحد`]];n.approvalStr&&c.splice(6,0,[`تاريخ وساعة الاعتماد والإعلان`,n.approvalStr]);let l=ct();if(l&&c.push([`ضابط الاختيارات بالورقة`,l]),e.quorumEnabled&&e.quorumMin>0&&c.push([`الحد الأدنى للنصاب القانوني`,`${e.quorumMin} (${e.quorumMet?`مكتمل`:`غير مكتمل`})`]),t.minVotesType&&t.minVotesType!==`none`&&e.requiredMinVotes>0){let n=`${e.requiredMinVotes} صوت`;t.minVotesType===`fixed`?n+=` (رقم ثابت)`:t.minVotesType===`pct_valid`?n+=` (${t.minVotesValue||0}% من الأصوات الصحيحة)`:t.minVotesType===`pct_attendees`?n+=` (${t.minVotesValue||0}% من إجمالي الحضور)`:t.minVotesType===`pct_eligible`&&(n+=` (${t.minVotesValue||0}% ممن لهم حق التصويت)`),c.push([`عدد الأصوات اللازمة للفوز`,n])}if(e.eligible>0&&c.push([`إجمالي من لهم حق التصويت`,e.eligible]),e.turnoutPct!==null&&c.push([`نسبة الحضور (المشاركة)`,`${e.turnoutPct}% (${e.totalBallots} من ${e.eligible})`]),c.push([],[`ملخص الأصوات`,`العدد`,`النسبة من الإجمالي`],[`إجمالي الأوراق المفروزة`,e.totalBallots,`100%`],[`الأصوات الصحيحة`,e.validBallots,a],[`الأوراق الفارغة`,e.blankBallots,o],[`الأصوات الباطلة`,e.invalidBallots,s],[],[`الترتيب`,`اسم المرشح`,`الرمز / الرقم`,`الأصوات الصحيحة`,`الأصوات غير الصحيحة`,`النسبة من الصحيحة`,`النتيجة`]),e.ranked.forEach((e,t)=>{c.push([t+1,e.name,e.symbol||`-`,e.votes,e.invalidVotes||0,`${e.pctValid}%`,Ot(e.finalStatus)])}),c.push([``,`إجمالي الأصوات الممنوحة للمرشحين`,``,r,i,`100%`,``]),t.boxMode===`multiple`&&L.boxes.length>1){let t=Ut();c.push([]),c.push([`تفصيل صناديق الاقتراع`,`السعة التقديرية`,`إجمالي الأوراق`,`صحيح`,`فارغ`,`باطل`]),L.boxes.forEach(e=>{let n=t[e.id];c.push([e.name,Number(e.capacity)>0?Number(e.capacity):`-`,n.totalBallots,n.validBallots,n.blankBallots,n.invalidBallots])}),e.ranked.length>0&&L.boxes.forEach(e=>{let n=t[e.id];c.push([]),c.push([`نتائج وترتيب المرشحين في الصندوق`,e.name,`إجمالي الأوراق: ${n.totalBallots}`,`صحيح: ${n.validBallots}`,`فارغ: ${n.blankBallots}`,`باطل: ${n.invalidBallots}`]),c.push([`الترتيب في الصندوق`,`اسم المرشح`,`الرمز / الرقم`,`أصوات صحيحة`,`أصوات غير صحيحة`,`النسبة (من الصحيحة)`]),n.ranked.forEach((e,t)=>{c.push([t+1,e.name,e.symbol||`-`,e.votes,e.invalidVotes,`${e.pctValid}%`])}),c.push([``,`إجمالي الأصوات الممنوحة للمرشحين في الصندوق`,``,n.totalValidVotes,n.totalInvalidVotes,``])})}if(c.push([]),c.push([`أعضاء اللجنة الانتخابية (لجنة الفرز)`]),c.push([`م`,`الاسم`,`الصفة في اللجنة`]),L.committeeMembers.length>0?L.committeeMembers.forEach((e,t)=>c.push([t+1,e.name,e.role])):c.push([`-`,`لم يتم تسجيل أعضاء لجنة الفرز`,`-`]),c.push([]),c.push([`المراقبون والحضور أثناء الفرز (مراقبون / ممثلو مرشحين / مرشحون)`]),c.push([`م`,`الاسم`,`الصفة`,`البيان / التوكيل`]),L.observers.length>0?L.observers.forEach((e,t)=>c.push([t+1,e.name,e.role,e.note||`-`])):c.push([`-`,`لم يتم تسجيل حضور مراقبين أو ممثلين`,`-`,`-`]),c.push([]),c.push([`قرار لجنة الفرز`,t.committeeDecisionType||`اعتماد النتيجة وإعلانها`]),c.push([`ملاحظات لجنة الفرز`,t.committeeDecision&&t.committeeDecision.trim()?t.committeeDecision.trim():`لا توجد ملاحظات او قرارات اضافية`]),Array.isArray(L.pauseLogs)&&L.pauseLogs.length>0&&(c.push([]),c.push([`سجل إيقاف واستئناف عملية الفرز`]),c.push([`م`,`سبب الإيقاف`,`تاريخ ووقت الإيقاف`,`تاريخ ووقت الاستئناف`,`الحالة`]),L.pauseLogs.forEach((e,t)=>{let n=[e.pausedDate,e.pausedAt].filter(Boolean).join(` `)||`-`,r=[e.resumedDate,e.resumedAt].filter(Boolean).join(` `)||`-`,i=e.resumedIso?`تم الاستئناف`:`متوقف حالياً`;c.push([t+1,e.reason||`-`,n,r,i])})),Array.isArray(L.workflowLogs)&&L.workflowLogs.length>0&&(c.push([]),c.push([`سجل مراحل إنهاء وإعادة فتح واعتماد الفرز`]),c.push([`م`,`الإجراء`,`السبب / البيان`,`التاريخ`,`الوقت`,`الطابع الزمني (ISO)`]),L.workflowLogs.forEach((e,t)=>{c.push([t+1,e.label||e.action||`-`,e.reason||`-`,e.date||`-`,e.time||`-`,e.iso||`-`])})),L.ballots.length>0){let e=new Map(L.boxes.map(e=>[e.id,e.name])),n=new Map(L.candidates.map(e=>[e.id,e.name+(e.symbol?` (${e.symbol})`:``)]));c.push([]),c.push([`سجل الأوراق المفروزة التفصيلي`]),c.push([`رقم الورقة`,`الصندوق`,`النوع`,`المرشحون المختارون`,`وقت التسجيل`]),L.ballots.forEach((r,i)=>{let a=r.type===`valid`?`صوت صحيح`:r.type===`blank`?`ورقة فارغة`:`صوت باطل`,o=Array.isArray(r.candidateIds)&&r.candidateIds.length>0?r.candidateIds.map(e=>n.get(e)||e).join(` + `):`-`,s=t.boxMode===`multiple`&&r.boxId?e.get(r.boxId)||r.boxId:`صندوق 1`;c.push([i+1,s,a,o,r.timestamp||`-`])})}c.push([]),c.push([`تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me), واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه`]);let u=`﻿`+c.map(e=>e.map(e=>`"${String(e??``).replace(/"/g,`""`)}"`).join(`,`)).join(`\r
`),d=new Blob([u],{type:`text/csv;charset=utf-8;`}),f=URL.createObjectURL(d),p=document.createElement(`a`);p.href=f,p.download=`نتيجة-فرز-${(t.title||`الانتخابات`).replace(/\s+/g,`-`)}.csv`,document.body.appendChild(p),p.click(),document.body.removeChild(p),setTimeout(()=>URL.revokeObjectURL(f),1e3),B(`تم تصدير ملف الإكسل (CSV) بكافة البيانات بنجاح`,`success`)}async function tn(){let e=await x();return e&&e.rotated&&(Z(`key_rotated`,`🔑 إعادة توليد مفتاح التوقيع الرقمي`,`تم فقدان المفتاح السابق (${(e.previousThumbprint||``).slice(0,12)}...) وتوليد مفتاح جديد`),R(),await N(`KEY_ROTATED`,null,{previousThumbprint:e.previousThumbprint||``,newThumbprint:e.newThumbprint||``,reason:`indexeddb_key_lost`}),B(`تنبيه: تم فقدان مفتاح التوقيع السابق وإعادة توليد مفتاح جديد؛ يُرجى التحقق عبر المطابقة الورقية.`,`warning`)),e}async function nn(){await ve;let e=await tn(),t=await re({state:L,deviceId:A,appVersion:be(),keyPair:e}),n=JSON.stringify(t,null,2),r=new Blob([n],{type:`application/json;charset=utf-8`}),i=URL.createObjectURL(r),a=document.createElement(`a`);a.href=i,a.download=`farz-export-${A.slice(0,8)}-${P()}.json`,document.body.appendChild(a),a.click(),document.body.removeChild(a),setTimeout(()=>URL.revokeObjectURL(i),1e3),t.signature&&t.signature.status===`signed`?B(`تم تصدير حزمة الجهاز موقّعة رقمياً (ECDSA P-256) بنجاح`,`success`):B(`تم تصدير الحزمة (غير موقّعة رقمياً — unsigned)`,`warning`)}function rn(e,t){L={...I(),...e.mergedState,schemaVersion:2,deviceId:A},M.clear(),Ce(),R(),H(),e.warnings&&e.warnings.length>0?B(`تم دمج ${t} ملف بنجاح مع تنبيهات: ${e.warnings[0]}`,`warning`):B(`تم دمج ${t} ملف بنجاح والتحقق من التوقيعات وسلاسل الأحداث!`,`success`)}async function an(e){let t=Array.from(e.target&&e.target.files||[]);if(t.length!==0){try{let n=await Promise.all(t.map(async e=>{let t=await e.text();return JSON.parse(t)})),r=await fe(n);if(!r.ok&&r.needsConfirmation){$(`تحذير: استبدال تصدير أقدم لنفس الجهاز`,r.errors.join(`
`),async()=>{let e=await fe(n,{allowSameDeviceReplace:!0});e.ok?rn(e,t.length):B(e.errors[0]||`فشل دمج الملفات.`,`error`)}),e.target.value=``;return}if(!r.ok){B(r.errors[0]||`فشل دمج الملفات؛ راجع التفاصيل.`,`error`),$(`فشل دمج ملفات الأجهزة`,r.errors.join(`
`),()=>{}),e.target.value=``;return}rn(r,t.length)}catch{B(`تعذر قراءة أحد ملفات JSON المختارة للدمج.`,`error`)}e.target.value=``}}function on(e){let t=e.target.files&&e.target.files[0];if(!t)return;let n=new FileReader;n.onload=t=>{try{let n=JSON.parse(t.target.result),r=de(n);if(!r.valid){B(r.errors[0]||`ملف JSON غير صالح.`,`error`),e.target.value=``;return}let i=r.format===`legacy`&&n.data&&typeof n.data==`object`?n.data:n;$(`تأكيد استعادة نسخة كاملة (إعادة ضبط)`,`تنبيه: استعادة النسخة ستستبدل كافة البيانات الحالية على هذا الجهاز. إذا كنت تريد دمج صناديق عدة أجهزة، استخدم زر «دمج ملفات الأجهزة». هل تريد المتابعة؟`,()=>{let e=I(),t=Array.isArray(i.boxes)&&i.boxes.length?i.boxes:e.boxes;L={...e,...i,schemaVersion:2,deviceId:A,settings:{...e.settings,...i.settings||{}},boxes:t,activeBoxId:i.activeBoxId&&t.some(e=>e.id===i.activeBoxId)?i.activeBoxId:t[0].id,candidates:Array.isArray(i.candidates)?i.candidates:[],committeeMembers:Array.isArray(i.committeeMembers)?i.committeeMembers:[],observers:Array.isArray(i.observers)?i.observers:[],ballots:Array.isArray(i.ballots)?i.ballots:[],statusOverrides:i.statusOverrides&&typeof i.statusOverrides==`object`?i.statusOverrides:{},tallyPaused:!!i.tallyPaused,pauseLogs:Array.isArray(i.pauseLogs)?i.pauseLogs:[],tallyFinished:!!(i.tallyFinished||i.resultApproved),tallyFinishedIso:i.tallyFinishedIso||``,resultApproved:!!i.resultApproved,approvedIso:i.approvedIso||``,approvedReportSha256:i.approvedReportSha256||``,workflowLogs:Array.isArray(i.workflowLogs)?i.workflowLogs:[],reconciliation:i.reconciliation&&typeof i.reconciliation==`object`?i.reconciliation:{},events:Array.isArray(i.events)?i.events:[],mergedFromSources:Array.isArray(i.mergedFromSources)?i.mergedFromSources:null},M.clear(),Ce(),R(),H(),B(`تمت استعادة النسخة بنجاح`,`success`)})}catch{B(`تعذر قراءة الملف؛ تأكد أنه ملف JSON صحيح تم تصديره من تطبيق فرز.`,`error`)}e.target.value=``},n.readAsText(t)}function $(e,t,n){document.getElementById(`confirmModalTitle`).textContent=e,document.getElementById(`confirmModalMessage`).textContent=t,_e=n,document.getElementById(`confirmModal`).classList.remove(`hidden`)}function sn(){document.getElementById(`confirmModal`).classList.add(`hidden`),_e=null}document.getElementById(`confirmModalActionBtn`).addEventListener(`click`,()=>{typeof _e==`function`&&_e(),sn()});function cn(){$(`تأكيد أول: مسح كافة النتائج والبدء من جديد`,`سيتم مسح جميع النتائج والمرشحين والأصوات وكافة البيانات المخزنة محلياً على جهازك والبدء من جديد. هل تريد المتابعة للخطوة الثانية؟`,()=>{ln()})}function ln(){let e=document.getElementById(`resetConfirmWordInput`);e&&(e.value=``),fn();let t=document.getElementById(`resetWordConfirmModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function un(){let e=document.getElementById(`resetWordConfirmModal`);e&&e.classList.add(`hidden`)}function dn(e){let t=String(e||``).trim();return t===`تأكيد`||t===`تاكيد`}function fn(){let e=document.getElementById(`resetConfirmWordInput`),t=document.getElementById(`resetConfirmWordBtn`),n=e?dn(e.value):!1;return t&&(t.disabled=!n,t.style.opacity=n?``:`0.45`,t.style.cursor=n?`pointer`:`not-allowed`),n}function pn(){if(fn()){un();try{localStorage.removeItem(O)}catch{}M.clear(),L=I(),Ce(),R(),H(),window.scrollTo({top:0,behavior:`smooth`}),B(`تم مسح كافة البيانات المخزنة محلياً والبدء من جديد`,`info`)}else{B(`يرجى كتابة كلمة (تأكيد) بشكل صحيح لإتمام المسح.`,`warning`);let e=document.getElementById(`resetConfirmWordInput`);e&&e.focus()}}function mn(){let e=document.getElementById(`helpGuideModal`);e&&e.classList.remove(`hidden`)}function hn(){let e=document.getElementById(`helpGuideModal`);e&&e.classList.add(`hidden`)}function gn(){for(let e of[`bulkModal`,`editCandidateModal`,`printPreviewModal`,`confirmModal`,`pauseTallyModal`,`reopenTallyModal`,`resetWordConfirmModal`,`helpGuideModal`,`installPwaModal`,`zipPackageModal`]){let t=document.getElementById(e);if(t&&!t.classList.contains(`hidden`))return t}return null}function _n(){return gn()!==null}document.addEventListener(`keydown`,e=>{if(e.key===`Tab`){let t=gn();if(t){let n=Array.from(t.querySelectorAll(`button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])`)).filter(e=>e.offsetParent!==null);if(n.length>0){let t=n[0],r=n[n.length-1];e.shiftKey&&document.activeElement===t?(e.preventDefault(),r.focus()):!e.shiftKey&&document.activeElement===r&&(e.preventDefault(),t.focus())}return}}if(e.key===`Escape`){Be(),We(),Xt(),sn(),_t(),Lt(),un(),hn(),Tn(),Mn();return}if(e.repeat||_n()||L.stage!==`tally`)return;let t=e.target&&e.target.tagName?e.target.tagName.toUpperCase():``;if(t!==`INPUT`&&t!==`TEXTAREA`&&t!==`SELECT`){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()===`z`)e.preventDefault(),bt();else if((e.ctrlKey||e.metaKey)&&e.key===`Enter`)e.preventDefault(),$(`الانتقال إلى شاشة النتيجة`,`هل تريد إنهاء الفرز المباشر والانتقال إلى شاشة النتيجة؟`,()=>wt());else if(!(e.ctrlKey||e.metaKey||e.altKey)&&!(L.tallyPaused||L.tallyFinished||L.resultApproved)){if(e.key===`0`||e.key===`٠`||e.code===`Digit0`||e.code===`Numpad0`)e.preventDefault(),pt();else if(e.key>=`1`&&e.key<=`9`){if(L.candidates.length<=9){let t=parseInt(e.key,10)-1;L.candidates[t]&&(e.preventDefault(),ot(L.candidates[t].id))}}else e.key===`Enter`?(e.preventDefault(),ft()):(e.key.toLowerCase()===`x`||e.key===`ء`||e.code===`KeyX`)&&(e.preventDefault(),mt())}}});function vn(e){return new Promise(t=>{try{let n=document.createElement(`canvas`);n.width=e,n.height=e;let r=n.getContext(`2d`);r.fillStyle=`#102a43`,r.fillRect(0,0,e,e),r.fillStyle=`#10b981`,r.font=`bold ${Math.round(e*.42)}px Cairo, sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(`فرز`,e/2,e/2),n.toBlob(e=>t(e),`image/png`)}catch{t(null)}})}async function yn(){try{if((window.location.protocol===`http:`||window.location.protocol===`https:`)&&window.location.href!==`about:srcdoc`){let e=document.getElementById(`pwaManifestLink`);e&&e.getAttribute(`href`)!==`./manifest.json`&&e.setAttribute(`href`,`./manifest.json`),`serviceWorker`in navigator&&navigator.serviceWorker.register(`./sw.js`,{scope:`./`}).catch(e=>{console.warn(`تعذر تسجيل Service Worker:`,e)});return}let e=document.getElementById(`appleTouchIconLink`),t=document.getElementById(`faviconLink`);e&&(e.href=k),t&&(t.href=k);let n=await new Promise(e=>{let t=new Image;t.onload=()=>e(!0),t.onerror=()=>e(!1),t.src=k}),r=[];if(n)r=[{src:k,sizes:`192x192`,type:`image/jpeg`,purpose:`any`},{src:k,sizes:`512x512`,type:`image/jpeg`,purpose:`any maskable`}];else{let[e,t]=await Promise.all([vn(192),vn(512)]);e&&r.push({src:URL.createObjectURL(e),sizes:`192x192`,type:`image/png`,purpose:`any`}),t&&r.push({src:URL.createObjectURL(t),sizes:`512x512`,type:`image/png`,purpose:`any maskable`})}let i={name:`فرز | تطبيق فرز أصوات الانتخابات الإلكتروني`,short_name:`فرز`,description:`تطبيق الفرز الإلكتروني للأصوات الورقية في الانتخابات واللجان - يعمل بدون إنترنت`,start_url:window.location.href,display:`standalone`,orientation:`any`,dir:`rtl`,lang:`ar`,background_color:`#f8fafc`,theme_color:`#102a43`,icons:r},a=`data:application/manifest+json;charset=utf-8,`+encodeURIComponent(JSON.stringify(i)),o=document.getElementById(`pwaManifestLink`);o&&o.setAttribute(`href`,a)}catch(e){console.warn(`تعذر إعداد ملف تعريف PWA الديناميكي:`,e)}}function bn(){return window.matchMedia(`(display-mode: standalone)`).matches||window.navigator.standalone===!0}function xn(){let e=navigator.userAgent||``,t=`desktop`;/iPad|iPhone|iPod/.test(e)||navigator.platform===`MacIntel`&&navigator.maxTouchPoints>1?t=`ios`:/Android/i.test(e)&&(t=`android`);let n={android:document.getElementById(`pwaGuideAndroid`),ios:document.getElementById(`pwaGuideIos`),desktop:document.getElementById(`pwaGuideDesktop`)};Object.entries(n).forEach(([e,n])=>{if(!n)return;let r=n.querySelector(`.device-current-badge`);e===t?(n.classList.add(`border-emerald-500`,`bg-emerald-50`),r&&r.classList.remove(`hidden`)):(n.classList.remove(`border-emerald-500`,`bg-emerald-50`),r&&r.classList.add(`hidden`))})}function Sn(){let e=document.getElementById(`pwaConnectionBadge`);e&&(navigator.onLine?(e.className=`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200/80`,e.innerHTML=`<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span><span>جاهز للعمل بدون إنترنت</span>`):(e.className=`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200`,e.innerHTML=`<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span><span>وضع الأوفلاين (محفوظ محلياً)</span>`))}function Cn(){let e=bn(),t=document.getElementById(`nativeInstallPromptBox`),n=document.getElementById(`alreadyInstalledBox`),r=document.getElementById(`installPwaBtnLabel`),i=document.getElementById(`pwaSwStatusTitle`),a=document.getElementById(`pwaSwStatusSub`),o=document.getElementById(`pwaPromoBanner`);if(n&&n.classList.toggle(`hidden`,!e),t&&t.classList.toggle(`hidden`,e||!j),r&&(r.textContent=e?`مثبّت ✓`:j?`تثبيت التطبيق الآن`:`تثبيت التطبيق`),i&&a&&(e?(i.textContent=`✓ مُثبّت ويعمل`,a.textContent=`وضع التطبيق المستقل`):(i.textContent=`جاهز للتثبيت`,a.textContent=`Standalone PWA`)),o){let t=localStorage.getItem(he)===`1`;o.classList.toggle(`hidden`,e||t)}}function wn(){xn(),Cn();let e=document.getElementById(`installPwaModal`);e&&e.classList.remove(`hidden`)}function Tn(){let e=document.getElementById(`installPwaModal`);e&&e.classList.add(`hidden`);try{localStorage.setItem(me,`1`)}catch{}}function En(){let e=document.getElementById(`pwaPromoBanner`);e&&e.classList.add(`hidden`);try{localStorage.setItem(he,`1`)}catch{}}async function Dn(){if(!j)wn();else try{j.prompt();let e=await j.userChoice;e&&e.outcome===`accepted`&&(B(`جاري تثبيت تطبيق (فرز) على جهازك...`,`success`),Tn())}catch(e){console.warn(`تعذر تشغيل مطالبة التثبيت:`,e)}finally{j=null,Cn()}}function On(){j?Dn():wn()}window.addEventListener(`beforeinstallprompt`,e=>{e.preventDefault(),j=e,Cn()}),window.addEventListener(`appinstalled`,()=>{j=null,Cn(),Tn(),B(`تم تثبيت تطبيق (فرز) على جهازك بنجاح!`,`success`)}),window.addEventListener(`online`,Sn),window.addEventListener(`offline`,Sn);function kn(e){let t=new TextEncoder,n=new Uint32Array(256);for(let e=0;e<256;e++){let t=e;for(let e=0;e<8;e++)t=t&1?0xedb88320^t>>>1:t>>>1;n[e]=t>>>0}function r(e){let t=0xffffffff;for(let r=0;r<e.length;r++)t=n[(t^e[r])&255]^t>>>8;return(t^0xffffffff)>>>0}let i=new Date,a=(i.getHours()&31)<<11|(i.getMinutes()&63)<<5|Math.floor(i.getSeconds()/2)&31,o=(Math.max(1980,i.getFullYear())-1980&127)<<9|(i.getMonth()+1&15)<<5|i.getDate()&31,s=[],c=[],l=0;for(let n of e){let e=t.encode(n.name),i=t.encode(n.content),u=r(i),d=i.length,f=new Uint8Array(30+e.length),p=new DataView(f.buffer);p.setUint32(0,67324752,!0),p.setUint16(4,20,!0),p.setUint16(6,2048,!0),p.setUint16(8,0,!0),p.setUint16(10,a,!0),p.setUint16(12,o,!0),p.setUint32(14,u,!0),p.setUint32(18,d,!0),p.setUint32(22,d,!0),p.setUint16(26,e.length,!0),p.setUint16(28,0,!0),f.set(e,30),s.push(f,i);let m=new Uint8Array(46+e.length),h=new DataView(m.buffer);h.setUint32(0,33639248,!0),h.setUint16(4,20,!0),h.setUint16(6,20,!0),h.setUint16(8,2048,!0),h.setUint16(10,0,!0),h.setUint16(12,a,!0),h.setUint16(14,o,!0),h.setUint32(16,u,!0),h.setUint32(20,d,!0),h.setUint32(24,d,!0),h.setUint16(28,e.length,!0),h.setUint16(30,0,!0),h.setUint16(32,0,!0),h.setUint16(34,0,!0),h.setUint16(36,0,!0),h.setUint32(38,0,!0),h.setUint32(42,l,!0),m.set(e,46),c.push(m),l+=f.length+i.length}let u=c.reduce((e,t)=>e+t.length,0),d=new Uint8Array(22),f=new DataView(d.buffer);return f.setUint32(0,0x6054b50,!0),f.setUint16(4,0,!0),f.setUint16(6,0,!0),f.setUint16(8,e.length,!0),f.setUint16(10,e.length,!0),f.setUint32(12,u,!0),f.setUint32(16,l,!0),f.setUint16(20,0,!0),new Blob([...s,...c,d],{type:`application/zip`})}function An(){let e=document.documentElement.cloneNode(!0);[`bulkModal`,`editModal`,`printPreviewModal`,`confirmModal`,`installPwaModal`,`zipPackageModal`].forEach(t=>{let n=e.querySelector(`#`+t);n&&n.classList.add(`hidden`)});let t=e.querySelector(`#pwaManifestLink`);t&&t.setAttribute(`href`,`./manifest.json`);let n=e.querySelector(`#toastContainer`);return n&&(n.innerHTML=``),`<!DOCTYPE html>
`+e.outerHTML}var jn=[];function Mn(){let e=document.getElementById(`zipPackageModal`);e&&e.classList.add(`hidden`)}function Nn(e){let t=jn[e];if(!t)return;let n=new Blob([t.content],{type:`text/plain;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=t.shortName,document.body.appendChild(i),i.click(),document.body.removeChild(i),setTimeout(()=>URL.revokeObjectURL(r),1e3),B(`تم تنزيل ${t.shortName}`,`success`)}function Pn(e){let t=jn[e];if(!t)return;let n=document.createElement(`textarea`);n.value=t.content,n.style.position=`fixed`,n.style.opacity=`0`,document.body.appendChild(n),n.select();try{document.execCommand(`copy`),B(`تم نسخ محتوى ${t.shortName} إلى الحافظة`,`success`)}catch{B(`تعذر النسخ التلقائي.`,`warning`)}document.body.removeChild(n)}function Fn(e){return new Promise(t=>{let n=new FileReader;n.onloadend=()=>t(n.result||`#`),n.onerror=()=>t(`#`),n.readAsDataURL(e)})}async function In(){let t=`const CACHE_NAME = 'farz-pwa-v3';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  '${k}'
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
`,n=JSON.stringify({name:`فرز | تطبيق فرز أصوات الانتخابات الإلكتروني`,short_name:`فرز`,description:`تطبيق الفرز الإلكتروني للأصوات الورقية في الانتخابات واللجان - يعمل بدون إنترنت`,start_url:`./index.html`,scope:`./`,display:`standalone`,orientation:`any`,dir:`rtl`,lang:`ar`,background_color:`#f8fafc`,theme_color:`#102a43`,categories:[`utilities`,`productivity`],icons:[{src:k,sizes:`192x192`,type:`image/jpeg`,purpose:`any`},{src:k,sizes:`512x512`,type:`image/jpeg`,purpose:`any maskable`}]},null,2);try{jn=[{name:`farz-app/index.html`,shortName:`index.html`,desc:`الصفحة الرئيسية والتطبيق الكامل`,content:An()},{name:`farz-app/manifest.json`,shortName:`manifest.json`,desc:`ملف تعريف PWA وأيقونة التطبيق`,content:n},{name:`farz-app/sw.js`,shortName:`sw.js`,desc:`ملف العمل بدون إنترنت (Service Worker)`,content:t},{name:`farz-app/README.md`,shortName:`README.md`,desc:`دليل التشغيل والرفع على الاستضافة`,content:`# تطبيق (فرز) — نظام فرز أصوات الانتخابات الإلكتروني (PWA)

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
`}];let r=kn(jn),i=URL.createObjectURL(r),a=await Fn(r),o=document.getElementById(`directZipBlobLink`),s=document.getElementById(`directZipDataLink`);o&&(i?(o.href=i,o.classList.remove(`hidden`)):(o.removeAttribute(`href`),o.classList.add(`hidden`))),s&&(a?(s.href=a,s.classList.remove(`hidden`)):(s.removeAttribute(`href`),s.classList.add(`hidden`)));let c=document.getElementById(`zipFilesListContainer`);c&&(c.innerHTML=jn.map((t,n)=>`
            <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <div class="min-w-0">
                <span class="text-xs sm:text-sm font-black text-civic-900" dir="ltr">${e(t.shortName)}</span>
                <span class="block text-[11px] text-slate-500">${e(t.desc)}</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" onclick="downloadSinglePackageFile(${n})"
                  class="px-2.5 py-1.5 rounded-lg bg-civic-900 hover:bg-civic-800 text-white text-xs font-bold">
                  ⬇️ تنزيل
                </button>
                <button type="button" onclick="copySinglePackageFile(${n})"
                  class="px-2.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold">
                  📋 نسخ
                </button>
              </div>
            </div>
          `).join(``));let l=document.getElementById(`zipPackageModal`);l&&l.classList.remove(`hidden`);let u=document.createElement(`a`);u.href=i,u.download=`farz-pwa-app.zip`,document.body.appendChild(u),u.click(),document.body.removeChild(u),B(`تم تجهيز حزمة التطبيق المضغوطة (farz-pwa-app.zip)!`,`success`)}catch(e){console.error(`خطأ أثناء إنشاء ملف ZIP:`,e),B(`حدث خطأ أثناء تجهيز الملف المضغوط.`,`error`)}}async function Ln(){let e=document.getElementById(`storagePersistBadge`);if(!navigator.storage||typeof navigator.storage.persist!=`function`)e&&(e.textContent=`تخزين محلي (يُنصح بالتصدير)`);else try{let t=await navigator.storage.persisted()||await navigator.storage.persist();e&&(e.textContent=t?`🔒 تخزين محمي`:`⚠️ تخزين مؤقت — صدّر دورياً`)}catch{e&&(e.textContent=`تخزين محلي`)}}async function Rn(){if(!Array.isArray(L.events)||L.events.length===0)return;let e=await E(L.events);if(!e.valid){B(`تحذير أمني: ${e.error}`,`error`);return}let t=D(L.events);t.ballots.length!==L.ballots.length&&(B(`تنبيه: تم اكتشاف اختلاف بين سجل الأحداث وقائمة الأوراق؛ تمت المزامنة من سجل الأحداث.`,`warning`),L.ballots=t.ballots,R(),H())}window.addEventListener(`DOMContentLoaded`,()=>{Ce(),Sn(),yn(),Cn(),Ln(),Rn().then(()=>tn()),H()}),Object.assign(window,{addBox:Pe,addSampleCandidates:He,clearCurrentSelection:st,closeBulkModal:Be,closeConfirmModal:sn,closeEditModal:We,closeHelpModal:hn,closeInstallPwaModal:Tn,closePauseTallyModal:_t,closePrintPreviewModal:Xt,closeReopenTallyModal:Lt,closeResetWordConfirmModal:un,closeZipPackageModal:Mn,confirmApproveResults:zt,confirmPauseTally:vt,confirmReopenTally:Rt,confirmResetAll:cn,copyReportText:$t,copySinglePackageFile:Pn,deleteBallotById:xt,dismissPwaBanner:En,downloadFullAppZip:In,downloadPrintHtml:Qt,downloadSinglePackageFile:Nn,executeResetAll:pn,exportBackupJson:nn,exportCsv:en,finishTallyAndShowResults:wt,finishTallyProcess:Ft,generateQuickBoxes:Fe,goToNextBox:Ct,handleAddCandidate:Re,handleAddCommitteeMember:Je,handleAddObserver:$e,handleCoordinatorMergeFiles:an,handleObserverCandidateSelectChange:Qe,handleObserverRoleChange:Ze,handlePauseResumeClick:ht,handleSmartPwaInstallClick:On,importBackupJson:on,importResultsApprovalFromSetup:Nt,importResultsTallyEndFromSetup:At,moveBox:Le,moveCandidate:Ke,openBulkModal:ze,openEditModal:Ue,openHelpModal:mn,openInstallPwaModal:wn,openPrintPreviewModal:Yt,openReopenTallyModal:It,printOfficialReportNow:Zt,recordBlankBallot:pt,recordInvalidBallot:mt,recordValidBallot:ft,removeBox:Ie,removeCandidate:qe,removeCommitteeMember:Ye,removeObserver:et,resumeTally:yt,saveBulkCandidates:Ve,saveEditCandidate:Ge,saveReconciliationOverride:Gt,selectActiveBox:St,setBoxMode:Ne,setCandidateStatusOverride:Et,setElectionDurationMode:je,setResultsApprovalNow:Mt,setResultsTallyEndNow:kt,startTallyStage:Te,switchStage:we,toggleCandidateSelection:ot,toggleQuorumSetting:ke,toggleSound:Se,toggleTallyEndAuto:Me,triggerNativePwaInstall:Dn,undoLastBallot:bt,updateBallotChoicesMode:nt,updateBoxPhysicalCount:Wt,updateMinVotesType:Ae,updateResultsApprovalManual:Pt,updateResultsTallyEndManual:jt,updateSetting:Oe,validateResetConfirmWord:fn});