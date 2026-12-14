# ADR 0011: Electoral Lists & Proportional Representation (PR) Methods

- **Date:** 2026-12-14
- **Status:** Accepted

## Context
Offices using list-based voting require support for both winner-take-all closed lists (`list_block`) and proportional seat allocation (`list_pr`) across multiple standard mathematical formulas, with configurable electoral thresholds (`thresholdPercent`) and strict Arabic-only UI labels.

## Decision
1. **List Entity:** `{ id, officeId, nameAr, candidateIds }` where `candidateIds` is ordered; seats won by a list are assigned to its candidates in list order. A candidate may belong to at most one list per office.
2. **Vote Methods (`voteMethod`):**
   - `individual`: `النظام الفردي (أعلى الأصوات)`
   - `list_block`: `القائمة المغلقة (الفائز يحصد كل المقاعد)`
   - `list_pr`: `القائمة النسبية (توزيع المقاعد نسبياً)`
3. **PR Allocation Methods (`prMethod`) & Pure Arabic Labels (no foreign/transliterated names):**
   - `dhondt`: `طريقة القواسم المتتالية (١، ٢، ٣...)` (divisors `1, 2, 3, ...`)
   - `sainte_lague`: `طريقة القواسم الفردية (١، ٣، ٥...)` (divisors `1, 3, 5, ...`)
   - `hare_largest_remainder`: `طريقة القاسم البسيط — أكبر البواقي (الأصوات ÷ المقاعد)` (quota = `V / S`)
   - `droop`: `طريقة القاسم المعدّل — أكبر البواقي (الأصوات ÷ [المقاعد + ١] + ١)` (quota = `floor(V / (S + 1)) + 1`)
4. **Threshold (`thresholdPercent`, 0–100):** Lists strictly below `thresholdPercent` of valid list votes are excluded before seat allocation.
5. **UI Language:** No Latin method names are displayed in the UI (`scripts/check-arabic-ui.mjs`).

## Consequences
- **Positive:** Deterministic, auditable PR allocation with exact tie detection (no silent tie-breaking).
- **Tests:** `tests/officesListsQuotas.test.js` (hand-calculated worked examples for all 4 PR methods, threshold exclusion, `list_block`).
