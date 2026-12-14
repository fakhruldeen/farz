# ADR 0007: Coordinator-Side Paper Reconciliation

- **Date:** 2026-12-14
- **Status:** Accepted

## Context
Previously, `mergeDevicePackages()` copied `pkg.reconciliation[boxId]` from each device export into `mergedState.reconciliation`. A forged or compromised device file could self-report `physicalCount` equal to its recorded ballot count, causing `evaluateReconciliation()` on the coordinator to report `allClear = true` and allow final approval without the coordinator verifying physical paper (Finding A4).

## Decision
1. **Never Trust Device-Supplied Reconciliation for Approval:**
   - `mergeDevicePackages()` leaves `mergedState.reconciliation` empty (`{}`).
   - Any device-supplied `physicalCount` is stored strictly in `mergedState.deviceReportedReconciliation` as informational metadata.
2. **Coordinator Physical Count Entry:**
   - After merging, the coordinator committee must enter/confirm the physical paper count for every box on the Results stage.
   - Each coordinator entry logs `RECONCILIATION_SET` (or `RECONCILIATION_OVERRIDE` with a typed reason) in the coordinator's own event log.
   - The UI displays the counting `deviceId` next to each box and surfaces an amber warning note if a device-reported count disagrees with the coordinator's count.

## Consequences
- **Positive:** Enforces independent physical paper verification on the coordinator device before final minutes can be approved.
- **Tradeoff:** Adds an explicit coordinator verification step per box after merging multi-device exports.
