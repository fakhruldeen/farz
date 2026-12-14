import { describe, it, expect } from 'vitest';
import {
  evaluateBallotValidity,
  computeResultsData,
  computePerBoxCandidateVotes,
  escapeHtml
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
