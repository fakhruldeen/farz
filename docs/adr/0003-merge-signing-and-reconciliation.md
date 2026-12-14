# ADR 0003: Coordinator Merge, ECDSA P-256 Signing, and Paper Reconciliation

## Context
In multi-device offline counting, each ballot box is counted on one device, and exported JSON files are merged on a coordinator device via USB or local Wi-Fi. Because paper ballots are the source of truth and users are non-technical committee members, conflicts, tampering, or mismatches against physical paper counts must fail visibly and block approval.

## Options Considered
1. **Last-write-wins or silent overwrite on import**:
   - Rejected: Risks silent ballot loss or double-counting boxes.
2. **Strict schema validation + ECDSA P-256 signing + disjoint-box coordinator merge + mandatory paper reconciliation**:
   - Each device generates a non-extractable ECDSA P-256 keypair stored in IndexedDB (`farz_crypto_v1`) and signs the export package (`schemaVersion`, `appVersion`, `deviceId`, `exportedAt`, `boxIds`, `settingsFingerprint`, `events`, `chainHead`), embedding its JWK public key. If WebCrypto/IndexedDB signing is unavailable, the export is explicitly marked `unsigned` and surfaced in the UI/report.
   - Coordinator merge verifies `schemaVersion === 2`, schema validity, `settingsFingerprint` equality across all files, event chain integrity, and ECDSA signatures. Duplicate `boxId`s across different `deviceId`s are strictly rejected with a clear conflict message and never auto-resolved. If multiple exports come from the **same `deviceId`**, the coordinator is prompted with a warning modal and may confirm replacing the earlier export with the newer one.
   - Paper reconciliation requires entering the physical paper count for every box; missing counts or unresolved mismatches block final approval unless an explicit typed override reason is saved and logged as a `RECONCILIATION_OVERRIDE` event.

## Decision
We implemented **Option 2**. Overwrite import (`importBackupJson`) was retained only as an explicit, confirmed reset/restore action with full schema validation.

## Consequences
- Tampered files, mismatched election rules, invalid schemas, and duplicate boxes are blocked before results are computed.
- Committee members must reconcile against physical paper counts before final approval.
