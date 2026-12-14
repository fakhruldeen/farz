# ADR 0005: Trusted Device Key Registry (Trust Anchor) & Schema v3

- **Date:** 2026-12-14
- **Status:** Accepted

## Context
Previously (`schemaVersion: 2`), `mergeDevicePackages()` verified ECDSA P-256 signatures using `signature.publicKeyJwk` embedded inside the exported JSON file itself. An attacker could generate a fresh keypair, fabricate ballots, sign the file, and embed their own public key; the signature check passed because it only proved internal consistency, not that an authorized committee device signed the file (Finding A2).

## Decision
1. **Trusted Device Key Registry (`settings.deviceKeyRegistry`):**
   - Each counting device exports a lightweight enrollment JSON (`buildDeviceEnrollmentPackage`) containing `{ enrollmentVersion: 1, deviceId, label, thumbprint, publicKeyJwk, exportedAt }`.
   - Before tallying starts, the coordinator (and participating devices) import these enrollment files into `state.settings.deviceKeyRegistry`, which locks once tallying starts.
2. **Canonical JWK SHA-256 Thumbprint (`computeJwkThumbprint`):**
   - Matching uses a deterministic SHA-256 thumbprint of the canonicalized public EC JWK (`{ crv, kty, x, y }`), never raw JWK string comparison.
3. **Included in `settingsFingerprint`:**
   - `computeSettingsFingerprint(settings, candidates)` includes the sorted `[{ deviceId, thumbprint }]` registry list, so altering the registry after tallying starts invalidates the fingerprint.
4. **Schema Bump (`EXPORT_SCHEMA_VERSION = 3`):**
   - Exported device packages use `schemaVersion: 3`.
   - `mergeDevicePackages(packages, { deviceKeyRegistry })` rejects any `schemaVersion: 3` package whose `deviceId` is absent from `deviceKeyRegistry` or whose `signature.publicKeyJwk` thumbprint does not match the registered thumbprint. Signature verification uses the registry's pinned public key.

## Consequences
- **Positive:** Prevents rogue/unregistered devices and key-substitution attacks during multi-device offline merges.
- **Tradeoff:** Multi-device setups require a pre-tally enrollment exchange step (exporting/importing device enrollment JSON files). Single-device counting requires no enrollment.
- **Update (ADR 0009):** Strict canonical equality between the coordinator's `deviceKeyRegistry` and each package's `settings.deviceKeyRegistry` is enforced at merge time; see [ADR 0009](./0009-merge-registry-binding.md).
