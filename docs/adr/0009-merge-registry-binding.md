# ADR 0009: Strict Registry Binding at Coordinator Merge (M3b)

- **Date:** 2026-12-14
- **Status:** Accepted
- **Related:** [ADR 0005: Trusted Device Key Registry](./0005-device-key-registry.md)

## Context
Under ADR 0005, `mergeDevicePackages()` verified that each package's `deviceId` and JWK thumbprint existed in `options.deviceKeyRegistry` (the coordinator's registry) and that `pkg.settingsFingerprint` matched `computeSettingsFingerprint(pkg.settings, pkg.candidates)`. However, `mergeDevicePackages()` did not verify that `options.deviceKeyRegistry` itself matched `pkg.settings.deviceKeyRegistry` embedded inside each package. Consequently, a coordinator could add an extra device to its local registry after other devices had already exported, and `mergeDevicePackages()` would accept both the older packages and the newly enrolled device's package even though they were exported under different trust sets.

## Options
1. **Loose subset check:** Allow the coordinator's registry to be a superset of each package's registry.
   - *Rejected:* Breaks the invariant that all devices share a single frozen trust anchor prior to tallying, and hides post-export enrollment drift.
2. **Strict canonical equality check (chosen):** Require `options.deviceKeyRegistry` to be explicitly provided and canonically equal (`{ deviceId, thumbprint }` sorted list) to `pkg.settings.deviceKeyRegistry` for every package, while still verifying `pkg.settingsFingerprint`.

## Decision
1. `mergeDevicePackages(packages, options)` rejects the merge with an Arabic error if `options.deviceKeyRegistry` is missing (`!Array.isArray(options.deviceKeyRegistry)`).
2. For every package, `mergeDevicePackages()` normalizes both `options.deviceKeyRegistry` and `pkg.settings.deviceKeyRegistry` to sorted `{ deviceId, thumbprint }` lists and compares their canonical JSON.
3. Any mismatch (extra device on coordinator, missing device on coordinator, or thumbprint mismatch) is rejected with an Arabic error naming the first mismatching `deviceId`.
4. Adding or removing a device after export requires re-exporting all devices under the updated frozen setup.

## Consequences
- **Positive:** Guarantees all merged packages and the coordinator share the exact same pre-tally device trust anchor.
- **Tradeoff:** Late enrollment of an additional device requires re-exporting from already-counted devices before merging.
