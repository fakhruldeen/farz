import { describe, it, expect } from 'vitest';
import { webcrypto } from 'node:crypto';
import {
  buildStationsTemplateCsv,
  parseStationsCsv,
  buildVotersTemplateCsv,
  parseVotersCsv,
  validateStationsAllocation,
  detectStationConflicts,
  generateUniqueArabicNames,
  normalizeArabicForSearch,
  validateUniqueStationSerials,
  addOrImportVoters,
  computeCheckingStats,
  isCheckingStateClean,
  buildCheckingPackage,
  verifyCheckingPackage,
  mergeStationAttendancePackages,
  buildCheckingAuditCsvRows
} from '../src/checking/core/index.js';
import { computeJwkThumbprint, getOrCreateDeviceId, hashPin, verifyPin } from '../src/core/crypto.js';
import { appendEvent } from '../src/core/eventLog.js';

async function makeNodeKeyPair() {
  const kp = await webcrypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify']
  );
  const publicKeyJwk = await webcrypto.subtle.exportKey('jwk', kp.publicKey);
  const deviceFingerprint = await computeJwkThumbprint(publicKeyJwk);
  return { privateKey: kp.privateKey, publicKeyJwk, deviceFingerprint };
}

describe('/checking core: PIN, CSV templates, stations & parent placement', () => {
  it('hashes and verifies admin PIN without storing plaintext', async () => {
    const rec = await hashPin('123456');
    expect(rec.hash).not.toBe('123456');
    expect(await verifyPin('123456', rec)).toBe(true);
    expect(await verifyPin('654321', rec)).toBe(false);
  });

  it('parses generated stations and voters CSV templates cleanly', () => {
    const stCsv = buildStationsTemplateCsv();
    const stations = parseStationsCsv(stCsv);
    expect(stations.length).toBe(3);
    expect(stations[0]).toMatchObject({ stationNumber: '1', allocationMode: 'percent', allocationValue: 50 });

    const vCsv = buildVotersTemplateCsv();
    const voters = parseVotersCsv(vCsv);
    expect(voters.length).toBe(3);
    expect(voters[1]).toMatchObject({ id_number: '10002', parent: '10001', qualified: 1 });
    expect(voters[2]).toMatchObject({ id_number: '10003', qualified: 0 });
  });

  it('rejects station allocations exceeding totalEligibleVoters or eligible > totalRegisteredInTables', () => {
    const res = validateStationsAllocation([
      { stationNumber: '1', name: 'لجنة 1', allocationMode: 'count', allocationValue: 60 },
      { stationNumber: '2', name: 'لجنة 2', allocationMode: 'count', allocationValue: 50 }
    ], 100, 120);
    expect(res.valid).toBe(false);
    expect(res.reason).toBe('allocated_gt_eligible');

    // Mixed percent + count exceeding totalEligibleVoters (50% of 100 = 50, + 60 = 110 > 100)
    const mixed = validateStationsAllocation([
      { stationNumber: '1', name: 'لجنة 1', allocationMode: 'percent', allocationValue: 50 },
      { stationNumber: '2', name: 'لجنة 2', allocationMode: 'count', allocationValue: 60 }
    ], 100, 120);
    expect(mixed.valid).toBe(false);
    expect(mixed.reason).toBe('allocated_gt_eligible');

    // Eligible > registered in tables
    const regFail = validateStationsAllocation([
      { stationNumber: '1', name: 'لجنة 1', allocationMode: 'free', allocationValue: 0 }
    ], 150, 120);
    expect(regFail.valid).toBe(false);
    expect(regFail.reason).toBe('eligible_gt_registered');
  });

  it('detects station conflicts on number/name mismatch', () => {
    const existing = [{ stationNumber: '1', name: 'اللجنة الأولى' }];
    const conflictNum = detectStationConflicts(existing, [{ stationNumber: '1', name: 'اسم مختلف' }]);
    expect(conflictNum.hasConflict).toBe(true);
    const conflictName = detectStationConflicts(existing, [{ stationNumber: '2', name: 'اللجنة الأولى' }]);
    expect(conflictName.hasConflict).toBe(true);
    const noConflict = detectStationConflicts(existing, [{ stationNumber: '2', name: 'اللجنة الثانية' }]);
    expect(noConflict.hasConflict).toBe(false);
  });

  it('assigns dependent (parent) to primary station when room allows, and falls back when full', () => {
    const stations = [
      { stationNumber: '1', name: 'لجنة 1', allocationMode: 'count', allocationValue: 2 },
      { stationNumber: '2', name: 'لجنة 2', allocationMode: 'free', allocationValue: 0 }
    ];
    const res1 = addOrImportVoters({
      existingVoters: [],
      incomingVoters: [
        { name: 'أحمد', id_number: '101', qualified: 1, station: '1', parent: '' },
        { name: 'منى (تابع)', id_number: '102', qualified: 1, station: '', parent: '101' },
        { name: 'سارة (تابع 2 - اللجنة 1 ممتلئة)', id_number: '103', qualified: 1, station: '', parent: '101' }
      ],
      stations,
      totalEligible: 10
    });
    expect(res1.ok).toBe(true);
    expect(res1.voters[0]).toMatchObject({ id: 1, station: '1', id_station: 1 });
    expect(res1.voters[1]).toMatchObject({ id: 2, station: '1', id_station: 2, parent: '101' });
    // Station 1 capacity is 2, so 3rd member falls back to station 2
    expect(res1.voters[2]).toMatchObject({ id: 3, station: '2', id_station: 1, parent: '101' });
    expect(res1.notices.length).toBe(1);

    // Duplicate id_number rejected
    const dup = addOrImportVoters({
      existingVoters: res1.voters,
      incomingVoters: [{ name: 'مكرر', id_number: '101', qualified: 1 }],
      stations,
      totalEligible: 10
    });
    expect(dup.ok).toBe(false);

    // Unregistered parent (not yet in existingVoters or earlier row) rejected
    const missingParent = addOrImportVoters({
      existingVoters: res1.voters,
      incomingVoters: [{ name: 'تابع بدون أساسي', id_number: '999', qualified: 1, parent: '88888' }],
      stations,
      totalEligible: 10
    });
    expect(missingParent.ok).toBe(false);
    expect(missingParent.error).toContain('غير مسجل');
  });

  it('computes station and voter statistics accurately', () => {
    const stats = computeCheckingStats({
      settings: { totalEligibleVoters: 100 },
      stations: [{ stationNumber: '1', name: 'لجنة 1', allocationMode: 'percent', allocationValue: 50 }],
      voters: [
        { id: 1, name: 'أ', id_number: '1', qualified: 1, station: '1', id_station: 1, parent: '' },
        { id: 2, name: 'ب', id_number: '2', qualified: 0, station: '1', id_station: 2, parent: '1' }
      ],
      attendance: { 1: { checkedInAt: '2026-12-15T10:00:00Z' } }
    });
    expect(stats.totalRegistered).toBe(2);
    expect(stats.totalQualified).toBe(1);
    expect(stats.totalUnqualified).toBe(1);
    expect(stats.totalDependents).toBe(1);
    expect(stats.totalCheckedIn).toBe(1);
    expect(stats.perStation[0].expectedVotes).toBe(50);
    expect(stats.perStation[0].remainingCapacity).toBe(48);
  });

  it('handles 20,000 voters across 40 stations with parent dependencies cleanly', () => {
    const stations = [];
    for (let s = 1; s <= 40; s++) {
      stations.push({
        stationNumber: String(s),
        name: `لجنة ${s}`,
        allocationMode: s === 40 ? 'free' : 'count',
        allocationValue: s === 40 ? 0 : 500
      });
    }
    const incoming = [];
    for (let i = 0; i < 20000; i++) {
      const parent = (i >= 5 && i % 7 === 0) ? String(10001 + (i - 5)) : '';
      incoming.push({
        name: `ناخب ${i + 1}`,
        id_number: String(10001 + i),
        qualified: i % 20 === 19 ? 0 : 1,
        station: parent ? '' : String((i % 40) + 1),
        parent
      });
    }
    const res = addOrImportVoters({
      existingVoters: [],
      incomingVoters: incoming,
      stations,
      totalEligible: 20000
    });
    expect(res.ok).toBe(true);
    expect(res.voters.length).toBe(20000);
    const stats = computeCheckingStats({
      settings: { totalEligibleVoters: 20000 },
      stations,
      voters: res.voters,
      attendance: {}
    });
    expect(stats.stationsCount).toBe(40);
    expect(stats.totalRegistered).toBe(20000);
    expect(stats.totalDependents).toBeGreaterThan(2500);
    expect(validateUniqueStationSerials(res.voters).valid).toBe(true);
  });

  it('normalizes Arabic hamzas, taa marbuta, and alef maksura for search', () => {
    expect(normalizeArabicForSearch('أحمد')).toBe(normalizeArabicForSearch('احمد'));
    const foadNorm = normalizeArabicForSearch('فواد');
    expect(normalizeArabicForSearch('فؤاد')).toBe(foadNorm);
    expect(normalizeArabicForSearch('فوءاد')).toBe(foadNorm);
    expect(normalizeArabicForSearch('فوآد')).toBe(foadNorm);
    expect(normalizeArabicForSearch('فوأد')).toBe(foadNorm);
    expect(normalizeArabicForSearch('فاطمة')).toBe(normalizeArabicForSearch('فاطمه'));
    expect(normalizeArabicForSearch('منى')).toBe(normalizeArabicForSearch('مني'));
  });

  it('rejects duplicate id_station within the same station while allowing across different stations', () => {
    expect(validateUniqueStationSerials([
      { station: '1', id_station: 1 },
      { station: '2', id_station: 1 }
    ]).valid).toBe(true);
    const dup = validateUniqueStationSerials([
      { station: '1', id_station: 1 },
      { station: '1', id_station: 1 }
    ]);
    expect(dup.valid).toBe(false);
  });

  it('ignores manual id and id_station values in imported CSV and assigns sequential serials', () => {
    const csv = [
      'المعرف التلقائي,الاسم بالكامل,رقم التعريف,أهلية التصويت,رقم اللجنة,الرقم داخل اللجنة,معرف العضو الأساسي (التابع له)',
      '999,أحمد علي,501,1,1,77,',
      '888,منى أحمد,502,1,1,77,501'
    ].join('\n');
    const parsed = parseVotersCsv(csv);
    const res = addOrImportVoters({
      existingVoters: [],
      incomingVoters: parsed,
      stations: [{ stationNumber: '1', name: 'لجنة 1', allocationMode: 'free', allocationValue: 0 }],
      totalEligible: 10
    });
    expect(res.ok).toBe(true);
    expect(res.voters[0]).toMatchObject({ id: 1, id_station: 1, id_number: '501' });
    expect(res.voters[1]).toMatchObject({ id: 2, id_station: 2, id_number: '502', parent: '501' });
  });

  it('keeps Farz and /checking device IDs isolated in the same browser storage', () => {
    const store = new Map();
    const mockStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v))
    };
    const farzId = getOrCreateDeviceId(mockStorage);
    const checkingId = getOrCreateDeviceId(mockStorage, 'farz_checking_device_id_v1');
    expect(farzId).not.toBe(checkingId);
    expect(store.get('farz_device_id_v1')).toBe(farzId);
    expect(store.get('farz_checking_device_id_v1')).toBe(checkingId);
  });

  it('generates 20,000 completely unique Arabic 4-part names with zero duplicates', () => {
    const names = generateUniqueArabicNames(20000);
    expect(names.length).toBe(20000);
    expect(new Set(names).size).toBe(20000);
  });

  it('detects clean vs populated checking state for demo buttons visibility', () => {
    expect(isCheckingStateClean({
      settings: { electionTitle: '', totalRegisteredInTables: 0, totalEligibleVoters: 0 },
      stations: [],
      voters: [],
      attendance: {},
      events: [{ type: 'SETUP_CHANGE' }]
    })).toBe(true);
    expect(isCheckingStateClean({ settings: { electionTitle: 'انتخابات 2026' } })).toBe(false);
    expect(isCheckingStateClean({ settings: { totalEligibleVoters: 20 } })).toBe(false);
    expect(isCheckingStateClean({ stations: [{ stationNumber: '1' }] })).toBe(false);
    expect(isCheckingStateClean({ voters: [{ id: 1, name: 'أحمد' }] })).toBe(false);
    expect(isCheckingStateClean({ attendance: { 101: { station: '1' } } })).toBe(false);
  });
});

describe('/checking security: deviceFingerprint, signed station packages, merge & audit CSV', () => {
  it('verifies signed station package, rejects tampering & untrusted fingerprints, and merges attendance', async () => {
    const kp1 = await makeNodeKeyPair();
    const kp2 = await makeNodeKeyPair();

    const events = [];
    await appendEvent(events, {
      deviceId: 'dev_1',
      boxId: '1',
      type: 'VOTER_CHECKIN',
      payload: { id: 1, name: 'أحمد', id_number: '101', station: '1', id_station: 1 }
    });

    const state = {
      settings: { electionTitle: 'انتخابات 2026', totalEligibleVoters: 50 },
      stations: [{ stationNumber: '1', name: 'لجنة 1', allocationMode: 'free', allocationValue: 0 }],
      voters: [{ id: 1, name: 'أحمد', id_number: '101', qualified: 1, station: '1', id_station: 1, parent: '' }],
      attendance: { 101: { id_number: '101', station: '1', checkedInAt: '2026-12-15T10:00:00Z' } },
      trustedDevices: [{ deviceId: 'dev_1', fingerprint: kp1.deviceFingerprint }],
      events
    };

    const pkg = await buildCheckingPackage({
      state,
      deviceId: 'dev_1',
      deviceFingerprint: kp1.deviceFingerprint,
      appVersion: 'test123',
      keyPair: kp1,
      stationNumber: '1'
    });

    // Valid trusted fingerprint passes
    const okRes = await verifyCheckingPackage(pkg, { trustedFingerprints: [kp1.deviceFingerprint] });
    expect(okRes.ok).toBe(true);

    // Untrusted fingerprint rejected unless explicitly allowed
    const untrustedRes = await verifyCheckingPackage(pkg, { trustedFingerprints: [kp2.deviceFingerprint] });
    expect(untrustedRes.ok).toBe(false);
    expect(untrustedRes.untrustedDevice).toBe(true);

    // Tampered voter name rejected
    const tampered = JSON.parse(JSON.stringify(pkg));
    tampered.voters[0].name = 'اسم مزور';
    const tamperedRes = await verifyCheckingPackage(tampered, { allowUntrustedDevice: true });
    expect(tamperedRes.ok).toBe(false);
    expect(tamperedRes.error).toContain('التوقيع الرقمي');

    // Merge attendance & audit CSV export
    const merged = await mergeStationAttendancePackages({
      currentState: { attendance: {}, events: [] },
      packages: [pkg]
    });
    expect(merged.mergedCheckIns).toBe(1);
    expect(merged.events.length).toBe(1);

    const csvRows = buildCheckingAuditCsvRows(merged.events);
    expect(csvRows.length).toBe(2);
    expect(csvRows[1][2]).toBe('VOTER_CHECKIN');
  });
});
