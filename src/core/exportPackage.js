import { canonicalJson, sha256Hex, signPayload, computeJwkThumbprint } from './crypto.js';
import { GENESIS_HASH } from './eventLog.js';

export const EXPORT_SCHEMA_VERSION = 3;

/**
 * Computes a deterministic SHA-256 fingerprint of the frozen election rules, candidates,
 * and trusted device key registry. Must match across all devices participating in the same election.
 * @param {object} settings
 * @param {Array} candidates
 * @param {{ includeRegistry?: boolean }} [opts]
 * @returns {Promise<string>}
 */
export async function computeSettingsFingerprint(settings, candidates, opts = {}) {
  const s = settings || {};
  const normalizedRules = {
    title: String(s.title || '').trim(),
    eligibleVoters: Math.max(0, parseInt(s.eligibleVoters, 10) || 0),
    winnersCount: Math.max(1, parseInt(s.winnersCount, 10) || 1),
    ballotChoicesMode: s.ballotChoicesMode === 'exact' ? 'exact' : 'range',
    minChoices: Math.max(0, parseInt(s.minChoices, 10) || 0),
    maxChoices: Math.max(0, parseInt(s.maxChoices, 10) || 0),
    exactChoices: Math.max(1, parseInt(s.exactChoices, 10) || 1),
    hideResultsDuringTally: !!s.hideResultsDuringTally,
    quorumEnabled: !!s.quorumEnabled,
    quorumMinAttendees: parseInt(s.quorumMinAttendees, 10) || 0,
    minVotesType: s.minVotesType || 'none',
    minVotesValue: parseFloat(s.minVotesValue) || 0,
    electionDurationMode: s.electionDurationMode || 'single',
    electionStartDate: String(s.electionStartDate || ''),
    electionEndDate: String(s.electionEndDate || ''),
    votingOpenTime: String(s.votingOpenTime || ''),
    votingCloseTime: String(s.votingCloseTime || ''),
    tallyDate: String(s.tallyDate || ''),
    tallyStartTime: String(s.tallyStartTime || ''),
    tallyEndAuto: s.tallyEndAuto !== false,
    tallyEndDate: String(s.tallyEndDate || ''),
    tallyEndTime: String(s.tallyEndTime || ''),
    boxMode: s.boxMode || 'single',
    committeeDecisionType: String(s.committeeDecisionType || ''),
    ...(Array.isArray(s.seatRules) && s.seatRules.length > 0 ? { seatRules: s.seatRules } : {}),
    ...(Array.isArray(s.listRules) && s.listRules.length > 0 ? { listRules: s.listRules } : {}),
    ...(Array.isArray(s.quotaRules) && s.quotaRules.length > 0 ? { quotaRules: s.quotaRules } : {})
  };
  const normalizedCandidates = (candidates || []).map((c) => ({
    id: c.id,
    name: c.name,
    symbol: c.symbol || ''
  }));
  if (opts.includeRegistry === false) {
    return sha256Hex(canonicalJson({ rules: normalizedRules, candidates: normalizedCandidates }));
  }
  const normalizedRegistry = Array.isArray(s.deviceKeyRegistry)
    ? s.deviceKeyRegistry
        .filter((entry) => entry && typeof entry.deviceId === 'string' && typeof entry.thumbprint === 'string')
        .map((entry) => ({ deviceId: entry.deviceId.trim(), thumbprint: entry.thumbprint.trim() }))
        .sort((a, b) => a.deviceId.localeCompare(b.deviceId))
    : [];
  return sha256Hex(canonicalJson({
    rules: normalizedRules,
    candidates: normalizedCandidates,
    deviceKeyRegistry: normalizedRegistry
  }));
}

/**
 * Builds a device enrollment file containing deviceId, public JWK, and its SHA-256 thumbprint.
 * Imported by the coordinator into the frozen election setup before tallying starts.
 * @param {{ deviceId: string, label?: string, publicKeyJwk: JsonWebKey }} opts
 * @returns {Promise<object>}
 */
export async function buildDeviceEnrollmentPackage({ deviceId, label = '', publicKeyJwk }) {
  if (!deviceId || !publicKeyJwk || typeof publicKeyJwk !== 'object') {
    throw new Error('معرّف الجهاز والمفتاح العام مطلوبان لإنشاء ملف تسجيل الجهاز.');
  }
  const thumbprint = await computeJwkThumbprint(publicKeyJwk);
  return {
    enrollmentVersion: 1,
    deviceId: String(deviceId).trim(),
    label: String(label || '').trim(),
    thumbprint,
    publicKeyJwk,
    exportedAt: new Date().toISOString()
  };
}

/**
 * Builds the canonical signed payload string for the COMPLETE package
 * (excluding only the `signature` field).
 * @param {object} pkg
 * @returns {string}
 */
export function buildExportSignaturePayload(pkg) {
  if (!pkg || typeof pkg !== 'object') return '{}';
  const { signature: _sig, ...rest } = pkg;
  return canonicalJson(rest);
}

/**
 * Computes the box-close receipt (chainHead, eventCount, and 8-char checksum)
 * printed on paper minutes and verified by the coordinator during merge.
 * @param {{ chainHead: string, eventCount: number }} opts
 * @returns {Promise<{ chainHead: string, eventCount: number, checksum: string }>}
 */
export async function computeBoxCloseReceipt({ chainHead, eventCount }) {
  const head = String(chainHead || GENESIS_HASH);
  const count = Number.isInteger(eventCount) && eventCount >= 0 ? eventCount : 0;
  const digest = await sha256Hex(`${head}:${count}`);
  return {
    chainHead: head,
    eventCount: count,
    checksum: digest.slice(0, 8).toUpperCase()
  };
}

/**
 * Builds a signed (or explicitly unsigned) export package for a device's counted boxes.
 * @param {{ state: object, deviceId: string, appVersion: string, keyPair?: { privateKey: CryptoKey, publicKeyJwk: JsonWebKey } | null }} opts
 * @returns {Promise<object>}
 */
export async function buildExportPackage({ state, deviceId, appVersion, keyPair = null, legalConsent = null }) {
  const events = Array.isArray(state.events) ? state.events : [];
  const chainHead = events.length > 0 ? events[events.length - 1].hash : GENESIS_HASH;
  const boxCloseReceipt = await computeBoxCloseReceipt({ chainHead, eventCount: events.length });
  const boxIds = Array.from(new Set([
    ...(state.boxes || []).map((b) => b.id),
    ...(state.ballots || []).map((b) => b.boxId).filter(Boolean)
  ]));
  const settingsFingerprint = await computeSettingsFingerprint(state.settings, state.candidates);
  const exportedAt = new Date().toISOString();
  const effectiveConsent = legalConsent || state.legalConsent || null;

  const pkg = {
    schemaVersion: EXPORT_SCHEMA_VERSION,
    appVersion: appVersion || 'dev',
    deviceId,
    exportedAt,
    boxIds,
    settingsFingerprint,
    ...(effectiveConsent ? { legalConsent: effectiveConsent } : {}),
    boxCloseReceipt,
    settings: state.settings,
    boxes: state.boxes || [],
    candidates: state.candidates || [],
    committeeMembers: state.committeeMembers || [],
    observers: state.observers || [],
    ballots: state.ballots || [],
    statusOverrides: state.statusOverrides || {},
    pauseLogs: state.pauseLogs || [],
    workflowLogs: state.workflowLogs || [],
    reconciliation: state.reconciliation || {},
    events,
    chainHead,
    signature: { status: 'unsigned', reason: 'لم تتوفر مفاتيح التوقيع الرقمي' }
  };

  if (keyPair && keyPair.privateKey && keyPair.publicKeyJwk) {
    try {
      const payloadStr = buildExportSignaturePayload(pkg);
      const value = await signPayload(payloadStr, keyPair.privateKey);
      pkg.signature = {
        status: 'signed',
        algorithm: 'ECDSA-P256-SHA256',
        publicKeyJwk: keyPair.publicKeyJwk,
        value
      };
    } catch (err) {
      pkg.signature = {
        status: 'unsigned',
        reason: err && err.message ? err.message : 'تعذر توقيع الحزمة'
      };
    }
  }

  return pkg;
}
