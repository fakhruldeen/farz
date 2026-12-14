(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e){return String(e??``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function t(e,t,n){let r={};return(t||[]).forEach(e=>{r[e.id]=0}),(e||[]).forEach(e=>{e.type===n&&Array.isArray(e.candidateIds)&&e.candidateIds.forEach(e=>{r[e]!==void 0&&r[e]++})}),r}function n(e,n){return t(e,n,`valid`)}function r(e,n){return t(e,n,`invalid`)}function i(e,t){let n=t||{};if((n.ballotChoicesMode===`exact`?`exact`:`range`)==`exact`){let t=Math.max(1,parseInt(n.exactChoices,10)||1),r=e===t;return{valid:r,reason:r?``:`عدد المختارين (${e}) لا يطابق العدد الثابت المطلوب (${t}) لاعتبار الصوت صحيحاً`,badgeText:`المختار: ${e} (المطلوب بالضبط: ${t})`}}let r=Math.max(0,parseInt(n.minChoices,10)||0),i=Math.max(0,parseInt(n.maxChoices,10)||0),a=e>0,o=``;e>0&&r>0&&e<r?(a=!1,o=`عدد المختارين (${e}) أقل من الحد الأدنى المطلوب (${r}) لاعتبار الصوت صحيحاً`):e>0&&i>0&&e>i&&(a=!1,o=`عدد المختارين (${e}) تجاوز الحد الأقصى المسموح به (${i}) لاعتبار الصوت صحيحاً`);let s=`المختار: ${e}`;return r>1&&i>0?s=`المختار: ${e} (من ${r} إلى ${i})`:i>0?s=`المختار: ${e} / ${i}`:r>1&&(s=`المختار: ${e} (الحد الأدنى: ${r})`),{valid:a,reason:o,badgeText:s}}function a(e,t,n){let r={};return(e||[]).forEach(e=>{let i={},a={};(n||[]).forEach(e=>{i[e.id]=0,a[e.id]=0});let o=0,s=0,c=0,l=0,u=0,d=(t||[]).filter(t=>t.boxId===e.id);d.forEach(e=>{e.type===`valid`?(c++,(e.candidateIds||[]).forEach(e=>{i[e]!==void 0&&(i[e]++,o++)})):e.type===`blank`?l++:e.type===`invalid`&&(u++,(e.candidateIds||[]).forEach(e=>{a[e]!==void 0&&(a[e]++,s++)}))});let f=(n||[]).map(e=>{let t=i[e.id]||0,n=a[e.id]||0,r=c>0?(t/c*100).toFixed(1):`0.0`;return{...e,votes:t,invalidVotes:n,pctValid:r}}).sort((e,t)=>t.votes-e.votes);r[e.id]={validMap:i,invalidMap:a,ranked:f,totalValidVotes:o,totalInvalidVotes:s,totalBallots:d.length,validBallots:c,blankBallots:l,invalidBallots:u}}),r}function o(e){let t=e.ballots||[],i=e.candidates||[],a=e.settings||{},o=e.statusOverrides||{},s=t.length,c=t.filter(e=>e.type===`valid`).length,l=t.filter(e=>e.type===`blank`).length,u=t.filter(e=>e.type===`invalid`).length,d=parseInt(a.eligibleVoters,10)||0,f=d>0?(s/d*100).toFixed(1):null,p=!!a.quorumEnabled,m=parseInt(a.quorumMinAttendees,10)||0,h=!p||s>=m,g=0;a.minVotesType===`fixed`?g=Math.ceil(parseFloat(a.minVotesValue)||0):a.minVotesType===`pct_attendees`?g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*s):a.minVotesType===`pct_eligible`&&d>0?g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*d):a.minVotesType===`pct_valid`&&(g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*c));let _=n(t,i),v=r(t,i),y=i.map(e=>{let t=_[e.id]||0,n=v[e.id]||0,r=c>0?(t/c*100).toFixed(1):`0.0`;return{...e,votes:t,invalidVotes:n,pctValid:r}}).sort((e,t)=>t.votes-e.votes),b=Math.max(1,parseInt(a.winnersCount,10)||1);return y.forEach((e,t)=>{if(!h)e.autoStatus=`no_quorum`;else if(e.votes===0)e.autoStatus=`lost`;else if(!(g<=0||e.votes>=g))e.autoStatus=t<b?`runoff`:`lost`;else if(t<b){let t=y[b-1]?.votes??0;e.autoStatus=y.length>b&&y[b].votes===t&&e.votes===t?`runoff`:`winner`}else{let t=y[b-1]?.votes??0;e.autoStatus=t>0&&(g<=0||t>=g)&&e.votes===t?`runoff`:`lost`}}),y.forEach(e=>{let t=o[e.id];e.finalStatus=t&&t!==`auto`?t:e.autoStatus}),{totalBallots:s,validBallots:c,blankBallots:l,invalidBallots:u,eligible:d,turnoutPct:f,quorumEnabled:p,quorumMin:m,quorumMet:h,requiredMinVotes:g,ranked:y}}var s=`farz_device_id_v1`,c=`farz_crypto_v1`,l=`keys`,u=`device_signing_keypair`;function d(e){if(typeof e!=`object`||!e)return JSON.stringify(e);if(Array.isArray(e))return`[`+e.map(e=>d(e)).join(`,`)+`]`;let t=Object.keys(e).sort(),n=[];for(let r of t)e[r]!==void 0&&n.push(JSON.stringify(r)+`:`+d(e[r]));return`{`+n.join(`,`)+`}`}async function f(e){let t=new TextEncoder().encode(String(e??``)),n=await crypto.subtle.digest(`SHA-256`,t);return Array.from(new Uint8Array(n)).map(e=>e.toString(16).padStart(2,`0`)).join(``)}async function p(e){return!e||typeof e!=`object`?``:f(d(e.kty===`EC`?{crv:e.crv||``,kty:e.kty,x:e.x||``,y:e.y||``}:e))}function m(e=typeof localStorage<`u`?localStorage:null){if(e){let t=e.getItem(s);if(t&&typeof t==`string`&&t.length>=8)return t}let t=crypto.randomUUID();if(e)try{e.setItem(s,t)}catch{}return t}function h(e,t){return`${e}_${String(t||`local`).replace(/[^a-zA-Z0-9-]/g,``).slice(0,8)||`local`}_${crypto.randomUUID()}`}function g(e){let t=``;for(let n=0;n<e.length;n++)t+=String.fromCharCode(e[n]);return btoa(t)}function _(e){let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n}function v(){return new Promise((e,t)=>{if(typeof indexedDB>`u`){t(Error(`IndexedDB unavailable`));return}let n=indexedDB.open(c,1);n.onupgradeneeded=()=>{let e=n.result;e.objectStoreNames.contains(l)||e.createObjectStore(l)},n.onsuccess=()=>e(n.result),n.onerror=()=>t(n.error||Error(`IndexedDB open failed`))})}function y(e,t){return new Promise((n,r)=>{let i=e.transaction(l,`readonly`).objectStore(l).get(t);i.onsuccess=()=>n(i.result||null),i.onerror=()=>r(i.error)})}function b(e,t,n){return new Promise((r,i)=>{let a=e.transaction(l,`readwrite`).objectStore(l).put(n,t);a.onsuccess=()=>r(),a.onerror=()=>i(a.error)})}var x=`farz_signing_pub_thumbprint_v1`;async function S(e=typeof localStorage<`u`?localStorage:null){if(typeof crypto>`u`||!crypto.subtle||typeof indexedDB>`u`)return null;try{let t=await v(),n=await y(t,u);if(n&&n.privateKey&&n.publicKeyJwk){let t=await f(d(n.publicKeyJwk));if(e&&!e.getItem(x))try{e.setItem(x,t)}catch{}return{...n,rotated:!1,newThumbprint:t}}let r=e&&e.getItem(x)||``,i=await crypto.subtle.generateKey({name:`ECDSA`,namedCurve:`P-256`},!1,[`sign`,`verify`]),a=await crypto.subtle.exportKey(`jwk`,i.publicKey),o=await f(d(a)),s={privateKey:i.privateKey,publicKeyJwk:a};if(await b(t,u,s),e)try{e.setItem(x,o)}catch{}let c=!!(r&&r!==o);return{...s,rotated:c,...c?{previousThumbprint:r}:{},newThumbprint:o}}catch{return null}}async function C(e,t){let n=new TextEncoder().encode(e),r=await crypto.subtle.sign({name:`ECDSA`,hash:{name:`SHA-256`}},t,n);return g(new Uint8Array(r))}async function ee(e,t,n){try{if(!e||!t||!n)return!1;let r=await crypto.subtle.importKey(`jwk`,n,{name:`ECDSA`,namedCurve:`P-256`},!1,[`verify`]),i=new TextEncoder().encode(e),a=_(t);return await crypto.subtle.verify({name:`ECDSA`,hash:{name:`SHA-256`}},r,a,i)}catch{return!1}}var w=`0`.repeat(64);async function T(e){return f(d({seq:e.seq,deviceId:e.deviceId,boxId:e.boxId??null,type:e.type,payload:e.payload??{},ts:e.ts,prevHash:e.prevHash}))}async function E(e,{deviceId:t,boxId:n=null,type:r,payload:i={},ts:a=new Date().toISOString()}){let o=e.length>0?e[e.length-1]:null,s={seq:o?o.seq+1:1,deviceId:t,boxId:n,type:r,payload:i,ts:a,prevHash:o?o.hash:w};return s.hash=await T(s),e.push(s),s}async function D(e){if(!Array.isArray(e))return{valid:!1,error:`سجل الأحداث ليس مصفوفة صالحة`,chainHead:w};if(e.length===0)return{valid:!0,chainHead:w};let t=w;for(let n=0;n<e.length;n++){let r=e[n];if(!r||typeof r!=`object`)return{valid:!1,error:`الحدث رقم ${n+1} غير صالح`,brokenIndex:n,chainHead:t};if(r.seq!==n+1)return{valid:!1,error:`تسلسل الحدث غير متطابق عند الموضع ${n+1}`,brokenIndex:n,chainHead:t};if(r.prevHash!==t)return{valid:!1,error:`انقطاع سلسلة التجزئة عند الحدث ${n+1}`,brokenIndex:n,chainHead:t};let i=await T(r);if(r.hash!==i)return{valid:!1,error:`تعديل غير مصرح به في الحدث رقم ${n+1}`,brokenIndex:n,chainHead:t};t=r.hash}return{valid:!0,chainHead:t}}function te(e){let t=new Map,n=[],r=new Set,i=0,a=0;for(let o of e||[])if(o.type===`BALLOT_ADD`&&o.payload&&o.payload.ballotId){let e={id:o.payload.ballotId,type:o.payload.ballotType,candidateIds:Array.isArray(o.payload.candidateIds)?[...o.payload.candidateIds]:[],...o.payload.invalidReason?{invalidReason:o.payload.invalidReason}:{},boxId:o.boxId||o.payload.boxId||`box_1`,timestamp:o.ts};t.set(e.id,e),n.push(e.id),i++}else o.type===`BALLOT_VOID`&&o.payload&&o.payload.targetBallotId&&t.has(o.payload.targetBallotId)&&!r.has(o.payload.targetBallotId)&&(r.add(o.payload.targetBallotId),a++);let o=[];for(let e of n)r.has(e)||o.push(t.get(e));return{ballots:o,voidedIds:r,totalAdded:i,totalVoided:a}}async function ne(e,t,n={}){let r=e||{},i={title:String(r.title||``).trim(),winnersCount:Math.max(1,parseInt(r.winnersCount,10)||1),ballotChoicesMode:r.ballotChoicesMode===`exact`?`exact`:`range`,minChoices:Math.max(0,parseInt(r.minChoices,10)||0),maxChoices:Math.max(0,parseInt(r.maxChoices,10)||0),exactChoices:Math.max(1,parseInt(r.exactChoices,10)||1),quorumEnabled:!!r.quorumEnabled,quorumMinAttendees:parseInt(r.quorumMinAttendees,10)||0,minVotesType:r.minVotesType||`none`,minVotesValue:parseFloat(r.minVotesValue)||0},a=(t||[]).map(e=>({id:e.id,name:e.name,symbol:e.symbol||``}));return n.includeRegistry===!1?f(d({rules:i,candidates:a})):f(d({rules:i,candidates:a,deviceKeyRegistry:Array.isArray(r.deviceKeyRegistry)?r.deviceKeyRegistry.filter(e=>e&&typeof e.deviceId==`string`&&typeof e.thumbprint==`string`).map(e=>({deviceId:e.deviceId.trim(),thumbprint:e.thumbprint.trim()})).sort((e,t)=>e.deviceId.localeCompare(t.deviceId)):[]}))}async function re({deviceId:e,label:t=``,publicKeyJwk:n}){if(!e||!n||typeof n!=`object`)throw Error(`معرّف الجهاز والمفتاح العام مطلوبان لإنشاء ملف تسجيل الجهاز.`);let r=await p(n);return{enrollmentVersion:1,deviceId:String(e).trim(),label:String(t||``).trim(),thumbprint:r,publicKeyJwk:n,exportedAt:new Date().toISOString()}}function ie(e){return d({schemaVersion:e.schemaVersion,appVersion:e.appVersion,deviceId:e.deviceId,exportedAt:e.exportedAt,boxIds:e.boxIds,settingsFingerprint:e.settingsFingerprint,events:e.events,chainHead:e.chainHead})}async function ae({state:e,deviceId:t,appVersion:n,keyPair:r=null}){let i=Array.isArray(e.events)?e.events:[],a=i.length>0?i[i.length-1].hash:w,o=Array.from(new Set([...(e.boxes||[]).map(e=>e.id),...(e.ballots||[]).map(e=>e.boxId).filter(Boolean)])),s=await ne(e.settings,e.candidates),c=new Date().toISOString(),l={schemaVersion:3,appVersion:n||`dev`,deviceId:t,exportedAt:c,boxIds:o,settingsFingerprint:s,settings:e.settings,boxes:e.boxes||[],candidates:e.candidates||[],committeeMembers:e.committeeMembers||[],observers:e.observers||[],ballots:e.ballots||[],statusOverrides:e.statusOverrides||{},pauseLogs:e.pauseLogs||[],workflowLogs:e.workflowLogs||[],reconciliation:e.reconciliation||{},events:i,chainHead:a,signature:{status:`unsigned`,reason:`لم تتوفر مفاتيح التوقيع الرقمي`}};if(r&&r.privateKey&&r.publicKeyJwk)try{let e=await C(ie(l),r.privateKey);l.signature={status:`signed`,algorithm:`ECDSA-P256-SHA256`,publicKeyJwk:r.publicKeyJwk,value:e}}catch(e){l.signature={status:`unsigned`,reason:e&&e.message?e.message:`تعذر توقيع الحزمة`}}return l}var oe=/^[a-zA-Z0-9_-]{1,128}$/,se=/^[0-9a-f]{64}$/,ce=new Set([`valid`,`blank`,`invalid`]),le=new Set([`none`,`fixed`,`pct_attendees`,`pct_eligible`,`pct_valid`]),ue=new Set([`BALLOT_ADD`,`BALLOT_VOID`,`TALLY_PAUSE`,`TALLY_RESUME`,`TALLY_FINISH`,`TALLY_REOPEN`,`RESULT_APPROVE`,`RECONCILIATION_SET`,`RECONCILIATION_OVERRIDE`,`KEY_ROTATED`,`UNSIGNED_EXPORT_OVERRIDE`,`SCHEMA_V2_OVERRIDE`]);function de(e){return typeof e==`string`&&oe.test(e)}function fe(e){let t=[];if(!e||typeof e!=`object`||Array.isArray(e))return t.push(`إعدادات الانتخابات مفقودة أو غير صالحة.`),t;if(e.winnersCount!==void 0){let n=Number(e.winnersCount);(!Number.isInteger(n)||n<1)&&t.push(`عدد الناجحين المطلوب يجب أن يكون عدداً صحيحاً موجباً.`)}e.ballotChoicesMode!==void 0&&e.ballotChoicesMode!==`range`&&e.ballotChoicesMode!==`exact`&&t.push(`نمط اختيارات الورقة غير صالح.`),e.minVotesType!==void 0&&!le.has(e.minVotesType)&&t.push(`نوع الحد الأدنى للأصوات غير صالح.`);for(let n of[`eligibleVoters`,`minChoices`,`maxChoices`,`exactChoices`,`quorumMinAttendees`])if(e[n]!==void 0&&e[n]!==``){let r=Number(e[n]);(!Number.isFinite(r)||r<0)&&t.push(`قيمة الإعداد (${n}) يجب أن تكون رقماً غير سالب.`)}return t}function pe(e){let t=[];if(!e||typeof e!=`object`||Array.isArray(e))return{valid:!1,errors:[`الملف المستورد لا يحتوي على كائن JSON صالح.`],format:`invalid`};let n=e.schemaVersion===2||e.schemaVersion===3,r=!n&&e.data&&typeof e.data==`object`?e.data:e,i=n?`v${e.schemaVersion}`:`legacy`;if(n){if((typeof r.deviceId!=`string`||r.deviceId.trim().length<4)&&t.push(`معرّف الجهاز (deviceId) مفقود أو غير صالح.`),!Array.isArray(r.boxIds)||r.boxIds.length===0)t.push(`قائمة معرفات الصناديق (boxIds) مفقودة أو فارغة.`);else for(let e of r.boxIds)de(e)||t.push(`معرّف الصندوق (${String(e)}) غير صالح.`);typeof r.settingsFingerprint==`string`&&se.test(r.settingsFingerprint)||t.push(`بصمة الإعدادات (settingsFingerprint) مفقودة أو غير صالحة.`),typeof r.chainHead==`string`&&se.test(r.chainHead)||t.push(`رأس سلسلة الأحداث (chainHead) مفقود أو غير صالح.`)}(r.settings!==void 0||n)&&t.push(...fe(r.settings));let a=new Set;Array.isArray(r.candidates)?r.candidates.forEach((e,n)=>{!e||typeof e!=`object`?t.push(`بيانات المرشح رقم ${n+1} غير صالحة.`):(de(e.id)?a.has(e.id)?t.push(`معرّف المرشح (${e.id}) مكرر.`):a.add(e.id):t.push(`معرّف المرشح رقم ${n+1} غير صالح.`),typeof e.name==`string`&&e.name.trim()||t.push(`اسم المرشح رقم ${n+1} مفقود.`))}):t.push(`قائمة المرشحين غير صالحة أو مفقودة.`);let o=new Set;return r.boxes!==void 0&&(Array.isArray(r.boxes)?r.boxes.forEach((e,n)=>{!e||typeof e!=`object`?t.push(`بيانات الصندوق رقم ${n+1} غير صالحة.`):(de(e.id)?o.has(e.id)?t.push(`معرّف الصندوق (${e.id}) مكرر.`):o.add(e.id):t.push(`معرّف الصندوق رقم ${n+1} غير صالح.`),typeof e.name==`string`&&e.name.trim()||t.push(`اسم الصندوق رقم ${n+1} مفقود.`))}):t.push(`قائمة الصناديق غير صالحة.`)),o.size===0&&!n&&o.add(`box_1`),r.ballots!==void 0&&(Array.isArray(r.ballots)?r.ballots.forEach((e,n)=>{if(!e||typeof e!=`object`)t.push(`الورقة رقم ${n+1} غير صالحة.`);else{if(de(e.id)||t.push(`معرّف الورقة رقم ${n+1} غير صالح.`),ce.has(e.type)||t.push(`نوع الورقة رقم ${n+1} غير صالح.`),!Array.isArray(e.candidateIds))t.push(`قائمة اختيارات المرشحين في الورقة رقم ${n+1} غير صالحة.`);else for(let r of e.candidateIds)if(typeof r!=`string`||!a.has(r)){t.push(`الورقة رقم ${n+1} تشير إلى معرّف مرشح غير موجود (${String(r)}).`);break}e.boxId===void 0||typeof e.boxId==`string`&&o.has(e.boxId)||t.push(`الورقة رقم ${n+1} تشير إلى صندوق غير موجود (${String(e.boxId)}).`)}}):t.push(`قائمة الأوراق (ballots) غير صالحة.`)),n&&(Array.isArray(r.events)?r.events.forEach((e,n)=>{if(!e||typeof e!=`object`)t.push(`الحدث رقم ${n+1} غير صالح.`);else if((!Number.isInteger(e.seq)||e.seq<1)&&t.push(`رقم تسلسل الحدث (${n+1}) غير صالح.`),ue.has(e.type)||t.push(`نوع الحدث (${String(e.type)}) غير معروف.`),typeof e.prevHash==`string`&&se.test(e.prevHash)||t.push(`تجزئة الحدث السابق للحدث رقم ${n+1} غير صالحة.`),typeof e.hash==`string`&&se.test(e.hash)||t.push(`تجزئة الحدث رقم ${n+1} غير صالحة.`),e.boxId!==null&&e.boxId!==void 0&&!o.has(e.boxId)&&t.push(`الحدث رقم ${n+1} يشير إلى صندوق غير موجود (${String(e.boxId)}).`),e.type===`BALLOT_ADD`&&e.payload&&Array.isArray(e.payload.candidateIds)){for(let r of e.payload.candidateIds)if(!a.has(r)){t.push(`حدث إضافة ورقة رقم ${n+1} يشير إلى مرشح غير موجود (${String(r)}).`);break}}}):t.push(`سجل الأحداث (events) مفقود في حزمة الإصدار الثاني.`)),{valid:t.length===0,errors:t,format:i}}async function me(e,t={}){let n=[],r=[],i=[];if(!Array.isArray(e)||e.length===0)return{ok:!1,errors:[`يرجى اختيار ملف واحد على الأقل للدمج.`],warnings:r};let a=null,s=null,c=[],l=Array.isArray(t.deviceKeyRegistry)?t.deviceKeyRegistry:[],u=new Map(l.filter(e=>e&&typeof e.deviceId==`string`&&typeof e.thumbprint==`string`).map(e=>[e.deviceId.trim(),e]));for(let i=0;i<e.length;i++){let o=e[i],l=`ملف #${i+1}`;if(!o||typeof o!=`object`){n.push(`${l}: حزمة غير صالحة.`);continue}let d=o.schemaVersion===3,f=o.schemaVersion===2;if(!d&&!f){n.push(`${l}: إصدار المخطط غير مدعوم للدمج (المطلوب schemaVersion=3).`);continue}let m=``;if(f){if(m=t.schemaV2Override&&typeof t.schemaV2Override.reason==`string`?t.schemaV2Override.reason.trim():``,!m){n.push(`${l}: حزمة قديمة (schemaVersion=2) بدون سجل مفاتيح موثوقة؛ تُرفض افتراضياً إلا بتجاوز صريح ومسبب من المنسق.`);continue}r.push(`${l}: تم قبول حزمة قديمة (schemaVersion=2) بتجاوز صريح من المنسق (${m}).`)}let h=pe(o);if(!h.valid){n.push(`${l}: ${h.errors[0]}`);continue}let g=await ne(o.settings,o.candidates,{includeRegistry:d});if(g!==o.settingsFingerprint){n.push(`${l}: بصمة الإعدادات لا تطابق الإعدادات والمرشحين داخل الملف.`);continue}if(a===null)a=g;else if(g!==a){n.push(`${l}: اختلاف ضوابط التصويت أو قائمة المرشحين عن الملفات الأخرى (settingsFingerprint mismatch).`);continue}s===null?s=o.appVersion||`unknown`:(o.appVersion||`unknown`)!==s&&r.push(`${l}: إصدار التطبيق (${o.appVersion||`unknown`}) يختلف عن الملف الأول (${s}).`);let _=new Set(o.boxIds),v=!1;for(let e of o.events||[])if(e&&e.boxId!==null&&e.boxId!==void 0&&e.boxId!==``&&!_.has(e.boxId)){n.push(`${l}: الحدث #${e.seq} (${e.type}) يشير إلى صندوق (${e.boxId}) خارج قائمة boxIds المصرح بها للملف.`),v=!0;break}if(v)continue;let y=await D(o.events);if(!y.valid){n.push(`${l}: فشل التحقق من سلسلة الأحداث (${y.error}).`);continue}if(y.chainHead!==o.chainHead){n.push(`${l}: رأس سلسلة الأحداث (chainHead) لا يطابق نهاية السجل.`);continue}let b=o.signature;if(!b||typeof b!=`object`){n.push(`${l}: بيانات التوقيع مفقودة.`);continue}let x=``;if(b.status===`signed`){let e=await p(b.publicKeyJwk),t=b.publicKeyJwk;if(d){let r=u.get(o.deviceId);if(!r){n.push(`${l}: الجهاز (${o.deviceId}) غير مسجل في سجل المفاتيح الموثوقة للجنة.`);continue}if(!e||r.thumbprint!==e){n.push(`${l}: بصمة المفتاح العام للجهاز (${o.deviceId}) لا تطابق المفتاح المسجل في سجل الثقة.`);continue}t=r.publicKeyJwk||b.publicKeyJwk}if(!await ee(ie(o),b.value,t)){n.push(`${l}: التوقيع الرقمي للملف غير صالح أو تم التلاعب بالبيانات.`);continue}}else if(b.status===`unsigned`){let e=t.unsignedOverrides&&t.unsignedOverrides[o.deviceId];if(x=e&&typeof e.reason==`string`?e.reason.trim():``,!x){n.push(`${l} (جهاز ${o.deviceId}): الملف غير موقّع رقمياً؛ يُرفض الدمج إلا بتجاوز صريح ومسبب من المنسق.`);continue}r.push(`${l} (جهاز ${o.deviceId}): تم قبول ملف غير موقّع بتجاوز صريح من المنسق (${x}).`)}else{n.push(`${l}: حالة توقيع غير معروفة.`);continue}c.push({pkg:o,fileLabel:l,unsignedOverrideReason:x,schemaV2OverrideReason:m})}if(n.length>0)return{ok:!1,errors:n,warnings:r};let d=new Map;for(let e of c){let n=e.pkg.deviceId;if(!d.has(n)){d.set(n,e);continue}let a=d.get(n),o=Date.parse(a.pkg.exportedAt||``)||0,s=Date.parse(e.pkg.exportedAt||``)||0,c=s>o||s===o&&e.pkg.events.length>=a.pkg.events.length,l=c?e:a,u=c?a:e;i.push({deviceId:n,boxIds:[...l.pkg.boxIds],olderExportedAt:u.pkg.exportedAt||``,newerExportedAt:l.pkg.exportedAt||``}),t.allowSameDeviceReplace&&(d.set(n,l),r.push(`تم استبدال التصدير الأقدم للجهاز (${n}) بالتصدير الأحدث (${l.pkg.exportedAt||``}).`))}if(i.length>0&&!t.allowSameDeviceReplace)return{ok:!1,needsConfirmation:!0,sameDeviceConflicts:i,errors:[`تم اكتشاف أكثر من ملف تصدير لنفس الجهاز (${i.map(e=>e.deviceId).join(`, `)}) لنفس الصندوق. هل تريد استبدال التصدير الأقدم بالتصدير الأحدث؟`],warnings:r};let f=new Map,m=[],h=[],g=[],_=[],v=[],y=[],b={},x={},S={},C=[],w=new Set,T=new Set;for(let{pkg:e,fileLabel:t,unsignedOverrideReason:i,schemaV2OverrideReason:a}of d.values()){let o=new Map((e.boxes||[]).map(e=>[e.id,e])),s=!1;for(let r of e.boxIds)if(f.has(r)){let i=f.get(r),a=o.get(r)?.name||r;n.push(`تعارض صناديق: الصندوق "${a}" (${r}) موجود في ملف الجهاز (${i.deviceId}) وفي ${t} (${e.deviceId}).`),s=!0}if(s)continue;for(let t of e.boxIds){let n=o.get(t);n&&(f.set(t,{deviceId:e.deviceId,boxName:n.name}),m.push(n))}let c=new Set(e.boxIds),l=te(e.events),u=l.ballots.find(e=>!c.has(e.boxId));if(u){n.push(`${t}: ورقة اقتراع مشتقة تشير إلى صندوق (${u.boxId}) خارج قائمة boxIds للملف.`);continue}h.push(...l.ballots);for(let t of e.committeeMembers||[])t&&t.id&&!w.has(t.id)&&(w.add(t.id),g.push(t));for(let t of e.observers||[])t&&t.id&&!T.has(t.id)&&(T.add(t.id),_.push(t));if(Array.isArray(e.pauseLogs)&&v.push(...e.pauseLogs),Array.isArray(e.workflowLogs)&&y.push(...e.workflowLogs),e.reconciliation&&typeof e.reconciliation==`object`)for(let t of e.boxIds){let n=e.reconciliation[t];n&&typeof n==`object`&&typeof n.physicalCount==`number`&&(x[t]={deviceId:e.deviceId,physicalCount:n.physicalCount,overrideReason:typeof n.overrideReason==`string`?n.overrideReason:``})}e.statusOverrides&&typeof e.statusOverrides==`object`&&Object.assign(S,e.statusOverrides);let d=(e.events||[]).some(e=>e.type===`KEY_ROTATED`);d&&r.push(`جهاز (${e.deviceId}): تم رصد إعادة توليد مفتاح التوقيع الرقمي (KEY_ROTATED) — يُرجى مراجعة المطابقة الورقية.`),C.push({deviceId:e.deviceId,boxIds:[...e.boxIds],chainHead:e.chainHead,signatureStatus:e.signature.status,unsignedOverrideReason:i||``,schemaV2OverrideReason:a||``,keyRotated:d,appVersion:e.appVersion||`unknown`,exportedAt:e.exportedAt,eventCount:e.events.length,ballotCount:l.ballots.length})}if(n.length>0)return{ok:!1,errors:n,warnings:r};let E=e[0],re={stage:`results`,soundEnabled:!0,settings:{...E.settings,boxMode:m.length>1?`multiple`:E.settings?.boxMode||`single`},boxes:m,activeBoxId:m[0]?.id||`box_1`,candidates:E.candidates,committeeMembers:g,observers:_,ballots:h,statusOverrides:S,tallyPaused:!1,pauseLogs:v,tallyFinished:!0,tallyFinishedIso:new Date().toISOString(),resultApproved:!1,approvedIso:``,workflowLogs:y,reconciliation:b,deviceReportedReconciliation:x,events:[],mergedFromSources:C,mergedSettingsFingerprint:a};return{ok:!0,errors:[],warnings:r,mergedState:re,results:o(re),sources:C}}function he(e,t,n={}){let r=Array.isArray(e)?e:[],i=Array.isArray(t)?t:[],a=n&&typeof n==`object`?n:{},o=[],s=[];for(let e of r){let t=i.filter(t=>t.boxId===e.id).length,n=a[e.id]||{},r=typeof n.physicalCount==`number`&&Number.isInteger(n.physicalCount)&&n.physicalCount>=0,c=r?n.physicalCount:null,l=r?t-c:null,u=typeof n.overrideReason==`string`?n.overrideReason.trim():``,d=`missing`;r?l===0?d=`matched`:u.length>0?d=`mismatch_overridden`:(d=`mismatch_blocked`,s.push(`يوجد فرق في "${e.name}": المسجل (${t}) مقابل الورقي (${c}). يلزم كتابة سبب التجاوز قبل الاعتماد.`)):(d=`missing`,s.push(`لم يتم إدخال عدد الأوراق الورقية الفعلي للصندوق "${e.name}".`)),o.push({boxId:e.id,boxName:e.name,recordedCount:t,physicalCount:c,diff:l,status:d,overrideReason:u})}return{allClear:s.length===0,boxes:o,blockingReasons:s}}var ge=`farz_election_app_v3`,_e=`farz_pwa_modal_seen_v1`,ve=`farz_pwa_banner_dismissed_v1`,O=`./icon-192.png`,k=m(),ye=25,A=null,be=null,j=new Set,xe=Promise.resolve(),Se=``;function Ce(){let e=document.querySelector(`meta[name="farz-app-version"]`),t=e?e.getAttribute(`content`):``;return t&&t!==`__FARZ_APP_VERSION__`?t:`dev`}function M(e,t,n){return xe=xe.then(async()=>{Array.isArray(I.events)||(I.events=[]),await E(I.events,{deviceId:k,boxId:t??null,type:e,payload:n}),L(),I.events.length>0&&I.events.length%ye===0&&z(`تم تسجيل ${I.events.length} حدثاً — يُنصح بتصدير نسخة احتياطية JSON الآن.`,`info`)}).catch(e=>{console.error(`فشل تسجيل الحدث في سجل التدقيق:`,e),z(`تعذر تحديث سجل التدقيق التشفيري!`,`error`)})}function N(){let e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`}function P(){let e=new Date;return`${String(e.getHours()).padStart(2,`0`)}:${String(e.getMinutes()).padStart(2,`0`)}`}function F(){let e=N();return{schemaVersion:2,deviceId:k,stage:`setup`,soundEnabled:!0,settings:{title:`فرز أصوات الانتخابات`,eligibleVoters:0,winnersCount:1,ballotChoicesMode:`range`,minChoices:1,maxChoices:1,exactChoices:1,hideResultsDuringTally:!1,quorumEnabled:!1,quorumMinAttendees:50,minVotesType:`none`,minVotesValue:0,electionDurationMode:`single`,electionStartDate:e,electionEndDate:e,tallyDate:e,tallyStartTime:P(),tallyEndAuto:!0,tallyEndDate:e,tallyEndTime:``,boxMode:`single`,deviceKeyRegistry:[],committeeDecisionType:`اعتماد النتيجة وإعلانها`,committeeDecision:``,resultsTallyEndMode:`now`,approvalMode:`now`,approvalDate:``,approvalTime:``},boxes:[{id:`box_1`,name:`صندوق 1`,capacity:0}],activeBoxId:`box_1`,candidates:[],committeeMembers:[],observers:[],ballots:[],statusOverrides:{},tallyPaused:!1,pauseLogs:[],tallyFinished:!1,tallyFinishedIso:``,resultApproved:!1,approvedIso:``,approvedReportSha256:``,workflowLogs:[],reconciliation:{},events:[],mergedFromSources:null}}var I=we();function we(){try{let e=localStorage.getItem(ge);if(!e)return F();let t=JSON.parse(e);if(!t.schemaVersion)try{let t=`${ge}_backup_${Date.now()}`;localStorage.getItem(`${ge}_migrated_v2`)||(localStorage.setItem(t,e),localStorage.setItem(`${ge}_migrated_v2`,`1`))}catch{}let n=F();return{...n,...t,schemaVersion:2,deviceId:t.deviceId||k,settings:{...n.settings,...t.settings||{}},boxes:Array.isArray(t.boxes)&&t.boxes.length?t.boxes:n.boxes,candidates:Array.isArray(t.candidates)?t.candidates:[],committeeMembers:Array.isArray(t.committeeMembers)?t.committeeMembers:[],observers:Array.isArray(t.observers)?t.observers:[],ballots:Array.isArray(t.ballots)?t.ballots:[],statusOverrides:t.statusOverrides||{},tallyPaused:!!t.tallyPaused,pauseLogs:Array.isArray(t.pauseLogs)?t.pauseLogs:[],tallyFinished:!!(t.tallyFinished||t.resultApproved),tallyFinishedIso:t.tallyFinishedIso||``,resultApproved:!!t.resultApproved,approvedIso:t.approvedIso||``,approvedReportSha256:t.approvedReportSha256||``,workflowLogs:Array.isArray(t.workflowLogs)?t.workflowLogs:[],reconciliation:t.reconciliation&&typeof t.reconciliation==`object`?t.reconciliation:{},events:Array.isArray(t.events)?t.events:[],mergedFromSources:Array.isArray(t.mergedFromSources)?t.mergedFromSources:null}}catch(e){return console.warn(`تعذر قراءة البيانات المحفوظة:`,e),F()}}function L(){try{localStorage.setItem(ge,JSON.stringify(I))}catch(e){console.warn(`تعذر حفظ البيانات في المتصفح:`,e)}}function R(e){return h(e,k)}var Te=!1;function z(e,t=`info`){let n=document.getElementById(`toastContainer`);if(!n||Array.from(n.children).some(t=>t.textContent===e))return;let r={success:`bg-emerald-700 text-white border-emerald-700`,error:`bg-rose-600 text-white border-rose-700`,warning:`bg-amber-500 text-slate-950 border-amber-600`,info:`bg-civic-900 text-white border-civic-800`},i=document.createElement(`div`);i.className=`pointer-events-auto px-4 py-3 rounded-xl shadow-lg border text-xs sm:text-sm font-extrabold transition ${r[t]||r.info}`,i.textContent=e,n.appendChild(i),setTimeout(()=>{i.style.opacity=`0`,setTimeout(()=>i.remove(),250)},2800)}function B(e=520,t=.09,n=`sine`){if(I.soundEnabled)try{let r=window.AudioContext||window.webkitAudioContext;if(!r)return;let i=new r,a=i.createOscillator(),o=i.createGain();a.type=n,a.frequency.setValueAtTime(e,i.currentTime),o.gain.setValueAtTime(.08,i.currentTime),o.gain.exponentialRampToValueAtTime(.001,i.currentTime+t),a.connect(o),o.connect(i.destination),a.start(),a.stop(i.currentTime+t)}catch{}}function Ee(){I.soundEnabled=!I.soundEnabled,L(),De(),z(I.soundEnabled?`تم تفعيل المؤثرات الصوتية`:`تم كتم المؤثرات الصوتية`,`info`)}function De(){document.querySelectorAll(`.sound-toggle-btn`).forEach(e=>{e.textContent=I.soundEnabled?`🔊`:`🔇`})}function Oe(e){(e===`tally`||e===`results`)&&I.candidates.length===0&&(z(`يرجى إضافة مرشح واحد على الأقل قبل الانتقال للفرز.`,`warning`),e=`setup`),I.stage=e,L(),V()}function ke(){I.candidates.length===0?(z(`أضف مرشحاً واحداً على الأقل للبدء في الفرز.`,`warning`),q=`candidates`,I.stage===`setup`&&G()):(I.settings.boxMode===`multiple`&&I.boxes.length===0&&(I.boxes=[{id:R(`box`),name:`صندوق 1`,capacity:0}],I.activeBoxId=I.boxes[0].id),Oe(`tally`))}function V(){let e=I.settings.title.trim()||`فرز أصوات الانتخابات`,t=document.getElementById(`headerElectionTitle`);t&&(t.textContent=e);let n=document.getElementById(`navTallyCount`);n&&(n.textContent=I.ballots.length),[`setup`,`tally`,`results`].forEach(e=>{let t=document.getElementById(`stage-${e}`),n=document.getElementById(`nav-${e}`);t&&t.classList.toggle(`hidden`,I.stage!==e),n&&(n.className=I.stage===e?`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 bg-white text-civic-900 shadow-sm`:`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 text-slate-300 hover:bg-civic-700 hover:text-white`)}),I.stage===`setup`&&G(),I.stage===`tally`&&X(),I.stage===`results`&&sn(),Q()}var Ae=new Set([`title`,`eligibleVoters`,`hideResultsDuringTally`,`winnersCount`,`ballotChoicesMode`,`minChoices`,`maxChoices`,`exactChoices`,`quorumEnabled`,`quorumMinAttendees`,`minVotesType`,`minVotesValue`,`electionDurationMode`,`electionStartDate`,`electionEndDate`,`tallyDate`,`tallyStartTime`,`tallyEndAuto`,`tallyEndDate`,`tallyEndTime`,`boxMode`]);function je(){return I.ballots.length>0||!!I.tallyFinished||!!I.resultApproved||!!I.tallyPaused}function H(){return je()?(Te||(Te=!0,z(`لا يمكن تعديل ضوابط التصويت والفوز أو قائمة المرشحين بعد بدء عملية الفرز.`,`warning`)),!1):(Te=!1,!0)}function Me(e,t){if(!I.resultApproved){if(Ae.has(e)&&je())G(),Q();else{if(I.settings[e]=t,L(),e===`title`){let e=document.getElementById(`headerElectionTitle`);e&&(e.textContent=t.trim()||`فرز أصوات الانتخابات`)}J()}}}function Ne(e){H()?(I.settings.quorumEnabled=e,L(),document.getElementById(`quorumInputBox`).classList.toggle(`hidden`,!e)):(G(),Q())}function Pe(e){let t=document.getElementById(`minVotesValueBox`),n=document.getElementById(`minVotesValueLabel`);t&&n&&(e===`none`?t.classList.add(`hidden`):(t.classList.remove(`hidden`),n.textContent=e===`fixed`?`الحد الأدنى لعدد الأصوات`:`النسبة المئوية المطلوبة (%)`))}function Fe(e){H()?(I.settings.minVotesType=e,L(),Pe(e)):(G(),Q())}function Ie(e){let t=document.getElementById(`electionEndDateBox`),n=document.getElementById(`electionStartDateLabel`);t&&n&&(e===`multi`?(t.classList.remove(`hidden`),n.textContent=`من تاريخ`):(t.classList.add(`hidden`),n.textContent=`تاريخ إجراء الانتخابات`))}function Le(e){H()?(I.settings.electionDurationMode=e,L(),Ie(e)):(G(),Q())}function Re(e){let t=document.getElementById(`tallyEndManualBox`);t&&t.classList.toggle(`hidden`,e)}function ze(e){H()?(I.settings.tallyEndAuto=e,L(),Re(e)):(G(),Q())}function Be(e){H()?(I.settings.boxMode=e,e===`multiple`&&I.boxes.length===0&&(I.boxes=[{id:R(`box`),name:`صندوق 1`,capacity:0}],I.activeBoxId=I.boxes[0].id),L(),Ge()):(G(),Q())}function Ve(){if(!H())return;let e=document.getElementById(`newBoxNameInput`),t=document.getElementById(`newBoxCapacityInput`),n=e.value.trim()||`صندوق ${I.boxes.length+1}`,r=Math.max(0,parseInt(t.value,10)||0),i={id:R(`box`),name:n,capacity:r};I.boxes.push(i),I.activeBoxId||(I.activeBoxId=i.id),e.value=``,t.value=``,L(),Ge(),z(`تمت إضافة "${n}"`,`success`)}function He(){if(!H())return;let e=Math.min(50,Math.max(1,parseInt(document.getElementById(`quickBoxCountInput`).value,10)||2)),t=Math.max(0,parseInt(document.getElementById(`quickBoxCapInput`).value,10)||0);I.boxes=[];for(let n=1;n<=e;n++)I.boxes.push({id:R(`box`),name:`صندوق ${n}`,capacity:t});I.activeBoxId=I.boxes[0].id,L(),Ge(),z(`تم إنشاء ${e} صناديق بنجاح`,`success`)}function Ue(e){H()&&(I.boxes.length<=1?z(`يجب وجود صندوق واحد على الأقل.`,`warning`):(I.boxes=I.boxes.filter(t=>t.id!==e),I.activeBoxId===e&&(I.activeBoxId=I.boxes[0].id),L(),Ge()))}function We(e,t){if(!H())return;let n=e+t;if(n<0||n>=I.boxes.length)return;let r=I.boxes[e];I.boxes[e]=I.boxes[n],I.boxes[n]=r,L(),Ge()}function Ge(){let t=document.getElementById(`multipleBoxesPanel`),n=document.getElementById(`boxesListContainer`);document.querySelectorAll(`input[name="boxMode"]`).forEach(e=>{e.checked=e.value===I.settings.boxMode}),I.settings.boxMode===`multiple`?(t.classList.remove(`hidden`),n.innerHTML=I.boxes.map((t,n)=>`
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
      `).join(``),J()):t.classList.add(`hidden`)}async function Ke(){try{let e=await S();if(!e||!e.publicKeyJwk){z(`تعذر توليد أو الوصول إلى مفتاح التوقيع الرقمي على هذا المتصفح.`,`error`);return}let t=await re({deviceId:k,label:I.settings.title||`جهاز فرز`,publicKeyJwk:e.publicKeyJwk}),n=new Blob([JSON.stringify(t,null,2)],{type:`application/json;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=`farz-device-key-${k.slice(0,8)}.json`,document.body.appendChild(i),i.click(),document.body.removeChild(i),URL.revokeObjectURL(r),z(`تم تصدير ملف تعريف الجهاز والمفتاح العام بنجاح.`,`success`)}catch(e){z(e&&e.message?e.message:`فشل تصدير ملف تعريف الجهاز.`,`error`)}}async function qe(e){if(!H()){e&&(e.value=``);return}let t=Array.from(e&&e.files||[]);if(t.length===0)return;Array.isArray(I.settings.deviceKeyRegistry)||(I.settings.deviceKeyRegistry=[]);let n=0;for(let e of t)try{let t=JSON.parse(await e.text());if(!t||typeof t!=`object`||typeof t.deviceId!=`string`||!t.publicKeyJwk||typeof t.publicKeyJwk!=`object`){z(`الملف "${e.name}" ليس ملف تعريف جهاز صالحاً.`,`error`);continue}let r=t.deviceId.trim(),i=await p(t.publicKeyJwk);if(!i){z(`تعذر حساب بصمة المفتاح في "${e.name}".`,`error`);continue}if(t.thumbprint&&t.thumbprint!==i){z(`بصمة المفتاح في "${e.name}" غير متطابقة.`,`error`);continue}let a=I.settings.deviceKeyRegistry.findIndex(e=>e.deviceId===r),o={deviceId:r,label:typeof t.label==`string`?t.label.trim():``,thumbprint:i,publicKeyJwk:t.publicKeyJwk,enrolledAt:new Date().toISOString()};a>=0?I.settings.deviceKeyRegistry[a]=o:I.settings.deviceKeyRegistry.push(o),n++}catch{z(`تعذر قراءة ملف تعريف الجهاز "${e.name}".`,`error`)}e&&(e.value=``),n>0&&(L(),Ye(),z(`تم تسجيل ${n} جهاز في سجل المفاتيح الموثوقة.`,`success`))}function Je(e){H()&&Array.isArray(I.settings.deviceKeyRegistry)&&(I.settings.deviceKeyRegistry=I.settings.deviceKeyRegistry.filter(t=>t.deviceId!==e),L(),Ye())}function Ye(){let t=document.getElementById(`deviceRegistryListContainer`),n=document.getElementById(`deviceRegistryCountBadge`),r=Array.isArray(I.settings?.deviceKeyRegistry)?I.settings.deviceKeyRegistry:[];n&&(n.textContent=`${r.length} جهاز`),t&&(t.innerHTML=r.length===0?`<p class="text-[11px] text-slate-500">لم يُسجّل أي جهاز موثوق بعد (اختياري للفرز على جهاز واحد، وإلزامي للدمج).</p>`:r.map(t=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <div class="min-w-0">
            <span class="font-extrabold text-slate-900">${e(t.deviceId.slice(0,12))}</span>
            <span class="text-[11px] text-slate-600 mr-1.5 font-mono" dir="ltr">${e(t.thumbprint.slice(0,14))}…</span>
          </div>
          <button type="button" onclick="removeEnrolledDevice('${e(t.deviceId)}')" class="p-1 rounded-lg hover:bg-rose-100 text-rose-700 font-bold text-xs" aria-label="إزالة الجهاز الموثوق">✕</button>
        </div>
      `).join(``))}function Xe(e){if(e.preventDefault(),!H())return;let t=document.getElementById(`candidateNameInput`),n=document.getElementById(`candidateSymbolInput`),r=t.value.trim(),i=n.value.trim();r?(I.candidates.push({id:R(`cand`),name:r,symbol:i}),t.value=``,n.value=``,L(),U(),W(),B(620,.07)):z(`يرجى إدخال اسم المرشح أولاً.`,`warning`)}function Ze(){H()&&(document.getElementById(`bulkCandidatesTextarea`).value=``,document.getElementById(`bulkModal`).classList.remove(`hidden`))}function Qe(){document.getElementById(`bulkModal`).classList.add(`hidden`)}function $e(){if(!H())return;let e=document.getElementById(`bulkCandidatesTextarea`).value.split(`
`).map(e=>e.trim()).filter(Boolean);e.length===0?z(`يرجى كتابة اسم مرشح واحد على الأقل.`,`warning`):(e.forEach(e=>{let t=e.split(/\s*[-–—|]\s*/),n=t[0].trim(),r=t[1]?t[1].trim():``;n&&I.candidates.push({id:R(`cand`),name:n,symbol:r})}),L(),Qe(),U(),W(),z(`تمت إضافة ${e.length} مرشح بنجاح`,`success`))}async function et(){if(!H())return;let e=N(),t=P(),n=F(),r=[{name:`أحمد محمود عبد الرحمن`,symbol:`1 - النخلة`,weight:24},{name:`سارة إبراهيم الشافعي`,symbol:`2 - الميزان`,weight:21},{name:`خالد حسن مصطفى`,symbol:`3 - الكتاب`,weight:15},{name:`مريم عادل سليمان`,symbol:`4 - الشمس`,weight:14},{name:`يوسف طارق المنصور`,symbol:`5 - القلم`,weight:10},{name:`نورهان وليد العطار`,symbol:`6 - الغصن`,weight:7},{name:`مصطفى كمال الدسوقي`,symbol:`7 - السفينة`,weight:4},{name:`هدى سعيد البنا`,symbol:`8 - المصباح`,weight:3},{name:`عمر شريف الزهيري`,symbol:`9 - النجمة`,weight:2},{name:`ليلى فؤاد النجار`,symbol:`10 - المفتاح`,weight:1.5}],i=r.map(e=>({id:R(`cand`),name:e.name,symbol:e.symbol})),a=[{name:`صندوق 1 - اللجنة الرئيسية أ`,count:42},{name:`صندوق 2 - اللجنة الرئيسية ب`,count:58},{name:`صندوق 3 - قطاع الشمال`,count:37},{name:`صندوق 4 - قطاع الجنوب`,count:74},{name:`صندوق 5 - قطاع الشرق`,count:63},{name:`صندوق 6 - قطاع الغرب`,count:49},{name:`صندوق 7 - لجان السيدات أ`,count:81},{name:`صندوق 8 - لجان السيدات ب`,count:39},{name:`صندوق 9 - الفروع الإقليمية`,count:66},{name:`صندوق 10 - الوافدون واللجنة الخاصة`,count:51}],o=a.map(e=>({id:R(`box`),name:e.name,capacity:e.count})),s=20261214,c=()=>{s=s+0x6d2b79f5|0;let e=Math.imul(s^s>>>15,1|s);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296},l=e=>{let t=[],n=new Set;for(;t.length<e&&n.size<i.length;){let e=0;for(let t=0;t<i.length;t++)n.has(t)||(e+=r[t].weight);let a=c()*e;for(let e=0;e<i.length;e++)if(!n.has(e)&&(a-=r[e].weight,a<=0)){n.add(e),t.push(i[e].id);break}}return t},u=a.reduce((e,t)=>e+t.count,0),d=Date.now()-u*12e3,f=[],p=[],m=0;for(let e=0;e<a.length;e++){let t=o[e],n=a[e].count;for(let e=0;e<n;e++){let e=new Date(d+m*12e3).toISOString();m++;let n=c(),r=`valid`,i=[],a=``;if(n<.04)r=`blank`,i=[];else if(n<.07)r=`invalid`,i=l(4),a=`تجاوز الحد الأقصى للاختيارات (4 من أصل 3)`;else{r=`valid`;let e=c();i=l(e<.22?1:e<.56?2:3)}let o=R(`bal`);f.push({id:o,type:r,candidateIds:i,boxId:t.id,timestamp:e});let s=r===`invalid`?{ballotId:o,ballotType:`invalid`,candidateIds:i,invalidReason:a}:{ballotId:o,ballotType:r,candidateIds:i};await E(p,{deviceId:k,boxId:t.id,type:`BALLOT_ADD`,payload:s,ts:e})}}I={...n,stage:`results`,soundEnabled:I.soundEnabled,settings:{...n.settings,title:`انتخابات مجلس الإدارة (نموذج تجريبي)`,eligibleVoters:850,winnersCount:3,ballotChoicesMode:`range`,minChoices:1,maxChoices:3,hideResultsDuringTally:!1,quorumEnabled:!0,quorumMinAttendees:300,minVotesType:`pct_valid`,minVotesValue:10,electionDurationMode:`single`,electionStartDate:e,electionEndDate:e,tallyDate:e,tallyStartTime:t,tallyEndAuto:!0,tallyEndDate:e,tallyEndTime:t,boxMode:`multiple`,committeeDecisionType:`اعتماد النتيجة`,committeeDecision:``},boxes:o,activeBoxId:o[o.length-1].id,candidates:i,committeeMembers:[{id:R(`cm`),name:`د. طارق عبد الله المنياوي`,role:`رئيس لجنة الفرز`},{id:R(`cm`),name:`أ. ندى سمير حسين`,role:`أمين السر`},{id:R(`cm`),name:`م. عمر فاروق السيد`,role:`عضو لجنة الفرز`}],observers:[{id:R(`obs`),role:`مراقب / جهة إشرافية`,name:`أ. حسام الدين الشريف`,candidateId:``,note:`ممثل الجهة الإدارية المشرفة`},{id:R(`obs`),role:`ممثل مرشح / وكيل`,name:`أ. كريم نبيل`,candidateId:i[0].id,note:`عن المرشح: #1 ${i[0].name} (${i[0].symbol})`},{id:R(`obs`),role:`مرشح حاضر بنفسه`,name:i[1].name,candidateId:i[1].id,note:i[1].symbol}],ballots:f,events:p,statusOverrides:{},tallyPaused:!1,pauseLogs:[],tallyFinished:!1,tallyFinishedIso:``,resultApproved:!1,approvedIso:``,workflowLogs:[]},j.clear(),L(),V(),z(`تم تحميل البيانات التجريبية (${i.length} مرشحين، ${o.length} صناديق، ${f.length} ورقة، ${p.length} حدثاً موثقاً).`,`success`)}function tt(e){if(!H())return;let t=I.candidates.find(t=>t.id===e);t&&(document.getElementById(`editCandidateIdInput`).value=t.id,document.getElementById(`editCandidateNameInput`).value=t.name,document.getElementById(`editCandidateSymbolInput`).value=t.symbol||``,document.getElementById(`editModal`).classList.remove(`hidden`))}function nt(){document.getElementById(`editModal`).classList.add(`hidden`)}function rt(){if(!H())return;let e=document.getElementById(`editCandidateIdInput`).value,t=document.getElementById(`editCandidateNameInput`).value.trim(),n=document.getElementById(`editCandidateSymbolInput`).value.trim();if(!t){z(`اسم المرشح لا يمكن أن يكون فارغاً.`,`warning`);return}let r=I.candidates.find(t=>t.id===e);r&&(r.name=t,r.symbol=n,L(),U(),W(),z(`تم تحديث بيانات المرشح`,`success`)),nt()}function it(e,t){if(!H())return;let n=e+t;if(n<0||n>=I.candidates.length)return;let r=I.candidates[e];I.candidates[e]=I.candidates[n],I.candidates[n]=r,L(),U(),W()}function at(e){H()&&(I.ballots.some(t=>Array.isArray(t.candidateIds)&&t.candidateIds.includes(e))?z(`لا يمكن حذف مرشح تم تسجيل أصوات له بالفعل.`,`error`):(I.candidates=I.candidates.filter(t=>t.id!==e),j.delete(e),L(),U(),W()))}function U(){let t=document.getElementById(`candidatesCountBadge`),n=document.getElementById(`candidatesListContainer`);t&&(t.textContent=I.candidates.length),n&&(I.candidates.length===0?(n.innerHTML=`
          <div class="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs sm:text-sm text-slate-500">
            لم يتم إضافة أي مرشحين بعد. أضف أسماء المرشحين أعلاه أو استخدم زر "بيانات تجريبية".
          </div>`,J()):(n.innerHTML=I.candidates.map((t,n)=>`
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
      `).join(``),J()))}function ot(e){e.preventDefault();let t=document.getElementById(`committeeNameInput`),n=document.getElementById(`committeeRoleSelect`),r=t.value.trim();r?(I.committeeMembers.push({id:R(`comm`),name:r,role:n.value}),t.value=``,L(),ct()):z(`يرجى إدخال اسم عضو اللجنة.`,`warning`)}function st(e){I.committeeMembers=I.committeeMembers.filter(t=>t.id!==e),L(),ct()}function ct(){let t=document.getElementById(`committeeListContainer`);t&&(I.committeeMembers.length===0?(t.innerHTML=`<p class="text-xs text-slate-400">لم يتم إضافة أعضاء لجنة الفرز بعد.</p>`,J()):(t.innerHTML=I.committeeMembers.map(t=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
          <div class="min-w-0">
            <span class="text-xs sm:text-sm font-extrabold text-slate-900">${e(t.name)}</span>
            <span class="mr-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-civic-100 text-civic-900">${e(t.role)}</span>
          </div>
          <button type="button" onclick="removeCommitteeMember('${e(t.id)}')" class="p-1 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" aria-label="حذف عضو اللجنة">✕</button>
        </div>
      `).join(``),J()))}function lt(){let e=document.getElementById(`observerRoleSelect`).value,t=document.getElementById(`observerNameTextInput`),n=document.getElementById(`observerCandidateSelect`),r=document.getElementById(`observerNoteInput`),i=document.getElementById(`observerRepCandidateSelect`);e===`مرشح حاضر بنفسه`?(t.classList.add(`hidden`),n.classList.remove(`hidden`),i&&i.classList.add(`hidden`),r.classList.remove(`hidden`),W(),r.placeholder=`الرمز / الرقم الانتخابي للمرشح...`):e===`ممثل مرشح / وكيل`?(n.classList.add(`hidden`),t.classList.remove(`hidden`),t.placeholder=`اسم ممثل المرشح / الوكيل...`,r.classList.add(`hidden`),i&&i.classList.remove(`hidden`),W()):(n.classList.add(`hidden`),t.classList.remove(`hidden`),t.placeholder=`اسم الحاضر...`,i&&i.classList.add(`hidden`),r.classList.remove(`hidden`),r.placeholder=`الجهة الإشرافية / الصفة...`)}function W(){let t=document.getElementById(`observerCandidateSelect`),n=document.getElementById(`observerRepCandidateSelect`);if(t){let n=new Set(I.observers.filter(e=>e.role===`مرشح حاضر بنفسه`&&e.candidateId).map(e=>e.candidateId)),r=t.value;t.innerHTML=`<option value="">-- اختر المرشح من القائمة --</option>`+I.candidates.map((t,r)=>{let i=n.has(t.id),a=`${r+1}. ${t.name}${t.symbol?` — ${t.symbol}`:``}${i?` [مسجل مسبقاً]`:``}`;return`<option value="${t.id}" ${i?`disabled`:``}>${e(a)}</option>`}).join(``),r&&!n.has(r)&&(t.value=r)}if(n){let t=n.value;n.innerHTML=`<option value="">-- اختر المرشح المُوكِّل (الرقم / الاسم / الرمز) --</option>`+I.candidates.map((t,n)=>{let r=`#${n+1} — ${t.name}${t.symbol?` (الرمز/الرقم: ${t.symbol})`:``}`;return`<option value="${t.id}">${e(r)}</option>`}).join(``),t&&I.candidates.some(e=>e.id===t)&&(n.value=t)}}function ut(){let e=document.getElementById(`observerCandidateSelect`).value,t=document.getElementById(`observerNoteInput`),n=I.candidates.find(t=>t.id===e);n&&n.symbol&&(t.value=n.symbol)}function dt(e){e.preventDefault();let t=document.getElementById(`observerRoleSelect`).value,n=document.getElementById(`observerNoteInput`),r=n.value.trim(),i=``,a=``;if(t===`مرشح حاضر بنفسه`){let e=document.getElementById(`observerCandidateSelect`);a=e.value;let t=I.candidates.find(e=>e.id===a);if(!t){z(`يرجى اختيار المرشح من القائمة.`,`warning`);return}i=t.name,e.value=``}else if(t===`ممثل مرشح / وكيل`){let e=document.getElementById(`observerNameTextInput`),t=document.getElementById(`observerRepCandidateSelect`);if(i=e.value.trim(),!i){z(`يرجى إدخال اسم ممثل المرشح / الوكيل.`,`warning`);return}if(I.candidates.length===0){z(`يرجى إضافة المرشحين أولاً لتحديد المرشح المُوكِّل.`,`warning`);return}a=t?t.value:``;let n=I.candidates.findIndex(e=>e.id===a),o=n>=0?I.candidates[n]:null;if(!o){z(`يرجى اختيار المرشح المُوكِّل من القائمة.`,`warning`);return}r=`عن المرشح: #${n+1} ${o.name}${o.symbol?` (${o.symbol})`:``}`,e.value=``,t&&(t.value=``)}else{let e=document.getElementById(`observerNameTextInput`);if(i=e.value.trim(),!i){z(`يرجى إدخال اسم الحاضر.`,`warning`);return}e.value=``}I.observers.push({id:R(`obs`),role:t,name:i,candidateId:a,note:r}),n.value=``,L(),pt(),W()}function ft(e){I.observers=I.observers.filter(t=>t.id!==e),L(),pt(),W()}function pt(){let t=document.getElementById(`observersListContainer`);t&&(I.observers.length===0?t.innerHTML=`<p class="text-xs text-slate-400">لم يتم تسجيل حضور مراقبين أو مرشحين بعد.</p>`:(t.innerHTML=I.observers.map(t=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
          <div class="min-w-0">
            <span class="text-xs sm:text-sm font-extrabold text-slate-900">${e(t.name)}</span>
            <span class="mr-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">${e(t.role)}</span>
            ${t.note?`<span class="block text-[11px] text-slate-500 mt-0.5">${e(t.note)}</span>`:``}
          </div>
          <button type="button" onclick="removeObserver('${e(t.id)}')" class="p-1 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" aria-label="حذف الحاضر">✕</button>
        </div>
      `).join(``),J()))}function mt(e){if(!H()){G(),Q();return}I.settings.ballotChoicesMode=e===`exact`?`exact`:`range`,L();let t=document.getElementById(`ballotChoicesRangeBox`),n=document.getElementById(`ballotChoicesExactBox`);t&&t.classList.toggle(`hidden`,I.settings.ballotChoicesMode===`exact`),n&&n.classList.toggle(`hidden`,I.settings.ballotChoicesMode!==`exact`)}function G(){let e=I.settings;document.getElementById(`electionTitleInput`).value=e.title||``,document.getElementById(`eligibleVotersInput`).value=e.eligibleVoters||``,document.getElementById(`winnersCountInput`).value=e.winnersCount||1;let t=e.ballotChoicesMode===`exact`?`exact`:`range`,n=document.getElementById(`ballotChoicesModeSelect`);n&&(n.value=t);let r=document.getElementById(`minChoicesInput`);r&&(r.value=e.minChoices??1),document.getElementById(`maxChoicesInput`).value=e.maxChoices??1;let i=document.getElementById(`exactChoicesInput`);i&&(i.value=e.exactChoices??1);let a=document.getElementById(`ballotChoicesRangeBox`),o=document.getElementById(`ballotChoicesExactBox`);a&&a.classList.toggle(`hidden`,t===`exact`),o&&o.classList.toggle(`hidden`,t!==`exact`),document.getElementById(`hideResultsCheckbox`).checked=!!e.hideResultsDuringTally,document.getElementById(`quorumEnabledCheckbox`).checked=!!e.quorumEnabled,document.getElementById(`quorumMinInput`).value=e.quorumMinAttendees||50,document.getElementById(`quorumInputBox`).classList.toggle(`hidden`,!e.quorumEnabled),document.getElementById(`minVotesTypeSelect`).value=e.minVotesType||`none`,document.getElementById(`minVotesValueInput`).value=e.minVotesValue||``,Pe(e.minVotesType||`none`),document.querySelectorAll(`input[name="electionDurationMode"]`).forEach(t=>{t.checked=t.value===(e.electionDurationMode||`single`)}),document.getElementById(`electionStartDateInput`).value=e.electionStartDate||N(),document.getElementById(`electionEndDateInput`).value=e.electionEndDate||e.electionStartDate||N(),Ie(e.electionDurationMode||`single`),document.getElementById(`tallyDateInput`).value=e.tallyDate||N(),document.getElementById(`tallyStartTimeInput`).value=e.tallyStartTime||P(),document.getElementById(`tallyEndAutoCheckbox`).checked=e.tallyEndAuto!==!1,document.getElementById(`tallyEndDateInput`).value=e.tallyEndDate||N(),document.getElementById(`tallyEndTimeInput`).value=e.tallyEndTime||``,Re(e.tallyEndAuto!==!1),Ge(),Ye(),U(),ct(),pt(),lt(),vt()}var K=[{id:`rules`,cardId:`votingRulesCard`},{id:`schedule`,cardId:`scheduleCard`},{id:`boxes`,cardId:`boxesCard`},{id:`candidates`,cardId:`candidatesCard`},{id:`committee`,cardId:`committeeCard`}],q=`rules`;function ht(e){K.some(t=>t.id===e)&&(q=e,vt())}function gt(){let e=K.findIndex(e=>e.id===q);e>=0&&e<K.length-1&&(q=K[e+1].id,vt())}function _t(){let e=K.findIndex(e=>e.id===q);e>0&&(q=K[e-1].id,vt())}function J(){let e=I.settings,t=document.getElementById(`setupSummaryRules`);t&&(t.textContent=e.title&&e.title.trim()?e.title.trim():`عدد المقاعد: ${e.winnersCount||1}`);let n=document.getElementById(`setupSummarySchedule`);n&&(n.textContent=e.tallyDate||N());let r=document.getElementById(`setupSummaryBoxes`);r&&(r.textContent=e.boxMode===`multiple`?`${I.boxes.length} صناديق`:`صندوق واحد`);let i=document.getElementById(`setupSummaryCandidates`);i&&(i.textContent=`${I.candidates.length} مرشح`);let a=document.getElementById(`setupSummaryCommittee`);a&&(a.textContent=`${(I.committeeMembers||[]).length} أعضاء • ${(I.observers||[]).length} حضور`);let o=document.getElementById(`setupReadinessHint`);o&&(I.candidates.length===0?(o.className=`p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-900`,o.textContent=`أضف مرشحاً واحداً على الأقل قبل بدء الفرز.`):(o.className=`p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-900`,o.textContent=`جاهز لبدء الفرز (${I.candidates.length} مرشح).`))}function vt(){let e=Math.max(0,K.findIndex(e=>e.id===q)),t=K[e];q=t.id,K.forEach(e=>{let n=document.getElementById(e.cardId);n&&n.classList.toggle(`hidden`,e.id!==t.id)}),document.querySelectorAll(`.setup-step-btn`).forEach(e=>{let n=e.getAttribute(`data-setup-step`)===t.id,r=e.querySelector(`.setup-step-num`),i=e.querySelector(`.setup-step-sub`);n?(e.className=`setup-step-btn w-full text-right p-3 rounded-xl border transition flex items-start gap-2.5 bg-civic-900 text-white border-civic-900 shadow-sm`,e.setAttribute(`aria-current`,`step`),r&&(r.className=`setup-step-num w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 bg-white text-civic-900`),i&&(i.className=`setup-step-sub block text-[11px] truncate mt-0.5 text-civic-100`)):(e.className=`setup-step-btn w-full text-right p-3 rounded-xl border transition flex items-start gap-2.5 bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200`,e.removeAttribute(`aria-current`),r&&(r.className=`setup-step-num w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 bg-civic-100 text-civic-900`),i&&(i.className=`setup-step-sub block text-[11px] truncate mt-0.5 text-slate-600`))});let n=document.getElementById(`setupSidebarProgress`);n&&(n.textContent=`${e+1} / ${K.length}`);let r=document.getElementById(`setupStepCounter`);r&&(r.textContent=`صفحة ${e+1} من ${K.length}`);let i=document.getElementById(`setupPrevBtn`);i&&(i.disabled=e===0);let a=document.getElementById(`setupNextBtn`);a&&a.classList.toggle(`hidden`,e===K.length-1);let o=document.getElementById(`setupFinishToTallyBtn`);o&&o.classList.toggle(`hidden`,e!==K.length-1),J()}function yt(){return n(I.ballots,I.candidates)}function bt(){return r(I.ballots,I.candidates)}function xt(){return I.resultApproved?(z(`تم اعتماد النتيجة نهائياً ولا يمكن تعديل الفرز.`,`warning`),!1):I.tallyFinished?(z(`تم إنهاء عملية الفرز؛ لتعديل الفرز اضغط "إعادة فتح الفرز".`,`warning`),!1):!I.tallyPaused||(z(`عملية الفرز متوقفة مؤقتاً؛ اضغط "استئناف عملية الفرز" للمتابعة.`,`warning`),!1)}function St(e){xt()&&(j.has(e)?(j.delete(e),B(420,.05)):(j.add(e),B(620,.06)),Et())}function Ct(){j.clear(),Et()}function wt(){let e=I.settings;if((e.ballotChoicesMode===`exact`?`exact`:`range`)==`exact`){let t=Math.max(1,parseInt(e.exactChoices,10)||1);return t===1?`رقم ثابت: مرشح واحد (1) بالضبط`:`رقم ثابت: ${t} مرشحين بالضبط`}let t=Math.max(0,parseInt(e.minChoices,10)||0),n=Math.max(0,parseInt(e.maxChoices,10)||0);return t>0&&n>0?t===n?t===1?`مرشح واحد (1)`:`${t} مرشحين`:`من ${t} إلى ${n} مرشحين`:t>0?`الحد الأدنى ${t} (بدون حد أقصى)`:n>0?n===1?`الحد الأقصى: مرشح واحد (1)`:`الحد الأقصى: ${n} مرشحين`:``}function Tt(e){return i(e,I.settings)}function Et(){let e=j.size,t=Tt(e),n=e>0&&!t.valid,r=document.getElementById(`selectedCountBadge`);r&&(r.textContent=t.badgeText);let i=document.getElementById(`overLimitAlert`),a=document.getElementById(`overLimitAlertText`);i&&i.classList.toggle(`hidden`,!n),a&&n&&(a.textContent=`⚠️ ${t.reason} — ستُسجّل الورقة كـ «ورقة باطلة» مع تجميع صوت باطل لكل مرشح من المختارين (${e}).`);let o=document.getElementById(`submitValidBtn`);o&&(o.disabled=e===0,o.classList.toggle(`opacity-50`,e===0),n?(o.className=`py-3.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-black shadow-sm transition flex items-center justify-center gap-2`,o.innerHTML=`<span>⚠️ تسجيل ورقة باطلة (${e})</span><span class="text-[11px] opacity-80">(Enter)</span>`):(o.className=`py-3.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black shadow-sm transition flex items-center justify-center gap-2`+(e===0?` opacity-50`:``),o.innerHTML=`<span>✅ اعتماد صوت صحيح</span><span class="text-[11px] opacity-80">(Enter)</span>`)),document.querySelectorAll(`[data-tally-cand-id]`).forEach(e=>{let t=e.getAttribute(`data-tally-cand-id`),n=j.has(t);e.classList.toggle(`candidate-card-selected`,n);let r=e.querySelector(`.cand-check-indicator`);r&&(r.textContent=n?`✓`:``,r.className=n?`cand-check-indicator w-6 h-6 rounded-lg bg-emerald-700 text-white text-xs font-black flex items-center justify-center shrink-0`:`cand-check-indicator w-6 h-6 rounded-lg border border-slate-300 bg-white text-xs font-black flex items-center justify-center shrink-0`)})}function Dt(e){if(I.settings.boxMode!==`multiple`)return;let t=I.boxes.find(t=>t.id===e);if(!t||!t.capacity||t.capacity<=0)return;let n=I.ballots.filter(t=>t.boxId===e).length;n>=t.capacity&&z(`اكتمل عدد أوراق "${t.name}" (${n}/${t.capacity}). يمكنك الانتقال للصندوق التالي.`,`warning`)}function Y(e){Se=e||``;let t=document.getElementById(`quickUndoBanner`),n=document.getElementById(`quickUndoText`);t&&n&&(Se&&!I.tallyFinished&&!I.resultApproved&&!I.tallyPaused?(n.textContent=Se,t.classList.remove(`hidden`)):t.classList.add(`hidden`))}function Ot(){if(!xt())return;let e=j.size;if(e===0){z(`اختر مرشحاً واحداً على الأقل لاعتماد الصوت الصحيح، أو اختر "ورقة فارغة".`,`warning`);return}let t=Tt(e),n=I.settings.boxMode===`multiple`?I.activeBoxId:I.boxes[0]?.id||`box_1`;if(!t.valid){let e=Array.from(j),r=R(`bal`);I.ballots.push({id:r,type:`invalid`,candidateIds:e,invalidReason:t.reason,boxId:n,timestamp:new Date().toISOString()}),j.clear(),L(),M(`BALLOT_ADD`,n,{ballotId:r,ballotType:`invalid`,candidateIds:e,invalidReason:t.reason}),B(260,.12,`sawtooth`),X(),Y(`تم تسجيل الورقة #${I.ballots.length} كـ «ورقة باطلة» (${e.length} اختيار).`),Dt(n),z(`تم تسجيل الورقة كـ «ورقة باطلة» وإضافة صوت باطل لكل مرشح من المختارين (${e.length}).`,`warning`);return}let r=Array.from(j),i=R(`bal`);I.ballots.push({id:i,type:`valid`,candidateIds:r,boxId:n,timestamp:new Date().toISOString()}),j.clear(),L(),M(`BALLOT_ADD`,n,{ballotId:i,ballotType:`valid`,candidateIds:r}),B(760,.09),X(),Y(`تم اعتماد الورقة #${I.ballots.length} (صوت صحيح — ${r.length} مرشح).`),Dt(n)}function kt(){if(!xt())return;let e=I.settings.boxMode===`multiple`?I.activeBoxId:I.boxes[0]?.id||`box_1`,t=R(`bal`);I.ballots.push({id:t,type:`blank`,candidateIds:[],boxId:e,timestamp:new Date().toISOString()}),j.clear(),L(),M(`BALLOT_ADD`,e,{ballotId:t,ballotType:`blank`,candidateIds:[]}),B(480,.09),X(),Y(`تم تسجيل الورقة #${I.ballots.length} (ورقة فارغة).`),Dt(e)}function At(){if(!xt())return;let e=I.settings.boxMode===`multiple`?I.activeBoxId:I.boxes[0]?.id||`box_1`,t=Array.from(j),n=t.length>0?Tt(t.length):{valid:!0,reason:``},r=R(`bal`),i=n.valid?``:n.reason;I.ballots.push({id:r,type:`invalid`,candidateIds:t,invalidReason:i,boxId:e,timestamp:new Date().toISOString()}),j.clear(),L(),M(`BALLOT_ADD`,e,{ballotId:r,ballotType:`invalid`,candidateIds:t,invalidReason:i}),B(260,.12,`sawtooth`),X(),Y(`تم تسجيل الورقة #${I.ballots.length} (صوت باطل).`),Dt(e),t.length>0&&z(`تم تسجيل الورقة كـ «ورقة باطلة» وإضافة صوت باطل لكل مرشح من المختارين (${t.length}).`,`warning`)}function jt(){I.tallyFinished||I.resultApproved?z(`عملية الفرز منتهية بالفعل.`,`info`):I.tallyPaused?Ft():Mt()}function Mt(){let e=document.getElementById(`pauseReasonInput`);e&&(e.value=``);let t=document.getElementById(`pauseTallyModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function Nt(){let e=document.getElementById(`pauseTallyModal`);e&&e.classList.add(`hidden`)}function Pt(){let e=document.getElementById(`pauseReasonInput`),t=e?e.value.trim():``;if(!t){z(`يرجى ذكر سبب إيقاف عملية الفرز.`,`warning`),e&&e.focus();return}Array.isArray(I.pauseLogs)||(I.pauseLogs=[]);let n=R(`pause`),r=N(),i=P();I.pauseLogs.push({id:n,reason:t,pausedDate:r,pausedAt:i,pausedIso:new Date().toISOString(),resumedDate:``,resumedAt:``,resumedIso:``}),I.tallyPaused=!0,j.clear(),Nt(),L(),M(`TALLY_PAUSE`,null,{pauseId:n,reason:t,pausedDate:r,pausedAt:i}),X(),Y(``),z(`تم إيقاف عملية الفرز مؤقتاً وتعطيل لوحة التصويت.`,`warning`)}function Ft(){if(!I.tallyPaused)return;Array.isArray(I.pauseLogs)||(I.pauseLogs=[]);let e=null;for(let t=I.pauseLogs.length-1;t>=0;t--)if(!I.pauseLogs[t].resumedIso){I.pauseLogs[t].resumedDate=N(),I.pauseLogs[t].resumedAt=P(),I.pauseLogs[t].resumedIso=new Date().toISOString(),e=I.pauseLogs[t];break}I.tallyPaused=!1,L(),e&&M(`TALLY_RESUME`,null,{pauseId:e.id,resumedDate:e.resumedDate,resumedAt:e.resumedAt}),X(),z(`تم استئناف عملية الفرز وتفعيل لوحة التصويت.`,`success`)}function It(){if(!xt())return;if(I.ballots.length===0){z(`لا توجد أوراق مسجلة للتراجع عنها.`,`info`);return}let e=I.ballots.pop();j.clear(),Z(`void_undo`,`↩️ تراجع عن آخر ورقة`,`إلغاء الورقة (${e.id})`),L(),M(`BALLOT_VOID`,e.boxId||null,{targetBallotId:e.id,reason:`undo`}),B(360,.08),X(),Y(``),z(`تم التراجع عن آخر ورقة مسجلة وتوثيق الإجراء في السجل`,`info`)}function Lt(e){if(!xt())return;let t=I.ballots.find(t=>t.id===e);t&&(I.ballots=I.ballots.filter(t=>t.id!==e),Z(`void_delete`,`🗑️ حذف ورقة من السجل`,`حذف الورقة (${t.id})`),L(),M(`BALLOT_VOID`,t.boxId||null,{targetBallotId:t.id,reason:`delete`}),X(),Y(``),z(`تم حذف الورقة من السجل وإعادة الحساب وتوثيق الإجراء`,`info`))}function Rt(e){I.activeBoxId=e,L(),X()}function zt(){let e=I.boxes.findIndex(e=>e.id===I.activeBoxId);e>=0&&e<I.boxes.length-1?(I.activeBoxId=I.boxes[e+1].id,L(),X(),z(`تم الانتقال إلى "${I.boxes[e+1].name}"`,`success`)):z(`هذا هو الصندوق الأخير في القائمة.`,`info`)}function Bt(){I.settings.tallyEndAuto!==!1&&(I.settings.tallyEndDate=N(),I.settings.tallyEndTime=P(),L()),Oe(`results`)}function X(){let t=I.ballots.length,n=I.ballots.filter(e=>e.type===`valid`).length,r=I.ballots.filter(e=>e.type===`blank`).length,i=I.ballots.filter(e=>e.type===`invalid`).length;document.getElementById(`statTotalBallots`).textContent=t,document.getElementById(`statValidBallots`).textContent=n,document.getElementById(`statBlankBallots`).textContent=r,document.getElementById(`statInvalidBallots`).textContent=i,document.getElementById(`navTallyCount`).textContent=t,document.getElementById(`currentBallotNumber`).textContent=t+1;let a=wt();document.getElementById(`tallyRuleHint`).textContent=a?`شرط صحة الورقة: ${a} — وأي اختيار يخالف الشرط يُسجّل كورقة باطلة مع تجميع الأصوات الباطلة لكل مرشح.`:`الاختيار مفتوح لأي عدد من المرشحين في الورقة الواحدة`;let o=document.getElementById(`activeBoxBanner`);if(I.settings.boxMode===`multiple`&&I.boxes.length>0){o.classList.remove(`hidden`),I.boxes.some(e=>e.id===I.activeBoxId)||(I.activeBoxId=I.boxes[0].id);let t=I.boxes.find(e=>e.id===I.activeBoxId)||I.boxes[0],n=I.boxes.findIndex(e=>e.id===t.id),r=I.ballots.filter(e=>e.boxId===t.id).length;document.getElementById(`activeBoxTitle`).textContent=`${t.name} (${n+1} من ${I.boxes.length})`,document.getElementById(`activeBoxProgressText`).textContent=t.capacity>0?`تم فرز ${r} من أصل ${t.capacity} ورقة`:`تم فرز ${r} ورقة في هذا الصندوق`;let i=document.getElementById(`activeBoxSelector`);i.innerHTML=I.boxes.map(n=>{let r=I.ballots.filter(e=>e.boxId===n.id).length;return`<option value="${n.id}" ${n.id===t.id?`selected`:``}>${e(n.name)} (${r}${n.capacity>0?`/`+n.capacity:``})</option>`}).join(``),document.getElementById(`nextBoxBtn`).classList.toggle(`hidden`,n>=I.boxes.length-1);let a=document.getElementById(`activeBoxProgressBarWrap`),s=document.getElementById(`activeBoxProgressBar`);if(t.capacity>0){a.classList.remove(`hidden`);let e=Math.min(100,Math.round(r/t.capacity*100));s.style.width=`${e}%`}else a.classList.add(`hidden`)}else o.classList.add(`hidden`);let s=yt(),c=bt(),l=!!I.settings.hideResultsDuringTally,u=document.getElementById(`tallyCandidatesGrid`),d=I.candidates.length<=9;u.innerHTML=I.candidates.map((t,n)=>{let r=d&&n<9?`<span class="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-black">${n+1}</span>`:`<span></span>`,i=c[t.id]||0,a=l?`<span class="text-[11px] text-slate-400 font-semibold">مخفي</span>`:`<div class="flex items-center gap-1.5 flex-wrap justify-end">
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
          </button>`}).join(``),Et();let f=document.getElementById(`tallyTopCandidatesCard`),p=document.getElementById(`tallyTopCandidatesList`);if(f&&p){if(l)f.classList.add(`hidden`);else{f.classList.remove(`hidden`);let t=I.candidates.map(e=>({...e,votes:s[e.id]||0,invalidVotes:c[e.id]||0})).sort((e,t)=>t.votes-e.votes).slice(0,5);p.innerHTML=t.length===0||n===0?`<p class="text-xs text-slate-400 text-center py-3">لم تُسجل أصوات صحيحة بعد.</p>`:t.map((t,r)=>{let i=n>0?(t.votes/n*100).toFixed(1):`0.0`;return`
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
                </div>`}).join(``)}}let m=!!I.resultApproved,h=!!(I.tallyFinished||m),g=!h&&!!I.tallyPaused,_=h||g,v=Array.isArray(I.pauseLogs)?I.pauseLogs:[],y=Array.isArray(I.workflowLogs)?I.workflowLogs:[],b=document.getElementById(`tallyFinishedBanner`),x=document.getElementById(`tallyPausedBanner`),S=document.getElementById(`tallyBoardArea`),C=document.getElementById(`pauseTallyBtn`),ee=document.getElementById(`undoBallotBtn`);if(b&&(b.classList.toggle(`hidden`,!h),h)){let e=document.getElementById(`tallyFinishedTitle`),t=document.getElementById(`tallyFinishedSubtext`),n=document.getElementById(`tallyReopenFromBannerBtn`);e&&(e.textContent=m?`🔒 تم اعتماد النتيجة نهائياً — لوحة الفرز مغلقة تماماً`:`🔒 تم إنهاء عملية الفرز (نتيجة أولية) — لوحة الفرز غير نشطة`),t&&(t.textContent=m?`لا يمكن إعادة فتح الفرز أو تعديل البيانات بعد الاعتماد النهائي.`:`يمكنك معاينة وطباعة النتيجة الأولية من صفحة النتيجة، أو إعادة فتح الفرز مع ذكر السبب.`),n&&n.classList.toggle(`hidden`,m)}if(x&&(x.classList.toggle(`hidden`,!g),g)){let e=v.slice().reverse().find(e=>!e.resumedIso)||v[v.length-1],t=document.getElementById(`tallyPausedReasonText`),n=document.getElementById(`tallyPausedTimeText`);t&&(t.textContent=e?`السبب: ${e.reason}`:``),n&&(n.textContent=e?`وقت الإيقاف: ${e.pausedDate} ${e.pausedAt}`:``)}S&&(_?(S.style.opacity=`0.45`,S.style.pointerEvents=`none`,S.style.filter=`grayscale(45%)`,S.setAttribute(`aria-disabled`,`true`)):(S.style.opacity=``,S.style.pointerEvents=``,S.style.filter=``,S.removeAttribute(`aria-disabled`))),ee&&(ee.disabled=_,ee.style.opacity=_?`0.45`:``,ee.style.pointerEvents=_?`none`:``),C&&(C.disabled=h,C.style.opacity=h?`0.45`:``,C.style.pointerEvents=h?`none`:``,g?(C.textContent=`▶️ استئناف عملية الفرز`,C.className=`px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black shadow-sm transition`):(C.textContent=`⏸️ إيقاف عملية الفرز`,C.className=`px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-black shadow-sm transition`)),document.getElementById(`logCountBadge`).textContent=`${t} ورقة`;let w=document.getElementById(`ballotLogContainer`),T={};I.candidates.forEach(e=>{T[e.id]=e.name});let E={};I.boxes.forEach(e=>{E[e.id]=e.name});let D=[];I.ballots.forEach((e,t)=>{D.push({kind:`ballot`,num:t+1,item:e,sortMs:e.timestamp&&Date.parse(e.timestamp)||t})}),v.forEach((e,t)=>{D.push({kind:`pause`,item:e,sortMs:e.pausedIso&&Date.parse(e.pausedIso)||t+.1}),e.resumedIso&&D.push({kind:`resume`,item:e,sortMs:Date.parse(e.resumedIso)||t+.2})}),y.forEach((e,t)=>{D.push({kind:`workflow`,item:e,sortMs:e.iso&&Date.parse(e.iso)||t+.3})}),D.length===0?w.innerHTML=`<p class="text-xs text-slate-400 text-center py-6">لا توجد أوراق مسجلة بعد.</p>`:(D.sort((e,t)=>t.sortMs-e.sortMs),w.innerHTML=D.map(t=>{if(t.kind===`workflow`){let n=t.item,r=n.action===`approve`?`bg-emerald-700 text-white`:n.action===`reopen`?`bg-amber-500 text-slate-950`:`bg-civic-900 text-white`;return`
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
            </div>`}let n=t.item,r=t.num,i=``,a=``;if(n.type===`valid`)i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">صحيح</span>`,a=(n.candidateIds||[]).map(t=>e(T[t]||``)).join(`، `);else if(n.type===`blank`)i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">فارغ</span>`,a=`ورقة بيضاء بدون اختيارات`;else{i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800">باطل</span>`;let t=(n.candidateIds||[]).map(t=>e(T[t]||``)).filter(Boolean).join(`، `);a=t?`المختارون (غير صحيح): ${t}`:`صوت غير صحيح`}let o=I.settings.boxMode===`multiple`&&E[n.boxId]?`<span class="text-[10px] text-slate-400 font-bold">[${e(E[n.boxId])}]</span>`:``;return`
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
          </div>`}).join(``))}function Vt(){return o(I)}function Ht(e,t){I.statusOverrides[e]=t,L(),sn()}function Ut(e){return e===`winner`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">🏆 فائز</span>`:e===`runoff`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800">🔄 جولة إعادة</span>`:e===`no_quorum`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-200 text-slate-700">معلق (عدم اكتمال النصاب)</span>`:`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">لم يوفق</span>`}function Wt(e){return e===`winner`?`فائز`:e===`runoff`?`جولة إعادة`:e===`no_quorum`?`معلق (عدم اكتمال النصاب)`:`لم يوفق`}function Gt(){let e=I.settings;return{electionDateStr:e.electionDurationMode===`multi`?`من ${e.electionStartDate||`-`} إلى ${e.electionEndDate||`-`}`:`${e.electionStartDate||`-`}`,startStr:`${e.tallyDate||`-`} الساعة ${e.tallyStartTime||`-`}`,endStr:e.tallyEndDate?`${e.tallyEndDate}${e.tallyEndTime?` الساعة `+e.tallyEndTime:``}`:`جاري الفرز`,approvalStr:e.approvalDate?`${e.approvalDate}${e.approvalTime?` الساعة `+e.approvalTime:``}`:``}}function Kt(){let e=N(),t=P();I.settings.resultsTallyEndMode=`now`,I.settings.tallyEndDate=e,I.settings.tallyEndTime=t,L(),sn(),z(`تم ضبط تاريخ وساعة نهاية الفرز على الوقت الحالي (الآن).`,`info`)}function qt(){let e=I.settings;e.resultsTallyEndMode=`setup`,e.tallyEndDate=e.tallyEndDate||e.tallyDate||e.electionStartDate||N(),e.tallyEndTime=e.tallyEndTime||e.tallyStartTime||P(),L(),sn(),z(`تم استيراد تاريخ وساعة نهاية الفرز من بيانات الصفحة الأولى.`,`info`)}function Jt(){let e=document.getElementById(`resultsTallyEndDate`),t=document.getElementById(`resultsTallyEndTime`);I.settings.resultsTallyEndMode=`manual`,e&&(I.settings.tallyEndDate=e.value),t&&(I.settings.tallyEndTime=t.value),L();let n=Gt(),r=document.getElementById(`resultsMetaSubtitle`);r&&(r.textContent=`تاريخ الانتخابات: ${n.electionDateStr} | بدء الفرز: ${n.startStr} | نهاية الفرز: ${n.endStr}`)}function Yt(){let e=N(),t=P();I.settings.approvalMode=`now`,I.settings.approvalDate=e,I.settings.approvalTime=t,L(),sn(),z(`تم ضبط تاريخ وساعة الاعتماد والإعلان على الوقت الحالي (الآن).`,`info`)}function Xt(){let e=I.settings;e.approvalMode=`setup`,e.approvalDate=e.tallyEndDate||e.tallyDate||e.electionStartDate||N(),e.approvalTime=e.tallyEndTime||e.tallyStartTime||P(),L(),sn(),z(`تم استيراد تاريخ وساعة الاعتماد والإعلان من الصفحة الأولى.`,`info`)}function Zt(){let e=document.getElementById(`resultsApprovalDate`),t=document.getElementById(`resultsApprovalTime`);I.settings.approvalMode=`manual`,e&&(I.settings.approvalDate=e.value),t&&(I.settings.approvalTime=t.value),L()}function Z(e,t,n=``){Array.isArray(I.workflowLogs)||(I.workflowLogs=[]),I.workflowLogs.push({id:R(`wf`),action:e,label:t,reason:(n||``).trim(),date:N(),time:P(),iso:new Date().toISOString()})}function Qt(){if(I.resultApproved)return;let e=I.settings,t=N(),n=P();if(e.resultsTallyEndMode!==`now`&&e.tallyEndDate&&e.tallyEndTime||(e.tallyEndDate=e.tallyEndDate&&e.resultsTallyEndMode!==`now`?e.tallyEndDate:t,e.tallyEndTime=e.tallyEndTime&&e.resultsTallyEndMode!==`now`?e.tallyEndTime:n),I.tallyPaused&&Array.isArray(I.pauseLogs)){for(let e=I.pauseLogs.length-1;e>=0;e--)if(!I.pauseLogs[e].resumedIso){I.pauseLogs[e].resumedDate=t,I.pauseLogs[e].resumedAt=n,I.pauseLogs[e].resumedIso=new Date().toISOString();break}I.tallyPaused=!1}I.tallyFinished=!0,I.tallyFinishedIso=new Date().toISOString(),Z(`finish`,`🏁 إنهاء عملية الفرز (نتيجة أولية)`,`نهاية الفرز: ${e.tallyEndDate} ${e.tallyEndTime}`),L(),M(`TALLY_FINISH`,null,{tallyEndDate:e.tallyEndDate,tallyEndTime:e.tallyEndTime}),V(),z(`تم إنهاء عملية الفرز بنجاح؛ التقرير جاهز للطباعة كنتيجة أولية، ويمكنك الآن اعتماد النتيجة نهائياً أو إعادة فتح الفرز.`,`success`)}function $t(){if(I.resultApproved){z(`لا يمكن إعادة فتح الفرز بعد اعتماد النتيجة نهائياً.`,`error`);return}let e=document.getElementById(`reopenReasonInput`);e&&(e.value=``);let t=document.getElementById(`reopenTallyModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function en(){let e=document.getElementById(`reopenTallyModal`);e&&e.classList.add(`hidden`)}function tn(){if(I.resultApproved){en();return}let e=document.getElementById(`reopenReasonInput`),t=e?e.value.trim():``;t?(I.tallyFinished=!1,Z(`reopen`,`🔓 إعادة فتح عملية الفرز`,t),en(),L(),M(`TALLY_REOPEN`,null,{reason:t}),Oe(`tally`),z(`تمت إعادة فتح عملية الفرز وتسجيل السبب والوقت في السجل.`,`info`)):(z(`يرجى ذكر سبب إعادة فتح عملية الفرز.`,`warning`),e&&e.focus())}function nn(){if(!I.tallyFinished){z(`يرجى إنهاء عملية الفرز أولاً قبل الاعتماد النهائي.`,`warning`);return}if(I.resultApproved)return;let e=he(I.boxes,I.ballots,I.reconciliation);if(e.allClear)kn(`تأكيد اعتماد النتيجة نهائياً`,`تنبيه هام: بعد اعتماد النتيجة نهائياً لا يمكن إعادة فتح الفرز أو تعديل القرارات أو الملاحظات أو أي بيانات أخرى، وستتحول كافة خانات الإدخال إلى وضع غير نشط (للقراءة فقط). هل أنت متأكد من الاعتماد النهائي؟`,()=>{an()});else{z(e.blockingReasons[0]||`يرجى استكمال مطابقة العدد الورقي لكل صندوق قبل الاعتماد النهائي.`,`error`);let t=document.getElementById(`reconciliationCard`);t&&t.scrollIntoView&&t.scrollIntoView({behavior:`smooth`,block:`center`})}}async function rn(){let e=Vt(),t=I.settings,n=Gt();return f(d({title:t.title||``,status:I.resultApproved?`approved`:`preliminary`,schedule:n,totals:{total:e.totalBallots,valid:e.validBallots,blank:e.blankBallots,invalid:e.invalidBallots},ranked:e.ranked.map(e=>({id:e.id,name:e.name,symbol:e.symbol||``,votes:e.votes,invalidVotes:e.invalidVotes||0,status:e.finalStatus})),decisionType:t.committeeDecisionType||``,decisionNotes:t.committeeDecision||``,committee:I.committeeMembers,observers:I.observers,reconciliation:I.reconciliation||{},pauseLogs:I.pauseLogs||[],workflowLogs:I.workflowLogs||[]}))}async function an(){let e=I.settings,t=N(),n=P();e.approvalMode!==`now`&&e.approvalDate&&e.approvalTime||(e.approvalDate=e.approvalDate&&e.approvalMode!==`now`?e.approvalDate:t,e.approvalTime=e.approvalTime&&e.approvalMode!==`now`?e.approvalTime:n),I.tallyFinished=!0,I.resultApproved=!0,I.approvedIso=new Date().toISOString();let r=await rn();I.approvedReportSha256=r,Z(`approve`,`✅ اعتماد النتيجة نهائياً`,`${e.committeeDecisionType||`اعتماد النتيجة وإعلانها`} (${e.approvalDate} ${e.approvalTime}) | SHA-256: ${r.slice(0,16)}...`),L(),await M(`RESULT_APPROVE`,null,{decisionType:e.committeeDecisionType||`اعتماد النتيجة وإعلانها`,approvalDate:e.approvalDate,approvalTime:e.approvalTime,reportSha256:r}),V(),z(`تم اعتماد النتيجة نهائياً وتوثيق بصمة SHA-256 في سجل الأحداث؛ المحضر النهائي جاهز للطباعة PDF.`,`success`)}function Q(){let e=!!I.resultApproved,t=je();[`stage-setup`,`stage-results`].forEach(t=>{let n=document.getElementById(t);n&&n.querySelectorAll(`input, select, textarea`).forEach(t=>{t.type!==`file`&&(t.disabled=e,t.style.opacity=e?`0.65`:``,t.style.cursor=e?`not-allowed`:``)})});let n=document.getElementById(`stage-results`);n&&n.querySelectorAll(`button[onclick^="setResults"], button[onclick^="importResults"]`).forEach(t=>{t.disabled=e,t.style.opacity=e?`0.45`:``,t.style.pointerEvents=e?`none`:``});let r=document.getElementById(`stage-setup`);r&&r.querySelectorAll(`button[type="submit"], button[onclick*="add"], button[onclick*="remove"], button[onclick*="delete"], button[onclick*="openBulk"], button[onclick*="openEdit"], button[onclick*="moveCandidate"]`).forEach(t=>{t.disabled=e,t.style.opacity=e?`0.45`:``,t.style.pointerEvents=e?`none`:``});let i=document.getElementById(`votingRulesCard`);if(i){let n=e||t;i.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``});let r=document.getElementById(`loadSampleDataBtn`);r&&(r.disabled=n,r.style.opacity=n?`0.45`:``,r.style.pointerEvents=n?`none`:``,r.style.cursor=n?`not-allowed`:``)}let a=document.getElementById(`votingRulesLockedBadge`);a&&a.classList.toggle(`hidden`,!t);let o=document.getElementById(`candidatesCard`);if(o){let n=e||t;o.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``}),o.querySelectorAll(`button`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.45`:``,e.style.pointerEvents=n?`none`:``,e.style.cursor=n?`not-allowed`:``})}let s=document.getElementById(`candidatesLockedBadge`);s&&s.classList.toggle(`hidden`,!t);let c=document.getElementById(`scheduleCard`);if(c){let n=e||t;c.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``})}let l=document.getElementById(`scheduleLockedBadge`);l&&l.classList.toggle(`hidden`,!t);let u=document.getElementById(`boxesCard`);if(u){let n=e||t;u.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``}),u.querySelectorAll(`button`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.45`:``,e.style.pointerEvents=n?`none`:``,e.style.cursor=n?`not-allowed`:``})}let d=document.getElementById(`boxesLockedBadge`);d&&d.classList.toggle(`hidden`,!t)}function on(){return a(I.boxes,I.ballots,I.candidates)}function sn(){let t=Vt(),n=I.settings,r=Gt();document.getElementById(`resultsElectionTitle`).textContent=n.title||`النتيجة النهائية للفرز`,document.getElementById(`resultsMetaSubtitle`).textContent=`تاريخ الانتخابات: ${r.electionDateStr} | بدء الفرز: ${r.startStr} | نهاية الفرز: ${r.endStr}`;let i=!!(I.tallyFinished||I.resultApproved),a=!!I.resultApproved,o=document.getElementById(`openPrintPreviewBtn`);o&&(o.disabled=!i,o.style.opacity=i?``:`0.45`,o.style.cursor=i?`pointer`:`not-allowed`,o.title=a?`معاينة وطباعة محضر الفرز النهائي المعتمد (PDF)`:i?`معاينة وطباعة النتيجة الأولية (PDF)`:`اضغط «إنهاء عملية الفرز» أسفل الصفحة لتفعيل المعاينة والطباعة`,o.innerHTML=a?`🖨️ معاينة وطباعة محضر الفرز المعتمد / PDF`:i?`🖨️ معاينة وطباعة النتيجة الأولية / PDF`:`🖨️ معاينة وطباعة محضر الفرز / PDF`);let s=document.getElementById(`resultApprovalStatusBox`),c=document.getElementById(`resultApprovalStatusText`),l=document.getElementById(`resultApprovalStatusBadge`),u=document.getElementById(`finishTallyProcessBtn`),d=document.getElementById(`postFinishActionsBox`);u&&u.classList.toggle(`hidden`,i),d&&d.classList.toggle(`hidden`,!i||a),s&&c&&l&&(a?(s.classList.remove(`hidden`),s.className=`p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2`,c.textContent=`✅ تم اعتماد النتيجة نهائياً (${n.committeeDecisionType||`اعتماد النتيجة وإعلانها`}) بتاريخ ${r.approvalStr||r.endStr} — كافة الخانات مغلقة للقراءة فقط.`,l.textContent=`معتمد نهائياً 🔒`,l.className=`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-700 text-white`):i?(s.classList.remove(`hidden`),s.className=`p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2`,c.textContent=`⏳ تم إنهاء عملية الفرز (${r.endStr}) — التقرير جاهز للطباعة كـ "نتيجة أولية"، ويمكنك الاعتماد النهائي أو إعادة فتح الفرز.`,l.textContent=`نتيجة أولية`,l.className=`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-500 text-slate-950`):s.classList.add(`hidden`));let f=document.getElementById(`quorumAlertBanner`);t.quorumMet?f.classList.add(`hidden`):(f.classList.remove(`hidden`),document.getElementById(`quorumAlertText`).textContent=`إجمالي الحضور الفعلي (${t.totalBallots} ورقة) أقل من الحد الأدنى المطلوب للنصاب القانوني (${t.quorumMin} ورقة). لذلك تم عرض نتائج الفرز دون إعلان فائزين، ويُرجى تدوين قرار اللجنة أدناه.`);let p=document.getElementById(`resultsSummaryGrid`);p.className=t.turnoutPct===null?`grid grid-cols-2 md:grid-cols-4 gap-3`:`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3`,p.innerHTML=`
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
      `;let m=`عدد المقاعد المطلوبة: ${n.winnersCount||1}`;t.requiredMinVotes>0&&(m+=` | الحد الأدنى المطلوب للفوز: ${t.requiredMinVotes} صوت`),document.getElementById(`resultsRuleSummary`).textContent=m;let h=document.getElementById(`resultsTableBody`);h.innerHTML=t.ranked.map((t,n)=>{let r=I.statusOverrides[t.id]||`auto`;return`
          <tr class="${t.finalStatus===`winner`?`bg-emerald-50/60`:t.finalStatus===`runoff`?`bg-amber-50/60`:``}">
            <td class="p-3 font-black text-slate-900">${n+1}</td>
            <td class="p-3 font-extrabold text-slate-900">${e(t.name)}</td>
            <td class="p-3 text-slate-600 font-semibold">${e(t.symbol||`-`)}</td>
            <td class="p-3 font-black text-civic-900 text-base">${t.votes}</td>
            <td class="p-3 font-extrabold ${t.invalidVotes>0?`text-rose-700`:`text-slate-400`}">${t.invalidVotes||0}</td>
            <td class="p-3 font-bold text-slate-700">${t.pctValid}%</td>
            <td class="p-3">${Ut(t.finalStatus)}</td>
            <td class="p-3">
              <select aria-label="تعديل حالة المرشح ${e(t.name)}" onchange="setCandidateStatusOverride('${e(t.id)}', this.value)" class="text-xs font-bold py-1 px-2 rounded-lg">
                <option value="auto" ${r===`auto`?`selected`:``}>تلقائي (${Wt(t.autoStatus)})</option>
                <option value="winner" ${r===`winner`?`selected`:``}>فائز</option>
                <option value="runoff" ${r===`runoff`?`selected`:``}>إعادة</option>
                <option value="lost" ${r===`lost`?`selected`:``}>لم يوفق</option>
              </select>
            </td>
          </tr>`}).join(``);let g=document.getElementById(`resultsBoxesSection`),_=document.getElementById(`resultsBoxesGrid`),v=document.getElementById(`resultsBoxesCandidatesWrap`);if(n.boxMode===`multiple`&&I.boxes.length>1){g.classList.remove(`hidden`);let n=on();_.innerHTML=I.boxes.map(t=>{let r=n[t.id];return`
            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="font-black text-sm text-civic-900">${e(t.name)}</div>
              <div class="text-xs text-slate-600">الإجمالي: <strong>${r.totalBallots}</strong> | صحيح: <strong>${r.validBallots}</strong> | فارغ: <strong>${r.blankBallots}</strong> | باطل: <strong>${r.invalidBallots}</strong></div>
            </div>`}).join(``),v&&(I.boxes.length>1&&t.ranked.length>0?(v.classList.remove(`hidden`),v.innerHTML=`
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h4 class="text-sm font-black text-civic-900">نتائج وترتيب المرشحين في كل صندوق على حدة</h4>
                <span class="text-xs text-slate-500">ترتيب مستقل للمرشحين داخل كل صندوق حسب الأصوات الصحيحة (الأصوات غير الصحيحة منفصلة ولا تُحتسب)</span>
              </div>
              <div class="space-y-4">${I.boxes.map(t=>{let r=n[t.id],i=r.ranked.map((t,n)=>`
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
                </div>`}).join(``)}</div>`):(v.classList.add(`hidden`),v.innerHTML=``))}else g.classList.add(`hidden`),v&&(v.classList.add(`hidden`),v.innerHTML=``);let y=document.getElementById(`committeeDecisionTypeSelect`);y&&(y.value=n.committeeDecisionType||`اعتماد النتيجة وإعلانها`),document.getElementById(`committeeDecisionInput`).value=n.committeeDecision||``;let b=document.getElementById(`resultsTallyEndDate`),x=document.getElementById(`resultsTallyEndTime`);b&&(b.value=n.tallyEndDate||N()),x&&(x.value=n.tallyEndTime||P());let S=document.getElementById(`resultsApprovalDate`),C=document.getElementById(`resultsApprovalTime`);S&&(S.value=n.approvalDate||N()),C&&(C.value=n.approvalTime||P());let ee=document.getElementById(`resultsCommitteeList`);ee.innerHTML=I.committeeMembers.length>0?I.committeeMembers.map(t=>`<div>• <strong>${e(t.name)}</strong> (${e(t.role)})</div>`).join(``):`<span class="text-slate-400">لم تُسجّل بيانات أعضاء اللجنة.</span>`;let w=document.getElementById(`resultsObserversList`);w.innerHTML=I.observers.length>0?I.observers.map(t=>`<div>• <strong>${e(t.name)}</strong> — ${e(t.role)}${t.note?` (${e(t.note)})`:``}</div>`).join(``):`<span class="text-slate-400">لم يُسجّل حضور مراقبين أو مرشحين.</span>`,un(),dn()}function cn(e,t){if(I.resultApproved)return;I.reconciliation&&typeof I.reconciliation==`object`||(I.reconciliation={});let n=t===``?null:parseInt(t,10),r=n!==null&&Number.isInteger(n)&&n>=0?n:null,i=I.reconciliation[e]||{};I.reconciliation[e]={...i,physicalCount:r,updatedAt:new Date().toISOString()};let a=I.ballots.filter(t=>t.boxId===e).length;L(),M(`RECONCILIATION_SET`,e,{boxId:e,physicalCount:r,recordedCount:a,matched:r!==null&&r===a}),un()}function ln(e){if(I.resultApproved)return;let t=document.getElementById(`recOverrideReason_${e}`),n=t?t.value.trim():``;if(!n){z(`يرجى كتابة سبب التجاوز قبل الحفظ.`,`warning`),t&&t.focus();return}I.reconciliation&&typeof I.reconciliation==`object`||(I.reconciliation={});let r=I.reconciliation[e]||{},i=I.ballots.filter(t=>t.boxId===e).length;I.reconciliation[e]={...r,overrideReason:n,updatedAt:new Date().toISOString()},Z(`reconciliation_override`,`⚠️ تجاوز فرق مطابقة الصندوق`,`${e}: ${n}`),L(),M(`RECONCILIATION_OVERRIDE`,e,{boxId:e,physicalCount:r.physicalCount??null,recordedCount:i,reason:n}),un(),z(`تم حفظ مبرر التجاوز وتسجيله في سجل الأحداث.`,`info`)}function un(){let t=document.getElementById(`reconciliationBoxesList`),n=document.getElementById(`reconciliationStatusBadge`);if(!t||!n)return;let r=he(I.boxes,I.ballots,I.reconciliation);r.allClear?(n.className=`px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800`,n.textContent=`المطابقة مكتملة ✓`):(n.className=`px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800`,n.textContent=`تتطلب المطابقة قبل الاعتماد`);let i=new Map;if(Array.isArray(I.mergedFromSources))for(let e of I.mergedFromSources)for(let t of e.boxIds||[])i.set(t,e.deviceId);let a=I.deviceReportedReconciliation&&typeof I.deviceReportedReconciliation==`object`?I.deviceReportedReconciliation:{};t.innerHTML=r.boxes.map(t=>{let n=e(t.boxId),r=i.get(t.boxId),o=a[t.boxId],s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">بانتظار الإدخال</span>`;t.status===`matched`?s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800">مطابق ✓</span>`:t.status===`mismatch_blocked`?s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-800">فرق: ${t.diff>0?`+`+t.diff:t.diff} (مقفل)</span>`:t.status===`mismatch_overridden`&&(s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800">فرق مبرر: ${t.diff>0?`+`+t.diff:t.diff}</span>`);let c=t.status===`mismatch_blocked`||t.status===`mismatch_overridden`,l=o&&typeof o.physicalCount==`number`&&t.physicalCount!==null&&o.physicalCount!==t.physicalCount,u=o&&typeof o.physicalCount==`number`&&t.physicalCount===null;return`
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
              <input type="number" id="recPhysical_${n}" min="0" value="${t.physicalCount===null?t.recordedCount:t.physicalCount}" onchange="updateBoxPhysicalCount('${n}', this.value)" placeholder="أدخل العدد الورقي..." class="w-36 text-xs font-bold" ${I.resultApproved?`disabled`:``}>
              ${t.physicalCount===null&&!I.resultApproved?`<button type="button" onclick="updateBoxPhysicalCount('${n}', document.getElementById('recPhysical_${n}').value)" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold">✓ تأكيد</button>`:``}
            </div>
            ${u?`<p class="text-[11px] font-semibold text-slate-600">ℹ️ العدد المُبلّغ من الجهاز المُصدِّر (معلوماتي فقط): ${o.physicalCount} — يلزم إدخال وتأكيد المنسق.</p>`:``}
            ${l?`<p class="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">⚠️ ملاحظة: الجهاز المُصدِّر (${e(o.deviceId.slice(0,8))}) سجّل عدداً ورقياً (${o.physicalCount}) يختلف عن إدخال المنسق (${t.physicalCount}).</p>`:``}
            ${c?`
              <div class="flex flex-wrap items-center gap-2 pt-1">
                <input type="text" id="recOverrideReason_${n}" aria-label="سبب تجاوز فرق الصندوق" value="${e(t.overrideReason)}" placeholder="اكتب سبب الفرق لتبرير التجاوز..." class="flex-1 min-w-0 text-xs font-semibold" ${I.resultApproved?`disabled`:``}>
                <button type="button" onclick="saveReconciliationOverride('${n}')" class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold" ${I.resultApproved?`disabled`:``}>حفظ التبرير</button>
              </div>
            `:``}
          </div>
        `}).join(``)}function dn(){let t=document.getElementById(`mergeSourcesCard`),n=document.getElementById(`mergeSourcesList`),r=document.getElementById(`mergeSourcesBadge`);if(!t||!n||!r)return;let i=I.mergedFromSources;!Array.isArray(i)||i.length===0?t.classList.add(`hidden`):(t.classList.remove(`hidden`),r.textContent=`${i.length} جهاز`,n.innerHTML=i.map((t,n)=>{let r=t.signatureStatus===`signed`?`<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold">موقّع ECDSA ✓</span>`:`<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-extrabold">غير موقّع (unsigned)</span>`,i=t.keyRotated?`<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-extrabold">🔑 مفتاح مُعاد توليده</span>`:``;return`
          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="font-extrabold text-slate-900">جهاز #${n+1}: ${e(t.deviceId)}</span>
              <span class="text-slate-600 mr-2">الصناديق: ${e((t.boxIds||[]).join(`, `))} | الأوراق: ${t.ballotCount}</span>
            </div>
            <div class="flex items-center gap-1.5">${i}${r}</div>
          </div>
        `}).join(``))}async function fn(t=!1){let n=Vt(),r=I.settings,i=Gt(),a=n.ranked.reduce((e,t)=>e+t.votes,0),o=n.ranked.reduce((e,t)=>e+(t.invalidVotes||0),0),s=I.approvedReportSha256||await rn(),c=n.ranked.map((t,n)=>{let r=t.finalStatus===`winner`?`background:#ecfdf5;color:#065f46;`:t.finalStatus===`runoff`?`background:#fffbeb;color:#92400e;`:`color:#334155;`,i=(t.invalidVotes||0)>0?`font-weight:800;color:#9f1239;background:#fff1f2;`:`color:#94a3b8;`;return`
        <tr>
          <td style="font-weight:800;">${n+1}</td>
          <td style="text-align:right;font-weight:800;color:#0f172a;">${e(t.name)}</td>
          <td>${e(t.symbol||`-`)}</td>
          <td style="font-weight:900;font-size:14px;color:#102a43;">${t.votes}</td>
          <td style="${i}">${t.invalidVotes||0}</td>
          <td style="font-weight:700;">${t.pctValid}%</td>
          <td style="font-weight:800;${r}">${e(Wt(t.finalStatus))}</td>
        </tr>`}).join(``),l=r.boxMode===`multiple`&&I.boxes.length>1?(()=>{let t=on(),r=`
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
              ${I.boxes.map(n=>{let r=t[n.id];return`
                  <tr>
                    <td style="font-weight:700;">${e(n.name)}${Number(n.capacity)>0?` <span style="font-weight:600;color:#475569;font-size:11px;">(السعة: ${Number(n.capacity)})</span>`:``}</td>
                    <td style="font-weight:700;">${r.totalBallots}</td>
                    <td>${r.validBallots}</td>
                    <td>${r.blankBallots}</td>
                    <td>${r.invalidBallots}</td>
                  </tr>`}).join(``)}
            </tbody>
          </table>`;return I.boxes.length<=1||n.ranked.length===0?r:r+I.boxes.map(n=>{let r=t[n.id],i=r.ranked.map((t,n)=>{let r=t.invalidVotes>0?`font-weight:800;color:#9f1239;background:#fff1f2;`:`color:#94a3b8;`;return`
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
            ${(I.committeeMembers.length>0?I.committeeMembers:[{name:``,role:`رئيس لجنة الفرز`},{name:``,role:`عضو لجنة الفرز`},{name:``,role:`عضو لجنة الفرز`}]).map((t,n)=>`
              <tr>
                <td>${n+1}</td>
                <td style="text-align:right;font-weight:700;height:34px;">${e(t.name)}</td>
                <td style="font-weight:700;color:#102a43;">${e(t.role)}</td>
                <td style="height:34px;"></td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `,d=I.observers.length>0?`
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
            ${I.observers.map((t,n)=>`
              <tr>
                <td>${n+1}</td>
                <td style="text-align:right;font-weight:700;">${e(t.name)}</td>
                <td>${e(t.role)}</td>
                <td>${e(t.note||`-`)}</td>
                <td style="height:32px;"></td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `:``,f=Array.isArray(I.pauseLogs)&&I.pauseLogs.length>0?`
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
            ${I.pauseLogs.map((t,n)=>`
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
      `,m=r.committeeDecisionType||`اعتماد النتيجة وإعلانها`,h=r.committeeDecision&&r.committeeDecision.trim()?`<p style="margin:6px 0 0;white-space:pre-line;font-weight:600;">${e(r.committeeDecision.trim())}</p>`:`<p style="margin:6px 0 0;color:#475569;font-weight:600;">لا توجد ملاحظات او قرارات اضافية</p>`,g=`<p style="margin:6px 0 0;font-weight:900;color:#102a43;">القرار: ${e(m)}</p>${h}`,_=[];if(i.electionDateStr&&i.electionDateStr.trim()&&i.electionDateStr!==`غير محدد`&&_.push({label:`تاريخ الانتخابات`,html:`<strong>${e(i.electionDateStr)}</strong>`}),_.push({label:`عدد المرشحين / المقاعد`,html:`<strong>${I.candidates.length}</strong> مرشح — <strong>${r.winnersCount||1}</strong> ${(r.winnersCount||1)===1?`مقعد مطلوب`:`مقاعد مطلوبة`}`}),i.startStr&&i.startStr.trim()&&i.startStr!==`غير محدد`&&_.push({label:`بدء عملية الفرز`,html:`<strong>${e(i.startStr)}</strong>`}),i.endStr&&i.endStr.trim()&&i.endStr!==`غير محدد`&&_.push({label:`نهاية عملية الفرز`,html:`<strong>${e(i.endStr)}</strong>`}),n.quorumEnabled&&n.quorumMin>0&&_.push({label:`الحد الأدنى للنصاب`,html:`<strong>${n.quorumMin}</strong> ورقة / ناخب <span style="font-weight:800;color:${n.quorumMet?`#065f46`:`#9f1239`};">(${n.quorumMet?`مكتمل ✓`:`غير مكتمل ✗`})</span>`}),r.minVotesType&&r.minVotesType!==`none`&&n.requiredMinVotes>0){let t=``;r.minVotesType===`fixed`?t=`<strong>${n.requiredMinVotes}</strong> صوت (رقم ثابت)`:r.minVotesType===`pct_valid`?t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% من الأصوات الصحيحة)`:r.minVotesType===`pct_attendees`?t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% من إجمالي الحضور)`:r.minVotesType===`pct_eligible`&&n.eligible>0&&(t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% ممن لهم حق التصويت)`),t&&_.push({label:`عدد الأصوات اللازمة للفوز`,html:t})}let v=wt();v&&_.push({label:`ضابط الاختيارات بالورقة`,html:`<strong>${e(v)}</strong>`});let y=r.boxMode===`multiple`?`صناديق متعددة (${I.boxes.length} ${I.boxes.length===1?`صندوق`:`صناديق`})`:`صندوق واحد`;_.push({label:`نظام صناديق الاقتراع`,html:`<strong>${e(y)}</strong>`}),n.eligible>0&&_.push({label:`من لهم حق التصويت`,html:`<strong>${n.eligible}</strong> ناخب`}),n.turnoutPct!==null&&_.push({label:`نسبة الحضور (المشاركة)`,html:`<strong>${n.turnoutPct}%</strong> (${n.totalBallots} من ${n.eligible})`});let b=``;for(let e=0;e<_.length;e+=2){let t=_[e],n=_[e+1];b+=n?`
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
              <div class="rh-md5">بصمة SHA-256 للمحضر (${I.resultApproved?`محفوظة عند الاعتماد`:`أولية`}): <code>${s}</code></div>
            </div>
          </td>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="layout-cell">
      <div class="doc-header">
        ${I.resultApproved?`<span class="doc-badge">وثيقة رسمية — محضر فرز وإعلان نتيجة معتمدة</span>`:`<span class="doc-badge" style="background:#d97706;">نتيجة أولية — غير معتمدة نهائياً</span>`}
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
</html>`}async function pn(){if(!I.tallyFinished&&!I.resultApproved){z(`يرجى الضغط على "إنهاء عملية الفرز" أولاً لتفعيل معاينة وطباعة المحضر.`,`warning`);return}let e=await fn(!1),t=document.getElementById(`printPreviewFrame`);if(document.getElementById(`printPreviewModal`).classList.remove(`hidden`),t)try{let n=t.contentWindow.document;n.open(),n.write(e),n.close()}catch{t.srcdoc=e}}function mn(){document.getElementById(`printPreviewModal`).classList.add(`hidden`)}async function hn(){let e=document.getElementById(`printPreviewModal`),t=document.getElementById(`printPreviewFrame`);if(e&&!e.classList.contains(`hidden`)&&t&&t.contentWindow)try{t.contentWindow.focus(),t.contentWindow.print();return}catch{}let n=await fn(!1);try{let e=document.getElementById(`hiddenPrintFrame`),t=e.contentWindow.document;t.open(),t.write(n),t.close(),setTimeout(()=>{e.contentWindow.focus(),e.contentWindow.print()},350)}catch{gn()}}async function gn(){let e=await fn(!0),t=new Blob([e],{type:`text/html;charset=utf-8`}),n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=`محضر-فرز-الانتخابات.html`,document.body.appendChild(r),r.click(),document.body.removeChild(r),setTimeout(()=>URL.revokeObjectURL(n),1e3),z(`تم تحميل ملف محضر الفرز؛ افتحه في المتصفح للطباعة أو الحفظ كـ PDF.`,`success`)}function _n(){let e=Vt(),t=I.settings,n=Gt(),r=[`محضر فرز أصوات: ${t.title||`الانتخابات`}`,`تاريخ الانتخابات: ${n.electionDateStr}`,`بدء الفرز: ${n.startStr} | نهاية الفرز: ${n.endStr}`,`----------------------------------------`,`إجمالي الأوراق المفروزة: ${e.totalBallots}`,`الأصوات الصحيحة: ${e.validBallots}`,`الأوراق الفارغة: ${e.blankBallots}`,`الأصوات الباطلة: ${e.invalidBallots}`,`----------------------------------------`,`نتائج المرشحين:`];e.ranked.forEach((e,t)=>{let n=(e.invalidVotes||0)>0?` | غير صحيح: ${e.invalidVotes}`:``;r.push(`${t+1}. ${e.name}${e.symbol?` (`+e.symbol+`)`:``}: ${e.votes} صوت صحيح (${e.pctValid}%)${n} - [${Wt(e.finalStatus)}]`)}),t.committeeDecision&&t.committeeDecision.trim()&&(r.push(`----------------------------------------`),r.push(`قرار اللجنة: ${t.committeeDecision.trim()}`)),r.push(`----------------------------------------`),r.push(`تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me), واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه`);let i=r.join(`
`),a=document.createElement(`textarea`);a.value=i,a.style.position=`fixed`,a.style.opacity=`0`,document.body.appendChild(a),a.select();try{document.execCommand(`copy`),z(`تم نسخ نص المحضر إلى الحافظة بنجاح`,`success`)}catch{z(`تعذر النسخ التلقائي، يمكنك تحديد النص يدوياً.`,`warning`)}document.body.removeChild(a)}function vn(){let e=Vt(),t=I.settings,n=Gt(),r=e.ranked.reduce((e,t)=>e+t.votes,0),i=e.ranked.reduce((e,t)=>e+(t.invalidVotes||0),0),a=e.totalBallots>0?(e.validBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,o=e.totalBallots>0?(e.blankBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,s=e.totalBallots>0?(e.invalidBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,c=[[`بيانات وضوابط محضر الفرز`,`القيمة`],[`اسم الانتخابات / اللجنة`,t.title||`الانتخابات`],[`تاريخ الانتخابات`,n.electionDateStr],[`موعد بدء الفرز`,n.startStr],[`موعد نهاية الفرز`,n.endStr],[`حالة الفرز والاعتماد`,I.resultApproved?`معتمد نهائياً`:I.tallyFinished?`نتيجة أولية (تم إنهاء الفرز قبل الاعتماد)`:`جاري الفرز`],[`قرار لجنة الفرز`,t.committeeDecisionType||`اعتماد النتيجة وإعلانها`],[`عدد المرشحين`,I.candidates.length],[`عدد المقاعد / الفائزين المطلوبين`,t.winnersCount||1],[`نظام صناديق الاقتراع`,t.boxMode===`multiple`?`صناديق متعددة (${I.boxes.length})`:`صندوق واحد`]];n.approvalStr&&c.splice(6,0,[`تاريخ وساعة الاعتماد والإعلان`,n.approvalStr]);let l=wt();if(l&&c.push([`ضابط الاختيارات بالورقة`,l]),e.quorumEnabled&&e.quorumMin>0&&c.push([`الحد الأدنى للنصاب القانوني`,`${e.quorumMin} (${e.quorumMet?`مكتمل`:`غير مكتمل`})`]),t.minVotesType&&t.minVotesType!==`none`&&e.requiredMinVotes>0){let n=`${e.requiredMinVotes} صوت`;t.minVotesType===`fixed`?n+=` (رقم ثابت)`:t.minVotesType===`pct_valid`?n+=` (${t.minVotesValue||0}% من الأصوات الصحيحة)`:t.minVotesType===`pct_attendees`?n+=` (${t.minVotesValue||0}% من إجمالي الحضور)`:t.minVotesType===`pct_eligible`&&(n+=` (${t.minVotesValue||0}% ممن لهم حق التصويت)`),c.push([`عدد الأصوات اللازمة للفوز`,n])}if(e.eligible>0&&c.push([`إجمالي من لهم حق التصويت`,e.eligible]),e.turnoutPct!==null&&c.push([`نسبة الحضور (المشاركة)`,`${e.turnoutPct}% (${e.totalBallots} من ${e.eligible})`]),c.push([],[`ملخص الأصوات`,`العدد`,`النسبة من الإجمالي`],[`إجمالي الأوراق المفروزة`,e.totalBallots,`100%`],[`الأصوات الصحيحة`,e.validBallots,a],[`الأوراق الفارغة`,e.blankBallots,o],[`الأصوات الباطلة`,e.invalidBallots,s],[],[`الترتيب`,`اسم المرشح`,`الرمز / الرقم`,`الأصوات الصحيحة`,`الأصوات غير الصحيحة`,`النسبة من الصحيحة`,`النتيجة`]),e.ranked.forEach((e,t)=>{c.push([t+1,e.name,e.symbol||`-`,e.votes,e.invalidVotes||0,`${e.pctValid}%`,Wt(e.finalStatus)])}),c.push([``,`إجمالي الأصوات الممنوحة للمرشحين`,``,r,i,`100%`,``]),t.boxMode===`multiple`&&I.boxes.length>1){let t=on();c.push([]),c.push([`تفصيل صناديق الاقتراع`,`السعة التقديرية`,`إجمالي الأوراق`,`صحيح`,`فارغ`,`باطل`]),I.boxes.forEach(e=>{let n=t[e.id];c.push([e.name,Number(e.capacity)>0?Number(e.capacity):`-`,n.totalBallots,n.validBallots,n.blankBallots,n.invalidBallots])}),e.ranked.length>0&&I.boxes.forEach(e=>{let n=t[e.id];c.push([]),c.push([`نتائج وترتيب المرشحين في الصندوق`,e.name,`إجمالي الأوراق: ${n.totalBallots}`,`صحيح: ${n.validBallots}`,`فارغ: ${n.blankBallots}`,`باطل: ${n.invalidBallots}`]),c.push([`الترتيب في الصندوق`,`اسم المرشح`,`الرمز / الرقم`,`أصوات صحيحة`,`أصوات غير صحيحة`,`النسبة (من الصحيحة)`]),n.ranked.forEach((e,t)=>{c.push([t+1,e.name,e.symbol||`-`,e.votes,e.invalidVotes,`${e.pctValid}%`])}),c.push([``,`إجمالي الأصوات الممنوحة للمرشحين في الصندوق`,``,n.totalValidVotes,n.totalInvalidVotes,``])})}if(c.push([]),c.push([`أعضاء اللجنة الانتخابية (لجنة الفرز)`]),c.push([`م`,`الاسم`,`الصفة في اللجنة`]),I.committeeMembers.length>0?I.committeeMembers.forEach((e,t)=>c.push([t+1,e.name,e.role])):c.push([`-`,`لم يتم تسجيل أعضاء لجنة الفرز`,`-`]),c.push([]),c.push([`المراقبون والحضور أثناء الفرز (مراقبون / ممثلو مرشحين / مرشحون)`]),c.push([`م`,`الاسم`,`الصفة`,`البيان / التوكيل`]),I.observers.length>0?I.observers.forEach((e,t)=>c.push([t+1,e.name,e.role,e.note||`-`])):c.push([`-`,`لم يتم تسجيل حضور مراقبين أو ممثلين`,`-`,`-`]),c.push([]),c.push([`قرار لجنة الفرز`,t.committeeDecisionType||`اعتماد النتيجة وإعلانها`]),c.push([`ملاحظات لجنة الفرز`,t.committeeDecision&&t.committeeDecision.trim()?t.committeeDecision.trim():`لا توجد ملاحظات او قرارات اضافية`]),Array.isArray(I.pauseLogs)&&I.pauseLogs.length>0&&(c.push([]),c.push([`سجل إيقاف واستئناف عملية الفرز`]),c.push([`م`,`سبب الإيقاف`,`تاريخ ووقت الإيقاف`,`تاريخ ووقت الاستئناف`,`الحالة`]),I.pauseLogs.forEach((e,t)=>{let n=[e.pausedDate,e.pausedAt].filter(Boolean).join(` `)||`-`,r=[e.resumedDate,e.resumedAt].filter(Boolean).join(` `)||`-`,i=e.resumedIso?`تم الاستئناف`:`متوقف حالياً`;c.push([t+1,e.reason||`-`,n,r,i])})),Array.isArray(I.workflowLogs)&&I.workflowLogs.length>0&&(c.push([]),c.push([`سجل مراحل إنهاء وإعادة فتح واعتماد الفرز`]),c.push([`م`,`الإجراء`,`السبب / البيان`,`التاريخ`,`الوقت`,`الطابع الزمني (ISO)`]),I.workflowLogs.forEach((e,t)=>{c.push([t+1,e.label||e.action||`-`,e.reason||`-`,e.date||`-`,e.time||`-`,e.iso||`-`])})),I.ballots.length>0){let e=new Map(I.boxes.map(e=>[e.id,e.name])),n=new Map(I.candidates.map(e=>[e.id,e.name+(e.symbol?` (${e.symbol})`:``)]));c.push([]),c.push([`سجل الأوراق المفروزة التفصيلي`]),c.push([`رقم الورقة`,`الصندوق`,`النوع`,`المرشحون المختارون`,`وقت التسجيل`]),I.ballots.forEach((r,i)=>{let a=r.type===`valid`?`صوت صحيح`:r.type===`blank`?`ورقة فارغة`:`صوت باطل`,o=Array.isArray(r.candidateIds)&&r.candidateIds.length>0?r.candidateIds.map(e=>n.get(e)||e).join(` + `):`-`,s=t.boxMode===`multiple`&&r.boxId?e.get(r.boxId)||r.boxId:`صندوق 1`;c.push([i+1,s,a,o,r.timestamp||`-`])})}let u=c.reduce((e,t)=>Math.max(e,t.length),0),d=Array(u).fill(``);d.push(`تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me), واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه`),c.unshift(d,[]);let f=`﻿`+c.map(e=>e.map(e=>`"${String(e??``).replace(/"/g,`""`)}"`).join(`,`)).join(`\r
`),p=new Blob([f],{type:`text/csv;charset=utf-8;`}),m=URL.createObjectURL(p),h=document.createElement(`a`);h.href=m,h.download=`نتيجة-فرز-${(t.title||`الانتخابات`).replace(/\s+/g,`-`)}.csv`,document.body.appendChild(h),h.click(),document.body.removeChild(h),setTimeout(()=>URL.revokeObjectURL(m),1e3),z(`تم تصدير ملف الإكسل (CSV) بكافة البيانات بنجاح`,`success`)}async function yn(){let e=await S();return e&&e.rotated&&(Z(`key_rotated`,`🔑 إعادة توليد مفتاح التوقيع الرقمي`,`تم فقدان المفتاح السابق (${(e.previousThumbprint||``).slice(0,12)}...) وتوليد مفتاح جديد`),L(),await M(`KEY_ROTATED`,null,{previousThumbprint:e.previousThumbprint||``,newThumbprint:e.newThumbprint||``,reason:`indexeddb_key_lost`}),z(`تنبيه: تم فقدان مفتاح التوقيع السابق وإعادة توليد مفتاح جديد؛ يُرجى التحقق عبر المطابقة الورقية.`,`warning`)),e}async function bn(){await xe;let e=await yn(),t=await ae({state:I,deviceId:k,appVersion:Ce(),keyPair:e}),n=JSON.stringify(t,null,2),r=new Blob([n],{type:`application/json;charset=utf-8`}),i=URL.createObjectURL(r),a=document.createElement(`a`);a.href=i,a.download=`farz-export-${k.slice(0,8)}-${N()}.json`,document.body.appendChild(a),a.click(),document.body.removeChild(a),setTimeout(()=>URL.revokeObjectURL(i),1e3),t.signature&&t.signature.status===`signed`?z(`تم تصدير حزمة الجهاز موقّعة رقمياً (ECDSA P-256) بنجاح`,`success`):z(`تم تصدير الحزمة (غير موقّعة رقمياً — unsigned)`,`warning`)}function xn(e,t){I={...F(),...e.mergedState,schemaVersion:2,deviceId:k},j.clear(),De(),L(),V(),e.warnings&&e.warnings.length>0?z(`تم دمج ${t} ملف بنجاح مع تنبيهات: ${e.warnings[0]}`,`warning`):z(`تم دمج ${t} ملف بنجاح والتحقق من التوقيعات وسلاسل الأحداث!`,`success`)}var $=[],Sn=``;function Cn(){let e=document.getElementById(`dataSelectedFilesInfo`);e&&($.length===0?(e.classList.add(`hidden`),e.textContent=``):(e.classList.remove(`hidden`),e.textContent=`الملفات المختارة (${$.length}): ${$.map(e=>e.name).join(`، `)}`))}function wn(e){Sn=e,$=[];let t=document.getElementById(`dataActionModal`),n=document.getElementById(`dataActionModalTitle`),r=document.getElementById(`dataActionModalDesc`),i=document.getElementById(`dataActionMetaInfo`),a=document.getElementById(`dataDropzoneWrap`),o=document.getElementById(`dataDropzoneInput`),s=document.getElementById(`dataDropzoneTitle`),c=document.getElementById(`dataDropzoneHint`),l=document.getElementById(`dataActionPrimaryBtn`);t&&n&&r&&l&&(o&&(o.value=``),Cn(),e===`export`?(n.textContent=`📤 تصدير بيانات الجهاز (JSON)`,r.textContent=`يُصدر هذا الخيار ملف JSON يحتوي على الصناديق والأوراق وسجل الأحداث المتسلسل (SHA-256)، ويُوقَّع رقمياً بمفتاح الجهاز (ECDSA P-256) لنقله عبر USB أو الشبكة المحلية إلى جهاز المنسق أو لحفظه كنسخة احتياطية.`,i&&(i.classList.remove(`hidden`),i.textContent=`معرّف الجهاز: ${k.slice(0,8)}... | الصناديق: ${(I.boxes||[]).length} | الأوراق: ${(I.ballots||[]).length} | الأحداث: ${(I.events||[]).length}`),a&&a.classList.add(`hidden`),l.textContent=`📤 تنزيل ملف التصدير`,l.className=`px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-extrabold`,l.onclick=async()=>{Tn(),await bn()}):e===`merge`?(n.textContent=`🔀 دمج ملفات الأجهزة (جهاز المنسق)`,r.textContent=`ارفع ملفات التصدير (JSON) القادمة من عدة أجهزة عدّ؛ يتحقق التطبيق من تطابق الإعدادات وسلامة التوقيعات الرقمية وسلاسل الأحداث، ويرفض أي تعارض في أرقام الصناديق قبل حساب النتيجة المجمّعة.`,i&&i.classList.add(`hidden`),a&&a.classList.remove(`hidden`),o&&(o.multiple=!0),s&&(s.textContent=`اسحب ملفات الأجهزة (JSON) وأفلتها هنا، أو اضغط لاختيار عدة ملفات`),c&&(c.textContent=`يمكنك اختيار ملف واحد أو عدة ملفات معاً من أجهزة مختلفة`),l.textContent=`🔀 بدء الدمج والتحقق`,l.className=`px-5 py-2 rounded-xl bg-civic-900 hover:bg-civic-800 text-white text-xs sm:text-sm font-extrabold`,l.onclick=async()=>{if($.length===0){z(`يرجى اختيار أو إفلات ملف JSON واحد على الأقل للدمج.`,`warning`);return}let e=[...$];Tn(),await Dn(e)}):e===`restore`&&(n.textContent=`📥 استعادة نسخة احتياطية (إعادة ضبط)`,r.textContent=`يستعيد هذا الخيار نسخة احتياطية كاملة (JSON) من هذا الإصدار أو من الإصدار السابق (v3). تنبيه: ستُستبدل البيانات الحالية على هذا الجهاز بعد خطوة التأكيد.`,i&&i.classList.add(`hidden`),a&&a.classList.remove(`hidden`),o&&(o.multiple=!1),s&&(s.textContent=`اسحب ملف النسخة الاحتياطية (JSON) وأفلته هنا، أو اضغط للاختيار`),c&&(c.textContent=`يتم التحقق من صحة جميع الحقول قبل استبدال البيانات`),l.textContent=`📥 استعادة النسخة`,l.className=`px-5 py-2 rounded-xl bg-civic-900 hover:bg-civic-800 text-white text-xs sm:text-sm font-extrabold`,l.onclick=()=>{if($.length===0){z(`يرجى اختيار أو إفلات ملف النسخة الاحتياطية (JSON).`,`warning`);return}let e=$[0];Tn(),On(e)}),t.classList.remove(`hidden`))}function Tn(){let e=document.getElementById(`dataActionModal`);e&&e.classList.add(`hidden`),$=[],Sn=``}function En(){let e=document.getElementById(`dataDropzone`),t=document.getElementById(`dataDropzoneInput`);e&&t&&(t.addEventListener(`change`,e=>{$=Array.from(e.target&&e.target.files||[]),Cn()}),e.addEventListener(`dragover`,t=>{t.preventDefault(),e.classList.add(`border-civic-600`,`bg-civic-100`)}),e.addEventListener(`dragleave`,()=>{e.classList.remove(`border-civic-600`,`bg-civic-100`)}),e.addEventListener(`drop`,t=>{t.preventDefault(),e.classList.remove(`border-civic-600`,`bg-civic-100`);let n=Array.from(t.dataTransfer&&t.dataTransfer.files||[]);n.length!==0&&($=Sn===`restore`?[n[0]]:n,Cn())}))}async function Dn(e){let t=e&&e.target,n=t?Array.from(e.target.files||[]):Array.from(e||[]);if(n.length!==0){try{let r=await Promise.all(n.map(async e=>{let t=await e.text();return JSON.parse(t)})),i=Array.isArray(I.settings?.deviceKeyRegistry)?I.settings.deviceKeyRegistry:[],a=await me(r,{deviceKeyRegistry:i});if(!a.ok&&a.needsConfirmation){kn(`تحذير: استبدال تصدير أقدم لنفس الجهاز`,a.errors.join(`
`),async()=>{let e=await me(r,{allowSameDeviceReplace:!0,deviceKeyRegistry:i});e.ok?xn(e,n.length):z(e.errors[0]||`فشل دمج الملفات.`,`error`)}),t&&(e.target.value=``);return}if(!a.ok){z(a.errors[0]||`فشل دمج الملفات؛ راجع التفاصيل.`,`error`),kn(`فشل دمج ملفات الأجهزة`,a.errors.join(`
`),()=>{}),t&&(e.target.value=``);return}xn(a,n.length)}catch{z(`تعذر قراءة أحد ملفات JSON المختارة للدمج.`,`error`)}t&&(e.target.value=``)}}function On(e){let t=e&&e.target,n=t?e.target.files&&e.target.files[0]:e;if(!n)return;let r=new FileReader;r.onload=n=>{try{let r=JSON.parse(n.target.result),i=pe(r);if(!i.valid){z(i.errors[0]||`ملف JSON غير صالح.`,`error`),t&&(e.target.value=``);return}let a=i.format===`legacy`&&r.data&&typeof r.data==`object`?r.data:r;kn(`تأكيد استعادة نسخة كاملة (إعادة ضبط)`,`تنبيه: استعادة النسخة ستستبدل كافة البيانات الحالية على هذا الجهاز. إذا كنت تريد دمج صناديق عدة أجهزة، استخدم زر «دمج ملفات الأجهزة». هل تريد المتابعة؟`,()=>{let e=F(),t=Array.isArray(a.boxes)&&a.boxes.length?a.boxes:e.boxes;I={...e,...a,schemaVersion:2,deviceId:k,settings:{...e.settings,...a.settings||{}},boxes:t,activeBoxId:a.activeBoxId&&t.some(e=>e.id===a.activeBoxId)?a.activeBoxId:t[0].id,candidates:Array.isArray(a.candidates)?a.candidates:[],committeeMembers:Array.isArray(a.committeeMembers)?a.committeeMembers:[],observers:Array.isArray(a.observers)?a.observers:[],ballots:Array.isArray(a.ballots)?a.ballots:[],statusOverrides:a.statusOverrides&&typeof a.statusOverrides==`object`?a.statusOverrides:{},tallyPaused:!!a.tallyPaused,pauseLogs:Array.isArray(a.pauseLogs)?a.pauseLogs:[],tallyFinished:!!(a.tallyFinished||a.resultApproved),tallyFinishedIso:a.tallyFinishedIso||``,resultApproved:!!a.resultApproved,approvedIso:a.approvedIso||``,approvedReportSha256:a.approvedReportSha256||``,workflowLogs:Array.isArray(a.workflowLogs)?a.workflowLogs:[],reconciliation:a.reconciliation&&typeof a.reconciliation==`object`?a.reconciliation:{},events:Array.isArray(a.events)?a.events:[],mergedFromSources:Array.isArray(a.mergedFromSources)?a.mergedFromSources:null},j.clear(),De(),L(),V(),z(`تمت استعادة النسخة بنجاح`,`success`)})}catch{z(`تعذر قراءة الملف؛ تأكد أنه ملف JSON صحيح تم تصديره من تطبيق فرز.`,`error`)}t&&(e.target.value=``)},r.readAsText(n)}function kn(e,t,n){document.getElementById(`confirmModalTitle`).textContent=e,document.getElementById(`confirmModalMessage`).textContent=t,be=n,document.getElementById(`confirmModal`).classList.remove(`hidden`)}function An(){document.getElementById(`confirmModal`).classList.add(`hidden`),be=null}document.getElementById(`confirmModalActionBtn`).addEventListener(`click`,()=>{typeof be==`function`&&be(),An()});function jn(){kn(`تأكيد أول: مسح كافة النتائج والبدء من جديد`,`سيتم مسح جميع النتائج والمرشحين والأصوات وكافة البيانات المخزنة محلياً على جهازك والبدء من جديد. هل تريد المتابعة للخطوة الثانية؟`,()=>{Mn()})}function Mn(){let e=document.getElementById(`resetConfirmWordInput`);e&&(e.value=``),Fn();let t=document.getElementById(`resetWordConfirmModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function Nn(){let e=document.getElementById(`resetWordConfirmModal`);e&&e.classList.add(`hidden`)}function Pn(e){let t=String(e||``).trim();return t===`تأكيد`||t===`تاكيد`}function Fn(){let e=document.getElementById(`resetConfirmWordInput`),t=document.getElementById(`resetConfirmWordBtn`),n=e?Pn(e.value):!1;return t&&(t.disabled=!n,t.style.opacity=n?``:`0.45`,t.style.cursor=n?`pointer`:`not-allowed`),n}function In(){if(Fn()){Nn();try{localStorage.removeItem(ge)}catch{}j.clear(),I=F(),De(),L(),V(),window.scrollTo({top:0,behavior:`smooth`}),z(`تم مسح كافة البيانات المخزنة محلياً والبدء من جديد`,`info`)}else{z(`يرجى كتابة كلمة (تأكيد) بشكل صحيح لإتمام المسح.`,`warning`);let e=document.getElementById(`resetConfirmWordInput`);e&&e.focus()}}function Ln(){let e=document.getElementById(`helpGuideModal`);e&&e.classList.remove(`hidden`)}function Rn(){let e=document.getElementById(`helpGuideModal`);e&&e.classList.add(`hidden`)}function zn(){let e=document.getElementById(`aboutFarzModal`);e&&e.classList.remove(`hidden`)}function Bn(){let e=document.getElementById(`aboutFarzModal`);e&&e.classList.add(`hidden`)}function Vn(){let e=document.getElementById(`licenseModal`);e&&e.classList.remove(`hidden`)}function Hn(){let e=document.getElementById(`licenseModal`);e&&e.classList.add(`hidden`)}function Un(){for(let e of[`bulkModal`,`editCandidateModal`,`printPreviewModal`,`dataActionModal`,`confirmModal`,`pauseTallyModal`,`reopenTallyModal`,`resetWordConfirmModal`,`helpGuideModal`,`aboutFarzModal`,`licenseModal`,`installPwaModal`,`zipPackageModal`]){let t=document.getElementById(e);if(t&&!t.classList.contains(`hidden`))return t}return null}function Wn(){return Un()!==null}document.addEventListener(`keydown`,e=>{if(e.key===`Tab`){let t=Un();if(t){let n=Array.from(t.querySelectorAll(`button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])`)).filter(e=>e.offsetParent!==null);if(n.length>0){let t=n[0],r=n[n.length-1];e.shiftKey&&document.activeElement===t?(e.preventDefault(),r.focus()):!e.shiftKey&&document.activeElement===r&&(e.preventDefault(),t.focus())}return}}if(e.key===`Escape`){Qe(),nt(),mn(),Tn(),An(),Nt(),en(),Nn(),Rn(),Bn(),Hn(),Qn(),ar();return}if(e.repeat||Wn()||I.stage!==`tally`)return;let t=e.target&&e.target.tagName?e.target.tagName.toUpperCase():``;if(t!==`INPUT`&&t!==`TEXTAREA`&&t!==`SELECT`){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()===`z`)e.preventDefault(),It();else if((e.ctrlKey||e.metaKey)&&e.key===`Enter`)e.preventDefault(),kn(`الانتقال إلى شاشة النتيجة`,`هل تريد إنهاء الفرز المباشر والانتقال إلى شاشة النتيجة؟`,()=>Bt());else if(!(e.ctrlKey||e.metaKey||e.altKey)&&!(I.tallyPaused||I.tallyFinished||I.resultApproved)){if(e.key===`0`||e.key===`٠`||e.code===`Digit0`||e.code===`Numpad0`)e.preventDefault(),kt();else if(e.key>=`1`&&e.key<=`9`){if(I.candidates.length<=9){let t=parseInt(e.key,10)-1;I.candidates[t]&&(e.preventDefault(),St(I.candidates[t].id))}}else e.key===`Enter`?(e.preventDefault(),Ot()):(e.key.toLowerCase()===`x`||e.key===`ء`||e.code===`KeyX`)&&(e.preventDefault(),At())}}});function Gn(e){return new Promise(t=>{try{let n=document.createElement(`canvas`);n.width=e,n.height=e;let r=n.getContext(`2d`);r.fillStyle=`#102a43`,r.fillRect(0,0,e,e),r.fillStyle=`#10b981`,r.font=`bold ${Math.round(e*.42)}px Cairo, sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(`فرز`,e/2,e/2),n.toBlob(e=>t(e),`image/png`)}catch{t(null)}})}async function Kn(){try{if((window.location.protocol===`http:`||window.location.protocol===`https:`)&&window.location.href!==`about:srcdoc`){let e=document.getElementById(`pwaManifestLink`);e&&e.getAttribute(`href`)!==`./manifest.json`&&e.setAttribute(`href`,`./manifest.json`),`serviceWorker`in navigator&&navigator.serviceWorker.register(`./sw.js`,{scope:`./`}).catch(e=>{console.warn(`تعذر تسجيل Service Worker:`,e)});return}let e=document.getElementById(`appleTouchIconLink`),t=document.getElementById(`faviconLink`);e&&(e.href=O),t&&(t.href=O);let n=await new Promise(e=>{let t=new Image;t.onload=()=>e(!0),t.onerror=()=>e(!1),t.src=O}),r=[];if(n)r=[{src:O,sizes:`192x192`,type:`image/jpeg`,purpose:`any`},{src:O,sizes:`512x512`,type:`image/jpeg`,purpose:`any maskable`}];else{let[e,t]=await Promise.all([Gn(192),Gn(512)]);e&&r.push({src:URL.createObjectURL(e),sizes:`192x192`,type:`image/png`,purpose:`any`}),t&&r.push({src:URL.createObjectURL(t),sizes:`512x512`,type:`image/png`,purpose:`any maskable`})}let i={name:`فرز | تطبيق فرز أصوات الانتخابات الإلكتروني`,short_name:`فرز`,description:`تطبيق الفرز الإلكتروني للأصوات الورقية في الانتخابات واللجان - يعمل بدون إنترنت`,start_url:window.location.href,display:`standalone`,orientation:`any`,dir:`rtl`,lang:`ar`,background_color:`#f8fafc`,theme_color:`#102a43`,icons:r},a=`data:application/manifest+json;charset=utf-8,`+encodeURIComponent(JSON.stringify(i)),o=document.getElementById(`pwaManifestLink`);o&&o.setAttribute(`href`,a)}catch(e){console.warn(`تعذر إعداد ملف تعريف PWA الديناميكي:`,e)}}function qn(){return window.matchMedia(`(display-mode: standalone)`).matches||window.navigator.standalone===!0}function Jn(){let e=navigator.userAgent||``,t=`desktop`;/iPad|iPhone|iPod/.test(e)||navigator.platform===`MacIntel`&&navigator.maxTouchPoints>1?t=`ios`:/Android/i.test(e)&&(t=`android`);let n={android:document.getElementById(`pwaGuideAndroid`),ios:document.getElementById(`pwaGuideIos`),desktop:document.getElementById(`pwaGuideDesktop`)};Object.entries(n).forEach(([e,n])=>{if(!n)return;let r=n.querySelector(`.device-current-badge`);e===t?(n.classList.add(`border-emerald-500`,`bg-emerald-50`),r&&r.classList.remove(`hidden`)):(n.classList.remove(`border-emerald-500`,`bg-emerald-50`),r&&r.classList.add(`hidden`))})}function Yn(){let e=document.getElementById(`pwaConnectionBadge`);e&&(navigator.onLine?(e.className=`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200/80`,e.innerHTML=`<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span><span>جاهز للعمل بدون إنترنت</span>`):(e.className=`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200`,e.innerHTML=`<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span><span>وضع الأوفلاين (محفوظ محلياً)</span>`))}function Xn(){let e=qn(),t=document.getElementById(`nativeInstallPromptBox`),n=document.getElementById(`alreadyInstalledBox`),r=document.getElementById(`installPwaBtnLabel`),i=document.getElementById(`pwaSwStatusTitle`),a=document.getElementById(`pwaSwStatusSub`),o=document.getElementById(`pwaPromoBanner`);if(n&&n.classList.toggle(`hidden`,!e),t&&t.classList.toggle(`hidden`,e||!A),r&&(r.textContent=e?`مثبّت ✓`:A?`تثبيت التطبيق الآن`:`تثبيت التطبيق`),i&&a&&(e?(i.textContent=`✓ مُثبّت ويعمل`,a.textContent=`وضع التطبيق المستقل`):(i.textContent=`جاهز للتثبيت`,a.textContent=`Standalone PWA`)),o){let t=localStorage.getItem(ve)===`1`;o.classList.toggle(`hidden`,e||t)}}function Zn(){Jn(),Xn();let e=document.getElementById(`installPwaModal`);e&&e.classList.remove(`hidden`)}function Qn(){let e=document.getElementById(`installPwaModal`);e&&e.classList.add(`hidden`);try{localStorage.setItem(_e,`1`)}catch{}}function $n(){let e=document.getElementById(`pwaPromoBanner`);e&&e.classList.add(`hidden`);try{localStorage.setItem(ve,`1`)}catch{}}async function er(){if(!A)Zn();else try{A.prompt();let e=await A.userChoice;e&&e.outcome===`accepted`&&(z(`جاري تثبيت تطبيق (فرز) على جهازك...`,`success`),Qn())}catch(e){console.warn(`تعذر تشغيل مطالبة التثبيت:`,e)}finally{A=null,Xn()}}function tr(){A?er():Zn()}window.addEventListener(`beforeinstallprompt`,e=>{e.preventDefault(),A=e,Xn()}),window.addEventListener(`appinstalled`,()=>{A=null,Xn(),Qn(),z(`تم تثبيت تطبيق (فرز) على جهازك بنجاح!`,`success`)}),window.addEventListener(`online`,Yn),window.addEventListener(`offline`,Yn);function nr(e){let t=new TextEncoder,n=new Uint32Array(256);for(let e=0;e<256;e++){let t=e;for(let e=0;e<8;e++)t=t&1?0xedb88320^t>>>1:t>>>1;n[e]=t>>>0}function r(e){let t=0xffffffff;for(let r=0;r<e.length;r++)t=n[(t^e[r])&255]^t>>>8;return(t^0xffffffff)>>>0}let i=new Date,a=(i.getHours()&31)<<11|(i.getMinutes()&63)<<5|Math.floor(i.getSeconds()/2)&31,o=(Math.max(1980,i.getFullYear())-1980&127)<<9|(i.getMonth()+1&15)<<5|i.getDate()&31,s=[],c=[],l=0;for(let n of e){let e=t.encode(n.name),i=t.encode(n.content),u=r(i),d=i.length,f=new Uint8Array(30+e.length),p=new DataView(f.buffer);p.setUint32(0,67324752,!0),p.setUint16(4,20,!0),p.setUint16(6,2048,!0),p.setUint16(8,0,!0),p.setUint16(10,a,!0),p.setUint16(12,o,!0),p.setUint32(14,u,!0),p.setUint32(18,d,!0),p.setUint32(22,d,!0),p.setUint16(26,e.length,!0),p.setUint16(28,0,!0),f.set(e,30),s.push(f,i);let m=new Uint8Array(46+e.length),h=new DataView(m.buffer);h.setUint32(0,33639248,!0),h.setUint16(4,20,!0),h.setUint16(6,20,!0),h.setUint16(8,2048,!0),h.setUint16(10,0,!0),h.setUint16(12,a,!0),h.setUint16(14,o,!0),h.setUint32(16,u,!0),h.setUint32(20,d,!0),h.setUint32(24,d,!0),h.setUint16(28,e.length,!0),h.setUint16(30,0,!0),h.setUint16(32,0,!0),h.setUint16(34,0,!0),h.setUint16(36,0,!0),h.setUint32(38,0,!0),h.setUint32(42,l,!0),m.set(e,46),c.push(m),l+=f.length+i.length}let u=c.reduce((e,t)=>e+t.length,0),d=new Uint8Array(22),f=new DataView(d.buffer);return f.setUint32(0,0x6054b50,!0),f.setUint16(4,0,!0),f.setUint16(6,0,!0),f.setUint16(8,e.length,!0),f.setUint16(10,e.length,!0),f.setUint32(12,u,!0),f.setUint32(16,l,!0),f.setUint16(20,0,!0),new Blob([...s,...c,d],{type:`application/zip`})}function rr(){let e=document.documentElement.cloneNode(!0);[`bulkModal`,`editModal`,`printPreviewModal`,`confirmModal`,`installPwaModal`,`zipPackageModal`].forEach(t=>{let n=e.querySelector(`#`+t);n&&n.classList.add(`hidden`)});let t=e.querySelector(`#pwaManifestLink`);t&&t.setAttribute(`href`,`./manifest.json`);let n=e.querySelector(`#toastContainer`);return n&&(n.innerHTML=``),`<!DOCTYPE html>
`+e.outerHTML}var ir=[];function ar(){let e=document.getElementById(`zipPackageModal`);e&&e.classList.add(`hidden`)}function or(e){let t=ir[e];if(!t)return;let n=new Blob([t.content],{type:`text/plain;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=t.shortName,document.body.appendChild(i),i.click(),document.body.removeChild(i),setTimeout(()=>URL.revokeObjectURL(r),1e3),z(`تم تنزيل ${t.shortName}`,`success`)}function sr(e){let t=ir[e];if(!t)return;let n=document.createElement(`textarea`);n.value=t.content,n.style.position=`fixed`,n.style.opacity=`0`,document.body.appendChild(n),n.select();try{document.execCommand(`copy`),z(`تم نسخ محتوى ${t.shortName} إلى الحافظة`,`success`)}catch{z(`تعذر النسخ التلقائي.`,`warning`)}document.body.removeChild(n)}function cr(e){return new Promise(t=>{let n=new FileReader;n.onloadend=()=>t(n.result||`#`),n.onerror=()=>t(`#`),n.readAsDataURL(e)})}async function lr(){let t=`const CACHE_NAME = 'farz-pwa-v3';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  '${O}'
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
`,n=JSON.stringify({name:`فرز | تطبيق فرز أصوات الانتخابات الإلكتروني`,short_name:`فرز`,description:`تطبيق الفرز الإلكتروني للأصوات الورقية في الانتخابات واللجان - يعمل بدون إنترنت`,start_url:`./index.html`,scope:`./`,display:`standalone`,orientation:`any`,dir:`rtl`,lang:`ar`,background_color:`#f8fafc`,theme_color:`#102a43`,categories:[`utilities`,`productivity`],icons:[{src:O,sizes:`192x192`,type:`image/jpeg`,purpose:`any`},{src:O,sizes:`512x512`,type:`image/jpeg`,purpose:`any maskable`}]},null,2);try{ir=[{name:`farz-app/index.html`,shortName:`index.html`,desc:`الصفحة الرئيسية والتطبيق الكامل`,content:rr()},{name:`farz-app/manifest.json`,shortName:`manifest.json`,desc:`ملف تعريف PWA وأيقونة التطبيق`,content:n},{name:`farz-app/sw.js`,shortName:`sw.js`,desc:`ملف العمل بدون إنترنت (Service Worker)`,content:t},{name:`farz-app/README.md`,shortName:`README.md`,desc:`دليل التشغيل والرفع على الاستضافة`,content:`# تطبيق (فرز) — نظام فرز أصوات الانتخابات الإلكتروني (PWA)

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
`}];let r=nr(ir),i=URL.createObjectURL(r),a=await cr(r),o=document.getElementById(`directZipBlobLink`),s=document.getElementById(`directZipDataLink`);o&&(i?(o.href=i,o.classList.remove(`hidden`)):(o.removeAttribute(`href`),o.classList.add(`hidden`))),s&&(a?(s.href=a,s.classList.remove(`hidden`)):(s.removeAttribute(`href`),s.classList.add(`hidden`)));let c=document.getElementById(`zipFilesListContainer`);c&&(c.innerHTML=ir.map((t,n)=>`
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
          `).join(``));let l=document.getElementById(`zipPackageModal`);l&&l.classList.remove(`hidden`);let u=document.createElement(`a`);u.href=i,u.download=`farz-pwa-app.zip`,document.body.appendChild(u),u.click(),document.body.removeChild(u),z(`تم تجهيز حزمة التطبيق المضغوطة (farz-pwa-app.zip)!`,`success`)}catch(e){console.error(`خطأ أثناء إنشاء ملف ZIP:`,e),z(`حدث خطأ أثناء تجهيز الملف المضغوط.`,`error`)}}async function ur(){let e=document.getElementById(`storagePersistBadge`);if(!navigator.storage||typeof navigator.storage.persist!=`function`)e&&(e.textContent=`تخزين محلي (يُنصح بالتصدير)`);else try{let t=await navigator.storage.persisted()||await navigator.storage.persist();e&&(e.textContent=t?`🔒 تخزين محمي`:`⚠️ تخزين مؤقت — صدّر دورياً`)}catch{e&&(e.textContent=`تخزين محلي`)}}async function dr(){if(!Array.isArray(I.events)||I.events.length===0)return;let e=await D(I.events);if(!e.valid){z(`تحذير أمني: ${e.error}`,`error`);return}let t=te(I.events);t.ballots.length!==I.ballots.length&&(z(`تنبيه: تم اكتشاف اختلاف بين سجل الأحداث وقائمة الأوراق؛ تمت المزامنة من سجل الأحداث.`,`warning`),I.ballots=t.ballots,L(),V())}var fr=`farz_legal_consent_v1`;function pr(){try{let e=localStorage.getItem(fr);if(!e)return!1;let t=JSON.parse(e);return!!(t&&t.accepted===!0)}catch{return!1}}function mr(){let e=document.getElementById(`consentTermsLicenseCheck`),t=document.getElementById(`consentPrivacyCookiesCheck`),n=document.getElementById(`acceptLegalConsentBtn`);n&&(n.disabled=!(e&&e.checked&&t&&t.checked))}function hr(){let e=document.getElementById(`consentTermsLicenseCheck`),t=document.getElementById(`consentPrivacyCookiesCheck`);if(!(e&&e.checked&&t&&t.checked)){z(`يرجى الموافقة على الشروط والرخصة وسياسات الخصوصية للمتابعة.`,`warning`);return}try{localStorage.setItem(fr,JSON.stringify({accepted:!0,version:`2026-12-14`,ts:new Date().toISOString()}))}catch{}let n=document.getElementById(`legalConsentModal`);n&&n.classList.add(`hidden`)}function gr(){window.location.assign(`https://fakhr.me`)}function _r(){if(pr())return;let e=document.getElementById(`legalConsentModal`);e&&(e.classList.remove(`hidden`),mr())}function vr(e){[{id:`privacy`,btnId:`legalTabPrivacy`,panelId:`legalPanelPrivacy`},{id:`terms`,btnId:`legalTabTerms`,panelId:`legalPanelTerms`},{id:`cookies`,btnId:`legalTabCookies`,panelId:`legalPanelCookies`}].forEach(t=>{let n=document.getElementById(t.btnId),r=document.getElementById(t.panelId),i=t.id===e;r&&r.classList.toggle(`hidden`,!i),n&&(n.className=i?`px-3 py-1.5 rounded-xl text-xs font-extrabold transition bg-civic-900 text-white`:`px-3 py-1.5 rounded-xl text-xs font-extrabold transition bg-white text-slate-700 border border-slate-200 hover:bg-slate-100`)})}function yr(e=`privacy`){vr(e);let t=document.getElementById(`legalDocsModal`);t&&t.classList.remove(`hidden`)}function br(){let e=document.getElementById(`legalDocsModal`);e&&e.classList.add(`hidden`)}window.addEventListener(`DOMContentLoaded`,()=>{De(),Yn(),Kn(),Xn(),ur(),En(),dr().then(()=>yn()),V(),_r()}),Object.assign(window,{acceptLegalConsent:hr,addBox:Ve,addSampleCandidates:et,clearCurrentSelection:Ct,closeBulkModal:Qe,closeAboutModal:Bn,closeConfirmModal:An,closeDataActionModal:Tn,closeEditModal:nt,closeHelpModal:Rn,closeInstallPwaModal:Qn,closeLegalDocsModal:br,closeLicenseModal:Hn,closePauseTallyModal:Nt,closePrintPreviewModal:mn,closeReopenTallyModal:en,closeResetWordConfirmModal:Nn,closeZipPackageModal:ar,confirmApproveResults:nn,confirmPauseTally:Pt,confirmReopenTally:tn,confirmResetAll:jn,copyReportText:_n,copySinglePackageFile:sr,declineLegalConsent:gr,deleteBallotById:Lt,dismissPwaBanner:$n,downloadFullAppZip:lr,downloadPrintHtml:gn,downloadSinglePackageFile:or,executeResetAll:In,exportBackupJson:bn,exportDeviceEnrollment:Ke,exportCsv:vn,finishTallyAndShowResults:Bt,finishTallyProcess:Qt,generateQuickBoxes:He,goToNextBox:zt,handleAddCandidate:Xe,handleAddCommitteeMember:ot,handleAddObserver:dt,handleCoordinatorMergeFiles:Dn,handleEnrollmentFilesImport:qe,handleObserverCandidateSelectChange:ut,handleObserverRoleChange:lt,handlePauseResumeClick:jt,handleSmartPwaInstallClick:tr,importBackupJson:On,importResultsApprovalFromSetup:Xt,importResultsTallyEndFromSetup:qt,moveBox:We,moveCandidate:it,nextSetupStep:gt,openBulkModal:Ze,openAboutModal:zn,openDataActionModal:wn,openEditModal:tt,openHelpModal:Ln,openInstallPwaModal:Zn,openLegalDocsModal:yr,openLicenseModal:Vn,openPrintPreviewModal:pn,openReopenTallyModal:$t,prevSetupStep:_t,printOfficialReportNow:hn,recordBlankBallot:kt,recordInvalidBallot:At,recordValidBallot:Ot,removeBox:Ue,removeCandidate:at,removeCommitteeMember:st,removeEnrolledDevice:Je,removeObserver:ft,resumeTally:Ft,saveBulkCandidates:$e,saveEditCandidate:rt,saveReconciliationOverride:ln,selectActiveBox:Rt,setBoxMode:Be,setCandidateStatusOverride:Ht,setElectionDurationMode:Le,setResultsApprovalNow:Yt,setResultsTallyEndNow:Kt,setSetupStep:ht,startTallyStage:ke,switchLegalDocTab:vr,switchStage:Oe,toggleCandidateSelection:St,toggleQuorumSetting:Ne,toggleSound:Ee,toggleTallyEndAuto:ze,triggerNativePwaInstall:er,undoLastBallot:It,updateBallotChoicesMode:mt,updateBoxPhysicalCount:cn,updateLegalConsentButtonState:mr,updateMinVotesType:Fe,updateResultsApprovalManual:Zt,updateResultsTallyEndManual:Jt,updateSetting:Me,validateResetConfirmWord:Fn});