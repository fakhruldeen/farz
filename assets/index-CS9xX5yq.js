(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e){return String(e??``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function t(e,t,n){let r={};return(t||[]).forEach(e=>{r[e.id]=0}),(e||[]).forEach(e=>{e.type===n&&Array.isArray(e.candidateIds)&&e.candidateIds.forEach(e=>{r[e]!==void 0&&r[e]++})}),r}function n(e,n){return t(e,n,`valid`)}function r(e,n){return t(e,n,`invalid`)}function i(e,t){let n=t||{};if((n.ballotChoicesMode===`exact`?`exact`:`range`)==`exact`){let t=Math.max(1,parseInt(n.exactChoices,10)||1),r=e===t;return{valid:r,reason:r?``:`عدد المختارين (${e}) لا يطابق العدد الثابت المطلوب (${t}) لاعتبار الصوت صحيحاً`,badgeText:`المختار: ${e} (المطلوب بالضبط: ${t})`}}let r=Math.max(0,parseInt(n.minChoices,10)||0),i=Math.max(0,parseInt(n.maxChoices,10)||0),a=e>0,o=``;e>0&&r>0&&e<r?(a=!1,o=`عدد المختارين (${e}) أقل من الحد الأدنى المطلوب (${r}) لاعتبار الصوت صحيحاً`):e>0&&i>0&&e>i&&(a=!1,o=`عدد المختارين (${e}) تجاوز الحد الأقصى المسموح به (${i}) لاعتبار الصوت صحيحاً`);let s=`المختار: ${e}`;return r>1&&i>0?s=`المختار: ${e} (من ${r} إلى ${i})`:i>0?s=`المختار: ${e} / ${i}`:r>1&&(s=`المختار: ${e} (الحد الأدنى: ${r})`),{valid:a,reason:o,badgeText:s}}function a(e,t,n){let r={};return(e||[]).forEach(e=>{let i={},a={};(n||[]).forEach(e=>{i[e.id]=0,a[e.id]=0});let o=0,s=0,c=0,l=0,u=0,d=(t||[]).filter(t=>t.boxId===e.id);d.forEach(e=>{e.type===`valid`?(c++,(e.candidateIds||[]).forEach(e=>{i[e]!==void 0&&(i[e]++,o++)})):e.type===`blank`?l++:e.type===`invalid`&&(u++,(e.candidateIds||[]).forEach(e=>{a[e]!==void 0&&(a[e]++,s++)}))});let f=(n||[]).map(e=>{let t=i[e.id]||0,n=a[e.id]||0,r=c>0?(t/c*100).toFixed(1):`0.0`;return{...e,votes:t,invalidVotes:n,pctValid:r}}).sort((e,t)=>t.votes-e.votes);r[e.id]={validMap:i,invalidMap:a,ranked:f,totalValidVotes:o,totalInvalidVotes:s,totalBallots:d.length,validBallots:c,blankBallots:l,invalidBallots:u}}),r}function o(e){let t=e.ballots||[],i=e.candidates||[],a=e.settings||{},o=e.statusOverrides||{},s=t.length,c=t.filter(e=>e.type===`valid`).length,l=t.filter(e=>e.type===`blank`).length,u=t.filter(e=>e.type===`invalid`).length,d=parseInt(a.eligibleVoters,10)||0,f=d>0?(s/d*100).toFixed(1):null,p=!!a.quorumEnabled,m=parseInt(a.quorumMinAttendees,10)||0,h=!p||s>=m,g=0;a.minVotesType===`fixed`?g=Math.ceil(parseFloat(a.minVotesValue)||0):a.minVotesType===`pct_attendees`?g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*s):a.minVotesType===`pct_eligible`&&d>0?g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*d):a.minVotesType===`pct_valid`&&(g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*c));let _=n(t,i),v=r(t,i),y=i.map(e=>{let t=_[e.id]||0,n=v[e.id]||0,r=c>0?(t/c*100).toFixed(1):`0.0`;return{...e,votes:t,invalidVotes:n,pctValid:r}}).sort((e,t)=>t.votes-e.votes),b=Math.max(1,parseInt(a.winnersCount,10)||1);return y.forEach((e,t)=>{if(!h)e.autoStatus=`no_quorum`;else if(e.votes===0)e.autoStatus=`lost`;else if(!(g<=0||e.votes>=g))e.autoStatus=t<b?`runoff`:`lost`;else if(t<b){let t=y[b-1]?.votes??0;e.autoStatus=y.length>b&&y[b].votes===t&&e.votes===t?`runoff`:`winner`}else{let t=y[b-1]?.votes??0;e.autoStatus=t>0&&(g<=0||t>=g)&&e.votes===t?`runoff`:`lost`}}),y.forEach(e=>{let t=o[e.id];e.finalStatus=t&&t!==`auto`?t:e.autoStatus}),{totalBallots:s,validBallots:c,blankBallots:l,invalidBallots:u,eligible:d,turnoutPct:f,quorumEnabled:p,quorumMin:m,quorumMet:h,requiredMinVotes:g,ranked:y}}var s=`farz_device_id_v1`,c=`farz_crypto_v1`,l=`keys`,u=`device_signing_keypair`;function d(e){if(typeof e!=`object`||!e)return JSON.stringify(e);if(Array.isArray(e))return`[`+e.map(e=>d(e)).join(`,`)+`]`;let t=Object.keys(e).sort(),n=[];for(let r of t)e[r]!==void 0&&n.push(JSON.stringify(r)+`:`+d(e[r]));return`{`+n.join(`,`)+`}`}async function f(e){let t=new TextEncoder().encode(String(e??``)),n=await crypto.subtle.digest(`SHA-256`,t);return Array.from(new Uint8Array(n)).map(e=>e.toString(16).padStart(2,`0`)).join(``)}function p(e=typeof localStorage<`u`?localStorage:null){if(e){let t=e.getItem(s);if(t&&typeof t==`string`&&t.length>=8)return t}let t=crypto.randomUUID();if(e)try{e.setItem(s,t)}catch{}return t}function m(e,t){return`${e}_${String(t||`local`).replace(/[^a-zA-Z0-9-]/g,``).slice(0,8)||`local`}_${crypto.randomUUID()}`}function h(e){let t=``;for(let n=0;n<e.length;n++)t+=String.fromCharCode(e[n]);return btoa(t)}function g(e){let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n}function _(){return new Promise((e,t)=>{if(typeof indexedDB>`u`){t(Error(`IndexedDB unavailable`));return}let n=indexedDB.open(c,1);n.onupgradeneeded=()=>{let e=n.result;e.objectStoreNames.contains(l)||e.createObjectStore(l)},n.onsuccess=()=>e(n.result),n.onerror=()=>t(n.error||Error(`IndexedDB open failed`))})}function v(e,t){return new Promise((n,r)=>{let i=e.transaction(l,`readonly`).objectStore(l).get(t);i.onsuccess=()=>n(i.result||null),i.onerror=()=>r(i.error)})}function y(e,t,n){return new Promise((r,i)=>{let a=e.transaction(l,`readwrite`).objectStore(l).put(n,t);a.onsuccess=()=>r(),a.onerror=()=>i(a.error)})}var b=`farz_signing_pub_thumbprint_v1`;async function x(e=typeof localStorage<`u`?localStorage:null){if(typeof crypto>`u`||!crypto.subtle||typeof indexedDB>`u`)return null;try{let t=await _(),n=await v(t,u);if(n&&n.privateKey&&n.publicKeyJwk){let t=await f(d(n.publicKeyJwk));if(e&&!e.getItem(b))try{e.setItem(b,t)}catch{}return{...n,rotated:!1,newThumbprint:t}}let r=e&&e.getItem(b)||``,i=await crypto.subtle.generateKey({name:`ECDSA`,namedCurve:`P-256`},!1,[`sign`,`verify`]),a=await crypto.subtle.exportKey(`jwk`,i.publicKey),o=await f(d(a)),s={privateKey:i.privateKey,publicKeyJwk:a};if(await y(t,u,s),e)try{e.setItem(b,o)}catch{}let c=!!(r&&r!==o);return{...s,rotated:c,...c?{previousThumbprint:r}:{},newThumbprint:o}}catch{return null}}async function S(e,t){let n=new TextEncoder().encode(e),r=await crypto.subtle.sign({name:`ECDSA`,hash:{name:`SHA-256`}},t,n);return h(new Uint8Array(r))}async function C(e,t,n){try{if(!e||!t||!n)return!1;let r=await crypto.subtle.importKey(`jwk`,n,{name:`ECDSA`,namedCurve:`P-256`},!1,[`verify`]),i=new TextEncoder().encode(e),a=g(t);return await crypto.subtle.verify({name:`ECDSA`,hash:{name:`SHA-256`}},r,a,i)}catch{return!1}}var w=`0`.repeat(64);async function ee(e){return f(d({seq:e.seq,deviceId:e.deviceId,boxId:e.boxId??null,type:e.type,payload:e.payload??{},ts:e.ts,prevHash:e.prevHash}))}async function te(e,{deviceId:t,boxId:n=null,type:r,payload:i={},ts:a=new Date().toISOString()}){let o=e.length>0?e[e.length-1]:null,s={seq:o?o.seq+1:1,deviceId:t,boxId:n,type:r,payload:i,ts:a,prevHash:o?o.hash:w};return s.hash=await ee(s),e.push(s),s}async function ne(e){if(!Array.isArray(e))return{valid:!1,error:`سجل الأحداث ليس مصفوفة صالحة`,chainHead:w};if(e.length===0)return{valid:!0,chainHead:w};let t=w;for(let n=0;n<e.length;n++){let r=e[n];if(!r||typeof r!=`object`)return{valid:!1,error:`الحدث رقم ${n+1} غير صالح`,brokenIndex:n,chainHead:t};if(r.seq!==n+1)return{valid:!1,error:`تسلسل الحدث غير متطابق عند الموضع ${n+1}`,brokenIndex:n,chainHead:t};if(r.prevHash!==t)return{valid:!1,error:`انقطاع سلسلة التجزئة عند الحدث ${n+1}`,brokenIndex:n,chainHead:t};let i=await ee(r);if(r.hash!==i)return{valid:!1,error:`تعديل غير مصرح به في الحدث رقم ${n+1}`,brokenIndex:n,chainHead:t};t=r.hash}return{valid:!0,chainHead:t}}function T(e){let t=new Map,n=[],r=new Set,i=0,a=0;for(let o of e||[])if(o.type===`BALLOT_ADD`&&o.payload&&o.payload.ballotId){let e={id:o.payload.ballotId,type:o.payload.ballotType,candidateIds:Array.isArray(o.payload.candidateIds)?[...o.payload.candidateIds]:[],...o.payload.invalidReason?{invalidReason:o.payload.invalidReason}:{},boxId:o.boxId||o.payload.boxId||`box_1`,timestamp:o.ts};t.set(e.id,e),n.push(e.id),i++}else o.type===`BALLOT_VOID`&&o.payload&&o.payload.targetBallotId&&t.has(o.payload.targetBallotId)&&!r.has(o.payload.targetBallotId)&&(r.add(o.payload.targetBallotId),a++);let o=[];for(let e of n)r.has(e)||o.push(t.get(e));return{ballots:o,voidedIds:r,totalAdded:i,totalVoided:a}}async function re(e,t){let n=e||{};return f(d({rules:{title:String(n.title||``).trim(),winnersCount:Math.max(1,parseInt(n.winnersCount,10)||1),ballotChoicesMode:n.ballotChoicesMode===`exact`?`exact`:`range`,minChoices:Math.max(0,parseInt(n.minChoices,10)||0),maxChoices:Math.max(0,parseInt(n.maxChoices,10)||0),exactChoices:Math.max(1,parseInt(n.exactChoices,10)||1),quorumEnabled:!!n.quorumEnabled,quorumMinAttendees:parseInt(n.quorumMinAttendees,10)||0,minVotesType:n.minVotesType||`none`,minVotesValue:parseFloat(n.minVotesValue)||0},candidates:(t||[]).map(e=>({id:e.id,name:e.name,symbol:e.symbol||``}))}))}function ie(e){return d({schemaVersion:e.schemaVersion,appVersion:e.appVersion,deviceId:e.deviceId,exportedAt:e.exportedAt,boxIds:e.boxIds,settingsFingerprint:e.settingsFingerprint,events:e.events,chainHead:e.chainHead})}async function ae({state:e,deviceId:t,appVersion:n,keyPair:r=null}){let i=Array.isArray(e.events)?e.events:[],a=i.length>0?i[i.length-1].hash:w,o=Array.from(new Set([...(e.boxes||[]).map(e=>e.id),...(e.ballots||[]).map(e=>e.boxId).filter(Boolean)])),s=await re(e.settings,e.candidates),c=new Date().toISOString(),l={schemaVersion:2,appVersion:n||`dev`,deviceId:t,exportedAt:c,boxIds:o,settingsFingerprint:s,settings:e.settings,boxes:e.boxes||[],candidates:e.candidates||[],committeeMembers:e.committeeMembers||[],observers:e.observers||[],ballots:e.ballots||[],statusOverrides:e.statusOverrides||{},pauseLogs:e.pauseLogs||[],workflowLogs:e.workflowLogs||[],reconciliation:e.reconciliation||{},events:i,chainHead:a,signature:{status:`unsigned`,reason:`لم تتوفر مفاتيح التوقيع الرقمي`}};if(r&&r.privateKey&&r.publicKeyJwk)try{let e=await S(ie(l),r.privateKey);l.signature={status:`signed`,algorithm:`ECDSA-P256-SHA256`,publicKeyJwk:r.publicKeyJwk,value:e}}catch(e){l.signature={status:`unsigned`,reason:e&&e.message?e.message:`تعذر توقيع الحزمة`}}return l}var oe=/^[a-zA-Z0-9_-]{1,128}$/,se=/^[0-9a-f]{64}$/,ce=new Set([`valid`,`blank`,`invalid`]),le=new Set([`none`,`fixed`,`pct_attendees`,`pct_eligible`,`pct_valid`]),ue=new Set([`BALLOT_ADD`,`BALLOT_VOID`,`TALLY_PAUSE`,`TALLY_RESUME`,`TALLY_FINISH`,`TALLY_REOPEN`,`RESULT_APPROVE`,`RECONCILIATION_SET`,`RECONCILIATION_OVERRIDE`,`KEY_ROTATED`]);function de(e){return typeof e==`string`&&oe.test(e)}function fe(e){let t=[];if(!e||typeof e!=`object`||Array.isArray(e))return t.push(`إعدادات الانتخابات مفقودة أو غير صالحة.`),t;if(e.winnersCount!==void 0){let n=Number(e.winnersCount);(!Number.isInteger(n)||n<1)&&t.push(`عدد الناجحين المطلوب يجب أن يكون عدداً صحيحاً موجباً.`)}e.ballotChoicesMode!==void 0&&e.ballotChoicesMode!==`range`&&e.ballotChoicesMode!==`exact`&&t.push(`نمط اختيارات الورقة غير صالح.`),e.minVotesType!==void 0&&!le.has(e.minVotesType)&&t.push(`نوع الحد الأدنى للأصوات غير صالح.`);for(let n of[`eligibleVoters`,`minChoices`,`maxChoices`,`exactChoices`,`quorumMinAttendees`])if(e[n]!==void 0&&e[n]!==``){let r=Number(e[n]);(!Number.isFinite(r)||r<0)&&t.push(`قيمة الإعداد (${n}) يجب أن تكون رقماً غير سالب.`)}return t}function pe(e){let t=[];if(!e||typeof e!=`object`||Array.isArray(e))return{valid:!1,errors:[`الملف المستورد لا يحتوي على كائن JSON صالح.`],format:`invalid`};let n=e.schemaVersion===2,r=!n&&e.data&&typeof e.data==`object`?e.data:e,i=n?`v2`:`legacy`;if(n){if((typeof r.deviceId!=`string`||r.deviceId.trim().length<4)&&t.push(`معرّف الجهاز (deviceId) مفقود أو غير صالح.`),!Array.isArray(r.boxIds)||r.boxIds.length===0)t.push(`قائمة معرفات الصناديق (boxIds) مفقودة أو فارغة.`);else for(let e of r.boxIds)de(e)||t.push(`معرّف الصندوق (${String(e)}) غير صالح.`);typeof r.settingsFingerprint==`string`&&se.test(r.settingsFingerprint)||t.push(`بصمة الإعدادات (settingsFingerprint) مفقودة أو غير صالحة.`),typeof r.chainHead==`string`&&se.test(r.chainHead)||t.push(`رأس سلسلة الأحداث (chainHead) مفقود أو غير صالح.`)}(r.settings!==void 0||n)&&t.push(...fe(r.settings));let a=new Set;Array.isArray(r.candidates)?r.candidates.forEach((e,n)=>{!e||typeof e!=`object`?t.push(`بيانات المرشح رقم ${n+1} غير صالحة.`):(de(e.id)?a.has(e.id)?t.push(`معرّف المرشح (${e.id}) مكرر.`):a.add(e.id):t.push(`معرّف المرشح رقم ${n+1} غير صالح.`),typeof e.name==`string`&&e.name.trim()||t.push(`اسم المرشح رقم ${n+1} مفقود.`))}):t.push(`قائمة المرشحين غير صالحة أو مفقودة.`);let o=new Set;return r.boxes!==void 0&&(Array.isArray(r.boxes)?r.boxes.forEach((e,n)=>{!e||typeof e!=`object`?t.push(`بيانات الصندوق رقم ${n+1} غير صالحة.`):(de(e.id)?o.has(e.id)?t.push(`معرّف الصندوق (${e.id}) مكرر.`):o.add(e.id):t.push(`معرّف الصندوق رقم ${n+1} غير صالح.`),typeof e.name==`string`&&e.name.trim()||t.push(`اسم الصندوق رقم ${n+1} مفقود.`))}):t.push(`قائمة الصناديق غير صالحة.`)),o.size===0&&!n&&o.add(`box_1`),r.ballots!==void 0&&(Array.isArray(r.ballots)?r.ballots.forEach((e,n)=>{if(!e||typeof e!=`object`)t.push(`الورقة رقم ${n+1} غير صالحة.`);else{if(de(e.id)||t.push(`معرّف الورقة رقم ${n+1} غير صالح.`),ce.has(e.type)||t.push(`نوع الورقة رقم ${n+1} غير صالح.`),!Array.isArray(e.candidateIds))t.push(`قائمة اختيارات المرشحين في الورقة رقم ${n+1} غير صالحة.`);else for(let r of e.candidateIds)if(typeof r!=`string`||!a.has(r)){t.push(`الورقة رقم ${n+1} تشير إلى معرّف مرشح غير موجود (${String(r)}).`);break}e.boxId===void 0||typeof e.boxId==`string`&&o.has(e.boxId)||t.push(`الورقة رقم ${n+1} تشير إلى صندوق غير موجود (${String(e.boxId)}).`)}}):t.push(`قائمة الأوراق (ballots) غير صالحة.`)),n&&(Array.isArray(r.events)?r.events.forEach((e,n)=>{if(!e||typeof e!=`object`)t.push(`الحدث رقم ${n+1} غير صالح.`);else if((!Number.isInteger(e.seq)||e.seq<1)&&t.push(`رقم تسلسل الحدث (${n+1}) غير صالح.`),ue.has(e.type)||t.push(`نوع الحدث (${String(e.type)}) غير معروف.`),typeof e.prevHash==`string`&&se.test(e.prevHash)||t.push(`تجزئة الحدث السابق للحدث رقم ${n+1} غير صالحة.`),typeof e.hash==`string`&&se.test(e.hash)||t.push(`تجزئة الحدث رقم ${n+1} غير صالحة.`),e.boxId!==null&&e.boxId!==void 0&&!o.has(e.boxId)&&t.push(`الحدث رقم ${n+1} يشير إلى صندوق غير موجود (${String(e.boxId)}).`),e.type===`BALLOT_ADD`&&e.payload&&Array.isArray(e.payload.candidateIds)){for(let r of e.payload.candidateIds)if(!a.has(r)){t.push(`حدث إضافة ورقة رقم ${n+1} يشير إلى مرشح غير موجود (${String(r)}).`);break}}}):t.push(`سجل الأحداث (events) مفقود في حزمة الإصدار الثاني.`)),{valid:t.length===0,errors:t,format:i}}async function me(e,t={}){let n=[],r=[],i=[];if(!Array.isArray(e)||e.length===0)return{ok:!1,errors:[`يرجى اختيار ملف واحد على الأقل للدمج.`],warnings:r};let a=null,s=null,c=[];for(let t=0;t<e.length;t++){let i=e[t],o=`ملف #${t+1}`;if(!i||typeof i!=`object`||i.schemaVersion!==2){n.push(`${o}: إصدار المخطط غير مدعوم للدمج (المطلوب schemaVersion=2).`);continue}let l=pe(i);if(!l.valid){n.push(`${o}: ${l.errors[0]}`);continue}let u=await re(i.settings,i.candidates);if(u!==i.settingsFingerprint){n.push(`${o}: بصمة الإعدادات لا تطابق الإعدادات والمرشحين داخل الملف.`);continue}if(a===null)a=u;else if(u!==a){n.push(`${o}: اختلاف ضوابط التصويت أو قائمة المرشحين عن الملفات الأخرى (settingsFingerprint mismatch).`);continue}s===null?s=i.appVersion||`unknown`:(i.appVersion||`unknown`)!==s&&r.push(`${o}: إصدار التطبيق (${i.appVersion||`unknown`}) يختلف عن الملف الأول (${s}).`);let d=await ne(i.events);if(!d.valid){n.push(`${o}: فشل التحقق من سلسلة الأحداث (${d.error}).`);continue}if(d.chainHead!==i.chainHead){n.push(`${o}: رأس سلسلة الأحداث (chainHead) لا يطابق نهاية السجل.`);continue}let f=i.signature;if(!f||typeof f!=`object`)n.push(`${o}: بيانات التوقيع مفقودة.`);else{if(f.status===`signed`){if(!await C(ie(i),f.value,f.publicKeyJwk)){n.push(`${o}: التوقيع الرقمي للملف غير صالح أو تم التلاعب بالبيانات.`);continue}}else if(f.status===`unsigned`)r.push(`${o} (جهاز ${i.deviceId}): الملف غير موقّع رقمياً (${f.reason||`unsigned`}).`);else{n.push(`${o}: حالة توقيع غير معروفة.`);continue}c.push({pkg:i,fileLabel:o})}}if(n.length>0)return{ok:!1,errors:n,warnings:r};let l=new Map;for(let e of c){let n=e.pkg.deviceId;if(!l.has(n)){l.set(n,e);continue}let a=l.get(n),o=Date.parse(a.pkg.exportedAt||``)||0,s=Date.parse(e.pkg.exportedAt||``)||0,c=s>o||s===o&&e.pkg.events.length>=a.pkg.events.length,u=c?e:a,d=c?a:e;i.push({deviceId:n,boxIds:[...u.pkg.boxIds],olderExportedAt:d.pkg.exportedAt||``,newerExportedAt:u.pkg.exportedAt||``}),t.allowSameDeviceReplace&&(l.set(n,u),r.push(`تم استبدال التصدير الأقدم للجهاز (${n}) بالتصدير الأحدث (${u.pkg.exportedAt||``}).`))}if(i.length>0&&!t.allowSameDeviceReplace)return{ok:!1,needsConfirmation:!0,sameDeviceConflicts:i,errors:[`تم اكتشاف أكثر من ملف تصدير لنفس الجهاز (${i.map(e=>e.deviceId).join(`, `)}) لنفس الصندوق. هل تريد استبدال التصدير الأقدم بالتصدير الأحدث؟`],warnings:r};let u=new Map,d=[],f=[],p=[],m=[],h=[],g=[],_={},v={},y=[],b=new Set,x=new Set;for(let{pkg:e,fileLabel:t}of l.values()){let i=new Map((e.boxes||[]).map(e=>[e.id,e])),a=!1;for(let r of e.boxIds)if(u.has(r)){let o=u.get(r),s=i.get(r)?.name||r;n.push(`تعارض صناديق: الصندوق "${s}" (${r}) موجود في ملف الجهاز (${o.deviceId}) وفي ${t} (${e.deviceId}).`),a=!0}if(a)continue;for(let t of e.boxIds){let n=i.get(t);n&&(u.set(t,{deviceId:e.deviceId,boxName:n.name}),d.push(n))}let o=T(e.events);f.push(...o.ballots);for(let t of e.committeeMembers||[])t&&t.id&&!b.has(t.id)&&(b.add(t.id),p.push(t));for(let t of e.observers||[])t&&t.id&&!x.has(t.id)&&(x.add(t.id),m.push(t));if(Array.isArray(e.pauseLogs)&&h.push(...e.pauseLogs),Array.isArray(e.workflowLogs)&&g.push(...e.workflowLogs),e.reconciliation&&typeof e.reconciliation==`object`)for(let t of e.boxIds)e.reconciliation[t]&&(_[t]=e.reconciliation[t]);e.statusOverrides&&typeof e.statusOverrides==`object`&&Object.assign(v,e.statusOverrides);let s=(e.events||[]).some(e=>e.type===`KEY_ROTATED`);s&&r.push(`جهاز (${e.deviceId}): تم رصد إعادة توليد مفتاح التوقيع الرقمي (KEY_ROTATED) — يُرجى مراجعة المطابقة الورقية.`),y.push({deviceId:e.deviceId,boxIds:[...e.boxIds],chainHead:e.chainHead,signatureStatus:e.signature.status,keyRotated:s,appVersion:e.appVersion||`unknown`,exportedAt:e.exportedAt,eventCount:e.events.length,ballotCount:o.ballots.length})}if(n.length>0)return{ok:!1,errors:n,warnings:r};let S=e[0],w={stage:`results`,soundEnabled:!0,settings:{...S.settings,boxMode:d.length>1?`multiple`:S.settings?.boxMode||`single`},boxes:d,activeBoxId:d[0]?.id||`box_1`,candidates:S.candidates,committeeMembers:p,observers:m,ballots:f,statusOverrides:v,tallyPaused:!1,pauseLogs:h,tallyFinished:!0,tallyFinishedIso:new Date().toISOString(),resultApproved:!1,approvedIso:``,workflowLogs:g,reconciliation:_,events:[],mergedFromSources:y,mergedSettingsFingerprint:a};return{ok:!0,errors:[],warnings:r,mergedState:w,results:o(w),sources:y}}function he(e,t,n={}){let r=Array.isArray(e)?e:[],i=Array.isArray(t)?t:[],a=n&&typeof n==`object`?n:{},o=[],s=[];for(let e of r){let t=i.filter(t=>t.boxId===e.id).length,n=a[e.id]||{},r=typeof n.physicalCount==`number`&&Number.isInteger(n.physicalCount)&&n.physicalCount>=0,c=r?n.physicalCount:null,l=r?t-c:null,u=typeof n.overrideReason==`string`?n.overrideReason.trim():``,d=`missing`;r?l===0?d=`matched`:u.length>0?d=`mismatch_overridden`:(d=`mismatch_blocked`,s.push(`يوجد فرق في "${e.name}": المسجل (${t}) مقابل الورقي (${c}). يلزم كتابة سبب التجاوز قبل الاعتماد.`)):(d=`missing`,s.push(`لم يتم إدخال عدد الأوراق الورقية الفعلي للصندوق "${e.name}".`)),o.push({boxId:e.id,boxName:e.name,recordedCount:t,physicalCount:c,diff:l,status:d,overrideReason:u})}return{allClear:s.length===0,boxes:o,blockingReasons:s}}var ge=`farz_election_app_v3`,_e=`farz_pwa_modal_seen_v1`,ve=`farz_pwa_banner_dismissed_v1`,E=`./icon-192.png`,D=p(),ye=25,O=null,be=null,k=new Set,xe=Promise.resolve(),Se=``;function Ce(){let e=document.querySelector(`meta[name="farz-app-version"]`),t=e?e.getAttribute(`content`):``;return t&&t!==`__FARZ_APP_VERSION__`?t:`dev`}function A(e,t,n){return xe=xe.then(async()=>{Array.isArray(P.events)||(P.events=[]),await te(P.events,{deviceId:D,boxId:t??null,type:e,payload:n}),F(),P.events.length>0&&P.events.length%ye===0&&L(`تم تسجيل ${P.events.length} حدثاً — يُنصح بتصدير نسخة احتياطية JSON الآن.`,`info`)}).catch(e=>{console.error(`فشل تسجيل الحدث في سجل التدقيق:`,e),L(`تعذر تحديث سجل التدقيق التشفيري!`,`error`)})}function j(){let e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`}function M(){let e=new Date;return`${String(e.getHours()).padStart(2,`0`)}:${String(e.getMinutes()).padStart(2,`0`)}`}function N(){let e=j();return{schemaVersion:2,deviceId:D,stage:`setup`,soundEnabled:!0,settings:{title:`فرز أصوات الانتخابات`,eligibleVoters:0,winnersCount:1,ballotChoicesMode:`range`,minChoices:1,maxChoices:1,exactChoices:1,hideResultsDuringTally:!1,quorumEnabled:!1,quorumMinAttendees:50,minVotesType:`none`,minVotesValue:0,electionDurationMode:`single`,electionStartDate:e,electionEndDate:e,tallyDate:e,tallyStartTime:M(),tallyEndAuto:!0,tallyEndDate:e,tallyEndTime:``,boxMode:`single`,committeeDecisionType:`اعتماد النتيجة وإعلانها`,committeeDecision:``,resultsTallyEndMode:`now`,approvalMode:`now`,approvalDate:``,approvalTime:``},boxes:[{id:`box_1`,name:`صندوق 1`,capacity:0}],activeBoxId:`box_1`,candidates:[],committeeMembers:[],observers:[],ballots:[],statusOverrides:{},tallyPaused:!1,pauseLogs:[],tallyFinished:!1,tallyFinishedIso:``,resultApproved:!1,approvedIso:``,approvedReportSha256:``,workflowLogs:[],reconciliation:{},events:[],mergedFromSources:null}}var P=we();function we(){try{let e=localStorage.getItem(ge);if(!e)return N();let t=JSON.parse(e);if(!t.schemaVersion)try{let t=`${ge}_backup_${Date.now()}`;localStorage.getItem(`${ge}_migrated_v2`)||(localStorage.setItem(t,e),localStorage.setItem(`${ge}_migrated_v2`,`1`))}catch{}let n=N();return{...n,...t,schemaVersion:2,deviceId:t.deviceId||D,settings:{...n.settings,...t.settings||{}},boxes:Array.isArray(t.boxes)&&t.boxes.length?t.boxes:n.boxes,candidates:Array.isArray(t.candidates)?t.candidates:[],committeeMembers:Array.isArray(t.committeeMembers)?t.committeeMembers:[],observers:Array.isArray(t.observers)?t.observers:[],ballots:Array.isArray(t.ballots)?t.ballots:[],statusOverrides:t.statusOverrides||{},tallyPaused:!!t.tallyPaused,pauseLogs:Array.isArray(t.pauseLogs)?t.pauseLogs:[],tallyFinished:!!(t.tallyFinished||t.resultApproved),tallyFinishedIso:t.tallyFinishedIso||``,resultApproved:!!t.resultApproved,approvedIso:t.approvedIso||``,approvedReportSha256:t.approvedReportSha256||``,workflowLogs:Array.isArray(t.workflowLogs)?t.workflowLogs:[],reconciliation:t.reconciliation&&typeof t.reconciliation==`object`?t.reconciliation:{},events:Array.isArray(t.events)?t.events:[],mergedFromSources:Array.isArray(t.mergedFromSources)?t.mergedFromSources:null}}catch(e){return console.warn(`تعذر قراءة البيانات المحفوظة:`,e),N()}}function F(){try{localStorage.setItem(ge,JSON.stringify(P))}catch(e){console.warn(`تعذر حفظ البيانات في المتصفح:`,e)}}function I(e){return m(e,D)}var Te=!1;function L(e,t=`info`){let n=document.getElementById(`toastContainer`);if(!n||Array.from(n.children).some(t=>t.textContent===e))return;let r={success:`bg-emerald-700 text-white border-emerald-700`,error:`bg-rose-600 text-white border-rose-700`,warning:`bg-amber-500 text-slate-950 border-amber-600`,info:`bg-civic-900 text-white border-civic-800`},i=document.createElement(`div`);i.className=`pointer-events-auto px-4 py-3 rounded-xl shadow-lg border text-xs sm:text-sm font-extrabold transition ${r[t]||r.info}`,i.textContent=e,n.appendChild(i),setTimeout(()=>{i.style.opacity=`0`,setTimeout(()=>i.remove(),250)},2800)}function R(e=520,t=.09,n=`sine`){if(P.soundEnabled)try{let r=window.AudioContext||window.webkitAudioContext;if(!r)return;let i=new r,a=i.createOscillator(),o=i.createGain();a.type=n,a.frequency.setValueAtTime(e,i.currentTime),o.gain.setValueAtTime(.08,i.currentTime),o.gain.exponentialRampToValueAtTime(.001,i.currentTime+t),a.connect(o),o.connect(i.destination),a.start(),a.stop(i.currentTime+t)}catch{}}function Ee(){P.soundEnabled=!P.soundEnabled,F(),De(),L(P.soundEnabled?`تم تفعيل المؤثرات الصوتية`:`تم كتم المؤثرات الصوتية`,`info`)}function De(){document.querySelectorAll(`.sound-toggle-btn`).forEach(e=>{e.textContent=P.soundEnabled?`🔊`:`🔇`})}function Oe(e){(e===`tally`||e===`results`)&&P.candidates.length===0&&(L(`يرجى إضافة مرشح واحد على الأقل قبل الانتقال للفرز.`,`warning`),e=`setup`),P.stage=e,F(),z()}function ke(){P.candidates.length===0?(L(`أضف مرشحاً واحداً على الأقل للبدء في الفرز.`,`warning`),K=`candidates`,P.stage===`setup`&&W()):(P.settings.boxMode===`multiple`&&P.boxes.length===0&&(P.boxes=[{id:I(`box`),name:`صندوق 1`,capacity:0}],P.activeBoxId=P.boxes[0].id),Oe(`tally`))}function z(){let e=P.settings.title.trim()||`فرز أصوات الانتخابات`,t=document.getElementById(`headerElectionTitle`);t&&(t.textContent=e);let n=document.getElementById(`navTallyCount`);n&&(n.textContent=P.ballots.length),[`setup`,`tally`,`results`].forEach(e=>{let t=document.getElementById(`stage-${e}`),n=document.getElementById(`nav-${e}`);t&&t.classList.toggle(`hidden`,P.stage!==e),n&&(n.className=P.stage===e?`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 bg-white text-civic-900 shadow-sm`:`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 text-slate-300 hover:bg-civic-700 hover:text-white`)}),P.stage===`setup`&&W(),P.stage===`tally`&&Y(),P.stage===`results`&&tn(),Z()}var Ae=new Set([`title`,`eligibleVoters`,`hideResultsDuringTally`,`winnersCount`,`ballotChoicesMode`,`minChoices`,`maxChoices`,`exactChoices`,`quorumEnabled`,`quorumMinAttendees`,`minVotesType`,`minVotesValue`,`electionDurationMode`,`electionStartDate`,`electionEndDate`,`tallyDate`,`tallyStartTime`,`tallyEndAuto`,`tallyEndDate`,`tallyEndTime`,`boxMode`]);function je(){return P.ballots.length>0||!!P.tallyFinished||!!P.resultApproved||!!P.tallyPaused}function B(){return je()?(Te||(Te=!0,L(`لا يمكن تعديل ضوابط التصويت والفوز أو قائمة المرشحين بعد بدء عملية الفرز.`,`warning`)),!1):(Te=!1,!0)}function Me(e,t){if(!P.resultApproved){if(Ae.has(e)&&je())W(),Z();else{if(P.settings[e]=t,F(),e===`title`){let e=document.getElementById(`headerElectionTitle`);e&&(e.textContent=t.trim()||`فرز أصوات الانتخابات`)}q()}}}function Ne(e){B()?(P.settings.quorumEnabled=e,F(),document.getElementById(`quorumInputBox`).classList.toggle(`hidden`,!e)):(W(),Z())}function Pe(e){let t=document.getElementById(`minVotesValueBox`),n=document.getElementById(`minVotesValueLabel`);t&&n&&(e===`none`?t.classList.add(`hidden`):(t.classList.remove(`hidden`),n.textContent=e===`fixed`?`الحد الأدنى لعدد الأصوات`:`النسبة المئوية المطلوبة (%)`))}function Fe(e){B()?(P.settings.minVotesType=e,F(),Pe(e)):(W(),Z())}function Ie(e){let t=document.getElementById(`electionEndDateBox`),n=document.getElementById(`electionStartDateLabel`);t&&n&&(e===`multi`?(t.classList.remove(`hidden`),n.textContent=`من تاريخ`):(t.classList.add(`hidden`),n.textContent=`تاريخ إجراء الانتخابات`))}function Le(e){B()?(P.settings.electionDurationMode=e,F(),Ie(e)):(W(),Z())}function Re(e){let t=document.getElementById(`tallyEndManualBox`);t&&t.classList.toggle(`hidden`,e)}function ze(e){B()?(P.settings.tallyEndAuto=e,F(),Re(e)):(W(),Z())}function Be(e){B()?(P.settings.boxMode=e,e===`multiple`&&P.boxes.length===0&&(P.boxes=[{id:I(`box`),name:`صندوق 1`,capacity:0}],P.activeBoxId=P.boxes[0].id),F(),V()):(W(),Z())}function Ve(){if(!B())return;let e=document.getElementById(`newBoxNameInput`),t=document.getElementById(`newBoxCapacityInput`),n=e.value.trim()||`صندوق ${P.boxes.length+1}`,r=Math.max(0,parseInt(t.value,10)||0),i={id:I(`box`),name:n,capacity:r};P.boxes.push(i),P.activeBoxId||(P.activeBoxId=i.id),e.value=``,t.value=``,F(),V(),L(`تمت إضافة "${n}"`,`success`)}function He(){if(!B())return;let e=Math.min(50,Math.max(1,parseInt(document.getElementById(`quickBoxCountInput`).value,10)||2)),t=Math.max(0,parseInt(document.getElementById(`quickBoxCapInput`).value,10)||0);P.boxes=[];for(let n=1;n<=e;n++)P.boxes.push({id:I(`box`),name:`صندوق ${n}`,capacity:t});P.activeBoxId=P.boxes[0].id,F(),V(),L(`تم إنشاء ${e} صناديق بنجاح`,`success`)}function Ue(e){B()&&(P.boxes.length<=1?L(`يجب وجود صندوق واحد على الأقل.`,`warning`):(P.boxes=P.boxes.filter(t=>t.id!==e),P.activeBoxId===e&&(P.activeBoxId=P.boxes[0].id),F(),V()))}function We(e,t){if(!B())return;let n=e+t;if(n<0||n>=P.boxes.length)return;let r=P.boxes[e];P.boxes[e]=P.boxes[n],P.boxes[n]=r,F(),V()}function V(){let t=document.getElementById(`multipleBoxesPanel`),n=document.getElementById(`boxesListContainer`);document.querySelectorAll(`input[name="boxMode"]`).forEach(e=>{e.checked=e.value===P.settings.boxMode}),P.settings.boxMode===`multiple`?(t.classList.remove(`hidden`),n.innerHTML=P.boxes.map((t,n)=>`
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
      `).join(``),q()):t.classList.add(`hidden`)}function Ge(e){if(e.preventDefault(),!B())return;let t=document.getElementById(`candidateNameInput`),n=document.getElementById(`candidateSymbolInput`),r=t.value.trim(),i=n.value.trim();r?(P.candidates.push({id:I(`cand`),name:r,symbol:i}),t.value=``,n.value=``,F(),H(),U(),R(620,.07)):L(`يرجى إدخال اسم المرشح أولاً.`,`warning`)}function Ke(){B()&&(document.getElementById(`bulkCandidatesTextarea`).value=``,document.getElementById(`bulkModal`).classList.remove(`hidden`))}function qe(){document.getElementById(`bulkModal`).classList.add(`hidden`)}function Je(){if(!B())return;let e=document.getElementById(`bulkCandidatesTextarea`).value.split(`
`).map(e=>e.trim()).filter(Boolean);e.length===0?L(`يرجى كتابة اسم مرشح واحد على الأقل.`,`warning`):(e.forEach(e=>{let t=e.split(/\s*[-–—|]\s*/),n=t[0].trim(),r=t[1]?t[1].trim():``;n&&P.candidates.push({id:I(`cand`),name:n,symbol:r})}),F(),qe(),H(),U(),L(`تمت إضافة ${e.length} مرشح بنجاح`,`success`))}async function Ye(){if(!B())return;let e=j(),t=M(),n=N(),r=[{name:`أحمد محمود عبد الرحمن`,symbol:`1 - النخلة`,weight:24},{name:`سارة إبراهيم الشافعي`,symbol:`2 - الميزان`,weight:21},{name:`خالد حسن مصطفى`,symbol:`3 - الكتاب`,weight:15},{name:`مريم عادل سليمان`,symbol:`4 - الشمس`,weight:14},{name:`يوسف طارق المنصور`,symbol:`5 - القلم`,weight:10},{name:`نورهان وليد العطار`,symbol:`6 - الغصن`,weight:7},{name:`مصطفى كمال الدسوقي`,symbol:`7 - السفينة`,weight:4},{name:`هدى سعيد البنا`,symbol:`8 - المصباح`,weight:3},{name:`عمر شريف الزهيري`,symbol:`9 - النجمة`,weight:2},{name:`ليلى فؤاد النجار`,symbol:`10 - المفتاح`,weight:1.5}],i=r.map(e=>({id:I(`cand`),name:e.name,symbol:e.symbol})),a=[{name:`صندوق 1 - اللجنة الرئيسية أ`,count:42},{name:`صندوق 2 - اللجنة الرئيسية ب`,count:58},{name:`صندوق 3 - قطاع الشمال`,count:37},{name:`صندوق 4 - قطاع الجنوب`,count:74},{name:`صندوق 5 - قطاع الشرق`,count:63},{name:`صندوق 6 - قطاع الغرب`,count:49},{name:`صندوق 7 - لجان السيدات أ`,count:81},{name:`صندوق 8 - لجان السيدات ب`,count:39},{name:`صندوق 9 - الفروع الإقليمية`,count:66},{name:`صندوق 10 - الوافدون واللجنة الخاصة`,count:51}],o=a.map(e=>({id:I(`box`),name:e.name,capacity:e.count})),s=20261214,c=()=>{s=s+0x6d2b79f5|0;let e=Math.imul(s^s>>>15,1|s);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296},l=e=>{let t=[],n=new Set;for(;t.length<e&&n.size<i.length;){let e=0;for(let t=0;t<i.length;t++)n.has(t)||(e+=r[t].weight);let a=c()*e;for(let e=0;e<i.length;e++)if(!n.has(e)&&(a-=r[e].weight,a<=0)){n.add(e),t.push(i[e].id);break}}return t},u=a.reduce((e,t)=>e+t.count,0),d=Date.now()-u*12e3,f=[],p=[],m=0;for(let e=0;e<a.length;e++){let t=o[e],n=a[e].count;for(let e=0;e<n;e++){let e=new Date(d+m*12e3).toISOString();m++;let n=c(),r=`valid`,i=[],a=``;if(n<.04)r=`blank`,i=[];else if(n<.07)r=`invalid`,i=l(4),a=`تجاوز الحد الأقصى للاختيارات (4 من أصل 3)`;else{r=`valid`;let e=c();i=l(e<.22?1:e<.56?2:3)}let o=I(`bal`);f.push({id:o,type:r,candidateIds:i,boxId:t.id,timestamp:e});let s=r===`invalid`?{ballotId:o,ballotType:`invalid`,candidateIds:i,invalidReason:a}:{ballotId:o,ballotType:r,candidateIds:i};await te(p,{deviceId:D,boxId:t.id,type:`BALLOT_ADD`,payload:s,ts:e})}}P={...n,stage:`results`,soundEnabled:P.soundEnabled,settings:{...n.settings,title:`انتخابات مجلس الإدارة (نموذج تجريبي)`,eligibleVoters:850,winnersCount:3,ballotChoicesMode:`range`,minChoices:1,maxChoices:3,hideResultsDuringTally:!1,quorumEnabled:!0,quorumMinAttendees:300,minVotesType:`pct_valid`,minVotesValue:10,electionDurationMode:`single`,electionStartDate:e,electionEndDate:e,tallyDate:e,tallyStartTime:t,tallyEndAuto:!0,tallyEndDate:e,tallyEndTime:t,boxMode:`multiple`,committeeDecisionType:`اعتماد النتيجة`,committeeDecision:``},boxes:o,activeBoxId:o[o.length-1].id,candidates:i,committeeMembers:[{id:I(`cm`),name:`د. طارق عبد الله المنياوي`,role:`رئيس لجنة الفرز`},{id:I(`cm`),name:`أ. ندى سمير حسين`,role:`أمين السر`},{id:I(`cm`),name:`م. عمر فاروق السيد`,role:`عضو لجنة الفرز`}],observers:[{id:I(`obs`),role:`مراقب / جهة إشرافية`,name:`أ. حسام الدين الشريف`,candidateId:``,note:`ممثل الجهة الإدارية المشرفة`},{id:I(`obs`),role:`ممثل مرشح / وكيل`,name:`أ. كريم نبيل`,candidateId:i[0].id,note:`عن المرشح: #1 ${i[0].name} (${i[0].symbol})`},{id:I(`obs`),role:`مرشح حاضر بنفسه`,name:i[1].name,candidateId:i[1].id,note:i[1].symbol}],ballots:f,events:p,statusOverrides:{},tallyPaused:!1,pauseLogs:[],tallyFinished:!1,tallyFinishedIso:``,resultApproved:!1,approvedIso:``,workflowLogs:[]},k.clear(),F(),z(),L(`تم تحميل البيانات التجريبية (${i.length} مرشحين، ${o.length} صناديق، ${f.length} ورقة، ${p.length} حدثاً موثقاً).`,`success`)}function Xe(e){if(!B())return;let t=P.candidates.find(t=>t.id===e);t&&(document.getElementById(`editCandidateIdInput`).value=t.id,document.getElementById(`editCandidateNameInput`).value=t.name,document.getElementById(`editCandidateSymbolInput`).value=t.symbol||``,document.getElementById(`editModal`).classList.remove(`hidden`))}function Ze(){document.getElementById(`editModal`).classList.add(`hidden`)}function Qe(){if(!B())return;let e=document.getElementById(`editCandidateIdInput`).value,t=document.getElementById(`editCandidateNameInput`).value.trim(),n=document.getElementById(`editCandidateSymbolInput`).value.trim();if(!t){L(`اسم المرشح لا يمكن أن يكون فارغاً.`,`warning`);return}let r=P.candidates.find(t=>t.id===e);r&&(r.name=t,r.symbol=n,F(),H(),U(),L(`تم تحديث بيانات المرشح`,`success`)),Ze()}function $e(e,t){if(!B())return;let n=e+t;if(n<0||n>=P.candidates.length)return;let r=P.candidates[e];P.candidates[e]=P.candidates[n],P.candidates[n]=r,F(),H(),U()}function et(e){B()&&(P.ballots.some(t=>Array.isArray(t.candidateIds)&&t.candidateIds.includes(e))?L(`لا يمكن حذف مرشح تم تسجيل أصوات له بالفعل.`,`error`):(P.candidates=P.candidates.filter(t=>t.id!==e),k.delete(e),F(),H(),U()))}function H(){let t=document.getElementById(`candidatesCountBadge`),n=document.getElementById(`candidatesListContainer`);t&&(t.textContent=P.candidates.length),n&&(P.candidates.length===0?(n.innerHTML=`
          <div class="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs sm:text-sm text-slate-500">
            لم يتم إضافة أي مرشحين بعد. أضف أسماء المرشحين أعلاه أو استخدم زر "بيانات تجريبية".
          </div>`,q()):(n.innerHTML=P.candidates.map((t,n)=>`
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
      `).join(``),q()))}function tt(e){e.preventDefault();let t=document.getElementById(`committeeNameInput`),n=document.getElementById(`committeeRoleSelect`),r=t.value.trim();r?(P.committeeMembers.push({id:I(`comm`),name:r,role:n.value}),t.value=``,F(),rt()):L(`يرجى إدخال اسم عضو اللجنة.`,`warning`)}function nt(e){P.committeeMembers=P.committeeMembers.filter(t=>t.id!==e),F(),rt()}function rt(){let t=document.getElementById(`committeeListContainer`);t&&(P.committeeMembers.length===0?(t.innerHTML=`<p class="text-xs text-slate-400">لم يتم إضافة أعضاء لجنة الفرز بعد.</p>`,q()):(t.innerHTML=P.committeeMembers.map(t=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
          <div class="min-w-0">
            <span class="text-xs sm:text-sm font-extrabold text-slate-900">${e(t.name)}</span>
            <span class="mr-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-civic-100 text-civic-900">${e(t.role)}</span>
          </div>
          <button type="button" onclick="removeCommitteeMember('${e(t.id)}')" class="p-1 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" aria-label="حذف عضو اللجنة">✕</button>
        </div>
      `).join(``),q()))}function it(){let e=document.getElementById(`observerRoleSelect`).value,t=document.getElementById(`observerNameTextInput`),n=document.getElementById(`observerCandidateSelect`),r=document.getElementById(`observerNoteInput`),i=document.getElementById(`observerRepCandidateSelect`);e===`مرشح حاضر بنفسه`?(t.classList.add(`hidden`),n.classList.remove(`hidden`),i&&i.classList.add(`hidden`),r.classList.remove(`hidden`),U(),r.placeholder=`الرمز / الرقم الانتخابي للمرشح...`):e===`ممثل مرشح / وكيل`?(n.classList.add(`hidden`),t.classList.remove(`hidden`),t.placeholder=`اسم ممثل المرشح / الوكيل...`,r.classList.add(`hidden`),i&&i.classList.remove(`hidden`),U()):(n.classList.add(`hidden`),t.classList.remove(`hidden`),t.placeholder=`اسم الحاضر...`,i&&i.classList.add(`hidden`),r.classList.remove(`hidden`),r.placeholder=`الجهة الإشرافية / الصفة...`)}function U(){let t=document.getElementById(`observerCandidateSelect`),n=document.getElementById(`observerRepCandidateSelect`);if(t){let n=new Set(P.observers.filter(e=>e.role===`مرشح حاضر بنفسه`&&e.candidateId).map(e=>e.candidateId)),r=t.value;t.innerHTML=`<option value="">-- اختر المرشح من القائمة --</option>`+P.candidates.map((t,r)=>{let i=n.has(t.id),a=`${r+1}. ${t.name}${t.symbol?` — ${t.symbol}`:``}${i?` [مسجل مسبقاً]`:``}`;return`<option value="${t.id}" ${i?`disabled`:``}>${e(a)}</option>`}).join(``),r&&!n.has(r)&&(t.value=r)}if(n){let t=n.value;n.innerHTML=`<option value="">-- اختر المرشح المُوكِّل (الرقم / الاسم / الرمز) --</option>`+P.candidates.map((t,n)=>{let r=`#${n+1} — ${t.name}${t.symbol?` (الرمز/الرقم: ${t.symbol})`:``}`;return`<option value="${t.id}">${e(r)}</option>`}).join(``),t&&P.candidates.some(e=>e.id===t)&&(n.value=t)}}function at(){let e=document.getElementById(`observerCandidateSelect`).value,t=document.getElementById(`observerNoteInput`),n=P.candidates.find(t=>t.id===e);n&&n.symbol&&(t.value=n.symbol)}function ot(e){e.preventDefault();let t=document.getElementById(`observerRoleSelect`).value,n=document.getElementById(`observerNoteInput`),r=n.value.trim(),i=``,a=``;if(t===`مرشح حاضر بنفسه`){let e=document.getElementById(`observerCandidateSelect`);a=e.value;let t=P.candidates.find(e=>e.id===a);if(!t){L(`يرجى اختيار المرشح من القائمة.`,`warning`);return}i=t.name,e.value=``}else if(t===`ممثل مرشح / وكيل`){let e=document.getElementById(`observerNameTextInput`),t=document.getElementById(`observerRepCandidateSelect`);if(i=e.value.trim(),!i){L(`يرجى إدخال اسم ممثل المرشح / الوكيل.`,`warning`);return}if(P.candidates.length===0){L(`يرجى إضافة المرشحين أولاً لتحديد المرشح المُوكِّل.`,`warning`);return}a=t?t.value:``;let n=P.candidates.findIndex(e=>e.id===a),o=n>=0?P.candidates[n]:null;if(!o){L(`يرجى اختيار المرشح المُوكِّل من القائمة.`,`warning`);return}r=`عن المرشح: #${n+1} ${o.name}${o.symbol?` (${o.symbol})`:``}`,e.value=``,t&&(t.value=``)}else{let e=document.getElementById(`observerNameTextInput`);if(i=e.value.trim(),!i){L(`يرجى إدخال اسم الحاضر.`,`warning`);return}e.value=``}P.observers.push({id:I(`obs`),role:t,name:i,candidateId:a,note:r}),n.value=``,F(),ct(),U()}function st(e){P.observers=P.observers.filter(t=>t.id!==e),F(),ct(),U()}function ct(){let t=document.getElementById(`observersListContainer`);t&&(P.observers.length===0?t.innerHTML=`<p class="text-xs text-slate-400">لم يتم تسجيل حضور مراقبين أو مرشحين بعد.</p>`:(t.innerHTML=P.observers.map(t=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
          <div class="min-w-0">
            <span class="text-xs sm:text-sm font-extrabold text-slate-900">${e(t.name)}</span>
            <span class="mr-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">${e(t.role)}</span>
            ${t.note?`<span class="block text-[11px] text-slate-500 mt-0.5">${e(t.note)}</span>`:``}
          </div>
          <button type="button" onclick="removeObserver('${e(t.id)}')" class="p-1 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" aria-label="حذف الحاضر">✕</button>
        </div>
      `).join(``),q()))}function lt(e){if(!B()){W(),Z();return}P.settings.ballotChoicesMode=e===`exact`?`exact`:`range`,F();let t=document.getElementById(`ballotChoicesRangeBox`),n=document.getElementById(`ballotChoicesExactBox`);t&&t.classList.toggle(`hidden`,P.settings.ballotChoicesMode===`exact`),n&&n.classList.toggle(`hidden`,P.settings.ballotChoicesMode!==`exact`)}function W(){let e=P.settings;document.getElementById(`electionTitleInput`).value=e.title||``,document.getElementById(`eligibleVotersInput`).value=e.eligibleVoters||``,document.getElementById(`winnersCountInput`).value=e.winnersCount||1;let t=e.ballotChoicesMode===`exact`?`exact`:`range`,n=document.getElementById(`ballotChoicesModeSelect`);n&&(n.value=t);let r=document.getElementById(`minChoicesInput`);r&&(r.value=e.minChoices??1),document.getElementById(`maxChoicesInput`).value=e.maxChoices??1;let i=document.getElementById(`exactChoicesInput`);i&&(i.value=e.exactChoices??1);let a=document.getElementById(`ballotChoicesRangeBox`),o=document.getElementById(`ballotChoicesExactBox`);a&&a.classList.toggle(`hidden`,t===`exact`),o&&o.classList.toggle(`hidden`,t!==`exact`),document.getElementById(`hideResultsCheckbox`).checked=!!e.hideResultsDuringTally,document.getElementById(`quorumEnabledCheckbox`).checked=!!e.quorumEnabled,document.getElementById(`quorumMinInput`).value=e.quorumMinAttendees||50,document.getElementById(`quorumInputBox`).classList.toggle(`hidden`,!e.quorumEnabled),document.getElementById(`minVotesTypeSelect`).value=e.minVotesType||`none`,document.getElementById(`minVotesValueInput`).value=e.minVotesValue||``,Pe(e.minVotesType||`none`),document.querySelectorAll(`input[name="electionDurationMode"]`).forEach(t=>{t.checked=t.value===(e.electionDurationMode||`single`)}),document.getElementById(`electionStartDateInput`).value=e.electionStartDate||j(),document.getElementById(`electionEndDateInput`).value=e.electionEndDate||e.electionStartDate||j(),Ie(e.electionDurationMode||`single`),document.getElementById(`tallyDateInput`).value=e.tallyDate||j(),document.getElementById(`tallyStartTimeInput`).value=e.tallyStartTime||M(),document.getElementById(`tallyEndAutoCheckbox`).checked=e.tallyEndAuto!==!1,document.getElementById(`tallyEndDateInput`).value=e.tallyEndDate||j(),document.getElementById(`tallyEndTimeInput`).value=e.tallyEndTime||``,Re(e.tallyEndAuto!==!1),V(),H(),rt(),ct(),it(),pt()}var G=[{id:`rules`,cardId:`votingRulesCard`},{id:`schedule`,cardId:`scheduleCard`},{id:`boxes`,cardId:`boxesCard`},{id:`candidates`,cardId:`candidatesCard`},{id:`committee`,cardId:`committeeCard`}],K=`rules`;function ut(e){G.some(t=>t.id===e)&&(K=e,pt())}function dt(){let e=G.findIndex(e=>e.id===K);e>=0&&e<G.length-1&&(K=G[e+1].id,pt())}function ft(){let e=G.findIndex(e=>e.id===K);e>0&&(K=G[e-1].id,pt())}function q(){let e=P.settings,t=document.getElementById(`setupSummaryRules`);t&&(t.textContent=e.title&&e.title.trim()?e.title.trim():`عدد المقاعد: ${e.winnersCount||1}`);let n=document.getElementById(`setupSummarySchedule`);n&&(n.textContent=e.tallyDate||j());let r=document.getElementById(`setupSummaryBoxes`);r&&(r.textContent=e.boxMode===`multiple`?`${P.boxes.length} صناديق`:`صندوق واحد`);let i=document.getElementById(`setupSummaryCandidates`);i&&(i.textContent=`${P.candidates.length} مرشح`);let a=document.getElementById(`setupSummaryCommittee`);a&&(a.textContent=`${(P.committeeMembers||[]).length} أعضاء • ${(P.observers||[]).length} حضور`);let o=document.getElementById(`setupReadinessHint`);o&&(P.candidates.length===0?(o.className=`p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-900`,o.textContent=`أضف مرشحاً واحداً على الأقل قبل بدء الفرز.`):(o.className=`p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-900`,o.textContent=`جاهز لبدء الفرز (${P.candidates.length} مرشح).`))}function pt(){let e=Math.max(0,G.findIndex(e=>e.id===K)),t=G[e];K=t.id,G.forEach(e=>{let n=document.getElementById(e.cardId);n&&n.classList.toggle(`hidden`,e.id!==t.id)}),document.querySelectorAll(`.setup-step-btn`).forEach(e=>{let n=e.getAttribute(`data-setup-step`)===t.id,r=e.querySelector(`.setup-step-num`),i=e.querySelector(`.setup-step-sub`);n?(e.className=`setup-step-btn w-full text-right p-3 rounded-xl border transition flex items-start gap-2.5 bg-civic-900 text-white border-civic-900 shadow-sm`,e.setAttribute(`aria-current`,`step`),r&&(r.className=`setup-step-num w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 bg-white text-civic-900`),i&&(i.className=`setup-step-sub block text-[11px] truncate mt-0.5 text-civic-100`)):(e.className=`setup-step-btn w-full text-right p-3 rounded-xl border transition flex items-start gap-2.5 bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200`,e.removeAttribute(`aria-current`),r&&(r.className=`setup-step-num w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 bg-civic-100 text-civic-900`),i&&(i.className=`setup-step-sub block text-[11px] truncate mt-0.5 text-slate-600`))});let n=document.getElementById(`setupSidebarProgress`);n&&(n.textContent=`${e+1} / ${G.length}`);let r=document.getElementById(`setupStepCounter`);r&&(r.textContent=`صفحة ${e+1} من ${G.length}`);let i=document.getElementById(`setupPrevBtn`);i&&(i.disabled=e===0);let a=document.getElementById(`setupNextBtn`);a&&a.classList.toggle(`hidden`,e===G.length-1);let o=document.getElementById(`setupFinishToTallyBtn`);o&&o.classList.toggle(`hidden`,e!==G.length-1),q()}function mt(){return n(P.ballots,P.candidates)}function ht(){return r(P.ballots,P.candidates)}function gt(){return P.resultApproved?(L(`تم اعتماد النتيجة نهائياً ولا يمكن تعديل الفرز.`,`warning`),!1):P.tallyFinished?(L(`تم إنهاء عملية الفرز؛ لتعديل الفرز اضغط "إعادة فتح الفرز".`,`warning`),!1):!P.tallyPaused||(L(`عملية الفرز متوقفة مؤقتاً؛ اضغط "استئناف عملية الفرز" للمتابعة.`,`warning`),!1)}function _t(e){gt()&&(k.has(e)?(k.delete(e),R(420,.05)):(k.add(e),R(620,.06)),xt())}function vt(){k.clear(),xt()}function yt(){let e=P.settings;if((e.ballotChoicesMode===`exact`?`exact`:`range`)==`exact`){let t=Math.max(1,parseInt(e.exactChoices,10)||1);return t===1?`رقم ثابت: مرشح واحد (1) بالضبط`:`رقم ثابت: ${t} مرشحين بالضبط`}let t=Math.max(0,parseInt(e.minChoices,10)||0),n=Math.max(0,parseInt(e.maxChoices,10)||0);return t>0&&n>0?t===n?t===1?`مرشح واحد (1)`:`${t} مرشحين`:`من ${t} إلى ${n} مرشحين`:t>0?`الحد الأدنى ${t} (بدون حد أقصى)`:n>0?n===1?`الحد الأقصى: مرشح واحد (1)`:`الحد الأقصى: ${n} مرشحين`:``}function bt(e){return i(e,P.settings)}function xt(){let e=k.size,t=bt(e),n=e>0&&!t.valid,r=document.getElementById(`selectedCountBadge`);r&&(r.textContent=t.badgeText);let i=document.getElementById(`overLimitAlert`),a=document.getElementById(`overLimitAlertText`);i&&i.classList.toggle(`hidden`,!n),a&&n&&(a.textContent=`⚠️ ${t.reason} — ستُسجّل الورقة كـ «ورقة باطلة» مع تجميع صوت باطل لكل مرشح من المختارين (${e}).`);let o=document.getElementById(`submitValidBtn`);o&&(o.disabled=e===0,o.classList.toggle(`opacity-50`,e===0),n?(o.className=`py-3.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-black shadow-sm transition flex items-center justify-center gap-2`,o.innerHTML=`<span>⚠️ تسجيل ورقة باطلة (${e})</span><span class="text-[11px] opacity-80">(Enter)</span>`):(o.className=`py-3.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black shadow-sm transition flex items-center justify-center gap-2`+(e===0?` opacity-50`:``),o.innerHTML=`<span>✅ اعتماد صوت صحيح</span><span class="text-[11px] opacity-80">(Enter)</span>`)),document.querySelectorAll(`[data-tally-cand-id]`).forEach(e=>{let t=e.getAttribute(`data-tally-cand-id`),n=k.has(t);e.classList.toggle(`candidate-card-selected`,n);let r=e.querySelector(`.cand-check-indicator`);r&&(r.textContent=n?`✓`:``,r.className=n?`cand-check-indicator w-6 h-6 rounded-lg bg-emerald-700 text-white text-xs font-black flex items-center justify-center shrink-0`:`cand-check-indicator w-6 h-6 rounded-lg border border-slate-300 bg-white text-xs font-black flex items-center justify-center shrink-0`)})}function St(e){if(P.settings.boxMode!==`multiple`)return;let t=P.boxes.find(t=>t.id===e);if(!t||!t.capacity||t.capacity<=0)return;let n=P.ballots.filter(t=>t.boxId===e).length;n>=t.capacity&&L(`اكتمل عدد أوراق "${t.name}" (${n}/${t.capacity}). يمكنك الانتقال للصندوق التالي.`,`warning`)}function J(e){Se=e||``;let t=document.getElementById(`quickUndoBanner`),n=document.getElementById(`quickUndoText`);t&&n&&(Se&&!P.tallyFinished&&!P.resultApproved&&!P.tallyPaused?(n.textContent=Se,t.classList.remove(`hidden`)):t.classList.add(`hidden`))}function Ct(){if(!gt())return;let e=k.size;if(e===0){L(`اختر مرشحاً واحداً على الأقل لاعتماد الصوت الصحيح، أو اختر "ورقة فارغة".`,`warning`);return}let t=bt(e),n=P.settings.boxMode===`multiple`?P.activeBoxId:P.boxes[0]?.id||`box_1`;if(!t.valid){let e=Array.from(k),r=I(`bal`);P.ballots.push({id:r,type:`invalid`,candidateIds:e,invalidReason:t.reason,boxId:n,timestamp:new Date().toISOString()}),k.clear(),F(),A(`BALLOT_ADD`,n,{ballotId:r,ballotType:`invalid`,candidateIds:e,invalidReason:t.reason}),R(260,.12,`sawtooth`),Y(),J(`تم تسجيل الورقة #${P.ballots.length} كـ «ورقة باطلة» (${e.length} اختيار).`),St(n),L(`تم تسجيل الورقة كـ «ورقة باطلة» وإضافة صوت باطل لكل مرشح من المختارين (${e.length}).`,`warning`);return}let r=Array.from(k),i=I(`bal`);P.ballots.push({id:i,type:`valid`,candidateIds:r,boxId:n,timestamp:new Date().toISOString()}),k.clear(),F(),A(`BALLOT_ADD`,n,{ballotId:i,ballotType:`valid`,candidateIds:r}),R(760,.09),Y(),J(`تم اعتماد الورقة #${P.ballots.length} (صوت صحيح — ${r.length} مرشح).`),St(n)}function wt(){if(!gt())return;let e=P.settings.boxMode===`multiple`?P.activeBoxId:P.boxes[0]?.id||`box_1`,t=I(`bal`);P.ballots.push({id:t,type:`blank`,candidateIds:[],boxId:e,timestamp:new Date().toISOString()}),k.clear(),F(),A(`BALLOT_ADD`,e,{ballotId:t,ballotType:`blank`,candidateIds:[]}),R(480,.09),Y(),J(`تم تسجيل الورقة #${P.ballots.length} (ورقة فارغة).`),St(e)}function Tt(){if(!gt())return;let e=P.settings.boxMode===`multiple`?P.activeBoxId:P.boxes[0]?.id||`box_1`,t=Array.from(k),n=t.length>0?bt(t.length):{valid:!0,reason:``},r=I(`bal`),i=n.valid?``:n.reason;P.ballots.push({id:r,type:`invalid`,candidateIds:t,invalidReason:i,boxId:e,timestamp:new Date().toISOString()}),k.clear(),F(),A(`BALLOT_ADD`,e,{ballotId:r,ballotType:`invalid`,candidateIds:t,invalidReason:i}),R(260,.12,`sawtooth`),Y(),J(`تم تسجيل الورقة #${P.ballots.length} (صوت باطل).`),St(e),t.length>0&&L(`تم تسجيل الورقة كـ «ورقة باطلة» وإضافة صوت باطل لكل مرشح من المختارين (${t.length}).`,`warning`)}function Et(){P.tallyFinished||P.resultApproved?L(`عملية الفرز منتهية بالفعل.`,`info`):P.tallyPaused?At():Dt()}function Dt(){let e=document.getElementById(`pauseReasonInput`);e&&(e.value=``);let t=document.getElementById(`pauseTallyModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function Ot(){let e=document.getElementById(`pauseTallyModal`);e&&e.classList.add(`hidden`)}function kt(){let e=document.getElementById(`pauseReasonInput`),t=e?e.value.trim():``;if(!t){L(`يرجى ذكر سبب إيقاف عملية الفرز.`,`warning`),e&&e.focus();return}Array.isArray(P.pauseLogs)||(P.pauseLogs=[]);let n=I(`pause`),r=j(),i=M();P.pauseLogs.push({id:n,reason:t,pausedDate:r,pausedAt:i,pausedIso:new Date().toISOString(),resumedDate:``,resumedAt:``,resumedIso:``}),P.tallyPaused=!0,k.clear(),Ot(),F(),A(`TALLY_PAUSE`,null,{pauseId:n,reason:t,pausedDate:r,pausedAt:i}),Y(),J(``),L(`تم إيقاف عملية الفرز مؤقتاً وتعطيل لوحة التصويت.`,`warning`)}function At(){if(!P.tallyPaused)return;Array.isArray(P.pauseLogs)||(P.pauseLogs=[]);let e=null;for(let t=P.pauseLogs.length-1;t>=0;t--)if(!P.pauseLogs[t].resumedIso){P.pauseLogs[t].resumedDate=j(),P.pauseLogs[t].resumedAt=M(),P.pauseLogs[t].resumedIso=new Date().toISOString(),e=P.pauseLogs[t];break}P.tallyPaused=!1,F(),e&&A(`TALLY_RESUME`,null,{pauseId:e.id,resumedDate:e.resumedDate,resumedAt:e.resumedAt}),Y(),L(`تم استئناف عملية الفرز وتفعيل لوحة التصويت.`,`success`)}function jt(){if(!gt())return;if(P.ballots.length===0){L(`لا توجد أوراق مسجلة للتراجع عنها.`,`info`);return}let e=P.ballots.pop();k.clear(),X(`void_undo`,`↩️ تراجع عن آخر ورقة`,`إلغاء الورقة (${e.id})`),F(),A(`BALLOT_VOID`,e.boxId||null,{targetBallotId:e.id,reason:`undo`}),R(360,.08),Y(),J(``),L(`تم التراجع عن آخر ورقة مسجلة وتوثيق الإجراء في السجل`,`info`)}function Mt(e){if(!gt())return;let t=P.ballots.find(t=>t.id===e);t&&(P.ballots=P.ballots.filter(t=>t.id!==e),X(`void_delete`,`🗑️ حذف ورقة من السجل`,`حذف الورقة (${t.id})`),F(),A(`BALLOT_VOID`,t.boxId||null,{targetBallotId:t.id,reason:`delete`}),Y(),J(``),L(`تم حذف الورقة من السجل وإعادة الحساب وتوثيق الإجراء`,`info`))}function Nt(e){P.activeBoxId=e,F(),Y()}function Pt(){let e=P.boxes.findIndex(e=>e.id===P.activeBoxId);e>=0&&e<P.boxes.length-1?(P.activeBoxId=P.boxes[e+1].id,F(),Y(),L(`تم الانتقال إلى "${P.boxes[e+1].name}"`,`success`)):L(`هذا هو الصندوق الأخير في القائمة.`,`info`)}function Ft(){P.settings.tallyEndAuto!==!1&&(P.settings.tallyEndDate=j(),P.settings.tallyEndTime=M(),F()),Oe(`results`)}function Y(){let t=P.ballots.length,n=P.ballots.filter(e=>e.type===`valid`).length,r=P.ballots.filter(e=>e.type===`blank`).length,i=P.ballots.filter(e=>e.type===`invalid`).length;document.getElementById(`statTotalBallots`).textContent=t,document.getElementById(`statValidBallots`).textContent=n,document.getElementById(`statBlankBallots`).textContent=r,document.getElementById(`statInvalidBallots`).textContent=i,document.getElementById(`navTallyCount`).textContent=t,document.getElementById(`currentBallotNumber`).textContent=t+1;let a=yt();document.getElementById(`tallyRuleHint`).textContent=a?`شرط صحة الورقة: ${a} — وأي اختيار يخالف الشرط يُسجّل كورقة باطلة مع تجميع الأصوات الباطلة لكل مرشح.`:`الاختيار مفتوح لأي عدد من المرشحين في الورقة الواحدة`;let o=document.getElementById(`activeBoxBanner`);if(P.settings.boxMode===`multiple`&&P.boxes.length>0){o.classList.remove(`hidden`),P.boxes.some(e=>e.id===P.activeBoxId)||(P.activeBoxId=P.boxes[0].id);let t=P.boxes.find(e=>e.id===P.activeBoxId)||P.boxes[0],n=P.boxes.findIndex(e=>e.id===t.id),r=P.ballots.filter(e=>e.boxId===t.id).length;document.getElementById(`activeBoxTitle`).textContent=`${t.name} (${n+1} من ${P.boxes.length})`,document.getElementById(`activeBoxProgressText`).textContent=t.capacity>0?`تم فرز ${r} من أصل ${t.capacity} ورقة`:`تم فرز ${r} ورقة في هذا الصندوق`;let i=document.getElementById(`activeBoxSelector`);i.innerHTML=P.boxes.map(n=>{let r=P.ballots.filter(e=>e.boxId===n.id).length;return`<option value="${n.id}" ${n.id===t.id?`selected`:``}>${e(n.name)} (${r}${n.capacity>0?`/`+n.capacity:``})</option>`}).join(``),document.getElementById(`nextBoxBtn`).classList.toggle(`hidden`,n>=P.boxes.length-1);let a=document.getElementById(`activeBoxProgressBarWrap`),s=document.getElementById(`activeBoxProgressBar`);if(t.capacity>0){a.classList.remove(`hidden`);let e=Math.min(100,Math.round(r/t.capacity*100));s.style.width=`${e}%`}else a.classList.add(`hidden`)}else o.classList.add(`hidden`);let s=mt(),c=ht(),l=!!P.settings.hideResultsDuringTally,u=document.getElementById(`tallyCandidatesGrid`),d=P.candidates.length<=9;u.innerHTML=P.candidates.map((t,n)=>{let r=d&&n<9?`<span class="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-black">${n+1}</span>`:`<span></span>`,i=c[t.id]||0,a=l?`<span class="text-[11px] text-slate-400 font-semibold">مخفي</span>`:`<div class="flex items-center gap-1.5 flex-wrap justify-end">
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
          </button>`}).join(``),xt();let f=document.getElementById(`tallyTopCandidatesCard`),p=document.getElementById(`tallyTopCandidatesList`);if(f&&p){if(l)f.classList.add(`hidden`);else{f.classList.remove(`hidden`);let t=P.candidates.map(e=>({...e,votes:s[e.id]||0,invalidVotes:c[e.id]||0})).sort((e,t)=>t.votes-e.votes).slice(0,5);p.innerHTML=t.length===0||n===0?`<p class="text-xs text-slate-400 text-center py-3">لم تُسجل أصوات صحيحة بعد.</p>`:t.map((t,r)=>{let i=n>0?(t.votes/n*100).toFixed(1):`0.0`;return`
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
                </div>`}).join(``)}}let m=!!P.resultApproved,h=!!(P.tallyFinished||m),g=!h&&!!P.tallyPaused,_=h||g,v=Array.isArray(P.pauseLogs)?P.pauseLogs:[],y=Array.isArray(P.workflowLogs)?P.workflowLogs:[],b=document.getElementById(`tallyFinishedBanner`),x=document.getElementById(`tallyPausedBanner`),S=document.getElementById(`tallyBoardArea`),C=document.getElementById(`pauseTallyBtn`),w=document.getElementById(`undoBallotBtn`);if(b&&(b.classList.toggle(`hidden`,!h),h)){let e=document.getElementById(`tallyFinishedTitle`),t=document.getElementById(`tallyFinishedSubtext`),n=document.getElementById(`tallyReopenFromBannerBtn`);e&&(e.textContent=m?`🔒 تم اعتماد النتيجة نهائياً — لوحة الفرز مغلقة تماماً`:`🔒 تم إنهاء عملية الفرز (نتيجة أولية) — لوحة الفرز غير نشطة`),t&&(t.textContent=m?`لا يمكن إعادة فتح الفرز أو تعديل البيانات بعد الاعتماد النهائي.`:`يمكنك معاينة وطباعة النتيجة الأولية من صفحة النتيجة، أو إعادة فتح الفرز مع ذكر السبب.`),n&&n.classList.toggle(`hidden`,m)}if(x&&(x.classList.toggle(`hidden`,!g),g)){let e=v.slice().reverse().find(e=>!e.resumedIso)||v[v.length-1],t=document.getElementById(`tallyPausedReasonText`),n=document.getElementById(`tallyPausedTimeText`);t&&(t.textContent=e?`السبب: ${e.reason}`:``),n&&(n.textContent=e?`وقت الإيقاف: ${e.pausedDate} ${e.pausedAt}`:``)}S&&(_?(S.style.opacity=`0.45`,S.style.pointerEvents=`none`,S.style.filter=`grayscale(45%)`,S.setAttribute(`aria-disabled`,`true`)):(S.style.opacity=``,S.style.pointerEvents=``,S.style.filter=``,S.removeAttribute(`aria-disabled`))),w&&(w.disabled=_,w.style.opacity=_?`0.45`:``,w.style.pointerEvents=_?`none`:``),C&&(C.disabled=h,C.style.opacity=h?`0.45`:``,C.style.pointerEvents=h?`none`:``,g?(C.textContent=`▶️ استئناف عملية الفرز`,C.className=`px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black shadow-sm transition`):(C.textContent=`⏸️ إيقاف عملية الفرز`,C.className=`px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-black shadow-sm transition`)),document.getElementById(`logCountBadge`).textContent=`${t} ورقة`;let ee=document.getElementById(`ballotLogContainer`),te={};P.candidates.forEach(e=>{te[e.id]=e.name});let ne={};P.boxes.forEach(e=>{ne[e.id]=e.name});let T=[];P.ballots.forEach((e,t)=>{T.push({kind:`ballot`,num:t+1,item:e,sortMs:e.timestamp&&Date.parse(e.timestamp)||t})}),v.forEach((e,t)=>{T.push({kind:`pause`,item:e,sortMs:e.pausedIso&&Date.parse(e.pausedIso)||t+.1}),e.resumedIso&&T.push({kind:`resume`,item:e,sortMs:Date.parse(e.resumedIso)||t+.2})}),y.forEach((e,t)=>{T.push({kind:`workflow`,item:e,sortMs:e.iso&&Date.parse(e.iso)||t+.3})}),T.length===0?ee.innerHTML=`<p class="text-xs text-slate-400 text-center py-6">لا توجد أوراق مسجلة بعد.</p>`:(T.sort((e,t)=>t.sortMs-e.sortMs),ee.innerHTML=T.map(t=>{if(t.kind===`workflow`){let n=t.item,r=n.action===`approve`?`bg-emerald-700 text-white`:n.action===`reopen`?`bg-amber-500 text-slate-950`:`bg-civic-900 text-white`;return`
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
            </div>`}let n=t.item,r=t.num,i=``,a=``;if(n.type===`valid`)i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">صحيح</span>`,a=(n.candidateIds||[]).map(t=>e(te[t]||``)).join(`، `);else if(n.type===`blank`)i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">فارغ</span>`,a=`ورقة بيضاء بدون اختيارات`;else{i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800">باطل</span>`;let t=(n.candidateIds||[]).map(t=>e(te[t]||``)).filter(Boolean).join(`، `);a=t?`المختارون (غير صحيح): ${t}`:`صوت غير صحيح`}let o=P.settings.boxMode===`multiple`&&ne[n.boxId]?`<span class="text-[10px] text-slate-400 font-bold">[${e(ne[n.boxId])}]</span>`:``;return`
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
          </div>`}).join(``))}function It(){return o(P)}function Lt(e,t){P.statusOverrides[e]=t,F(),tn()}function Rt(e){return e===`winner`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">🏆 فائز</span>`:e===`runoff`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800">🔄 جولة إعادة</span>`:e===`no_quorum`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-200 text-slate-700">معلق (عدم اكتمال النصاب)</span>`:`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">لم يوفق</span>`}function zt(e){return e===`winner`?`فائز`:e===`runoff`?`جولة إعادة`:e===`no_quorum`?`معلق (عدم اكتمال النصاب)`:`لم يوفق`}function Bt(){let e=P.settings;return{electionDateStr:e.electionDurationMode===`multi`?`من ${e.electionStartDate||`-`} إلى ${e.electionEndDate||`-`}`:`${e.electionStartDate||`-`}`,startStr:`${e.tallyDate||`-`} الساعة ${e.tallyStartTime||`-`}`,endStr:e.tallyEndDate?`${e.tallyEndDate}${e.tallyEndTime?` الساعة `+e.tallyEndTime:``}`:`جاري الفرز`,approvalStr:e.approvalDate?`${e.approvalDate}${e.approvalTime?` الساعة `+e.approvalTime:``}`:``}}function Vt(){let e=j(),t=M();P.settings.resultsTallyEndMode=`now`,P.settings.tallyEndDate=e,P.settings.tallyEndTime=t,F(),tn(),L(`تم ضبط تاريخ وساعة نهاية الفرز على الوقت الحالي (الآن).`,`info`)}function Ht(){let e=P.settings;e.resultsTallyEndMode=`setup`,e.tallyEndDate=e.tallyEndDate||e.tallyDate||e.electionStartDate||j(),e.tallyEndTime=e.tallyEndTime||e.tallyStartTime||M(),F(),tn(),L(`تم استيراد تاريخ وساعة نهاية الفرز من بيانات الصفحة الأولى.`,`info`)}function Ut(){let e=document.getElementById(`resultsTallyEndDate`),t=document.getElementById(`resultsTallyEndTime`);P.settings.resultsTallyEndMode=`manual`,e&&(P.settings.tallyEndDate=e.value),t&&(P.settings.tallyEndTime=t.value),F();let n=Bt(),r=document.getElementById(`resultsMetaSubtitle`);r&&(r.textContent=`تاريخ الانتخابات: ${n.electionDateStr} | بدء الفرز: ${n.startStr} | نهاية الفرز: ${n.endStr}`)}function Wt(){let e=j(),t=M();P.settings.approvalMode=`now`,P.settings.approvalDate=e,P.settings.approvalTime=t,F(),tn(),L(`تم ضبط تاريخ وساعة الاعتماد والإعلان على الوقت الحالي (الآن).`,`info`)}function Gt(){let e=P.settings;e.approvalMode=`setup`,e.approvalDate=e.tallyEndDate||e.tallyDate||e.electionStartDate||j(),e.approvalTime=e.tallyEndTime||e.tallyStartTime||M(),F(),tn(),L(`تم استيراد تاريخ وساعة الاعتماد والإعلان من الصفحة الأولى.`,`info`)}function Kt(){let e=document.getElementById(`resultsApprovalDate`),t=document.getElementById(`resultsApprovalTime`);P.settings.approvalMode=`manual`,e&&(P.settings.approvalDate=e.value),t&&(P.settings.approvalTime=t.value),F()}function X(e,t,n=``){Array.isArray(P.workflowLogs)||(P.workflowLogs=[]),P.workflowLogs.push({id:I(`wf`),action:e,label:t,reason:(n||``).trim(),date:j(),time:M(),iso:new Date().toISOString()})}function qt(){if(P.resultApproved)return;let e=P.settings,t=j(),n=M();if(e.resultsTallyEndMode!==`now`&&e.tallyEndDate&&e.tallyEndTime||(e.tallyEndDate=e.tallyEndDate&&e.resultsTallyEndMode!==`now`?e.tallyEndDate:t,e.tallyEndTime=e.tallyEndTime&&e.resultsTallyEndMode!==`now`?e.tallyEndTime:n),P.tallyPaused&&Array.isArray(P.pauseLogs)){for(let e=P.pauseLogs.length-1;e>=0;e--)if(!P.pauseLogs[e].resumedIso){P.pauseLogs[e].resumedDate=t,P.pauseLogs[e].resumedAt=n,P.pauseLogs[e].resumedIso=new Date().toISOString();break}P.tallyPaused=!1}P.tallyFinished=!0,P.tallyFinishedIso=new Date().toISOString(),X(`finish`,`🏁 إنهاء عملية الفرز (نتيجة أولية)`,`نهاية الفرز: ${e.tallyEndDate} ${e.tallyEndTime}`),F(),A(`TALLY_FINISH`,null,{tallyEndDate:e.tallyEndDate,tallyEndTime:e.tallyEndTime}),z(),L(`تم إنهاء عملية الفرز بنجاح؛ التقرير جاهز للطباعة كنتيجة أولية، ويمكنك الآن اعتماد النتيجة نهائياً أو إعادة فتح الفرز.`,`success`)}function Jt(){if(P.resultApproved){L(`لا يمكن إعادة فتح الفرز بعد اعتماد النتيجة نهائياً.`,`error`);return}let e=document.getElementById(`reopenReasonInput`);e&&(e.value=``);let t=document.getElementById(`reopenTallyModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function Yt(){let e=document.getElementById(`reopenTallyModal`);e&&e.classList.add(`hidden`)}function Xt(){if(P.resultApproved){Yt();return}let e=document.getElementById(`reopenReasonInput`),t=e?e.value.trim():``;t?(P.tallyFinished=!1,X(`reopen`,`🔓 إعادة فتح عملية الفرز`,t),Yt(),F(),A(`TALLY_REOPEN`,null,{reason:t}),Oe(`tally`),L(`تمت إعادة فتح عملية الفرز وتسجيل السبب والوقت في السجل.`,`info`)):(L(`يرجى ذكر سبب إعادة فتح عملية الفرز.`,`warning`),e&&e.focus())}function Zt(){if(!P.tallyFinished){L(`يرجى إنهاء عملية الفرز أولاً قبل الاعتماد النهائي.`,`warning`);return}if(P.resultApproved)return;let e=he(P.boxes,P.ballots,P.reconciliation);if(e.allClear)$(`تأكيد اعتماد النتيجة نهائياً`,`تنبيه هام: بعد اعتماد النتيجة نهائياً لا يمكن إعادة فتح الفرز أو تعديل القرارات أو الملاحظات أو أي بيانات أخرى، وستتحول كافة خانات الإدخال إلى وضع غير نشط (للقراءة فقط). هل أنت متأكد من الاعتماد النهائي؟`,()=>{$t()});else{L(e.blockingReasons[0]||`يرجى استكمال مطابقة العدد الورقي لكل صندوق قبل الاعتماد النهائي.`,`error`);let t=document.getElementById(`reconciliationCard`);t&&t.scrollIntoView&&t.scrollIntoView({behavior:`smooth`,block:`center`})}}async function Qt(){let e=It(),t=P.settings,n=Bt();return f(d({title:t.title||``,status:P.resultApproved?`approved`:`preliminary`,schedule:n,totals:{total:e.totalBallots,valid:e.validBallots,blank:e.blankBallots,invalid:e.invalidBallots},ranked:e.ranked.map(e=>({id:e.id,name:e.name,symbol:e.symbol||``,votes:e.votes,invalidVotes:e.invalidVotes||0,status:e.finalStatus})),decisionType:t.committeeDecisionType||``,decisionNotes:t.committeeDecision||``,committee:P.committeeMembers,observers:P.observers,reconciliation:P.reconciliation||{},pauseLogs:P.pauseLogs||[],workflowLogs:P.workflowLogs||[]}))}async function $t(){let e=P.settings,t=j(),n=M();e.approvalMode!==`now`&&e.approvalDate&&e.approvalTime||(e.approvalDate=e.approvalDate&&e.approvalMode!==`now`?e.approvalDate:t,e.approvalTime=e.approvalTime&&e.approvalMode!==`now`?e.approvalTime:n),P.tallyFinished=!0,P.resultApproved=!0,P.approvedIso=new Date().toISOString();let r=await Qt();P.approvedReportSha256=r,X(`approve`,`✅ اعتماد النتيجة نهائياً`,`${e.committeeDecisionType||`اعتماد النتيجة وإعلانها`} (${e.approvalDate} ${e.approvalTime}) | SHA-256: ${r.slice(0,16)}...`),F(),await A(`RESULT_APPROVE`,null,{decisionType:e.committeeDecisionType||`اعتماد النتيجة وإعلانها`,approvalDate:e.approvalDate,approvalTime:e.approvalTime,reportSha256:r}),z(),L(`تم اعتماد النتيجة نهائياً وتوثيق بصمة SHA-256 في سجل الأحداث؛ المحضر النهائي جاهز للطباعة PDF.`,`success`)}function Z(){let e=!!P.resultApproved,t=je();[`stage-setup`,`stage-results`].forEach(t=>{let n=document.getElementById(t);n&&n.querySelectorAll(`input, select, textarea`).forEach(t=>{t.type!==`file`&&(t.disabled=e,t.style.opacity=e?`0.65`:``,t.style.cursor=e?`not-allowed`:``)})});let n=document.getElementById(`stage-results`);n&&n.querySelectorAll(`button[onclick^="setResults"], button[onclick^="importResults"]`).forEach(t=>{t.disabled=e,t.style.opacity=e?`0.45`:``,t.style.pointerEvents=e?`none`:``});let r=document.getElementById(`stage-setup`);r&&r.querySelectorAll(`button[type="submit"], button[onclick*="add"], button[onclick*="remove"], button[onclick*="delete"], button[onclick*="openBulk"], button[onclick*="openEdit"], button[onclick*="moveCandidate"]`).forEach(t=>{t.disabled=e,t.style.opacity=e?`0.45`:``,t.style.pointerEvents=e?`none`:``});let i=document.getElementById(`votingRulesCard`);if(i){let n=e||t;i.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``});let r=document.getElementById(`loadSampleDataBtn`);r&&(r.disabled=n,r.style.opacity=n?`0.45`:``,r.style.pointerEvents=n?`none`:``,r.style.cursor=n?`not-allowed`:``)}let a=document.getElementById(`votingRulesLockedBadge`);a&&a.classList.toggle(`hidden`,!t);let o=document.getElementById(`candidatesCard`);if(o){let n=e||t;o.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``}),o.querySelectorAll(`button`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.45`:``,e.style.pointerEvents=n?`none`:``,e.style.cursor=n?`not-allowed`:``})}let s=document.getElementById(`candidatesLockedBadge`);s&&s.classList.toggle(`hidden`,!t);let c=document.getElementById(`scheduleCard`);if(c){let n=e||t;c.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``})}let l=document.getElementById(`scheduleLockedBadge`);l&&l.classList.toggle(`hidden`,!t);let u=document.getElementById(`boxesCard`);if(u){let n=e||t;u.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``}),u.querySelectorAll(`button`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.45`:``,e.style.pointerEvents=n?`none`:``,e.style.cursor=n?`not-allowed`:``})}let d=document.getElementById(`boxesLockedBadge`);d&&d.classList.toggle(`hidden`,!t)}function en(){return a(P.boxes,P.ballots,P.candidates)}function tn(){let t=It(),n=P.settings,r=Bt();document.getElementById(`resultsElectionTitle`).textContent=n.title||`النتيجة النهائية للفرز`,document.getElementById(`resultsMetaSubtitle`).textContent=`تاريخ الانتخابات: ${r.electionDateStr} | بدء الفرز: ${r.startStr} | نهاية الفرز: ${r.endStr}`;let i=!!(P.tallyFinished||P.resultApproved),a=!!P.resultApproved,o=document.getElementById(`openPrintPreviewBtn`);o&&(o.disabled=!i,o.style.opacity=i?``:`0.45`,o.style.cursor=i?`pointer`:`not-allowed`,o.title=a?`معاينة وطباعة محضر الفرز النهائي المعتمد (PDF)`:i?`معاينة وطباعة النتيجة الأولية (PDF)`:`اضغط «إنهاء عملية الفرز» أسفل الصفحة لتفعيل المعاينة والطباعة`,o.innerHTML=a?`🖨️ معاينة وطباعة محضر الفرز المعتمد / PDF`:i?`🖨️ معاينة وطباعة النتيجة الأولية / PDF`:`🖨️ معاينة وطباعة محضر الفرز / PDF`);let s=document.getElementById(`resultApprovalStatusBox`),c=document.getElementById(`resultApprovalStatusText`),l=document.getElementById(`resultApprovalStatusBadge`),u=document.getElementById(`finishTallyProcessBtn`),d=document.getElementById(`postFinishActionsBox`);u&&u.classList.toggle(`hidden`,i),d&&d.classList.toggle(`hidden`,!i||a),s&&c&&l&&(a?(s.classList.remove(`hidden`),s.className=`p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2`,c.textContent=`✅ تم اعتماد النتيجة نهائياً (${n.committeeDecisionType||`اعتماد النتيجة وإعلانها`}) بتاريخ ${r.approvalStr||r.endStr} — كافة الخانات مغلقة للقراءة فقط.`,l.textContent=`معتمد نهائياً 🔒`,l.className=`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-700 text-white`):i?(s.classList.remove(`hidden`),s.className=`p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2`,c.textContent=`⏳ تم إنهاء عملية الفرز (${r.endStr}) — التقرير جاهز للطباعة كـ "نتيجة أولية"، ويمكنك الاعتماد النهائي أو إعادة فتح الفرز.`,l.textContent=`نتيجة أولية`,l.className=`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-500 text-slate-950`):s.classList.add(`hidden`));let f=document.getElementById(`quorumAlertBanner`);t.quorumMet?f.classList.add(`hidden`):(f.classList.remove(`hidden`),document.getElementById(`quorumAlertText`).textContent=`إجمالي الحضور الفعلي (${t.totalBallots} ورقة) أقل من الحد الأدنى المطلوب للنصاب القانوني (${t.quorumMin} ورقة). لذلك تم عرض نتائج الفرز دون إعلان فائزين، ويُرجى تدوين قرار اللجنة أدناه.`);let p=document.getElementById(`resultsSummaryGrid`);p.className=t.turnoutPct===null?`grid grid-cols-2 md:grid-cols-4 gap-3`:`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3`,p.innerHTML=`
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
      `;let m=`عدد المقاعد المطلوبة: ${n.winnersCount||1}`;t.requiredMinVotes>0&&(m+=` | الحد الأدنى المطلوب للفوز: ${t.requiredMinVotes} صوت`),document.getElementById(`resultsRuleSummary`).textContent=m;let h=document.getElementById(`resultsTableBody`);h.innerHTML=t.ranked.map((t,n)=>{let r=P.statusOverrides[t.id]||`auto`;return`
          <tr class="${t.finalStatus===`winner`?`bg-emerald-50/60`:t.finalStatus===`runoff`?`bg-amber-50/60`:``}">
            <td class="p-3 font-black text-slate-900">${n+1}</td>
            <td class="p-3 font-extrabold text-slate-900">${e(t.name)}</td>
            <td class="p-3 text-slate-600 font-semibold">${e(t.symbol||`-`)}</td>
            <td class="p-3 font-black text-civic-900 text-base">${t.votes}</td>
            <td class="p-3 font-extrabold ${t.invalidVotes>0?`text-rose-700`:`text-slate-400`}">${t.invalidVotes||0}</td>
            <td class="p-3 font-bold text-slate-700">${t.pctValid}%</td>
            <td class="p-3">${Rt(t.finalStatus)}</td>
            <td class="p-3">
              <select aria-label="تعديل حالة المرشح ${e(t.name)}" onchange="setCandidateStatusOverride('${e(t.id)}', this.value)" class="text-xs font-bold py-1 px-2 rounded-lg">
                <option value="auto" ${r===`auto`?`selected`:``}>تلقائي (${zt(t.autoStatus)})</option>
                <option value="winner" ${r===`winner`?`selected`:``}>فائز</option>
                <option value="runoff" ${r===`runoff`?`selected`:``}>إعادة</option>
                <option value="lost" ${r===`lost`?`selected`:``}>لم يوفق</option>
              </select>
            </td>
          </tr>`}).join(``);let g=document.getElementById(`resultsBoxesSection`),_=document.getElementById(`resultsBoxesGrid`),v=document.getElementById(`resultsBoxesCandidatesWrap`);if(n.boxMode===`multiple`&&P.boxes.length>1){g.classList.remove(`hidden`);let n=en();_.innerHTML=P.boxes.map(t=>{let r=n[t.id];return`
            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="font-black text-sm text-civic-900">${e(t.name)}</div>
              <div class="text-xs text-slate-600">الإجمالي: <strong>${r.totalBallots}</strong> | صحيح: <strong>${r.validBallots}</strong> | فارغ: <strong>${r.blankBallots}</strong> | باطل: <strong>${r.invalidBallots}</strong></div>
            </div>`}).join(``),v&&(P.boxes.length>1&&t.ranked.length>0?(v.classList.remove(`hidden`),v.innerHTML=`
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h4 class="text-sm font-black text-civic-900">نتائج وترتيب المرشحين في كل صندوق على حدة</h4>
                <span class="text-xs text-slate-500">ترتيب مستقل للمرشحين داخل كل صندوق حسب الأصوات الصحيحة (الأصوات غير الصحيحة منفصلة ولا تُحتسب)</span>
              </div>
              <div class="space-y-4">${P.boxes.map(t=>{let r=n[t.id],i=r.ranked.map((t,n)=>`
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
                </div>`}).join(``)}</div>`):(v.classList.add(`hidden`),v.innerHTML=``))}else g.classList.add(`hidden`),v&&(v.classList.add(`hidden`),v.innerHTML=``);let y=document.getElementById(`committeeDecisionTypeSelect`);y&&(y.value=n.committeeDecisionType||`اعتماد النتيجة وإعلانها`),document.getElementById(`committeeDecisionInput`).value=n.committeeDecision||``;let b=document.getElementById(`resultsTallyEndDate`),x=document.getElementById(`resultsTallyEndTime`);b&&(b.value=n.tallyEndDate||j()),x&&(x.value=n.tallyEndTime||M());let S=document.getElementById(`resultsApprovalDate`),C=document.getElementById(`resultsApprovalTime`);S&&(S.value=n.approvalDate||j()),C&&(C.value=n.approvalTime||M());let w=document.getElementById(`resultsCommitteeList`);w.innerHTML=P.committeeMembers.length>0?P.committeeMembers.map(t=>`<div>• <strong>${e(t.name)}</strong> (${e(t.role)})</div>`).join(``):`<span class="text-slate-400">لم تُسجّل بيانات أعضاء اللجنة.</span>`;let ee=document.getElementById(`resultsObserversList`);ee.innerHTML=P.observers.length>0?P.observers.map(t=>`<div>• <strong>${e(t.name)}</strong> — ${e(t.role)}${t.note?` (${e(t.note)})`:``}</div>`).join(``):`<span class="text-slate-400">لم يُسجّل حضور مراقبين أو مرشحين.</span>`,an(),on()}function nn(e,t){if(P.resultApproved)return;P.reconciliation&&typeof P.reconciliation==`object`||(P.reconciliation={});let n=t===``?null:parseInt(t,10),r=n!==null&&Number.isInteger(n)&&n>=0?n:null,i=P.reconciliation[e]||{};P.reconciliation[e]={...i,physicalCount:r,updatedAt:new Date().toISOString()};let a=P.ballots.filter(t=>t.boxId===e).length;F(),A(`RECONCILIATION_SET`,e,{boxId:e,physicalCount:r,recordedCount:a,matched:r!==null&&r===a}),an()}function rn(e){if(P.resultApproved)return;let t=document.getElementById(`recOverrideReason_${e}`),n=t?t.value.trim():``;if(!n){L(`يرجى كتابة سبب التجاوز قبل الحفظ.`,`warning`),t&&t.focus();return}P.reconciliation&&typeof P.reconciliation==`object`||(P.reconciliation={});let r=P.reconciliation[e]||{},i=P.ballots.filter(t=>t.boxId===e).length;P.reconciliation[e]={...r,overrideReason:n,updatedAt:new Date().toISOString()},X(`reconciliation_override`,`⚠️ تجاوز فرق مطابقة الصندوق`,`${e}: ${n}`),F(),A(`RECONCILIATION_OVERRIDE`,e,{boxId:e,physicalCount:r.physicalCount??null,recordedCount:i,reason:n}),an(),L(`تم حفظ مبرر التجاوز وتسجيله في سجل الأحداث.`,`info`)}function an(){let t=document.getElementById(`reconciliationBoxesList`),n=document.getElementById(`reconciliationStatusBadge`);if(!t||!n)return;let r=he(P.boxes,P.ballots,P.reconciliation);r.allClear?(n.className=`px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800`,n.textContent=`المطابقة مكتملة ✓`):(n.className=`px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800`,n.textContent=`تتطلب المطابقة قبل الاعتماد`),t.innerHTML=r.boxes.map(t=>{let n=e(t.boxId),r=`<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">بانتظار الإدخال</span>`;t.status===`matched`?r=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800">مطابق ✓</span>`:t.status===`mismatch_blocked`?r=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-800">فرق: ${t.diff>0?`+`+t.diff:t.diff} (مقفل)</span>`:t.status===`mismatch_overridden`&&(r=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800">فرق مبرر: ${t.diff>0?`+`+t.diff:t.diff}</span>`);let i=t.status===`mismatch_blocked`||t.status===`mismatch_overridden`;return`
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="text-xs sm:text-sm font-extrabold text-slate-900">${e(t.boxName)} <span class="text-xs font-semibold text-slate-600">(المسجل: ${t.recordedCount} ورقة)</span></div>
              ${r}
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <label for="recPhysical_${n}" class="text-xs font-bold text-slate-700">العدد الورقي الفعلي:</label>
              <input type="number" id="recPhysical_${n}" min="0" value="${t.physicalCount===null?t.recordedCount:t.physicalCount}" onchange="updateBoxPhysicalCount('${n}', this.value)" placeholder="أدخل العدد الورقي..." class="w-36 text-xs font-bold" ${P.resultApproved?`disabled`:``}>
              ${t.physicalCount===null&&!P.resultApproved?`<button type="button" onclick="updateBoxPhysicalCount('${n}', document.getElementById('recPhysical_${n}').value)" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold">✓ تأكيد</button>`:``}
            </div>
            ${i?`
              <div class="flex flex-wrap items-center gap-2 pt-1">
                <input type="text" id="recOverrideReason_${n}" aria-label="سبب تجاوز فرق الصندوق" value="${e(t.overrideReason)}" placeholder="اكتب سبب الفرق لتبرير التجاوز..." class="flex-1 min-w-0 text-xs font-semibold" ${P.resultApproved?`disabled`:``}>
                <button type="button" onclick="saveReconciliationOverride('${n}')" class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold" ${P.resultApproved?`disabled`:``}>حفظ التبرير</button>
              </div>
            `:``}
          </div>
        `}).join(``)}function on(){let t=document.getElementById(`mergeSourcesCard`),n=document.getElementById(`mergeSourcesList`),r=document.getElementById(`mergeSourcesBadge`);if(!t||!n||!r)return;let i=P.mergedFromSources;!Array.isArray(i)||i.length===0?t.classList.add(`hidden`):(t.classList.remove(`hidden`),r.textContent=`${i.length} جهاز`,n.innerHTML=i.map((t,n)=>{let r=t.signatureStatus===`signed`?`<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold">موقّع ECDSA ✓</span>`:`<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-extrabold">غير موقّع (unsigned)</span>`,i=t.keyRotated?`<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-extrabold">🔑 مفتاح مُعاد توليده</span>`:``;return`
          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="font-extrabold text-slate-900">جهاز #${n+1}: ${e(t.deviceId)}</span>
              <span class="text-slate-600 mr-2">الصناديق: ${e((t.boxIds||[]).join(`, `))} | الأوراق: ${t.ballotCount}</span>
            </div>
            <div class="flex items-center gap-1.5">${i}${r}</div>
          </div>
        `}).join(``))}async function sn(t=!1){let n=It(),r=P.settings,i=Bt(),a=n.ranked.reduce((e,t)=>e+t.votes,0),o=n.ranked.reduce((e,t)=>e+(t.invalidVotes||0),0),s=P.approvedReportSha256||await Qt(),c=n.ranked.map((t,n)=>{let r=t.finalStatus===`winner`?`background:#ecfdf5;color:#065f46;`:t.finalStatus===`runoff`?`background:#fffbeb;color:#92400e;`:`color:#334155;`,i=(t.invalidVotes||0)>0?`font-weight:800;color:#9f1239;background:#fff1f2;`:`color:#94a3b8;`;return`
        <tr>
          <td style="font-weight:800;">${n+1}</td>
          <td style="text-align:right;font-weight:800;color:#0f172a;">${e(t.name)}</td>
          <td>${e(t.symbol||`-`)}</td>
          <td style="font-weight:900;font-size:14px;color:#102a43;">${t.votes}</td>
          <td style="${i}">${t.invalidVotes||0}</td>
          <td style="font-weight:700;">${t.pctValid}%</td>
          <td style="font-weight:800;${r}">${e(zt(t.finalStatus))}</td>
        </tr>`}).join(``),l=r.boxMode===`multiple`&&P.boxes.length>1?(()=>{let t=en(),r=`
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
              ${P.boxes.map(n=>{let r=t[n.id];return`
                  <tr>
                    <td style="font-weight:700;">${e(n.name)}${Number(n.capacity)>0?` <span style="font-weight:600;color:#475569;font-size:11px;">(السعة: ${Number(n.capacity)})</span>`:``}</td>
                    <td style="font-weight:700;">${r.totalBallots}</td>
                    <td>${r.validBallots}</td>
                    <td>${r.blankBallots}</td>
                    <td>${r.invalidBallots}</td>
                  </tr>`}).join(``)}
            </tbody>
          </table>`;return P.boxes.length<=1||n.ranked.length===0?r:r+P.boxes.map(n=>{let r=t[n.id],i=r.ranked.map((t,n)=>{let r=t.invalidVotes>0?`font-weight:800;color:#9f1239;background:#fff1f2;`:`color:#94a3b8;`;return`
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
            ${(P.committeeMembers.length>0?P.committeeMembers:[{name:``,role:`رئيس لجنة الفرز`},{name:``,role:`عضو لجنة الفرز`},{name:``,role:`عضو لجنة الفرز`}]).map((t,n)=>`
              <tr>
                <td>${n+1}</td>
                <td style="text-align:right;font-weight:700;height:34px;">${e(t.name)}</td>
                <td style="font-weight:700;color:#102a43;">${e(t.role)}</td>
                <td style="height:34px;"></td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `,d=P.observers.length>0?`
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
            ${P.observers.map((t,n)=>`
              <tr>
                <td>${n+1}</td>
                <td style="text-align:right;font-weight:700;">${e(t.name)}</td>
                <td>${e(t.role)}</td>
                <td>${e(t.note||`-`)}</td>
                <td style="height:32px;"></td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `:``,f=Array.isArray(P.pauseLogs)&&P.pauseLogs.length>0?`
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
            ${P.pauseLogs.map((t,n)=>`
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
      `,m=r.committeeDecisionType||`اعتماد النتيجة وإعلانها`,h=r.committeeDecision&&r.committeeDecision.trim()?`<p style="margin:6px 0 0;white-space:pre-line;font-weight:600;">${e(r.committeeDecision.trim())}</p>`:`<p style="margin:6px 0 0;color:#475569;font-weight:600;">لا توجد ملاحظات او قرارات اضافية</p>`,g=`<p style="margin:6px 0 0;font-weight:900;color:#102a43;">القرار: ${e(m)}</p>${h}`,_=[];if(i.electionDateStr&&i.electionDateStr.trim()&&i.electionDateStr!==`غير محدد`&&_.push({label:`تاريخ الانتخابات`,html:`<strong>${e(i.electionDateStr)}</strong>`}),_.push({label:`عدد المرشحين / المقاعد`,html:`<strong>${P.candidates.length}</strong> مرشح — <strong>${r.winnersCount||1}</strong> ${(r.winnersCount||1)===1?`مقعد مطلوب`:`مقاعد مطلوبة`}`}),i.startStr&&i.startStr.trim()&&i.startStr!==`غير محدد`&&_.push({label:`بدء عملية الفرز`,html:`<strong>${e(i.startStr)}</strong>`}),i.endStr&&i.endStr.trim()&&i.endStr!==`غير محدد`&&_.push({label:`نهاية عملية الفرز`,html:`<strong>${e(i.endStr)}</strong>`}),n.quorumEnabled&&n.quorumMin>0&&_.push({label:`الحد الأدنى للنصاب`,html:`<strong>${n.quorumMin}</strong> ورقة / ناخب <span style="font-weight:800;color:${n.quorumMet?`#065f46`:`#9f1239`};">(${n.quorumMet?`مكتمل ✓`:`غير مكتمل ✗`})</span>`}),r.minVotesType&&r.minVotesType!==`none`&&n.requiredMinVotes>0){let t=``;r.minVotesType===`fixed`?t=`<strong>${n.requiredMinVotes}</strong> صوت (رقم ثابت)`:r.minVotesType===`pct_valid`?t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% من الأصوات الصحيحة)`:r.minVotesType===`pct_attendees`?t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% من إجمالي الحضور)`:r.minVotesType===`pct_eligible`&&n.eligible>0&&(t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% ممن لهم حق التصويت)`),t&&_.push({label:`عدد الأصوات اللازمة للفوز`,html:t})}let v=yt();v&&_.push({label:`ضابط الاختيارات بالورقة`,html:`<strong>${e(v)}</strong>`});let y=r.boxMode===`multiple`?`صناديق متعددة (${P.boxes.length} ${P.boxes.length===1?`صندوق`:`صناديق`})`:`صندوق واحد`;_.push({label:`نظام صناديق الاقتراع`,html:`<strong>${e(y)}</strong>`}),n.eligible>0&&_.push({label:`من لهم حق التصويت`,html:`<strong>${n.eligible}</strong> ناخب`}),n.turnoutPct!==null&&_.push({label:`نسبة الحضور (المشاركة)`,html:`<strong>${n.turnoutPct}%</strong> (${n.totalBallots} من ${n.eligible})`});let b=``;for(let e=0;e<_.length;e+=2){let t=_[e],n=_[e+1];b+=n?`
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
              <div class="rh-md5">بصمة SHA-256 للمحضر (${P.resultApproved?`محفوظة عند الاعتماد`:`أولية`}): <code>${s}</code></div>
            </div>
          </td>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="layout-cell">
      <div class="doc-header">
        ${P.resultApproved?`<span class="doc-badge">وثيقة رسمية — محضر فرز وإعلان نتيجة معتمدة</span>`:`<span class="doc-badge" style="background:#d97706;">نتيجة أولية — غير معتمدة نهائياً</span>`}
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
</html>`}async function cn(){if(!P.tallyFinished&&!P.resultApproved){L(`يرجى الضغط على "إنهاء عملية الفرز" أولاً لتفعيل معاينة وطباعة المحضر.`,`warning`);return}let e=await sn(!1),t=document.getElementById(`printPreviewFrame`);if(document.getElementById(`printPreviewModal`).classList.remove(`hidden`),t)try{let n=t.contentWindow.document;n.open(),n.write(e),n.close()}catch{t.srcdoc=e}}function ln(){document.getElementById(`printPreviewModal`).classList.add(`hidden`)}async function un(){let e=document.getElementById(`printPreviewModal`),t=document.getElementById(`printPreviewFrame`);if(e&&!e.classList.contains(`hidden`)&&t&&t.contentWindow)try{t.contentWindow.focus(),t.contentWindow.print();return}catch{}let n=await sn(!1);try{let e=document.getElementById(`hiddenPrintFrame`),t=e.contentWindow.document;t.open(),t.write(n),t.close(),setTimeout(()=>{e.contentWindow.focus(),e.contentWindow.print()},350)}catch{dn()}}async function dn(){let e=await sn(!0),t=new Blob([e],{type:`text/html;charset=utf-8`}),n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=`محضر-فرز-الانتخابات.html`,document.body.appendChild(r),r.click(),document.body.removeChild(r),setTimeout(()=>URL.revokeObjectURL(n),1e3),L(`تم تحميل ملف محضر الفرز؛ افتحه في المتصفح للطباعة أو الحفظ كـ PDF.`,`success`)}function fn(){let e=It(),t=P.settings,n=Bt(),r=[`محضر فرز أصوات: ${t.title||`الانتخابات`}`,`تاريخ الانتخابات: ${n.electionDateStr}`,`بدء الفرز: ${n.startStr} | نهاية الفرز: ${n.endStr}`,`----------------------------------------`,`إجمالي الأوراق المفروزة: ${e.totalBallots}`,`الأصوات الصحيحة: ${e.validBallots}`,`الأوراق الفارغة: ${e.blankBallots}`,`الأصوات الباطلة: ${e.invalidBallots}`,`----------------------------------------`,`نتائج المرشحين:`];e.ranked.forEach((e,t)=>{let n=(e.invalidVotes||0)>0?` | غير صحيح: ${e.invalidVotes}`:``;r.push(`${t+1}. ${e.name}${e.symbol?` (`+e.symbol+`)`:``}: ${e.votes} صوت صحيح (${e.pctValid}%)${n} - [${zt(e.finalStatus)}]`)}),t.committeeDecision&&t.committeeDecision.trim()&&(r.push(`----------------------------------------`),r.push(`قرار اللجنة: ${t.committeeDecision.trim()}`)),r.push(`----------------------------------------`),r.push(`تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me), واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه`);let i=r.join(`
`),a=document.createElement(`textarea`);a.value=i,a.style.position=`fixed`,a.style.opacity=`0`,document.body.appendChild(a),a.select();try{document.execCommand(`copy`),L(`تم نسخ نص المحضر إلى الحافظة بنجاح`,`success`)}catch{L(`تعذر النسخ التلقائي، يمكنك تحديد النص يدوياً.`,`warning`)}document.body.removeChild(a)}function pn(){let e=It(),t=P.settings,n=Bt(),r=e.ranked.reduce((e,t)=>e+t.votes,0),i=e.ranked.reduce((e,t)=>e+(t.invalidVotes||0),0),a=e.totalBallots>0?(e.validBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,o=e.totalBallots>0?(e.blankBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,s=e.totalBallots>0?(e.invalidBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,c=[[`بيانات وضوابط محضر الفرز`,`القيمة`],[`اسم الانتخابات / اللجنة`,t.title||`الانتخابات`],[`تاريخ الانتخابات`,n.electionDateStr],[`موعد بدء الفرز`,n.startStr],[`موعد نهاية الفرز`,n.endStr],[`حالة الفرز والاعتماد`,P.resultApproved?`معتمد نهائياً`:P.tallyFinished?`نتيجة أولية (تم إنهاء الفرز قبل الاعتماد)`:`جاري الفرز`],[`قرار لجنة الفرز`,t.committeeDecisionType||`اعتماد النتيجة وإعلانها`],[`عدد المرشحين`,P.candidates.length],[`عدد المقاعد / الفائزين المطلوبين`,t.winnersCount||1],[`نظام صناديق الاقتراع`,t.boxMode===`multiple`?`صناديق متعددة (${P.boxes.length})`:`صندوق واحد`]];n.approvalStr&&c.splice(6,0,[`تاريخ وساعة الاعتماد والإعلان`,n.approvalStr]);let l=yt();if(l&&c.push([`ضابط الاختيارات بالورقة`,l]),e.quorumEnabled&&e.quorumMin>0&&c.push([`الحد الأدنى للنصاب القانوني`,`${e.quorumMin} (${e.quorumMet?`مكتمل`:`غير مكتمل`})`]),t.minVotesType&&t.minVotesType!==`none`&&e.requiredMinVotes>0){let n=`${e.requiredMinVotes} صوت`;t.minVotesType===`fixed`?n+=` (رقم ثابت)`:t.minVotesType===`pct_valid`?n+=` (${t.minVotesValue||0}% من الأصوات الصحيحة)`:t.minVotesType===`pct_attendees`?n+=` (${t.minVotesValue||0}% من إجمالي الحضور)`:t.minVotesType===`pct_eligible`&&(n+=` (${t.minVotesValue||0}% ممن لهم حق التصويت)`),c.push([`عدد الأصوات اللازمة للفوز`,n])}if(e.eligible>0&&c.push([`إجمالي من لهم حق التصويت`,e.eligible]),e.turnoutPct!==null&&c.push([`نسبة الحضور (المشاركة)`,`${e.turnoutPct}% (${e.totalBallots} من ${e.eligible})`]),c.push([],[`ملخص الأصوات`,`العدد`,`النسبة من الإجمالي`],[`إجمالي الأوراق المفروزة`,e.totalBallots,`100%`],[`الأصوات الصحيحة`,e.validBallots,a],[`الأوراق الفارغة`,e.blankBallots,o],[`الأصوات الباطلة`,e.invalidBallots,s],[],[`الترتيب`,`اسم المرشح`,`الرمز / الرقم`,`الأصوات الصحيحة`,`الأصوات غير الصحيحة`,`النسبة من الصحيحة`,`النتيجة`]),e.ranked.forEach((e,t)=>{c.push([t+1,e.name,e.symbol||`-`,e.votes,e.invalidVotes||0,`${e.pctValid}%`,zt(e.finalStatus)])}),c.push([``,`إجمالي الأصوات الممنوحة للمرشحين`,``,r,i,`100%`,``]),t.boxMode===`multiple`&&P.boxes.length>1){let t=en();c.push([]),c.push([`تفصيل صناديق الاقتراع`,`السعة التقديرية`,`إجمالي الأوراق`,`صحيح`,`فارغ`,`باطل`]),P.boxes.forEach(e=>{let n=t[e.id];c.push([e.name,Number(e.capacity)>0?Number(e.capacity):`-`,n.totalBallots,n.validBallots,n.blankBallots,n.invalidBallots])}),e.ranked.length>0&&P.boxes.forEach(e=>{let n=t[e.id];c.push([]),c.push([`نتائج وترتيب المرشحين في الصندوق`,e.name,`إجمالي الأوراق: ${n.totalBallots}`,`صحيح: ${n.validBallots}`,`فارغ: ${n.blankBallots}`,`باطل: ${n.invalidBallots}`]),c.push([`الترتيب في الصندوق`,`اسم المرشح`,`الرمز / الرقم`,`أصوات صحيحة`,`أصوات غير صحيحة`,`النسبة (من الصحيحة)`]),n.ranked.forEach((e,t)=>{c.push([t+1,e.name,e.symbol||`-`,e.votes,e.invalidVotes,`${e.pctValid}%`])}),c.push([``,`إجمالي الأصوات الممنوحة للمرشحين في الصندوق`,``,n.totalValidVotes,n.totalInvalidVotes,``])})}if(c.push([]),c.push([`أعضاء اللجنة الانتخابية (لجنة الفرز)`]),c.push([`م`,`الاسم`,`الصفة في اللجنة`]),P.committeeMembers.length>0?P.committeeMembers.forEach((e,t)=>c.push([t+1,e.name,e.role])):c.push([`-`,`لم يتم تسجيل أعضاء لجنة الفرز`,`-`]),c.push([]),c.push([`المراقبون والحضور أثناء الفرز (مراقبون / ممثلو مرشحين / مرشحون)`]),c.push([`م`,`الاسم`,`الصفة`,`البيان / التوكيل`]),P.observers.length>0?P.observers.forEach((e,t)=>c.push([t+1,e.name,e.role,e.note||`-`])):c.push([`-`,`لم يتم تسجيل حضور مراقبين أو ممثلين`,`-`,`-`]),c.push([]),c.push([`قرار لجنة الفرز`,t.committeeDecisionType||`اعتماد النتيجة وإعلانها`]),c.push([`ملاحظات لجنة الفرز`,t.committeeDecision&&t.committeeDecision.trim()?t.committeeDecision.trim():`لا توجد ملاحظات او قرارات اضافية`]),Array.isArray(P.pauseLogs)&&P.pauseLogs.length>0&&(c.push([]),c.push([`سجل إيقاف واستئناف عملية الفرز`]),c.push([`م`,`سبب الإيقاف`,`تاريخ ووقت الإيقاف`,`تاريخ ووقت الاستئناف`,`الحالة`]),P.pauseLogs.forEach((e,t)=>{let n=[e.pausedDate,e.pausedAt].filter(Boolean).join(` `)||`-`,r=[e.resumedDate,e.resumedAt].filter(Boolean).join(` `)||`-`,i=e.resumedIso?`تم الاستئناف`:`متوقف حالياً`;c.push([t+1,e.reason||`-`,n,r,i])})),Array.isArray(P.workflowLogs)&&P.workflowLogs.length>0&&(c.push([]),c.push([`سجل مراحل إنهاء وإعادة فتح واعتماد الفرز`]),c.push([`م`,`الإجراء`,`السبب / البيان`,`التاريخ`,`الوقت`,`الطابع الزمني (ISO)`]),P.workflowLogs.forEach((e,t)=>{c.push([t+1,e.label||e.action||`-`,e.reason||`-`,e.date||`-`,e.time||`-`,e.iso||`-`])})),P.ballots.length>0){let e=new Map(P.boxes.map(e=>[e.id,e.name])),n=new Map(P.candidates.map(e=>[e.id,e.name+(e.symbol?` (${e.symbol})`:``)]));c.push([]),c.push([`سجل الأوراق المفروزة التفصيلي`]),c.push([`رقم الورقة`,`الصندوق`,`النوع`,`المرشحون المختارون`,`وقت التسجيل`]),P.ballots.forEach((r,i)=>{let a=r.type===`valid`?`صوت صحيح`:r.type===`blank`?`ورقة فارغة`:`صوت باطل`,o=Array.isArray(r.candidateIds)&&r.candidateIds.length>0?r.candidateIds.map(e=>n.get(e)||e).join(` + `):`-`,s=t.boxMode===`multiple`&&r.boxId?e.get(r.boxId)||r.boxId:`صندوق 1`;c.push([i+1,s,a,o,r.timestamp||`-`])})}let u=c.reduce((e,t)=>Math.max(e,t.length),0),d=Array(u).fill(``);d.push(`تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me), واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه`),c.unshift(d,[]);let f=`﻿`+c.map(e=>e.map(e=>`"${String(e??``).replace(/"/g,`""`)}"`).join(`,`)).join(`\r
`),p=new Blob([f],{type:`text/csv;charset=utf-8;`}),m=URL.createObjectURL(p),h=document.createElement(`a`);h.href=m,h.download=`نتيجة-فرز-${(t.title||`الانتخابات`).replace(/\s+/g,`-`)}.csv`,document.body.appendChild(h),h.click(),document.body.removeChild(h),setTimeout(()=>URL.revokeObjectURL(m),1e3),L(`تم تصدير ملف الإكسل (CSV) بكافة البيانات بنجاح`,`success`)}async function mn(){let e=await x();return e&&e.rotated&&(X(`key_rotated`,`🔑 إعادة توليد مفتاح التوقيع الرقمي`,`تم فقدان المفتاح السابق (${(e.previousThumbprint||``).slice(0,12)}...) وتوليد مفتاح جديد`),F(),await A(`KEY_ROTATED`,null,{previousThumbprint:e.previousThumbprint||``,newThumbprint:e.newThumbprint||``,reason:`indexeddb_key_lost`}),L(`تنبيه: تم فقدان مفتاح التوقيع السابق وإعادة توليد مفتاح جديد؛ يُرجى التحقق عبر المطابقة الورقية.`,`warning`)),e}async function hn(){await xe;let e=await mn(),t=await ae({state:P,deviceId:D,appVersion:Ce(),keyPair:e}),n=JSON.stringify(t,null,2),r=new Blob([n],{type:`application/json;charset=utf-8`}),i=URL.createObjectURL(r),a=document.createElement(`a`);a.href=i,a.download=`farz-export-${D.slice(0,8)}-${j()}.json`,document.body.appendChild(a),a.click(),document.body.removeChild(a),setTimeout(()=>URL.revokeObjectURL(i),1e3),t.signature&&t.signature.status===`signed`?L(`تم تصدير حزمة الجهاز موقّعة رقمياً (ECDSA P-256) بنجاح`,`success`):L(`تم تصدير الحزمة (غير موقّعة رقمياً — unsigned)`,`warning`)}function gn(e,t){P={...N(),...e.mergedState,schemaVersion:2,deviceId:D},k.clear(),De(),F(),z(),e.warnings&&e.warnings.length>0?L(`تم دمج ${t} ملف بنجاح مع تنبيهات: ${e.warnings[0]}`,`warning`):L(`تم دمج ${t} ملف بنجاح والتحقق من التوقيعات وسلاسل الأحداث!`,`success`)}var Q=[],_n=``;function vn(){let e=document.getElementById(`dataSelectedFilesInfo`);e&&(Q.length===0?(e.classList.add(`hidden`),e.textContent=``):(e.classList.remove(`hidden`),e.textContent=`الملفات المختارة (${Q.length}): ${Q.map(e=>e.name).join(`، `)}`))}function yn(e){_n=e,Q=[];let t=document.getElementById(`dataActionModal`),n=document.getElementById(`dataActionModalTitle`),r=document.getElementById(`dataActionModalDesc`),i=document.getElementById(`dataActionMetaInfo`),a=document.getElementById(`dataDropzoneWrap`),o=document.getElementById(`dataDropzoneInput`),s=document.getElementById(`dataDropzoneTitle`),c=document.getElementById(`dataDropzoneHint`),l=document.getElementById(`dataActionPrimaryBtn`);t&&n&&r&&l&&(o&&(o.value=``),vn(),e===`export`?(n.textContent=`📤 تصدير بيانات الجهاز (JSON)`,r.textContent=`يُصدر هذا الخيار ملف JSON يحتوي على الصناديق والأوراق وسجل الأحداث المتسلسل (SHA-256)، ويُوقَّع رقمياً بمفتاح الجهاز (ECDSA P-256) لنقله عبر USB أو الشبكة المحلية إلى جهاز المنسق أو لحفظه كنسخة احتياطية.`,i&&(i.classList.remove(`hidden`),i.textContent=`معرّف الجهاز: ${D.slice(0,8)}... | الصناديق: ${(P.boxes||[]).length} | الأوراق: ${(P.ballots||[]).length} | الأحداث: ${(P.events||[]).length}`),a&&a.classList.add(`hidden`),l.textContent=`📤 تنزيل ملف التصدير`,l.className=`px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-extrabold`,l.onclick=async()=>{bn(),await hn()}):e===`merge`?(n.textContent=`🔀 دمج ملفات الأجهزة (جهاز المنسق)`,r.textContent=`ارفع ملفات التصدير (JSON) القادمة من عدة أجهزة عدّ؛ يتحقق التطبيق من تطابق الإعدادات وسلامة التوقيعات الرقمية وسلاسل الأحداث، ويرفض أي تعارض في أرقام الصناديق قبل حساب النتيجة المجمّعة.`,i&&i.classList.add(`hidden`),a&&a.classList.remove(`hidden`),o&&(o.multiple=!0),s&&(s.textContent=`اسحب ملفات الأجهزة (JSON) وأفلتها هنا، أو اضغط لاختيار عدة ملفات`),c&&(c.textContent=`يمكنك اختيار ملف واحد أو عدة ملفات معاً من أجهزة مختلفة`),l.textContent=`🔀 بدء الدمج والتحقق`,l.className=`px-5 py-2 rounded-xl bg-civic-900 hover:bg-civic-800 text-white text-xs sm:text-sm font-extrabold`,l.onclick=async()=>{if(Q.length===0){L(`يرجى اختيار أو إفلات ملف JSON واحد على الأقل للدمج.`,`warning`);return}let e=[...Q];bn(),await Sn(e)}):e===`restore`&&(n.textContent=`📥 استعادة نسخة احتياطية (إعادة ضبط)`,r.textContent=`يستعيد هذا الخيار نسخة احتياطية كاملة (JSON) من هذا الإصدار أو من الإصدار السابق (v3). تنبيه: ستُستبدل البيانات الحالية على هذا الجهاز بعد خطوة التأكيد.`,i&&i.classList.add(`hidden`),a&&a.classList.remove(`hidden`),o&&(o.multiple=!1),s&&(s.textContent=`اسحب ملف النسخة الاحتياطية (JSON) وأفلته هنا، أو اضغط للاختيار`),c&&(c.textContent=`يتم التحقق من صحة جميع الحقول قبل استبدال البيانات`),l.textContent=`📥 استعادة النسخة`,l.className=`px-5 py-2 rounded-xl bg-civic-900 hover:bg-civic-800 text-white text-xs sm:text-sm font-extrabold`,l.onclick=()=>{if(Q.length===0){L(`يرجى اختيار أو إفلات ملف النسخة الاحتياطية (JSON).`,`warning`);return}let e=Q[0];bn(),Cn(e)}),t.classList.remove(`hidden`))}function bn(){let e=document.getElementById(`dataActionModal`);e&&e.classList.add(`hidden`),Q=[],_n=``}function xn(){let e=document.getElementById(`dataDropzone`),t=document.getElementById(`dataDropzoneInput`);e&&t&&(t.addEventListener(`change`,e=>{Q=Array.from(e.target&&e.target.files||[]),vn()}),e.addEventListener(`dragover`,t=>{t.preventDefault(),e.classList.add(`border-civic-600`,`bg-civic-100`)}),e.addEventListener(`dragleave`,()=>{e.classList.remove(`border-civic-600`,`bg-civic-100`)}),e.addEventListener(`drop`,t=>{t.preventDefault(),e.classList.remove(`border-civic-600`,`bg-civic-100`);let n=Array.from(t.dataTransfer&&t.dataTransfer.files||[]);n.length!==0&&(Q=_n===`restore`?[n[0]]:n,vn())}))}async function Sn(e){let t=e&&e.target,n=t?Array.from(e.target.files||[]):Array.from(e||[]);if(n.length!==0){try{let r=await Promise.all(n.map(async e=>{let t=await e.text();return JSON.parse(t)})),i=await me(r);if(!i.ok&&i.needsConfirmation){$(`تحذير: استبدال تصدير أقدم لنفس الجهاز`,i.errors.join(`
`),async()=>{let e=await me(r,{allowSameDeviceReplace:!0});e.ok?gn(e,n.length):L(e.errors[0]||`فشل دمج الملفات.`,`error`)}),t&&(e.target.value=``);return}if(!i.ok){L(i.errors[0]||`فشل دمج الملفات؛ راجع التفاصيل.`,`error`),$(`فشل دمج ملفات الأجهزة`,i.errors.join(`
`),()=>{}),t&&(e.target.value=``);return}gn(i,n.length)}catch{L(`تعذر قراءة أحد ملفات JSON المختارة للدمج.`,`error`)}t&&(e.target.value=``)}}function Cn(e){let t=e&&e.target,n=t?e.target.files&&e.target.files[0]:e;if(!n)return;let r=new FileReader;r.onload=n=>{try{let r=JSON.parse(n.target.result),i=pe(r);if(!i.valid){L(i.errors[0]||`ملف JSON غير صالح.`,`error`),t&&(e.target.value=``);return}let a=i.format===`legacy`&&r.data&&typeof r.data==`object`?r.data:r;$(`تأكيد استعادة نسخة كاملة (إعادة ضبط)`,`تنبيه: استعادة النسخة ستستبدل كافة البيانات الحالية على هذا الجهاز. إذا كنت تريد دمج صناديق عدة أجهزة، استخدم زر «دمج ملفات الأجهزة». هل تريد المتابعة؟`,()=>{let e=N(),t=Array.isArray(a.boxes)&&a.boxes.length?a.boxes:e.boxes;P={...e,...a,schemaVersion:2,deviceId:D,settings:{...e.settings,...a.settings||{}},boxes:t,activeBoxId:a.activeBoxId&&t.some(e=>e.id===a.activeBoxId)?a.activeBoxId:t[0].id,candidates:Array.isArray(a.candidates)?a.candidates:[],committeeMembers:Array.isArray(a.committeeMembers)?a.committeeMembers:[],observers:Array.isArray(a.observers)?a.observers:[],ballots:Array.isArray(a.ballots)?a.ballots:[],statusOverrides:a.statusOverrides&&typeof a.statusOverrides==`object`?a.statusOverrides:{},tallyPaused:!!a.tallyPaused,pauseLogs:Array.isArray(a.pauseLogs)?a.pauseLogs:[],tallyFinished:!!(a.tallyFinished||a.resultApproved),tallyFinishedIso:a.tallyFinishedIso||``,resultApproved:!!a.resultApproved,approvedIso:a.approvedIso||``,approvedReportSha256:a.approvedReportSha256||``,workflowLogs:Array.isArray(a.workflowLogs)?a.workflowLogs:[],reconciliation:a.reconciliation&&typeof a.reconciliation==`object`?a.reconciliation:{},events:Array.isArray(a.events)?a.events:[],mergedFromSources:Array.isArray(a.mergedFromSources)?a.mergedFromSources:null},k.clear(),De(),F(),z(),L(`تمت استعادة النسخة بنجاح`,`success`)})}catch{L(`تعذر قراءة الملف؛ تأكد أنه ملف JSON صحيح تم تصديره من تطبيق فرز.`,`error`)}t&&(e.target.value=``)},r.readAsText(n)}function $(e,t,n){document.getElementById(`confirmModalTitle`).textContent=e,document.getElementById(`confirmModalMessage`).textContent=t,be=n,document.getElementById(`confirmModal`).classList.remove(`hidden`)}function wn(){document.getElementById(`confirmModal`).classList.add(`hidden`),be=null}document.getElementById(`confirmModalActionBtn`).addEventListener(`click`,()=>{typeof be==`function`&&be(),wn()});function Tn(){$(`تأكيد أول: مسح كافة النتائج والبدء من جديد`,`سيتم مسح جميع النتائج والمرشحين والأصوات وكافة البيانات المخزنة محلياً على جهازك والبدء من جديد. هل تريد المتابعة للخطوة الثانية؟`,()=>{En()})}function En(){let e=document.getElementById(`resetConfirmWordInput`);e&&(e.value=``),kn();let t=document.getElementById(`resetWordConfirmModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function Dn(){let e=document.getElementById(`resetWordConfirmModal`);e&&e.classList.add(`hidden`)}function On(e){let t=String(e||``).trim();return t===`تأكيد`||t===`تاكيد`}function kn(){let e=document.getElementById(`resetConfirmWordInput`),t=document.getElementById(`resetConfirmWordBtn`),n=e?On(e.value):!1;return t&&(t.disabled=!n,t.style.opacity=n?``:`0.45`,t.style.cursor=n?`pointer`:`not-allowed`),n}function An(){if(kn()){Dn();try{localStorage.removeItem(ge)}catch{}k.clear(),P=N(),De(),F(),z(),window.scrollTo({top:0,behavior:`smooth`}),L(`تم مسح كافة البيانات المخزنة محلياً والبدء من جديد`,`info`)}else{L(`يرجى كتابة كلمة (تأكيد) بشكل صحيح لإتمام المسح.`,`warning`);let e=document.getElementById(`resetConfirmWordInput`);e&&e.focus()}}function jn(){let e=document.getElementById(`helpGuideModal`);e&&e.classList.remove(`hidden`)}function Mn(){let e=document.getElementById(`helpGuideModal`);e&&e.classList.add(`hidden`)}function Nn(){let e=document.getElementById(`aboutFarzModal`);e&&e.classList.remove(`hidden`)}function Pn(){let e=document.getElementById(`aboutFarzModal`);e&&e.classList.add(`hidden`)}function Fn(){let e=document.getElementById(`licenseModal`);e&&e.classList.remove(`hidden`)}function In(){let e=document.getElementById(`licenseModal`);e&&e.classList.add(`hidden`)}function Ln(){for(let e of[`bulkModal`,`editCandidateModal`,`printPreviewModal`,`dataActionModal`,`confirmModal`,`pauseTallyModal`,`reopenTallyModal`,`resetWordConfirmModal`,`helpGuideModal`,`aboutFarzModal`,`licenseModal`,`installPwaModal`,`zipPackageModal`]){let t=document.getElementById(e);if(t&&!t.classList.contains(`hidden`))return t}return null}function Rn(){return Ln()!==null}document.addEventListener(`keydown`,e=>{if(e.key===`Tab`){let t=Ln();if(t){let n=Array.from(t.querySelectorAll(`button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])`)).filter(e=>e.offsetParent!==null);if(n.length>0){let t=n[0],r=n[n.length-1];e.shiftKey&&document.activeElement===t?(e.preventDefault(),r.focus()):!e.shiftKey&&document.activeElement===r&&(e.preventDefault(),t.focus())}return}}if(e.key===`Escape`){qe(),Ze(),ln(),bn(),wn(),Ot(),Yt(),Dn(),Mn(),Pn(),In(),Kn(),$n();return}if(e.repeat||Rn()||P.stage!==`tally`)return;let t=e.target&&e.target.tagName?e.target.tagName.toUpperCase():``;if(t!==`INPUT`&&t!==`TEXTAREA`&&t!==`SELECT`){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()===`z`)e.preventDefault(),jt();else if((e.ctrlKey||e.metaKey)&&e.key===`Enter`)e.preventDefault(),$(`الانتقال إلى شاشة النتيجة`,`هل تريد إنهاء الفرز المباشر والانتقال إلى شاشة النتيجة؟`,()=>Ft());else if(!(e.ctrlKey||e.metaKey||e.altKey)&&!(P.tallyPaused||P.tallyFinished||P.resultApproved)){if(e.key===`0`||e.key===`٠`||e.code===`Digit0`||e.code===`Numpad0`)e.preventDefault(),wt();else if(e.key>=`1`&&e.key<=`9`){if(P.candidates.length<=9){let t=parseInt(e.key,10)-1;P.candidates[t]&&(e.preventDefault(),_t(P.candidates[t].id))}}else e.key===`Enter`?(e.preventDefault(),Ct()):(e.key.toLowerCase()===`x`||e.key===`ء`||e.code===`KeyX`)&&(e.preventDefault(),Tt())}}});function zn(e){return new Promise(t=>{try{let n=document.createElement(`canvas`);n.width=e,n.height=e;let r=n.getContext(`2d`);r.fillStyle=`#102a43`,r.fillRect(0,0,e,e),r.fillStyle=`#10b981`,r.font=`bold ${Math.round(e*.42)}px Cairo, sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(`فرز`,e/2,e/2),n.toBlob(e=>t(e),`image/png`)}catch{t(null)}})}async function Bn(){try{if((window.location.protocol===`http:`||window.location.protocol===`https:`)&&window.location.href!==`about:srcdoc`){let e=document.getElementById(`pwaManifestLink`);e&&e.getAttribute(`href`)!==`./manifest.json`&&e.setAttribute(`href`,`./manifest.json`),`serviceWorker`in navigator&&navigator.serviceWorker.register(`./sw.js`,{scope:`./`}).catch(e=>{console.warn(`تعذر تسجيل Service Worker:`,e)});return}let e=document.getElementById(`appleTouchIconLink`),t=document.getElementById(`faviconLink`);e&&(e.href=E),t&&(t.href=E);let n=await new Promise(e=>{let t=new Image;t.onload=()=>e(!0),t.onerror=()=>e(!1),t.src=E}),r=[];if(n)r=[{src:E,sizes:`192x192`,type:`image/jpeg`,purpose:`any`},{src:E,sizes:`512x512`,type:`image/jpeg`,purpose:`any maskable`}];else{let[e,t]=await Promise.all([zn(192),zn(512)]);e&&r.push({src:URL.createObjectURL(e),sizes:`192x192`,type:`image/png`,purpose:`any`}),t&&r.push({src:URL.createObjectURL(t),sizes:`512x512`,type:`image/png`,purpose:`any maskable`})}let i={name:`فرز | تطبيق فرز أصوات الانتخابات الإلكتروني`,short_name:`فرز`,description:`تطبيق الفرز الإلكتروني للأصوات الورقية في الانتخابات واللجان - يعمل بدون إنترنت`,start_url:window.location.href,display:`standalone`,orientation:`any`,dir:`rtl`,lang:`ar`,background_color:`#f8fafc`,theme_color:`#102a43`,icons:r},a=`data:application/manifest+json;charset=utf-8,`+encodeURIComponent(JSON.stringify(i)),o=document.getElementById(`pwaManifestLink`);o&&o.setAttribute(`href`,a)}catch(e){console.warn(`تعذر إعداد ملف تعريف PWA الديناميكي:`,e)}}function Vn(){return window.matchMedia(`(display-mode: standalone)`).matches||window.navigator.standalone===!0}function Hn(){let e=navigator.userAgent||``,t=`desktop`;/iPad|iPhone|iPod/.test(e)||navigator.platform===`MacIntel`&&navigator.maxTouchPoints>1?t=`ios`:/Android/i.test(e)&&(t=`android`);let n={android:document.getElementById(`pwaGuideAndroid`),ios:document.getElementById(`pwaGuideIos`),desktop:document.getElementById(`pwaGuideDesktop`)};Object.entries(n).forEach(([e,n])=>{if(!n)return;let r=n.querySelector(`.device-current-badge`);e===t?(n.classList.add(`border-emerald-500`,`bg-emerald-50`),r&&r.classList.remove(`hidden`)):(n.classList.remove(`border-emerald-500`,`bg-emerald-50`),r&&r.classList.add(`hidden`))})}function Un(){let e=document.getElementById(`pwaConnectionBadge`);e&&(navigator.onLine?(e.className=`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200/80`,e.innerHTML=`<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span><span>جاهز للعمل بدون إنترنت</span>`):(e.className=`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200`,e.innerHTML=`<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span><span>وضع الأوفلاين (محفوظ محلياً)</span>`))}function Wn(){let e=Vn(),t=document.getElementById(`nativeInstallPromptBox`),n=document.getElementById(`alreadyInstalledBox`),r=document.getElementById(`installPwaBtnLabel`),i=document.getElementById(`pwaSwStatusTitle`),a=document.getElementById(`pwaSwStatusSub`),o=document.getElementById(`pwaPromoBanner`);if(n&&n.classList.toggle(`hidden`,!e),t&&t.classList.toggle(`hidden`,e||!O),r&&(r.textContent=e?`مثبّت ✓`:O?`تثبيت التطبيق الآن`:`تثبيت التطبيق`),i&&a&&(e?(i.textContent=`✓ مُثبّت ويعمل`,a.textContent=`وضع التطبيق المستقل`):(i.textContent=`جاهز للتثبيت`,a.textContent=`Standalone PWA`)),o){let t=localStorage.getItem(ve)===`1`;o.classList.toggle(`hidden`,e||t)}}function Gn(){Hn(),Wn();let e=document.getElementById(`installPwaModal`);e&&e.classList.remove(`hidden`)}function Kn(){let e=document.getElementById(`installPwaModal`);e&&e.classList.add(`hidden`);try{localStorage.setItem(_e,`1`)}catch{}}function qn(){let e=document.getElementById(`pwaPromoBanner`);e&&e.classList.add(`hidden`);try{localStorage.setItem(ve,`1`)}catch{}}async function Jn(){if(!O)Gn();else try{O.prompt();let e=await O.userChoice;e&&e.outcome===`accepted`&&(L(`جاري تثبيت تطبيق (فرز) على جهازك...`,`success`),Kn())}catch(e){console.warn(`تعذر تشغيل مطالبة التثبيت:`,e)}finally{O=null,Wn()}}function Yn(){O?Jn():Gn()}window.addEventListener(`beforeinstallprompt`,e=>{e.preventDefault(),O=e,Wn()}),window.addEventListener(`appinstalled`,()=>{O=null,Wn(),Kn(),L(`تم تثبيت تطبيق (فرز) على جهازك بنجاح!`,`success`)}),window.addEventListener(`online`,Un),window.addEventListener(`offline`,Un);function Xn(e){let t=new TextEncoder,n=new Uint32Array(256);for(let e=0;e<256;e++){let t=e;for(let e=0;e<8;e++)t=t&1?0xedb88320^t>>>1:t>>>1;n[e]=t>>>0}function r(e){let t=0xffffffff;for(let r=0;r<e.length;r++)t=n[(t^e[r])&255]^t>>>8;return(t^0xffffffff)>>>0}let i=new Date,a=(i.getHours()&31)<<11|(i.getMinutes()&63)<<5|Math.floor(i.getSeconds()/2)&31,o=(Math.max(1980,i.getFullYear())-1980&127)<<9|(i.getMonth()+1&15)<<5|i.getDate()&31,s=[],c=[],l=0;for(let n of e){let e=t.encode(n.name),i=t.encode(n.content),u=r(i),d=i.length,f=new Uint8Array(30+e.length),p=new DataView(f.buffer);p.setUint32(0,67324752,!0),p.setUint16(4,20,!0),p.setUint16(6,2048,!0),p.setUint16(8,0,!0),p.setUint16(10,a,!0),p.setUint16(12,o,!0),p.setUint32(14,u,!0),p.setUint32(18,d,!0),p.setUint32(22,d,!0),p.setUint16(26,e.length,!0),p.setUint16(28,0,!0),f.set(e,30),s.push(f,i);let m=new Uint8Array(46+e.length),h=new DataView(m.buffer);h.setUint32(0,33639248,!0),h.setUint16(4,20,!0),h.setUint16(6,20,!0),h.setUint16(8,2048,!0),h.setUint16(10,0,!0),h.setUint16(12,a,!0),h.setUint16(14,o,!0),h.setUint32(16,u,!0),h.setUint32(20,d,!0),h.setUint32(24,d,!0),h.setUint16(28,e.length,!0),h.setUint16(30,0,!0),h.setUint16(32,0,!0),h.setUint16(34,0,!0),h.setUint16(36,0,!0),h.setUint32(38,0,!0),h.setUint32(42,l,!0),m.set(e,46),c.push(m),l+=f.length+i.length}let u=c.reduce((e,t)=>e+t.length,0),d=new Uint8Array(22),f=new DataView(d.buffer);return f.setUint32(0,0x6054b50,!0),f.setUint16(4,0,!0),f.setUint16(6,0,!0),f.setUint16(8,e.length,!0),f.setUint16(10,e.length,!0),f.setUint32(12,u,!0),f.setUint32(16,l,!0),f.setUint16(20,0,!0),new Blob([...s,...c,d],{type:`application/zip`})}function Zn(){let e=document.documentElement.cloneNode(!0);[`bulkModal`,`editModal`,`printPreviewModal`,`confirmModal`,`installPwaModal`,`zipPackageModal`].forEach(t=>{let n=e.querySelector(`#`+t);n&&n.classList.add(`hidden`)});let t=e.querySelector(`#pwaManifestLink`);t&&t.setAttribute(`href`,`./manifest.json`);let n=e.querySelector(`#toastContainer`);return n&&(n.innerHTML=``),`<!DOCTYPE html>
`+e.outerHTML}var Qn=[];function $n(){let e=document.getElementById(`zipPackageModal`);e&&e.classList.add(`hidden`)}function er(e){let t=Qn[e];if(!t)return;let n=new Blob([t.content],{type:`text/plain;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=t.shortName,document.body.appendChild(i),i.click(),document.body.removeChild(i),setTimeout(()=>URL.revokeObjectURL(r),1e3),L(`تم تنزيل ${t.shortName}`,`success`)}function tr(e){let t=Qn[e];if(!t)return;let n=document.createElement(`textarea`);n.value=t.content,n.style.position=`fixed`,n.style.opacity=`0`,document.body.appendChild(n),n.select();try{document.execCommand(`copy`),L(`تم نسخ محتوى ${t.shortName} إلى الحافظة`,`success`)}catch{L(`تعذر النسخ التلقائي.`,`warning`)}document.body.removeChild(n)}function nr(e){return new Promise(t=>{let n=new FileReader;n.onloadend=()=>t(n.result||`#`),n.onerror=()=>t(`#`),n.readAsDataURL(e)})}async function rr(){let t=`const CACHE_NAME = 'farz-pwa-v3';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  '${E}'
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
`,n=JSON.stringify({name:`فرز | تطبيق فرز أصوات الانتخابات الإلكتروني`,short_name:`فرز`,description:`تطبيق الفرز الإلكتروني للأصوات الورقية في الانتخابات واللجان - يعمل بدون إنترنت`,start_url:`./index.html`,scope:`./`,display:`standalone`,orientation:`any`,dir:`rtl`,lang:`ar`,background_color:`#f8fafc`,theme_color:`#102a43`,categories:[`utilities`,`productivity`],icons:[{src:E,sizes:`192x192`,type:`image/jpeg`,purpose:`any`},{src:E,sizes:`512x512`,type:`image/jpeg`,purpose:`any maskable`}]},null,2);try{Qn=[{name:`farz-app/index.html`,shortName:`index.html`,desc:`الصفحة الرئيسية والتطبيق الكامل`,content:Zn()},{name:`farz-app/manifest.json`,shortName:`manifest.json`,desc:`ملف تعريف PWA وأيقونة التطبيق`,content:n},{name:`farz-app/sw.js`,shortName:`sw.js`,desc:`ملف العمل بدون إنترنت (Service Worker)`,content:t},{name:`farz-app/README.md`,shortName:`README.md`,desc:`دليل التشغيل والرفع على الاستضافة`,content:`# تطبيق (فرز) — نظام فرز أصوات الانتخابات الإلكتروني (PWA)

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
`}];let r=Xn(Qn),i=URL.createObjectURL(r),a=await nr(r),o=document.getElementById(`directZipBlobLink`),s=document.getElementById(`directZipDataLink`);o&&(i?(o.href=i,o.classList.remove(`hidden`)):(o.removeAttribute(`href`),o.classList.add(`hidden`))),s&&(a?(s.href=a,s.classList.remove(`hidden`)):(s.removeAttribute(`href`),s.classList.add(`hidden`)));let c=document.getElementById(`zipFilesListContainer`);c&&(c.innerHTML=Qn.map((t,n)=>`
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
          `).join(``));let l=document.getElementById(`zipPackageModal`);l&&l.classList.remove(`hidden`);let u=document.createElement(`a`);u.href=i,u.download=`farz-pwa-app.zip`,document.body.appendChild(u),u.click(),document.body.removeChild(u),L(`تم تجهيز حزمة التطبيق المضغوطة (farz-pwa-app.zip)!`,`success`)}catch(e){console.error(`خطأ أثناء إنشاء ملف ZIP:`,e),L(`حدث خطأ أثناء تجهيز الملف المضغوط.`,`error`)}}async function ir(){let e=document.getElementById(`storagePersistBadge`);if(!navigator.storage||typeof navigator.storage.persist!=`function`)e&&(e.textContent=`تخزين محلي (يُنصح بالتصدير)`);else try{let t=await navigator.storage.persisted()||await navigator.storage.persist();e&&(e.textContent=t?`🔒 تخزين محمي`:`⚠️ تخزين مؤقت — صدّر دورياً`)}catch{e&&(e.textContent=`تخزين محلي`)}}async function ar(){if(!Array.isArray(P.events)||P.events.length===0)return;let e=await ne(P.events);if(!e.valid){L(`تحذير أمني: ${e.error}`,`error`);return}let t=T(P.events);t.ballots.length!==P.ballots.length&&(L(`تنبيه: تم اكتشاف اختلاف بين سجل الأحداث وقائمة الأوراق؛ تمت المزامنة من سجل الأحداث.`,`warning`),P.ballots=t.ballots,F(),z())}var or=`farz_legal_consent_v1`;function sr(){try{let e=localStorage.getItem(or);if(!e)return!1;let t=JSON.parse(e);return!!(t&&t.accepted===!0)}catch{return!1}}function cr(){let e=document.getElementById(`consentTermsLicenseCheck`),t=document.getElementById(`consentPrivacyCookiesCheck`),n=document.getElementById(`acceptLegalConsentBtn`);n&&(n.disabled=!(e&&e.checked&&t&&t.checked))}function lr(){let e=document.getElementById(`consentTermsLicenseCheck`),t=document.getElementById(`consentPrivacyCookiesCheck`);if(!(e&&e.checked&&t&&t.checked)){L(`يرجى الموافقة على الشروط والرخصة وسياسات الخصوصية للمتابعة.`,`warning`);return}try{localStorage.setItem(or,JSON.stringify({accepted:!0,version:`2026-12-14`,ts:new Date().toISOString()}))}catch{}let n=document.getElementById(`legalConsentModal`);n&&n.classList.add(`hidden`)}function ur(){window.location.assign(`https://fakhr.me`)}function dr(){if(sr())return;let e=document.getElementById(`legalConsentModal`);e&&(e.classList.remove(`hidden`),cr())}function fr(e){[{id:`privacy`,btnId:`legalTabPrivacy`,panelId:`legalPanelPrivacy`},{id:`terms`,btnId:`legalTabTerms`,panelId:`legalPanelTerms`},{id:`cookies`,btnId:`legalTabCookies`,panelId:`legalPanelCookies`}].forEach(t=>{let n=document.getElementById(t.btnId),r=document.getElementById(t.panelId),i=t.id===e;r&&r.classList.toggle(`hidden`,!i),n&&(n.className=i?`px-3 py-1.5 rounded-xl text-xs font-extrabold transition bg-civic-900 text-white`:`px-3 py-1.5 rounded-xl text-xs font-extrabold transition bg-white text-slate-700 border border-slate-200 hover:bg-slate-100`)})}function pr(e=`privacy`){fr(e);let t=document.getElementById(`legalDocsModal`);t&&t.classList.remove(`hidden`)}function mr(){let e=document.getElementById(`legalDocsModal`);e&&e.classList.add(`hidden`)}window.addEventListener(`DOMContentLoaded`,()=>{De(),Un(),Bn(),Wn(),ir(),xn(),ar().then(()=>mn()),z(),dr()}),Object.assign(window,{acceptLegalConsent:lr,addBox:Ve,addSampleCandidates:Ye,clearCurrentSelection:vt,closeBulkModal:qe,closeAboutModal:Pn,closeConfirmModal:wn,closeDataActionModal:bn,closeEditModal:Ze,closeHelpModal:Mn,closeInstallPwaModal:Kn,closeLegalDocsModal:mr,closeLicenseModal:In,closePauseTallyModal:Ot,closePrintPreviewModal:ln,closeReopenTallyModal:Yt,closeResetWordConfirmModal:Dn,closeZipPackageModal:$n,confirmApproveResults:Zt,confirmPauseTally:kt,confirmReopenTally:Xt,confirmResetAll:Tn,copyReportText:fn,copySinglePackageFile:tr,declineLegalConsent:ur,deleteBallotById:Mt,dismissPwaBanner:qn,downloadFullAppZip:rr,downloadPrintHtml:dn,downloadSinglePackageFile:er,executeResetAll:An,exportBackupJson:hn,exportCsv:pn,finishTallyAndShowResults:Ft,finishTallyProcess:qt,generateQuickBoxes:He,goToNextBox:Pt,handleAddCandidate:Ge,handleAddCommitteeMember:tt,handleAddObserver:ot,handleCoordinatorMergeFiles:Sn,handleObserverCandidateSelectChange:at,handleObserverRoleChange:it,handlePauseResumeClick:Et,handleSmartPwaInstallClick:Yn,importBackupJson:Cn,importResultsApprovalFromSetup:Gt,importResultsTallyEndFromSetup:Ht,moveBox:We,moveCandidate:$e,nextSetupStep:dt,openBulkModal:Ke,openAboutModal:Nn,openDataActionModal:yn,openEditModal:Xe,openHelpModal:jn,openInstallPwaModal:Gn,openLegalDocsModal:pr,openLicenseModal:Fn,openPrintPreviewModal:cn,openReopenTallyModal:Jt,prevSetupStep:ft,printOfficialReportNow:un,recordBlankBallot:wt,recordInvalidBallot:Tt,recordValidBallot:Ct,removeBox:Ue,removeCandidate:et,removeCommitteeMember:nt,removeObserver:st,resumeTally:At,saveBulkCandidates:Je,saveEditCandidate:Qe,saveReconciliationOverride:rn,selectActiveBox:Nt,setBoxMode:Be,setCandidateStatusOverride:Lt,setElectionDurationMode:Le,setResultsApprovalNow:Wt,setResultsTallyEndNow:Vt,setSetupStep:ut,startTallyStage:ke,switchLegalDocTab:fr,switchStage:Oe,toggleCandidateSelection:_t,toggleQuorumSetting:Ne,toggleSound:Ee,toggleTallyEndAuto:ze,triggerNativePwaInstall:Jn,undoLastBallot:jt,updateBallotChoicesMode:lt,updateBoxPhysicalCount:nn,updateLegalConsentButtonState:cr,updateMinVotesType:Fe,updateResultsApprovalManual:Kt,updateResultsTallyEndManual:Ut,updateSetting:Me,validateResetConfirmWord:kn});