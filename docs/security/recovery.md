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

## Data Deletion & Retention (C4)
Browsers cannot guarantee cryptographic or physical secure deletion of flash/disk blocks. Farz documents retention boundaries clearly rather than claiming secure erasure:
1. **What "Reset" (`تصفير`) Removes:**
   - Clears `farz_election_app_v3` from `localStorage`, clears `events`, `snapshots`, and `settings` (including `app_lock`) from `IndexedDB` (`farz_app_db_v1`), and clears key rotation markers.
2. **What Remains Outside the Browser:**
   - Any exported JSON, CSV, or HTML/PDF files already saved to USB drives, downloads folders, or copied to coordinator/backup devices remain intact until manually deleted by the committee.
3. **Manual Deletion & Multi-Device Risk:**
   - Delete exported files manually from Downloads, Trash/Recycle Bin, and all USB drives after final archival, and verify all participating devices and coordinator backups are included when retiring election data.
