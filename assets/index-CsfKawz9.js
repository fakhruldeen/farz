(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e){return String(e??``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function t(e,t,n){let r={};return(t||[]).forEach(e=>{r[e.id]=0}),(e||[]).forEach(e=>{e.type===n&&Array.isArray(e.candidateIds)&&e.candidateIds.forEach(e=>{r[e]!==void 0&&r[e]++})}),r}function n(e,n){return t(e,n,`valid`)}function r(e,n){return t(e,n,`invalid`)}function i(e,t){let n=t||{};if((n.ballotChoicesMode===`exact`?`exact`:`range`)==`exact`){let t=Math.max(1,parseInt(n.exactChoices,10)||1),r=e===t;return{valid:r,reason:r?``:`عدد المختارين (${e}) لا يطابق العدد الثابت المطلوب (${t}) لاعتبار الصوت صحيحاً`,badgeText:`المختار: ${e} (المطلوب بالضبط: ${t})`}}let r=Math.max(0,parseInt(n.minChoices,10)||0),i=Math.max(0,parseInt(n.maxChoices,10)||0),a=e>0,o=``;e>0&&r>0&&e<r?(a=!1,o=`عدد المختارين (${e}) أقل من الحد الأدنى المطلوب (${r}) لاعتبار الصوت صحيحاً`):e>0&&i>0&&e>i&&(a=!1,o=`عدد المختارين (${e}) تجاوز الحد الأقصى المسموح به (${i}) لاعتبار الصوت صحيحاً`);let s=`المختار: ${e}`;return r>1&&i>0?s=`المختار: ${e} (من ${r} إلى ${i})`:i>0?s=`المختار: ${e} / ${i}`:r>1&&(s=`المختار: ${e} (الحد الأدنى: ${r})`),{valid:a,reason:o,badgeText:s}}function a(e,t,n){let r={};return(e||[]).forEach(e=>{let i={},a={};(n||[]).forEach(e=>{i[e.id]=0,a[e.id]=0});let o=0,s=0,c=0,l=0,u=0,d=(t||[]).filter(t=>t.boxId===e.id);d.forEach(e=>{e.type===`valid`?(c++,(e.candidateIds||[]).forEach(e=>{i[e]!==void 0&&(i[e]++,o++)})):e.type===`blank`?l++:e.type===`invalid`&&(u++,(e.candidateIds||[]).forEach(e=>{a[e]!==void 0&&(a[e]++,s++)}))});let f=(n||[]).map(e=>{let t=i[e.id]||0,n=a[e.id]||0,r=c>0?(t/c*100).toFixed(1):`0.0`;return{...e,votes:t,invalidVotes:n,pctValid:r}}).sort((e,t)=>t.votes-e.votes);r[e.id]={validMap:i,invalidMap:a,ranked:f,totalValidVotes:o,totalInvalidVotes:s,totalBallots:d.length,validBallots:c,blankBallots:l,invalidBallots:u}}),r}function o(e){let t=e.ballots||[],i=e.candidates||[],a=e.settings||{},o=e.statusOverrides||{},s=t.length,c=t.filter(e=>e.type===`valid`).length,l=t.filter(e=>e.type===`blank`).length,u=t.filter(e=>e.type===`invalid`).length,d=parseInt(a.eligibleVoters,10)||0,f=d>0?(s/d*100).toFixed(1):null,p=!!a.quorumEnabled,m=parseInt(a.quorumMinAttendees,10)||0,h=!p||s>=m,g=0;a.minVotesType===`fixed`?g=Math.ceil(parseFloat(a.minVotesValue)||0):a.minVotesType===`pct_attendees`?g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*s):a.minVotesType===`pct_eligible`&&d>0?g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*d):a.minVotesType===`pct_valid`&&(g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*c));let _=n(t,i),v=r(t,i),y=i.map(e=>{let t=_[e.id]||0,n=v[e.id]||0,r=c>0?(t/c*100).toFixed(1):`0.0`;return{...e,votes:t,invalidVotes:n,pctValid:r}}).sort((e,t)=>t.votes-e.votes),b=Math.max(1,parseInt(a.winnersCount,10)||1);return y.forEach((e,t)=>{if(!h)e.autoStatus=`no_quorum`;else if(e.votes===0)e.autoStatus=`lost`;else if(!(g<=0||e.votes>=g))e.autoStatus=t<b?`runoff`:`lost`;else if(t<b){let t=y[b-1]?.votes??0;e.autoStatus=y.length>b&&y[b].votes===t&&e.votes===t?`runoff`:`winner`}else{let t=y[b-1]?.votes??0;e.autoStatus=t>0&&(g<=0||t>=g)&&e.votes===t?`runoff`:`lost`}}),y.forEach(e=>{let t=o[e.id];e.finalStatus=t&&t!==`auto`?t:e.autoStatus}),{totalBallots:s,validBallots:c,blankBallots:l,invalidBallots:u,eligible:d,turnoutPct:f,quorumEnabled:p,quorumMin:m,quorumMet:h,requiredMinVotes:g,ranked:y}}var s=`farz_device_id_v1`,c=`farz_crypto_v1`,l=`keys`,u=`device_signing_keypair`;function d(e){if(typeof e!=`object`||!e)return JSON.stringify(e);if(Array.isArray(e))return`[`+e.map(e=>d(e)).join(`,`)+`]`;let t=Object.keys(e).sort(),n=[];for(let r of t)e[r]!==void 0&&n.push(JSON.stringify(r)+`:`+d(e[r]));return`{`+n.join(`,`)+`}`}async function f(e){let t=new TextEncoder().encode(String(e??``)),n=await crypto.subtle.digest(`SHA-256`,t);return Array.from(new Uint8Array(n)).map(e=>e.toString(16).padStart(2,`0`)).join(``)}async function p(e){return!e||typeof e!=`object`?``:f(d(e.kty===`EC`?{crv:e.crv||``,kty:e.kty,x:e.x||``,y:e.y||``}:e))}function m(e=typeof localStorage<`u`?localStorage:null){if(e){let t=e.getItem(s);if(t&&typeof t==`string`&&t.length>=8)return t}let t=crypto.randomUUID();if(e)try{e.setItem(s,t)}catch{}return t}function h(e,t){return`${e}_${String(t||`local`).replace(/[^a-zA-Z0-9-]/g,``).slice(0,8)||`local`}_${crypto.randomUUID()}`}function g(e){let t=``;for(let n=0;n<e.length;n++)t+=String.fromCharCode(e[n]);return btoa(t)}function _(e){let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n}function v(){return new Promise((e,t)=>{if(typeof indexedDB>`u`){t(Error(`IndexedDB unavailable`));return}let n=indexedDB.open(c,1);n.onupgradeneeded=()=>{let e=n.result;e.objectStoreNames.contains(l)||e.createObjectStore(l)},n.onsuccess=()=>e(n.result),n.onerror=()=>t(n.error||Error(`IndexedDB open failed`))})}function y(e,t){return new Promise((n,r)=>{let i=e.transaction(l,`readonly`).objectStore(l).get(t);i.onsuccess=()=>n(i.result||null),i.onerror=()=>r(i.error)})}function b(e,t,n){return new Promise((r,i)=>{let a=e.transaction(l,`readwrite`).objectStore(l).put(n,t);a.onsuccess=()=>r(),a.onerror=()=>i(a.error)})}var x=`farz_signing_pub_thumbprint_v1`,S=`key_rotation_state`;async function C(e=typeof localStorage<`u`?localStorage:null){if(typeof crypto>`u`||!crypto.subtle||typeof indexedDB>`u`)return null;try{let t=await v(),n=await y(t,u),r=await y(t,S);if(n&&n.privateKey&&n.publicKeyJwk){let t=await p(n.publicKeyJwk);if(e&&!e.getItem(x))try{e.setItem(x,t)}catch{}let i=!!(r&&r.rotated&&r.newThumbprint===t);return{...n,rotated:i,...i&&r.previousThumbprint?{previousThumbprint:r.previousThumbprint}:{},newThumbprint:t}}let i=e&&e.getItem(x)||``,a=await crypto.subtle.generateKey({name:`ECDSA`,namedCurve:`P-256`},!0,[`sign`,`verify`]),o=await crypto.subtle.exportKey(`jwk`,a.publicKey),s=await p(o),c={privateKey:a.privateKey,publicKeyJwk:o};await b(t,u,c);let l=!!(i&&i!==s);if(l&&await b(t,S,{rotated:!0,previousThumbprint:i,newThumbprint:s,detectedAt:new Date().toISOString()}),e)try{e.setItem(x,s)}catch{}return{...c,rotated:l,...l?{previousThumbprint:i}:{},newThumbprint:s}}catch{return null}}async function w(){try{await b(await v(),S,{rotated:!1})}catch{}}async function T(e,t,n=25e4,r=[`wrapKey`]){let i=await crypto.subtle.importKey(`raw`,new TextEncoder().encode(e),`PBKDF2`,!1,[`deriveKey`]);return crypto.subtle.deriveKey({name:`PBKDF2`,salt:t,iterations:n,hash:`SHA-256`},i,{name:`AES-GCM`,length:256},!1,r)}async function E({privateKey:e,publicKeyJwk:t,deviceId:n,passphrase:r}){if(!e||!t)throw Error(`مفتاح التوقيع غير متاح على هذا الجهاز.`);if(typeof r!=`string`||r.length<8)throw Error(`كلمة المرور يجب أن تكون 8 أحرف على الأقل.`);let i=crypto.getRandomValues(new Uint8Array(16)),a=crypto.getRandomValues(new Uint8Array(12)),o=25e4,s=await T(r,i,o,[`wrapKey`]),c=await crypto.subtle.wrapKey(`jwk`,e,s,{name:`AES-GCM`,iv:a}),l=await p(t);return{backupVersion:1,algorithm:`PBKDF2-SHA256-AES256GCM`,iterations:o,deviceId:String(n||``),thumbprint:l,publicKeyJwk:t,saltB64:g(i),ivB64:g(a),wrappedKeyB64:g(new Uint8Array(c)),exportedAt:new Date().toISOString()}}async function D({backupObj:e,passphrase:t,storage:n=typeof localStorage<`u`?localStorage:null}){if(!e||typeof e!=`object`||e.backupVersion!==1)throw Error(`ملف النسخة الاحتياطية للمفتاح غير صالح.`);if(typeof t!=`string`||t.length<8)throw Error(`يرجى إدخال كلمة المرور الصحيحة (8 أحرف على الأقل).`);let r=await p(e.publicKeyJwk);if(!r||r!==e.thumbprint)throw Error(`بصمة المفتاح العام في النسخة الاحتياطية غير متطابقة.`);let i=_(e.saltB64),a=_(e.ivB64),o=_(e.wrappedKeyB64),s=await T(t,i,Number(e.iterations)||25e4,[`unwrapKey`]),c;try{c=await crypto.subtle.unwrapKey(`jwk`,o,s,{name:`AES-GCM`,iv:a},{name:`ECDSA`,namedCurve:`P-256`},!0,[`sign`])}catch{throw Error(`تعذر فك تشفير المفتاح: كلمة المرور غير صحيحة أو الملف تالف.`)}let l=await v();if(await b(l,u,{privateKey:c,publicKeyJwk:e.publicKeyJwk}),await b(l,S,{rotated:!1}),n)try{n.setItem(x,r)}catch{}return{thumbprint:r,publicKeyJwk:e.publicKeyJwk}}async function O(e,t){let n=new TextEncoder().encode(e),r=await crypto.subtle.sign({name:`ECDSA`,hash:{name:`SHA-256`}},t,n);return g(new Uint8Array(r))}async function ee(e,t,n){try{if(!e||!t||!n)return!1;let r=await crypto.subtle.importKey(`jwk`,n,{name:`ECDSA`,namedCurve:`P-256`},!1,[`verify`]),i=new TextEncoder().encode(e),a=_(t);return await crypto.subtle.verify({name:`ECDSA`,hash:{name:`SHA-256`}},r,a,i)}catch{return!1}}var k=`0`.repeat(64);async function te(e){return f(d({seq:e.seq,deviceId:e.deviceId,boxId:e.boxId??null,type:e.type,payload:e.payload??{},ts:e.ts,prevHash:e.prevHash}))}async function A(e,{deviceId:t,boxId:n=null,type:r,payload:i={},ts:a=new Date().toISOString()}){let o=e.length>0?e[e.length-1]:null,s={seq:o?o.seq+1:1,deviceId:t,boxId:n,type:r,payload:i,ts:a,prevHash:o?o.hash:k};return s.hash=await te(s),e.push(s),s}async function j(e){if(!Array.isArray(e))return{valid:!1,error:`سجل الأحداث ليس مصفوفة صالحة`,chainHead:k};if(e.length===0)return{valid:!0,chainHead:k};let t=k;for(let n=0;n<e.length;n++){let r=e[n];if(!r||typeof r!=`object`)return{valid:!1,error:`الحدث رقم ${n+1} غير صالح`,brokenIndex:n,chainHead:t};if(r.seq!==n+1)return{valid:!1,error:`تسلسل الحدث غير متطابق عند الموضع ${n+1}`,brokenIndex:n,chainHead:t};if(r.prevHash!==t)return{valid:!1,error:`انقطاع سلسلة التجزئة عند الحدث ${n+1}`,brokenIndex:n,chainHead:t};let i=await te(r);if(r.hash!==i)return{valid:!1,error:`تعديل غير مصرح به في الحدث رقم ${n+1}`,brokenIndex:n,chainHead:t};t=r.hash}return{valid:!0,chainHead:t}}function ne(e){let t=new Map,n=[],r=new Set,i=0,a=0;for(let o of e||[])if(o.type===`BALLOT_ADD`&&o.payload&&o.payload.ballotId){let e={id:o.payload.ballotId,type:o.payload.ballotType,candidateIds:Array.isArray(o.payload.candidateIds)?[...o.payload.candidateIds]:[],...Array.isArray(o.payload.listIds)&&o.payload.listIds.length>0?{listIds:[...o.payload.listIds]}:{},...o.payload.officeId?{officeId:o.payload.officeId}:{},...Array.isArray(o.payload.officeEntries)&&o.payload.officeEntries.length>0?{officeEntries:o.payload.officeEntries}:{},...o.payload.invalidReason?{invalidReason:o.payload.invalidReason}:{},boxId:o.boxId||o.payload.boxId||`box_1`,timestamp:o.ts};t.set(e.id,e),n.push(e.id),i++}else o.type===`BALLOT_VOID`&&o.payload&&o.payload.targetBallotId&&t.has(o.payload.targetBallotId)&&!r.has(o.payload.targetBallotId)&&(r.add(o.payload.targetBallotId),a++);let o=[];for(let e of n)r.has(e)||o.push(t.get(e));return{ballots:o,voidedIds:r,totalAdded:i,totalVoided:a}}function re(e){let t={};for(let n of e||[]){if(!n||n.type!==`STATUS_OVERRIDE`||!n.payload)continue;let e=n.payload.candidateId,r=n.payload.newValue;e&&typeof e==`string`&&(!r||r===`auto`?delete t[e]:t[e]=r)}return t}function ie(e){let t={};for(let n of e||[]){if(!n||n.type!==`TIE_DECISION`||!n.payload)continue;let{officeId:e,chosenId:r,chosenType:i,tiedIds:a,reason:o}=n.payload;e&&r&&(t[e]={chosenId:String(r),chosenType:i===`list`?`list`:`candidate`,tiedIds:Array.isArray(a)?[...a]:[],reason:String(o||``),ts:n.ts||``})}return t}var M=new Set([`individual`,`list_block`,`list_pr`]),N=new Set([`dhondt`,`sainte_lague`,`hare_largest_remainder`,`droop`]),ae={dhondt:`طريقة القواسم المتتالية (١، ٢، ٣...)`,sainte_lague:`طريقة القواسم الفردية (١، ٣، ٥...)`,hare_largest_remainder:`طريقة القاسم البسيط — أكبر البواقي (الأصوات ÷ المقاعد)`,droop:`طريقة القاسم المعدّل — أكبر البواقي (الأصوات ÷ [المقاعد + ١] + ١)`},oe={individual:`النظام الفردي (أعلى الأصوات)`,list_block:`القائمة المغلقة (الفائز يحصد كل المقاعد)`,list_pr:`القائمة النسبية (توزيع المقاعد نسبياً)`};function se({offices:e=[],lists:t=[],candidates:n=[]}){let r=[],i=new Set;for(let t of e){if(!t||!t.id){r.push(`بيانات أحد المناصب غير مكتملة.`);continue}i.has(t.id)&&r.push(`معرّف المنصب (${t.id}) مكرر.`),i.add(t.id),t.voteMethod&&!M.has(t.voteMethod)&&r.push(`طريقة التصويت للمنصب "${t.nameAr||t.id}" غير صالحة.`),t.prMethod&&!N.has(t.prMethod)&&r.push(`طريقة التوزيع النسبي للمنصب "${t.nameAr||t.id}" غير صالحة.`);let e=Number(t.thresholdPercent??0);(!Number.isFinite(e)||e<0||e>100)&&r.push(`نسبة العتبة الانتخابية للمنصب "${t.nameAr||t.id}" يجب أن تكون بين 0 و100.`)}let a=new Map;for(let t of n){if(!t||!t.id)continue;if(Array.isArray(t.officeIds)&&t.officeIds.length>1){r.push(`المرشح "${t.name||t.id}" مسجل في أكثر من منصب؛ لا يُسمح بالترشح لأكثر من منصب.`);continue}let n=t.officeId||(Array.isArray(t.officeIds)?t.officeIds[0]:null);n&&e.length>0&&!i.has(n)?r.push(`المرشح "${t.name||t.id}" مرتبط بمنصب غير موجود (${n}).`):a.set(t.id,n||(e[0]?.id??`office_default`))}let o=new Map;for(let n of t){if(!n||!n.id){r.push(`بيانات إحدى القوائم غير مكتملة.`);continue}let t=!n.officeId,s=n.officeId||``;if(!t&&e.length>0&&!i.has(s)){r.push(`القائمة "${n.nameAr||n.id}" مرتبطة بمنصب غير موجود.`);continue}let c=Array.isArray(n.candidateIds)?n.candidateIds:[];for(let e of c){let i=a.get(e);!t&&i&&i!==s&&r.push(`لا يمكن إدراج مرشح من منصب آخر داخل القائمة "${n.nameAr||n.id}".`);let c=`${i||s||`general`}::${e}`;o.has(c)?r.push(`المرشح (${e}) مدرج في أكثر من قائمة لنفس المنصب.`):o.set(c,n.id)}}return{valid:r.length===0,errors:r}}function ce(e,t,{prMethod:n=`dhondt`,thresholdPercent:r=0}={}){let i=Math.max(1,parseInt(t,10)||1),a=Math.max(0,Math.min(100,Number(r)||0)),o=e.reduce((e,t)=>e+Math.max(0,Number(t.votes)||0),0),s={},c=[];for(let t of e)s[t.id]=0;if(o<=0||e.length===0)return{allocations:s,excludedIds:e.map(e=>e.id),totalValidListVotes:0,hasTie:!1,tiedListIds:[],remainingSeatsForTie:0,quotaUsed:null};let l=[];for(let t of e){let e=Math.max(0,Number(t.votes)||0),n=e/o*100;e<=0||a>0&&n+1e-12<a?c.push(t.id):l.push({...t,votes:e})}if(l.length===0)return{allocations:s,excludedIds:c,totalValidListVotes:o,hasTie:!1,tiedListIds:[],remainingSeatsForTie:0,quotaUsed:null};if(n===`dhondt`||n===`sainte_lague`){let e=e=>n===`dhondt`?e+1:2*e+1,t=i,r=[];for(;t>0;){let n=-1,i=[];for(let t of l){let r=t.votes/e(s[t.id]);r>n+1e-12?(n=r,i=[t.id]):Math.abs(r-n)<=1e-12&&i.push(t.id)}if(i.length>t){r=i;break}for(let e of i)if(s[e]++,t--,t===0)break}return{allocations:s,excludedIds:c,totalValidListVotes:o,hasTie:r.length>0,tiedListIds:r,remainingSeatsForTie:r.length>0?t:0,quotaUsed:null}}let u=l.reduce((e,t)=>e+t.votes,0),d=n===`droop`?Math.floor(u/(i+1))+1:u/i,f=[],p=0;for(let e of l){let t=d>0?e.votes/d:0,n=Math.min(i-p,Math.floor(t+1e-12));s[e.id]=n,p+=n;let r=e.votes-n*d;f.push({id:e.id,rem:r,votes:e.votes})}let m=Math.max(0,i-p),h=[];if(m>0){f.sort((e,t)=>t.rem-e.rem);let e=0;for(;m>0&&e<f.length;){let t=f[e].rem,n=[];for(;e<f.length&&Math.abs(f[e].rem-t)<=1e-9;)n.push(f[e].id),e++;if(n.length>m){h=n;break}for(let e of n)if(s[e]++,m--,m===0)break}}return{allocations:s,excludedIds:c,totalValidListVotes:o,hasTie:h.length>0,tiedListIds:h,remainingSeatsForTie:h.length>0?m:0,quotaUsed:Number(d.toFixed(4))}}function le(e){return Array.isArray(e)?e.filter(e=>e&&typeof e==`object`&&String(e.groupTag||``).trim()!==``):e&&typeof e==`object`&&String(e.groupTag||``).trim()!==``?[e]:[]}function ue({candidatesWithVotes:e,seats:t,quotas:n={}}){let r=Math.max(1,parseInt(t,10)||1),i=le(n),a=[],o=[...e].sort((e,t)=>t.votes-e.votes);if(i.length===0)return{winnerIds:o.filter(e=>e.votes>0).slice(0,r).map(e=>e.id),warnings:a,needsCommitteeReview:!1,candidateQuotaMet:!0,resultQuotaMet:!0};let s=!0;for(let e of i){let t=String(e.groupTag||``).trim(),n=Math.max(0,Math.min(100,Number(e.candidateMinimumPercent)||0));if(t&&n>0&&o.length>0){let e=o.filter(e=>String(e.group||``).trim()===t).length/o.length*100;e+1e-9<n&&(s=!1,a.push(`تنبيه كوتا المرشحين (${t}): نسبة مرشحي الفئة (${e.toFixed(1)}%) أقل من الحد الأدنى المطلوب (${n}%).`))}}if(i.length===1){let e=i[0],t=String(e.groupTag||``).trim(),n=Math.max(0,parseInt(e.reservedSeats,10)||0),c=Math.max(0,parseInt(e.resultMinimumSeats,10)||0),l=e.placementMode===`alternating`?`alternating`:`by_votes`,u=e=>t!==``&&String(e.group||``).trim()===t,d=Math.min(r,Math.max(n,c));if(!t||d===0)return{winnerIds:o.filter(e=>e.votes>0).slice(0,r).map(e=>e.id),warnings:a,needsCommitteeReview:!s,candidateQuotaMet:s,resultQuotaMet:!0};let f=o.filter(e=>u(e)&&e.votes>0),p=o.filter(e=>!u(e)&&e.votes>0),m=[],h=new Set;if(l===`alternating`){let t=Array.isArray(e.alternatingPattern)&&e.alternatingPattern.length>0?e.alternatingPattern:[`group`,`other`],n=0,i=0,a=0;for(let e=0;e<r;e++)if(t[e%t.length]===`group`){if(n<f.length){let e=f[n++];m.push(e.id),h.add(e.id),a++}else if(i<p.length){let e=p[i++];m.push(e.id),h.add(e.id)}}else{let t=r-e-1;if(Math.max(0,d-a)>t&&n<f.length){let e=f[n++];m.push(e.id),h.add(e.id),a++}else if(i<p.length){let e=p[i++];m.push(e.id),h.add(e.id)}else if(n<f.length){let e=f[n++];m.push(e.id),h.add(e.id),a++}}}else{for(let e=0;e<Math.min(d,f.length);e++)m.push(f[e].id),h.add(f[e].id);for(let e of o){if(m.length>=r)break;e.votes<=0||h.has(e.id)||(m.push(e.id),h.add(e.id))}}let g=m.filter(e=>{let t=o.find(t=>t.id===e);return t&&u(t)}).length,_=g>=d;return _||a.push(`تعذر استيفاء كوتا المقاعد (${t}: ${g} من ${d} مقاعد مطلوبة)؛ يُحال المنصب لمراجعة اللجنة.`),{winnerIds:m,warnings:a,needsCommitteeReview:!s||!_,candidateQuotaMet:s,resultQuotaMet:_}}let c=[],l=new Set,u=[],d=0;for(let e of i){let t=String(e.groupTag||``).trim(),n=Math.max(0,parseInt(e.reservedSeats,10)||0),i=Math.max(0,parseInt(e.resultMinimumSeats,10)||0),a=Math.min(r,Math.max(n,i));a>0&&(u.push({groupTag:t,required:a}),d+=a)}d>r&&a.push(`إجمالي المقاعد المطلوبة لجميع فئات الكوتا (${d}) يتجاوز مقاعد المنصب (${r})؛ يُحال المنصب لمراجعة اللجنة.`);for(let{groupTag:e,required:t}of u){let n=o.filter(t=>String(t.group||``).trim()===e&&t.votes>0&&!l.has(t.id));for(let e=0;e<Math.min(t,n.length)&&!(c.length>=r);e++)c.push(n[e].id),l.add(n[e].id)}for(let e of o){if(c.length>=r)break;e.votes<=0||l.has(e.id)||(c.push(e.id),l.add(e.id))}let f=d<=r;for(let{groupTag:e,required:t}of u){let n=c.filter(t=>{let n=o.find(e=>e.id===t);return n&&String(n.group||``).trim()===e}).length;n<t&&(f=!1,a.push(`تعذر استيفاء كوتا المقاعد (${e}: ${n} من ${t} مقاعد مطلوبة)؛ يُحال المنصب لمراجعة اللجنة.`))}return{winnerIds:c,warnings:a,needsCommitteeReview:!s||!f,candidateQuotaMet:s,resultQuotaMet:f}}function de(e,t,n=!1){let r=[];for(let i of e||[])if(i){if(Array.isArray(i.officeEntries)&&i.officeEntries.length>0){let e=i.officeEntries.find(e=>e&&e.officeId===t);e&&r.push({...i,officeId:t,type:i.type===`invalid`||i.type===`blank`?i.type:e.ballotType||i.type,candidateIds:Array.isArray(e.candidateIds)?e.candidateIds:[],listIds:Array.isArray(e.listIds)?e.listIds:[]})}else(i.officeId===t||!i.officeId&&n)&&r.push(i)}return r}function fe(e){let t=e.settings||{},n=Array.isArray(e.offices)&&e.offices.length>0?e.offices:[{id:`office_default`,nameAr:t.title||`المنصب الرئيسي`,seats:Math.max(1,parseInt(t.winnersCount,10)||1),voteMethod:`individual`,prMethod:`dhondt`,thresholdPercent:0,quotas:{},acclaimUnopposed:!!t.acclaimUnopposed}],r=!Array.isArray(e.offices)||e.offices.length===0,i=e.candidates||[],a=e.lists||[],s=e.ballots||[],c=e.tieDecisions||{},l=[],u=!1,d=!1;for(let f of n){let p=r?i:i.filter(e=>(e.officeId||n[0].id)===f.id),m=a.filter(e=>!e.officeId||e.officeId===f.id),h=de(s,f.id,r),g=f.voteMethod||`individual`;if((f.acclaimUnopposed===void 0?t.acclaimUnopposed:f.acclaimUnopposed)&&(g===`individual`&&p.length===1||g!==`individual`&&m.length===1)){let e=g===`individual`?[p[0].id]:[...m[0].candidateIds||[]].slice(0,Math.max(1,parseInt(f.seats,10)||1));l.push({officeId:f.id,nameAr:f.nameAr||`منصب`,seats:Math.max(1,parseInt(f.seats,10)||1),voteMethod:g,acclaimed:!0,acclaimedTargetName:g===`individual`?p[0].name:m[0].nameAr,totalBallots:h.length,validBallots:h.filter(e=>e.type===`valid`).length,blankBallots:h.filter(e=>e.type===`blank`).length,invalidBallots:h.filter(e=>e.type===`invalid`).length,ranked:p.map(t=>({...t,votes:0,invalidVotes:0,pctValid:`0.0`,autoStatus:e.includes(t.id)?`winner`:`lost`,finalStatus:e.includes(t.id)?`winner`:`lost`})),listResults:[],tieState:null,quotaState:{warnings:[],needsCommitteeReview:!1,candidateQuotaMet:!0,resultQuotaMet:!0}});continue}if(g===`list_block`||g===`list_pr`){let e={};for(let t of m)e[t.id]=0;let t=h.filter(e=>e.type===`valid`);for(let n of t){let t=Array.isArray(n.listIds)&&n.listIds.length>0?n.listIds:[];for(let n of t)e[n]!==void 0&&e[n]++}let n=m.map(n=>({...n,votes:e[n.id]||0,pctValid:t.length>0?((e[n.id]||0)/t.length*100).toFixed(1):`0.0`,seatsWon:0,status:`lost`})).sort((e,t)=>t.votes-e.votes),r=null,i=c[f.id]||null,a=Math.max(1,parseInt(f.seats,10)||1);if(g===`list_block`){let e=n[0]?.votes||0,t=e>0?n.filter(t=>t.votes===e).map(e=>e.id):[];if(t.length>1){if(i&&t.includes(i.chosenId)){let e=n.find(e=>e.id===i.chosenId);e&&(e.seatsWon=a,e.status=`winner`)}else{u=!0,r={type:`list`,tiedIds:t,seatsAtStake:a};for(let e of n)t.includes(e.id)&&(e.status=`tie_pending`)}}else t.length===1&&(n[0].seatsWon=a,n[0].status=`winner`)}else{let e=ce(n,a,{prMethod:f.prMethod||`dhondt`,thresholdPercent:f.thresholdPercent??0});for(let t of n)t.seatsWon=e.allocations[t.id]||0,t.seatsWon>0&&(t.status=`winner`);if(e.hasTie){if(i&&e.tiedListIds.includes(i.chosenId)){let t=n.find(e=>e.id===i.chosenId);t&&(t.seatsWon+=e.remainingSeatsForTie,t.status=`winner`)}else{u=!0,r={type:`list`,tiedIds:e.tiedListIds,seatsAtStake:e.remainingSeatsForTie};for(let t of n)e.tiedListIds.includes(t.id)&&(t.status=`tie_pending`)}}}let o=new Set;for(let e of n)if(e.seatsWon>0&&Array.isArray(e.candidateIds))for(let t of e.candidateIds.slice(0,e.seatsWon))o.add(t);let s=p.map(e=>({...e,votes:0,invalidVotes:0,pctValid:`0.0`,autoStatus:o.has(e.id)?`winner`:`lost`,finalStatus:o.has(e.id)?`winner`:`lost`})),_=le(f.quotas).map(e=>({groupTag:e.groupTag,candidateMinimumPercent:e.candidateMinimumPercent||0})),v=ue({candidatesWithVotes:s.map(e=>({...e,votes:+!!o.has(e.id)})),seats:a,quotas:_});v.needsCommitteeReview&&(d=!0),l.push({officeId:f.id,nameAr:f.nameAr||`منصب`,seats:a,voteMethod:g,prMethod:f.prMethod||`dhondt`,thresholdPercent:Number(f.thresholdPercent??0),acclaimed:!1,totalBallots:h.length,validBallots:t.length,blankBallots:h.filter(e=>e.type===`blank`).length,invalidBallots:h.filter(e=>e.type===`invalid`).length,ranked:s,listResults:n,tieState:r,quotaState:v});continue}let _=r?t:{...t,winnersCount:Math.max(1,parseInt(f.seats,10)||1)},v=o({ballots:h,candidates:p,settings:_,statusOverrides:e.statusOverrides||{}}),y=v.ranked.filter(e=>e.autoStatus===`runoff`).map(e=>e.id),b=null,x=c[f.id]||null;if(y.length>1&&!r){if(x&&y.includes(x.chosenId))for(let e of v.ranked)e.id===x.chosenId?e.finalStatus=`winner`:e.autoStatus===`runoff`&&(e.finalStatus=`lost`);else u=!0,b={type:`candidate`,tiedIds:y,seatsAtStake:1}}let S=ue({candidatesWithVotes:v.ranked,seats:_.winnersCount,quotas:f.quotas||{}});if(S.needsCommitteeReview&&(d=!0),le(f.quotas).some(e=>(e.reservedSeats||0)>0||(e.resultMinimumSeats||0)>0)){let e=new Set(S.winnerIds);for(let t of v.ranked)t.finalStatus=e.has(t.id)?`winner`:`lost`}l.push({officeId:f.id,nameAr:f.nameAr||`منصب`,seats:Math.max(1,parseInt(_.winnersCount,10)||1),voteMethod:`individual`,acclaimed:!1,...v,listResults:[],tieState:b,quotaState:S})}return{offices:l,hasUnresolvedTies:u,hasUnmetQuotas:d,tieDecisions:c}}async function pe(e,t,n={}){let r=e||{},i={title:String(r.title||``).trim(),eligibleVoters:Math.max(0,parseInt(r.eligibleVoters,10)||0),winnersCount:Math.max(1,parseInt(r.winnersCount,10)||1),ballotChoicesMode:r.ballotChoicesMode===`exact`?`exact`:`range`,minChoices:Math.max(0,parseInt(r.minChoices,10)||0),maxChoices:Math.max(0,parseInt(r.maxChoices,10)||0),exactChoices:Math.max(1,parseInt(r.exactChoices,10)||1),hideResultsDuringTally:!!r.hideResultsDuringTally,quorumEnabled:!!r.quorumEnabled,quorumMinAttendees:parseInt(r.quorumMinAttendees,10)||0,minVotesType:r.minVotesType||`none`,minVotesValue:parseFloat(r.minVotesValue)||0,electionDurationMode:r.electionDurationMode||`single`,electionStartDate:String(r.electionStartDate||``),electionEndDate:String(r.electionEndDate||``),votingOpenTime:String(r.votingOpenTime||``),votingCloseTime:String(r.votingCloseTime||``),tallyDate:String(r.tallyDate||``),tallyStartTime:String(r.tallyStartTime||``),tallyEndAuto:r.tallyEndAuto!==!1,tallyEndDate:String(r.tallyEndDate||``),tallyEndTime:String(r.tallyEndTime||``),boxMode:r.boxMode||`single`,committeeDecisionType:String(r.committeeDecisionType||``)};(Array.isArray(r.offices)&&r.offices.length>0||Array.isArray(r.lists)&&r.lists.length>0||r.acclaimUnopposed)&&(i.acclaimUnopposed=!!r.acclaimUnopposed,i.offices=(Array.isArray(r.offices)?r.offices:[]).map(e=>({id:String(e.id||``),nameAr:String(e.nameAr||``),seats:Math.max(1,parseInt(e.seats,10)||1),voteMethod:String(e.voteMethod||`individual`),prMethod:String(e.prMethod||`dhondt`),thresholdPercent:Number(e.thresholdPercent??0),acclaimUnopposed:!!e.acclaimUnopposed,quotas:e.quotas&&typeof e.quotas==`object`?e.quotas:{}})),i.lists=(Array.isArray(r.lists)?r.lists:[]).map(e=>({id:String(e.id||``),officeId:String(e.officeId||``),nameAr:String(e.nameAr||``),candidateIds:Array.isArray(e.candidateIds)?e.candidateIds.map(String):[]})));let a=(t||[]).some(e=>e&&(e.officeId||e.group)),o=(t||[]).map(e=>({id:e.id,name:e.name,symbol:e.symbol||``,...a?{officeId:e.officeId||``,group:e.group||``}:{}}));return n.includeRegistry===!1?f(d({rules:i,candidates:o})):f(d({rules:i,candidates:o,deviceKeyRegistry:Array.isArray(r.deviceKeyRegistry)?r.deviceKeyRegistry.filter(e=>e&&typeof e.deviceId==`string`&&typeof e.thumbprint==`string`).map(e=>({deviceId:e.deviceId.trim(),thumbprint:e.thumbprint.trim()})).sort((e,t)=>e.deviceId.localeCompare(t.deviceId)):[]}))}async function me({deviceId:e,label:t=``,publicKeyJwk:n}){if(!e||!n||typeof n!=`object`)throw Error(`معرّف الجهاز والمفتاح العام مطلوبان لإنشاء ملف تسجيل الجهاز.`);let r=await p(n);return{enrollmentVersion:1,deviceId:String(e).trim(),label:String(t||``).trim(),thumbprint:r,publicKeyJwk:n,exportedAt:new Date().toISOString()}}function he(e){if(!e||typeof e!=`object`)return`{}`;let{signature:t,...n}=e;return d(n)}async function ge({chainHead:e,eventCount:t}){let n=String(e||k),r=Number.isInteger(t)&&t>=0?t:0;return{chainHead:n,eventCount:r,checksum:(await f(`${n}:${r}`)).slice(0,8).toUpperCase()}}async function _e({state:e,deviceId:t,appVersion:n,keyPair:r=null}){let i=Array.isArray(e.events)?e.events:[],a=i.length>0?i[i.length-1].hash:k,o=Array.from(new Set([...(e.boxes||[]).map(e=>e.id),...(e.ballots||[]).map(e=>e.boxId).filter(Boolean)])),s=await pe(e.settings,e.candidates),c=new Date().toISOString(),l={schemaVersion:3,appVersion:n||`dev`,deviceId:t,exportedAt:c,boxIds:o,settingsFingerprint:s,settings:e.settings,boxes:e.boxes||[],candidates:e.candidates||[],...Array.isArray(e.offices)&&e.offices.length>0?{offices:e.offices}:{},...Array.isArray(e.lists)&&e.lists.length>0?{lists:e.lists}:{},committeeMembers:e.committeeMembers||[],observers:e.observers||[],ballots:e.ballots||[],statusOverrides:e.statusOverrides||{},...e.tieDecisions&&Object.keys(e.tieDecisions).length>0?{tieDecisions:e.tieDecisions}:{},pauseLogs:e.pauseLogs||[],workflowLogs:e.workflowLogs||[],reconciliation:e.reconciliation||{},events:i,chainHead:a,signature:{status:`unsigned`,reason:`لم تتوفر مفاتيح التوقيع الرقمي`}};if(r&&r.privateKey&&r.publicKeyJwk)try{let e=await O(he(l),r.privateKey);l.signature={status:`signed`,algorithm:`ECDSA-P256-SHA256`,publicKeyJwk:r.publicKeyJwk,value:e}}catch(e){l.signature={status:`unsigned`,reason:e&&e.message?e.message:`تعذر توقيع الحزمة`}}return l}var ve=/^[a-zA-Z0-9_-]{1,128}$/,ye=/^[0-9a-f]{64}$/,be=new Set([`valid`,`blank`,`invalid`]),xe=new Set([`none`,`fixed`,`pct_attendees`,`pct_eligible`,`pct_valid`]),Se=new Set([`BALLOT_ADD`,`BALLOT_VOID`,`TALLY_PAUSE`,`TALLY_RESUME`,`TALLY_FINISH`,`TALLY_REOPEN`,`RESULT_APPROVE`,`RECONCILIATION_SET`,`RECONCILIATION_OVERRIDE`,`KEY_ROTATED`,`UNSIGNED_EXPORT_OVERRIDE`,`SCHEMA_V2_OVERRIDE`,`STATUS_OVERRIDE`,`CHAIN_HEAD_OVERRIDE`,`KEY_RESTORED`,`TIE_DECISION`,`OFFICE_ACCLAIMED`]);function Ce(e,t={}){let n=t.maxBytes??52428800,r=t.maxDepth??32,i=t.maxArrayLength??2e5;if(typeof e!=`string`)return{ok:!1,error:`محتوى الملف غير صالح.`};if(new TextEncoder().encode(e).length>n)return{ok:!1,error:`حجم الملف يتجاوز الحد الأقصى المسموح به (${(n/1048576).toFixed(1).replace(/\.0$/,``)} ميجابايت).`};let a=0,o=!1,s=!1;for(let t=0;t<e.length;t++){let n=e[t];if(o)s?s=!1:n===`\\`?s=!0:n===`"`&&(o=!1);else if(n===`"`)o=!0;else if(n===`{`||n===`[`){if(a++,a>r)return{ok:!1,error:`عمق بنية JSON يتجاوز الحد الأقصى المسموح به (${r}).`}}else(n===`}`||n===`]`)&&(a=Math.max(0,a-1))}let c;try{c=JSON.parse(e)}catch{return{ok:!1,error:`تعذر تحليل ملف JSON؛ تأكد من سلامة تنسيق الملف.`}}let l=[c];for(;l.length>0;){let e=l.pop();if(Array.isArray(e)){if(e.length>i)return{ok:!1,error:`طول المصفوفة داخل الملف يتجاوز الحد الأقصى المسموح به (${i}).`};for(let t=0;t<e.length;t++)e[t]&&typeof e[t]==`object`&&l.push(e[t])}else if(e&&typeof e==`object`){let t=Object.values(e);for(let e=0;e<t.length;e++)t[e]&&typeof t[e]==`object`&&l.push(t[e])}}return{ok:!0,value:c}}function we(e){return typeof e==`string`&&ve.test(e)}function Te(e){let t=[];if(!e||typeof e!=`object`||Array.isArray(e))return t.push(`إعدادات الانتخابات مفقودة أو غير صالحة.`),t;if(e.winnersCount!==void 0){let n=Number(e.winnersCount);(!Number.isInteger(n)||n<1)&&t.push(`عدد الناجحين المطلوب يجب أن يكون عدداً صحيحاً موجباً.`)}e.ballotChoicesMode!==void 0&&e.ballotChoicesMode!==`range`&&e.ballotChoicesMode!==`exact`&&t.push(`نمط اختيارات الورقة غير صالح.`),e.minVotesType!==void 0&&!xe.has(e.minVotesType)&&t.push(`نوع الحد الأدنى للأصوات غير صالح.`);for(let n of[`eligibleVoters`,`minChoices`,`maxChoices`,`exactChoices`,`quorumMinAttendees`])if(e[n]!==void 0&&e[n]!==``){let r=Number(e[n]);(!Number.isFinite(r)||r<0)&&t.push(`قيمة الإعداد (${n}) يجب أن تكون رقماً غير سالب.`)}return t}function Ee(e){let t=[];if(!e||typeof e!=`object`||Array.isArray(e))return{valid:!1,errors:[`الملف المستورد لا يحتوي على كائن JSON صالح.`],format:`invalid`};let n=e.schemaVersion===2||e.schemaVersion===3,r=!n&&e.data&&typeof e.data==`object`?e.data:e,i=n?`v${e.schemaVersion}`:`legacy`;if(n){if((typeof r.deviceId!=`string`||r.deviceId.trim().length<4)&&t.push(`معرّف الجهاز (deviceId) مفقود أو غير صالح.`),!Array.isArray(r.boxIds)||r.boxIds.length===0)t.push(`قائمة معرفات الصناديق (boxIds) مفقودة أو فارغة.`);else for(let e of r.boxIds)we(e)||t.push(`معرّف الصندوق (${String(e)}) غير صالح.`);typeof r.settingsFingerprint==`string`&&ye.test(r.settingsFingerprint)||t.push(`بصمة الإعدادات (settingsFingerprint) مفقودة أو غير صالحة.`),typeof r.chainHead==`string`&&ye.test(r.chainHead)||t.push(`رأس سلسلة الأحداث (chainHead) مفقود أو غير صالح.`)}(r.settings!==void 0||n)&&t.push(...Te(r.settings));let a=new Set;Array.isArray(r.candidates)?r.candidates.forEach((e,n)=>{!e||typeof e!=`object`?t.push(`بيانات المرشح رقم ${n+1} غير صالحة.`):(we(e.id)?a.has(e.id)?t.push(`معرّف المرشح (${e.id}) مكرر.`):a.add(e.id):t.push(`معرّف المرشح رقم ${n+1} غير صالح.`),typeof e.name==`string`&&e.name.trim()||t.push(`اسم المرشح رقم ${n+1} مفقود.`))}):t.push(`قائمة المرشحين غير صالحة أو مفقودة.`);let o=new Set;return r.boxes!==void 0&&(Array.isArray(r.boxes)?r.boxes.forEach((e,n)=>{!e||typeof e!=`object`?t.push(`بيانات الصندوق رقم ${n+1} غير صالحة.`):(we(e.id)?o.has(e.id)?t.push(`معرّف الصندوق (${e.id}) مكرر.`):o.add(e.id):t.push(`معرّف الصندوق رقم ${n+1} غير صالح.`),typeof e.name==`string`&&e.name.trim()||t.push(`اسم الصندوق رقم ${n+1} مفقود.`))}):t.push(`قائمة الصناديق غير صالحة.`)),o.size===0&&!n&&o.add(`box_1`),r.ballots!==void 0&&(Array.isArray(r.ballots)?r.ballots.forEach((e,n)=>{if(!e||typeof e!=`object`)t.push(`الورقة رقم ${n+1} غير صالحة.`);else{if(we(e.id)||t.push(`معرّف الورقة رقم ${n+1} غير صالح.`),be.has(e.type)||t.push(`نوع الورقة رقم ${n+1} غير صالح.`),!Array.isArray(e.candidateIds))t.push(`قائمة اختيارات المرشحين في الورقة رقم ${n+1} غير صالحة.`);else for(let r of e.candidateIds)if(typeof r!=`string`||!a.has(r)){t.push(`الورقة رقم ${n+1} تشير إلى معرّف مرشح غير موجود (${String(r)}).`);break}e.boxId===void 0||typeof e.boxId==`string`&&o.has(e.boxId)||t.push(`الورقة رقم ${n+1} تشير إلى صندوق غير موجود (${String(e.boxId)}).`)}}):t.push(`قائمة الأوراق (ballots) غير صالحة.`)),n&&(Array.isArray(r.events)?r.events.forEach((e,n)=>{if(!e||typeof e!=`object`)t.push(`الحدث رقم ${n+1} غير صالح.`);else if((!Number.isInteger(e.seq)||e.seq<1)&&t.push(`رقم تسلسل الحدث (${n+1}) غير صالح.`),Se.has(e.type)||t.push(`نوع الحدث (${String(e.type)}) غير معروف.`),typeof e.prevHash==`string`&&ye.test(e.prevHash)||t.push(`تجزئة الحدث السابق للحدث رقم ${n+1} غير صالحة.`),typeof e.hash==`string`&&ye.test(e.hash)||t.push(`تجزئة الحدث رقم ${n+1} غير صالحة.`),e.boxId!==null&&e.boxId!==void 0&&!o.has(e.boxId)&&t.push(`الحدث رقم ${n+1} يشير إلى صندوق غير موجود (${String(e.boxId)}).`),e.type===`BALLOT_ADD`&&e.payload&&Array.isArray(e.payload.candidateIds)){for(let r of e.payload.candidateIds)if(!a.has(r)){t.push(`حدث إضافة ورقة رقم ${n+1} يشير إلى مرشح غير موجود (${String(r)}).`);break}}}):t.push(`سجل الأحداث (events) مفقود في حزمة الإصدار الثاني.`)),{valid:t.length===0,errors:t,format:i}}async function De(e,t={}){let n=[],r=[],i=[];if(!Array.isArray(e)||e.length===0)return{ok:!1,errors:[`يرجى اختيار ملف واحد على الأقل للدمج.`],warnings:r};if(!Array.isArray(t.deviceKeyRegistry))return{ok:!1,errors:[`سجل مفاتيح الأجهزة الموثوقة مفقود لدى المنسق؛ يجب تمرير سجل الأجهزة المعتمد للدمج.`],warnings:r};let a=e=>(Array.isArray(e)?e:[]).filter(e=>e&&typeof e.deviceId==`string`&&typeof e.thumbprint==`string`).map(e=>({deviceId:e.deviceId.trim(),thumbprint:e.thumbprint.trim()})).sort((e,t)=>e.deviceId<t.deviceId?-1:e.deviceId>t.deviceId?1:e.thumbprint<t.thumbprint?-1:+(e.thumbprint>t.thumbprint)),s=(e,t)=>{let n=new Map(e.map(e=>[e.deviceId,e.thumbprint])),r=new Map(t.map(e=>[e.deviceId,e.thumbprint]));for(let[e,t]of n.entries())if(!r.has(e)||r.get(e)!==t)return e;for(let e of r.keys())if(!n.has(e))return e;return`غير معروف`},c=null,l=null,u=[],f=t.deviceKeyRegistry,m=a(f),h=d(m),g=new Map(f.filter(e=>e&&typeof e.deviceId==`string`&&typeof e.thumbprint==`string`).map(e=>[e.deviceId.trim(),e]));for(let i=0;i<e.length;i++){let o=e[i],f=`ملف #${i+1}`;if(!o||typeof o!=`object`){n.push(`${f}: حزمة غير صالحة.`);continue}if(o.schemaVersion!==3){n.push(`${f}: إصدار المخطط غير مدعوم للدمج (المطلوب schemaVersion=3 فقط؛ الحزم القديمة v2 غير مقبولة).`);continue}let _=Ee(o);if(!_.valid){n.push(`${f}: ${_.errors[0]}`);continue}let v=await pe(o.settings,o.candidates);if(v!==o.settingsFingerprint){n.push(`${f}: بصمة الإعدادات لا تطابق الإعدادات والمرشحين داخل الملف.`);continue}let y=a(o.settings?.deviceKeyRegistry);if(d(y)!==h){let e=s(m,y);n.push(`${f}: سجل الأجهزة الموثوقة في الملف لا يطابق سجل المنسق (أول جهاز مختلف: ${e}). يجب توحيد السجل وإعادة تصدير جميع الأجهزة.`);continue}if(c===null)c=v;else if(v!==c){n.push(`${f}: اختلاف ضوابط التصويت أو قائمة المرشحين عن الملفات الأخرى (settingsFingerprint mismatch).`);continue}if(l===null)l=o.appVersion||`unknown`;else if((o.appVersion||`unknown`)!==l){n.push(`${f}: إصدار التطبيق (${o.appVersion||`unknown`}) يختلف عن الملف الأول (${l}) — يجب توحيد إصدار التطبيق عبر جميع الأجهزة.`);continue}let b=new Set(o.boxIds),x=!1;for(let e of o.events||[])if(e&&e.boxId!==null&&e.boxId!==void 0&&e.boxId!==``&&!b.has(e.boxId)){n.push(`${f}: الحدث #${e.seq} (${e.type}) يشير إلى صندوق (${e.boxId}) خارج قائمة boxIds المصرح بها للملف.`),x=!0;break}if(x)continue;let S=await j(o.events);if(!S.valid){n.push(`${f}: فشل التحقق من سلسلة الأحداث (${S.error}).`);continue}if(S.chainHead!==o.chainHead){n.push(`${f}: رأس سلسلة الأحداث (chainHead) لا يطابق نهاية السجل.`);continue}let C=o.signature;if(!C||typeof C!=`object`){n.push(`${f}: بيانات التوقيع مفقودة.`);continue}let w=``;if(C.status===`signed`){let e=await p(C.publicKeyJwk),t=g.get(o.deviceId);if(!t){n.push(`${f}: الجهاز (${o.deviceId}) غير مسجل في سجل المفاتيح الموثوقة للجنة.`);continue}if(!e||t.thumbprint!==e){n.push(`${f}: بصمة المفتاح العام للجهاز (${o.deviceId}) لا تطابق المفتاح المسجل في سجل الثقة.`);continue}let r=t.publicKeyJwk||C.publicKeyJwk;if(!await ee(he(o),C.value,r)){n.push(`${f}: التوقيع الرقمي للملف غير صالح أو تم التلاعب بالبيانات.`);continue}}else if(C.status===`unsigned`){let e=t.unsignedOverrides&&t.unsignedOverrides[o.deviceId];if(w=e&&typeof e.reason==`string`?e.reason.trim():``,!w){n.push(`${f} (جهاز ${o.deviceId}): الملف غير موقّع رقمياً؛ يُرفض الدمج إلا بتجاوز صريح ومسبب من المنسق.`);continue}r.push(`${f} (جهاز ${o.deviceId}): تم قبول ملف غير موقّع بتجاوز صريح من المنسق (${w}).`)}else{n.push(`${f}: حالة توقيع غير معروفة.`);continue}let T=re(o.events);if(d(o.statusOverrides&&typeof o.statusOverrides==`object`&&!Array.isArray(o.statusOverrides)?Object.fromEntries(Object.entries(o.statusOverrides).filter(([,e])=>e&&e!==`auto`)):{})!==d(T)){n.push(`${f}: تعديلات حالات المرشحين (statusOverrides) لا تطابق أحداث STATUS_OVERRIDE في السجل.`);continue}let E=t.expectedBoxReceipts&&typeof t.expectedBoxReceipts==`object`?t.expectedBoxReceipts:null;if(E){let e=await ge({chainHead:o.chainHead,eventCount:(o.events||[]).length}),t=!1;for(let i of o.boxIds){let a=E[i];if(!a||typeof a!=`object`)continue;let o=a.chainHead&&String(a.chainHead).trim().toLowerCase()!==e.chainHead.toLowerCase(),s=a.eventCount!==void 0&&a.eventCount!==null&&Number(a.eventCount)!==e.eventCount,c=a.checksum&&String(a.checksum).trim().toUpperCase()!==e.checksum;if(o||s||c){let e=typeof a.overrideReason==`string`?a.overrideReason.trim():``;if(!e){n.push(`${f} (صندوق ${i}): عدم تطابق إيصال إغلاق الصندوق (chainHead / عدد الأحداث / رمز التحقق) مع الملف المُصدّر.`),t=!0;break}r.push(`${f} (صندوق ${i}): تم تجاوز فرق إيصال إغلاق الصندوق بمبرر مسجل (${e}).`)}}if(t)continue}u.push({pkg:o,fileLabel:f,unsignedOverrideReason:w,derivedOverrides:T})}if(n.length>0)return{ok:!1,errors:n,warnings:r};let _=new Map;for(let e of u){let n=e.pkg.deviceId;if(!_.has(n)){_.set(n,e);continue}let a=_.get(n),o=Date.parse(a.pkg.exportedAt||``)||0,s=Date.parse(e.pkg.exportedAt||``)||0,c=s>o||s===o&&e.pkg.events.length>=a.pkg.events.length,l=c?e:a,u=c?a:e;i.push({deviceId:n,boxIds:[...l.pkg.boxIds],olderExportedAt:u.pkg.exportedAt||``,newerExportedAt:l.pkg.exportedAt||``}),t.allowSameDeviceReplace&&(_.set(n,l),r.push(`تم استبدال التصدير الأقدم للجهاز (${n}) بالتصدير الأحدث (${l.pkg.exportedAt||``}).`))}if(i.length>0&&!t.allowSameDeviceReplace)return{ok:!1,needsConfirmation:!0,sameDeviceConflicts:i,errors:[`تم اكتشاف أكثر من ملف تصدير لنفس الجهاز (${i.map(e=>e.deviceId).join(`, `)}) لنفس الصندوق. هل تريد استبدال التصدير الأقدم بالتصدير الأحدث؟`],warnings:r};let v=new Map,y=[],b=[],x=[],S=[],C=[],w=[],T={},E={},D={},O={},k=[],te=new Set,A=new Set;for(let{pkg:e,fileLabel:t,unsignedOverrideReason:i,derivedOverrides:a}of _.values()){let o=new Map((e.boxes||[]).map(e=>[e.id,e])),s=!1;for(let r of e.boxIds)if(v.has(r)){let i=v.get(r),a=o.get(r)?.name||r;n.push(`تعارض صناديق: الصندوق "${a}" (${r}) موجود في ملف الجهاز (${i.deviceId}) وفي ${t} (${e.deviceId}).`),s=!0}if(s)continue;for(let t of e.boxIds){let n=o.get(t);n&&(v.set(t,{deviceId:e.deviceId,boxName:n.name}),y.push(n))}let c=new Set(e.boxIds),l=ne(e.events),u=l.ballots.find(e=>!c.has(e.boxId));if(u){n.push(`${t}: ورقة اقتراع مشتقة تشير إلى صندوق (${u.boxId}) خارج قائمة boxIds للملف.`);continue}b.push(...l.ballots);for(let t of e.committeeMembers||[])t&&t.id&&!te.has(t.id)&&(te.add(t.id),x.push(t));for(let t of e.observers||[])t&&t.id&&!A.has(t.id)&&(A.add(t.id),S.push(t));if(Array.isArray(e.pauseLogs)&&C.push(...e.pauseLogs),Array.isArray(e.workflowLogs)&&w.push(...e.workflowLogs),e.reconciliation&&typeof e.reconciliation==`object`)for(let t of e.boxIds){let n=e.reconciliation[t];n&&typeof n==`object`&&typeof n.physicalCount==`number`&&(E[t]={deviceId:e.deviceId,physicalCount:n.physicalCount,overrideReason:typeof n.overrideReason==`string`?n.overrideReason:``})}Object.assign(D,a||{}),Object.assign(O,ie(e.events));let d=(e.events||[]).some(e=>e.type===`KEY_ROTATED`);d&&r.push(`جهاز (${e.deviceId}): تم رصد إعادة توليد مفتاح التوقيع الرقمي (KEY_ROTATED) — يُرجى مراجعة المطابقة الورقية.`),k.push({deviceId:e.deviceId,boxIds:[...e.boxIds],chainHead:e.chainHead,signatureStatus:e.signature.status,unsignedOverrideReason:i||``,keyRotated:d,appVersion:e.appVersion||`unknown`,exportedAt:e.exportedAt,eventCount:e.events.length,ballotCount:l.ballots.length})}if(n.length>0)return{ok:!1,errors:n,warnings:r};let M=e[0],N={stage:`results`,soundEnabled:!0,settings:{...M.settings,boxMode:y.length>1?`multiple`:M.settings?.boxMode||`single`},boxes:y,activeBoxId:y[0]?.id||`box_1`,candidates:M.candidates,...Array.isArray(M.offices)&&M.offices.length>0?{offices:M.offices}:{},...Array.isArray(M.lists)&&M.lists.length>0?{lists:M.lists}:{},committeeMembers:x,observers:S,ballots:b,statusOverrides:D,...Object.keys(O).length>0?{tieDecisions:O}:{},tallyPaused:!1,pauseLogs:C,tallyFinished:!0,tallyFinishedIso:new Date().toISOString(),resultApproved:!1,approvedIso:``,workflowLogs:w,reconciliation:T,deviceReportedReconciliation:E,events:[],mergedFromSources:k,mergedSettingsFingerprint:c};return{ok:!0,errors:[],warnings:r,mergedState:N,results:o(N),multiOfficeResults:fe(N),sources:k}}function Oe(e,t,n={}){let r=Array.isArray(e)?e:[],i=Array.isArray(t)?t:[],a=n&&typeof n==`object`?n:{},o=[],s=[];for(let e of r){let t=i.filter(t=>t.boxId===e.id).length,n=a[e.id]||{},r=typeof n.physicalCount==`number`&&Number.isInteger(n.physicalCount)&&n.physicalCount>=0,c=r?n.physicalCount:null,l=r?t-c:null,u=typeof n.overrideReason==`string`?n.overrideReason.trim():``,d=`missing`;r?l===0?d=`matched`:u.length>0?d=`mismatch_overridden`:(d=`mismatch_blocked`,s.push(`يوجد فرق في "${e.name}": المسجل (${t}) مقابل الورقي (${c}). يلزم كتابة سبب التجاوز قبل الاعتماد.`)):(d=`missing`,s.push(`لم يتم إدخال عدد الأوراق الورقية الفعلي للصندوق "${e.name}".`)),o.push({boxId:e.id,boxName:e.name,recordedCount:t,physicalCount:c,diff:l,status:d,overrideReason:u})}return{allClear:s.length===0,boxes:o,blockingReasons:s}}var ke=`farz_app_db_v1`,P=`events`,Ae=`snapshots`,je=`settings`,Me=!1;function Ne(e){Me=!!e}function Pe(){return new Promise((e,t)=>{if(typeof indexedDB>`u`){t(Error(`IndexedDB غير متاح في هذا المتصفح.`));return}let n=indexedDB.open(ke,1);n.onupgradeneeded=()=>{let e=n.result;e.objectStoreNames.contains(`events`)||e.createObjectStore(P,{keyPath:`seq`}),e.objectStoreNames.contains(`snapshots`)||e.createObjectStore(Ae,{keyPath:`id`}),e.objectStoreNames.contains(`settings`)||e.createObjectStore(je,{keyPath:`id`})},n.onsuccess=()=>e(n.result),n.onerror=()=>t(n.error||Error(`فشل فتح قاعدة بيانات IndexedDB.`))})}function Fe(e){return new Promise((t,n)=>{e.oncomplete=()=>t(),e.onerror=()=>n(e.error||Error(`فشل تنفيذ معاملة IndexedDB.`)),e.onabort=()=>n(e.error||Error(`تم إلغاء معاملة IndexedDB.`))})}function Ie(e){return new Promise((t,n)=>{e.onsuccess=()=>t(e.result),e.onerror=()=>n(e.error||Error(`فشل قراءة IndexedDB.`))})}async function Le(e){if(Me)throw Error(`فشل محاكى في الكتابة إلى IndexedDB.`);let t=await Pe(),n=t.transaction(P,`readwrite`);n.objectStore(P).put(e),await Fe(n),t.close()}async function Re(e){if(Me)throw Error(`فشل محاكى في الكتابة إلى IndexedDB.`);let t=await Pe(),{settings:n,events:r,...i}=e,a=t.transaction([Ae,je],`readwrite`);a.objectStore(Ae).put({id:`current`,...i}),a.objectStore(je).put({id:`current`,...n||{}}),await Fe(a),t.close()}async function ze(){let e=await Pe(),t=e.transaction([Ae,je,P],`readonly`),n=t.objectStore(Ae).get(`current`),r=t.objectStore(je).get(`current`),i=t.objectStore(P).getAll(),[a,o,s]=await Promise.all([Ie(n),Ie(r),Ie(i)]);if(e.close(),!a)return null;let{id:c,...l}=a,u={};if(o){let{id:e,...t}=o;u=t}let d=Array.isArray(s)?s.sort((e,t)=>(e.seq||0)-(t.seq||0)):[];return{...l,settings:u,events:d}}async function Be(){let e=await Pe(),t=e.transaction([Ae,je,P],`readwrite`);t.objectStore(Ae).clear(),t.objectStore(je).clear(),t.objectStore(P).clear(),await Fe(t),e.close()}async function Ve(e){if(Me)throw Error(`فشل محاكى أثناء الترحيل إلى IndexedDB.`);let t=await Pe(),n=Array.isArray(e.events)?e.events:[],{settings:r,events:i,...a}=e,o=t.transaction([Ae,je,P],`readwrite`);o.objectStore(Ae).put({id:`current`,...a}),o.objectStore(je).put({id:`current`,...r||{}});let s=o.objectStore(P);for(let e of n)s.put(e);await Fe(o);let c=await Ie(t.transaction(P,`readonly`).objectStore(P).count());if(t.close(),c!==n.length)throw Error(`فشل التحقق من الترحيل: عدد الأحداث (${c}) لا يطابق الأصل (${n.length}).`);return{migrated:!0,eventCount:c}}var He=`farz_election_app_v3`,Ue=`farz_pwa_modal_seen_v1`,We=`farz_pwa_banner_dismissed_v1`,Ge=`./icon-192.png`,F=m(),Ke=25,I=null,qe=null,L=new Set,Je=Promise.resolve(),Ye=``,Xe=!1,Ze=!1,Qe=!1;function $e(e){Xe=!0;let t=document.getElementById(`storageBlockedBanner`),n=document.getElementById(`storageBlockedBannerText`);n&&e&&(n.textContent=`${e} — تم إيقاف تسجيل أي أوراق جديدة حمايةً للأصوات. يُرجى تصدير نسخة احتياطية فوراً.`),t&&t.classList.remove(`hidden`),W(`⛔ توقف التسجيل: تعذر حفظ البيانات في IndexedDB!`,`error`)}function et(){let e=document.querySelector(`meta[name="farz-app-version"]`),t=e?e.getAttribute(`content`):``;return t&&t!==`__FARZ_APP_VERSION__`?t:`dev`}function tt(e,t,n=``){let r=((V.settings?.title||`الانتخابات`).trim()||`الانتخابات`).replace(/[\\/:*?"<>|]+/g,`-`).replace(/\s+/g,`-`).replace(/-+/g,`-`).replace(/^-|-$/g,``)||`الانتخابات`,i=new Date,a=e=>String(e).padStart(2,`0`);return`${r}_${i.getFullYear()}-${a(i.getMonth()+1)}-${a(i.getDate())}_${a(i.getHours())}-${a(i.getMinutes())}-${a(i.getSeconds())}_${e}${n?`_${n}`:``}.${t}`}function R(e,t,n){return Je=Je.then(async()=>{if(Xe)throw Error(`التخزين متوقف بسبب خطأ سابق في قاعدة البيانات.`);Array.isArray(V.events)||(V.events=[]),await Le(await A(V.events,{deviceId:F,boxId:t??null,type:e,payload:n})),H(),V.events.length>0&&V.events.length%Ke===0&&W(`تم تسجيل ${V.events.length} حدثاً — يُنصح بتصدير نسخة احتياطية JSON الآن.`,`info`)}).catch(t=>{console.error(`فشل تسجيل الحدث في سجل التدقيق:`,t),e===`BALLOT_ADD`&&n&&n.ballotId&&(V.ballots=(V.ballots||[]).filter(e=>e.id!==n.ballotId),Y()),$e(t&&t.message?t.message:`فشل الكتابة في IndexedDB`)})}function z(){let e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`}function B(){let e=new Date;return`${String(e.getHours()).padStart(2,`0`)}:${String(e.getMinutes()).padStart(2,`0`)}`}function nt(){let e=z();return{schemaVersion:2,deviceId:F,stage:`setup`,soundEnabled:!0,settings:{title:`فرز أصوات الانتخابات`,eligibleVoters:0,winnersCount:1,ballotChoicesMode:`range`,minChoices:1,maxChoices:1,exactChoices:1,hideResultsDuringTally:!1,quorumEnabled:!1,quorumMinAttendees:50,minVotesType:`none`,minVotesValue:0,electionDurationMode:`single`,electionStartDate:e,electionEndDate:e,votingOpenTime:``,votingCloseTime:``,tallyDate:e,tallyStartTime:B(),tallyEndAuto:!0,tallyEndDate:e,tallyEndTime:``,boxMode:`single`,acclaimUnopposed:!1,deviceKeyRegistry:[],committeeDecisionType:`اعتماد النتيجة وإعلانها`,committeeDecision:``,resultsTallyEndMode:`now`,approvalMode:`now`,approvalDate:``,approvalTime:``},boxes:[{id:`box_1`,name:`صندوق 1`,capacity:0}],activeBoxId:`box_1`,offices:[],lists:[],activeTallyOfficeId:``,exportedOnce:!1,candidates:[],committeeMembers:[],observers:[],ballots:[],statusOverrides:{},tieDecisions:{},tallyPaused:!1,pauseLogs:[],tallyFinished:!1,tallyFinishedIso:``,resultApproved:!1,approvedIso:``,approvedReportSha256:``,workflowLogs:[],reconciliation:{},events:[],mergedFromSources:null}}var rt=!1,V=it();function it(){let e=null;try{if(e=localStorage.getItem(He),!e)return nt();let t=JSON.parse(e);if(!t.schemaVersion)try{let t=`${He}_backup_${Date.now()}`;localStorage.getItem(`${He}_migrated_v2`)||(localStorage.setItem(t,e),localStorage.setItem(`${He}_migrated_v2`,`1`))}catch{}let n=nt();return{...n,...t,schemaVersion:2,deviceId:t.deviceId||F,settings:{...n.settings,...t.settings||{}},boxes:Array.isArray(t.boxes)&&t.boxes.length?t.boxes:n.boxes,candidates:Array.isArray(t.candidates)?t.candidates:[],committeeMembers:Array.isArray(t.committeeMembers)?t.committeeMembers:[],observers:Array.isArray(t.observers)?t.observers:[],ballots:Array.isArray(t.ballots)?t.ballots:[],statusOverrides:t.statusOverrides||{},tallyPaused:!!t.tallyPaused,pauseLogs:Array.isArray(t.pauseLogs)?t.pauseLogs:[],tallyFinished:!!(t.tallyFinished||t.resultApproved),tallyFinishedIso:t.tallyFinishedIso||``,resultApproved:!!t.resultApproved,approvedIso:t.approvedIso||``,approvedReportSha256:t.approvedReportSha256||``,workflowLogs:Array.isArray(t.workflowLogs)?t.workflowLogs:[],reconciliation:t.reconciliation&&typeof t.reconciliation==`object`?t.reconciliation:{},events:Array.isArray(t.events)?t.events:[],mergedFromSources:Array.isArray(t.mergedFromSources)?t.mergedFromSources:null}}catch(t){if(console.warn(`تعذر قراءة البيانات المحفوظة:`,t),rt=!0,e)try{localStorage.setItem(`${He}_corrupt_${Date.now()}`,e)}catch{}return nt()}}var at=!1;function H(){typeof indexedDB<`u`&&Re(V).catch(e=>{console.error(`تعذر حفظ لقطة الحالة في IndexedDB:`,e),$e(e&&e.message?e.message:`فشل الحفظ في IndexedDB`)});try{localStorage.setItem(He,JSON.stringify(V)),at=!1}catch(e){console.warn(`تعذر حفظ البيانات في localStorage:`,e),typeof indexedDB>`u`&&!at&&(at=!0,W(`تحذير: تعذر حفظ البيانات في المتصفح (قد تكون الذاكرة ممتلئة) — يُرجى تصدير نسخة JSON فوراً!`,`error`))}}function U(e){return h(e,F)}var ot=!1;function W(e,t=`info`){let n=document.getElementById(`toastContainer`);if(!n||Array.from(n.children).some(t=>t.textContent===e))return;let r={success:`bg-emerald-700 text-white border-emerald-700`,error:`bg-rose-600 text-white border-rose-700`,warning:`bg-amber-500 text-slate-950 border-amber-600`,info:`bg-civic-900 text-white border-civic-800`},i=document.createElement(`div`);i.className=`pointer-events-auto px-4 py-3 rounded-xl shadow-lg border text-xs sm:text-sm font-extrabold transition ${r[t]||r.info}`,i.textContent=e,n.appendChild(i),setTimeout(()=>{i.style.opacity=`0`,setTimeout(()=>i.remove(),250)},2800)}function G(e=520,t=.09,n=`sine`){if(V.soundEnabled)try{let r=window.AudioContext||window.webkitAudioContext;if(!r)return;let i=new r,a=i.createOscillator(),o=i.createGain();a.type=n,a.frequency.setValueAtTime(e,i.currentTime),o.gain.setValueAtTime(.08,i.currentTime),o.gain.exponentialRampToValueAtTime(.001,i.currentTime+t),a.connect(o),o.connect(i.destination),a.start(),a.stop(i.currentTime+t)}catch{}}function st(){V.soundEnabled=!V.soundEnabled,H(),ct(),W(V.soundEnabled?`تم تفعيل المؤثرات الصوتية`:`تم كتم المؤثرات الصوتية`,`info`)}function ct(){document.querySelectorAll(`.sound-toggle-btn`).forEach(e=>{e.textContent=V.soundEnabled?`🔊`:`🔇`})}function lt(e){(e===`tally`||e===`results`)&&V.candidates.length===0&&(W(`يرجى إضافة مرشح واحد على الأقل قبل الانتقال للفرز.`,`warning`),e=`setup`),V.stage=e,H(),dt()}function ut(){V.candidates.length===0?(W(`أضف مرشحاً واحداً على الأقل للبدء في الفرز.`,`warning`),xn=`candidates`,V.stage===`setup`&&bn()):(V.settings.boxMode===`multiple`&&V.boxes.length===0&&(V.boxes=[{id:U(`box`),name:`صندوق 1`,capacity:0}],V.activeBoxId=V.boxes[0].id),lt(`tally`))}function dt(){let e=V.settings.title.trim()||`فرز أصوات الانتخابات`,t=document.getElementById(`headerElectionTitle`);t&&(t.textContent=e);let n=document.getElementById(`navTallyCount`);n&&(n.textContent=V.ballots.length),[`setup`,`tally`,`results`].forEach(e=>{let t=document.getElementById(`stage-${e}`),n=document.getElementById(`nav-${e}`);t&&t.classList.toggle(`hidden`,V.stage!==e),n&&(n.className=V.stage===e?`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 bg-white text-civic-900 shadow-sm`:`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 text-slate-300 hover:bg-civic-700 hover:text-white`)}),V.stage===`setup`&&bn(),V.stage===`tally`&&Y(),V.stage===`results`&&Q(),vr()}var ft=new Set([`title`,`eligibleVoters`,`hideResultsDuringTally`,`winnersCount`,`ballotChoicesMode`,`minChoices`,`maxChoices`,`exactChoices`,`quorumEnabled`,`quorumMinAttendees`,`minVotesType`,`minVotesValue`,`electionDurationMode`,`electionStartDate`,`electionEndDate`,`votingOpenTime`,`votingCloseTime`,`tallyDate`,`tallyStartTime`,`tallyEndAuto`,`tallyEndDate`,`tallyEndTime`,`boxMode`,`acclaimUnopposed`]);function pt(){return V.ballots.length>0||!!V.tallyFinished||!!V.resultApproved||!!V.tallyPaused||!!V.exportedOnce}function K(){return pt()?(ot||(ot=!0,W(`لا يمكن تعديل ضوابط التصويت والفوز أو قائمة المرشحين بعد بدء عملية الفرز.`,`warning`)),!1):(ot=!1,!0)}function mt(e,t){if(!V.resultApproved){if(ft.has(e)&&pt())bn(),vr();else{if(V.settings[e]=t,H(),e===`title`){let e=document.getElementById(`headerElectionTitle`);e&&(e.textContent=t.trim()||`فرز أصوات الانتخابات`)}Tn()}}}function ht(e){K()?(V.settings.quorumEnabled=e,H(),document.getElementById(`quorumInputBox`).classList.toggle(`hidden`,!e)):(bn(),vr())}function gt(e){let t=document.getElementById(`minVotesValueBox`),n=document.getElementById(`minVotesValueLabel`);t&&n&&(e===`none`?t.classList.add(`hidden`):(t.classList.remove(`hidden`),n.textContent=e===`fixed`?`الحد الأدنى لعدد الأصوات`:`النسبة المئوية المطلوبة (%)`))}function _t(e){K()?(V.settings.minVotesType=e,H(),gt(e)):(bn(),vr())}function vt(e){let t=document.getElementById(`electionEndDateBox`),n=document.getElementById(`electionStartDateLabel`);t&&n&&(e===`multi`?(t.classList.remove(`hidden`),n.textContent=`من تاريخ`):(t.classList.add(`hidden`),n.textContent=`تاريخ إجراء الانتخابات`))}function yt(e){K()?(V.settings.electionDurationMode=e,H(),vt(e)):(bn(),vr())}function bt(e){let t=document.getElementById(`tallyEndManualBox`);t&&t.classList.toggle(`hidden`,e)}function xt(e){K()?(V.settings.tallyEndAuto=e,H(),bt(e)):(bn(),vr())}function St(e){K()?(V.settings.boxMode=e,e===`multiple`&&V.boxes.length===0&&(V.boxes=[{id:U(`box`),name:`صندوق 1`,capacity:0}],V.activeBoxId=V.boxes[0].id),H(),Dt()):(bn(),vr())}function Ct(){if(!K())return;let e=document.getElementById(`newBoxNameInput`),t=document.getElementById(`newBoxCapacityInput`),n=e.value.trim()||`صندوق ${V.boxes.length+1}`,r=Math.max(0,parseInt(t.value,10)||0),i={id:U(`box`),name:n,capacity:r};V.boxes.push(i),V.activeBoxId||(V.activeBoxId=i.id),e.value=``,t.value=``,H(),Dt(),W(`تمت إضافة "${n}"`,`success`)}function wt(){if(!K())return;let e=Math.min(50,Math.max(1,parseInt(document.getElementById(`quickBoxCountInput`).value,10)||2)),t=Math.max(0,parseInt(document.getElementById(`quickBoxCapInput`).value,10)||0);V.boxes=[];for(let n=1;n<=e;n++)V.boxes.push({id:U(`box`),name:`صندوق ${n}`,capacity:t});V.activeBoxId=V.boxes[0].id,H(),Dt(),W(`تم إنشاء ${e} صناديق بنجاح`,`success`)}function Tt(e){K()&&(V.boxes.length<=1?W(`يجب وجود صندوق واحد على الأقل.`,`warning`):(V.boxes=V.boxes.filter(t=>t.id!==e),V.activeBoxId===e&&(V.activeBoxId=V.boxes[0].id),H(),Dt()))}function Et(e,t){if(!K())return;let n=e+t;if(n<0||n>=V.boxes.length)return;let r=V.boxes[e];V.boxes[e]=V.boxes[n],V.boxes[n]=r,H(),Dt()}function Dt(){let t=document.getElementById(`multipleBoxesPanel`),n=document.getElementById(`boxesListContainer`);document.querySelectorAll(`input[name="boxMode"]`).forEach(e=>{e.checked=e.value===V.settings.boxMode}),V.settings.boxMode===`multiple`?(t.classList.remove(`hidden`),n.innerHTML=V.boxes.map((t,n)=>`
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
      `).join(``),Tn()):t.classList.add(`hidden`)}var Ot=`export`;function kt(e){Ot=e===`import`?`import`:`export`;let t=document.getElementById(`keyBackupModal`),n=document.getElementById(`keyBackupModalTitle`),r=document.getElementById(`keyBackupModalDesc`),i=document.getElementById(`keyBackupFileWrap`),a=document.getElementById(`keyBackupFileInput`),o=document.getElementById(`keyBackupPassphraseInput`),s=document.getElementById(`keyBackupSubmitBtn`);t&&n&&r&&s&&(a&&(a.value=``),o&&(o.value=``),Ot===`export`?(n.textContent=`🔐 تصدير نسخة احتياطية مشفّرة للمفتاح`,r.textContent=`يتم تغليف المفتاح الخاص للجهاز بكلمة مرور (PBKDF2 + AES-256-GCM) دون كشفه كنص صريح، لحفظه واستعادته عند مسح بيانات المتصفح.`,i&&i.classList.add(`hidden`),s.textContent=`🔐 تنزيل النسخة المشفّرة`):(n.textContent=`🗝️ استعادة مفتاح التوقيع المشفّر`,r.textContent=`اختر ملف النسخة المشفّرة للمفتاح وأدخل كلمة المرور لاستعادة مفتاح التوقيع إلى IndexedDB.`,i&&i.classList.remove(`hidden`),s.textContent=`🗝️ فك التشفير والاستعادة`),t.classList.remove(`hidden`),o&&setTimeout(()=>o.focus(),50))}function At(){let e=document.getElementById(`keyBackupModal`);e&&e.classList.add(`hidden`)}async function jt(){let e=document.getElementById(`keyBackupPassphraseInput`),t=document.getElementById(`keyBackupFileInput`),n=e?e.value:``;if(!n||n.length<8)W(`كلمة المرور يجب أن تكون 8 أحرف على الأقل.`,`warning`),e&&e.focus();else try{if(Ot===`export`){let e=await C();if(!e){W(`مفتاح التوقيع غير متاح على هذا المتصفح.`,`error`);return}let t=await E({privateKey:e.privateKey,publicKeyJwk:e.publicKeyJwk,deviceId:F,passphrase:n}),r=new Blob([JSON.stringify(t,null,2)],{type:`application/json;charset=utf-8`}),i=URL.createObjectURL(r),a=document.createElement(`a`);a.href=i,a.download=tt(`key_backup`,`json`,F.slice(0,8)),document.body.appendChild(a),a.click(),document.body.removeChild(a),URL.revokeObjectURL(i),At(),W(`تم تصدير النسخة الاحتياطية المشفّرة للمفتاح بنجاح.`,`success`)}else{let e=t&&t.files&&t.files[0];if(!e){W(`يرجى اختيار ملف النسخة المشفّرة للمفتاح.`,`warning`);return}if(e.size>52428800){W(`حجم الملف يتجاوز الحد الأقصى المسموح به.`,`error`);return}let r=Ce(await e.text());if(!r.ok){W(r.error||`ملف JSON غير صالح.`,`error`);return}let i=await D({backupObj:r.value,passphrase:n});Qe=!1,Ze=!1,await R(`KEY_RESTORED`,null,{thumbprint:i.thumbprint,deviceId:F}),At(),W(`تمت استعادة مفتاح التوقيع المشفّر إلى IndexedDB بنجاح.`,`success`)}}catch(e){W(e&&e.message?e.message:`فشلت عملية النسخ الاحتياطي للمفتاح.`,`error`)}}async function Mt(){try{let e=await C();if(!e||!e.publicKeyJwk){W(`تعذر توليد أو الوصول إلى مفتاح التوقيع الرقمي على هذا المتصفح.`,`error`);return}let t=await me({deviceId:F,label:V.settings.title||`جهاز فرز`,publicKeyJwk:e.publicKeyJwk}),n=new Blob([JSON.stringify(t,null,2)],{type:`application/json;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=tt(`device_enrollment`,`json`,F.slice(0,8)),document.body.appendChild(i),i.click(),document.body.removeChild(i),URL.revokeObjectURL(r),await w(),Qe=!1,W(`تم تصدير ملف تعريف الجهاز والمفتاح العام بنجاح.`,`success`)}catch(e){W(e&&e.message?e.message:`فشل تصدير ملف تعريف الجهاز.`,`error`)}}async function Nt(e){if(!K()){e&&(e.value=``);return}let t=Array.from(e&&e.files||[]);if(t.length===0)return;Array.isArray(V.settings.deviceKeyRegistry)||(V.settings.deviceKeyRegistry=[]);let n=0;for(let e of t)try{let t=JSON.parse(await e.text());if(!t||typeof t!=`object`||typeof t.deviceId!=`string`||!t.publicKeyJwk||typeof t.publicKeyJwk!=`object`){W(`الملف "${e.name}" ليس ملف تعريف جهاز صالحاً.`,`error`);continue}let r=t.deviceId.trim(),i=await p(t.publicKeyJwk);if(!i){W(`تعذر حساب بصمة المفتاح في "${e.name}".`,`error`);continue}if(t.thumbprint&&t.thumbprint!==i){W(`بصمة المفتاح في "${e.name}" غير متطابقة.`,`error`);continue}let a=V.settings.deviceKeyRegistry.findIndex(e=>e.deviceId===r),o={deviceId:r,label:typeof t.label==`string`?t.label.trim():``,thumbprint:i,publicKeyJwk:t.publicKeyJwk,enrolledAt:new Date().toISOString()};a>=0?V.settings.deviceKeyRegistry[a]=o:V.settings.deviceKeyRegistry.push(o),n++}catch{W(`تعذر قراءة ملف تعريف الجهاز "${e.name}".`,`error`)}e&&(e.value=``),n>0&&(H(),Ft(),W(`تم تسجيل ${n} جهاز في سجل المفاتيح الموثوقة.`,`success`))}function Pt(e){K()&&Array.isArray(V.settings.deviceKeyRegistry)&&(V.settings.deviceKeyRegistry=V.settings.deviceKeyRegistry.filter(t=>t.deviceId!==e),H(),Ft())}function Ft(){let t=document.getElementById(`deviceRegistryListContainer`),n=document.getElementById(`deviceRegistryCountBadge`),r=Array.isArray(V.settings?.deviceKeyRegistry)?V.settings.deviceKeyRegistry:[];n&&(n.textContent=`${r.length} جهاز`),t&&(t.innerHTML=r.length===0?`<p class="text-[11px] text-slate-500">لم يُسجّل أي جهاز موثوق بعد (اختياري للفرز على جهاز واحد، وإلزامي للدمج).</p>`:r.map(t=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <div class="min-w-0">
            <span class="font-extrabold text-slate-900">${e(t.deviceId.slice(0,12))}</span>
            <span class="text-[11px] text-slate-600 mr-1.5 font-mono" dir="ltr">${e(t.thumbprint.slice(0,14))}…</span>
          </div>
          <button type="button" data-ev="click" data-fn="removeEnrolledDevice" data-arg="${e(t.deviceId)}" class="p-1 rounded-lg hover:bg-rose-100 text-rose-700 font-bold text-xs" aria-label="إزالة الجهاز الموثوق">✕</button>
        </div>
      `).join(``))}function It(){let e=document.getElementById(`officeVoteMethodSelect`),t=document.getElementById(`officePrMethodWrap`),n=document.getElementById(`officeThresholdWrap`);if(!e||!t||!n)return;let r=e.value===`list_pr`;t.classList.toggle(`hidden`,!r),n.classList.toggle(`hidden`,!r)}function Lt(){V.settings.offices=Array.isArray(V.offices)?V.offices:[],V.settings.lists=Array.isArray(V.lists)?V.lists:[]}var Rt=[];function zt(){return{groupTag:(document.getElementById(`officeQuotaGroupInput`)?.value||``).trim(),reservedSeats:Math.max(0,parseInt(document.getElementById(`officeReservedSeatsInput`)?.value,10)||0),resultMinimumSeats:Math.max(0,parseInt(document.getElementById(`officeResultMinSeatsInput`)?.value,10)||0),candidateMinimumPercent:Math.max(0,Math.min(100,parseFloat(document.getElementById(`officeCandidateMinPctInput`)?.value)||0)),placementMode:document.getElementById(`officePlacementModeSelect`)?.value===`alternating`?`alternating`:`by_votes`}}function Bt(){let e=document.getElementById(`officeQuotaGroupInput`),t=document.getElementById(`officeReservedSeatsInput`),n=document.getElementById(`officeResultMinSeatsInput`),r=document.getElementById(`officeCandidateMinPctInput`);e&&(e.value=``),t&&(t.value=`0`),n&&(n.value=`0`),r&&(r.value=`0`)}function Vt(){let t=document.getElementById(`draftQuotasListContainer`);t&&(t.innerHTML=Rt.map((t,n)=>`
        <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px]">
          <span class="font-bold text-slate-800">
            <strong class="text-civic-900">${e(t.groupTag)}</strong>
            — محجوزة: ${t.reservedSeats} • حد أدنى نتيجة: ${t.resultMinimumSeats} • حد أدنى مرشحين: ${t.candidateMinimumPercent}%
          </span>
          <button type="button" data-ev="click" data-fn="removeDraftQuota" data-arg="${n}" class="px-1.5 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold" aria-label="حذف الكوتا">✕</button>
        </div>
      `).join(``))}function Ht(){if(!K())return;let e=zt();e.groupTag?Rt.some(t=>t.groupTag===e.groupTag)?W(`فئة الكوتا "${e.groupTag}" مضافة بالفعل لهذا المنصب.`,`warning`):(Rt.push(e),Bt(),Vt(),W(`تمت إضافة كوتا "${e.groupTag}" لقائمة ضوابط المنصب.`,`success`)):W(`يرجى إدخال اسم فئة الكوتا أولاً (مثال: سيدات أو شباب).`,`warning`)}function Ut(e){let t=parseInt(e,10);!Number.isInteger(t)||t<0||t>=Rt.length||(Rt.splice(t,1),Vt())}function Wt(){if(!K())return;let e=(document.getElementById(`officeNameInput`)?.value||``).trim(),t=Math.max(1,parseInt(document.getElementById(`officeSeatsInput`)?.value,10)||1),n=document.getElementById(`officeVoteMethodSelect`)?.value||`individual`,r=document.getElementById(`officePrMethodSelect`)?.value||`dhondt`,i=Math.max(0,Math.min(100,parseFloat(document.getElementById(`officeThresholdInput`)?.value)||0)),a=zt(),o=[...Rt];if(a.groupTag&&!o.some(e=>e.groupTag===a.groupTag)&&o.push(a),!e){W(`يرجى إدخال اسم المنصب أولاً.`,`warning`);return}Array.isArray(V.offices)||(V.offices=[]);let s={id:U(`off`),nameAr:e,seats:t,voteMethod:n,prMethod:r,thresholdPercent:i,acclaimUnopposed:!!V.settings.acclaimUnopposed,quotas:o};V.offices.push(s),V.activeTallyOfficeId||(V.activeTallyOfficeId=s.id),Lt();let c=document.getElementById(`officeNameInput`);c&&(c.value=``),Rt=[],Bt(),Vt(),H(),Xt(),W(`تمت إضافة المنصب "${e}" بنجاح.`,`success`)}function Gt(e){K()&&(V.offices=(V.offices||[]).filter(t=>t.id!==e),V.lists=(V.lists||[]).filter(t=>t.officeId!==e),V.activeTallyOfficeId===e&&(V.activeTallyOfficeId=V.offices[0]?.id||``),Lt(),H(),Xt())}function Kt(e,t){if(!K())return;let n=V.offices||[],r=n.findIndex(t=>t.id===e),i=r+Number(t);if(r<0||i<0||i>=n.length)return;let a=n[r];n[r]=n[i],n[i]=a,Lt(),H(),Xt()}function qt(){if(!K())return;let e=(document.getElementById(`listNameInput`)?.value||``).trim(),t=document.getElementById(`listOfficeSelect`)?.value||``;if(!e){W(`يرجى إدخال اسم القائمة أولاً.`,`warning`);return}Array.isArray(V.lists)||(V.lists=[]),V.lists.push({id:U(`lst`),officeId:t,nameAr:e,candidateIds:[]}),Lt();let n=document.getElementById(`listNameInput`);n&&(n.value=``),H(),Xt(),W(`تمت إضافة القائمة "${e}" بنجاح.`,`success`)}function Jt(e){K()&&(V.lists=(V.lists||[]).filter(t=>t.id!==e),Lt(),H(),Xt())}function Yt(e,t){if(!K())return;let n=(V.candidates||[]).find(t=>t.id===e);if(!n)return;let r=n.officeId||V.offices?.[0]?.id||``;for(let t of V.lists||[])t.officeId&&t.officeId!==r||(t.candidateIds=(t.candidateIds||[]).filter(t=>t!==e));if(t){let n=(V.lists||[]).find(e=>e.id===t);if(n){if(n.officeId&&n.officeId!==r){W(`لا يمكن إلحاق مرشح بقائمة تابعة لمنصب آخر.`,`warning`);return}n.candidateIds.push(e)}}Lt(),H(),Xt()}function Xt(){let t=Array.isArray(V.offices)?V.offices:[],n=Array.isArray(V.lists)?V.lists:[],r=document.getElementById(`acclaimUnopposedCheckbox`);r&&(r.checked=!!V.settings.acclaimUnopposed);let i=document.getElementById(`officesListContainer`);i&&(i.innerHTML=t.map((t,n)=>{let r=oe[t.voteMethod||`individual`]||t.voteMethod,i=t.voteMethod===`list_pr`?` • ${ae[t.prMethod||`dhondt`]||``}${t.thresholdPercent>0?` • العتبة ${t.thresholdPercent}%`:``}`:``,a=le(t.quotas),o=a.length>0?` • كوتا: ${a.map(t=>e(t.groupTag)).join(`، `)}`:``;return`
            <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200 text-xs">
              <div class="font-bold text-slate-800">
                <span class="text-civic-900 font-black">${n+1}. ${e(t.nameAr)}</span>
                <span class="text-slate-600">(${t.seats} مقعد • ${e(r)}${e(i)}${o})</span>
              </div>
              <div class="flex items-center gap-1">
                <button type="button" data-ev="click" data-fn="moveOffice" data-arg="${e(t.id)}|-1" class="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold" aria-label="نقل المنصب لأعلى">▲</button>
                <button type="button" data-ev="click" data-fn="moveOffice" data-arg="${e(t.id)}|1" class="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold" aria-label="نقل المنصب لأسفل">▼</button>
                <button type="button" data-ev="click" data-fn="removeOffice" data-arg="${e(t.id)}" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold" aria-label="حذف المنصب">✕</button>
              </div>
            </div>`}).join(``));let a=document.getElementById(`candidateOfficeWrap`),o=document.getElementById(`candidateOfficeSelect`);a&&a.classList.toggle(`hidden`,t.length===0),o&&(o.innerHTML=t.map(t=>`<option value="${e(t.id)}">${e(t.nameAr)}</option>`).join(``));let s=Array.from(new Set(t.flatMap(e=>le(e.quotas).map(e=>String(e.groupTag||``).trim())).filter(Boolean))),c=document.getElementById(`candidateGroupWrap`),l=document.getElementById(`candidateGroupSelect`);c&&c.classList.toggle(`hidden`,s.length===0),l&&(l.innerHTML=[`<option value="">عامة (بدون كوتا محددة)</option>`,...s.map(t=>`<option value="${e(t)}">${e(t)}</option>`)].join(``));let u=document.getElementById(`listOfficeSelect`),d=document.getElementById(`listsListContainer`);u&&(u.innerHTML=[`<option value="">قائمة عامة (تشمل كل المناصب)</option>`,...t.map(t=>`<option value="${e(t.id)}">${e(t.nameAr)}</option>`)].join(``)),d&&(d.innerHTML=n.map(n=>{let r=n.officeId?t.find(e=>e.id===n.officeId):null,i=r?r.nameAr:`قائمة عامة`;return`
            <div class="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-white border border-slate-200 text-xs">
              <div>
                <strong class="text-civic-900">${e(n.nameAr)}</strong>
                <span class="text-slate-600">(${e(i)} — ${(n.candidateIds||[]).length} مرشح)</span>
              </div>
              <button type="button" data-ev="click" data-fn="removeList" data-arg="${e(n.id)}" class="px-2 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold" aria-label="حذف القائمة">✕</button>
            </div>`}).join(``)),Zt(),Tn()}function Zt(){let t=document.getElementById(`candidateListWrap`),n=document.getElementById(`candidateListSelect`),r=document.getElementById(`candidateOfficeSelect`);if(!n)return;let i=Array.isArray(V.offices)?V.offices:[],a=Array.isArray(V.lists)?V.lists:[],o=i.length>0&&r&&r.value?r.value:i[0]?.id||``,s=a.filter(e=>!e.officeId||e.officeId===o);t&&t.classList.toggle(`hidden`,s.length===0),n.innerHTML=[`<option value="">فردي (بدون قائمة)</option>`,...s.map(t=>`<option value="${e(t.id)}">${e(t.nameAr)}</option>`)].join(``)}function Qt(e){if(e.preventDefault(),!K())return;let t=document.getElementById(`candidateNameInput`),n=document.getElementById(`candidateSymbolInput`),r=document.getElementById(`candidateOfficeSelect`),i=document.getElementById(`candidateListSelect`),a=document.getElementById(`candidateGroupSelect`),o=t.value.trim(),s=n.value.trim(),c=V.offices&&V.offices.length>0&&r?r.value:``,l=i?i.value:``,u=a?a.value.trim():``;if(!o){W(`يرجى إدخال اسم المرشح أولاً.`,`warning`);return}let d={id:U(`cand`),name:o,symbol:s,...c?{officeId:c}:{},...u?{group:u}:{}},f=se({offices:V.offices||[],lists:V.lists||[],candidates:[...V.candidates,d]});if(!f.valid)W(f.errors[0],`error`);else{if(V.candidates.push(d),l){let e=(V.lists||[]).find(e=>e.id===l);e&&(Array.isArray(e.candidateIds)||(e.candidateIds=[]),e.candidateIds.push(d.id),Lt())}t.value=``,n.value=``,i&&(i.value=``),a&&(a.value=``),H(),Xt(),ln(),mn(),G(620,.07)}}function $t(){K()&&(document.getElementById(`bulkCandidatesTextarea`).value=``,document.getElementById(`bulkModal`).classList.remove(`hidden`))}function en(){document.getElementById(`bulkModal`).classList.add(`hidden`)}function tn(){if(!K())return;let e=document.getElementById(`bulkCandidatesTextarea`).value.split(`
`).map(e=>e.trim()).filter(Boolean);e.length===0?W(`يرجى كتابة اسم مرشح واحد على الأقل.`,`warning`):(e.forEach(e=>{let t=e.split(/\s*[-–—|]\s*/),n=t[0].trim(),r=t[1]?t[1].trim():``;n&&V.candidates.push({id:U(`cand`),name:n,symbol:r})}),H(),en(),ln(),mn(),W(`تمت إضافة ${e.length} مرشح بنجاح`,`success`))}async function nn(){W(`البيانات التجريبية معطّلة في نسخة الإنتاج.`,`warning`)}function rn(e){if(!K())return;let t=V.candidates.find(t=>t.id===e);t&&(document.getElementById(`editCandidateIdInput`).value=t.id,document.getElementById(`editCandidateNameInput`).value=t.name,document.getElementById(`editCandidateSymbolInput`).value=t.symbol||``,document.getElementById(`editModal`).classList.remove(`hidden`))}function an(){document.getElementById(`editModal`).classList.add(`hidden`)}function on(){if(!K())return;let e=document.getElementById(`editCandidateIdInput`).value,t=document.getElementById(`editCandidateNameInput`).value.trim(),n=document.getElementById(`editCandidateSymbolInput`).value.trim();if(!t){W(`اسم المرشح لا يمكن أن يكون فارغاً.`,`warning`);return}let r=V.candidates.find(t=>t.id===e);r&&(r.name=t,r.symbol=n,H(),ln(),mn(),W(`تم تحديث بيانات المرشح`,`success`)),an()}function sn(e,t){if(!K())return;let n=e+t;if(n<0||n>=V.candidates.length)return;let r=V.candidates[e];V.candidates[e]=V.candidates[n],V.candidates[n]=r,H(),ln(),mn()}function cn(e){K()&&(V.ballots.some(t=>Array.isArray(t.candidateIds)&&t.candidateIds.includes(e))?W(`لا يمكن حذف مرشح تم تسجيل أصوات له بالفعل.`,`error`):(V.candidates=V.candidates.filter(t=>t.id!==e),L.delete(e),H(),ln(),mn()))}function ln(){let t=document.getElementById(`candidatesCountBadge`),n=document.getElementById(`candidatesListContainer`);if(t&&(t.textContent=V.candidates.length),!n)return;if(V.candidates.length===0){n.innerHTML=`
          <div class="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs sm:text-sm text-slate-500">
            لم يتم إضافة أي مرشحين بعد. أضف أسماء المرشحين أعلاه أو استخدم زر "بيانات تجريبية".
          </div>`,Tn();return}let r=Array.isArray(V.offices)?V.offices:[],i=Array.isArray(V.lists)?V.lists:[];n.innerHTML=V.candidates.map((t,n)=>{let a=r.find(e=>e.id===t.officeId),o=t.officeId||r[0]?.id||``,s=i.filter(e=>!e.officeId||e.officeId===o),c=s.find(e=>Array.isArray(e.candidateIds)&&e.candidateIds.includes(t.id)),l=s.length>0?`<select data-ev="change" data-fn="assignCandidateToList" data-arg="${e(t.id)}" data-val="value" aria-label="قائمة المرشح ${e(t.name)}" class="text-[11px] font-bold rounded-lg border border-slate-300 px-1.5 py-0.5 bg-white">
              <option value="">فردي (بدون قائمة)</option>
              ${s.map(t=>`<option value="${e(t.id)}" ${c&&c.id===t.id?`selected`:``}>${e(t.nameAr)}</option>`).join(``)}
            </select>`:``;return`
        <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-7 h-7 rounded-lg bg-civic-900 text-white text-xs font-black flex items-center justify-center shrink-0">${n+1}</span>
            <div class="min-w-0">
              <p class="text-xs sm:text-sm font-extrabold text-slate-900 truncate">${e(t.name)}</p>
              <div class="flex flex-wrap items-center gap-1.5 mt-0.5">
                ${t.symbol?`<span class="text-[11px] text-slate-500 font-semibold">${e(t.symbol)}</span>`:``}
                ${a?`<span class="px-1.5 py-0.5 rounded bg-civic-50 text-civic-900 border border-civic-200 text-[10px] font-extrabold">${e(a.nameAr)}</span>`:``}
                ${t.group?`<span class="px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 text-[10px] font-extrabold">${e(t.group)}</span>`:le(a?.quotas).length>0?`<span class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-extrabold">عامة</span>`:``}
              </div>
            </div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            ${l}
            <button type="button" data-ev="click" data-fn="moveCandidate" data-arg="${n}" data-arg2="-1" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أعلى">↑</button>
            <button type="button" data-ev="click" data-fn="moveCandidate" data-arg="${n}" data-arg2="1" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أسفل">↓</button>
            <button type="button" data-ev="click" data-fn="openEditModal" data-arg="${e(t.id)}" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="تعديل" aria-label="تعديل المرشح">✏️</button>
            <button type="button" data-ev="click" data-fn="removeCandidate" data-arg="${e(t.id)}" class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" title="حذف" aria-label="حذف المرشح">✕</button>
          </div>
        </div>`}).join(``),Tn()}function un(e){e.preventDefault();let t=document.getElementById(`committeeNameInput`),n=document.getElementById(`committeeRoleSelect`),r=t.value.trim();r?(V.committeeMembers.push({id:U(`comm`),name:r,role:n.value}),t.value=``,H(),fn()):W(`يرجى إدخال اسم عضو اللجنة.`,`warning`)}function dn(e){V.committeeMembers=V.committeeMembers.filter(t=>t.id!==e),H(),fn()}function fn(){let t=document.getElementById(`committeeListContainer`);t&&(V.committeeMembers.length===0?(t.innerHTML=`<p class="text-xs text-slate-400">لم يتم إضافة أعضاء لجنة الفرز بعد.</p>`,Tn()):(t.innerHTML=V.committeeMembers.map(t=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
          <div class="min-w-0">
            <span class="text-xs sm:text-sm font-extrabold text-slate-900">${e(t.name)}</span>
            <span class="mr-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-civic-100 text-civic-900">${e(t.role)}</span>
          </div>
          <button type="button" data-ev="click" data-fn="removeCommitteeMember" data-arg="${e(t.id)}" class="p-1 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" aria-label="حذف عضو اللجنة">✕</button>
        </div>
      `).join(``),Tn()))}function pn(){let e=document.getElementById(`observerRoleSelect`).value,t=document.getElementById(`observerNameTextInput`),n=document.getElementById(`observerCandidateSelect`),r=document.getElementById(`observerNoteInput`),i=document.getElementById(`observerRepCandidateSelect`);e===`مرشح حاضر بنفسه`?(t.classList.add(`hidden`),n.classList.remove(`hidden`),i&&i.classList.add(`hidden`),r.classList.remove(`hidden`),mn(),r.placeholder=`الرمز / الرقم الانتخابي للمرشح...`):e===`ممثل مرشح / وكيل`?(n.classList.add(`hidden`),t.classList.remove(`hidden`),t.placeholder=`اسم ممثل المرشح / الوكيل...`,r.classList.add(`hidden`),i&&i.classList.remove(`hidden`),mn()):(n.classList.add(`hidden`),t.classList.remove(`hidden`),t.placeholder=`اسم الحاضر...`,i&&i.classList.add(`hidden`),r.classList.remove(`hidden`),r.placeholder=`الجهة الإشرافية / الصفة...`)}function mn(){let t=document.getElementById(`observerCandidateSelect`),n=document.getElementById(`observerRepCandidateSelect`);if(t){let n=new Set(V.observers.filter(e=>e.role===`مرشح حاضر بنفسه`&&e.candidateId).map(e=>e.candidateId)),r=t.value;t.innerHTML=`<option value="">-- اختر المرشح من القائمة --</option>`+V.candidates.map((t,r)=>{let i=n.has(t.id),a=`${r+1}. ${t.name}${t.symbol?` — ${t.symbol}`:``}${i?` [مسجل مسبقاً]`:``}`;return`<option value="${t.id}" ${i?`disabled`:``}>${e(a)}</option>`}).join(``),r&&!n.has(r)&&(t.value=r)}if(n){let t=n.value;n.innerHTML=`<option value="">-- اختر المرشح المُوكِّل (الرقم / الاسم / الرمز) --</option>`+V.candidates.map((t,n)=>{let r=`#${n+1} — ${t.name}${t.symbol?` (الرمز/الرقم: ${t.symbol})`:``}`;return`<option value="${t.id}">${e(r)}</option>`}).join(``),t&&V.candidates.some(e=>e.id===t)&&(n.value=t)}}function hn(){let e=document.getElementById(`observerCandidateSelect`).value,t=document.getElementById(`observerNoteInput`),n=V.candidates.find(t=>t.id===e);n&&n.symbol&&(t.value=n.symbol)}function gn(e){e.preventDefault();let t=document.getElementById(`observerRoleSelect`).value,n=document.getElementById(`observerNoteInput`),r=n.value.trim(),i=``,a=``;if(t===`مرشح حاضر بنفسه`){let e=document.getElementById(`observerCandidateSelect`);a=e.value;let t=V.candidates.find(e=>e.id===a);if(!t){W(`يرجى اختيار المرشح من القائمة.`,`warning`);return}i=t.name,e.value=``}else if(t===`ممثل مرشح / وكيل`){let e=document.getElementById(`observerNameTextInput`),t=document.getElementById(`observerRepCandidateSelect`);if(i=e.value.trim(),!i){W(`يرجى إدخال اسم ممثل المرشح / الوكيل.`,`warning`);return}if(V.candidates.length===0){W(`يرجى إضافة المرشحين أولاً لتحديد المرشح المُوكِّل.`,`warning`);return}a=t?t.value:``;let n=V.candidates.findIndex(e=>e.id===a),o=n>=0?V.candidates[n]:null;if(!o){W(`يرجى اختيار المرشح المُوكِّل من القائمة.`,`warning`);return}r=`عن المرشح: #${n+1} ${o.name}${o.symbol?` (${o.symbol})`:``}`,e.value=``,t&&(t.value=``)}else{let e=document.getElementById(`observerNameTextInput`);if(i=e.value.trim(),!i){W(`يرجى إدخال اسم الحاضر.`,`warning`);return}e.value=``}V.observers.push({id:U(`obs`),role:t,name:i,candidateId:a,note:r}),n.value=``,H(),vn(),mn()}function _n(e){V.observers=V.observers.filter(t=>t.id!==e),H(),vn(),mn()}function vn(){let t=document.getElementById(`observersListContainer`);t&&(V.observers.length===0?t.innerHTML=`<p class="text-xs text-slate-400">لم يتم تسجيل حضور مراقبين أو مرشحين بعد.</p>`:(t.innerHTML=V.observers.map(t=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
          <div class="min-w-0">
            <span class="text-xs sm:text-sm font-extrabold text-slate-900">${e(t.name)}</span>
            <span class="mr-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">${e(t.role)}</span>
            ${t.note?`<span class="block text-[11px] text-slate-500 mt-0.5">${e(t.note)}</span>`:``}
          </div>
          <button type="button" data-ev="click" data-fn="removeObserver" data-arg="${e(t.id)}" class="p-1 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" aria-label="حذف الحاضر">✕</button>
        </div>
      `).join(``),Tn()))}function yn(e){if(!K()){bn(),vr();return}V.settings.ballotChoicesMode=e===`exact`?`exact`:`range`,H();let t=document.getElementById(`ballotChoicesRangeBox`),n=document.getElementById(`ballotChoicesExactBox`);t&&t.classList.toggle(`hidden`,V.settings.ballotChoicesMode===`exact`),n&&n.classList.toggle(`hidden`,V.settings.ballotChoicesMode!==`exact`)}function bn(){let e=V.settings;document.getElementById(`electionTitleInput`).value=e.title||``,document.getElementById(`eligibleVotersInput`).value=e.eligibleVoters||``,document.getElementById(`winnersCountInput`).value=e.winnersCount||1;let t=e.ballotChoicesMode===`exact`?`exact`:`range`,n=document.getElementById(`ballotChoicesModeSelect`);n&&(n.value=t);let r=document.getElementById(`minChoicesInput`);r&&(r.value=e.minChoices??1),document.getElementById(`maxChoicesInput`).value=e.maxChoices??1;let i=document.getElementById(`exactChoicesInput`);i&&(i.value=e.exactChoices??1);let a=document.getElementById(`ballotChoicesRangeBox`),o=document.getElementById(`ballotChoicesExactBox`);a&&a.classList.toggle(`hidden`,t===`exact`),o&&o.classList.toggle(`hidden`,t!==`exact`),document.getElementById(`hideResultsCheckbox`).checked=!!e.hideResultsDuringTally,document.getElementById(`quorumEnabledCheckbox`).checked=!!e.quorumEnabled,document.getElementById(`quorumMinInput`).value=e.quorumMinAttendees||50,document.getElementById(`quorumInputBox`).classList.toggle(`hidden`,!e.quorumEnabled),document.getElementById(`minVotesTypeSelect`).value=e.minVotesType||`none`,document.getElementById(`minVotesValueInput`).value=e.minVotesValue||``,gt(e.minVotesType||`none`),document.querySelectorAll(`input[name="electionDurationMode"]`).forEach(t=>{t.checked=t.value===(e.electionDurationMode||`single`)}),document.getElementById(`electionStartDateInput`).value=e.electionStartDate||z(),document.getElementById(`electionEndDateInput`).value=e.electionEndDate||e.electionStartDate||z(),document.getElementById(`votingOpenTimeInput`).value=e.votingOpenTime||``,document.getElementById(`votingCloseTimeInput`).value=e.votingCloseTime||``,vt(e.electionDurationMode||`single`),document.getElementById(`tallyDateInput`).value=e.tallyDate||z(),document.getElementById(`tallyStartTimeInput`).value=e.tallyStartTime||B(),document.getElementById(`tallyEndAutoCheckbox`).checked=e.tallyEndAuto!==!1,document.getElementById(`tallyEndDateInput`).value=e.tallyEndDate||z(),document.getElementById(`tallyEndTimeInput`).value=e.tallyEndTime||``,bt(e.tallyEndAuto!==!1),Dt(),Ft(),Xt(),ln(),fn(),vn(),pn(),En()}var q=[{id:`rules`,cardId:`votingRulesCard`},{id:`schedule`,cardId:`scheduleCard`},{id:`boxes`,cardId:`boxesCard`},{id:`offices`,cardId:`officesCard`},{id:`candidates`,cardId:`candidatesCard`},{id:`committee`,cardId:`committeeCard`}],xn=`rules`;function Sn(e){q.some(t=>t.id===e)&&(xn=e,En())}function Cn(){let e=q.findIndex(e=>e.id===xn);e>=0&&e<q.length-1&&(xn=q[e+1].id,En())}function wn(){let e=q.findIndex(e=>e.id===xn);e>0&&(xn=q[e-1].id,En())}function Tn(){let e=V.settings,t=document.getElementById(`setupSummaryRules`);t&&(t.textContent=e.title&&e.title.trim()?e.title.trim():`عدد المقاعد: ${e.winnersCount||1}`);let n=document.getElementById(`setupSummarySchedule`);n&&(n.textContent=e.tallyDate||z());let r=document.getElementById(`setupSummaryBoxes`);r&&(r.textContent=e.boxMode===`multiple`?`${V.boxes.length} صناديق`:`صندوق واحد`);let i=document.getElementById(`setupSummaryOffices`);if(i){let e=(V.offices||[]).length,t=(V.lists||[]).length;i.textContent=e>0?`${e} منصب${t>0?` • ${t} قائمة`:``}`:`منصب واحد (افتراضي)`}let a=document.getElementById(`setupSummaryCandidates`);a&&(a.textContent=`${V.candidates.length} مرشح`);let o=document.getElementById(`setupSummaryCommittee`);o&&(o.textContent=`${(V.committeeMembers||[]).length} أعضاء • ${(V.observers||[]).length} حضور`);let s=document.getElementById(`setupReadinessHint`);s&&(V.candidates.length===0?(s.className=`p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-900`,s.textContent=`أضف مرشحاً واحداً على الأقل قبل بدء الفرز.`):(s.className=`p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-900`,s.textContent=`جاهز لبدء الفرز (${V.candidates.length} مرشح).`))}function En(){let e=Math.max(0,q.findIndex(e=>e.id===xn)),t=q[e];xn=t.id,q.forEach(e=>{let n=document.getElementById(e.cardId);n&&n.classList.toggle(`hidden`,e.id!==t.id)}),document.querySelectorAll(`.setup-step-btn`).forEach(e=>{let n=e.getAttribute(`data-setup-step`)===t.id,r=e.querySelector(`.setup-step-num`),i=e.querySelector(`.setup-step-sub`);n?(e.className=`setup-step-btn w-full text-right p-3 rounded-xl border transition flex items-start gap-2.5 bg-civic-900 text-white border-civic-900 shadow-sm`,e.setAttribute(`aria-current`,`step`),r&&(r.className=`setup-step-num w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 bg-white text-civic-900`),i&&(i.className=`setup-step-sub block text-[11px] truncate mt-0.5 text-civic-100`)):(e.className=`setup-step-btn w-full text-right p-3 rounded-xl border transition flex items-start gap-2.5 bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200`,e.removeAttribute(`aria-current`),r&&(r.className=`setup-step-num w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 bg-civic-100 text-civic-900`),i&&(i.className=`setup-step-sub block text-[11px] truncate mt-0.5 text-slate-600`))});let n=document.getElementById(`setupSidebarProgress`);n&&(n.textContent=`${e+1} / ${q.length}`);let r=document.getElementById(`setupStepCounter`);r&&(r.textContent=`صفحة ${e+1} من ${q.length}`);let i=document.getElementById(`setupPrevBtn`);i&&(i.disabled=e===0);let a=document.getElementById(`setupNextBtn`);a&&a.classList.toggle(`hidden`,e===q.length-1);let o=document.getElementById(`setupFinishToTallyBtn`);o&&o.classList.toggle(`hidden`,e!==q.length-1),Tn()}function Dn(){return n(V.ballots,V.candidates)}function On(){return r(V.ballots,V.candidates)}function kn(){return Xe?(W(`⛔ تم إيقاف الفرز بسبب فشل الحفظ في قاعدة بيانات المتصفح (IndexedDB).`,`error`),!1):V.resultApproved?(W(`تم اعتماد النتيجة نهائياً ولا يمكن تعديل الفرز.`,`warning`),!1):V.tallyFinished?(W(`تم إنهاء عملية الفرز؛ لتعديل الفرز اضغط "إعادة فتح الفرز".`,`warning`),!1):!V.tallyPaused||(W(`عملية الفرز متوقفة مؤقتاً؛ اضغط "استئناف عملية الفرز" للمتابعة.`,`warning`),!1)}function An(e){kn()&&(L.has(e)?(L.delete(e),G(420,.05)):(L.add(e),G(620,.06)),Pn())}function jn(){L.clear(),Pn()}function Mn(){let e=V.settings;if((e.ballotChoicesMode===`exact`?`exact`:`range`)==`exact`){let t=Math.max(1,parseInt(e.exactChoices,10)||1);return t===1?`رقم ثابت: مرشح واحد (1) بالضبط`:`رقم ثابت: ${t} مرشحين بالضبط`}let t=Math.max(0,parseInt(e.minChoices,10)||0),n=Math.max(0,parseInt(e.maxChoices,10)||0);return t>0&&n>0?t===n?t===1?`مرشح واحد (1)`:`${t} مرشحين`:`من ${t} إلى ${n} مرشحين`:t>0?`الحد الأدنى ${t} (بدون حد أقصى)`:n>0?n===1?`الحد الأقصى: مرشح واحد (1)`:`الحد الأقصى: ${n} مرشحين`:``}function Nn(e){return i(e,V.settings)}function Pn(){let e=Array.isArray(V.offices)?V.offices:[],t=e.length>0?e.find(e=>e.id===V.activeTallyOfficeId)||e[0]:null,n=!(!t||t.voteMethod!==`list_block`&&t.voteMethod!==`list_pr`),r=n?J.size:L.size,i=n?{valid:r===1,reason:``,badgeText:`القائمة المختارة: ${r}`}:Nn(r),a=!n&&r>0&&!i.valid,o=document.getElementById(`selectedCountBadge`);o&&(o.textContent=i.badgeText);let s=document.getElementById(`overLimitAlert`),c=document.getElementById(`overLimitAlertText`);s&&s.classList.toggle(`hidden`,!a),c&&a&&(c.textContent=`⚠️ ${i.reason} — ستُسجّل الورقة كـ «ورقة باطلة» مع تجميع صوت باطل لكل مرشح من المختارين (${r}).`);let l=document.getElementById(`submitValidBtn`);l&&(l.disabled=r===0,l.classList.toggle(`opacity-50`,r===0),a?(l.className=`py-3.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-black shadow-sm transition flex items-center justify-center gap-2`,l.innerHTML=`<span>⚠️ تسجيل ورقة باطلة (${r})</span><span class="text-[11px] opacity-80">(Enter)</span>`):(l.className=`py-3.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black shadow-sm transition flex items-center justify-center gap-2`+(r===0?` opacity-50`:``),l.innerHTML=`<span>✅ اعتماد صوت صحيح</span><span class="text-[11px] opacity-80">(Enter)</span>`)),document.querySelectorAll(`[data-tally-cand-id]`).forEach(e=>{let t=e.getAttribute(`data-tally-cand-id`),n=L.has(t);e.classList.toggle(`candidate-card-selected`,n);let r=e.querySelector(`.cand-check-indicator`);r&&(r.textContent=n?`✓`:``,r.className=n?`cand-check-indicator w-6 h-6 rounded-lg bg-emerald-700 text-white text-xs font-black flex items-center justify-center shrink-0`:`cand-check-indicator w-6 h-6 rounded-lg border border-slate-300 bg-white text-xs font-black flex items-center justify-center shrink-0`)})}function Fn(e){if(V.settings.boxMode!==`multiple`)return;let t=V.boxes.find(t=>t.id===e);if(!t||!t.capacity||t.capacity<=0)return;let n=V.ballots.filter(t=>t.boxId===e).length;n>=t.capacity&&W(`اكتمل عدد أوراق "${t.name}" (${n}/${t.capacity}). يمكنك الانتقال للصندوق التالي.`,`warning`)}function In(e){Ye=e||``;let t=document.getElementById(`quickUndoBanner`),n=document.getElementById(`quickUndoText`);t&&n&&(Ye&&!V.tallyFinished&&!V.resultApproved&&!V.tallyPaused?(n.textContent=Ye,t.classList.remove(`hidden`)):t.classList.add(`hidden`))}var J=new Set;function Ln(e){V.activeTallyOfficeId=e,L.clear(),J.clear(),H(),Y()}function Rn(e){kn()&&(J.has(e)?J.delete(e):(J.clear(),J.add(e)),Y())}function zn(){if(!kn())return;let e=V.settings.boxMode===`multiple`?V.activeBoxId:V.boxes[0]?.id||`box_1`,t=Array.isArray(V.offices)?V.offices:[],n=t.length>0?t.find(e=>e.id===V.activeTallyOfficeId)||t[0]:null;if(n&&(n.voteMethod===`list_block`||n.voteMethod===`list_pr`)){if(J.size!==1){W(`يرجى اختيار قائمة واحدة فقط لاعتماد الورقة.`,`warning`);return}let t=Array.from(J),r=U(`bal`);V.ballots.push({id:r,type:`valid`,candidateIds:[],listIds:t,officeId:n.id,boxId:e,timestamp:new Date().toISOString()}),J.clear(),H(),R(`BALLOT_ADD`,e,{ballotId:r,ballotType:`valid`,candidateIds:[],listIds:t,officeId:n.id}),G(760,.09),Y(),In(`تم اعتماد الورقة #${V.ballots.length} لصالح القائمة المختارة.`),Fn(e);return}let r=L.size;if(r===0){W(`اختر مرشحاً واحداً على الأقل لاعتماد الصوت الصحيح، أو اختر "ورقة فارغة".`,`warning`);return}let i=Nn(r);if(!i.valid){let t=Array.from(L),n=U(`bal`);V.ballots.push({id:n,type:`invalid`,candidateIds:t,invalidReason:i.reason,boxId:e,timestamp:new Date().toISOString()}),L.clear(),H(),R(`BALLOT_ADD`,e,{ballotId:n,ballotType:`invalid`,candidateIds:t,invalidReason:i.reason}),G(260,.12,`sawtooth`),Y(),In(`تم تسجيل الورقة #${V.ballots.length} كـ «ورقة باطلة» (${t.length} اختيار).`),Fn(e),W(`تم تسجيل الورقة كـ «ورقة باطلة» وإضافة صوت باطل لكل مرشح من المختارين (${t.length}).`,`warning`);return}let a=Array.from(L),o=U(`bal`);V.ballots.push({id:o,type:`valid`,candidateIds:a,...n?{officeId:n.id}:{},boxId:e,timestamp:new Date().toISOString()}),L.clear(),H(),R(`BALLOT_ADD`,e,{ballotId:o,ballotType:`valid`,candidateIds:a,...n?{officeId:n.id}:{}}),G(760,.09),Y(),In(`تم اعتماد الورقة #${V.ballots.length} (صوت صحيح — ${a.length} مرشح).`),Fn(e)}function Bn(){if(!kn())return;let e=V.settings.boxMode===`multiple`?V.activeBoxId:V.boxes[0]?.id||`box_1`,t=U(`bal`);V.ballots.push({id:t,type:`blank`,candidateIds:[],boxId:e,timestamp:new Date().toISOString()}),L.clear(),H(),R(`BALLOT_ADD`,e,{ballotId:t,ballotType:`blank`,candidateIds:[]}),G(480,.09),Y(),In(`تم تسجيل الورقة #${V.ballots.length} (ورقة فارغة).`),Fn(e)}function Vn(){if(!kn())return;let e=V.settings.boxMode===`multiple`?V.activeBoxId:V.boxes[0]?.id||`box_1`,t=Array.from(L),n=t.length>0?Nn(t.length):{valid:!0,reason:``},r=U(`bal`),i=n.valid?``:n.reason;V.ballots.push({id:r,type:`invalid`,candidateIds:t,invalidReason:i,boxId:e,timestamp:new Date().toISOString()}),L.clear(),H(),R(`BALLOT_ADD`,e,{ballotId:r,ballotType:`invalid`,candidateIds:t,invalidReason:i}),G(260,.12,`sawtooth`),Y(),In(`تم تسجيل الورقة #${V.ballots.length} (صوت باطل).`),Fn(e),t.length>0&&W(`تم تسجيل الورقة كـ «ورقة باطلة» وإضافة صوت باطل لكل مرشح من المختارين (${t.length}).`,`warning`)}function Hn(){V.tallyFinished||V.resultApproved?W(`عملية الفرز منتهية بالفعل.`,`info`):V.tallyPaused?Kn():Un()}function Un(){let e=document.getElementById(`pauseReasonInput`);e&&(e.value=``);let t=document.getElementById(`pauseTallyModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function Wn(){let e=document.getElementById(`pauseTallyModal`);e&&e.classList.add(`hidden`)}function Gn(){let e=document.getElementById(`pauseReasonInput`),t=e?e.value.trim():``;if(!t){W(`يرجى ذكر سبب إيقاف عملية الفرز.`,`warning`),e&&e.focus();return}Array.isArray(V.pauseLogs)||(V.pauseLogs=[]);let n=U(`pause`),r=z(),i=B();V.pauseLogs.push({id:n,reason:t,pausedDate:r,pausedAt:i,pausedIso:new Date().toISOString(),resumedDate:``,resumedAt:``,resumedIso:``}),V.tallyPaused=!0,L.clear(),Wn(),H(),R(`TALLY_PAUSE`,null,{pauseId:n,reason:t,pausedDate:r,pausedAt:i}),Y(),In(``),W(`تم إيقاف عملية الفرز مؤقتاً وتعطيل لوحة التصويت.`,`warning`)}function Kn(){if(!V.tallyPaused)return;Array.isArray(V.pauseLogs)||(V.pauseLogs=[]);let e=null;for(let t=V.pauseLogs.length-1;t>=0;t--)if(!V.pauseLogs[t].resumedIso){V.pauseLogs[t].resumedDate=z(),V.pauseLogs[t].resumedAt=B(),V.pauseLogs[t].resumedIso=new Date().toISOString(),e=V.pauseLogs[t];break}V.tallyPaused=!1,H(),e&&R(`TALLY_RESUME`,null,{pauseId:e.id,resumedDate:e.resumedDate,resumedAt:e.resumedAt}),Y(),W(`تم استئناف عملية الفرز وتفعيل لوحة التصويت.`,`success`)}function qn(){if(!kn())return;if(V.ballots.length===0){W(`لا توجد أوراق مسجلة للتراجع عنها.`,`info`);return}let e=V.ballots.pop();L.clear(),Z(`void_undo`,`↩️ تراجع عن آخر ورقة`,`إلغاء الورقة (${e.id})`),H(),R(`BALLOT_VOID`,e.boxId||null,{targetBallotId:e.id,reason:`undo`}),G(360,.08),Y(),In(``),W(`تم التراجع عن آخر ورقة مسجلة وتوثيق الإجراء في السجل`,`info`)}function Jn(e){if(!kn())return;let t=V.ballots.find(t=>t.id===e);t&&(V.ballots=V.ballots.filter(t=>t.id!==e),Z(`void_delete`,`🗑️ حذف ورقة من السجل`,`حذف الورقة (${t.id})`),H(),R(`BALLOT_VOID`,t.boxId||null,{targetBallotId:t.id,reason:`delete`}),Y(),In(``),W(`تم حذف الورقة من السجل وإعادة الحساب وتوثيق الإجراء`,`info`))}function Yn(e){V.activeBoxId=e,H(),Y()}function Xn(){let e=V.boxes.findIndex(e=>e.id===V.activeBoxId);e>=0&&e<V.boxes.length-1?(V.activeBoxId=V.boxes[e+1].id,H(),Y(),W(`تم الانتقال إلى "${V.boxes[e+1].name}"`,`success`)):W(`هذا هو الصندوق الأخير في القائمة.`,`info`)}function Zn(){V.settings.tallyEndAuto!==!1&&(V.settings.tallyEndDate=z(),V.settings.tallyEndTime=B(),H()),lt(`results`)}function Y(){let t=V.ballots.length,n=V.ballots.filter(e=>e.type===`valid`).length,r=V.ballots.filter(e=>e.type===`blank`).length,i=V.ballots.filter(e=>e.type===`invalid`).length;document.getElementById(`statTotalBallots`).textContent=t,document.getElementById(`statValidBallots`).textContent=n,document.getElementById(`statBlankBallots`).textContent=r,document.getElementById(`statInvalidBallots`).textContent=i,document.getElementById(`navTallyCount`).textContent=t,document.getElementById(`currentBallotNumber`).textContent=t+1;let a=Mn();document.getElementById(`tallyRuleHint`).textContent=a?`شرط صحة الورقة: ${a} — وأي اختيار يخالف الشرط يُسجّل كورقة باطلة مع تجميع الأصوات الباطلة لكل مرشح.`:`الاختيار مفتوح لأي عدد من المرشحين في الورقة الواحدة`;let o=document.getElementById(`activeBoxBanner`);if(V.settings.boxMode===`multiple`&&V.boxes.length>0){o.classList.remove(`hidden`),V.boxes.some(e=>e.id===V.activeBoxId)||(V.activeBoxId=V.boxes[0].id);let t=V.boxes.find(e=>e.id===V.activeBoxId)||V.boxes[0],n=V.boxes.findIndex(e=>e.id===t.id),r=V.ballots.filter(e=>e.boxId===t.id).length;document.getElementById(`activeBoxTitle`).textContent=`${t.name} (${n+1} من ${V.boxes.length})`,document.getElementById(`activeBoxProgressText`).textContent=t.capacity>0?`تم فرز ${r} من أصل ${t.capacity} ورقة`:`تم فرز ${r} ورقة في هذا الصندوق`;let i=document.getElementById(`activeBoxSelector`);i.innerHTML=V.boxes.map(n=>{let r=V.ballots.filter(e=>e.boxId===n.id).length;return`<option value="${n.id}" ${n.id===t.id?`selected`:``}>${e(n.name)} (${r}${n.capacity>0?`/`+n.capacity:``})</option>`}).join(``),document.getElementById(`nextBoxBtn`).classList.toggle(`hidden`,n>=V.boxes.length-1);let a=document.getElementById(`activeBoxProgressBarWrap`),s=document.getElementById(`activeBoxProgressBar`);if(t.capacity>0){a.classList.remove(`hidden`);let e=Math.min(100,Math.round(r/t.capacity*100));s.style.width=`${e}%`}else a.classList.add(`hidden`)}else o.classList.add(`hidden`);let s=Array.isArray(V.offices)?V.offices:[],c=s.length>0?s.find(e=>e.id===V.activeTallyOfficeId)||s[0]:null,l=document.getElementById(`tallyOfficeSelectorWrap`),u=document.getElementById(`tallyOfficeSelect`),d=document.getElementById(`tallyOfficeMethodBadge`),f=document.getElementById(`tallyListGrid`),p=document.getElementById(`tallyCandidatesGrid`);l&&u&&(l.classList.toggle(`hidden`,s.length===0),s.length>0&&(u.innerHTML=s.map(t=>`<option value="${e(t.id)}" ${t.id===c.id?`selected`:``}>${e(t.nameAr)} (${t.seats} مقعد)</option>`).join(``),d&&(d.textContent=oe[c.voteMethod||`individual`]||``)));let m=c&&(c.voteMethod===`list_block`||c.voteMethod===`list_pr`);f&&(f.classList.toggle(`hidden`,!m),m&&(f.innerHTML=(V.lists||[]).filter(e=>!e.officeId||e.officeId===c.id).map(t=>{let n=J.has(t.id);return`
              <button type="button" data-ev="click" data-fn="toggleTallyListSelection" data-arg="${e(t.id)}"
                class="text-right p-3.5 rounded-2xl border-2 transition flex items-center justify-between gap-2 ${n?`bg-civic-50 border-civic-700`:`bg-slate-50 hover:bg-slate-100 border-slate-200`}">
                <div>
                  <div class="text-sm font-black text-slate-900">${e(t.nameAr)}</div>
                  <div class="text-[11px] text-slate-600 font-semibold">${(t.candidateIds||[]).length} مرشح</div>
                </div>
                <span class="px-2.5 py-1 rounded-lg text-xs font-black ${n?`bg-civic-900 text-white`:`bg-white border border-slate-300 text-slate-700`}">${n?`✓ مختارة`:`اختيار`}</span>
              </button>`}).join(``)));let h=Dn(),g=On(),_=!!V.settings.hideResultsDuringTally;p&&p.classList.toggle(`hidden`,!!m);let v=c&&!m?V.candidates.filter(e=>(e.officeId||s[0].id)===c.id):V.candidates,y=v.length<=9,b=Array.isArray(V.lists)?V.lists:[],x=!!(c&&le(c.quotas).length>0);p.innerHTML=v.map((t,n)=>{let r=y&&n<9?`<span class="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-black">${n+1}</span>`:`<span></span>`,i=g[t.id]||0,a=b.find(e=>(!e.officeId||!c||e.officeId===c.id)&&Array.isArray(e.candidateIds)&&e.candidateIds.includes(t.id)),o=t.group?t.group:x?`عامة`:``,s=a||o?`<div class="flex flex-wrap items-center gap-1 mt-1">
              ${a?`<span class="px-1.5 py-0.5 rounded bg-civic-50 text-civic-900 border border-civic-200 text-[10px] font-extrabold">${e(a.nameAr)}</span>`:``}
              ${o?`<span class="px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 text-[10px] font-extrabold">${e(o)}</span>`:``}
            </div>`:``,l=_?`<span class="text-[11px] text-slate-400 font-semibold">مخفي</span>`:`<div class="flex items-center gap-1.5 flex-wrap justify-end">
              <span class="px-2 py-0.5 rounded-full bg-civic-50 text-civic-900 text-xs font-extrabold">${h[t.id]||0} صوت</span>
              ${i>0?`<span class="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-extrabold">باطل: ${i}</span>`:``}
            </div>`;return`
          <button type="button" data-tally-cand-id="${t.id}" data-ev="click" data-fn="toggleCandidateSelection" data-arg="${t.id}"
            class="text-right p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border-2 border-slate-200 transition flex flex-col justify-between gap-2">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="text-sm font-black text-slate-900 leading-snug">${e(t.name)}</p>
                ${t.symbol?`<span class="text-xs text-slate-500 font-semibold block mt-0.5">${e(t.symbol)}</span>`:``}
                ${s}
              </div>
              <span class="cand-check-indicator w-6 h-6 rounded-lg border border-slate-300 bg-white text-xs font-black flex items-center justify-center shrink-0"></span>
            </div>
            <div class="flex items-center justify-between pt-2 border-t border-slate-200/70">
              ${r}
              ${l}
            </div>
          </button>`}).join(``),Pn();let S=document.getElementById(`tallyTopCandidatesCard`),C=document.getElementById(`tallyTopCandidatesList`);if(S&&C){if(_)S.classList.add(`hidden`);else{S.classList.remove(`hidden`);let t=V.candidates.map(e=>({...e,votes:h[e.id]||0,invalidVotes:g[e.id]||0})).sort((e,t)=>t.votes-e.votes).slice(0,5);C.innerHTML=t.length===0||n===0?`<p class="text-xs text-slate-400 text-center py-3">لم تُسجل أصوات صحيحة بعد.</p>`:t.map((t,r)=>{let i=n>0?(t.votes/n*100).toFixed(1):`0.0`;return`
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
                </div>`}).join(``)}}let w=!!V.resultApproved,T=!!(V.tallyFinished||w),E=!T&&!!V.tallyPaused,D=T||E,O=Array.isArray(V.pauseLogs)?V.pauseLogs:[],ee=Array.isArray(V.workflowLogs)?V.workflowLogs:[],k=document.getElementById(`tallyFinishedBanner`),te=document.getElementById(`tallyPausedBanner`),A=document.getElementById(`tallyBoardArea`),j=document.getElementById(`pauseTallyBtn`),ne=document.getElementById(`undoBallotBtn`);if(k&&(k.classList.toggle(`hidden`,!T),T)){let e=document.getElementById(`tallyFinishedTitle`),t=document.getElementById(`tallyFinishedSubtext`),n=document.getElementById(`tallyReopenFromBannerBtn`);e&&(e.textContent=w?`🔒 تم اعتماد النتيجة نهائياً — لوحة الفرز مغلقة تماماً`:`🔒 تم إنهاء عملية الفرز (نتيجة أولية) — لوحة الفرز غير نشطة`),t&&(t.textContent=w?`لا يمكن إعادة فتح الفرز أو تعديل البيانات بعد الاعتماد النهائي.`:`يمكنك معاينة وطباعة النتيجة الأولية من صفحة النتيجة، أو إعادة فتح الفرز مع ذكر السبب.`),n&&n.classList.toggle(`hidden`,w)}if(te&&(te.classList.toggle(`hidden`,!E),E)){let e=O.slice().reverse().find(e=>!e.resumedIso)||O[O.length-1],t=document.getElementById(`tallyPausedReasonText`),n=document.getElementById(`tallyPausedTimeText`);t&&(t.textContent=e?`السبب: ${e.reason}`:``),n&&(n.textContent=e?`وقت الإيقاف: ${e.pausedDate} ${e.pausedAt}`:``)}A&&(D?(A.style.opacity=`0.45`,A.style.pointerEvents=`none`,A.style.filter=`grayscale(45%)`,A.setAttribute(`aria-disabled`,`true`)):(A.style.opacity=``,A.style.pointerEvents=``,A.style.filter=``,A.removeAttribute(`aria-disabled`))),ne&&(ne.disabled=D,ne.style.opacity=D?`0.45`:``,ne.style.pointerEvents=D?`none`:``),j&&(j.disabled=T,j.style.opacity=T?`0.45`:``,j.style.pointerEvents=T?`none`:``,E?(j.textContent=`▶️ استئناف عملية الفرز`,j.className=`px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black shadow-sm transition`):(j.textContent=`⏸️ إيقاف عملية الفرز`,j.className=`px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-black shadow-sm transition`)),document.getElementById(`logCountBadge`).textContent=`${t} ورقة`;let re=document.getElementById(`ballotLogContainer`),ie={};V.candidates.forEach(e=>{ie[e.id]=e.name});let M={};V.boxes.forEach(e=>{M[e.id]=e.name});let N=[];V.ballots.forEach((e,t)=>{N.push({kind:`ballot`,num:t+1,item:e,sortMs:e.timestamp&&Date.parse(e.timestamp)||t})}),O.forEach((e,t)=>{N.push({kind:`pause`,item:e,sortMs:e.pausedIso&&Date.parse(e.pausedIso)||t+.1}),e.resumedIso&&N.push({kind:`resume`,item:e,sortMs:Date.parse(e.resumedIso)||t+.2})}),ee.forEach((e,t)=>{N.push({kind:`workflow`,item:e,sortMs:e.iso&&Date.parse(e.iso)||t+.3})}),N.length===0?re.innerHTML=`<p class="text-xs text-slate-400 text-center py-6">لا توجد أوراق مسجلة بعد.</p>`:(N.sort((e,t)=>t.sortMs-e.sortMs),re.innerHTML=N.map(t=>{if(t.kind===`workflow`){let n=t.item,r=n.action===`approve`?`bg-emerald-700 text-white`:n.action===`reopen`?`bg-amber-500 text-slate-950`:`bg-civic-900 text-white`;return`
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
            </div>`}let n=t.item,r=t.num,i=``,a=``;if(n.type===`valid`)i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">صحيح</span>`,a=(n.candidateIds||[]).map(t=>e(ie[t]||``)).join(`، `);else if(n.type===`blank`)i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">فارغ</span>`,a=`ورقة بيضاء بدون اختيارات`;else{i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800">باطل</span>`;let t=(n.candidateIds||[]).map(t=>e(ie[t]||``)).filter(Boolean).join(`، `);a=t?`المختارون (غير صحيح): ${t}`:`صوت غير صحيح`}let o=V.settings.boxMode===`multiple`&&M[n.boxId]?`<span class="text-[10px] text-slate-400 font-bold">[${e(M[n.boxId])}]</span>`:``;return`
          <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-xs font-black text-slate-800">#${r}</span>
                ${i}
                ${o}
              </div>
              <p class="text-xs text-slate-600 truncate mt-0.5">${a}</p>
            </div>
            ${D?``:`<button type="button" data-ev="click" data-fn="deleteBallotById" data-arg="${e(n.id)}" title="حذف الورقة" aria-label="حذف الورقة"
              class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold shrink-0">✕</button>`}
          </div>`}).join(``))}function Qn(){return o(V)}var $n=null;function er(e,t){if(V.resultApproved){Q();return}let n=(V.candidates||[]).find(t=>t.id===e),r=V.statusOverrides[e]||`auto`;if(r===t)return;$n={candId:e,prevVal:r,newVal:t};let i=document.getElementById(`statusOverrideSummary`),a=document.getElementById(`statusOverrideReasonInput`);i&&(i.textContent=`المرشح: ${n?n.name:e} — من "${X(r===`auto`?`lost`:r)}" إلى "${t===`auto`?`تلقائي`:X(t)}"`),a&&(a.value=``);let o=document.getElementById(`statusOverrideModal`);o&&o.classList.remove(`hidden`),a&&setTimeout(()=>a.focus(),50)}function tr(){$n=null;let e=document.getElementById(`statusOverrideModal`);e&&e.classList.add(`hidden`),Q()}async function nr(){if(!$n)return;let e=document.getElementById(`statusOverrideReasonInput`),t=e?e.value.trim():``;if(!t){W(`يرجى كتابة السبب الرسمي لتعديل حالة المرشح.`,`warning`),e&&e.focus();return}let{candId:n,prevVal:r,newVal:i}=$n;$n=null;let a=document.getElementById(`statusOverrideModal`);a&&a.classList.add(`hidden`),await R(`STATUS_OVERRIDE`,null,{candidateId:n,previousValue:r,newValue:i,reason:t,coordinatorId:F}),V.statusOverrides=re(V.events),H(),Q(),W(`تم توثيق تعديل حالة المرشح في سجل الأحداث.`,`success`)}function rr(e){return e===`winner`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">🏆 فائز</span>`:e===`runoff`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800">🔄 جولة إعادة</span>`:e===`no_quorum`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-200 text-slate-700">معلق (عدم اكتمال النصاب)</span>`:`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">لم يوفق</span>`}function X(e){return e===`winner`?`فائز`:e===`runoff`?`جولة إعادة`:e===`no_quorum`?`معلق (عدم اكتمال النصاب)`:`لم يوفق`}function ir(){let e=V.settings;return{electionDateStr:e.electionDurationMode===`multi`?`من ${e.electionStartDate||`-`} إلى ${e.electionEndDate||`-`}`:`${e.electionStartDate||`-`}`,votingHoursStr:e.votingOpenTime||e.votingCloseTime?`فتح اللجان: ${e.votingOpenTime||`-`} — إغلاق اللجان: ${e.votingCloseTime||`-`}`:``,startStr:`${e.tallyDate||`-`} الساعة ${e.tallyStartTime||`-`}`,endStr:e.tallyEndDate?`${e.tallyEndDate}${e.tallyEndTime?` الساعة `+e.tallyEndTime:``}`:`جاري الفرز`,approvalStr:e.approvalDate?`${e.approvalDate}${e.approvalTime?` الساعة `+e.approvalTime:``}`:``}}function ar(){let e=z(),t=B();V.settings.resultsTallyEndMode=`now`,V.settings.tallyEndDate=e,V.settings.tallyEndTime=t,H(),Q(),W(`تم ضبط تاريخ وساعة نهاية الفرز على الوقت الحالي (الآن).`,`info`)}function or(){let e=V.settings;e.resultsTallyEndMode=`setup`,e.tallyEndDate=e.tallyEndDate||e.tallyDate||e.electionStartDate||z(),e.tallyEndTime=e.tallyEndTime||e.tallyStartTime||B(),H(),Q(),W(`تم استيراد تاريخ وساعة نهاية الفرز من بيانات الصفحة الأولى.`,`info`)}function sr(){let e=document.getElementById(`resultsTallyEndDate`),t=document.getElementById(`resultsTallyEndTime`);V.settings.resultsTallyEndMode=`manual`,e&&(V.settings.tallyEndDate=e.value),t&&(V.settings.tallyEndTime=t.value),H();let n=ir(),r=document.getElementById(`resultsMetaSubtitle`);if(r){let e=n.votingHoursStr?` (${n.votingHoursStr})`:``;r.textContent=`تاريخ الانتخابات: ${n.electionDateStr}${e} | بدء الفرز: ${n.startStr} | نهاية الفرز: ${n.endStr}`}}function cr(){let e=z(),t=B();V.settings.approvalMode=`now`,V.settings.approvalDate=e,V.settings.approvalTime=t,H(),Q(),W(`تم ضبط تاريخ وساعة الاعتماد والإعلان على الوقت الحالي (الآن).`,`info`)}function lr(){let e=V.settings;e.approvalMode=`setup`,e.approvalDate=e.tallyEndDate||e.tallyDate||e.electionStartDate||z(),e.approvalTime=e.tallyEndTime||e.tallyStartTime||B(),H(),Q(),W(`تم استيراد تاريخ وساعة الاعتماد والإعلان من الصفحة الأولى.`,`info`)}function ur(){let e=document.getElementById(`resultsApprovalDate`),t=document.getElementById(`resultsApprovalTime`);V.settings.approvalMode=`manual`,e&&(V.settings.approvalDate=e.value),t&&(V.settings.approvalTime=t.value),H()}function Z(e,t,n=``){Array.isArray(V.workflowLogs)||(V.workflowLogs=[]),V.workflowLogs.push({id:U(`wf`),action:e,label:t,reason:(n||``).trim(),date:z(),time:B(),iso:new Date().toISOString()})}function dr(){if(V.resultApproved)return;let e=V.settings,t=z(),n=B();if(e.resultsTallyEndMode!==`now`&&e.tallyEndDate&&e.tallyEndTime||(e.tallyEndDate=e.tallyEndDate&&e.resultsTallyEndMode!==`now`?e.tallyEndDate:t,e.tallyEndTime=e.tallyEndTime&&e.resultsTallyEndMode!==`now`?e.tallyEndTime:n),V.tallyPaused&&Array.isArray(V.pauseLogs)){for(let e=V.pauseLogs.length-1;e>=0;e--)if(!V.pauseLogs[e].resumedIso){V.pauseLogs[e].resumedDate=t,V.pauseLogs[e].resumedAt=n,V.pauseLogs[e].resumedIso=new Date().toISOString();break}V.tallyPaused=!1}V.tallyFinished=!0,V.tallyFinishedIso=new Date().toISOString(),Z(`finish`,`🏁 إنهاء عملية الفرز (نتيجة أولية)`,`نهاية الفرز: ${e.tallyEndDate} ${e.tallyEndTime}`),H(),R(`TALLY_FINISH`,null,{tallyEndDate:e.tallyEndDate,tallyEndTime:e.tallyEndTime}),dt(),W(`تم إنهاء عملية الفرز بنجاح؛ التقرير جاهز للطباعة كنتيجة أولية، ويمكنك الآن اعتماد النتيجة نهائياً أو إعادة فتح الفرز.`,`success`)}function fr(){if(V.resultApproved){W(`لا يمكن إعادة فتح الفرز بعد اعتماد النتيجة نهائياً.`,`error`);return}let e=document.getElementById(`reopenReasonInput`);e&&(e.value=``);let t=document.getElementById(`reopenTallyModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function pr(){let e=document.getElementById(`reopenTallyModal`);e&&e.classList.add(`hidden`)}function mr(){if(V.resultApproved){pr();return}let e=document.getElementById(`reopenReasonInput`),t=e?e.value.trim():``;t?(V.tallyFinished=!1,Z(`reopen`,`🔓 إعادة فتح عملية الفرز`,t),pr(),H(),R(`TALLY_REOPEN`,null,{reason:t}),lt(`tally`),W(`تمت إعادة فتح عملية الفرز وتسجيل السبب والوقت في السجل.`,`info`)):(W(`يرجى ذكر سبب إعادة فتح عملية الفرز.`,`warning`),e&&e.focus())}function hr(){if(!V.tallyFinished){W(`يرجى إنهاء عملية الفرز أولاً قبل الاعتماد النهائي.`,`warning`);return}if(V.resultApproved)return;if(Array.isArray(V.offices)&&V.offices.length>0&&fe(V).hasUnresolvedTies){W(`⛔ تعادل — يحتاج قرار اللجنة: يرجى حسم جميع حالات التعادل في المناصب قبل الاعتماد النهائي.`,`error`);let e=document.getElementById(`multiOfficeResultsContainer`);e&&e.scrollIntoView&&e.scrollIntoView({behavior:`smooth`,block:`center`});return}let e=Oe(V.boxes,V.ballots,V.reconciliation);if(e.allClear)Yr(`تأكيد اعتماد النتيجة نهائياً`,`تنبيه هام: بعد اعتماد النتيجة نهائياً لا يمكن إعادة فتح الفرز أو تعديل القرارات أو الملاحظات أو أي بيانات أخرى، وستتحول كافة خانات الإدخال إلى وضع غير نشط (للقراءة فقط). هل أنت متأكد من الاعتماد النهائي؟`,()=>{_r()});else{W(e.blockingReasons[0]||`يرجى استكمال مطابقة العدد الورقي لكل صندوق قبل الاعتماد النهائي.`,`error`);let t=document.getElementById(`reconciliationCard`);t&&t.scrollIntoView&&t.scrollIntoView({behavior:`smooth`,block:`center`})}}async function gr(){let e=Qn(),t=V.settings,n=ir();return f(d({title:t.title||``,status:V.resultApproved?`approved`:`preliminary`,schedule:n,totals:{total:e.totalBallots,valid:e.validBallots,blank:e.blankBallots,invalid:e.invalidBallots},ranked:e.ranked.map(e=>({id:e.id,name:e.name,symbol:e.symbol||``,votes:e.votes,invalidVotes:e.invalidVotes||0,status:e.finalStatus})),decisionType:t.committeeDecisionType||``,decisionNotes:t.committeeDecision||``,committee:V.committeeMembers,observers:V.observers,reconciliation:V.reconciliation||{},statusOverrides:Dr(),...Array.isArray(V.offices)&&V.offices.length>0?{multiOffice:fe(V)}:{},pauseLogs:V.pauseLogs||[],workflowLogs:V.workflowLogs||[]}))}async function _r(){let e=V.settings,t=z(),n=B();e.approvalMode!==`now`&&e.approvalDate&&e.approvalTime||(e.approvalDate=e.approvalDate&&e.approvalMode!==`now`?e.approvalDate:t,e.approvalTime=e.approvalTime&&e.approvalMode!==`now`?e.approvalTime:n),V.tallyFinished=!0,V.resultApproved=!0,V.approvedIso=new Date().toISOString();let r=await gr();V.approvedReportSha256=r,Z(`approve`,`✅ اعتماد النتيجة نهائياً`,`${e.committeeDecisionType||`اعتماد النتيجة وإعلانها`} (${e.approvalDate} ${e.approvalTime}) | SHA-256: ${r.slice(0,16)}...`),H(),await R(`RESULT_APPROVE`,null,{decisionType:e.committeeDecisionType||`اعتماد النتيجة وإعلانها`,approvalDate:e.approvalDate,approvalTime:e.approvalTime,reportSha256:r}),dt(),W(`تم اعتماد النتيجة نهائياً وتوثيق بصمة SHA-256 في سجل الأحداث؛ المحضر النهائي جاهز للطباعة PDF.`,`success`)}function vr(){let e=!!V.resultApproved,t=pt();[`stage-setup`,`stage-results`].forEach(t=>{let n=document.getElementById(t);n&&n.querySelectorAll(`input, select, textarea`).forEach(t=>{t.type!==`file`&&(t.disabled=e,t.style.opacity=e?`0.65`:``,t.style.cursor=e?`not-allowed`:``)})});let n=document.getElementById(`stage-results`);n&&n.querySelectorAll(`button[data-fn^="setResults"], button[data-fn^="importResults"]`).forEach(t=>{t.disabled=e,t.style.opacity=e?`0.45`:``,t.style.pointerEvents=e?`none`:``});let r=document.getElementById(`stage-setup`);r&&r.querySelectorAll(`button[type="submit"], button[data-fn*="add"], button[data-fn*="remove"], button[data-fn*="delete"], button[data-fn*="openBulk"], button[data-fn*="openEdit"], button[data-fn*="moveCandidate"]`).forEach(t=>{t.disabled=e,t.style.opacity=e?`0.45`:``,t.style.pointerEvents=e?`none`:``});let i=document.getElementById(`votingRulesCard`);if(i){let n=e||t;i.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``});let r=document.getElementById(`loadSampleDataBtn`);r&&(r.disabled=n,r.style.opacity=n?`0.45`:``,r.style.pointerEvents=n?`none`:``,r.style.cursor=n?`not-allowed`:``)}let a=document.getElementById(`votingRulesLockedBadge`);a&&a.classList.toggle(`hidden`,!t);let o=document.getElementById(`candidatesCard`);if(o){let n=e||t;o.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``}),o.querySelectorAll(`button`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.45`:``,e.style.pointerEvents=n?`none`:``,e.style.cursor=n?`not-allowed`:``})}let s=document.getElementById(`candidatesLockedBadge`);s&&s.classList.toggle(`hidden`,!t);let c=document.getElementById(`officesCard`);if(c){let n=e||t;c.querySelectorAll(`input, select, button`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``})}let l=document.getElementById(`officesLockedBadge`);l&&l.classList.toggle(`hidden`,!t);let u=document.getElementById(`scheduleCard`);if(u){let n=e||t;u.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``})}let d=document.getElementById(`scheduleLockedBadge`);d&&d.classList.toggle(`hidden`,!t);let f=document.getElementById(`boxesCard`);if(f){let n=e||t;f.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``}),f.querySelectorAll(`button`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.45`:``,e.style.pointerEvents=n?`none`:``,e.style.cursor=n?`not-allowed`:``})}let p=document.getElementById(`boxesLockedBadge`);p&&p.classList.toggle(`hidden`,!t)}function yr(){return a(V.boxes,V.ballots,V.candidates)}function br(e){if(V.resultApproved){W(`تم اعتماد النتيجة نهائياً ولا يمكن تعديل قرارات التعادل.`,`warning`);return}let t=fe(V).offices.find(t=>t.officeId===e);if(!t||!t.tieState){W(`لا توجد حالة تعادل معلّقة لهذا المنصب.`,`warning`);return}let n=document.getElementById(`tieChoiceSelect_${e}`),r=document.getElementById(`tieReasonInput_${e}`),i=n?n.value:``,a=r?r.value.trim():``;!i||!t.tieState.tiedIds.includes(i)?W(`يرجى اختيار أحد المتعادلين فقط لحسم التعادل.`,`error`):a?(V.tieDecisions&&typeof V.tieDecisions==`object`||(V.tieDecisions={}),V.tieDecisions[e]={chosenId:i,chosenType:t.tieState.type,tiedIds:[...t.tieState.tiedIds],reason:a,ts:new Date().toISOString()},R(`TIE_DECISION`,null,{officeId:e,chosenId:i,chosenType:t.tieState.type,tiedIds:[...t.tieState.tiedIds],reason:a}),Z(`tie_decision`,`⚖️ قرار اللجنة لحسم التعادل (${t.nameAr})`,a),H(),Q(),W(`تم تسجيل قرار اللجنة وحسم التعادل في سجل التدقيق.`,`success`)):(W(`يرجى كتابة مبرر قرار اللجنة لحسم التعادل.`,`warning`),r&&r.focus())}function xr(){let t=document.getElementById(`multiOfficeResultsContainer`);if(!t)return;if((Array.isArray(V.offices)?V.offices:[]).length===0){t.classList.add(`hidden`),t.innerHTML=``;return}let n=fe(V);t.classList.remove(`hidden`),t.innerHTML=n.offices.map(t=>{let n=oe[t.voteMethod||`individual`]||``,r=t.acclaimed?`<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-900">🏅 تم الفوز بالتزكية دون اقتراع: ${e(t.acclaimedTargetName||``)}</div>`:``,i=t.quotaState&&t.quotaState.warnings&&t.quotaState.warnings.length>0?`<div class="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs font-bold text-amber-950 space-y-1">${t.quotaState.warnings.map(t=>`<div>⚠️ ${e(t)}</div>`).join(``)}</div>`:``,a=``;if(t.tieState){let n=t.tieState.tiedIds.map(e=>{if(t.tieState.type===`list`){let n=t.listResults.find(t=>t.id===e);return{id:e,label:n?n.nameAr:e}}let n=t.ranked.find(t=>t.id===e);return{id:e,label:n?n.name:e}});a=`
            <div class="p-3.5 rounded-xl bg-rose-50 border border-rose-300 space-y-2">
              <div class="text-xs font-black text-rose-900">⚖️ تعادل — يحتاج قرار اللجنة (${t.tieState.seatsAtStake} مقعد)</div>
              <div class="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <select id="tieChoiceSelect_${e(t.officeId)}" aria-label="اختيار الفائز بقرار اللجنة" class="sm:col-span-4 text-xs font-bold">
                  ${n.map(t=>`<option value="${e(t.id)}">${e(t.label)}</option>`).join(``)}
                </select>
                <input type="text" id="tieReasonInput_${e(t.officeId)}" aria-label="مبرر قرار اللجنة" placeholder="اكتب سبب/مبرر قرار اللجنة..." class="sm:col-span-5 text-xs font-semibold">
                <button type="button" data-ev="click" data-fn="resolveTieDecision" data-arg="${e(t.officeId)}" class="sm:col-span-3 px-3 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-extrabold">
                  اعتماد قرار اللجنة
                </button>
              </div>
            </div>`}let o=t.listResults&&t.listResults.length>0?`<div class="overflow-x-auto"><table class="w-full text-right text-xs border border-slate-200">
              <thead class="bg-slate-50"><tr><th class="p-2">القائمة</th><th class="p-2">الأصوات</th><th class="p-2">النسبة</th><th class="p-2">المقاعد</th><th class="p-2">الحالة</th></tr></thead>
              <tbody>${t.listResults.map(t=>`<tr class="border-t border-slate-100">
                <td class="p-2 font-bold">${e(t.nameAr)}</td>
                <td class="p-2">${t.votes}</td>
                <td class="p-2">${t.pctValid}%</td>
                <td class="p-2 font-black">${t.seatsWon}</td>
                <td class="p-2 font-bold">${t.status===`winner`?`فائز ✓`:t.status===`tie_pending`?`تعادل — يحتاج قرار اللجنة`:`لم يحصد مقاعد`}</td>
              </tr>`).join(``)}</tbody>
            </table></div>`:``,s=`<div class="overflow-x-auto"><table class="w-full text-right text-xs border border-slate-200">
            <thead class="bg-slate-50"><tr><th class="p-2">المرشح</th><th class="p-2">الأصوات</th><th class="p-2">النتيجة</th></tr></thead>
            <tbody>${t.ranked.map(t=>`<tr class="border-t border-slate-100">
              <td class="p-2 font-bold">${e(t.name)}</td>
              <td class="p-2">${t.votes}</td>
              <td class="p-2 font-bold">${e(X(t.finalStatus))}</td>
            </tr>`).join(``)}</tbody>
          </table></div>`;return`
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
              <h3 class="text-sm sm:text-base font-black text-civic-900">🏛️ ${e(t.nameAr)} (${t.seats} مقعد)</h3>
              <span class="text-xs font-bold text-slate-600">${e(n)} • إجمالي الأوراق: ${t.totalBallots}</span>
            </div>
            ${r}
            ${i}
            ${a}
            ${o}
            ${s}
          </div>`}).join(``)}function Q(){let t=Qn(),n=V.settings,r=ir();document.getElementById(`resultsElectionTitle`).textContent=n.title||`النتيجة النهائية للفرز`;let i=r.votingHoursStr?` (${r.votingHoursStr})`:``;document.getElementById(`resultsMetaSubtitle`).textContent=`تاريخ الانتخابات: ${r.electionDateStr}${i} | بدء الفرز: ${r.startStr} | نهاية الفرز: ${r.endStr}`,xr();let a=!!(V.tallyFinished||V.resultApproved),o=!!V.resultApproved,s=document.getElementById(`openPrintPreviewBtn`);s&&(s.disabled=!a,s.classList.toggle(`opacity-50`,!a),s.style.opacity=a?``:`0.45`,s.style.cursor=a?`pointer`:`not-allowed`,s.title=o?`معاينة وطباعة محضر الفرز النهائي المعتمد (PDF)`:a?`معاينة وطباعة النتيجة الأولية (PDF)`:`اضغط «إنهاء عملية الفرز» أسفل الصفحة لتفعيل المعاينة والطباعة`,s.innerHTML=o?`🖨️ معاينة وطباعة محضر الفرز المعتمد / PDF`:a?`🖨️ معاينة وطباعة النتيجة الأولية / PDF`:`🖨️ معاينة وطباعة محضر الفرز / PDF`);let c=document.getElementById(`resultApprovalStatusBox`),l=document.getElementById(`resultApprovalStatusText`),u=document.getElementById(`resultApprovalStatusBadge`),d=document.getElementById(`finishTallyProcessBtn`),f=document.getElementById(`postFinishActionsBox`);d&&d.classList.toggle(`hidden`,a),f&&f.classList.toggle(`hidden`,!a||o),c&&l&&u&&(o?(c.classList.remove(`hidden`),c.className=`p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2`,l.textContent=`✅ تم اعتماد النتيجة نهائياً (${n.committeeDecisionType||`اعتماد النتيجة وإعلانها`}) بتاريخ ${r.approvalStr||r.endStr} — كافة الخانات مغلقة للقراءة فقط.`,u.textContent=`معتمد نهائياً 🔒`,u.className=`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-700 text-white`):a?(c.classList.remove(`hidden`),c.className=`p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2`,l.textContent=`⏳ تم إنهاء عملية الفرز (${r.endStr}) — التقرير جاهز للطباعة كـ "نتيجة أولية"، ويمكنك الاعتماد النهائي أو إعادة فتح الفرز.`,u.textContent=`نتيجة أولية`,u.className=`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-500 text-slate-950`):c.classList.add(`hidden`));let p=document.getElementById(`quorumAlertBanner`);t.quorumMet?p.classList.add(`hidden`):(p.classList.remove(`hidden`),document.getElementById(`quorumAlertText`).textContent=`إجمالي الحضور الفعلي (${t.totalBallots} ورقة) أقل من الحد الأدنى المطلوب للنصاب القانوني (${t.quorumMin} ورقة). لذلك تم عرض نتائج الفرز دون إعلان فائزين، ويُرجى تدوين قرار اللجنة أدناه.`);let m=document.getElementById(`resultsSummaryGrid`);m.className=t.turnoutPct===null?`grid grid-cols-2 md:grid-cols-4 gap-3`:`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3`,m.innerHTML=`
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
            <td class="p-3">${rr(t.finalStatus)}</td>
            <td class="p-3">
              <select aria-label="تعديل حالة المرشح ${e(t.name)}" data-ev="change" data-fn="setCandidateStatusOverride" data-arg="${e(t.id)}" data-val="value" class="text-xs font-bold py-1 px-2 rounded-lg">
                <option value="auto" ${r===`auto`?`selected`:``}>تلقائي (${X(t.autoStatus)})</option>
                <option value="winner" ${r===`winner`?`selected`:``}>فائز</option>
                <option value="runoff" ${r===`runoff`?`selected`:``}>إعادة</option>
                <option value="lost" ${r===`lost`?`selected`:``}>لم يوفق</option>
              </select>
            </td>
          </tr>`}).join(``);let _=document.getElementById(`resultsBoxesSection`),v=document.getElementById(`resultsBoxesGrid`),y=document.getElementById(`resultsBoxesCandidatesWrap`);if(n.boxMode===`multiple`&&V.boxes.length>1){_.classList.remove(`hidden`);let n=yr();v.innerHTML=V.boxes.map(t=>{let r=n[t.id];return`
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
                </div>`}).join(``)}</div>`):(y.classList.add(`hidden`),y.innerHTML=``))}else _.classList.add(`hidden`),y&&(y.classList.add(`hidden`),y.innerHTML=``);let b=document.getElementById(`committeeDecisionTypeSelect`);b&&(b.value=n.committeeDecisionType||`اعتماد النتيجة وإعلانها`),document.getElementById(`committeeDecisionInput`).value=n.committeeDecision||``;let x=document.getElementById(`resultsTallyEndDate`),S=document.getElementById(`resultsTallyEndTime`);x&&(x.value=n.tallyEndDate||z()),S&&(S.value=n.tallyEndTime||B());let C=document.getElementById(`resultsApprovalDate`),w=document.getElementById(`resultsApprovalTime`);C&&(C.value=n.approvalDate||z()),w&&(w.value=n.approvalTime||B());let T=document.getElementById(`resultsCommitteeList`);T.innerHTML=V.committeeMembers.length>0?V.committeeMembers.map(t=>`<div>• <strong>${e(t.name)}</strong> (${e(t.role)})</div>`).join(``):`<span class="text-slate-400">لم تُسجّل بيانات أعضاء اللجنة.</span>`;let E=document.getElementById(`resultsObserversList`);E.innerHTML=V.observers.length>0?V.observers.map(t=>`<div>• <strong>${e(t.name)}</strong> — ${e(t.role)}${t.note?` (${e(t.note)})`:``}</div>`).join(``):`<span class="text-slate-400">لم يُسجّل حضور مراقبين أو مرشحين.</span>`,wr(),Tr()}function Sr(e,t){if(V.resultApproved)return;V.reconciliation&&typeof V.reconciliation==`object`||(V.reconciliation={});let n=t===``?null:parseInt(t,10),r=n!==null&&Number.isInteger(n)&&n>=0?n:null,i=V.reconciliation[e]||{};V.reconciliation[e]={...i,physicalCount:r,updatedAt:new Date().toISOString()};let a=V.ballots.filter(t=>t.boxId===e).length;H(),R(`RECONCILIATION_SET`,e,{boxId:e,physicalCount:r,recordedCount:a,matched:r!==null&&r===a}),wr()}function Cr(e){if(V.resultApproved)return;let t=document.getElementById(`recOverrideReason_${e}`),n=t?t.value.trim():``;if(!n){W(`يرجى كتابة سبب التجاوز قبل الحفظ.`,`warning`),t&&t.focus();return}V.reconciliation&&typeof V.reconciliation==`object`||(V.reconciliation={});let r=V.reconciliation[e]||{},i=V.ballots.filter(t=>t.boxId===e).length;V.reconciliation[e]={...r,overrideReason:n,updatedAt:new Date().toISOString()},Z(`reconciliation_override`,`⚠️ تجاوز فرق مطابقة الصندوق`,`${e}: ${n}`),H(),R(`RECONCILIATION_OVERRIDE`,e,{boxId:e,physicalCount:r.physicalCount??null,recordedCount:i,reason:n}),wr(),W(`تم حفظ مبرر التجاوز وتسجيله في سجل الأحداث.`,`info`)}function wr(){let t=document.getElementById(`reconciliationBoxesList`),n=document.getElementById(`reconciliationStatusBadge`);if(!t||!n)return;let r=Oe(V.boxes,V.ballots,V.reconciliation);r.allClear?(n.className=`px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800`,n.textContent=`المطابقة مكتملة ✓`):(n.className=`px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800`,n.textContent=`تتطلب المطابقة قبل الاعتماد`);let i=new Map;if(Array.isArray(V.mergedFromSources))for(let e of V.mergedFromSources)for(let t of e.boxIds||[])i.set(t,e.deviceId);let a=V.deviceReportedReconciliation&&typeof V.deviceReportedReconciliation==`object`?V.deviceReportedReconciliation:{};t.innerHTML=r.boxes.map(t=>{let n=e(t.boxId),r=i.get(t.boxId),o=a[t.boxId],s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">بانتظار الإدخال</span>`;t.status===`matched`?s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800">مطابق ✓</span>`:t.status===`mismatch_blocked`?s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-800">فرق: ${t.diff>0?`+`+t.diff:t.diff} (مقفل)</span>`:t.status===`mismatch_overridden`&&(s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800">فرق مبرر: ${t.diff>0?`+`+t.diff:t.diff}</span>`);let c=t.status===`mismatch_blocked`||t.status===`mismatch_overridden`,l=o&&typeof o.physicalCount==`number`&&t.physicalCount!==null&&o.physicalCount!==t.physicalCount,u=o&&typeof o.physicalCount==`number`&&t.physicalCount===null;return`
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
        `}).join(``)}function Tr(){let t=document.getElementById(`mergeSourcesCard`),n=document.getElementById(`mergeSourcesList`),r=document.getElementById(`mergeSourcesBadge`);if(!t||!n||!r)return;let i=V.mergedFromSources;!Array.isArray(i)||i.length===0?t.classList.add(`hidden`):(t.classList.remove(`hidden`),r.textContent=`${i.length} جهاز`,n.innerHTML=i.map((t,n)=>{let r=t.signatureStatus===`signed`?`<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold">موقّع ECDSA ✓</span>`:`<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-extrabold">غير موقّع (unsigned)</span>`,i=t.keyRotated?`<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-extrabold">🔑 مفتاح مُعاد توليده</span>`:``;return`
          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="font-extrabold text-slate-900">جهاز #${n+1}: ${e(t.deviceId)}</span>
              <span class="text-slate-600 mr-2">الصناديق: ${e((t.boxIds||[]).join(`, `))} | الأوراق: ${t.ballotCount}</span>
            </div>
            <div class="flex items-center gap-1.5">${i}${r}</div>
          </div>
        `}).join(``))}function Er(){let e=Oe(V.boxes,V.ballots,V.reconciliation),t={matched:`مطابق ✓`,overridden:`تجاوز مبرر`,mismatch:`فرق غير مبرر`,pending:`بانتظار المطابقة`};return(e.perBox||[]).map(e=>({boxName:e.boxName,recordedCount:e.recordedCount,physicalCount:e.physicalCount===null?null:e.physicalCount,diff:e.diff===null?null:e.diff,statusLabel:t[e.status]||e.status,overrideReason:e.overrideReason||``}))}function Dr(){let e=new Map((V.candidates||[]).map(e=>[e.id,e.name+(e.symbol?` (${e.symbol})`:``)]));return(Array.isArray(V.events)?V.events:[]).filter(e=>e&&e.type===`STATUS_OVERRIDE`&&e.payload).map(t=>({candidateName:e.get(t.payload.candidateId)||t.payload.candidateId||`-`,prevStatus:X(t.payload.prevStatus||`auto`),newStatus:X(t.payload.newStatus||`auto`),reason:t.payload.reason||`-`,ts:t.ts||`-`}))}function Or(e,t){let n=(Array.isArray(V.lists)?V.lists:[]).find(n=>(!n.officeId||!t||n.officeId===t.id)&&Array.isArray(n.candidateIds)&&n.candidateIds.includes(e.id)),r=!!(t&&le(t.quotas).length>0);return{listLabel:n?n.nameAr:`فردي (بدون قائمة)`,groupLabel:e.group?e.group:r?`عامة`:`-`}}async function kr(t=!1){let n=Qn(),r=V.settings,i=ir(),a=n.ranked.reduce((e,t)=>e+t.votes,0),o=n.ranked.reduce((e,t)=>e+(t.invalidVotes||0),0),s=V.approvedReportSha256||await gr(),c=n.ranked.map((t,n)=>{let r=t.finalStatus===`winner`?`background:#ecfdf5;color:#065f46;`:t.finalStatus===`runoff`?`background:#fffbeb;color:#92400e;`:`color:#334155;`,i=(t.invalidVotes||0)>0?`font-weight:800;color:#9f1239;background:#fff1f2;`:`color:#94a3b8;`;return`
        <tr>
          <td style="font-weight:800;">${n+1}</td>
          <td style="text-align:right;font-weight:800;color:#0f172a;">${e(t.name)}</td>
          <td>${e(t.symbol||`-`)}</td>
          <td style="font-weight:900;font-size:14px;color:#102a43;">${t.votes}</td>
          <td style="${i}">${t.invalidVotes||0}</td>
          <td style="font-weight:700;">${t.pctValid}%</td>
          <td style="font-weight:800;${r}">${e(X(t.finalStatus))}</td>
        </tr>`}).join(``),l=r.boxMode===`multiple`&&V.boxes.length>1?(()=>{let t=yr(),r=`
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
      `:``,f=Er(),p=f.length>0?`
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
      `:``,m=Dr(),h=m.length>0?`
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
      `:``,g=Array.isArray(V.offices)&&V.offices.length>0?fe(V).offices.map(t=>{let n=(V.offices||[]).find(e=>e.id===t.officeId),r=oe[t.voteMethod||`individual`]||``,i=t.acclaimed?`<p style="margin:6px 0;padding:8px;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;font-weight:800;">🏅 تم الفوز بالتزكية دون اقتراع: ${e(t.acclaimedTargetName||``)}</p>`:``,a=(t.quotaState?.warnings||[]).map(t=>`<p style="margin:4px 0;color:#92400e;font-weight:700;">⚠️ ${e(t)}</p>`).join(``),o=V.tieDecisions?.[t.officeId],s=``;if(o){let n=o.chosenType===`list`?t.listResults.find(e=>e.id===o.chosenId):t.ranked.find(e=>e.id===o.chosenId);s=`<p style="margin:6px 0;padding:8px;background:#fff1f2;border:1px solid #fecdd3;color:#9f1239;font-weight:800;">⚖️ قرار اللجنة لحسم التعادل: اختيار «${e(n?n.nameAr||n.name:o.chosenId)}» — السبب: ${e(o.reason)}</p>`}let c=t.listResults&&t.listResults.length>0?`<table><thead><tr><th>القائمة</th><th>الأصوات</th><th>النسبة</th><th>المقاعد</th><th>الحالة</th></tr></thead><tbody>${t.listResults.map(t=>`<tr><td style="text-align:right;font-weight:700;">${e(t.nameAr)}</td><td>${t.votes}</td><td>${t.pctValid}%</td><td style="font-weight:900;">${t.seatsWon}</td><td>${t.status===`winner`?`فائز ✓`:t.status===`tie_pending`?`تعادل — يحتاج قرار اللجنة`:`لم يحصد مقاعد`}</td></tr>`).join(``)}</tbody></table>`:``,l=`<table><thead><tr><th>المرشح</th><th>القائمة / فردي</th><th>فئة الكوتا</th><th>الأصوات</th><th>النتيجة</th></tr></thead><tbody>${t.ranked.map(t=>{let r=Or(t,n);return`<tr><td style="text-align:right;font-weight:700;">${e(t.name)}</td><td>${e(r.listLabel)}</td><td>${e(r.groupLabel)}</td><td>${t.votes}</td><td style="font-weight:800;">${e(X(t.finalStatus))}</td></tr>`}).join(``)}</tbody></table>`;return`<h3>🏛️ نتيجة منصب: ${e(t.nameAr)} (${t.seats} مقعد — ${e(r)})</h3>${i}${a}${s}${c}${l}`}).join(``):``,_=Array.isArray(V.pauseLogs)&&V.pauseLogs.length>0?`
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
      `:``,v=n.quorumMet?``:`
        <div class="alert-box">
          ⚠️ تنبيه عدم اكتمال النصاب القانوني: إجمالي الحضور الفعلي (${n.totalBallots} ورقة) أقل من الحد الأدنى المطلوب للنصاب (${n.quorumMin} ورقة)، لذا لم يتم إعلان فائزين وتُعرض نتيجة الفرز لقرار اللجنة.
        </div>
      `,y=r.committeeDecisionType||`اعتماد النتيجة وإعلانها`,b=r.committeeDecision&&r.committeeDecision.trim()?`<p style="margin:6px 0 0;white-space:pre-line;font-weight:600;">${e(r.committeeDecision.trim())}</p>`:`<p style="margin:6px 0 0;color:#475569;font-weight:600;">لا توجد ملاحظات او قرارات اضافية</p>`,x=`<p style="margin:6px 0 0;font-weight:900;color:#102a43;">القرار: ${e(y)}</p>${b}`,S=[];if(i.electionDateStr&&i.electionDateStr.trim()&&i.electionDateStr!==`غير محدد`&&S.push({label:`تاريخ الانتخابات`,html:`<strong>${e(i.electionDateStr)}</strong>`}),i.votingHoursStr&&S.push({label:`مواعيد التصويت باللجان`,html:`<strong>${e(i.votingHoursStr)}</strong>`}),S.push({label:`عدد المرشحين / المقاعد`,html:`<strong>${V.candidates.length}</strong> مرشح — <strong>${r.winnersCount||1}</strong> ${(r.winnersCount||1)===1?`مقعد مطلوب`:`مقاعد مطلوبة`}`}),i.startStr&&i.startStr.trim()&&i.startStr!==`غير محدد`&&S.push({label:`بدء عملية الفرز`,html:`<strong>${e(i.startStr)}</strong>`}),i.endStr&&i.endStr.trim()&&i.endStr!==`غير محدد`&&S.push({label:`نهاية عملية الفرز`,html:`<strong>${e(i.endStr)}</strong>`}),n.quorumEnabled&&n.quorumMin>0&&S.push({label:`الحد الأدنى للنصاب`,html:`<strong>${n.quorumMin}</strong> ورقة / ناخب <span style="font-weight:800;color:${n.quorumMet?`#065f46`:`#9f1239`};">(${n.quorumMet?`مكتمل ✓`:`غير مكتمل ✗`})</span>`}),r.minVotesType&&r.minVotesType!==`none`&&n.requiredMinVotes>0){let t=``;r.minVotesType===`fixed`?t=`<strong>${n.requiredMinVotes}</strong> صوت (رقم ثابت)`:r.minVotesType===`pct_valid`?t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% من الأصوات الصحيحة)`:r.minVotesType===`pct_attendees`?t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% من إجمالي الحضور)`:r.minVotesType===`pct_eligible`&&n.eligible>0&&(t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% ممن لهم حق التصويت)`),t&&S.push({label:`عدد الأصوات اللازمة للفوز`,html:t})}let C=Mn();C&&S.push({label:`ضابط الاختيارات بالورقة`,html:`<strong>${e(C)}</strong>`});let w=r.boxMode===`multiple`?`صناديق متعددة (${V.boxes.length} ${V.boxes.length===1?`صندوق`:`صناديق`})`:`صندوق واحد`;S.push({label:`نظام صناديق الاقتراع`,html:`<strong>${e(w)}</strong>`}),n.eligible>0&&S.push({label:`من لهم حق التصويت`,html:`<strong>${n.eligible}</strong> ناخب`}),n.turnoutPct!==null&&S.push({label:`نسبة الحضور (المشاركة)`,html:`<strong>${n.turnoutPct}%</strong> (${n.totalBallots} من ${n.eligible})`});let T=Array.isArray(V.events)?V.events.length:0,E=await ge({chainHead:T>0?V.events[T-1].hash:`0`.repeat(64),eventCount:T});S.push({label:`إيصال إغلاق السجل`,html:`<strong style="font-family:monospace;">${e(E.checksum)}</strong> (${E.eventCount} حدث • <span style="font-family:monospace;">${e(E.chainHead.slice(0,16))}…</span>)`});let D=``;for(let e=0;e<S.length;e+=2){let t=S[e],n=S[e+1];D+=n?`
        <tr>
          <td class="lbl">${t.label}</td>
          <td>${t.html}</td>
          <td class="lbl">${n.label}</td>
          <td>${n.html}</td>
        </tr>`:`
        <tr>
          <td class="lbl">${t.label}</td>
          <td colspan="3">${t.html}</td>
        </tr>`}let O=t?`<script>window.onload = function () { setTimeout(function () { window.print(); }, 350); };<\/script>`:``;return`<!DOCTYPE html>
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

      <table class="meta-table">${D}
      </table>

      <p class="preamble">
        أُغلق باب التصويت وتم فتح صناديق الاقتراع ومراجعة أوراق التصويت ورقةً تلو الأخرى بحضور رئيس وأعضاء لجنة الفرز والحاضرين الموقّعين أدناه، وقد أسفرت أعمال الفرز والحصر العددي عن النتائج التالية:
      </p>

      ${v}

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
      ${g}
      ${p}
      ${h}
      ${_}

      <div class="decision-box">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;border-bottom:1px solid #cbd5e1;padding-bottom:5px;margin-bottom:4px;">
          <strong style="color:#102a43;">قرار وملاحظات لجنة الفرز:</strong>
          ${i.approvalStr?`<span style="font-size:11.5px;color:#334155;font-weight:700;">تاريخ وساعة الاعتماد والإعلان: <strong style="color:#102a43;">${e(i.approvalStr)}</strong></span>`:``}
        </div>
        ${x}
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
  ${O}
</body>
</html>`}async function Ar(){if(!V.tallyFinished&&!V.resultApproved){W(`يرجى الضغط على "إنهاء عملية الفرز" أولاً لتفعيل معاينة وطباعة المحضر.`,`warning`);return}let e=await kr(!1),t=document.getElementById(`printPreviewFrame`);if(document.getElementById(`printPreviewModal`).classList.remove(`hidden`),t)try{let n=t.contentWindow.document;n.open(),n.write(e),n.close()}catch{t.srcdoc=e}}function jr(){document.getElementById(`printPreviewModal`).classList.add(`hidden`)}async function Mr(){let e=document.getElementById(`printPreviewModal`),t=document.getElementById(`printPreviewFrame`);if(e&&!e.classList.contains(`hidden`)&&t&&t.contentWindow)try{t.contentWindow.focus(),t.contentWindow.print();return}catch{}let n=await kr(!1);try{let e=document.getElementById(`hiddenPrintFrame`),t=e.contentWindow.document;t.open(),t.write(n),t.close(),setTimeout(()=>{e.contentWindow.focus(),e.contentWindow.print()},350)}catch{Nr()}}async function Nr(){let e=await kr(!0),t=new Blob([e],{type:`text/html;charset=utf-8`}),n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=tt(`official_minutes_html`,`html`),document.body.appendChild(r),r.click(),document.body.removeChild(r),setTimeout(()=>URL.revokeObjectURL(n),1e3),W(`تم تحميل ملف محضر الفرز؛ افتحه في المتصفح للطباعة أو الحفظ كـ PDF.`,`success`)}function Pr(){let e=Qn(),t=V.settings,n=ir(),r=[`محضر فرز أصوات: ${t.title||`الانتخابات`}`,`تاريخ الانتخابات: ${n.electionDateStr}`,...n.votingHoursStr?[`مواعيد التصويت: ${n.votingHoursStr}`]:[],`بدء الفرز: ${n.startStr} | نهاية الفرز: ${n.endStr}`,`----------------------------------------`,`إجمالي الأوراق المفروزة: ${e.totalBallots}`,`الأصوات الصحيحة: ${e.validBallots}`,`الأوراق الفارغة: ${e.blankBallots}`,`الأصوات الباطلة: ${e.invalidBallots}`,`----------------------------------------`,`نتائج المرشحين:`];e.ranked.forEach((e,t)=>{let n=(e.invalidVotes||0)>0?` | غير صحيح: ${e.invalidVotes}`:``;r.push(`${t+1}. ${e.name}${e.symbol?` (`+e.symbol+`)`:``}: ${e.votes} صوت صحيح (${e.pctValid}%)${n} - [${X(e.finalStatus)}]`)}),t.committeeDecision&&t.committeeDecision.trim()&&(r.push(`----------------------------------------`),r.push(`قرار اللجنة: ${t.committeeDecision.trim()}`)),r.push(`----------------------------------------`),r.push(`تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me), واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه`);let i=r.join(`
`),a=document.createElement(`textarea`);a.value=i,a.style.position=`fixed`,a.style.opacity=`0`,document.body.appendChild(a),a.select();try{document.execCommand(`copy`),W(`تم نسخ نص المحضر إلى الحافظة بنجاح`,`success`)}catch{W(`تعذر النسخ التلقائي، يمكنك تحديد النص يدوياً.`,`warning`)}document.body.removeChild(a)}async function Fr(){let e=Qn(),t=V.settings,n=ir(),r=V.approvedReportSha256||await gr(),i=Array.isArray(V.events)?V.events.length:0,a=await ge({chainHead:i>0?V.events[i-1].hash:`0`.repeat(64),eventCount:i}),o=e.ranked.reduce((e,t)=>e+t.votes,0),s=e.ranked.reduce((e,t)=>e+(t.invalidVotes||0),0),c=e.totalBallots>0?(e.validBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,l=e.totalBallots>0?(e.blankBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,u=e.totalBallots>0?(e.invalidBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,d=[[`بيانات وضوابط محضر الفرز`,`القيمة`],[`اسم الانتخابات / اللجنة`,t.title||`الانتخابات`],[`تاريخ الانتخابات`,n.electionDateStr],...n.votingHoursStr?[[`مواعيد فتح وإغلاق اللجان للتصويت`,n.votingHoursStr]]:[],[`موعد بدء الفرز`,n.startStr],[`موعد نهاية الفرز`,n.endStr],[`حالة الفرز والاعتماد`,V.resultApproved?`معتمد نهائياً`:V.tallyFinished?`نتيجة أولية (تم إنهاء الفرز قبل الاعتماد)`:`جاري الفرز`],[`قرار لجنة الفرز`,t.committeeDecisionType||`اعتماد النتيجة وإعلانها`],[`عدد المرشحين`,V.candidates.length],[`عدد المقاعد / الفائزين المطلوبين`,t.winnersCount||1],[`نظام صناديق الاقتراع`,t.boxMode===`multiple`?`صناديق متعددة (${V.boxes.length})`:`صندوق واحد`]];n.approvalStr&&d.splice(6,0,[`تاريخ وساعة الاعتماد والإعلان`,n.approvalStr]);let f=Mn();if(f&&d.push([`ضابط الاختيارات بالورقة`,f]),e.quorumEnabled&&e.quorumMin>0&&d.push([`الحد الأدنى للنصاب القانوني`,`${e.quorumMin} (${e.quorumMet?`مكتمل`:`غير مكتمل`})`]),t.minVotesType&&t.minVotesType!==`none`&&e.requiredMinVotes>0){let n=`${e.requiredMinVotes} صوت`;t.minVotesType===`fixed`?n+=` (رقم ثابت)`:t.minVotesType===`pct_valid`?n+=` (${t.minVotesValue||0}% من الأصوات الصحيحة)`:t.minVotesType===`pct_attendees`?n+=` (${t.minVotesValue||0}% من إجمالي الحضور)`:t.minVotesType===`pct_eligible`&&(n+=` (${t.minVotesValue||0}% ممن لهم حق التصويت)`),d.push([`عدد الأصوات اللازمة للفوز`,n])}if(e.eligible>0&&d.push([`إجمالي من لهم حق التصويت`,e.eligible]),e.turnoutPct!==null&&d.push([`نسبة الحضور (المشاركة)`,`${e.turnoutPct}% (${e.totalBallots} من ${e.eligible})`]),d.push([`بصمة المحضر (SHA-256)`,`${r} (${V.resultApproved?`محفوظة عند الاعتماد`:`أولية`})`],[`رمز إغلاق السجل (Checksum)`,a.checksum],[`عدد الأحداث في السجل`,a.eventCount],[`رأس سلسلة الأحداث (chainHead)`,a.chainHead],[`معرّف الجهاز (deviceId)`,F]),d.push([],[`ملخص الأصوات`,`العدد`,`النسبة من الإجمالي`],[`إجمالي الأوراق المفروزة`,e.totalBallots,`100%`],[`الأصوات الصحيحة`,e.validBallots,c],[`الأوراق الفارغة`,e.blankBallots,l],[`الأصوات الباطلة`,e.invalidBallots,u],[],[`الترتيب`,`اسم المرشح`,`الرمز / الرقم`,`الأصوات الصحيحة`,`الأصوات غير الصحيحة`,`النسبة من الصحيحة`,`النتيجة`]),e.ranked.forEach((e,t)=>{d.push([t+1,e.name,e.symbol||`-`,e.votes,e.invalidVotes||0,`${e.pctValid}%`,X(e.finalStatus)])}),d.push([``,`إجمالي الأصوات الممنوحة للمرشحين`,``,o,s,`100%`,``]),t.boxMode===`multiple`&&V.boxes.length>1){let t=yr();d.push([]),d.push([`تفصيل صناديق الاقتراع`,`السعة التقديرية`,`إجمالي الأوراق`,`صحيح`,`فارغ`,`باطل`]),V.boxes.forEach(e=>{let n=t[e.id];d.push([e.name,Number(e.capacity)>0?Number(e.capacity):`-`,n.totalBallots,n.validBallots,n.blankBallots,n.invalidBallots])}),e.ranked.length>0&&V.boxes.forEach(e=>{let n=t[e.id];d.push([]),d.push([`نتائج وترتيب المرشحين في الصندوق`,e.name,`إجمالي الأوراق: ${n.totalBallots}`,`صحيح: ${n.validBallots}`,`فارغ: ${n.blankBallots}`,`باطل: ${n.invalidBallots}`]),d.push([`الترتيب في الصندوق`,`اسم المرشح`,`الرمز / الرقم`,`أصوات صحيحة`,`أصوات غير صحيحة`,`النسبة (من الصحيحة)`]),n.ranked.forEach((e,t)=>{d.push([t+1,e.name,e.symbol||`-`,e.votes,e.invalidVotes,`${e.pctValid}%`])}),d.push([``,`إجمالي الأصوات الممنوحة للمرشحين في الصندوق`,``,n.totalValidVotes,n.totalInvalidVotes,``])})}let p=Er();p.length>0&&(d.push([]),d.push([`مطابقة العدد الورقي الفعلي للصناديق`]),d.push([`الصندوق`,`العدد الإلكتروني`,`العدد الورقي الفعلي`,`الفرق`,`الحالة`,`مبرر التجاوز`]),p.forEach(e=>{d.push([e.boxName,e.recordedCount,e.physicalCount===null?`غير مُدخل`:e.physicalCount,e.diff===null?`-`:e.diff,e.statusLabel,e.overrideReason||`-`])}));let m=Dr();if(m.length>0&&(d.push([]),d.push([`تعديلات حالة المرشحين اليدوية (STATUS_OVERRIDE)`]),d.push([`م`,`المرشح`,`الحالة السابقة`,`الحالة الجديدة`,`السبب الموثق`,`التوقيت (ISO)`]),m.forEach((e,t)=>{d.push([t+1,e.candidateName,e.prevStatus,e.newStatus,e.reason,e.ts])})),Array.isArray(V.offices)&&V.offices.length>0){let e=fe(V);d.push([]),d.push([`نتائج المناصب والقوائم والكوتا وحسم التعادل`]),e.offices.forEach(e=>{let t=(V.offices||[]).find(t=>t.id===e.officeId),n=oe[e.voteMethod||`individual`]||``;d.push([]),d.push([`المنصب`,e.nameAr,`المقاعد`,e.seats,`أسلوب التصويت`,n]),e.acclaimed&&d.push([`التزكية`,`تم الفوز بالتزكية دون اقتراع: ${e.acclaimedTargetName||``}`]),(e.quotaState?.warnings||[]).forEach(e=>d.push([`تنبيه كوتا`,e]));let r=V.tieDecisions?.[e.officeId];if(r){let t=r.chosenType===`list`?e.listResults.find(e=>e.id===r.chosenId):e.ranked.find(e=>e.id===r.chosenId);d.push([`قرار اللجنة لحسم التعادل`,t?t.nameAr||t.name:r.chosenId,`السبب`,r.reason||`-`,`التوقيت`,r.ts||`-`])}e.listResults&&e.listResults.length>0&&(d.push([`القائمة`,`الأصوات`,`النسبة`,`المقاعد المخصصة`,`الحالة`]),e.listResults.forEach(e=>{d.push([e.nameAr,e.votes,`${e.pctValid}%`,e.seatsWon,e.status===`winner`?`فائز`:e.status===`tie_pending`?`تعادل`:`لم يحصد مقاعد`])})),d.push([`المرشح`,`القائمة / فردي`,`فئة الكوتا`,`الأصوات`,`النتيجة`]),e.ranked.forEach(e=>{let n=Or(e,t);d.push([e.name,n.listLabel,n.groupLabel,e.votes,X(e.finalStatus)])})})}if(d.push([]),d.push([`أعضاء اللجنة الانتخابية (لجنة الفرز)`]),d.push([`م`,`الاسم`,`الصفة في اللجنة`]),V.committeeMembers.length>0?V.committeeMembers.forEach((e,t)=>d.push([t+1,e.name,e.role])):d.push([`-`,`لم يتم تسجيل أعضاء لجنة الفرز`,`-`]),d.push([]),d.push([`المراقبون والحضور أثناء الفرز (مراقبون / ممثلو مرشحين / مرشحون)`]),d.push([`م`,`الاسم`,`الصفة`,`البيان / التوكيل`]),V.observers.length>0?V.observers.forEach((e,t)=>d.push([t+1,e.name,e.role,e.note||`-`])):d.push([`-`,`لم يتم تسجيل حضور مراقبين أو ممثلين`,`-`,`-`]),d.push([]),d.push([`قرار لجنة الفرز`,t.committeeDecisionType||`اعتماد النتيجة وإعلانها`]),d.push([`ملاحظات لجنة الفرز`,t.committeeDecision&&t.committeeDecision.trim()?t.committeeDecision.trim():`لا توجد ملاحظات او قرارات اضافية`]),Array.isArray(V.pauseLogs)&&V.pauseLogs.length>0&&(d.push([]),d.push([`سجل إيقاف واستئناف عملية الفرز`]),d.push([`م`,`سبب الإيقاف`,`تاريخ ووقت الإيقاف`,`تاريخ ووقت الاستئناف`,`الحالة`]),V.pauseLogs.forEach((e,t)=>{let n=[e.pausedDate,e.pausedAt].filter(Boolean).join(` `)||`-`,r=[e.resumedDate,e.resumedAt].filter(Boolean).join(` `)||`-`,i=e.resumedIso?`تم الاستئناف`:`متوقف حالياً`;d.push([t+1,e.reason||`-`,n,r,i])})),Array.isArray(V.workflowLogs)&&V.workflowLogs.length>0&&(d.push([]),d.push([`سجل مراحل إنهاء وإعادة فتح واعتماد الفرز`]),d.push([`م`,`الإجراء`,`السبب / البيان`,`التاريخ`,`الوقت`,`الطابع الزمني (ISO)`]),V.workflowLogs.forEach((e,t)=>{d.push([t+1,e.label||e.action||`-`,e.reason||`-`,e.date||`-`,e.time||`-`,e.iso||`-`])})),V.ballots.length>0){let e=new Map(V.boxes.map(e=>[e.id,e.name])),n=new Map(V.candidates.map(e=>[e.id,e.name+(e.symbol?` (${e.symbol})`:``)]));d.push([]),d.push([`سجل الأوراق المفروزة التفصيلي`]),d.push([`رقم الورقة`,`الصندوق`,`النوع`,`المرشحون المختارون`,`وقت التسجيل`]),V.ballots.forEach((r,i)=>{let a=r.type===`valid`?`صوت صحيح`:r.type===`blank`?`ورقة فارغة`:`صوت باطل`,o=Array.isArray(r.candidateIds)&&r.candidateIds.length>0?r.candidateIds.map(e=>n.get(e)||e).join(` + `):`-`,s=t.boxMode===`multiple`&&r.boxId?e.get(r.boxId)||r.boxId:`صندوق 1`;d.push([i+1,s,a,o,r.timestamp||`-`])})}let h=d.reduce((e,t)=>Math.max(e,t.length),0),g=Array(h).fill(``);g.push(`تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me), واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه`),d.unshift(g,[]);let _=e=>{let t=String(e??``);return`"${(/^[=+@\t\r]/.test(t)||/^-/.test(t)&&!/^-[0-9]+(\.[0-9]+)?%?$/.test(t)&&t!==`-`?`'${t}`:t).replace(/"/g,`""`)}"`},v=`﻿`+d.map(e=>e.map(_).join(`,`)).join(`\r
`),y=new Blob([v],{type:`text/csv;charset=utf-8;`}),b=URL.createObjectURL(y),x=document.createElement(`a`);x.href=b,x.download=tt(`results_csv`,`csv`),document.body.appendChild(x),x.click(),document.body.removeChild(x),setTimeout(()=>URL.revokeObjectURL(b),1e3),W(`تم تصدير ملف الإكسل (CSV) بكافة البيانات بنجاح`,`success`)}async function Ir(){let e=await C();if(!e)return Ze=!0,W(`⛔ تعذر الوصول إلى مفتاح التوقيع الرقمي (IndexedDB / WebCrypto غير متاح) — التصدير معطّل.`,`error`),null;Ze=!1;let t=(Array.isArray(V.settings?.deviceKeyRegistry)?V.settings.deviceKeyRegistry:[]).find(e=>e.deviceId===F),n=!!(t&&t.thumbprint!==e.newThumbprint);return e.rotated||n?(Qe=!0,(V.events||[]).some(t=>t.type===`KEY_ROTATED`&&t.payload&&t.payload.newThumbprint===e.newThumbprint)||(Z(`key_rotated`,`🔑 إعادة توليد مفتاح التوقيع الرقمي`,`تم فقدان المفتاح السابق (${(e.previousThumbprint||t?.thumbprint||``).slice(0,12)}...) وتوليد مفتاح جديد`),H(),await R(`KEY_ROTATED`,null,{previousThumbprint:e.previousThumbprint||t?.thumbprint||``,newThumbprint:e.newThumbprint||``,reason:`indexeddb_key_lost`})),W(`تنبيه أمني: تغيّر مفتاح التوقيع الرقمي؛ يُحظر التصدير حتى إعادة تسجيل المفتاح الجديد لدى المنسق.`,`warning`)):Qe=!1,e}async function Lr(){await Je;let e=await Ir();if(!e||Ze){W(`⛔ لا يمكن التصدير بدون مفتاح توقيع رقمي صالح (IndexedDB / WebCrypto مطلوب).`,`error`);return}if(Qe){W(`⛔ تم تدوير مفتاح الجهاز؛ صدّر ملف تعريف الجهاز الجديد وأعد تسجيله لدى المنسق أولاً.`,`error`);return}let t=await _e({state:V,deviceId:F,appVersion:et(),keyPair:e});if(!t.signature||t.signature.status!==`signed`){W(`⛔ تعذر توقيع الحزمة رقمياً؛ تم إلغاء التصدير.`,`error`);return}let n=JSON.stringify(t,null,2),r=new Blob([n],{type:`application/json;charset=utf-8`}),i=URL.createObjectURL(r),a=document.createElement(`a`);a.href=i,a.download=tt(`full_export`,`json`,F.slice(0,8)),document.body.appendChild(a),a.click(),document.body.removeChild(a),setTimeout(()=>URL.revokeObjectURL(i),1e3),V.exportedOnce=!0,H(),W(`تم تصدير حزمة الجهاز موقّعة رقمياً (ECDSA P-256) بنجاح`,`success`)}function Rr(e,t,n=[]){V={...nt(),...e.mergedState,schemaVersion:2,deviceId:F},Array.isArray(n)&&n.length>0&&Z(`merge_receipt_warning_override`,`⚠️ متابعة الدمج بدون إيصال إغلاق لبعض الصناديق`,n.join(`، `)),L.clear(),ct(),H(),dt(),e.warnings&&e.warnings.length>0?W(`تم دمج ${t} ملف بنجاح مع تنبيهات: ${e.warnings[0]}`,`warning`):W(`تم دمج ${t} ملف بنجاح والتحقق من التوقيعات وسلاسل الأحداث!`,`success`)}var $=[],zr=``,Br=[];function Vr(){let e={},t=[];for(let n of Br){let r=document.querySelector(`[data-receipt-checksum-box="${n.boxId}"]`),i=document.querySelector(`[data-receipt-count-box="${n.boxId}"]`),a=r?r.value.trim():``,o=i?i.value.trim():``;!a&&o===``?t.push(`${n.boxName} (${n.boxId})`):e[n.boxId]={...a?{checksum:a}:{},...o===``?{}:{eventCount:Number(o)}}}return{expectedBoxReceipts:e,missingReceiptBoxes:t}}async function Hr(){let t=document.getElementById(`mergeBoxReceiptsWrap`),n=document.getElementById(`mergeBoxReceiptsList`);if(Br=[],!t||!n)return;if(zr!==`merge`||$.length===0){t.classList.add(`hidden`),n.innerHTML=``;return}let r=[],i=new Set;for(let e of $)if(!(!e||e.size>52428800))try{let t=Ce(await e.text());if(!t.ok||!t.value||typeof t.value!=`object`)continue;let n=t.value,a=Array.isArray(n.boxes)?n.boxes:[],o=Array.isArray(n.boxIds)?n.boxIds:a.map(e=>e.id).filter(Boolean);for(let e of o){if(!e||i.has(e))continue;i.add(e);let t=a.find(t=>t&&t.id===e);r.push({boxId:String(e),boxName:t&&t.name?String(t.name):String(e)})}}catch{}Br=r,r.length===0?(t.classList.add(`hidden`),n.innerHTML=``):(n.innerHTML=r.map(t=>`
        <div class="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1.5">
          <div class="text-xs font-extrabold text-slate-800">${e(t.boxName)} <span class="text-[11px] font-mono text-slate-500">(${e(t.boxId)})</span></div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input type="text" data-receipt-checksum-box="${e(t.boxId)}" placeholder="رمز التحقق (مثال: A1B2C3D4)" aria-label="رمز تحقق إغلاق ${e(t.boxName)}" class="w-full text-xs font-mono" dir="ltr">
            <input type="number" min="0" data-receipt-count-box="${e(t.boxId)}" placeholder="عدد الأحداث (اختياري)" aria-label="عدد أحداث إغلاق ${e(t.boxName)}" class="w-full text-xs font-mono" dir="ltr">
          </div>
        </div>
      `).join(``),t.classList.remove(`hidden`))}function Ur(){let e=document.getElementById(`dataSelectedFilesInfo`);e&&($.length===0?(e.classList.add(`hidden`),e.textContent=``):(e.classList.remove(`hidden`),e.textContent=`الملفات المختارة (${$.length}): ${$.map(e=>e.name).join(`، `)}`),Hr())}function Wr(e){zr=e,$=[];let t=document.getElementById(`dataActionModal`),n=document.getElementById(`dataActionModalTitle`),r=document.getElementById(`dataActionModalDesc`),i=document.getElementById(`dataActionMetaInfo`),a=document.getElementById(`dataDropzoneWrap`),o=document.getElementById(`dataDropzoneInput`),s=document.getElementById(`dataDropzoneTitle`),c=document.getElementById(`dataDropzoneHint`),l=document.getElementById(`dataActionPrimaryBtn`);if(t&&n&&r&&l){if(o&&(o.value=``),Ur(),e===`export`){if(n.textContent=`📤 تصدير بيانات الجهاز (JSON)`,Ze?(r.textContent=`⛔ التصدير معطّل: IndexedDB أو WebCrypto غير متاح لتوقيع الحزمة رقمياً. لا يُسمح بتصدير بيانات غير موقّعة بصمت.`,l.disabled=!0,l.className=`px-5 py-2 rounded-xl bg-slate-300 text-slate-600 text-xs sm:text-sm font-extrabold cursor-not-allowed`):Qe?(r.textContent=`⛔ التصدير متوقف: تغيّر مفتاح التوقيع الرقمي لهذا الجهاز. الخطوات المطلوبة: (1) انتقل إلى الإعداد ← الصناديق ← تصدير ملف تعريف هذا الجهاز الجديد، (2) سجّله لدى المنسق، ثم أعد التصدير.`,l.disabled=!0,l.className=`px-5 py-2 rounded-xl bg-slate-300 text-slate-600 text-xs sm:text-sm font-extrabold cursor-not-allowed`):(r.textContent=`يُصدر هذا الخيار ملف JSON يحتوي على الصناديق والأوراق وسجل الأحداث المتسلسل (SHA-256)، ويُوقَّع رقمياً بمفتاح الجهاز (ECDSA P-256) لنقله عبر USB أو الشبكة المحلية إلى جهاز المنسق.`,l.disabled=!1,l.className=`px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-extrabold`),i){i.classList.remove(`hidden`);let e=(V.events||[]).length,t=e>0?V.events[e-1].hash:`0`.repeat(64);i.textContent=`معرّف الجهاز: ${F.slice(0,8)}... | الصناديق: ${(V.boxes||[]).length} | الأوراق: ${(V.ballots||[]).length} | الأحداث: ${e} | سلسلة: ${t.slice(0,12)}...`,ge({chainHead:t,eventCount:e}).then(e=>{zr===`export`&&i&&(i.textContent=`معرّف الجهاز: ${F.slice(0,8)}... | الصناديق: ${(V.boxes||[]).length} | الأوراق: ${(V.ballots||[]).length} | الأحداث: ${e.eventCount} | رمز الإغلاق: ${e.checksum} (${e.chainHead.slice(0,12)}...)`)})}a&&a.classList.add(`hidden`),l.textContent=`📤 تنزيل ملف التصدير`,l.onclick=async()=>{Ze||Qe||(Gr(),await Lr())}}else e===`merge`?(n.textContent=`🔀 دمج ملفات الأجهزة (جهاز المنسق)`,r.textContent=`ارفع ملفات التصدير (JSON) القادمة من عدة أجهزة عدّ؛ يتحقق التطبيق من تطابق الإعدادات وسلامة التوقيعات الرقمية وسلاسل الأحداث، ويرفض أي تعارض في أرقام الصناديق قبل حساب النتيجة المجمّعة.`,i&&i.classList.add(`hidden`),a&&a.classList.remove(`hidden`),o&&(o.multiple=!0),s&&(s.textContent=`اسحب ملفات الأجهزة (JSON) وأفلتها هنا، أو اضغط لاختيار عدة ملفات`),c&&(c.textContent=`يمكنك اختيار ملف واحد أو عدة ملفات معاً من أجهزة مختلفة`),l.textContent=`🔀 بدء الدمج والتحقق`,l.disabled=!1,l.className=`px-5 py-2 rounded-xl bg-civic-900 hover:bg-civic-800 text-white text-xs sm:text-sm font-extrabold`,l.onclick=async()=>{if($.length===0){W(`يرجى اختيار أو إفلات ملف JSON واحد على الأقل للدمج.`,`warning`);return}let e=[...$],{expectedBoxReceipts:t,missingReceiptBoxes:n}=Vr();Gr(),n.length>0?Yr(`⚠️ تنبيه: لم يُدخل إيصال إغلاق لبعض الصناديق`,`لم يتم إدخال إيصال إغلاق الصندوق المطبوع للصناديق التالية:\n• ${n.join(`
• `)}\n\nهل تريد المتابعة في الدمج بدون التحقق من إيصالات هذه الصناديق؟ (سيتم تسجيل هذا الاختيار في سجل المراحل).`,async()=>{await qr(e,t,n)}):await qr(e,t,[])}):e===`restore`&&(n.textContent=`📥 استعادة نسخة احتياطية (إعادة ضبط)`,r.textContent=`يستعيد هذا الخيار نسخة احتياطية كاملة (JSON) من هذا الإصدار أو من الإصدار السابق (v3). تنبيه: ستُستبدل البيانات الحالية على هذا الجهاز بعد خطوة التأكيد.`,i&&i.classList.add(`hidden`),a&&a.classList.remove(`hidden`),o&&(o.multiple=!1),s&&(s.textContent=`اسحب ملف النسخة الاحتياطية (JSON) وأفلته هنا، أو اضغط للاختيار`),c&&(c.textContent=`يتم التحقق من صحة جميع الحقول قبل استبدال البيانات`),l.textContent=`📥 استعادة النسخة`,l.disabled=!1,l.className=`px-5 py-2 rounded-xl bg-civic-900 hover:bg-civic-800 text-white text-xs sm:text-sm font-extrabold`,l.onclick=()=>{if($.length===0){W(`يرجى اختيار أو إفلات ملف النسخة الاحتياطية (JSON).`,`warning`);return}let e=$[0];Gr(),Jr(e)});t.classList.remove(`hidden`)}}function Gr(){let e=document.getElementById(`dataActionModal`);e&&e.classList.add(`hidden`),$=[],zr=``}function Kr(){let e=document.getElementById(`dataDropzone`),t=document.getElementById(`dataDropzoneInput`);e&&t&&(t.addEventListener(`change`,e=>{$=Array.from(e.target&&e.target.files||[]),Ur()}),e.addEventListener(`dragover`,t=>{t.preventDefault(),e.classList.add(`border-civic-600`,`bg-civic-100`)}),e.addEventListener(`dragleave`,()=>{e.classList.remove(`border-civic-600`,`bg-civic-100`)}),e.addEventListener(`drop`,t=>{t.preventDefault(),e.classList.remove(`border-civic-600`,`bg-civic-100`);let n=Array.from(t.dataTransfer&&t.dataTransfer.files||[]);n.length!==0&&($=zr===`restore`?[n[0]]:n,Ur())}))}async function qr(e,t=null,n=[]){let r=e&&e.target,i=r?Array.from(e.target.files||[]):Array.from(e||[]);if(i.length!==0){try{for(let t of i)if(t.size>52428800){W(`الملف "${t.name}" يتجاوز الحد الأقصى المسموح به (50 ميجابايت).`,`error`),r&&(e.target.value=``);return}let a=[];for(let t of i){let n=Ce(await t.text());if(!n.ok){W(`${t.name}: ${n.error}`,`error`),r&&(e.target.value=``);return}a.push(n.value)}let o={deviceKeyRegistry:Array.isArray(V.settings?.deviceKeyRegistry)?V.settings.deviceKeyRegistry:[],...t&&Object.keys(t).length>0?{expectedBoxReceipts:t}:{}},s=await De(a,o);if(!s.ok&&s.needsConfirmation){Yr(`تحذير: استبدال تصدير أقدم لنفس الجهاز`,s.errors.join(`
`),async()=>{let e=await De(a,{allowSameDeviceReplace:!0,...o});e.ok?Rr(e,i.length,n):W(e.errors[0]||`فشل دمج الملفات.`,`error`)}),r&&(e.target.value=``);return}if(!s.ok){W(s.errors[0]||`فشل دمج الملفات؛ راجع التفاصيل.`,`error`),Yr(`فشل دمج ملفات الأجهزة`,s.errors.join(`
`),()=>{}),r&&(e.target.value=``);return}Rr(s,i.length,n)}catch{W(`تعذر قراءة أحد ملفات JSON المختارة للدمج.`,`error`)}r&&(e.target.value=``)}}function Jr(e){let t=e&&e.target,n=t?e.target.files&&e.target.files[0]:e;if(!n)return;if(n.size>52428800){W(`حجم الملف يتجاوز الحد الأقصى المسموح به (50 ميجابايت).`,`error`),t&&(e.target.value=``);return}let r=new FileReader;r.onload=async n=>{try{let r=Ce(n.target.result);if(!r.ok){W(r.error||`ملف JSON غير صالح.`,`error`),t&&(e.target.value=``);return}let i=r.value,a=Ee(i);if(!a.valid){W(a.errors[0]||`ملف JSON غير صالح.`,`error`),t&&(e.target.value=``);return}let o=a.format===`legacy`&&i.data&&typeof i.data==`object`?i.data:i;if(Array.isArray(o.events)&&o.events.length>0){let n=await j(o.events);if(!n.valid){W(`فشل استعادة النسخة: سلسلة الأحداث تالفة أو تم التلاعب بها (${n.error}).`,`error`),t&&(e.target.value=``);return}if(i.chainHead&&n.chainHead!==i.chainHead){W(`فشل استعادة النسخة: رأس سلسلة الأحداث (chainHead) لا يطابق نهاية السجل.`,`error`),t&&(e.target.value=``);return}}Yr(`تأكيد استعادة نسخة كاملة (إعادة ضبط)`,`تنبيه: استعادة النسخة ستستبدل كافة البيانات الحالية على هذا الجهاز. إذا كنت تريد دمج صناديق عدة أجهزة، استخدم زر «دمج ملفات الأجهزة». هل تريد المتابعة؟`,()=>{let e=nt(),t=Array.isArray(o.boxes)&&o.boxes.length?o.boxes:e.boxes;V={...e,...o,schemaVersion:2,deviceId:F,settings:{...e.settings,...o.settings||{}},boxes:t,activeBoxId:o.activeBoxId&&t.some(e=>e.id===o.activeBoxId)?o.activeBoxId:t[0].id,candidates:Array.isArray(o.candidates)?o.candidates:[],committeeMembers:Array.isArray(o.committeeMembers)?o.committeeMembers:[],observers:Array.isArray(o.observers)?o.observers:[],ballots:Array.isArray(o.ballots)?o.ballots:[],statusOverrides:o.statusOverrides&&typeof o.statusOverrides==`object`?o.statusOverrides:{},tallyPaused:!!o.tallyPaused,pauseLogs:Array.isArray(o.pauseLogs)?o.pauseLogs:[],tallyFinished:!!(o.tallyFinished||o.resultApproved),tallyFinishedIso:o.tallyFinishedIso||``,resultApproved:!!o.resultApproved,approvedIso:o.approvedIso||``,approvedReportSha256:o.approvedReportSha256||``,workflowLogs:Array.isArray(o.workflowLogs)?o.workflowLogs:[],reconciliation:o.reconciliation&&typeof o.reconciliation==`object`?o.reconciliation:{},events:Array.isArray(o.events)?o.events:[],mergedFromSources:Array.isArray(o.mergedFromSources)?o.mergedFromSources:null},L.clear(),ct(),H(),dt(),W(`تمت استعادة النسخة بنجاح`,`success`)})}catch{W(`تعذر قراءة الملف؛ تأكد أنه ملف JSON صحيح تم تصديره من تطبيق فرز.`,`error`)}t&&(e.target.value=``)},r.readAsText(n)}function Yr(e,t,n){document.getElementById(`confirmModalTitle`).textContent=e,document.getElementById(`confirmModalMessage`).textContent=t,qe=n,document.getElementById(`confirmModal`).classList.remove(`hidden`)}function Xr(){document.getElementById(`confirmModal`).classList.add(`hidden`),qe=null}document.getElementById(`confirmModalActionBtn`).addEventListener(`click`,()=>{typeof qe==`function`&&qe(),Xr()});function Zr(){Yr(`تأكيد أول: مسح كافة النتائج والبدء من جديد`,`سيتم مسح جميع النتائج والمرشحين والأصوات وكافة البيانات المخزنة محلياً على جهازك والبدء من جديد. هل تريد المتابعة للخطوة الثانية؟`,()=>{Qr()})}function Qr(){let e=document.getElementById(`resetConfirmWordInput`);e&&(e.value=``,e.dataset.enterBound||(e.dataset.enterBound=`1`,e.addEventListener(`keydown`,e=>{e.key===`Enter`&&(e.preventDefault(),ni())}))),ti();let t=document.getElementById(`resetWordConfirmModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function $r(){let e=document.getElementById(`resetWordConfirmModal`);e&&e.classList.add(`hidden`)}function ei(e){let t=String(e||``).trim();return t===`تأكيد`||t===`تاكيد`}function ti(){let e=document.getElementById(`resetConfirmWordInput`),t=document.getElementById(`resetConfirmWordBtn`),n=e?ei(e.value):!1;return t&&(t.disabled=!n,t.style.opacity=n?``:`0.45`,t.style.cursor=n?`pointer`:`not-allowed`),n}function ni(){if(!ti()){W(`يرجى كتابة كلمة (تأكيد) بشكل صحيح لإتمام المسح.`,`warning`);let e=document.getElementById(`resetConfirmWordInput`);e&&e.focus();return}$r();try{localStorage.removeItem(He)}catch{}typeof indexedDB<`u`&&(Be().catch(()=>{}),w().catch(()=>{})),Xe=!1,Qe=!1;let e=document.getElementById(`storageBlockedBanner`);e&&e.classList.add(`hidden`),L.clear(),V=nt(),ct(),H(),dt(),window.scrollTo({top:0,behavior:`smooth`}),W(`تم مسح كافة البيانات المخزنة محلياً والبدء من جديد`,`info`)}function ri(){let e=document.getElementById(`helpGuideModal`);e&&e.classList.remove(`hidden`)}function ii(){let e=document.getElementById(`helpGuideModal`);e&&e.classList.add(`hidden`)}function ai(){let e=document.getElementById(`aboutFarzModal`);e&&e.classList.remove(`hidden`)}function oi(){let e=document.getElementById(`aboutFarzModal`);e&&e.classList.add(`hidden`)}function si(){let e=document.getElementById(`licenseModal`);e&&e.classList.remove(`hidden`)}function ci(){let e=document.getElementById(`licenseModal`);e&&e.classList.add(`hidden`)}function li(){for(let e of[`bulkModal`,`editCandidateModal`,`printPreviewModal`,`dataActionModal`,`confirmModal`,`pauseTallyModal`,`reopenTallyModal`,`resetWordConfirmModal`,`helpGuideModal`,`aboutFarzModal`,`licenseModal`,`installPwaModal`,`zipPackageModal`]){let t=document.getElementById(e);if(t&&!t.classList.contains(`hidden`))return t}return null}function ui(){return li()!==null}document.addEventListener(`keydown`,e=>{if(e.key===`Tab`){let t=li();if(t){let n=Array.from(t.querySelectorAll(`button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])`)).filter(e=>e.offsetParent!==null);if(n.length>0){let t=n[0],r=n[n.length-1];e.shiftKey&&document.activeElement===t?(e.preventDefault(),r.focus()):!e.shiftKey&&document.activeElement===r&&(e.preventDefault(),t.focus())}return}}if(e.key===`Escape`){en(),an(),jr(),Gr(),Xr(),Wn(),pr(),$r(),ii(),oi(),ci(),vi(),Ti();return}if(e.repeat||ui()||V.stage!==`tally`)return;let t=e.target&&e.target.tagName?e.target.tagName.toUpperCase():``;if(t!==`INPUT`&&t!==`TEXTAREA`&&t!==`SELECT`){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()===`z`)e.preventDefault(),qn();else if((e.ctrlKey||e.metaKey)&&e.key===`Enter`)e.preventDefault(),Yr(`الانتقال إلى شاشة النتيجة`,`هل تريد إنهاء الفرز المباشر والانتقال إلى شاشة النتيجة؟`,()=>Zn());else if(!(e.ctrlKey||e.metaKey||e.altKey)&&!(V.tallyPaused||V.tallyFinished||V.resultApproved)){if(e.key===`0`||e.key===`٠`||e.code===`Digit0`||e.code===`Numpad0`)e.preventDefault(),Bn();else if(e.key>=`1`&&e.key<=`9`){if(V.candidates.length<=9){let t=parseInt(e.key,10)-1;V.candidates[t]&&(e.preventDefault(),An(V.candidates[t].id))}}else e.key===`Enter`?(e.preventDefault(),zn()):(e.key.toLowerCase()===`x`||e.key===`ء`||e.code===`KeyX`)&&(e.preventDefault(),Vn())}}});function di(e){return new Promise(t=>{try{let n=document.createElement(`canvas`);n.width=e,n.height=e;let r=n.getContext(`2d`);r.fillStyle=`#102a43`,r.fillRect(0,0,e,e),r.fillStyle=`#10b981`,r.font=`bold ${Math.round(e*.42)}px Cairo, sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(`فرز`,e/2,e/2),n.toBlob(e=>t(e),`image/png`)}catch{t(null)}})}async function fi(){try{if((window.location.protocol===`http:`||window.location.protocol===`https:`)&&window.location.href!==`about:srcdoc`){let e=document.getElementById(`pwaManifestLink`);e&&e.getAttribute(`href`)!==`./manifest.json`&&e.setAttribute(`href`,`./manifest.json`),`serviceWorker`in navigator&&navigator.serviceWorker.register(`./sw.js`,{scope:`./`}).catch(e=>{console.warn(`تعذر تسجيل Service Worker:`,e)});return}let e=document.getElementById(`appleTouchIconLink`),t=document.getElementById(`faviconLink`);e&&(e.href=Ge),t&&(t.href=Ge);let n=await new Promise(e=>{let t=new Image;t.onload=()=>e(!0),t.onerror=()=>e(!1),t.src=Ge}),r=[];if(n)r=[{src:Ge,sizes:`192x192`,type:`image/jpeg`,purpose:`any`},{src:Ge,sizes:`512x512`,type:`image/jpeg`,purpose:`any maskable`}];else{let[e,t]=await Promise.all([di(192),di(512)]);e&&r.push({src:URL.createObjectURL(e),sizes:`192x192`,type:`image/png`,purpose:`any`}),t&&r.push({src:URL.createObjectURL(t),sizes:`512x512`,type:`image/png`,purpose:`any maskable`})}let i={name:`فرز | تطبيق فرز أصوات الانتخابات الإلكتروني`,short_name:`فرز`,description:`تطبيق الفرز الإلكتروني للأصوات الورقية في الانتخابات واللجان - يعمل بدون إنترنت`,start_url:window.location.href,display:`standalone`,orientation:`any`,dir:`rtl`,lang:`ar`,background_color:`#f8fafc`,theme_color:`#102a43`,icons:r},a=`data:application/manifest+json;charset=utf-8,`+encodeURIComponent(JSON.stringify(i)),o=document.getElementById(`pwaManifestLink`);o&&o.setAttribute(`href`,a)}catch(e){console.warn(`تعذر إعداد ملف تعريف PWA الديناميكي:`,e)}}function pi(){return window.matchMedia(`(display-mode: standalone)`).matches||window.navigator.standalone===!0}function mi(){let e=navigator.userAgent||``,t=`desktop`;/iPad|iPhone|iPod/.test(e)||navigator.platform===`MacIntel`&&navigator.maxTouchPoints>1?t=`ios`:/Android/i.test(e)&&(t=`android`);let n={android:document.getElementById(`pwaGuideAndroid`),ios:document.getElementById(`pwaGuideIos`),desktop:document.getElementById(`pwaGuideDesktop`)};Object.entries(n).forEach(([e,n])=>{if(!n)return;let r=n.querySelector(`.device-current-badge`);e===t?(n.classList.add(`border-emerald-500`,`bg-emerald-50`),r&&r.classList.remove(`hidden`)):(n.classList.remove(`border-emerald-500`,`bg-emerald-50`),r&&r.classList.add(`hidden`))})}function hi(){let e=document.getElementById(`pwaConnectionBadge`);e&&(navigator.onLine?(e.className=`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200/80`,e.innerHTML=`<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span><span>جاهز للعمل بدون إنترنت</span>`):(e.className=`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200`,e.innerHTML=`<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span><span>وضع الأوفلاين (محفوظ محلياً)</span>`))}function gi(){let e=pi(),t=document.getElementById(`nativeInstallPromptBox`),n=document.getElementById(`alreadyInstalledBox`),r=document.getElementById(`installPwaBtnLabel`),i=document.getElementById(`pwaSwStatusTitle`),a=document.getElementById(`pwaSwStatusSub`),o=document.getElementById(`pwaPromoBanner`);if(n&&n.classList.toggle(`hidden`,!e),t&&t.classList.toggle(`hidden`,e||!I),r&&(r.textContent=e?`مثبّت ✓`:I?`تثبيت التطبيق الآن`:`تثبيت التطبيق`),i&&a&&(e?(i.textContent=`✓ مُثبّت ويعمل`,a.textContent=`وضع التطبيق المستقل`):(i.textContent=`جاهز للتثبيت`,a.textContent=`Standalone PWA`)),o){let t=localStorage.getItem(We)===`1`;o.classList.toggle(`hidden`,e||t)}}function _i(){mi(),gi();let e=document.getElementById(`installPwaModal`);e&&e.classList.remove(`hidden`)}function vi(){let e=document.getElementById(`installPwaModal`);e&&e.classList.add(`hidden`);try{localStorage.setItem(Ue,`1`)}catch{}}function yi(){let e=document.getElementById(`pwaPromoBanner`);e&&e.classList.add(`hidden`);try{localStorage.setItem(We,`1`)}catch{}}async function bi(){if(!I)_i();else try{I.prompt();let e=await I.userChoice;e&&e.outcome===`accepted`&&(W(`جاري تثبيت تطبيق (فرز) على جهازك...`,`success`),vi())}catch(e){console.warn(`تعذر تشغيل مطالبة التثبيت:`,e)}finally{I=null,gi()}}function xi(){I?bi():_i()}window.addEventListener(`beforeinstallprompt`,e=>{e.preventDefault(),I=e,gi()}),window.addEventListener(`appinstalled`,()=>{I=null,gi(),vi(),W(`تم تثبيت تطبيق (فرز) على جهازك بنجاح!`,`success`)}),window.addEventListener(`online`,hi),window.addEventListener(`offline`,hi);function Si(e){let t=new TextEncoder,n=new Uint32Array(256);for(let e=0;e<256;e++){let t=e;for(let e=0;e<8;e++)t=t&1?0xedb88320^t>>>1:t>>>1;n[e]=t>>>0}function r(e){let t=0xffffffff;for(let r=0;r<e.length;r++)t=n[(t^e[r])&255]^t>>>8;return(t^0xffffffff)>>>0}let i=new Date,a=(i.getHours()&31)<<11|(i.getMinutes()&63)<<5|Math.floor(i.getSeconds()/2)&31,o=(Math.max(1980,i.getFullYear())-1980&127)<<9|(i.getMonth()+1&15)<<5|i.getDate()&31,s=[],c=[],l=0;for(let n of e){let e=t.encode(n.name),i=t.encode(n.content),u=r(i),d=i.length,f=new Uint8Array(30+e.length),p=new DataView(f.buffer);p.setUint32(0,67324752,!0),p.setUint16(4,20,!0),p.setUint16(6,2048,!0),p.setUint16(8,0,!0),p.setUint16(10,a,!0),p.setUint16(12,o,!0),p.setUint32(14,u,!0),p.setUint32(18,d,!0),p.setUint32(22,d,!0),p.setUint16(26,e.length,!0),p.setUint16(28,0,!0),f.set(e,30),s.push(f,i);let m=new Uint8Array(46+e.length),h=new DataView(m.buffer);h.setUint32(0,33639248,!0),h.setUint16(4,20,!0),h.setUint16(6,20,!0),h.setUint16(8,2048,!0),h.setUint16(10,0,!0),h.setUint16(12,a,!0),h.setUint16(14,o,!0),h.setUint32(16,u,!0),h.setUint32(20,d,!0),h.setUint32(24,d,!0),h.setUint16(28,e.length,!0),h.setUint16(30,0,!0),h.setUint16(32,0,!0),h.setUint16(34,0,!0),h.setUint16(36,0,!0),h.setUint32(38,0,!0),h.setUint32(42,l,!0),m.set(e,46),c.push(m),l+=f.length+i.length}let u=c.reduce((e,t)=>e+t.length,0),d=new Uint8Array(22),f=new DataView(d.buffer);return f.setUint32(0,0x6054b50,!0),f.setUint16(4,0,!0),f.setUint16(6,0,!0),f.setUint16(8,e.length,!0),f.setUint16(10,e.length,!0),f.setUint32(12,u,!0),f.setUint32(16,l,!0),f.setUint16(20,0,!0),new Blob([...s,...c,d],{type:`application/zip`})}function Ci(){let e=document.documentElement.cloneNode(!0);[`bulkModal`,`editModal`,`printPreviewModal`,`confirmModal`,`installPwaModal`,`zipPackageModal`].forEach(t=>{let n=e.querySelector(`#`+t);n&&n.classList.add(`hidden`)});let t=e.querySelector(`#pwaManifestLink`);t&&t.setAttribute(`href`,`./manifest.json`);let n=e.querySelector(`#toastContainer`);return n&&(n.innerHTML=``),`<!DOCTYPE html>
`+e.outerHTML}var wi=[];function Ti(){let e=document.getElementById(`zipPackageModal`);e&&e.classList.add(`hidden`)}function Ei(e){let t=wi[e];if(!t)return;let n=new Blob([t.content],{type:`text/plain;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=t.shortName,document.body.appendChild(i),i.click(),document.body.removeChild(i),setTimeout(()=>URL.revokeObjectURL(r),1e3),W(`تم تنزيل ${t.shortName}`,`success`)}function Di(e){let t=wi[e];if(!t)return;let n=document.createElement(`textarea`);n.value=t.content,n.style.position=`fixed`,n.style.opacity=`0`,document.body.appendChild(n),n.select();try{document.execCommand(`copy`),W(`تم نسخ محتوى ${t.shortName} إلى الحافظة`,`success`)}catch{W(`تعذر النسخ التلقائي.`,`warning`)}document.body.removeChild(n)}function Oi(e){return new Promise(t=>{let n=new FileReader;n.onloadend=()=>t(n.result||`#`),n.onerror=()=>t(`#`),n.readAsDataURL(e)})}async function ki(){let t=`const CACHE_NAME = 'farz-pwa-v3';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  '${Ge}'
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
`,n=JSON.stringify({name:`فرز | تطبيق فرز أصوات الانتخابات الإلكتروني`,short_name:`فرز`,description:`تطبيق الفرز الإلكتروني للأصوات الورقية في الانتخابات واللجان - يعمل بدون إنترنت`,start_url:`./index.html`,scope:`./`,display:`standalone`,orientation:`any`,dir:`rtl`,lang:`ar`,background_color:`#f8fafc`,theme_color:`#102a43`,categories:[`utilities`,`productivity`],icons:[{src:Ge,sizes:`192x192`,type:`image/jpeg`,purpose:`any`},{src:Ge,sizes:`512x512`,type:`image/jpeg`,purpose:`any maskable`}]},null,2);try{wi=[{name:`farz-app/index.html`,shortName:`index.html`,desc:`الصفحة الرئيسية والتطبيق الكامل`,content:Ci()},{name:`farz-app/manifest.json`,shortName:`manifest.json`,desc:`ملف تعريف PWA وأيقونة التطبيق`,content:n},{name:`farz-app/sw.js`,shortName:`sw.js`,desc:`ملف العمل بدون إنترنت (Service Worker)`,content:t},{name:`farz-app/README.md`,shortName:`README.md`,desc:`دليل التشغيل والرفع على الاستضافة`,content:`# تطبيق (فرز) — نظام فرز أصوات الانتخابات الإلكتروني (PWA)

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
`}];let r=Si(wi),i=URL.createObjectURL(r),a=await Oi(r),o=document.getElementById(`directZipBlobLink`),s=document.getElementById(`directZipDataLink`);o&&(i?(o.href=i,o.classList.remove(`hidden`)):(o.removeAttribute(`href`),o.classList.add(`hidden`))),s&&(a?(s.href=a,s.classList.remove(`hidden`)):(s.removeAttribute(`href`),s.classList.add(`hidden`)));let c=document.getElementById(`zipFilesListContainer`);c&&(c.innerHTML=wi.map((t,n)=>`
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
          `).join(``));let l=document.getElementById(`zipPackageModal`);l&&l.classList.remove(`hidden`);let u=document.createElement(`a`);u.href=i,u.download=`farz-pwa-app.zip`,document.body.appendChild(u),u.click(),document.body.removeChild(u),W(`تم تجهيز حزمة التطبيق المضغوطة (farz-pwa-app.zip)!`,`success`)}catch(e){console.error(`خطأ أثناء إنشاء ملف ZIP:`,e),W(`حدث خطأ أثناء تجهيز الملف المضغوط.`,`error`)}}async function Ai(){let e=document.getElementById(`storagePersistBadge`);if(!navigator.storage||typeof navigator.storage.persist!=`function`)e&&(e.textContent=`تخزين محلي (يُنصح بالتصدير)`);else try{let t=await navigator.storage.persisted()||await navigator.storage.persist();e&&(e.textContent=t?`🔒 تخزين محمي`:`⚠️ تخزين مؤقت — صدّر دورياً`)}catch{e&&(e.textContent=`تخزين محلي`)}}async function ji(){if(!Array.isArray(V.events)||V.events.length===0)return;let e=await j(V.events);if(!e.valid){W(`تحذير أمني: ${e.error}`,`error`);return}let t=ne(V.events);t.ballots.length!==V.ballots.length&&(W(`تنبيه: تم اكتشاف اختلاف بين سجل الأحداث وقائمة الأوراق؛ تمت المزامنة من سجل الأحداث.`,`warning`),V.ballots=t.ballots,H(),dt())}var Mi=`farz_legal_consent_v1`;function Ni(){try{let e=localStorage.getItem(Mi);if(!e)return!1;let t=JSON.parse(e);return!!(t&&t.accepted===!0)}catch{return!1}}function Pi(){let e=document.getElementById(`consentTermsLicenseCheck`),t=document.getElementById(`consentPrivacyCookiesCheck`),n=document.getElementById(`acceptLegalConsentBtn`);n&&(n.disabled=!(e&&e.checked&&t&&t.checked))}function Fi(){let e=document.getElementById(`consentTermsLicenseCheck`),t=document.getElementById(`consentPrivacyCookiesCheck`);if(!(e&&e.checked&&t&&t.checked)){W(`يرجى الموافقة على الشروط والرخصة وسياسات الخصوصية للمتابعة.`,`warning`);return}try{localStorage.setItem(Mi,JSON.stringify({accepted:!0,version:`2026-12-14`,ts:new Date().toISOString()}))}catch{}let n=document.getElementById(`legalConsentModal`);n&&n.classList.add(`hidden`)}function Ii(){window.location.assign(`https://fakhr.me`)}function Li(){if(Ni())return;let e=document.getElementById(`legalConsentModal`);e&&(e.classList.remove(`hidden`),Pi())}function Ri(e){[{id:`privacy`,btnId:`legalTabPrivacy`,panelId:`legalPanelPrivacy`},{id:`terms`,btnId:`legalTabTerms`,panelId:`legalPanelTerms`},{id:`cookies`,btnId:`legalTabCookies`,panelId:`legalPanelCookies`}].forEach(t=>{let n=document.getElementById(t.btnId),r=document.getElementById(t.panelId),i=t.id===e;r&&r.classList.toggle(`hidden`,!i),n&&(n.className=i?`px-3 py-1.5 rounded-xl text-xs font-extrabold transition bg-civic-900 text-white`:`px-3 py-1.5 rounded-xl text-xs font-extrabold transition bg-white text-slate-700 border border-slate-200 hover:bg-slate-100`)})}function zi(e=`privacy`){Ri(e);let t=document.getElementById(`legalDocsModal`);t&&t.classList.remove(`hidden`)}function Bi(){let e=document.getElementById(`legalDocsModal`);e&&e.classList.add(`hidden`)}function Vi(e){let t=document.getElementById(`recPhysical_${e}`);t&&Sr(e,t.value)}function Hi(){ii(),ai()}function Ui(){let e=(e,t)=>{let n=e.dataset.val;if(n===`this`)return e;if(n===`value`)return e.value;if(n===`checked`)return e.checked;if(n===`int0`)return parseInt(e.value,10)||0;if(n===`int1`)return Math.max(1,parseInt(e.value,10)||1);if(n===`float0`)return Math.max(0,parseFloat(e.value)||0);if(n===`event`)return t};[`click`,`change`,`input`,`submit`].forEach(t=>{document.addEventListener(t,n=>{if(t===`click`&&n.target&&n.target.hasAttribute&&n.target.hasAttribute(`data-backdrop-close`)){let e=n.target.getAttribute(`data-backdrop-close`),t=window[e];typeof t==`function`&&t();return}let r=n.target&&n.target.closest?n.target.closest(`[data-ev="${t}"][data-fn]`):null;if(!r)return;let i=r.dataset.fn,a=window[i];if(typeof a!=`function`)return;t===`submit`&&n.preventDefault();let o=r.dataset.arg!==void 0,s=r.dataset.arg2!==void 0,c=r.dataset.val!==void 0;o&&s?a(Number(r.dataset.arg),Number(r.dataset.arg2)):o&&c?a(r.dataset.arg,e(r,n)):o?a(i===`downloadSinglePackageFile`||i===`copySinglePackageFile`?Number(r.dataset.arg):r.dataset.arg):c?a(e(r,n)):a()})}),document.addEventListener(`error`,e=>{let t=e.target;t&&t.dataset&&t.dataset.imgFallback&&(t.dataset.imgFallback===`next`?(t.classList.add(`hidden`),t.nextElementSibling&&t.nextElementSibling.classList.remove(`hidden`)):t.dataset.imgFallback===`hide`&&(t.style.display=`none`))},!0)}async function Wi(){if(typeof indexedDB>`u`)Ze=!0;else try{let e=await ze();if(e){let t=nt();V={...t,...e,settings:{...t.settings,...e.settings||{}},boxes:Array.isArray(e.boxes)&&e.boxes.length?e.boxes:t.boxes,candidates:Array.isArray(e.candidates)?e.candidates:[],committeeMembers:Array.isArray(e.committeeMembers)?e.committeeMembers:[],observers:Array.isArray(e.observers)?e.observers:[],ballots:Array.isArray(e.ballots)?e.ballots:[],events:Array.isArray(e.events)?e.events:[]},V.statusOverrides=re(V.events),V.tieDecisions=ie(V.events),dt()}else{let e=localStorage.getItem(He);if(e){try{localStorage.setItem(`${He}_migrated_backup`,e)}catch{}let t=await Ve(V);t.migrated&&t.eventCount>0&&W(`تم ترحيل البيانات (${t.eventCount} حدثاً) إلى IndexedDB بنجاح مع الاحتفاظ بنسخة احتياطية.`,`info`)}}}catch(e){console.error(`فشل تهيئة أو ترحيل IndexedDB:`,e),$e(e&&e.message?e.message:`تعذر فتح قاعدة بيانات IndexedDB`)}}window.addEventListener(`DOMContentLoaded`,()=>{Ui();{let e=document.getElementById(`loadSampleDataBtn`);e&&e.remove()}ct(),hi(),fi(),gi(),Ai(),Kr(),Wi().then(()=>ji()).then(()=>Ir()),dt(),Li(),rt&&W(`تحذير: تعذر قراءة البيانات المحفوظة السابقة (تم حفظ نسخة احتياطية خام منها في المتصفح) — بدأ التطبيق بحالة جديدة.`,`error`)}),window.__FARZ_SIMULATE_IDB_FAIL__=e=>Ne(e),Object.assign(window,{acceptLegalConsent:Fi,addBox:Ct,addSampleCandidates:nn,clearCurrentSelection:jn,closeBulkModal:en,closeAboutModal:oi,closeConfirmModal:Xr,closeDataActionModal:Gr,closeEditModal:an,closeHelpModal:ii,closeInstallPwaModal:vi,closeKeyBackupModal:At,closeLegalDocsModal:Bi,closeLicenseModal:ci,closePauseTallyModal:Wn,closePrintPreviewModal:jr,closeReopenTallyModal:pr,closeResetWordConfirmModal:$r,closeStatusOverrideModal:tr,closeZipPackageModal:Ti,addDraftQuotaFromForm:Ht,addListFromForm:qt,addOfficeFromForm:Wt,assignCandidateToList:Yt,confirmApproveResults:hr,handleOfficeVoteMethodUi:It,moveOffice:Kt,removeList:Jt,removeOffice:Gt,resolveTieDecision:br,setActiveTallyOffice:Ln,toggleTallyListSelection:Rn,confirmBoxPhysicalCount:Vi,confirmPauseTally:Gn,confirmReopenTally:mr,confirmResetAll:Zr,confirmStatusOverride:nr,copyReportText:Pr,copySinglePackageFile:Di,declineLegalConsent:Ii,deleteBallotById:Jn,dismissPwaBanner:yi,downloadFullAppZip:ki,downloadPrintHtml:Nr,downloadSinglePackageFile:Ei,executeResetAll:ni,exportBackupJson:Lr,exportDeviceEnrollment:Mt,exportCsv:Fr,finishTallyAndShowResults:Zn,finishTallyProcess:dr,generateQuickBoxes:wt,goToNextBox:Xn,handleAddCandidate:Qt,handleAddCommitteeMember:un,handleAddObserver:gn,handleCoordinatorMergeFiles:qr,handleEnrollmentFilesImport:Nt,handleObserverCandidateSelectChange:hn,handleObserverRoleChange:pn,handlePauseResumeClick:Hn,handleSmartPwaInstallClick:xi,importBackupJson:Jr,importResultsApprovalFromSetup:lr,importResultsTallyEndFromSetup:or,moveBox:Et,moveCandidate:sn,nextSetupStep:Cn,openBulkModal:$t,openAboutFromHelp:Hi,openAboutModal:ai,openDataActionModal:Wr,openEditModal:rn,openHelpModal:ri,openInstallPwaModal:_i,openKeyBackupModal:kt,openLegalDocsModal:zi,openLicenseModal:si,openPrintPreviewModal:Ar,openReopenTallyModal:fr,prevSetupStep:wn,printOfficialReportNow:Mr,recordBlankBallot:Bn,recordInvalidBallot:Vn,recordValidBallot:zn,removeBox:Tt,removeCandidate:cn,removeCommitteeMember:dn,removeDraftQuota:Ut,removeEnrolledDevice:Pt,removeObserver:_n,resumeTally:Kn,saveBulkCandidates:tn,saveEditCandidate:on,saveReconciliationOverride:Cr,selectActiveBox:Yn,setBoxMode:St,setCandidateStatusOverride:er,setElectionDurationMode:yt,setResultsApprovalNow:cr,setResultsTallyEndNow:ar,setSetupStep:Sn,startTallyStage:ut,submitKeyBackupAction:jt,switchLegalDocTab:Ri,switchStage:lt,toggleCandidateSelection:An,toggleQuorumSetting:ht,toggleSound:st,toggleTallyEndAuto:xt,triggerNativePwaInstall:bi,undoLastBallot:qn,updateBallotChoicesMode:yn,updateBoxPhysicalCount:Sr,updateCandidateListSelect:Zt,updateLegalConsentButtonState:Pi,updateMinVotesType:_t,updateResultsApprovalManual:ur,updateResultsTallyEndManual:sr,updateSetting:mt,validateResetConfirmWord:ti});