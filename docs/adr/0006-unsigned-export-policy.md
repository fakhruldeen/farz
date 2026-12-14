# ADR 0006: Unsigned Export Rejection & Legacy Schema v2 Override Policy

- **Date:** 2026-12-14
- **Status:** Accepted

## Context
Previously, `mergeDevicePackages()` treated `signature.status === 'unsigned'` as a warning and still counted the file's ballots (Finding A1). Additionally, bumping to `EXPORT_SCHEMA_VERSION = 3` (ADR 0005) introduces a distinction between v3 packages (bound to a trust-anchor registry) and legacy v2 packages (which have no registry).

## Decision
1. **Reject Unsigned Exports by Default:**
   - `mergeDevicePackages()` treats `signature.status === 'unsigned'` as a hard error and refuses to merge the package.
   - The only exception is an explicit coordinator override (`options.unsignedOverrides[deviceId].reason`, non-empty typed reason) recorded on the coordinator's audit log (`UNSIGNED_EXPORT_OVERRIDE`).
2. **Reject Schema v2 by Default:**
   - `schemaVersion: 2` packages (legacy format without a trust-anchor registry) are rejected by default with a clear Arabic error message.
   - They are accepted only when an explicit coordinator override (`options.schemaV2Override.reason`, non-empty typed reason) is supplied, logged as `SCHEMA_V2_OVERRIDE`, and verified using the legacy fingerprint (`includeRegistry: false`).

## Consequences
- **Positive:** Eliminates silent acceptance of fabricated unsigned files and unauthenticated legacy exports.
- **Needs Decision:** Whether the `schemaVersion: 2` override path should be retained long-term or removed completely once all devices are upgraded to v3.
