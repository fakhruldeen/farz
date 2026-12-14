# ADR 0006: Unsigned Export Rejection & Legacy Schema v2 Override Policy

- **Date:** 2026-12-14
- **Status:** Accepted

## Context
Previously, `mergeDevicePackages()` treated `signature.status === 'unsigned'` as a warning and still counted the file's ballots (Finding A1). Additionally, bumping to `EXPORT_SCHEMA_VERSION = 3` (ADR 0005) introduces a distinction between v3 packages (bound to a trust-anchor registry) and legacy v2 packages (which have no registry).

## Decision
1. **Reject Unsigned Exports by Default:**
   - `mergeDevicePackages()` treats `signature.status === 'unsigned'` as a hard error and refuses to merge the package.
   - The only exception is an explicit coordinator override (`options.unsignedOverrides[deviceId].reason`, non-empty typed reason) recorded on the coordinator's audit log (`UNSIGNED_EXPORT_OVERRIDE`).
2. **Reject Schema v2 Permanently (`v3 only`):**
   - `schemaVersion: 2` packages (legacy format without a trust-anchor registry) are **strictly rejected** with a clear Arabic error message (`المطلوب schemaVersion=3 فقط؛ الحزم القديمة v2 غير مقبولة`) with no override path.

## Consequences
- **Positive:** Eliminates silent acceptance of fabricated unsigned files and unauthenticated legacy exports.
- **Resolved Decision:** User confirmed `v3 only` for multi-device merges (no `schemaVersion: 2` override).
