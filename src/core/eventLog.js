import { canonicalJson, sha256Hex } from './crypto.js';

export const GENESIS_HASH = '0'.repeat(64);

/**
 * Computes the SHA-256 hash of an event (excluding its `hash` field).
 * @param {object} ev
 * @returns {Promise<string>}
 */
export async function computeEventHash(ev) {
  const body = {
    seq: ev.seq,
    deviceId: ev.deviceId,
    boxId: ev.boxId ?? null,
    type: ev.type,
    payload: ev.payload ?? {},
    ts: ev.ts,
    prevHash: ev.prevHash
  };
  return sha256Hex(canonicalJson(body));
}

/**
 * Appends a new hash-chained event to the log without mutating prior events.
 * @param {Array} events
 * @param {{ deviceId: string, boxId?: string|null, type: string, payload?: object, ts?: string }} params
 * @returns {Promise<object>} the newly created event
 */
export async function appendEvent(events, { deviceId, boxId = null, type, payload = {}, ts = new Date().toISOString() }) {
  const prev = events.length > 0 ? events[events.length - 1] : null;
  const seq = prev ? prev.seq + 1 : 1;
  const prevHash = prev ? prev.hash : GENESIS_HASH;
  const ev = {
    seq,
    deviceId,
    boxId,
    type,
    payload,
    ts,
    prevHash
  };
  ev.hash = await computeEventHash(ev);
  events.push(ev);
  return ev;
}

/**
 * Verifies sequence numbers, prevHash links, and SHA-256 hashes of an event log.
 * @param {Array} events
 * @returns {Promise<{ valid: boolean, error?: string, brokenIndex?: number, chainHead: string }>}
 */
export async function verifyEventChain(events) {
  if (!Array.isArray(events)) {
    return { valid: false, error: 'سجل الأحداث ليس مصفوفة صالحة', chainHead: GENESIS_HASH };
  }
  if (events.length === 0) {
    return { valid: true, chainHead: GENESIS_HASH };
  }
  let expectedPrev = GENESIS_HASH;
  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    if (!ev || typeof ev !== 'object') {
      return { valid: false, error: `الحدث رقم ${i + 1} غير صالح`, brokenIndex: i, chainHead: expectedPrev };
    }
    if (ev.seq !== i + 1) {
      return { valid: false, error: `تسلسل الحدث غير متطابق عند الموضع ${i + 1}`, brokenIndex: i, chainHead: expectedPrev };
    }
    if (ev.prevHash !== expectedPrev) {
      return { valid: false, error: `انقطاع سلسلة التجزئة عند الحدث ${i + 1}`, brokenIndex: i, chainHead: expectedPrev };
    }
    const recomputed = await computeEventHash(ev);
    if (ev.hash !== recomputed) {
      return { valid: false, error: `تعديل غير مصرح به في الحدث رقم ${i + 1}`, brokenIndex: i, chainHead: expectedPrev };
    }
    expectedPrev = ev.hash;
  }
  return { valid: true, chainHead: expectedPrev };
}

/**
 * Derives active ballots by replaying BALLOT_ADD and BALLOT_VOID events.
 * @param {Array} events
 * @returns {{ ballots: Array, voidedIds: Set<string>, totalAdded: number, totalVoided: number }}
 */
export function deriveBallotsFromEvents(events) {
  const byId = new Map();
  const order = [];
  const voidedIds = new Set();
  let totalAdded = 0;
  let totalVoided = 0;

  for (const ev of events || []) {
    if (ev.type === 'BALLOT_ADD' && ev.payload && ev.payload.ballotId) {
      const ballot = {
        id: ev.payload.ballotId,
        type: ev.payload.ballotType,
        candidateIds: Array.isArray(ev.payload.candidateIds) ? [...ev.payload.candidateIds] : [],
        ...(Array.isArray(ev.payload.listIds) && ev.payload.listIds.length > 0 ? { listIds: [...ev.payload.listIds] } : {}),
        ...(ev.payload.officeId ? { officeId: ev.payload.officeId } : {}),
        ...(Array.isArray(ev.payload.officeEntries) && ev.payload.officeEntries.length > 0 ? { officeEntries: ev.payload.officeEntries } : {}),
        ...(ev.payload.invalidReason ? { invalidReason: ev.payload.invalidReason } : {}),
        boxId: ev.boxId || ev.payload.boxId || 'box_1',
        timestamp: ev.ts
      };
      byId.set(ballot.id, ballot);
      order.push(ballot.id);
      totalAdded++;
    } else if (ev.type === 'BALLOT_VOID' && ev.payload && ev.payload.targetBallotId) {
      if (byId.has(ev.payload.targetBallotId) && !voidedIds.has(ev.payload.targetBallotId)) {
        voidedIds.add(ev.payload.targetBallotId);
        totalVoided++;
      }
    }
  }

  const ballots = [];
  for (const id of order) {
    if (!voidedIds.has(id)) {
      ballots.push(byId.get(id));
    }
  }
  return { ballots, voidedIds, totalAdded, totalVoided };
}

/**
 * Derives effective candidate status overrides from STATUS_OVERRIDE events.
 * @param {Array} events
 * @returns {Record<string, string>}
 */
export function deriveStatusOverridesFromEvents(events) {
  const overrides = {};
  for (const ev of events || []) {
    if (!ev || ev.type !== 'STATUS_OVERRIDE' || !ev.payload) continue;
    const cid = ev.payload.candidateId;
    const val = ev.payload.newValue;
    if (!cid || typeof cid !== 'string') continue;
    if (!val || val === 'auto') {
      delete overrides[cid];
    } else {
      overrides[cid] = val;
    }
  }
  return overrides;
}

/**
 * Derives per-office committee tie decisions from TIE_DECISION events.
 * @param {Array} events
 * @returns {Record<string, { chosenId: string, chosenType: string, tiedIds: string[], reason: string, ts: string }>}
 */
export function deriveTieDecisionsFromEvents(events) {
  const decisions = {};
  for (const ev of events || []) {
    if (!ev || ev.type !== 'TIE_DECISION' || !ev.payload) continue;
    const { officeId, chosenId, chosenType, tiedIds, reason } = ev.payload;
    if (!officeId || !chosenId) continue;
    decisions[officeId] = {
      chosenId: String(chosenId),
      chosenType: chosenType === 'list' ? 'list' : 'candidate',
      tiedIds: Array.isArray(tiedIds) ? [...tiedIds] : [],
      reason: String(reason || ''),
      ts: ev.ts || ''
    };
  }
  return decisions;
}
