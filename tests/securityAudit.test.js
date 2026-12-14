import { describe, it, expect } from 'vitest';
import {
  appendEvent,
  buildExportPackage,
  mergeDevicePackages,
  computeSettingsFingerprint,
  evaluateReconciliation,
  EXPORT_SCHEMA_VERSION
} from '../src/core/index.js';
import * as core from '../src/core/index.js';

async function makeKeyPair() {
  const kp = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign', 'verify']
  );
  const publicKeyJwk = await crypto.subtle.exportKey('jwk', kp.publicKey);
  return { privateKey: kp.privateKey, publicKeyJwk };
}

async function makeTestPkg({
  deviceId = 'dev1',
  boxId = 'box_1',
  boxName = 'صندوق 1',
  votesByCand = { c1: 3, c2: 1 },
  keyPair = null,
  registry = [],
  reconciliation = {},
  extraBoxes = []
}) {
  const settings = {
    title: 'انتخابات اختبار الأمان',
    winnersCount: 1,
    ballotChoicesMode: 'range',
    minChoices: 1,
    maxChoices: 1,
    quorumEnabled: false,
    minVotesType: 'none',
    minVotesValue: 0,
    deviceKeyRegistry: registry
  };
  const candidates = [
    { id: 'c1', name: 'أحمد', symbol: '1' },
    { id: 'c2', name: 'سارة', symbol: '2' }
  ];
  const boxes = [{ id: boxId, name: boxName, capacity: 0 }, ...extraBoxes];
  const events = [];
  const ballots = [];
  let n = 1;
  for (const [cid, count] of Object.entries(votesByCand)) {
    for (let i = 0; i < count; i++) {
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
  return buildExportPackage({
    state: { settings, boxes, candidates, ballots, events, reconciliation },
    deviceId,
    appVersion: 'sec-test',
    keyPair
  });
}

describe('Security Audit A1-A4 & Fixes 1-4', () => {
  it('A1 / Fix 2: rejects unsigned export packages by default', async () => {
    const unsignedPkg = await makeTestPkg({
      deviceId: 'dev_rogue',
      boxId: 'box_9',
      boxName: 'صندوق 9',
      votesByCand: { c1: 10 },
      keyPair: null
    });
    expect(unsignedPkg.signature.status).toBe('unsigned');

    const res = await mergeDevicePackages([unsignedPkg]);
    expect(res.ok).toBe(false);
    expect(res.mergedState).toBeUndefined();
  });

  it('Fix 2: accepts unsigned export only with explicit coordinator override reason', async () => {
    const unsignedPkg = await makeTestPkg({
      deviceId: 'dev_unsigned',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 4 },
      keyPair: null
    });

    const res = await mergeDevicePackages([unsignedPkg], {
      unsignedOverrides: {
        dev_unsigned: { reason: 'تعطل WebCrypto على الجهاز القديم وتمت مطابقة الورق' }
      }
    });
    expect(res.ok).toBe(true);
    expect(res.mergedState.ballots).toHaveLength(4);
  });

  it('A2 / Fix 1: rejects package signed with an unregistered key', async () => {
    const trustedKp = await makeKeyPair();
    const attackerKp = await makeKeyPair();
    expect(typeof core.computeJwkThumbprint).toBe('function');
    const trustedThumb = await core.computeJwkThumbprint(trustedKp.publicKeyJwk);
    const registry = [{ deviceId: 'dev1', thumbprint: trustedThumb, publicKeyJwk: trustedKp.publicKeyJwk }];

    const forgedPkg = await makeTestPkg({
      deviceId: 'dev_attacker',
      boxId: 'box_9',
      boxName: 'صندوق 9',
      votesByCand: { c2: 7 },
      keyPair: attackerKp,
      registry
    });

    const res = await mergeDevicePackages([forgedPkg], { deviceKeyRegistry: registry });
    expect(res.ok).toBe(false);
  });

  it('A2 / Fix 1: rejects registered deviceId signed with a different key', async () => {
    const trustedKp = await makeKeyPair();
    const otherKp = await makeKeyPair();
    const trustedThumb = await core.computeJwkThumbprint(trustedKp.publicKeyJwk);
    const registry = [{ deviceId: 'dev1', thumbprint: trustedThumb, publicKeyJwk: trustedKp.publicKeyJwk }];

    const spoofedPkg = await makeTestPkg({
      deviceId: 'dev1',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 5 },
      keyPair: otherKp,
      registry
    });

    const res = await mergeDevicePackages([spoofedPkg], { deviceKeyRegistry: registry });
    expect(res.ok).toBe(false);
  });

  it('Fix 1: accepts package signed with a registered key matching deviceId', async () => {
    const kp1 = await makeKeyPair();
    const thumb1 = await core.computeJwkThumbprint(kp1.publicKeyJwk);
    const registry = [{ deviceId: 'dev1', thumbprint: thumb1, publicKeyJwk: kp1.publicKeyJwk }];

    const pkg1 = await makeTestPkg({
      deviceId: 'dev1',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 5, c2: 2 },
      keyPair: kp1,
      registry
    });

    const res = await mergeDevicePackages([pkg1], { deviceKeyRegistry: registry });
    expect(res.ok).toBe(true);
    expect(res.mergedState.ballots).toHaveLength(7);
  });

  it('Fix 1: bumps EXPORT_SCHEMA_VERSION to 3 and includes registry in settingsFingerprint', async () => {
    expect(EXPORT_SCHEMA_VERSION).toBe(3);
    const kp1 = await makeKeyPair();
    const thumb1 = await core.computeJwkThumbprint(kp1.publicKeyJwk);
    const baseSettings = { title: 'تست', winnersCount: 1, deviceKeyRegistry: [] };
    const withRegSettings = {
      title: 'تست',
      winnersCount: 1,
      deviceKeyRegistry: [{ deviceId: 'dev1', thumbprint: thumb1, publicKeyJwk: kp1.publicKeyJwk }]
    };
    const cands = [{ id: 'c1', name: 'أحمد', symbol: '1' }];

    const fp1 = await computeSettingsFingerprint(baseSettings, cands);
    const fp2 = await computeSettingsFingerprint(withRegSettings, cands);
    expect(fp1).not.toBe(fp2);
  });

  it('A3 / Fix 3: rejects package with BALLOT_ADD event on a box outside pkg.boxIds', async () => {
    const kp2 = await makeKeyPair();
    const thumb2 = await core.computeJwkThumbprint(kp2.publicKeyJwk);
    const registry = [{ deviceId: 'dev2', thumbprint: thumb2, publicKeyJwk: kp2.publicKeyJwk }];

    const pkg = await makeTestPkg({
      deviceId: 'dev2',
      boxId: 'box_2',
      boxName: 'صندوق 2',
      votesByCand: { c1: 2 },
      keyPair: kp2,
      registry,
      extraBoxes: [{ id: 'box_1', name: 'صندوق 1', capacity: 0 }]
    });

    // Inject a BALLOT_ADD event targeting box_1 while restricting pkg.boxIds to ['box_2']
    await appendEvent(pkg.events, {
      deviceId: 'dev2',
      boxId: 'box_1',
      type: 'BALLOT_ADD',
      payload: { ballotId: 'bal_sneaky_1', ballotType: 'valid', candidateIds: ['c2'] }
    });
    pkg.boxIds = ['box_2'];
    pkg.chainHead = pkg.events[pkg.events.length - 1].hash;
    // Re-sign the tampered package with dev2's valid key
    const { buildExportSignaturePayload, signPayload } = core;
    pkg.signature.value = await signPayload(buildExportSignaturePayload(pkg), kp2.privateKey);

    const res = await mergeDevicePackages([pkg], { deviceKeyRegistry: registry });
    expect(res.ok).toBe(false);
  });

  it('A4 / Fix 4: ignores device-supplied reconciliation so mergedState does not produce allClear', async () => {
    const kp1 = await makeKeyPair();
    const thumb1 = await core.computeJwkThumbprint(kp1.publicKeyJwk);
    const registry = [{ deviceId: 'dev1', thumbprint: thumb1, publicKeyJwk: kp1.publicKeyJwk }];

    const pkg = await makeTestPkg({
      deviceId: 'dev1',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 5 },
      keyPair: kp1,
      registry,
      reconciliation: {
        box_1: { physicalCount: 5, overrideReason: '' }
      }
    });

    const res = await mergeDevicePackages([pkg], { deviceKeyRegistry: registry });
    expect(res.ok).toBe(true);
    expect(res.mergedState.reconciliation).toEqual({});

    const rec = evaluateReconciliation(
      res.mergedState.boxes,
      res.mergedState.ballots,
      res.mergedState.reconciliation
    );
    expect(rec.allClear).toBe(false);
    expect(rec.boxes[0].status).toBe('missing');
  });

  it('Fix 2: rejects schemaVersion 2 packages without override, accepts with explicit override', async () => {
    const kp1 = await makeKeyPair();
    const pkg = await makeTestPkg({
      deviceId: 'dev_old',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 3 },
      keyPair: kp1
    });
    pkg.schemaVersion = 2;
    pkg.settingsFingerprint = await computeSettingsFingerprint(pkg.settings, pkg.candidates, { includeRegistry: false });
    const { buildExportSignaturePayload, signPayload } = core;
    pkg.signature.value = await signPayload(buildExportSignaturePayload(pkg), kp1.privateKey);

    const rejected = await mergeDevicePackages([pkg]);
    expect(rejected.ok).toBe(false);

    const accepted = await mergeDevicePackages([pkg], {
      schemaV2Override: { reason: 'استيراد ملف من نسخة سابقة v2 بعد مطابقة الورق' }
    });
    expect(accepted.ok).toBe(true);
    expect(accepted.mergedState.ballots).toHaveLength(3);
  });
});
