import { describe, it, expect } from 'vitest';
import {
  evaluateBallotValidity,
  computeResultsData,
  computePerBoxCandidateVotes,
  computeTaxonomyBreakdown,
  computeSettingsFingerprint,
  escapeHtml,
  extractAppVersionFromHtml,
  isVersionDifferent
} from '../src/core/index.js';

describe('evaluateBallotValidity', () => {
  it('validates range mode with min and max', () => {
    const settings = { ballotChoicesMode: 'range', minChoices: 2, maxChoices: 3 };
    expect(evaluateBallotValidity(0, settings).valid).toBe(false);
    expect(evaluateBallotValidity(1, settings).valid).toBe(false);
    expect(evaluateBallotValidity(2, settings).valid).toBe(true);
    expect(evaluateBallotValidity(3, settings).valid).toBe(true);
    expect(evaluateBallotValidity(4, settings).valid).toBe(false);
  });

  it('validates range mode with min only (max = 0)', () => {
    const settings = { ballotChoicesMode: 'range', minChoices: 2, maxChoices: 0 };
    expect(evaluateBallotValidity(1, settings).valid).toBe(false);
    expect(evaluateBallotValidity(2, settings).valid).toBe(true);
    expect(evaluateBallotValidity(5, settings).valid).toBe(true);
  });

  it('validates range mode with max only (min = 0)', () => {
    const settings = { ballotChoicesMode: 'range', minChoices: 0, maxChoices: 2 };
    expect(evaluateBallotValidity(0, settings).valid).toBe(false);
    expect(evaluateBallotValidity(1, settings).valid).toBe(true);
    expect(evaluateBallotValidity(2, settings).valid).toBe(true);
    expect(evaluateBallotValidity(3, settings).valid).toBe(false);
  });

  it('validates exact mode', () => {
    const settings = { ballotChoicesMode: 'exact', exactChoices: 2 };
    expect(evaluateBallotValidity(1, settings).valid).toBe(false);
    expect(evaluateBallotValidity(2, settings).valid).toBe(true);
    expect(evaluateBallotValidity(3, settings).valid).toBe(false);
  });
});

describe('computeResultsData', () => {
  const candidates = [
    { id: 'c1', name: 'أحمد', symbol: '1' },
    { id: 'c2', name: 'سارة', symbol: '2' },
    { id: 'c3', name: 'خالد', symbol: '3' },
    { id: 'c4', name: 'ليلى', symbol: '4' }
  ];

  function makeBallots(counts, boxId = 'box_1') {
    const ballots = [];
    for (const [cid, n] of Object.entries(counts)) {
      for (let i = 0; i < n; i++) {
        ballots.push({ id: `b_${cid}_${i}`, type: 'valid', candidateIds: [cid], boxId });
      }
    }
    return ballots;
  }

  it('handles ties at the cutoff by marking tied candidates as runoff', () => {
    const state = {
      settings: { winnersCount: 2, quorumEnabled: false, minVotesType: 'none' },
      candidates,
      ballots: makeBallots({ c1: 10, c2: 5, c3: 5, c4: 2 }),
      statusOverrides: {}
    };
    const res = computeResultsData(state);
    expect(res.ranked.map((r) => [r.id, r.finalStatus])).toEqual([
      ['c1', 'winner'],
      ['c2', 'runoff'],
      ['c3', 'runoff'],
      ['c4', 'lost']
    ]);
  });

  it('handles ties among winners when no tie at cutoff', () => {
    const state = {
      settings: { winnersCount: 2, quorumEnabled: false, minVotesType: 'none' },
      candidates,
      ballots: makeBallots({ c1: 8, c2: 8, c3: 3, c4: 0 }),
      statusOverrides: {}
    };
    const res = computeResultsData(state);
    expect(res.ranked.map((r) => [r.id, r.finalStatus])).toEqual([
      ['c1', 'winner'],
      ['c2', 'winner'],
      ['c3', 'lost'],
      ['c4', 'lost']
    ]);
  });

  it('marks all candidates no_quorum when quorum is not met', () => {
    const state = {
      settings: { winnersCount: 1, quorumEnabled: true, quorumMinAttendees: 20, minVotesType: 'none' },
      candidates,
      ballots: makeBallots({ c1: 10, c2: 5 }),
      statusOverrides: {}
    };
    const res = computeResultsData(state);
    expect(res.quorumMet).toBe(false);
    expect(res.ranked.every((r) => r.finalStatus === 'no_quorum')).toBe(true);
  });

  it('computes requiredMinVotes for fixed, pct_attendees, pct_eligible, and pct_valid', () => {
    const ballots = [
      ...makeBallots({ c1: 6, c2: 4 }),
      { id: 'b_blank', type: 'blank', candidateIds: [], boxId: 'box_1' },
      { id: 'b_inv', type: 'invalid', candidateIds: ['c2'], boxId: 'box_1' }
    ];
    // total=12, valid=10, eligible=20
    const base = { candidates: candidates.slice(0, 2), ballots, statusOverrides: {} };

    expect(computeResultsData({
      ...base,
      settings: { winnersCount: 1, minVotesType: 'fixed', minVotesValue: 7 }
    }).ranked.map((r) => r.finalStatus)).toEqual(['runoff', 'lost']);

    expect(computeResultsData({
      ...base,
      settings: { winnersCount: 1, minVotesType: 'pct_attendees', minVotesValue: 50 }
    }).requiredMinVotes).toBe(6);

    expect(computeResultsData({
      ...base,
      settings: { winnersCount: 1, eligibleVoters: 20, minVotesType: 'pct_eligible', minVotesValue: 50 }
    }).requiredMinVotes).toBe(10);

    expect(computeResultsData({
      ...base,
      settings: { winnersCount: 1, minVotesType: 'pct_valid', minVotesValue: 51 }
    }).requiredMinVotes).toBe(6);
  });

  it('golden regression: matches exact output for fixed multi-box dataset', () => {
    const goldenState = {
      settings: {
        eligibleVoters: 50,
        winnersCount: 2,
        quorumEnabled: true,
        quorumMinAttendees: 10,
        minVotesType: 'pct_valid',
        minVotesValue: 25
      },
      boxes: [
        { id: 'box_1', name: 'صندوق 1', capacity: 10 },
        { id: 'box_2', name: 'صندوق 2', capacity: 10 }
      ],
      candidates,
      ballots: [
        ...makeBallots({ c1: 4, c2: 3, c3: 2 }, 'box_1'),
        { id: 'b_blank_1', type: 'blank', candidateIds: [], boxId: 'box_1' },
        ...makeBallots({ c1: 3, c2: 2, c3: 3 }, 'box_2'),
        { id: 'b_inv_1', type: 'invalid', candidateIds: ['c1', 'c4'], boxId: 'box_2' }
      ],
      statusOverrides: {}
    };

    const res = computeResultsData(goldenState);
    expect(res).toMatchObject({
      totalBallots: 19,
      validBallots: 17,
      blankBallots: 1,
      invalidBallots: 1,
      eligible: 50,
      turnoutPct: '38.0',
      quorumEnabled: true,
      quorumMin: 10,
      quorumMet: true,
      requiredMinVotes: 5
    });
    expect(res.ranked.map((r) => ({
      id: r.id,
      votes: r.votes,
      invalidVotes: r.invalidVotes,
      pctValid: r.pctValid,
      finalStatus: r.finalStatus
    }))).toEqual([
      { id: 'c1', votes: 7, invalidVotes: 1, pctValid: '41.2', finalStatus: 'winner' },
      { id: 'c2', votes: 5, invalidVotes: 0, pctValid: '29.4', finalStatus: 'runoff' },
      { id: 'c3', votes: 5, invalidVotes: 0, pctValid: '29.4', finalStatus: 'runoff' },
      { id: 'c4', votes: 0, invalidVotes: 1, pctValid: '0.0', finalStatus: 'lost' }
    ]);

    const perBox = computePerBoxCandidateVotes(goldenState.boxes, goldenState.ballots, candidates);
    expect(perBox.box_1.totalBallots).toBe(10);
    expect(perBox.box_2.totalBallots).toBe(9);
    expect(perBox.box_2.invalidMap.c1).toBe(1);
    expect(perBox.box_2.invalidMap.c4).toBe(1);
  });
});

describe('escapeHtml', () => {
  it('escapes HTML special characters', () => {
    expect(escapeHtml('<script>"alert(\'x\')&</script>')).toBe(
      '&lt;script&gt;&quot;alert(&#39;x&#39;)&amp;&lt;/script&gt;'
    );
  });
});

describe('computeTaxonomyBreakdown', () => {
  const sampleRanked = [
    { id: 'c1', name: 'أحمد', votes: 120, invalidVotes: 2, finalStatus: 'winner', seatName: 'الرئيس', listName: 'قائمة أ', quotaName: 'عام' },
    { id: 'c2', name: 'سارة', votes: 95, invalidVotes: 1, finalStatus: 'winner', seatName: 'أمين الصندوق', listName: 'قائمة أ', quotaName: 'المرأة' },
    { id: 'c3', name: 'خالد', votes: 60, invalidVotes: 0, finalStatus: 'lost', seatName: 'عضوية', listName: 'قائمة ب', quotaName: 'الشباب' },
    { id: 'c4', name: 'منى', votes: 25, invalidVotes: 0, finalStatus: 'lost', seatName: 'عضوية', listName: 'قائمة ب', quotaName: 'المرأة' }
  ];

  it('returns empty breakdown when no taxonomy rules or candidate tags exist', () => {
    const empty = computeTaxonomyBreakdown({
      ranked: [
        { id: 'c1', name: 'أ', votes: 10, finalStatus: 'winner' },
        { id: 'c2', name: 'ب', votes: 5, finalStatus: 'lost' }
      ],
      validBallots: 15
    });
    expect(empty.hasAny).toBe(false);
    expect(empty.seats).toEqual([]);
    expect(empty.lists).toEqual([]);
    expect(empty.quotas).toEqual([]);
  });

  it('computes count and percent targets and min/max bounds across seats, lists, and quotas', () => {
    const breakdown = computeTaxonomyBreakdown({
      ranked: sampleRanked,
      validBallots: 300,
      seatRules: [
        { id: 's1', name: 'الرئيس', targetMode: 'count', targetValue: 1, min: 1, max: 1 },
        { id: 's2', name: 'عضوية', targetMode: 'count', targetValue: 2, min: 1, max: 2 }
      ],
      listRules: [
        { id: 'l1', name: 'قائمة أ', targetMode: 'percent', targetValue: 50, min: 40, max: null },
        { id: 'l2', name: 'قائمة ب', targetMode: 'percent', targetValue: 50, min: 10, max: 60 }
      ],
      quotaRules: [
        { id: 'q1', name: 'المرأة', targetMode: 'count', targetValue: 1, min: 1, max: 2 },
        { id: 'q2', name: 'الشباب', targetMode: 'count', targetValue: 1, min: 1, max: 1 }
      ]
    });

    expect(breakdown.hasAny).toBe(true);
    // Seats: الرئيس has 1 winner (meets target 1 & min/max), عضوية has 0 winners (below min 1)
    const president = breakdown.seats.find((s) => s.name === 'الرئيس');
    expect(president.winnersCount).toBe(1);
    expect(president.votes).toBe(120);
    expect(president.status).toBe('ok');

    const board = breakdown.seats.find((s) => s.name === 'عضوية');
    expect(board.winnersCount).toBe(0);
    expect(board.candidatesCount).toBe(2);
    expect(board.status).toBe('below_min');

    // Lists: قائمة أ has 2 winners out of 2 total winners (100% > min 40%)
    const listA = breakdown.lists.find((l) => l.name === 'قائمة أ');
    expect(listA.winnersCount).toBe(2);
    expect(listA.pctWinners).toBe('100.0');
    expect(listA.status).toBe('ok');

    // Quotas: المرأة has 1 winner (meets 1), الشباب has 0 winners (below min 1)
    const womenQuota = breakdown.quotas.find((q) => q.name === 'المرأة');
    expect(womenQuota.winnersCount).toBe(1);
    expect(womenQuota.status).toBe('ok');

    const youthQuota = breakdown.quotas.find((q) => q.name === 'الشباب');
    expect(youthQuota.winnersCount).toBe(0);
    expect(youthQuota.status).toBe('below_min');

    // Lists sorted by total votes descending and grouped candidates sorted by votes descending
    expect(breakdown.lists.map((l) => l.name)).toEqual(['قائمة أ', 'قائمة ب']);
    expect(womenQuota.candidates.map((c) => c.name)).toEqual(['سارة', 'منى']);
    expect(board.candidates.map((c) => c.name)).toEqual(['خالد', 'منى']);
  });

  it('marks above_max when winners exceed max bound', () => {
    const breakdown = computeTaxonomyBreakdown({
      ranked: sampleRanked,
      validBallots: 300,
      listRules: [
        { id: 'l1', name: 'قائمة أ', targetMode: 'count', targetValue: 1, min: null, max: 1 }
      ]
    });
    expect(breakdown.lists[0].winnersCount).toBe(2);
    expect(breakdown.lists[0].status).toBe('above_max');
  });

  it('applies manual taxonomyOverrides for status, winnersCount, and reason', () => {
    const breakdown = computeTaxonomyBreakdown({
      ranked: sampleRanked,
      validBallots: 300,
      quotaRules: [
        { id: 'q2', name: 'الشباب', targetMode: 'count', targetValue: 1, min: 1, max: 1 }
      ],
      taxonomyOverrides: {
        'quota:الشباب': {
          statusOverride: 'ok',
          winnersOverride: 1,
          reason: 'اعتماد فوز مرشح الشباب بقرار اللجنة'
        }
      }
    });
    const youth = breakdown.quotas[0];
    expect(youth.autoStatus).toBe('below_min');
    expect(youth.status).toBe('ok');
    expect(youth.winnersCount).toBe(1);
    expect(youth.overridden).toBe(true);
    expect(youth.overrideReason).toBe('اعتماد فوز مرشح الشباب بقرار اللجنة');
  });

  it('keeps settingsFingerprint identical when taxonomy rules are empty', async () => {
    const baseSettings = {
      title: 'انتخابات الجمعية',
      winnersCount: 2,
      ballotChoicesMode: 'exact',
      exactChoices: 2
    };
    const candidates = [{ id: 'c1', name: 'أحمد', number: '1' }];
    const fp1 = await computeSettingsFingerprint(baseSettings, candidates, {});
    const fp2 = await computeSettingsFingerprint(
      { ...baseSettings, seatRules: [], listRules: [], quotaRules: [] },
      candidates,
      {}
    );
    expect(fp1).toBe(fp2);

    const fp3 = await computeSettingsFingerprint(
      { ...baseSettings, seatRules: [{ id: 's1', name: 'الرئيس', targetMode: 'count', targetValue: 1, min: 1, max: 1 }] },
      candidates,
      {}
    );
    expect(fp3).not.toBe(fp1);
  });

  it('extracts farz-app-version meta and detects version updates cleanly', () => {
    expect(extractAppVersionFromHtml('<meta name="farz-app-version" content="abc123def456">')).toBe('abc123def456');
    expect(extractAppVersionFromHtml('<meta content="xyz789" name="farz-app-version" />')).toBe('xyz789');
    expect(extractAppVersionFromHtml('<html></html>')).toBe('');

    expect(isVersionDifferent('abc123', 'def456')).toBe(true);
    expect(isVersionDifferent('abc123', 'abc123')).toBe(false);
    expect(isVersionDifferent('dev', 'def456')).toBe(false);
    expect(isVersionDifferent('__FARZ_APP_VERSION__', 'def456')).toBe(false);
    expect(isVersionDifferent('abc123', '__FARZ_APP_VERSION__')).toBe(false);
  });
});
