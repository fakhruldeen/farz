/**
 * Pure multi-office, list voting (block & PR), quota placement, acclamation,
 * and committee tie-resolution engine for Farz.
 *
 * Preserves 100% backward compatibility with single-office elections.
 */

import { computeResultsData, evaluateBallotValidity } from './counting.js';

export const VOTE_METHODS = new Set(['individual', 'list_block', 'list_pr']);
export const PR_METHODS = new Set(['dhondt', 'sainte_lague', 'hare_largest_remainder', 'droop']);
export const QUOTA_PLACEMENT_MODES = new Set(['by_votes', 'alternating']);

export const PR_METHOD_LABELS_AR = {
  dhondt: 'طريقة القواسم المتتالية (١، ٢، ٣...)',
  sainte_lague: 'طريقة القواسم الفردية (١، ٣، ٥...)',
  hare_largest_remainder: 'طريقة القاسم البسيط — أكبر البواقي (الأصوات ÷ المقاعد)',
  droop: 'طريقة القاسم المعدّل — أكبر البواقي (الأصوات ÷ [المقاعد + ١] + ١)'
};

export const VOTE_METHOD_LABELS_AR = {
  individual: 'النظام الفردي (أعلى الأصوات)',
  list_block: 'القائمة المغلقة (الفائز يحصد كل المقاعد)',
  list_pr: 'القائمة النسبية (توزيع المقاعد نسبياً)'
};

/**
 * Validates offices, candidate-to-office exclusivity, and list memberships.
 * @param {{ offices?: Array, lists?: Array, candidates?: Array }} state
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateOfficesAndLists({ offices = [], lists = [], candidates = [] }) {
  const errors = [];
  const officeIds = new Set();

  for (const off of offices) {
    if (!off || !off.id) {
      errors.push('بيانات أحد المناصب غير مكتملة.');
      continue;
    }
    if (officeIds.has(off.id)) {
      errors.push(`معرّف المنصب (${off.id}) مكرر.`);
    }
    officeIds.add(off.id);
    if (off.voteMethod && !VOTE_METHODS.has(off.voteMethod)) {
      errors.push(`طريقة التصويت للمنصب "${off.nameAr || off.id}" غير صالحة.`);
    }
    if (off.prMethod && !PR_METHODS.has(off.prMethod)) {
      errors.push(`طريقة التوزيع النسبي للمنصب "${off.nameAr || off.id}" غير صالحة.`);
    }
    const thr = Number(off.thresholdPercent ?? 0);
    if (!Number.isFinite(thr) || thr < 0 || thr > 100) {
      errors.push(`نسبة العتبة الانتخابية للمنصب "${off.nameAr || off.id}" يجب أن تكون بين 0 و100.`);
    }
  }

  // Each candidate belongs to at most one valid office
  const candOfficeMap = new Map();
  for (const c of candidates) {
    if (!c || !c.id) continue;
    if (Array.isArray(c.officeIds) && c.officeIds.length > 1) {
      errors.push(`المرشح "${c.name || c.id}" مسجل في أكثر من منصب؛ لا يُسمح بالترشح لأكثر من منصب.`);
      continue;
    }
    const oid = c.officeId || (Array.isArray(c.officeIds) ? c.officeIds[0] : null);
    if (oid && offices.length > 0 && !officeIds.has(oid)) {
      errors.push(`المرشح "${c.name || c.id}" مرتبط بمنصب غير موجود (${oid}).`);
      continue;
    }
    candOfficeMap.set(c.id, oid || (offices[0]?.id ?? 'office_default'));
  }

  // Each candidate belongs to at most one list per office
  const candListByOffice = new Map();
  for (const lst of lists) {
    if (!lst || !lst.id) {
      errors.push('بيانات إحدى القوائم غير مكتملة.');
      continue;
    }
    const listOfficeId = lst.officeId || (offices[0]?.id ?? 'office_default');
    if (offices.length > 0 && !officeIds.has(listOfficeId)) {
      errors.push(`القائمة "${lst.nameAr || lst.id}" مرتبطة بمنصب غير موجود.`);
      continue;
    }
    const cids = Array.isArray(lst.candidateIds) ? lst.candidateIds : [];
    for (const cid of cids) {
      const candOffice = candOfficeMap.get(cid);
      if (candOffice && candOffice !== listOfficeId) {
        errors.push(`لا يمكن إدراج مرشح من منصب آخر داخل القائمة "${lst.nameAr || lst.id}".`);
      }
      const key = `${listOfficeId}::${cid}`;
      if (candListByOffice.has(key)) {
        errors.push(`المرشح (${cid}) مدرج في أكثر من قائمة لنفس المنصب.`);
      } else {
        candListByOffice.set(key, lst.id);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Distributes `seats` proportionally across eligible `lists` (`{ id, nameAr, votes, candidateIds }`)
 * using the configured PR method (`dhondt`, `sainte_lague`, `hare_largest_remainder`, `droop`).
 * Detects exact ties for the last seat(s) without automatically breaking them.
 *
 * @param {Array<{ id: string, nameAr: string, votes: number, candidateIds?: string[] }>} lists
 * @param {number} seats
 * @param {{ prMethod?: string, thresholdPercent?: number }} opts
 * @returns {{
 *   allocations: Record<string, number>,
 *   excludedIds: string[],
 *   totalValidListVotes: number,
 *   hasTie: boolean,
 *   tiedListIds: string[],
 *   remainingSeatsForTie: number,
 *   quotaUsed: number|null
 * }}
 */
export function allocatePrSeats(lists, seats, { prMethod = 'dhondt', thresholdPercent = 0 } = {}) {
  const totalSeats = Math.max(1, parseInt(seats, 10) || 1);
  const thr = Math.max(0, Math.min(100, Number(thresholdPercent) || 0));
  const totalValidListVotes = lists.reduce((s, l) => s + Math.max(0, Number(l.votes) || 0), 0);

  const allocations = {};
  const excludedIds = [];
  for (const l of lists) allocations[l.id] = 0;

  if (totalValidListVotes <= 0 || lists.length === 0) {
    return {
      allocations,
      excludedIds: lists.map((l) => l.id),
      totalValidListVotes: 0,
      hasTie: false,
      tiedListIds: [],
      remainingSeatsForTie: 0,
      quotaUsed: null
    };
  }

  const eligible = [];
  for (const l of lists) {
    const v = Math.max(0, Number(l.votes) || 0);
    const pct = (v / totalValidListVotes) * 100;
    if (v <= 0 || (thr > 0 && pct + 1e-12 < thr)) {
      excludedIds.push(l.id);
    } else {
      eligible.push({ ...l, votes: v });
    }
  }

  if (eligible.length === 0) {
    return {
      allocations,
      excludedIds,
      totalValidListVotes,
      hasTie: false,
      tiedListIds: [],
      remainingSeatsForTie: 0,
      quotaUsed: null
    };
  }

  if (prMethod === 'dhondt' || prMethod === 'sainte_lague') {
    const divisorFor = (allocated) => (prMethod === 'dhondt' ? allocated + 1 : 2 * allocated + 1);
    let seatsLeft = totalSeats;
    let tiedListIds = [];

    while (seatsLeft > 0) {
      let bestQuotient = -1;
      let contenders = [];
      for (const l of eligible) {
        const q = l.votes / divisorFor(allocations[l.id]);
        if (q > bestQuotient + 1e-12) {
          bestQuotient = q;
          contenders = [l.id];
        } else if (Math.abs(q - bestQuotient) <= 1e-12) {
          contenders.push(l.id);
        }
      }
      if (contenders.length > seatsLeft) {
        tiedListIds = contenders;
        break;
      }
      for (const id of contenders) {
        allocations[id]++;
        seatsLeft--;
        if (seatsLeft === 0) break;
      }
    }

    return {
      allocations,
      excludedIds,
      totalValidListVotes,
      hasTie: tiedListIds.length > 0,
      tiedListIds,
      remainingSeatsForTie: tiedListIds.length > 0 ? seatsLeft : 0,
      quotaUsed: null
    };
  }

  // Largest remainder methods: Hare (totalEligibleVotes / seats) or Droop (floor(totalEligibleVotes / (seats + 1)) + 1)
  const eligibleVotesSum = eligible.reduce((s, l) => s + l.votes, 0);
  const quota = prMethod === 'droop'
    ? Math.floor(eligibleVotesSum / (totalSeats + 1)) + 1
    : eligibleVotesSum / totalSeats;

  const remainders = [];
  let assigned = 0;
  for (const l of eligible) {
    const exactSeats = quota > 0 ? l.votes / quota : 0;
    const baseSeats = Math.min(totalSeats - assigned, Math.floor(exactSeats + 1e-12));
    allocations[l.id] = baseSeats;
    assigned += baseSeats;
    const rem = l.votes - baseSeats * quota;
    remainders.push({ id: l.id, rem, votes: l.votes });
  }

  let seatsLeft = Math.max(0, totalSeats - assigned);
  let tiedListIds = [];

  if (seatsLeft > 0) {
    remainders.sort((a, b) => b.rem - a.rem);
    let idx = 0;
    while (seatsLeft > 0 && idx < remainders.length) {
      const targetRem = remainders[idx].rem;
      const group = [];
      while (idx < remainders.length && Math.abs(remainders[idx].rem - targetRem) <= 1e-9) {
        group.push(remainders[idx].id);
        idx++;
      }
      if (group.length > seatsLeft) {
        tiedListIds = group;
        break;
      }
      for (const id of group) {
        allocations[id]++;
        seatsLeft--;
        if (seatsLeft === 0) break;
      }
    }
  }

  return {
    allocations,
    excludedIds,
    totalValidListVotes,
    hasTie: tiedListIds.length > 0,
    tiedListIds,
    remainingSeatsForTie: tiedListIds.length > 0 ? seatsLeft : 0,
    quotaUsed: Number(quota.toFixed(4))
  };
}

/**
 * Applies post-count quota rules (reservedSeats, candidateMinimumPercent, resultMinimumSeats)
 * with either `by_votes` or `alternating` placement mode.
 *
 * @param {{
 *   candidatesWithVotes: Array<{ id: string, name: string, group?: string, votes: number }>,
 *   seats: number,
 *   quotas?: {
 *     groupTag?: string,
 *     reservedSeats?: number,
 *     candidateMinimumPercent?: number,
 *     resultMinimumSeats?: number,
 *     placementMode?: 'by_votes'|'alternating',
 *     alternatingPattern?: Array<'group'|'other'>
 *   }
 * }} params
 * @returns {{
 *   winnerIds: string[],
 *   warnings: string[],
 *   needsCommitteeReview: boolean,
 *   candidateQuotaMet: boolean,
 *   resultQuotaMet: boolean
 * }}
 */
export function applyQuotasAfterCount({ candidatesWithVotes, seats, quotas = {} }) {
  const totalSeats = Math.max(1, parseInt(seats, 10) || 1);
  const groupTag = String(quotas.groupTag || '').trim();
  const reservedSeats = Math.max(0, parseInt(quotas.reservedSeats, 10) || 0);
  const candidateMinPct = Math.max(0, Math.min(100, Number(quotas.candidateMinimumPercent) || 0));
  const resultMinSeats = Math.max(0, parseInt(quotas.resultMinimumSeats, 10) || 0);
  const placementMode = quotas.placementMode === 'alternating' ? 'alternating' : 'by_votes';

  const warnings = [];
  const sorted = [...candidatesWithVotes].sort((a, b) => b.votes - a.votes);
  const inGroup = (c) => groupTag !== '' && String(c.group || '').trim() === groupTag;

  // 1. Candidate minimum check
  let candidateQuotaMet = true;
  if (groupTag && candidateMinPct > 0 && sorted.length > 0) {
    const groupCandCount = sorted.filter(inGroup).length;
    const actualPct = (groupCandCount / sorted.length) * 100;
    if (actualPct + 1e-9 < candidateMinPct) {
      candidateQuotaMet = false;
      warnings.push(`تنبيه كوتا المرشحين: نسبة مرشحي الفئة (${actualPct.toFixed(1)}%) أقل من الحد الأدنى المطلوب (${candidateMinPct}%).`);
    }
  }

  const requiredGroupSeats = Math.min(totalSeats, Math.max(reservedSeats, resultMinSeats));
  if (!groupTag || requiredGroupSeats === 0) {
    const winnerIds = sorted.filter((c) => c.votes > 0).slice(0, totalSeats).map((c) => c.id);
    return {
      winnerIds,
      warnings,
      needsCommitteeReview: !candidateQuotaMet,
      candidateQuotaMet,
      resultQuotaMet: true
    };
  }

  const groupPool = sorted.filter((c) => inGroup(c) && c.votes > 0);
  const otherPool = sorted.filter((c) => !inGroup(c) && c.votes > 0);
  const picked = [];
  const pickedSet = new Set();

  if (placementMode === 'alternating') {
    const pattern = Array.isArray(quotas.alternatingPattern) && quotas.alternatingPattern.length > 0
      ? quotas.alternatingPattern
      : ['group', 'other'];
    let gIdx = 0;
    let oIdx = 0;
    let gCount = 0;

    for (let pos = 0; pos < totalSeats; pos++) {
      const slotType = pattern[pos % pattern.length];
      if (slotType === 'group') {
        if (gIdx < groupPool.length) {
          const c = groupPool[gIdx++];
          picked.push(c.id);
          pickedSet.add(c.id);
          gCount++;
        } else if (oIdx < otherPool.length) {
          const c = otherPool[oIdx++];
          picked.push(c.id);
          pickedSet.add(c.id);
        }
      } else {
        // Reserve enough seats if remaining slots are needed to satisfy requiredGroupSeats
        const slotsRemainingAfter = totalSeats - pos - 1;
        const stillNeedGroup = Math.max(0, requiredGroupSeats - gCount);
        if (stillNeedGroup > slotsRemainingAfter && gIdx < groupPool.length) {
          const c = groupPool[gIdx++];
          picked.push(c.id);
          pickedSet.add(c.id);
          gCount++;
        } else if (oIdx < otherPool.length) {
          const c = otherPool[oIdx++];
          picked.push(c.id);
          pickedSet.add(c.id);
        } else if (gIdx < groupPool.length) {
          const c = groupPool[gIdx++];
          picked.push(c.id);
          pickedSet.add(c.id);
          gCount++;
        }
      }
    }
  } else {
    // by_votes (default): highest-voted group members fill requiredGroupSeats;
    // remaining seats go to highest-voted candidates overall (other or additional group members).
    for (let i = 0; i < Math.min(requiredGroupSeats, groupPool.length); i++) {
      picked.push(groupPool[i].id);
      pickedSet.add(groupPool[i].id);
    }
    for (const c of sorted) {
      if (picked.length >= totalSeats) break;
      if (c.votes <= 0 || pickedSet.has(c.id)) continue;
      picked.push(c.id);
      pickedSet.add(c.id);
    }
  }

  const finalGroupWinners = picked.filter((id) => {
    const c = sorted.find((x) => x.id === id);
    return c && inGroup(c);
  }).length;

  const resultQuotaMet = finalGroupWinners >= requiredGroupSeats;
  if (!resultQuotaMet) {
    warnings.push(`تعذر استيفاء كوتا المقاعد (${finalGroupWinners} من ${requiredGroupSeats} مقاعد مطلوبة)؛ يُحال المنصب لمراجعة اللجنة.`);
  }

  return {
    winnerIds: picked,
    warnings,
    needsCommitteeReview: !candidateQuotaMet || !resultQuotaMet,
    candidateQuotaMet,
    resultQuotaMet
  };
}

/**
 * Extracts ballots relevant to a specific office, supporting both single-office ballots
 * (`b.officeId`) and multi-office unit ballots (`b.officeEntries`).
 * @param {Array} ballots
 * @param {string} officeId
 * @param {boolean} isSingleImplicitOffice
 * @returns {Array}
 */
export function getBallotsForOffice(ballots, officeId, isSingleImplicitOffice = false) {
  const out = [];
  for (const b of ballots || []) {
    if (!b) continue;
    if (Array.isArray(b.officeEntries) && b.officeEntries.length > 0) {
      const entry = b.officeEntries.find((e) => e && e.officeId === officeId);
      if (entry) {
        out.push({
          ...b,
          officeId,
          type: b.type === 'invalid' || b.type === 'blank' ? b.type : (entry.ballotType || b.type),
          candidateIds: Array.isArray(entry.candidateIds) ? entry.candidateIds : [],
          listIds: Array.isArray(entry.listIds) ? entry.listIds : []
        });
      }
      continue;
    }
    if (b.officeId === officeId || (!b.officeId && isSingleImplicitOffice)) {
      out.push(b);
    }
  }
  return out;
}

/**
 * Computes full multi-office results, including list voting, quotas, acclamation,
 * and unresolved tie detection.
 * For single implicit legacy elections, delegates directly to `computeResultsData`.
 *
 * @param {object} state
 * @returns {object}
 */
export function computeMultiOfficeResults(state) {
  const s = state.settings || {};
  const offices = Array.isArray(state.offices) && state.offices.length > 0
    ? state.offices
    : [{
      id: 'office_default',
      nameAr: s.title || 'المنصب الرئيسي',
      seats: Math.max(1, parseInt(s.winnersCount, 10) || 1),
      voteMethod: 'individual',
      prMethod: 'dhondt',
      thresholdPercent: 0,
      quotas: {},
      acclaimUnopposed: !!s.acclaimUnopposed
    }];

  const isSingleImplicit = !Array.isArray(state.offices) || state.offices.length === 0;
  const allCandidates = state.candidates || [];
  const allLists = state.lists || [];
  const allBallots = state.ballots || [];
  const tieDecisions = state.tieDecisions || {};

  const officeResults = [];
  let hasUnresolvedTies = false;
  let hasUnmetQuotas = false;

  for (const off of offices) {
    const offCandidates = isSingleImplicit
      ? allCandidates
      : allCandidates.filter((c) => (c.officeId || offices[0].id) === off.id);
    const offLists = allLists.filter((l) => (l.officeId || offices[0].id) === off.id);
    const offBallots = getBallotsForOffice(allBallots, off.id, isSingleImplicit);
    const voteMethod = off.voteMethod || 'individual';
    const acclaimEnabled = off.acclaimUnopposed !== undefined ? !!off.acclaimUnopposed : !!s.acclaimUnopposed;

    // Check acclamation (التزكية)
    const isUnopposed = acclaimEnabled && (
      (voteMethod === 'individual' && offCandidates.length === 1) ||
      (voteMethod !== 'individual' && offLists.length === 1)
    );

    if (isUnopposed) {
      const winnerIds = voteMethod === 'individual'
        ? [offCandidates[0].id]
        : [...(offLists[0].candidateIds || [])].slice(0, Math.max(1, parseInt(off.seats, 10) || 1));
      officeResults.push({
        officeId: off.id,
        nameAr: off.nameAr || 'منصب',
        seats: Math.max(1, parseInt(off.seats, 10) || 1),
        voteMethod,
        acclaimed: true,
        acclaimedTargetName: voteMethod === 'individual' ? offCandidates[0].name : offLists[0].nameAr,
        totalBallots: offBallots.length,
        validBallots: offBallots.filter((b) => b.type === 'valid').length,
        blankBallots: offBallots.filter((b) => b.type === 'blank').length,
        invalidBallots: offBallots.filter((b) => b.type === 'invalid').length,
        ranked: offCandidates.map((c) => ({
          ...c,
          votes: 0,
          invalidVotes: 0,
          pctValid: '0.0',
          autoStatus: winnerIds.includes(c.id) ? 'winner' : 'lost',
          finalStatus: winnerIds.includes(c.id) ? 'winner' : 'lost'
        })),
        listResults: [],
        tieState: null,
        quotaState: { warnings: [], needsCommitteeReview: false, candidateQuotaMet: true, resultQuotaMet: true }
      });
      continue;
    }

    if (voteMethod === 'list_block' || voteMethod === 'list_pr') {
      const listVotes = {};
      for (const l of offLists) listVotes[l.id] = 0;
      const validBallots = offBallots.filter((b) => b.type === 'valid');
      for (const b of validBallots) {
        const pickedLists = Array.isArray(b.listIds) && b.listIds.length > 0
          ? b.listIds
          : [];
        for (const lid of pickedLists) {
          if (listVotes[lid] !== undefined) listVotes[lid]++;
        }
      }
      const rankedLists = offLists.map((l) => ({
        ...l,
        votes: listVotes[l.id] || 0,
        pctValid: validBallots.length > 0 ? (((listVotes[l.id] || 0) / validBallots.length) * 100).toFixed(1) : '0.0',
        seatsWon: 0,
        status: 'lost'
      })).sort((a, b) => b.votes - a.votes);

      let tieState = null;
      const offTieDecision = tieDecisions[off.id] || null;
      const offSeats = Math.max(1, parseInt(off.seats, 10) || 1);

      if (voteMethod === 'list_block') {
        const topVotes = rankedLists[0]?.votes || 0;
        const topTied = topVotes > 0 ? rankedLists.filter((l) => l.votes === topVotes).map((l) => l.id) : [];
        if (topTied.length > 1) {
          if (offTieDecision && topTied.includes(offTieDecision.chosenId)) {
            const winList = rankedLists.find((l) => l.id === offTieDecision.chosenId);
            if (winList) {
              winList.seatsWon = offSeats;
              winList.status = 'winner';
            }
          } else {
            hasUnresolvedTies = true;
            tieState = { type: 'list', tiedIds: topTied, seatsAtStake: offSeats };
            for (const l of rankedLists) {
              if (topTied.includes(l.id)) l.status = 'tie_pending';
            }
          }
        } else if (topTied.length === 1) {
          rankedLists[0].seatsWon = offSeats;
          rankedLists[0].status = 'winner';
        }
      } else {
        const prRes = allocatePrSeats(rankedLists, offSeats, {
          prMethod: off.prMethod || 'dhondt',
          thresholdPercent: off.thresholdPercent ?? 0
        });
        for (const l of rankedLists) {
          l.seatsWon = prRes.allocations[l.id] || 0;
          if (l.seatsWon > 0) l.status = 'winner';
        }
        if (prRes.hasTie) {
          if (offTieDecision && prRes.tiedListIds.includes(offTieDecision.chosenId)) {
            const chosen = rankedLists.find((l) => l.id === offTieDecision.chosenId);
            if (chosen) {
              chosen.seatsWon += prRes.remainingSeatsForTie;
              chosen.status = 'winner';
            }
          } else {
            hasUnresolvedTies = true;
            tieState = { type: 'list', tiedIds: prRes.tiedListIds, seatsAtStake: prRes.remainingSeatsForTie };
            for (const l of rankedLists) {
              if (prRes.tiedListIds.includes(l.id)) l.status = 'tie_pending';
            }
          }
        }
      }

      // Assign seats within winning lists in list order
      const winnerCandIds = new Set();
      for (const l of rankedLists) {
        if (l.seatsWon > 0 && Array.isArray(l.candidateIds)) {
          for (const cid of l.candidateIds.slice(0, l.seatsWon)) {
            winnerCandIds.add(cid);
          }
        }
      }

      const rankedCands = offCandidates.map((c) => ({
        ...c,
        votes: 0,
        invalidVotes: 0,
        pctValid: '0.0',
        autoStatus: winnerCandIds.has(c.id) ? 'winner' : 'lost',
        finalStatus: winnerCandIds.has(c.id) ? 'winner' : 'lost'
      }));

      const quotaCheck = applyQuotasAfterCount({
        candidatesWithVotes: rankedCands.map((c) => ({ ...c, votes: winnerCandIds.has(c.id) ? 1 : 0 })),
        seats: offSeats,
        quotas: { groupTag: off.quotas?.groupTag || '', candidateMinimumPercent: off.quotas?.candidateMinimumPercent || 0 }
      });
      if (quotaCheck.needsCommitteeReview) hasUnmetQuotas = true;

      officeResults.push({
        officeId: off.id,
        nameAr: off.nameAr || 'منصب',
        seats: offSeats,
        voteMethod,
        prMethod: off.prMethod || 'dhondt',
        thresholdPercent: Number(off.thresholdPercent ?? 0),
        acclaimed: false,
        totalBallots: offBallots.length,
        validBallots: validBallots.length,
        blankBallots: offBallots.filter((b) => b.type === 'blank').length,
        invalidBallots: offBallots.filter((b) => b.type === 'invalid').length,
        ranked: rankedCands,
        listResults: rankedLists,
        tieState,
        quotaState: quotaCheck
      });
      continue;
    }

    // Individual office: reuse existing computeResultsData exactly
    const offSettings = isSingleImplicit
      ? s
      : { ...s, winnersCount: Math.max(1, parseInt(off.seats, 10) || 1) };
    const baseRes = computeResultsData({
      ballots: offBallots,
      candidates: offCandidates,
      settings: offSettings,
      statusOverrides: state.statusOverrides || {}
    });

    const runoffIds = baseRes.ranked.filter((c) => c.autoStatus === 'runoff').map((c) => c.id);
    let tieState = null;
    const offTieDecision = tieDecisions[off.id] || null;
    if (runoffIds.length > 1 && !isSingleImplicit) {
      if (offTieDecision && runoffIds.includes(offTieDecision.chosenId)) {
        for (const c of baseRes.ranked) {
          if (c.id === offTieDecision.chosenId) {
            c.finalStatus = 'winner';
          } else if (c.autoStatus === 'runoff') {
            c.finalStatus = 'lost';
          }
        }
      } else {
        hasUnresolvedTies = true;
        tieState = { type: 'candidate', tiedIds: runoffIds, seatsAtStake: 1 };
      }
    }

    const quotaRes = applyQuotasAfterCount({
      candidatesWithVotes: baseRes.ranked,
      seats: offSettings.winnersCount,
      quotas: off.quotas || {}
    });
    if (quotaRes.needsCommitteeReview) hasUnmetQuotas = true;

    if (off.quotas && off.quotas.groupTag && (off.quotas.reservedSeats > 0 || off.quotas.resultMinimumSeats > 0)) {
      const qWinnerSet = new Set(quotaRes.winnerIds);
      for (const c of baseRes.ranked) {
        c.finalStatus = qWinnerSet.has(c.id) ? 'winner' : 'lost';
      }
    }

    officeResults.push({
      officeId: off.id,
      nameAr: off.nameAr || 'منصب',
      seats: Math.max(1, parseInt(offSettings.winnersCount, 10) || 1),
      voteMethod: 'individual',
      acclaimed: false,
      ...baseRes,
      listResults: [],
      tieState,
      quotaState: quotaRes
    });
  }

  return {
    offices: officeResults,
    hasUnresolvedTies,
    hasUnmetQuotas,
    tieDecisions
  };
}

export { evaluateBallotValidity };
