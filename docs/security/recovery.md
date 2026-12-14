# Mid-Count Device Failure & Paper Recovery Procedure

## Context
Farz enforces **one ballot box per offline device** during counting. If a counting device fails mid-count (battery loss, hardware failure, browser crash, or cleared IndexedDB site data), follow this committee recovery procedure.

## Recovery Steps
1. **Do Not Discard Paper Ballots:** Physical paper ballots remain the sole authoritative source of truth.
2. **If a Recent Signed JSON Export Exists:**
   - Check the last exported JSON file's `events` count and `chainHead`.
   - Resume counting only the remaining uncounted paper ballots on a replacement device (or re-count the entire box on a replacement device if uncertain).
3. **If No Usable Export Exists (or Key Was Lost / `KEY_ROTATED`):**
   - Enroll the replacement device (or re-enroll the rotated key) on the coordinator's `deviceKeyRegistry` if before tally freeze, or re-count the box cleanly on a pre-enrolled backup device.
   - Never use an unverified unsigned export unless the committee explicitly authorizes an `unsignedOverrides` exception with a typed reason and reconciles every paper ballot on the coordinator.
4. **Coordinator Reconciliation:**
   - On the coordinator device, enter the physical paper count for the recovered box independently and verify it matches the merged count before final approval.
