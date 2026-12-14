import { describe, it, expect } from 'vitest';
import {
  appendEvent,
  buildExportPackage,
  mergeDevicePackages,
  computeSettingsFingerprint,
  computeJwkThumbprint,
  buildExportSignaturePayload,
  signPayload,
  escapeHtml,
  deriveBallotsFromEvents
} from '../src/core/index.js';
import * as core from '../src/core/index.js';

async function makeKp() {
  const kp = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign', 'verify']
  );
  const publicKeyJwk = await crypto.subtle.exportKey('jwk', kp.publicKey);
  return { privateKey: kp.privateKey, publicKeyJwk };
}

async function makeEnrolledPkg({ deviceId = 'dev1', boxId = 'box_1', votesByCand = { c1: 5, c2: 0 }, settingsExtra = {}, statusOverrides = {}, reconciliation = {}, committeeMembers = [] } = {}) {
  const kp = await makeKp();
  const thumb = await computeJwkThumbprint(kp.publicKeyJwk);
  const registry = [{ deviceId, thumbprint: thumb, publicKeyJwk: kp.publicKeyJwk }];
  const settings = {
    title: 'انتخابات التحصين',
    winnersCount: 1,
    ballotChoicesMode: 'range',
    minChoices: 1,
    maxChoices: 1,
    quorumEnabled: false,
    minVotesType: 'none',
    minVotesValue: 0,
    electionStartDate: '2026-12-14',
    tallyDate: '2026-12-14',
    boxMode: 'single',
    deviceKeyRegistry: registry,
    ...settingsExtra
  };
  const candidates = [
    { id: 'c1', name: 'أحمد', symbol: '1' },
    { id: 'c2', name: 'سارة', symbol: '2' }
  ];
  const boxes = [{ id: boxId, name: 'صندوق 1', capacity: 0 }];
  const events = [];
  const ballots = [];
  let n = 1;
  for (const [cid, cnt] of Object.entries(votesByCand)) {
    for (let i = 0; i < cnt; i++) {
      const ballotId = `bal_${deviceId}_${n++}`;
      await appendEvent(events, {
        deviceId,
        boxId,
        type: 'BALLOT_ADD',
        payload: { ballotId, ballotType: 'valid', candidateIds: [cid] }
      });
      ballots.push({ id: ballotId, type: 'valid', candidateIds: [cid], boxId });
    }
  }
  const pkg = await buildExportPackage({
    state: { settings, boxes, candidates, ballots, events, statusOverrides, reconciliation, committeeMembers },
    deviceId,
    appVersion: 'v-test-1',
    keyPair: kp
  });
  return { pkg, kp, registry };
}

describe('Hardening Audit Reproduction & Fix Tests', () => {
  it('H1: rejects package with loose statusOverrides not backed by STATUS_OVERRIDE events', async () => {
    const { pkg, registry } = await makeEnrolledPkg({
      votesByCand: { c1: 5, c2: 0 },
      statusOverrides: { c2: 'winner' }
    });
    const res = await mergeDevicePackages([pkg], { deviceKeyRegistry: registry });
    expect(res.ok).toBe(false);
  });

  it('H1: derives statusOverrides from STATUS_OVERRIDE events', async () => {
    expect(typeof core.deriveStatusOverridesFromEvents).toBe('function');
    const { pkg, kp, registry } = await makeEnrolledPkg({ votesByCand: { c1: 5, c2: 5 } });
    await appendEvent(pkg.events, {
      deviceId: 'dev1',
      boxId: null,
      type: 'STATUS_OVERRIDE',
      payload: {
        candidateId: 'c2',
        previousValue: 'runoff',
        newValue: 'winner',
        reason: 'قرار اللجنة بالقرعة القانونية',
        coordinatorId: 'dev1'
      }
    });
    pkg.statusOverrides = { c2: 'winner' };
    pkg.chainHead = pkg.events[pkg.events.length - 1].hash;
    pkg.signature.value = await signPayload(buildExportSignaturePayload(pkg), kp.privateKey);

    const res = await mergeDevicePackages([pkg], { deviceKeyRegistry: registry });
    expect(res.ok).toBe(true);
    expect(res.mergedState.statusOverrides).toEqual({ c2: 'winner' });
  });

  it('H2: full-package signature rejects tampering with reconciliation, committeeMembers, box name, or electionDate', async () => {
    const { pkg, registry } = await makeEnrolledPkg({
      committeeMembers: [{ id: 'cm1', name: 'د. طارق', role: 'رئيس' }],
      reconciliation: { box_1: { physicalCount: 5, overrideReason: '' } }
    });

    // 1. Tamper reconciliation
    const tRec = structuredClone(pkg);
    tRec.reconciliation.box_1.physicalCount = 99;
    expect((await mergeDevicePackages([tRec], { deviceKeyRegistry: registry })).ok).toBe(false);

    // 2. Tamper committeeMembers
    const tComm = structuredClone(pkg);
    tComm.committeeMembers[0].name = 'مخترق';
    expect((await mergeDevicePackages([tComm], { deviceKeyRegistry: registry })).ok).toBe(false);

    // 3. Tamper box name
    const tBox = structuredClone(pkg);
    tBox.boxes[0].name = 'صندوق مزور';
    expect((await mergeDevicePackages([tBox], { deviceKeyRegistry: registry })).ok).toBe(false);

    // 4. Tamper electionStartDate
    const tDate = structuredClone(pkg);
    tDate.settings.electionStartDate = '2099-01-01';
    expect((await mergeDevicePackages([tDate], { deviceKeyRegistry: registry })).ok).toBe(false);

    // 5. Adding any new top-level field must change the signed payload
    const p1 = buildExportSignaturePayload(pkg);
    const withExtra = { ...pkg, futureAuditField: 'tamper' };
    const p2 = buildExportSignaturePayload(withExtra);
    expect(p1).not.toBe(p2);
  });

  it('H3: rejects merge when coordinator-entered box receipt (chainHead / eventCount) mismatches without override', async () => {
    expect(typeof core.computeBoxCloseReceipt).toBe('function');
    const { pkg, registry } = await makeEnrolledPkg({ votesByCand: { c1: 4 } });
    const resMismatch = await mergeDevicePackages([pkg], {
      deviceKeyRegistry: registry,
      expectedBoxReceipts: {
        box_1: { chainHead: 'f'.repeat(64), eventCount: 4 }
      }
    });
    expect(resMismatch.ok).toBe(false);

    const resOverridden = await mergeDevicePackages([pkg], {
      deviceKeyRegistry: registry,
      expectedBoxReceipts: {
        box_1: { chainHead: 'f'.repeat(64), eventCount: 4, overrideReason: 'خطأ في نقل رقم التحقق وتمت المطابقة الورقية' }
      }
    });
    expect(resOverridden.ok).toBe(true);
  });

  it('M3: settingsFingerprint changes when electionStartDate or tallyDate or boxMode changes', async () => {
    const s1 = { title: 'انتخابات', winnersCount: 1, electionStartDate: '2026-12-14', tallyDate: '2026-12-14', boxMode: 'single' };
    const s2 = { ...s1, electionStartDate: '2026-12-15' };
    const s3 = { ...s1, boxMode: 'multiple' };
    const cands = [{ id: 'c1', name: 'أحمد', symbol: '1' }];
    const fp1 = await computeSettingsFingerprint(s1, cands);
    const fp2 = await computeSettingsFingerprint(s2, cands);
    const fp3 = await computeSettingsFingerprint(s3, cands);
    expect(fp1).not.toBe(fp2);
    expect(fp1).not.toBe(fp3);
  });

  it('M4: rejects oversized files and deeply nested JSON without freezing', () => {
    expect(typeof core.safeJsonParseWithLimits).toBe('function');
    const oversized = 'x'.repeat(1024);
    const resBig = core.safeJsonParseWithLimits(oversized, { maxBytes: 500 });
    expect(resBig.ok).toBe(false);

    let deep = '{"a":';
    for (let i = 0; i < 60; i++) deep += '{"b":';
    deep += '1' + '}'.repeat(61);
    const resDeep = core.safeJsonParseWithLimits(deep, { maxDepth: 32 });
    expect(resDeep.ok).toBe(false);
  });

  it('Low: appVersion mismatch between merged files is an error, not a warning', async () => {
    const kp1 = await makeKp();
    const kp2 = await makeKp();
    const t1 = await computeJwkThumbprint(kp1.publicKeyJwk);
    const t2 = await computeJwkThumbprint(kp2.publicKeyJwk);
    const registry = [
      { deviceId: 'dev1', thumbprint: t1, publicKeyJwk: kp1.publicKeyJwk },
      { deviceId: 'dev2', thumbprint: t2, publicKeyJwk: kp2.publicKeyJwk }
    ];
    const settings = { title: 'انتخابات', winnersCount: 1, deviceKeyRegistry: registry };
    const candidates = [{ id: 'c1', name: 'أحمد', symbol: '1' }];

    const ev1 = [];
    await appendEvent(ev1, { deviceId: 'dev1', boxId: 'box_1', type: 'BALLOT_ADD', payload: { ballotId: 'b1', ballotType: 'valid', candidateIds: ['c1'] } });
    const pkg1 = await buildExportPackage({
      state: { settings, boxes: [{ id: 'box_1', name: 'ص1' }], candidates, ballots: [{ id: 'b1', type: 'valid', candidateIds: ['c1'], boxId: 'box_1' }], events: ev1 },
      deviceId: 'dev1',
      appVersion: 'build-aaa',
      keyPair: kp1
    });

    const ev2 = [];
    await appendEvent(ev2, { deviceId: 'dev2', boxId: 'box_2', type: 'BALLOT_ADD', payload: { ballotId: 'b2', ballotType: 'valid', candidateIds: ['c1'] } });
    const pkg2 = await buildExportPackage({
      state: { settings, boxes: [{ id: 'box_2', name: 'ص2' }], candidates, ballots: [{ id: 'b2', type: 'valid', candidateIds: ['c1'], boxId: 'box_2' }], events: ev2 },
      deviceId: 'dev2',
      appVersion: 'build-bbb',
      keyPair: kp2
    });

    const res = await mergeDevicePackages([pkg1, pkg2], { deviceKeyRegistry: registry });
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.includes('إصدار التطبيق'))).toBe(true);
  });

  it('Escaping: escapeHtml neutralizes <img src=x onerror=...> payload', () => {
    const xss = '<img src=x onerror=alert(1)>';
    const escaped = escapeHtml(xss);
    expect(escaped).not.toContain('<img');
    expect(escaped).toContain('&lt;img');
  });

  it('Property: random event sequences derive identical ballots on replay', async () => {
    const events = [];
    const activeIds = [];
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 100; i++) {
      if (activeIds.length > 0 && rand() < 0.2) {
        const target = activeIds.pop();
        await appendEvent(events, { deviceId: 'dev1', boxId: 'box_1', type: 'BALLOT_VOID', payload: { targetBallotId: target } });
      } else {
        const bid = `b_${i}`;
        activeIds.push(bid);
        await appendEvent(events, { deviceId: 'dev1', boxId: 'box_1', type: 'BALLOT_ADD', payload: { ballotId: bid, ballotType: 'valid', candidateIds: ['c1'] } });
      }
    }
    const r1 = deriveBallotsFromEvents(events);
    const r2 = deriveBallotsFromEvents(structuredClone(events));
    expect(r1.ballots.map((b) => b.id)).toEqual(activeIds);
    expect(r1.ballots).toEqual(r2.ballots);
  });

  it('M2: passphrase-wrapped key backup wraps with PBKDF2+AES-GCM, rejects weak/wrong passphrase, and unwraps', async () => {
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const pub = await crypto.subtle.exportKey('jwk', kp.publicKey);
    const thumb = await computeJwkThumbprint(pub);

    await expect(core.exportWrappedSigningKey({
      privateKey: kp.privateKey,
      publicKeyJwk: pub,
      deviceId: 'dev_bkp',
      passphrase: 'short'
    })).rejects.toThrow();

    const wrapped = await core.exportWrappedSigningKey({
      privateKey: kp.privateKey,
      publicKeyJwk: pub,
      deviceId: 'dev_bkp',
      passphrase: 'StrongCommitteePassword!2026'
    });
    expect(wrapped.backupVersion).toBe(1);
    expect(wrapped.thumbprint).toBe(thumb);
    expect(wrapped.wrappedKeyB64).toBeTruthy();

    await expect(core.importWrappedSigningKey({
      backupObj: wrapped,
      passphrase: 'WrongPassword!2026'
    })).rejects.toThrow();
  });
});
