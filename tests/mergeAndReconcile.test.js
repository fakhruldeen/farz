import { describe, it, expect } from 'vitest';
import {
  appendEvent,
  buildExportPackage,
  mergeDevicePackages,
  validateImportedPayload,
  evaluateReconciliation,
  computeJwkThumbprint,
  computeBoxCloseReceipt
} from '../src/core/index.js';

async function registryFor(pkgs) {
  const list = [];
  for (const p of pkgs) {
    if (p?.signature?.publicKeyJwk) {
      list.push({
        deviceId: p.deviceId,
        thumbprint: await computeJwkThumbprint(p.signature.publicKeyJwk),
        publicKeyJwk: p.signature.publicKeyJwk
      });
    }
  }
  return list;
}

async function makeKeyPairEntry(deviceId) {
  const kp = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign', 'verify']
  );
  const publicKeyJwk = await crypto.subtle.exportKey('jwk', kp.publicKey);
  const thumbprint = await computeJwkThumbprint(publicKeyJwk);
  return {
    keyPair: { privateKey: kp.privateKey, publicKeyJwk },
    regEntry: { deviceId, thumbprint, publicKeyJwk }
  };
}

async function makeSignedDevicePkg({ deviceId, boxId, boxName, votesByCand, settingsOverride = {}, keyPair = null }) {
  const kp = keyPair || await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign', 'verify']
  );
  const publicKeyJwk = kp.publicKeyJwk || await crypto.subtle.exportKey('jwk', kp.publicKey);
  const thumbprint = await computeJwkThumbprint(publicKeyJwk);
  const settings = {
    title: 'انتخابات تجريبية',
    winnersCount: 1,
    ballotChoicesMode: 'range',
    minChoices: 1,
    maxChoices: 1,
    quorumEnabled: false,
    minVotesType: 'none',
    minVotesValue: 0,
    deviceKeyRegistry: [{ deviceId, thumbprint, publicKeyJwk }],
    ...settingsOverride
  };
  const candidates = [
    { id: 'c1', name: 'أحمد', symbol: '1' },
    { id: 'c2', name: 'سارة', symbol: '2' }
  ];
  const boxes = [{ id: boxId, name: boxName, capacity: 0 }];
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
    state: { settings, boxes, candidates, ballots, events },
    deviceId,
    appVersion: 'v2-test',
    keyPair: { privateKey: kp.privateKey, publicKeyJwk }
  });
}

describe('mergeDevicePackages', () => {
  it('merges disjoint boxes from two signed devices and computes combined results', async () => {
    const d1 = await makeKeyPairEntry('dev1');
    const d2 = await makeKeyPairEntry('dev2');
    const registry = [d1.regEntry, d2.regEntry];
    const pkg1 = await makeSignedDevicePkg({
      deviceId: 'dev1',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 5, c2: 2 },
      keyPair: d1.keyPair,
      settingsOverride: { deviceKeyRegistry: registry }
    });
    const pkg2 = await makeSignedDevicePkg({
      deviceId: 'dev2',
      boxId: 'box_2',
      boxName: 'صندوق 2',
      votesByCand: { c1: 1, c2: 6 },
      keyPair: d2.keyPair,
      settingsOverride: { deviceKeyRegistry: registry }
    });

    const res = await mergeDevicePackages([pkg1, pkg2], { deviceKeyRegistry: registry });
    expect(res.ok).toBe(true);
    expect(res.errors).toEqual([]);
    expect(res.mergedState.boxes).toHaveLength(2);
    expect(res.mergedState.ballots).toHaveLength(14);
    expect(res.results.ranked.map((r) => [r.id, r.votes, r.finalStatus])).toEqual([
      ['c2', 8, 'winner'],
      ['c1', 6, 'lost']
    ]);
  });

  it('rejects duplicate boxId across files without picking a winner', async () => {
    const d1 = await makeKeyPairEntry('dev1');
    const d2 = await makeKeyPairEntry('dev2');
    const registry = [d1.regEntry, d2.regEntry];
    const pkg1 = await makeSignedDevicePkg({
      deviceId: 'dev1',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 5 },
      keyPair: d1.keyPair,
      settingsOverride: { deviceKeyRegistry: registry }
    });
    const pkg2 = await makeSignedDevicePkg({
      deviceId: 'dev2',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c2: 4 },
      keyPair: d2.keyPair,
      settingsOverride: { deviceKeyRegistry: registry }
    });

    const res = await mergeDevicePackages([pkg1, pkg2], { deviceKeyRegistry: registry });
    expect(res.ok).toBe(false);
    expect(res.results).toBeUndefined();
    expect(res.errors.some((e) => e.includes('تعارض صناديق'))).toBe(true);
  });

  it('rejects settingsFingerprint mismatch across files', async () => {
    const d1 = await makeKeyPairEntry('dev1');
    const d2 = await makeKeyPairEntry('dev2');
    const registry = [d1.regEntry, d2.regEntry];
    const pkg1 = await makeSignedDevicePkg({
      deviceId: 'dev1',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 3 },
      keyPair: d1.keyPair,
      settingsOverride: { deviceKeyRegistry: registry }
    });
    const pkg2 = await makeSignedDevicePkg({
      deviceId: 'dev2',
      boxId: 'box_2',
      boxName: 'صندوق 2',
      votesByCand: { c2: 3 },
      keyPair: d2.keyPair,
      settingsOverride: { winnersCount: 2, deviceKeyRegistry: registry }
    });

    const res = await mergeDevicePackages([pkg1, pkg2], { deviceKeyRegistry: registry });
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.includes('settingsFingerprint'))).toBe(true);
  });

  it('rejects a package with a bad signature', async () => {
    const pkg1 = await makeSignedDevicePkg({
      deviceId: 'dev1',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 3 }
    });
    const reg = await registryFor([pkg1]);
    pkg1.signature.value = 'AAAA' + pkg1.signature.value.slice(4);

    const res = await mergeDevicePackages([pkg1], { deviceKeyRegistry: reg });
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.includes('التوقيع الرقمي'))).toBe(true);
  });

  it('rejects invalid schema and unsafe IDs', async () => {
    const bad = {
      schemaVersion: 2,
      deviceId: 'dev1',
      boxIds: ['box_1'],
      settingsFingerprint: '0'.repeat(64),
      chainHead: '0'.repeat(64),
      settings: { winnersCount: 0 },
      candidates: [{ id: "x');alert(1);//", name: 'Bad' }],
      boxes: [{ id: 'box_1', name: 'B1' }],
      ballots: [{ id: 'b1', type: 'valid', candidateIds: ['unknown_cand'], boxId: 'box_1' }],
      events: []
    };
    const val = validateImportedPayload(bad);
    expect(val.valid).toBe(false);
    expect(val.errors.length).toBeGreaterThanOrEqual(3);

    const mergeRes = await mergeDevicePackages([bad]);
    expect(mergeRes.ok).toBe(false);
  });

  it('requires confirmation to replace an earlier export from the same deviceId, then uses the newer one', async () => {
    const sharedKp = await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['sign', 'verify']
    );
    const sharedPub = await crypto.subtle.exportKey('jwk', sharedKp.publicKey);
    const keyPair = { privateKey: sharedKp.privateKey, publicKeyJwk: sharedPub };

    const older = await makeSignedDevicePkg({
      deviceId: 'dev1',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 2 },
      keyPair
    });
    await new Promise((r) => setTimeout(r, 10));
    const newer = await makeSignedDevicePkg({
      deviceId: 'dev1',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 5, c2: 1 },
      keyPair
    });

    const reg = await registryFor([newer]);
    const unconfirmed = await mergeDevicePackages([older, newer], { deviceKeyRegistry: reg });
    expect(unconfirmed.ok).toBe(false);
    expect(unconfirmed.needsConfirmation).toBe(true);

    const confirmed = await mergeDevicePackages([older, newer], { allowSameDeviceReplace: true, deviceKeyRegistry: reg });
    expect(confirmed.ok).toBe(true);
    expect(confirmed.mergedState.ballots).toHaveLength(6);
    expect(confirmed.warnings.some((w) => w.includes('استبدال'))).toBe(true);
  });

  it('surfaces a warning and keyRotated flag when a package contains a KEY_ROTATED event', async () => {
    const pkg = await makeSignedDevicePkg({
      deviceId: 'dev_rot',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 3 }
    });
    // Append a KEY_ROTATED event and re-sign with a new keypair
    const kp2 = await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['sign', 'verify']
    );
    const pub2 = await crypto.subtle.exportKey('jwk', kp2.publicKey);
    const thumb2 = await computeJwkThumbprint(pub2);
    const rotatedRegistry = [{ deviceId: 'dev_rot', thumbprint: thumb2, publicKeyJwk: pub2 }];
    pkg.settings.deviceKeyRegistry = rotatedRegistry;
    await appendEvent(pkg.events, {
      deviceId: 'dev_rot',
      boxId: null,
      type: 'KEY_ROTATED',
      payload: { previousThumbprint: 'old', newThumbprint: thumb2, reason: 'indexeddb_key_lost' }
    });
    const { buildExportPackage } = await import('../src/core/index.js');
    const resigned = await buildExportPackage({
      state: {
        settings: pkg.settings,
        boxes: pkg.boxes,
        candidates: pkg.candidates,
        ballots: pkg.ballots,
        events: pkg.events
      },
      deviceId: 'dev_rot',
      appVersion: 'v2-test',
      keyPair: { privateKey: kp2.privateKey, publicKeyJwk: pub2 }
    });

    const res = await mergeDevicePackages([resigned], { deviceKeyRegistry: rotatedRegistry });
    expect(res.ok).toBe(true);
    expect(res.sources[0].keyRotated).toBe(true);
    expect(res.warnings.some((w) => w.includes('KEY_ROTATED'))).toBe(true);
  });
});

describe('evaluateReconciliation', () => {
  const boxes = [{ id: 'box_1', name: 'صندوق 1' }];
  const ballots = [
    { id: 'b1', boxId: 'box_1' },
    { id: 'b2', boxId: 'box_1' }
  ];

  it('blocks when physical count is missing', () => {
    const res = evaluateReconciliation(boxes, ballots, {});
    expect(res.allClear).toBe(false);
    expect(res.boxes[0].status).toBe('missing');
  });

  it('clears when physical count matches recorded ballots', () => {
    const res = evaluateReconciliation(boxes, ballots, {
      box_1: { physicalCount: 2, overrideReason: '' }
    });
    expect(res.allClear).toBe(true);
    expect(res.boxes[0].status).toBe('matched');
  });

  it('blocks mismatch without reason and clears with typed override reason', () => {
    const blocked = evaluateReconciliation(boxes, ballots, {
      box_1: { physicalCount: 3, overrideReason: '' }
    });
    expect(blocked.allClear).toBe(false);
    expect(blocked.boxes[0].status).toBe('mismatch_blocked');

    const overridden = evaluateReconciliation(boxes, ballots, {
      box_1: { physicalCount: 3, overrideReason: 'ورقة تالفة مستبعدة قبل الفرز' }
    });
    expect(overridden.allClear).toBe(true);
    expect(overridden.boxes[0].status).toBe('mismatch_overridden');
  });
});

describe('Item 1 (M3b): strict registry binding at merge', () => {
  it('rejects coordinator registry with an extra device not in package registry', async () => {
    const d1 = await makeKeyPairEntry('dev1');
    const dExtra = await makeKeyPairEntry('dev_extra');
    const pkg1 = await makeSignedDevicePkg({
      deviceId: 'dev1',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 3 },
      keyPair: d1.keyPair,
      settingsOverride: { deviceKeyRegistry: [d1.regEntry] }
    });
    const res = await mergeDevicePackages([pkg1], { deviceKeyRegistry: [d1.regEntry, dExtra.regEntry] });
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.includes('dev_extra'))).toBe(true);
  });

  it('rejects coordinator registry missing a device present in package registry', async () => {
    const d1 = await makeKeyPairEntry('dev1');
    const d2 = await makeKeyPairEntry('dev2');
    const pkg1 = await makeSignedDevicePkg({
      deviceId: 'dev1',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 3 },
      keyPair: d1.keyPair,
      settingsOverride: { deviceKeyRegistry: [d1.regEntry, d2.regEntry] }
    });
    const res = await mergeDevicePackages([pkg1], { deviceKeyRegistry: [d1.regEntry] });
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.includes('dev2'))).toBe(true);
  });

  it('accepts matching canonical registry regardless of order', async () => {
    const d1 = await makeKeyPairEntry('dev1');
    const d2 = await makeKeyPairEntry('dev2');
    const pkg1 = await makeSignedDevicePkg({
      deviceId: 'dev1',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 3 },
      keyPair: d1.keyPair,
      settingsOverride: { deviceKeyRegistry: [d2.regEntry, d1.regEntry] }
    });
    const res = await mergeDevicePackages([pkg1], { deviceKeyRegistry: [d1.regEntry, d2.regEntry] });
    expect(res.ok).toBe(true);
  });

  it('rejects a package whose embedded registry was edited (breaks settingsFingerprint)', async () => {
    const d1 = await makeKeyPairEntry('dev1');
    const dExtra = await makeKeyPairEntry('dev_tampered');
    const pkg1 = await makeSignedDevicePkg({
      deviceId: 'dev1',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 3 },
      keyPair: d1.keyPair,
      settingsOverride: { deviceKeyRegistry: [d1.regEntry] }
    });
    pkg1.settings.deviceKeyRegistry = [d1.regEntry, dExtra.regEntry];
    const res = await mergeDevicePackages([pkg1], { deviceKeyRegistry: [d1.regEntry, dExtra.regEntry] });
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.includes('بصمة الإعدادات'))).toBe(true);
  });
});

describe('Item 2 (H3): box close receipts at merge', () => {
  it('accepts merge when entered box close receipt matches computed receipt', async () => {
    const d1 = await makeKeyPairEntry('dev1');
    const pkg1 = await makeSignedDevicePkg({
      deviceId: 'dev1',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 4 },
      keyPair: d1.keyPair,
      settingsOverride: { deviceKeyRegistry: [d1.regEntry] }
    });
    const receipt = await computeBoxCloseReceipt({ chainHead: pkg1.chainHead, eventCount: pkg1.events.length });
    const res = await mergeDevicePackages([pkg1], {
      deviceKeyRegistry: [d1.regEntry],
      expectedBoxReceipts: {
        box_1: { checksum: receipt.checksum, eventCount: receipt.eventCount }
      }
    });
    expect(res.ok).toBe(true);
  });

  it('blocks merge when entered checksum is wrong', async () => {
    const d1 = await makeKeyPairEntry('dev1');
    const pkg1 = await makeSignedDevicePkg({
      deviceId: 'dev1',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 4 },
      keyPair: d1.keyPair,
      settingsOverride: { deviceKeyRegistry: [d1.regEntry] }
    });
    const res = await mergeDevicePackages([pkg1], {
      deviceKeyRegistry: [d1.regEntry],
      expectedBoxReceipts: {
        box_1: { checksum: 'DEADBEEF', eventCount: pkg1.events.length }
      }
    });
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.includes('box_1'))).toBe(true);
  });

  it('blocks merge when entered eventCount is wrong', async () => {
    const d1 = await makeKeyPairEntry('dev1');
    const pkg1 = await makeSignedDevicePkg({
      deviceId: 'dev1',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 4 },
      keyPair: d1.keyPair,
      settingsOverride: { deviceKeyRegistry: [d1.regEntry] }
    });
    const receipt = await computeBoxCloseReceipt({ chainHead: pkg1.chainHead, eventCount: pkg1.events.length });
    const res = await mergeDevicePackages([pkg1], {
      deviceKeyRegistry: [d1.regEntry],
      expectedBoxReceipts: {
        box_1: { checksum: receipt.checksum, eventCount: pkg1.events.length + 1 }
      }
    });
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.includes('box_1'))).toBe(true);
  });

  it('does not block when expectedBoxReceipts is omitted or empty for a box', async () => {
    const d1 = await makeKeyPairEntry('dev1');
    const pkg1 = await makeSignedDevicePkg({
      deviceId: 'dev1',
      boxId: 'box_1',
      boxName: 'صندوق 1',
      votesByCand: { c1: 4 },
      keyPair: d1.keyPair,
      settingsOverride: { deviceKeyRegistry: [d1.regEntry] }
    });
    const res = await mergeDevicePackages([pkg1], {
      deviceKeyRegistry: [d1.regEntry],
      expectedBoxReceipts: {}
    });
    expect(res.ok).toBe(true);
  });
});
