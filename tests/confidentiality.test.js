import { describe, it, expect } from 'vitest';
import { webcrypto } from 'node:crypto';
import * as core from '../src/core/index.js';

if (!globalThis.crypto) {
  globalThis.crypto = webcrypto;
}

describe('Confidentiality & App Lock (C2, C3)', () => {
  it('C2: encrypts v3 export with PBKDF2+AES-GCM, hides all names in raw file, decrypts round-trip, and rejects wrong passphrase or tamper', async () => {
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
    const pub = await crypto.subtle.exportKey('jwk', kp.publicKey);
    const thumb = await core.computeJwkThumbprint(pub);
    const registry = [{ deviceId: 'dev_c2', thumbprint: thumb, publicKeyJwk: pub }];
    const settings = { title: 'انتخابات سرية', winnersCount: 1, deviceKeyRegistry: registry };
    const candidates = [{ id: 'c1', name: 'المرشح السري الأول', symbol: '1' }];
    const committeeMembers = [{ id: 'cm1', name: 'المستشار حسام الدين', role: 'رئيس اللجنة' }];
    const observers = [{ id: 'obs1', name: 'المراقبة نادية كمال', role: 'مراقب' }];

    const events = [];
    await core.appendEvent(events, {
      deviceId: 'dev_c2',
      boxId: 'box_1',
      type: 'BALLOT_ADD',
      payload: { ballotId: 'b1', ballotType: 'valid', candidateIds: ['c1'] }
    });

    const pkg = await core.buildExportPackage({
      state: {
        settings,
        boxes: [{ id: 'box_1', name: 'صندوق 1' }],
        candidates,
        committeeMembers,
        observers,
        ballots: [{ id: 'b1', type: 'valid', candidateIds: ['c1'], boxId: 'box_1' }],
        events
      },
      deviceId: 'dev_c2',
      appVersion: 'v3-c2-test',
      keyPair: { privateKey: kp.privateKey, publicKeyJwk: pub }
    });

    // Enforce minimum 12-char passphrase
    await expect(core.encryptExportPackage({ pkg, passphrase: 'short123456' })).rejects.toThrow();

    const passphrase = 'CommitteeSecretPassphrase!2026';
    const container = await core.encryptExportPackage({ pkg, passphrase });
    expect(core.isEncryptedExportContainer(container)).toBe(true);
    expect(container.format).toBe('farz-encrypted-export');
    expect(container.version).toBe(1);
    expect(container.kdf.iterations).toBe(250000);

    // Raw encrypted file must NOT contain candidate, committee, or observer names in plain text
    const rawFile = JSON.stringify(container);
    expect(rawFile).not.toContain('المرشح السري الأول');
    expect(rawFile).not.toContain('المستشار حسام الدين');
    expect(rawFile).not.toContain('المراقبة نادية كمال');
    expect(rawFile).not.toContain(passphrase);

    // Round-trip decrypt preserves exact v3 package & signature
    const decrypted = await core.decryptExportPackage({ container, passphrase });
    expect(decrypted.schemaVersion).toBe(3);
    expect(core.validateImportedPayload(decrypted).valid).toBe(true);
    const mergeRes = await core.mergeDevicePackages([decrypted], { deviceKeyRegistry: registry });
    expect(mergeRes.ok).toBe(true);
    expect(mergeRes.results.ranked[0].votes).toBe(1);

    // Wrong passphrase rejected with clear Arabic error
    await expect(core.decryptExportPackage({ container, passphrase: 'WrongPassphrase!2026' })).rejects.toThrow('كلمة المرور غير صحيحة');

    // Tampered ciphertext rejected
    const tampered = {
      ...container,
      ciphertextB64: container.ciphertextB64.slice(0, -4) + (container.ciphertextB64.endsWith('AAAA') ? 'BBBB' : 'AAAA')
    };
    await expect(core.decryptExportPackage({ container: tampered, passphrase })).rejects.toThrow();
  });

  it('C2 Golden: plain v3 export continues to import and merge unchanged', async () => {
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
    const pub = await crypto.subtle.exportKey('jwk', kp.publicKey);
    const thumb = await core.computeJwkThumbprint(pub);
    const registry = [{ deviceId: 'dev_plain', thumbprint: thumb, publicKeyJwk: pub }];
    const settings = { title: 'نسخة v3 عادية', winnersCount: 1, deviceKeyRegistry: registry };
    const candidates = [{ id: 'c1', name: 'مرشح 1', symbol: '1' }];
    const events = [];
    await core.appendEvent(events, {
      deviceId: 'dev_plain',
      boxId: 'box_1',
      type: 'BALLOT_ADD',
      payload: { ballotId: 'b1', ballotType: 'valid', candidateIds: ['c1'] }
    });
    const plainPkg = await core.buildExportPackage({
      state: { settings, boxes: [{ id: 'box_1', name: 'صندوق 1' }], candidates, ballots: [{ id: 'b1', type: 'valid', candidateIds: ['c1'], boxId: 'box_1' }], events },
      deviceId: 'dev_plain',
      appVersion: 'v3-plain',
      keyPair: { privateKey: kp.privateKey, publicKeyJwk: pub }
    });
    expect(core.isEncryptedExportContainer(plainPkg)).toBe(false);
    expect(core.validateImportedPayload(plainPkg).valid).toBe(true);
    const mergeRes = await core.mergeDevicePackages([plainPkg], { deviceKeyRegistry: registry });
    expect(mergeRes.ok).toBe(true);
  });

  it('C3: PIN lock hashes with PBKDF2+salt, unlocks on correct PIN, rejects wrong PIN, and never exposes plaintext PIN', async () => {
    expect(core.isValidPinFormat('123')).toBe(false);
    expect(core.isValidPinFormat('123456789')).toBe(false);
    expect(core.isValidPinFormat('12ab')).toBe(false);
    expect(core.isValidPinFormat('246810')).toBe(true);

    await expect(core.hashPin('12')).rejects.toThrow();

    const pin = '246810';
    const rec = await core.hashPin(pin);
    expect(rec.algorithm).toBe('PBKDF2-SHA256');
    expect(rec.hashB64).toBeTruthy();
    expect(rec.saltB64).toBeTruthy();
    expect(rec.hashB64).not.toBe(pin);
    expect(JSON.stringify(rec)).not.toContain(pin);

    expect(await core.verifyPin(pin, rec)).toBe(true);
    expect(await core.verifyPin('999999', rec)).toBe(false);
    expect(await core.verifyPin('abc', rec)).toBe(false);
  });

  it('Audit Export: buildExportPackage includes legalConsent, boxCloseReceipt, and validates SETUP_CHANGE & LEGAL_CONSENT_ACCEPTED events', async () => {
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
    const pub = await crypto.subtle.exportKey('jwk', kp.publicKey);
    const thumb = await core.computeJwkThumbprint(pub);
    const registry = [{ deviceId: 'dev_aud', thumbprint: thumb, publicKeyJwk: pub }];
    const settings = { title: 'انتخابات التدقيق', winnersCount: 1, deviceKeyRegistry: registry };
    const candidates = [{ id: 'c1', name: 'مرشح 1', symbol: '1' }];
    const events = [];
    await core.appendEvent(events, {
      deviceId: 'dev_aud',
      boxId: null,
      type: 'LEGAL_CONSENT_ACCEPTED',
      payload: { accepted: true, version: '2026-12-14', ts: '2026-12-15T12:00:00.000Z' }
    });
    await core.appendEvent(events, {
      deviceId: 'dev_aud',
      boxId: null,
      type: 'SETUP_CHANGE',
      payload: { action: 'candidate_add', name: 'مرشح 1' }
    });
    await core.appendEvent(events, {
      deviceId: 'dev_aud',
      boxId: 'box_1',
      type: 'BALLOT_ADD',
      payload: { ballotId: 'b1', ballotType: 'valid', candidateIds: ['c1'] }
    });
    const pkg = await core.buildExportPackage({
      state: {
        settings,
        boxes: [{ id: 'box_1', name: 'صندوق 1' }],
        candidates,
        ballots: [{ id: 'b1', type: 'valid', candidateIds: ['c1'], boxId: 'box_1' }],
        events
      },
      deviceId: 'dev_aud',
      appVersion: 'v3-audit',
      keyPair: { privateKey: kp.privateKey, publicKeyJwk: pub },
      legalConsent: { accepted: true, version: '2026-12-14', ts: '2026-12-15T12:00:00.000Z' }
    });
    expect(pkg.legalConsent).toEqual({ accepted: true, version: '2026-12-14', ts: '2026-12-15T12:00:00.000Z' });
    expect(pkg.boxCloseReceipt?.checksum).toMatch(/^[0-9A-F]{8}$/);
    expect(core.validateImportedPayload(pkg).valid).toBe(true);
    const mergeRes = await core.mergeDevicePackages([pkg], { deviceKeyRegistry: registry });
    expect(mergeRes.ok).toBe(true);
  });
});
