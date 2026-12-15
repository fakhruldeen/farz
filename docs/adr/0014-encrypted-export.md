# ADR 0014: Optional Passphrase-Encrypted Export (`farz-encrypted-export` v1)

- **Status:** Accepted
- **Date:** 2026-12-15
- **Traceability:** C2 (`feature/confidentiality-and-docs`)

## Context
Farz export files (`schemaVersion: 3`) are transferred offline via USB drives or local Wi-Fi between counting devices and the coordinator. Plain v3 JSON files contain candidate names, committee member names, observer names, and ballot records in cleartext. While the ECDSA P-256 signature protects integrity and origin, an unauthorized person who obtains the USB drive could read the contents.

## Options Considered
1. **Encrypt all exports mandatorily:** Would break frictionless committee workflows where physical custody of the USB is already enforced and would require managing passphrases on every export.
2. **Optional passphrase-encrypted container (`farz-encrypted-export` v1) wrapping the signed v3 package (Chosen):** Off by default. Uses the same PBKDF2-SHA256 (`250,000` iterations) + AES-256-GCM primitive as ADR 0008, with a fresh random 16-byte salt and 12-byte IV per file and a minimum 12-character passphrase.

## Decision
- Add an optional `"تصدير مشفّر بكلمة مرور"` toggle in the export modal (off by default).
- When enabled, require entering the passphrase twice (mismatch or `< 12` chars returns an Arabic error).
- Encrypt the signed v3 JSON package into:
  `{ format: 'farz-encrypted-export', version: 1, kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations: 250000, saltB64 }, cipher: { name: 'AES-GCM', ivB64 }, ciphertextB64, encryptedAt }`.
- Never store, log, or persist the passphrase in `IndexedDB` or `localStorage`.
- On import (`importBackupJson`) and coordinator merge (`handleCoordinatorMergeFiles`), detect `isEncryptedExportContainer()`, prompt for the passphrase in an Arabic modal, decrypt, and run the standard v3 validation and ECDSA signature checks. Plain v3 files continue to import unchanged.

## Consequences
- **Positive:** Protects confidentiality of exported files in transit without changing the v3 schema, counting semantics, or ECDSA signature coverage.
- **Negative:** If the committee forgets the passphrase for an encrypted export, the file cannot be decrypted (by design); physical paper ballots and device `IndexedDB` state remain available.
- **Test References:** `tests/confidentiality.test.js` (round-trip, wrong passphrase, tampered ciphertext, plain v3 golden import, raw-file cleartext absence check) and `tests/e2e.mjs` (UI encrypted export + restore flow).
