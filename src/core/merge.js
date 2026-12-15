import { verifyPayloadSignature, computeJwkThumbprint, canonicalJson } from './crypto.js';
import { verifyEventChain, deriveBallotsFromEvents, deriveStatusOverridesFromEvents, deriveTieDecisionsFromEvents } from './eventLog.js';
import { EXPORT_SCHEMA_VERSION, computeSettingsFingerprint, buildExportSignaturePayload, computeBoxCloseReceipt } from './exportPackage.js';
import { validateImportedPayload } from './validation.js';
import { computeResultsData } from './counting.js';
import { computeMultiOfficeResults } from './officesLists.js';

/**
 * Verifies and merges multiple v2 device export packages into one unified election state.
 * Rejects duplicate boxIds, settings mismatches, broken event chains, bad signatures,
 * and invalid schemas. Never picks a winner on conflict.
 *
 * @param {Array<object>} packages
 * @returns {Promise<{ ok: boolean, errors: string[], warnings: string[], mergedState?: object, results?: object, sources?: Array }>}
 */
export async function mergeDevicePackages(packages, options = {}) {
  const errors = [];
  const warnings = [];
  const sameDeviceConflicts = [];

  if (!Array.isArray(packages) || packages.length === 0) {
    return { ok: false, errors: ['يرجى اختيار ملف واحد على الأقل للدمج.'], warnings };
  }

  if (!Array.isArray(options.deviceKeyRegistry)) {
    return {
      ok: false,
      errors: ['سجل مفاتيح الأجهزة الموثوقة مفقود لدى المنسق؛ يجب تمرير سجل الأجهزة المعتمد للدمج.'],
      warnings
    };
  }

  const normalizeRegistryForBinding = (list) => (Array.isArray(list) ? list : [])
    .filter((e) => e && typeof e.deviceId === 'string' && typeof e.thumbprint === 'string')
    .map((e) => ({ deviceId: e.deviceId.trim(), thumbprint: e.thumbprint.trim() }))
    .sort((a, b) => (a.deviceId < b.deviceId ? -1 : a.deviceId > b.deviceId ? 1 : (a.thumbprint < b.thumbprint ? -1 : a.thumbprint > b.thumbprint ? 1 : 0)));

  const findFirstRegistryMismatch = (coordList, pkgList) => {
    const coordById = new Map(coordList.map((e) => [e.deviceId, e.thumbprint]));
    const pkgById = new Map(pkgList.map((e) => [e.deviceId, e.thumbprint]));
    for (const [id, thumb] of coordById.entries()) {
      if (!pkgById.has(id) || pkgById.get(id) !== thumb) return id;
    }
    for (const id of pkgById.keys()) {
      if (!coordById.has(id)) return id;
    }
    return 'غير معروف';
  };

  let baselineFingerprint = null;
  let baselineAppVersion = null;
  const verifiedPackages = [];
  const registryList = options.deviceKeyRegistry;
  const normalizedCoordRegistry = normalizeRegistryForBinding(registryList);
  const coordRegistryCanonical = canonicalJson(normalizedCoordRegistry);
  const registryMap = new Map(
    registryList
      .filter((e) => e && typeof e.deviceId === 'string' && typeof e.thumbprint === 'string')
      .map((e) => [e.deviceId.trim(), e])
  );

  for (let i = 0; i < packages.length; i++) {
    const pkg = packages[i];
    const fileLabel = `ملف #${i + 1}`;

    if (!pkg || typeof pkg !== 'object') {
      errors.push(`${fileLabel}: حزمة غير صالحة.`);
      continue;
    }

    if (pkg.schemaVersion !== EXPORT_SCHEMA_VERSION) {
      errors.push(`${fileLabel}: إصدار المخطط غير مدعوم للدمج (المطلوب schemaVersion=${EXPORT_SCHEMA_VERSION} فقط؛ الحزم القديمة v2 غير مقبولة).`);
      continue;
    }

    const val = validateImportedPayload(pkg);
    if (!val.valid) {
      errors.push(`${fileLabel}: ${val.errors[0]}`);
      continue;
    }

    const recomputedFp = await computeSettingsFingerprint(pkg.settings, pkg.candidates);
    if (recomputedFp !== pkg.settingsFingerprint) {
      errors.push(`${fileLabel}: بصمة الإعدادات لا تطابق الإعدادات والمرشحين داخل الملف.`);
      continue;
    }

    const normalizedPkgRegistry = normalizeRegistryForBinding(pkg.settings?.deviceKeyRegistry);
    if (canonicalJson(normalizedPkgRegistry) !== coordRegistryCanonical) {
      const mismatchDevice = findFirstRegistryMismatch(normalizedCoordRegistry, normalizedPkgRegistry);
      errors.push(`${fileLabel}: سجل الأجهزة الموثوقة في الملف لا يطابق سجل المنسق (أول جهاز مختلف: ${mismatchDevice}). يجب توحيد السجل وإعادة تصدير جميع الأجهزة.`);
      continue;
    }
    if (baselineFingerprint === null) {
      baselineFingerprint = recomputedFp;
    } else if (recomputedFp !== baselineFingerprint) {
      errors.push(`${fileLabel}: اختلاف ضوابط التصويت أو قائمة المرشحين عن الملفات الأخرى (settingsFingerprint mismatch).`);
      continue;
    }

    if (baselineAppVersion === null) {
      baselineAppVersion = pkg.appVersion || 'unknown';
    } else if ((pkg.appVersion || 'unknown') !== baselineAppVersion) {
      errors.push(`${fileLabel}: إصدار التطبيق (${pkg.appVersion || 'unknown'}) يختلف عن الملف الأول (${baselineAppVersion}) — يجب توحيد إصدار التطبيق عبر جميع الأجهزة.`);
      continue;
    }

    const pkgBoxIdSet = new Set(pkg.boxIds);
    let boxOwnershipFailed = false;
    for (const ev of pkg.events || []) {
      if (ev && ev.boxId !== null && ev.boxId !== undefined && ev.boxId !== '' && !pkgBoxIdSet.has(ev.boxId)) {
        errors.push(`${fileLabel}: الحدث #${ev.seq} (${ev.type}) يشير إلى صندوق (${ev.boxId}) خارج قائمة boxIds المصرح بها للملف.`);
        boxOwnershipFailed = true;
        break;
      }
    }
    if (boxOwnershipFailed) continue;

    const chainCheck = await verifyEventChain(pkg.events);
    if (!chainCheck.valid) {
      errors.push(`${fileLabel}: فشل التحقق من سلسلة الأحداث (${chainCheck.error}).`);
      continue;
    }
    if (chainCheck.chainHead !== pkg.chainHead) {
      errors.push(`${fileLabel}: رأس سلسلة الأحداث (chainHead) لا يطابق نهاية السجل.`);
      continue;
    }

    const sig = pkg.signature;
    if (!sig || typeof sig !== 'object') {
      errors.push(`${fileLabel}: بيانات التوقيع مفقودة.`);
      continue;
    }
    let unsignedOverrideReason = '';
    if (sig.status === 'signed') {
      const pkgThumbprint = await computeJwkThumbprint(sig.publicKeyJwk);
      const trustedEntry = registryMap.get(pkg.deviceId);
      if (!trustedEntry) {
        errors.push(`${fileLabel}: الجهاز (${pkg.deviceId}) غير مسجل في سجل المفاتيح الموثوقة للجنة.`);
        continue;
      }
      if (!pkgThumbprint || trustedEntry.thumbprint !== pkgThumbprint) {
        errors.push(`${fileLabel}: بصمة المفتاح العام للجهاز (${pkg.deviceId}) لا تطابق المفتاح المسجل في سجل الثقة.`);
        continue;
      }
      const verificationKey = trustedEntry.publicKeyJwk || sig.publicKeyJwk;
      const payloadStr = buildExportSignaturePayload(pkg);
      const sigOk = await verifyPayloadSignature(payloadStr, sig.value, verificationKey);
      if (!sigOk) {
        errors.push(`${fileLabel}: التوقيع الرقمي للملف غير صالح أو تم التلاعب بالبيانات.`);
        continue;
      }
    } else if (sig.status === 'unsigned') {
      const ov = options.unsignedOverrides && options.unsignedOverrides[pkg.deviceId];
      unsignedOverrideReason = ov && typeof ov.reason === 'string' ? ov.reason.trim() : '';
      if (!unsignedOverrideReason) {
        errors.push(`${fileLabel} (جهاز ${pkg.deviceId}): الملف غير موقّع رقمياً؛ يُرفض الدمج إلا بتجاوز صريح ومسبب من المنسق.`);
        continue;
      }
      warnings.push(`${fileLabel} (جهاز ${pkg.deviceId}): تم قبول ملف غير موقّع بتجاوز صريح من المنسق (${unsignedOverrideReason}).`);
    } else {
      errors.push(`${fileLabel}: حالة توقيع غير معروفة.`);
      continue;
    }

    // H1: Derive statusOverrides and tieDecisions from events only and reject loose/mismatched fields
    const derivedOverrides = deriveStatusOverridesFromEvents(pkg.events);
    const rawOverrides = (pkg.statusOverrides && typeof pkg.statusOverrides === 'object' && !Array.isArray(pkg.statusOverrides))
      ? Object.fromEntries(Object.entries(pkg.statusOverrides).filter(([, v]) => v && v !== 'auto'))
      : {};
    if (canonicalJson(rawOverrides) !== canonicalJson(derivedOverrides)) {
      errors.push(`${fileLabel}: تعديلات حالات المرشحين (statusOverrides) لا تطابق أحداث STATUS_OVERRIDE في السجل.`);
      continue;
    }

    const derivedTieDecisions = deriveTieDecisionsFromEvents(pkg.events);
    const rawTieDecisions = (pkg.tieDecisions && typeof pkg.tieDecisions === 'object' && !Array.isArray(pkg.tieDecisions))
      ? Object.fromEntries(Object.entries(pkg.tieDecisions).filter(([, v]) => v && typeof v === 'object' && v.chosenId))
      : {};
    if (Object.keys(rawTieDecisions).length !== Object.keys(derivedTieDecisions).length ||
        Object.entries(rawTieDecisions).some(([offId, dec]) =>
          !derivedTieDecisions[offId] ||
          derivedTieDecisions[offId].chosenId !== dec.chosenId ||
          derivedTieDecisions[offId].reason !== dec.reason
        )) {
      errors.push(`${fileLabel}: قرارات حسم التعادل (tieDecisions) لا تطابق أحداث TIE_DECISION في السجل.`);
      continue;
    }

    // H3: Verify coordinator-entered box close receipts (chainHead, eventCount, checksum) if supplied
    const expectedReceipts = options.expectedBoxReceipts && typeof options.expectedBoxReceipts === 'object'
      ? options.expectedBoxReceipts
      : null;
    if (expectedReceipts) {
      const receipt = await computeBoxCloseReceipt({ chainHead: pkg.chainHead, eventCount: (pkg.events || []).length });
      let receiptFailed = false;
      for (const boxId of pkg.boxIds) {
        const exp = expectedReceipts[boxId];
        if (!exp || typeof exp !== 'object') continue;
        const headMismatch = exp.chainHead && String(exp.chainHead).trim().toLowerCase() !== receipt.chainHead.toLowerCase();
        const countMismatch = exp.eventCount !== undefined && exp.eventCount !== null && Number(exp.eventCount) !== receipt.eventCount;
        const checksumMismatch = exp.checksum && String(exp.checksum).trim().toUpperCase() !== receipt.checksum;
        if (headMismatch || countMismatch || checksumMismatch) {
          const ovReason = typeof exp.overrideReason === 'string' ? exp.overrideReason.trim() : '';
          if (!ovReason) {
            errors.push(`${fileLabel} (صندوق ${boxId}): عدم تطابق إيصال إغلاق الصندوق (chainHead / عدد الأحداث / رمز التحقق) مع الملف المُصدّر.`);
            receiptFailed = true;
            break;
          }
          warnings.push(`${fileLabel} (صندوق ${boxId}): تم تجاوز فرق إيصال إغلاق الصندوق بمبرر مسجل (${ovReason}).`);
        }
      }
      if (receiptFailed) continue;
    }

    verifiedPackages.push({ pkg, fileLabel, unsignedOverrideReason, derivedOverrides, derivedTieDecisions });
  }

  if (errors.length > 0) {
    return { ok: false, errors, warnings };
  }

  // Deduplicate same-device exports (if newer export replaces earlier one) and detect cross-device box conflicts
  const byDevice = new Map();
  for (const entry of verifiedPackages) {
    const devId = entry.pkg.deviceId;
    if (!byDevice.has(devId)) {
      byDevice.set(devId, entry);
      continue;
    }
    const prevEntry = byDevice.get(devId);
    const prevTime = Date.parse(prevEntry.pkg.exportedAt || '') || 0;
    const currTime = Date.parse(entry.pkg.exportedAt || '') || 0;
    const isCurrNewer = currTime > prevTime || (currTime === prevTime && entry.pkg.events.length >= prevEntry.pkg.events.length);
    const newer = isCurrNewer ? entry : prevEntry;
    const older = isCurrNewer ? prevEntry : entry;

    sameDeviceConflicts.push({
      deviceId: devId,
      boxIds: [...newer.pkg.boxIds],
      olderExportedAt: older.pkg.exportedAt || '',
      newerExportedAt: newer.pkg.exportedAt || ''
    });

    if (options.allowSameDeviceReplace) {
      byDevice.set(devId, newer);
      warnings.push(`تم استبدال التصدير الأقدم للجهاز (${devId}) بالتصدير الأحدث (${newer.pkg.exportedAt || ''}).`);
    }
  }

  if (sameDeviceConflicts.length > 0 && !options.allowSameDeviceReplace) {
    return {
      ok: false,
      needsConfirmation: true,
      sameDeviceConflicts,
      errors: [
        `تم اكتشاف أكثر من ملف تصدير لنفس الجهاز (${sameDeviceConflicts.map((c) => c.deviceId).join(', ')}) لنفس الصندوق. هل تريد استبدال التصدير الأقدم بالتصدير الأحدث؟`
      ],
      warnings
    };
  }

  const seenBoxIds = new Map(); // boxId -> { deviceId, boxName }
  const mergedBoxes = [];
  const mergedBallots = [];
  const mergedCommittee = [];
  const mergedObservers = [];
  const mergedPauseLogs = [];
  const mergedWorkflowLogs = [];
  const mergedReconciliation = {};
  const deviceReportedReconciliation = {};
  const mergedStatusOverrides = {};
  const mergedTieDecisions = {};
  const sources = [];

  const seenCommitteeIds = new Set();
  const seenObserverIds = new Set();

  for (const { pkg, fileLabel, unsignedOverrideReason, derivedOverrides, derivedTieDecisions } of byDevice.values()) {
    const pkgBoxMap = new Map((pkg.boxes || []).map((b) => [b.id, b]));
    let boxConflict = false;
    for (const boxId of pkg.boxIds) {
      if (seenBoxIds.has(boxId)) {
        const prev = seenBoxIds.get(boxId);
        const boxName = pkgBoxMap.get(boxId)?.name || boxId;
        errors.push(`تعارض صناديق: الصندوق "${boxName}" (${boxId}) موجود في ملف الجهاز (${prev.deviceId}) وفي ${fileLabel} (${pkg.deviceId}).`);
        boxConflict = true;
      }
    }
    if (boxConflict) continue;

    for (const boxId of pkg.boxIds) {
      const boxObj = pkgBoxMap.get(boxId);
      if (boxObj) {
        seenBoxIds.set(boxId, { deviceId: pkg.deviceId, boxName: boxObj.name });
        mergedBoxes.push(boxObj);
      }
    }

    const pkgBoxIdSet = new Set(pkg.boxIds);
    const derived = deriveBallotsFromEvents(pkg.events);
    const outOfBoundsBallot = derived.ballots.find((b) => !pkgBoxIdSet.has(b.boxId));
    if (outOfBoundsBallot) {
      errors.push(`${fileLabel}: ورقة اقتراع مشتقة تشير إلى صندوق (${outOfBoundsBallot.boxId}) خارج قائمة boxIds للملف.`);
      continue;
    }
    mergedBallots.push(...derived.ballots);

    for (const m of pkg.committeeMembers || []) {
      if (m && m.id && !seenCommitteeIds.has(m.id)) {
        seenCommitteeIds.add(m.id);
        mergedCommittee.push(m);
      }
    }
    for (const o of pkg.observers || []) {
      if (o && o.id && !seenObserverIds.has(o.id)) {
        seenObserverIds.add(o.id);
        mergedObservers.push(o);
      }
    }
    if (Array.isArray(pkg.pauseLogs)) mergedPauseLogs.push(...pkg.pauseLogs);
    if (Array.isArray(pkg.workflowLogs)) mergedWorkflowLogs.push(...pkg.workflowLogs);
    if (pkg.reconciliation && typeof pkg.reconciliation === 'object') {
      for (const boxId of pkg.boxIds) {
        const recEntry = pkg.reconciliation[boxId];
        if (recEntry && typeof recEntry === 'object' && typeof recEntry.physicalCount === 'number') {
          deviceReportedReconciliation[boxId] = {
            deviceId: pkg.deviceId,
            physicalCount: recEntry.physicalCount,
            overrideReason: typeof recEntry.overrideReason === 'string' ? recEntry.overrideReason : ''
          };
        }
      }
    }
    for (const [cid, ovVal] of Object.entries(derivedOverrides || {})) {
      if (mergedStatusOverrides[cid] && mergedStatusOverrides[cid] !== ovVal) {
        errors.push(`تعارض تعديلات حالات المرشحين للمرشح (${cid}) بين الأجهزة؛ يُحسم القرار مركزياً على جهاز المنسق.`);
      } else {
        mergedStatusOverrides[cid] = ovVal;
      }
    }
    for (const [offId, dec] of Object.entries(derivedTieDecisions || {})) {
      if (mergedTieDecisions[offId] && mergedTieDecisions[offId].chosenId !== dec.chosenId) {
        errors.push(`تعارض قرارات حسم التعادل للمنصب (${offId}) بين الأجهزة؛ يُحسم التعادل مركزياً على جهاز المنسق.`);
      } else {
        mergedTieDecisions[offId] = dec;
      }
    }

    const keyRotated = (pkg.events || []).some((ev) => ev.type === 'KEY_ROTATED');
    if (keyRotated) {
      warnings.push(`جهاز (${pkg.deviceId}): تم رصد إعادة توليد مفتاح التوقيع الرقمي (KEY_ROTATED) — يُرجى مراجعة المطابقة الورقية.`);
    }

    sources.push({
      deviceId: pkg.deviceId,
      boxIds: [...pkg.boxIds],
      chainHead: pkg.chainHead,
      signatureStatus: pkg.signature.status,
      unsignedOverrideReason: unsignedOverrideReason || '',
      keyRotated,
      appVersion: pkg.appVersion || 'unknown',
      exportedAt: pkg.exportedAt,
      eventCount: pkg.events.length,
      ballotCount: derived.ballots.length
    });
  }

  if (errors.length > 0) {
    return { ok: false, errors, warnings };
  }

  const first = packages[0];
  const mergedState = {
    stage: 'results',
    soundEnabled: true,
    settings: {
      ...first.settings,
      boxMode: mergedBoxes.length > 1 ? 'multiple' : (first.settings?.boxMode || 'single')
    },
    boxes: mergedBoxes,
    activeBoxId: mergedBoxes[0]?.id || 'box_1',
    candidates: first.candidates,
    ...(Array.isArray(first.offices) && first.offices.length > 0 ? { offices: first.offices } : {}),
    ...(Array.isArray(first.lists) && first.lists.length > 0 ? { lists: first.lists } : {}),
    committeeMembers: mergedCommittee,
    observers: mergedObservers,
    ballots: mergedBallots,
    statusOverrides: mergedStatusOverrides,
    ...(Object.keys(mergedTieDecisions).length > 0 ? { tieDecisions: mergedTieDecisions } : {}),
    tallyPaused: false,
    pauseLogs: mergedPauseLogs,
    tallyFinished: true,
    tallyFinishedIso: new Date().toISOString(),
    resultApproved: false,
    approvedIso: '',
    workflowLogs: mergedWorkflowLogs,
    reconciliation: mergedReconciliation,
    deviceReportedReconciliation,
    events: [],
    mergedFromSources: sources,
    mergedSettingsFingerprint: baselineFingerprint
  };

  const results = computeResultsData(mergedState);
  const multiOfficeResults = computeMultiOfficeResults(mergedState);
  return { ok: true, errors: [], warnings, mergedState, results, multiOfficeResults, sources };
}
