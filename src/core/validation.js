/**
 * Strict input validation for imported JSON files (v2 packages and legacy v3 backups).
 * Treats every imported file as untrusted input.
 */

const SAFE_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;
const HEX64_RE = /^[0-9a-f]{64}$/;
const VALID_BALLOT_TYPES = new Set(['valid', 'blank', 'invalid']);
const VALID_MIN_VOTES_TYPES = new Set(['none', 'fixed', 'pct_attendees', 'pct_eligible', 'pct_valid']);
const VALID_EVENT_TYPES = new Set([
  'BALLOT_ADD',
  'BALLOT_VOID',
  'TALLY_PAUSE',
  'TALLY_RESUME',
  'TALLY_FINISH',
  'TALLY_REOPEN',
  'RESULT_APPROVE',
  'RECONCILIATION_SET',
  'RECONCILIATION_OVERRIDE',
  'KEY_ROTATED',
  'UNSIGNED_EXPORT_OVERRIDE',
  'SCHEMA_V2_OVERRIDE'
]);

export function isValidSafeId(id) {
  return typeof id === 'string' && SAFE_ID_RE.test(id);
}

/**
 * Validates election settings object.
 * @param {unknown} settings
 * @returns {string[]}
 */
export function validateSettings(settings) {
  const errors = [];
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
    errors.push('إعدادات الانتخابات مفقودة أو غير صالحة.');
    return errors;
  }
  if (settings.winnersCount !== undefined) {
    const wc = Number(settings.winnersCount);
    if (!Number.isInteger(wc) || wc < 1) {
      errors.push('عدد الناجحين المطلوب يجب أن يكون عدداً صحيحاً موجباً.');
    }
  }
  if (settings.ballotChoicesMode !== undefined && settings.ballotChoicesMode !== 'range' && settings.ballotChoicesMode !== 'exact') {
    errors.push('نمط اختيارات الورقة غير صالح.');
  }
  if (settings.minVotesType !== undefined && !VALID_MIN_VOTES_TYPES.has(settings.minVotesType)) {
    errors.push('نوع الحد الأدنى للأصوات غير صالح.');
  }
  for (const k of ['eligibleVoters', 'minChoices', 'maxChoices', 'exactChoices', 'quorumMinAttendees']) {
    if (settings[k] !== undefined && settings[k] !== '') {
      const val = Number(settings[k]);
      if (!Number.isFinite(val) || val < 0) {
        errors.push(`قيمة الإعداد (${k}) يجب أن تكون رقماً غير سالب.`);
      }
    }
  }
  return errors;
}

/**
 * Validates candidates, boxes, ballots, and optional v2 event log.
 * @param {unknown} raw
 * @returns {{ valid: boolean, errors: string[], format: 'v2' | 'legacy' | 'invalid' }}
 */
export function validateImportedPayload(raw) {
  const errors = [];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, errors: ['الملف المستورد لا يحتوي على كائن JSON صالح.'], format: 'invalid' };
  }

  const isV2 = raw.schemaVersion === 2 || raw.schemaVersion === 3;
  const source = (!isV2 && raw.data && typeof raw.data === 'object') ? raw.data : raw;
  const format = isV2 ? `v${raw.schemaVersion}` : 'legacy';

  if (isV2) {
    if (typeof source.deviceId !== 'string' || source.deviceId.trim().length < 4) {
      errors.push('معرّف الجهاز (deviceId) مفقود أو غير صالح.');
    }
    if (!Array.isArray(source.boxIds) || source.boxIds.length === 0) {
      errors.push('قائمة معرفات الصناديق (boxIds) مفقودة أو فارغة.');
    } else {
      for (const bid of source.boxIds) {
        if (!isValidSafeId(bid)) {
          errors.push(`معرّف الصندوق (${String(bid)}) غير صالح.`);
        }
      }
    }
    if (typeof source.settingsFingerprint !== 'string' || !HEX64_RE.test(source.settingsFingerprint)) {
      errors.push('بصمة الإعدادات (settingsFingerprint) مفقودة أو غير صالحة.');
    }
    if (typeof source.chainHead !== 'string' || !HEX64_RE.test(source.chainHead)) {
      errors.push('رأس سلسلة الأحداث (chainHead) مفقود أو غير صالح.');
    }
  }

  // Settings
  if (source.settings !== undefined || isV2) {
    errors.push(...validateSettings(source.settings));
  }

  // Candidates
  const candidateIdSet = new Set();
  if (!Array.isArray(source.candidates)) {
    errors.push('قائمة المرشحين غير صالحة أو مفقودة.');
  } else {
    source.candidates.forEach((c, idx) => {
      if (!c || typeof c !== 'object') {
        errors.push(`بيانات المرشح رقم ${idx + 1} غير صالحة.`);
        return;
      }
      if (!isValidSafeId(c.id)) {
        errors.push(`معرّف المرشح رقم ${idx + 1} غير صالح.`);
      } else if (candidateIdSet.has(c.id)) {
        errors.push(`معرّف المرشح (${c.id}) مكرر.`);
      } else {
        candidateIdSet.add(c.id);
      }
      if (typeof c.name !== 'string' || !c.name.trim()) {
        errors.push(`اسم المرشح رقم ${idx + 1} مفقود.`);
      }
    });
  }

  // Boxes
  const boxIdSet = new Set();
  if (source.boxes !== undefined) {
    if (!Array.isArray(source.boxes)) {
      errors.push('قائمة الصناديق غير صالحة.');
    } else {
      source.boxes.forEach((b, idx) => {
        if (!b || typeof b !== 'object') {
          errors.push(`بيانات الصندوق رقم ${idx + 1} غير صالحة.`);
          return;
        }
        if (!isValidSafeId(b.id)) {
          errors.push(`معرّف الصندوق رقم ${idx + 1} غير صالح.`);
        } else if (boxIdSet.has(b.id)) {
          errors.push(`معرّف الصندوق (${b.id}) مكرر.`);
        } else {
          boxIdSet.add(b.id);
        }
        if (typeof b.name !== 'string' || !b.name.trim()) {
          errors.push(`اسم الصندوق رقم ${idx + 1} مفقود.`);
        }
      });
    }
  }
  if (boxIdSet.size === 0 && !isV2) {
    boxIdSet.add('box_1');
  }

  // Ballots
  if (source.ballots !== undefined) {
    if (!Array.isArray(source.ballots)) {
      errors.push('قائمة الأوراق (ballots) غير صالحة.');
    } else {
      source.ballots.forEach((bal, idx) => {
        if (!bal || typeof bal !== 'object') {
          errors.push(`الورقة رقم ${idx + 1} غير صالحة.`);
          return;
        }
        if (!isValidSafeId(bal.id)) {
          errors.push(`معرّف الورقة رقم ${idx + 1} غير صالح.`);
        }
        if (!VALID_BALLOT_TYPES.has(bal.type)) {
          errors.push(`نوع الورقة رقم ${idx + 1} غير صالح.`);
        }
        if (!Array.isArray(bal.candidateIds)) {
          errors.push(`قائمة اختيارات المرشحين في الورقة رقم ${idx + 1} غير صالحة.`);
        } else {
          for (const cid of bal.candidateIds) {
            if (typeof cid !== 'string' || !candidateIdSet.has(cid)) {
              errors.push(`الورقة رقم ${idx + 1} تشير إلى معرّف مرشح غير موجود (${String(cid)}).`);
              break;
            }
          }
        }
        if (bal.boxId !== undefined && (typeof bal.boxId !== 'string' || !boxIdSet.has(bal.boxId))) {
          errors.push(`الورقة رقم ${idx + 1} تشير إلى صندوق غير موجود (${String(bal.boxId)}).`);
        }
      });
    }
  }

  // Events (mandatory for v2)
  if (isV2) {
    if (!Array.isArray(source.events)) {
      errors.push('سجل الأحداث (events) مفقود في حزمة الإصدار الثاني.');
    } else {
      source.events.forEach((ev, idx) => {
        if (!ev || typeof ev !== 'object') {
          errors.push(`الحدث رقم ${idx + 1} غير صالح.`);
          return;
        }
        if (!Number.isInteger(ev.seq) || ev.seq < 1) {
          errors.push(`رقم تسلسل الحدث (${idx + 1}) غير صالح.`);
        }
        if (!VALID_EVENT_TYPES.has(ev.type)) {
          errors.push(`نوع الحدث (${String(ev.type)}) غير معروف.`);
        }
        if (typeof ev.prevHash !== 'string' || !HEX64_RE.test(ev.prevHash)) {
          errors.push(`تجزئة الحدث السابق للحدث رقم ${idx + 1} غير صالحة.`);
        }
        if (typeof ev.hash !== 'string' || !HEX64_RE.test(ev.hash)) {
          errors.push(`تجزئة الحدث رقم ${idx + 1} غير صالحة.`);
        }
        if (ev.boxId !== null && ev.boxId !== undefined && !boxIdSet.has(ev.boxId)) {
          errors.push(`الحدث رقم ${idx + 1} يشير إلى صندوق غير موجود (${String(ev.boxId)}).`);
        }
        if (ev.type === 'BALLOT_ADD' && ev.payload && Array.isArray(ev.payload.candidateIds)) {
          for (const cid of ev.payload.candidateIds) {
            if (!candidateIdSet.has(cid)) {
              errors.push(`حدث إضافة ورقة رقم ${idx + 1} يشير إلى مرشح غير موجود (${String(cid)}).`);
              break;
            }
          }
        }
      });
    }
  }

  return { valid: errors.length === 0, errors, format };
}
