import{A as e,C as t,E as n,F as r,I as i,L as a,M as o,N as s,P as c,S as l,T as u,_ as d,a as f,b as p,c as m,d as h,f as g,g as _,h as v,i as ee,j as y,k as te,l as b,m as x,o as S,p as C,r as w,s as ne,t as T,u as re,v as ie,w as ae,x as oe,y as se}from"./core-8tM21HNL.js";function ce(e,t,n={}){let r=Array.isArray(e)?e:[],i=Array.isArray(t)?t:[],a=n&&typeof n==`object`?n:{},o=[],s=[];for(let e of r){let t=i.filter(t=>t.boxId===e.id).length,n=a[e.id]||{},r=typeof n.physicalCount==`number`&&Number.isInteger(n.physicalCount)&&n.physicalCount>=0,c=r?n.physicalCount:null,l=r?t-c:null,u=typeof n.overrideReason==`string`?n.overrideReason.trim():``,d=`missing`;r?l===0?d=`matched`:u.length>0?d=`mismatch_overridden`:(d=`mismatch_blocked`,s.push(`يوجد فرق في "${e.name}": المسجل (${t}) مقابل الورقي (${c}). يلزم كتابة سبب التجاوز قبل الاعتماد.`)):(d=`missing`,s.push(`لم يتم إدخال عدد الأوراق الورقية الفعلي للصندوق "${e.name}".`)),o.push({boxId:e.id,boxName:e.name,recordedCount:t,physicalCount:c,diff:l,status:d,overrideReason:u})}return{allClear:s.length===0,boxes:o,blockingReasons:s}}var le=`farz_app_db_v1`,E=`events`,D=`snapshots`,O=`settings`,ue=!1;function de(e){ue=!!e}function k(){return new Promise((e,t)=>{if(typeof indexedDB>`u`){t(Error(`IndexedDB غير متاح في هذا المتصفح.`));return}let n=indexedDB.open(le,1);n.onupgradeneeded=()=>{let e=n.result;e.objectStoreNames.contains(`events`)||e.createObjectStore(E,{keyPath:`seq`}),e.objectStoreNames.contains(`snapshots`)||e.createObjectStore(D,{keyPath:`id`}),e.objectStoreNames.contains(`settings`)||e.createObjectStore(O,{keyPath:`id`})},n.onsuccess=()=>e(n.result),n.onerror=()=>t(n.error||Error(`فشل فتح قاعدة بيانات IndexedDB.`))})}function fe(e){return new Promise((t,n)=>{e.oncomplete=()=>t(),e.onerror=()=>n(e.error||Error(`فشل تنفيذ معاملة IndexedDB.`)),e.onabort=()=>n(e.error||Error(`تم إلغاء معاملة IndexedDB.`))})}function pe(e){return new Promise((t,n)=>{e.onsuccess=()=>t(e.result),e.onerror=()=>n(e.error||Error(`فشل قراءة IndexedDB.`))})}async function me(e){if(ue)throw Error(`فشل محاكى في الكتابة إلى IndexedDB.`);let t=await k(),n=t.transaction(E,`readwrite`);n.objectStore(E).put(e),await fe(n),t.close()}async function he(e){if(ue)throw Error(`فشل محاكى في الكتابة إلى IndexedDB.`);let t=await k(),{settings:n,events:r,...i}=e,a=t.transaction([D,O],`readwrite`);a.objectStore(D).put({id:`current`,...i}),a.objectStore(O).put({id:`current`,...n||{}}),await fe(a),t.close()}async function ge(){let e=await k(),t=e.transaction([D,O,E],`readonly`),n=t.objectStore(D).get(`current`),r=t.objectStore(O).get(`current`),i=t.objectStore(E).getAll(),[a,o,s]=await Promise.all([pe(n),pe(r),pe(i)]);if(e.close(),!a)return null;let{id:c,...l}=a,u={};if(o){let{id:e,...t}=o;u=t}let d=Array.isArray(s)?s.sort((e,t)=>(e.seq||0)-(t.seq||0)):[];return{...l,settings:u,events:d}}async function _e(){let e=await k(),t=e.transaction([D,O,E],`readwrite`);t.objectStore(D).clear(),t.objectStore(O).clear(),t.objectStore(E).clear(),await fe(t),e.close()}async function ve(e){if(ue)throw Error(`فشل محاكى في الكتابة إلى IndexedDB.`);let t=await k(),n=Array.isArray(e.events)?e.events:[],{settings:r,events:i,...a}=e,o=t.transaction([D,O,E],`readwrite`),s=o.objectStore(D),c=o.objectStore(O),l=o.objectStore(E);s.clear(),c.clear(),l.clear(),s.put({id:`current`,...a}),c.put({id:`current`,...r||{}});for(let e of n)l.put(e);await fe(o),t.close()}async function ye(e){if(ue)throw Error(`فشل محاكى أثناء الترحيل إلى IndexedDB.`);let t=await k(),n=Array.isArray(e.events)?e.events:[],{settings:r,events:i,...a}=e,o=t.transaction([D,O,E],`readwrite`);o.objectStore(D).put({id:`current`,...a}),o.objectStore(O).put({id:`current`,...r||{}});let s=o.objectStore(E);for(let e of n)s.put(e);await fe(o);let c=await pe(t.transaction(E,`readonly`).objectStore(E).count());if(t.close(),c!==n.length)throw Error(`فشل التحقق من الترحيل: عدد الأحداث (${c}) لا يطابق الأصل (${n.length}).`);return{migrated:!0,eventCount:c}}var be=`app_lock`;async function xe(e){let t=await k(),n=t.transaction(O,`readwrite`);n.objectStore(O).put({id:be,...e}),await fe(n),t.close()}async function Se(){let e=await k(),t=await pe(e.transaction(O,`readonly`).objectStore(O).get(be));if(e.close(),!t)return null;let{id:n,...r}=t;return r}async function Ce(){let e=await k(),t=e.transaction(O,`readwrite`);t.objectStore(O).delete(be),await fe(t),e.close()}var A=`farz_election_app_v3`,we=`farz_pwa_modal_seen_v1`,Te=`farz_pwa_banner_dismissed_v1`,Ee=`./icon-192.png`,j=p(),De=25,M=null,Oe=null,N=new Set,ke=Promise.resolve(),Ae=``,je=!1,Me=!1,Ne=!1;function Pe(e){je=!0;let t=document.getElementById(`storageBlockedBanner`),n=document.getElementById(`storageBlockedBannerText`);n&&e&&(n.textContent=`${e} — تم إيقاف تسجيل أي أوراق جديدة حمايةً للأصوات. يُرجى تصدير نسخة احتياطية فوراً.`),t&&t.classList.remove(`hidden`),B(`⛔ توقف التسجيل: تعذر حفظ البيانات في IndexedDB!`,`error`)}function Fe(){let e=document.querySelector(`meta[name="farz-app-version"]`),t=e?e.getAttribute(`content`):``;return t&&t!==`__FARZ_APP_VERSION__`?t:`dev`}function Ie(e,t,n=``){let r=((L.settings?.title||`الانتخابات`).trim()||`الانتخابات`).replace(/[\\/:*?"<>|]+/g,`-`).replace(/\s+/g,`-`).replace(/-+/g,`-`).replace(/^-|-$/g,``)||`الانتخابات`,i=new Date,a=e=>String(e).padStart(2,`0`);return`${r}_${i.getFullYear()}-${a(i.getMonth()+1)}-${a(i.getDate())}_${a(i.getHours())}-${a(i.getMinutes())}-${a(i.getSeconds())}_${e}${n?`_${n}`:``}.${t}`}function P(e,t,n){return ke=ke.then(async()=>{if(je)throw Error(`التخزين متوقف بسبب خطأ سابق في قاعدة البيانات.`);Array.isArray(L.events)||(L.events=[]),await me(await b(L.events,{deviceId:j,boxId:t??null,type:e,payload:n})),R(),L.events.length>0&&L.events.length%De===0&&B(`تم تسجيل ${L.events.length} حدثاً — يُنصح بتصدير نسخة احتياطية JSON الآن.`,`info`)}).catch(t=>{console.error(`فشل تسجيل الحدث في سجل التدقيق:`,t),e===`BALLOT_ADD`&&n&&n.ballotId&&(L.ballots=(L.ballots||[]).filter(e=>e.id!==n.ballotId),q()),Pe(t&&t.message?t.message:`فشل الكتابة في IndexedDB`)})}function F(){let e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`}function I(){let e=new Date;return`${String(e.getHours()).padStart(2,`0`)}:${String(e.getMinutes()).padStart(2,`0`)}`}function Le(){let e=F();return{schemaVersion:2,deviceId:j,stage:`setup`,soundEnabled:!0,settings:{title:`فرز أصوات الانتخابات`,eligibleVoters:0,winnersCount:1,ballotChoicesMode:`range`,minChoices:1,maxChoices:1,exactChoices:1,hideResultsDuringTally:!1,quorumEnabled:!1,quorumMinAttendees:50,minVotesType:`none`,minVotesValue:0,electionDurationMode:`single`,electionStartDate:e,electionEndDate:e,votingOpenTime:``,votingCloseTime:``,tallyDate:e,tallyStartTime:I(),tallyEndAuto:!0,tallyEndDate:e,tallyEndTime:``,boxMode:`single`,seatRules:[],listRules:[],quotaRules:[],deviceKeyRegistry:[],committeeDecisionType:`اعتماد النتيجة وإعلانها`,committeeDecision:``,resultsTallyEndMode:`now`,approvalMode:`now`,approvalDate:``,approvalTime:``},boxes:[{id:`box_1`,name:`صندوق 1`,capacity:0}],activeBoxId:`box_1`,candidates:[],committeeMembers:[],observers:[],ballots:[],statusOverrides:{},tallyPaused:!1,pauseLogs:[],tallyFinished:!1,tallyFinishedIso:``,resultApproved:!1,approvedIso:``,approvedReportSha256:``,workflowLogs:[],reconciliation:{},taxonomyOverrides:{},events:[],mergedFromSources:null}}var Re=!1,L=ze();function ze(){let e=null;try{if(e=localStorage.getItem(A),!e)return Le();let t=JSON.parse(e);if(!t.schemaVersion)try{let t=`${A}_backup_${Date.now()}`;localStorage.getItem(`${A}_migrated_v2`)||(localStorage.setItem(t,e),localStorage.setItem(`${A}_migrated_v2`,`1`))}catch{}let n=Le();return{...n,...t,schemaVersion:2,deviceId:t.deviceId||j,settings:{...n.settings,...t.settings||{}},boxes:Array.isArray(t.boxes)&&t.boxes.length?t.boxes:n.boxes,candidates:Array.isArray(t.candidates)?t.candidates:[],committeeMembers:Array.isArray(t.committeeMembers)?t.committeeMembers:[],observers:Array.isArray(t.observers)?t.observers:[],ballots:Array.isArray(t.ballots)?t.ballots:[],statusOverrides:t.statusOverrides||{},tallyPaused:!!t.tallyPaused,pauseLogs:Array.isArray(t.pauseLogs)?t.pauseLogs:[],tallyFinished:!!(t.tallyFinished||t.resultApproved),tallyFinishedIso:t.tallyFinishedIso||``,resultApproved:!!t.resultApproved,approvedIso:t.approvedIso||``,approvedReportSha256:t.approvedReportSha256||``,workflowLogs:Array.isArray(t.workflowLogs)?t.workflowLogs:[],reconciliation:t.reconciliation&&typeof t.reconciliation==`object`?t.reconciliation:{},events:Array.isArray(t.events)?t.events:[],mergedFromSources:Array.isArray(t.mergedFromSources)?t.mergedFromSources:null}}catch(t){if(console.warn(`تعذر قراءة البيانات المحفوظة:`,t),Re=!0,e)try{localStorage.setItem(`${A}_corrupt_${Date.now()}`,e)}catch{}return Le()}}var Be=!1;function R(){typeof indexedDB<`u`&&he(L).catch(e=>{console.error(`تعذر حفظ لقطة الحالة في IndexedDB:`,e),Pe(e&&e.message?e.message:`فشل الحفظ في IndexedDB`)});try{localStorage.setItem(A,JSON.stringify(L)),Be=!1}catch(e){console.warn(`تعذر حفظ البيانات في localStorage:`,e),typeof indexedDB>`u`&&!Be&&(Be=!0,B(`تحذير: تعذر حفظ البيانات في المتصفح (قد تكون الذاكرة ممتلئة) — يُرجى تصدير نسخة JSON فوراً!`,`error`))}}function Ve(){if(typeof indexedDB<`u`){let e=JSON.parse(JSON.stringify(L));ke=ke.then(()=>ve(e)).catch(e=>{console.error(`تعذر استبدال الحالة الكاملة وسجل الأحداث في IndexedDB:`,e),Pe(e&&e.message?e.message:`فشل حفظ السجل الكامل في IndexedDB`)})}try{localStorage.setItem(A,JSON.stringify(L)),Be=!1}catch(e){console.warn(`تعذر حفظ البيانات في localStorage:`,e),typeof indexedDB>`u`&&!Be&&(Be=!0,B(`تحذير: تعذر حفظ البيانات في المتصفح (قد تكون الذاكرة ممتلئة) — يُرجى تصدير نسخة JSON فوراً!`,`error`))}}function z(e){return se(e,j)}var He=!1;function B(e,t=`info`){let n=document.getElementById(`toastContainer`);if(!n||Array.from(n.children).some(t=>t.textContent===e))return;let r={success:`bg-emerald-700 text-white border-emerald-700`,error:`bg-rose-600 text-white border-rose-700`,warning:`bg-amber-500 text-slate-950 border-amber-600`,info:`bg-civic-900 text-white border-civic-800`},i=document.createElement(`div`);i.className=`pointer-events-auto px-4 py-3 rounded-xl shadow-lg border text-xs sm:text-sm font-extrabold transition ${r[t]||r.info}`,i.textContent=e,n.appendChild(i),setTimeout(()=>{i.style.opacity=`0`,setTimeout(()=>i.remove(),250)},2800)}function Ue(e=520,t=.09,n=`sine`){if(L.soundEnabled)try{let r=window.AudioContext||window.webkitAudioContext;if(!r)return;let i=new r,a=i.createOscillator(),o=i.createGain();a.type=n,a.frequency.setValueAtTime(e,i.currentTime),o.gain.setValueAtTime(.08,i.currentTime),o.gain.exponentialRampToValueAtTime(.001,i.currentTime+t),a.connect(o),o.connect(i.destination),a.start(),a.stop(i.currentTime+t)}catch{}}function We(){L.soundEnabled=!L.soundEnabled,R(),Ge(),B(L.soundEnabled?`تم تفعيل المؤثرات الصوتية`:`تم كتم المؤثرات الصوتية`,`info`)}function Ge(){document.querySelectorAll(`.sound-toggle-btn`).forEach(e=>{e.textContent=L.soundEnabled?`🔊`:`🔇`})}function Ke(e){(e===`tally`||e===`results`)&&L.candidates.length===0&&(B(`يرجى إضافة مرشح واحد على الأقل قبل الانتقال للفرز.`,`warning`),e=`setup`),L.stage=e,R(),V(),window.scrollTo({top:0,behavior:`smooth`})}function qe(){L.candidates.length===0?(B(`أضف مرشحاً واحداً على الأقل للبدء في الفرز.`,`warning`),Xt=`candidates`,L.stage===`setup`&&W()):(L.settings.boxMode===`multiple`&&L.boxes.length===0&&(L.boxes=[{id:z(`box`),name:`صندوق 1`,capacity:0}],L.activeBoxId=L.boxes[0].id),Ke(`tally`))}function V(){let e=L.settings.title.trim()||`فرز أصوات الانتخابات`,t=document.getElementById(`headerElectionTitle`);t&&(t.textContent=e);let n=document.getElementById(`navTallyCount`);n&&(n.textContent=L.ballots.length),[`setup`,`tally`,`results`].forEach(e=>{let t=document.getElementById(`stage-${e}`),n=document.getElementById(`nav-${e}`);t&&t.classList.toggle(`hidden`,L.stage!==e),n&&(n.className=L.stage===e?`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 bg-white text-civic-900 shadow-sm`:`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 text-slate-300 hover:bg-civic-700 hover:text-white`)}),L.stage===`setup`&&W(),L.stage===`tally`&&q(),L.stage===`results`&&Y(),Xn()}var Je=new Set([`title`,`eligibleVoters`,`hideResultsDuringTally`,`winnersCount`,`ballotChoicesMode`,`minChoices`,`maxChoices`,`exactChoices`,`quorumEnabled`,`quorumMinAttendees`,`minVotesType`,`minVotesValue`,`electionDurationMode`,`electionStartDate`,`electionEndDate`,`votingOpenTime`,`votingCloseTime`,`tallyDate`,`tallyStartTime`,`tallyEndAuto`,`tallyEndDate`,`tallyEndTime`,`boxMode`]);function Ye(){return L.ballots.length>0||!!L.tallyFinished||!!L.resultApproved||!!L.tallyPaused}function H(){return Ye()?(He||(He=!0,B(`لا يمكن تعديل ضوابط التصويت والفوز أو قائمة المرشحين بعد بدء عملية الفرز.`,`warning`)),!1):(He=!1,!0)}function Xe(e,t){if(!L.resultApproved){if(Je.has(e)&&Ye())W(),Xn();else{if(L.settings[e]=t,R(),e===`title`){let e=document.getElementById(`headerElectionTitle`);e&&(e.textContent=t.trim()||`فرز أصوات الانتخابات`)}K()}}}function Ze(e){H()?(L.settings.quorumEnabled=e,R(),document.getElementById(`quorumInputBox`).classList.toggle(`hidden`,!e)):(W(),Xn())}function Qe(e){let t=document.getElementById(`minVotesValueBox`),n=document.getElementById(`minVotesValueLabel`);t&&n&&(e===`none`?t.classList.add(`hidden`):(t.classList.remove(`hidden`),n.textContent=e===`fixed`?`الحد الأدنى لعدد الأصوات`:`النسبة المئوية المطلوبة (%)`))}function $e(e){H()?(L.settings.minVotesType=e,R(),Qe(e)):(W(),Xn())}function et(e){let t=document.getElementById(`electionEndDateBox`),n=document.getElementById(`electionStartDateLabel`);t&&n&&(e===`multi`?(t.classList.remove(`hidden`),n.textContent=`من تاريخ`):(t.classList.add(`hidden`),n.textContent=`تاريخ إجراء الانتخابات`))}function tt(e){H()?(L.settings.electionDurationMode=e,R(),et(e)):(W(),Xn())}function nt(e){let t=document.getElementById(`tallyEndManualBox`);t&&t.classList.toggle(`hidden`,e)}function rt(e){H()?(L.settings.tallyEndAuto=e,R(),nt(e)):(W(),Xn())}function it(e){H()?(L.settings.boxMode=e,e===`multiple`&&L.boxes.length===0&&(L.boxes=[{id:z(`box`),name:`صندوق 1`,capacity:0}],L.activeBoxId=L.boxes[0].id),R(),lt()):(W(),Xn())}function at(){if(!H())return;let e=document.getElementById(`newBoxNameInput`),t=document.getElementById(`newBoxCapacityInput`),n=e.value.trim()||`صندوق ${L.boxes.length+1}`,r=Math.max(0,parseInt(t.value,10)||0),i={id:z(`box`),name:n,capacity:r};L.boxes.push(i),L.activeBoxId||(L.activeBoxId=i.id),e.value=``,t.value=``,R(),P(`SETUP_CHANGE`,i.id,{action:`box_add`,name:n,capacity:r}),lt(),B(`تمت إضافة "${n}"`,`success`)}function ot(){if(!H())return;let e=Math.min(50,Math.max(1,parseInt(document.getElementById(`quickBoxCountInput`).value,10)||2)),t=Math.max(0,parseInt(document.getElementById(`quickBoxCapInput`).value,10)||0);L.boxes=[];for(let n=1;n<=e;n++)L.boxes.push({id:z(`box`),name:`صندوق ${n}`,capacity:t});L.activeBoxId=L.boxes[0].id,R(),P(`SETUP_CHANGE`,null,{action:`boxes_bulk_generate`,count:e,capacity:t}),lt(),B(`تم إنشاء ${e} صناديق بنجاح`,`success`)}function st(e){H()&&(L.boxes.length<=1?B(`يجب وجود صندوق واحد على الأقل.`,`warning`):(L.boxes=L.boxes.filter(t=>t.id!==e),L.activeBoxId===e&&(L.activeBoxId=L.boxes[0].id),R(),lt()))}function ct(e,t){if(!H())return;let n=e+t;if(n<0||n>=L.boxes.length)return;let r=L.boxes[e];L.boxes[e]=L.boxes[n],L.boxes[n]=r,R(),lt()}function lt(){let e=document.getElementById(`multipleBoxesPanel`),t=document.getElementById(`boxesListContainer`);document.querySelectorAll(`input[name="boxMode"]`).forEach(e=>{e.checked=e.value===L.settings.boxMode}),L.settings.boxMode===`multiple`?(e.classList.remove(`hidden`),t.innerHTML=L.boxes.map((e,t)=>`
        <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-6 h-6 rounded-lg bg-civic-900 text-white text-xs font-black flex items-center justify-center shrink-0">${t+1}</span>
            <span class="text-xs sm:text-sm font-extrabold text-slate-900 truncate">${a(e.name)}</span>
            <span class="text-[11px] text-slate-500 font-semibold">${e.capacity>0?`(${e.capacity} ورقة)`:`(عدد مفتوح)`}</span>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" data-ev="click" data-fn="moveBox" data-arg="${t}" data-arg2="-1" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أعلى">↑</button>
            <button type="button" data-ev="click" data-fn="moveBox" data-arg="${t}" data-arg2="1" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أسفل">↓</button>
            <button type="button" data-ev="click" data-fn="removeBox" data-arg="${a(e.id)}" class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" title="حذف" aria-label="حذف الصندوق">✕</button>
          </div>
        </div>
      `).join(``),K()):e.classList.add(`hidden`)}var ut=`export`;function dt(e){ut=e===`import`?`import`:`export`;let t=document.getElementById(`keyBackupModal`),n=document.getElementById(`keyBackupModalTitle`),r=document.getElementById(`keyBackupModalDesc`),i=document.getElementById(`keyBackupFileWrap`),a=document.getElementById(`keyBackupFileInput`),o=document.getElementById(`keyBackupPassphraseInput`),s=document.getElementById(`keyBackupSubmitBtn`);t&&n&&r&&s&&(a&&(a.value=``),o&&(o.value=``),ut===`export`?(n.textContent=`🔐 تصدير نسخة احتياطية مشفّرة للمفتاح`,r.textContent=`يتم تغليف المفتاح الخاص للجهاز بكلمة مرور (PBKDF2 + AES-256-GCM) دون كشفه كنص صريح، لحفظه واستعادته عند مسح بيانات المتصفح.`,i&&i.classList.add(`hidden`),s.textContent=`🔐 تنزيل النسخة المشفّرة`):(n.textContent=`🗝️ استعادة مفتاح التوقيع المشفّر`,r.textContent=`اختر ملف النسخة المشفّرة للمفتاح وأدخل كلمة المرور لاستعادة مفتاح التوقيع إلى IndexedDB.`,i&&i.classList.remove(`hidden`),s.textContent=`🗝️ فك التشفير والاستعادة`),t.classList.remove(`hidden`),o&&setTimeout(()=>o.focus(),50))}function ft(){let e=document.getElementById(`keyBackupModal`);e&&e.classList.add(`hidden`)}async function pt(){let e=document.getElementById(`keyBackupPassphraseInput`),n=document.getElementById(`keyBackupFileInput`),r=e?e.value:``;if(!r||r.length<8)B(`كلمة المرور يجب أن تكون 8 أحرف على الأقل.`,`warning`),e&&e.focus();else try{if(ut===`export`){let e=await oe();if(!e){B(`مفتاح التوقيع غير متاح على هذا المتصفح.`,`error`);return}let t=await ie({privateKey:e.privateKey,publicKeyJwk:e.publicKeyJwk,deviceId:j,passphrase:r}),n=new Blob([JSON.stringify(t,null,2)],{type:`application/json;charset=utf-8`}),i=URL.createObjectURL(n),a=document.createElement(`a`);a.href=i,a.download=Ie(`key_backup`,`json`,j.slice(0,8)),document.body.appendChild(a),a.click(),document.body.removeChild(a),URL.revokeObjectURL(i),ft(),B(`تم تصدير النسخة الاحتياطية المشفّرة للمفتاح بنجاح.`,`success`)}else{let e=n&&n.files&&n.files[0];if(!e){B(`يرجى اختيار ملف النسخة المشفّرة للمفتاح.`,`warning`);return}if(e.size>52428800){B(`حجم الملف يتجاوز الحد الأقصى المسموح به.`,`error`);return}let i=w(await e.text());if(!i.ok){B(i.error||`ملف JSON غير صالح.`,`error`);return}let a=await t({backupObj:i.value,passphrase:r});Ne=!1,Me=!1,await P(`KEY_RESTORED`,null,{thumbprint:a.thumbprint,deviceId:j}),ft(),B(`تمت استعادة مفتاح التوقيع المشفّر إلى IndexedDB بنجاح.`,`success`)}}catch(e){B(e&&e.message?e.message:`فشلت عملية النسخ الاحتياطي للمفتاح.`,`error`)}}async function mt(){try{let e=await oe();if(!e||!e.publicKeyJwk){B(`تعذر توليد أو الوصول إلى مفتاح التوقيع الرقمي على هذا المتصفح.`,`error`);return}let t=await f({deviceId:j,label:L.settings.title||`جهاز فرز`,publicKeyJwk:e.publicKeyJwk}),n=new Blob([JSON.stringify(t,null,2)],{type:`application/json;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=Ie(`device_enrollment`,`json`,j.slice(0,8)),document.body.appendChild(i),i.click(),document.body.removeChild(i),URL.revokeObjectURL(r),await x(),Ne=!1,B(`تم تصدير ملف تعريف الجهاز والمفتاح العام بنجاح.`,`success`)}catch(e){B(e&&e.message?e.message:`فشل تصدير ملف تعريف الجهاز.`,`error`)}}async function ht(e){if(!H()){e&&(e.value=``);return}let t=Array.from(e&&e.files||[]);if(t.length===0)return;Array.isArray(L.settings.deviceKeyRegistry)||(L.settings.deviceKeyRegistry=[]);let n=0;for(let e of t)try{let t=JSON.parse(await e.text());if(!t||typeof t!=`object`||typeof t.deviceId!=`string`||!t.publicKeyJwk||typeof t.publicKeyJwk!=`object`){B(`الملف "${e.name}" ليس ملف تعريف جهاز صالحاً.`,`error`);continue}let r=t.deviceId.trim(),i=await v(t.publicKeyJwk);if(!i){B(`تعذر حساب بصمة المفتاح في "${e.name}".`,`error`);continue}if(t.thumbprint&&t.thumbprint!==i){B(`بصمة المفتاح في "${e.name}" غير متطابقة.`,`error`);continue}let a=L.settings.deviceKeyRegistry.findIndex(e=>e.deviceId===r),o={deviceId:r,label:typeof t.label==`string`?t.label.trim():``,thumbprint:i,publicKeyJwk:t.publicKeyJwk,enrolledAt:new Date().toISOString()};a>=0?L.settings.deviceKeyRegistry[a]=o:L.settings.deviceKeyRegistry.push(o),n++}catch{B(`تعذر قراءة ملف تعريف الجهاز "${e.name}".`,`error`)}e&&(e.value=``),n>0&&(R(),_t(),B(`تم تسجيل ${n} جهاز في سجل المفاتيح الموثوقة.`,`success`))}function gt(e){H()&&Array.isArray(L.settings.deviceKeyRegistry)&&(L.settings.deviceKeyRegistry=L.settings.deviceKeyRegistry.filter(t=>t.deviceId!==e),R(),_t())}function _t(){let e=document.getElementById(`deviceRegistryListContainer`),t=document.getElementById(`deviceRegistryCountBadge`),n=Array.isArray(L.settings?.deviceKeyRegistry)?L.settings.deviceKeyRegistry:[];t&&(t.textContent=`${n.length} جهاز`),e&&(e.innerHTML=n.length===0?`<p class="text-[11px] text-slate-500">لم يُسجّل أي جهاز موثوق بعد (اختياري للفرز على جهاز واحد، وإلزامي للدمج).</p>`:n.map(e=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <div class="min-w-0">
            <span class="font-extrabold text-slate-900">${a(e.deviceId.slice(0,12))}</span>
            <span class="text-[11px] text-slate-600 mr-1.5 font-mono" dir="ltr">${a(e.thumbprint.slice(0,14))}…</span>
          </div>
          <button type="button" data-ev="click" data-fn="removeEnrolledDevice" data-arg="${a(e.deviceId)}" class="p-1 rounded-lg hover:bg-rose-100 text-rose-700 font-bold text-xs" aria-label="إزالة الجهاز الموثوق">✕</button>
        </div>
      `).join(``))}function vt(e){if(!e)return``;let t=[];return e.listName&&t.push(`<span class="px-1.5 py-0.5 rounded bg-civic-50 text-civic-900 border border-civic-200 text-[10px] font-extrabold">📜 ${a(e.listName)}</span>`),e.seatName&&t.push(`<span class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-900 border border-emerald-200 text-[10px] font-extrabold">🏛️ ${a(e.seatName)}</span>`),e.quotaName&&t.push(`<span class="px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 text-[10px] font-extrabold">⚖️ ${a(e.quotaName)}</span>`),t.length>0?`<div class="flex flex-wrap items-center gap-1 mt-1">${t.join(``)}</div>`:``}function yt(e){if(!e)return``;let t=[];return e.listName&&t.push(`القائمة: ${e.listName}`),e.seatName&&t.push(`المقعد: ${e.seatName}`),e.quotaName&&t.push(`الكوتا: ${e.quotaName}`),t.join(` • `)}function bt(e){if(e.preventDefault(),!H())return;let t=document.getElementById(`candidateNameInput`),n=document.getElementById(`candidateSymbolInput`),r=document.getElementById(`candidateListSelect`),i=document.getElementById(`candidateSeatSelect`),a=document.getElementById(`candidateQuotaSelect`),o=t.value.trim(),s=n.value.trim(),c=r?r.value.trim():``,l=i?i.value.trim():``,u=a?a.value.trim():``;o?(L.candidates.push({id:z(`cand`),name:o,symbol:s,...c?{listName:c}:{},...l?{seatName:l}:{},...u?{quotaName:u}:{}}),t.value=``,n.value=``,r&&(r.value=``),i&&(i.value=``),a&&(a.value=``),R(),P(`SETUP_CHANGE`,null,{action:`candidate_add`,name:o,symbol:s,listName:c,seatName:l,quotaName:u}),Mt(),U(),Ue(620,.07)):B(`يرجى إدخال اسم المرشح أولاً.`,`warning`)}function xt(){H()&&(document.getElementById(`bulkCandidatesTextarea`).value=``,document.getElementById(`bulkModal`).classList.remove(`hidden`))}function St(){document.getElementById(`bulkModal`).classList.add(`hidden`)}function Ct(){if(!H())return;let e=document.getElementById(`bulkCandidatesTextarea`).value.split(`
`).map(e=>e.trim()).filter(Boolean);e.length===0?B(`يرجى كتابة اسم مرشح واحد على الأقل.`,`warning`):(e.forEach(e=>{let t=e.split(/\s*[-–—|]\s*/),n=t[0].trim(),r=t[1]?t[1].trim():``;n&&L.candidates.push({id:z(`cand`),name:n,symbol:r})}),R(),St(),Mt(),U(),B(`تمت إضافة ${e.length} مرشح بنجاح`,`success`))}async function wt(){B(`البيانات التجريبية معطّلة في نسخة الإنتاج.`,`warning`)}function Tt(){L.candidates&&L.candidates.length>0||L.ballots&&L.ballots.length>0?Z(`اختبار التطبيق ببيانات تجريبية`,`سيتم استبدال البيانات الحالية ببيانات استرشادية لاختبار كافة متغيرات التطبيق (8 مرشحين بقوائم ومقاعد وكوتا، 4 صناديق، وحوالي 800 صوت) والانتقال مباشرة إلى صفحة النتيجة. هل تريد المتابعة؟`,()=>{Et()}):Et()}async function Et(){let e=F(),t=I(),n=[{id:`box_1`,name:`صندوق 1 (اللجنة الفرعية 1)`,capacity:200},{id:`box_2`,name:`صندوق 2 (اللجنة الفرعية 2)`,capacity:200},{id:`box_3`,name:`صندوق 3 (اللجنة الفرعية 3)`,capacity:200},{id:`box_4`,name:`صندوق 4 (اللجنة الفرعية 4)`,capacity:200}],r=[{id:z(`cand`),name:`أحمد محمود الشناوي`,symbol:`101`,listName:`قائمة الأمل`,seatName:`أمين الصندوق`,quotaName:`عامة`},{id:z(`cand`),name:`سارة حسن المنصوري`,symbol:`102`,listName:`قائمة الأمل`,seatName:`عضو فوق السن`,quotaName:`سيدات`},{id:z(`cand`),name:`خالد إبراهيم نصار`,symbol:`103`,listName:`قائمة الأمل`,seatName:`عضو تحت السن`,quotaName:`شباب`},{id:z(`cand`),name:`منى عبد الرحمن فؤاد`,symbol:`201`,listName:`قائمة المستقبل`,seatName:`عضو فوق السن`,quotaName:`سيدات`},{id:z(`cand`),name:`طارق عادل السعيد`,symbol:`202`,listName:`قائمة المستقبل`,seatName:`عضو فوق السن`,quotaName:`عامة`},{id:z(`cand`),name:`عمر فاروق البنا`,symbol:`203`,listName:`قائمة المستقبل`,seatName:`أمين الصندوق`,quotaName:`عامة`},{id:z(`cand`),name:`ندى كريم الجوهري`,symbol:`301`,listName:`مستقلون`,seatName:`عضو تحت السن`,quotaName:`شباب`},{id:z(`cand`),name:`ريم مصطفى الزيني`,symbol:`302`,listName:`مستقلون`,seatName:`عضو فوق السن`,quotaName:`سيدات`}],i=[.22,.19,.12,.15,.11,.1,.06,.05],a=424242,o=()=>(a=a*1664525+0x3c6ef35f>>>0,a/4294967296),s=e=>{let t=new Set,n=0;for(;t.size<e&&n<40;){n++;let e=o(),a=0;for(let n=0;n<r.length;n++)if(a+=i[n],e<=a){t.add(r[n].id);break}}return Array.from(t)},c=[],l=[],u=li();u&&await b(l,{deviceId:j,boxId:null,type:`LEGAL_CONSENT_ACCEPTED`,payload:u});let d=Date.now()-1215e3,f=0;for(let e of n)for(let t=0;t<200;t++){let t=new Date(d+f*1500).toISOString();f++;let n=o(),r=`valid`,i=[],a=``;if(n<.055)r=`blank`;else if(n<.1)r=`invalid`,i=s(5),a=`عدد المختارين (5) تجاوز الحد الأقصى المسموح به (4) لاعتبار الصوت صحيحاً`;else{r=`valid`;let e=o();i=s(e<.25?1:e<.65?2:3)}let u=z(`bal`);c.push({id:u,type:r,candidateIds:i,...a?{invalidReason:a}:{},boxId:e.id,timestamp:t}),await b(l,{deviceId:j,boxId:e.id,type:`BALLOT_ADD`,payload:r===`invalid`?{ballotId:u,ballotType:`invalid`,candidateIds:i,invalidReason:a}:{ballotId:u,ballotType:r,candidateIds:i},ts:t})}await b(l,{deviceId:j,boxId:null,type:`TALLY_FINISH`,payload:{tallyEndDate:e,tallyEndTime:t}});let p=Le();L={...p,stage:`results`,soundEnabled:L.soundEnabled,legalConsent:u||null,settings:{...p.settings,title:`انتخابات مجلس إدارة الجمعية العمومية 2026`,eligibleVoters:1200,winnersCount:4,ballotChoicesMode:`range`,minChoices:1,maxChoices:4,quorumEnabled:!0,quorumMinAttendees:500,minVotesType:`fixed`,minVotesValue:50,electionDurationMode:`single`,electionStartDate:e,votingOpenTime:`09:00`,votingCloseTime:`17:00`,tallyStartDate:(()=>{let e=new Date(d);return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`})(),tallyStartTime:(()=>{let e=new Date(d);return`${String(e.getHours()).padStart(2,`0`)}:${String(e.getMinutes()).padStart(2,`0`)}`})(),tallyEndDate:e,tallyEndTime:t,resultsTallyEndMode:`now`,approvalMode:`now`,boxMode:`multiple`,seatRules:[{id:z(`seat`),name:`أمين الصندوق`,targetMode:`count`,targetValue:1,min:1,max:1},{id:z(`seat`),name:`عضو فوق السن`,targetMode:`count`,targetValue:2,min:1,max:3},{id:z(`seat`),name:`عضو تحت السن`,targetMode:`count`,targetValue:1,min:1,max:2}],listRules:[{id:z(`lst`),name:`قائمة الأمل`,targetMode:`percent`,targetValue:50,min:null,max:null},{id:z(`lst`),name:`قائمة المستقبل`,targetMode:`percent`,targetValue:25,min:null,max:null},{id:z(`lst`),name:`مستقلون`,targetMode:`count`,targetValue:1,min:null,max:null}],quotaRules:[{id:z(`qta`),name:`سيدات`,targetMode:`count`,targetValue:1,min:1,max:null},{id:z(`qta`),name:`شباب`,targetMode:`count`,targetValue:1,min:1,max:null},{id:z(`qta`),name:`عامة`,targetMode:`count`,targetValue:2,min:null,max:null}],committeeDecisionType:`اعتماد النتيجة وإعلانها`,committeeDecision:`تمت مراجعة جميع الصناديق الأربعة والتحقق من اكتمال النصاب القانوني.`},boxes:n,activeBoxId:n[n.length-1].id,candidates:r,committeeMembers:[{id:z(`cm`),name:`د. طارق عبد الله المنياوي`,role:`رئيس لجنة الفرز`},{id:z(`cm`),name:`أ. ندى سمير حسين`,role:`أمين السر`},{id:z(`cm`),name:`م. عمر فاروق السيد`,role:`عضو لجنة الفرز`}],observers:[{id:z(`obs`),role:`مراقب / جهة إشرافية`,name:`مراقب اللجنة العليا`,candidateId:``,note:`ممثل الجهة المشرفة`},{id:z(`obs`),role:`ممثل مرشح / وكيل`,name:`وكيل قائمة الأمل`,candidateId:r[0].id,note:`عن المرشح: ${r[0].name}`},{id:z(`obs`),role:`مرشح حاضر بنفسه`,name:r[3].name,candidateId:r[3].id,note:r[3].symbol}],ballots:c,events:l,statusOverrides:{},tallyPaused:!1,pauseLogs:[{id:z(`pause`),reason:`استراحة اللجنة ومراجعة محضر الصندوق الثاني`,pausedDate:e,pausedAt:`18:10`,pausedIso:new Date(d+6e5).toISOString(),resumedDate:e,resumedAt:`18:25`,resumedIso:new Date(d+607500).toISOString()}],tallyFinished:!0,tallyFinishedIso:new Date().toISOString(),resultApproved:!1,approvedIso:``,workflowLogs:[{id:z(`wf`),action:`finish`,label:`🏁 إنهاء عملية الفرز (نتيجة أولية)`,reason:`تعبئة بيانات استرشادية (${c.length} صوت على ${n.length} صناديق)`,date:e,time:t,iso:new Date().toISOString()}]},N.clear(),Ve(),V(),window.scrollTo({top:0,behavior:`smooth`}),B(`تمت تعبئة البيانات الاسترشادية (${r.length} مرشحين، ${c.length} ورقة على ${n.length} صناديق) والانتقال للنتيجة.`,`success`)}function Dt(e){if(!H())return;let t=L.candidates.find(t=>t.id===e);if(!t)return;Jt(),document.getElementById(`editCandidateIdInput`).value=t.id,document.getElementById(`editCandidateNameInput`).value=t.name,document.getElementById(`editCandidateSymbolInput`).value=t.symbol||``;let n=document.getElementById(`editCandidateListSelect`),r=document.getElementById(`editCandidateSeatSelect`),i=document.getElementById(`editCandidateQuotaSelect`);n&&(n.value=t.listName||``),r&&(r.value=t.seatName||``),i&&(i.value=t.quotaName||``),document.getElementById(`editModal`).classList.remove(`hidden`)}function Ot(){document.getElementById(`editModal`).classList.add(`hidden`)}function kt(){if(!H())return;let e=document.getElementById(`editCandidateIdInput`).value,t=document.getElementById(`editCandidateNameInput`).value.trim(),n=document.getElementById(`editCandidateSymbolInput`).value.trim(),r=(document.getElementById(`editCandidateListSelect`)?.value||``).trim(),i=(document.getElementById(`editCandidateSeatSelect`)?.value||``).trim(),a=(document.getElementById(`editCandidateQuotaSelect`)?.value||``).trim();if(!t){B(`اسم المرشح لا يمكن أن يكون فارغاً.`,`warning`);return}let o=L.candidates.find(t=>t.id===e);o&&(o.name=t,o.symbol=n,r?o.listName=r:delete o.listName,i?o.seatName=i:delete o.seatName,a?o.quotaName=a:delete o.quotaName,R(),P(`SETUP_CHANGE`,null,{action:`candidate_edit`,candidateId:e,name:t,symbol:n,listName:r,seatName:i,quotaName:a}),Mt(),U(),B(`تم تحديث بيانات المرشح`,`success`)),Ot()}function At(e,t){if(!H())return;let n=e+t;if(n<0||n>=L.candidates.length)return;let r=L.candidates[e];L.candidates[e]=L.candidates[n],L.candidates[n]=r,R(),Mt(),U()}function jt(e){H()&&(L.ballots.some(t=>Array.isArray(t.candidateIds)&&t.candidateIds.includes(e))?B(`لا يمكن حذف مرشح تم تسجيل أصوات له بالفعل.`,`error`):(L.candidates=L.candidates.filter(t=>t.id!==e),N.delete(e),R(),P(`SETUP_CHANGE`,null,{action:`candidate_remove`,candidateId:e}),Mt(),U()))}function Mt(){let e=document.getElementById(`candidatesCountBadge`),t=document.getElementById(`candidatesListContainer`);e&&(e.textContent=L.candidates.length),t&&(L.candidates.length===0?(t.innerHTML=`
          <div class="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs sm:text-sm text-slate-500">
            لم يتم إضافة أي مرشحين بعد. أضف أسماء المرشحين أعلاه.
          </div>`,K()):(t.innerHTML=L.candidates.map((e,t)=>`
        <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-7 h-7 rounded-lg bg-civic-900 text-white text-xs font-black flex items-center justify-center shrink-0">${t+1}</span>
            <div class="min-w-0">
              <p class="text-xs sm:text-sm font-extrabold text-slate-900 truncate">${a(e.name)}</p>
              ${e.symbol?`<span class="text-[11px] text-slate-500 font-semibold">${a(e.symbol)}</span>`:``}
              ${vt(e)}
            </div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" data-ev="click" data-fn="moveCandidate" data-arg="${t}" data-arg2="-1" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أعلى">↑</button>
            <button type="button" data-ev="click" data-fn="moveCandidate" data-arg="${t}" data-arg2="1" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أسفل">↓</button>
            <button type="button" data-ev="click" data-fn="openEditModal" data-arg="${a(e.id)}" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="تعديل" aria-label="تعديل المرشح">✏️</button>
            <button type="button" data-ev="click" data-fn="removeCandidate" data-arg="${a(e.id)}" class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" title="حذف" aria-label="حذف المرشح">✕</button>
          </div>
        </div>
      `).join(``),K()))}function Nt(e){e.preventDefault();let t=document.getElementById(`committeeNameInput`),n=document.getElementById(`committeeRoleSelect`),r=t.value.trim();r?(L.committeeMembers.push({id:z(`comm`),name:r,role:n.value}),t.value=``,R(),Ft()):B(`يرجى إدخال اسم عضو اللجنة.`,`warning`)}function Pt(e){L.committeeMembers=L.committeeMembers.filter(t=>t.id!==e),R(),Ft()}function Ft(){let e=document.getElementById(`committeeListContainer`);e&&(L.committeeMembers.length===0?(e.innerHTML=`<p class="text-xs text-slate-400">لم يتم إضافة أعضاء لجنة الفرز بعد.</p>`,K()):(e.innerHTML=L.committeeMembers.map(e=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
          <div class="min-w-0">
            <span class="text-xs sm:text-sm font-extrabold text-slate-900">${a(e.name)}</span>
            <span class="mr-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-civic-100 text-civic-900">${a(e.role)}</span>
          </div>
          <button type="button" data-ev="click" data-fn="removeCommitteeMember" data-arg="${a(e.id)}" class="p-1 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" aria-label="حذف عضو اللجنة">✕</button>
        </div>
      `).join(``),K()))}function It(){let e=document.getElementById(`observerRoleSelect`).value,t=document.getElementById(`observerNameTextInput`),n=document.getElementById(`observerCandidateSelect`),r=document.getElementById(`observerNoteInput`),i=document.getElementById(`observerRepCandidateSelect`);e===`مرشح حاضر بنفسه`?(t.classList.add(`hidden`),n.classList.remove(`hidden`),i&&i.classList.add(`hidden`),r.classList.remove(`hidden`),U(),r.placeholder=`الرمز / الرقم الانتخابي للمرشح...`):e===`ممثل مرشح / وكيل`?(n.classList.add(`hidden`),t.classList.remove(`hidden`),t.placeholder=`اسم ممثل المرشح / الوكيل...`,r.classList.add(`hidden`),i&&i.classList.remove(`hidden`),U()):(n.classList.add(`hidden`),t.classList.remove(`hidden`),t.placeholder=`اسم الحاضر...`,i&&i.classList.add(`hidden`),r.classList.remove(`hidden`),r.placeholder=`الجهة الإشرافية / الصفة...`)}function U(){let e=document.getElementById(`observerCandidateSelect`),t=document.getElementById(`observerRepCandidateSelect`);if(e){let t=new Set(L.observers.filter(e=>e.role===`مرشح حاضر بنفسه`&&e.candidateId).map(e=>e.candidateId)),n=e.value;e.innerHTML=`<option value="">-- اختر المرشح من القائمة --</option>`+L.candidates.map((e,n)=>{let r=t.has(e.id),i=`${n+1}. ${e.name}${e.symbol?` — ${e.symbol}`:``}${r?` [مسجل مسبقاً]`:``}`;return`<option value="${e.id}" ${r?`disabled`:``}>${a(i)}</option>`}).join(``),n&&!t.has(n)&&(e.value=n)}if(t){let e=t.value;t.innerHTML=`<option value="">-- اختر المرشح المُوكِّل (الرقم / الاسم / الرمز) --</option>`+L.candidates.map((e,t)=>{let n=`#${t+1} — ${e.name}${e.symbol?` (الرمز/الرقم: ${e.symbol})`:``}`;return`<option value="${e.id}">${a(n)}</option>`}).join(``),e&&L.candidates.some(t=>t.id===e)&&(t.value=e)}}function Lt(){let e=document.getElementById(`observerCandidateSelect`).value,t=document.getElementById(`observerNoteInput`),n=L.candidates.find(t=>t.id===e);n&&n.symbol&&(t.value=n.symbol)}function Rt(e){e.preventDefault();let t=document.getElementById(`observerRoleSelect`).value,n=document.getElementById(`observerNoteInput`),r=n.value.trim(),i=``,a=``;if(t===`مرشح حاضر بنفسه`){let e=document.getElementById(`observerCandidateSelect`);a=e.value;let t=L.candidates.find(e=>e.id===a);if(!t){B(`يرجى اختيار المرشح من القائمة.`,`warning`);return}i=t.name,e.value=``}else if(t===`ممثل مرشح / وكيل`){let e=document.getElementById(`observerNameTextInput`),t=document.getElementById(`observerRepCandidateSelect`);if(i=e.value.trim(),!i){B(`يرجى إدخال اسم ممثل المرشح / الوكيل.`,`warning`);return}if(L.candidates.length===0){B(`يرجى إضافة المرشحين أولاً لتحديد المرشح المُوكِّل.`,`warning`);return}a=t?t.value:``;let n=L.candidates.findIndex(e=>e.id===a),o=n>=0?L.candidates[n]:null;if(!o){B(`يرجى اختيار المرشح المُوكِّل من القائمة.`,`warning`);return}r=`عن المرشح: #${n+1} ${o.name}${o.symbol?` (${o.symbol})`:``}`,e.value=``,t&&(t.value=``)}else{let e=document.getElementById(`observerNameTextInput`);if(i=e.value.trim(),!i){B(`يرجى إدخال اسم الحاضر.`,`warning`);return}e.value=``}L.observers.push({id:z(`obs`),role:t,name:i,candidateId:a,note:r}),n.value=``,R(),Bt(),U()}function zt(e){L.observers=L.observers.filter(t=>t.id!==e),R(),Bt(),U()}function Bt(){let e=document.getElementById(`observersListContainer`);e&&(L.observers.length===0?e.innerHTML=`<p class="text-xs text-slate-400">لم يتم تسجيل حضور مراقبين أو مرشحين بعد.</p>`:(e.innerHTML=L.observers.map(e=>`
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
          <div class="min-w-0">
            <span class="text-xs sm:text-sm font-extrabold text-slate-900">${a(e.name)}</span>
            <span class="mr-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">${a(e.role)}</span>
            ${e.note?`<span class="block text-[11px] text-slate-500 mt-0.5">${a(e.note)}</span>`:``}
          </div>
          <button type="button" data-ev="click" data-fn="removeObserver" data-arg="${a(e.id)}" class="p-1 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" aria-label="حذف الحاضر">✕</button>
        </div>
      `).join(``),K()))}function Vt(e){if(!H()){W(),Xn();return}L.settings.ballotChoicesMode=e===`exact`?`exact`:`range`,R();let t=document.getElementById(`ballotChoicesRangeBox`),n=document.getElementById(`ballotChoicesExactBox`);t&&t.classList.toggle(`hidden`,L.settings.ballotChoicesMode===`exact`),n&&n.classList.toggle(`hidden`,L.settings.ballotChoicesMode!==`exact`)}function W(){let e=L.settings;document.getElementById(`electionTitleInput`).value=e.title||``,document.getElementById(`eligibleVotersInput`).value=e.eligibleVoters||``,document.getElementById(`winnersCountInput`).value=e.winnersCount||1;let t=e.ballotChoicesMode===`exact`?`exact`:`range`,n=document.getElementById(`ballotChoicesModeSelect`);n&&(n.value=t);let r=document.getElementById(`minChoicesInput`);r&&(r.value=e.minChoices??1),document.getElementById(`maxChoicesInput`).value=e.maxChoices??1;let i=document.getElementById(`exactChoicesInput`);i&&(i.value=e.exactChoices??1);let a=document.getElementById(`ballotChoicesRangeBox`),o=document.getElementById(`ballotChoicesExactBox`);a&&a.classList.toggle(`hidden`,t===`exact`),o&&o.classList.toggle(`hidden`,t!==`exact`),document.getElementById(`hideResultsCheckbox`).checked=!!e.hideResultsDuringTally,document.getElementById(`quorumEnabledCheckbox`).checked=!!e.quorumEnabled,document.getElementById(`quorumMinInput`).value=e.quorumMinAttendees||50,document.getElementById(`quorumInputBox`).classList.toggle(`hidden`,!e.quorumEnabled),document.getElementById(`minVotesTypeSelect`).value=e.minVotesType||`none`,document.getElementById(`minVotesValueInput`).value=e.minVotesValue||``,Qe(e.minVotesType||`none`),document.querySelectorAll(`input[name="electionDurationMode"]`).forEach(t=>{t.checked=t.value===(e.electionDurationMode||`single`)}),document.getElementById(`electionStartDateInput`).value=e.electionStartDate||F(),document.getElementById(`electionEndDateInput`).value=e.electionEndDate||e.electionStartDate||F(),document.getElementById(`votingOpenTimeInput`).value=e.votingOpenTime||``,document.getElementById(`votingCloseTimeInput`).value=e.votingCloseTime||``,et(e.electionDurationMode||`single`),document.getElementById(`tallyDateInput`).value=e.tallyDate||F(),document.getElementById(`tallyStartTimeInput`).value=e.tallyStartTime||I(),document.getElementById(`tallyEndAutoCheckbox`).checked=e.tallyEndAuto!==!1,document.getElementById(`tallyEndDateInput`).value=e.tallyEndDate||F(),document.getElementById(`tallyEndTimeInput`).value=e.tallyEndTime||``,nt(e.tallyEndAuto!==!1),lt(),_t(),Yt(),Mt(),Ft(),Bt(),It(),en()}function Ht(e){return e===`seat`?`seatRules`:e===`list`?`listRules`:`quotaRules`}function Ut(e){if(!H())return;let t=e===`seat`?`seatRule`:e===`list`?`listRule`:`quotaRule`,n=document.getElementById(`${t}NameInput`),r=document.getElementById(`${t}ModeSelect`),i=document.getElementById(`${t}TargetInput`),a=document.getElementById(`${t}MinInput`),o=document.getElementById(`${t}MaxInput`),s=(n?.value||``).trim();if(!s){B(`يرجى إدخال الاسم أولاً.`,`warning`),n&&n.focus();return}let c=Ht(e);if(Array.isArray(L.settings[c])||(L.settings[c]=[]),L.settings[c].some(e=>e.name===s)){B(`البند "${s}" مضاف بالفعل.`,`warning`);return}let l=r?.value===`percent`?`percent`:`count`,u=(i?.value||``).trim(),d=(a?.value||``).trim(),f=(o?.value||``).trim(),p={id:z(e),name:s,targetMode:l,targetValue:u===``?null:Math.max(0,Number(u)||0),min:d===``?null:Math.max(0,Number(d)||0),max:f===``?null:Math.max(0,Number(f)||0)};p.min!==null&&p.max!==null&&p.min>p.max?B(`الحد الأدنى لا يمكن أن يتجاوز الحد الأعلى.`,`error`):(L.settings[c].push(p),n&&(n.value=``),i&&(i.value=``),a&&(a.value=``),o&&(o.value=``),R(),P(`SETUP_CHANGE`,null,{action:`${e}_rule_add`,name:s,targetMode:l,targetValue:p.targetValue,min:p.min,max:p.max}),Yt(),B(`تمت إضافة "${s}" بنجاح.`,`success`))}function Wt(e){H()&&(L.settings.seatRules=(L.settings.seatRules||[]).filter(t=>t.id!==e),R(),P(`SETUP_CHANGE`,null,{action:`seat_rule_remove`,id:e}),Yt())}function Gt(e){H()&&(L.settings.listRules=(L.settings.listRules||[]).filter(t=>t.id!==e),R(),P(`SETUP_CHANGE`,null,{action:`list_rule_remove`,id:e}),Yt())}function Kt(e){H()&&(L.settings.quotaRules=(L.settings.quotaRules||[]).filter(t=>t.id!==e),R(),P(`SETUP_CHANGE`,null,{action:`quota_rule_remove`,id:e}),Yt())}function qt(e){let t=e.targetMode===`percent`?`%`:` مقعد/ناجح`,n=[];return e.targetValue!==null&&e.targetValue!==void 0&&n.push(`المطلوب: ${e.targetValue}${t}`),e.min!==null&&e.min!==void 0&&n.push(`أدنى: ${e.min}${e.targetMode===`percent`?`%`:``}`),e.max!==null&&e.max!==void 0&&n.push(`أعلى: ${e.max}${e.targetMode===`percent`?`%`:``}`),n.length>0?n.join(` • `):`تصنيف بدون حد عددي`}function Jt(){let e=L.settings||{},t=Array.isArray(e.seatRules)?e.seatRules:[],n=Array.isArray(e.listRules)?e.listRules:[],r=Array.isArray(e.quotaRules)?e.quotaRules:[],i=(e,t,n,r)=>{let i=document.getElementById(e),o=document.getElementById(t);if(i&&i.classList.toggle(`hidden`,n.length===0),o){let e=o.value;o.innerHTML=[`<option value="">${r}</option>`,...n.map(e=>`<option value="${a(e.name)}">${a(e.name)}</option>`)].join(``),o.value=n.some(t=>t.name===e)?e:``}};i(`candidateSeatWrap`,`candidateSeatSelect`,t,`بدون تحديد`),i(`candidateListWrap`,`candidateListSelect`,n,`فردي (بدون قائمة)`),i(`candidateQuotaWrap`,`candidateQuotaSelect`,r,`عامة (بدون كوتا محددة)`),i(`editCandidateSeatWrap`,`editCandidateSeatSelect`,t,`بدون تحديد`),i(`editCandidateListWrap`,`editCandidateListSelect`,n,`فردي (بدون قائمة)`),i(`editCandidateQuotaWrap`,`editCandidateQuotaSelect`,r,`عامة (بدون كوتا محددة)`)}function Yt(){let e=L.settings||{},t=(e,t,n)=>{let r=document.getElementById(e);r&&(r.innerHTML=(Array.isArray(t)?t:[]).map(e=>`
          <div class="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs">
            <div>
              <strong class="text-civic-900">${a(e.name)}</strong>
              <span class="text-slate-600 mr-1.5">(${a(qt(e))})</span>
            </div>
            <button type="button" data-ev="click" data-fn="${n}" data-arg="${a(e.id)}" class="px-2 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold" aria-label="حذف">✕</button>
          </div>
        `).join(``))};t(`seatRulesListContainer`,e.seatRules,`removeSeatRule`),t(`listRulesListContainer`,e.listRules,`removeListRule`),t(`quotaRulesListContainer`,e.quotaRules,`removeQuotaRule`),Jt(),K()}var G=[{id:`rules`,cardId:`votingRulesCard`},{id:`schedule`,cardId:`scheduleCard`},{id:`boxes`,cardId:`boxesCard`},{id:`taxonomy`,cardId:`taxonomyCard`},{id:`candidates`,cardId:`candidatesCard`},{id:`committee`,cardId:`committeeCard`}],Xt=`rules`;function Zt(e){G.some(t=>t.id===e)&&(Xt=e,en())}function Qt(){let e=G.findIndex(e=>e.id===Xt);e>=0&&e<G.length-1&&(Xt=G[e+1].id,en())}function $t(){let e=G.findIndex(e=>e.id===Xt);e>0&&(Xt=G[e-1].id,en())}function K(){let e=L.settings,t=document.getElementById(`setupSummaryRules`);t&&(t.textContent=e.title&&e.title.trim()?e.title.trim():`عدد المقاعد: ${e.winnersCount||1}`);let n=document.getElementById(`setupSummarySchedule`);n&&(n.textContent=e.tallyDate||F());let r=document.getElementById(`setupSummaryBoxes`);r&&(r.textContent=e.boxMode===`multiple`?`${L.boxes.length} صناديق`:`صندوق واحد`);let i=document.getElementById(`setupSummaryTaxonomy`);if(i){let t=(e.seatRules||[]).length,n=(e.listRules||[]).length,r=(e.quotaRules||[]).length;i.textContent=t+n+r>0?`${t} مقعد • ${n} قائمة • ${r} كوتا`:`اختياري (فارغ)`}let a=document.getElementById(`setupSummaryCandidates`);a&&(a.textContent=`${L.candidates.length} مرشح`);let o=document.getElementById(`setupSummaryCommittee`);o&&(o.textContent=`${(L.committeeMembers||[]).length} أعضاء • ${(L.observers||[]).length} حضور`);let s=document.getElementById(`setupReadinessHint`);s&&(L.candidates.length===0?(s.className=`p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-900`,s.textContent=`أضف مرشحاً واحداً على الأقل قبل بدء الفرز.`):(s.className=`p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-900`,s.textContent=`جاهز لبدء الفرز (${L.candidates.length} مرشح).`))}function en(){let e=Math.max(0,G.findIndex(e=>e.id===Xt)),t=G[e];Xt=t.id,G.forEach(e=>{let n=document.getElementById(e.cardId);n&&n.classList.toggle(`hidden`,e.id!==t.id)}),document.querySelectorAll(`.setup-step-btn`).forEach(e=>{let n=e.getAttribute(`data-setup-step`)===t.id,r=e.querySelector(`.setup-step-num`),i=e.querySelector(`.setup-step-sub`);n?(e.className=`setup-step-btn w-full text-right p-3 rounded-xl border transition flex items-start gap-2.5 bg-civic-900 text-white border-civic-900 shadow-sm`,e.setAttribute(`aria-current`,`step`),r&&(r.className=`setup-step-num w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 bg-white text-civic-900`),i&&(i.className=`setup-step-sub block text-[11px] truncate mt-0.5 text-civic-100`)):(e.className=`setup-step-btn w-full text-right p-3 rounded-xl border transition flex items-start gap-2.5 bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200`,e.removeAttribute(`aria-current`),r&&(r.className=`setup-step-num w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 bg-civic-100 text-civic-900`),i&&(i.className=`setup-step-sub block text-[11px] truncate mt-0.5 text-slate-600`))});let n=document.getElementById(`setupSidebarProgress`);n&&(n.textContent=`${e+1} / ${G.length}`);let r=document.getElementById(`setupStepCounter`);r&&(r.textContent=`صفحة ${e+1} من ${G.length}`);let i=document.getElementById(`setupPrevBtn`);i&&(i.disabled=e===0);let a=document.getElementById(`setupNextBtn`);a&&a.classList.toggle(`hidden`,e===G.length-1);let o=document.getElementById(`setupFinishToTallyBtn`);o&&o.classList.toggle(`hidden`,e!==G.length-1),K()}function tn(){return r(L.ballots,L.candidates)}function nn(){return c(L.ballots,L.candidates)}function rn(){return je?(B(`⛔ تم إيقاف الفرز بسبب فشل الحفظ في قاعدة بيانات المتصفح (IndexedDB).`,`error`),!1):L.resultApproved?(B(`تم اعتماد النتيجة نهائياً ولا يمكن تعديل الفرز.`,`warning`),!1):L.tallyFinished?(B(`تم إنهاء عملية الفرز؛ لتعديل الفرز اضغط "إعادة فتح الفرز".`,`warning`),!1):!L.tallyPaused||(B(`عملية الفرز متوقفة مؤقتاً؛ اضغط "استئناف عملية الفرز" للمتابعة.`,`warning`),!1)}function an(e){rn()&&(N.has(e)?(N.delete(e),Ue(420,.05)):(N.add(e),Ue(620,.06)),ln())}function on(){N.clear(),ln()}function sn(){let e=L.settings;if((e.ballotChoicesMode===`exact`?`exact`:`range`)==`exact`){let t=Math.max(1,parseInt(e.exactChoices,10)||1);return t===1?`رقم ثابت: مرشح واحد (1) بالضبط`:`رقم ثابت: ${t} مرشحين بالضبط`}let t=Math.max(0,parseInt(e.minChoices,10)||0),n=Math.max(0,parseInt(e.maxChoices,10)||0);return t>0&&n>0?t===n?t===1?`مرشح واحد (1)`:`${t} مرشحين`:`من ${t} إلى ${n} مرشحين`:t>0?`الحد الأدنى ${t} (بدون حد أقصى)`:n>0?n===1?`الحد الأقصى: مرشح واحد (1)`:`الحد الأقصى: ${n} مرشحين`:``}function cn(e){return s(e,L.settings)}function ln(){let e=N.size,t=cn(e),n=e>0&&!t.valid,r=document.getElementById(`selectedCountBadge`);r&&(r.textContent=t.badgeText);let i=document.getElementById(`overLimitAlert`),a=document.getElementById(`overLimitAlertText`);i&&i.classList.toggle(`hidden`,!n),a&&n&&(a.textContent=`⚠️ ${t.reason} — ستُسجّل الورقة كـ «ورقة باطلة» مع تجميع صوت باطل لكل مرشح من المختارين (${e}).`);let o=document.getElementById(`submitValidBtn`);o&&(o.disabled=e===0,o.classList.toggle(`opacity-50`,e===0),n?(o.className=`py-3.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-black shadow-sm transition flex items-center justify-center gap-2`,o.innerHTML=`<span>⚠️ تسجيل ورقة باطلة (${e})</span><span class="text-[11px] opacity-80">(Enter)</span>`):(o.className=`py-3.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black shadow-sm transition flex items-center justify-center gap-2`+(e===0?` opacity-50`:``),o.innerHTML=`<span>✅ اعتماد صوت صحيح</span><span class="text-[11px] opacity-80">(Enter)</span>`)),document.querySelectorAll(`[data-tally-cand-id]`).forEach(e=>{let t=e.getAttribute(`data-tally-cand-id`),n=N.has(t);e.classList.toggle(`candidate-card-selected`,n);let r=e.querySelector(`.cand-check-indicator`);r&&(r.textContent=n?`✓`:``,r.className=n?`cand-check-indicator w-6 h-6 rounded-lg bg-emerald-700 text-white text-xs font-black flex items-center justify-center shrink-0`:`cand-check-indicator w-6 h-6 rounded-lg border border-slate-300 bg-white text-xs font-black flex items-center justify-center shrink-0`)})}function un(e){if(L.settings.boxMode!==`multiple`)return;let t=L.boxes.find(t=>t.id===e);if(!t||!t.capacity||t.capacity<=0)return;let n=L.ballots.filter(t=>t.boxId===e).length;n>=t.capacity&&B(`اكتمل عدد أوراق "${t.name}" (${n}/${t.capacity}). يمكنك الانتقال للصندوق التالي.`,`warning`)}function dn(e){Ae=e||``;let t=document.getElementById(`quickUndoBanner`),n=document.getElementById(`quickUndoText`);t&&n&&(Ae&&!L.tallyFinished&&!L.resultApproved&&!L.tallyPaused?(n.textContent=Ae,t.classList.remove(`hidden`)):t.classList.add(`hidden`))}function fn(){if(!rn())return;let e=N.size;if(e===0){B(`اختر مرشحاً واحداً على الأقل لاعتماد الصوت الصحيح، أو اختر "ورقة فارغة".`,`warning`);return}let t=cn(e),n=L.settings.boxMode===`multiple`?L.activeBoxId:L.boxes[0]?.id||`box_1`;if(!t.valid){let e=Array.from(N),r=z(`bal`);L.ballots.push({id:r,type:`invalid`,candidateIds:e,invalidReason:t.reason,boxId:n,timestamp:new Date().toISOString()}),N.clear(),R(),P(`BALLOT_ADD`,n,{ballotId:r,ballotType:`invalid`,candidateIds:e,invalidReason:t.reason}),Ue(260,.12,`sawtooth`),q(),dn(`تم تسجيل الورقة #${L.ballots.length} كـ «ورقة باطلة» (${e.length} اختيار).`),un(n),B(`تم تسجيل الورقة كـ «ورقة باطلة» وإضافة صوت باطل لكل مرشح من المختارين (${e.length}).`,`warning`);return}let r=Array.from(N),i=z(`bal`);L.ballots.push({id:i,type:`valid`,candidateIds:r,boxId:n,timestamp:new Date().toISOString()}),N.clear(),R(),P(`BALLOT_ADD`,n,{ballotId:i,ballotType:`valid`,candidateIds:r}),Ue(760,.09),q(),dn(`تم اعتماد الورقة #${L.ballots.length} (صوت صحيح — ${r.length} مرشح).`),un(n)}function pn(){if(!rn())return;let e=L.settings.boxMode===`multiple`?L.activeBoxId:L.boxes[0]?.id||`box_1`,t=z(`bal`);L.ballots.push({id:t,type:`blank`,candidateIds:[],boxId:e,timestamp:new Date().toISOString()}),N.clear(),R(),P(`BALLOT_ADD`,e,{ballotId:t,ballotType:`blank`,candidateIds:[]}),Ue(480,.09),q(),dn(`تم تسجيل الورقة #${L.ballots.length} (ورقة فارغة).`),un(e)}function mn(){if(!rn())return;let e=L.settings.boxMode===`multiple`?L.activeBoxId:L.boxes[0]?.id||`box_1`,t=Array.from(N),n=t.length>0?cn(t.length):{valid:!0,reason:``},r=z(`bal`),i=n.valid?``:n.reason;L.ballots.push({id:r,type:`invalid`,candidateIds:t,invalidReason:i,boxId:e,timestamp:new Date().toISOString()}),N.clear(),R(),P(`BALLOT_ADD`,e,{ballotId:r,ballotType:`invalid`,candidateIds:t,invalidReason:i}),Ue(260,.12,`sawtooth`),q(),dn(`تم تسجيل الورقة #${L.ballots.length} (صوت باطل).`),un(e),t.length>0&&B(`تم تسجيل الورقة كـ «ورقة باطلة» وإضافة صوت باطل لكل مرشح من المختارين (${t.length}).`,`warning`)}function hn(){L.tallyFinished||L.resultApproved?B(`عملية الفرز منتهية بالفعل.`,`info`):L.tallyPaused?yn():gn()}function gn(){let e=document.getElementById(`pauseReasonInput`);e&&(e.value=``);let t=document.getElementById(`pauseTallyModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function _n(){let e=document.getElementById(`pauseTallyModal`);e&&e.classList.add(`hidden`)}function vn(){let e=document.getElementById(`pauseReasonInput`),t=e?e.value.trim():``;if(!t){B(`يرجى ذكر سبب إيقاف عملية الفرز.`,`warning`),e&&e.focus();return}Array.isArray(L.pauseLogs)||(L.pauseLogs=[]);let n=z(`pause`),r=F(),i=I();L.pauseLogs.push({id:n,reason:t,pausedDate:r,pausedAt:i,pausedIso:new Date().toISOString(),resumedDate:``,resumedAt:``,resumedIso:``}),L.tallyPaused=!0,N.clear(),_n(),R(),P(`TALLY_PAUSE`,null,{pauseId:n,reason:t,pausedDate:r,pausedAt:i}),q(),dn(``),B(`تم إيقاف عملية الفرز مؤقتاً وتعطيل لوحة التصويت.`,`warning`)}function yn(){if(!L.tallyPaused)return;Array.isArray(L.pauseLogs)||(L.pauseLogs=[]);let e=null;for(let t=L.pauseLogs.length-1;t>=0;t--)if(!L.pauseLogs[t].resumedIso){L.pauseLogs[t].resumedDate=F(),L.pauseLogs[t].resumedAt=I(),L.pauseLogs[t].resumedIso=new Date().toISOString(),e=L.pauseLogs[t];break}L.tallyPaused=!1,R(),e&&P(`TALLY_RESUME`,null,{pauseId:e.id,resumedDate:e.resumedDate,resumedAt:e.resumedAt}),q();let t=document.getElementById(`pauseTallyBtn`);t&&document.activeElement===t&&t.blur(),document.activeElement&&document.activeElement.closest&&document.activeElement.closest(`#tallyPausedBanner`)&&document.activeElement.blur(),B(`تم استئناف عملية الفرز وتفعيل لوحة التصويت.`,`success`)}function bn(){if(!rn())return;if(L.ballots.length===0){B(`لا توجد أوراق مسجلة للتراجع عنها.`,`info`);return}let e=L.ballots.pop();N.clear(),J(`void_undo`,`↩️ تراجع عن آخر ورقة`,`إلغاء الورقة (${e.id})`),R(),P(`BALLOT_VOID`,e.boxId||null,{targetBallotId:e.id,reason:`undo`}),Ue(360,.08),q(),dn(``),B(`تم التراجع عن آخر ورقة مسجلة وتوثيق الإجراء في السجل`,`info`)}function xn(e){if(!rn())return;let t=L.ballots.find(t=>t.id===e);t&&(L.ballots=L.ballots.filter(t=>t.id!==e),J(`void_delete`,`🗑️ حذف ورقة من السجل`,`حذف الورقة (${t.id})`),R(),P(`BALLOT_VOID`,t.boxId||null,{targetBallotId:t.id,reason:`delete`}),q(),dn(``),B(`تم حذف الورقة من السجل وإعادة الحساب وتوثيق الإجراء`,`info`))}function Sn(e){L.activeBoxId=e,R(),q()}function Cn(){let e=L.boxes.findIndex(e=>e.id===L.activeBoxId);e>=0&&e<L.boxes.length-1?(L.activeBoxId=L.boxes[e+1].id,R(),q(),B(`تم الانتقال إلى "${L.boxes[e+1].name}"`,`success`)):B(`هذا هو الصندوق الأخير في القائمة.`,`info`)}function wn(){L.settings.tallyEndAuto!==!1&&(L.settings.tallyEndDate=F(),L.settings.tallyEndTime=I(),R()),Ke(`results`)}function q(){let e=L.ballots.length,t=L.ballots.filter(e=>e.type===`valid`).length,n=L.ballots.filter(e=>e.type===`blank`).length,r=L.ballots.filter(e=>e.type===`invalid`).length;document.getElementById(`statTotalBallots`).textContent=e,document.getElementById(`statValidBallots`).textContent=t,document.getElementById(`statBlankBallots`).textContent=n,document.getElementById(`statInvalidBallots`).textContent=r,document.getElementById(`navTallyCount`).textContent=e,document.getElementById(`currentBallotNumber`).textContent=e+1;let i=sn();document.getElementById(`tallyRuleHint`).textContent=i?`شرط صحة الورقة: ${i} — وأي اختيار يخالف الشرط يُسجّل كورقة باطلة مع تجميع الأصوات الباطلة لكل مرشح.`:`الاختيار مفتوح لأي عدد من المرشحين في الورقة الواحدة`;let o=document.getElementById(`activeBoxBanner`);if(L.settings.boxMode===`multiple`&&L.boxes.length>0){o.classList.remove(`hidden`),L.boxes.some(e=>e.id===L.activeBoxId)||(L.activeBoxId=L.boxes[0].id);let e=L.boxes.find(e=>e.id===L.activeBoxId)||L.boxes[0],t=L.boxes.findIndex(t=>t.id===e.id),n=L.ballots.filter(t=>t.boxId===e.id).length;document.getElementById(`activeBoxTitle`).textContent=`${e.name} (${t+1} من ${L.boxes.length})`,document.getElementById(`activeBoxProgressText`).textContent=e.capacity>0?`تم فرز ${n} من أصل ${e.capacity} ورقة`:`تم فرز ${n} ورقة في هذا الصندوق`;let r=document.getElementById(`activeBoxSelector`);r.innerHTML=L.boxes.map(t=>{let n=L.ballots.filter(e=>e.boxId===t.id).length;return`<option value="${t.id}" ${t.id===e.id?`selected`:``}>${a(t.name)} (${n}${t.capacity>0?`/`+t.capacity:``})</option>`}).join(``),document.getElementById(`nextBoxBtn`).classList.toggle(`hidden`,t>=L.boxes.length-1);let i=document.getElementById(`activeBoxProgressBarWrap`),s=document.getElementById(`activeBoxProgressBar`);if(e.capacity>0){i.classList.remove(`hidden`);let t=Math.min(100,Math.round(n/e.capacity*100));s.style.width=`${t}%`}else i.classList.add(`hidden`)}else o.classList.add(`hidden`);let s=tn(),c=nn(),l=!!L.settings.hideResultsDuringTally,u=document.getElementById(`tallyCandidatesGrid`),d=L.candidates.length<=9;u.innerHTML=L.candidates.map((e,t)=>{let n=d&&t<9?`<span class="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-black">${t+1}</span>`:`<span></span>`,r=c[e.id]||0,i=l?`<span class="text-[11px] text-slate-400 font-semibold">مخفي</span>`:`<div class="flex items-center gap-1.5 flex-wrap justify-end">
              <span class="px-2 py-0.5 rounded-full bg-civic-50 text-civic-900 text-xs font-extrabold">${s[e.id]||0} صوت</span>
              ${r>0?`<span class="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-extrabold">باطل: ${r}</span>`:``}
            </div>`;return`
          <button type="button" data-tally-cand-id="${e.id}" data-ev="click" data-fn="toggleCandidateSelection" data-arg="${e.id}"
            class="text-right p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border-2 border-slate-200 transition flex flex-col justify-between gap-2">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="text-sm font-black text-slate-900 leading-snug">${a(e.name)}</p>
                ${e.symbol?`<span class="text-xs text-slate-500 font-semibold block mt-0.5">${a(e.symbol)}</span>`:``}
                ${vt(e)}
              </div>
              <span class="cand-check-indicator w-6 h-6 rounded-lg border border-slate-300 bg-white text-xs font-black flex items-center justify-center shrink-0"></span>
            </div>
            <div class="flex items-center justify-between pt-2 border-t border-slate-200/70">
              ${n}
              ${i}
            </div>
          </button>`}).join(``),ln();let f=document.getElementById(`tallyTopCandidatesCard`),p=document.getElementById(`tallyTopCandidatesList`);if(f&&p){if(l)f.classList.add(`hidden`);else{f.classList.remove(`hidden`);let e=L.candidates.map(e=>({...e,votes:s[e.id]||0,invalidVotes:c[e.id]||0})).sort((e,t)=>t.votes-e.votes).slice(0,5);p.innerHTML=e.length===0||t===0?`<p class="text-xs text-slate-400 text-center py-3">لم تُسجل أصوات صحيحة بعد.</p>`:e.map((e,n)=>{let r=t>0?(e.votes/t*100).toFixed(1):`0.0`;return`
                <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-6 h-6 rounded-lg ${n===0&&e.votes>0?`bg-emerald-700 text-white`:`bg-slate-200 text-slate-700`} text-[11px] font-black flex items-center justify-center shrink-0">${n+1}</span>
                    <div class="min-w-0">
                      <p class="text-xs font-extrabold text-slate-900 truncate">${a(e.name)}</p>
                      ${e.symbol?`<span class="text-[10px] text-slate-500 font-semibold block truncate">${a(e.symbol)}</span>`:``}
                    </div>
                  </div>
                  <div class="text-left shrink-0">
                    <span class="block text-xs font-black text-civic-900">${e.votes} صوت</span>
                    <span class="block text-[10px] font-bold text-slate-500">${r}%${e.invalidVotes>0?` · <span class="text-rose-700">باطل: ${e.invalidVotes}</span>`:``}</span>
                  </div>
                </div>`}).join(``)}}let m=!!L.resultApproved,h=!!(L.tallyFinished||m),g=!h&&!!L.tallyPaused,_=h||g,v=Array.isArray(L.pauseLogs)?L.pauseLogs:[],ee=Array.isArray(L.workflowLogs)?L.workflowLogs:[],y=document.getElementById(`tallyFinishedBanner`),te=document.getElementById(`tallyPausedBanner`),b=document.getElementById(`tallyBoardArea`),x=document.getElementById(`pauseTallyBtn`),S=document.getElementById(`undoBallotBtn`);if(y&&(y.classList.toggle(`hidden`,!h),h)){let e=document.getElementById(`tallyFinishedTitle`),t=document.getElementById(`tallyFinishedSubtext`),n=document.getElementById(`tallyReopenFromBannerBtn`);e&&(e.textContent=m?`🔒 تم اعتماد النتيجة نهائياً — لوحة الفرز مغلقة تماماً`:`🔒 تم إنهاء عملية الفرز (نتيجة أولية) — لوحة الفرز غير نشطة`),t&&(t.textContent=m?`لا يمكن إعادة فتح الفرز أو تعديل البيانات بعد الاعتماد النهائي.`:`يمكنك معاينة وطباعة النتيجة الأولية من صفحة النتيجة، أو إعادة فتح الفرز مع ذكر السبب.`),n&&n.classList.toggle(`hidden`,m)}if(te&&(te.classList.toggle(`hidden`,!g),g)){let e=v.slice().reverse().find(e=>!e.resumedIso)||v[v.length-1],t=document.getElementById(`tallyPausedReasonText`),n=document.getElementById(`tallyPausedTimeText`);t&&(t.textContent=e?`السبب: ${e.reason}`:``),n&&(n.textContent=e?`وقت الإيقاف: ${e.pausedDate} ${e.pausedAt}`:``)}b&&(_?(b.style.opacity=`0.45`,b.style.pointerEvents=`none`,b.style.filter=`grayscale(45%)`,b.setAttribute(`aria-disabled`,`true`),b.querySelectorAll(`button`).forEach(e=>{e.disabled=!0})):(b.style.opacity=``,b.style.pointerEvents=``,b.style.filter=``,b.removeAttribute(`aria-disabled`),b.querySelectorAll(`button`).forEach(e=>{e.id!==`submitValidBtn`&&(e.disabled=!1)}))),S&&(S.disabled=_,S.style.opacity=_?`0.45`:``,S.style.pointerEvents=_?`none`:``),x&&(x.disabled=h,x.style.opacity=h?`0.45`:``,x.style.pointerEvents=h?`none`:``,g?(x.textContent=`▶️ استئناف عملية الفرز`,x.className=`px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black shadow-sm transition`):(x.textContent=`⏸️ إيقاف عملية الفرز`,x.className=`px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-black shadow-sm transition`)),document.getElementById(`logCountBadge`).textContent=`${e} ورقة`;let C=document.getElementById(`ballotLogContainer`),w={};L.candidates.forEach(e=>{w[e.id]=e.name});let ne={};L.boxes.forEach(e=>{ne[e.id]=e.name});let T=[];L.ballots.forEach((e,t)=>{T.push({kind:`ballot`,num:t+1,item:e,sortMs:e.timestamp&&Date.parse(e.timestamp)||t})}),v.forEach((e,t)=>{T.push({kind:`pause`,item:e,sortMs:e.pausedIso&&Date.parse(e.pausedIso)||t+.1}),e.resumedIso&&T.push({kind:`resume`,item:e,sortMs:Date.parse(e.resumedIso)||t+.2})}),ee.forEach((e,t)=>{T.push({kind:`workflow`,item:e,sortMs:e.iso&&Date.parse(e.iso)||t+.3})}),T.length===0?C.innerHTML=`<p class="text-xs text-slate-400 text-center py-6">لا توجد أوراق مسجلة بعد.</p>`:(T.sort((e,t)=>t.sortMs-e.sortMs),C.innerHTML=T.map(e=>{if(e.kind===`workflow`){let t=e.item,n=t.action===`approve`?`bg-emerald-700 text-white`:t.action===`reopen`?`bg-amber-500 text-slate-950`:`bg-civic-900 text-white`;return`
            <div class="p-2.5 rounded-xl border ${t.action===`approve`?`bg-emerald-50 border-emerald-200`:t.action===`reopen`?`bg-amber-50 border-amber-300`:`bg-civic-50 border-civic-200`} space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${n}">${a(t.label||t.action)}</span>
                <span class="text-[10px] font-bold text-slate-600">${a(t.date||``)} ${a(t.time||``)}</span>
              </div>
              ${t.reason?`<p class="text-xs font-bold text-slate-800 leading-snug">السبب / البيان: ${a(t.reason)}</p>`:``}
            </div>`}if(e.kind===`pause`){let t=e.item;return`
            <div class="p-2.5 rounded-xl bg-amber-50 border border-amber-300 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500 text-slate-950">⏸️ إيقاف الفرز</span>
                <span class="text-[10px] font-bold text-amber-800">${a(t.pausedDate||``)} ${a(t.pausedAt||``)}</span>
              </div>
              <p class="text-xs font-bold text-amber-950 leading-snug">السبب: ${a(t.reason||`-`)}</p>
            </div>`}if(e.kind===`resume`){let t=e.item;return`
            <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-700 text-white">▶️ استئناف الفرز</span>
                <span class="text-[10px] font-bold text-emerald-800">${a(t.resumedDate||``)} ${a(t.resumedAt||``)}</span>
              </div>
              <p class="text-[11px] font-semibold text-emerald-900 truncate">استئناف بعد: ${a(t.reason||`-`)}</p>
            </div>`}let t=e.item,n=e.num,r=``,i=``;if(t.type===`valid`)r=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">صحيح</span>`,i=(t.candidateIds||[]).map(e=>a(w[e]||``)).join(`، `);else if(t.type===`blank`)r=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">فارغ</span>`,i=`ورقة بيضاء بدون اختيارات`;else{r=`<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800">باطل</span>`;let e=(t.candidateIds||[]).map(e=>a(w[e]||``)).filter(Boolean).join(`، `);i=e?`المختارون (غير صحيح): ${e}`:`صوت غير صحيح`}let o=L.settings.boxMode===`multiple`&&ne[t.boxId]?`<span class="text-[10px] text-slate-400 font-bold">[${a(ne[t.boxId])}]</span>`:``;return`
          <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-xs font-black text-slate-800">#${n}</span>
                ${r}
                ${o}
              </div>
              <p class="text-xs text-slate-600 truncate mt-0.5">${i}</p>
            </div>
            ${_?``:`<button type="button" data-ev="click" data-fn="deleteBallotById" data-arg="${a(t.id)}" title="حذف الورقة" aria-label="حذف الورقة"
              class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold shrink-0">✕</button>`}
          </div>`}).join(``))}function Tn(){return y(L)}var En=null;function Dn(e,t){if(L.resultApproved){Y();return}let n=(L.candidates||[]).find(t=>t.id===e),r=L.statusOverrides[e]||`auto`;if(r===t)return;En={candId:e,prevVal:r,newVal:t};let i=document.getElementById(`statusOverrideSummary`),a=document.getElementById(`statusOverrideReasonInput`);i&&(i.textContent=`المرشح: ${n?n.name:e} — من "${Fn(r===`auto`?`lost`:r)}" إلى "${t===`auto`?`تلقائي`:Fn(t)}"`),a&&(a.value=``);let o=document.getElementById(`statusOverrideModal`);o&&o.classList.remove(`hidden`),a&&setTimeout(()=>a.focus(),50)}function On(){En=null;let e=document.getElementById(`statusOverrideModal`);e&&e.classList.add(`hidden`),Y()}async function kn(){if(!En)return;let e=document.getElementById(`statusOverrideReasonInput`),t=e?e.value.trim():``;if(!t){B(`يرجى كتابة السبب الرسمي لتعديل حالة المرشح.`,`warning`),e&&e.focus();return}let{candId:n,prevVal:r,newVal:i}=En;En=null;let a=document.getElementById(`statusOverrideModal`);a&&a.classList.add(`hidden`),await P(`STATUS_OVERRIDE`,null,{candidateId:n,previousValue:r,newValue:i,reason:t,coordinatorId:j}),L.statusOverrides=h(L.events),R(),Y(),B(`تم توثيق تعديل حالة المرشح في سجل الأحداث.`,`success`)}var An=null;function jn(e){if(L.resultApproved){B(`النتيجة معتمدة نهائياً ولا يمكن تعديلها.`,`warning`);return}let t=String(e||``).indexOf(`::`);if(t<0)return;let n=e.slice(0,t),r=e.slice(t+2),i={seat:`المنصب / المقعد`,list:`القائمة الانتخابية`,quota:`الكوتا`},a=Qn(Tn()),o=({seat:a.seats,list:a.lists,quota:a.quotas}[n]||[]).find(e=>e.name===r),s=L.taxonomyOverrides&&L.taxonomyOverrides[`${n}:${r}`]||{};An={category:n,name:r};let c=document.getElementById(`taxonomyOverrideSummary`),l=document.getElementById(`taxonomyOverrideStatusSelect`),u=document.getElementById(`taxonomyOverrideWinnersInput`),d=document.getElementById(`taxonomyOverrideReasonInput`);c&&(c.textContent=`${i[n]||n}: ${r} — الفائزون الحاليون: ${o?o.winnersCount:0} | الحالة التلقائية: ${o?o.autoStatusLabel:`—`}`),l&&(l.value=s.statusOverride||`auto`),u&&(u.value=s.winnersOverride!==null&&s.winnersOverride!==void 0&&s.winnersOverride!==``?String(s.winnersOverride):``),d&&(d.value=s.reason||``);let f=document.getElementById(`taxonomyOverrideModal`);f&&f.classList.remove(`hidden`),d&&setTimeout(()=>d.focus(),50)}function Mn(){An=null;let e=document.getElementById(`taxonomyOverrideModal`);e&&e.classList.add(`hidden`)}async function Nn(){if(!An)return;let e=document.getElementById(`taxonomyOverrideStatusSelect`),t=document.getElementById(`taxonomyOverrideWinnersInput`),n=document.getElementById(`taxonomyOverrideReasonInput`),r=e?e.value:`auto`,i=t?t.value.trim():``,a=i===``?null:Math.max(0,parseInt(i,10)||0),o=n?n.value.trim():``;if(!o){B(`يرجى كتابة التعليق / سبب التعديل قبل الحفظ.`,`warning`),n&&n.focus();return}let{category:s,name:c}=An;An=null;let l=document.getElementById(`taxonomyOverrideModal`);l&&l.classList.add(`hidden`),L.taxonomyOverrides&&typeof L.taxonomyOverrides==`object`||(L.taxonomyOverrides={});let u=`${s}:${c}`;r===`auto`&&a===null?delete L.taxonomyOverrides[u]:L.taxonomyOverrides[u]={statusOverride:r,winnersOverride:a,reason:o,updatedAt:new Date().toISOString()},await P(`TAXONOMY_OVERRIDE`,null,{category:s,name:c,statusOverride:r,winnersOverride:a,reason:o,coordinatorId:j}),J(`taxonomy_override`,`⚖️ تعديل نتيجة (${c})`,`${r===`auto`?``:`الحالة: ${r} | `}${a===null?``:`الفائزون: ${a} | `}السبب: ${o}`),R(),Y(),B(`تم توثيق تعديل البند وسبب التعديل في سجل الأحداث.`,`success`)}function Pn(e){return e===`winner`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">🏆 فائز</span>`:e===`runoff`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800">🔄 جولة إعادة</span>`:e===`no_quorum`?`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-200 text-slate-700">معلق (عدم اكتمال النصاب)</span>`:`<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">لم يوفق</span>`}function Fn(e){return e===`winner`?`فائز`:e===`runoff`?`جولة إعادة`:e===`no_quorum`?`معلق (عدم اكتمال النصاب)`:`لم يوفق`}function In(){let e=L.settings;return{electionDateStr:e.electionDurationMode===`multi`?`من ${e.electionStartDate||`-`} إلى ${e.electionEndDate||`-`}`:`${e.electionStartDate||`-`}`,votingHoursStr:e.votingOpenTime||e.votingCloseTime?`فتح اللجان: ${e.votingOpenTime||`-`} — إغلاق اللجان: ${e.votingCloseTime||`-`}`:``,startStr:`${e.tallyDate||`-`} الساعة ${e.tallyStartTime||`-`}`,endStr:e.tallyEndDate?`${e.tallyEndDate}${e.tallyEndTime?` الساعة `+e.tallyEndTime:``}`:`جاري الفرز`,approvalStr:e.approvalDate?`${e.approvalDate}${e.approvalTime?` الساعة `+e.approvalTime:``}`:``}}function Ln(){let e=F(),t=I();L.settings.resultsTallyEndMode=`now`,L.settings.tallyEndDate=e,L.settings.tallyEndTime=t,R(),Y(),B(`تم ضبط تاريخ وساعة نهاية الفرز على الوقت الحالي (الآن).`,`info`)}function Rn(){let e=L.settings;e.resultsTallyEndMode=`setup`,e.tallyEndDate=e.tallyEndDate||e.tallyDate||e.electionStartDate||F(),e.tallyEndTime=e.tallyEndTime||e.tallyStartTime||I(),R(),Y(),B(`تم استيراد تاريخ وساعة نهاية الفرز من بيانات الصفحة الأولى.`,`info`)}function zn(){let e=document.getElementById(`resultsTallyEndDate`),t=document.getElementById(`resultsTallyEndTime`);L.settings.resultsTallyEndMode=`manual`,e&&(L.settings.tallyEndDate=e.value),t&&(L.settings.tallyEndTime=t.value),R();let n=In(),r=document.getElementById(`resultsMetaSubtitle`);if(r){let e=n.votingHoursStr?` (${n.votingHoursStr})`:``;r.textContent=`تاريخ الانتخابات: ${n.electionDateStr}${e} | بدء الفرز: ${n.startStr} | نهاية الفرز: ${n.endStr}`}}function Bn(){let e=F(),t=I();L.settings.approvalMode=`now`,L.settings.approvalDate=e,L.settings.approvalTime=t,R(),Y(),B(`تم ضبط تاريخ وساعة الاعتماد والإعلان على الوقت الحالي (الآن).`,`info`)}function Vn(){let e=L.settings;e.approvalMode=`setup`,e.approvalDate=e.tallyEndDate||e.tallyDate||e.electionStartDate||F(),e.approvalTime=e.tallyEndTime||e.tallyStartTime||I(),R(),Y(),B(`تم استيراد تاريخ وساعة الاعتماد والإعلان من الصفحة الأولى.`,`info`)}function Hn(){let e=document.getElementById(`resultsApprovalDate`),t=document.getElementById(`resultsApprovalTime`);L.settings.approvalMode=`manual`,e&&(L.settings.approvalDate=e.value),t&&(L.settings.approvalTime=t.value),R()}function J(e,t,n=``){Array.isArray(L.workflowLogs)||(L.workflowLogs=[]),L.workflowLogs.push({id:z(`wf`),action:e,label:t,reason:(n||``).trim(),date:F(),time:I(),iso:new Date().toISOString()})}function Un(){if(L.resultApproved)return;let e=L.settings,t=F(),n=I();if(e.resultsTallyEndMode!==`now`&&e.tallyEndDate&&e.tallyEndTime||(e.tallyEndDate=e.tallyEndDate&&e.resultsTallyEndMode!==`now`?e.tallyEndDate:t,e.tallyEndTime=e.tallyEndTime&&e.resultsTallyEndMode!==`now`?e.tallyEndTime:n),L.tallyPaused&&Array.isArray(L.pauseLogs)){for(let e=L.pauseLogs.length-1;e>=0;e--)if(!L.pauseLogs[e].resumedIso){L.pauseLogs[e].resumedDate=t,L.pauseLogs[e].resumedAt=n,L.pauseLogs[e].resumedIso=new Date().toISOString();break}L.tallyPaused=!1}L.tallyFinished=!0,L.tallyFinishedIso=new Date().toISOString(),J(`finish`,`🏁 إنهاء عملية الفرز (نتيجة أولية)`,`نهاية الفرز: ${e.tallyEndDate} ${e.tallyEndTime}`),R(),P(`TALLY_FINISH`,null,{tallyEndDate:e.tallyEndDate,tallyEndTime:e.tallyEndTime}),V(),B(`تم إنهاء عملية الفرز بنجاح؛ التقرير جاهز للطباعة كنتيجة أولية، ويمكنك الآن اعتماد النتيجة نهائياً أو إعادة فتح الفرز.`,`success`)}function Wn(){if(L.resultApproved){B(`لا يمكن إعادة فتح الفرز بعد اعتماد النتيجة نهائياً.`,`error`);return}let e=document.getElementById(`reopenReasonInput`);e&&(e.value=``);let t=document.getElementById(`reopenTallyModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function Gn(){let e=document.getElementById(`reopenTallyModal`);e&&e.classList.add(`hidden`)}function Kn(){if(L.resultApproved){Gn();return}let e=document.getElementById(`reopenReasonInput`),t=e?e.value.trim():``;t?(L.tallyFinished=!1,J(`reopen`,`🔓 إعادة فتح عملية الفرز`,t),Gn(),R(),P(`TALLY_REOPEN`,null,{reason:t}),Ke(`tally`),B(`تمت إعادة فتح عملية الفرز وتسجيل السبب والوقت في السجل.`,`info`)):(B(`يرجى ذكر سبب إعادة فتح عملية الفرز.`,`warning`),e&&e.focus())}function qn(){if(!L.tallyFinished){B(`يرجى إنهاء عملية الفرز أولاً قبل الاعتماد النهائي.`,`warning`);return}if(L.resultApproved)return;let e=ce(L.boxes,L.ballots,L.reconciliation);if(e.allClear)Z(`تأكيد اعتماد النتيجة نهائياً`,`تنبيه هام: بعد اعتماد النتيجة نهائياً لا يمكن إعادة فتح الفرز أو تعديل القرارات أو الملاحظات أو أي بيانات أخرى، وستتحول كافة خانات الإدخال إلى وضع غير نشط (للقراءة فقط). هل أنت متأكد من الاعتماد النهائي؟`,()=>{Yn()});else{B(e.blockingReasons[0]||`يرجى استكمال مطابقة العدد الورقي لكل صندوق قبل الاعتماد النهائي.`,`error`);let t=document.getElementById(`reconciliationCard`);t&&t.scrollIntoView&&t.scrollIntoView({behavior:`smooth`,block:`center`})}}async function Jn(){let e=Tn(),t=L.settings,r=In(),i={title:t.title||``,status:L.resultApproved?`approved`:`preliminary`,schedule:r,totals:{total:e.totalBallots,valid:e.validBallots,blank:e.blankBallots,invalid:e.invalidBallots},ranked:e.ranked.map(e=>({id:e.id,name:e.name,symbol:e.symbol||``,votes:e.votes,invalidVotes:e.invalidVotes||0,status:e.finalStatus})),decisionType:t.committeeDecisionType||``,decisionNotes:t.committeeDecision||``,committee:L.committeeMembers,observers:L.observers,reconciliation:L.reconciliation||{},statusOverrides:ar(),taxonomy:Qn(e),pauseLogs:L.pauseLogs||[],workflowLogs:L.workflowLogs||[]};return n(C(i))}async function Yn(){let e=L.settings,t=F(),n=I();e.approvalMode!==`now`&&e.approvalDate&&e.approvalTime||(e.approvalDate=e.approvalDate&&e.approvalMode!==`now`?e.approvalDate:t,e.approvalTime=e.approvalTime&&e.approvalMode!==`now`?e.approvalTime:n),L.tallyFinished=!0,L.resultApproved=!0,L.approvedIso=new Date().toISOString();let r=await Jn();L.approvedReportSha256=r,J(`approve`,`✅ اعتماد النتيجة نهائياً`,`${e.committeeDecisionType||`اعتماد النتيجة وإعلانها`} (${e.approvalDate} ${e.approvalTime}) | SHA-256: ${r.slice(0,16)}...`),R(),await P(`RESULT_APPROVE`,null,{decisionType:e.committeeDecisionType||`اعتماد النتيجة وإعلانها`,approvalDate:e.approvalDate,approvalTime:e.approvalTime,reportSha256:r}),V(),B(`تم اعتماد النتيجة نهائياً وتوثيق بصمة SHA-256 في سجل الأحداث؛ المحضر النهائي جاهز للطباعة PDF.`,`success`)}function Xn(){let e=!!L.resultApproved,t=Ye();[`stage-setup`,`stage-results`].forEach(t=>{let n=document.getElementById(t);n&&n.querySelectorAll(`input, select, textarea`).forEach(t=>{t.type!==`file`&&(t.closest&&t.closest(`#appLockSection`)||(t.disabled=e,t.style.opacity=e?`0.65`:``,t.style.cursor=e?`not-allowed`:``))})});let n=document.getElementById(`stage-results`);n&&n.querySelectorAll(`button[data-fn^="setResults"], button[data-fn^="importResults"]`).forEach(t=>{t.disabled=e,t.style.opacity=e?`0.45`:``,t.style.pointerEvents=e?`none`:``});let r=document.getElementById(`stage-setup`);r&&r.querySelectorAll(`button[type="submit"], button[data-fn*="add"], button[data-fn*="remove"], button[data-fn*="delete"], button[data-fn*="openBulk"], button[data-fn*="openEdit"], button[data-fn*="moveCandidate"]`).forEach(t=>{t.disabled=e,t.style.opacity=e?`0.45`:``,t.style.pointerEvents=e?`none`:``});let i=document.getElementById(`votingRulesCard`);if(i){let n=e||t;i.querySelectorAll(`input, select, textarea`).forEach(e=>{e.closest&&e.closest(`#appLockSection`)||(e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``)});let r=document.getElementById(`loadSampleDataBtn`);r&&(r.disabled=n,r.style.opacity=n?`0.45`:``,r.style.pointerEvents=n?`none`:``,r.style.cursor=n?`not-allowed`:``)}let a=document.getElementById(`votingRulesLockedBadge`);a&&a.classList.toggle(`hidden`,!t);let o=document.getElementById(`candidatesCard`);if(o){let n=e||t;o.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``}),o.querySelectorAll(`button`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.45`:``,e.style.pointerEvents=n?`none`:``,e.style.cursor=n?`not-allowed`:``})}let s=document.getElementById(`candidatesLockedBadge`);s&&s.classList.toggle(`hidden`,!t);let c=document.getElementById(`taxonomyCard`);if(c){let n=e||t;c.querySelectorAll(`input, select, button`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``})}let l=document.getElementById(`taxonomyLockedBadge`);l&&l.classList.toggle(`hidden`,!t);let u=document.getElementById(`scheduleCard`);if(u){let n=e||t;u.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``})}let d=document.getElementById(`scheduleLockedBadge`);d&&d.classList.toggle(`hidden`,!t);let f=document.getElementById(`boxesCard`);if(f){let n=e||t;f.querySelectorAll(`input, select, textarea`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.6`:``,e.style.cursor=n?`not-allowed`:``}),f.querySelectorAll(`button`).forEach(e=>{e.disabled=n,e.style.opacity=n?`0.45`:``,e.style.pointerEvents=n?`none`:``,e.style.cursor=n?`not-allowed`:``})}let p=document.getElementById(`boxesLockedBadge`);p&&p.classList.toggle(`hidden`,!t)}function Zn(){return e(L.boxes,L.ballots,L.candidates)}function Qn(e){let t=L.settings||{};return o({ranked:e?.ranked||[],validBallots:e?.validBallots||0,seatRules:t.seatRules||[],listRules:t.listRules||[],quotaRules:t.quotaRules||[],taxonomyOverrides:L.taxonomyOverrides||{}})}function $n(e){let t=document.getElementById(`taxonomyResultsContainer`);if(!t)return;let n=Qn(e);if(!n.hasAny){t.classList.add(`hidden`),t.innerHTML=``;return}let r=(e,t,n=!1,r=`seat`)=>!t||t.length===0?``:`
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
            <h3 class="text-base font-black text-civic-900 border-b border-slate-100 pb-2.5">${a(e)}</h3>
            <div class="overflow-x-auto">
              <table class="w-full text-right text-xs sm:text-sm">
                <thead>
                  <tr class="bg-slate-50 text-slate-700 border-b border-slate-200">
                    ${n?`<th class="p-2.5 font-extrabold">الترتيب</th>`:``}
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
                  ${t.map((e,t)=>{let i=e.status===`ok`?`bg-emerald-50 text-emerald-800 border-emerald-200`:`bg-amber-50 text-amber-900 border-amber-200`,o=e.winnersCount>0?`${e.winnersCount} (${e.pctWinners}%)${e.winnerNames.length&&!e.overridden?` — `+e.winnerNames.map(e=>a(e)).join(`، `):``}`:`0 (0.0%)`,s=e.overrideReason?`<div class="text-[11px] text-civic-800 font-semibold mt-1">📝 ${a(e.overrideReason)}</div>`:``;return`
                      <tr>
                        ${n?`<td class="p-2.5 font-black text-civic-900">#${t+1}</td>`:``}
                        <td class="p-2.5 font-black text-slate-900">${a(e.name)}${s}</td>
                        <td class="p-2.5 text-xs text-slate-600 font-semibold">${a(qt(e))}</td>
                        <td class="p-2.5 font-bold text-slate-700">${e.candidatesCount}</td>
                        <td class="p-2.5 font-black text-civic-900">${e.votes} <span class="text-[11px] font-semibold text-slate-500">(${e.pctVotes}%)</span></td>
                        <td class="p-2.5 text-xs font-bold text-slate-800">${o}</td>
                        <td class="p-2.5"><span class="inline-block whitespace-nowrap px-2 py-0.5 rounded-full border text-[11px] font-extrabold ${i}">${a(e.statusLabel)}</span></td>
                        <td class="p-2.5">
                          <button type="button" data-ev="click" data-fn="openTaxonomyOverrideModal" data-arg="${a(`${r}::${e.name}`)}" ${L.resultApproved?`disabled`:``} class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-extrabold disabled:opacity-40 disabled:cursor-not-allowed">
                            ✏️ تعديل
                          </button>
                        </td>
                      </tr>`}).join(``)}
                </tbody>
              </table>
            </div>
          </div>`,i=(e,t,n)=>{if(!n||n.length===0)return``;let r=n.map((e,n)=>{let r=Array.isArray(e.candidates)?e.candidates:[],i=r.length>0?r.map((e,t)=>`
                <tr>
                  <td class="p-2 font-black text-slate-700">${t+1}</td>
                  <td class="p-2 font-extrabold text-slate-900">${a(e.name)}</td>
                  <td class="p-2 text-xs text-slate-600">${vt(e)||`—`}</td>
                  <td class="p-2 font-black text-civic-900">${e.votes}</td>
                  <td class="p-2 font-bold text-slate-600">${e.pctValid}%</td>
                </tr>`).join(``):`<tr><td colspan="5" class="p-3 text-center text-xs text-slate-400">لا يوجد مرشحون مسجلون في هذا البند</td></tr>`;return`
            <div class="rounded-xl border border-slate-200 bg-slate-50/50 overflow-hidden">
              <div class="px-3.5 py-2.5 bg-slate-100/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div class="font-black text-xs sm:text-sm text-civic-900">
                  ${t===`قائمة`?`المركز #${n+1} — `:``}${a(t)}: ${a(e.name)}
                </div>
                <div class="text-xs font-bold text-slate-700">
                  إجمالي الأصوات: <strong class="text-civic-900">${e.votes}</strong> (${e.pctVotes}%) | المرشحون: <strong>${e.candidatesCount}</strong>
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
                  <tbody class="divide-y divide-slate-100">${i}</tbody>
                </table>
              </div>
            </div>`}).join(``);return`
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
            <h3 class="text-base font-black text-civic-900 border-b border-slate-100 pb-2.5">${a(e)}</h3>
            <div class="space-y-4">${r}</div>
          </div>`};t.innerHTML=[r(`🏛️ ملخص نتائج المناصب أو المقاعد`,n.seats,!1,`seat`),r(`📜 ترتيب القوائم الانتخابية (مجمّعة ومرتبة حسب الأصوات)`,n.lists,!0,`list`),r(`⚖️ ملخص نتائج الكوتا`,n.quotas,!1,`quota`),i(`🏛️ أعلى الأصوات وتجميع المرشحين حسب المنصب / المقعد`,`المرشحون على منصب/مقعد`,n.seats),i(`⚖️ أعلى الأصوات وتجميع المرشحين حسب الكوتا`,`المرشحون على كوتا`,n.quotas),i(`📜 تجميع وترتيب المرشحين حسب القوائم الانتخابية`,`قائمة`,n.lists)].join(``),t.classList.remove(`hidden`)}function Y(){let e=Tn(),t=L.settings,n=In();document.getElementById(`resultsElectionTitle`).textContent=t.title||`النتيجة النهائية للفرز`;let r=n.votingHoursStr?` (${n.votingHoursStr})`:``;document.getElementById(`resultsMetaSubtitle`).textContent=`تاريخ الانتخابات: ${n.electionDateStr}${r} | بدء الفرز: ${n.startStr} | نهاية الفرز: ${n.endStr}`;let i=!!(L.tallyFinished||L.resultApproved),s=!!L.resultApproved,c=document.getElementById(`openPrintPreviewBtn`);c&&(c.disabled=!i,c.classList.toggle(`opacity-50`,!i),c.style.opacity=i?`1`:`0.45`,c.style.cursor=i?`pointer`:`not-allowed`,c.title=s?`معاينة وطباعة محضر الفرز النهائي المعتمد (PDF)`:i?`معاينة وطباعة النتيجة الأولية (PDF)`:`اضغط «إنهاء عملية الفرز» أسفل الصفحة لتفعيل المعاينة والطباعة`,c.innerHTML=s?`🖨️ معاينة وطباعة محضر الفرز المعتمد / PDF`:i?`🖨️ معاينة وطباعة النتيجة الأولية / PDF`:`🖨️ معاينة وطباعة محضر الفرز / PDF`);let l=document.getElementById(`resultApprovalStatusBox`),u=document.getElementById(`resultApprovalStatusText`),d=document.getElementById(`resultApprovalStatusBadge`),f=document.getElementById(`finishTallyProcessBtn`),p=document.getElementById(`postFinishActionsBox`);f&&f.classList.toggle(`hidden`,i),p&&p.classList.toggle(`hidden`,!i||s),l&&u&&d&&(s?(l.classList.remove(`hidden`),l.className=`p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2`,u.textContent=`✅ تم اعتماد النتيجة نهائياً (${t.committeeDecisionType||`اعتماد النتيجة وإعلانها`}) بتاريخ ${n.approvalStr||n.endStr} — كافة الخانات مغلقة للقراءة فقط.`,d.textContent=`معتمد نهائياً 🔒`,d.className=`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-700 text-white`):i?(l.classList.remove(`hidden`),l.className=`p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2`,u.textContent=`⏳ تم إنهاء عملية الفرز (${n.endStr}) — التقرير جاهز للطباعة كـ "نتيجة أولية"، ويمكنك الاعتماد النهائي أو إعادة فتح الفرز.`,d.textContent=`نتيجة أولية`,d.className=`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-500 text-slate-950`):l.classList.add(`hidden`));let m=document.getElementById(`quorumAlertBanner`);e.quorumMet?m.classList.add(`hidden`):(m.classList.remove(`hidden`),document.getElementById(`quorumAlertText`).textContent=`إجمالي الحضور الفعلي (${e.totalBallots} ورقة) أقل من الحد الأدنى المطلوب للنصاب القانوني (${e.quorumMin} ورقة). لذلك تم عرض نتائج الفرز دون إعلان فائزين، ويُرجى تدوين قرار اللجنة أدناه.`);let h=document.getElementById(`resultsSummaryGrid`);h.className=e.turnoutPct===null?`grid grid-cols-2 md:grid-cols-4 gap-3`:`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3`,h.innerHTML=`
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <span class="text-xs font-bold text-slate-500 block">إجمالي الأوراق</span>
          <span class="text-2xl font-black text-civic-900 mt-1 block">${e.totalBallots}</span>
        </div>
        <div class="bg-emerald-50 rounded-2xl border border-emerald-200 p-4 shadow-sm">
          <span class="text-xs font-bold text-emerald-700 block">الأصوات الصحيحة</span>
          <span class="text-2xl font-black text-emerald-800 mt-1 block">${e.validBallots}</span>
        </div>
        <div class="bg-amber-50 rounded-2xl border border-amber-200 p-4 shadow-sm">
          <span class="text-xs font-bold text-amber-700 block">الأوراق الفارغة</span>
          <span class="text-2xl font-black text-amber-800 mt-1 block">${e.blankBallots}</span>
        </div>
        <div class="bg-rose-50 rounded-2xl border border-rose-200 p-4 shadow-sm">
          <span class="text-xs font-bold text-rose-700 block">الأصوات الباطلة</span>
          <span class="text-2xl font-black text-rose-800 mt-1 block">${e.invalidBallots}</span>
        </div>
        ${e.turnoutPct===null?``:`
        <div class="bg-civic-50 rounded-2xl border border-civic-200 p-4 shadow-sm">
          <span class="text-xs font-bold text-civic-700 block">نسبة الحضور</span>
          <span class="text-2xl font-black text-civic-900 mt-1 block">${e.turnoutPct}%</span>
        </div>`}
      `;let g=`عدد المقاعد المطلوبة: ${t.winnersCount||1}`;e.requiredMinVotes>0&&(g+=` | الحد الأدنى المطلوب للفوز: ${e.requiredMinVotes} صوت`),document.getElementById(`resultsRuleSummary`).textContent=g;let _=document.getElementById(`resultsTableBody`);_.innerHTML=e.ranked.map((e,t)=>{let n=L.statusOverrides[e.id]||`auto`;return`
          <tr class="${e.finalStatus===`winner`?`bg-emerald-50/60`:e.finalStatus===`runoff`?`bg-amber-50/60`:``}">
            <td class="p-3 font-black text-slate-900">${t+1}</td>
            <td class="p-3 font-extrabold text-slate-900">${a(e.name)}</td>
            <td class="p-3 text-xs">${vt(e)||`<span class="text-slate-400">—</span>`}</td>
            <td class="p-3 text-slate-600 font-semibold">${a(e.symbol||`-`)}</td>
            <td class="p-3 font-black text-civic-900 text-base">${e.votes}</td>
            <td class="p-3 font-extrabold ${e.invalidVotes>0?`text-rose-700`:`text-slate-400`}">${e.invalidVotes||0}</td>
            <td class="p-3 font-bold text-slate-700">${e.pctValid}%</td>
            <td class="p-3">${Pn(e.finalStatus)}</td>
            <td class="p-3">
              <select aria-label="تعديل حالة المرشح ${a(e.name)}" data-ev="change" data-fn="setCandidateStatusOverride" data-arg="${a(e.id)}" data-val="value" class="text-xs font-bold py-1.5 px-2.5 rounded-lg whitespace-nowrap min-w-[130px]">
                <option value="auto" ${n===`auto`?`selected`:``}>تلقائي (${Fn(e.autoStatus)})</option>
                <option value="winner" ${n===`winner`?`selected`:``}>فائز</option>
                <option value="runoff" ${n===`runoff`?`selected`:``}>إعادة</option>
                <option value="lost" ${n===`lost`?`selected`:``}>لم يوفق</option>
              </select>
            </td>
          </tr>`}).join(``),$n(e);let v=document.getElementById(`resultsBoxesSection`),ee=document.getElementById(`resultsBoxesGrid`),y=document.getElementById(`resultsBoxesCandidatesWrap`);if(t.boxMode===`multiple`&&L.boxes.length>1){v.classList.remove(`hidden`);let n=Zn();ee.innerHTML=L.boxes.map(e=>{let t=n[e.id];return`
            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="font-black text-sm text-civic-900">${a(e.name)}</div>
              <div class="text-xs text-slate-600">الإجمالي: <strong>${t.totalBallots}</strong> | صحيح: <strong>${t.validBallots}</strong> | فارغ: <strong>${t.blankBallots}</strong> | باطل: <strong>${t.invalidBallots}</strong></div>
            </div>`}).join(``),y&&(L.boxes.length>1&&e.ranked.length>0?(y.classList.remove(`hidden`),y.innerHTML=`
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h4 class="text-sm font-black text-civic-900">نتائج وترتيب المرشحين في كل صندوق على حدة</h4>
                <span class="text-xs text-slate-500">ترتيب مستقل للمرشحين داخل كل صندوق حسب الأصوات الصحيحة (الأصوات غير الصحيحة منفصلة ولا تُحتسب)</span>
              </div>
              <div class="space-y-4">${L.boxes.map(e=>{let r=n[e.id],i=r.ranked.map((e,t)=>`
                <tr class="hover:bg-slate-50">
                  <td class="p-2.5 font-black text-slate-700">${t+1}</td>
                  <td class="p-2.5 font-black text-slate-900">
                    <div>${a(e.name)}</div>
                    ${vt(e)}
                  </td>
                  <td class="p-2.5 text-slate-600 font-semibold">${a(e.symbol||`-`)}</td>
                  <td class="p-2.5 font-black text-civic-900 text-sm">${e.votes}</td>
                  <td class="p-2.5 font-extrabold ${e.invalidVotes>0?`text-rose-700`:`text-slate-400`}">${e.invalidVotes}</td>
                  <td class="p-2.5 font-bold text-slate-700">${e.pctValid}%</td>
                </tr>`).join(``),s=o({ranked:r.ranked,validBallots:r.validBallots,seatRules:t.seatRules||[],listRules:t.listRules||[],quotaRules:t.quotaRules||[]}),c=(e,t,n=!1)=>!t||t.length===0?``:`
                  <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                    <div class="text-[11px] font-black text-civic-900">${a(e)}</div>
                    <div class="space-y-1">
                      ${t.map((e,t)=>{let r=e.candidates&&e.candidates[0]&&e.candidates[0].votes>0?` — الأعلى: ${a(e.candidates[0].name)} (${e.candidates[0].votes})`:``;return`<div class="text-[11px] text-slate-700 flex flex-wrap items-center justify-between gap-1">
                          <span class="font-bold">${n?`#${t+1} `:``}${a(e.name)}</span>
                          <span class="font-black text-civic-900">${e.votes} صوت (${e.pctVotes}%)${r}</span>
                        </div>`}).join(``)}
                    </div>
                  </div>`,l=s.hasAny?`<div class="p-3 bg-slate-50/40 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    ${c(`🏛️ أعلى الأصوات للمناصب في الصندوق`,s.seats,!1)}
                    ${c(`📜 ترتيب القوائم في الصندوق`,s.lists,!0)}
                    ${c(`⚖️ أعلى الأصوات للكوتا في الصندوق`,s.quotas,!1)}
                  </div>`:``;return`
                <div class="rounded-xl border border-slate-200 overflow-hidden bg-white">
                  <div class="bg-slate-50 border-b border-slate-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div class="font-black text-sm text-civic-900">📦 ${a(e.name)}</div>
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
                  ${l}
                </div>`}).join(``)}</div>`):(y.classList.add(`hidden`),y.innerHTML=``))}else v.classList.add(`hidden`),y&&(y.classList.add(`hidden`),y.innerHTML=``);let te=document.getElementById(`committeeDecisionTypeSelect`);te&&(te.value=t.committeeDecisionType||`اعتماد النتيجة وإعلانها`),document.getElementById(`committeeDecisionInput`).value=t.committeeDecision||``;let b=document.getElementById(`resultsTallyEndDate`),x=document.getElementById(`resultsTallyEndTime`);b&&(b.value=t.tallyEndDate||F()),x&&(x.value=t.tallyEndTime||I());let S=document.getElementById(`resultsApprovalDate`),C=document.getElementById(`resultsApprovalTime`);S&&(S.value=t.approvalDate||F()),C&&(C.value=t.approvalTime||I());let w=document.getElementById(`resultsCommitteeList`);w.innerHTML=L.committeeMembers.length>0?L.committeeMembers.map(e=>`<div>• <strong>${a(e.name)}</strong> (${a(e.role)})</div>`).join(``):`<span class="text-slate-400">لم تُسجّل بيانات أعضاء اللجنة.</span>`;let ne=document.getElementById(`resultsObserversList`);ne.innerHTML=L.observers.length>0?L.observers.map(e=>`<div>• <strong>${a(e.name)}</strong> — ${a(e.role)}${e.note?` (${a(e.note)})`:``}</div>`).join(``):`<span class="text-slate-400">لم يُسجّل حضور مراقبين أو مرشحين.</span>`,nr(),rr()}function er(e,t){if(L.resultApproved)return;L.reconciliation&&typeof L.reconciliation==`object`||(L.reconciliation={});let n=t===``?null:parseInt(t,10),r=n!==null&&Number.isInteger(n)&&n>=0?n:null,i=L.reconciliation[e]||{};L.reconciliation[e]={...i,physicalCount:r,updatedAt:new Date().toISOString()};let a=L.ballots.filter(t=>t.boxId===e).length;R(),P(`RECONCILIATION_SET`,e,{boxId:e,physicalCount:r,recordedCount:a,matched:r!==null&&r===a}),nr()}function tr(e){if(L.resultApproved)return;let t=document.getElementById(`recOverrideReason_${e}`),n=t?t.value.trim():``;if(!n){B(`يرجى كتابة سبب التجاوز قبل الحفظ.`,`warning`),t&&t.focus();return}L.reconciliation&&typeof L.reconciliation==`object`||(L.reconciliation={});let r=L.reconciliation[e]||{},i=L.ballots.filter(t=>t.boxId===e).length;L.reconciliation[e]={...r,overrideReason:n,updatedAt:new Date().toISOString()},J(`reconciliation_override`,`⚠️ تجاوز فرق مطابقة الصندوق`,`${e}: ${n}`),R(),P(`RECONCILIATION_OVERRIDE`,e,{boxId:e,physicalCount:r.physicalCount??null,recordedCount:i,reason:n}),nr(),B(`تم حفظ مبرر التجاوز وتسجيله في سجل الأحداث.`,`info`)}function nr(){let e=document.getElementById(`reconciliationBoxesList`),t=document.getElementById(`reconciliationStatusBadge`);if(!e||!t)return;let n=ce(L.boxes,L.ballots,L.reconciliation);n.allClear?(t.className=`px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800`,t.textContent=`المطابقة مكتملة ✓`):(t.className=`px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800`,t.textContent=`تتطلب المطابقة قبل الاعتماد`);let r=new Map;if(Array.isArray(L.mergedFromSources))for(let e of L.mergedFromSources)for(let t of e.boxIds||[])r.set(t,e.deviceId);let i=L.deviceReportedReconciliation&&typeof L.deviceReportedReconciliation==`object`?L.deviceReportedReconciliation:{};e.innerHTML=n.boxes.map(e=>{let t=a(e.boxId),n=r.get(e.boxId),o=i[e.boxId],s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">بانتظار الإدخال</span>`;e.status===`matched`?s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800">مطابق ✓</span>`:e.status===`mismatch_blocked`?s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-800">فرق: ${e.diff>0?`+`+e.diff:e.diff} (مقفل)</span>`:e.status===`mismatch_overridden`&&(s=`<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800">فرق مبرر: ${e.diff>0?`+`+e.diff:e.diff}</span>`);let c=e.status===`mismatch_blocked`||e.status===`mismatch_overridden`,l=o&&typeof o.physicalCount==`number`&&e.physicalCount!==null&&o.physicalCount!==e.physicalCount,u=o&&typeof o.physicalCount==`number`&&e.physicalCount===null;return`
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="text-xs sm:text-sm font-extrabold text-slate-900">
                ${a(e.boxName)}
                <span class="text-xs font-semibold text-slate-600">(المسجل: ${e.recordedCount} ورقة)</span>
                ${n?`<span class="mr-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-civic-100 text-civic-900">جهاز: ${a(n.slice(0,8))}</span>`:``}
              </div>
              ${s}
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <label for="recPhysical_${t}" class="text-xs font-bold text-slate-700">العدد الورقي الفعلي:</label>
              <input type="number" id="recPhysical_${t}" min="0" value="${e.physicalCount===null?e.recordedCount:e.physicalCount}" data-ev="change" data-fn="updateBoxPhysicalCount" data-arg="${t}" data-val="value" placeholder="أدخل العدد الورقي..." class="w-36 text-xs font-bold" ${L.resultApproved?`disabled`:``}>
              ${e.physicalCount===null&&!L.resultApproved?`<button type="button" data-ev="click" data-fn="confirmBoxPhysicalCount" data-arg="${t}" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold">✓ تأكيد</button>`:``}
            </div>
            ${u?`<p class="text-[11px] font-semibold text-slate-600">ℹ️ العدد المُبلّغ من الجهاز المُصدِّر (معلوماتي فقط): ${o.physicalCount} — يلزم إدخال وتأكيد المنسق.</p>`:``}
            ${l?`<p class="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">⚠️ ملاحظة: الجهاز المُصدِّر (${a(o.deviceId.slice(0,8))}) سجّل عدداً ورقياً (${o.physicalCount}) يختلف عن إدخال المنسق (${e.physicalCount}).</p>`:``}
            ${c?`
              <div class="flex flex-wrap items-center gap-2 pt-1">
                <input type="text" id="recOverrideReason_${t}" aria-label="سبب تجاوز فرق الصندوق" value="${a(e.overrideReason)}" placeholder="اكتب سبب الفرق لتبرير التجاوز..." class="flex-1 min-w-0 text-xs font-semibold" ${L.resultApproved?`disabled`:``}>
                <button type="button" data-ev="click" data-fn="saveReconciliationOverride" data-arg="${t}" class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold" ${L.resultApproved?`disabled`:``}>حفظ التبرير</button>
              </div>
            `:``}
          </div>
        `}).join(``)}function rr(){let e=document.getElementById(`mergeSourcesCard`),t=document.getElementById(`mergeSourcesList`),n=document.getElementById(`mergeSourcesBadge`);if(!e||!t||!n)return;let r=L.mergedFromSources;!Array.isArray(r)||r.length===0?e.classList.add(`hidden`):(e.classList.remove(`hidden`),n.textContent=`${r.length} جهاز`,t.innerHTML=r.map((e,t)=>{let n=e.signatureStatus===`signed`?`<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold">موقّع ECDSA ✓</span>`:`<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-extrabold">غير موقّع (unsigned)</span>`,r=e.keyRotated?`<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-extrabold">🔑 مفتاح مُعاد توليده</span>`:``;return`
          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="font-extrabold text-slate-900">جهاز #${t+1}: ${a(e.deviceId)}</span>
              <span class="text-slate-600 mr-2">الصناديق: ${a((e.boxIds||[]).join(`, `))} | الأوراق: ${e.ballotCount}</span>
            </div>
            <div class="flex items-center gap-1.5">${r}${n}</div>
          </div>
        `}).join(``))}function ir(){let e=ce(L.boxes,L.ballots,L.reconciliation),t={matched:`مطابق ✓`,overridden:`تجاوز مبرر`,mismatch:`فرق غير مبرر`,pending:`بانتظار المطابقة`};return(e.perBox||[]).map(e=>({boxName:e.boxName,recordedCount:e.recordedCount,physicalCount:e.physicalCount===null?null:e.physicalCount,diff:e.diff===null?null:e.diff,statusLabel:t[e.status]||e.status,overrideReason:e.overrideReason||``}))}function ar(){let e=new Map((L.candidates||[]).map(e=>[e.id,e.name+(e.symbol?` (${e.symbol})`:``)]));return(Array.isArray(L.events)?L.events:[]).filter(e=>e&&e.type===`STATUS_OVERRIDE`&&e.payload).map(t=>({candidateName:e.get(t.payload.candidateId)||t.payload.candidateId||`-`,prevStatus:Fn(t.payload.previousValue||t.payload.prevStatus||`auto`),newStatus:Fn(t.payload.newValue||t.payload.newStatus||`auto`),reason:t.payload.reason||`-`,ts:t.ts||`-`}))}async function or(e=!1){let t=Tn(),n=L.settings,r=In(),s=t.ranked.reduce((e,t)=>e+t.votes,0),c=t.ranked.reduce((e,t)=>e+(t.invalidVotes||0),0),l=L.approvedReportSha256||await Jn(),u=await i(`./fakhr-sm.jpg`),d=t.ranked.map((e,t)=>{let n=e.finalStatus===`winner`?`background:#ecfdf5;color:#065f46;`:e.finalStatus===`runoff`?`background:#fffbeb;color:#92400e;`:`color:#334155;`,r=(e.invalidVotes||0)>0?`font-weight:800;color:#9f1239;background:#fff1f2;`:`color:#94a3b8;`,i=yt(e);return`
        <tr>
          <td style="font-weight:800;">${t+1}</td>
          <td style="text-align:right;font-weight:800;color:#0f172a;">${a(e.name)}${i?`<div style="font-size:10px;color:#475569;font-weight:600;margin-top:2px;">${a(i)}</div>`:``}</td>
          <td>${a(e.symbol||`-`)}</td>
          <td style="font-weight:900;font-size:14px;color:#102a43;">${e.votes}</td>
          <td style="${r}">${e.invalidVotes||0}</td>
          <td style="font-weight:700;">${e.pctValid}%</td>
          <td style="font-weight:800;${n}">${a(Fn(e.finalStatus))}</td>
        </tr>`}).join(``),f=n.boxMode===`multiple`&&L.boxes.length>1?(()=>{let e=Zn(),r=`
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
              ${L.boxes.map(t=>{let n=e[t.id];return`
                  <tr>
                    <td style="font-weight:700;">${a(t.name)}${Number(t.capacity)>0?` <span style="font-weight:600;color:#475569;font-size:11px;">(السعة: ${Number(t.capacity)})</span>`:``}</td>
                    <td style="font-weight:700;">${n.totalBallots}</td>
                    <td>${n.validBallots}</td>
                    <td>${n.blankBallots}</td>
                    <td>${n.invalidBallots}</td>
                  </tr>`}).join(``)}
            </tbody>
          </table>`;return L.boxes.length<=1||t.ranked.length===0?r:r+L.boxes.map(t=>{let r=e[t.id],i=r.ranked.map((e,t)=>{let n=e.invalidVotes>0?`font-weight:800;color:#9f1239;background:#fff1f2;`:`color:#94a3b8;`;return`
              <tr>
                <td style="font-weight:800;">${t+1}</td>
                <td style="text-align:right;font-weight:800;color:#0f172a;">${a(e.name)}</td>
                <td>${a(e.symbol||`-`)}</td>
                <td style="font-weight:900;font-size:13px;color:#102a43;">${e.votes}</td>
                <td style="${n}">${e.invalidVotes}</td>
                <td style="font-weight:700;">${e.pctValid}%</td>
              </tr>`}).join(``),s=o({ranked:r.ranked,validBallots:r.validBallots,seatRules:n.seatRules||[],listRules:n.listRules||[],quotaRules:n.quotaRules||[]}),c=(e,t,n=!1)=>{if(!t||t.length===0)return``;let r=t.map((e,t)=>{let r=e.candidates&&e.candidates[0]&&e.candidates[0].votes>0?` — الأعلى: ${a(e.candidates[0].name)} (${e.candidates[0].votes})`:``;return`${n?`#${t+1} `:``}${a(e.name)}: ${e.votes} (${e.pctVotes}%)${r}`}).join(` | `);return`<div style="font-size:10.5px;color:#334155;margin-top:3px;"><strong>${a(e)}:</strong> ${r}</div>`},l=s.hasAny?`<div style="padding:6px 10px;background:#f8fafc;border:1px solid #cbd5e1;border-top:none;border-radius:0 0 6px 6px;">
                ${c(`المناصب في الصندوق`,s.seats,!1)}
                ${c(`ترتيب القوائم في الصندوق`,s.lists,!0)}
                ${c(`الكوتا في الصندوق`,s.quotas,!1)}
              </div>`:``;return`
            <div style="margin-top:12px;page-break-inside:avoid;break-inside:avoid;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;background:#f8fafc;border:1px solid #cbd5e1;border-bottom:none;padding:6px 10px;border-radius:6px 6px 0 0;">
                <span style="font-weight:900;color:#102a43;font-size:12.5px;">نتائج وترتيب المرشحين في: ${a(t.name)}</span>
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
              ${l}
            </div>`}).join(``)})():``,p=`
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
            ${(L.committeeMembers.length>0?L.committeeMembers:[{name:``,role:`رئيس لجنة الفرز`},{name:``,role:`عضو لجنة الفرز`},{name:``,role:`عضو لجنة الفرز`}]).map((e,t)=>`
              <tr>
                <td>${t+1}</td>
                <td style="text-align:right;font-weight:700;height:34px;">${a(e.name)}</td>
                <td style="font-weight:700;color:#102a43;">${a(e.role)}</td>
                <td style="height:34px;"></td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `,m=L.observers.length>0?`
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
            ${L.observers.map((e,t)=>`
              <tr>
                <td>${t+1}</td>
                <td style="text-align:right;font-weight:700;">${a(e.name)}</td>
                <td>${a(e.role)}</td>
                <td>${a(e.note||`-`)}</td>
                <td style="height:32px;"></td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `:``,h=ir(),g=h.length>0?`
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
            ${h.map(e=>`
              <tr>
                <td style="text-align:right;font-weight:700;">${a(e.boxName)}</td>
                <td>${e.recordedCount}</td>
                <td>${e.physicalCount===null?`غير مُدخل`:e.physicalCount}</td>
                <td style="font-weight:700;${e.diff&&e.diff!==0?`color:#9f1239;`:``}">${e.diff===null?`-`:e.diff>0?`+${e.diff}`:e.diff}</td>
                <td style="font-weight:800;">${a(e.statusLabel)}</td>
                <td style="text-align:right;">${a(e.overrideReason||`-`)}</td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `:``,_=ar(),v=_.length>0?`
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
            ${_.map((e,t)=>`
              <tr>
                <td>${t+1}</td>
                <td style="text-align:right;font-weight:700;">${a(e.candidateName)}</td>
                <td>${a(e.prevStatus)}</td>
                <td style="font-weight:800;">${a(e.newStatus)}</td>
                <td style="text-align:right;">${a(e.reason)}</td>
                <td style="font-size:10px;">${a(e.ts)}</td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `:``,ee=Array.isArray(L.pauseLogs)&&L.pauseLogs.length>0?`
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
            ${L.pauseLogs.map((e,t)=>`
              <tr>
                <td>${t+1}</td>
                <td style="text-align:right;font-weight:700;">${a(e.reason||`-`)}</td>
                <td>${a([e.pausedDate,e.pausedAt].filter(Boolean).join(` `)||`-`)}</td>
                <td>${a([e.resumedDate,e.resumedAt].filter(Boolean).join(` `)||`متوقف حالياً`)}</td>
              </tr>`).join(``)}
          </tbody>
        </table>
      `:``,y=t.quorumMet?``:`
        <div class="alert-box">
          ⚠️ تنبيه عدم اكتمال النصاب القانوني: إجمالي الحضور الفعلي (${t.totalBallots} ورقة) أقل من الحد الأدنى المطلوب للنصاب (${t.quorumMin} ورقة)، لذا لم يتم إعلان فائزين وتُعرض نتيجة الفرز لقرار اللجنة.
        </div>
      `,te=n.committeeDecisionType||`اعتماد النتيجة وإعلانها`,b=n.committeeDecision&&n.committeeDecision.trim()?`<p style="margin:6px 0 0;white-space:pre-line;font-weight:600;">${a(n.committeeDecision.trim())}</p>`:`<p style="margin:6px 0 0;color:#475569;font-weight:600;">لا توجد ملاحظات او قرارات اضافية</p>`,x=`<p style="margin:6px 0 0;font-weight:900;color:#102a43;">القرار: ${a(te)}</p>${b}`,S=[];if(r.electionDateStr&&r.electionDateStr.trim()&&r.electionDateStr!==`غير محدد`&&S.push({label:`تاريخ الانتخابات`,html:`<strong>${a(r.electionDateStr)}</strong>`}),r.votingHoursStr&&S.push({label:`مواعيد التصويت باللجان`,html:`<strong>${a(r.votingHoursStr)}</strong>`}),S.push({label:`عدد المرشحين / المقاعد`,html:`<strong>${L.candidates.length}</strong> مرشح — <strong>${n.winnersCount||1}</strong> ${(n.winnersCount||1)===1?`مقعد مطلوب`:`مقاعد مطلوبة`}`}),r.startStr&&r.startStr.trim()&&r.startStr!==`غير محدد`&&S.push({label:`بدء عملية الفرز`,html:`<strong>${a(r.startStr)}</strong>`}),r.endStr&&r.endStr.trim()&&r.endStr!==`غير محدد`&&S.push({label:`نهاية عملية الفرز`,html:`<strong>${a(r.endStr)}</strong>`}),t.quorumEnabled&&t.quorumMin>0&&S.push({label:`الحد الأدنى للنصاب`,html:`<strong>${t.quorumMin}</strong> ورقة / ناخب <span style="font-weight:800;color:${t.quorumMet?`#065f46`:`#9f1239`};">(${t.quorumMet?`مكتمل ✓`:`غير مكتمل ✗`})</span>`}),n.minVotesType&&n.minVotesType!==`none`&&t.requiredMinVotes>0){let e=``;n.minVotesType===`fixed`?e=`<strong>${t.requiredMinVotes}</strong> صوت (رقم ثابت)`:n.minVotesType===`pct_valid`?e=`<strong>${t.requiredMinVotes}</strong> صوت (${a(String(n.minVotesValue||0))}% من الأصوات الصحيحة)`:n.minVotesType===`pct_attendees`?e=`<strong>${t.requiredMinVotes}</strong> صوت (${a(String(n.minVotesValue||0))}% من إجمالي الحضور)`:n.minVotesType===`pct_eligible`&&t.eligible>0&&(e=`<strong>${t.requiredMinVotes}</strong> صوت (${a(String(n.minVotesValue||0))}% ممن لهم حق التصويت)`),e&&S.push({label:`عدد الأصوات اللازمة للفوز`,html:e})}let C=sn();C&&S.push({label:`ضابط الاختيارات بالورقة`,html:`<strong>${a(C)}</strong>`});let w=n.boxMode===`multiple`?`صناديق متعددة (${L.boxes.length} ${L.boxes.length===1?`صندوق`:`صناديق`})`:`صندوق واحد`;S.push({label:`نظام صناديق الاقتراع`,html:`<strong>${a(w)}</strong>`}),t.eligible>0&&S.push({label:`من لهم حق التصويت`,html:`<strong>${t.eligible}</strong> ناخب`}),t.turnoutPct!==null&&S.push({label:`نسبة الحضور (المشاركة)`,html:`<strong>${t.turnoutPct}%</strong> (${t.totalBallots} من ${t.eligible})`});let T=Array.isArray(L.events)?L.events.length:0,re=T>0?L.events[T-1].hash:`0`.repeat(64),ie=await ne({chainHead:re,eventCount:T});S.push({label:`إيصال إغلاق السجل`,html:`<strong style="font-family:monospace;">${a(ie.checksum)}</strong> (${ie.eventCount} حدث • <span style="font-family:monospace;">${a(ie.chainHead.slice(0,16))}…</span>)`});let ae=``;for(let e=0;e<S.length;e+=2){let t=S[e],n=S[e+1];ae+=n?`
        <tr>
          <td class="lbl">${t.label}</td>
          <td>${t.html}</td>
          <td class="lbl">${n.label}</td>
          <td>${n.html}</td>
        </tr>`:`
        <tr>
          <td class="lbl">${t.label}</td>
          <td colspan="3">${t.html}</td>
        </tr>`}let oe=e?`<script>window.onload = function () { setTimeout(function () { window.print(); }, 350); };<\/script>`:``,se=(()=>{let e=Qn(t);if(!e.hasAny)return``;let n=(e,t)=>!t||t.length===0?``:`
            <h3>${a(e)}</h3>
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
                ${t.map(e=>`
                  <tr>
                    <td style="text-align:right;font-weight:800;">${a(e.name)}${e.overrideReason?`<div style="font-size:10px;color:#102a43;font-weight:600;margin-top:2px;">📝 ${a(e.overrideReason)}</div>`:``}</td>
                    <td>${a(qt(e))}</td>
                    <td>${e.candidatesCount}</td>
                    <td style="font-weight:800;">${e.votes} (${e.pctVotes}%)</td>
                    <td style="text-align:right;">${e.winnersCount} (${e.pctWinners}%)${e.winnerNames.length&&!e.overridden?` — `+e.winnerNames.map(a).join(`، `):``}</td>
                    <td style="font-weight:800;">${a(e.statusLabel)}</td>
                  </tr>`).join(``)}
              </tbody>
            </table>`;return[n(`نتائج المناصب أو المقاعد`,e.seats),n(`نتائج القوائم الانتخابية`,e.lists),n(`نتائج الكوتا`,e.quotas)].join(``)})();return`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>محضر فرز - ${a(n.title||`الانتخابات`)}</title>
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
              <div class="rh-title">${a(n.title||`محضر فرز أصوات الانتخابات`)}</div>
              <div class="rh-md5">بصمة SHA-256 للمحضر (${L.resultApproved?`محفوظة عند الاعتماد`:`أولية`}): <code>${l}</code></div>
            </div>
          </td>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="layout-cell">
      <div class="doc-header">
        ${L.resultApproved?`<span class="doc-badge">وثيقة رسمية — محضر فرز وإعلان نتيجة معتمدة</span>`:`<span class="doc-badge" style="background:#d97706;">نتيجة أولية — غير معتمدة نهائياً</span>`}
        <h1>${a(n.title||`محضر فرز أصوات الانتخابات`)}</h1>
      </div>

      <table class="meta-table">${ae}
      </table>

      <p class="preamble">
        أُغلق باب التصويت وتم فتح صناديق الاقتراع ومراجعة أوراق التصويت ورقةً تلو الأخرى بحضور رئيس وأعضاء لجنة الفرز والحاضرين الموقّعين أدناه، وقد أسفرت أعمال الفرز والحصر العددي عن النتائج التالية:
      </p>

      ${y}

      <div class="summary-grid" style="${t.turnoutPct===null?`grid-template-columns: repeat(4, 1fr);`:``}">
        <div class="summary-box"><span>إجمالي الأوراق المفروزة</span><strong>${t.totalBallots}</strong></div>
        <div class="summary-box valid"><span>الأصوات الصحيحة</span><strong>${t.validBallots}</strong></div>
        <div class="summary-box blank"><span>الأوراق الفارغة</span><strong>${t.blankBallots}</strong></div>
        <div class="summary-box invalid"><span>الأصوات الباطلة</span><strong>${t.invalidBallots}</strong></div>
        ${t.turnoutPct===null?``:`<div class="summary-box"><span>نسبة الحضور</span><strong>${t.turnoutPct}%</strong></div>`}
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
          ${d}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="3" style="text-align:right;">إجمالي الأصوات الممنوحة للمرشحين</td>
            <td>${s}</td>
            <td style="color:#9f1239;">${c}</td>
            <td>100%</td>
            <td>—</td>
          </tr>
        </tfoot>
      </table>

      ${se}
      ${f}
      ${g}
      ${v}
      ${ee}

      <div class="decision-box">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;border-bottom:1px solid #cbd5e1;padding-bottom:5px;margin-bottom:4px;">
          <strong style="color:#102a43;">قرار وملاحظات لجنة الفرز:</strong>
          ${r.approvalStr?`<span style="font-size:11.5px;color:#334155;font-weight:700;">تاريخ وساعة الاعتماد والإعلان: <strong style="color:#102a43;">${a(r.approvalStr)}</strong></span>`:``}
        </div>
        ${x}
      </div>

      ${p}
      ${m}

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
                ${u?`<img src="${u}" alt="محمد فؤاد فخرالدين" />`:``}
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
  ${oe}
</body>
</html>`}async function sr(){if(!L.tallyFinished&&!L.resultApproved){B(`يرجى الضغط على "إنهاء عملية الفرز" أولاً لتفعيل معاينة وطباعة المحضر.`,`warning`);return}let e=await or(!1),t=document.getElementById(`printPreviewFrame`);if(document.getElementById(`printPreviewModal`).classList.remove(`hidden`),t)try{let n=t.contentWindow.document;n.open(),n.write(e),n.close()}catch{t.srcdoc=e}}function cr(){document.getElementById(`printPreviewModal`).classList.add(`hidden`)}async function lr(){let e=document.getElementById(`printPreviewModal`),t=document.getElementById(`printPreviewFrame`);if(e&&!e.classList.contains(`hidden`)&&t&&t.contentWindow)try{t.contentWindow.focus(),t.contentWindow.print();return}catch{}let n=await or(!1);try{let e=document.getElementById(`hiddenPrintFrame`),t=e.contentWindow.document;t.open(),t.write(n),t.close(),setTimeout(()=>{e.contentWindow.focus(),e.contentWindow.print()},350)}catch{ur()}}async function ur(){let e=await or(!0),t=new Blob([e],{type:`text/html;charset=utf-8`}),n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=Ie(`official_minutes_html`,`html`),document.body.appendChild(r),r.click(),document.body.removeChild(r),setTimeout(()=>URL.revokeObjectURL(n),1e3),B(`تم تحميل ملف محضر الفرز؛ افتحه في المتصفح للطباعة أو الحفظ كـ PDF.`,`success`)}function dr(){let e=Tn(),t=L.settings,n=In(),r=[`محضر فرز أصوات: ${t.title||`الانتخابات`}`,`تاريخ الانتخابات: ${n.electionDateStr}`,...n.votingHoursStr?[`مواعيد التصويت: ${n.votingHoursStr}`]:[],`بدء الفرز: ${n.startStr} | نهاية الفرز: ${n.endStr}`,`----------------------------------------`,`إجمالي الأوراق المفروزة: ${e.totalBallots}`,`الأصوات الصحيحة: ${e.validBallots}`,`الأوراق الفارغة: ${e.blankBallots}`,`الأصوات الباطلة: ${e.invalidBallots}`,`----------------------------------------`,`نتائج المرشحين:`];e.ranked.forEach((e,t)=>{let n=(e.invalidVotes||0)>0?` | غير صحيح: ${e.invalidVotes}`:``;r.push(`${t+1}. ${e.name}${e.symbol?` (`+e.symbol+`)`:``}: ${e.votes} صوت صحيح (${e.pctValid}%)${n} - [${Fn(e.finalStatus)}]`)}),t.committeeDecision&&t.committeeDecision.trim()&&(r.push(`----------------------------------------`),r.push(`قرار اللجنة: ${t.committeeDecision.trim()}`)),r.push(`----------------------------------------`),r.push(`تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me), واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه`);let i=r.join(`
`),a=document.createElement(`textarea`);a.value=i,a.style.position=`fixed`,a.style.opacity=`0`,document.body.appendChild(a),a.select();try{document.execCommand(`copy`),B(`تم نسخ نص المحضر إلى الحافظة بنجاح`,`success`)}catch{B(`تعذر النسخ التلقائي، يمكنك تحديد النص يدوياً.`,`warning`)}document.body.removeChild(a)}async function fr(){let e=Tn(),t=L.settings,n=In(),r=L.approvedReportSha256||await Jn(),i=Array.isArray(L.events)?L.events.length:0,a=i>0?L.events[i-1].hash:`0`.repeat(64),o=await ne({chainHead:a,eventCount:i}),s=await m(t,L.candidates),c=li(),l=e.ranked.reduce((e,t)=>e+t.votes,0),u=e.ranked.reduce((e,t)=>e+(t.invalidVotes||0),0),d=e.totalBallots>0?(e.validBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,f=e.totalBallots>0?(e.blankBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,p=e.totalBallots>0?(e.invalidBallots/e.totalBallots*100).toFixed(1)+`%`:`0%`,h=[[`بيانات وضوابط محضر الفرز`,`القيمة`],[`اسم الانتخابات / اللجنة`,t.title||`الانتخابات`],[`تاريخ الانتخابات`,n.electionDateStr],...n.votingHoursStr?[[`مواعيد فتح وإغلاق اللجان للتصويت`,n.votingHoursStr]]:[],[`موعد بدء الفرز`,n.startStr],[`موعد نهاية الفرز`,n.endStr],[`حالة الفرز والاعتماد`,L.resultApproved?`معتمد نهائياً`:L.tallyFinished?`نتيجة أولية (تم إنهاء الفرز قبل الاعتماد)`:`جاري الفرز`],[`قرار لجنة الفرز`,t.committeeDecisionType||`اعتماد النتيجة وإعلانها`],[`عدد المرشحين`,L.candidates.length],[`عدد المقاعد / الفائزين المطلوبين`,t.winnersCount||1],[`نظام صناديق الاقتراع`,t.boxMode===`multiple`?`صناديق متعددة (${L.boxes.length})`:`صندوق واحد`]];n.approvalStr&&h.splice(6,0,[`تاريخ وساعة الاعتماد والإعلان`,n.approvalStr]);let g=sn();if(g&&h.push([`ضابط الاختيارات بالورقة`,g]),e.quorumEnabled&&e.quorumMin>0&&h.push([`الحد الأدنى للنصاب القانوني`,`${e.quorumMin} (${e.quorumMet?`مكتمل`:`غير مكتمل`})`]),t.minVotesType&&t.minVotesType!==`none`&&e.requiredMinVotes>0){let n=`${e.requiredMinVotes} صوت`;t.minVotesType===`fixed`?n+=` (رقم ثابت)`:t.minVotesType===`pct_valid`?n+=` (${t.minVotesValue||0}% من الأصوات الصحيحة)`:t.minVotesType===`pct_attendees`?n+=` (${t.minVotesValue||0}% من إجمالي الحضور)`:t.minVotesType===`pct_eligible`&&(n+=` (${t.minVotesValue||0}% ممن لهم حق التصويت)`),h.push([`عدد الأصوات اللازمة للفوز`,n])}e.eligible>0&&h.push([`إجمالي من لهم حق التصويت`,e.eligible]),e.turnoutPct!==null&&h.push([`نسبة الحضور (المشاركة)`,`${e.turnoutPct}% (${e.totalBallots} من ${e.eligible})`]),h.push([`بصمة المحضر (SHA-256)`,`${r} (${L.resultApproved?`محفوظة عند الاعتماد`:`أولية`})`],[`رمز إغلاق السجل (Checksum)`,o.checksum],[`عدد الأحداث في السجل`,o.eventCount],[`رأس سلسلة الأحداث (chainHead)`,o.chainHead],[`بصمة الإعدادات (settingsFingerprint)`,s],[`إصدار التطبيق (appVersion)`,Fe()],[`معرّف الجهاز (deviceId)`,j],[`الموافقة القانونية على الشروط`,c?`موافق (${c.version||`-`} | ${c.ts||`-`})`:`غير مسجلة`]),h.push([],[`ملخص الأصوات`,`العدد`,`النسبة من الإجمالي`],[`إجمالي الأوراق المفروزة`,e.totalBallots,`100%`],[`الأصوات الصحيحة`,e.validBallots,d],[`الأوراق الفارغة`,e.blankBallots,f],[`الأصوات الباطلة`,e.invalidBallots,p],[],[`الترتيب`,`اسم المرشح`,`الرمز / الرقم`,`الأصوات الصحيحة`,`الأصوات غير الصحيحة`,`النسبة من الصحيحة`,`النتيجة`]),e.ranked.forEach((e,t)=>{let n=yt(e),r=n?`${e.name} (${n})`:e.name;h.push([t+1,r,e.symbol||`-`,e.votes,e.invalidVotes||0,`${e.pctValid}%`,Fn(e.finalStatus)])}),h.push([``,`إجمالي الأصوات الممنوحة للمرشحين`,``,l,u,`100%`,``]);let _=Qn(e);if(_.hasAny){let e=(e,t)=>{t&&t.length!==0&&(h.push([]),h.push([e]),h.push([`البند`,`الضابط`,`المرشحون`,`الأصوات`,`نسبة الأصوات`,`الفائزون`,`نسبة الفائزين`,`أسماء الفائزين`,`الحالة`]),t.forEach(e=>{h.push([e.name,qt(e),e.candidatesCount,e.votes,`${e.pctVotes}%`,e.winnersCount,`${e.pctWinners}%`,e.winnerNames.join(`، `)||`-`,e.statusLabel])}))};e(`نتائج المناصب أو المقاعد`,_.seats),e(`نتائج القوائم الانتخابية`,_.lists),e(`نتائج الكوتا`,_.quotas)}if(t.boxMode===`multiple`&&L.boxes.length>1){let t=Zn();h.push([]),h.push([`تفصيل صناديق الاقتراع`,`السعة التقديرية`,`إجمالي الأوراق`,`صحيح`,`فارغ`,`باطل`]),L.boxes.forEach(e=>{let n=t[e.id];h.push([e.name,Number(e.capacity)>0?Number(e.capacity):`-`,n.totalBallots,n.validBallots,n.blankBallots,n.invalidBallots])}),e.ranked.length>0&&L.boxes.forEach(e=>{let n=t[e.id];h.push([]),h.push([`نتائج وترتيب المرشحين في الصندوق`,e.name,`إجمالي الأوراق: ${n.totalBallots}`,`صحيح: ${n.validBallots}`,`فارغ: ${n.blankBallots}`,`باطل: ${n.invalidBallots}`]),h.push([`الترتيب في الصندوق`,`اسم المرشح`,`الرمز / الرقم`,`أصوات صحيحة`,`أصوات غير صحيحة`,`النسبة (من الصحيحة)`]),n.ranked.forEach((e,t)=>{h.push([t+1,e.name,e.symbol||`-`,e.votes,e.invalidVotes,`${e.pctValid}%`])}),h.push([``,`إجمالي الأصوات الممنوحة للمرشحين في الصندوق`,``,n.totalValidVotes,n.totalInvalidVotes,``])})}let v=ir();v.length>0&&(h.push([]),h.push([`مطابقة العدد الورقي الفعلي للصناديق`]),h.push([`الصندوق`,`العدد الإلكتروني`,`العدد الورقي الفعلي`,`الفرق`,`الحالة`,`مبرر التجاوز`]),v.forEach(e=>{h.push([e.boxName,e.recordedCount,e.physicalCount===null?`غير مُدخل`:e.physicalCount,e.diff===null?`-`:e.diff,e.statusLabel,e.overrideReason||`-`])}));let ee=ar();if(ee.length>0&&(h.push([]),h.push([`تعديلات حالة المرشحين اليدوية (STATUS_OVERRIDE)`]),h.push([`م`,`المرشح`,`الحالة السابقة`,`الحالة الجديدة`,`السبب الموثق`,`التوقيت (ISO)`]),ee.forEach((e,t)=>{h.push([t+1,e.candidateName,e.prevStatus,e.newStatus,e.reason,e.ts])})),h.push([]),h.push([`أعضاء اللجنة الانتخابية (لجنة الفرز)`]),h.push([`م`,`الاسم`,`الصفة في اللجنة`]),L.committeeMembers.length>0?L.committeeMembers.forEach((e,t)=>h.push([t+1,e.name,e.role])):h.push([`-`,`لم يتم تسجيل أعضاء لجنة الفرز`,`-`]),h.push([]),h.push([`المراقبون والحضور أثناء الفرز (مراقبون / ممثلو مرشحين / مرشحون)`]),h.push([`م`,`الاسم`,`الصفة`,`البيان / التوكيل`]),L.observers.length>0?L.observers.forEach((e,t)=>h.push([t+1,e.name,e.role,e.note||`-`])):h.push([`-`,`لم يتم تسجيل حضور مراقبين أو ممثلين`,`-`,`-`]),h.push([]),h.push([`قرار لجنة الفرز`,t.committeeDecisionType||`اعتماد النتيجة وإعلانها`]),h.push([`ملاحظات لجنة الفرز`,t.committeeDecision&&t.committeeDecision.trim()?t.committeeDecision.trim():`لا توجد ملاحظات او قرارات اضافية`]),Array.isArray(L.pauseLogs)&&L.pauseLogs.length>0&&(h.push([]),h.push([`سجل إيقاف واستئناف عملية الفرز`]),h.push([`م`,`سبب الإيقاف`,`تاريخ ووقت الإيقاف`,`تاريخ ووقت الاستئناف`,`الحالة`]),L.pauseLogs.forEach((e,t)=>{let n=[e.pausedDate,e.pausedAt].filter(Boolean).join(` `)||`-`,r=[e.resumedDate,e.resumedAt].filter(Boolean).join(` `)||`-`,i=e.resumedIso?`تم الاستئناف`:`متوقف حالياً`;h.push([t+1,e.reason||`-`,n,r,i])})),Array.isArray(L.workflowLogs)&&L.workflowLogs.length>0&&(h.push([]),h.push([`سجل مراحل إنهاء وإعادة فتح واعتماد الفرز`]),h.push([`م`,`الإجراء`,`السبب / البيان`,`التاريخ`,`الوقت`,`الطابع الزمني (ISO)`]),L.workflowLogs.forEach((e,t)=>{h.push([t+1,e.label||e.action||`-`,e.reason||`-`,e.date||`-`,e.time||`-`,e.iso||`-`])})),L.ballots.length>0){let e=new Map(L.boxes.map(e=>[e.id,e.name])),n=new Map(L.candidates.map(e=>[e.id,e.name+(e.symbol?` (${e.symbol})`:``)]));h.push([]),h.push([`سجل الأوراق المفروزة التفصيلي`]),h.push([`رقم الورقة`,`الصندوق`,`النوع`,`المرشحون المختارون`,`وقت التسجيل`]),L.ballots.forEach((r,i)=>{let a=r.type===`valid`?`صوت صحيح`:r.type===`blank`?`ورقة فارغة`:`صوت باطل`,o=Array.isArray(r.candidateIds)&&r.candidateIds.length>0?r.candidateIds.map(e=>n.get(e)||e).join(` + `):`-`,s=t.boxMode===`multiple`&&r.boxId?e.get(r.boxId)||r.boxId:`صندوق 1`;h.push([i+1,s,a,o,r.timestamp||`-`])})}Array.isArray(L.events)&&L.events.length>0&&(h.push([]),h.push([`سجل التدقيق التشفيري الكامل (events)`]),h.push([`م (seq)`,`نوع الحدث`,`الصندوق`,`التفاصيل`,`الطابع الزمني (ISO)`,`التجزئة السابقة (prevHash)`,`التجزئة (hash)`]),L.events.forEach(e=>{h.push([e.seq??`-`,e.type||`-`,e.boxId||`-`,e.payload?JSON.stringify(e.payload):`-`,e.ts||`-`,e.prevHash||`-`,e.hash||`-`])}));let y=h.reduce((e,t)=>Math.max(e,t.length),0),te=Array(y).fill(``);te.push(`تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me), واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه`),h.unshift(te,[]);let b=e=>{let t=String(e??``);return`"${(/^[=+@\t\r]/.test(t)||/^-/.test(t)&&!/^-[0-9]+(\.[0-9]+)?%?$/.test(t)&&t!==`-`?`'${t}`:t).replace(/"/g,`""`)}"`},x=`﻿`+h.map(e=>e.map(b).join(`,`)).join(`\r
`),S=new Blob([x],{type:`text/csv;charset=utf-8;`}),C=URL.createObjectURL(S),w=document.createElement(`a`);w.href=C,w.download=Ie(`results_csv`,`csv`),document.body.appendChild(w),w.click(),document.body.removeChild(w),setTimeout(()=>URL.revokeObjectURL(C),1e3),B(`تم تصدير ملف الإكسل (CSV) بكافة البيانات بنجاح`,`success`)}async function pr(){let e=await oe();if(!e)return Me=!0,B(`⛔ تعذر الوصول إلى مفتاح التوقيع الرقمي (IndexedDB / WebCrypto غير متاح) — التصدير معطّل.`,`error`),null;Me=!1;let t=(Array.isArray(L.settings?.deviceKeyRegistry)?L.settings.deviceKeyRegistry:[]).find(e=>e.deviceId===j),n=!!(t&&t.thumbprint!==e.newThumbprint);return e.rotated||n?(Ne=!0,(L.events||[]).some(t=>t.type===`KEY_ROTATED`&&t.payload&&t.payload.newThumbprint===e.newThumbprint)||(J(`key_rotated`,`🔑 إعادة توليد مفتاح التوقيع الرقمي`,`تم فقدان المفتاح السابق (${(e.previousThumbprint||t?.thumbprint||``).slice(0,12)}...) وتوليد مفتاح جديد`),R(),await P(`KEY_ROTATED`,null,{previousThumbprint:e.previousThumbprint||t?.thumbprint||``,newThumbprint:e.newThumbprint||``,reason:`indexeddb_key_lost`})),B(`تنبيه أمني: تغيّر مفتاح التوقيع الرقمي؛ يُحظر التصدير حتى إعادة تسجيل المفتاح الجديد لدى المنسق.`,`warning`)):Ne=!1,e}async function mr({passphrase:e=``}={}){await ke;let t=await pr();if(!t||Me){B(`⛔ لا يمكن التصدير بدون مفتاح توقيع رقمي صالح (IndexedDB / WebCrypto مطلوب).`,`error`);return}if(Ne){B(`⛔ تم تدوير مفتاح الجهاز؛ صدّر ملف تعريف الجهاز الجديد وأعد تسجيله لدى المنسق أولاً.`,`error`);return}let n=await S({state:L,deviceId:j,appVersion:Fe(),keyPair:t,legalConsent:li()});if(!n.signature||n.signature.status!==`signed`){B(`⛔ تعذر توقيع الحزمة رقمياً؛ تم إلغاء التصدير.`,`error`);return}let r=n,i=j.slice(0,8);e&&(r=await d({pkg:n,passphrase:e}),i=`${j.slice(0,8)}_encrypted`);let a=JSON.stringify(r,null,2),o=new Blob([a],{type:`application/json;charset=utf-8`}),s=URL.createObjectURL(o),c=document.createElement(`a`);c.href=s,c.download=Ie(`full_export`,`json`,i),document.body.appendChild(c),c.click(),document.body.removeChild(c),setTimeout(()=>URL.revokeObjectURL(s),1e3),B(e?`تم تصدير حزمة الجهاز موقّعة ومشفّرة بكلمة مرور (PBKDF2 + AES-GCM) بنجاح`:`تم تصدير حزمة الجهاز موقّعة رقمياً (ECDSA P-256) بنجاح`,`success`)}function hr(e,t,n=[]){L={...Le(),...e.mergedState,schemaVersion:2,deviceId:j},Array.isArray(n)&&n.length>0&&J(`merge_receipt_warning_override`,`⚠️ متابعة الدمج بدون إيصال إغلاق لبعض الصناديق`,n.join(`، `)),N.clear(),Ge(),Ve(),V(),e.warnings&&e.warnings.length>0?B(`تم دمج ${t} ملف بنجاح مع تنبيهات: ${e.warnings[0]}`,`warning`):B(`تم دمج ${t} ملف بنجاح والتحقق من التوقيعات وسلاسل الأحداث!`,`success`)}var X=[],gr=``,_r=[];function vr(){let e={},t=[];for(let n of _r){let r=document.querySelector(`[data-receipt-checksum-box="${n.boxId}"]`),i=document.querySelector(`[data-receipt-count-box="${n.boxId}"]`),a=r?r.value.trim():``,o=i?i.value.trim():``;!a&&o===``?t.push(`${n.boxName} (${n.boxId})`):e[n.boxId]={...a?{checksum:a}:{},...o===``?{}:{eventCount:Number(o)}}}return{expectedBoxReceipts:e,missingReceiptBoxes:t}}async function yr(){let e=document.getElementById(`mergeBoxReceiptsWrap`),t=document.getElementById(`mergeBoxReceiptsList`);if(_r=[],!e||!t)return;if(gr!==`merge`||X.length===0){e.classList.add(`hidden`),t.innerHTML=``;return}let n=[],r=new Set;for(let e of X)if(!(!e||e.size>52428800))try{let t=await e.text(),i=w(t);if(!i.ok||!i.value||typeof i.value!=`object`)continue;let a=i.value,o=Array.isArray(a.boxes)?a.boxes:[],s=Array.isArray(a.boxIds)?a.boxIds:o.map(e=>e.id).filter(Boolean);for(let e of s){if(!e||r.has(e))continue;r.add(e);let t=o.find(t=>t&&t.id===e);n.push({boxId:String(e),boxName:t&&t.name?String(t.name):String(e)})}}catch{}_r=n,n.length===0?(e.classList.add(`hidden`),t.innerHTML=``):(t.innerHTML=n.map(e=>`
        <div class="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1.5">
          <div class="text-xs font-extrabold text-slate-800">${a(e.boxName)} <span class="text-[11px] font-mono text-slate-500">(${a(e.boxId)})</span></div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input type="text" data-receipt-checksum-box="${a(e.boxId)}" placeholder="رمز التحقق (مثال: A1B2C3D4)" aria-label="رمز تحقق إغلاق ${a(e.boxName)}" class="w-full text-xs font-mono" dir="ltr">
            <input type="number" min="0" data-receipt-count-box="${a(e.boxId)}" placeholder="عدد الأحداث (اختياري)" aria-label="عدد أحداث إغلاق ${a(e.boxName)}" class="w-full text-xs font-mono" dir="ltr">
          </div>
        </div>
      `).join(``),e.classList.remove(`hidden`))}function br(){let e=document.getElementById(`dataSelectedFilesInfo`);e&&(X.length===0?(e.classList.add(`hidden`),e.textContent=``):(e.classList.remove(`hidden`),e.textContent=`الملفات المختارة (${X.length}): ${X.map(e=>e.name).join(`، `)}`),yr())}function xr(e){gr=e,X=[];let t=document.getElementById(`dataActionModal`),n=document.getElementById(`dataActionModalTitle`),r=document.getElementById(`dataActionModalDesc`),i=document.getElementById(`dataActionMetaInfo`),a=document.getElementById(`dataDropzoneWrap`),o=document.getElementById(`dataDropzoneInput`),s=document.getElementById(`dataDropzoneTitle`),c=document.getElementById(`dataDropzoneHint`),l=document.getElementById(`exportEncryptedWrap`),u=document.getElementById(`exportEncryptedCheckbox`),d=document.getElementById(`exportEncryptedPassphraseBox`),f=document.getElementById(`exportPassphraseInput`),p=document.getElementById(`exportPassphraseConfirmInput`),m=document.getElementById(`dataActionPrimaryBtn`);if(t&&n&&r&&m){if(o&&(o.value=``),u&&(u.checked=!1),d&&d.classList.add(`hidden`),f&&(f.value=``),p&&(p.value=``),l&&l.classList.toggle(`hidden`,e!==`export`),br(),e===`export`){if(n.textContent=`📤 تصدير بيانات الجهاز (JSON)`,Me?(r.textContent=`⛔ التصدير معطّل: IndexedDB أو WebCrypto غير متاح لتوقيع الحزمة رقمياً. لا يُسمح بتصدير بيانات غير موقّعة بصمت.`,m.disabled=!0,m.className=`px-5 py-2 rounded-xl bg-slate-300 text-slate-600 text-xs sm:text-sm font-extrabold cursor-not-allowed`):Ne?(r.textContent=`⛔ التصدير متوقف: تغيّر مفتاح التوقيع الرقمي لهذا الجهاز. الخطوات المطلوبة: (1) انتقل إلى الإعداد ← الصناديق ← تصدير ملف تعريف هذا الجهاز الجديد، (2) سجّله لدى المنسق، ثم أعد التصدير.`,m.disabled=!0,m.className=`px-5 py-2 rounded-xl bg-slate-300 text-slate-600 text-xs sm:text-sm font-extrabold cursor-not-allowed`):(r.textContent=`يُصدر هذا الخيار ملف JSON يحتوي على الصناديق والأوراق وسجل الأحداث المتسلسل (SHA-256)، ويُوقَّع رقمياً بمفتاح الجهاز (ECDSA P-256) لنقله عبر USB أو الشبكة المحلية إلى جهاز المنسق.`,m.disabled=!1,m.className=`px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-extrabold`),i){i.classList.remove(`hidden`);let e=(L.events||[]).length,t=e>0?L.events[e-1].hash:`0`.repeat(64);i.textContent=`معرّف الجهاز: ${j.slice(0,8)}... | الصناديق: ${(L.boxes||[]).length} | الأوراق: ${(L.ballots||[]).length} | الأحداث: ${e} | سلسلة: ${t.slice(0,12)}...`,ne({chainHead:t,eventCount:e}).then(e=>{gr===`export`&&i&&(i.textContent=`معرّف الجهاز: ${j.slice(0,8)}... | الصناديق: ${(L.boxes||[]).length} | الأوراق: ${(L.ballots||[]).length} | الأحداث: ${e.eventCount} | رمز الإغلاق: ${e.checksum} (${e.chainHead.slice(0,12)}...)`)})}a&&a.classList.add(`hidden`),m.textContent=`📤 تنزيل ملف التصدير`,m.onclick=async()=>{if(Me||Ne)return;let e=``;if(u&&u.checked){let t=f?f.value:``,n=p?p.value:``;if(t.length<12){B(`كلمة مرور التشفير يجب أن تكون 12 حرفاً على الأقل.`,`error`),f&&f.focus();return}if(t!==n){B(`كلمتا مرور التشفير غير متطابقتين.`,`error`),p&&p.focus();return}e=t}f&&(f.value=``),p&&(p.value=``),Sr(),await mr({passphrase:e})}}else e===`merge`?(n.textContent=`🔀 دمج ملفات الأجهزة (جهاز المنسق)`,r.textContent=`ارفع ملفات التصدير (JSON) القادمة من عدة أجهزة عدّ؛ يتحقق التطبيق من تطابق الإعدادات وسلامة التوقيعات الرقمية وسلاسل الأحداث، ويرفض أي تعارض في أرقام الصناديق قبل حساب النتيجة المجمّعة.`,i&&i.classList.add(`hidden`),a&&a.classList.remove(`hidden`),o&&(o.multiple=!0),s&&(s.textContent=`اسحب ملفات الأجهزة (JSON) وأفلتها هنا، أو اضغط لاختيار عدة ملفات`),c&&(c.textContent=`يمكنك اختيار ملف واحد أو عدة ملفات معاً من أجهزة مختلفة`),m.textContent=`🔀 بدء الدمج والتحقق`,m.disabled=!1,m.className=`px-5 py-2 rounded-xl bg-civic-900 hover:bg-civic-800 text-white text-xs sm:text-sm font-extrabold`,m.onclick=async()=>{if(X.length===0){B(`يرجى اختيار أو إفلات ملف JSON واحد على الأقل للدمج.`,`warning`);return}let e=[...X],{expectedBoxReceipts:t,missingReceiptBoxes:n}=vr();Sr(),n.length>0?Z(`⚠️ تنبيه: لم يُدخل إيصال إغلاق لبعض الصناديق`,`لم يتم إدخال إيصال إغلاق الصندوق المطبوع للصناديق التالية:\n• ${n.join(`
• `)}\n\nهل تريد المتابعة في الدمج بدون التحقق من إيصالات هذه الصناديق؟ (سيتم تسجيل هذا الاختيار في سجل المراحل).`,async()=>{await wr(e,t,n)}):await wr(e,t,[])}):e===`restore`&&(n.textContent=`📥 استعادة نسخة احتياطية (إعادة ضبط)`,r.textContent=`يستعيد هذا الخيار نسخة احتياطية كاملة (JSON) من هذا الإصدار أو من الإصدار السابق (v3). تنبيه: ستُستبدل البيانات الحالية على هذا الجهاز بعد خطوة التأكيد.`,i&&i.classList.add(`hidden`),a&&a.classList.remove(`hidden`),o&&(o.multiple=!1),s&&(s.textContent=`اسحب ملف النسخة الاحتياطية (JSON) وأفلته هنا، أو اضغط للاختيار`),c&&(c.textContent=`يتم التحقق من صحة جميع الحقول قبل استبدال البيانات`),m.textContent=`📥 استعادة النسخة`,m.disabled=!1,m.className=`px-5 py-2 rounded-xl bg-civic-900 hover:bg-civic-800 text-white text-xs sm:text-sm font-extrabold`,m.onclick=()=>{if(X.length===0){B(`يرجى اختيار أو إفلات ملف النسخة الاحتياطية (JSON).`,`warning`);return}let e=X[0];Sr(),Tr(e)});t.classList.remove(`hidden`)}}function Sr(){let e=document.getElementById(`dataActionModal`);e&&e.classList.add(`hidden`),X=[],gr=``}function Cr(){let e=document.getElementById(`dataDropzone`),t=document.getElementById(`dataDropzoneInput`);e&&t&&(t.addEventListener(`change`,e=>{X=Array.from(e.target&&e.target.files||[]),br()}),e.addEventListener(`dragover`,t=>{t.preventDefault(),e.classList.add(`border-civic-600`,`bg-civic-100`)}),e.addEventListener(`dragleave`,()=>{e.classList.remove(`border-civic-600`,`bg-civic-100`)}),e.addEventListener(`drop`,t=>{t.preventDefault(),e.classList.remove(`border-civic-600`,`bg-civic-100`);let n=Array.from(t.dataTransfer&&t.dataTransfer.files||[]);n.length!==0&&(X=gr===`restore`?[n[0]]:n,br())}))}async function wr(e,t=null,n=[]){let r=e&&e.target,i=r?Array.from(e.target.files||[]):Array.from(e||[]);if(i.length!==0){try{for(let t of i)if(t.size>52428800){B(`الملف "${t.name}" يتجاوز الحد الأقصى المسموح به (50 ميجابايت).`,`error`),r&&(e.target.value=``);return}let a=[],o=!1;for(let t of i){let n=await t.text(),i=w(n);if(!i.ok){B(`${t.name}: ${i.error}`,`error`),r&&(e.target.value=``);return}let s=i.value;if(ae(s)&&(o=!0,s=await wi(s,t.name),!s)){r&&(e.target.value=``);return}a.push(s)}let s=Array.isArray(n)?[...n]:[];if(o&&(!t||Object.keys(t).length===0)){let t=[],n=new Set;for(let e of a){let r=Array.isArray(e?.boxes)?e.boxes:[],i=Array.isArray(e?.boxIds)?e.boxIds:r.map(e=>e.id).filter(Boolean);for(let e of i){if(!e||n.has(e))continue;n.add(e);let i=r.find(t=>t&&t.id===e);t.push(`${i?.name||e} (${e})`)}}if(t.length>0&&s.length===0&&(s=t,!await new Promise(e=>{Z(`⚠️ تنبيه: لم يُدخل إيصال إغلاق للصناديق المشفّرة`,`لم يتم إدخال إيصال إغلاق الصندوق المطبوع للصناديق التالية:\n• ${t.join(`
• `)}\n\nهل تريد المتابعة في الدمج بدون التحقق من إيصالات هذه الصناديق؟ (سيتم تسجيل هذا الاختيار في سجل المراحل).`,()=>e(!0)),document.querySelectorAll(`#confirmModal button[data-fn="closeConfirmModal"]`).forEach(t=>{t.addEventListener(`click`,()=>e(!1),{once:!0})})}))){r&&(e.target.value=``);return}}let c={deviceKeyRegistry:Array.isArray(L.settings?.deviceKeyRegistry)?L.settings.deviceKeyRegistry:[],...t&&Object.keys(t).length>0?{expectedBoxReceipts:t}:{}},l=await T(a,c);if(!l.ok&&l.needsConfirmation){Z(`تحذير: استبدال تصدير أقدم لنفس الجهاز`,l.errors.join(`
`),async()=>{let e=await T(a,{allowSameDeviceReplace:!0,...c});e.ok?hr(e,i.length,s):B(e.errors[0]||`فشل دمج الملفات.`,`error`)}),r&&(e.target.value=``);return}if(!l.ok){B(l.errors[0]||`فشل دمج الملفات؛ راجع التفاصيل.`,`error`),Z(`فشل دمج ملفات الأجهزة`,l.errors.join(`
`),()=>{}),r&&(e.target.value=``);return}hr(l,i.length,s)}catch{B(`تعذر قراءة أحد ملفات JSON المختارة للدمج.`,`error`)}r&&(e.target.value=``)}}function Tr(e){let t=e&&e.target,n=t?e.target.files&&e.target.files[0]:e;if(!n)return;if(n.size>52428800){B(`حجم الملف يتجاوز الحد الأقصى المسموح به (50 ميجابايت).`,`error`),t&&(e.target.value=``);return}let r=new FileReader;r.onload=async r=>{try{let i=w(r.target.result);if(!i.ok){B(i.error||`ملف JSON غير صالح.`,`error`),t&&(e.target.value=``);return}let a=i.value;if(ae(a)&&(a=await wi(a,n.name),!a)){t&&(e.target.value=``);return}let o=ee(a);if(!o.valid){B(o.errors[0]||`ملف JSON غير صالح.`,`error`),t&&(e.target.value=``);return}let s=o.format===`legacy`&&a.data&&typeof a.data==`object`?a.data:a;if(Array.isArray(s.events)&&s.events.length>0){let n=await g(s.events);if(!n.valid){B(`فشل استعادة النسخة: سلسلة الأحداث تالفة أو تم التلاعب بها (${n.error}).`,`error`),t&&(e.target.value=``);return}if(a.chainHead&&n.chainHead!==a.chainHead){B(`فشل استعادة النسخة: رأس سلسلة الأحداث (chainHead) لا يطابق نهاية السجل.`,`error`),t&&(e.target.value=``);return}}Z(`تأكيد استعادة نسخة كاملة (إعادة ضبط)`,`تنبيه: استعادة النسخة ستستبدل كافة البيانات الحالية على هذا الجهاز. إذا كنت تريد دمج صناديق عدة أجهزة، استخدم زر «دمج ملفات الأجهزة». هل تريد المتابعة؟`,()=>{let e=Le(),t=Array.isArray(s.boxes)&&s.boxes.length?s.boxes:e.boxes,n=Array.isArray(s.events)?s.events:[],r=n.length>0?h(n):s.statusOverrides&&typeof s.statusOverrides==`object`?s.statusOverrides:{};L={...e,...s,schemaVersion:2,deviceId:j,settings:{...e.settings,...s.settings||{}},boxes:t,activeBoxId:s.activeBoxId&&t.some(e=>e.id===s.activeBoxId)?s.activeBoxId:t[0].id,candidates:Array.isArray(s.candidates)?s.candidates:[],committeeMembers:Array.isArray(s.committeeMembers)?s.committeeMembers:[],observers:Array.isArray(s.observers)?s.observers:[],ballots:Array.isArray(s.ballots)?s.ballots:[],statusOverrides:r,tallyPaused:!!s.tallyPaused,pauseLogs:Array.isArray(s.pauseLogs)?s.pauseLogs:[],tallyFinished:!!(s.tallyFinished||s.resultApproved),tallyFinishedIso:s.tallyFinishedIso||``,resultApproved:!!s.resultApproved,approvedIso:s.approvedIso||``,approvedReportSha256:s.approvedReportSha256||``,workflowLogs:Array.isArray(s.workflowLogs)?s.workflowLogs:[],reconciliation:s.reconciliation&&typeof s.reconciliation==`object`?s.reconciliation:{},events:n,mergedFromSources:Array.isArray(s.mergedFromSources)?s.mergedFromSources:null},N.clear(),Ge(),Ve(),V(),B(`تمت استعادة النسخة بنجاح`,`success`)})}catch{B(`تعذر قراءة الملف؛ تأكد أنه ملف JSON صحيح تم تصديره من تطبيق فرز.`,`error`)}t&&(e.target.value=``)},r.readAsText(n)}function Z(e,t,n){document.getElementById(`confirmModalTitle`).textContent=e,document.getElementById(`confirmModalMessage`).textContent=t,Oe=n,document.getElementById(`confirmModal`).classList.remove(`hidden`)}function Er(){document.getElementById(`confirmModal`).classList.add(`hidden`),Oe=null}document.getElementById(`confirmModalActionBtn`).addEventListener(`click`,()=>{typeof Oe==`function`&&Oe(),Er()});function Dr(){Z(`تأكيد أول: مسح كافة النتائج والبدء من جديد`,`سيتم مسح جميع النتائج والمرشحين والأصوات وكافة البيانات المخزنة محلياً على جهازك والبدء من جديد. هل تريد المتابعة للخطوة الثانية؟`,()=>{Or()})}function Or(){let e=document.getElementById(`resetConfirmWordInput`);e&&(e.value=``,e.dataset.enterBound||(e.dataset.enterBound=`1`,e.addEventListener(`keydown`,e=>{e.key===`Enter`&&(e.preventDefault(),Mr())}))),jr();let t=document.getElementById(`resetWordConfirmModal`);t&&t.classList.remove(`hidden`),setTimeout(()=>{e&&e.focus()},60)}function kr(){let e=document.getElementById(`resetWordConfirmModal`);e&&e.classList.add(`hidden`)}function Ar(e){let t=String(e||``).trim();return t===`تأكيد`||t===`تاكيد`}function jr(){let e=document.getElementById(`resetConfirmWordInput`),t=document.getElementById(`resetConfirmWordBtn`),n=e?Ar(e.value):!1;return t&&(t.disabled=!n,t.style.opacity=n?``:`0.45`,t.style.cursor=n?`pointer`:`not-allowed`),n}function Mr(){if(!jr()){B(`يرجى كتابة كلمة (تأكيد) بشكل صحيح لإتمام المسح.`,`warning`);let e=document.getElementById(`resetConfirmWordInput`);e&&e.focus();return}kr();try{localStorage.removeItem(A)}catch{}typeof indexedDB<`u`&&(_e().catch(()=>{}),x().catch(()=>{})),je=!1,Ne=!1,Q=null,$&&=(clearTimeout($),null),Di();let e=document.getElementById(`storageBlockedBanner`);e&&e.classList.add(`hidden`),N.clear(),L=Le(),Ge(),R(),V(),window.scrollTo({top:0,behavior:`smooth`}),B(`تم مسح كافة البيانات المخزنة محلياً والبدء من جديد`,`info`)}function Nr(){let e=document.getElementById(`helpGuideModal`);e&&e.classList.remove(`hidden`)}function Pr(){let e=document.getElementById(`helpGuideModal`);e&&e.classList.add(`hidden`)}function Fr(){let e=document.getElementById(`aboutFarzModal`);e&&e.classList.remove(`hidden`)}function Ir(){let e=document.getElementById(`aboutFarzModal`);e&&e.classList.add(`hidden`)}function Lr(){let e=document.getElementById(`licenseModal`);e&&e.classList.remove(`hidden`)}function Rr(){let e=document.getElementById(`licenseModal`);e&&e.classList.add(`hidden`)}function zr(){for(let e of[`appLockOverlay`,`decryptExportModal`,`bulkModal`,`editCandidateModal`,`printPreviewModal`,`dataActionModal`,`confirmModal`,`pauseTallyModal`,`reopenTallyModal`,`resetWordConfirmModal`,`helpGuideModal`,`aboutFarzModal`,`licenseModal`,`installPwaModal`,`zipPackageModal`]){let t=document.getElementById(e);if(t&&!t.classList.contains(`hidden`))return t}return null}function Br(){return zr()!==null}document.addEventListener(`keydown`,e=>{if(e.key===`Tab`){let t=zr();if(t){let n=Array.from(t.querySelectorAll(`button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])`)).filter(e=>e.offsetParent!==null);if(n.length>0){let t=n[0],r=n[n.length-1];e.shiftKey&&document.activeElement===t?(e.preventDefault(),r.focus()):!e.shiftKey&&document.activeElement===r&&(e.preventDefault(),t.focus())}return}}if(e.key===`Escape`){St(),Ot(),cr(),Sr(),Er(),_n(),Gn(),kr(),Pr(),Ir(),Rr(),Jr(),ti(),Ti();return}if(e.repeat||Br()||L.stage!==`tally`)return;let t=e.target&&e.target.tagName?e.target.tagName.toUpperCase():``;if(t!==`INPUT`&&t!==`TEXTAREA`&&t!==`SELECT`){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()===`z`)e.preventDefault(),bn();else if((e.ctrlKey||e.metaKey)&&e.key===`Enter`)e.preventDefault(),Z(`الانتقال إلى شاشة النتيجة`,`هل تريد إنهاء الفرز المباشر والانتقال إلى شاشة النتيجة؟`,()=>wn());else if(!(e.ctrlKey||e.metaKey||e.altKey)&&!(L.tallyPaused||L.tallyFinished||L.resultApproved)){if(e.key===`0`||e.key===`٠`||e.code===`Digit0`||e.code===`Numpad0`)e.preventDefault(),pn();else if(e.key>=`1`&&e.key<=`9`){if(L.candidates.length<=9){let t=parseInt(e.key,10)-1;L.candidates[t]&&(e.preventDefault(),an(L.candidates[t].id))}}else if(e.key===`Enter`){if(e.target&&e.target.id===`pauseTallyBtn`)return;e.preventDefault(),fn()}else(e.key.toLowerCase()===`x`||e.key===`ء`||e.code===`KeyX`)&&(e.preventDefault(),mn())}}});function Vr(e){return new Promise(t=>{try{let n=document.createElement(`canvas`);n.width=e,n.height=e;let r=n.getContext(`2d`);r.fillStyle=`#102a43`,r.fillRect(0,0,e,e),r.fillStyle=`#10b981`,r.font=`bold ${Math.round(e*.42)}px Cairo, sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(`فرز`,e/2,e/2),n.toBlob(e=>t(e),`image/png`)}catch{t(null)}})}async function Hr(){try{if((window.location.protocol===`http:`||window.location.protocol===`https:`)&&window.location.href!==`about:srcdoc`){let e=document.getElementById(`pwaManifestLink`);e&&e.getAttribute(`href`)!==`./manifest.json`&&e.setAttribute(`href`,`./manifest.json`),`serviceWorker`in navigator&&navigator.serviceWorker.register(`./sw.js`,{scope:`./`}).catch(e=>{console.warn(`تعذر تسجيل Service Worker:`,e)});return}let e=document.getElementById(`appleTouchIconLink`),t=document.getElementById(`faviconLink`);e&&(e.href=Ee),t&&(t.href=Ee);let n=await new Promise(e=>{let t=new Image;t.onload=()=>e(!0),t.onerror=()=>e(!1),t.src=Ee}),r=[];if(n)r=[{src:Ee,sizes:`192x192`,type:`image/jpeg`,purpose:`any`},{src:Ee,sizes:`512x512`,type:`image/jpeg`,purpose:`any maskable`}];else{let[e,t]=await Promise.all([Vr(192),Vr(512)]);e&&r.push({src:URL.createObjectURL(e),sizes:`192x192`,type:`image/png`,purpose:`any`}),t&&r.push({src:URL.createObjectURL(t),sizes:`512x512`,type:`image/png`,purpose:`any maskable`})}let i={name:`فرز | تطبيق فرز أصوات الانتخابات الإلكتروني`,short_name:`فرز`,description:`تطبيق الفرز الإلكتروني للأصوات الورقية في الانتخابات واللجان - يعمل بدون إنترنت`,start_url:window.location.href,display:`standalone`,orientation:`any`,dir:`rtl`,lang:`ar`,background_color:`#f8fafc`,theme_color:`#102a43`,icons:r},a=`data:application/manifest+json;charset=utf-8,`+encodeURIComponent(JSON.stringify(i)),o=document.getElementById(`pwaManifestLink`);o&&o.setAttribute(`href`,a)}catch(e){console.warn(`تعذر إعداد ملف تعريف PWA الديناميكي:`,e)}}function Ur(){return window.matchMedia(`(display-mode: standalone)`).matches||window.navigator.standalone===!0}function Wr(){let e=navigator.userAgent||``,t=`desktop`;/iPad|iPhone|iPod/.test(e)||navigator.platform===`MacIntel`&&navigator.maxTouchPoints>1?t=`ios`:/Android/i.test(e)&&(t=`android`);let n={android:document.getElementById(`pwaGuideAndroid`),ios:document.getElementById(`pwaGuideIos`),desktop:document.getElementById(`pwaGuideDesktop`)};Object.entries(n).forEach(([e,n])=>{if(!n)return;let r=n.querySelector(`.device-current-badge`);e===t?(n.classList.add(`border-emerald-500`,`bg-emerald-50`),r&&r.classList.remove(`hidden`)):(n.classList.remove(`border-emerald-500`,`bg-emerald-50`),r&&r.classList.add(`hidden`))})}function Gr(){let e=document.getElementById(`pwaConnectionBadge`);e&&(navigator.onLine?(e.className=`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200/80`,e.innerHTML=`<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span><span>جاهز للعمل بدون إنترنت</span>`):(e.className=`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200`,e.innerHTML=`<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span><span>وضع الأوفلاين (محفوظ محلياً)</span>`))}function Kr(){let e=Ur(),t=document.getElementById(`nativeInstallPromptBox`),n=document.getElementById(`alreadyInstalledBox`),r=document.getElementById(`installPwaBtnLabel`),i=document.getElementById(`pwaSwStatusTitle`),a=document.getElementById(`pwaSwStatusSub`),o=document.getElementById(`pwaPromoBanner`);if(n&&n.classList.toggle(`hidden`,!e),t&&t.classList.toggle(`hidden`,e||!M),r&&(r.textContent=e?`مثبّت ✓`:M?`تثبيت التطبيق الآن`:`تثبيت التطبيق`),i&&a&&(e?(i.textContent=`✓ مُثبّت ويعمل`,a.textContent=`وضع التطبيق المستقل`):(i.textContent=`جاهز للتثبيت`,a.textContent=`Standalone PWA`)),o){let t=localStorage.getItem(Te)===`1`;o.classList.toggle(`hidden`,e||t)}}function qr(){Wr(),Kr();let e=document.getElementById(`installPwaModal`);e&&e.classList.remove(`hidden`)}function Jr(){let e=document.getElementById(`installPwaModal`);e&&e.classList.add(`hidden`);try{localStorage.setItem(we,`1`)}catch{}}function Yr(){let e=document.getElementById(`pwaPromoBanner`);e&&e.classList.add(`hidden`);try{localStorage.setItem(Te,`1`)}catch{}}async function Xr(){if(!M)qr();else try{M.prompt();let e=await M.userChoice;e&&e.outcome===`accepted`&&(B(`جاري تثبيت تطبيق (فرز) على جهازك...`,`success`),Jr())}catch(e){console.warn(`تعذر تشغيل مطالبة التثبيت:`,e)}finally{M=null,Kr()}}function Zr(){M?Xr():qr()}window.addEventListener(`beforeinstallprompt`,e=>{e.preventDefault(),M=e,Kr()}),window.addEventListener(`appinstalled`,()=>{M=null,Kr(),Jr(),B(`تم تثبيت تطبيق (فرز) على جهازك بنجاح!`,`success`)}),window.addEventListener(`online`,Gr),window.addEventListener(`offline`,Gr);function Qr(e){let t=new TextEncoder,n=new Uint32Array(256);for(let e=0;e<256;e++){let t=e;for(let e=0;e<8;e++)t=t&1?0xedb88320^t>>>1:t>>>1;n[e]=t>>>0}function r(e){let t=0xffffffff;for(let r=0;r<e.length;r++)t=n[(t^e[r])&255]^t>>>8;return(t^0xffffffff)>>>0}let i=new Date,a=(i.getHours()&31)<<11|(i.getMinutes()&63)<<5|Math.floor(i.getSeconds()/2)&31,o=(Math.max(1980,i.getFullYear())-1980&127)<<9|(i.getMonth()+1&15)<<5|i.getDate()&31,s=[],c=[],l=0;for(let n of e){let e=t.encode(n.name),i=t.encode(n.content),u=r(i),d=i.length,f=new Uint8Array(30+e.length),p=new DataView(f.buffer);p.setUint32(0,67324752,!0),p.setUint16(4,20,!0),p.setUint16(6,2048,!0),p.setUint16(8,0,!0),p.setUint16(10,a,!0),p.setUint16(12,o,!0),p.setUint32(14,u,!0),p.setUint32(18,d,!0),p.setUint32(22,d,!0),p.setUint16(26,e.length,!0),p.setUint16(28,0,!0),f.set(e,30),s.push(f,i);let m=new Uint8Array(46+e.length),h=new DataView(m.buffer);h.setUint32(0,33639248,!0),h.setUint16(4,20,!0),h.setUint16(6,20,!0),h.setUint16(8,2048,!0),h.setUint16(10,0,!0),h.setUint16(12,a,!0),h.setUint16(14,o,!0),h.setUint32(16,u,!0),h.setUint32(20,d,!0),h.setUint32(24,d,!0),h.setUint16(28,e.length,!0),h.setUint16(30,0,!0),h.setUint16(32,0,!0),h.setUint16(34,0,!0),h.setUint16(36,0,!0),h.setUint32(38,0,!0),h.setUint32(42,l,!0),m.set(e,46),c.push(m),l+=f.length+i.length}let u=c.reduce((e,t)=>e+t.length,0),d=new Uint8Array(22),f=new DataView(d.buffer);return f.setUint32(0,0x6054b50,!0),f.setUint16(4,0,!0),f.setUint16(6,0,!0),f.setUint16(8,e.length,!0),f.setUint16(10,e.length,!0),f.setUint32(12,u,!0),f.setUint32(16,l,!0),f.setUint16(20,0,!0),new Blob([...s,...c,d],{type:`application/zip`})}function $r(){let e=document.documentElement.cloneNode(!0);[`bulkModal`,`editModal`,`printPreviewModal`,`confirmModal`,`installPwaModal`,`zipPackageModal`].forEach(t=>{let n=e.querySelector(`#`+t);n&&n.classList.add(`hidden`)});let t=e.querySelector(`#pwaManifestLink`);t&&t.setAttribute(`href`,`./manifest.json`);let n=e.querySelector(`#toastContainer`);return n&&(n.innerHTML=``),`<!DOCTYPE html>
`+e.outerHTML}var ei=[];function ti(){let e=document.getElementById(`zipPackageModal`);e&&e.classList.add(`hidden`)}function ni(e){let t=ei[e];if(!t)return;let n=new Blob([t.content],{type:`text/plain;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=t.shortName,document.body.appendChild(i),i.click(),document.body.removeChild(i),setTimeout(()=>URL.revokeObjectURL(r),1e3),B(`تم تنزيل ${t.shortName}`,`success`)}function ri(e){let t=ei[e];if(!t)return;let n=document.createElement(`textarea`);n.value=t.content,n.style.position=`fixed`,n.style.opacity=`0`,document.body.appendChild(n),n.select();try{document.execCommand(`copy`),B(`تم نسخ محتوى ${t.shortName} إلى الحافظة`,`success`)}catch{B(`تعذر النسخ التلقائي.`,`warning`)}document.body.removeChild(n)}function ii(e){return new Promise(t=>{let n=new FileReader;n.onloadend=()=>t(n.result||`#`),n.onerror=()=>t(`#`),n.readAsDataURL(e)})}async function ai(){let e=`const CACHE_NAME = 'farz-pwa-v3';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  '${Ee}'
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
`,t=JSON.stringify({name:`فرز | تطبيق فرز أصوات الانتخابات الإلكتروني`,short_name:`فرز`,description:`تطبيق الفرز الإلكتروني للأصوات الورقية في الانتخابات واللجان - يعمل بدون إنترنت`,start_url:`./index.html`,scope:`./`,display:`standalone`,orientation:`any`,dir:`rtl`,lang:`ar`,background_color:`#f8fafc`,theme_color:`#102a43`,categories:[`utilities`,`productivity`],icons:[{src:Ee,sizes:`192x192`,type:`image/jpeg`,purpose:`any`},{src:Ee,sizes:`512x512`,type:`image/jpeg`,purpose:`any maskable`}]},null,2);try{ei=[{name:`farz-app/index.html`,shortName:`index.html`,desc:`الصفحة الرئيسية والتطبيق الكامل`,content:$r()},{name:`farz-app/manifest.json`,shortName:`manifest.json`,desc:`ملف تعريف PWA وأيقونة التطبيق`,content:t},{name:`farz-app/sw.js`,shortName:`sw.js`,desc:`ملف العمل بدون إنترنت (Service Worker)`,content:e},{name:`farz-app/README.md`,shortName:`README.md`,desc:`دليل التشغيل والرفع على الاستضافة`,content:`# تطبيق (فرز) — نظام فرز أصوات الانتخابات الإلكتروني (PWA)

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
`}];let n=Qr(ei),r=URL.createObjectURL(n),i=await ii(n),o=document.getElementById(`directZipBlobLink`),s=document.getElementById(`directZipDataLink`);o&&(r?(o.href=r,o.classList.remove(`hidden`)):(o.removeAttribute(`href`),o.classList.add(`hidden`))),s&&(i?(s.href=i,s.classList.remove(`hidden`)):(s.removeAttribute(`href`),s.classList.add(`hidden`)));let c=document.getElementById(`zipFilesListContainer`);c&&(c.innerHTML=ei.map((e,t)=>`
            <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <div class="min-w-0">
                <span class="text-xs sm:text-sm font-black text-civic-900" dir="ltr">${a(e.shortName)}</span>
                <span class="block text-[11px] text-slate-500">${a(e.desc)}</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" data-ev="click" data-fn="downloadSinglePackageFile" data-arg="${t}"
                  class="px-2.5 py-1.5 rounded-lg bg-civic-900 hover:bg-civic-800 text-white text-xs font-bold">
                  ⬇️ تنزيل
                </button>
                <button type="button" data-ev="click" data-fn="copySinglePackageFile" data-arg="${t}"
                  class="px-2.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold">
                  📋 نسخ
                </button>
              </div>
            </div>
          `).join(``));let l=document.getElementById(`zipPackageModal`);l&&l.classList.remove(`hidden`);let u=document.createElement(`a`);u.href=r,u.download=`farz-pwa-app.zip`,document.body.appendChild(u),u.click(),document.body.removeChild(u),B(`تم تجهيز حزمة التطبيق المضغوطة (farz-pwa-app.zip)!`,`success`)}catch(e){console.error(`خطأ أثناء إنشاء ملف ZIP:`,e),B(`حدث خطأ أثناء تجهيز الملف المضغوط.`,`error`)}}async function oi(){let e=document.getElementById(`storagePersistBadge`);if(!navigator.storage||typeof navigator.storage.persist!=`function`)e&&(e.textContent=`تخزين محلي (يُنصح بالتصدير)`);else try{let t=await navigator.storage.persisted()||await navigator.storage.persist();e&&(e.textContent=t?`🔒 تخزين محمي`:`⚠️ تخزين مؤقت — صدّر دورياً`)}catch{e&&(e.textContent=`تخزين محلي`)}}async function si(){if(!Array.isArray(L.events)||L.events.length===0)return;let e=await g(L.events);if(!e.valid){B(`تحذير أمني: ${e.error}`,`error`);return}let t=re(L.events);t.ballots.length!==L.ballots.length&&(B(`تنبيه: تم اكتشاف اختلاف بين سجل الأحداث وقائمة الأوراق؛ تمت المزامنة من سجل الأحداث.`,`warning`),L.ballots=t.ballots,R(),V())}var ci=`farz_legal_consent_v1`;function li(){try{let e=localStorage.getItem(ci);if(!e)return null;let t=JSON.parse(e);return t&&t.accepted===!0?t:null}catch{return null}}function ui(){return li()!==null}function di(){let e=document.getElementById(`consentTermsLicenseCheck`),t=document.getElementById(`consentPrivacyCookiesCheck`),n=document.getElementById(`acceptLegalConsentBtn`);n&&(n.disabled=!(e&&e.checked&&t&&t.checked))}function fi(){let e=document.getElementById(`consentTermsLicenseCheck`),t=document.getElementById(`consentPrivacyCookiesCheck`);if(!(e&&e.checked&&t&&t.checked)){B(`يرجى الموافقة على الشروط والرخصة وسياسات الخصوصية للمتابعة.`,`warning`);return}let n={accepted:!0,version:`2026-12-14`,ts:new Date().toISOString()};try{localStorage.setItem(ci,JSON.stringify(n))}catch{}L.legalConsent=n,R(),P(`LEGAL_CONSENT_ACCEPTED`,null,n);let r=document.getElementById(`legalConsentModal`);r&&r.classList.add(`hidden`)}function pi(){window.location.assign(`https://fakhr.me`)}function mi(){if(ui())return;let e=document.getElementById(`legalConsentModal`);e&&(e.classList.remove(`hidden`),di())}function hi(e){[{id:`privacy`,btnId:`legalTabPrivacy`,panelId:`legalPanelPrivacy`},{id:`terms`,btnId:`legalTabTerms`,panelId:`legalPanelTerms`},{id:`cookies`,btnId:`legalTabCookies`,panelId:`legalPanelCookies`}].forEach(t=>{let n=document.getElementById(t.btnId),r=document.getElementById(t.panelId),i=t.id===e;r&&r.classList.toggle(`hidden`,!i),n&&(n.className=i?`px-3 py-1.5 rounded-xl text-xs font-extrabold transition bg-civic-900 text-white`:`px-3 py-1.5 rounded-xl text-xs font-extrabold transition bg-white text-slate-700 border border-slate-200 hover:bg-slate-100`)})}function gi(e=`privacy`){hi(e);let t=document.getElementById(`legalDocsModal`);t&&t.classList.remove(`hidden`)}function _i(){let e=document.getElementById(`legalDocsModal`);e&&e.classList.add(`hidden`)}function vi(e){let t=document.getElementById(`recPhysical_${e}`);t&&er(e,t.value)}function yi(){Pr(),Fr()}function bi(){let e=(e,t)=>{let n=e.dataset.val;if(n===`this`)return e;if(n===`value`)return e.value;if(n===`checked`)return e.checked;if(n===`int0`)return parseInt(e.value,10)||0;if(n===`int1`)return Math.max(1,parseInt(e.value,10)||1);if(n===`float0`)return Math.max(0,parseFloat(e.value)||0);if(n===`event`)return t};[`click`,`change`,`input`,`submit`].forEach(t=>{document.addEventListener(t,n=>{if(t===`click`&&n.target&&n.target.hasAttribute&&n.target.hasAttribute(`data-backdrop-close`)){let e=n.target.getAttribute(`data-backdrop-close`),t=window[e];typeof t==`function`&&t();return}let r=n.target&&n.target.closest?n.target.closest(`[data-ev="${t}"][data-fn]`):null;if(!r)return;let i=r.dataset.fn,a=window[i];if(typeof a!=`function`)return;t===`submit`&&n.preventDefault();let o=r.dataset.arg!==void 0,s=r.dataset.arg2!==void 0,c=r.dataset.val!==void 0;o&&s?a(Number(r.dataset.arg),Number(r.dataset.arg2)):o&&c?a(r.dataset.arg,e(r,n)):o?a(i===`downloadSinglePackageFile`||i===`copySinglePackageFile`?Number(r.dataset.arg):r.dataset.arg):c?a(e(r,n)):a()})}),document.addEventListener(`error`,e=>{let t=e.target;t&&t.dataset&&t.dataset.imgFallback&&(t.dataset.imgFallback===`next`?(t.classList.add(`hidden`),t.nextElementSibling&&t.nextElementSibling.classList.remove(`hidden`)):t.dataset.imgFallback===`hide`&&(t.style.display=`none`))},!0)}async function xi(){if(typeof indexedDB>`u`)Me=!0;else try{let e=await ge();if(e){let t=Le();L={...t,...e,settings:{...t.settings,...e.settings||{}},boxes:Array.isArray(e.boxes)&&e.boxes.length?e.boxes:t.boxes,candidates:Array.isArray(e.candidates)?e.candidates:[],committeeMembers:Array.isArray(e.committeeMembers)?e.committeeMembers:[],observers:Array.isArray(e.observers)?e.observers:[],ballots:Array.isArray(e.ballots)?e.ballots:[],events:Array.isArray(e.events)?e.events:[]},L.statusOverrides=h(L.events),V()}else{let e=localStorage.getItem(A);if(e){try{localStorage.setItem(`${A}_migrated_backup`,e)}catch{}let t=await ye(L);t.migrated&&t.eventCount>0&&B(`تم ترحيل البيانات (${t.eventCount} حدثاً) إلى IndexedDB بنجاح مع الاحتفاظ بنسخة احتياطية.`,`info`)}}}catch(e){console.error(`فشل تهيئة أو ترحيل IndexedDB:`,e),Pe(e&&e.message?e.message:`تعذر فتح قاعدة بيانات IndexedDB`)}}var Si=null;function Ci(){let e=document.getElementById(`exportEncryptedCheckbox`),t=document.getElementById(`exportEncryptedPassphraseBox`);t&&t.classList.toggle(`hidden`,!(e&&e.checked))}function wi(e,t){return new Promise(n=>{let r=document.getElementById(`decryptExportModal`),i=document.getElementById(`decryptExportFileLabel`),a=document.getElementById(`decryptExportPassphraseInput`);!r||!a?n(null):(Si={container:e,resolve:n},i&&(i.textContent=`الملف «${t||`تصدير مشفّر`}» محمي بكلمة مرور. أدخل كلمة المرور لفك التشفير والتحقق من التوقيع.`),a.value=``,r.classList.remove(`hidden`),setTimeout(()=>a.focus(),50))})}function Ti(){let e=document.getElementById(`decryptExportModal`),t=document.getElementById(`decryptExportPassphraseInput`);if(t&&(t.value=``),e&&e.classList.add(`hidden`),Si){let{resolve:e}=Si;Si=null,e(null)}}async function Ei(){if(!Si)return;let e=document.getElementById(`decryptExportPassphraseInput`),t=document.getElementById(`decryptExportModal`),n=e?e.value:``;if(!n)B(`يرجى إدخال كلمة مرور فك التشفير.`,`warning`),e&&e.focus();else try{let r=await _({container:Si.container,passphrase:n});e&&(e.value=``),t&&t.classList.add(`hidden`);let{resolve:i}=Si;Si=null,i(r)}catch(t){B(t&&t.message?t.message:`كلمة المرور غير صحيحة أو الملف تالف.`,`error`),e&&e.select()}}var Q=null,$=null;function Di(){let e=document.getElementById(`appLockToggleCheckbox`),t=document.getElementById(`appLockConfigBox`),n=document.getElementById(`appLockStatusBadge`),r=document.getElementById(`lockAppNowBtn`),i=document.getElementById(`disableAppLockBtn`),a=document.getElementById(`appLockIdleMinutesInput`),o=!!(Q&&Q.enabled);e&&(e.checked=o),t&&t.classList.toggle(`hidden`,!o&&!(e&&e.checked)),r&&r.classList.toggle(`hidden`,!o),i&&i.classList.toggle(`hidden`,!o),a&&Q&&Q.idleMinutes&&(a.value=String(Q.idleMinutes)),n&&(n.textContent=o?`مفعّل (${Q.idleMinutes||10} د خمول)`:`غير مفعّل`,n.className=o?`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-700 text-white`:`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-slate-100 text-slate-700`)}function Oi(){let e=document.getElementById(`appLockToggleCheckbox`),t=document.getElementById(`appLockConfigBox`);t&&e&&t.classList.toggle(`hidden`,!e.checked)}function ki(){if($&&=(clearTimeout($),null),!Q||!Q.enabled)return;let e=document.getElementById(`appLockOverlay`);if(e&&!e.classList.contains(`hidden`))return;let t=Math.max(1,parseInt(Q.idleMinutes,10)||10);$=setTimeout(()=>{Mi()},t*60*1e3)}async function Ai(){let e=document.getElementById(`appLockPinInput`),t=document.getElementById(`appLockPinConfirmInput`),n=document.getElementById(`appLockIdleMinutesInput`),r=e?e.value.trim():``,i=t?t.value.trim():``,a=Math.max(1,parseInt(n?n.value:`10`,10)||10);if(!u(r)){B(`رمز القفل (PIN) يجب أن يتكون من 4 إلى 8 أرقام فقط.`,`error`),e&&e.focus();return}if(r!==i){B(`رمزا القفل (PIN) غير متطابقين.`,`error`),t&&t.focus();return}let o={enabled:!0,...await l(r),idleMinutes:a};await xe(o),Q=o,e&&(e.value=``),t&&(t.value=``),Di(),ki(),B(`تم تفعيل قفل الشاشة برمز PIN (قفل تلقائي بعد ${a} دقيقة).`,`success`)}function ji(e){document.querySelectorAll(`body > header, body > main, body > footer`).forEach(t=>{e?(t.setAttribute(`aria-hidden`,`true`),t.inert=!0):(t.removeAttribute(`aria-hidden`),t.inert=!1)})}function Mi(){if(!Q||!Q.enabled)return;let e=document.getElementById(`appLockOverlay`),t=document.getElementById(`appLockUnlockInput`),n=document.getElementById(`appLockUnlockError`);n&&n.classList.add(`hidden`),t&&(t.value=``),e&&e.classList.remove(`hidden`),ji(!0),$&&=(clearTimeout($),null),setTimeout(()=>{t&&t.focus()},50)}async function Ni(){if(!Q||!Q.enabled)return;let e=document.getElementById(`appLockUnlockInput`),t=document.getElementById(`appLockUnlockError`),n=document.getElementById(`appLockOverlay`),r=e?e.value.trim():``;await te(r,Q)?(e&&(e.value=``),t&&t.classList.add(`hidden`),n&&n.classList.add(`hidden`),ji(!1),ki()):(t&&(t.textContent=`رمز PIN غير صحيح.`,t.classList.remove(`hidden`)),e&&e.select())}async function Pi(){await Ce(),Q=null,$&&=(clearTimeout($),null),Di(),B(`تم إلغاء قفل الشاشة برمز PIN.`,`info`)}async function Fi(){if(typeof indexedDB<`u`){try{let e=await Se();e&&e.enabled?(Q=e,Di(),Mi()):Di()}catch{}[`pointerdown`,`keydown`,`touchstart`].forEach(e=>{document.addEventListener(e,()=>ki(),{passive:!0})})}}window.addEventListener(`DOMContentLoaded`,()=>{bi();{let e=document.getElementById(`loadSampleDataBtn`);e&&e.remove()}Ge(),Gr(),Hr(),Kr(),oi(),Cr(),xi().then(()=>Fi()).then(()=>si()).then(()=>pr()),V(),mi(),Re&&B(`تحذير: تعذر قراءة البيانات المحفوظة السابقة (تم حفظ نسخة احتياطية خام منها في المتصفح) — بدأ التطبيق بحالة جديدة.`,`error`)}),window.__FARZ_SIMULATE_IDB_FAIL__=e=>de(e),Object.assign(window,{acceptLegalConsent:fi,addBox:at,addSampleCandidates:wt,addTaxonomyRule:Ut,cancelDecryptExportModal:Ti,disableAppLock:Pi,lockAppNow:Mi,saveAppLockSettings:Ai,submitDecryptExportModal:Ei,toggleAppLockPanel:Oi,toggleExportEncryptedInputs:Ci,unlockAppWithPin:Ni,clearCurrentSelection:on,closeBulkModal:St,closeAboutModal:Ir,closeConfirmModal:Er,closeDataActionModal:Sr,closeEditModal:Ot,closeHelpModal:Pr,closeInstallPwaModal:Jr,closeKeyBackupModal:ft,closeLegalDocsModal:_i,closeLicenseModal:Rr,closePauseTallyModal:_n,closePrintPreviewModal:cr,closeReopenTallyModal:Gn,closeResetWordConfirmModal:kr,closeStatusOverrideModal:On,closeTaxonomyOverrideModal:Mn,closeZipPackageModal:ti,confirmApproveResults:qn,confirmBoxPhysicalCount:vi,confirmLoadGuidedDemoData:Tt,confirmPauseTally:vn,confirmReopenTally:Kn,confirmResetAll:Dr,confirmStatusOverride:kn,confirmTaxonomyOverride:Nn,copyReportText:dr,copySinglePackageFile:ri,declineLegalConsent:pi,deleteBallotById:xn,dismissPwaBanner:Yr,downloadFullAppZip:ai,downloadPrintHtml:ur,downloadSinglePackageFile:ni,executeResetAll:Mr,exportBackupJson:mr,exportDeviceEnrollment:mt,exportCsv:fr,finishTallyAndShowResults:wn,finishTallyProcess:Un,generateQuickBoxes:ot,goToNextBox:Cn,handleAddCandidate:bt,handleAddCommitteeMember:Nt,handleAddObserver:Rt,handleCoordinatorMergeFiles:wr,handleEnrollmentFilesImport:ht,handleObserverCandidateSelectChange:Lt,handleObserverRoleChange:It,handlePauseResumeClick:hn,handleSmartPwaInstallClick:Zr,importBackupJson:Tr,importResultsApprovalFromSetup:Vn,importResultsTallyEndFromSetup:Rn,moveBox:ct,moveCandidate:At,nextSetupStep:Qt,openBulkModal:xt,openAboutFromHelp:yi,openAboutModal:Fr,openDataActionModal:xr,openEditModal:Dt,openHelpModal:Nr,openInstallPwaModal:qr,openKeyBackupModal:dt,openLegalDocsModal:gi,openLicenseModal:Lr,openPrintPreviewModal:sr,openReopenTallyModal:Wn,openTaxonomyOverrideModal:jn,prevSetupStep:$t,printOfficialReportNow:lr,recordBlankBallot:pn,recordInvalidBallot:mn,recordValidBallot:fn,removeBox:st,removeCandidate:jt,removeCommitteeMember:Pt,removeEnrolledDevice:gt,removeListRule:Gt,removeObserver:zt,removeQuotaRule:Kt,removeSeatRule:Wt,resumeTally:yn,saveBulkCandidates:Ct,saveEditCandidate:kt,saveReconciliationOverride:tr,selectActiveBox:Sn,setBoxMode:it,setCandidateStatusOverride:Dn,setElectionDurationMode:tt,setResultsApprovalNow:Bn,setResultsTallyEndNow:Ln,setSetupStep:Zt,startTallyStage:qe,submitKeyBackupAction:pt,switchLegalDocTab:hi,switchStage:Ke,toggleCandidateSelection:an,toggleQuorumSetting:Ze,toggleSound:We,toggleTallyEndAuto:rt,triggerNativePwaInstall:Xr,undoLastBallot:bn,updateBallotChoicesMode:Vt,updateBoxPhysicalCount:er,updateLegalConsentButtonState:di,updateMinVotesType:$e,updateResultsApprovalManual:Hn,updateResultsTallyEndManual:zn,updateSetting:Xe,validateResetConfirmWord:jr});