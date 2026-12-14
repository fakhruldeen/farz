# ADR 0002: Append-Only Event Log with SHA-256 Hash Chain

## Context
Previously, `undoLastBallot()` popped from `state.ballots` and `deleteBallotById()` filtered `state.ballots` without leaving any audit trail. Only `finish`, `reopen`, and `approve` were recorded in `workflowLogs`. Additionally, the official report displayed a runtime-computed MD5 hash that was never stored or verified.

## Options Considered
1. **Log undo/delete only to `workflowLogs`**:
   - Pros: Minimal change.
   - Cons: `workflowLogs` is an unchained mutable array; silent tampering or state desync cannot be detected.
2. **Append-only hash-chained event log (`events`) with `BALLOT_VOID` events and SHA-256 chaining**:
   - Pros: Every action (`BALLOT_ADD`, `BALLOT_VOID`, `TALLY_PAUSE`, `TALLY_RESUME`, `TALLY_FINISH`, `TALLY_REOPEN`, `RESULT_APPROVE`, `RECONCILIATION_SET`, `RECONCILIATION_OVERRIDE`) appends an immutable event `{ seq, deviceId, boxId, type, payload, ts, prevHash, hash }`. Undo and delete append `BALLOT_VOID` referencing the original ballot ID; nothing is deleted from the log. Ballot totals are derived by replaying the log, and chain integrity is verified on load and during coordinator merge.
   - Cons: Slightly larger JSON state/export size.

## Decision
We implemented **Option 2** using WebCrypto `crypto.subtle.digest('SHA-256', ...)` over canonical JSON, serialized through a promise write queue (`eventWriteQueue`) so rapid clicks/keystrokes never race on `seq` or `prevHash`. We also replaced MD5 with SHA-256 of the canonical report payload, stored in `RESULT_APPROVE` at final approval and printed on the minutes.

## Consequences
- Any 1-byte modification to an event or its hash breaks the chain and is detected immediately.
- Legacy `farz_election_app_v3` data is migrated on first load with a backup copy preserved in `localStorage`.
