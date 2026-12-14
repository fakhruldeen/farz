# ADR 0008: Passphrase-Wrapped Device Signing Key Backup

- **Date:** 2026-12-14
- **Status:** Accepted

## Context
The ECDSA P-256 signing key is stored in `IndexedDB`. If browser site data is cleared, the private key is lost and a new key is generated (`KEY_ROTATED`), which blocks further exports until the coordinator re-enrolls the new public key (M2). The user requested adding an optional passphrase-wrapped encrypted key backup.

## Decision
1. **Passphrase-Wrapped Encrypted Backup (`exportWrappedSigningKey` / `importWrappedSigningKey`):**
   - Uses **PBKDF2 (SHA-256, 250,000 iterations, random 16-byte salt)** + **AES-256-GCM (random 12-byte IV)** via `crypto.subtle.wrapKey('jwk', ...)` to export a wrapped JSON backup protected by a user passphrase (>= 8 characters).
   - **Never writes plaintext private key material** to `localStorage`, files, or logs.
2. **IndexedDB Migration Release:**
   - Deployed together with the current hardening release (`fix/full-hardening`), preserving a `localStorage` backup until confirmed.

## Consequences
- **Positive:** Committees can recover from accidental IndexedDB site-data clearing without losing device identity, while weak/wrong passphrases are rejected.
- **Tradeoff:** WebCrypto `wrapKey` requires `extractable: true` on the generated `CryptoKey` handle inside `IndexedDB`; the application never calls `exportKey` on the private key and only wraps it in memory when the user explicitly enters a passphrase.
