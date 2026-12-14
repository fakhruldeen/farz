/**
 * Physical paper-ballot reconciliation per box.
 * Blocks final approval on missing count or unresolved mismatch.
 */

/**
 * Evaluates reconciliation status across all boxes.
 * @param {Array<{id: string, name: string}>} boxes
 * @param {Array<{boxId: string}>} ballots
 * @param {Record<string, { physicalCount?: number|null, overrideReason?: string, updatedAt?: string }>} reconciliation
 * @returns {{ allClear: boolean, boxes: Array<object>, blockingReasons: string[] }}
 */
export function evaluateReconciliation(boxes, ballots, reconciliation = {}) {
  const boxList = Array.isArray(boxes) ? boxes : [];
  const ballotList = Array.isArray(ballots) ? ballots : [];
  const recMap = reconciliation && typeof reconciliation === 'object' ? reconciliation : {};

  const results = [];
  const blockingReasons = [];

  for (const box of boxList) {
    const recordedCount = ballotList.filter((b) => b.boxId === box.id).length;
    const entry = recMap[box.id] || {};
    const hasPhysical = typeof entry.physicalCount === 'number' && Number.isInteger(entry.physicalCount) && entry.physicalCount >= 0;
    const physicalCount = hasPhysical ? entry.physicalCount : null;
    const diff = hasPhysical ? recordedCount - physicalCount : null;
    const overrideReason = typeof entry.overrideReason === 'string' ? entry.overrideReason.trim() : '';

    let status = 'missing';
    if (!hasPhysical) {
      status = 'missing';
      blockingReasons.push(`لم يتم إدخال عدد الأوراق الورقية الفعلي للصندوق "${box.name}".`);
    } else if (diff === 0) {
      status = 'matched';
    } else if (overrideReason.length > 0) {
      status = 'mismatch_overridden';
    } else {
      status = 'mismatch_blocked';
      blockingReasons.push(
        `يوجد فرق في "${box.name}": المسجل (${recordedCount}) مقابل الورقي (${physicalCount}). يلزم كتابة سبب التجاوز قبل الاعتماد.`
      );
    }

    results.push({
      boxId: box.id,
      boxName: box.name,
      recordedCount,
      physicalCount,
      diff,
      status,
      overrideReason
    });
  }

  return {
    allClear: blockingReasons.length === 0,
    boxes: results,
    blockingReasons
  };
}
