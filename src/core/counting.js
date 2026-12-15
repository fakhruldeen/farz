/**
 * Pure vote-counting and ballot-validity functions extracted from Farz.
 * Preserves exact counting semantics of the original application.
 */

/**
 * Counts valid or invalid votes per candidate across a list of ballots.
 * @param {Array<{type: string, candidateIds?: string[]}>} ballots
 * @param {Array<{id: string}>} candidates
 * @param {'valid'|'invalid'} ballotType
 * @returns {Record<string, number>}
 */
function countVotesByType(ballots, candidates, ballotType) {
  const counts = {};
  (candidates || []).forEach((c) => { counts[c.id] = 0; });
  (ballots || []).forEach((b) => {
    if (b.type === ballotType && Array.isArray(b.candidateIds)) {
      b.candidateIds.forEach((cid) => {
        if (counts[cid] !== undefined) counts[cid]++;
      });
    }
  });
  return counts;
}

/**
 * @param {Array} ballots
 * @param {Array} candidates
 * @returns {Record<string, number>}
 */
export function getVoteCountsMap(ballots, candidates) {
  return countVotesByType(ballots, candidates, 'valid');
}

/**
 * @param {Array} ballots
 * @param {Array} candidates
 * @returns {Record<string, number>}
 */
export function getInvalidVoteCountsMap(ballots, candidates) {
  return countVotesByType(ballots, candidates, 'invalid');
}

/**
 * Evaluates whether a ballot with `count` selected candidates is valid under `settings`.
 * @param {number} count
 * @param {object} settings
 * @returns {{ valid: boolean, reason: string, badgeText: string }}
 */
export function evaluateBallotValidity(count, settings) {
  const s = settings || {};
  const mode = s.ballotChoicesMode === 'exact' ? 'exact' : 'range';
  if (mode === 'exact') {
    const exact = Math.max(1, parseInt(s.exactChoices, 10) || 1);
    const valid = count === exact;
    const reason = valid ? '' : `عدد المختارين (${count}) لا يطابق العدد الثابت المطلوب (${exact}) لاعتبار الصوت صحيحاً`;
    return { valid, reason, badgeText: `المختار: ${count} (المطلوب بالضبط: ${exact})` };
  }
  const min = Math.max(0, parseInt(s.minChoices, 10) || 0);
  const max = Math.max(0, parseInt(s.maxChoices, 10) || 0);
  let valid = count > 0;
  let reason = '';
  if (count > 0 && min > 0 && count < min) {
    valid = false;
    reason = `عدد المختارين (${count}) أقل من الحد الأدنى المطلوب (${min}) لاعتبار الصوت صحيحاً`;
  } else if (count > 0 && max > 0 && count > max) {
    valid = false;
    reason = `عدد المختارين (${count}) تجاوز الحد الأقصى المسموح به (${max}) لاعتبار الصوت صحيحاً`;
  }
  let badgeText = `المختار: ${count}`;
  if (min > 1 && max > 0) badgeText = `المختار: ${count} (من ${min} إلى ${max})`;
  else if (max > 0) badgeText = `المختار: ${count} / ${max}`;
  else if (min > 1) badgeText = `المختار: ${count} (الحد الأدنى: ${min})`;
  return { valid, reason, badgeText };
}

/**
 * Computes per-box candidate vote totals and ballot breakdowns.
 * @param {Array} boxes
 * @param {Array} ballots
 * @param {Array} candidates
 * @returns {Record<string, object>}
 */
export function computePerBoxCandidateVotes(boxes, ballots, candidates) {
  const perBox = {};
  (boxes || []).forEach((b) => {
    const validMap = {};
    const invalidMap = {};
    (candidates || []).forEach((c) => {
      validMap[c.id] = 0;
      invalidMap[c.id] = 0;
    });
    let totalValidVotes = 0;
    let totalInvalidVotes = 0;
    let validBallots = 0;
    let blankBallots = 0;
    let invalidBallots = 0;

    const bBallots = (ballots || []).filter((bal) => bal.boxId === b.id);
    bBallots.forEach((bal) => {
      if (bal.type === 'valid') {
        validBallots++;
        (bal.candidateIds || []).forEach((cid) => {
          if (validMap[cid] !== undefined) {
            validMap[cid]++;
            totalValidVotes++;
          }
        });
      } else if (bal.type === 'blank') {
        blankBallots++;
      } else if (bal.type === 'invalid') {
        invalidBallots++;
        (bal.candidateIds || []).forEach((cid) => {
          if (invalidMap[cid] !== undefined) {
            invalidMap[cid]++;
            totalInvalidVotes++;
          }
        });
      }
    });

    const ranked = (candidates || []).map((c) => {
      const votes = validMap[c.id] || 0;
      const invalidVotes = invalidMap[c.id] || 0;
      const pctValid = validBallots > 0 ? ((votes / validBallots) * 100).toFixed(1) : '0.0';
      return { ...c, votes, invalidVotes, pctValid };
    }).sort((a, bCand) => bCand.votes - a.votes);

    perBox[b.id] = {
      validMap,
      invalidMap,
      ranked,
      totalValidVotes,
      totalInvalidVotes,
      totalBallots: bBallots.length,
      validBallots,
      blankBallots,
      invalidBallots
    };
  });
  return perBox;
}

/**
 * Computes election results, quorum status, minimum-votes threshold, and candidate statuses.
 * @param {object} state
 * @returns {object}
 */
export function computeResultsData(state) {
  const ballots = state.ballots || [];
  const candidates = state.candidates || [];
  const s = state.settings || {};
  const statusOverrides = state.statusOverrides || {};

  const totalBallots = ballots.length;
  const validBallots = ballots.filter((b) => b.type === 'valid').length;
  const blankBallots = ballots.filter((b) => b.type === 'blank').length;
  const invalidBallots = ballots.filter((b) => b.type === 'invalid').length;

  const eligible = parseInt(s.eligibleVoters, 10) || 0;
  const turnoutPct = eligible > 0 ? ((totalBallots / eligible) * 100).toFixed(1) : null;

  const quorumEnabled = !!s.quorumEnabled;
  const quorumMin = parseInt(s.quorumMinAttendees, 10) || 0;
  const quorumMet = !quorumEnabled || totalBallots >= quorumMin;

  let requiredMinVotes = 0;
  if (s.minVotesType === 'fixed') {
    requiredMinVotes = Math.ceil(parseFloat(s.minVotesValue) || 0);
  } else if (s.minVotesType === 'pct_attendees') {
    requiredMinVotes = Math.ceil(((parseFloat(s.minVotesValue) || 0) / 100) * totalBallots);
  } else if (s.minVotesType === 'pct_eligible' && eligible > 0) {
    requiredMinVotes = Math.ceil(((parseFloat(s.minVotesValue) || 0) / 100) * eligible);
  } else if (s.minVotesType === 'pct_valid') {
    requiredMinVotes = Math.ceil(((parseFloat(s.minVotesValue) || 0) / 100) * validBallots);
  }

  const voteMap = getVoteCountsMap(ballots, candidates);
  const invalidVoteMap = getInvalidVoteCountsMap(ballots, candidates);
  const ranked = candidates.map((c) => {
    const votes = voteMap[c.id] || 0;
    const invalidVotes = invalidVoteMap[c.id] || 0;
    const pctValid = validBallots > 0 ? ((votes / validBallots) * 100).toFixed(1) : '0.0';
    return { ...c, votes, invalidVotes, pctValid };
  }).sort((a, b) => b.votes - a.votes);

  const winnersCount = Math.max(1, parseInt(s.winnersCount, 10) || 1);

  ranked.forEach((item, idx) => {
    if (!quorumMet) {
      item.autoStatus = 'no_quorum';
      return;
    }
    if (item.votes === 0) {
      item.autoStatus = 'lost';
      return;
    }
    const meetsMin = requiredMinVotes <= 0 || item.votes >= requiredMinVotes;
    if (!meetsMin) {
      item.autoStatus = idx < winnersCount ? 'runoff' : 'lost';
      return;
    }

    if (idx < winnersCount) {
      const cutoffVotes = ranked[winnersCount - 1]?.votes ?? 0;
      const hasTieAtCutoff = ranked.length > winnersCount && ranked[winnersCount].votes === cutoffVotes && item.votes === cutoffVotes;
      item.autoStatus = hasTieAtCutoff ? 'runoff' : 'winner';
    } else {
      const cutoffVotes = ranked[winnersCount - 1]?.votes ?? 0;
      const cutoffMeetsMin = requiredMinVotes <= 0 || cutoffVotes >= requiredMinVotes;
      if (cutoffVotes > 0 && cutoffMeetsMin && item.votes === cutoffVotes) {
        item.autoStatus = 'runoff';
      } else {
        item.autoStatus = 'lost';
      }
    }
  });

  ranked.forEach((item) => {
    const override = statusOverrides[item.id];
    item.finalStatus = override && override !== 'auto' ? override : item.autoStatus;
  });

  return {
    totalBallots,
    validBallots,
    blankBallots,
    invalidBallots,
    eligible,
    turnoutPct,
    quorumEnabled,
    quorumMin,
    quorumMet,
    requiredMinVotes,
    ranked
  };
}

/**
 * Computes aggregated results & compliance for optional Seats/Offices, Lists, and Quotas.
 * Does not alter base candidate counting semantics.
 * @param {{ ranked: Array, validBallots: number, seatRules?: Array, listRules?: Array, quotaRules?: Array }} opts
 * @returns {{ seats: Array, lists: Array, quotas: Array, hasAny: boolean }}
 */
export function computeTaxonomyBreakdown({
  ranked = [],
  validBallots = 0,
  seatRules = [],
  listRules = [],
  quotaRules = [],
  taxonomyOverrides = {}
}) {
  const totalWinners = ranked.filter((c) => c.finalStatus === 'winner').length;
  const statusLabelsMap = {
    ok: 'مستوفي ✓',
    below_min: 'أقل من الحد الأدنى',
    above_max: 'تجاوز الحد الأعلى',
    below_target: 'أقل من المطلوب'
  };

  const evaluateCategory = (rules, field, categoryKey) => {
    if (!Array.isArray(rules) || rules.length === 0) return [];
    return rules
      .filter((r) => r && typeof r.name === 'string' && r.name.trim())
      .map((r) => {
        const ruleName = r.name.trim();
        const targetMode = r.targetMode === 'percent' ? 'percent' : 'count';
        const targetValue = r.targetValue !== '' && r.targetValue !== null && r.targetValue !== undefined
          ? Math.max(0, Number(r.targetValue) || 0)
          : null;
        const min = r.min !== '' && r.min !== null && r.min !== undefined ? Math.max(0, Number(r.min) || 0) : null;
        const max = r.max !== '' && r.max !== null && r.max !== undefined ? Math.max(0, Number(r.max) || 0) : null;

        const matched = ranked.filter((c) => String(c[field] || '').trim() === ruleName);
        const votes = matched.reduce((sum, c) => sum + (c.votes || 0), 0);
        const invalidVotes = matched.reduce((sum, c) => sum + (c.invalidVotes || 0), 0);
        const autoWinnersCount = matched.filter((c) => c.finalStatus === 'winner').length;
        const pctVotes = validBallots > 0 ? ((votes / validBallots) * 100).toFixed(1) : '0.0';
        const autoPctWinners = totalWinners > 0 ? ((autoWinnersCount / totalWinners) * 100).toFixed(1) : '0.0';
        const actualMetric = targetMode === 'percent' ? Number(autoPctWinners) : autoWinnersCount;

        let autoStatus = 'ok';
        if (min !== null && actualMetric + 1e-9 < min) {
          autoStatus = 'below_min';
        } else if (max !== null && actualMetric - 1e-9 > max) {
          autoStatus = 'above_max';
        } else if (targetValue !== null && targetValue > 0 && actualMetric + 1e-9 < targetValue) {
          autoStatus = 'below_target';
        }

        const ov = (taxonomyOverrides && taxonomyOverrides[`${categoryKey}:${ruleName}`]) || null;
        const winnersCount = (ov && ov.winnersOverride !== null && ov.winnersOverride !== undefined && ov.winnersOverride !== '')
          ? Math.max(0, parseInt(ov.winnersOverride, 10) || 0)
          : autoWinnersCount;
        const pctWinners = totalWinners > 0 ? ((winnersCount / totalWinners) * 100).toFixed(1) : '0.0';
        const status = (ov && ov.statusOverride && ov.statusOverride !== 'auto' && statusLabelsMap[ov.statusOverride])
          ? ov.statusOverride
          : autoStatus;
        const statusLabel = statusLabelsMap[status] || 'مستوفي ✓';
        const overridden = !!(ov && ((ov.statusOverride && ov.statusOverride !== 'auto') || (ov.winnersOverride !== null && ov.winnersOverride !== undefined && ov.winnersOverride !== '')));
        const overrideReason = ov && ov.reason ? String(ov.reason) : '';

        return {
          id: r.id || ruleName,
          categoryKey,
          name: ruleName,
          targetMode,
          targetValue,
          min,
          max,
          candidatesCount: matched.length,
          autoWinnersCount,
          winnersCount,
          votes,
          invalidVotes,
          pctVotes,
          pctWinners,
          autoStatus,
          autoStatusLabel: statusLabelsMap[autoStatus] || 'مستوفي ✓',
          status,
          statusLabel,
          overridden,
          overrideReason,
          winnerNames: matched.filter((c) => c.finalStatus === 'winner').map((c) => c.name),
          candidates: matched.map((c) => ({
            id: c.id,
            name: c.name,
            symbol: c.symbol || '',
            votes: c.votes || 0,
            invalidVotes: c.invalidVotes || 0,
            pctValid: c.pctValid || '0.0',
            finalStatus: c.finalStatus || 'lost',
            seatName: c.seatName || '',
            listName: c.listName || '',
            quotaName: c.quotaName || ''
          }))
        };
      });
  };

  const seats = evaluateCategory(seatRules, 'seatName', 'seat');
  const lists = evaluateCategory(listRules, 'listName', 'list').sort((a, b) => b.votes - a.votes);
  const quotas = evaluateCategory(quotaRules, 'quotaName', 'quota');
  return {
    seats,
    lists,
    quotas,
    hasAny: seats.length > 0 || lists.length > 0 || quotas.length > 0
  };
}
