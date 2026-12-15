/**
 * Strict input validation for imported JSON files (v2 packages and legacy v3 backups).
 * Treats every imported file as untrusted input.
 */

import { validateOfficesAndLists } from './officesLists.js';

export const MAX_IMPORT_FILE_BYTES = 50 * 1024 * 1024;
export const MAX_JSON_DEPTH = 32;
export const MAX_IMPORT_ARRAY_LENGTH = 200000;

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
  'SCHEMA_V2_OVERRIDE',
  'STATUS_OVERRIDE',
  'CHAIN_HEAD_OVERRIDE',
  'KEY_RESTORED',
  'TIE_DECISION',
  'OFFICE_ACCLAIMED'
]);

/**
 * Parses JSON text after enforcing maximum byte size, nesting depth, and array length limits.
 * @param {string} rawText
 * @param {{ maxBytes?: number, maxDepth?: number, maxArrayLength?: number }} [opts]
 * @returns {{ ok: boolean, value?: unknown, error?: string }}
 */
export function safeJsonParseWithLimits(rawText, opts = {}) {
  const maxBytes = opts.maxBytes ?? MAX_IMPORT_FILE_BYTES;
  const maxDepth = opts.maxDepth ?? MAX_JSON_DEPTH;
  const maxArrayLength = opts.maxArrayLength ?? MAX_IMPORT_ARRAY_LENGTH;

  if (typeof rawText !== 'string') {
    return { ok: false, error: 'محتوى الملف غير صالح.' };
  }
  const byteLen = new TextEncoder().encode(rawText).length;
  if (byteLen > maxBytes) {
    const mb = (maxBytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, '');
    return { ok: false, error: `حجم الملف يتجاوز الحد الأقصى المسموح به (${mb} ميجابايت).` };
  }

  // Linear bracket depth scan before JSON.parse to prevent stack exhaustion
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = 0; i < rawText.length; i++) {
    const ch = rawText[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === '{' || ch === '[') {
      depth++;
      if (depth > maxDepth) {
        return { ok: false, error: `عمق بنية JSON يتجاوز الحد الأقصى المسموح به (${maxDepth}).` };
      }
    } else if (ch === '}' || ch === ']') {
      depth = Math.max(0, depth - 1);
    }
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (_e) {
    return { ok: false, error: 'تعذر تحليل ملف JSON؛ تأكد من سلامة تنسيق الملف.' };
  }

  const stack = [parsed];
  while (stack.length > 0) {
    const cur = stack.pop();
    if (Array.isArray(cur)) {
      if (cur.length > maxArrayLength) {
        return { ok: false, error: `طول المصفوفة داخل الملف يتجاوز الحد الأقصى المسموح به (${maxArrayLength}).` };
      }
      for (let i = 0; i < cur.length; i++) {
        if (cur[i] && typeof cur[i] === 'object') stack.push(cur[i]);
      }
    } else if (cur && typeof cur === 'object') {
      const vals = Object.values(cur);
      for (let i = 0; i < vals.length; i++) {
        if (vals[i] && typeof vals[i] === 'object') stack.push(vals[i]);
      }
    }
  }

  return { ok: true, value: parsed };
}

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

  // Offices & Lists
  const officeIdSet = new Set();
  const rawOffices = source.offices !== undefined ? source.offices : source.settings?.offices;
  if (rawOffices !== undefined) {
    if (!Array.isArray(rawOffices)) {
      errors.push('قائمة المناصب (offices) غير صالحة.');
    } else {
      rawOffices.forEach((off, idx) => {
        if (!off || typeof off !== 'object') {
          errors.push(`بيانات المنصب رقم ${idx + 1} غير صالحة.`);
          return;
        }
        if (!isValidSafeId(off.id)) {
          errors.push(`معرّف المنصب رقم ${idx + 1} غير صالح.`);
        } else if (officeIdSet.has(off.id)) {
          errors.push(`معرّف المنصب (${off.id}) مكرر.`);
        } else {
          officeIdSet.add(off.id);
        }
        if (typeof off.nameAr !== 'string' || !off.nameAr.trim()) {
          errors.push(`اسم المنصب رقم ${idx + 1} مفقود.`);
        }
      });
    }
  }

  const listIdSet = new Set();
  const rawLists = source.lists !== undefined ? source.lists : source.settings?.lists;
  if (rawLists !== undefined) {
    if (!Array.isArray(rawLists)) {
      errors.push('قائمة القوائم الانتخابية (lists) غير صالحة.');
    } else {
      rawLists.forEach((lst, idx) => {
        if (!lst || typeof lst !== 'object') {
          errors.push(`بيانات القائمة رقم ${idx + 1} غير صالحة.`);
          return;
        }
        if (!isValidSafeId(lst.id)) {
          errors.push(`معرّف القائمة رقم ${idx + 1} غير صالح.`);
        } else if (listIdSet.has(lst.id)) {
          errors.push(`معرّف القائمة (${lst.id}) مكرر.`);
        } else {
          listIdSet.add(lst.id);
        }
        if (typeof lst.nameAr !== 'string' || !lst.nameAr.trim()) {
          errors.push(`اسم القائمة رقم ${idx + 1} مفقود.`);
        }
        if (lst.candidateIds !== undefined) {
          if (!Array.isArray(lst.candidateIds)) {
            errors.push(`مرشحو القائمة رقم ${idx + 1} يجب أن يكونوا مصفوفة.`);
          } else {
            for (const cid of lst.candidateIds) {
              if (typeof cid !== 'string' || !candidateIdSet.has(cid)) {
                errors.push(`القائمة رقم ${idx + 1} تشير إلى مرشح غير موجود (${String(cid)}).`);
                break;
              }
            }
          }
        }
      });
    }
  }

  if (Array.isArray(rawOffices) || Array.isArray(rawLists)) {
    const relCheck = validateOfficesAndLists({
      offices: Array.isArray(rawOffices) ? rawOffices : [],
      lists: Array.isArray(rawLists) ? rawLists : [],
      candidates: Array.isArray(source.candidates) ? source.candidates : []
    });
    if (!relCheck.valid) {
      errors.push(...relCheck.errors);
    }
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
        if (bal.listIds !== undefined) {
          if (!Array.isArray(bal.listIds)) {
            errors.push(`قائمة اختيارات القوائم في الورقة رقم ${idx + 1} غير صالحة.`);
          } else {
            for (const lid of bal.listIds) {
              if (typeof lid !== 'string' || !listIdSet.has(lid)) {
                errors.push(`الورقة رقم ${idx + 1} تشير إلى قائمة غير موجودة (${String(lid)}).`);
                break;
              }
            }
          }
        }
        if (bal.officeId !== undefined && bal.officeId !== '' && (typeof bal.officeId !== 'string' || (officeIdSet.size > 0 && !officeIdSet.has(bal.officeId)))) {
          errors.push(`الورقة رقم ${idx + 1} تشير إلى منصب غير موجود (${String(bal.officeId)}).`);
        }
        if (bal.officeEntries !== undefined) {
          if (!Array.isArray(bal.officeEntries)) {
            errors.push(`تفصيل المناصب في الورقة رقم ${idx + 1} غير صالح.`);
          } else {
            for (const ent of bal.officeEntries) {
              if (!ent || typeof ent !== 'object' || !isValidSafeId(ent.officeId) || (officeIdSet.size > 0 && !officeIdSet.has(ent.officeId))) {
                errors.push(`الورقة رقم ${idx + 1} تتضمن مدخل منصب غير صالح.`);
                break;
              }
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
        if (ev.type === 'BALLOT_ADD' && ev.payload) {
          if (Array.isArray(ev.payload.candidateIds)) {
            for (const cid of ev.payload.candidateIds) {
              if (!candidateIdSet.has(cid)) {
                errors.push(`حدث إضافة ورقة رقم ${idx + 1} يشير إلى مرشح غير موجود (${String(cid)}).`);
                break;
              }
            }
          }
          if (Array.isArray(ev.payload.listIds)) {
            for (const lid of ev.payload.listIds) {
              if (!listIdSet.has(lid)) {
                errors.push(`حدث إضافة ورقة رقم ${idx + 1} يشير إلى قائمة غير موجودة (${String(lid)}).`);
                break;
              }
            }
          }
          if (ev.payload.officeId && officeIdSet.size > 0 && !officeIdSet.has(ev.payload.officeId)) {
            errors.push(`حدث إضافة ورقة رقم ${idx + 1} يشير إلى منصب غير موجود (${String(ev.payload.officeId)}).`);
          }
        }
        if (ev.type === 'TIE_DECISION') {
          const p = ev.payload;
          if (!p || typeof p !== 'object' || !isValidSafeId(p.officeId) || !isValidSafeId(p.chosenId) || typeof p.reason !== 'string' || !p.reason.trim()) {
            errors.push(`حدث قرار حسم التعادل رقم ${idx + 1} غير مكتمل أو غير صالح.`);
          } else if (officeIdSet.size > 0 && p.officeId !== 'office_default' && !officeIdSet.has(p.officeId)) {
            errors.push(`حدث قرار حسم التعادل رقم ${idx + 1} يشير إلى منصب غير موجود (${p.officeId}).`);
          } else if (!candidateIdSet.has(p.chosenId) && !listIdSet.has(p.chosenId)) {
            errors.push(`حدث قرار حسم التعادل رقم ${idx + 1} يشير إلى مرشح/قائمة غير موجودة (${p.chosenId}).`);
          }
        }
      });
    }
  }

  return { valid: errors.length === 0, errors, format };
}
