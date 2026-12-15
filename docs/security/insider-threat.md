# Insider Threat Model & Self-Referential Hash Chain Limitations (H3)

## Summary
An offline counting device that holds its own ECDSA P-256 private signing key in `IndexedDB` can technically fabricate a self-consistent, validly signed, hash-chained event log (`seq`, `prevHash`, `hash`, `chainHead`) if a malicious insider controls that device. **Cryptography alone cannot prevent a malicious insider who possesses the device's signing key from forging an internally consistent log.**

## How Farz Mitigates This in Practice
1. **Paper Minutes & Box-Close Receipt (H3):**
   - At box close / export and on printed official minutes, each device displays the final `chainHead`, `eventCount`, and an 8-character `checksum` (`computeBoxCloseReceipt`).
   - Committee members and observers record or print these values on paper at the polling station before the file leaves the box.
   - During coordinator merge, `expectedBoxReceipts` compares the imported file's `chainHead`, `eventCount`, and `checksum` against the paper receipt; any mismatch blocks merge unless overridden with a typed reason.
2. **Physical Paper Ballots as Sole Source of Truth (A4 / Fix 4):**
   - Device-supplied reconciliation counts are ignored for approval. The coordinator committee independently enters physical paper counts for every box.
3. **Strict Trust Anchor & Box Ownership (A1–A3):**
   - Only pre-enrolled devices in the frozen `deviceKeyRegistry` may submit boxes, and events outside `pkg.boxIds` are rejected.

## What Must NOT Be Claimed
- Never claim that the SHA-256 hash chain or ECDSA signature alone prevents an insider with physical control of a device from fabricating ballots. The guarantee comes from **paper minutes + independent coordinator paper reconciliation + witness oversight**.

## Ballot-Linkage Risk (C1 — Open Decision)
- **Observation:** Each `BALLOT_ADD` event and exported `ballots` record stores the ballot's `candidateIds`, `boxId`, and exact ISO `timestamp`. The `BALLOT_ADD` format is intentionally unchanged for auditability and deterministic replay.
- **Risk:** If an observer or insider combines per-ballot timestamps with a separate attendance/check-in log that records exact voter arrival/voting times, they could correlate a voter with their ballot choices (timing correlation / ballot-linkage attack).
- **Mitigation Options (Open Decision):**
  1. **Procedural separation (Recommended immediate practice):** Never record per-voter check-in timestamps alongside ballot-entry timestamps, and do not export or share attendance logs together with ballot JSON files.
  2. **Batch / post-close entry:** Count and enter paper ballots only after the box is closed and shuffled, so entry timestamps reflect post-close tally order rather than voter arrival order.
  3. **Timestamp coarsening (requires future ADR if chosen):** Coarsen `BALLOT_ADD` timestamps (e.g. to minute/hour or tally-session level) in a future schema version.
- **Status:** **Open — requires human/committee decision** before altering any event timestamp granularity.
