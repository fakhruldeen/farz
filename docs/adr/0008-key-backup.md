# ADR 0008: Device Signing Key Backup Decision

- **Date:** 2026-12-14
- **Status:** Accepted (Default: No Key Export; Passphrase Backup Under "Needs Decision")

## Context
The ECDSA P-256 signing key is generated with `extractable: false` and stored only in `IndexedDB`. If browser site data is cleared, the private key is permanently lost and a new key is generated (`KEY_ROTATED`), which blocks further exports until the coordinator re-enrolls the new public key (M2).

## Options Considered
1. **Default — No Private Key Export (`extractable: false`):**
   - Private keys never leave `IndexedDB`. Any key loss triggers `KEY_ROTATED`, blocks export until coordinator re-enrollment, and relies on paper reconciliation.
2. **Passphrase-Wrapped Key Backup (Requires `extractable: true`):**
   - Allows exporting an encrypted key backup protected by a committee passphrase. Increases key-exfiltration surface if the passphrase is weak or leaked.

## Decision
**Option 1 (No Key Export)** is implemented as the secure default. Private keys remain non-extractable inside `IndexedDB`. Whether to add an optional passphrase-wrapped backup in a future release is recorded under **"Needs decision"** in `docs/PLAN.md`.
