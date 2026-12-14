# ADR 0010: Multi-Office Support (المناصب) & Backward Compatibility

- **Date:** 2026-12-14
- **Status:** Accepted

## Context
Farz originally modeled a single election with one flat list of candidates and one `winnersCount`. Real civic and syndicate elections frequently elect multiple offices on the same ballot or in the same session (e.g., President + Council Members), each with its own seat count, voting method, and quota rules.

## Options
1. **Separate election files per office:** Forces committees to manage multiple independent sessions and exports.
2. **First-class `Office` entity with implicit single-office fallback (chosen):** Add `offices: [{ id, nameAr, seats, voteMethod, prMethod, thresholdPercent, quotas, acclaimUnopposed }]` while defaulting legacy/single-office elections (where `offices` is empty) to the existing `computeResultsData()` path.

## Decision
1. Each `Candidate` belongs to at most one `officeId` (enforced by `validateOfficesAndLists()`).
2. Ballots carry `officeId` (for single-office ballots) or `officeEntries: [{ officeId, ballotType, candidateIds, listIds }]` (for atomic multi-office ballots), derived by `deriveBallotsFromEvents()`.
3. Existing `schemaVersion: 3` exports without `offices` continue to import and evaluate identically through `computeResultsData()`, keeping their `settingsFingerprint` unchanged.
4. No Latin letters appear in new Arabic UI labels (`scripts/check-arabic-ui.mjs`).

## Consequences
- **Positive:** Zero regression for existing single-office elections; multi-office elections count each office independently and appear per-office in results and merges.
- **Tests:** `tests/officesListsQuotas.test.js` (independent office counting, multi-office atomic ballot, golden v3 backward-compatibility test).
