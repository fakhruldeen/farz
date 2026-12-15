import { canonicalJson, sha256Hex, signPayload, computeJwkThumbprint } from './crypto.js';
import { GENESIS_HASH, deriveTieDecisionsFromEvents } from './eventLog.js';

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
    committeeDecisionType: String(s.committeeDecisionType || '')
  };
  const hasExtendedModel = (Array.isArray(s.offices) && s.offices.length > 0) ||
    (Array.isArray(s.lists) && s.lists.length > 0) ||
    !!s.acclaimUnopposed;
  if (hasExtendedModel) {
    normalizedRules.acclaimUnopposed = !!s.acclaimUnopposed;
    normalizedRules.offices = (Array.isArray(s.offices) ? s.offices : []).map((o) => ({
      id: String(o.id || ''),
      nameAr: String(o.nameAr || ''),
      seats: Math.max(1, parseInt(o.seats, 10) || 1),
      voteMethod: String(o.voteMethod || 'individual'),
      prMethod: String(o.prMethod || 'dhondt'),
      thresholdPercent: Number(o.thresholdPercent ?? 0),
      acclaimUnopposed: !!o.acclaimUnopposed,
      quotas: o.quotas && typeof o.quotas === 'object' ? o.quotas : {}
    }));
    normalizedRules.lists = (Array.isArray(s.lists) ? s.lists : []).map((l) => ({
      id: String(l.id || ''),
      officeId: String(l.officeId || ''),
      nameAr: String(l.nameAr || ''),
      candidateIds: Array.isArray(l.candidateIds) ? l.candidateIds.map(String) : []
    }));
  }
  const hasExtendedCand = (candidates || []).some((c) => c && (c.officeId || c.group));
  const normalizedCandidates = (candidates || []).map((c) => ({
    id: c.id,
    name: c.name,
    symbol: c.symbol || '',
    ...(hasExtendedCand ? { officeId: c.officeId || '', group: c.group || '' } : {})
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
export async function buildExportPackage({ state, deviceId, appVersion, keyPair = null }) {
  const events = Array.isArray(state.events) ? state.events : [];
  const chainHead = events.length > 0 ? events[events.length - 1].hash : GENESIS_HASH;
  const boxIds = Array.from(new Set([
    ...(state.boxes || []).map((b) => b.id),
    ...(state.ballots || []).map((b) => b.boxId).filter(Boolean)
  ]));
  const settingsFingerprint = await computeSettingsFingerprint(state.settings, state.candidates);
  const exportedAt = new Date().toISOString();

  const effectiveTieDecisions = (state.tieDecisions && Object.keys(state.tieDecisions).length > 0)
    ? state.tieDecisions
    : deriveTieDecisionsFromEvents(events);

  const pkg = {
    schemaVersion: EXPORT_SCHEMA_VERSION,
    appVersion: appVersion || 'dev',
    deviceId,
    exportedAt,
    boxIds,
    settingsFingerprint,
    settings: state.settings,
    boxes: state.boxes || [],
    candidates: state.candidates || [],
    ...(Array.isArray(state.offices) && state.offices.length > 0 ? { offices: state.offices } : {}),
    ...(Array.isArray(state.lists) && state.lists.length > 0 ? { lists: state.lists } : {}),
    committeeMembers: state.committeeMembers || [],
    observers: state.observers || [],
    ballots: state.ballots || [],
    statusOverrides: state.statusOverrides || {},
    ...(Object.keys(effectiveTieDecisions).length > 0 ? { tieDecisions: effectiveTieDecisions } : {}),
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
