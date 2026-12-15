import {
  escapeHtml,
  getAuthorPhotoDataUrl,
  isVersionDifferent,
  fetchRemoteAppVersion,
  applyLocalAppUpdate,
  getOrCreateDeviceId,
  getOrCreateSigningKeyPair,
  computeJwkThumbprint,
  exportWrappedSigningKey,
  importWrappedSigningKey,
  isEncryptedExportContainer,
  encryptExportPackage,
  decryptExportPackage,
  isValidPinFormat,
  hashPin,
  verifyPin,
  appendEvent,
  sha256Hex
} from '../core/index.js';

import {
  chkAppendEvent,
  chkSaveSnapshot,
  chkLoadAllState,
  chkReplaceFullState,
  chkClearAllData,
  chkSaveAdminPin,
  chkLoadAdminPin,
  buildCsvString,
  buildStationsTemplateCsv,
  parseStationsCsv,
  buildVotersTemplateCsv,
  parseVotersCsv,
  computeStationCapacity,
  validateStationsAllocation,
  detectStationConflicts,
  generateUniqueArabicNames,
  normalizeArabicForSearch,
  validateUniqueStationSerials,
  recomputeStationSerials,
  addOrImportVoters,
  computeCheckingStats,
  isCheckingStateClean,
  buildCheckingPackage,
  verifyCheckingPackage,
  mergeStationAttendancePackages,
  buildCheckingAuditCsvRows
} from './core/index.js';

const LEGAL_CONSENT_KEY = 'farz_checking_legal_consent_v1';
const CHECKING_DEVICE_ID_KEY = 'farz_checking_device_id_v1';
const CHECKING_CRYPTO_DB = 'farz_checking_crypto_v1';
const CHECKING_THUMBPRINT_KEY = 'farz_checking_signing_pub_thumbprint_v1';
const DEVICE_ID = getOrCreateDeviceId(
  typeof localStorage !== 'undefined' ? localStorage : null,
  CHECKING_DEVICE_ID_KEY
);
let signingKeyPair = null;
let deviceFingerprint = '';
let adminUnlocked = false;
let currentMode = 'home';
let currentAdminStep = 1;
let currentInquiryTab = 'all';
let keyBackupMode = 'export';
let pendingImportResolve = null;

function createDefaultCheckingState() {
  const today = new Date().toISOString().slice(0, 10);
  return {
    settings: {
      electionTitle: '',
      durationMode: 'single',
      startDate: today,
      startTime: '09:00',
      endDate: today,
      endTime: '17:00',
      lastReviewDate: today,
      lastReviewNotVerified: false,
      totalRegisteredInTables: 0,
      totalEligibleVoters: 0
    },
    stations: [],
    voters: [],
    attendance: {},
    trustedDevices: [],
    activeStationPackageNumber: '',
    events: []
  };
}

let state = createDefaultCheckingState();

function getAppVersion() {
  const meta = document.querySelector('meta[name="farz-app-version"]');
  return meta ? meta.getAttribute('content') || 'dev' : 'dev';
}

function showToast(message, type = 'info') {
  const cont = document.getElementById('toastContainer');
  if (!cont) return;
  const colors = {
    success: 'bg-emerald-700 text-white border-emerald-800',
    error: 'bg-rose-700 text-white border-rose-800',
    warning: 'bg-amber-500 text-slate-950 border-amber-600',
    info: 'bg-civic-900 text-white border-civic-800'
  };
  const el = document.createElement('div');
  el.className = `pointer-events-auto px-4 py-3 rounded-xl border shadow-lg text-xs sm:text-sm font-extrabold transition ${colors[type] || colors.info}`;
  el.textContent = message;
  cont.appendChild(el);
  setTimeout(() => el.remove(), 4200);
}

function downloadTextFile(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildFilename(kind, ext) {
  const title = (state.settings?.electionTitle || 'checking')
    .trim()
    .replace(/[^\u0600-\u06FFa-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'checking';
  const d = new Date();
  const ts = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}_${String(d.getHours()).padStart(2, '0')}-${String(d.getMinutes()).padStart(2, '0')}-${String(d.getSeconds()).padStart(2, '0')}`;
  return `${title}_${kind}_${ts}.${ext}`;
}

async function saveState() {
  try {
    await chkSaveSnapshot(state);
  } catch (err) {
    showToast(`⛔ تعذر الحفظ في IndexedDB: ${err?.message || err}`, 'error');
  }
}

async function recordAuditEvent(type, boxId, payload) {
  if (!Array.isArray(state.events)) state.events = [];
  const ev = await appendEvent(state.events, {
    deviceId: DEVICE_ID,
    boxId,
    type,
    payload
  });
  try {
    await chkAppendEvent(ev);
  } catch (err) {
    showToast(`⛔ تعذر تسجيل الحدث: ${err?.message || err}`, 'error');
  }
}

function registerCurrentDeviceTrusted() {
  if (!deviceFingerprint) return;
  if (!Array.isArray(state.trustedDevices)) state.trustedDevices = [];
  if (!state.trustedDevices.some((d) => d.fingerprint === deviceFingerprint)) {
    state.trustedDevices.push({
      deviceId: DEVICE_ID,
      fingerprint: deviceFingerprint,
      addedAt: new Date().toISOString()
    });
  }
}

function switchMode(mode) {
  currentMode = mode;
  ['home', 'admin', 'inquiry', 'station'].forEach((m) => {
    const sec = document.getElementById(`chk-stage-${m}`);
    if (sec) sec.classList.toggle('hidden', m !== mode);
    const btn = document.getElementById(`chkNav${m.charAt(0).toUpperCase() + m.slice(1)}`);
    if (btn) {
      btn.className = m === mode
        ? 'flex-1 lg:flex-none min-h-[44px] lg:min-h-0 px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap bg-white text-civic-900 shadow-sm'
        : 'flex-1 lg:flex-none min-h-[44px] lg:min-h-0 px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap text-slate-100 hover:bg-civic-700 hover:text-white';
    }
  });
  if (mode === 'admin') renderAdminStage();
  else if (mode === 'inquiry') renderInquiryStage();
  else if (mode === 'station') renderStationManagementStage();
}

async function renderAdminGate() {
  const gate = document.getElementById('adminPinGateCard');
  const ws = document.getElementById('adminWorkspace');
  if (!gate || !ws) return;
  if (adminUnlocked) {
    gate.classList.add('hidden');
    ws.classList.remove('hidden');
    return;
  }
  gate.classList.remove('hidden');
  ws.classList.add('hidden');

  const titleEl = document.getElementById('adminPinGateTitle');
  const descEl = document.getElementById('adminPinGateDesc');
  const confirmWrap = document.getElementById('adminPinConfirmWrap');
  const pinInput = document.getElementById('adminPinInput');
  const confirmInput = document.getElementById('adminPinConfirmInput');
  if (pinInput) pinInput.value = '';
  if (confirmInput) confirmInput.value = '';

  const pinRec = await chkLoadAdminPin();

  if (!pinRec) {
    if (titleEl) titleEl.textContent = 'إنشاء رقم PIN للإدارة (أول مرة)';
    if (descEl) descEl.textContent = 'أدخل رقم PIN من 4 إلى 8 أرقام لحماية بيانات الانتخابات والناخبين.';
    if (confirmWrap) confirmWrap.classList.remove('hidden');
  } else {
    if (titleEl) titleEl.textContent = 'إدخال رقم PIN لفتح الإدارة';
    if (descEl) descEl.textContent = 'أدخل رقم PIN المعتمد للوصول إلى إعدادات اللجان ومن لهم حق التصويت.';
    if (confirmWrap) confirmWrap.classList.add('hidden');
  }
}

async function submitAdminPin() {
  const pinInput = document.getElementById('adminPinInput');
  const confirmInput = document.getElementById('adminPinConfirmInput');
  const pin = pinInput ? pinInput.value.trim() : '';
  if (!isValidPinFormat(pin)) {
    showToast('رقم PIN يجب أن يتكون من 4 إلى 8 أرقام.', 'warning');
    return;
  }
  const existing = await chkLoadAdminPin();
  if (!existing) {
    const confirmPin = confirmInput ? confirmInput.value.trim() : '';
    if (pin !== confirmPin) {
      showToast('رقما PIN غير متطابقين.', 'error');
      return;
    }
    const rec = await hashPin(pin);
    await chkSaveAdminPin(rec);
    adminUnlocked = true;
    await recordAuditEvent('SETUP_CHANGE', null, { action: 'admin_pin_created' });
    showToast('تم إنشاء رقم PIN وفتح قسم الإدارة بنجاح.', 'success');
  } else {
    const ok = await verifyPin(pin, existing);
    if (!ok) {
      showToast('رقم PIN غير صحيح.', 'error');
      return;
    }
    adminUnlocked = true;
    showToast('تم فتح قسم الإدارة.', 'success');
  }
  renderAdminStage();
}

function lockAdminWorkspace() {
  adminUnlocked = false;
  renderAdminGate();
  showToast('تم قفل قسم الإدارة.', 'info');
}

function setAdminStep(stepNum) {
  const targetStep = parseInt(stepNum, 10) || 1;
  if (targetStep > 1 && currentAdminStep === 1) {
    const check = validateStationsAllocation(
      state.stations,
      state.settings.totalEligibleVoters,
      state.settings.totalRegisteredInTables
    );
    if (!check.valid) {
      showToast(`⛔ لا يمكن الانتقال للصفحة التالية قبل حل التعارض: ${check.error}`, 'error');
      return;
    }
  }
  currentAdminStep = targetStep;
  [1, 2, 3].forEach((n) => {
    const stepEl = document.getElementById(`adminStep${n}`);
    const btnEl = document.getElementById(`adminTabBtn${n}`);
    if (stepEl) stepEl.classList.toggle('hidden', n !== currentAdminStep);
    if (btnEl) {
      btnEl.className = n === currentAdminStep
        ? 'px-4 py-2 rounded-xl text-xs font-black bg-civic-900 text-white'
        : 'px-4 py-2 rounded-xl text-xs font-black bg-slate-100 text-slate-700';
    }
  });
  if (currentAdminStep === 2) renderAdminVotersStep();
  else if (currentAdminStep === 3) renderAdminStatsStep();
}

function updateAdminDemoButtonsVisibility() {
  const clean = isCheckingStateClean(state);
  ['adminDemoSmallBtn', 'adminDemoLargeBtn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', !clean);
  });
}

function renderAdminStage() {
  renderAdminGate();
  if (!adminUnlocked) return;
  updateAdminDemoButtonsVisibility();
  const s = state.settings;
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val ?? '';
  };
  setVal('chkElectionTitle', s.electionTitle);
  setVal('chkTotalRegistered', s.totalRegisteredInTables || '');
  setVal('chkTotalEligible', s.totalEligibleVoters || '');
  setVal('chkDurationMode', s.durationMode || 'single');
  setVal('chkStartDate', s.startDate);
  setVal('chkStartTime', s.startTime);
  setVal('chkEndDate', s.endDate);
  setVal('chkEndTime', s.endTime);
  setVal('chkLastReviewDate', s.lastReviewDate);
  const notVer = document.getElementById('chkLastReviewNotVerified');
  const revDate = document.getElementById('chkLastReviewDate');
  if (notVer) notVer.checked = Boolean(s.lastReviewNotVerified);
  if (revDate) revDate.disabled = Boolean(s.lastReviewNotVerified);
  const endWrap = document.getElementById('chkEndDateWrap');
  if (endWrap) endWrap.classList.toggle('hidden', s.durationMode !== 'multi');
  const headerTitle = document.getElementById('chkHeaderTitle');
  if (headerTitle) {
    headerTitle.textContent = s.electionTitle ? `استعلام — ${s.electionTitle}` : 'استعلام — اللجان ومن لهم حق التصويت';
  }
  renderAdminStationsTable();
  setAdminStep(currentAdminStep);
}

async function updateChkSetting(key, value) {
  if (key === 'totalEligibleVoters' || key === 'totalRegisteredInTables') {
    state.settings[key] = Math.max(0, parseInt(value, 10) || 0);
  } else {
    state.settings[key] = value;
  }
  const regTotal = state.settings.totalRegisteredInTables || 0;
  const eligTotal = state.settings.totalEligibleVoters || 0;
  const regAlert = document.getElementById('eligibleVsRegisteredAlert');
  if (regAlert) {
    if (regTotal > 0 && eligTotal > regTotal) {
      regAlert.classList.remove('hidden');
      regAlert.textContent = `⚠️ خطأ: عدد من لهم حق التصويت (${eligTotal}) لا يجوز أن يكون أكبر من عدد المقيدين في الجداول (${regTotal}).`;
    } else {
      regAlert.classList.add('hidden');
      regAlert.textContent = '';
    }
  }
  if (key === 'durationMode') {
    const endWrap = document.getElementById('chkEndDateWrap');
    if (endWrap) endWrap.classList.toggle('hidden', value !== 'multi');
  }
  if (key === 'electionTitle') {
    const headerTitle = document.getElementById('chkHeaderTitle');
    if (headerTitle) {
      headerTitle.textContent = value ? `استعلام — ${value}` : 'استعلام — اللجان ومن لهم حق التصويت';
    }
  }
  renderAdminStationsTable();
  updateAdminDemoButtonsVisibility();
  await saveState();
}

async function toggleReviewNotVerified(checked) {
  state.settings.lastReviewNotVerified = Boolean(checked);
  const revDate = document.getElementById('chkLastReviewDate');
  if (revDate) revDate.disabled = Boolean(checked);
  await saveState();
}

function renderAdminStationsTable() {
  updateAdminDemoButtonsVisibility();
  const tbody = document.getElementById('adminStationsTableBody');
  const banner = document.getElementById('stationsAllocationBanner');
  if (!tbody) return;
  const totalElig = state.settings.totalEligibleVoters || 0;
  const totalReg = state.settings.totalRegisteredInTables || 0;
  const check = validateStationsAllocation(state.stations, totalElig, totalReg);
  const nextBtn = document.getElementById('adminStep1NextBtn');
  if (nextBtn) {
    nextBtn.disabled = !check.valid;
  }
  if (banner) {
    if (state.stations.length === 0 && !(totalReg > 0 && totalElig > totalReg)) {
      banner.classList.add('hidden');
    } else {
      banner.classList.remove('hidden');
      if (!check.valid) {
        banner.className = 'p-3 rounded-xl text-xs font-bold bg-rose-50 border border-rose-200 text-rose-800';
        banner.textContent = `⚠️ ${check.error}`;
      } else {
        banner.className = 'p-3 rounded-xl text-xs font-bold bg-emerald-50 border border-emerald-200 text-emerald-800';
        banner.textContent = `✓ عدد اللجان: ${state.stations.length} | المخصص من أصل من لهم حق التصويت: ${check.allocatedTotal} من ${totalElig || 'غير محدد'}.`;
      }
    }
  }
  if (state.stations.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-xs text-slate-400">لم تُضف لجان بعد.</td></tr>';
    return;
  }
  const modeLabels = { free: 'حر (مفتوح)', percent: 'نسبة من الإجمالي (%)', count: 'عدد ثابت' };
  tbody.innerHTML = state.stations.map((st) => {
    const cap = computeStationCapacity(st, totalElig);
    const valStr = st.allocationMode === 'free'
      ? 'مفتوح'
      : (st.allocationMode === 'percent' ? `${st.allocationValue}% (${cap} صوت)` : `${st.allocationValue} صوت`);
    return `
      <tr>
        <td class="p-2.5 font-black text-civic-900">${escapeHtml(st.stationNumber)}</td>
        <td class="p-2.5 font-extrabold text-slate-900">${escapeHtml(st.name)}</td>
        <td class="p-2.5 text-xs font-bold text-slate-600">${escapeHtml(modeLabels[st.allocationMode] || 'حر')}</td>
        <td class="p-2.5 font-bold text-slate-800">${escapeHtml(valStr)}</td>
        <td class="p-2.5">
          <div class="flex flex-wrap gap-1.5">
            <button type="button" data-ev="click" data-fn="openStationEditModal" data-arg="${escapeHtml(st.stationNumber)}" class="px-2.5 py-1 rounded-lg bg-civic-50 hover:bg-civic-100 text-civic-900 text-xs font-extrabold">✏️ تعديل</button>
            <button type="button" data-ev="click" data-fn="removeStation" data-arg="${escapeHtml(st.stationNumber)}" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold">حذف</button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

let editingStationNumber = null;

function openStationEditModal(stationNum) {
  const st = state.stations.find((s) => String(s.stationNumber) === String(stationNum));
  if (!st) return;
  editingStationNumber = String(st.stationNumber);
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ''; };
  setVal('editStationNum', st.stationNumber);
  setVal('editStationName', st.name);
  setVal('editStationMode', st.allocationMode || 'free');
  setVal('editStationVal', st.allocationValue || 0);
  document.getElementById('stationEditModal')?.classList.remove('hidden');
}

function closeStationEditModal() {
  editingStationNumber = null;
  document.getElementById('stationEditModal')?.classList.add('hidden');
}

async function saveStationEdit() {
  if (!editingStationNumber) return;
  const numEl = document.getElementById('editStationNum');
  const nameEl = document.getElementById('editStationName');
  const modeEl = document.getElementById('editStationMode');
  const valEl = document.getElementById('editStationVal');
  const newNum = numEl ? numEl.value.trim() : '';
  const newName = nameEl ? nameEl.value.trim() : '';
  const newMode = modeEl ? modeEl.value : 'free';
  const newVal = newMode === 'free' ? 0 : Math.max(0, Number(valEl?.value) || 0);

  const updated = state.stations.map((s) => (
    String(s.stationNumber) === editingStationNumber
      ? { stationNumber: newNum, name: newName, allocationMode: newMode, allocationValue: newVal }
      : s
  ));
  const check = validateStationsAllocation(updated, state.settings.totalEligibleVoters, state.settings.totalRegisteredInTables);
  if (!check.valid) {
    if ((check.reason === 'pct_gt_100' || check.reason === 'allocated_gt_eligible') && valEl) {
      valEl.value = '0';
    }
    showToast(check.error, 'error');
    return;
  }
  const oldNum = editingStationNumber;
  state.stations = updated;
  if (oldNum !== newNum) {
    state.voters = state.voters.map((v) => (String(v.station) === oldNum ? { ...v, station: newNum } : v));
  }
  closeStationEditModal();
  await recordAuditEvent('SETUP_CHANGE', newNum, { action: 'station_edit', oldStationNumber: oldNum, stationNumber: newNum, name: newName, allocationMode: newMode, allocationValue: newVal });
  await saveState();
  renderAdminStationsTable();
  showToast('تم تعديل بيانات اللجنة وتسجيل التعديل في سجل العمليات.', 'success');
}

function closeStationConflictModal() {
  document.getElementById('stationConflictModal')?.classList.add('hidden');
}

function exportStationsCsv() {
  const modeAr = { free: 'حر', percent: 'نسبة', count: 'عدد' };
  const rows = [
    ['رقم اللجنة', 'اسم اللجنة', 'نوع التوزيع', 'القيمة', 'السعة المتوقعة']
  ];
  const totalElig = state.settings.totalEligibleVoters || 0;
  for (const st of state.stations) {
    const cap = computeStationCapacity(st, totalElig);
    rows.push([
      st.stationNumber,
      st.name,
      modeAr[st.allocationMode] || 'حر',
      st.allocationValue || 0,
      cap === null ? 'مفتوح' : cap
    ]);
  }
  downloadTextFile(buildFilename('stations', 'csv'), buildCsvString(rows), 'text/csv;charset=utf-8');
  showToast('تم تصدير جدول اللجان بصيغة CSV.', 'success');
}

async function addStationManual() {
  const numEl = document.getElementById('newStationNum');
  const nameEl = document.getElementById('newStationName');
  const modeEl = document.getElementById('newStationMode');
  const valEl = document.getElementById('newStationVal');
  const stationNumber = numEl ? numEl.value.trim() : '';
  const name = nameEl ? nameEl.value.trim() : '';
  const allocationMode = modeEl ? modeEl.value : 'free';
  const allocationValue = allocationMode === 'free' ? 0 : Math.max(0, Number(valEl?.value) || 0);

  const candidate = [...state.stations, { stationNumber, name, allocationMode, allocationValue }];
  const check = validateStationsAllocation(candidate, state.settings.totalEligibleVoters, state.settings.totalRegisteredInTables);
  if (!check.valid) {
    if ((check.reason === 'pct_gt_100' || check.reason === 'allocated_gt_eligible') && valEl) {
      valEl.value = '0';
    }
    showToast(check.error, 'error');
    return;
  }
  state.stations = candidate;
  if (numEl) numEl.value = String(state.stations.length + 1);
  if (nameEl) nameEl.value = '';
  if (valEl) valEl.value = '0';
  await recordAuditEvent('SETUP_CHANGE', null, { action: 'station_add', stationNumber, name });
  await saveState();
  renderAdminStationsTable();
  showToast('تمت إضافة اللجنة.', 'success');
}

async function removeStation(stationNum) {
  state.stations = state.stations.filter((s) => String(s.stationNumber) !== String(stationNum));
  await recordAuditEvent('SETUP_CHANGE', null, { action: 'station_remove', stationNumber: stationNum });
  await saveState();
  renderAdminStationsTable();
}

function downloadStationsTemplate() {
  downloadTextFile('نموذج_اللجان_الانتخابية.csv', buildStationsTemplateCsv(), 'text/csv;charset=utf-8');
  showToast('تم تحميل نموذج اللجان بصيغة CSV المتوافقة مع إكسل.', 'success');
}

async function handleStationsFileUpload(el) {
  const file = el?.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = parseStationsCsv(text);

    if (state.stations.length > 0) {
      const conflictRes = detectStationConflicts(state.stations, parsed);
      if (conflictRes.hasConflict) {
        const bodyEl = document.getElementById('stationConflictBody');
        if (bodyEl) {
          bodyEl.innerHTML = `
            <p class="font-bold text-rose-800">تم رفض استيراد الملف لوجود تعارض في أرقام أو أسماء اللجان التالية مع اللجان المسجلة مسبقاً:</p>
            <ul class="list-disc pr-5 space-y-1">
              ${conflictRes.conflicts.map((c) => `<li>${escapeHtml(c.reason)}</li>`).join('')}
            </ul>`;
        }
        document.getElementById('stationConflictModal')?.classList.remove('hidden');
        return;
      }
      const existingNums = new Set(state.stations.map((s) => String(s.stationNumber).trim()));
      const newOnly = parsed.filter((s) => !existingNums.has(String(s.stationNumber).trim()));
      const combined = [...state.stations, ...newOnly];
      const check = validateStationsAllocation(combined, state.settings.totalEligibleVoters, state.settings.totalRegisteredInTables);
      if (!check.valid) {
        showToast(check.error, 'error');
        return;
      }
      state.stations = combined;
      await recordAuditEvent('SETUP_CHANGE', null, { action: 'stations_csv_merged', addedCount: newOnly.length });
      await saveState();
      renderAdminStationsTable();
      showToast(`تم التحقق من اللجان وإضافة ${newOnly.length} لجان جديدة دون تعارض.`, 'success');
      return;
    }

    const check = validateStationsAllocation(parsed, state.settings.totalEligibleVoters, state.settings.totalRegisteredInTables);
    if (!check.valid) {
      showToast(check.error, 'error');
      return;
    }
    state.stations = parsed;
    await recordAuditEvent('SETUP_CHANGE', null, { action: 'stations_csv_import', count: parsed.length });
    await saveState();
    renderAdminStationsTable();
    showToast(`تم استيراد ${parsed.length} لجان بنجاح.`, 'success');
  } catch (err) {
    showToast(err?.message || 'تعذر قراءة ملف اللجان.', 'error');
  } finally {
    el.value = '';
  }
}

function renderAdminVotersStep() {
  const sel = document.getElementById('newVoterStation');
  if (sel) {
    sel.innerHTML = state.stations.length === 0
      ? '<option value="">أضف لجاناً أولاً</option>'
      : '<option value="">توزيع تلقائي</option>' + state.stations.map((s) =>
        `<option value="${escapeHtml(s.stationNumber)}">${escapeHtml(s.stationNumber)} — ${escapeHtml(s.name)}</option>`
      ).join('');
  }
  renderAdminVotersTable();
}

let adminVotersPage = 1;
let adminVotersPageSize = 50;
let editingVoterIdNumber = null;

function onAdminVoterSearchInput() {
  adminVotersPage = 1;
  renderAdminVotersTable();
}

function setAdminVotersPage(pageNum) {
  adminVotersPage = Math.max(1, parseInt(pageNum, 10) || 1);
  renderAdminVotersTable();
}

function setAdminVotersPageSize(sizeVal) {
  adminVotersPageSize = Math.max(10, parseInt(sizeVal, 10) || 50);
  adminVotersPage = 1;
  renderAdminVotersTable();
}

function renderAdminVotersTable() {
  const tbody = document.getElementById('adminVotersTableBody');
  const pagBar = document.getElementById('adminVotersPaginationBar');
  if (!tbody) return;
  const rawQ = (document.getElementById('adminVoterSearchInput')?.value || '').trim();
  const qLower = rawQ.toLowerCase();
  const normQ = normalizeArabicForSearch(rawQ);

  const filtered = state.voters.filter((v) =>
    !rawQ ||
    normalizeArabicForSearch(v.name).includes(normQ) ||
    String(v.id_number).toLowerCase().includes(qLower) ||
    String(v.station).toLowerCase().includes(qLower) ||
    String(v.id) === rawQ ||
    String(v.id_station) === rawQ
  );

  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / adminVotersPageSize));
  if (adminVotersPage > totalPages) adminVotersPage = totalPages;
  const startIdx = (adminVotersPage - 1) * adminVotersPageSize;
  const pageSlice = filtered.slice(startIdx, startIdx + adminVotersPageSize);

  if (pagBar) {
    pagBar.innerHTML = `
      <div class="font-bold text-slate-700">
        إجمالي المطابق: <strong>${totalCount}</strong> | صفحة <strong>${adminVotersPage}</strong> من <strong>${totalPages}</strong>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <label class="flex items-center gap-1 font-bold text-slate-700">
          <span>لكل صفحة:</span>
          <select aria-label="عدد السجلات في الصفحة" data-ev="change" data-fn="setAdminVotersPageSize" data-val="value" class="text-xs font-bold py-1 px-2 rounded-lg">
            <option value="50" ${adminVotersPageSize === 50 ? 'selected' : ''}>50</option>
            <option value="100" ${adminVotersPageSize === 100 ? 'selected' : ''}>100</option>
            <option value="200" ${adminVotersPageSize === 200 ? 'selected' : ''}>200</option>
          </select>
        </label>
        <button type="button" data-ev="click" data-fn="setAdminVotersPage" data-arg="${adminVotersPage - 1}" ${adminVotersPage <= 1 ? 'disabled' : ''} class="px-3 py-1 rounded-lg bg-white border border-slate-300 font-extrabold text-slate-700 disabled:opacity-40">السابق</button>
        <button type="button" data-ev="click" data-fn="setAdminVotersPage" data-arg="${adminVotersPage + 1}" ${adminVotersPage >= totalPages ? 'disabled' : ''} class="px-3 py-1 rounded-lg bg-white border border-slate-300 font-extrabold text-slate-700 disabled:opacity-40">التالي</button>
      </div>`;
  }

  if (pageSlice.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="p-4 text-center text-xs text-slate-400">لا توجد سجلات مطابقة.</td></tr>';
    return;
  }
  tbody.innerHTML = pageSlice.map((v) => `
    <tr>
      <td class="p-2 font-black text-slate-700">${escapeHtml(v.id)}</td>
      <td class="p-2 font-extrabold text-slate-900">${escapeHtml(v.name)}</td>
      <td class="p-2 font-bold text-civic-900">${escapeHtml(v.id_number)}</td>
      <td class="p-2">
        <span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold ${v.qualified === 1 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
          ${v.qualified === 1 ? 'نعم' : 'لا'}
        </span>
      </td>
      <td class="p-2 font-bold">${escapeHtml(v.station)}</td>
      <td class="p-2 font-black text-civic-900">${escapeHtml(v.id_station)}</td>
      <td class="p-2 text-slate-600 font-semibold">${escapeHtml(v.parent || '—')}</td>
      <td class="p-2">
        <div class="flex flex-wrap gap-1">
          <button type="button" data-ev="click" data-fn="openVoterEditModal" data-arg="${escapeHtml(v.id_number)}" class="px-2 py-1 rounded bg-civic-50 hover:bg-civic-100 text-civic-900 text-[11px] font-extrabold">✏️ تعديل</button>
          <button type="button" data-ev="click" data-fn="removeVoter" data-arg="${escapeHtml(v.id_number)}" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-extrabold">حذف</button>
        </div>
      </td>
    </tr>`).join('');
}

function openVoterEditModal(idNumber) {
  const v = state.voters.find((x) => x.id_number === idNumber);
  if (!v) return;
  editingVoterIdNumber = v.id_number;
  const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ''; };
  setVal('editVoterName', v.name);
  setVal('editVoterIdNum', v.id_number);
  setVal('editVoterQualified', String(v.qualified === 0 ? 0 : 1));
  const stSel = document.getElementById('editVoterStation');
  if (stSel) {
    stSel.innerHTML = state.stations.map((s) =>
      `<option value="${escapeHtml(s.stationNumber)}" ${String(s.stationNumber) === String(v.station) ? 'selected' : ''}>${escapeHtml(s.stationNumber)} — ${escapeHtml(s.name)}</option>`
    ).join('');
  }
  setVal('editVoterParent', v.parent || '');
  document.getElementById('voterEditModal')?.classList.remove('hidden');
}

function closeVoterEditModal() {
  editingVoterIdNumber = null;
  document.getElementById('voterEditModal')?.classList.add('hidden');
}

async function saveVoterEdit() {
  if (!editingVoterIdNumber) return;
  const name = (document.getElementById('editVoterName')?.value || '').trim();
  const newIdNum = (document.getElementById('editVoterIdNum')?.value || '').trim();
  const qualified = document.getElementById('editVoterQualified')?.value === '0' ? 0 : 1;
  const station = (document.getElementById('editVoterStation')?.value || '').trim();

  if (!name) { showToast('الاسم بالكامل إلزامي.', 'warning'); return; }
  if (!newIdNum) { showToast('رقم التعريف إلزامي.', 'warning'); return; }
  if (newIdNum !== editingVoterIdNumber && state.voters.some((x) => x.id_number === newIdNum)) {
    showToast(`رقم التعريف (${newIdNum}) مكرر لعضو آخر.`, 'error');
    return;
  }

  let updated = state.voters.map((x) => {
    if (x.id_number === editingVoterIdNumber) {
      return { ...x, name, id_number: newIdNum, qualified, station };
    }
    if (editingVoterIdNumber !== newIdNum && x.parent === editingVoterIdNumber) {
      return { ...x, parent: newIdNum };
    }
    return x;
  });
  updated = recomputeStationSerials(updated);
  const serialCheck = validateUniqueStationSerials(updated);
  if (!serialCheck.valid) {
    showToast(serialCheck.error, 'error');
    return;
  }
  state.voters = updated;
  if (editingVoterIdNumber !== newIdNum && state.attendance[editingVoterIdNumber]) {
    state.attendance[newIdNum] = { ...state.attendance[editingVoterIdNumber], id_number: newIdNum };
    delete state.attendance[editingVoterIdNumber];
  }
  const oldId = editingVoterIdNumber;
  closeVoterEditModal();
  await recordAuditEvent('SETUP_CHANGE', station, { action: 'voter_edit', oldIdNumber: oldId, id_number: newIdNum, name });
  await saveState();
  renderAdminVotersTable();
  showToast('تم تعديل بيانات العضو وإعادة التحقق من الترقيم داخل اللجنة.', 'success');
}

async function addVoterManual() {
  const nameEl = document.getElementById('newVoterName');
  const idNumEl = document.getElementById('newVoterIdNum');
  const qualEl = document.getElementById('newVoterQualified');
  const stEl = document.getElementById('newVoterStation');
  const parentEl = document.getElementById('newVoterParent');

  const res = addOrImportVoters({
    existingVoters: state.voters,
    incomingVoters: [{
      name: nameEl?.value || '',
      id_number: idNumEl?.value || '',
      qualified: qualEl?.value === '0' ? 0 : 1,
      station: stEl?.value || '',
      parent: parentEl?.value || ''
    }],
    stations: state.stations,
    totalEligible: state.settings.totalEligibleVoters
  });
  if (!res.ok) {
    showToast(res.error, 'error');
    return;
  }
  state.voters = res.voters;
  if (nameEl) nameEl.value = '';
  if (idNumEl) idNumEl.value = '';
  if (parentEl) parentEl.value = '';
  await recordAuditEvent('SETUP_CHANGE', null, { action: 'voter_add', count: 1 });
  await saveState();
  renderAdminVotersTable();
  if (res.notices.length > 0) showToast(res.notices[0], 'warning');
  else showToast('تمت إضافة العضو وتحديث الرقم داخل اللجنة.', 'success');
}

async function removeVoter(idNumber) {
  state.voters = recomputeStationSerials(state.voters.filter((v) => v.id_number !== idNumber));
  await recordAuditEvent('SETUP_CHANGE', null, { action: 'voter_remove', id_number: idNumber });
  await saveState();
  renderAdminVotersTable();
}

function downloadVotersTemplate() {
  downloadTextFile('نموذج_من_لهم_حق_التصويت.csv', buildVotersTemplateCsv(), 'text/csv;charset=utf-8');
  showToast('تم تحميل نموذج من لهم حق التصويت بصيغة CSV المتوافقة مع إكسل.', 'success');
}

async function handleVotersFileUpload(el) {
  const file = el?.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = parseVotersCsv(text);
    const res = addOrImportVoters({
      existingVoters: state.voters,
      incomingVoters: parsed,
      stations: state.stations,
      totalEligible: state.settings.totalEligibleVoters
    });
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    state.voters = res.voters;
    await recordAuditEvent('SETUP_CHANGE', null, { action: 'voters_csv_import', count: res.addedCount });
    await saveState();
    renderAdminVotersTable();
    showToast(`تم استيراد ${res.addedCount} عضواً بنجاح.${res.notices.length ? ` (${res.notices[0]})` : ''}`, 'success');
  } catch (err) {
    showToast(err?.message || 'تعذر قراءة ملف الناخبين.', 'error');
  } finally {
    el.value = '';
  }
}

function renderAdminStatsStep() {
  const stats = computeCheckingStats({
    settings: state.settings,
    stations: state.stations,
    voters: state.voters,
    attendance: state.attendance,
    events: state.events
  });
  const grid = document.getElementById('adminStatsSummaryGrid');
  if (grid) {
    const cards = [
      ['اللجان', stats.stationsCount, 'bg-civic-50 text-civic-900 border-civic-200'],
      ['العدد المستهدف', stats.totalEligibleSetting, 'bg-slate-50 text-slate-900 border-slate-200'],
      ['المسجلون فعلياً', stats.totalRegistered, 'bg-white text-civic-900 border-slate-200'],
      ['مؤهلون', stats.totalQualified, 'bg-emerald-50 text-emerald-800 border-emerald-200'],
      ['غير مؤهلين', stats.totalUnqualified, 'bg-rose-50 text-rose-800 border-rose-200'],
      ['التابعون / الحضور', `${stats.totalDependents} / ${stats.totalCheckedIn}`, 'bg-amber-50 text-amber-900 border-amber-200']
    ];
    grid.innerHTML = cards.map(([lbl, val, cls]) => `
      <div class="p-3.5 rounded-2xl border ${cls} shadow-sm">
        <div class="text-[11px] font-bold opacity-80">${lbl}</div>
        <div class="text-xl font-black mt-1">${val}</div>
      </div>`).join('');
  }
  const tbody = document.getElementById('adminStatsStationsBody');
  if (!tbody) return;
  if (stats.perStation.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="p-4 text-center text-xs text-slate-400">لا توجد لجان لعرض إحصائياتها.</td></tr>';
    return;
  }
  tbody.innerHTML = stats.perStation.map((st) => `
    <tr>
      <td class="p-2.5 font-black text-civic-900">${escapeHtml(st.stationNumber)}</td>
      <td class="p-2.5 font-extrabold text-slate-900">${escapeHtml(st.name)}</td>
      <td class="p-2.5 font-bold">${st.capacityLimit === null ? `حر (${st.assignedCount})` : st.expectedVotes}</td>
      <td class="p-2.5 font-black text-civic-900">${st.assignedCount}</td>
      <td class="p-2.5 text-xs font-bold"><span class="text-emerald-700">${st.qualifiedCount}</span> / <span class="text-rose-700">${st.unqualifiedCount}</span></td>
      <td class="p-2.5 font-bold">${st.dependentsCount}</td>
      <td class="p-2.5 font-black text-emerald-800">${st.checkedInCount}</td>
      <td class="p-2.5">
        <div class="flex flex-wrap gap-1.5">
          <button type="button" data-ev="click" data-fn="exportStationJsonByNumber" data-arg="${escapeHtml(st.stationNumber)}" class="px-2.5 py-1 rounded-lg bg-civic-900 hover:bg-civic-800 text-white text-[11px] font-extrabold">
            📤 JSON
          </button>
          <button type="button" data-ev="click" data-fn="exportStationVotersCsv" data-arg="${escapeHtml(st.stationNumber)}" class="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-extrabold">
            📊 CSV
          </button>
          <button type="button" data-ev="click" data-fn="exportStationVotersHtml" data-arg="${escapeHtml(st.stationNumber)}" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-extrabold">
            📄 HTML
          </button>
        </div>
      </td>
    </tr>`).join('');
}

async function exportStationJsonByNumber(stationNum) {
  registerCurrentDeviceTrusted();
  const pkg = await buildCheckingPackage({
    state,
    deviceId: DEVICE_ID,
    deviceFingerprint,
    appVersion: getAppVersion(),
    keyPair: signingKeyPair,
    stationNumber: stationNum
  });
  downloadTextFile(buildFilename(`station_${stationNum}`, 'json'), JSON.stringify(pkg, null, 2), 'application/json;charset=utf-8');
  await recordAuditEvent('SETUP_CHANGE', stationNum, { action: 'station_json_exported', stationNumber: stationNum });
  await saveState();
  showToast(`تم تصدير ملف اللجنة رقم (${stationNum}) موقّعاً ببصمة الجهاز.`, 'success');
}

function setInquiryTab(tab) {
  currentInquiryTab = tab === 'station' ? 'station' : 'all';
  const allBtn = document.getElementById('inqTabAllBtn');
  const stBtn = document.getElementById('inqTabStationBtn');
  const wrap = document.getElementById('inqStationFilterWrap');
  if (allBtn) {
    allBtn.className = currentInquiryTab === 'all'
      ? 'px-4 py-2 rounded-xl text-xs font-black bg-emerald-700 text-white'
      : 'px-4 py-2 rounded-xl text-xs font-black bg-slate-100 text-slate-700';
  }
  if (stBtn) {
    stBtn.className = currentInquiryTab === 'station'
      ? 'px-4 py-2 rounded-xl text-xs font-black bg-emerald-700 text-white'
      : 'px-4 py-2 rounded-xl text-xs font-black bg-slate-100 text-slate-700';
  }
  if (wrap) wrap.classList.toggle('hidden', currentInquiryTab !== 'station');
  renderInquiryResults();
}

function renderInquiryStage() {
  const sel = document.getElementById('inqStationSelect');
  if (sel) {
    sel.innerHTML = state.stations.length === 0
      ? '<option value="">لا توجد لجان</option>'
      : state.stations.map((s) => `<option value="${escapeHtml(s.stationNumber)}">${escapeHtml(s.stationNumber)} — ${escapeHtml(s.name)}</option>`).join('');
  }
  setInquiryTab(currentInquiryTab);
}

function getStationName(stationNum) {
  const st = state.stations.find((s) => String(s.stationNumber) === String(stationNum));
  return st ? st.name : `لجنة ${stationNum}`;
}

function renderInquiryResults() {
  const cont = document.getElementById('inqResultsContainer');
  if (!cont) return;
  const rawQ = (document.getElementById('inqSearchInput')?.value || '').trim();
  const qLower = rawQ.toLowerCase();
  const normQ = normalizeArabicForSearch(rawQ);
  const stSel = document.getElementById('inqStationSelect')?.value || '';

  if (!rawQ) {
    const scopeCount = currentInquiryTab === 'station' && stSel
      ? state.voters.filter((v) => String(v.station) === String(stSel)).length
      : state.voters.length;
    cont.innerHTML = `<div class="p-6 text-center text-xs sm:text-sm text-slate-600 bg-slate-50 rounded-xl border border-slate-200 font-bold">🔍 أدخل الاسم بالكامل أو رقم التعريف أو الرقم داخل اللجنة للبحث والاستعلام (إجمالي المسجلين في هذا النطاق: ${scopeCount}).</div>`;
    return;
  }

  const list = state.voters.filter((v) => {
    if (currentInquiryTab === 'station' && stSel && String(v.station) !== String(stSel)) return false;
    return (
      normalizeArabicForSearch(v.name).includes(normQ) ||
      String(v.id_number).toLowerCase().includes(qLower) ||
      String(v.id) === rawQ ||
      String(v.id_station) === rawQ
    );
  });

  if (list.length === 0) {
    cont.innerHTML = '<div class="p-6 text-center text-xs sm:text-sm text-slate-500 bg-slate-50 rounded-xl border border-slate-200">لا توجد نتائج مطابقة للبحث.</div>';
    return;
  }

  cont.innerHTML = list.slice(0, 100).map((v) => {
    const checkedIn = state.attendance[v.id_number];
    const stName = getStationName(v.station);
    const primary = v.parent ? state.voters.find((x) => x.id_number === v.parent) : null;
    const primaryLine = v.parent
      ? (primary
        ? `👤 تابع للعضو الأساسي: ${escapeHtml(primary.name)} (${escapeHtml(primary.id_number)}) — لجنة ${escapeHtml(primary.station)} #${escapeHtml(primary.id_station)}`
        : `👤 تابع للعضو الأساسي: ${escapeHtml(v.parent)}`)
      : '';
    return `
      <div class="p-4 rounded-2xl border ${v.qualified === 1 ? 'border-emerald-200 bg-emerald-50/30' : 'border-rose-200 bg-rose-50/40'} flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-base sm:text-lg font-black text-slate-900">${escapeHtml(v.name)}</span>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-black ${v.qualified === 1 ? 'bg-emerald-700 text-white' : 'bg-rose-700 text-white'}">
              ${v.qualified === 1 ? '✅ له حق التصويت' : '⛔ غير مؤهل للتصويت'}
            </span>
            ${checkedIn ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-civic-900 text-white">✓ تم تسجيل الحضور</span>` : ''}
          </div>
          <div class="text-xs sm:text-sm font-bold text-slate-700 flex flex-wrap gap-3">
            <span>رقم التعريف: <strong class="text-civic-900">${escapeHtml(v.id_number)}</strong></span>
            <span>اللجنة: <strong class="text-civic-900">${escapeHtml(v.station)} — ${escapeHtml(stName)}</strong></span>
            <span>الرقم داخل اللجنة: <strong class="text-civic-900">#${escapeHtml(v.id_station)}</strong></span>
          </div>
          ${primaryLine ? `<div class="text-xs font-extrabold text-civic-900 bg-civic-50 border border-civic-200 rounded-lg px-2.5 py-1 inline-block mt-1">${primaryLine}</div>` : ''}
        </div>
        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" data-ev="click" data-fn="logVoterInquiry" data-arg="${escapeHtml(v.id_number)}" class="px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-extrabold">
            📝 تسجيل استعلام
          </button>
          ${v.qualified === 1 ? `
          <button type="button" data-ev="click" data-fn="checkInVoter" data-arg="${escapeHtml(v.id_number)}" class="px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold">
            ${checkedIn ? '✓ مسجّل الحضور' : '✅ تسجيل حضور'}
          </button>` : ''}
          <button type="button" data-ev="click" data-fn="openSmallSlipPrintPreview" data-arg="${escapeHtml(v.id_number)}" class="px-3 py-2 rounded-xl bg-civic-900 hover:bg-civic-800 text-white text-xs font-extrabold">
            🖨️ طباعة ورقة صغيرة
          </button>
        </div>
      </div>`;
  }).join('');
}

async function logVoterInquiry(idNumber) {
  const v = state.voters.find((x) => x.id_number === idNumber);
  if (!v) return;
  await recordAuditEvent('VOTER_INQUIRY', v.station, {
    id: v.id,
    name: v.name,
    id_number: v.id_number,
    qualified: v.qualified,
    station: v.station,
    id_station: v.id_station
  });
  await saveState();
  showToast(`تم تسجيل الاستعلام للعضو «${v.name}» في سجل العمليات.`, 'success');
}

async function checkInVoter(idNumber) {
  const v = state.voters.find((x) => x.id_number === idNumber);
  if (!v) return;
  if (v.qualified !== 1) {
    showToast('⛔ لا يمكن تسجيل حضور عضو غير مؤهل للتصويت.', 'error');
    return;
  }
  if (!state.attendance[idNumber]) {
    state.attendance[idNumber] = {
      id_number: idNumber,
      station: v.station,
      checkedInAt: new Date().toISOString(),
      deviceId: DEVICE_ID,
      deviceFingerprint
    };
    await recordAuditEvent('VOTER_CHECKIN', v.station, {
      id: v.id,
      name: v.name,
      id_number: v.id_number,
      station: v.station,
      id_station: v.id_station
    });
    await saveState();
    showToast(`✅ تم تسجيل حضور «${v.name}» في لجنة ${v.station}.`, 'success');
  } else {
    showToast(`العضو «${v.name}» مسجّل حضوره مسبقاً.`, 'info');
  }
  renderInquiryResults();
  if (currentMode === 'station') renderStationManagementStage();
}

function exportSelectedInquiryStationJson() {
  const stNum = document.getElementById('inqStationSelect')?.value;
  if (!stNum) {
    showToast('اختر لجنة أولاً.', 'warning');
    return;
  }
  exportStationJsonByNumber(stNum);
}

function formatElectionScheduleLine() {
  const s = state.settings;
  const datePart = s.durationMode === 'multi' && s.endDate ? `من ${s.startDate} إلى ${s.endDate}` : `${s.startDate || ''}`;
  const reviewPart = s.lastReviewNotVerified ? 'آخر مراجعة: لم يتم التحقق' : `آخر مراجعة: ${s.lastReviewDate || '—'}`;
  return `${datePart} (${s.startTime || ''} – ${s.endTime || ''}) | ${reviewPart}`;
}

async function openSmallSlipPrintPreview(idNumber) {
  const v = state.voters.find((x) => x.id_number === idNumber);
  if (!v) return;
  logVoterInquiry(idNumber);
  recordAuditEvent('PRINT_EVENT', v.station, { kind: 'small_slip', id_number: v.id_number });
  const stName = getStationName(v.station);
  const authorPhoto = await getAuthorPhotoDataUrl('../fakhr-sm.jpg');
  const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>بطاقة استعلام</title>
  <style>
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: Arial, Tahoma, sans-serif; direction: rtl; margin: 12px; color: #0f172a; }
    .slip { border: 2px solid #102a43; border-radius: 10px; overflow: hidden; max-width: 360px; margin: 0 auto; background: #fff; }
    .slip-header { background: #f8fafc; border-bottom: 1.5px solid #102a43; padding: 10px 14px; text-align: center; }
    .slip-badge { display: inline-block; background: #102a43; color: #fff; font-size: 10px; font-weight: 800; padding: 2px 10px; border-radius: 999px; margin-bottom: 4px; }
    h1 { font-size: 15px; margin: 0 0 4px; color: #102a43; font-weight: 900; }
    .sub { font-size: 10.5px; color: #475569; }
    .slip-body { padding: 12px 14px; }
    .row { margin: 7px 0; font-size: 14px; }
    .lbl { font-weight: bold; color: #475569; font-size: 11.5px; display: block; }
    .big { font-size: 19px; font-weight: 900; color: #102a43; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 6px; font-weight: 900; font-size: 13px; color: #fff; background: ${v.qualified === 1 ? '#047857' : '#be123c'}; }
    .slip-footer { border-top: 1px solid #cbd5e1; background: #f8fafc; padding: 7px 12px; display: flex; align-items: center; gap: 7px; font-size: 9.5px; color: #475569; line-height: 1.4; }
    .slip-footer img { width: 20px; height: 20px; border-radius: 50%; object-fit: cover; border: 1px solid #cbd5e1; flex-shrink: 0; }
    .slip-footer a { color: #102a43; font-weight: 800; text-decoration: underline; }
  </style></head><body>
  <div class="slip">
    <div class="slip-header">
      <div class="slip-badge">بطاقة استعلام لجنة انتخابية — استعلام</div>
      <h1>${escapeHtml(state.settings.electionTitle || 'بطاقة استعلام لجنة انتخابية')}</h1>
      <div class="sub">${escapeHtml(formatElectionScheduleLine())}</div>
    </div>
    <div class="slip-body">
      <div class="row"><span class="lbl">الاسم بالكامل:</span><span class="big">${escapeHtml(v.name)}</span></div>
      <div class="row"><span class="lbl">رقم التعريف:</span><strong>${escapeHtml(v.id_number)}</strong></div>
      <div class="row"><span class="badge">${v.qualified === 1 ? 'له حق التصويت ✓' : 'غير مؤهل للتصويت ✕'}</span></div>
      <div class="row"><span class="lbl">رقم واسم اللجنة:</span><span class="big">${escapeHtml(v.station)} — ${escapeHtml(stName)}</span></div>
      <div class="row"><span class="lbl">الرقم المسلسل داخل اللجنة:</span><span class="big">#${escapeHtml(v.id_station)}</span></div>
      ${v.parent ? `<div class="row"><span class="lbl">تابع للعضو الأساسي:</span><strong>${escapeHtml(v.parent)}</strong></div>` : ''}
    </div>
    <div class="slip-footer">
      ${authorPhoto ? `<img src="${authorPhoto}" alt="محمد فؤاد فخرالدين" />` : ''}
      <div>تم تطوير منظومة (<a href="https://fakhr.me/farz" target="_blank" rel="noopener noreferrer">فرز / استعلام</a>) بواسطة <a href="https://fakhr.me" target="_blank" rel="noopener noreferrer">محمد فؤاد فخرالدين</a> مجاناً للمؤسسات غير الربحية دون أدنى مسؤولية عليه.</div>
    </div>
  </div></body></html>`;
  showPrintPreview(html, `بطاقة استعلام — ${v.name}`);
}

async function openFullPdfPrintPreview() {
  recordAuditEvent('PRINT_EVENT', null, { kind: 'full_voters_list' });
  const stFilter = currentInquiryTab === 'station' ? (document.getElementById('inqStationSelect')?.value || '') : '';
  const list = state.voters.filter((v) => !stFilter || String(v.station) === String(stFilter));
  const authorPhoto = await getAuthorPhotoDataUrl('../fakhr-sm.jpg');
  const html = buildVotersPrintableHtmlString(list, stFilter || null, authorPhoto, false);
  showPrintPreview(html, 'كشف من لهم حق التصويت (PDF)');
}

function showPrintPreview(html, title) {
  const modal = document.getElementById('printPreviewModal');
  const frame = document.getElementById('printPreviewFrame');
  const titleEl = document.getElementById('printPreviewTitle');
  if (titleEl) titleEl.textContent = title;
  if (frame) frame.srcdoc = html;
  if (modal) modal.classList.remove('hidden');
}

function closePrintPreviewModal() {
  const modal = document.getElementById('printPreviewModal');
  if (modal) modal.classList.add('hidden');
}

function triggerPrintWindow() {
  const frame = document.getElementById('printPreviewFrame');
  if (frame && frame.contentWindow) {
    frame.contentWindow.focus();
    frame.contentWindow.print();
  }
}

function renderStationManagementStage() {
  const fpEl = document.getElementById('chkStationFingerprint');
  if (fpEl) fpEl.textContent = deviceFingerprint || 'غير متاح';
  const cont = document.getElementById('stationMgmtContent');
  if (!cont) return;
  if (state.stations.length === 0) {
    cont.innerHTML = '<div class="p-6 text-center text-xs sm:text-sm text-slate-500 bg-slate-50 rounded-xl border border-slate-200">استورد ملف لجنة (JSON) من الزر أعلاه أو أضف لجاناً من قسم الإدارة.</div>';
    return;
  }
  const activeNum = state.activeStationPackageNumber || state.stations[0].stationNumber;
  const st = state.stations.find((s) => String(s.stationNumber) === String(activeNum)) || state.stations[0];
  const stVoters = state.voters.filter((v) => String(v.station) === String(st.stationNumber));
  const checkedCount = stVoters.filter((v) => Boolean(state.attendance[v.id_number])).length;

  cont.innerHTML = `
    <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
      <div>
        <div class="text-sm font-black text-civic-900">اللجنة النشطة: ${escapeHtml(st.stationNumber)} — ${escapeHtml(st.name)}</div>
        <div class="text-xs text-slate-600 font-bold mt-0.5">عدد الأعضاء: ${stVoters.length} | المؤهلون: ${stVoters.filter((v) => v.qualified === 1).length} | الحضور المسجل: ${checkedCount}</div>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button type="button" data-ev="click" data-fn="exportStationJsonByNumber" data-arg="${escapeHtml(st.stationNumber)}" class="px-3.5 py-2 rounded-xl bg-civic-900 text-white text-xs font-extrabold">
          📤 تصدير حزمة اللجنة (JSON)
        </button>
      </div>
    </div>
    <div class="overflow-x-auto">
      <table class="w-full text-right text-xs">
        <thead class="bg-slate-50 text-slate-700 border-b border-slate-200">
          <tr>
            <th class="p-2 font-extrabold">باللجنة</th>
            <th class="p-2 font-extrabold">الاسم بالكامل</th>
            <th class="p-2 font-extrabold">رقم العضوية/القومي</th>
            <th class="p-2 font-extrabold">الأهلية</th>
            <th class="p-2 font-extrabold">الحضور</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          ${stVoters.slice(0, 200).map((v) => `
            <tr>
              <td class="p-2 font-black text-civic-900">#${escapeHtml(v.id_station)}</td>
              <td class="p-2 font-extrabold">${escapeHtml(v.name)}</td>
              <td class="p-2 font-bold">${escapeHtml(v.id_number)}</td>
              <td class="p-2 font-bold ${v.qualified === 1 ? 'text-emerald-700' : 'text-rose-700'}">${v.qualified === 1 ? 'مؤهل' : 'غير مؤهل'}</td>
              <td class="p-2">
                ${v.qualified === 1 ? `<button type="button" data-ev="click" data-fn="checkInVoter" data-arg="${escapeHtml(v.id_number)}" class="px-2.5 py-1 rounded-lg ${state.attendance[v.id_number] ? 'bg-civic-900 text-white' : 'bg-emerald-700 text-white'} text-[11px] font-extrabold">${state.attendance[v.id_number] ? '✓ مسجّل' : 'تسجيل حضور'}</button>` : '—'}
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

async function handleStationPackageImport(el) {
  const file = el?.files?.[0];
  if (!file) return;
  try {
    let rawObj = JSON.parse(await file.text());
    if (isEncryptedExportContainer(rawObj)) {
      const pass = window.prompt('الملف مشفّر؛ أدخل كلمة المرور لفك التشفير:');
      if (!pass) return;
      rawObj = await decryptExportPackage({ container: rawObj, passphrase: pass });
    }
    const trusted = (state.trustedDevices || []).map((d) => d.fingerprint);
    let check = await verifyCheckingPackage(rawObj, { trustedFingerprints: trusted });
    if (!check.ok && check.untrustedDevice) {
      const acceptNew = window.confirm(`${check.error}\n\nهل تثق في بصمة هذا الجهاز وتريد إضافتها واستيراد ملف اللجنة؟`);
      if (!acceptNew) {
        showToast('تم رفض الملف لعدم الوثوق في بصمة الجهاز.', 'error');
        return;
      }
      check = await verifyCheckingPackage(rawObj, { trustedFingerprints: trusted, allowUntrustedDevice: true });
      if (check.ok) {
        if (!Array.isArray(state.trustedDevices)) state.trustedDevices = [];
        state.trustedDevices.push({ deviceId: check.pkg.deviceId, fingerprint: check.pkg.deviceFingerprint, addedAt: new Date().toISOString() });
      }
    }
    if (!check.ok) {
      showToast(check.error, 'error');
      return;
    }
    const pkg = check.pkg;
    state.settings = { ...state.settings, ...(pkg.settings || {}) };
    state.stations = pkg.stations || [];
    state.voters = pkg.voters || [];
    state.attendance = { ...(state.attendance || {}), ...(pkg.attendance || {}) };
    state.activeStationPackageNumber = pkg.stationNumber || (state.stations[0]?.stationNumber || '');
    await recordAuditEvent('SETUP_CHANGE', state.activeStationPackageNumber, {
      action: 'station_package_imported',
      sourceFingerprint: pkg.deviceFingerprint
    });
    await saveState();
    renderStationManagementStage();
    showToast(`تم استيراد ملف اللجنة والتحقق من بصمة الجهاز (${pkg.deviceFingerprint.slice(0, 10)}...) بنجاح.`, 'success');
  } catch (err) {
    showToast(err?.message || 'تعذر استيراد ملف اللجنة.', 'error');
  } finally {
    el.value = '';
  }
}

async function exportAuditLogJson() {
  registerCurrentDeviceTrusted();
  const pkg = await buildCheckingPackage({
    state,
    deviceId: DEVICE_ID,
    deviceFingerprint,
    appVersion: getAppVersion(),
    keyPair: signingKeyPair
  });
  downloadTextFile(buildFilename('audit_log', 'json'), JSON.stringify(pkg, null, 2), 'application/json;charset=utf-8');
  showToast('تم تصدير سجل العمليات والاستعلامات بصيغة JSON الموقّعة.', 'success');
}

function exportAuditLogCsv() {
  const rows = buildCheckingAuditCsvRows(state.events || []);
  downloadTextFile(buildFilename('audit_log', 'csv'), buildCsvString(rows), 'text/csv;charset=utf-8');
  showToast('تم تصدير سجل العمليات والاستعلامات بصيغة CSV.', 'success');
}

function openDataActionModal(mode) {
  const modal = document.getElementById('dataActionModal');
  const titleEl = document.getElementById('dataActionModalTitle');
  const bodyEl = document.getElementById('dataActionModalBody');
  if (!modal || !bodyEl) return;

  if (mode === 'export') {
    if (titleEl) titleEl.textContent = '📤 تصدير نسخة كاملة (JSON)';
    bodyEl.innerHTML = `
      <p>يتم توقيع الملف رقمياً ببصمة الجهاز (${escapeHtml(deviceFingerprint.slice(0, 12))}...).</p>
      <label class="flex items-center gap-2 font-bold"><input type="checkbox" id="chkExportEncToggle"> <span>تشفير الملف بكلمة مرور (12 حرفاً على الأقل)</span></label>
      <input type="password" id="chkExportPass1" placeholder="كلمة المرور (اختياري عند التشفير)" class="w-full text-xs font-bold">
      <input type="password" id="chkExportPass2" placeholder="تأكيد كلمة المرور" class="w-full text-xs font-bold">
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" data-ev="click" data-fn="closeDataActionModal" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold">إلغاء</button>
        <button type="button" data-ev="click" data-fn="executeFullExport" class="px-5 py-2 rounded-xl bg-civic-900 text-white font-extrabold">تصدير الآن</button>
      </div>`;
  } else if (mode === 'merge') {
    if (titleEl) titleEl.textContent = '🔀 دمج ملفات اللجان';
    bodyEl.innerHTML = `
      <p>اختر ملفات JSON الصادرة من اللجان للتحقق من التوقيع وبصمة الجهاز ودمج الحضور وسجل العمليات.</p>
      <input type="file" id="chkMergeFilesInput" multiple accept=".json,application/json" class="w-full text-xs">
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" data-ev="click" data-fn="closeDataActionModal" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold">إلغاء</button>
        <button type="button" data-ev="click" data-fn="executeMergeFiles" class="px-5 py-2 rounded-xl bg-civic-900 text-white font-extrabold">دمج الملفات</button>
      </div>`;
  } else {
    if (titleEl) titleEl.textContent = '📥 استعادة نسخة احتياطية';
    bodyEl.innerHTML = `
      <p>اختر ملف JSON احتياطي للتحقق من بصمة الجهاز والتوقيع واستعادة البيانات.</p>
      <input type="file" id="chkRestoreFileInput" accept=".json,application/json" class="w-full text-xs">
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" data-ev="click" data-fn="closeDataActionModal" class="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold">إلغاء</button>
        <button type="button" data-ev="click" data-fn="executeRestoreBackup" class="px-5 py-2 rounded-xl bg-civic-900 text-white font-extrabold">استعادة</button>
      </div>`;
  }
  modal.classList.remove('hidden');
}

function closeDataActionModal() {
  const modal = document.getElementById('dataActionModal');
  if (modal) modal.classList.add('hidden');
}

async function executeFullExport() {
  const enc = document.getElementById('chkExportEncToggle')?.checked;
  const p1 = document.getElementById('chkExportPass1')?.value || '';
  const p2 = document.getElementById('chkExportPass2')?.value || '';
  registerCurrentDeviceTrusted();
  let outObj = await buildCheckingPackage({
    state,
    deviceId: DEVICE_ID,
    deviceFingerprint,
    appVersion: getAppVersion(),
    keyPair: signingKeyPair
  });
  if (enc) {
    if (p1.length < 12 || p1 !== p2) {
      showToast('كلمة مرور التشفير يجب أن تكون 12 حرفاً على الأقل ومتطابقة.', 'error');
      return;
    }
    outObj = await encryptExportPackage({ pkg: outObj, passphrase: p1 });
  }
  downloadTextFile(buildFilename(enc ? 'full_encrypted' : 'full_backup', 'json'), JSON.stringify(outObj, null, 2), 'application/json;charset=utf-8');
  closeDataActionModal();
  showToast('تم التصدير بنجاح.', 'success');
}

async function executeMergeFiles() {
  const files = Array.from(document.getElementById('chkMergeFilesInput')?.files || []);
  if (files.length === 0) return;
  const trusted = (state.trustedDevices || []).map((d) => d.fingerprint);
  const verified = [];
  for (const f of files) {
    let raw = JSON.parse(await f.text());
    if (isEncryptedExportContainer(raw)) {
      const pass = window.prompt(`الملف ${f.name} مشفّر؛ أدخل كلمة المرور:`);
      if (!pass) return;
      raw = await decryptExportPackage({ container: raw, passphrase: pass });
    }
    let chk = await verifyCheckingPackage(raw, { trustedFingerprints: trusted });
    if (!chk.ok && chk.untrustedDevice) {
      if (!window.confirm(`${f.name}: ${chk.error}\nهل تثق في هذا الجهاز وتقبل دمجه؟`)) return;
      chk = await verifyCheckingPackage(raw, { trustedFingerprints: trusted, allowUntrustedDevice: true });
    }
    if (!chk.ok) {
      showToast(`${f.name}: ${chk.error}`, 'error');
      return;
    }
    verified.push(chk.pkg);
  }
  const merged = await mergeStationAttendancePackages({ currentState: state, packages: verified });
  state.stations = merged.stations;
  state.voters = merged.voters;
  state.attendance = merged.attendance;
  state.events = merged.events;
  await chkReplaceFullState(state);
  closeDataActionModal();
  renderAdminStage();
  showToast(`تم دمج ${verified.length} ملفات (${merged.mergedVotersCount} عضو جديد، ${merged.mergedCheckIns} حضور جديد).`, 'success');
}

async function executeRestoreBackup() {
  const file = document.getElementById('chkRestoreFileInput')?.files?.[0];
  if (!file) return;
  try {
    let raw = JSON.parse(await file.text());
    if (isEncryptedExportContainer(raw)) {
      const pass = window.prompt('الملف مشفّر؛ أدخل كلمة المرور:');
      if (!pass) return;
      raw = await decryptExportPackage({ container: raw, passphrase: pass });
    }
    const chk = await verifyCheckingPackage(raw, { allowUntrustedDevice: true });
    if (!chk.ok) {
      showToast(chk.error, 'error');
      return;
    }
    const pkg = chk.pkg;
    state = {
      ...createDefaultCheckingState(),
      settings: pkg.settings || {},
      stations: pkg.stations || [],
      voters: pkg.voters || [],
      attendance: pkg.attendance || {},
      trustedDevices: pkg.trustedDevices || [],
      events: pkg.events || []
    };
    await chkReplaceFullState(state);
    closeDataActionModal();
    switchMode('home');
    showToast(`تمت الاستعادة بنجاح (بصمة المصدر: ${pkg.deviceFingerprint.slice(0, 10)}...).`, 'success');
  } catch (err) {
    showToast(err?.message || 'تعذر استعادة النسخة.', 'error');
  }
}

function exportDeviceEnrollment() {
  const payload = {
    enrollmentVersion: 1,
    deviceId: DEVICE_ID,
    deviceFingerprint,
    publicKeyJwk: signingKeyPair?.publicKeyJwk || null,
    exportedAt: new Date().toISOString()
  };
  downloadTextFile(buildFilename('device_enrollment', 'json'), JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
  showToast('تم تصدير ملف تعريف الجهاز وبصمته.', 'success');
}

function openKeyBackupModal(mode) {
  keyBackupMode = mode === 'restore' ? 'restore' : 'export';
  const wrap = document.getElementById('keyBackupFileWrap');
  if (wrap) wrap.classList.toggle('hidden', keyBackupMode !== 'restore');
  const modal = document.getElementById('keyBackupModal');
  if (modal) modal.classList.remove('hidden');
}

function closeKeyBackupModal() {
  const modal = document.getElementById('keyBackupModal');
  if (modal) modal.classList.add('hidden');
}

async function submitKeyBackupAction() {
  const pass = document.getElementById('keyBackupPassphrase')?.value || '';
  if (pass.length < 8) {
    showToast('كلمة المرور يجب أن تكون 8 أحرف على الأقل.', 'warning');
    return;
  }
  try {
    if (keyBackupMode === 'export') {
      const wrapped = await exportWrappedSigningKey({
        privateKey: signingKeyPair.privateKey,
        publicKeyJwk: signingKeyPair.publicKeyJwk,
        deviceId: DEVICE_ID,
        passphrase: pass
      });
      downloadTextFile(buildFilename('key_backup', 'json'), JSON.stringify(wrapped, null, 2), 'application/json;charset=utf-8');
      showToast('تم تصدير النسخة المشفّرة للمفتاح.', 'success');
    } else {
      const file = document.getElementById('keyBackupFileInput')?.files?.[0];
      if (!file) return;
      const wrapped = JSON.parse(await file.text());
      await importWrappedSigningKey({
        backupObj: wrapped,
        passphrase: pass,
        dbName: CHECKING_CRYPTO_DB,
        thumbprintKey: CHECKING_THUMBPRINT_KEY
      });
      signingKeyPair = await getOrCreateSigningKeyPair(
        typeof localStorage !== 'undefined' ? localStorage : null,
        { dbName: CHECKING_CRYPTO_DB, thumbprintKey: CHECKING_THUMBPRINT_KEY }
      );
      deviceFingerprint = await computeJwkThumbprint(signingKeyPair.publicKeyJwk);
      await recordAuditEvent('KEY_RESTORED', null, { deviceFingerprint });
      await saveState();
      renderStationManagementStage();
      showToast('تمت استعادة مفتاح التوقيع المشفّر بنجاح.', 'success');
    }
    closeKeyBackupModal();
  } catch (err) {
    showToast(err?.message || 'فشل التعامل مع المفتاح المشفّر.', 'error');
  }
}

function confirmResetAll() {
  const modal = document.getElementById('resetConfirmModal');
  const inp = document.getElementById('resetConfirmInput');
  if (inp) inp.value = '';
  if (modal) modal.classList.remove('hidden');
}

function closeResetModal() {
  const modal = document.getElementById('resetConfirmModal');
  if (modal) modal.classList.add('hidden');
}

async function executeResetAll() {
  const val = (document.getElementById('resetConfirmInput')?.value || '').trim();
  if (val !== 'تأكيد') {
    showToast('يرجى كتابة كلمة «تأكيد» للمتابعة.', 'warning');
    return;
  }
  await chkClearAllData();
  adminUnlocked = false;
  state = createDefaultCheckingState();
  closeResetModal();
  switchMode('home');
  showToast('تم تصفير بيانات استعلام وإلغاء رقم PIN بنجاح؛ يمكنك تعيين رقم PIN جديد عند فتح الإدارة.', 'info');
}

async function loadAdminPresetDemo(preset) {
  const isLarge = preset === 'large';
  const voterCount = isLarge ? 20000 : 20;
  const stationCount = isLarge ? 40 : 2;
  const t0 = Date.now();
  const today = new Date().toISOString().slice(0, 10);

  state.settings = {
    electionTitle: isLarge
      ? 'انتخابات تجريبية موسّعة (20,000 مصوت / 40 لجنة)'
      : 'انتخابات تجريبية مصغّرة (20 مصوت / لجنتان)',
    durationMode: 'single',
    startDate: today,
    startTime: '09:00',
    endDate: today,
    endTime: '17:00',
    lastReviewDate: today,
    lastReviewNotVerified: false,
    totalEligibleVoters: voterCount
  };

  const perCap = Math.floor(voterCount / stationCount);
  const stations = [];
  for (let s = 1; s <= stationCount; s++) {
    stations.push({
      stationNumber: String(s),
      name: `اللجنة الفرعية ${s}`,
      allocationMode: s === stationCount ? 'free' : 'count',
      allocationValue: s === stationCount ? 0 : perCap
    });
  }
  state.stations = stations;

  const names = generateUniqueArabicNames(voterCount);
  const incoming = new Array(voterCount);
  for (let i = 0; i < voterCount; i++) {
    const stNum = String((i % stationCount) + 1);
    const idNumber = String(10001 + i);
    const qualified = (i % 20 === 19) ? 0 : 1;
    // ~15% dependents pointing to an earlier primary member
    const parent = (i >= 5 && i % 7 === 0) ? String(10001 + (i - 5)) : '';
    incoming[i] = {
      name: names[i],
      id_number: idNumber,
      qualified,
      station: parent ? '' : stNum,
      parent
    };
  }

  const res = addOrImportVoters({
    existingVoters: [],
    incomingVoters: incoming,
    stations: state.stations,
    totalEligible: voterCount
  });
  if (!res.ok) {
    showToast(res.error || 'تعذر إنشاء البيانات التجريبية.', 'error');
    return;
  }
  state.voters = res.voters;
  state.attendance = {};
  registerCurrentDeviceTrusted();
  await recordAuditEvent('SETUP_CHANGE', null, {
    action: 'admin_preset_demo_loaded',
    preset,
    stationsCount: stationCount,
    votersCount: state.voters.length
  });
  await chkReplaceFullState(state);
  currentAdminStep = 3;
  renderAdminStage();
  const elapsedMs = Math.round(Date.now() - t0);
  showToast(`تم توليد ${state.voters.length.toLocaleString('ar-EG')} مصوت على ${stationCount} لجنة في ${elapsedMs} مللي ثانية.`, 'success');
}

async function confirmLoadDemoData() {
  const today = new Date().toISOString().slice(0, 10);
  state.settings = {
    electionTitle: 'انتخابات مجلس إدارة الجمعية العمومية 2026',
    durationMode: 'single',
    startDate: today,
    startTime: '09:00',
    endDate: today,
    endTime: '17:00',
    lastReviewDate: today,
    lastReviewNotVerified: false,
    totalEligibleVoters: 100
  };
  state.stations = [
    { stationNumber: '1', name: 'اللجنة الفرعية 1 (أ - خ)', allocationMode: 'percent', allocationValue: 50 },
    { stationNumber: '2', name: 'اللجنة الفرعية 2 (د - ي)', allocationMode: 'count', allocationValue: 30 },
    { stationNumber: '3', name: 'اللجنة الفرعية 3 (الاحتياطية)', allocationMode: 'free', allocationValue: 0 }
  ];
  const sampleVoters = [
    { name: 'أحمد محمود الشناوي', id_number: '10001', qualified: 1, station: '1', parent: '' },
    { name: 'منى أحمد الشناوي', id_number: '10002', qualified: 1, station: '', parent: '10001' },
    { name: 'سارة حسن المنصوري', id_number: '10003', qualified: 1, station: '1', parent: '' },
    { name: 'خالد إبراهيم نصار', id_number: '10004', qualified: 1, station: '2', parent: '' },
    { name: 'عمر خالد نصار', id_number: '10005', qualified: 1, station: '', parent: '10004' },
    { name: 'ريم مصطفى الزيني', id_number: '10006', qualified: 0, station: '2', parent: '' },
    { name: 'طارق عادل السعيد', id_number: '10007', qualified: 1, station: '3', parent: '' }
  ];
  const res = addOrImportVoters({
    existingVoters: [],
    incomingVoters: sampleVoters,
    stations: state.stations,
    totalEligible: state.settings.totalEligibleVoters
  });
  if (res.ok) state.voters = res.voters;
  registerCurrentDeviceTrusted();
  await recordAuditEvent('SETUP_CHANGE', null, { action: 'guided_demo_loaded', count: state.voters.length });
  await chkReplaceFullState(state);
  switchMode('inquiry');
  showToast('تم تحميل البيانات التجريبية للجان والناخبين والتبعية.', 'success');
}

function openHelpModal() {
  document.getElementById('helpGuideModal')?.classList.remove('hidden');
}

function closeHelpModal() {
  document.getElementById('helpGuideModal')?.classList.add('hidden');
}

function openInstallModal() {
  showToast('يمكنك تثبيت التطبيق من قائمة المتصفح عبر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».', 'info');
}

function openAboutModal() {
  openLegalModal('about');
}

function buildVotersListCsvString(votersList) {
  const rows = [
    ['المعرف التلقائي', 'الاسم بالكامل', 'رقم التعريف', 'أهلية التصويت', 'رقم اللجنة', 'اسم اللجنة', 'الرقم داخل اللجنة', 'معرف العضو الأساسي (التابع له)']
  ];
  for (const v of votersList) {
    rows.push([
      v.id,
      v.name,
      v.id_number,
      v.qualified === 1 ? '1' : '0',
      v.station,
      getStationName(v.station),
      v.id_station,
      v.parent || ''
    ]);
  }
  return buildCsvString(rows);
}

function buildVotersPrintableHtmlString(votersList, stationNum = null, authorPhoto = '', showPrintBtn = true) {
  const stFilter = stationNum ? String(stationNum).trim() : '';
  const electionTitle = state.settings.electionTitle || 'الانتخابات';
  const rowsHtml = votersList.map((v) => `
    <tr>
      <td>${escapeHtml(v.id)}</td>
      <td style="text-align:right;font-weight:bold;">${escapeHtml(v.name)}</td>
      <td>${escapeHtml(v.id_number)}</td>
      <td style="font-weight:bold;color:${v.qualified === 1 ? '#047857' : '#be123c'};">${v.qualified === 1 ? 'نعم' : 'لا'}</td>
      <td>${escapeHtml(v.station)} — ${escapeHtml(getStationName(v.station))}</td>
      <td style="font-weight:bold;">#${escapeHtml(v.id_station)}</td>
      <td>${escapeHtml(v.parent || '—')}</td>
    </tr>`).join('');

  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>كشف من لهم حق التصويت — ${escapeHtml(electionTitle)}</title>
  <style>
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: Arial, Tahoma, sans-serif; direction: rtl; color: #0f172a; font-size: 11px; margin: 0; padding: 14px; background: #fff; }
    .print-btn { margin-bottom: 10px; padding: 6px 14px; background: #102a43; color: #fff; border: none; border-radius: 6px; font-weight: bold; cursor: pointer; }
    @media print { .print-btn { display: none; } body { padding: 0; } }
    table.print-layout-table { width: 100%; border-collapse: collapse; margin: 0; border: none; }
    table.print-layout-table > thead > tr > td.layout-cell,
    table.print-layout-table > tbody > tr > td.layout-cell,
    table.print-layout-table > tfoot > tr > td.layout-cell { border: none !important; padding: 0 !important; background: transparent !important; text-align: right; vertical-align: top; font-weight: normal; color: inherit; }
    .running-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; padding-bottom: 6px; margin-bottom: 10px; border-bottom: 1.5px solid #102a43; font-size: 11px; color: #102a43; }
    .running-header .rh-title { font-weight: 900; font-size: 12px; color: #102a43; }
    .running-header .rh-meta { font-size: 10px; font-weight: 700; color: #334155; background: #f1f5f9; border: 1px solid #cbd5e1; padding: 2px 8px; border-radius: 6px; }
    .doc-header { border: 2px solid #102a43; border-radius: 10px; padding: 11px 16px; text-align: center; background: #f8fafc; margin-bottom: 12px; }
    .doc-header .doc-badge { display: inline-block; background: #102a43; color: #fff; font-size: 10.5px; font-weight: 800; padding: 2px 14px; border-radius: 999px; margin-bottom: 5px; }
    .doc-header h1 { margin: 0 0 5px; font-size: 18px; font-weight: 900; color: #102a43; }
    .doc-header .meta { font-size: 11px; color: #475569; font-weight: 700; }
    table.data-table { width: 100%; border-collapse: collapse; }
    table.data-table th, table.data-table td { border: 1px solid #94a3b8; padding: 5px 6px; text-align: center; }
    table.data-table th { background: #102a43; color: #fff; font-size: 11px; font-weight: 800; }
    table.data-table tr:nth-child(even) td { background: #f8fafc; }
    .running-footer { margin-top: 12px; padding-top: 7px; border-top: 1px solid #cbd5e1; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; font-size: 10px; color: #475569; }
    .running-footer .rf-credit { display: flex; align-items: center; justify-content: flex-start; text-align: right; gap: 6px; }
    .running-footer img { width: 24px; height: 24px; border-radius: 50%; object-fit: cover; border: 1px solid #cbd5e1; }
    .running-footer a { color: #102a43; font-weight: 800; text-decoration: underline; }
    .screen-page-hint { font-size: 9.5px; color: #64748b; font-weight: 700; }
  </style></head><body>
  ${showPrintBtn ? '<button type="button" class="print-btn" onclick="window.print()">🖨️ طباعة الكشف</button>' : ''}
  <table class="print-layout-table">
    <thead>
      <tr>
        <td class="layout-cell">
          <div class="running-header">
            <span class="rh-title">كشف المجمع الانتخابي — ${escapeHtml(electionTitle)}</span>
            <span class="rh-meta">${stFilter ? `اللجنة: ${escapeHtml(stFilter)} — ${escapeHtml(getStationName(stFilter))}` : 'جميع اللجان'} | إجمالي السجلات: ${votersList.length}</span>
          </div>
        </td>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="layout-cell">
          <div class="doc-header">
            <div class="doc-badge">كشف رسمي — نظام استعلام وفرز الإلكتروني</div>
            <h1>كشف من لهم حق التصويت — ${escapeHtml(electionTitle)}</h1>
            <div class="meta">${escapeHtml(formatElectionScheduleLine())} | إجمالي السجلات: ${votersList.length}${stFilter ? ` | اللجنة: ${escapeHtml(stFilter)} — ${escapeHtml(getStationName(stFilter))}` : ''}</div>
          </div>
          <table class="data-table">
            <thead><tr><th>المعرف</th><th>الاسم بالكامل</th><th>رقم التعريف</th><th>الأهلية</th><th>اللجنة</th><th>الرقم باللجنة</th><th>التابع له</th></tr></thead>
            <tbody>${rowsHtml || '<tr><td colspan="7">لا توجد بيانات</td></tr>'}</tbody>
          </table>
        </td>
      </tr>
    </tbody>
    <tfoot>
      <tr>
        <td class="layout-cell">
          <div class="running-footer">
            <div class="rf-credit">
              ${authorPhoto ? `<img src="${authorPhoto}" alt="محمد فؤاد فخرالدين" />` : ''}
              <div>
                تم تطوير منظومة (<a href="https://fakhr.me/farz" target="_blank" rel="noopener noreferrer">فرز / استعلام</a>) بواسطة
                <a href="https://fakhr.me" target="_blank" rel="noopener noreferrer">محمد فؤاد فخرالدين</a>،
                وإتاحته مجاناً للمؤسسات غير الهادفة للربح وذلك دون أدنى مسؤولية عليه
              </div>
            </div>
            <span class="screen-page-hint">A4 — ترقيم الصفحات تلقائي عند الطباعة</span>
          </div>
        </td>
      </tr>
    </tfoot>
  </table>
</body></html>`;
}

function exportAllVotersCsv() {
  downloadTextFile(buildFilename('all_voters', 'csv'), buildVotersListCsvString(state.voters), 'text/csv;charset=utf-8');
  showToast(`تم تصدير كشف الأعضاء الكامل (${state.voters.length} عضو) بصيغة CSV.`, 'success');
}

async function exportAllVotersHtml() {
  const authorPhoto = await getAuthorPhotoDataUrl('../fakhr-sm.jpg');
  downloadTextFile(buildFilename('all_voters_printable', 'html'), buildVotersPrintableHtmlString(state.voters, null, authorPhoto, true), 'text/html;charset=utf-8');
  showToast(`تم تصدير كشف الأعضاء الكامل (${state.voters.length} عضو) كملف HTML قابل للطباعة.`, 'success');
}

function exportStationVotersCsv(stationNum) {
  const list = state.voters.filter((v) => String(v.station) === String(stationNum));
  downloadTextFile(buildFilename(`station_${stationNum}_voters`, 'csv'), buildVotersListCsvString(list), 'text/csv;charset=utf-8');
  showToast(`تم تصدير كشف لجنة ${stationNum} (${list.length} عضو) بصيغة CSV.`, 'success');
}

async function exportStationVotersHtml(stationNum) {
  const list = state.voters.filter((v) => String(v.station) === String(stationNum));
  const authorPhoto = await getAuthorPhotoDataUrl('../fakhr-sm.jpg');
  downloadTextFile(buildFilename(`station_${stationNum}_printable`, 'html'), buildVotersPrintableHtmlString(list, stationNum, authorPhoto, true), 'text/html;charset=utf-8');
  showToast(`تم تصدير كشف لجنة ${stationNum} (${list.length} عضو) كملف HTML قابل للطباعة.`, 'success');
}

function exportSelectedStationVotersCsv() {
  const stNum = document.getElementById('inqStationSelect')?.value;
  if (!stNum) { showToast('اختر لجنة أولاً.', 'warning'); return; }
  exportStationVotersCsv(stNum);
}

function exportSelectedStationVotersHtml() {
  const stNum = document.getElementById('inqStationSelect')?.value;
  if (!stNum) { showToast('اختر لجنة أولاً.', 'warning'); return; }
  exportStationVotersHtml(stNum);
}

async function buildLegalFinalReportHtml() {
  const stats = computeCheckingStats({
    settings: state.settings,
    stations: state.stations,
    voters: state.voters,
    attendance: state.attendance,
    events: state.events
  });
  const s = state.settings;
  const regTotal = stats.totalRegisteredInTables || stats.totalRegistered;
  const eligTotal = stats.totalEligibleSetting || stats.totalQualified;
  const reportFingerprint = (await sha256Hex(JSON.stringify({
    title: s.electionTitle,
    regTotal,
    eligTotal,
    totalRegistered: stats.totalRegistered,
    totalQualified: stats.totalQualified,
    totalUnqualified: stats.totalUnqualified,
    stationsCount: stats.stationsCount,
    inquiryCount: stats.inquiryCount,
    totalCheckedIn: stats.totalCheckedIn,
    printCount: stats.printCount
  }))).slice(0, 16).toUpperCase();

  const modeAr = { free: 'حر (مفتوح)', percent: 'نسبة من الإجمالي', count: 'عدد ثابت' };
  const authorPhoto = await getAuthorPhotoDataUrl('../fakhr-sm.jpg');
  const stationsRows = stats.perStation.map((st) => `
    <tr>
      <td style="font-weight:800;">${escapeHtml(st.stationNumber)}</td>
      <td style="text-align:right;font-weight:800;">${escapeHtml(st.name)}</td>
      <td>${escapeHtml(modeAr[st.allocationMode] || 'حر')}${st.allocationMode !== 'free' ? ` (${st.allocationValue}${st.allocationMode === 'percent' ? '%' : ''})` : ''}</td>
      <td style="font-weight:800;">${st.capacityLimit === null ? `حر (${st.assignedCount})` : st.expectedVotes}</td>
      <td style="font-weight:800;">${st.assignedCount}</td>
      <td style="color:#047857;font-weight:800;">${st.qualifiedCount}</td>
      <td style="color:#be123c;font-weight:800;">${st.unqualifiedCount}</td>
      <td>${st.dependentsCount}</td>
      <td style="font-weight:800;">${st.checkedInCount}</td>
    </tr>`).join('');

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>محضر تنقيح واعتماد قوائم من لهم حق التصويت - ${escapeHtml(s.electionTitle || 'الانتخابات')}</title>
  <style>
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: Arial, Tahoma, sans-serif; direction: rtl; color: #0f172a; margin: 0; padding: 14px; font-size: 11.5px; line-height: 1.55; background: #fff; }
    table.print-layout-table { width: 100%; border-collapse: collapse; margin: 0; border: none; }
    table.print-layout-table > thead > tr > td.layout-cell,
    table.print-layout-table > tbody > tr > td.layout-cell,
    table.print-layout-table > tfoot > tr > td.layout-cell { border: none !important; padding: 0 !important; background: transparent !important; text-align: right; vertical-align: top; font-weight: normal; color: inherit; }
    .running-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; padding-bottom: 6px; margin-bottom: 10px; border-bottom: 1.5px solid #102a43; font-size: 11px; color: #102a43; }
    .running-header .rh-title { font-weight: 900; font-size: 12px; color: #102a43; }
    .running-header .rh-md5 { font-size: 10px; font-weight: 700; color: #334155; background: #f1f5f9; border: 1px solid #cbd5e1; padding: 2px 8px; border-radius: 6px; }
    .doc-header { border: 2px solid #102a43; border-radius: 10px; padding: 12px 16px; text-align: center; background: #f8fafc; margin-bottom: 12px; }
    .doc-badge { display: inline-block; background: #102a43; color: #fff; padding: 2px 14px; border-radius: 999px; font-size: 10.5px; font-weight: 800; margin-bottom: 5px; }
    .doc-header h1 { font-size: 19px; color: #102a43; margin: 0 0 6px; font-weight: 900; }
    .doc-meta-line { font-size: 11px; color: #475569; font-weight: 700; }
    h3 { font-size: 13px; color: #102a43; margin: 14px 0 6px; border-right: 4px solid #102a43; padding-right: 8px; font-weight: 900; }
    .preamble { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; font-size: 12px; font-weight: 600; margin: 10px 0; }
    .summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 10px 0; }
    .summary-box { border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 8px; text-align: center; background: #fff; }
    .summary-box span { display: block; font-size: 10px; color: #475569; font-weight: 700; }
    .summary-box strong { display: block; font-size: 16px; color: #102a43; font-weight: 900; margin-top: 2px; }
    table.data-table { width: 100%; border-collapse: collapse; margin-top: 6px; }
    table.data-table th, table.data-table td { border: 1px solid #94a3b8; padding: 6px 7px; text-align: center; font-size: 11px; }
    table.data-table th { background: #102a43; color: #fff; font-weight: 800; }
    table.data-table tr:nth-child(even) td { background: #f8fafc; }
    .endorsement-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-top: 14px; page-break-inside: avoid; }
    .endorsement-card { border: 1px solid #94a3b8; border-radius: 8px; padding: 10px; min-height: 95px; }
    .card-title { font-weight: 900; color: #102a43; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 8px; font-size: 11.5px; }
    .running-footer { margin-top: 12px; padding-top: 7px; border-top: 1px solid #cbd5e1; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; font-size: 10px; color: #475569; }
    .running-footer .rf-credit { display: flex; align-items: center; justify-content: flex-start; text-align: right; gap: 6px; }
    .running-footer img { width: 24px; height: 24px; border-radius: 50%; object-fit: cover; border: 1px solid #cbd5e1; }
    .running-footer a { color: #102a43; font-weight: 800; text-decoration: underline; }
    .print-btn { margin-bottom: 10px; padding: 6px 14px; background: #102a43; color: #fff; border: none; border-radius: 6px; font-weight: bold; cursor: pointer; }
    @media print { .print-btn { display: none; } body { padding: 0; } }
  </style>
</head>
<body>
  <button type="button" class="print-btn" onclick="window.print()">🖨️ طباعة المحضر الرسمي</button>
  <table class="print-layout-table">
    <thead>
      <tr>
        <td class="layout-cell">
          <div class="running-header">
            <span class="rh-title">محضر تنقيح قوائم الناخبين واللجان — ${escapeHtml(s.electionTitle || 'الانتخابات')}</span>
            <span class="rh-md5">بصمة التقرير: <code>${escapeHtml(reportFingerprint)}</code> | الجهاز: <code>${escapeHtml(deviceFingerprint.slice(0, 12))}</code></span>
          </div>
        </td>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="layout-cell">
          <div class="doc-header">
            <span class="doc-badge">وثيقة رسمية — محضر تنقيح وحصر من لهم حق التصويت واللجان</span>
            <h1>${escapeHtml(s.electionTitle || 'تقرير بيانات الانتخابات ومن لهم حق التصويت')}</h1>
            <div class="doc-meta-line">${escapeHtml(formatElectionScheduleLine())} | بصمة التقرير: <strong>${escapeHtml(reportFingerprint)}</strong> | تاريخ التوليد: ${escapeHtml(new Date().toLocaleString('ar-EG'))}</div>
          </div>

  <div class="preamble">
    تم بحمد الله الاطلاع والتدقيق وتنقيح ومراجعة وكتابة بيانات الانتخابات وجداول المقيدين، وحصر أعداد من لهم حق التصويت ومن ليس لهم حق التصويت، وتوزيع اللجان الانتخابية وأعداد المصوتين المتوقعة والمسجلين بكل لجنة، وذلك على النحو الموضح أدناه:
  </div>

  <h3>أولاً: البيان الإجمالي للمقيدين والأهلية والعمليات</h3>
  <div class="summary-grid">
    <div class="summary-box"><span>عدد المقيدين في الجداول</span><strong>${regTotal}</strong></div>
    <div class="summary-box"><span>من لهم حق التصويت (مؤهلون)</span><strong style="color:#047857;">${stats.totalQualified} (المعلن: ${eligTotal})</strong></div>
    <div class="summary-box"><span>من ليس لهم حق التصويت (غير مؤهلين)</span><strong style="color:#be123c;">${stats.totalUnqualified}</strong></div>
    <div class="summary-box"><span>عدد اللجان الانتخابية</span><strong>${stats.stationsCount}</strong></div>
  </div>
  <div class="summary-grid" style="grid-template-columns: repeat(4, 1fr);">
    <div class="summary-box"><span>إجمالي المسجلين بالنظام</span><strong>${stats.totalRegistered}</strong></div>
    <div class="summary-box"><span>إجمالي الاستعلامات المسجلة</span><strong>${stats.inquiryCount}</strong></div>
    <div class="summary-box"><span>إجمالي تسجيلات الحضور</span><strong>${stats.totalCheckedIn}</strong></div>
    <div class="summary-box"><span>إجمالي عمليات الطباعة</span><strong>${stats.printCount}</strong></div>
  </div>

  <h3>ثانياً: بيان اللجان الانتخابية وتوزيع المصوتين بكل لجنة</h3>
  <table class="data-table">
    <thead>
      <tr>
        <th>رقم اللجنة</th>
        <th>اسم اللجنة</th>
        <th>نوع التوزيع</th>
        <th>المصوتون المتوقعون</th>
        <th>المسجلون فعلياً</th>
        <th>مؤهل</th>
        <th>غير مؤهل</th>
        <th>التابعون</th>
        <th>الحضور</th>
      </tr>
    </thead>
    <tbody>
      ${stationsRows || '<tr><td colspan="9">لا توجد لجان مسجلة</td></tr>'}
    </tbody>
  </table>

  <h3>ثالثاً: الاعتماد والتوقيعات الرسمية</h3>
  <div class="endorsement-grid">
    <div class="endorsement-card"><div class="card-title">مُعدّ ومراجع الجداول</div>الاسم: ..........................<br/>التوقيع: ........................</div>
    <div class="endorsement-card"><div class="card-title">رئيس اللجنة المشرفة</div>الاسم: ..........................<br/>التوقيع: ........................</div>
    <div class="endorsement-card"><div class="card-title">الختم الرسمي والتاريخ</div>التاريخ: ..... / ..... / .........<br/>الختم:</div>
  </div>
        </td>
      </tr>
    </tbody>
    <tfoot>
      <tr>
        <td class="layout-cell">
          <div class="running-footer">
            <div class="rf-credit">
              ${authorPhoto ? `<img src="${authorPhoto}" alt="محمد فؤاد فخرالدين" />` : ''}
              <div>
                تم تطوير منظومة (<a href="https://fakhr.me/farz" target="_blank" rel="noopener noreferrer">فرز / استعلام</a>) بواسطة
                <a href="https://fakhr.me" target="_blank" rel="noopener noreferrer">محمد فؤاد فخرالدين</a>،
                وإتاحته مجاناً للمؤسسات غير الهادفة للربح وذلك دون أدنى مسؤولية عليه
              </div>
            </div>
            <span>A4 — ترقيم الصفحات تلقائي عند الطباعة</span>
          </div>
        </td>
      </tr>
    </tfoot>
  </table>
</body>
</html>`;
}

async function openLegalFinalReportPreview() {
  await recordAuditEvent('PRINT_EVENT', null, { kind: 'legal_final_report_preview' });
  await saveState();
  const html = await buildLegalFinalReportHtml();
  showPrintPreview(html, 'التقرير القانوني النهائي — من لهم حق التصويت واللجان');
}

async function downloadLegalFinalReportHtml() {
  await recordAuditEvent('PRINT_EVENT', null, { kind: 'legal_final_report_html' });
  await saveState();
  const html = await buildLegalFinalReportHtml();
  downloadTextFile(buildFilename('legal_voters_report', 'html'), html, 'text/html;charset=utf-8');
  showToast('تم تحميل التقرير القانوني النهائي بصيغة HTML القابلة للطباعة.', 'success');
}

function openLegalModal(docType) {
  if (docType === 'license') {
    document.getElementById('licenseModal')?.classList.remove('hidden');
    return;
  }
  if (docType === 'privacy' || docType === 'terms' || docType === 'cookies') {
    switchLegalDocTab(docType);
    document.getElementById('legalDocsModal')?.classList.remove('hidden');
    return;
  }
  const modal = document.getElementById('legalDocModal');
  const titleEl = document.getElementById('legalDocModalTitle');
  const bodyEl = document.getElementById('legalDocModalBody');
  if (!modal || !bodyEl) return;
  if (titleEl) titleEl.textContent = 'ℹ️ عن نظام استعلام وفرز';
  bodyEl.innerHTML = `<p>الإصدار: <code>${escapeHtml(getAppVersion())}</code> | معرّف الجهاز: <code>${escapeHtml(DEVICE_ID.slice(0, 12))}</code></p><p>بصمة الجهاز (SHA-256): <code>${escapeHtml(deviceFingerprint)}</code></p>`;
  modal.classList.remove('hidden');
}

function closeLicenseModal() {
  document.getElementById('licenseModal')?.classList.add('hidden');
}

function closeLegalDocsModal() {
  document.getElementById('legalDocsModal')?.classList.add('hidden');
}

function switchLegalDocTab(tab) {
  const tabs = ['privacy', 'terms', 'cookies'];
  tabs.forEach((t) => {
    const cap = t.charAt(0).toUpperCase() + t.slice(1);
    const btn = document.getElementById(`legalTab${cap}`);
    const panel = document.getElementById(`legalPanel${cap}`);
    if (panel) panel.classList.toggle('hidden', t !== tab);
    if (btn) {
      btn.className = t === tab
        ? 'px-3 py-1.5 rounded-xl text-xs font-extrabold bg-civic-900 text-white'
        : 'px-3 py-1.5 rounded-xl text-xs font-extrabold bg-white text-slate-700 border border-slate-200';
    }
  });
}

function closeLegalModal() {
  document.getElementById('legalDocModal')?.classList.add('hidden');
}

function updateConsentBtnState() {
  const c1 = document.getElementById('consentTermsLicenseCheck');
  const c2 = document.getElementById('consentPrivacyCookiesCheck');
  const btn = document.getElementById('acceptLegalConsentBtn');
  if (btn) btn.disabled = !(c1 && c1.checked && c2 && c2.checked);
}

async function acceptLegalConsent() {
  const rec = { accepted: true, acceptedAt: new Date().toISOString(), version: '2026-12' };
  try {
    localStorage.setItem(LEGAL_CONSENT_KEY, JSON.stringify(rec));
  } catch (_e) {
    // ignore
  }
  document.getElementById('legalConsentModal')?.classList.add('hidden');
  await recordAuditEvent('LEGAL_CONSENT_ACCEPTED', null, rec);
  await saveState();
}

function declineLegalConsent() {
  window.location.href = 'https://fakhr.me';
}

let dismissedUpdateVersion = '';

async function checkForAppUpdate() {
  try {
    const isHttpHost = window.location.protocol === 'http:' || window.location.protocol === 'https:';
    if (!isHttpHost || window.location.href === 'about:srcdoc') return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    const localVersion = getAppVersion();
    const remoteVersion = await fetchRemoteAppVersion('./index.html');
    if (!isVersionDifferent(localVersion, remoteVersion)) return;
    if (dismissedUpdateVersion === remoteVersion) return;

    if (isCheckingStateClean(state)) {
      showToast('🔄 يتوفر إصدار أحدث من التطبيق، جاري التحديث تلقائياً...', 'info');
      await applyLocalAppUpdate();
      return;
    }

    const localEl = document.getElementById('appUpdateLocalVer');
    const remoteEl = document.getElementById('appUpdateRemoteVer');
    if (localEl) localEl.textContent = localVersion;
    if (remoteEl) remoteEl.textContent = remoteVersion;
    document.getElementById('appUpdateModal')?.classList.remove('hidden');
  } catch {
    // Ignore network errors while offline or unreachable
  }
}

function closeAppUpdateModal() {
  const remoteVer = document.getElementById('appUpdateRemoteVer')?.textContent || '';
  if (remoteVer && remoteVer !== '—') dismissedUpdateVersion = remoteVer;
  document.getElementById('appUpdateModal')?.classList.add('hidden');
}

function exportBeforeAppUpdate() {
  document.getElementById('appUpdateModal')?.classList.add('hidden');
  openDataActionModal('export');
}

async function confirmAppUpdateNow() {
  showToast('🔄 جاري تحديث التطبيق المحلي...', 'info');
  await applyLocalAppUpdate();
}

const ACTIONS = {
  switchMode,
  submitAdminPin,
  lockAdminWorkspace,
  setAdminStep,
  updateChkSetting,
  toggleReviewNotVerified,
  addStationManual,
  removeStation,
  openStationEditModal,
  closeStationEditModal,
  saveStationEdit,
  closeStationConflictModal,
  exportStationsCsv,
  openLegalFinalReportPreview,
  downloadLegalFinalReportHtml,
  downloadStationsTemplate,
  handleStationsFileUpload,
  addVoterManual,
  removeVoter,
  onAdminVoterSearchInput,
  setAdminVotersPage,
  setAdminVotersPageSize,
  openVoterEditModal,
  closeVoterEditModal,
  saveVoterEdit,
  downloadVotersTemplate,
  handleVotersFileUpload,
  renderAdminVotersTable,
  exportStationJsonByNumber,
  setInquiryTab,
  renderInquiryResults,
  logVoterInquiry,
  checkInVoter,
  exportSelectedInquiryStationJson,
  exportAllVotersCsv,
  exportAllVotersHtml,
  exportStationVotersCsv,
  exportStationVotersHtml,
  exportSelectedStationVotersCsv,
  exportSelectedStationVotersHtml,
  openSmallSlipPrintPreview,
  openFullPdfPrintPreview,
  closePrintPreviewModal,
  triggerPrintWindow,
  handleStationPackageImport,
  exportAuditLogJson,
  exportAuditLogCsv,
  openDataActionModal,
  closeDataActionModal,
  executeFullExport,
  executeMergeFiles,
  executeRestoreBackup,
  exportDeviceEnrollment,
  openKeyBackupModal,
  closeKeyBackupModal,
  submitKeyBackupAction,
  confirmResetAll,
  closeResetModal,
  executeResetAll,
  confirmLoadDemoData,
  loadAdminPresetDemo,
  openHelpModal,
  closeHelpModal,
  openInstallModal,
  openAboutModal,
  openLegalModal,
  closeLegalModal,
  closeLicenseModal,
  closeLegalDocsModal,
  switchLegalDocTab,
  updateConsentBtnState,
  acceptLegalConsent,
  declineLegalConsent,
  closeAppUpdateModal,
  exportBeforeAppUpdate,
  confirmAppUpdateNow
};

function setupDelegatedEvents() {
  ['click', 'change', 'input'].forEach((evtName) => {
    document.addEventListener(evtName, (ev) => {
      const target = ev.target.closest(`[data-ev="${evtName}"]`);
      if (!target) return;
      const fnName = target.dataset.fn;
      const fn = ACTIONS[fnName];
      if (!fn) return;
      if (target.dataset.val === 'value') {
        if (target.dataset.arg !== undefined) fn(target.dataset.arg, target.value);
        else fn(target.value);
      } else if (target.dataset.val === 'checked') {
        fn(target.checked);
      } else if (target.tagName === 'INPUT' && target.type === 'file') {
        fn(target);
      } else if (target.dataset.arg !== undefined) {
        fn(target.dataset.arg);
      } else {
        fn();
      }
    });
  });

  document.addEventListener('click', (ev) => {
    const closeFn = ev.target?.dataset?.backdropClose;
    if (closeFn && ACTIONS[closeFn]) {
      ACTIONS[closeFn]();
    }
  });
}

async function init() {
  setupDelegatedEvents();
  try {
    signingKeyPair = await getOrCreateSigningKeyPair(
      typeof localStorage !== 'undefined' ? localStorage : null,
      { dbName: CHECKING_CRYPTO_DB, thumbprintKey: CHECKING_THUMBPRINT_KEY }
    );
    if (signingKeyPair && signingKeyPair.publicKeyJwk) {
      deviceFingerprint = await computeJwkThumbprint(signingKeyPair.publicKeyJwk);
    }
  } catch (_e) {
    deviceFingerprint = 'غير متاح';
  }
  const fpHome = document.getElementById('chkHomeFingerprint');
  if (fpHome) fpHome.textContent = deviceFingerprint || 'غير متاح';

  try {
    const loaded = await chkLoadAllState();
    if (loaded) {
      state = { ...createDefaultCheckingState(), ...loaded };
    }
  } catch (_e) {
    // ignore initial load error
  }

  if (navigator.storage && typeof navigator.storage.persist === 'function') {
    try {
      const persisted = await navigator.storage.persisted() || await navigator.storage.persist();
      const badge = document.getElementById('chkPersistBadge');
      if (badge) badge.textContent = persisted ? '🔒 تخزين محمي' : '⚠️ تخزين مؤقت';
    } catch (_e) {
      // ignore
    }
  }

  let hasConsent = false;
  try {
    const raw = localStorage.getItem(LEGAL_CONSENT_KEY);
    hasConsent = Boolean(raw && JSON.parse(raw).accepted);
  } catch (_e) {
    hasConsent = false;
  }
  if (!hasConsent) {
    document.getElementById('legalConsentModal')?.classList.remove('hidden');
  }
  setTimeout(() => { checkForAppUpdate(); }, 1200);
  window.addEventListener('online', () => { checkForAppUpdate(); });
  if (pendingImportResolve) pendingImportResolve = null;
  switchMode('home');
}

document.addEventListener('DOMContentLoaded', init);
