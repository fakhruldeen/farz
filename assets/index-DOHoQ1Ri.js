(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();function e(e){return String(e??``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function t(e,t,n){let r={};return(t||[]).forEach(e=>{r[e.id]=0}),(e||[]).forEach(e=>{e.type===n&&Array.isArray(e.candidateIds)&&e.candidateIds.forEach(e=>{r[e]!==void 0&&r[e]++})}),r}function n(e,n){return t(e,n,`valid`)}function r(e,n){return t(e,n,`invalid`)}function i(e,t){let n=t||{};if((n.ballotChoicesMode===`exact`?`exact`:`range`)==`exact`){let t=Math.max(1,parseInt(n.exactChoices,10)||1),r=e===t;return{valid:r,reason:r?``:`عدد المختارين (${e}) لا يطابق العدد الثابت المطلوب (${t}) لاعتبار الصوت صحيحاً`,badgeText:`المختار: ${e} (المطلوب بالضبط: ${t})`}}let r=Math.max(0,parseInt(n.minChoices,10)||0),i=Math.max(0,parseInt(n.maxChoices,10)||0),a=e>0,o=``;e>0&&r>0&&e<r?(a=!1,o=`عدد المختارين (${e}) أقل من الحد الأدنى المطلوب (${r}) لاعتبار الصوت صحيحاً`):e>0&&i>0&&e>i&&(a=!1,o=`عدد المختارين (${e}) تجاوز الحد الأقصى المسموح به (${i}) لاعتبار الصوت صحيحاً`);let s=`المختار: ${e}`;return r>1&&i>0?s=`المختار: ${e} (من ${r} إلى ${i})`:i>0?s=`المختار: ${e} / ${i}`:r>1&&(s=`المختار: ${e} (الحد الأدنى: ${r})`),{valid:a,reason:o,badgeText:s}}function a(e,t,n){let r={};return(e||[]).forEach(e=>{let i={},a={};(n||[]).forEach(e=>{i[e.id]=0,a[e.id]=0});let o=0,s=0,c=0,l=0,u=0,d=(t||[]).filter(t=>t.boxId===e.id);d.forEach(e=>{e.type===`valid`?(c++,(e.candidateIds||[]).forEach(e=>{i[e]!==void 0&&(i[e]++,o++)})):e.type===`blank`?l++:e.type===`invalid`&&(u++,(e.candidateIds||[]).forEach(e=>{a[e]!==void 0&&(a[e]++,s++)}))});let f=(n||[]).map(e=>{let t=i[e.id]||0,n=a[e.id]||0,r=c>0?(t/c*100).toFixed(1):`0.0`;return{...e,votes:t,invalidVotes:n,pctValid:r}}).sort((e,t)=>t.votes-e.votes);r[e.id]={validMap:i,invalidMap:a,ranked:f,totalValidVotes:o,totalInvalidVotes:s,totalBallots:d.length,validBallots:c,blankBallots:l,invalidBallots:u}}),r}function o(e){let t=e.ballots||[],i=e.candidates||[],a=e.settings||{},o=e.statusOverrides||{},s=t.length,c=t.filter(e=>e.type===`valid`).length,l=t.filter(e=>e.type===`blank`).length,u=t.filter(e=>e.type===`invalid`).length,d=parseInt(a.eligibleVoters,10)||0,f=d>0?(s/d*100).toFixed(1):null,p=!!a.quorumEnabled,m=parseInt(a.quorumMinAttendees,10)||0,h=!p||s>=m,g=0;a.minVotesType===`fixed`?g=Math.ceil(parseFloat(a.minVotesValue)||0):a.minVotesType===`pct_attendees`?g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*s):a.minVotesType===`pct_eligible`&&d>0?g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*d):a.minVotesType===`pct_valid`&&(g=Math.ceil((parseFloat(a.minVotesValue)||0)/100*c));let _=n(t,i),v=r(t,i),y=i.map(e=>{let t=_[e.id]||0,n=v[e.id]||0,r=c>0?(t/c*100).toFixed(1):`0.0`;return{...e,votes:t,invalidVotes:n,pctValid:r}}).sort((e,t)=>t.votes-e.votes),b=Math.max(1,parseInt(a.winnersCount,10)||1);return y.forEach((e,t)=>{if(!h)e.autoStatus=`no_quorum`;else if(e.votes===0)e.autoStatus=`lost`;else if(!(g<=0||e.votes>=g))e.autoStatus=t<b?`runoff`:`lost`;else if(t<b){let t=y[b-1]?.votes??0;e.autoStatus=y.length>b&&y[b].votes===t&&e.votes===t?`runoff`:`winner`}else{let t=y[b-1]?.votes??0;e.autoStatus=t>0&&(g<=0||t>=g)&&e.votes===t?`runoff`:`lost`}}),y.forEach(e=>{let t=o[e.id];e.finalStatus=t&&t!==`auto`?t:e.autoStatus}),{totalBallots:s,validBallots:c,blankBallots:l,invalidBallots:u,eligible:d,turnoutPct:f,quorumEnabled:p,quorumMin:m,quorumMet:h,requiredMinVotes:g,ranked:y}}function s({ranked:e=[],validBallots:t=0,seatRules:n=[],listRules:r=[],quotaRules:i=[],taxonomyOverrides:a={}}){let o=e.filter(e=>e.finalStatus===`winner`).length,s={ok:`مستوفي ✓`,below_min:`أقل من الحد الأدنى`,above_max:`تجاوز الحد الأعلى`,below_target:`أقل من المطلوب`},c=(n,r,i)=>!Array.isArray(n)||n.length===0?[]:n.filter(e=>e&&typeof e.name==`string`&&e.name.trim()).map(n=>{let c=n.name.trim(),l=n.targetMode===`percent`?`percent`:`count`,u=n.targetValue!==``&&n.targetValue!==null&&n.targetValue!==void 0?Math.max(0,Number(n.targetValue)||0):null,d=n.min!==``&&n.min!==null&&n.min!==void 0?Math.max(0,Number(n.min)||0):null,f=n.max!==``&&n.max!==null&&n.max!==void 0?Math.max(0,Number(n.max)||0):null,p=e.filter(e=>String(e[r]||``).trim()===c),m=p.reduce((e,t)=>e+(t.votes||0),0),h=p.reduce((e,t)=>e+(t.invalidVotes||0),0),g=p.filter(e=>e.finalStatus===`winner`).length,_=t>0?(m/t*100).toFixed(1):`0.0`,v=o>0?(g/o*100).toFixed(1):`0.0`,y=l===`percent`?Number(v):g,b=`ok`;d!==null&&y+1e-9<d?b=`below_min`:f!==null&&y-1e-9>f?b=`above_max`:u!==null&&u>0&&y+1e-9<u&&(b=`below_target`);let x=a&&a[`${i}:${c}`]||null,S=x&&x.winnersOverride!==null&&x.winnersOverride!==void 0&&x.winnersOverride!==``?Math.max(0,parseInt(x.winnersOverride,10)||0):g,C=o>0?(S/o*100).toFixed(1):`0.0`,w=x&&x.statusOverride&&x.statusOverride!==`auto`&&s[x.statusOverride]?x.statusOverride:b,T=s[w]||`مستوفي ✓`,E=!!(x&&(x.statusOverride&&x.statusOverride!==`auto`||x.winnersOverride!==null&&x.winnersOverride!==void 0&&x.winnersOverride!==``)),D=x&&x.reason?String(x.reason):``;return{id:n.id||c,categoryKey:i,name:c,targetMode:l,targetValue:u,min:d,max:f,candidatesCount:p.length,autoWinnersCount:g,winnersCount:S,votes:m,invalidVotes:h,pctVotes:_,pctWinners:C,autoStatus:b,autoStatusLabel:s[b]||`مستوفي ✓`,status:w,statusLabel:T,overridden:E,overrideReason:D,winnerNames:p.filter(e=>e.finalStatus===`winner`).map(e=>e.name),candidates:p.map(e=>({id:e.id,name:e.name,symbol:e.symbol||``,votes:e.votes||0,invalidVotes:e.invalidVotes||0,pctValid:e.pctValid||`0.0`,finalStatus:e.finalStatus||`lost`,seatName:e.seatName||``,listName:e.listName||``,quotaName:e.quotaName||``}))}}),l=c(n,`seatName`,`seat`),u=c(r,`listName`,`list`).sort((e,t)=>t.votes-e.votes),d=c(i,`quotaName`,`quota`);return{seats:l,lists:u,quotas:d,hasAny:l.length>0||u.length>0||d.length>0}}var c=`farz_device_id_v1`,l=`farz_crypto_v1`,u=`keys`,d=`device_signing_keypair`;function f(e){if(typeof e!=`object`||!e)return JSON.stringify(e);if(Array.isArray(e))return`[`+e.map(e=>f(e)).join(`,`)+`]`;let t=Object.keys(e).sort(),n=[];for(let r of t)e[r]!==void 0&&n.push(JSON.stringify(r)+`:`+f(e[r]));return`{`+n.join(`,`)+`}`}async function p(e){let t=new TextEncoder().encode(String(e??``)),n=await crypto.subtle.digest(`SHA-256`,t);return Array.from(new Uint8Array(n)).map(e=>e.toString(16).padStart(2,`0`)).join(``)}async function m(e){return!e||typeof e!=`object`?``:p(f(e.kty===`EC`?{crv:e.crv||``,kty:e.kty,x:e.x||``,y:e.y||``}:e))}function h(e=typeof localStorage<`u`?localStorage:null){if(e){let t=e.getItem(c);if(t&&typeof t==`string`&&t.length>=8)return t}let t=crypto.randomUUID();if(e)try{e.setItem(c,t)}catch{}return t}function g(e,t){return`${e}_${String(t||`local`).replace(/[^a-zA-Z0-9-]/g,``).slice(0,8)||`local`}_${crypto.randomUUID()}`}function _(e){let t=``;for(let n=0;n<e.length;n++)t+=String.fromCharCode(e[n]);return btoa(t)}function v(e){let t=atob(e),n=new Uint8Array(t.length);for(let e=0;e<t.length;e++)n[e]=t.charCodeAt(e);return n}function y(){return new Promise((e,t)=>{if(typeof indexedDB>`u`){t(Error(`IndexedDB unavailable`));return}let n=indexedDB.open(l,1);n.onupgradeneeded=()=>{let e=n.result;e.objectStoreNames.contains(u)||e.createObjectStore(u)},n.onsuccess=()=>e(n.result),n.onerror=()=>t(n.error||Error(`IndexedDB open failed`))})}function b(e,t){return new Promise((n,r)=>{let i=e.transaction(u,`readonly`).objectStore(u).get(t);i.onsuccess=()=>n(i.result||null),i.onerror=()=>r(i.error)})}function x(e,t,n){return new Promise((r,i)=>{let a=e.transaction(u,`readwrite`).objectStore(u).put(n,t);a.onsuccess=()=>r(),a.onerror=()=>i(a.error)})}var S=`farz_signing_pub_thumbprint_v1`,C=`key_rotation_state`;async function w(e=typeof localStorage<`u`?localStorage:null){if(typeof crypto>`u`||!crypto.subtle||typeof indexedDB>`u`)return null;try{let t=await y(),n=await b(t,d),r=await b(t,C);if(n&&n.privateKey&&n.publicKeyJwk){let t=await m(n.publicKeyJwk);if(e&&!e.getItem(S))try{e.setItem(S,t)}catch{}let i=!!(r&&r.rotated&&r.newThumbprint===t);return{...n,rotated:i,...i&&r.previousThumbprint?{previousThumbprint:r.previousThumbprint}:{},newThumbprint:t}}let i=e&&e.getItem(S)||``,a=await crypto.subtle.generateKey({name:`ECDSA`,namedCurve:`P-256`},!0,[`sign`,`verify`]),o=await crypto.subtle.exportKey(`jwk`,a.publicKey),s=await m(o),c={privateKey:a.privateKey,publicKeyJwk:o};await x(t,d,c);let l=!!(i&&i!==s);if(l&&await x(t,C,{rotated:!0,previousThumbprint:i,newThumbprint:s,detectedAt:new Date().toISOString()}),e)try{e.setItem(S,s)}catch{}return{...c,rotated:l,...l?{previousThumbprint:i}:{},newThumbprint:s}}catch{return null}}async function T(){try{await x(await y(),C,{rotated:!1})}catch{}}async function E(e,t,n=25e4,r=[`wrapKey`]){let i=await crypto.subtle.importKey(`raw`,new TextEncoder().encode(e),`PBKDF2`,!1,[`deriveKey`]);return crypto.subtle.deriveKey({name:`PBKDF2`,salt:t,iterations:n,hash:`SHA-256`},i,{name:`AES-GCM`,length:256},!1,r)}async function D({privateKey:e,publicKeyJwk:t,deviceId:n,passphrase:r}){if(!e||!t)throw Error(`مفتاح التوقيع غير متاح على هذا الجهاز.`);if(typeof r!=`string`||r.length<8)throw Error(`كلمة المرور يجب أن تكون 8 أحرف على الأقل.`);let i=crypto.getRandomValues(new Uint8Array(16)),a=crypto.getRandomValues(new Uint8Array(12)),o=25e4,s=await E(r,i,o,[`wrapKey`]),c=await crypto.subtle.wrapKey(`jwk`,e,s,{name:`AES-GCM`,iv:a}),l=await m(t);return{backupVersion:1,algorithm:`PBKDF2-SHA256-AES256GCM`,iterations:o,deviceId:String(n||``),thumbprint:l,publicKeyJwk:t,saltB64:_(i),ivB64:_(a),wrappedKeyB64:_(new Uint8Array(c)),exportedAt:new Date().toISOString()}}async function O({backupObj:e,passphrase:t,storage:n=typeof localStorage<`u`?localStorage:null}){if(!e||typeof e!=`object`||e.backupVersion!==1)throw Error(`ملف النسخة الاحتياطية للمفتاح غير صالح.`);if(typeof t!=`string`||t.length<8)throw Error(`يرجى إدخال كلمة المرور الصحيحة (8 أحرف على الأقل).`);let r=await m(e.publicKeyJwk);if(!r||r!==e.thumbprint)throw Error(`بصمة المفتاح العام في النسخة الاحتياطية غير متطابقة.`);let i=v(e.saltB64),a=v(e.ivB64),o=v(e.wrappedKeyB64),s=await E(t,i,Number(e.iterations)||25e4,[`unwrapKey`]),c;try{c=await crypto.subtle.unwrapKey(`jwk`,o,s,{name:`AES-GCM`,iv:a},{name:`ECDSA`,namedCurve:`P-256`},!0,[`sign`])}catch{throw Error(`تعذر فك تشفير المفتاح: كلمة المرور غير صحيحة أو الملف تالف.`)}let l=await y();if(await x(l,d,{privateKey:c,publicKeyJwk:e.publicKeyJwk}),await x(l,C,{rotated:!1}),n)try{n.setItem(S,r)}catch{}return{thumbprint:r,publicKeyJwk:e.publicKeyJwk}}async function ee(e,t){let n=new TextEncoder().encode(e),r=await crypto.subtle.sign({name:`ECDSA`,hash:{name:`SHA-256`}},t,n);return _(new Uint8Array(r))}async function te(e,t,n){try{if(!e||!t||!n)return!1;let r=await crypto.subtle.importKey(`jwk`,n,{name:`ECDSA`,namedCurve:`P-256`},!1,[`verify`]),i=new TextEncoder().encode(e),a=v(t);return await crypto.subtle.verify({name:`ECDSA`,hash:{name:`SHA-256`}},r,a,i)}catch{return!1}}var ne=`farz-encrypted-export`,re=25e4;function ie(e){return!(!e||typeof e!=`object`||Array.isArray(e)||e.format!==`farz-encrypted-export`||e.version!==1)}async function ae({pkg:e,passphrase:t}){if(!e||typeof e!=`object`)throw Error(`حزمة التصدير غير صالحة.`);if(typeof t!=`string`||t.length<12)throw Error(`كلمة مرور التشفير يجب أن تكون 12 حرفاً على الأقل.`);let n=crypto.getRandomValues(new Uint8Array(16)),r=crypto.getRandomValues(new Uint8Array(12)),i=await E(t,n,re,[`encrypt`]),a=new TextEncoder().encode(JSON.stringify(e)),o=await crypto.subtle.encrypt({name:`AES-GCM`,iv:r},i,a);return{format:ne,version:1,kdf:{name:`PBKDF2`,hash:`SHA-256`,iterations:re,saltB64:_(n)},cipher:{name:`AES-GCM`,ivB64:_(r)},ciphertextB64:_(new Uint8Array(o)),encryptedAt:new Date().toISOString()}}async function oe({container:e,passphrase:t}){if(!ie(e))throw Error(`تنسيق الملف المشفّر غير معروف أو غير مدعوم.`);if(typeof t!=`string`||!t)throw Error(`يرجى إدخال كلمة مرور فك التشفير.`);let n=e.kdf||{},r=e.cipher||{};if(!n.saltB64||!r.ivB64||!e.ciphertextB64)throw Error(`بيانات التشفير داخل الملف غير مكتملة.`);let i=v(n.saltB64),a=v(r.ivB64),o=v(e.ciphertextB64),s=await E(t,i,Number(n.iterations)||25e4,[`decrypt`]),c;try{c=await crypto.subtle.decrypt({name:`AES-GCM`,iv:a},s,o)}catch{throw Error(`كلمة المرور غير صحيحة أو تم العبث بمحتوى الملف المشفّر.`)}try{let e=new TextDecoder().decode(c);return JSON.parse(e)}catch{throw Error(`تعذر قراءة حزمة JSON بعد فك التشفير.`)}}var se=25e4;function ce(e){return typeof e==`string`&&/^\d{4,8}$/.test(e)}async function le(e,t=null){if(!ce(e))throw Error(`رمز القفل (PIN) يجب أن يتكون من 4 إلى 8 أرقام فقط.`);let n=t?v(t):crypto.getRandomValues(new Uint8Array(16)),r=await crypto.subtle.importKey(`raw`,new TextEncoder().encode(e),`PBKDF2`,!1,[`deriveBits`]),i=await crypto.subtle.deriveBits({name:`PBKDF2`,salt:n,iterations:se,hash:`SHA-256`},r,256);return{algorithm:`PBKDF2-SHA256`,iterations:se,saltB64:_(n),hashB64:_(new Uint8Array(i))}}async function ue(e,t){if(!ce(e)||!t||!t.saltB64||!t.hashB64)return!1;let n=await le(e,t.saltB64);if(n.hashB64.length!==t.hashB64.length)return!1;let r=0;for(let e=0;e<n.hashB64.length;e++)r|=n.hashB64.charCodeAt(e)^t.hashB64.charCodeAt(e);return r===0}var de=`0`.repeat(64);async function fe(e){return p(f({seq:e.seq,deviceId:e.deviceId,boxId:e.boxId??null,type:e.type,payload:e.payload??{},ts:e.ts,prevHash:e.prevHash}))}async function pe(e,{deviceId:t,boxId:n=null,type:r,payload:i={},ts:a=new Date().toISOString()}){let o=e.length>0?e[e.length-1]:null,s={seq:o?o.seq+1:1,deviceId:t,boxId:n,type:r,payload:i,ts:a,prevHash:o?o.hash:de};return s.hash=await fe(s),e.push(s),s}async function me(e){if(!Array.isArray(e))return{valid:!1,error:`سجل الأحداث ليس مصفوفة صالحة`,chainHead:de};if(e.length===0)return{valid:!0,chainHead:de};let t=de;for(let n=0;n<e.length;n++){let r=e[n];if(!r||typeof r!=`object`)return{valid:!1,error:`الحدث رقم ${n+1} غير صالح`,brokenIndex:n,chainHead:t};if(r.seq!==n+1)return{valid:!1,error:`تسلسل الحدث غير متطابق عند الموضع ${n+1}`,brokenIndex:n,chainHead:t};if(r.prevHash!==t)return{valid:!1,error:`انقطاع سلسلة التجزئة عند الحدث ${n+1}`,brokenIndex:n,chainHead:t};let i=await fe(r);if(r.hash!==i)return{valid:!1,error:`تعديل غير مصرح به في الحدث رقم ${n+1}`,brokenIndex:n,chainHead:t};t=r.hash}return{valid:!0,chainHead:t}}function he(e){let t=new Map,n=[],r=new Set,i=0,a=0;for(let o of e||[])if(o.type===`BALLOT_ADD`&&o.payload&&o.payload.ballotId){let e={id:o.payload.ballotId,type:o.payload.ballotType,candidateIds:Array.isArray(o.payload.candidateIds)?[...o.payload.candidateIds]:[],...o.payload.invalidReason?{invalidReason:o.payload.invalidReason}:{},boxId:o.boxId||o.payload.boxId||`box_1`,timestamp:o.ts};t.set(e.id,e),n.push(e.id),i++}else o.type===`BALLOT_VOID`&&o.payload&&o.payload.targetBallotId&&t.has(o.payload.targetBallotId)&&!r.has(o.payload.targetBallotId)&&(r.add(o.payload.targetBallotId),a++);let o=[];for(let e of n)r.has(e)||o.push(t.get(e));return{ballots:o,voidedIds:r,totalAdded:i,totalVoided:a}}function ge(e){let t={};for(let n of e||[]){if(!n||n.type!==`STATUS_OVERRIDE`||!n.payload)continue;let e=n.payload.candidateId,r=n.payload.newValue;e&&typeof e==`string`&&(!r||r===`auto`?delete t[e]:t[e]=r)}return t}async function _e(e,t,n={}){let r=e||{},i={title:String(r.title||``).trim(),eligibleVoters:Math.max(0,parseInt(r.eligibleVoters,10)||0),winnersCount:Math.max(1,parseInt(r.winnersCount,10)||1),ballotChoicesMode:r.ballotChoicesMode===`exact`?`exact`:`range`,minChoices:Math.max(0,parseInt(r.minChoices,10)||0),maxChoices:Math.max(0,parseInt(r.maxChoices,10)||0),exactChoices:Math.max(1,parseInt(r.exactChoices,10)||1),hideResultsDuringTally:!!r.hideResultsDuringTally,quorumEnabled:!!r.quorumEnabled,quorumMinAttendees:parseInt(r.quorumMinAttendees,10)||0,minVotesType:r.minVotesType||`none`,minVotesValue:parseFloat(r.minVotesValue)||0,electionDurationMode:r.electionDurationMode||`single`,electionStartDate:String(r.electionStartDate||``),electionEndDate:String(r.electionEndDate||``),votingOpenTime:String(r.votingOpenTime||``),votingCloseTime:String(r.votingCloseTime||``),tallyDate:String(r.tallyDate||``),tallyStartTime:String(r.tallyStartTime||``),tallyEndAuto:r.tallyEndAuto!==!1,tallyEndDate:String(r.tallyEndDate||``),tallyEndTime:String(r.tallyEndTime||``),boxMode:r.boxMode||`single`,committeeDecisionType:String(r.committeeDecisionType||``),...Array.isArray(r.seatRules)&&r.seatRules.length>0?{seatRules:r.seatRules}:{},...Array.isArray(r.listRules)&&r.listRules.length>0?{listRules:r.listRules}:{},...Array.isArray(r.quotaRules)&&r.quotaRules.length>0?{quotaRules:r.quotaRules}:{}},a=(t||[]).map(e=>({id:e.id,name:e.name,symbol:e.symbol||``}));return n.includeRegistry===!1?p(f({rules:i,candidates:a})):p(f({rules:i,candidates:a,deviceKeyRegistry:Array.isArray(r.deviceKeyRegistry)?r.deviceKeyRegistry.filter(e=>e&&typeof e.deviceId==`string`&&typeof e.thumbprint==`string`).map(e=>({deviceId:e.deviceId.trim(),thumbprint:e.thumbprint.trim()})).sort((e,t)=>e.deviceId.localeCompare(t.deviceId)):[]}))}async function ve({deviceId:e,label:t=``,publicKeyJwk:n}){if(!e||!n||typeof n!=`object`)throw Error(`معرّف الجهاز والمفتاح العام مطلوبان لإنشاء ملف تسجيل الجهاز.`);let r=await m(n);return{enrollmentVersion:1,deviceId:String(e).trim(),label:String(t||``).trim(),thumbprint:r,publicKeyJwk:n,exportedAt:new Date().toISOString()}}function ye(e){if(!e||typeof e!=`object`)return`{}`;let{signature:t,...n}=e;return f(n)}async function be({chainHead:e,eventCount:t}){let n=String(e||de),r=Number.isInteger(t)&&t>=0?t:0;return{chainHead:n,eventCount:r,checksum:(await p(`${n}:${r}`)).slice(0,8).toUpperCase()}}async function xe({state:e,deviceId:t,appVersion:n,keyPair:r=null,legalConsent:i=null}){let a=Array.isArray(e.events)?e.events:[],o=a.length>0?a[a.length-1].hash:de,s=await be({chainHead:o,eventCount:a.length}),c=Array.from(new Set([...(e.boxes||[]).map(e=>e.id),...(e.ballots||[]).map(e=>e.boxId).filter(Boolean)])),l=await _e(e.settings,e.candidates),u=new Date().toISOString(),d=i||e.legalConsent||null,f={schemaVersion:3,appVersion:n||`dev`,deviceId:t,exportedAt:u,boxIds:c,settingsFingerprint:l,...d?{legalConsent:d}:{},boxCloseReceipt:s,settings:e.settings,boxes:e.boxes||[],candidates:e.candidates||[],committeeMembers:e.committeeMembers||[],observers:e.observers||[],ballots:e.ballots||[],statusOverrides:e.statusOverrides||{},pauseLogs:e.pauseLogs||[],workflowLogs:e.workflowLogs||[],reconciliation:e.reconciliation||{},events:a,chainHead:o,signature:{status:`unsigned`,reason:`لم تتوفر مفاتيح التوقيع الرقمي`}};if(r&&r.privateKey&&r.publicKeyJwk)try{let e=await ee(ye(f),r.privateKey);f.signature={status:`signed`,algorithm:`ECDSA-P256-SHA256`,publicKeyJwk:r.publicKeyJwk,value:e}}catch(e){f.signature={status:`unsigned`,reason:e&&e.message?e.message:`تعذر توقيع الحزمة`}}return f}var Se=/^[a-zA-Z0-9_-]{1,128}$/,Ce=/^[0-9a-f]{64}$/,we=new Set([`valid`,`blank`,`invalid`]),Te=new Set([`none`,`fixed`,`pct_attendees`,`pct_eligible`,`pct_valid`]),Ee=new Set([`BALLOT_ADD`,`BALLOT_VOID`,`TALLY_PAUSE`,`TALLY_RESUME`,`TALLY_FINISH`,`TALLY_REOPEN`,`RESULT_APPROVE`,`RECONCILIATION_SET`,`RECONCILIATION_OVERRIDE`,`KEY_ROTATED`,`UNSIGNED_EXPORT_OVERRIDE`,`SCHEMA_V2_OVERRIDE`,`STATUS_OVERRIDE`,`TAXONOMY_OVERRIDE`,`CHAIN_HEAD_OVERRIDE`,`KEY_RESTORED`,`SETUP_CHANGE`,`LEGAL_CONSENT_ACCEPTED`]);function De(e,t={}){let n=t.maxBytes??52428800,r=t.maxDepth??32,i=t.maxArrayLength??2e5;if(typeof e!=`string`)return{ok:!1,error:`محتوى الملف غير صالح.`};if(new TextEncoder().encode(e).length>n)return{ok:!1,error:`حجم الملف يتجاوز الحد الأقصى المسموح به (${(n/1048576).toFixed(1).replace(/\.0$/,``)} ميجابايت).`};let a=0,o=!1,s=!1;for(let t=0;t<e.length;t++){let n=e[t];if(o)s?s=!1:n===`\\`?s=!0:n===`"`&&(o=!1);else if(n===`"`)o=!0;else if(n===`{`||n===`[`){if(a++,a>r)return{ok:!1,error:`عمق بنية JSON يتجاوز الحد الأقصى المسموح به (${r}).`}}else(n===`}`||n===`]`)&&(a=Math.max(0,a-1))}let c;try{c=JSON.parse(e)}catch{return{ok:!1,error:`تعذر تحليل ملف JSON؛ تأكد من سلامة تنسيق الملف.`}}let l=[c];for(;l.length>0;){let e=l.pop();if(Array.isArray(e)){if(e.length>i)return{ok:!1,error:`طول المصفوفة داخل الملف يتجاوز الحد الأقصى المسموح به (${i}).`};for(let t=0;t<e.length;t++)e[t]&&typeof e[t]==`object`&&l.push(e[t])}else if(e&&typeof e==`object`){let t=Object.values(e);for(let e=0;e<t.length;e++)t[e]&&typeof t[e]==`object`&&l.push(t[e])}}return{ok:!0,value:c}}function Oe(e){return typeof e==`string`&&Se.test(e)}function ke(e){let t=[];if(!e||typeof e!=`object`||Array.isArray(e))return t.push(`إعدادات الانتخابات مفقودة أو غير صالحة.`),t;if(e.winnersCount!==void 0){let n=Number(e.winnersCount);(!Number.isInteger(n)||n<1)&&t.push(`عدد الناجحين المطلوب يجب أن يكون عدداً صحيحاً موجباً.`)}e.ballotChoicesMode!==void 0&&e.ballotChoicesMode!==`range`&&e.ballotChoicesMode!==`exact`&&t.push(`نمط اختيارات الورقة غير صالح.`),e.minVotesType!==void 0&&!Te.has(e.minVotesType)&&t.push(`نوع الحد الأدنى للأصوات غير صالح.`);for(let n of[`eligibleVoters`,`minChoices`,`maxChoices`,`exactChoices`,`quorumMinAttendees`])if(e[n]!==void 0&&e[n]!==``){let r=Number(e[n]);(!Number.isFinite(r)||r<0)&&t.push(`قيمة الإعداد (${n}) يجب أن تكون رقماً غير سالب.`)}return t}function Ae(e){let t=[];if(!e||typeof e!=`object`||Array.isArray(e))return{valid:!1,errors:[`الملف المستورد لا يحتوي على كائن JSON صالح.`],format:`invalid`};let n=e.schemaVersion===2||e.schemaVersion===3,r=!n&&e.data&&typeof e.data==`object`?e.data:e,i=n?`v${e.schemaVersion}`:`legacy`;if(n){if((typeof r.deviceId!=`string`||r.deviceId.trim().length<4)&&t.push(`معرّف الجهاز (deviceId) مفقود أو غير صالح.`),!Array.isArray(r.boxIds)||r.boxIds.length===0)t.push(`قائمة معرفات الصناديق (boxIds) مفقودة أو فارغة.`);else for(let e of r.boxIds)Oe(e)||t.push(`معرّف الصندوق (${String(e)}) غير صالح.`);typeof r.settingsFingerprint==`string`&&Ce.test(r.settingsFingerprint)||t.push(`بصمة الإعدادات (settingsFingerprint) مفقودة أو غير صالحة.`),typeof r.chainHead==`string`&&Ce.test(r.chainHead)||t.push(`رأس سلسلة الأحداث (chainHead) مفقود أو غير صالح.`)}(r.settings!==void 0||n)&&t.push(...ke(r.settings));let a=new Set;Array.isArray(r.candidates)?r.candidates.forEach((e,n)=>{!e||typeof e!=`object`?t.push(`بيانات المرشح رقم ${n+1} غير صالحة.`):(Oe(e.id)?a.has(e.id)?t.push(`معرّف المرشح (${e.id}) مكرر.`):a.add(e.id):t.push(`معرّف المرشح رقم ${n+1} غير صالح.`),typeof e.name==`string`&&e.name.trim()||t.push(`اسم المرشح رقم ${n+1} مفقود.`))}):t.push(`قائمة المرشحين غير صالحة أو مفقودة.`);let o=new Set;return r.boxes!==void 0&&(Array.isArray(r.boxes)?r.boxes.forEach((e,n)=>{!e||typeof e!=`object`?t.push(`بيانات الصندوق رقم ${n+1} غير صالحة.`):(Oe(e.id)?o.has(e.id)?t.push(`معرّف الصندوق (${e.id}) مكرر.`):o.add(e.id):t.push(`معرّف الصندوق رقم ${n+1} غير صالح.`),typeof e.name==`string`&&e.name.trim()||t.push(`اسم الصندوق رقم ${n+1} مفقود.`))}):t.push(`قائمة الصناديق غير صالحة.`)),o.size===0&&!n&&o.add(`box_1`),r.ballots!==void 0&&(Array.isArray(r.ballots)?r.ballots.forEach((e,n)=>{if(!e||typeof e!=`object`)t.push(`الورقة رقم ${n+1} غير صالحة.`);else{if(Oe(e.id)||t.push(`معرّف الورقة رقم ${n+1} غير صالح.`),we.has(e.type)||t.push(`نوع الورقة رقم ${n+1} غير صالح.`),!Array.isArray(e.candidateIds))t.push(`قائمة اختيارات المرشحين في الورقة رقم ${n+1} غير صالحة.`);else for(let r of e.candidateIds)if(typeof r!=`string`||!a.has(r)){t.push(`الورقة رقم ${n+1} تشير إلى معرّف مرشح غير موجود (${String(r)}).`);break}e.boxId===void 0||typeof e.boxId==`string`&&o.has(e.boxId)||t.push(`الورقة رقم ${n+1} تشير إلى صندوق غير موجود (${String(e.boxId)}).`)}}):t.push(`قائمة الأوراق (ballots) غير صالحة.`)),n&&(Array.isArray(r.events)?r.events.forEach((e,n)=>{if(!e||typeof e!=`object`)t.push(`الحدث رقم ${n+1} غير صالح.`);else if((!Number.isInteger(e.seq)||e.seq<1)&&t.push(`رقم تسلسل الحدث (${n+1}) غير صالح.`),Ee.has(e.type)||t.push(`نوع الحدث (${String(e.type)}) غير معروف.`),typeof e.prevHash==`string`&&Ce.test(e.prevHash)||t.push(`تجزئة الحدث السابق للحدث رقم ${n+1} غير صالحة.`),typeof e.hash==`string`&&Ce.test(e.hash)||t.push(`تجزئة الحدث رقم ${n+1} غير صالحة.`),e.boxId!==null&&e.boxId!==void 0&&!o.has(e.boxId)&&t.push(`الحدث رقم ${n+1} يشير إلى صندوق غير موجود (${String(e.boxId)}).`),e.type===`BALLOT_ADD`&&e.payload&&Array.isArray(e.payload.candidateIds)){for(let r of e.payload.candidateIds)if(!a.has(r)){t.push(`حدث إضافة ورقة رقم ${n+1} يشير إلى مرشح غير موجود (${String(r)}).`);break}}}):t.push(`سجل الأحداث (events) مفقود في حزمة الإصدار الثاني.`)),{valid:t.length===0,errors:t,format:i}}async function je(e,t={}){let n=[],r=[],i=[];if(!Array.isArray(e)||e.length===0)return{ok:!1,errors:[`يرجى اختيار ملف واحد على الأقل للدمج.`],warnings:r};if(!Array.isArray(t.deviceKeyRegistry))return{ok:!1,errors:[`سجل مفاتيح الأجهزة الموثوقة مفقود لدى المنسق؛ يجب تمرير سجل الأجهزة المعتمد للدمج.`],warnings:r};let a=e=>(Array.isArray(e)?e:[]).filter(e=>e&&typeof e.deviceId==`string`&&typeof e.thumbprint==`string`).map(e=>({deviceId:e.deviceId.trim(),thumbprint:e.thumbprint.trim()})).sort((e,t)=>e.deviceId<t.deviceId?-1:e.deviceId>t.deviceId?1:e.thumbprint<t.thumbprint?-1:+(e.thumbprint>t.thumbprint)),s=(e,t)=>{let n=new Map(e.map(e=>[e.deviceId,e.thumbprint])),r=new Map(t.map(e=>[e.deviceId,e.thumbprint]));for(let[e,t]of n.entries())if(!r.has(e)||r.get(e)!==t)return e;for(let e of r.keys())if(!n.has(e))return e;return`غير معروف`},c=null,l=null,u=[],d=t.deviceKeyRegistry,p=a(d),h=f(p),g=new Map(d.filter(e=>e&&typeof e.deviceId==`string`&&typeof e.thumbprint==`string`).map(e=>[e.deviceId.trim(),e]));for(let i=0;i<e.length;i++){let o=e[i],d=`ملف #${i+1}`;if(!o||typeof o!=`object`){n.push(`${d}: حزمة غير صالحة.`);continue}if(o.schemaVersion!==3){n.push(`${d}: إصدار المخطط غير مدعوم للدمج (المطلوب schemaVersion=3 فقط؛ الحزم القديمة v2 غير مقبولة).`);continue}let _=Ae(o);if(!_.valid){n.push(`${d}: ${_.errors[0]}`);continue}let v=await _e(o.settings,o.candidates);if(v!==o.settingsFingerprint){n.push(`${d}: بصمة الإعدادات لا تطابق الإعدادات والمرشحين داخل الملف.`);continue}let y=a(o.settings?.deviceKeyRegistry);if(f(y)!==h){let e=s(p,y);n.push(`${d}: سجل الأجهزة الموثوقة في الملف لا يطابق سجل المنسق (أول جهاز مختلف: ${e}). يجب توحيد السجل وإعادة تصدير جميع الأجهزة.`);continue}if(c===null)c=v;else if(v!==c){n.push(`${d}: اختلاف ضوابط التصويت أو قائمة المرشحين عن الملفات الأخرى (settingsFingerprint mismatch).`);continue}if(l===null)l=o.appVersion||`unknown`;else if((o.appVersion||`unknown`)!==l){n.push(`${d}: إصدار التطبيق (${o.appVersion||`unknown`}) يختلف عن الملف الأول (${l}) — يجب توحيد إصدار التطبيق عبر جميع الأجهزة.`);continue}let b=new Set(o.boxIds),x=!1;for(let e of o.events||[])if(e&&e.boxId!==null&&e.boxId!==void 0&&e.boxId!==``&&!b.has(e.boxId)){n.push(`${d}: الحدث #${e.seq} (${e.type}) يشير إلى صندوق (${e.boxId}) خارج قائمة boxIds المصرح بها للملف.`),x=!0;break}if(x)continue;let S=await me(o.events);if(!S.valid){n.push(`${d}: فشل التحقق من سلسلة الأحداث (${S.error}).`);continue}if(S.chainHead!==o.chainHead){n.push(`${d}: رأس سلسلة الأحداث (chainHead) لا يطابق نهاية السجل.`);continue}let C=o.signature;if(!C||typeof C!=`object`){n.push(`${d}: بيانات التوقيع مفقودة.`);continue}let w=``;if(C.status===`signed`){let e=await m(C.publicKeyJwk),t=g.get(o.deviceId);if(!t){n.push(`${d}: الجهاز (${o.deviceId}) غير مسجل في سجل المفاتيح الموثوقة للجنة.`);continue}if(!e||t.thumbprint!==e){n.push(`${d}: بصمة المفتاح العام للجهاز (${o.deviceId}) لا تطابق المفتاح المسجل في سجل الثقة.`);continue}let r=t.publicKeyJwk||C.publicKeyJwk;if(!await te(ye(o),C.value,r)){n.push(`${d}: التوقيع الرقمي للملف غير صالح أو تم التلاعب بالبيانات.`);continue}}else if(C.status===`unsigned`){let e=t.unsignedOverrides&&t.unsignedOverrides[o.deviceId];if(w=e&&typeof e.reason==`string`?e.reason.trim():``,!w){n.push(`${d} (جهاز ${o.deviceId}): الملف غير موقّع رقمياً؛ يُرفض الدمج إلا بتجاوز صريح ومسبب من المنسق.`);continue}r.push(`${d} (جهاز ${o.deviceId}): تم قبول ملف غير موقّع بتجاوز صريح من المنسق (${w}).`)}else{n.push(`${d}: حالة توقيع غير معروفة.`);continue}let T=ge(o.events);if(f(o.statusOverrides&&typeof o.statusOverrides==`object`&&!Array.isArray(o.statusOverrides)?Object.fromEntries(Object.entries(o.statusOverrides).filter(([,e])=>e&&e!==`auto`)):{})!==f(T)){n.push(`${d}: تعديلات حالات المرشحين (statusOverrides) لا تطابق أحداث STATUS_OVERRIDE في السجل.`);continue}let E=t.expectedBoxReceipts&&typeof t.expectedBoxReceipts==`object`?t.expectedBoxReceipts:null;if(E){let e=await be({chainHead:o.chainHead,eventCount:(o.events||[]).length}),t=!1;for(let i of o.boxIds){let a=E[i];if(!a||typeof a!=`object`)continue;let o=a.chainHead&&String(a.chainHead).trim().toLowerCase()!==e.chainHead.toLowerCase(),s=a.eventCount!==void 0&&a.eventCount!==null&&Number(a.eventCount)!==e.eventCount,c=a.checksum&&String(a.checksum).trim().toUpperCase()!==e.checksum;if(o||s||c){let e=typeof a.overrideReason==`string`?a.overrideReason.trim():``;if(!e){n.push(`${d} (صندوق ${i}): عدم تطابق إيصال إغلاق الصندوق (chainHead / عدد الأحداث / رمز التحقق) مع الملف المُصدّر.`),t=!0;break}r.push(`${d} (صندوق ${i}): تم تجاوز فرق إيصال إغلاق الصندوق بمبرر مسجل (${e}).`)}}if(t)continue}u.push({pkg:o,fileLabel:d,unsignedOverrideReason:w,derivedOverrides:T})}if(n.length>0)return{ok:!1,errors:n,warnings:r};let _=new Map;for(let e of u){let n=e.pkg.deviceId;if(!_.has(n)){_.set(n,e);continue}let a=_.get(n),o=Date.parse(a.pkg.exportedAt||``)||0,s=Date.parse(e.pkg.exportedAt||``)||0,c=s>o||s===o&&e.pkg.events.length>=a.pkg.events.length,l=c?e:a,u=c?a:e;i.push({deviceId:n,boxIds:[...l.pkg.boxIds],olderExportedAt:u.pkg.exportedAt||``,newerExportedAt:l.pkg.exportedAt||``}),t.allowSameDeviceReplace&&(_.set(n,l),r.push(`تم استبدال التصدير الأقدم للجهاز (${n}) بالتصدير الأحدث (${l.pkg.exportedAt||``}).`))}if(i.length>0&&!t.allowSameDeviceReplace)return{ok:!1,needsConfirmation:!0,sameDeviceConflicts:i,errors:[`تم اكتشاف أكثر من ملف تصدير لنفس الجهاز (${i.map(e=>e.deviceId).join(`, `)}) لنفس الصندوق. هل تريد استبدال التصدير الأقدم بالتصدير الأحدث؟`],warnings:r};let v=new Map,y=[],b=[],x=[],S=[],C=[],w=[],T={},E={},D={},O=[],ee=new Set,ne=new Set;for(let{pkg:e,fileLabel:t,unsignedOverrideReason:i,derivedOverrides:a}of _.values()){let o=new Map((e.boxes||[]).map(e=>[e.id,e])),s=!1;for(let r of e.boxIds)if(v.has(r)){let i=v.get(r),a=o.get(r)?.name||r;n.push(`تعارض صناديق: الصندوق "${a}" (${r}) موجود في ملف الجهاز (${i.deviceId}) وفي ${t} (${e.deviceId}).`),s=!0}if(s)continue;for(let t of e.boxIds){let n=o.get(t);n&&(v.set(t,{deviceId:e.deviceId,boxName:n.name}),y.push(n))}let c=new Set(e.boxIds),l=he(e.events),u=l.ballots.find(e=>!c.has(e.boxId));if(u){n.push(`${t}: ورقة اقتراع مشتقة تشير إلى صندوق (${u.boxId}) خارج قائمة boxIds للملف.`);continue}b.push(...l.ballots);for(let t of e.committeeMembers||[])t&&t.id&&!ee.has(t.id)&&(ee.add(t.id),x.push(t));for(let t of e.observers||[])t&&t.id&&!ne.has(t.id)&&(ne.add(t.id),S.push(t));if(Array.isArray(e.pauseLogs)&&C.push(...e.pauseLogs),Array.isArray(e.workflowLogs)&&w.push(...e.workflowLogs),e.reconciliation&&typeof e.reconciliation==`object`)for(let t of e.boxIds){let n=e.reconciliation[t];n&&typeof n==`object`&&typeof n.physicalCount==`number`&&(E[t]={deviceId:e.deviceId,physicalCount:n.physicalCount,overrideReason:typeof n.overrideReason==`string`?n.overrideReason:``})}for(let[e,t]of Object.entries(a||{}))D[e]&&D[e]!==t?n.push(`تعارض تعديلات حالات المرشحين للمرشح (${e}) بين الأجهزة؛ يُحسم القرار مركزياً على جهاز المنسق.`):D[e]=t;let d=(e.events||[]).some(e=>e.type===`KEY_ROTATED`);d&&r.push(`جهاز (${e.deviceId}): تم رصد إعادة توليد مفتاح التوقيع الرقمي (KEY_ROTATED) — يُرجى مراجعة المطابقة الورقية.`),O.push({deviceId:e.deviceId,boxIds:[...e.boxIds],chainHead:e.chainHead,signatureStatus:e.signature.status,unsignedOverrideReason:i||``,keyRotated:d,appVersion:e.appVersion||`unknown`,exportedAt:e.exportedAt,eventCount:e.events.length,ballotCount:l.ballots.length})}if(n.length>0)return{ok:!1,errors:n,warnings:r};let re=e[0],ie={stage:`results`,soundEnabled:!0,settings:{...re.settings,boxMode:y.length>1?`multiple`:re.settings?.boxMode||`single`},boxes:y,activeBoxId:y[0]?.id||`box_1`,candidates:re.candidates,committeeMembers:x,observers:S,ballots:b,statusOverrides:D,tallyPaused:!1,pauseLogs:C,tallyFinished:!0,tallyFinishedIso:new Date().toISOString(),resultApproved:!1,approvedIso:``,workflowLogs:w,reconciliation:T,deviceReportedReconciliation:E,events:[],mergedFromSources:O,mergedSettingsFingerprint:c};return{ok:!0,errors:[],warnings:r,mergedState:ie,results:o(ie),sources:O}}function Me(e,t,n={}){let r=Array.isArray(e)?e:[],i=Array.isArray(t)?t:[],a=n&&typeof n==`object`?n:{},o=[],s=[];for(let e of r){let t=i.filter(t=>t.boxId===e.id).length,n=a[e.id]||{},r=typeof n.physicalCount==`number`&&Number.isInteger(n.physicalCount)&&n.physicalCount>=0,c=r?n.physicalCount:null,l=r?t-c:null,u=typeof n.overrideReason==`string`?n.overrideReason.trim():``,d=`missing`;r?l===0?d=`matched`:u.length>0?d=`mismatch_overridden`:(d=`mismatch_blocked`,s.push(`يوجد فرق في "${e.name}": المسجل (${t}) مقابل الورقي (${c}). يلزم كتابة سبب التجاوز قبل الاعتماد.`)):(d=`missing`,s.push(`لم يتم إدخال عدد الأوراق الورقية الفعلي للصندوق "${e.name}".`)),o.push({boxId:e.id,boxName:e.name,recordedCount:t,physicalCount:c,diff:l,status:d,overrideReason:u})}return{allClear:s.length===0,boxes:o,blockingReasons:s}}var Ne=`farz_app_db_v1`,k=`events`,A=`snapshots`,j=`settings`,Pe=!1;function Fe(e){Pe=!!e}function M(){return new Promise((e,t)=>{if(typeof indexedDB>`u`){t(Error(`IndexedDB غير متاح في هذا المتصفح.`));return}let n=indexedDB.open(Ne,1);n.onupgradeneeded=()=>{let e=n.result;e.objectStoreNames.contains(`events`)||e.createObjectStore(k,{keyPath:`seq`}),e.objectStoreNames.contains(`snapshots`)||e.createObjectStore(A,{keyPath:`id`}),e.objectStoreNames.contains(`settings`)||e.createObjectStore(j,{keyPath:`id`})},n.onsuccess=()=>e(n.result),n.onerror=()=>t(n.error||Error(`فشل فتح قاعدة بيانات IndexedDB.`))})}function Ie(e){return new Promise((t,n)=>{e.oncomplete=()=>t(),e.onerror=()=>n(e.error||Error(`فشل تنفيذ معاملة IndexedDB.`)),e.onabort=()=>n(e.error||Error(`تم إلغاء معاملة IndexedDB.`))})}function Le(e){return new Promise((t,n)=>{e.onsuccess=()=>t(e.result),e.onerror=()=>n(e.error||Error(`فشل قراءة IndexedDB.`))})}async function Re(e){if(Pe)throw Error(`فشل محاكى في الكتابة إلى IndexedDB.`);let t=await M(),n=t.transaction(k,`readwrite`);n.objectStore(k).put(e),await Ie(n),t.close()}async function ze(e){if(Pe)throw Error(`فشل محاكى في الكتابة إلى IndexedDB.`);let t=await M(),{settings:n,events:r,...i}=e,a=t.transaction([A,j],`readwrite`);a.objectStore(A).put({id:`current`,...i}),a.objectStore(j).put({id:`current`,...n||{}}),await Ie(a),t.close()}async function Be(){let e=await M(),t=e.transaction([A,j,k],`readonly`),n=t.objectStore(A).get(`current`),r=t.objectStore(j).get(`current`),i=t.objectStore(k).getAll(),[a,o,s]=await Promise.all([Le(n),Le(r),Le(i)]);if(e.close(),!a)return null;let{id:c,...l}=a,u={};if(o){let{id:e,...t}=o;u=t}let d=Array.isArray(s)?s.sort((e,t)=>(e.seq||0)-(t.seq||0)):[];return{...l,settings:u,events:d}}async function Ve(){let e=await M(),t=e.transaction([A,j,k],`readwrite`);t.objectStore(A).clear(),t.objectStore(j).clear(),t.objectStore(k).clear(),await Ie(t),e.close()}async function He(e){if(Pe)throw Error(`فشل محاكى في الكتابة إلى IndexedDB.`);let t=await M(),n=Array.isArray(e.events)?e.events:[],{settings:r,events:i,...a}=e,o=t.transaction([A,j,k],`readwrite`),s=o.objectStore(A),c=o.objectStore(j),l=o.objectStore(k);s.clear(),c.clear(),l.clear(),s.put({id:`current`,...a}),c.put({id:`current`,...r||{}});for(let e of n)l.put(e);await Ie(o),t.close()}async function Ue(e){if(Pe)throw Error(`فشل محاكى أثناء الترحيل إلى IndexedDB.`);let t=await M(),n=Array.isArray(e.events)?e.events:[],{settings:r,events:i,...a}=e,o=t.transaction([A,j,k],`readwrite`);o.objectStore(A).put({id:`current`,...a}),o.objectStore(j).put({id:`current`,...r||{}});let s=o.objectStore(k);for(let e of n)s.put(e);await Ie(o);let c=await Le(t.transaction(k,`readonly`).objectStore(k).count());if(t.close(),c!==n.length)throw Error(`فشل التحقق من الترحيل: عدد الأحداث (${c}) لا يطابق الأصل (${n.length}).`);return{migrated:!0,eventCount:c}}var We=`app_lock`;async function Ge(e){let t=await M(),n=t.transaction(j,`readwrite`);n.objectStore(j).put({id:We,...e}),await Ie(n),t.close()}async function Ke(){let e=await M(),t=await Le(e.transaction(j,`readonly`).objectStore(j).get(We));if(e.close(),!t)return null;let{id:n,...r}=t;return r}async function qe(){let e=await M(),t=e.transaction(j,`readwrite`);t.objectStore(j).delete(We),await Ie(t),e.close()}var N=`farz_election_app_v3`,Je=`farz_pwa_modal_seen_v1`,Ye=`farz_pwa_banner_dismissed_v1`,Xe=`./icon-192.png`,P=h(),Ze=25,Qe=null,$e=null,F=new Set,et=Promise.resolve(),tt=``,nt=!1,rt=!1,it=!1;function at(e){nt=!0;let t=document.getElementById(`storageBlockedBanner`),n=document.getElementById(`storageBlockedBannerText`);n&&e&&(n.textContent=`${e} — تم إيقاف تسجيل أي أوراق جديدة حمايةً للأصوات. يُرجى تصدير نسخة احتياطية فوراً.`),t&&t.classList.remove(`hidden`),H(`⛔ توقف التسجيل: تعذر حفظ البيانات في IndexedDB!`,`error`)}function ot(){let e=document.querySelector(`meta[name="farz-app-version"]`),t=e?e.getAttribute(`content`):``;return t&&t!==`__FARZ_APP_VERSION__`?t:`dev`}function st(e,t,n=``){let r=((z.settings?.title||`الانتخابات`).trim()||`الانتخابات`).replace(/[\\/:*?"<>|]+/g,`-`).replace(/\s+/g,`-`).replace(/-+/g,`-`).replace(/^-|-$/g,``)||`الانتخابات`,i=new Date,a=e=>String(e).padStart(2,`0`);return`${r}_${i.getFullYear()}-${a(i.getMonth()+1)}-${a(i.getDate())}_${a(i.getHours())}-${a(i.getMinutes())}-${a(i.getSeconds())}_${e}${n?`_${n}`:``}.${t}`}function I(e,t,n){return et=et.then(async()=>{if(nt)throw Error(`التخزين متوقف بسبب خطأ سابق في قاعدة البيانات.`);Array.isArray(z.events)||(z.events=[]),await Re(await pe(z.events,{deviceId:P,boxId:t??null,type:e,payload:n})),B(),z.events.length>0&&z.events.length%Ze===0&&H(`تم تسجيل ${z.events.length} حدثاً — يُنصح بتصدير نسخة احتياطية JSON الآن.`,`info`)}).catch(t=>{console.error(`فشل تسجيل الحدث في سجل التدقيق:`,t),e===`BALLOT_ADD`&&n&&n.ballotId&&(z.ballots=(z.ballots||[]).filter(e=>e.id!==n.ballotId),Y()),at(t&&t.message?t.message:`فشل الكتابة في IndexedDB`)})}function L(){let e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`}function R(){let e=new Date;return`${String(e.getHours()).padStart(2,`0`)}:${String(e.getMinutes()).padStart(2,`0`)}`}function ct(){let e=L();return{schemaVersion:2,deviceId:P,stage:`setup`,soundEnabled:!0,settings:{title:`فرز أصوات الانتخابات`,eligibleVoters:0,winnersCount:1,ballotChoicesMode:`range`,minChoices:1,maxChoices:1,exactChoices:1,hideResultsDuringTally:!1,quorumEnabled:!1,quorumMinAttendees:50,minVotesType:`none`,minVotesValue:0,electionDurationMode:`single`,electionStartDate:e,electionEndDate:e,votingOpenTime:``,votingCloseTime:``,tallyDate:e,tallyStartTime:R(),tallyEndAuto:!0,tallyEndDate:e,tallyEndTime:``,boxMode:`single`,seatRules:[],listRules:[],quotaRules:[],deviceKeyRegistry:[],committeeDecisionType:`اعتماد النتيجة وإعلانها`,committeeDecision:``,resultsTallyEndMode:`now`,approvalMode:`now`,approvalDate:``,approvalTime:``},boxes:[{id:`box_1`,name:`صندوق 1`,capacity:0}],activeBoxId:`box_1`,candidates:[],committeeMembers:[],observers:[],ballots:[],statusOverrides:{},tallyPaused:!1,pauseLogs:[],tallyFinished:!1,tallyFinishedIso:``,resultApproved:!1,approvedIso:``,approvedReportSha256:``,workflowLogs:[],reconciliation:{},taxonomyOverrides:{},events:[],mergedFromSources:null}}var lt=!1,z=ut();function ut(){let e=null;try{if(e=localStorage.getItem(N),!e)return ct();let t=JSON.parse(e);if(!t.schemaVersion)try{let t=`${N}_backup_${Date.now()}`;localStorage.getItem(`${N}_migrated_v2`)||(localStorage.setItem(t,e),localStorage.setItem(`${N}_migrated_v2`,`1`))}catch{}let n=ct();return{...n,...t,schemaVersion:2,deviceId:t.deviceId||P,settings:{...n.settings,...t.settings||{}},boxes:Array.isArray(t.boxes)&&t.boxes.length?t.boxes:n.boxes,candidates:Array.isArray(t.candidates)?t.candidates:[],committeeMembers:Array.isArray(t.committeeMembers)?t.committeeMembers:[],observers:Array.isArray(t.observers)?t.observers:[],ballots:Array.isArray(t.ballots)?t.ballots:[],statusOverrides:t.statusOverrides||{},tallyPaused:!!t.tallyPaused,pauseLogs:Array.isArray(t.pauseLogs)?t.pauseLogs:[],tallyFinished:!!(t.tallyFinished||t.resultApproved),tallyFinishedIso:t.tallyFinishedIso||``,resultApproved:!!t.resultApproved,approvedIso:t.approvedIso||``,approvedReportSha256:t.approvedReportSha256||``,workflowLogs:Array.isArray(t.workflowLogs)?t.workflowLogs:[],reconciliation:t.reconciliation&&typeof t.reconciliation==`object`?t.reconciliation:{},events:Array.isArray(t.events)?t.events:[],mergedFromSources:Array.isArray(t.mergedFromSources)?t.mergedFromSources:null}}catch(t){if(console.warn(`تعذر قراءة البيانات المحفوظة:`,t),lt=!0,e)try{localStorage.setItem(`${N}_corrupt_${Date.now()}`,e)}catch{}return ct()}}var dt=!1;function B(){typeof indexedDB<`u`&&ze(z).catch(e=>{console.error(`تعذر حفظ لقطة الحالة في IndexedDB:`,e),at(e&&e.message?e.message:`فشل الحفظ في IndexedDB`)});try{localStorage.setItem(N,JSON.stringify(z)),dt=!1}catch(e){console.warn(`تعذر حفظ البيانات في localStorage:`,e),typeof indexedDB>`u`&&!dt&&(dt=!0,H(`تحذير: تعذر حفظ البيانات في المتصفح (قد تكون الذاكرة ممتلئة) — يُرجى تصدير نسخة JSON فوراً!`,`error`))}}function ft(){if(typeof indexedDB<`u`){let e=JSON.parse(JSON.stringify(z));et=et.then(()=>He(e)).catch(e=>{console.error(`تعذر استبدال الحالة الكاملة وسجل الأحداث في IndexedDB:`,e),at(e&&e.message?e.message:`فشل حفظ السجل الكامل في IndexedDB`)})}try{localStorage.setItem(N,JSON.stringify(z)),dt=!1}catch(e){console.warn(`تعذر حفظ البيانات في localStorage:`,e),typeof indexedDB>`u`&&!dt&&(dt=!0,H(`تحذير: تعذر حفظ البيانات في المتصفح (قد تكون الذاكرة ممتلئة) — يُرجى تصدير نسخة JSON فوراً!`,`error`))}}function V(e){return g(e,P)}var pt=!1;function H(e,t=`info`){let n=document.getElementById(`toastContainer`);if(!n||Array.from(n.children).some(t=>t.textContent===e))return;let r={success:`bg-emerald-700 text-white border-emerald-700`,error:`bg-rose-600 text-white border-rose-700`,warning:`bg-amber-500 text-slate-950 border-amber-600`,info:`bg-civic-900 text-white border-civic-800`},i=document.createElement(`div`);i.className=`pointer-events-auto px-4 py-3 rounded-xl shadow-lg border text-xs sm:text-sm font-extrabold transition ${r[t]||r.info}`,i.textContent=e,n.appendChild(i),setTimeout(()=>{i.style.opacity=`0`,setTimeout(()=>i.remove(),250)},2800)}function mt(e=520,t=.09,n=`sine`){if(z.soundEnabled)try{let r=window.AudioContext||window.webkitAudioContext;if(!r)return;let i=new r,a=i.createOscillator(),o=i.createGain();a.type=n,a.frequency.setValueAtTime(e,i.currentTime),o.gain.setValueAtTime(.08,i.currentTime),o.gain.exponentialRampToValueAtTime(.001,i.currentTime+t),a.connect(o),o.connect(i.destination),a.start(),a.stop(i.currentTime+t)}catch{}}function ht(){z.soundEnabled=!z.soundEnabled,B(),gt(),H(z.soundEnabled?`تم تفعيل المؤثرات الصوتية`:`تم كتم المؤثرات الصوتية`,`info`)}function gt(){document.querySelectorAll(`.sound-toggle-btn`).forEach(e=>{e.textContent=z.soundEnabled?`🔊`:`🔇`})}function _t(e){(e===`tally`||e===`results`)&&z.candidates.length===0&&(H(`يرجى إضافة مرشح واحد على الأقل قبل الانتقال للفرز.`,`warning`),e=`setup`),z.stage=e,B(),U(),window.scrollTo({top:0,behavior:`smooth`})}function vt(){z.candidates.length===0?(H(`أضف مرشحاً واحداً على الأقل للبدء في الفرز.`,`warning`),Sn=`candidates`,z.stage===`setup`&&K()):(z.settings.boxMode===`multiple`&&z.boxes.length===0&&(z.boxes=[{id:V(`box`),name:`صندوق 1`,capacity:0}],z.activeBoxId=z.boxes[0].id),_t(`tally`))}function U(){let e=z.settings.title.trim()||`فرز أصوات الانتخابات`,t=document.getElementById(`headerElectionTitle`);t&&(t.textContent=e);let n=document.getElementById(`navTallyCount`);n&&(n.textContent=z.ballots.length),[`setup`,`tally`,`results`].forEach(e=>{let t=document.getElementById(`stage-${e}`),n=document.getElementById(`nav-${e}`);t&&t.classList.toggle(`hidden`,z.stage!==e),n&&(n.className=z.stage===e?`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 bg-white text-civic-900 shadow-sm`:`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 text-slate-300 hover:bg-civic-700 hover:text-white`)}),z.stage===`setup`&&K(),z.stage===`tally`&&Y(),z.stage===`results`&&Tr(),xr()}var yt=new Set([`title`,`eligibleVoters`,`hideResultsDuringTally`,`winnersCount`,`ballotChoicesMode`,`minChoices`,`maxChoices`,`exactChoices`,`quorumEnabled`,`quorumMinAttendees`,`minVotesType`,`minVotesValue`,`electionDurationMode`,`electionStartDate`,`electionEndDate`,`votingOpenTime`,`votingCloseTime`,`tallyDate`,`tallyStartTime`,`tallyEndAuto`,`tallyEndDate`,`tallyEndTime`,`boxMode`]);function bt(){return z.ballots.length>0||!!z.tallyFinished||!!z.resultApproved||!!z.tallyPaused}function W(){return bt()?(pt||(pt=!0,H(`لا يمكن تعديل ضوابط التصويت والفوز أو قائمة المرشحين بعد بدء عملية الفرز.`,`warning`)),!1):(pt=!1,!0)}function xt(e,t){if(!z.resultApproved){if(yt.has(e)&&bt())K(),xr();else{if(z.settings[e]=t,B(),e===`title`){let e=document.getElementById(`headerElectionTitle`);e&&(e.textContent=t.trim()||`فرز أصوات الانتخابات`)}J()}}}function St(e){W()?(z.settings.quorumEnabled=e,B(),document.getElementById(`quorumInputBox`).classList.toggle(`hidden`,!e)):(K(),xr())}function Ct(e){let t=document.getElementById(`minVotesValueBox`),n=document.getElementById(`minVotesValueLabel`);t&&n&&(e===`none`?t.classList.add(`hidden`):(t.classList.remove(`hidden`),n.textContent=e===`fixed`?`الحد الأدنى لعدد الأصوات`:`النسبة المئوية المطلوبة (%)`))}function wt(e){W()?(z.settings.minVotesType=e,B(),Ct(e)):(K(),xr())}function Tt(e){let t=document.getElementById(`electionEndDateBox`),n=document.getElementById(`electionStartDateLabel`);t&&n&&(e===`multi`?(t.classList.remove(`hidden`),n.textContent=`من تاريخ`):(t.classList.add(`hidden`),n.textContent=`تاريخ إجراء الانتخابات`))}function Et(e){W()?(z.settings.electionDurationMode=e,B(),Tt(e)):(K(),xr())}function Dt(e){let t=document.getElementById(`tallyEndManualBox`);t&&t.classList.toggle(`hidden`,e)}function Ot(e){W()?(z.settings.tallyEndAuto=e,B(),Dt(e)):(K(),xr())}function kt(e){W()?(z.settings.boxMode=e,e===`multiple`&&z.boxes.length===0&&(z.boxes=[{id:V(`box`),name:`صندوق 1`,capacity:0}],z.activeBoxId=z.boxes[0].id),B(),Pt()):(K(),xr())}function At(){if(!W())return;let e=document.getElementById(`newBoxNameInput`),t=document.getElementById(`newBoxCapacityInput`),n=e.value.trim()||`صندوق ${z.boxes.length+1}`,r=Math.max(0,parseInt(t.value,10)||0),i={id:V(`box`),name:n,capacity:r};z.boxes.push(i),z.activeBoxId||(z.activeBoxId=i.id),e.value=``,t.value=``,B(),I(`SETUP_CHANGE`,i.id,{action:`box_add`,name:n,capacity:r}),Pt(),H(`تمت إضافة "${n}"`,`success`)}function jt(){if(!W())return;let e=Math.min(50,Math.max(1,parseInt(document.getElementById(`quickBoxCountInput`).value,10)||2)),t=Math.max(0,parseInt(document.getElementById(`quickBoxCapInput`).value,10)||0);z.boxes=[];for(let n=1;n<=e;n++)z.boxes.push({id:V(`box`),name:`صندوق ${n}`,capacity:t});z.activeBoxId=z.boxes[0].id,B(),I(`SETUP_CHANGE`,null,{action:`boxes_bulk_generate`,count:e,capacity:t}),Pt(),H(`تم إنشاء ${e} صناديق بنجاح`,`success`)}function Mt(e){W()&&(z.boxes.length<=1?H(`يجب وجود صندوق واحد على الأقل.`,`warning`):(z.boxes=z.boxes.filter(t=>t.id!==e),z.activeBoxId===e&&(z.activeBoxId=z.boxes[0].id),B(),Pt()))}function Nt(e,t){if(!W())return;let n=e+t;if(n<0||n>=z.boxes.length)return;let r=z.boxes[e];z.boxes[e]=z.boxes[n],z.boxes[n]=r,B(),Pt()}function Pt(){let t=document.getElementById(`multipleBoxesPanel`),n=document.getElementById(`boxesListContainer`);document.querySelectorAll(`input[name="boxMode"]`).forEach(e=>{e.checked=e.value===z.settings.boxMode}),z.settings.boxMode===`multiple`?(t.classList.remove(`hidden`),n.innerHTML=z.boxes.map((t,n)=>`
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
      `).join(``),J()):t.classList.add(`hidden`)}var Ft=`export`;function It(e){Ft=e===`import`?`import`:`export`;let t=document.getElementById(`keyBackupModal`),n=document.getElementById(`keyBackupModalTitle`),r=document.getElementById(`keyBackupModalDesc`),i=document.getElementById(`keyBackupFileWrap`),a=document.getElementById(`keyBackupFileInput`),o=document.getElementById(`keyBackupPassphraseInput`),s=document.getElementById(`keyBackupSubmitBtn`);t&&n&&r&&s&&(a&&(a.value=``),o&&(o.value=``),Ft===`export`?(n.textContent=`🔐 تصدير نسخة احتياطية مشفّرة للمفتاح`,r.textContent=`يتم تغليف المفتاح الخاص للجهاز بكلمة مرور (PBKDF2 + AES-256-GCM) دون كشفه كنص صريح، لحفظه واستعادته عند مسح بيانات المتصفح.`,i&&i.classList.add(`hidden`),s.textContent=`🔐 تنزيل النسخة المشفّرة`):(n.textContent=`🗝️ استعادة مفتاح التوقيع المشفّر`,r.textContent=`اختر ملف النسخة المشفّرة للمفتاح وأدخل كلمة المرور لاستعادة مفتاح التوقيع إلى IndexedDB.`,i&&i.classList.remove(`hidden`),s.textContent=`🗝️ فك التشفير والاستعادة`),t.classList.remove(`hidden`),o&&setTimeout(()=>o.focus(),50))}function Lt(){let e=document.getElementById(`keyBackupModal`);e&&e.classList.add(`hidden`)}async function Rt(){let e=document.getElementById(`keyBackupPassphraseInput`),t=document.getElementById(`keyBackupFileInput`),n=e?e.value:``;if(!n||n.length<8)H(`كلمة المرور يجب أن تكون 8 أحرف على الأقل.`,`warning`),e&&e.focus();else try{if(Ft===`export`){let e=await w();if(!e){H(`مفتاح التوقيع غير متاح على هذا المتصفح.`,`error`);return}let t=await D({privateKey:e.privateKey,publicKeyJwk:e.publicKeyJwk,deviceId:P,passphrase:n}),r=new Blob([JSON.stringify(t,null,2)],{type:`application/json;charset=utf-8`}),i=URL.createObjectURL(r),a=document.createElement(`a`);a.href=i,a.download=st(`key_backup`,`json`,P.slice(0,8)),document.body.appendChild(a),a.click(),document.body.removeChild(a),URL.revokeObjectURL(i),Lt(),H(`تم تصدير النسخة الاحتياطية المشفّرة للمفتاح بنجاح.`,`success`)}else{let e=t&&t.files&&t.files[0];if(!e){H(`يرجى اختيار ملف النسخة المشفّرة للمفتاح.`,`warning`);return}if(e.size>52428800){H(`حجم الملف يتجاوز الحد الأقصى المسموح به.`,`error`);return}let r=De(await e.text());if(!r.ok){H(r.error||`ملف JSON غير صالح.`,`error`);return}let i=await O({backupObj:r.value,passphrase:n});it=!1,rt=!1,await I(`KEY_RESTORED`,null,{thumbprint:i.thumbprint,deviceId:P}),Lt(),H(`تمت استعادة مفتاح التوقيع المشفّر إلى IndexedDB بنجاح.`,`success`)}}catch(e){H(e&&e.message?e.message:`فشلت عملية النسخ الاحتياطي للمفتاح.`,`error`)}}async function zt(){try{let e=await w();if(!e||!e.publicKeyJwk){H(`تعذر توليد أو الوصول إلى مفتاح التوقيع الرقمي على هذا المتصفح.`,`error`);return}let t=await ve({deviceId:P,label:z.settings.title||`جهاز فرز`,publicKeyJwk:e.publicKeyJwk}),n=new Blob([JSON.stringify(t,null,2)],{type:`application/json;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=st(`device_enrollment`,`json`,P.slice(0,8)),document.body.appendChild(i),i.click(),document.body.removeChild(i),URL.revokeObjectURL(r),await T(),it=!1,H(`تم تصدير ملف تعريف الجهاز والمفتاح العام بنجاح.`,`success`)}catch(e){H(e&&e.message?e.message:`فشل تصدير ملف تعريف الجهاز.`,`error`)}}async function Bt(e){if(!W()){e&&(e.value=``);return}let t=Array.from(e&&e.files||[]);if(t.length===0)return;Array.isArray(z.settings.deviceKeyRegistry)||(z.settings.deviceKeyRegistry=[]);let n=0;for(let e of t)try{let t=JSON.parse(await e.text());if(!t||typeof t!=`object`||typeof t.deviceId!=`string`||!t.publicKeyJwk||typeof t.publicKeyJwk!=`object`){H(`الملف "${e.name}" ليس ملف تعريف جهاز صالحاً.`,`error`);continue}let r=t.deviceId.trim(),i=await m(t.publicKeyJwk);if(!i){H(`تعذر حساب بصمة المفتاح في "${e.name}".`,`error`);continue}if(t.thumbprint&&t.thumbprint!==i){H(`بصمة المفتاح في "${e.name}" غير متطابقة.`,`error`);continue}let a=z.settings.deviceKeyRegistry.findIndex(e=>e.deviceId===r),o={deviceId:r,label:typeof t.label==`string`?t.label.trim():``,thumbprint:i,publicKeyJwk:t.publicKeyJwk,enrolledAt:new Date().toISOString()};a>=0?z.settings.deviceKeyRegistry[a]=o:z.settings.deviceKeyRegistry.push(o),n++}catch{H(`تعذر قراءة ملف تعريف الجهاز "${e.name}".`,`error`)}e&&(e.value=``),n>0&&(B(),Ht(),H(`تم تسجيل ${n} جهاز في سجل المفاتيح الموثوقة.`,`success`))}function Vt(e){W()&&Array.isArray(z.settings.deviceKeyRegistry)&&(z.settings.deviceKeyRegistry=z.settings.deviceKeyRegistry.filter(t=>t.deviceId!==e),B(),Ht())}function Ht(){let t=document.getElementById(`deviceRegistryListContainer`),n=document.getElementById(`deviceRegistryCountBadge`),r=Array.isArray(z.settings?.deviceKeyRegistry)?z.settings.deviceKeyRegistry:[];n&&(n.textContent=`${r.length} جهاز`),t&&(t.innerHTML=r.length===0?`<p class="text-[11px] text-slate-500">لم يُسجّل أي جهاز موثوق بعد (اختياري للفرز على جهاز واحد، وإلزامي للدمج).</p>`:r.map(t=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <div class="min-w-0">
            <span class="font-extrabold text-slate-900">${e(t.deviceId.slice(0,12))}</span>
            <span class="text-[11px] text-slate-600 mr-1.5 font-mono" dir="ltr">${e(t.thumbprint.slice(0,14))}…</span>
          </div>
          <button type="button" data-ev="click" data-fn="removeEnrolledDevice" data-arg="${e(t.deviceId)}" class="p-1 rounded-lg hover:bg-rose-100 text-rose-700 font-bold text-xs" aria-label="إزالة الجهاز الموثوق">✕</button>
        </div>
      `).join(``))}function Ut(t){if(!t)return``;let n=[];return t.listName&&n.push(`<span class="px-1.5 py-0.5 rounded bg-civic-50 text-civic-900 border border-civic-200 text-[10px] font-extrabold">📜 ${e(t.listName)}</span>`),t.seatName&&n.push(`<span class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-900 border border-emerald-200 text-[10px] font-extrabold">🏛️ ${e(t.seatName)}</span>`),t.quotaName&&n.push(`<span class="px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 text-[10px] font-extrabold">⚖️ ${e(t.quotaName)}</span>`),n.length>0?`<div class="flex flex-wrap items-center gap-1 mt-1">${n.join(``)}</div>`:``}function Wt(e){if(!e)return``;let t=[];return e.listName&&t.push(`القائمة: ${e.listName}`),e.seatName&&t.push(`المقعد: ${e.seatName}`),e.quotaName&&t.push(`الكوتا: ${e.quotaName}`),t.join(` • `)}function Gt(e){if(e.preventDefault(),!W())return;let t=document.getElementById(`candidateNameInput`),n=document.getElementById(`candidateSymbolInput`),r=document.getElementById(`candidateListSelect`),i=document.getElementById(`candidateSeatSelect`),a=document.getElementById(`candidateQuotaSelect`),o=t.value.trim(),s=n.value.trim(),c=r?r.value.trim():``,l=i?i.value.trim():``,u=a?a.value.trim():``;o?(z.candidates.push({id:V(`cand`),name:o,symbol:s,...c?{listName:c}:{},...l?{seatName:l}:{},...u?{quotaName:u}:{}}),t.value=``,n.value=``,r&&(r.value=``),i&&(i.value=``),a&&(a.value=``),B(),I(`SETUP_CHANGE`,null,{action:`candidate_add`,name:o,symbol:s,listName:c,seatName:l,quotaName:u}),rn(),G(),mt(620,.07)):H(`يرجى إدخال اسم المرشح أولاً.`,`warning`)}function Kt(){W()&&(document.getElementById(`bulkCandidatesTextarea`).value=``,document.getElementById(`bulkModal`).classList.remove(`hidden`))}function qt(){document.getElementById(`bulkModal`).classList.add(`hidden`)}function Jt(){if(!W())return;let e=document.getElementById(`bulkCandidatesTextarea`).value.split(`
`).map(e=>e.trim()).filter(Boolean);e.length===0?H(`يرجى كتابة اسم مرشح واحد على الأقل.`,`warning`):(e.forEach(e=>{let t=e.split(/\s*[-–—|]\s*/),n=t[0].trim(),r=t[1]?t[1].trim():``;n&&z.candidates.push({id:V(`cand`),name:n,symbol:r})}),B(),qt(),rn(),G(),H(`تمت إضافة ${e.length} مرشح بنجاح`,`success`))}async function Yt(){H(`البيانات التجريبية معطّلة في نسخة الإنتاج.`,`warning`)}function Xt(){z.candidates&&z.candidates.length>0||z.ballots&&z.ballots.length>0?Qr(`اختبار التطبيق ببيانات تجريبية`,`سيتم استبدال البيانات الحالية ببيانات استرشادية لاختبار كافة متغيرات التطبيق (8 مرشحين بقوائم ومقاعد وكوتا، 4 صناديق، وحوالي 800 صوت) والانتقال مباشرة إلى صفحة النتيجة. هل تريد المتابعة؟`,()=>{Zt()}):Zt()}async function Zt(){let e=L(),t=R(),n=[{id:`box_1`,name:`صندوق 1 (اللجنة الفرعية 1)`,capacity:200},{id:`box_2`,name:`صندوق 2 (اللجنة الفرعية 2)`,capacity:200},{id:`box_3`,name:`صندوق 3 (اللجنة الفرعية 3)`,capacity:200},{id:`box_4`,name:`صندوق 4 (اللجنة الفرعية 4)`,capacity:200}],r=[{id:V(`cand`),name:`أحمد محمود الشناوي`,symbol:`101`,listName:`قائمة الأمل`,seatName:`أمين الصندوق`,quotaName:`عامة`},{id:V(`cand`),name:`سارة حسن المنصوري`,symbol:`102`,listName:`قائمة الأمل`,seatName:`عضو فوق السن`,quotaName:`سيدات`},{id:V(`cand`),name:`خالد إبراهيم نصار`,symbol:`103`,listName:`قائمة الأمل`,seatName:`عضو تحت السن`,quotaName:`شباب`},{id:V(`cand`),name:`منى عبد الرحمن فؤاد`,symbol:`201`,listName:`قائمة المستقبل`,seatName:`عضو فوق السن`,quotaName:`سيدات`},{id:V(`cand`),name:`طارق عادل السعيد`,symbol:`202`,listName:`قائمة المستقبل`,seatName:`عضو فوق السن`,quotaName:`عامة`},{id:V(`cand`),name:`عمر فاروق البنا`,symbol:`203`,listName:`قائمة المستقبل`,seatName:`أمين الصندوق`,quotaName:`عامة`},{id:V(`cand`),name:`ندى كريم الجوهري`,symbol:`301`,listName:`مستقلون`,seatName:`عضو تحت السن`,quotaName:`شباب`},{id:V(`cand`),name:`ريم مصطفى الزيني`,symbol:`302`,listName:`مستقلون`,seatName:`عضو فوق السن`,quotaName:`سيدات`}],i=[.22,.19,.12,.15,.11,.1,.06,.05],a=424242,o=()=>(a=a*1664525+0x3c6ef35f>>>0,a/4294967296),s=e=>{let t=new Set,n=0;for(;t.size<e&&n<40;){n++;let e=o(),a=0;for(let n=0;n<r.length;n++)if(a+=i[n],e<=a){t.add(r[n].id);break}}return Array.from(t)},c=[],l=[],u=Ii();u&&await pe(l,{deviceId:P,boxId:null,type:`LEGAL_CONSENT_ACCEPTED`,payload:u});let d=Date.now()-1215e3,f=0;for(let e of n)for(let t=0;t<200;t++){let t=new Date(d+f*1500).toISOString();f++;let n=o(),r=`valid`,i=[],a=``;if(n<.055)r=`blank`;else if(n<.1)r=`invalid`,i=s(5),a=`عدد المختارين (5) تجاوز الحد الأقصى المسموح به (4) لاعتبار الصوت صحيحاً`;else{r=`valid`;let e=o();i=s(e<.25?1:e<.65?2:3)}let u=V(`bal`);c.push({id:u,type:r,candidateIds:i,...a?{invalidReason:a}:{},boxId:e.id,timestamp:t}),await pe(l,{deviceId:P,boxId:e.id,type:`BALLOT_ADD`,payload:r===`invalid`?{ballotId:u,ballotType:`invalid`,candidateIds:i,invalidReason:a}:{ballotId:u,ballotType:r,candidateIds:i},ts:t})}await pe(l,{deviceId:P,boxId:null,type:`TALLY_FINISH`,payload:{tallyEndDate:e,tallyEndTime:t}});let p=ct();z={...p,stage:`results`,soundEnabled:z.soundEnabled,legalConsent:u||null,settings:{...p.settings,title:`انتخابات مجلس إدارة الجمعية العمومية 2026`,eligibleVoters:1200,winnersCount:4,ballotChoicesMode:`range`,minChoices:1,maxChoices:4,quorumEnabled:!0,quorumMinAttendees:500,minVotesType:`fixed`,minVotesValue:50,electionDurationMode:`single`,electionStartDate:e,votingOpenTime:`09:00`,votingCloseTime:`17:00`,tallyStartDate:(()=>{let e=new Date(d);return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`})(),tallyStartTime:(()=>{let e=new Date(d);return`${String(e.getHours()).padStart(2,`0`)}:${String(e.getMinutes()).padStart(2,`0`)}`})(),tallyEndDate:e,tallyEndTime:t,resultsTallyEndMode:`now`,approvalMode:`now`,boxMode:`multiple`,seatRules:[{id:V(`seat`),name:`أمين الصندوق`,targetMode:`count`,targetValue:1,min:1,max:1},{id:V(`seat`),name:`عضو فوق السن`,targetMode:`count`,targetValue:2,min:1,max:3},{id:V(`seat`),name:`عضو تحت السن`,targetMode:`count`,targetValue:1,min:1,max:2}],listRules:[{id:V(`lst`),name:`قائمة الأمل`,targetMode:`percent`,targetValue:50,min:null,max:null},{id:V(`lst`),name:`قائمة المستقبل`,targetMode:`percent`,targetValue:25,min:null,max:null},{id:V(`lst`),name:`مستقلون`,targetMode:`count`,targetValue:1,min:null,max:null}],quotaRules:[{id:V(`qta`),name:`سيدات`,targetMode:`count`,targetValue:1,min:1,max:null},{id:V(`qta`),name:`شباب`,targetMode:`count`,targetValue:1,min:1,max:null},{id:V(`qta`),name:`عامة`,targetMode:`count`,targetValue:2,min:null,max:null}],committeeDecisionType:`اعتماد النتيجة وإعلانها`,committeeDecision:`تمت مراجعة جميع الصناديق الأربعة والتحقق من اكتمال النصاب القانوني.`},boxes:n,activeBoxId:n[n.length-1].id,candidates:r,committeeMembers:[{id:V(`cm`),name:`د. طارق عبد الله المنياوي`,role:`رئيس لجنة الفرز`},{id:V(`cm`),name:`أ. ندى سمير حسين`,role:`أمين السر`},{id:V(`cm`),name:`م. عمر فاروق السيد`,role:`عضو لجنة الفرز`}],observers:[{id:V(`obs`),role:`مراقب / جهة إشرافية`,name:`مراقب اللجنة العليا`,candidateId:``,note:`ممثل الجهة المشرفة`},{id:V(`obs`),role:`ممثل مرشح / وكيل`,name:`وكيل قائمة الأمل`,candidateId:r[0].id,note:`عن المرشح: ${r[0].name}`},{id:V(`obs`),role:`مرشح حاضر بنفسه`,name:r[3].name,candidateId:r[3].id,note:r[3].symbol}],ballots:c,events:l,statusOverrides:{},tallyPaused:!1,pauseLogs:[{id:V(`pause`),reason:`استراحة اللجنة ومراجعة محضر الصندوق الثاني`,pausedDate:e,pausedAt:`18:10`,pausedIso:new Date(d+6e5).toISOString(),resumedDate:e,resumedAt:`18:25`,resumedIso:new Date(d+607500).toISOString()}],tallyFinished:!0,tallyFinishedIso:new Date().toISOString(),resultApproved:!1,approvedIso:``,workflowLogs:[{id:V(`wf`),action:`finish`,label:`🏁 إنهاء عملية الفرز (نتيجة أولية)`,reason:`تعبئة بيانات استرشادية (${c.length} صوت على ${n.length} صناديق)`,date:e,time:t,iso:new Date().toISOString()}]},F.clear(),ft(),U(),window.scrollTo({top:0,behavior:`smooth`}),H(`تمت تعبئة البيانات الاسترشادية (${r.length} مرشحين، ${c.length} ورقة على ${n.length} صناديق) والانتقال للنتيجة.`,`success`)}function Qt(e){if(!W())return;let t=z.candidates.find(t=>t.id===e);if(!t)return;bn(),document.getElementById(`editCandidateIdInput`).value=t.id,document.getElementById(`editCandidateNameInput`).value=t.name,document.getElementById(`editCandidateSymbolInput`).value=t.symbol||``;let n=document.getElementById(`editCandidateListSelect`),r=document.getElementById(`editCandidateSeatSelect`),i=document.getElementById(`editCandidateQuotaSelect`);n&&(n.value=t.listName||``),r&&(r.value=t.seatName||``),i&&(i.value=t.quotaName||``),document.getElementById(`editModal`).classList.remove(`hidden`)}function $t(){document.getElementById(`editModal`).classList.add(`hidden`)}function en(){if(!W())return;let e=document.getElementById(`editCandidateIdInput`).value,t=document.getElementById(`editCandidateNameInput`).value.trim(),n=document.getElementById(`editCandidateSymbolInput`).value.trim(),r=(document.getElementById(`editCandidateListSelect`)?.value||``).trim(),i=(document.getElementById(`editCandidateSeatSelect`)?.value||``).trim(),a=(document.getElementById(`editCandidateQuotaSelect`)?.value||``).trim();if(!t){H(`اسم المرشح لا يمكن أن يكون فارغاً.`,`warning`);return}let o=z.candidates.find(t=>t.id===e);o&&(o.name=t,o.symbol=n,r?o.listName=r:delete o.listName,i?o.seatName=i:delete o.seatName,a?o.quotaName=a:delete o.quotaName,B(),I(`SETUP_CHANGE`,null,{action:`candidate_edit`,candidateId:e,name:t,symbol:n,listName:r,seatName:i,quotaName:a}),rn(),G(),H(`تم تحديث بيانات المرشح`,`success`)),$t()}function tn(e,t){if(!W())return;let n=e+t;if(n<0||n>=z.candidates.length)return;let r=z.candidates[e];z.candidates[e]=z.candidates[n],z.candidates[n]=r,B(),rn(),G()}function nn(e){W()&&(z.ballots.some(t=>Array.isArray(t.candidateIds)&&t.candidateIds.includes(e))?H(`لا يمكن حذف مرشح تم تسجيل أصوات له بالفعل.`,`error`):(z.candidates=z.candidates.filter(t=>t.id!==e),F.delete(e),B(),I(`SETUP_CHANGE`,null,{action:`candidate_remove`,candidateId:e}),rn(),G()))}function rn(){let t=document.getElementById(`candidatesCountBadge`),n=document.getElementById(`candidatesListContainer`);t&&(t.textContent=z.candidates.length),n&&(z.candidates.length===0?(n.innerHTML=`
          <div class="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs sm:text-sm text-slate-500">
            لم يتم إضافة أي مرشحين بعد. أضف أسماء المرشحين أعلاه.
          </div>`,J()):(n.innerHTML=z.candidates.map((t,n)=>`
        <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-7 h-7 rounded-lg bg-civic-900 text-white text-xs font-black flex items-center justify-center shrink-0">${n+1}</span>
            <div class="min-w-0">
              <p class="text-xs sm:text-sm font-extrabold text-slate-900 truncate">${e(t.name)}</p>
              ${t.symbol?`<span class="text-[11px] text-slate-500 font-semibold">${e(t.symbol)}</span>`:``}
              ${Ut(t)}
            </div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" data-ev="click" data-fn="moveCandidate" data-arg="${n}" data-arg2="-1" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أعلى">↑</button>
            <button type="button" data-ev="click" data-fn="moveCandidate" data-arg="${n}" data-arg2="1" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أسفل">↓</button>
            <button type="button" data-ev="click" data-fn="openEditModal" data-arg="${e(t.id)}" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="تعديل" aria-label="تعديل المرشح">✏️</button>
            <button type="button" data-ev="click" data-fn="removeCandidate" data-arg="${e(t.id)}" class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" title="حذف" aria-label="حذف المرشح">✕</button>
          </div>
        </div>
      `).join(``),J()))}function an(e){e.preventDefault();let t=document.getElementById(`committeeNameInput`),n=document.getElementById(`committeeRoleSelect`),r=t.value.trim();r?(z.committeeMembers.push({id:V(`comm`),name:r,role:n.value}),t.value=``,B(),sn()):H(`يرجى إدخال اسم عضو اللجنة.`,`warning`)}function on(e){z.committeeMembers=z.committeeMembers.filter(t=>t.id!==e),B(),sn()}function sn(){let t=document.getElementById(`committeeListContainer`);t&&(z.committeeMembers.length===0?(t.innerHTML=`<p class="text-xs text-slate-400">لم يتم إضافة أعضاء لجنة الفرز بعد.</p>`,J()):(t.innerHTML=z.committeeMembers.map(t=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
          <div class="min-w-0">
            <span class="text-xs sm:text-sm font-extrabold text-slate-900">${e(t.name)}</span>
            <span class="mr-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-civic-100 text-civic-900">${e(t.role)}</span>
          </div>
          <button type="button" data-ev="click" data-fn="removeCommitteeMember" data-arg="${e(t.id)}" class="p-1 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" aria-label="حذف عضو اللجنة">✕</button>
        </div>
      `).join(``),J()))}function cn(){let e=document.getElementById(`observerRoleSelect`).value,t=document.getElementById(`observerNameTextInput`),n=document.getElementById(`observerCandidateSelect`),r=document.getElementById(`observerNoteInput`),i=document.getElementById(`observerRepCandidateSelect`);e===`مرشح حاضر بنفسه`?(t.classList.add(`hidden`),n.classList.remove(`hidden`),i&&i.classList.add(`hidden`),r.classList.remove(`hidden`),G(),r.placeholder=`الرمز / الرقم الانتخابي للمرشح...`):e===`ممثل مرشح / وكيل`?(n.classList.add(`hidden`),t.classList.remove(`hidden`),t.placeholder=`اسم ممثل المرشح / الوكيل...`,r.classList.add(`hidden`),i&&i.classList.remove(`hidden`),G()):(n.classList.add(`hidden`),t.classList.remove(`hidden`),t.placeholder=`اسم الحاضر...`,i&&i.classList.add(`hidden`),r.classList.remove(`hidden`),r.placeholder=`الجهة الإشرافية / الصفة...`)}function G(){let t=document.getElementById(`observerCandidateSelect`),n=document.getElementById(`observerRepCandidateSelect`);if(t){let n=new Set(z.observers.filter(e=>e.role===`مرشح حاضر بنفسه`&&e.candidateId).map(e=>e.candidateId)),r=t.value;t.innerHTML=`<option value="">-- اختر المرشح من القائمة --</option>`+z.candidates.map((t,r)=>{let i=n.has(t.id),a=`${r+1}. ${t.name}${t.symbol?` — ${t.symbol}`:``}${i?` [مسجل مسبقاً]`:``}`;return`<option value="${t.id}" ${i?`disabled`:``}>${e(a)}</option>`}).join(``),r&&!n.has(r)&&(t.value=r)}if(n){let t=n.value;n.innerHTML=`<option value="">-- اختر المرشح المُوكِّل (الرقم / الاسم / الرمز) --</option>`+z.candidates.map((t,n)=>{let r=`#${n+1} — ${t.name}${t.symbol?` (الرمز/الرقم: ${t.symbol})`:``}`;return`<option value="${t.id}">${e(r)}</option>`}).join(``),t&&z.candidates.some(e=>e.id===t)&&(n.value=t)}}function ln(){let e=document.getElementById(`observerCandidateSelect`).value,t=document.getElementById(`observerNoteInput`),n=z.candidates.find(t=>t.id===e);n&&n.symbol&&(t.value=n.symbol)}function un(e){e.preventDefault();let t=document.getElementById(`observerRoleSelect`).value,n=document.getElementById(`observerNoteInput`),r=n.value.trim(),i=``,a=``;if(t===`مرشح حاضر بنفسه`){let e=document.getElementById(`observerCandidateSelect`);a=e.value;let t=z.candidates.find(e=>e.id===a);if(!t){H(`يرجى اختيار المرشح من القائمة.`,`warning`);return}i=t.name,e.value=``}else if(t===`ممثل مرشح / وكيل`){let e=document.getElementById(`observerNameTextInput`),t=document.getElementById(`observerRepCandidateSelect`);if(i=e.value.trim(),!i){H(`يرجى إدخال اسم ممثل المرشح / الوكيل.`,`warning`);return}if(z.candidates.length===0){H(`يرجى إضافة المرشحين أولاً لتحديد المرشح المُوكِّل.`,`warning`);return}a=t?t.value:``;let n=z.candidates.findIndex(e=>e.id===a),o=n>=0?z.candidates[n]:null;if(!o){H(`يرجى اختيار المرشح المُوكِّل من القائمة.`,`warning`);return}r=`عن المرشح: #${n+1} ${o.name}${o.symbol?` (${o.symbol})`:``}`,e.value=``,t&&(t.value=``)}else{let e=document.getElementById(`observerNameTextInput`);if(i=e.value.trim(),!i){H(`يرجى إدخال اسم الحاضر.`,`warning`);return}e.value=``}z.observers.push({id:V(`obs`),role:t,name:i,candidateId:a,note:r}),n.value=``,B(),fn(),G()}function dn(e){z.observers=z.observers.filter(t=>t.id!==e),B(),fn(),G()}function fn(){let t=document.getElementById(`observersListContainer`);t&&(z.observers.length===0?t.innerHTML=`<p class="text-xs text-slate-400">لم يتم تسجيل حضور مراقبين أو مرشحين بعد.</p>`:(t.innerHTML=z.observers.map(t=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
          <div class="min-w-0">
            <span class="text-xs sm:text-sm font-extrabold text-slate-900">${e(t.name)}</span>
            <span class="mr-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">${e(t.role)}</span>
            ${t.note?`<span class="block text-[11px] text-slate-500 mt-0.5">${e(t.note)}</span>`:``}
          </div>
          <button type="button" data-ev="click" data-fn="removeObserver" data-arg="${e(t.id)}" class="p-1 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" aria-label="حذف الحاضر">✕</button>
        </div>
      `).join(``),J()))}function pn(e){if(!W()){K(),xr();return}z.settings.ballotChoicesMode=e===`exact`?`exact`:`range`,B();let t=document.getElementById(`ballotChoicesRangeBox`),n=document.getElementById(`ballotChoicesExactBox`);t&&t.classList.toggle(`hidden`,z.settings.ballotChoicesMode===`exact`),n&&n.classList.toggle(`hidden`,z.settings.ballotChoicesMode!==`exact`)}function K(){let e=z.settings;document.getElementById(`electionTitleInput`).value=e.title||``,document.getElementById(`eligibleVotersInput`).value=e.eligibleVoters||``,document.getElementById(`winnersCountInput`).value=e.winnersCount||1;let t=e.ballotChoicesMode===`exact`?`exact`:`range`,n=document.getElementById(`ballotChoicesModeSelect`);n&&(n.value=t);let r=document.getElementById(`minChoicesInput`);r&&(r.value=e.minChoices??1),document.getElementById(`maxChoicesInput`).value=e.maxChoices??1;let i=document.getElementById(`exactChoicesInput`);i&&(i.value=e.exactChoices??1);let a=document.getElementById(`ballotChoicesRangeBox`),o=document.getElementById(`ballotChoicesExactBox`);a&&a.classList.toggle(`hidden`,t===`exact`),o&&o.classList.toggle(`hidden`,t!==`exact`),document.getElementById(`hideResultsCheckbox`).checked=!!e.hideResultsDuringTally,document.getElementById(`quorumEnabledCheckbox`).checked=!!e.quorumEnabled,document.getElementById(`quorumMinInput`).value=e.quorumMinAttendees||50,document.getElementById(`quorumInputBox`).classList.toggle(`hidden`,!e.quorumEnabled),document.getElementById(`minVotesTypeSelect`).value=e.minVotesType||`none`,document.getElementById(`minVotesValueInput`).value=e.minVotesValue||``,Ct(e.minVotesType||`none`),document.querySelectorAll(`input[name="electionDurationMode"]`).forEach(t=>{t.checked=t.value===(e.electionDurationMode||`single`)}),document.getElementById(`electionStartDateInput`).value=e.electionStartDate||L(),document.getElementById(`electionEndDateInput`).value=e.electionEndDate||e.electionStartDate||L(),document.getElementById(`votingOpenTimeInput`).value=e.votingOpenTime||``,document.getElementById(`votingCloseTimeInput`).value=e.votingCloseTime||``,Tt(e.electionDurationMode||`single`),document.getElementById(`tallyDateInput`).value=e.tallyDate||L(),document.getElementById(`tallyStartTimeInput`).value=e.tallyStartTime||R(),document.getElementById(`tallyEndAutoCheckbox`).checked=e.tallyEndAuto!==!1,document.getElementById(`tallyEndDateInput`).value=e.tallyEndDate||L(),document.getElementById(`tallyEndTimeInput`).value=e.tallyEndTime||``,Dt(e.tallyEndAuto!==!1),Pt(),Ht(),xn(),rn(),sn(),fn(),cn(),En()}function mn(e){return e===`seat`?`seatRules`:e===`list`?`listRules`:`quotaRules`}function hn(e){if(!W())return;let t=e===`seat`?`seatRule`:e===`list`?`listRule`:`quotaRule`,n=document.getElementById(`${t}NameInput`),r=document.getElementById(`${t}ModeSelect`),i=document.getElementById(`${t}TargetInput`),a=document.getElementById(`${t}MinInput`),o=document.getElementById(`${t}MaxInput`),s=(n?.value||``).trim();if(!s){H(`يرجى إدخال الاسم أولاً.`,`warning`),n&&n.focus();return}let c=mn(e);if(Array.isArray(z.settings[c])||(z.settings[c]=[]),z.settings[c].some(e=>e.name===s)){H(`البند "${s}" مضاف بالفعل.`,`warning`);return}let l=r?.value===`percent`?`percent`:`count`,u=(i?.value||``).trim(),d=(a?.value||``).trim(),f=(o?.value||``).trim(),p={id:V(e),name:s,targetMode:l,targetValue:u===``?null:Math.max(0,Number(u)||0),min:d===``?null:Math.max(0,Number(d)||0),max:f===``?null:Math.max(0,Number(f)||0)};p.min!==null&&p.max!==null&&p.min>p.max?H(`الحد الأدنى لا يمكن أن يتجاوز الحد الأعلى.`,`error`):(z.settings[c].push(p),n&&(n.value=``),i&&(i.value=``),a&&(a.value=``),o&&(o.value=``),B(),I(`SETUP_CHANGE`,null,{action:`${e}_rule_add`,name:s,targetMode:l,targetValue:p.targetValue,min:p.min,max:p.max}),xn(),H(`تمت إضافة "${s}" بنجاح.`,`success`))}function gn(e){W()&&(z.settings.seatRules=(z.settings.seatRules||[]).filter(t=>t.id!==e),B(),I(`SETUP_CHANGE`,null,{action:`seat_rule_remove`,id:e}),xn())}function _n(e){W()&&(z.settings.listRules=(z.settings.listRules||[]).filter(t=>t.id!==e),B(),I(`SETUP_CHANGE`,null,{action:`list_rule_remove`,id:e}),xn())}function vn(e){W()&&(z.settings.quotaRules=(z.settings.quotaRules||[]).filter(t=>t.id!==e),B(),I(`SETUP_CHANGE`,null,{action:`quota_rule_remove`,id:e}),xn())}function yn(e){let t=e.targetMode===`percent`?`%`:` مقعد/ناجح`,n=[];return e.targetValue!==null&&e.targetValue!==void 0&&n.push(`المطلوب: ${e.targetValue}${t}`),e.min!==null&&e.min!==void 0&&n.push(`أدنى: ${e.min}${e.targetMode===`percent`?`%`:``}`),e.max!==null&&e.max!==void 0&&n.push(`أعلى: ${e.max}${e.targetMode===`percent`?`%`:``}`),n.length>0?n.join(` • `):`تصنيف بدون حد عددي`}function bn(){let t=z.settings||{},n=Array.isArray(t.seatRules)?t.seatRules:[],r=Array.isArray(t.listRules)?t.listRules:[],i=Array.isArray(t.quotaRules)?t.quotaRules:[],a=(t,n,r,i)=>{let a=document.getElementById(t),o=document.getElementById(n);if(a&&a.classList.toggle(`hidden`,r.length===0),o){let t=o.value;o.innerHTML=[`<option value="">${i}</option>`,...r.map(t=>`<option value="${e(t.name)}">${e(t.name)}</option>`)].join(``),o.value=r.some(e=>e.name===t)?t:``}};a(`candidateSeatWrap`,`candidateSeatSelect`,n,`بدون تحديد`),a(`candidateListWrap`,`candidateListSelect`,r,`فردي (بدون قائمة)`),a(`candidateQuotaWrap`,`candidateQuotaSelect`,i,`عامة (بدون كوتا محددة)`),a(`editCandidateSeatWrap`,`editCandidateSeatSelect`,n,`بدون تحديد`),a(`editCandidateListWrap`,`editCandidateListSelect`,r,`فردي (بدون قائمة)`),a(`editCandidateQuotaWrap`,`editCandidateQuotaSelect`,i,`عامة (بدون كوتا محددة)`)}function xn(){let t=z.settings||{},n=(t,n,r)=>{let i=document.getElementById(t);i&&(i.innerHTML=(Array.isArray(n)?n:[]).map(t=>`
          <div class="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs">
            <div>
              <strong class="text-civic-900">${e(t.name)}</strong>
              <span class="text-slate-600 mr-1.5">(${e(yn(t))})</span>
            </div>
            <button type="button" data-ev="click" data-fn="${r}" data-arg="${e(t.id)}" class="px-2 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold" aria-label="حذف">✕</button>
          </div>
        `).join(``))};n(`seatRulesListContainer`,t.seatRules,`removeSeatRule`),n(`listRulesListContainer`,t.listRules,`removeListRule`),n(`quotaRulesListContainer`,t.quotaRules,`removeQuotaRule`),bn(),J()}var q=[{id:`rules`,cardId:`votingRulesCard`},{id:`schedule`,cardId:`scheduleCard`},{id:`boxes`,cardId:`boxesCard`},{id:`taxonomy`,cardId:`taxonomyCard`},{id:`candidates`,cardId:`candidatesCard`},{id:`committee`,cardId:`committeeCard`}],Sn=`rules`;function Cn(e){q.some(t=>t.id===e)&&(Sn=e,En())}function wn(){let e=q.findIndex(e=>e.id===Sn);e>=0&&e<q.length-1&&(Sn=q[e+1].id,En())}function Tn(){let e=q.findIndex(e=>e.id===Sn);e>0&&(Sn=q[e-1].id,En())}function J(){let e=z.settings,t=document.getElementById(`setupSummaryRules`);t&&(t.textContent=e.title&&e.title.trim()?e.title.trim():`عدد المقاعد: ${e.winnersCount||1}`);let n=document.getElementById(`setupSummarySchedule`);n&&(n.textContent=e.tallyDate||L());let r=document.getElementById(`setupSummaryBoxes`);r&&(r.textContent=e.boxMode===`multiple`?`${z.boxes.length} صناديق`:`صندوق واحد`);let i=document.getElementById(`setupSummaryTaxonomy`);if(i){let t=(e.seatRules||[]).length,n=(e.listRules||[]).length,r=(e.quotaRules||[]).length;i.textContent=t+n+r>0?`${t} مقعد • ${n} قائمة • ${r} كوتا`:`اختياري (فارغ)`}let a=document.getElementById(`setupSummaryCandidates`);a&&(a.textContent=`${z.candidates.length} مرشح`);let o=document.getElementById(`setupSummaryCommittee`);o&&(o.textContent=`${(z.committeeMembers||[]).length} أعضاء • ${(z.observers||[]).length} حضور`);let s=document.getElementById(`setupReadinessHint`);s&&(z.candidates.length===0?(s.className=`p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-900`,s.textContent=`أضف مرشحاً واحداً على الأقل قبل بدء الفرز.`):(s.className=`p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-900`,s.textContent=`جاهز لبدء الفرز (${z.candidates.length} مرشح).`))}function En(){let e=Math.max(0,q.findIndex(e=>e.id===Sn)),t=q[e];Sn=t.id,q.forEach(e=>{let n=document.getElementById(e.cardId);n&&n.classList.toggle(`hidden`,e.id!==t.id)}),document.querySelectorAll(`.setup-step-btn`).forEach(e=>{let n=e.getAttribute(`data-setup-step`)===t.id,r=e.querySelector(`.setup-step-num`),i=e.querySelector(`.setup-step-sub`);n?(e.className=`setup-step-btn w-full text-right p-3 rounded-xl border transition flex items-start gap-2.5 bg-civic-900 text-white border-civic-900 shadow-sm`,e.setAttribute(`aria-current`,`step`),r&&(r.className=`setup-step-num w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 bg-white text-civic-900`),i&&(i.className=`setup-step-sub block text-[11px] truncate mt-0.5 text-civic-100`)):(e.className=`setup-step-btn w-full text-right p-3 rounded-xl border transition flex items-start gap-2.5 bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200`,e.removeAttribute(`aria-current`),r&&(r.className=`setup-step-num w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 bg-civic-100 text-civic-900`),i&&(i.className=`setup-step-sub block text-[11px] truncate mt-0.5 text-slate-600`))});let n=document.getElementById(`setupSidebarProgress`);n&&(n.textContent=`${e+1} / ${q.length}`);let r=document.getElementById(`setupStepCounter`);r&&(r.textContent=`صفحة ${e+1} من ${q.length}`);let i=document.getElementById(`setupPrevBtn`);i&&(i.disabled=e===0);let a=document.getElementById(`setupNextBtn`);a&&a.classList.toggle(`hidden`,e===q.length-1);let o=document.getElementById(`setupFinishToTallyBtn`);o&&o.classList.toggle(`hidden`,e!==q.length-1),J()}function Dn(){return n(z.ballots,z.candidates)}function On(){return r(z.ballots,z.candidates)}function kn(){return nt?(H(`⛔ تم إيقاف الفرز بسبب فشل الحفظ في قاعدة بيانات المتصفح (IndexedDB).`,`error`),!1):z.resultApproved?(H(`تم اعتماد النتيجة نهائياً ولا يمكن تعديل الفرز.`,`warning`),!1):z.tallyFinished?(H(`تم إنهاء عملية الفرز؛ لتعديل الفرز اضغط "إعادة فتح الفرز".`,`warning`),!1):!z.tallyPaused||(H(`عملية الفرز متوقفة مؤقتاً؛ اضغط "استئناف عملية الفرز" للمتابعة.`,`warning`),!1)}function An(e){kn()&&(F.has(e)?(F.delete(e),mt(420,.05)):(F.add(e),mt(620,.06)),Pn())}function jn(){F.clear(),Pn()}function Mn(){let e=z.settings;if((e.ballotChoicesMode===`exact`?`exact`:`range`)==`exact`){let t=Math.max(1,parseInt(e.exactChoices,10)||1);return t===1?`رقم ثابت: مرشح واحد (1) بالضبط`:`رقم ثابت: ${t} مرشحين بالضبط`}let t=Math.max(0,parseInt(e.minChoices,10)||0),n=Math.max(0,parseInt(e.maxChoices,10)||0);return t>0&&n>0?t===n?t===1?`مرشح واحد (1)`:`${t} مرشحين`:`من ${t} إلى ${n} مرشحين`:t>0?`الحد الأدنى ${t} (بدون حد أقصى)`:n>0?n===1?`الحد الأقصى: مرشح واحد (1)`:`الحد الأقصى: ${n} مرشحين`:``}function Nn(e){return i(e,z.settings)}function Pn(){let e=F.size,t=Nn(e),n=e>0&&!t.valid,r=document.getElementById(`selectedCountBadge`);r&&(r.textContent=t.badgeText);let i=document.getElementById(`overLimitAlert`),a=document.getElementById(`overLimitAlertText`);i&&i.classList.toggle(`hidden`,!n),a&&n&&(a.textContent=`⚠️ ${t.reason} — ستُسجّل الورقة كـ «ورقة باطلة» مع تجميع صوت باطل لكل مرشح من المختارين (${e}).`);let o=document.getElementById(`submitValidBtn`);o&&(o.disabled=e===0,o.classList.toggle(`opacity-50`,e===0),n?(o.className=`py-3.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-black shadow-sm transition flex items-center justify-center gap-2`,o.innerHTML=`<span>⚠️ تسجيل ورقة باطلة (${e})</span><span class="text-[11px] opacity-80">(Enter)</span>`):(o.className=`py-3.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black shadow-sm transition flex items-center justify-center gap-2`+(e===0?` opacity-50`:``),o.innerHTML=`<span>✅ اعتماد صوت صحيح</span><span class="text-[11px] opacity-80">(Enter)</span>`)),document.querySelectorAll(`[data-tally-cand-id]`).forEach(e=>{let t=e.getAttribute(`data-tally-cand-id`),n=F.has(t);e.classList.toggle(`candidate-card-selected`,n);let r=e.querySelector(`.cand-check-indicator`);r&&(r.textContent=n?`✓`:``,r.className=n?`cand-check-indicator w-6 h-6 rounded-lg bg-emerald-700 text-white text-xs font-black flex items-center justify-center shrink-0`:`cand-check-indicator w-6 h-6 rounded-lg border border-slate-300 bg-white text-xs font-black flex items-center justify-center shrink-0`)})}function Fn(e){if(z.settings.boxMode!==`multiple`)return;let t=z.boxes.find(t=>t.id===e);if(!t||!t.capacity||t.capacity<=0)return;let n=z.ballots.filter(t=>t.boxId===e).length;n>=t.capacity&&H(`اكتمل عدد أوراق "${t.name}" (${n}/${t.capacity}). يمكنك الانتقال للصندوق التالي.`,`warning`)}function In(e){tt=e||``;let t=document.getElementById(`quickUndoBanner`),n=document.getElementById(`quickUndoText`);t&&n&&(tt&&!z.tallyFinished&&!z.resultApproved&&!z.tallyPaused?(n.textContent=tt,t.classList.remove(`hidden`)):t.classList.add(`hidden`))}function Ln(){if(!kn())return;let e=F.size;if(e===0){H(`اختر مرشحاً واحداً على الأقل لاعتماد الصوت الصحيح، أو اختر "ورقة فارغة".`,`warning`);return}let t=Nn(e),n=z.settings.boxMode===`multiple`?z.activeBoxId:z.boxes[0]?.id||`box_1`;if(!t.valid){let e=Array.from(F),r=V(`bal`);z.ballots.push({id:r,type:`invalid`,candidateIds:e,invalidReason:t.reason,boxId:n,timestamp:new Date().toISOString()}),F.clear(),B(),I(`BALLOT_ADD`,n,{ballotId:r,ballotType:`invalid`,candidateIds:e,invalidReason:t.reason}),mt(260,.12,`sawtooth`),Y(),In(`تم تسجيل الورقة #${z.ballots.length} كـ «ورقة باطلة» (${e.length} اختيار).`),Fn(n),H(`تم تسجيل الورقة كـ «ورقة باطلة» وإضافة صوت باطل لكل مرشح من المختارين (${e.length}).`,`warning`);return}let r=Array.from(F),i=V(`bal`);z.ballots.push({id:i,type:`valid`,candidateIds:r,boxId:n,timestamp:new Date().toISOString()}),F.clear(),B(),I(`BALLOT_ADD`,n,{ballotId:i,ballotType:`valid`,candidateIds:r}),mt(760,.09),Y(),In(`تم اعتماد الورقة #${z.ballots.length} (صوت صحيح — ${r.length} مرشح).`),Fn(n)}function Rn(){if(!kn())return;let e=z.settings.boxMode===`multiple`?z.activeBoxId:z.boxes[0]?.id||`box_1`,t=V(`bal`);z.ballots.push({id:t,type:`blank`,candidateIds:[],boxId:e,timestamp:new Date().toISOString()}),F.clear(),B(),I(`BALLOT_ADD`,e,{ballotId:t,ballotType:`blank`,candidateIds:[]}),mt(480,.09),Y(),In(`تم تسجيل الورقة #${z.ballots.length} (ورقة فارغة).`),Fn(e)}function zn(){if(!kn())return;let e=z.settings.boxMode===`multiple`?z.activeBoxId:z.boxes[0]?.id||`box_1`,t=Array.from(F),n=t.length>0?Nn(t.length):{valid:!0,reason:``},r=V(`bal`),i=n.valid?``:n.reason;z.ballots.push({id:r,type:`invalid`,candidateIds:t,invalidReason:i,boxId:e,timestamp:new Date().toISOString()}),F.clear(),B(),I(`BALLOT_ADD`,e,{ballotId:r,ballotType:`invalid`,candidateIds:t,invalidReason:i}),mt(260,.12,`sawtooth`),Y(),In(`تم تسجيل الورقة #${z.ballots.length} (صوت باطل).`),Fn(e),t.length>0&&H(`تم تسجيل الورقة كـ «ورقة باطلة» وإضافة صوت باطل لكل مرشح من المختارين (${t.length}).`,`warning`)}function Bn(){z.tallyFinished||z.resultApproved?H(`عملية الفرز منتهية بالفعل.`,`info`):z.tallyPaused?Wn():Vn()}function Vn(){let e=document.getElementById(`pauseReasonInput`);e&&(e.value=``);let t=document.getElementById(`pauseTallyModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function Hn(){let e=document.getElementById(`pauseTallyModal`);e&&e.classList.add(`hidden`)}function Un(){let e=document.getElementById(`pauseReasonInput`),t=e?e.value.trim():``;if(!t){H(`يرجى ذكر سبب إيقاف عملية الفرز.`,`warning`),e&&e.focus();return}Array.isArray(z.pauseLogs)||(z.pauseLogs=[]);let n=V(`pause`),r=L(),i=R();z.pauseLogs.push({id:n,reason:t,pausedDate:r,pausedAt:i,pausedIso:new Date().toISOString(),resumedDate:``,resumedAt:``,resumedIso:``}),z.tallyPaused=!0,F.clear(),Hn(),B(),I(`TALLY_PAUSE`,null,{pauseId:n,reason:t,pausedDate:r,pausedAt:i}),Y(),In(``),H(`تم إيقاف عملية الفرز مؤقتاً وتعطيل لوحة التصويت.`,`warning`)}function Wn(){if(!z.tallyPaused)return;Array.isArray(z.pauseLogs)||(z.pauseLogs=[]);let e=null;for(let t=z.pauseLogs.length-1;t>=0;t--)if(!z.pauseLogs[t].resumedIso){z.pauseLogs[t].resumedDate=L(),z.pauseLogs[t].resumedAt=R(),z.pauseLogs[t].resumedIso=new Date().toISOString(),e=z.pauseLogs[t];break}z.tallyPaused=!1,B(),e&&I(`TALLY_RESUME`,null,{pauseId:e.id,resumedDate:e.resumedDate,resumedAt:e.resumedAt}),Y();let t=document.getElementById(`pauseTallyBtn`);t&&document.activeElement===t&&t.blur(),document.activeElement&&document.activeElement.closest&&document.activeElement.closest(`#tallyPausedBanner`)&&document.activeElement.blur(),H(`تم استئناف عملية الفرز وتفعيل لوحة التصويت.`,`success`)}function Gn(){if(!kn())return;if(z.ballots.length===0){H(`لا توجد أوراق مسجلة للتراجع عنها.`,`info`);return}let e=z.ballots.pop();F.clear(),X(`void_undo`,`↩️ تراجع عن آخر ورقة`,`إلغاء الورقة (${e.id})`),B(),I(`BALLOT_VOID`,e.boxId||null,{targetBallotId:e.id,reason:`undo`}),mt(360,.08),Y(),In(``),H(`تم التراجع عن آخر ورقة مسجلة وتوثيق الإجراء في السجل`,`info`)}function Kn(e){if(!kn())return;let t=z.ballots.find(t=>t.id===e);t&&(z.ballots=z.ballots.filter(t=>t.id!==e),X(`void_delete`,`🗑️ حذف ورقة من السجل`,`حذف الورقة (${t.id})`),B(),I(`BALLOT_VOID`,t.boxId||null,{targetBallotId:t.id,reason:`delete`}),Y(),In(``),H(`تم حذف الورقة من السجل وإعادة الحساب وتوثيق الإجراء`,`info`))}function qn(e){z.activeBoxId=e,B(),Y()}function Jn(){let e=z.boxes.findIndex(e=>e.id===z.activeBoxId);e>=0&&e<z.boxes.length-1?(z.activeBoxId=z.boxes[e+1].id,B(),Y(),H(`تم الانتقال إلى "${z.boxes[e+1].name}"`,`success`)):H(`هذا هو الصندوق الأخير في القائمة.`,`info`)}function Yn(){z.settings.tallyEndAuto!==!1&&(z.settings.tallyEndDate=L(),z.settings.tallyEndTime=R(),B()),_t(`results`)}function Y(){let t=z.ballots.length,n=z.ballots.filter(e=>e.type===`valid`).length,r=z.ballots.filter(e=>e.type===`blank`).length,i=z.ballots.filter(e=>e.type===`invalid`).length;document.getElementById(`statTotalBallots`).textContent=t,document.getElementById(`statValidBallots`).textContent=n,document.getElementById(`statBlankBallots`).textContent=r,document.getElementById(`statInvalidBallots`).textContent=i,document.getElementById(`navTallyCount`).textContent=t,document.getElementById(`currentBallotNumber`).textContent=t+1;let a=Mn();document.getElementById(`tallyRuleHint`).textContent=a?`شرط صحة الورقة: ${a} — وأي اختيار يخالف الشرط يُسجّل كورقة باطلة مع تجميع الأصوات الباطلة لكل مرشح.`:`الاختيار مفتوح لأي عدد من المرشحين في الورقة الواحدة`;let o=document.getElementById(`activeBoxBanner`);if(z.settings.boxMode===`multiple`&&z.boxes.length>0){o.classList.remove(`hidden`),z.boxes.some(e=>e.id===z.activeBoxId)||(z.activeBoxId=z.boxes[0].id);let t=z.boxes.find(e=>e.id===z.activeBoxId)||z.boxes[0],n=z.boxes.findIndex(e=>e.id===t.id),r=z.ballots.filter(e=>e.boxId===t.id).length;document.getElementById(`activeBoxTitle`).textContent=`${t.name} (${n+1} من ${z.boxes.length})`,document.getElementById(`activeBoxProgressText`).textContent=t.capacity>0?`تم فرز ${r} من أصل ${t.capacity} ورقة`:`تم فرز ${r} ورقة في هذا الصندوق`;let i=document.getElementById(`activeBoxSelector`);i.innerHTML=z.boxes.map(n=>{let r=z.ballots.filter(e=>e.boxId===n.id).length;return`<option value="${n.id}" ${n.id===t.id?`selected`:``}>${e(n.name)} (${r}${n.capacity>0?`/`+n.capacity:``})</option>`}).join(``),document.getElementById(`nextBoxBtn`).classList.toggle(`hidden`,n>=z.boxes.length-1);let a=document.getElementById(`activeBoxProgressBarWrap`),s=document.getElementById(`activeBoxProgressBar`);if(t.capacity>0){a.classList.remove(`hidden`);let e=Math.min(100,Math.round(r/t.capacity*100));s.style.width=`${e}%`}else a.classList.add(`hidden`)}else o.classList.add(`hidden`);let s=Dn(),c=On(),l=!!z.settings.hideResultsDuringTally,u=document.getElementById(`tallyCandidatesGrid`),d=z.candidates.length<=9;u.innerHTML=z.candidates.map((t,n)=>{let r=d&&n<9?`<span class="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-black">${n+1}</span>`:`<span></span>`,i=c[t.id]||0,a=l?`<span class="text-[11px] text-slate-400 font-semibold">مخفي</span>`:`<div class="flex items-center gap-1.5 flex-wrap justify-end">
              <span class="px-2 py-0.5 rounded-full bg-civic-50 text-civic-900 text-xs font-extrabold">${s[t.id]||0} صوت</span>
              ${i>0?`<span class="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-extrabold">باطل: ${i}</span>`:``}
            </div>`;return`
          <button type="button" data-tally-cand-id="${t.id}" data-ev="click" data-fn="toggleCandidateSelection" data-arg="${t.id}"
            class="text-right p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border-2 border-slate-200 transition flex flex-col justify-between gap-2">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="text-sm font-black text-slate-900 leading-snug">${e(t.name)}</p>
                ${t.symbol?`<span class="text-xs text-slate-500 font-semibold block mt-0.5">${e(t.symbol)}</span>`:``}
                ${Ut(t)}
              </div>
              <span class="cand-check-indicator w-6 h-6 rounded-lg border border-slate-300 bg-white text-xs font-black flex items-center justify-center shrink-0"></span>
            </div>
            <div class="flex items-center justify-between pt-2 border-t border-slate-200/70">
              ${r}
              ${a}
            </div>
          </button>`}).join(``),Pn();let f=document.getElementById(`tallyTopCandidatesCard`),p=document.getElementById(`tallyTopCandidatesList`);if(f&&p){if(l)f.classList.add(`hidden`);else{f.classList.remove(`hidden`);let t=z.candidates.map(e=>({...e,votes:s[e.id]||0,invalidVotes:c[e.id]||0})).sort((e,t)=>t.votes-e.votes).slice(0,5);p.innerHTML=t.length===0||n===0?`<p class="text-xs text-slate-400 text-center py-3">لم تُسجل أصوات صحيحة بعد.</p>`:t.map((t,r)=>{let i=n>0?(t.votes/n*100).toFixed(1):`0.0`;return`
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
                </div>`}).join(``)}}let m=!!z.resultApproved,h=!!(z.tallyFinished||m),g=!h&&!!z.tallyPaused,_=h||g,v=Array.isArray(z.pauseLogs)?z.pauseLogs:[],y=Array.isArray(z.workflowLogs)?z.workflowLogs:[],b=document.getElementById(`tallyFinishedBanner`),x=document.getElementById(`tallyPausedBanner`),S=document.getElementById(`tallyBoardArea`),C=document.getElementById(`pauseTallyBtn`),w=document.getElementById(`undoBallotBtn`);if(b&&(b.classList.toggle(`hidden`,!h),h)){let e=document.getElementById(`tallyFinishedTitle`),t=document.getElementById(`tallyFinishedSubtext`),n=document.getElementById(`tallyReopenFromBannerBtn`);e&&(e.textContent=m?`🔒 تم اعتماد النتيجة نهائياً — لوحة الفرز مغلقة تماماً`:`🔒 تم إنهاء عملية الفرز (نتيجة أولية) — لوحة الفرز غير نشطة`),t&&(t.textContent=m?`لا يمكن إعادة فتح الفرز أو تعديل البيانات بعد الاعتماد النهائي.`:`يمكنك معاينة وطباعة النتيجة الأولية من صفحة النتيجة، أو إعادة فتح الفرز مع ذكر السبب.`),n&&n.classList.toggle(`hidden`,m)}if(x&&(x.classList.toggle(`hidden`,!g),g)){let e=v.slice().reverse().find(e=>!e.resumedIso)||v[v.length-1],t=document.getElementById(`tallyPausedReasonText`),n=document.getElementById(`tallyPausedTimeText`);t&&(t.textContent=e?`السبب: ${e.reason}`:``),n&&(n.textContent=e?`وقت الإيقاف: ${e.pausedDate} ${e.pausedAt}`:``)}S&&(_?(S.style.opacity=`0.45`,S.style.pointerEvents=`none`,S.style.filter=`grayscale(45%)`,S.setAttribute(`aria-disabled`,`true`),S.querySelectorAll(`button`).forEach(e=>{e.disabled=!0})):(S.style.opacity=``,S.style.pointerEvents=``,S.style.filter=``,S.removeAttribute(`aria-disabled`),S.querySelectorAll(`button`).forEach(e=>{e.id!==`submitValidBtn`&&(e.disabled=!1)}))),w&&(w.disabled=_,w.style.opacity=_?`0.45`:``,w.style.pointerEvents=_?`none`:``),C&&(C.disabled=h,C.style.opacity=h?`0.45`:``,C.style.pointerEvents=h?`none`:``,g?(C.textContent=`▶️ استئناف عملية الفرز`,C.className=`px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black shadow-sm transition`):(C.textContent=`⏸️ إيقاف عملية الفرز`,C.className=`px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-black shadow-sm transition`)),document.getElementById(`logCountBadge`).textContent=`${t} ورقة`;let T=document.getElementById(`ballotLogContainer`),E={};z.candidates.forEach(e=>{E[e.id]=e.name});let D={};z.boxes.forEach(e=>{D[e.id]=e.name});let O=[];z.ballots.forEach((e,t)=>{O.push({kind:`ballot`,num:t+1,item:e,sortMs:e.timestamp&&Date.parse(e.timestamp)||t})}),v.forEach((e,t)=>{O.push({kind:`pause`,item:e,sortMs:e.pausedIso&&Date.parse(e.pausedIso)||t+.1}),e.resumedIso&&O.push({kind:`resume`,item:e,sortMs:Date.parse(e.resumedIso)||t+.2})}),y.forEach((e,t)=>{O.push({kind:`workflow`,item:e,sortMs:e.iso&&Date.parse(e.iso)||t+.3})}),O.length===0?T.innerHTML=`<p class="text-xs text-slate-400 text-center py-6">لا توجد أوراق مسجلة بعد.</p>`:(O.sort((e,t)=>t.sortMs-e.sortMs),T.innerHTML=O.map(t=>{if(t.kind===`workflow`){let n=t.item,r=n.action===`approve`?`bg-emerald-700 text-white`:n.action===`reopen`?`bg-amber-500 text-slate-950`:`bg-civic-900 text-white`;return`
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
            </div>`}let n=t.item,r=t.num,i=``,a=``;if(n.type===`valid`)i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">صحيح</span>`,a=(n.candidateIds||[]).map(t=>e(E[t]||``)).join(`، `);else if(n.type===`blank`)i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">فارغ</span>`,a=`ورقة بيضاء بدون اختيارات`;else{i=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800">باطل</span>`;let t=(n.candidateIds||[]).map(t=>e(E[t]||``)).filter(Boolean).join(`، `);a=t?`المختارون (غير صحيح): ${t}`:`صوت غير صحيح`}let o=z.settings.boxMode===`multiple`&&D[n.boxId]?`<span class="text-[10px] text-slate-400 font-bold">[${e(D[n.boxId])}]</span>`:``;return`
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
          </div>`}).join(``))}function Xn(){return o(z)}var Zn=null;function Qn(e,t){if(z.resultApproved){Tr();return}let n=(z.candidates||[]).find(t=>t.id===e),r=z.statusOverrides[e]||`auto`;if(r===t)return;Zn={candId:e,prevVal:r,newVal:t};let i=document.getElementById(`statusOverrideSummary`),a=document.getElementById(`statusOverrideReasonInput`);i&&(i.textContent=`المرشح: ${n?n.name:e} — من "${or(r===`auto`?`lost`:r)}" إلى "${t===`auto`?`تلقائي`:or(t)}"`),a&&(a.value=``);let o=document.getElementById(`statusOverrideModal`);o&&o.classList.remove(`hidden`),a&&setTimeout(()=>a.focus(),50)}function $n(){Zn=null;let e=document.getElementById(`statusOverrideModal`);e&&e.classList.add(`hidden`),Tr()}async function er(){if(!Zn)return;let e=document.getElementById(`statusOverrideReasonInput`),t=e?e.value.trim():``;if(!t){H(`يرجى كتابة السبب الرسمي لتعديل حالة المرشح.`,`warning`),e&&e.focus();return}let{candId:n,prevVal:r,newVal:i}=Zn;Zn=null;let a=document.getElementById(`statusOverrideModal`);a&&a.classList.add(`hidden`),await I(`STATUS_OVERRIDE`,null,{candidateId:n,previousValue:r,newValue:i,reason:t,coordinatorId:P}),z.statusOverrides=ge(z.events),B(),Tr(),H(`تم توثيق تعديل حالة المرشح في سجل الأحداث.`,`success`)}var tr=null;function nr(e){if(z.resultApproved){H(`النتيجة معتمدة نهائياً ولا يمكن تعديلها.`,`warning`);return}let t=String(e||``).indexOf(`::`);if(t<0)return;let n=e.slice(0,t),r=e.slice(t+2),i={seat:`المنصب / المقعد`,list:`القائمة الانتخابية`,quota:`الكوتا`},a=Cr(Xn()),o=({seat:a.seats,list:a.lists,quota:a.quotas}[n]||[]).find(e=>e.name===r),s=z.taxonomyOverrides&&z.taxonomyOverrides[`${n}:${r}`]||{};tr={category:n,name:r};let c=document.getElementById(`taxonomyOverrideSummary`),l=document.getElementById(`taxonomyOverrideStatusSelect`),u=document.getElementById(`taxonomyOverrideWinnersInput`),d=document.getElementById(`taxonomyOverrideReasonInput`);c&&(c.textContent=`${i[n]||n}: ${r} — الفائزون الحاليون: ${o?o.winnersCount:0} | الحالة التلقائية: ${o?o.autoStatusLabel:`—`}`),l&&(l.value=s.statusOverride||`auto`),u&&(u.value=s.winnersOverride!==null&&s.winnersOverride!==void 0&&s.winnersOverride!==``?String(s.winnersOverride):``),d&&(d.value=s.reason||``);let f=document.getElementById(`taxonomyOverrideModal`);f&&f.classList.remove(`hidden`),d&&setTimeout(()=>d.focus(),50)}function rr(){tr=null;let e=document.getElementById(`taxonomyOverrideModal`);e&&e.classList.add(`hidden`)}async function ir(){if(!tr)return;let e=document.getElementById(`taxonomyOverrideStatusSelect`),t=document.getElementById(`taxonomyOverrideWinnersInput`),n=document.getElementById(`taxonomyOverrideReasonInput`),r=e?e.value:`auto`,i=t?t.value.trim():``,a=i===``?null:Math.max(0,parseInt(i,10)||0),o=n?n.value.trim():``;if(!o){H(`يرجى كتابة التعليق / سبب التعديل قبل الحفظ.`,`warning`),n&&n.focus();return}let{category:s,name:c}=tr;tr=null;let l=document.getElementById(`taxonomyOverrideModal`);l&&l.classList.add(`hidden`),z.taxonomyOverrides&&typeof z.taxonomyOverrides==`object`||(z.taxonomyOverrides={});let u=`${s}:${c}`;r===`auto`&&a===null?delete z.taxonomyOverrides[u]:z.taxonomyOverrides[u]={statusOverride:r,winnersOverride:a,reason:o,updatedAt:new Date().toISOString()},await I(`TAXONOMY_OVERRIDE`,null,{category:s,name:c,statusOverride:r,winnersOverride:a,reason:o,coordinatorId:P}),X(`taxonomy_override`,`⚖️ تعديل نتيجة (${c})`,`${r===`auto`?``:`الحالة: ${r} | `}${a===null?``:`الفائزون: ${a} | `}السبب: ${o}`),B(),Tr(),H(`تم توثيق تعديل البند وسبب التعديل في سجل الأحداث.`,`success`)}function ar(e){return e===`winner`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">🏆 فائز</span>`:e===`runoff`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800">🔄 جولة إعادة</span>`:e===`no_quorum`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-200 text-slate-700">معلق (عدم اكتمال النصاب)</span>`:`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">لم يوفق</span>`}function or(e){return e===`winner`?`فائز`:e===`runoff`?`جولة إعادة`:e===`no_quorum`?`معلق (عدم اكتمال النصاب)`:`لم يوفق`}function sr(){let e=z.settings;return{electionDateStr:e.electionDurationMode===`multi`?`من ${e.electionStartDate||`-`} إلى ${e.electionEndDate||`-`}`:`${e.electionStartDate||`-`}`,votingHoursStr:e.votingOpenTime||e.votingCloseTime?`فتح اللجان: ${e.votingOpenTime||`-`} — إغلاق اللجان: ${e.votingCloseTime||`-`}`:``,startStr:`${e.tallyDate||`-`} الساعة ${e.tallyStartTime||`-`}`,endStr:e.tallyEndDate?`${e.tallyEndDate}${e.tallyEndTime?` الساعة `+e.tallyEndTime:``}`:`جاري الفرز`,approvalStr:e.approvalDate?`${e.approvalDate}${e.approvalTime?` الساعة `+e.approvalTime:``}`:``}}function cr(){let e=L(),t=R();z.settings.resultsTallyEndMode=`now`,z.settings.tallyEndDate=e,z.settings.tallyEndTime=t,B(),Tr(),H(`تم ضبط تاريخ وساعة نهاية الفرز على الوقت الحالي (الآن).`,`info`)}function lr(){let e=z.settings;e.resultsTallyEndMode=`setup`,e.tallyEndDate=e.tallyEndDate||e.tallyDate||e.electionStartDate||L(),e.tallyEndTime=e.tallyEndTime||e.tallyStartTime||R(),B(),Tr(),H(`تم استيراد تاريخ وساعة نهاية الفرز من بيانات الصفحة الأولى.`,`info`)}function ur(){let e=document.getElementById(`resultsTallyEndDate`),t=document.getElementById(`resultsTallyEndTime`);z.settings.resultsTallyEndMode=`manual`,e&&(z.settings.tallyEndDate=e.value),t&&(z.settings.tallyEndTime=t.value),B();let n=sr(),r=document.getElementById(`resultsMetaSubtitle`);if(r){let e=n.votingHoursStr?` (${n.votingHoursStr})`:``;r.textContent=`تاريخ الانتخابات: ${n.electionDateStr}${e} | بدء الفرز: ${n.startStr} | نهاية الفرز: ${n.endStr}`}}function dr(){let e=L(),t=R();z.settings.approvalMode=`now`,z.settings.approvalDate=e,z.settings.approvalTime=t,B(),Tr(),H(`تم ضبط تاريخ وساعة الاعتماد والإعلان على الوقت الحالي (الآن).`,`info`)}function fr(){let e=z.settings;e.approvalMode=`setup`,e.approvalDate=e.tallyEndDate||e.tallyDate||e.electionStartDate||L(),e.approvalTime=e.tallyEndTime||e.tallyStartTime||R(),B(),Tr(),H(`تم استيراد تاريخ وساعة الاعتماد والإعلان من الصفحة الأولى.`,`info`)}function pr(){let e=document.getElementById(`resultsApprovalDate`),t=document.getElementById(`resultsApprovalTime`);z.settings.approvalMode=`manual`,e&&(z.settings.approvalDate=e.value),t&&(z.settings.approvalTime=t.value),B()}function X(e,t,n=``){Array.isArray(z.workflowLogs)||(z.workflowLogs=[]),z.workflowLogs.push({id:V(`wf`),action:e,label:t,reason:(n||``).trim(),date:L(),time:R(),iso:new Date().toISOString()})}function mr(){if(z.resultApproved)return;let e=z.settings,t=L(),n=R();if(e.resultsTallyEndMode!==`now`&&e.tallyEndDate&&e.tallyEndTime||(e.tallyEndDate=e.tallyEndDate&&e.resultsTallyEndMode!==`now`?e.tallyEndDate:t,e.tallyEndTime=e.tallyEndTime&&e.resultsTallyEndMode!==`now`?e.tallyEndTime:n),z.tallyPaused&&Array.isArray(z.pauseLogs)){for(let e=z.pauseLogs.length-1;e>=0;e--)if(!z.pauseLogs[e].resumedIso){z.pauseLogs[e].resumedDate=t,z.pauseLogs[e].resumedAt=n,z.pauseLogs[e].resumedIso=new Date().toISOString();break}z.tallyPaused=!1}z.tallyFinished=!0,z.tallyFinishedIso=new Date().toISOString(),X(`finish`,`🏁 إنهاء عملية الفرز (نتيجة أولية)`,`نهاية الفرز: ${e.tallyEndDate} ${e.tallyEndTime}`),B(),I(`TALLY_FINISH`,null,{tallyEndDate:e.tallyEndDate,tallyEndTime:e.tallyEndTime}),U(),H(`تم إنهاء عملية الفرز بنجاح؛ التقرير جاهز للطباعة كنتيجة أولية، ويمكنك الآن اعتماد النتيجة نهائياً أو إعادة فتح الفرز.`,`success`)}function hr(){if(z.resultApproved){H(`لا يمكن إعادة فتح الفرز بعد اعتماد النتيجة نهائياً.`,`error`);return}let e=document.getElementById(`reopenReasonInput`);e&&(e.value=``);let t=document.getElementById(`reopenTallyModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function gr(){let e=document.getElementById(`reopenTallyModal`);e&&e.classList.add(`hidden`)}function _r(){if(z.resultApproved){gr();return}let e=document.getElementById(`reopenReasonInput`),t=e?e.value.trim():``;t?(z.tallyFinished=!1,X(`reopen`,`🔓 إعادة فتح عملية الفرز`,t),gr(),B(),I(`TALLY_REOPEN`,null,{reason:t}),_t(`tally`),H(`تمت إعادة فتح عملية الفرز وتسجيل السبب والوقت في السجل.`,`info`)):(H(`يرجى ذكر سبب إعادة فتح عملية الفرز.`,`warning`),e&&e.focus())}function vr(){if(!z.tallyFinished){H(`يرجى إنهاء عملية الفرز أولاً قبل الاعتماد النهائي.`,`warning`);return}if(z.resultApproved)return;let e=Me(z.boxes,z.ballots,z.reconciliation);if(e.allClear)Qr(`تأكيد اعتماد النتيجة نهائياً`,`تنبيه هام: بعد اعتماد النتيجة نهائياً لا يمكن إعادة فتح الفرز أو تعديل القرارات أو الملاحظات أو أي بيانات أخرى، وستتحول كافة خانات الإدخال إلى وضع غير نشط (للقراءة فقط). هل أنت متأكد من الاعتماد النهائي؟`,()=>{br()});else{H(e.blockingReasons[0]||`يرجى استكمال مطابقة العدد الورقي لكل صندوق قبل الاعتماد النهائي.`,`error`);let t=document.getElementById(`reconciliationCard`);t&&t.scrollIntoView&&t.scrollIntoView({behavior:`smooth`,block:`center`})}}async function yr(){let e=Xn(),t=z.settings,n=sr();return p(f({title:t.title||``,status:z.resultApproved?`approved`:`preliminary`,schedule:n,totals:{total:e.totalBallots,valid:e.validBallots,blank:e.blankBallots,invalid:e.invalidBallots},ranked:e.ranked.map(e=>({id:e.id,name:e.name,symbol:e.symbol||``,votes:e.votes,invalidVotes:e.invalidVotes||0,status:e.finalStatus})),decisionType:t.committeeDecisionType||``,decisionNotes:t.committeeDecision||``,committee:z.committeeMembers,observers:z.observers,reconciliation:z.reconciliation||{},statusOverrides:jr(),taxonomy:Cr(e),pauseLogs:z.pauseLogs||[],workflowLogs:z.workflowLogs||[]}))}async function br(){let e=z.settings,t=L(),n=R();e.approvalMode!==`now`&&e.approvalDate&&e.approvalTime||(e.approvalDate=e.approvalDate&&e.approvalMode!==`now`?e.approvalDate:t,e.approvalTime=e.approvalTime&&e.approvalMode!==`now`?e.approvalTime:n),z.tallyFinished=!0,z.resultApproved=!0,z.approvedIso=new Date().toISOString();let r=await yr();z.approvedReportSha256=r,X(`approve`,`✅ اعتماد النتيجة نهائياً`,`${e.committeeDecisionType||`اعتماد النتيجة وإعلانها`} (${e.approvalDate} ${e.approvalTime}) | SHA-256: ${r.slice(0,16)}...`),B(),await I(`RESULT_APPROVE`,null,{decisionType:e.committeeDecisionType||`اعتماد النتيجة وإعلانها`,approvalDate:e.approvalDate,approvalTime:e.approvalTime,reportSha256:r}),U(),H(`تم اعتماد النتيجة نهائياً وتوثيق بصمة SHA-256 في سجل الأحداث؛ المحضر النهائي جاهز للطباعة PDF.`,`success`)}function xr(){let e=!!z.resultApproved,t=bt();[`stage-setup`,`stage-results`].forEach(t=>{let n=document.getElementById(t);n&&n.querySelectorAll(`input, select, textarea`).forEach(t=>{t.type!==`file`&&(t.closest&&t.closest(`#appLockSection`)||(t.disabled=e,t.style.opacity=e?`0.65`:``,t.style.cursor=e?`not-allowed`:``))})});let n=document.getElementById(`stage-results`);n&&n.querySelectorAll(`button[data-fn^="setResults"], button[data-fn^="importResults"]`).forEach(t=>{t.disabled=e,t.style.opacity=e?`0.45`:``,t.style.pointerEvents=e?`none`:``});let r=document.getElementById(`stage-setup`);r&&r.querySelectorAll(`button[type="submit"], button[data-fn*="add"], button[data-fn*="remove"], button[data-fn*="delete"], button[data-fn*="openBulk"], button[data-fn*="openEdit"], button[data-fn*="moveCandidate"]`).forEach(t=>{t.disabled=e,t.style.opacity=e?`0.45`:``,t.style.pointerEvents=e?`none`:``});let i=document.getElementById(`votingRulesCard`);if(i){let n=e||t;i.querySelectorAll(`input, select, textarea`).forEach(e=>{e.closest&&e.closest(`#appLockSection`)||(e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``)});let r=document.getElementById(`loadSampleDataBtn`);r&&(r.disabled=n,r.style.opacity=n?`0.45`:``,r.style.pointerEvents=n?`none`:``,r.style.cursor=n?`not-allowed`:``)}let a=document.getElementById(`votingRulesLockedBadge`);a&&a.classList.toggle(`hidden`,!t);let o=document.getElementById(`candidatesCard`);if(o){let n=e||t;o.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``}),o.querySelectorAll(`button`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.45`:``,e.style.pointerEvents=n?`none`:``,e.style.cursor=n?`not-allowed`:``})}let s=document.getElementById(`candidatesLockedBadge`);s&&s.classList.toggle(`hidden`,!t);let c=document.getElementById(`taxonomyCard`);if(c){let n=e||t;c.querySelectorAll(`input, select, button`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``})}let l=document.getElementById(`taxonomyLockedBadge`);l&&l.classList.toggle(`hidden`,!t);let u=document.getElementById(`scheduleCard`);if(u){let n=e||t;u.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``})}let d=document.getElementById(`scheduleLockedBadge`);d&&d.classList.toggle(`hidden`,!t);let f=document.getElementById(`boxesCard`);if(f){let n=e||t;f.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``}),f.querySelectorAll(`button`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.45`:``,e.style.pointerEvents=n?`none`:``,e.style.cursor=n?`not-allowed`:``})}let p=document.getElementById(`boxesLockedBadge`);p&&p.classList.toggle(`hidden`,!t)}function Sr(){return a(z.boxes,z.ballots,z.candidates)}function Cr(e){let t=z.settings||{};return s({ranked:e?.ranked||[],validBallots:e?.validBallots||0,seatRules:t.seatRules||[],listRules:t.listRules||[],quotaRules:t.quotaRules||[],taxonomyOverrides:z.taxonomyOverrides||{}})}function wr(t){let n=document.getElementById(`taxonomyResultsContainer`);if(!n)return;let r=Cr(t);if(!r.hasAny){n.classList.add(`hidden`),n.innerHTML=``;return}let i=(t,n,r=!1,i=`seat`)=>!n||n.length===0?``:`
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
            <h3 class="text-base font-black text-civic-900 border-b border-slate-100 pb-2.5">${e(t)}</h3>
            <div class="overflow-x-auto">
              <table class="w-full text-right text-xs sm:text-sm">
                <thead>
                  <tr class="bg-slate-50 text-slate-700 border-b border-slate-200">
                    ${r?`<th class="p-2.5 font-extrabold">الترتيب</th>`:``}
                    <th class="p-2.5 font-extrabold">البند</th>
                    <th class="p-2.5 font-extrabold">الضابط (المطلوب / الأدنى / الأعلى)</th>
                    <th class="p-2.5 font-extrabold">المرشحون</th>
                    <th class="p-2.5 font-extrabold">الأصوات</th>
                    <th class="p-2.5 font-extrabold">الفائزون</th>
                    <th class="p-2.5 font-extrabold">الحالة</th>
                    <th class="p-2.5 font-extrabold">تعديل اللجنة</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${n.map((t,n)=>{let a=t.status===`ok`?`bg-emerald-50 text-emerald-800 border-emerald-200`:`bg-amber-50 text-amber-900 border-amber-200`,o=t.winnersCount>0?`${t.winnersCount} (${t.pctWinners}%)${t.winnerNames.length&&!t.overridden?` — `+t.winnerNames.map(t=>e(t)).join(`، `):``}`:`0 (0.0%)`,s=t.overrideReason?`<div class="text-[11px] text-civic-800 font-semibold mt-1">📝 ${e(t.overrideReason)}</div>`:``;return`
                      <tr>
                        ${r?`<td class="p-2.5 font-black text-civic-900">#${n+1}</td>`:``}
                        <td class="p-2.5 font-black text-slate-900">${e(t.name)}${s}</td>
                        <td class="p-2.5 text-xs text-slate-600 font-semibold">${e(yn(t))}</td>
                        <td class="p-2.5 font-bold text-slate-700">${t.candidatesCount}</td>
                        <td class="p-2.5 font-black text-civic-900">${t.votes} <span class="text-[11px] font-semibold text-slate-500">(${t.pctVotes}%)</span></td>
                        <td class="p-2.5 text-xs font-bold text-slate-800">${o}</td>
                        <td class="p-2.5"><span class="inline-block whitespace-nowrap px-2 py-0.5 rounded-full border text-[11px] font-extrabold ${a}">${e(t.statusLabel)}</span></td>
                        <td class="p-2.5">
                          <button type="button" data-ev="click" data-fn="openTaxonomyOverrideModal" data-arg="${e(`${i}::${t.name}`)}" ${z.resultApproved?`disabled`:``} class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-extrabold disabled:opacity-40 disabled:cursor-not-allowed">
                            ✏️ تعديل
                          </button>
                        </td>
                      </tr>`}).join(``)}
                </tbody>
              </table>
            </div>
          </div>`,a=(t,n,r)=>{if(!r||r.length===0)return``;let i=r.map((t,r)=>{let i=Array.isArray(t.candidates)?t.candidates:[],a=i.length>0?i.map((t,n)=>`
                <tr>
                  <td class="p-2 font-black text-slate-700">${n+1}</td>
                  <td class="p-2 font-extrabold text-slate-900">${e(t.name)}</td>
                  <td class="p-2 text-xs text-slate-600">${Ut(t)||`—`}</td>
                  <td class="p-2 font-black text-civic-900">${t.votes}</td>
                  <td class="p-2 font-bold text-slate-600">${t.pctValid}%</td>
                </tr>`).join(``):`<tr><td colspan="5" class="p-3 text-center text-xs text-slate-400">لا يوجد مرشحون مسجلون في هذا البند</td></tr>`;return`
            <div class="rounded-xl border border-slate-200 bg-slate-50/50 overflow-hidden">
              <div class="px-3.5 py-2.5 bg-slate-100/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div class="font-black text-xs sm:text-sm text-civic-900">
                  ${n===`قائمة`?`المركز #${r+1} — `:``}${e(n)}: ${e(t.name)}
                </div>
                <div class="text-xs font-bold text-slate-700">
                  إجمالي الأصوات: <strong class="text-civic-900">${t.votes}</strong> (${t.pctVotes}%) | المرشحون: <strong>${t.candidatesCount}</strong>
                </div>
              </div>
              <div class="overflow-x-auto bg-white">
                <table class="w-full text-right text-xs">
                  <thead class="bg-slate-50 text-slate-600 border-b border-slate-100">
                    <tr>
                      <th class="p-2 font-extrabold">الترتيب</th>
                      <th class="p-2 font-extrabold">المرشح</th>
                      <th class="p-2 font-extrabold">الصفة</th>
                      <th class="p-2 font-extrabold">الأصوات</th>
                      <th class="p-2 font-extrabold">النسبة</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">${a}</tbody>
                </table>
              </div>
            </div>`}).join(``);return`
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
            <h3 class="text-base font-black text-civic-900 border-b border-slate-100 pb-2.5">${e(t)}</h3>
            <div class="space-y-4">${i}</div>
          </div>`};n.innerHTML=[i(`🏛️ ملخص نتائج المناصب أو المقاعد`,r.seats,!1,`seat`),i(`📜 ترتيب القوائم الانتخابية (مجمّعة ومرتبة حسب الأصوات)`,r.lists,!0,`list`),i(`⚖️ ملخص نتائج الكوتا`,r.quotas,!1,`quota`),a(`🏛️ أعلى الأصوات وتجميع المرشحين حسب المنصب / المقعد`,`المرشحون على منصب/مقعد`,r.seats),a(`⚖️ أعلى الأصوات وتجميع المرشحين حسب الكوتا`,`المرشحون على كوتا`,r.quotas),a(`📜 تجميع وترتيب المرشحين حسب القوائم الانتخابية`,`قائمة`,r.lists)].join(``),n.classList.remove(`hidden`)}function Tr(){let t=Xn(),n=z.settings,r=sr();document.getElementById(`resultsElectionTitle`).textContent=n.title||`النتيجة النهائية للفرز`;let i=r.votingHoursStr?` (${r.votingHoursStr})`:``;document.getElementById(`resultsMetaSubtitle`).textContent=`تاريخ الانتخابات: ${r.electionDateStr}${i} | بدء الفرز: ${r.startStr} | نهاية الفرز: ${r.endStr}`;let a=!!(z.tallyFinished||z.resultApproved),o=!!z.resultApproved,c=document.getElementById(`openPrintPreviewBtn`);c&&(c.disabled=!a,c.classList.toggle(`opacity-50`,!a),c.style.opacity=a?`1`:`0.45`,c.style.cursor=a?`pointer`:`not-allowed`,c.title=o?`معاينة وطباعة محضر الفرز النهائي المعتمد (PDF)`:a?`معاينة وطباعة النتيجة الأولية (PDF)`:`اضغط «إنهاء عملية الفرز» أسفل الصفحة لتفعيل المعاينة والطباعة`,c.innerHTML=o?`🖨️ معاينة وطباعة محضر الفرز المعتمد / PDF`:a?`🖨️ معاينة وطباعة النتيجة الأولية / PDF`:`🖨️ معاينة وطباعة محضر الفرز / PDF`);let l=document.getElementById(`resultApprovalStatusBox`),u=document.getElementById(`resultApprovalStatusText`),d=document.getElementById(`resultApprovalStatusBadge`),f=document.getElementById(`finishTallyProcessBtn`),p=document.getElementById(`postFinishActionsBox`);f&&f.classList.toggle(`hidden`,a),p&&p.classList.toggle(`hidden`,!a||o),l&&u&&d&&(o?(l.classList.remove(`hidden`),l.className=`p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2`,u.textContent=`✅ تم اعتماد النتيجة نهائياً (${n.committeeDecisionType||`اعتماد النتيجة وإعلانها`}) بتاريخ ${r.approvalStr||r.endStr} — كافة الخانات مغلقة للقراءة فقط.`,d.textContent=`معتمد نهائياً 🔒`,d.className=`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-700 text-white`):a?(l.classList.remove(`hidden`),l.className=`p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2`,u.textContent=`⏳ تم إنهاء عملية الفرز (${r.endStr}) — التقرير جاهز للطباعة كـ "نتيجة أولية"، ويمكنك الاعتماد النهائي أو إعادة فتح الفرز.`,d.textContent=`نتيجة أولية`,d.className=`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-500 text-slate-950`):l.classList.add(`hidden`));let m=document.getElementById(`quorumAlertBanner`);t.quorumMet?m.classList.add(`hidden`):(m.classList.remove(`hidden`),document.getElementById(`quorumAlertText`).textContent=`إجمالي الحضور الفعلي (${t.totalBallots} ورقة) أقل من الحد الأدنى المطلوب للنصاب القانوني (${t.quorumMin} ورقة). لذلك تم عرض نتائج الفرز دون إعلان فائزين، ويُرجى تدوين قرار اللجنة أدناه.`);let h=document.getElementById(`resultsSummaryGrid`);h.className=t.turnoutPct===null?`grid grid-cols-2 md:grid-cols-4 gap-3`:`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3`,h.innerHTML=`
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
      `;let g=`عدد المقاعد المطلوبة: ${n.winnersCount||1}`;t.requiredMinVotes>0&&(g+=` | الحد الأدنى المطلوب للفوز: ${t.requiredMinVotes} صوت`),document.getElementById(`resultsRuleSummary`).textContent=g;let _=document.getElementById(`resultsTableBody`);_.innerHTML=t.ranked.map((t,n)=>{let r=z.statusOverrides[t.id]||`auto`;return`
          <tr class="${t.finalStatus===`winner`?`bg-emerald-50/60`:t.finalStatus===`runoff`?`bg-amber-50/60`:``}">
            <td class="p-3 font-black text-slate-900">${n+1}</td>
            <td class="p-3 font-extrabold text-slate-900">${e(t.name)}</td>
            <td class="p-3 text-xs">${Ut(t)||`<span class="text-slate-400">—</span>`}</td>
            <td class="p-3 text-slate-600 font-semibold">${e(t.symbol||`-`)}</td>
            <td class="p-3 font-black text-civic-900 text-base">${t.votes}</td>
            <td class="p-3 font-extrabold ${t.invalidVotes>0?`text-rose-700`:`text-slate-400`}">${t.invalidVotes||0}</td>
            <td class="p-3 font-bold text-slate-700">${t.pctValid}%</td>
            <td class="p-3">${ar(t.finalStatus)}</td>
            <td class="p-3">
              <select aria-label="تعديل حالة المرشح ${e(t.name)}" data-ev="change" data-fn="setCandidateStatusOverride" data-arg="${e(t.id)}" data-val="value" class="text-xs font-bold py-1.5 px-2.5 rounded-lg whitespace-nowrap min-w-[130px]">
                <option value="auto" ${r===`auto`?`selected`:``}>تلقائي (${or(t.autoStatus)})</option>
                <option value="winner" ${r===`winner`?`selected`:``}>فائز</option>
                <option value="runoff" ${r===`runoff`?`selected`:``}>إعادة</option>
                <option value="lost" ${r===`lost`?`selected`:``}>لم يوفق</option>
              </select>
            </td>
          </tr>`}).join(``),wr(t);let v=document.getElementById(`resultsBoxesSection`),y=document.getElementById(`resultsBoxesGrid`),b=document.getElementById(`resultsBoxesCandidatesWrap`);if(n.boxMode===`multiple`&&z.boxes.length>1){v.classList.remove(`hidden`);let r=Sr();y.innerHTML=z.boxes.map(t=>{let n=r[t.id];return`
            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="font-black text-sm text-civic-900">${e(t.name)}</div>
              <div class="text-xs text-slate-600">الإجمالي: <strong>${n.totalBallots}</strong> | صحيح: <strong>${n.validBallots}</strong> | فارغ: <strong>${n.blankBallots}</strong> | باطل: <strong>${n.invalidBallots}</strong></div>
            </div>`}).join(``),b&&(z.boxes.length>1&&t.ranked.length>0?(b.classList.remove(`hidden`),b.innerHTML=`
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h4 class="text-sm font-black text-civic-900">نتائج وترتيب المرشحين في كل صندوق على حدة</h4>
                <span class="text-xs text-slate-500">ترتيب مستقل للمرشحين داخل كل صندوق حسب الأصوات الصحيحة (الأصوات غير الصحيحة منفصلة ولا تُحتسب)</span>
              </div>
              <div class="space-y-4">${z.boxes.map(t=>{let i=r[t.id],a=i.ranked.map((t,n)=>`
                <tr class="hover:bg-slate-50">
                  <td class="p-2.5 font-black text-slate-700">${n+1}</td>
                  <td class="p-2.5 font-black text-slate-900">
                    <div>${e(t.name)}</div>
                    ${Ut(t)}
                  </td>
                  <td class="p-2.5 text-slate-600 font-semibold">${e(t.symbol||`-`)}</td>
                  <td class="p-2.5 font-black text-civic-900 text-sm">${t.votes}</td>
                  <td class="p-2.5 font-extrabold ${t.invalidVotes>0?`text-rose-700`:`text-slate-400`}">${t.invalidVotes}</td>
                  <td class="p-2.5 font-bold text-slate-700">${t.pctValid}%</td>
                </tr>`).join(``),o=s({ranked:i.ranked,validBallots:i.validBallots,seatRules:n.seatRules||[],listRules:n.listRules||[],quotaRules:n.quotaRules||[]}),c=(t,n,r=!1)=>!n||n.length===0?``:`
                  <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                    <div class="text-[11px] font-black text-civic-900">${e(t)}</div>
                    <div class="space-y-1">
                      ${n.map((t,n)=>{let i=t.candidates&&t.candidates[0]&&t.candidates[0].votes>0?` — الأعلى: ${e(t.candidates[0].name)} (${t.candidates[0].votes})`:``;return`<div class="text-[11px] text-slate-700 flex flex-wrap items-center justify-between gap-1">
                          <span class="font-bold">${r?`#${n+1} `:``}${e(t.name)}</span>
                          <span class="font-black text-civic-900">${t.votes} صوت (${t.pctVotes}%)${i}</span>
                        </div>`}).join(``)}
                    </div>
                  </div>`,l=o.hasAny?`<div class="p-3 bg-slate-50/40 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    ${c(`🏛️ أعلى الأصوات للمناصب في الصندوق`,o.seats,!1)}
                    ${c(`📜 ترتيب القوائم في الصندوق`,o.lists,!0)}
                    ${c(`⚖️ أعلى الأصوات للكوتا في الصندوق`,o.quotas,!1)}
                  </div>`:``;return`
                <div class="rounded-xl border border-slate-200 overflow-hidden bg-white">
                  <div class="bg-slate-50 border-b border-slate-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div class="font-black text-sm text-civic-900">📦 ${e(t.name)}</div>
                    <div class="text-xs text-slate-600">
                      إجمالي الأوراق: <strong>${i.totalBallots}</strong> |
                      صحيح: <strong class="text-emerald-700">${i.validBallots}</strong> |
                      فارغ: <strong>${i.blankBallots}</strong> |
                      باطل: <strong class="text-rose-700">${i.invalidBallots}</strong>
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
                      <tbody class="divide-y divide-slate-100">${a}</tbody>
                      <tfoot class="bg-slate-50 border-t border-slate-200">
                        <tr>
                          <td colspan="3" class="p-2.5 font-black text-slate-800">إجمالي الأصوات الممنوحة للمرشحين في الصندوق</td>
                          <td class="p-2.5 font-black text-civic-900">${i.totalValidVotes}</td>
                          <td class="p-2.5 font-extrabold ${i.totalInvalidVotes>0?`text-rose-700`:`text-slate-400`}">${i.totalInvalidVotes}</td>
                          <td class="p-2.5 text-slate-500 text-xs">—</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                  ${l}
                </div>`}).join(``)}</div>`):(b.classList.add(`hidden`),b.innerHTML=``))}else v.classList.add(`hidden`),b&&(b.classList.add(`hidden`),b.innerHTML=``);let x=document.getElementById(`committeeDecisionTypeSelect`);x&&(x.value=n.committeeDecisionType||`اعتماد النتيجة وإعلانها`),document.getElementById(`committeeDecisionInput`).value=n.committeeDecision||``;let S=document.getElementById(`resultsTallyEndDate`),C=document.getElementById(`resultsTallyEndTime`);S&&(S.value=n.tallyEndDate||L()),C&&(C.value=n.tallyEndTime||R());let w=document.getElementById(`resultsApprovalDate`),T=document.getElementById(`resultsApprovalTime`);w&&(w.value=n.approvalDate||L()),T&&(T.value=n.approvalTime||R());let E=document.getElementById(`resultsCommitteeList`);E.innerHTML=z.committeeMembers.length>0?z.committeeMembers.map(t=>`<div>• <strong>${e(t.name)}</strong> (${e(t.role)})</div>`).join(``):`<span class="text-slate-400">لم تُسجّل بيانات أعضاء اللجنة.</span>`;let D=document.getElementById(`resultsObserversList`);D.innerHTML=z.observers.length>0?z.observers.map(t=>`<div>• <strong>${e(t.name)}</strong> — ${e(t.role)}${t.note?` (${e(t.note)})`:``}</div>`).join(``):`<span class="text-slate-400">لم يُسجّل حضور مراقبين أو مرشحين.</span>`,Or(),kr()}function Er(e,t){if(z.resultApproved)return;z.reconciliation&&typeof z.reconciliation==`object`||(z.reconciliation={});let n=t===``?null:parseInt(t,10),r=n!==null&&Number.isInteger(n)&&n>=0?n:null,i=z.reconciliation[e]||{};z.reconciliation[e]={...i,physicalCount:r,updatedAt:new Date().toISOString()};let a=z.ballots.filter(t=>t.boxId===e).length;B(),I(`RECONCILIATION_SET`,e,{boxId:e,physicalCount:r,recordedCount:a,matched:r!==null&&r===a}),Or()}function Dr(e){if(z.resultApproved)return;let t=document.getElementById(`recOverrideReason_${e}`),n=t?t.value.trim():``;if(!n){H(`يرجى كتابة سبب التجاوز قبل الحفظ.`,`warning`),t&&t.focus();return}z.reconciliation&&typeof z.reconciliation==`object`||(z.reconciliation={});let r=z.reconciliation[e]||{},i=z.ballots.filter(t=>t.boxId===e).length;z.reconciliation[e]={...r,overrideReason:n,updatedAt:new Date().toISOString()},X(`reconciliation_override`,`⚠️ تجاوز فرق مطابقة الصندوق`,`${e}: ${n}`),B(),I(`RECONCILIATION_OVERRIDE`,e,{boxId:e,physicalCount:r.physicalCount??null,recordedCount:i,reason:n}),Or(),H(`تم حفظ مبرر التجاوز وتسجيله في سجل الأحداث.`,`info`)}function Or(){let t=document.getElementById(`reconciliationBoxesList`),n=document.getElementById(`reconciliationStatusBadge`);if(!t||!n)return;let r=Me(z.boxes,z.ballots,z.reconciliation);r.allClear?(n.className=`px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800`,n.textContent=`المطابقة مكتملة ✓`):(n.className=`px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800`,n.textContent=`تتطلب المطابقة قبل الاعتماد`);let i=new Map;if(Array.isArray(z.mergedFromSources))for(let e of z.mergedFromSources)for(let t of e.boxIds||[])i.set(t,e.deviceId);let a=z.deviceReportedReconciliation&&typeof z.deviceReportedReconciliation==`object`?z.deviceReportedReconciliation:{};t.innerHTML=r.boxes.map(t=>{let n=e(t.boxId),r=i.get(t.boxId),o=a[t.boxId],s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">بانتظار الإدخال</span>`;t.status===`matched`?s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800">مطابق ✓</span>`:t.status===`mismatch_blocked`?s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-800">فرق: ${t.diff>0?`+`+t.diff:t.diff} (مقفل)</span>`:t.status===`mismatch_overridden`&&(s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800">فرق مبرر: ${t.diff>0?`+`+t.diff:t.diff}</span>`);let c=t.status===`mismatch_blocked`||t.status===`mismatch_overridden`,l=o&&typeof o.physicalCount==`number`&&t.physicalCount!==null&&o.physicalCount!==t.physicalCount,u=o&&typeof o.physicalCount==`number`&&t.physicalCount===null;return`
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
              <input type="number" id="recPhysical_${n}" min="0" value="${t.physicalCount===null?t.recordedCount:t.physicalCount}" data-ev="change" data-fn="updateBoxPhysicalCount" data-arg="${n}" data-val="value" placeholder="أدخل العدد الورقي..." class="w-36 text-xs font-bold" ${z.resultApproved?`disabled`:``}>
              ${t.physicalCount===null&&!z.resultApproved?`<button type="button" data-ev="click" data-fn="confirmBoxPhysicalCount" data-arg="${n}" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold">✓ تأكيد</button>`:``}
            </div>
            ${u?`<p class="text-[11px] font-semibold text-slate-600">ℹ️ العدد المُبلّغ من الجهاز المُصدِّر (معلوماتي فقط): ${o.physicalCount} — يلزم إدخال وتأكيد المنسق.</p>`:``}
            ${l?`<p class="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">⚠️ ملاحظة: الجهاز المُصدِّر (${e(o.deviceId.slice(0,8))}) سجّل عدداً ورقياً (${o.physicalCount}) يختلف عن إدخال المنسق (${t.physicalCount}).</p>`:``}
            ${c?`
              <div class="flex flex-wrap items-center gap-2 pt-1">
                <input type="text" id="recOverrideReason_${n}" aria-label="سبب تجاوز فرق الصندوق" value="${e(t.overrideReason)}" placeholder="اكتب سبب الفرق لتبرير التجاوز..." class="flex-1 min-w-0 text-xs font-semibold" ${z.resultApproved?`disabled`:``}>
                <button type="button" data-ev="click" data-fn="saveReconciliationOverride" data-arg="${n}" class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold" ${z.resultApproved?`disabled`:``}>حفظ التبرير</button>
              </div>
            `:``}
          </div>
        `}).join(``)}function kr(){let t=document.getElementById(`mergeSourcesCard`),n=document.getElementById(`mergeSourcesList`),r=document.getElementById(`mergeSourcesBadge`);if(!t||!n||!r)return;let i=z.mergedFromSources;!Array.isArray(i)||i.length===0?t.classList.add(`hidden`):(t.classList.remove(`hidden`),r.textContent=`${i.length} جهاز`,n.innerHTML=i.map((t,n)=>{let r=t.signatureStatus===`signed`?`<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold">موقّع ECDSA ✓</span>`:`<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-extrabold">غير موقّع (unsigned)</span>`,i=t.keyRotated?`<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-extrabold">🔑 مفتاح مُعاد توليده</span>`:``;return`
          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="font-extrabold text-slate-900">جهاز #${n+1}: ${e(t.deviceId)}</span>
              <span class="text-slate-600 mr-2">الصناديق: ${e((t.boxIds||[]).join(`, `))} | الأوراق: ${t.ballotCount}</span>
            </div>
            <div class="flex items-center gap-1.5">${i}${r}</div>
          </div>
        `}).join(``))}function Ar(){let e=Me(z.boxes,z.ballots,z.reconciliation),t={matched:`مطابق ✓`,overridden:`تجاوز مبرر`,mismatch:`فرق غير مبرر`,pending:`بانتظار المطابقة`};return(e.perBox||[]).map(e=>({boxName:e.boxName,recordedCount:e.recordedCount,physicalCount:e.physicalCount===null?null:e.physicalCount,diff:e.diff===null?null:e.diff,statusLabel:t[e.status]||e.status,overrideReason:e.overrideReason||``}))}function jr(){let e=new Map((z.candidates||[]).map(e=>[e.id,e.name+(e.symbol?` (${e.symbol})`:``)]));return(Array.isArray(z.events)?z.events:[]).filter(e=>e&&e.type===`STATUS_OVERRIDE`&&e.payload).map(t=>({candidateName:e.get(t.payload.candidateId)||t.payload.candidateId||`-`,prevStatus:or(t.payload.previousValue||t.payload.prevStatus||`auto`),newStatus:or(t.payload.newValue||t.payload.newStatus||`auto`),reason:t.payload.reason||`-`,ts:t.ts||`-`}))}async function Mr(t=!1){let n=Xn(),r=z.settings,i=sr(),a=n.ranked.reduce((e,t)=>e+t.votes,0),o=n.ranked.reduce((e,t)=>e+(t.invalidVotes||0),0),c=z.approvedReportSha256||await yr(),l=n.ranked.map((t,n)=>{let r=t.finalStatus===`winner`?`background:#ecfdf5;color:#065f46;`:t.finalStatus===`runoff`?`background:#fffbeb;color:#92400e;`:`color:#334155;`,i=(t.invalidVotes||0)>0?`font-weight:800;color:#9f1239;background:#fff1f2;`:`color:#94a3b8;`,a=Wt(t);return`
        <tr>
          <td style="font-weight:800;">${n+1}</td>
          <td style="text-align:right;font-weight:800;color:#0f172a;">${e(t.name)}${a?`<div style="font-size:10px;color:#475569;font-weight:600;margin-top:2px;">${e(a)}</div>`:``}</td>
          <td>${e(t.symbol||`-`)}</td>
          <td style="font-weight:900;font-size:14px;color:#102a43;">${t.votes}</td>
          <td style="${i}">${t.invalidVotes||0}</td>
          <td style="font-weight:700;">${t.pctValid}%</td>
          <td style="font-weight:800;${r}">${e(or(t.finalStatus))}</td>
        </tr>`}).join(``),u=r.boxMode===`multiple`&&z.boxes.length>1?(()=>{let t=Sr(),i=`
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
              ${z.boxes.map(n=>{let r=t[n.id];return`
                  <tr>
                    <td style="font-weight:700;">${e(n.name)}${Number(n.capacity)>0?` <span style="font-weight:600;color:#475569;font-size:11px;">(السعة: ${Number(n.capacity)})</span>`:``}</td>
                    <td style="font-weight:700;">${r.totalBallots}</td>
                    <td>${r.validBallots}</td>
                    <td>${r.blankBallots}</td>
                    <td>${r.invalidBallots}</td>
                  </tr>`}).join(``)}
            </tbody>
          </table>`;return z.boxes.length<=1||n.ranked.length===0?i:i+z.boxes.map(n=>{let i=t[n.id],a=i.ranked.map((t,n)=>{let r=t.invalidVotes>0?`font-weight:800;color:#9f1239;background:#fff1f2;`:`color:#94a3b8;`;return`
              <tr>
                <td style="font-weight:800;">${n+1}</td>
                <td style="text-align:right;font-weight:800;color:#0f172a;">${e(t.name)}</td>
                <td>${e(t.symbol||`-`)}</td>
                <td style="font-weight:900;font-size:13px;color:#102a43;">${t.votes}</td>
                <td style="${r}">${t.invalidVotes}</td>
                <td style="font-weight:700;">${t.pctValid}%</td>
              </tr>`}).join(``),o=s({ranked:i.ranked,validBallots:i.validBallots,seatRules:r.seatRules||[],listRules:r.listRules||[],quotaRules:r.quotaRules||[]}),c=(t,n,r=!1)=>{if(!n||n.length===0)return``;let i=n.map((t,n)=>{let i=t.candidates&&t.candidates[0]&&t.candidates[0].votes>0?` — الأعلى: ${e(t.candidates[0].name)} (${t.candidates[0].votes})`:``;return`${r?`#${n+1} `:``}${e(t.name)}: ${t.votes} (${t.pctVotes}%)${i}`}).join(` | `);return`<div style="font-size:10.5px;color:#334155;margin-top:3px;"><strong>${e(t)}:</strong> ${i}</div>`},l=o.hasAny?`<div style="padding:6px 10px;background:#f8fafc;border:1px solid #cbd5e1;border-top:none;border-radius:0 0 6px 6px;">
                ${c(`المناصب في الصندوق`,o.seats,!1)}
                ${c(`ترتيب القوائم في الصندوق`,o.lists,!0)}
                ${c(`الكوتا في الصندوق`,o.quotas,!1)}
              </div>`:``;return`
            <div style="margin-top:12px;page-break-inside:avoid;break-inside:avoid;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;background:#f8fafc;border:1px solid #cbd5e1;border-bottom:none;padding:6px 10px;border-radius:6px 6px 0 0;">
                <span style="font-weight:900;color:#102a43;font-size:12.5px;">نتائج وترتيب المرشحين في: ${e(n.name)}</span>
                <span style="font-size:11px;color:#475569;font-weight:700;">إجمالي الأوراق: ${i.totalBallots} | صحيح: ${i.validBallots} | فارغ: ${i.blankBallots} | باطل: ${i.invalidBallots}</span>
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
                  ${a}
                  <tr style="background:#f1f5f9;">
                    <td colspan="3" style="text-align:right;font-weight:800;color:#0f172a;">إجمالي الأصوات الممنوحة للمرشحين في الصندوق</td>
                    <td style="font-weight:900;color:#102a43;">${i.totalValidVotes}</td>
                    <td style="${i.totalInvalidVotes>0?`font-weight:800;color:#9f1239;background:#fff1f2;`:`color:#94a3b8;`}">${i.totalInvalidVotes}</td>
                    <td style="color:#64748b;">—</td>
                  </tr>
                </tbody>
              </table>
              ${l}
            </div>`}).join(``)})():``,d=`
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
            ${(z.committeeMembers.length>0?z.committeeMembers:[{name:``,role:`رئيس لجنة الفرز`},{name:``,role:`عضو لجنة الفرز`},{name:``,role:`عضو لجنة الفرز`}]).map((t,n)=>`
              <tr>
                <td>${n+1}</td>
                <td style="text-align:right;font-weight:700;height:34px;">${e(t.name)}</td>
                <td style="font-weight:700;color:#102a43;">${e(t.role)}</td>
                <td style="height:34px;"></td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `,f=z.observers.length>0?`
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
            ${z.observers.map((t,n)=>`
              <tr>
                <td>${n+1}</td>
                <td style="text-align:right;font-weight:700;">${e(t.name)}</td>
                <td>${e(t.role)}</td>
                <td>${e(t.note||`-`)}</td>
                <td style="height:32px;"></td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `:``,p=Ar(),m=p.length>0?`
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
            ${p.map(t=>`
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
      `:``,h=jr(),g=h.length>0?`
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
            ${h.map((t,n)=>`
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
      `:``,_=Array.isArray(z.pauseLogs)&&z.pauseLogs.length>0?`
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
            ${z.pauseLogs.map((t,n)=>`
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
      `,y=r.committeeDecisionType||`اعتماد النتيجة وإعلانها`,b=r.committeeDecision&&r.committeeDecision.trim()?`<p style="margin:6px 0 0;white-space:pre-line;font-weight:600;">${e(r.committeeDecision.trim())}</p>`:`<p style="margin:6px 0 0;color:#475569;font-weight:600;">لا توجد ملاحظات او قرارات اضافية</p>`,x=`<p style="margin:6px 0 0;font-weight:900;color:#102a43;">القرار: ${e(y)}</p>${b}`,S=[];if(i.electionDateStr&&i.electionDateStr.trim()&&i.electionDateStr!==`غير محدد`&&S.push({label:`تاريخ الانتخابات`,html:`<strong>${e(i.electionDateStr)}</strong>`}),i.votingHoursStr&&S.push({label:`مواعيد التصويت باللجان`,html:`<strong>${e(i.votingHoursStr)}</strong>`}),S.push({label:`عدد المرشحين / المقاعد`,html:`<strong>${z.candidates.length}</strong> مرشح — <strong>${r.winnersCount||1}</strong> ${(r.winnersCount||1)===1?`مقعد مطلوب`:`مقاعد مطلوبة`}`}),i.startStr&&i.startStr.trim()&&i.startStr!==`غير محدد`&&S.push({label:`بدء عملية الفرز`,html:`<strong>${e(i.startStr)}</strong>`}),i.endStr&&i.endStr.trim()&&i.endStr!==`غير محدد`&&S.push({label:`نهاية عملية الفرز`,html:`<strong>${e(i.endStr)}</strong>`}),n.quorumEnabled&&n.quorumMin>0&&S.push({label:`الحد الأدنى للنصاب`,html:`<strong>${n.quorumMin}</strong> ورقة / ناخب <span style="font-weight:800;color:${n.quorumMet?`#065f46`:`#9f1239`};">(${n.quorumMet?`مكتمل ✓`:`غير مكتمل ✗`})</span>`}),r.minVotesType&&r.minVotesType!==`none`&&n.requiredMinVotes>0){let t=``;r.minVotesType===`fixed`?t=`<strong>${n.requiredMinVotes}</strong> صوت (رقم ثابت)`:r.minVotesType===`pct_valid`?t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% من الأصوات الصحيحة)`:r.minVotesType===`pct_attendees`?t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% من إجمالي الحضور)`:r.minVotesType===`pct_eligible`&&n.eligible>0&&(t=`<strong>${n.requiredMinVotes}</strong> صوت (${e(String(r.minVotesValue||0))}% ممن لهم حق التصويت)`),t&&S.push({label:`عدد الأصوات اللازمة للفوز`,html:t})}let C=Mn();C&&S.push({label:`ضابط الاختيارات بالورقة`,html:`<strong>${e(C)}</strong>`});let w=r.boxMode===`multiple`?`صناديق متعددة (${z.boxes.length} ${z.boxes.length===1?`صندوق`:`صناديق`})`:`صندوق واحد`;S.push({label:`نظام صناديق الاقتراع`,html:`<strong>${e(w)}</strong>`}),n.eligible>0&&S.push({label:`من لهم حق التصويت`,html:`<strong>${n.eligible}</strong> ناخب`}),n.turnoutPct!==null&&S.push({label:`نسبة الحضور (المشاركة)`,html:`<strong>${n.turnoutPct}%</strong> (${n.totalBallots} من ${n.eligible})`});let T=Array.isArray(z.events)?z.events.length:0,E=await be({chainHead:T>0?z.events[T-1].hash:`0`.repeat(64),eventCount:T});S.push({label:`إيصال إغلاق السجل`,html:`<strong style="font-family:monospace;">${e(E.checksum)}</strong> (${E.eventCount} حدث • <span style="font-family:monospace;">${e(E.chainHead.slice(0,16))}…</span>)`});let D=``;for(let e=0;e<S.length;e+=2){let t=S[e],n=S[e+1];D+=n?`
        <tr>
          <td class="lbl">${t.label}</td>
          <td>${t.html}</td>
          <td class="lbl">${n.label}</td>
          <td>${n.html}</td>
        </tr>`:`
        <tr>
          <td class="lbl">${t.label}</td>
          <td colspan="3">${t.html}</td>
        </tr>`}let O=t?`<script>window.onload = function () { setTimeout(function () { window.print(); }, 350); };<\/script>`:``,ee=(()=>{let t=Cr(n);if(!t.hasAny)return``;let r=(t,n)=>!n||n.length===0?``:`
            <h3>${e(t)}</h3>
            <table>
              <thead>
                <tr>
                  <th>البند</th>
                  <th>الضابط</th>
                  <th>المرشحون</th>
                  <th>الأصوات</th>
                  <th>الفائزون</th>
                  <th>الحالة</th>
                </tr>
              </thead>
              <tbody>
                ${n.map(t=>`
                  <tr>
                    <td style="text-align:right;font-weight:800;">${e(t.name)}${t.overrideReason?`<div style="font-size:10px;color:#102a43;font-weight:600;margin-top:2px;">📝 ${e(t.overrideReason)}</div>`:``}</td>
                    <td>${e(yn(t))}</td>
                    <td>${t.candidatesCount}</td>
                    <td style="font-weight:800;">${t.votes} (${t.pctVotes}%)</td>
                    <td style="text-align:right;">${t.winnersCount} (${t.pctWinners}%)${t.winnerNames.length&&!t.overridden?` — `+t.winnerNames.map(e).join(`، `):``}</td>
                    <td style="font-weight:800;">${e(t.statusLabel)}</td>
                  </tr>`).join(``)}
              </tbody>
            </table>`;return[r(`نتائج المناصب أو المقاعد`,t.seats),r(`نتائج القوائم الانتخابية`,t.lists),r(`نتائج الكوتا`,t.quotas)].join(``)})();return`<!DOCTYPE html>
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
              <div class="rh-md5">بصمة SHA-256 للمحضر (${z.resultApproved?`محفوظة عند الاعتماد`:`أولية`}): <code>${c}</code></div>
            </div>
          </td>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="layout-cell">
      <div class="doc-header">
        ${z.resultApproved?`<span class="doc-badge">وثيقة رسمية — محضر فرز وإعلان نتيجة معتمدة</span>`:`<span class="doc-badge" style="background:#d97706;">نتيجة أولية — غير معتمدة نهائياً</span>`}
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
          ${l}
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

      ${ee}
      ${u}
      ${m}
      ${g}
      ${_}

      <div class="decision-box">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;border-bottom:1px solid #cbd5e1;padding-bottom:5px;margin-bottom:4px;">
          <strong style="color:#102a43;">قرار وملاحظات لجنة الفرز:</strong>
          ${i.approvalStr?`<span style="font-size:11.5px;color:#334155;font-weight:700;">تاريخ وساعة الاعتماد والإعلان: <strong style="color:#102a43;">${e(i.approvalStr)}</strong></span>`:``}
        </div>
        ${x}
      </div>

      ${d}
      ${f}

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
</html>`}async function Nr(){if(!z.tallyFinished&&!z.resultApproved){H(`يرجى الضغط على "إنهاء عملية الفرز" أولاً لتفعيل معاينة وطباعة المحضر.`,`warning`);return}let e=await Mr(!1),t=document.getElementById(`printPreviewFrame`);if(document.getElementById(`printPreviewModal`).classList.remove(`hidden`),t)try{let n=t.contentWindow.document;n.open(),n.write(e),n.close()}catch{t.srcdoc=e}}function Pr(){document.getElementById(`printPreviewModal`).classList.add(`hidden`)}async function Fr(){let e=document.getElementById(`printPreviewModal`),t=document.getElementById(`printPreviewFrame`);if(e&&!e.classList.contains(`hidden`)&&t&&t.contentWindow)try{t.contentWindow.focus(),t.contentWindow.print();return}catch{}let n=await Mr(!1);try{let e=document.getElementById(`hiddenPrintFrame`),t=e.contentWindow.document;t.open(),t.write(n),t.close(),setTimeout(()=>{e.contentWindow.focus(),e.contentWindow.print()},350)}catch{Ir()}}async function Ir(){let e=await Mr(!0),t=new Blob([e],{type:`text/html;charset=utf-8`}),n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=st(`official_minutes_html`,`html`),document.body.appendChild(r),r.click(),document.body.removeChild(r),setTimeout(()=>URL.revokeObjectURL(n),1e3),H(`تم تحميل ملف محضر الفرز؛ افتحه في المتصفح للطباعة أو الحفظ كـ PDF.`,`success`)}function Lr(){let e=Xn(),t=z.settings,n=sr(),r=[`محضر فرز أصوات: ${t.title||`الانتخابات`}`,`تاريخ الانتخابات: ${n.electionDateStr}`,...n.votingHoursStr?[`مواعيد التصويت: ${n.votingHoursStr}`]:[],`بدء الفرز: ${n.startStr} | نهاية الفرز: ${n.endStr}`,`----------------------------------------`,`إجمالي الأوراق المفروزة: ${e.totalBallots}`,`الأصوات الصحيحة: ${e.validBallots}`,`الأوراق الفارغة: ${e.blankBallots}`,`الأصوات الباطلة: ${e.invalidBallots}`,`----------------------------------------`,`نتائج المرشحين:`];e.ranked.forEach((e,t)=>{let n=(e.invalidVotes||0)>0?` | غير صحيح: ${e.invalidVotes}`:``;r.push(`${t+1}. ${e.name}${e.symbol?` (`+e.symbol+`)`:``}: ${e.votes} صوت صحيح (${e.pctValid}%)${n} - [${or(e.finalStatus)}]`)}),t.committeeDecision&&t.committeeDecision.trim()&&(r.push(`----------------------------------------`),r.push(`قرار اللجنة: ${t.committeeDecision.trim()}`)),r.push(`----------------------------------------`),r.push(`تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me), واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه`);let i=r.join(`
`),a=document.createElement(`textarea`);a.value=i,a.style.position=`fixed`,a.style.opacity=`0`,document.body.appendChild(a),a.select();try{document.execCommand(`copy`),H(`تم نسخ نص المحضر إلى الحافظة بنجاح`,`success`)}catch{H(`تعذر النسخ التلقائي، يمكنك تحديد النص يدوياً.`,`warning`)}document.body.removeChild(a)}async function Rr(){let e=Xn(),t=z.settings,n=sr(),r=z.approvedReportSha256||await yr(),i=Array.isArray(z.events)?z.events.length:0,a=await be({chainHead:i>0?z.events[i-1].hash:`0`.repeat(64),eventCount:i}),o=await _e(t,z.candidates),s=Ii(),c=e.ranked.reduce((e,t)=>e+t.votes,0),l=e.ranked.reduce((e,t)=>e+(t.invalidVotes||0),0),u=e.totalBallots>0?(e.validBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,d=e.totalBallots>0?(e.blankBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,f=e.totalBallots>0?(e.invalidBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,p=[[`بيانات وضوابط محضر الفرز`,`القيمة`],[`اسم الانتخابات / اللجنة`,t.title||`الانتخابات`],[`تاريخ الانتخابات`,n.electionDateStr],...n.votingHoursStr?[[`مواعيد فتح وإغلاق اللجان للتصويت`,n.votingHoursStr]]:[],[`موعد بدء الفرز`,n.startStr],[`موعد نهاية الفرز`,n.endStr],[`حالة الفرز والاعتماد`,z.resultApproved?`معتمد نهائياً`:z.tallyFinished?`نتيجة أولية (تم إنهاء الفرز قبل الاعتماد)`:`جاري الفرز`],[`قرار لجنة الفرز`,t.committeeDecisionType||`اعتماد النتيجة وإعلانها`],[`عدد المرشحين`,z.candidates.length],[`عدد المقاعد / الفائزين المطلوبين`,t.winnersCount||1],[`نظام صناديق الاقتراع`,t.boxMode===`multiple`?`صناديق متعددة (${z.boxes.length})`:`صندوق واحد`]];n.approvalStr&&p.splice(6,0,[`تاريخ وساعة الاعتماد والإعلان`,n.approvalStr]);let m=Mn();if(m&&p.push([`ضابط الاختيارات بالورقة`,m]),e.quorumEnabled&&e.quorumMin>0&&p.push([`الحد الأدنى للنصاب القانوني`,`${e.quorumMin} (${e.quorumMet?`مكتمل`:`غير مكتمل`})`]),t.minVotesType&&t.minVotesType!==`none`&&e.requiredMinVotes>0){let n=`${e.requiredMinVotes} صوت`;t.minVotesType===`fixed`?n+=` (رقم ثابت)`:t.minVotesType===`pct_valid`?n+=` (${t.minVotesValue||0}% من الأصوات الصحيحة)`:t.minVotesType===`pct_attendees`?n+=` (${t.minVotesValue||0}% من إجمالي الحضور)`:t.minVotesType===`pct_eligible`&&(n+=` (${t.minVotesValue||0}% ممن لهم حق التصويت)`),p.push([`عدد الأصوات اللازمة للفوز`,n])}e.eligible>0&&p.push([`إجمالي من لهم حق التصويت`,e.eligible]),e.turnoutPct!==null&&p.push([`نسبة الحضور (المشاركة)`,`${e.turnoutPct}% (${e.totalBallots} من ${e.eligible})`]),p.push([`بصمة المحضر (SHA-256)`,`${r} (${z.resultApproved?`محفوظة عند الاعتماد`:`أولية`})`],[`رمز إغلاق السجل (Checksum)`,a.checksum],[`عدد الأحداث في السجل`,a.eventCount],[`رأس سلسلة الأحداث (chainHead)`,a.chainHead],[`بصمة الإعدادات (settingsFingerprint)`,o],[`إصدار التطبيق (appVersion)`,ot()],[`معرّف الجهاز (deviceId)`,P],[`الموافقة القانونية على الشروط`,s?`موافق (${s.version||`-`} | ${s.ts||`-`})`:`غير مسجلة`]),p.push([],[`ملخص الأصوات`,`العدد`,`النسبة من الإجمالي`],[`إجمالي الأوراق المفروزة`,e.totalBallots,`100%`],[`الأصوات الصحيحة`,e.validBallots,u],[`الأوراق الفارغة`,e.blankBallots,d],[`الأصوات الباطلة`,e.invalidBallots,f],[],[`الترتيب`,`اسم المرشح`,`الرمز / الرقم`,`الأصوات الصحيحة`,`الأصوات غير الصحيحة`,`النسبة من الصحيحة`,`النتيجة`]),e.ranked.forEach((e,t)=>{let n=Wt(e),r=n?`${e.name} (${n})`:e.name;p.push([t+1,r,e.symbol||`-`,e.votes,e.invalidVotes||0,`${e.pctValid}%`,or(e.finalStatus)])}),p.push([``,`إجمالي الأصوات الممنوحة للمرشحين`,``,c,l,`100%`,``]);let h=Cr(e);if(h.hasAny){let e=(e,t)=>{t&&t.length!==0&&(p.push([]),p.push([e]),p.push([`البند`,`الضابط`,`المرشحون`,`الأصوات`,`نسبة الأصوات`,`الفائزون`,`نسبة الفائزين`,`أسماء الفائزين`,`الحالة`]),t.forEach(e=>{p.push([e.name,yn(e),e.candidatesCount,e.votes,`${e.pctVotes}%`,e.winnersCount,`${e.pctWinners}%`,e.winnerNames.join(`، `)||`-`,e.statusLabel])}))};e(`نتائج المناصب أو المقاعد`,h.seats),e(`نتائج القوائم الانتخابية`,h.lists),e(`نتائج الكوتا`,h.quotas)}if(t.boxMode===`multiple`&&z.boxes.length>1){let t=Sr();p.push([]),p.push([`تفصيل صناديق الاقتراع`,`السعة التقديرية`,`إجمالي الأوراق`,`صحيح`,`فارغ`,`باطل`]),z.boxes.forEach(e=>{let n=t[e.id];p.push([e.name,Number(e.capacity)>0?Number(e.capacity):`-`,n.totalBallots,n.validBallots,n.blankBallots,n.invalidBallots])}),e.ranked.length>0&&z.boxes.forEach(e=>{let n=t[e.id];p.push([]),p.push([`نتائج وترتيب المرشحين في الصندوق`,e.name,`إجمالي الأوراق: ${n.totalBallots}`,`صحيح: ${n.validBallots}`,`فارغ: ${n.blankBallots}`,`باطل: ${n.invalidBallots}`]),p.push([`الترتيب في الصندوق`,`اسم المرشح`,`الرمز / الرقم`,`أصوات صحيحة`,`أصوات غير صحيحة`,`النسبة (من الصحيحة)`]),n.ranked.forEach((e,t)=>{p.push([t+1,e.name,e.symbol||`-`,e.votes,e.invalidVotes,`${e.pctValid}%`])}),p.push([``,`إجمالي الأصوات الممنوحة للمرشحين في الصندوق`,``,n.totalValidVotes,n.totalInvalidVotes,``])})}let g=Ar();g.length>0&&(p.push([]),p.push([`مطابقة العدد الورقي الفعلي للصناديق`]),p.push([`الصندوق`,`العدد الإلكتروني`,`العدد الورقي الفعلي`,`الفرق`,`الحالة`,`مبرر التجاوز`]),g.forEach(e=>{p.push([e.boxName,e.recordedCount,e.physicalCount===null?`غير مُدخل`:e.physicalCount,e.diff===null?`-`:e.diff,e.statusLabel,e.overrideReason||`-`])}));let _=jr();if(_.length>0&&(p.push([]),p.push([`تعديلات حالة المرشحين اليدوية (STATUS_OVERRIDE)`]),p.push([`م`,`المرشح`,`الحالة السابقة`,`الحالة الجديدة`,`السبب الموثق`,`التوقيت (ISO)`]),_.forEach((e,t)=>{p.push([t+1,e.candidateName,e.prevStatus,e.newStatus,e.reason,e.ts])})),p.push([]),p.push([`أعضاء اللجنة الانتخابية (لجنة الفرز)`]),p.push([`م`,`الاسم`,`الصفة في اللجنة`]),z.committeeMembers.length>0?z.committeeMembers.forEach((e,t)=>p.push([t+1,e.name,e.role])):p.push([`-`,`لم يتم تسجيل أعضاء لجنة الفرز`,`-`]),p.push([]),p.push([`المراقبون والحضور أثناء الفرز (مراقبون / ممثلو مرشحين / مرشحون)`]),p.push([`م`,`الاسم`,`الصفة`,`البيان / التوكيل`]),z.observers.length>0?z.observers.forEach((e,t)=>p.push([t+1,e.name,e.role,e.note||`-`])):p.push([`-`,`لم يتم تسجيل حضور مراقبين أو ممثلين`,`-`,`-`]),p.push([]),p.push([`قرار لجنة الفرز`,t.committeeDecisionType||`اعتماد النتيجة وإعلانها`]),p.push([`ملاحظات لجنة الفرز`,t.committeeDecision&&t.committeeDecision.trim()?t.committeeDecision.trim():`لا توجد ملاحظات او قرارات اضافية`]),Array.isArray(z.pauseLogs)&&z.pauseLogs.length>0&&(p.push([]),p.push([`سجل إيقاف واستئناف عملية الفرز`]),p.push([`م`,`سبب الإيقاف`,`تاريخ ووقت الإيقاف`,`تاريخ ووقت الاستئناف`,`الحالة`]),z.pauseLogs.forEach((e,t)=>{let n=[e.pausedDate,e.pausedAt].filter(Boolean).join(` `)||`-`,r=[e.resumedDate,e.resumedAt].filter(Boolean).join(` `)||`-`,i=e.resumedIso?`تم الاستئناف`:`متوقف حالياً`;p.push([t+1,e.reason||`-`,n,r,i])})),Array.isArray(z.workflowLogs)&&z.workflowLogs.length>0&&(p.push([]),p.push([`سجل مراحل إنهاء وإعادة فتح واعتماد الفرز`]),p.push([`م`,`الإجراء`,`السبب / البيان`,`التاريخ`,`الوقت`,`الطابع الزمني (ISO)`]),z.workflowLogs.forEach((e,t)=>{p.push([t+1,e.label||e.action||`-`,e.reason||`-`,e.date||`-`,e.time||`-`,e.iso||`-`])})),z.ballots.length>0){let e=new Map(z.boxes.map(e=>[e.id,e.name])),n=new Map(z.candidates.map(e=>[e.id,e.name+(e.symbol?` (${e.symbol})`:``)]));p.push([]),p.push([`سجل الأوراق المفروزة التفصيلي`]),p.push([`رقم الورقة`,`الصندوق`,`النوع`,`المرشحون المختارون`,`وقت التسجيل`]),z.ballots.forEach((r,i)=>{let a=r.type===`valid`?`صوت صحيح`:r.type===`blank`?`ورقة فارغة`:`صوت باطل`,o=Array.isArray(r.candidateIds)&&r.candidateIds.length>0?r.candidateIds.map(e=>n.get(e)||e).join(` + `):`-`,s=t.boxMode===`multiple`&&r.boxId?e.get(r.boxId)||r.boxId:`صندوق 1`;p.push([i+1,s,a,o,r.timestamp||`-`])})}Array.isArray(z.events)&&z.events.length>0&&(p.push([]),p.push([`سجل التدقيق التشفيري الكامل (events)`]),p.push([`م (seq)`,`نوع الحدث`,`الصندوق`,`التفاصيل`,`الطابع الزمني (ISO)`,`التجزئة السابقة (prevHash)`,`التجزئة (hash)`]),z.events.forEach(e=>{p.push([e.seq??`-`,e.type||`-`,e.boxId||`-`,e.payload?JSON.stringify(e.payload):`-`,e.ts||`-`,e.prevHash||`-`,e.hash||`-`])}));let v=p.reduce((e,t)=>Math.max(e,t.length),0),y=Array(v).fill(``);y.push(`تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me), واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه`),p.unshift(y,[]);let b=e=>{let t=String(e??``);return`"${(/^[=+@\t\r]/.test(t)||/^-/.test(t)&&!/^-[0-9]+(\.[0-9]+)?%?$/.test(t)&&t!==`-`?`'${t}`:t).replace(/"/g,`""`)}"`},x=`﻿`+p.map(e=>e.map(b).join(`,`)).join(`\r
`),S=new Blob([x],{type:`text/csv;charset=utf-8;`}),C=URL.createObjectURL(S),w=document.createElement(`a`);w.href=C,w.download=st(`results_csv`,`csv`),document.body.appendChild(w),w.click(),document.body.removeChild(w),setTimeout(()=>URL.revokeObjectURL(C),1e3),H(`تم تصدير ملف الإكسل (CSV) بكافة البيانات بنجاح`,`success`)}async function zr(){let e=await w();if(!e)return rt=!0,H(`⛔ تعذر الوصول إلى مفتاح التوقيع الرقمي (IndexedDB / WebCrypto غير متاح) — التصدير معطّل.`,`error`),null;rt=!1;let t=(Array.isArray(z.settings?.deviceKeyRegistry)?z.settings.deviceKeyRegistry:[]).find(e=>e.deviceId===P),n=!!(t&&t.thumbprint!==e.newThumbprint);return e.rotated||n?(it=!0,(z.events||[]).some(t=>t.type===`KEY_ROTATED`&&t.payload&&t.payload.newThumbprint===e.newThumbprint)||(X(`key_rotated`,`🔑 إعادة توليد مفتاح التوقيع الرقمي`,`تم فقدان المفتاح السابق (${(e.previousThumbprint||t?.thumbprint||``).slice(0,12)}...) وتوليد مفتاح جديد`),B(),await I(`KEY_ROTATED`,null,{previousThumbprint:e.previousThumbprint||t?.thumbprint||``,newThumbprint:e.newThumbprint||``,reason:`indexeddb_key_lost`})),H(`تنبيه أمني: تغيّر مفتاح التوقيع الرقمي؛ يُحظر التصدير حتى إعادة تسجيل المفتاح الجديد لدى المنسق.`,`warning`)):it=!1,e}async function Br({passphrase:e=``}={}){await et;let t=await zr();if(!t||rt){H(`⛔ لا يمكن التصدير بدون مفتاح توقيع رقمي صالح (IndexedDB / WebCrypto مطلوب).`,`error`);return}if(it){H(`⛔ تم تدوير مفتاح الجهاز؛ صدّر ملف تعريف الجهاز الجديد وأعد تسجيله لدى المنسق أولاً.`,`error`);return}let n=await xe({state:z,deviceId:P,appVersion:ot(),keyPair:t,legalConsent:Ii()});if(!n.signature||n.signature.status!==`signed`){H(`⛔ تعذر توقيع الحزمة رقمياً؛ تم إلغاء التصدير.`,`error`);return}let r=n,i=P.slice(0,8);e&&(r=await ae({pkg:n,passphrase:e}),i=`${P.slice(0,8)}_encrypted`);let a=JSON.stringify(r,null,2),o=new Blob([a],{type:`application/json;charset=utf-8`}),s=URL.createObjectURL(o),c=document.createElement(`a`);c.href=s,c.download=st(`full_export`,`json`,i),document.body.appendChild(c),c.click(),document.body.removeChild(c),setTimeout(()=>URL.revokeObjectURL(s),1e3),H(e?`تم تصدير حزمة الجهاز موقّعة ومشفّرة بكلمة مرور (PBKDF2 + AES-GCM) بنجاح`:`تم تصدير حزمة الجهاز موقّعة رقمياً (ECDSA P-256) بنجاح`,`success`)}function Vr(e,t,n=[]){z={...ct(),...e.mergedState,schemaVersion:2,deviceId:P},Array.isArray(n)&&n.length>0&&X(`merge_receipt_warning_override`,`⚠️ متابعة الدمج بدون إيصال إغلاق لبعض الصناديق`,n.join(`، `)),F.clear(),gt(),ft(),U(),e.warnings&&e.warnings.length>0?H(`تم دمج ${t} ملف بنجاح مع تنبيهات: ${e.warnings[0]}`,`warning`):H(`تم دمج ${t} ملف بنجاح والتحقق من التوقيعات وسلاسل الأحداث!`,`success`)}var Z=[],Hr=``,Ur=[];function Wr(){let e={},t=[];for(let n of Ur){let r=document.querySelector(`[data-receipt-checksum-box="${n.boxId}"]`),i=document.querySelector(`[data-receipt-count-box="${n.boxId}"]`),a=r?r.value.trim():``,o=i?i.value.trim():``;!a&&o===``?t.push(`${n.boxName} (${n.boxId})`):e[n.boxId]={...a?{checksum:a}:{},...o===``?{}:{eventCount:Number(o)}}}return{expectedBoxReceipts:e,missingReceiptBoxes:t}}async function Gr(){let t=document.getElementById(`mergeBoxReceiptsWrap`),n=document.getElementById(`mergeBoxReceiptsList`);if(Ur=[],!t||!n)return;if(Hr!==`merge`||Z.length===0){t.classList.add(`hidden`),n.innerHTML=``;return}let r=[],i=new Set;for(let e of Z)if(!(!e||e.size>52428800))try{let t=De(await e.text());if(!t.ok||!t.value||typeof t.value!=`object`)continue;let n=t.value,a=Array.isArray(n.boxes)?n.boxes:[],o=Array.isArray(n.boxIds)?n.boxIds:a.map(e=>e.id).filter(Boolean);for(let e of o){if(!e||i.has(e))continue;i.add(e);let t=a.find(t=>t&&t.id===e);r.push({boxId:String(e),boxName:t&&t.name?String(t.name):String(e)})}}catch{}Ur=r,r.length===0?(t.classList.add(`hidden`),n.innerHTML=``):(n.innerHTML=r.map(t=>`
        <div class="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1.5">
          <div class="text-xs font-extrabold text-slate-800">${e(t.boxName)} <span class="text-[11px] font-mono text-slate-500">(${e(t.boxId)})</span></div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input type="text" data-receipt-checksum-box="${e(t.boxId)}" placeholder="رمز التحقق (مثال: A1B2C3D4)" aria-label="رمز تحقق إغلاق ${e(t.boxName)}" class="w-full text-xs font-mono" dir="ltr">
            <input type="number" min="0" data-receipt-count-box="${e(t.boxId)}" placeholder="عدد الأحداث (اختياري)" aria-label="عدد أحداث إغلاق ${e(t.boxName)}" class="w-full text-xs font-mono" dir="ltr">
          </div>
        </div>
      `).join(``),t.classList.remove(`hidden`))}function Kr(){let e=document.getElementById(`dataSelectedFilesInfo`);e&&(Z.length===0?(e.classList.add(`hidden`),e.textContent=``):(e.classList.remove(`hidden`),e.textContent=`الملفات المختارة (${Z.length}): ${Z.map(e=>e.name).join(`، `)}`),Gr())}function qr(e){Hr=e,Z=[];let t=document.getElementById(`dataActionModal`),n=document.getElementById(`dataActionModalTitle`),r=document.getElementById(`dataActionModalDesc`),i=document.getElementById(`dataActionMetaInfo`),a=document.getElementById(`dataDropzoneWrap`),o=document.getElementById(`dataDropzoneInput`),s=document.getElementById(`dataDropzoneTitle`),c=document.getElementById(`dataDropzoneHint`),l=document.getElementById(`exportEncryptedWrap`),u=document.getElementById(`exportEncryptedCheckbox`),d=document.getElementById(`exportEncryptedPassphraseBox`),f=document.getElementById(`exportPassphraseInput`),p=document.getElementById(`exportPassphraseConfirmInput`),m=document.getElementById(`dataActionPrimaryBtn`);if(t&&n&&r&&m){if(o&&(o.value=``),u&&(u.checked=!1),d&&d.classList.add(`hidden`),f&&(f.value=``),p&&(p.value=``),l&&l.classList.toggle(`hidden`,e!==`export`),Kr(),e===`export`){if(n.textContent=`📤 تصدير بيانات الجهاز (JSON)`,rt?(r.textContent=`⛔ التصدير معطّل: IndexedDB أو WebCrypto غير متاح لتوقيع الحزمة رقمياً. لا يُسمح بتصدير بيانات غير موقّعة بصمت.`,m.disabled=!0,m.className=`px-5 py-2 rounded-xl bg-slate-300 text-slate-600 text-xs sm:text-sm font-extrabold cursor-not-allowed`):it?(r.textContent=`⛔ التصدير متوقف: تغيّر مفتاح التوقيع الرقمي لهذا الجهاز. الخطوات المطلوبة: (1) انتقل إلى الإعداد ← الصناديق ← تصدير ملف تعريف هذا الجهاز الجديد، (2) سجّله لدى المنسق، ثم أعد التصدير.`,m.disabled=!0,m.className=`px-5 py-2 rounded-xl bg-slate-300 text-slate-600 text-xs sm:text-sm font-extrabold cursor-not-allowed`):(r.textContent=`يُصدر هذا الخيار ملف JSON يحتوي على الصناديق والأوراق وسجل الأحداث المتسلسل (SHA-256)، ويُوقَّع رقمياً بمفتاح الجهاز (ECDSA P-256) لنقله عبر USB أو الشبكة المحلية إلى جهاز المنسق.`,m.disabled=!1,m.className=`px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-extrabold`),i){i.classList.remove(`hidden`);let e=(z.events||[]).length,t=e>0?z.events[e-1].hash:`0`.repeat(64);i.textContent=`معرّف الجهاز: ${P.slice(0,8)}... | الصناديق: ${(z.boxes||[]).length} | الأوراق: ${(z.ballots||[]).length} | الأحداث: ${e} | سلسلة: ${t.slice(0,12)}...`,be({chainHead:t,eventCount:e}).then(e=>{Hr===`export`&&i&&(i.textContent=`معرّف الجهاز: ${P.slice(0,8)}... | الصناديق: ${(z.boxes||[]).length} | الأوراق: ${(z.ballots||[]).length} | الأحداث: ${e.eventCount} | رمز الإغلاق: ${e.checksum} (${e.chainHead.slice(0,12)}...)`)})}a&&a.classList.add(`hidden`),m.textContent=`📤 تنزيل ملف التصدير`,m.onclick=async()=>{if(rt||it)return;let e=``;if(u&&u.checked){let t=f?f.value:``,n=p?p.value:``;if(t.length<12){H(`كلمة مرور التشفير يجب أن تكون 12 حرفاً على الأقل.`,`error`),f&&f.focus();return}if(t!==n){H(`كلمتا مرور التشفير غير متطابقتين.`,`error`),p&&p.focus();return}e=t}f&&(f.value=``),p&&(p.value=``),Jr(),await Br({passphrase:e})}}else e===`merge`?(n.textContent=`🔀 دمج ملفات الأجهزة (جهاز المنسق)`,r.textContent=`ارفع ملفات التصدير (JSON) القادمة من عدة أجهزة عدّ؛ يتحقق التطبيق من تطابق الإعدادات وسلامة التوقيعات الرقمية وسلاسل الأحداث، ويرفض أي تعارض في أرقام الصناديق قبل حساب النتيجة المجمّعة.`,i&&i.classList.add(`hidden`),a&&a.classList.remove(`hidden`),o&&(o.multiple=!0),s&&(s.textContent=`اسحب ملفات الأجهزة (JSON) وأفلتها هنا، أو اضغط لاختيار عدة ملفات`),c&&(c.textContent=`يمكنك اختيار ملف واحد أو عدة ملفات معاً من أجهزة مختلفة`),m.textContent=`🔀 بدء الدمج والتحقق`,m.disabled=!1,m.className=`px-5 py-2 rounded-xl bg-civic-900 hover:bg-civic-800 text-white text-xs sm:text-sm font-extrabold`,m.onclick=async()=>{if(Z.length===0){H(`يرجى اختيار أو إفلات ملف JSON واحد على الأقل للدمج.`,`warning`);return}let e=[...Z],{expectedBoxReceipts:t,missingReceiptBoxes:n}=Wr();Jr(),n.length>0?Qr(`⚠️ تنبيه: لم يُدخل إيصال إغلاق لبعض الصناديق`,`لم يتم إدخال إيصال إغلاق الصندوق المطبوع للصناديق التالية:\n• ${n.join(`
• `)}\n\nهل تريد المتابعة في الدمج بدون التحقق من إيصالات هذه الصناديق؟ (سيتم تسجيل هذا الاختيار في سجل المراحل).`,async()=>{await Xr(e,t,n)}):await Xr(e,t,[])}):e===`restore`&&(n.textContent=`📥 استعادة نسخة احتياطية (إعادة ضبط)`,r.textContent=`يستعيد هذا الخيار نسخة احتياطية كاملة (JSON) من هذا الإصدار أو من الإصدار السابق (v3). تنبيه: ستُستبدل البيانات الحالية على هذا الجهاز بعد خطوة التأكيد.`,i&&i.classList.add(`hidden`),a&&a.classList.remove(`hidden`),o&&(o.multiple=!1),s&&(s.textContent=`اسحب ملف النسخة الاحتياطية (JSON) وأفلته هنا، أو اضغط للاختيار`),c&&(c.textContent=`يتم التحقق من صحة جميع الحقول قبل استبدال البيانات`),m.textContent=`📥 استعادة النسخة`,m.disabled=!1,m.className=`px-5 py-2 rounded-xl bg-civic-900 hover:bg-civic-800 text-white text-xs sm:text-sm font-extrabold`,m.onclick=()=>{if(Z.length===0){H(`يرجى اختيار أو إفلات ملف النسخة الاحتياطية (JSON).`,`warning`);return}let e=Z[0];Jr(),Zr(e)});t.classList.remove(`hidden`)}}function Jr(){let e=document.getElementById(`dataActionModal`);e&&e.classList.add(`hidden`),Z=[],Hr=``}function Yr(){let e=document.getElementById(`dataDropzone`),t=document.getElementById(`dataDropzoneInput`);e&&t&&(t.addEventListener(`change`,e=>{Z=Array.from(e.target&&e.target.files||[]),Kr()}),e.addEventListener(`dragover`,t=>{t.preventDefault(),e.classList.add(`border-civic-600`,`bg-civic-100`)}),e.addEventListener(`dragleave`,()=>{e.classList.remove(`border-civic-600`,`bg-civic-100`)}),e.addEventListener(`drop`,t=>{t.preventDefault(),e.classList.remove(`border-civic-600`,`bg-civic-100`);let n=Array.from(t.dataTransfer&&t.dataTransfer.files||[]);n.length!==0&&(Z=Hr===`restore`?[n[0]]:n,Kr())}))}async function Xr(e,t=null,n=[]){let r=e&&e.target,i=r?Array.from(e.target.files||[]):Array.from(e||[]);if(i.length!==0){try{for(let t of i)if(t.size>52428800){H(`الملف "${t.name}" يتجاوز الحد الأقصى المسموح به (50 ميجابايت).`,`error`),r&&(e.target.value=``);return}let a=[],o=!1;for(let t of i){let n=De(await t.text());if(!n.ok){H(`${t.name}: ${n.error}`,`error`),r&&(e.target.value=``);return}let i=n.value;if(ie(i)&&(o=!0,i=await Zi(i,t.name),!i)){r&&(e.target.value=``);return}a.push(i)}let s=Array.isArray(n)?[...n]:[];if(o&&(!t||Object.keys(t).length===0)){let t=[],n=new Set;for(let e of a){let r=Array.isArray(e?.boxes)?e.boxes:[],i=Array.isArray(e?.boxIds)?e.boxIds:r.map(e=>e.id).filter(Boolean);for(let e of i){if(!e||n.has(e))continue;n.add(e);let i=r.find(t=>t&&t.id===e);t.push(`${i?.name||e} (${e})`)}}if(t.length>0&&s.length===0&&(s=t,!await new Promise(e=>{Qr(`⚠️ تنبيه: لم يُدخل إيصال إغلاق للصناديق المشفّرة`,`لم يتم إدخال إيصال إغلاق الصندوق المطبوع للصناديق التالية:\n• ${t.join(`
• `)}\n\nهل تريد المتابعة في الدمج بدون التحقق من إيصالات هذه الصناديق؟ (سيتم تسجيل هذا الاختيار في سجل المراحل).`,()=>e(!0)),document.querySelectorAll(`#confirmModal button[data-fn="closeConfirmModal"]`).forEach(t=>{t.addEventListener(`click`,()=>e(!1),{once:!0})})}))){r&&(e.target.value=``);return}}let c={deviceKeyRegistry:Array.isArray(z.settings?.deviceKeyRegistry)?z.settings.deviceKeyRegistry:[],...t&&Object.keys(t).length>0?{expectedBoxReceipts:t}:{}},l=await je(a,c);if(!l.ok&&l.needsConfirmation){Qr(`تحذير: استبدال تصدير أقدم لنفس الجهاز`,l.errors.join(`
`),async()=>{let e=await je(a,{allowSameDeviceReplace:!0,...c});e.ok?Vr(e,i.length,s):H(e.errors[0]||`فشل دمج الملفات.`,`error`)}),r&&(e.target.value=``);return}if(!l.ok){H(l.errors[0]||`فشل دمج الملفات؛ راجع التفاصيل.`,`error`),Qr(`فشل دمج ملفات الأجهزة`,l.errors.join(`
`),()=>{}),r&&(e.target.value=``);return}Vr(l,i.length,s)}catch{H(`تعذر قراءة أحد ملفات JSON المختارة للدمج.`,`error`)}r&&(e.target.value=``)}}function Zr(e){let t=e&&e.target,n=t?e.target.files&&e.target.files[0]:e;if(!n)return;if(n.size>52428800){H(`حجم الملف يتجاوز الحد الأقصى المسموح به (50 ميجابايت).`,`error`),t&&(e.target.value=``);return}let r=new FileReader;r.onload=async r=>{try{let i=De(r.target.result);if(!i.ok){H(i.error||`ملف JSON غير صالح.`,`error`),t&&(e.target.value=``);return}let a=i.value;if(ie(a)&&(a=await Zi(a,n.name),!a)){t&&(e.target.value=``);return}let o=Ae(a);if(!o.valid){H(o.errors[0]||`ملف JSON غير صالح.`,`error`),t&&(e.target.value=``);return}let s=o.format===`legacy`&&a.data&&typeof a.data==`object`?a.data:a;if(Array.isArray(s.events)&&s.events.length>0){let n=await me(s.events);if(!n.valid){H(`فشل استعادة النسخة: سلسلة الأحداث تالفة أو تم التلاعب بها (${n.error}).`,`error`),t&&(e.target.value=``);return}if(a.chainHead&&n.chainHead!==a.chainHead){H(`فشل استعادة النسخة: رأس سلسلة الأحداث (chainHead) لا يطابق نهاية السجل.`,`error`),t&&(e.target.value=``);return}}Qr(`تأكيد استعادة نسخة كاملة (إعادة ضبط)`,`تنبيه: استعادة النسخة ستستبدل كافة البيانات الحالية على هذا الجهاز. إذا كنت تريد دمج صناديق عدة أجهزة، استخدم زر «دمج ملفات الأجهزة». هل تريد المتابعة؟`,()=>{let e=ct(),t=Array.isArray(s.boxes)&&s.boxes.length?s.boxes:e.boxes,n=Array.isArray(s.events)?s.events:[],r=n.length>0?ge(n):s.statusOverrides&&typeof s.statusOverrides==`object`?s.statusOverrides:{};z={...e,...s,schemaVersion:2,deviceId:P,settings:{...e.settings,...s.settings||{}},boxes:t,activeBoxId:s.activeBoxId&&t.some(e=>e.id===s.activeBoxId)?s.activeBoxId:t[0].id,candidates:Array.isArray(s.candidates)?s.candidates:[],committeeMembers:Array.isArray(s.committeeMembers)?s.committeeMembers:[],observers:Array.isArray(s.observers)?s.observers:[],ballots:Array.isArray(s.ballots)?s.ballots:[],statusOverrides:r,tallyPaused:!!s.tallyPaused,pauseLogs:Array.isArray(s.pauseLogs)?s.pauseLogs:[],tallyFinished:!!(s.tallyFinished||s.resultApproved),tallyFinishedIso:s.tallyFinishedIso||``,resultApproved:!!s.resultApproved,approvedIso:s.approvedIso||``,approvedReportSha256:s.approvedReportSha256||``,workflowLogs:Array.isArray(s.workflowLogs)?s.workflowLogs:[],reconciliation:s.reconciliation&&typeof s.reconciliation==`object`?s.reconciliation:{},events:n,mergedFromSources:Array.isArray(s.mergedFromSources)?s.mergedFromSources:null},F.clear(),gt(),ft(),U(),H(`تمت استعادة النسخة بنجاح`,`success`)})}catch{H(`تعذر قراءة الملف؛ تأكد أنه ملف JSON صحيح تم تصديره من تطبيق فرز.`,`error`)}t&&(e.target.value=``)},r.readAsText(n)}function Qr(e,t,n){document.getElementById(`confirmModalTitle`).textContent=e,document.getElementById(`confirmModalMessage`).textContent=t,$e=n,document.getElementById(`confirmModal`).classList.remove(`hidden`)}function $r(){document.getElementById(`confirmModal`).classList.add(`hidden`),$e=null}document.getElementById(`confirmModalActionBtn`).addEventListener(`click`,()=>{typeof $e==`function`&&$e(),$r()});function ei(){Qr(`تأكيد أول: مسح كافة النتائج والبدء من جديد`,`سيتم مسح جميع النتائج والمرشحين والأصوات وكافة البيانات المخزنة محلياً على جهازك والبدء من جديد. هل تريد المتابعة للخطوة الثانية؟`,()=>{ti()})}function ti(){let e=document.getElementById(`resetConfirmWordInput`);e&&(e.value=``,e.dataset.enterBound||(e.dataset.enterBound=`1`,e.addEventListener(`keydown`,e=>{e.key===`Enter`&&(e.preventDefault(),ai())}))),ii();let t=document.getElementById(`resetWordConfirmModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function ni(){let e=document.getElementById(`resetWordConfirmModal`);e&&e.classList.add(`hidden`)}function ri(e){let t=String(e||``).trim();return t===`تأكيد`||t===`تاكيد`}function ii(){let e=document.getElementById(`resetConfirmWordInput`),t=document.getElementById(`resetConfirmWordBtn`),n=e?ri(e.value):!1;return t&&(t.disabled=!n,t.style.opacity=n?``:`0.45`,t.style.cursor=n?`pointer`:`not-allowed`),n}function ai(){if(!ii()){H(`يرجى كتابة كلمة (تأكيد) بشكل صحيح لإتمام المسح.`,`warning`);let e=document.getElementById(`resetConfirmWordInput`);e&&e.focus();return}ni();try{localStorage.removeItem(N)}catch{}typeof indexedDB<`u`&&(Ve().catch(()=>{}),T().catch(()=>{})),nt=!1,it=!1,Q=null,$&&=(clearTimeout($),null),ea();let e=document.getElementById(`storageBlockedBanner`);e&&e.classList.add(`hidden`),F.clear(),z=ct(),gt(),B(),U(),window.scrollTo({top:0,behavior:`smooth`}),H(`تم مسح كافة البيانات المخزنة محلياً والبدء من جديد`,`info`)}function oi(){let e=document.getElementById(`helpGuideModal`);e&&e.classList.remove(`hidden`)}function si(){let e=document.getElementById(`helpGuideModal`);e&&e.classList.add(`hidden`)}function ci(){let e=document.getElementById(`aboutFarzModal`);e&&e.classList.remove(`hidden`)}function li(){let e=document.getElementById(`aboutFarzModal`);e&&e.classList.add(`hidden`)}function ui(){let e=document.getElementById(`licenseModal`);e&&e.classList.remove(`hidden`)}function di(){let e=document.getElementById(`licenseModal`);e&&e.classList.add(`hidden`)}function fi(){for(let e of[`appLockOverlay`,`decryptExportModal`,`bulkModal`,`editCandidateModal`,`printPreviewModal`,`dataActionModal`,`confirmModal`,`pauseTallyModal`,`reopenTallyModal`,`resetWordConfirmModal`,`helpGuideModal`,`aboutFarzModal`,`licenseModal`,`installPwaModal`,`zipPackageModal`]){let t=document.getElementById(e);if(t&&!t.classList.contains(`hidden`))return t}return null}function pi(){return fi()!==null}document.addEventListener(`keydown`,e=>{if(e.key===`Tab`){let t=fi();if(t){let n=Array.from(t.querySelectorAll(`button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])`)).filter(e=>e.offsetParent!==null);if(n.length>0){let t=n[0],r=n[n.length-1];e.shiftKey&&document.activeElement===t?(e.preventDefault(),r.focus()):!e.shiftKey&&document.activeElement===r&&(e.preventDefault(),t.focus())}return}}if(e.key===`Escape`){qt(),$t(),Pr(),Jr(),$r(),Hn(),gr(),ni(),si(),li(),di(),xi(),Oi(),Qi();return}if(e.repeat||pi()||z.stage!==`tally`)return;let t=e.target&&e.target.tagName?e.target.tagName.toUpperCase():``;if(t!==`INPUT`&&t!==`TEXTAREA`&&t!==`SELECT`){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()===`z`)e.preventDefault(),Gn();else if((e.ctrlKey||e.metaKey)&&e.key===`Enter`)e.preventDefault(),Qr(`الانتقال إلى شاشة النتيجة`,`هل تريد إنهاء الفرز المباشر والانتقال إلى شاشة النتيجة؟`,()=>Yn());else if(!(e.ctrlKey||e.metaKey||e.altKey)&&!(z.tallyPaused||z.tallyFinished||z.resultApproved)){if(e.key===`0`||e.key===`٠`||e.code===`Digit0`||e.code===`Numpad0`)e.preventDefault(),Rn();else if(e.key>=`1`&&e.key<=`9`){if(z.candidates.length<=9){let t=parseInt(e.key,10)-1;z.candidates[t]&&(e.preventDefault(),An(z.candidates[t].id))}}else if(e.key===`Enter`){if(e.target&&e.target.id===`pauseTallyBtn`)return;e.preventDefault(),Ln()}else(e.key.toLowerCase()===`x`||e.key===`ء`||e.code===`KeyX`)&&(e.preventDefault(),zn())}}});function mi(e){return new Promise(t=>{try{let n=document.createElement(`canvas`);n.width=e,n.height=e;let r=n.getContext(`2d`);r.fillStyle=`#102a43`,r.fillRect(0,0,e,e),r.fillStyle=`#10b981`,r.font=`bold ${Math.round(e*.42)}px Cairo, sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(`فرز`,e/2,e/2),n.toBlob(e=>t(e),`image/png`)}catch{t(null)}})}async function hi(){try{if((window.location.protocol===`http:`||window.location.protocol===`https:`)&&window.location.href!==`about:srcdoc`){let e=document.getElementById(`pwaManifestLink`);e&&e.getAttribute(`href`)!==`./manifest.json`&&e.setAttribute(`href`,`./manifest.json`),`serviceWorker`in navigator&&navigator.serviceWorker.register(`./sw.js`,{scope:`./`}).catch(e=>{console.warn(`تعذر تسجيل Service Worker:`,e)});return}let e=document.getElementById(`appleTouchIconLink`),t=document.getElementById(`faviconLink`);e&&(e.href=Xe),t&&(t.href=Xe);let n=await new Promise(e=>{let t=new Image;t.onload=()=>e(!0),t.onerror=()=>e(!1),t.src=Xe}),r=[];if(n)r=[{src:Xe,sizes:`192x192`,type:`image/jpeg`,purpose:`any`},{src:Xe,sizes:`512x512`,type:`image/jpeg`,purpose:`any maskable`}];else{let[e,t]=await Promise.all([mi(192),mi(512)]);e&&r.push({src:URL.createObjectURL(e),sizes:`192x192`,type:`image/png`,purpose:`any`}),t&&r.push({src:URL.createObjectURL(t),sizes:`512x512`,type:`image/png`,purpose:`any maskable`})}let i={name:`فرز | تطبيق فرز أصوات الانتخابات الإلكتروني`,short_name:`فرز`,description:`تطبيق الفرز الإلكتروني للأصوات الورقية في الانتخابات واللجان - يعمل بدون إنترنت`,start_url:window.location.href,display:`standalone`,orientation:`any`,dir:`rtl`,lang:`ar`,background_color:`#f8fafc`,theme_color:`#102a43`,icons:r},a=`data:application/manifest+json;charset=utf-8,`+encodeURIComponent(JSON.stringify(i)),o=document.getElementById(`pwaManifestLink`);o&&o.setAttribute(`href`,a)}catch(e){console.warn(`تعذر إعداد ملف تعريف PWA الديناميكي:`,e)}}function gi(){return window.matchMedia(`(display-mode: standalone)`).matches||window.navigator.standalone===!0}function _i(){let e=navigator.userAgent||``,t=`desktop`;/iPad|iPhone|iPod/.test(e)||navigator.platform===`MacIntel`&&navigator.maxTouchPoints>1?t=`ios`:/Android/i.test(e)&&(t=`android`);let n={android:document.getElementById(`pwaGuideAndroid`),ios:document.getElementById(`pwaGuideIos`),desktop:document.getElementById(`pwaGuideDesktop`)};Object.entries(n).forEach(([e,n])=>{if(!n)return;let r=n.querySelector(`.device-current-badge`);e===t?(n.classList.add(`border-emerald-500`,`bg-emerald-50`),r&&r.classList.remove(`hidden`)):(n.classList.remove(`border-emerald-500`,`bg-emerald-50`),r&&r.classList.add(`hidden`))})}function vi(){let e=document.getElementById(`pwaConnectionBadge`);e&&(navigator.onLine?(e.className=`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200/80`,e.innerHTML=`<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span><span>جاهز للعمل بدون إنترنت</span>`):(e.className=`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200`,e.innerHTML=`<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span><span>وضع الأوفلاين (محفوظ محلياً)</span>`))}function yi(){let e=gi(),t=document.getElementById(`nativeInstallPromptBox`),n=document.getElementById(`alreadyInstalledBox`),r=document.getElementById(`installPwaBtnLabel`),i=document.getElementById(`pwaSwStatusTitle`),a=document.getElementById(`pwaSwStatusSub`),o=document.getElementById(`pwaPromoBanner`);if(n&&n.classList.toggle(`hidden`,!e),t&&t.classList.toggle(`hidden`,e||!Qe),r&&(r.textContent=e?`مثبّت ✓`:Qe?`تثبيت التطبيق الآن`:`تثبيت التطبيق`),i&&a&&(e?(i.textContent=`✓ مُثبّت ويعمل`,a.textContent=`وضع التطبيق المستقل`):(i.textContent=`جاهز للتثبيت`,a.textContent=`Standalone PWA`)),o){let t=localStorage.getItem(Ye)===`1`;o.classList.toggle(`hidden`,e||t)}}function bi(){_i(),yi();let e=document.getElementById(`installPwaModal`);e&&e.classList.remove(`hidden`)}function xi(){let e=document.getElementById(`installPwaModal`);e&&e.classList.add(`hidden`);try{localStorage.setItem(Je,`1`)}catch{}}function Si(){let e=document.getElementById(`pwaPromoBanner`);e&&e.classList.add(`hidden`);try{localStorage.setItem(Ye,`1`)}catch{}}async function Ci(){if(!Qe)bi();else try{Qe.prompt();let e=await Qe.userChoice;e&&e.outcome===`accepted`&&(H(`جاري تثبيت تطبيق (فرز) على جهازك...`,`success`),xi())}catch(e){console.warn(`تعذر تشغيل مطالبة التثبيت:`,e)}finally{Qe=null,yi()}}function wi(){Qe?Ci():bi()}window.addEventListener(`beforeinstallprompt`,e=>{e.preventDefault(),Qe=e,yi()}),window.addEventListener(`appinstalled`,()=>{Qe=null,yi(),xi(),H(`تم تثبيت تطبيق (فرز) على جهازك بنجاح!`,`success`)}),window.addEventListener(`online`,vi),window.addEventListener(`offline`,vi);function Ti(e){let t=new TextEncoder,n=new Uint32Array(256);for(let e=0;e<256;e++){let t=e;for(let e=0;e<8;e++)t=t&1?0xedb88320^t>>>1:t>>>1;n[e]=t>>>0}function r(e){let t=0xffffffff;for(let r=0;r<e.length;r++)t=n[(t^e[r])&255]^t>>>8;return(t^0xffffffff)>>>0}let i=new Date,a=(i.getHours()&31)<<11|(i.getMinutes()&63)<<5|Math.floor(i.getSeconds()/2)&31,o=(Math.max(1980,i.getFullYear())-1980&127)<<9|(i.getMonth()+1&15)<<5|i.getDate()&31,s=[],c=[],l=0;for(let n of e){let e=t.encode(n.name),i=t.encode(n.content),u=r(i),d=i.length,f=new Uint8Array(30+e.length),p=new DataView(f.buffer);p.setUint32(0,67324752,!0),p.setUint16(4,20,!0),p.setUint16(6,2048,!0),p.setUint16(8,0,!0),p.setUint16(10,a,!0),p.setUint16(12,o,!0),p.setUint32(14,u,!0),p.setUint32(18,d,!0),p.setUint32(22,d,!0),p.setUint16(26,e.length,!0),p.setUint16(28,0,!0),f.set(e,30),s.push(f,i);let m=new Uint8Array(46+e.length),h=new DataView(m.buffer);h.setUint32(0,33639248,!0),h.setUint16(4,20,!0),h.setUint16(6,20,!0),h.setUint16(8,2048,!0),h.setUint16(10,0,!0),h.setUint16(12,a,!0),h.setUint16(14,o,!0),h.setUint32(16,u,!0),h.setUint32(20,d,!0),h.setUint32(24,d,!0),h.setUint16(28,e.length,!0),h.setUint16(30,0,!0),h.setUint16(32,0,!0),h.setUint16(34,0,!0),h.setUint16(36,0,!0),h.setUint32(38,0,!0),h.setUint32(42,l,!0),m.set(e,46),c.push(m),l+=f.length+i.length}let u=c.reduce((e,t)=>e+t.length,0),d=new Uint8Array(22),f=new DataView(d.buffer);return f.setUint32(0,0x6054b50,!0),f.setUint16(4,0,!0),f.setUint16(6,0,!0),f.setUint16(8,e.length,!0),f.setUint16(10,e.length,!0),f.setUint32(12,u,!0),f.setUint32(16,l,!0),f.setUint16(20,0,!0),new Blob([...s,...c,d],{type:`application/zip`})}function Ei(){let e=document.documentElement.cloneNode(!0);[`bulkModal`,`editModal`,`printPreviewModal`,`confirmModal`,`installPwaModal`,`zipPackageModal`].forEach(t=>{let n=e.querySelector(`#`+t);n&&n.classList.add(`hidden`)});let t=e.querySelector(`#pwaManifestLink`);t&&t.setAttribute(`href`,`./manifest.json`);let n=e.querySelector(`#toastContainer`);return n&&(n.innerHTML=``),`<!DOCTYPE html>
`+e.outerHTML}var Di=[];function Oi(){let e=document.getElementById(`zipPackageModal`);e&&e.classList.add(`hidden`)}function ki(e){let t=Di[e];if(!t)return;let n=new Blob([t.content],{type:`text/plain;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=t.shortName,document.body.appendChild(i),i.click(),document.body.removeChild(i),setTimeout(()=>URL.revokeObjectURL(r),1e3),H(`تم تنزيل ${t.shortName}`,`success`)}function Ai(e){let t=Di[e];if(!t)return;let n=document.createElement(`textarea`);n.value=t.content,n.style.position=`fixed`,n.style.opacity=`0`,document.body.appendChild(n),n.select();try{document.execCommand(`copy`),H(`تم نسخ محتوى ${t.shortName} إلى الحافظة`,`success`)}catch{H(`تعذر النسخ التلقائي.`,`warning`)}document.body.removeChild(n)}function ji(e){return new Promise(t=>{let n=new FileReader;n.onloadend=()=>t(n.result||`#`),n.onerror=()=>t(`#`),n.readAsDataURL(e)})}async function Mi(){let t=`const CACHE_NAME = 'farz-pwa-v3';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  '${Xe}'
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
`,n=JSON.stringify({name:`فرز | تطبيق فرز أصوات الانتخابات الإلكتروني`,short_name:`فرز`,description:`تطبيق الفرز الإلكتروني للأصوات الورقية في الانتخابات واللجان - يعمل بدون إنترنت`,start_url:`./index.html`,scope:`./`,display:`standalone`,orientation:`any`,dir:`rtl`,lang:`ar`,background_color:`#f8fafc`,theme_color:`#102a43`,categories:[`utilities`,`productivity`],icons:[{src:Xe,sizes:`192x192`,type:`image/jpeg`,purpose:`any`},{src:Xe,sizes:`512x512`,type:`image/jpeg`,purpose:`any maskable`}]},null,2);try{Di=[{name:`farz-app/index.html`,shortName:`index.html`,desc:`الصفحة الرئيسية والتطبيق الكامل`,content:Ei()},{name:`farz-app/manifest.json`,shortName:`manifest.json`,desc:`ملف تعريف PWA وأيقونة التطبيق`,content:n},{name:`farz-app/sw.js`,shortName:`sw.js`,desc:`ملف العمل بدون إنترنت (Service Worker)`,content:t},{name:`farz-app/README.md`,shortName:`README.md`,desc:`دليل التشغيل والرفع على الاستضافة`,content:`# تطبيق (فرز) — نظام فرز أصوات الانتخابات الإلكتروني (PWA)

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
`}];let r=Ti(Di),i=URL.createObjectURL(r),a=await ji(r),o=document.getElementById(`directZipBlobLink`),s=document.getElementById(`directZipDataLink`);o&&(i?(o.href=i,o.classList.remove(`hidden`)):(o.removeAttribute(`href`),o.classList.add(`hidden`))),s&&(a?(s.href=a,s.classList.remove(`hidden`)):(s.removeAttribute(`href`),s.classList.add(`hidden`)));let c=document.getElementById(`zipFilesListContainer`);c&&(c.innerHTML=Di.map((t,n)=>`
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
          `).join(``));let l=document.getElementById(`zipPackageModal`);l&&l.classList.remove(`hidden`);let u=document.createElement(`a`);u.href=i,u.download=`farz-pwa-app.zip`,document.body.appendChild(u),u.click(),document.body.removeChild(u),H(`تم تجهيز حزمة التطبيق المضغوطة (farz-pwa-app.zip)!`,`success`)}catch(e){console.error(`خطأ أثناء إنشاء ملف ZIP:`,e),H(`حدث خطأ أثناء تجهيز الملف المضغوط.`,`error`)}}async function Ni(){let e=document.getElementById(`storagePersistBadge`);if(!navigator.storage||typeof navigator.storage.persist!=`function`)e&&(e.textContent=`تخزين محلي (يُنصح بالتصدير)`);else try{let t=await navigator.storage.persisted()||await navigator.storage.persist();e&&(e.textContent=t?`🔒 تخزين محمي`:`⚠️ تخزين مؤقت — صدّر دورياً`)}catch{e&&(e.textContent=`تخزين محلي`)}}async function Pi(){if(!Array.isArray(z.events)||z.events.length===0)return;let e=await me(z.events);if(!e.valid){H(`تحذير أمني: ${e.error}`,`error`);return}let t=he(z.events);t.ballots.length!==z.ballots.length&&(H(`تنبيه: تم اكتشاف اختلاف بين سجل الأحداث وقائمة الأوراق؛ تمت المزامنة من سجل الأحداث.`,`warning`),z.ballots=t.ballots,B(),U())}var Fi=`farz_legal_consent_v1`;function Ii(){try{let e=localStorage.getItem(Fi);if(!e)return null;let t=JSON.parse(e);return t&&t.accepted===!0?t:null}catch{return null}}function Li(){return Ii()!==null}function Ri(){let e=document.getElementById(`consentTermsLicenseCheck`),t=document.getElementById(`consentPrivacyCookiesCheck`),n=document.getElementById(`acceptLegalConsentBtn`);n&&(n.disabled=!(e&&e.checked&&t&&t.checked))}function zi(){let e=document.getElementById(`consentTermsLicenseCheck`),t=document.getElementById(`consentPrivacyCookiesCheck`);if(!(e&&e.checked&&t&&t.checked)){H(`يرجى الموافقة على الشروط والرخصة وسياسات الخصوصية للمتابعة.`,`warning`);return}let n={accepted:!0,version:`2026-12-14`,ts:new Date().toISOString()};try{localStorage.setItem(Fi,JSON.stringify(n))}catch{}z.legalConsent=n,B(),I(`LEGAL_CONSENT_ACCEPTED`,null,n);let r=document.getElementById(`legalConsentModal`);r&&r.classList.add(`hidden`)}function Bi(){window.location.assign(`https://fakhr.me`)}function Vi(){if(Li())return;let e=document.getElementById(`legalConsentModal`);e&&(e.classList.remove(`hidden`),Ri())}function Hi(e){[{id:`privacy`,btnId:`legalTabPrivacy`,panelId:`legalPanelPrivacy`},{id:`terms`,btnId:`legalTabTerms`,panelId:`legalPanelTerms`},{id:`cookies`,btnId:`legalTabCookies`,panelId:`legalPanelCookies`}].forEach(t=>{let n=document.getElementById(t.btnId),r=document.getElementById(t.panelId),i=t.id===e;r&&r.classList.toggle(`hidden`,!i),n&&(n.className=i?`px-3 py-1.5 rounded-xl text-xs font-extrabold transition bg-civic-900 text-white`:`px-3 py-1.5 rounded-xl text-xs font-extrabold transition bg-white text-slate-700 border border-slate-200 hover:bg-slate-100`)})}function Ui(e=`privacy`){Hi(e);let t=document.getElementById(`legalDocsModal`);t&&t.classList.remove(`hidden`)}function Wi(){let e=document.getElementById(`legalDocsModal`);e&&e.classList.add(`hidden`)}function Gi(e){let t=document.getElementById(`recPhysical_${e}`);t&&Er(e,t.value)}function Ki(){si(),ci()}function qi(){let e=(e,t)=>{let n=e.dataset.val;if(n===`this`)return e;if(n===`value`)return e.value;if(n===`checked`)return e.checked;if(n===`int0`)return parseInt(e.value,10)||0;if(n===`int1`)return Math.max(1,parseInt(e.value,10)||1);if(n===`float0`)return Math.max(0,parseFloat(e.value)||0);if(n===`event`)return t};[`click`,`change`,`input`,`submit`].forEach(t=>{document.addEventListener(t,n=>{if(t===`click`&&n.target&&n.target.hasAttribute&&n.target.hasAttribute(`data-backdrop-close`)){let e=n.target.getAttribute(`data-backdrop-close`),t=window[e];typeof t==`function`&&t();return}let r=n.target&&n.target.closest?n.target.closest(`[data-ev="${t}"][data-fn]`):null;if(!r)return;let i=r.dataset.fn,a=window[i];if(typeof a!=`function`)return;t===`submit`&&n.preventDefault();let o=r.dataset.arg!==void 0,s=r.dataset.arg2!==void 0,c=r.dataset.val!==void 0;o&&s?a(Number(r.dataset.arg),Number(r.dataset.arg2)):o&&c?a(r.dataset.arg,e(r,n)):o?a(i===`downloadSinglePackageFile`||i===`copySinglePackageFile`?Number(r.dataset.arg):r.dataset.arg):c?a(e(r,n)):a()})}),document.addEventListener(`error`,e=>{let t=e.target;t&&t.dataset&&t.dataset.imgFallback&&(t.dataset.imgFallback===`next`?(t.classList.add(`hidden`),t.nextElementSibling&&t.nextElementSibling.classList.remove(`hidden`)):t.dataset.imgFallback===`hide`&&(t.style.display=`none`))},!0)}async function Ji(){if(typeof indexedDB>`u`)rt=!0;else try{let e=await Be();if(e){let t=ct();z={...t,...e,settings:{...t.settings,...e.settings||{}},boxes:Array.isArray(e.boxes)&&e.boxes.length?e.boxes:t.boxes,candidates:Array.isArray(e.candidates)?e.candidates:[],committeeMembers:Array.isArray(e.committeeMembers)?e.committeeMembers:[],observers:Array.isArray(e.observers)?e.observers:[],ballots:Array.isArray(e.ballots)?e.ballots:[],events:Array.isArray(e.events)?e.events:[]},z.statusOverrides=ge(z.events),U()}else{let e=localStorage.getItem(N);if(e){try{localStorage.setItem(`${N}_migrated_backup`,e)}catch{}let t=await Ue(z);t.migrated&&t.eventCount>0&&H(`تم ترحيل البيانات (${t.eventCount} حدثاً) إلى IndexedDB بنجاح مع الاحتفاظ بنسخة احتياطية.`,`info`)}}}catch(e){console.error(`فشل تهيئة أو ترحيل IndexedDB:`,e),at(e&&e.message?e.message:`تعذر فتح قاعدة بيانات IndexedDB`)}}var Yi=null;function Xi(){let e=document.getElementById(`exportEncryptedCheckbox`),t=document.getElementById(`exportEncryptedPassphraseBox`);t&&t.classList.toggle(`hidden`,!(e&&e.checked))}function Zi(e,t){return new Promise(n=>{let r=document.getElementById(`decryptExportModal`),i=document.getElementById(`decryptExportFileLabel`),a=document.getElementById(`decryptExportPassphraseInput`);!r||!a?n(null):(Yi={container:e,resolve:n},i&&(i.textContent=`الملف «${t||`تصدير مشفّر`}» محمي بكلمة مرور. أدخل كلمة المرور لفك التشفير والتحقق من التوقيع.`),a.value=``,r.classList.remove(`hidden`),setTimeout(()=>a.focus(),50))})}function Qi(){let e=document.getElementById(`decryptExportModal`),t=document.getElementById(`decryptExportPassphraseInput`);if(t&&(t.value=``),e&&e.classList.add(`hidden`),Yi){let{resolve:e}=Yi;Yi=null,e(null)}}async function $i(){if(!Yi)return;let e=document.getElementById(`decryptExportPassphraseInput`),t=document.getElementById(`decryptExportModal`),n=e?e.value:``;if(!n)H(`يرجى إدخال كلمة مرور فك التشفير.`,`warning`),e&&e.focus();else try{let r=await oe({container:Yi.container,passphrase:n});e&&(e.value=``),t&&t.classList.add(`hidden`);let{resolve:i}=Yi;Yi=null,i(r)}catch(t){H(t&&t.message?t.message:`كلمة المرور غير صحيحة أو الملف تالف.`,`error`),e&&e.select()}}var Q=null,$=null;function ea(){let e=document.getElementById(`appLockToggleCheckbox`),t=document.getElementById(`appLockConfigBox`),n=document.getElementById(`appLockStatusBadge`),r=document.getElementById(`lockAppNowBtn`),i=document.getElementById(`disableAppLockBtn`),a=document.getElementById(`appLockIdleMinutesInput`),o=!!(Q&&Q.enabled);e&&(e.checked=o),t&&t.classList.toggle(`hidden`,!o&&!(e&&e.checked)),r&&r.classList.toggle(`hidden`,!o),i&&i.classList.toggle(`hidden`,!o),a&&Q&&Q.idleMinutes&&(a.value=String(Q.idleMinutes)),n&&(n.textContent=o?`مفعّل (${Q.idleMinutes||10} د خمول)`:`غير مفعّل`,n.className=o?`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-700 text-white`:`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-slate-100 text-slate-700`)}function ta(){let e=document.getElementById(`appLockToggleCheckbox`),t=document.getElementById(`appLockConfigBox`);t&&e&&t.classList.toggle(`hidden`,!e.checked)}function na(){if($&&=(clearTimeout($),null),!Q||!Q.enabled)return;let e=document.getElementById(`appLockOverlay`);if(e&&!e.classList.contains(`hidden`))return;let t=Math.max(1,parseInt(Q.idleMinutes,10)||10);$=setTimeout(()=>{aa()},t*60*1e3)}async function ra(){let e=document.getElementById(`appLockPinInput`),t=document.getElementById(`appLockPinConfirmInput`),n=document.getElementById(`appLockIdleMinutesInput`),r=e?e.value.trim():``,i=t?t.value.trim():``,a=Math.max(1,parseInt(n?n.value:`10`,10)||10);if(!ce(r)){H(`رمز القفل (PIN) يجب أن يتكون من 4 إلى 8 أرقام فقط.`,`error`),e&&e.focus();return}if(r!==i){H(`رمزا القفل (PIN) غير متطابقين.`,`error`),t&&t.focus();return}let o={enabled:!0,...await le(r),idleMinutes:a};await Ge(o),Q=o,e&&(e.value=``),t&&(t.value=``),ea(),na(),H(`تم تفعيل قفل الشاشة برمز PIN (قفل تلقائي بعد ${a} دقيقة).`,`success`)}function ia(e){document.querySelectorAll(`body > header, body > main, body > footer`).forEach(t=>{e?(t.setAttribute(`aria-hidden`,`true`),t.inert=!0):(t.removeAttribute(`aria-hidden`),t.inert=!1)})}function aa(){if(!Q||!Q.enabled)return;let e=document.getElementById(`appLockOverlay`),t=document.getElementById(`appLockUnlockInput`),n=document.getElementById(`appLockUnlockError`);n&&n.classList.add(`hidden`),t&&(t.value=``),e&&e.classList.remove(`hidden`),ia(!0),$&&=(clearTimeout($),null),setTimeout(()=>{t&&t.focus()},50)}async function oa(){if(!Q||!Q.enabled)return;let e=document.getElementById(`appLockUnlockInput`),t=document.getElementById(`appLockUnlockError`),n=document.getElementById(`appLockOverlay`);await ue(e?e.value.trim():``,Q)?(e&&(e.value=``),t&&t.classList.add(`hidden`),n&&n.classList.add(`hidden`),ia(!1),na()):(t&&(t.textContent=`رمز PIN غير صحيح.`,t.classList.remove(`hidden`)),e&&e.select())}async function sa(){await qe(),Q=null,$&&=(clearTimeout($),null),ea(),H(`تم إلغاء قفل الشاشة برمز PIN.`,`info`)}async function ca(){if(typeof indexedDB<`u`){try{let e=await Ke();e&&e.enabled?(Q=e,ea(),aa()):ea()}catch{}[`pointerdown`,`keydown`,`touchstart`].forEach(e=>{document.addEventListener(e,()=>na(),{passive:!0})})}}window.addEventListener(`DOMContentLoaded`,()=>{qi();{let e=document.getElementById(`loadSampleDataBtn`);e&&e.remove()}gt(),vi(),hi(),yi(),Ni(),Yr(),Ji().then(()=>ca()).then(()=>Pi()).then(()=>zr()),U(),Vi(),lt&&H(`تحذير: تعذر قراءة البيانات المحفوظة السابقة (تم حفظ نسخة احتياطية خام منها في المتصفح) — بدأ التطبيق بحالة جديدة.`,`error`)}),window.__FARZ_SIMULATE_IDB_FAIL__=e=>Fe(e),Object.assign(window,{acceptLegalConsent:zi,addBox:At,addSampleCandidates:Yt,addTaxonomyRule:hn,cancelDecryptExportModal:Qi,disableAppLock:sa,lockAppNow:aa,saveAppLockSettings:ra,submitDecryptExportModal:$i,toggleAppLockPanel:ta,toggleExportEncryptedInputs:Xi,unlockAppWithPin:oa,clearCurrentSelection:jn,closeBulkModal:qt,closeAboutModal:li,closeConfirmModal:$r,closeDataActionModal:Jr,closeEditModal:$t,closeHelpModal:si,closeInstallPwaModal:xi,closeKeyBackupModal:Lt,closeLegalDocsModal:Wi,closeLicenseModal:di,closePauseTallyModal:Hn,closePrintPreviewModal:Pr,closeReopenTallyModal:gr,closeResetWordConfirmModal:ni,closeStatusOverrideModal:$n,closeTaxonomyOverrideModal:rr,closeZipPackageModal:Oi,confirmApproveResults:vr,confirmBoxPhysicalCount:Gi,confirmLoadGuidedDemoData:Xt,confirmPauseTally:Un,confirmReopenTally:_r,confirmResetAll:ei,confirmStatusOverride:er,confirmTaxonomyOverride:ir,copyReportText:Lr,copySinglePackageFile:Ai,declineLegalConsent:Bi,deleteBallotById:Kn,dismissPwaBanner:Si,downloadFullAppZip:Mi,downloadPrintHtml:Ir,downloadSinglePackageFile:ki,executeResetAll:ai,exportBackupJson:Br,exportDeviceEnrollment:zt,exportCsv:Rr,finishTallyAndShowResults:Yn,finishTallyProcess:mr,generateQuickBoxes:jt,goToNextBox:Jn,handleAddCandidate:Gt,handleAddCommitteeMember:an,handleAddObserver:un,handleCoordinatorMergeFiles:Xr,handleEnrollmentFilesImport:Bt,handleObserverCandidateSelectChange:ln,handleObserverRoleChange:cn,handlePauseResumeClick:Bn,handleSmartPwaInstallClick:wi,importBackupJson:Zr,importResultsApprovalFromSetup:fr,importResultsTallyEndFromSetup:lr,moveBox:Nt,moveCandidate:tn,nextSetupStep:wn,openBulkModal:Kt,openAboutFromHelp:Ki,openAboutModal:ci,openDataActionModal:qr,openEditModal:Qt,openHelpModal:oi,openInstallPwaModal:bi,openKeyBackupModal:It,openLegalDocsModal:Ui,openLicenseModal:ui,openPrintPreviewModal:Nr,openReopenTallyModal:hr,openTaxonomyOverrideModal:nr,prevSetupStep:Tn,printOfficialReportNow:Fr,recordBlankBallot:Rn,recordInvalidBallot:zn,recordValidBallot:Ln,removeBox:Mt,removeCandidate:nn,removeCommitteeMember:on,removeEnrolledDevice:Vt,removeListRule:_n,removeObserver:dn,removeQuotaRule:vn,removeSeatRule:gn,resumeTally:Wn,saveBulkCandidates:Jt,saveEditCandidate:en,saveReconciliationOverride:Dr,selectActiveBox:qn,setBoxMode:kt,setCandidateStatusOverride:Qn,setElectionDurationMode:Et,setResultsApprovalNow:dr,setResultsTallyEndNow:cr,setSetupStep:Cn,startTallyStage:vt,submitKeyBackupAction:Rt,switchLegalDocTab:Hi,switchStage:_t,toggleCandidateSelection:An,toggleQuorumSetting:St,toggleSound:ht,toggleTallyEndAuto:Ot,triggerNativePwaInstall:Ci,undoLastBallot:Gn,updateBallotChoicesMode:pn,updateBoxPhysicalCount:Er,updateLegalConsentButtonState:Ri,updateMinVotesType:wt,updateResultsApprovalManual:pr,updateResultsTallyEndManual:ur,updateSetting:xt,validateResetConfirmWord:ii});