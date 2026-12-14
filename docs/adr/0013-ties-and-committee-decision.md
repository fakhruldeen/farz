# ADR 0013: Committee Tie Resolution (`TIE_DECISION`) & Acclamation (`OFFICE_ACCLAIMED`)

- **Date:** 2026-12-14
- **Status:** Accepted

## Context
The existing `settings.committeeDecisionType` is a single election-level string and cannot represent per-office or per-seat tie resolutions among tied candidates or lists. Furthermore, in both `list_block`, `list_pr`, and multi-office individual counts, exact ties must never be broken automatically by the software.

## Options
1. **Reuse `committeeDecisionType` string:** Cannot bind a specific `chosenId` among `tiedIds` per `officeId` with an auditable reason.
2. **Dedicated `TIE_DECISION` audit event (chosen):** Record each tie resolution as an append-only event in the SHA-256 hash-chained log.

## Decision
1. **No Automatic Tie-Breaking:** Any tie for a seat marks the office `تعادل — يحتاج قرار اللجنة` (`hasUnresolvedTies: true`) and blocks final approval (`confirmApproveResults()`).
2. **`TIE_DECISION` Event:** `payload: { officeId, chosenId, chosenType: 'candidate'|'list', tiedIds, reason }`. Derived into `state.tieDecisions` via `deriveTieDecisionsFromEvents()`, preserved in `buildExportPackage()` and `mergeDevicePackages()`.
3. **Validation:** The UI and core logic reject any `chosenId` that is not in `tiedIds`, and require a non-empty Arabic reason.
4. **Acclamation (`acclaimUnopposed`):** When enabled and an office has exactly 1 eligible candidate or 1 list, the office is declared filled by acclamation without a ballot (`التزكية`) and logged in the audit trail (`OFFICE_ACCLAIMED`).

## Consequences
- **Positive:** Full cryptographic auditability of tie decisions across single-device and multi-device merges.
- **Tests:** `tests/officesListsQuotas.test.js` (tie blocks approval, `TIE_DECISION` unblocks, non-tied choice rejected, acclamation, multi-device merge with `TIE_DECISION`) and `tests/e2e.mjs`.
