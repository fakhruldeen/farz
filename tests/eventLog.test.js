import { describe, it, expect } from 'vitest';
import {
  sha256Hex,
  getOrCreateDeviceId,
  generateEntityId,
  appendEvent,
  verifyEventChain,
  deriveBallotsFromEvents,
  buildExportPackage,
  buildExportSignaturePayload,
  verifyPayloadSignature
} from '../src/core/index.js';

describe('SHA-256 known-answer test', () => {
  it('produces the standard NIST SHA-256 digest for "abc"', async () => {
    const digest = await sha256Hex('abc');
    expect(digest).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
});

describe('deviceId and entity IDs', () => {
  it('generates and persists a UUID deviceId', () => {
    const store = new Map();
    const mockStorage = {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, v)
    };
    const id1 = getOrCreateDeviceId(mockStorage);
    const id2 = getOrCreateDeviceId(mockStorage);
    expect(id1).toMatch(/^[0-9a-f-]{36}$/i);
    expect(id2).toBe(id1);
  });

  it('prefixes entity IDs with deviceId', () => {
    const devId = '12345678-aaaa-bbbb-cccc-111122223333';
    const balId = generateEntityId('bal', devId);
    expect(balId.startsWith('bal_12345678_')).toBe(true);
  });
});

describe('append-only event log and tampering detection', () => {
  it('appends ballot and void events without deleting from log and derives totals', async () => {
    const events = [];
    const deviceId = 'dev-1';
    await appendEvent(events, {
      deviceId,
      boxId: 'box_1',
      type: 'BALLOT_ADD',
      payload: { ballotId: 'b1', ballotType: 'valid', candidateIds: ['c1'] }
    });
    await appendEvent(events, {
      deviceId,
      boxId: 'box_1',
      type: 'BALLOT_ADD',
      payload: { ballotId: 'b2', ballotType: 'blank', candidateIds: [] }
    });
    await appendEvent(events, {
      deviceId,
      boxId: 'box_1',
      type: 'BALLOT_VOID',
      payload: { targetBallotId: 'b2', reason: 'undo' }
    });

    expect(events).toHaveLength(3);
    const verification = await verifyEventChain(events);
    expect(verification.valid).toBe(true);

    const derived = deriveBallotsFromEvents(events);
    expect(derived.totalAdded).toBe(2);
    expect(derived.totalVoided).toBe(1);
    expect(derived.ballots.map((b) => b.id)).toEqual(['b1']);
  });

  it('detects 1-byte tampering in an event payload or hash', async () => {
    const events = [];
    await appendEvent(events, {
      deviceId: 'dev-1',
      boxId: 'box_1',
      type: 'BALLOT_ADD',
      payload: { ballotId: 'b1', ballotType: 'valid', candidateIds: ['c1'] }
    });
    await appendEvent(events, {
      deviceId: 'dev-1',
      boxId: 'box_1',
      type: 'BALLOT_ADD',
      payload: { ballotId: 'b2', ballotType: 'valid', candidateIds: ['c2'] }
    });

    const tampered = structuredClone(events);
    tampered[0].payload.candidateIds[0] = 'c2'; // edit 1 byte
    const res = await verifyEventChain(tampered);
    expect(res.valid).toBe(false);
    expect(res.brokenIndex).toBe(0);
  });
});

describe('ECDSA P-256 export signing', () => {
  it('signs export package and verifies signature, rejecting tampered package', async () => {
    const kp = await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['sign', 'verify']
    );
    const publicKeyJwk = await crypto.subtle.exportKey('jwk', kp.publicKey);
    const events = [];
    await appendEvent(events, {
      deviceId: 'dev-a',
      boxId: 'box_1',
      type: 'BALLOT_ADD',
      payload: { ballotId: 'b1', ballotType: 'valid', candidateIds: ['c1'] }
    });

    const pkg = await buildExportPackage({
      state: {
        settings: { title: 'Test' },
        boxes: [{ id: 'box_1', name: 'Box 1', capacity: 0 }],
        candidates: [{ id: 'c1', name: 'A', symbol: '1' }],
        ballots: [{ id: 'b1', type: 'valid', candidateIds: ['c1'], boxId: 'box_1' }],
        events
      },
      deviceId: 'dev-a',
      appVersion: 'test-hash',
      keyPair: { privateKey: kp.privateKey, publicKeyJwk }
    });

    expect(pkg.signature.status).toBe('signed');
    const payloadStr = buildExportSignaturePayload(pkg);
    expect(await verifyPayloadSignature(payloadStr, pkg.signature.value, pkg.signature.publicKeyJwk)).toBe(true);

    // Tamper with chainHead
    pkg.chainHead = 'f'.repeat(64);
    const tamperedStr = buildExportSignaturePayload(pkg);
    expect(await verifyPayloadSignature(tamperedStr, pkg.signature.value, pkg.signature.publicKeyJwk)).toBe(false);
  });

  it('marks package as unsigned when no keyPair is provided', async () => {
    const pkg = await buildExportPackage({
      state: { settings: {}, boxes: [], candidates: [], ballots: [], events: [] },
      deviceId: 'dev-b',
      appVersion: 'test-hash',
      keyPair: null
    });
    expect(pkg.signature.status).toBe('unsigned');
  });
});
