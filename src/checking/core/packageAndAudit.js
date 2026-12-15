/**
 * Signed JSON packaging, device fingerprint verification, merge/restore validation,
 * and JSON/CSV audit log export for /checking (استعلام).
 */

import {
  canonicalJson,
  sha256Hex,
  computeJwkThumbprint,
  signPayload,
  verifyPayloadSignature
} from '../../core/crypto.js';
import { verifyEventChain } from '../../core/eventLog.js';
import { safeJsonParseWithLimits } from '../../core/validation.js';

export const CHECKING_SCHEMA_VERSION = 1;

export async function computeCheckingSettingsFingerprint(settings = {}, stations = []) {
  const s = settings || {};
  const normalizedSettings = {
    electionTitle: String(s.electionTitle || '').trim(),
    durationMode: s.durationMode === 'multi' ? 'multi' : 'single',
    startDate: String(s.startDate || ''),
    startTime: String(s.startTime || ''),
    endDate: String(s.endDate || ''),
    endTime: String(s.endTime || ''),
    lastReviewNotVerified: Boolean(s.lastReviewNotVerified),
    lastReviewDate: s.lastReviewNotVerified ? '' : String(s.lastReviewDate || ''),
    totalRegisteredInTables: Math.max(0, parseInt(s.totalRegisteredInTables, 10) || 0),
    totalEligibleVoters: Math.max(0, parseInt(s.totalEligibleVoters, 10) || 0)
  };
  const normalizedStations = (stations || []).map((st) => ({
    stationNumber: String(st.stationNumber || '').trim(),
    name: String(st.name || '').trim(),
    allocationMode: st.allocationMode || 'free',
    allocationValue: Number(st.allocationValue) || 0
  }));
  return sha256Hex(canonicalJson({ settings: normalizedSettings, stations: normalizedStations }));
}

export function buildCheckingSignaturePayload(pkg) {
  if (!pkg || typeof pkg !== 'object') return '{}';
  const { signature: _sig, ...rest } = pkg;
  return canonicalJson(rest);
}

export async function buildCheckingPackage({
  state,
  deviceId,
  deviceFingerprint,
  appVersion = 'dev',
  keyPair = null,
  stationNumber = null,
  legalConsent = null
}) {
  const isStationOnly = stationNumber !== null && String(stationNumber).trim() !== '';
  const stNum = isStationOnly ? String(stationNumber).trim() : null;
  const stations = isStationOnly
    ? (state.stations || []).filter((s) => String(s.stationNumber).trim() === stNum)
    : (state.stations || []);
  const voters = isStationOnly
    ? (state.voters || []).filter((v) => String(v.station).trim() === stNum)
    : (state.voters || []);

  const voterIdSet = new Set(voters.map((v) => v.id_number));
  const attendance = {};
  for (const [k, val] of Object.entries(state.attendance || {})) {
    if (!isStationOnly || voterIdSet.has(k)) {
      attendance[k] = val;
    }
  }

  const events = Array.isArray(state.events) ? state.events : [];
  const settingsFingerprint = await computeCheckingSettingsFingerprint(state.settings, state.stations);
  const pkg = {
    schemaVersion: CHECKING_SCHEMA_VERSION,
    packageType: isStationOnly ? 'checking_station_package' : 'checking_full_backup',
    appVersion,
    deviceId,
    deviceFingerprint,
    exportedAt: new Date().toISOString(),
    stationNumber: stNum,
    settingsFingerprint,
    ...(legalConsent ? { legalConsent } : {}),
    settings: state.settings || {},
    allStationsCount: (state.stations || []).length,
    stations,
    voters,
    attendance,
    trustedDevices: state.trustedDevices || [],
    events,
    signature: { status: 'unsigned', reason: 'لم تتوفر مفاتيح التوقيع الرقمي' }
  };

  if (keyPair && keyPair.privateKey && keyPair.publicKeyJwk) {
    const payloadStr = buildCheckingSignaturePayload(pkg);
    const value = await signPayload(payloadStr, keyPair.privateKey);
    pkg.signature = {
      status: 'signed',
      algorithm: 'ECDSA-P256-SHA256',
      publicKeyJwk: keyPair.publicKeyJwk,
      value
    };
  }
  return pkg;
}

export async function verifyCheckingPackage(rawTextOrObj, options = {}) {
  const { trustedFingerprints = [], allowUntrustedDevice = false } = options;
  let pkg = rawTextOrObj;
  if (typeof rawTextOrObj === 'string') {
    const parsed = safeJsonParseWithLimits(rawTextOrObj);
    if (!parsed.ok) {
      return { ok: false, error: parsed.error };
    }
    pkg = parsed.value;
  }
  if (!pkg || typeof pkg !== 'object' || pkg.schemaVersion !== CHECKING_SCHEMA_VERSION) {
    return { ok: false, error: 'صيغة ملف استعلام غير مدعومة أو إصدار المخطط غير متوافق.' };
  }
  if (!pkg.signature || pkg.signature.status !== 'signed' || !pkg.signature.publicKeyJwk || !pkg.signature.value) {
    return { ok: false, error: 'تم رفض الملف: الحزمة غير موقّعة رقمياً.' };
  }

  const actualThumbprint = await computeJwkThumbprint(pkg.signature.publicKeyJwk);
  if (!pkg.deviceFingerprint || actualThumbprint !== pkg.deviceFingerprint) {
    return { ok: false, error: 'تم رفض الملف: بصمة الجهاز لا تطابق المفتاح العام المرفق.' };
  }

  const sigOk = await verifyPayloadSignature(
    buildCheckingSignaturePayload(pkg),
    pkg.signature.value,
    pkg.signature.publicKeyJwk
  );
  if (!sigOk) {
    return { ok: false, error: 'تم رفض الملف: التوقيع الرقمي غير صالح (تم تعديل محتوى الملف).' };
  }

  if (Array.isArray(pkg.events) && pkg.events.length > 0) {
    const chainCheck = await verifyEventChain(pkg.events);
    if (!chainCheck.valid) {
      return { ok: false, error: `تم رفض الملف: ${chainCheck.error}` };
    }
  }

  if (Array.isArray(trustedFingerprints) && trustedFingerprints.length > 0) {
    if (!trustedFingerprints.includes(pkg.deviceFingerprint) && !allowUntrustedDevice) {
      return {
        ok: false,
        untrustedDevice: true,
        deviceFingerprint: pkg.deviceFingerprint,
        error: `بصمة الجهاز (${pkg.deviceFingerprint.slice(0, 12)}...) غير مسجلة في قائمة الأجهزة الموثوقة.`
      };
    }
  }

  return { ok: true, pkg };
}

export async function mergeStationAttendancePackages({ currentState, packages = [] }) {
  const mergedStationsMap = new Map((currentState.stations || []).map((s) => [String(s.stationNumber), s]));
  const mergedVotersMap = new Map((currentState.voters || []).map((v) => [String(v.id_number), v]));
  const mergedAttendance = { ...(currentState.attendance || {}) };
  const existingEventHashes = new Set((currentState.events || []).map((e) => e.hash));
  const mergedEvents = [...(currentState.events || [])];
  let mergedCheckIns = 0;
  let mergedVotersCount = 0;

  for (const pkg of packages) {
    if (Array.isArray(pkg.stations)) {
      for (const st of pkg.stations) {
        if (st && st.stationNumber && !mergedStationsMap.has(String(st.stationNumber))) {
          mergedStationsMap.set(String(st.stationNumber), st);
        }
      }
    }
    if (Array.isArray(pkg.voters)) {
      for (const v of pkg.voters) {
        if (v && v.id_number && !mergedVotersMap.has(String(v.id_number))) {
          mergedVotersMap.set(String(v.id_number), v);
          mergedVotersCount += 1;
        }
      }
    }
    if (pkg.attendance && typeof pkg.attendance === 'object') {
      for (const [idNum, rec] of Object.entries(pkg.attendance)) {
        if (!mergedAttendance[idNum]) {
          mergedAttendance[idNum] = rec;
          mergedCheckIns += 1;
        }
      }
    }
    if (Array.isArray(pkg.events)) {
      for (const ev of pkg.events) {
        if (ev && ev.hash && !existingEventHashes.has(ev.hash)) {
          existingEventHashes.add(ev.hash);
          mergedEvents.push(ev);
        }
      }
    }
  }

  return {
    stations: Array.from(mergedStationsMap.values()),
    voters: Array.from(mergedVotersMap.values()),
    attendance: mergedAttendance,
    events: mergedEvents,
    mergedCheckIns,
    mergedVotersCount
  };
}

export function buildCheckingAuditCsvRows(events = []) {
  const rows = [
    ['التسلسل', 'التاريخ والوقت', 'نوع العملية', 'معرّف الجهاز', 'رقم اللجنة', 'التفاصيل', 'التجزئة (Hash)']
  ];
  for (const ev of events || []) {
    const p = ev.payload || {};
    let detail = '';
    if (ev.type === 'VOTER_INQUIRY') {
      detail = `استعلام: ${p.name || ''} (${p.id_number || ''}) — ${p.qualified === 1 ? 'مؤهل' : 'غير مؤهل'}`;
    } else if (ev.type === 'VOTER_CHECKIN') {
      detail = `تسجيل حضور: ${p.name || ''} (${p.id_number || ''}) في لجنة ${p.station || ev.boxId || ''}`;
    } else {
      detail = JSON.stringify(p);
    }
    rows.push([
      ev.seq ?? '',
      ev.ts || '',
      ev.type || '',
      ev.deviceId || '',
      ev.boxId || p.station || '',
      detail,
      ev.hash || ''
    ]);
  }
  return rows;
}
