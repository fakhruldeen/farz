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
