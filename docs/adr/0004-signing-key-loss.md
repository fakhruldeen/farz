# ADR 0004: Signing Key Loss in IndexedDB

## Context
Farz generates an ECDSA P-256 keypair per device using WebCrypto (`extractable: false`) and stores the private `CryptoKey` inside IndexedDB (`farz_crypto_v1`). This protects the private key from JavaScript exfiltration and XSS. However, if the browser clears site data (user clears storage, OS evicts non-persistent storage, or private/incognito session ends), the IndexedDB keypair is lost while the device may still need to export or re-export ballot boxes, or may have already exported earlier snapshots under the old public key.

## Failure Mode
- **Loss of signing key**: `getOrCreateSigningKeyPair()` cannot recover the original private key.
- If it silently generates a new keypair, new exports will have a different `publicKeyJwk` and `deviceId` (if `localStorage` was also cleared), or a different `publicKeyJwk` under the same `deviceId` (if only IndexedDB was cleared).
- If the browser is unable to use IndexedDB/WebCrypto at all, exports fall back to `unsigned`.
- Paper ballots remain the source of truth, and the SHA-256 event chain (`events`) remains verifiable if `localStorage` survived, but cryptographic continuity of the device's signature across pre-loss and post-loss exports is broken.

## Options Considered
1. **Re-key with a new public key and an explicit chain-break marker**:
   - Generate a new non-extractable ECDSA P-256 keypair in IndexedDB, append a `KEY_ROTATED` / `KEY_RECOVERY` event to the log (recording the reason and new public key thumbprint), and surface a prominent warning in the export and coordinator merge UI so the committee verifies against paper ballots.
   - **Pros**: Keeps private key non-extractable (`extractable: false`); zero extra user friction during normal counting.
   - **Cons**: Coordinator cannot cryptographically prove continuity across the key-loss boundary without committee verification.
2. **Export the key wrapped by a committee passphrase**:
   - Generate an `extractable: true` keypair (or derive a wrapping key via PBKDF2) and let the committee download a passphrase-encrypted key backup to restore into IndexedDB if site data is cleared.
   - **Pros**: Preserves the exact same signing identity after browser storage loss.
   - **Cons**: Requires `extractable: true` (weakening XSS protection), adds passphrase management UX burden for non-technical committee members, and risks forgotten passphrases.
3. **Accept the loss and rely on `unsigned` exports + paper reconciliation**:
   - Do not add key rotation or key backup; if the key is lost, either export as `unsigned` or treat the device as a new device after paper reconciliation.
   - **Pros**: Zero new code or UX complexity; paper ballots are already the source of truth.
   - **Cons**: Loses cryptographic signatures for subsequent exports unless the device starts fresh.

## Recommended Option
**Option 1 (Re-key with a new public key and an explicit chain-break marker)** is recommended because it preserves `extractable: false` security, avoids passphrase friction for committee members, and makes key loss explicitly visible during coordinator merge rather than failing silently.

## Consequences
- **Implemented (Option 1)**:
  - `getOrCreateSigningKeyPair()` in `src/core/crypto.js` tracks the SHA-256 thumbprint of the public key in `localStorage` (`farz_signing_pub_thumbprint_v1`). When IndexedDB is cleared and a new keypair is generated while a prior thumbprint exists, it returns `rotated: true`.
  - `ensureSigningKeyAndLogRotation()` in `src/app.js` appends a `KEY_ROTATED` event to `state.events`, logs to `workflowLogs`, and alerts the user.
  - `mergeDevicePackages()` in `src/core/merge.js` detects `KEY_ROTATED` events, surfaces a merge warning, and marks `keyRotated: true` in `sources` so the coordinator UI displays a `🔑 مفتاح مُعاد توليده` badge.
