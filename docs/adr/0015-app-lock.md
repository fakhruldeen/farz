# ADR 0015: Optional PIN App Lock (`app_lock`)

- **Status:** Accepted
- **Date:** 2026-12-15
- **Traceability:** C3 (`feature/confidentiality-and-docs`)

## Context
During counting breaks or on shared polling-station devices, committee members may step away briefly from an unlocked browser tab.

## Options Considered
1. **No screen lock:** Leaves the active UI visible whenever the OS screen is unlocked.
2. **Full IndexedDB client-side encryption with PIN:** Would require re-entering the PIN on every background event write and could block signing/logging if keys are locked, while still relying on a short numeric PIN.
3. **Optional convenience PIN lock overlay stored as PBKDF2-SHA256 hash in IndexedDB (Chosen):** Off by default. Configurable 4–8 digit PIN and configurable idle timeout (default 10 minutes, minimum 1 minute).

## Decision
- Store only `{ enabled, algorithm: 'PBKDF2-SHA256', iterations: 250000, saltB64, hashB64, idleMinutes }` in `IndexedDB` (`farz_app_db_v1` `settings` store, key `app_lock`). Never store the plaintext PIN anywhere in `IndexedDB` or `localStorage`.
- When locked, hide the main UI behind `#appLockOverlay` until the correct PIN is entered.
- **Important limitation (documented in Arabic Help UI and this ADR):** The lock is a convenience control on a shared screen. It does **NOT** protect data at rest and does **NOT** replace device/OS security. It also does not block the internal signing key, event log, or export path from functioning.

## Consequences
- **Positive:** Prevents casual shoulder-surfing or accidental clicks on a shared screen during short absences, with zero interference to the audit log or cryptographic signing.
- **Negative:** A user with local OS/DevTools access can inspect `IndexedDB` data at rest; OS disk encryption and physical device custody remain required.
- **Test References:** `tests/confidentiality.test.js` (`C3: PIN lock hashes with PBKDF2+salt...`) and `tests/e2e.mjs` (IDB/localStorage plaintext absence, idle auto-lock via `page.clock.fastForward`, wrong PIN rejection, correct PIN unlock).
