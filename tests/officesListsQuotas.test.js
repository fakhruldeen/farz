import { describe, it, expect } from 'vitest';
import {
  allocatePrSeats,
  applyQuotasAfterCount,
  computeMultiOfficeResults,
  computeResultsData,
  computeSettingsFingerprint,
  validateOfficesAndLists,
  appendEvent,
  buildExportPackage,
  mergeDevicePackages,
  computeJwkThumbprint,
  validateImportedPayload
} from '../src/core/index.js';

describe('PR Allocation Methods (Worked Hand-Computed Examples)', () => {
  /*
   * Example dataset: 3 lists, 5 seats
   *   List A = 100 votes
   *   List B = 80 votes
   *   List C = 30 votes
   *   Total  = 210 votes
   */
  const lists = [
    { id: 'L_A', nameAr: 'قائمة أ', votes: 100 },
    { id: 'L_B', nameAr: 'قائمة ب', votes: 80 },
    { id: 'L_C', nameAr: 'قائمة ج', votes: 30 }
  ];

  it('dhondt (دي هوندت) distributes 5 seats accurately', () => {
    /*
     * Divisors 1, 2, 3, ...:
     *   Seat 1: max(100/1=100, 80/1=80, 30/1=30) -> L_A (100) => A:1
     *   Seat 2: max(100/2=50,  80/1=80, 30/1=30) -> L_B (80)  => B:1
     *   Seat 3: max(100/2=50,  80/2=40, 30/1=30) -> L_A (50)  => A:2
     *   Seat 4: max(100/3=33.33, 80/2=40, 30/1=30) -> L_B (40) => B:2
     *   Seat 5: max(100/3=33.33, 80/3=26.67, 30/1=30) -> L_A (33.33) => A:3
     * Result: L_A=3, L_B=2, L_C=0
     */
    const res = allocatePrSeats(lists, 5, { prMethod: 'dhondt' });
    expect(res.hasTie).toBe(false);
    expect(res.allocations).toEqual({ L_A: 3, L_B: 2, L_C: 0 });
  });

  it('sainte_lague (سانت ليغو) distributes 5 seats accurately', () => {
    /*
     * Divisors 1, 3, 5, ...:
     *   Seat 1: max(100/1=100, 80/1=80, 30/1=30) -> L_A (100) => A:1
     *   Seat 2: max(100/3=33.33, 80/1=80, 30/1=30) -> L_B (80) => B:1
     *   Seat 3: max(100/3=33.33, 80/3=26.67, 30/1=30) -> L_A (33.33) => A:2
     *   Seat 4: max(100/5=20, 80/3=26.67, 30/1=30) -> L_C (30) => C:1
     *   Seat 5: max(100/5=20, 80/3=26.67, 30/3=10) -> L_B (26.67) => B:2
     * Result: L_A=2, L_B=2, L_C=1
     */
    const res = allocatePrSeats(lists, 5, { prMethod: 'sainte_lague' });
    expect(res.hasTie).toBe(false);
    expect(res.allocations).toEqual({ L_A: 2, L_B: 2, L_C: 1 });
  });

  it('hare_largest_remainder (هير - أكبر البواقي) distributes 5 seats accurately', () => {
    /*
     * Hare quota = 210 / 5 = 42
     *   L_A: 100 / 42 = 2 rem 16
     *   L_B:  80 / 42 = 1 rem 38
     *   L_C:  30 / 42 = 0 rem 30
     * Base seats = 2 + 1 + 0 = 3; 2 seats remain.
     * Remainders sorted: L_B (38), L_C (30), L_A (16) -> L_B +1, L_C +1
     * Result: L_A=2, L_B=2, L_C=1
     */
    const res = allocatePrSeats(lists, 5, { prMethod: 'hare_largest_remainder' });
    expect(res.hasTie).toBe(false);
    expect(res.quotaUsed).toBe(42);
    expect(res.allocations).toEqual({ L_A: 2, L_B: 2, L_C: 1 });
  });

  it('droop (دروب - أكبر البواقي) distributes 5 seats accurately', () => {
    /*
     * Droop quota = floor(210 / (5 + 1)) + 1 = floor(35) + 1 = 36
     *   L_A: 100 / 36 = 2 rem 28
     *   L_B:  80 / 36 = 2 rem 8
     *   L_C:  30 / 36 = 0 rem 30
     * Base seats = 2 + 2 + 0 = 4; 1 seat remains.
     * Largest remainder: L_C (30) -> L_C +1
     * Result: L_A=2, L_B=2, L_C=1
     */
    const res = allocatePrSeats(lists, 5, { prMethod: 'droop' });
    expect(res.hasTie).toBe(false);
    expect(res.quotaUsed).toBe(36);
    expect(res.allocations).toEqual({ L_A: 2, L_B: 2, L_C: 1 });
  });

  it('excludes lists below thresholdPercent before allocation', () => {
    // L_C has 30 / 210 = 14.28%; threshold 15% excludes L_C
    const res = allocatePrSeats(lists, 5, { prMethod: 'sainte_lague', thresholdPercent: 15 });
    expect(res.excludedIds).toEqual(['L_C']);
    expect(res.allocations.L_C).toBe(0);
    expect(res.allocations.L_A + res.allocations.L_B).toBe(5);
  });
});

describe('Offices, List Block, Ties & Committee Decisions, Quotas, Acclamation', () => {
  it('list_block assigns all seats to winning list in list order, and rejects multi-office candidate', () => {
    const val = validateOfficesAndLists({
      offices: [{ id: 'off1', nameAr: 'المجلس', seats: 2, voteMethod: 'list_block' }],
      lists: [{ id: 'l1', officeId: 'off1', nameAr: 'الأولى', candidateIds: ['c1', 'c2', 'c3'] }],
      candidates: [
        { id: 'c1', name: 'أ', officeIds: ['off1', 'off2'] },
        { id: 'c2', name: 'ب', officeId: 'off1' }
      ]
    });
    expect(val.valid).toBe(false);

    const state = {
      offices: [{ id: 'off1', nameAr: 'المجلس', seats: 2, voteMethod: 'list_block' }],
      lists: [
        { id: 'l1', officeId: 'off1', nameAr: 'القائمة الأولى', candidateIds: ['c1', 'c2', 'c3'] },
        { id: 'l2', officeId: 'off1', nameAr: 'القائمة الثانية', candidateIds: ['c4'] }
      ],
      candidates: [
        { id: 'c1', name: 'أ', officeId: 'off1' },
        { id: 'c2', name: 'ب', officeId: 'off1' },
        { id: 'c3', name: 'ج', officeId: 'off1' },
        { id: 'c4', name: 'د', officeId: 'off1' }
      ],
      ballots: [
        { id: 'b1', type: 'valid', officeId: 'off1', listIds: ['l1'] },
        { id: 'b2', type: 'valid', officeId: 'off1', listIds: ['l1'] },
        { id: 'b3', type: 'valid', officeId: 'off1', listIds: ['l2'] }
      ]
    };
    const res = computeMultiOfficeResults(state);
    expect(res.hasUnresolvedTies).toBe(false);
    const winners = res.offices[0].ranked.filter((c) => c.finalStatus === 'winner').map((c) => c.id);
    expect(winners).toEqual(['c1', 'c2']);
  });

  it('counts multiple offices independently and supports a single ballot spanning multiple offices', () => {
    const state = {
      offices: [
        { id: 'off_pres', nameAr: 'النقيب', seats: 1, voteMethod: 'individual' },
        { id: 'off_council', nameAr: 'أعضاء المجلس', seats: 1, voteMethod: 'individual' }
      ],
      candidates: [
        { id: 'p1', name: 'مرشح نقيب 1', officeId: 'off_pres' },
        { id: 'p2', name: 'مرشح نقيب 2', officeId: 'off_pres' },
        { id: 'm1', name: 'مرشح مجلس 1', officeId: 'off_council' },
        { id: 'm2', name: 'مرشح مجلس 2', officeId: 'off_council' }
      ],
      ballots: [
        // Unit ballot covering both offices
        {
          id: 'b_unit_1',
          type: 'valid',
          officeEntries: [
            { officeId: 'off_pres', ballotType: 'valid', candidateIds: ['p1'] },
            { officeId: 'off_council', ballotType: 'valid', candidateIds: ['m2'] }
          ]
        },
        {
          id: 'b_unit_2',
          type: 'valid',
          officeEntries: [
            { officeId: 'off_pres', ballotType: 'valid', candidateIds: ['p1'] },
            { officeId: 'off_council', ballotType: 'valid', candidateIds: ['m2'] }
          ]
        }
      ]
    };
    const res = computeMultiOfficeResults(state);
    expect(res.offices).toHaveLength(2);
    expect(res.offices[0].ranked.find((c) => c.finalStatus === 'winner')?.id).toBe('p1');
    expect(res.offices[1].ranked.find((c) => c.finalStatus === 'winner')?.id).toBe('m2');
  });

  it('tie blocks approval; valid TIE_DECISION unblocks; non-tied choice is ignored/rejected', () => {
    const baseState = {
      offices: [{ id: 'off1', nameAr: 'الأمين', seats: 1, voteMethod: 'list_block' }],
      lists: [
        { id: 'l1', officeId: 'off1', nameAr: 'قائمة 1', candidateIds: ['c1'] },
        { id: 'l2', officeId: 'off1', nameAr: 'قائمة 2', candidateIds: ['c2'] },
        { id: 'l3', officeId: 'off1', nameAr: 'قائمة 3', candidateIds: ['c3'] }
      ],
      candidates: [
        { id: 'c1', name: 'أ', officeId: 'off1' },
        { id: 'c2', name: 'ب', officeId: 'off1' },
        { id: 'c3', name: 'ج', officeId: 'off1' }
      ],
      ballots: [
        { id: 'b1', type: 'valid', officeId: 'off1', listIds: ['l1'] },
        { id: 'b2', type: 'valid', officeId: 'off1', listIds: ['l2'] }
      ]
    };

    const tiedRes = computeMultiOfficeResults(baseState);
    expect(tiedRes.hasUnresolvedTies).toBe(true);
    expect(tiedRes.offices[0].tieState.tiedIds).toEqual(['l1', 'l2']);

    // Decision for a non-tied list (l3) does NOT resolve the tie
    const invalidChoiceRes = computeMultiOfficeResults({
      ...baseState,
      tieDecisions: { off1: { chosenId: 'l3', chosenType: 'list', tiedIds: ['l1', 'l2'], reason: 'خطأ' } }
    });
    expect(invalidChoiceRes.hasUnresolvedTies).toBe(true);

    // Valid decision for l2 resolves tie
    const resolvedRes = computeMultiOfficeResults({
      ...baseState,
      tieDecisions: { off1: { chosenId: 'l2', chosenType: 'list', tiedIds: ['l1', 'l2'], reason: 'قرعة اللجنة' } }
    });
    expect(resolvedRes.hasUnresolvedTies).toBe(false);
    expect(resolvedRes.offices[0].listResults.find((l) => l.id === 'l2')?.seatsWon).toBe(1);
  });

  it('applies all 3 quota forms, distinguishes by_votes vs alternating, and warns on unmet quota', () => {
    const candidatesWithVotes = [
      { id: 'g1', name: 'سيدة 1', group: 'women', votes: 90 },
      { id: 'g2', name: 'سيدة 2', group: 'women', votes: 70 },
      { id: 'o1', name: 'عام 1', group: '', votes: 100 },
      { id: 'o2', name: 'عام 2', group: '', votes: 80 }
    ];
    // 3 seats, 1 reserved/resultMin for 'women', candidateMin 60% (50% actual -> unmet candidate quota warning)
    const byVotes = applyQuotasAfterCount({
      candidatesWithVotes,
      seats: 3,
      quotas: { groupTag: 'women', reservedSeats: 1, candidateMinimumPercent: 60, placementMode: 'by_votes' }
    });
    // by_votes: g1 (required), then top overall o1 (100), o2 (80)
    expect(byVotes.winnerIds).toEqual(['g1', 'o1', 'o2']);
    expect(byVotes.candidateQuotaMet).toBe(false);
    expect(byVotes.needsCommitteeReview).toBe(true);

    // alternating with pattern ['group', 'group', 'other'] picks g1, g2, o1 -> different winner set!
    const alternating = applyQuotasAfterCount({
      candidatesWithVotes,
      seats: 3,
      quotas: {
        groupTag: 'women',
        resultMinimumSeats: 1,
        placementMode: 'alternating',
        alternatingPattern: ['group', 'group', 'other']
      }
    });
    expect(alternating.winnerIds).toEqual(['g1', 'g2', 'o1']);
    expect(alternating.winnerIds).not.toEqual(byVotes.winnerIds);

    // Unmet result quota warns and marks needsCommitteeReview
    const unmet = applyQuotasAfterCount({
      candidatesWithVotes: [{ id: 'o1', name: 'عام', group: '', votes: 50 }],
      seats: 2,
      quotas: { groupTag: 'women', reservedSeats: 1, placementMode: 'by_votes' }
    });
    expect(unmet.resultQuotaMet).toBe(false);
    expect(unmet.needsCommitteeReview).toBe(true);
    expect(unmet.warnings.length).toBeGreaterThan(0);
  });

  it('declares office filled by acclamation when acclaimUnopposed is enabled and only 1 candidate exists', () => {
    const res = computeMultiOfficeResults({
      settings: { acclaimUnopposed: true },
      offices: [{ id: 'off1', nameAr: 'النقيب', seats: 1, voteMethod: 'individual', acclaimUnopposed: true }],
      candidates: [{ id: 'c1', name: 'المرشح الوحيد', officeId: 'off1' }],
      ballots: []
    });
    expect(res.offices[0].acclaimed).toBe(true);
    expect(res.offices[0].ranked[0].finalStatus).toBe('winner');
  });

  it('updates settingsFingerprint when any new office/list/quota/acclamation field changes', async () => {
    const base = {
      title: 'انتخابات',
      winnersCount: 1,
      offices: [{ id: 'o1', nameAr: 'منصب', seats: 2, voteMethod: 'list_pr', prMethod: 'dhondt', thresholdPercent: 5, quotas: { groupTag: 'w', reservedSeats: 1, placementMode: 'by_votes' } }],
      lists: [{ id: 'l1', officeId: 'o1', nameAr: 'قائمة 1', candidateIds: ['c1'] }],
      acclaimUnopposed: false
    };
    const cands = [{ id: 'c1', name: 'مرشح', officeId: 'o1', group: 'w' }];
    const fpBase = await computeSettingsFingerprint(base, cands);
    const fpPr = await computeSettingsFingerprint({ ...base, offices: [{ ...base.offices[0], prMethod: 'droop' }] }, cands);
    const fpThr = await computeSettingsFingerprint({ ...base, offices: [{ ...base.offices[0], thresholdPercent: 10 }] }, cands);
    const fpPlace = await computeSettingsFingerprint({ ...base, offices: [{ ...base.offices[0], quotas: { ...base.offices[0].quotas, placementMode: 'alternating' } }] }, cands);
    const fpAcclaim = await computeSettingsFingerprint({ ...base, acclaimUnopposed: true }, cands);
    expect(new Set([fpBase, fpPr, fpThr, fpPlace, fpAcclaim]).size).toBe(5);
  });

  it('supports multiple quota rules on the same office with general (عامة) fallback', () => {
    const candidatesWithVotes = [
      { id: 'w1', name: 'سيدة', group: 'سيدات', votes: 40 },
      { id: 'y1', name: 'شاب', group: 'شباب', votes: 30 },
      { id: 'g1', name: 'عام 1', group: '', votes: 100 },
      { id: 'g2', name: 'عام 2', group: '', votes: 90 }
    ];
    const quotas = [
      { groupTag: 'سيدات', reservedSeats: 1, resultMinimumSeats: 1, candidateMinimumPercent: 20 },
      { groupTag: 'شباب', reservedSeats: 1, resultMinimumSeats: 1, candidateMinimumPercent: 20 }
    ];
    const res = applyQuotasAfterCount({ candidatesWithVotes, seats: 3, quotas });
    expect(res.resultQuotaMet).toBe(true);
    expect(res.candidateQuotaMet).toBe(true);
    expect(res.winnerIds).toEqual(['w1', 'y1', 'g1']);

    // Unmet second quota warns and marks needsCommitteeReview
    const unmet = applyQuotasAfterCount({
      candidatesWithVotes: [
        { id: 'w1', name: 'سيدة', group: 'سيدات', votes: 40 },
        { id: 'g1', name: 'عام 1', group: '', votes: 100 }
      ],
      seats: 3,
      quotas
    });
    expect(unmet.resultQuotaMet).toBe(false);
    expect(unmet.needsCommitteeReview).toBe(true);
    expect(unmet.warnings.some((w) => w.includes('شباب'))).toBe(true);
  });
});

describe('Golden v3 Backward Compatibility & Multi-Device Merge with Offices/Lists/Ties', () => {
  it('GOLDEN: v3 single-office election produces identical results and fingerprint after offices/lists addition', async () => {
    const legacyState = {
      settings: {
        title: 'نقابة المهندسين',
        eligibleVoters: 100,
        winnersCount: 2,
        ballotChoicesMode: 'range',
        minChoices: 1,
        maxChoices: 2,
        quorumEnabled: true,
        quorumMinAttendees: 5,
        minVotesType: 'fixed',
        minVotesValue: 2,
        boxMode: 'single',
        deviceKeyRegistry: []
      },
      candidates: [
        { id: 'c1', name: 'أحمد', symbol: '1' },
        { id: 'c2', name: 'سارة', symbol: '2' },
        { id: 'c3', name: 'خالد', symbol: '3' }
      ],
      ballots: [
        { id: 'b1', type: 'valid', candidateIds: ['c1', 'c2'], boxId: 'box_1' },
        { id: 'b2', type: 'valid', candidateIds: ['c1', 'c2'], boxId: 'box_1' },
        { id: 'b3', type: 'valid', candidateIds: ['c1', 'c3'], boxId: 'box_1' },
        { id: 'b4', type: 'blank', candidateIds: [], boxId: 'box_1' },
        { id: 'b5', type: 'invalid', candidateIds: ['c3'], boxId: 'box_1' }
      ]
    };

    const res = computeResultsData(legacyState);
    expect(res.totalBallots).toBe(5);
    expect(res.validBallots).toBe(3);
    expect(res.blankBallots).toBe(1);
    expect(res.invalidBallots).toBe(1);
    expect(res.quorumMet).toBe(true);
    expect(res.ranked.map((r) => [r.id, r.votes, r.invalidVotes, r.finalStatus])).toEqual([
      ['c1', 3, 0, 'winner'],
      ['c2', 2, 0, 'winner'],
      ['c3', 1, 1, 'lost']
    ]);

    // Multi-office wrapper on single implicit election also matches
    const multi = computeMultiOfficeResults(legacyState);
    expect(multi.offices[0].ranked.map((r) => [r.id, r.votes, r.finalStatus])).toEqual([
      ['c1', 3, 'winner'],
      ['c2', 2, 'winner'],
      ['c3', 1, 'lost']
    ]);
  });

  it('merges two devices with offices, lists, and a TIE_DECISION giving same result as single-device', async () => {
    const kp1 = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
    const pub1 = await crypto.subtle.exportKey('jwk', kp1.publicKey);
    const thumb1 = await computeJwkThumbprint(pub1);

    const kp2 = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
    const pub2 = await crypto.subtle.exportKey('jwk', kp2.publicKey);
    const thumb2 = await computeJwkThumbprint(pub2);

    const registry = [
      { deviceId: 'dev_1', thumbprint: thumb1, publicKeyJwk: pub1 },
      { deviceId: 'dev_2', thumbprint: thumb2, publicKeyJwk: pub2 }
    ];
    const offices = [{ id: 'off_1', nameAr: 'المجلس', seats: 1, voteMethod: 'list_block' }];
    const lists = [
      { id: 'l1', officeId: 'off_1', nameAr: 'الأولى', candidateIds: ['c1'] },
      { id: 'l2', officeId: 'off_1', nameAr: 'الثانية', candidateIds: ['c2'] }
    ];
    const candidates = [
      { id: 'c1', name: 'مرشح 1', officeId: 'off_1' },
      { id: 'c2', name: 'مرشح 2', officeId: 'off_1' }
    ];
    const settings = { title: 'انتخابات مدمجة', winnersCount: 1, offices, lists, deviceKeyRegistry: registry };

    const ev1 = [];
    await appendEvent(ev1, {
      deviceId: 'dev_1',
      boxId: 'box_1',
      type: 'BALLOT_ADD',
      payload: { ballotId: 'b1', ballotType: 'valid', candidateIds: [], listIds: ['l1'], officeId: 'off_1' }
    });
    const pkg1 = await buildExportPackage({
      state: { settings, offices, lists, boxes: [{ id: 'box_1', name: 'صندوق 1' }], candidates, ballots: [{ id: 'b1', type: 'valid', candidateIds: [], listIds: ['l1'], officeId: 'off_1', boxId: 'box_1' }], events: ev1 },
      deviceId: 'dev_1',
      appVersion: 'v3-test',
      keyPair: { privateKey: kp1.privateKey, publicKeyJwk: pub1 }
    });

    const ev2 = [];
    await appendEvent(ev2, {
      deviceId: 'dev_2',
      boxId: 'box_2',
      type: 'BALLOT_ADD',
      payload: { ballotId: 'b2', ballotType: 'valid', candidateIds: [], listIds: ['l2'], officeId: 'off_1' }
    });
    await appendEvent(ev2, {
      deviceId: 'dev_2',
      boxId: 'box_2',
      type: 'TIE_DECISION',
      payload: { officeId: 'off_1', chosenId: 'l2', chosenType: 'list', tiedIds: ['l1', 'l2'], reason: 'قرار اللجنة بالقرعة' }
    });
    const pkg2 = await buildExportPackage({
      state: { settings, offices, lists, boxes: [{ id: 'box_2', name: 'صندوق 2' }], candidates, ballots: [{ id: 'b2', type: 'valid', candidateIds: [], listIds: ['l2'], officeId: 'off_1', boxId: 'box_2' }], events: ev2 },
      deviceId: 'dev_2',
      appVersion: 'v3-test',
      keyPair: { privateKey: kp2.privateKey, publicKeyJwk: pub2 }
    });

    expect(validateImportedPayload(pkg1).valid).toBe(true);
    const merged = await mergeDevicePackages([pkg1, pkg2], { deviceKeyRegistry: registry });
    expect(merged.ok).toBe(true);
    expect(merged.multiOfficeResults.hasUnresolvedTies).toBe(false);
    expect(merged.multiOfficeResults.offices[0].listResults.find((l) => l.id === 'l2')?.seatsWon).toBe(1);
  });

  it('SEC-1/SEC-2/BL-2/BL-3: enforces list quorum & seat quotas, rejects loose tieDecisions and invalid office/list IDs', async () => {
    // BL-3: List voting respects quorumEnabled & quorumMinAttendees
    const noQuorumListState = {
      settings: { quorumEnabled: true, quorumMinAttendees: 5 },
      offices: [{ id: 'off_l', nameAr: 'قوائم', seats: 2, voteMethod: 'list_block', quotas: [{ groupTag: 'سيدات', reservedSeats: 1 }] }],
      lists: [{ id: 'l1', officeId: 'off_l', nameAr: 'قائمة 1', candidateIds: ['c1', 'c2'] }],
      candidates: [
        { id: 'c1', name: 'أ', officeId: 'off_l' },
        { id: 'c2', name: 'ب', officeId: 'off_l' }
      ],
      ballots: [{ id: 'b1', type: 'valid', officeId: 'off_l', listIds: ['l1'] }]
    };
    const noQuorumRes = computeMultiOfficeResults(noQuorumListState);
    expect(noQuorumRes.offices[0].quorumMet).toBe(false);
    expect(noQuorumRes.offices[0].listResults[0].status).toBe('no_quorum');
    expect(noQuorumRes.offices[0].listResults[0].seatsWon).toBe(0);
    expect(noQuorumRes.offices[0].ranked.every((c) => c.finalStatus === 'no_quorum')).toBe(true);

    // BL-3: List voting checks reservedSeats / resultMinimumSeats on elected list candidates
    const listQuotaState = {
      ...noQuorumListState,
      settings: { quorumEnabled: false },
      ballots: [{ id: 'b1', type: 'valid', officeId: 'off_l', listIds: ['l1'] }]
    };
    const listQuotaRes = computeMultiOfficeResults(listQuotaState);
    expect(listQuotaRes.hasUnmetQuotas).toBe(true);
    expect(listQuotaRes.offices[0].quotaState.resultQuotaMet).toBe(false);

    // BL-2: Individual office quota does not override no_quorum
    const indNoQuorum = computeMultiOfficeResults({
      settings: { quorumEnabled: true, quorumMinAttendees: 10 },
      offices: [{ id: 'off_i', nameAr: 'فردي', seats: 1, voteMethod: 'individual', quotas: [{ groupTag: 'سيدات', reservedSeats: 1 }] }],
      candidates: [{ id: 'c1', name: 'مرشحة', officeId: 'off_i', group: 'سيدات' }],
      ballots: [{ id: 'b1', type: 'valid', officeId: 'off_i', candidateIds: ['c1'] }]
    });
    expect(indNoQuorum.offices[0].ranked[0].finalStatus).toBe('no_quorum');

    // SEC-1: validateImportedPayload rejects unsafe office/list IDs
    const badImport = validateImportedPayload({
      schemaVersion: 3,
      appVersion: 'v3',
      deviceId: 'dev_1',
      exportedAt: new Date().toISOString(),
      settings: { title: 'اختبار', winnersCount: 1 },
      offices: [{ id: 'bad<script>', nameAr: 'منصب', seats: 1 }],
      candidates: [],
      boxes: [{ id: 'box_1', name: 'صندوق 1' }],
      ballots: [],
      events: []
    });
    expect(badImport.valid).toBe(false);

    // SEC-2: mergeDevicePackages rejects loose tieDecisions that do not match TIE_DECISION events
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
    const pub = await crypto.subtle.exportKey('jwk', kp.publicKey);
    const thumb = await computeJwkThumbprint(pub);
    const registry = [{ deviceId: 'dev_1', thumbprint: thumb, publicKeyJwk: pub }];
    const offices = [{ id: 'off_1', nameAr: 'المجلس', seats: 1, voteMethod: 'list_block' }];
    const lists = [
      { id: 'l1', officeId: 'off_1', nameAr: 'الأولى', candidateIds: ['c1'] },
      { id: 'l2', officeId: 'off_1', nameAr: 'الثانية', candidateIds: ['c2'] }
    ];
    const candidates = [
      { id: 'c1', name: 'أ', officeId: 'off_1' },
      { id: 'c2', name: 'ب', officeId: 'off_1' }
    ];
    const settings = { title: 'تزوير تعادل', winnersCount: 1, offices, lists, deviceKeyRegistry: registry };
    const ev = [];
    await appendEvent(ev, {
      deviceId: 'dev_1',
      boxId: 'box_1',
      type: 'BALLOT_ADD',
      payload: { ballotId: 'b1', ballotType: 'valid', candidateIds: [], listIds: ['l1'], officeId: 'off_1' }
    });
    const forgedPkg = await buildExportPackage({
      state: {
        settings,
        offices,
        lists,
        boxes: [{ id: 'box_1', name: 'صندوق 1' }],
        candidates,
        ballots: [{ id: 'b1', type: 'valid', candidateIds: [], listIds: ['l1'], officeId: 'off_1', boxId: 'box_1' }],
        tieDecisions: { off_1: { chosenId: 'l2', chosenType: 'list', tiedIds: ['l1', 'l2'], reason: 'حقن غير مسجل' } },
        events: ev
      },
      deviceId: 'dev_1',
      appVersion: 'v3-test',
      keyPair: { privateKey: kp.privateKey, publicKeyJwk: pub }
    });
    const mergeForged = await mergeDevicePackages([forgedPkg], { deviceKeyRegistry: registry });
    expect(mergeForged.ok).toBe(false);
    expect(mergeForged.errors.some((e) => e.includes('tieDecisions'))).toBe(true);
  });

  it('preserves TIE_DECISION winner when quotas apply on an individual office, and warns on PR list candidate shortfall', () => {
    // 1) Tie + Quota on individual office: c3 and c4 tie for the 3rd seat (1 vote each);
    //    Committee picks c4 (منى) via TIE_DECISION -> c4 MUST win, not c3 (خالد)!
    const tieWithQuotaState = {
      settings: { quorumEnabled: false },
      offices: [{
        id: 'off_m',
        nameAr: 'عضوية المجلس',
        seats: 3,
        voteMethod: 'individual',
        quotas: [
          { groupTag: 'سيدات', reservedSeats: 1, resultMinimumSeats: 1, candidateMinimumPercent: 0 },
          { groupTag: 'شباب', reservedSeats: 1, resultMinimumSeats: 1, candidateMinimumPercent: 0 }
        ]
      }],
      candidates: [
        { id: 'c1', name: 'أحمد', officeId: 'off_m', group: 'شباب' },
        { id: 'c2', name: 'سارة', officeId: 'off_m', group: 'سيدات' },
        { id: 'c3', name: 'خالد', officeId: 'off_m', group: '' },
        { id: 'c4', name: 'منى', officeId: 'off_m', group: '' }
      ],
      ballots: [
        { id: 'b1', type: 'valid', officeId: 'off_m', candidateIds: ['c1', 'c2'] },
        { id: 'b2', type: 'valid', officeId: 'off_m', candidateIds: ['c1', 'c2'] },
        { id: 'b3', type: 'valid', officeId: 'off_m', candidateIds: ['c3'] },
        { id: 'b4', type: 'valid', officeId: 'off_m', candidateIds: ['c4'] }
      ],
      tieDecisions: {
        off_m: { chosenId: 'c4', chosenType: 'candidate', tiedIds: ['c3', 'c4'], reason: 'القرعة الرسمية' }
      }
    };
    const tieQuotaRes = computeMultiOfficeResults(tieWithQuotaState);
    expect(tieQuotaRes.hasUnresolvedTies).toBe(false);
    const winners = tieQuotaRes.offices[0].ranked.filter((c) => c.finalStatus === 'winner').map((c) => c.id);
    expect(winners).toContain('c1');
    expect(winners).toContain('c2');
    expect(winners).toContain('c4');
    expect(winners).not.toContain('c3');

    // 2) PR list wins 3 seats but only has 2 candidates -> shortfall warning + needsCommitteeReview
    const prShortfallState = {
      settings: { quorumEnabled: false },
      offices: [{ id: 'off_pr', nameAr: 'التمثيل النسبي', seats: 4, voteMethod: 'list_pr', prMethod: 'dhondt' }],
      lists: [
        { id: 'la', officeId: '', nameAr: 'قائمة الأمل', candidateIds: ['p1', 'p2'] },
        { id: 'lb', officeId: '', nameAr: 'قائمة المستقبل', candidateIds: ['p3', 'p4'] }
      ],
      candidates: [
        { id: 'p1', name: 'طارق', officeId: 'off_pr' },
        { id: 'p2', name: 'ندى', officeId: 'off_pr' },
        { id: 'p3', name: 'عمر', officeId: 'off_pr' },
        { id: 'p4', name: 'ريم', officeId: 'off_pr' }
      ],
      ballots: [
        { id: 'b1', type: 'valid', officeId: 'off_pr', listIds: ['la'] },
        { id: 'b2', type: 'valid', officeId: 'off_pr', listIds: ['la'] },
        { id: 'b3', type: 'valid', officeId: 'off_pr', listIds: ['lb'] }
      ]
    };
    const prRes = computeMultiOfficeResults(prShortfallState);
    expect(prRes.offices[0].listResults.find((l) => l.id === 'la')?.seatsWon).toBe(3);
    expect(prRes.offices[0].quotaState.needsCommitteeReview).toBe(true);
    expect(prRes.offices[0].quotaState.warnings.some((w) => w.includes('أقل من ذلك'))).toBe(true);
  });
});
