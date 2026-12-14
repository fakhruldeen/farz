# ADR 0012: Post-Count Quotas & Placement Modes

- **Date:** 2026-12-14
- **Status:** Accepted

## Context
Many bylaws require representation minimums (e.g., reserved seats, candidate list minimums, or result seat minimums) for specific opaque group tags defined in settings, without hardcoding demographic categories or silently altering base vote counts.

## Decision
1. **Opaque Group Tags:** `groupTag` is configured per office and treated as an opaque string; no religious, ethnic, or political groups are hardcoded.
2. **Three Quota Forms (`quotas` per office):**
   - `reservedSeats`: N seats reserved exclusively for group members.
   - `candidateMinimumPercent`: checks whether at least N% of candidates/list belong to the group.
   - `resultMinimumSeats`: ensures at least N seats in the final office result go to the group.
3. **Placement Modes (`placementMode`):**
   - `by_votes` (default): highest-voted group members fill the required group seats; remaining seats go to the highest-voted remaining candidates overall.
   - `alternating`: seats follow a fixed pattern (default `['group', 'other']`, or configured `alternatingPattern`), selecting the highest-voted eligible candidate for each position while ensuring required group seats are met.
4. **Order of Application & Unmet Quotas:** Quotas are applied *after* the base vote count (`applyQuotasAfterCount`). If a quota cannot be met (e.g., insufficient group candidates with votes), the app emits an Arabic warning and marks the office `needsCommitteeReview: true` without silently fabricating results.

## Consequences
- **Positive:** Preserves base vote counts while enforcing bylaw quotas transparently.
- **Tests:** `tests/officesListsQuotas.test.js` (all 3 quota forms, `by_votes` vs `alternating` producing different winners, unmet quota warning path).
