/**
 * Station allocation validation, voter addition/import with `parent` (التبعية)
 * station placement, per-station serial `id_station`, and statistics calculation.
 */

export function computeStationCapacity(station, totalEligible) {
  const total = Math.max(0, parseInt(totalEligible, 10) || 0);
  const mode = station?.allocationMode || 'free';
  const val = Math.max(0, Number(station?.allocationValue) || 0);
  if (mode === 'percent') {
    return total > 0 ? Math.floor((val / 100) * total) : 0;
  }
  if (mode === 'count') {
    return Math.floor(val);
  }
  return null; // free / unlimited within totalEligible
}

export function validateStationsAllocation(stations, totalEligible, totalRegisteredInTables = 0) {
  const total = Math.max(0, parseInt(totalEligible, 10) || 0);
  const regTotal = Math.max(0, parseInt(totalRegisteredInTables, 10) || 0);
  if (regTotal > 0 && total > regTotal) {
    return {
      valid: false,
      reason: 'eligible_gt_registered',
      error: `عدد من لهم حق التصويت (${total}) لا يجوز أن يكون أكبر من عدد المقيدين في الجداول (${regTotal}).`,
      allocatedTotal: 0
    };
  }
  if (!Array.isArray(stations) || stations.length === 0) {
    return { valid: false, reason: 'no_stations', error: 'يجب إضافة لجنة انتخابية واحدة على الأقل.', allocatedTotal: 0 };
  }
  const seenNumbers = new Set();
  let pctSum = 0;
  let allocatedTotal = 0;

  for (const st of stations) {
    const num = String(st.stationNumber || '').trim();
    const name = String(st.name || '').trim();
    if (!num || !name) {
      return { valid: false, reason: 'missing_fields', error: 'كل لجنة يجب أن تحتوي على رقم اللجنة واسم اللجنة.', allocatedTotal: 0 };
    }
    if (seenNumbers.has(num)) {
      return { valid: false, reason: 'duplicate_number', error: `رقم اللجنة (${num}) مكرر؛ يجب أن يكون رقم كل لجنة فريداً.`, allocatedTotal: 0 };
    }
    seenNumbers.add(num);

    if (st.allocationMode === 'percent') {
      pctSum += Math.max(0, Number(st.allocationValue) || 0);
    }
    const cap = computeStationCapacity(st, total);
    if (cap !== null) {
      allocatedTotal += cap;
    }
  }

  if (pctSum > 100 + 1e-6) {
    return {
      valid: false,
      reason: 'pct_gt_100',
      error: `مجموع النسب المخصصة للجان (${pctSum}%) يتجاوز 100%.`,
      allocatedTotal
    };
  }
  if (total > 0 && allocatedTotal > total) {
    return {
      valid: false,
      reason: 'allocated_gt_eligible',
      error: `إجمالي الأصوات المخصصة للجان (${allocatedTotal}) يتجاوز عدد من لهم حق التصويت (${total}).`,
      allocatedTotal
    };
  }
  return { valid: true, reason: null, error: null, allocatedTotal };
}

export function detectStationConflicts(existingStations = [], incomingStations = []) {
  const byNum = new Map(existingStations.map((s) => [String(s.stationNumber).trim(), String(s.name).trim()]));
  const byName = new Map(existingStations.map((s) => [String(s.name).trim().toLowerCase(), String(s.stationNumber).trim()]));
  const conflicts = [];

  for (const inc of incomingStations || []) {
    const num = String(inc.stationNumber || '').trim();
    const name = String(inc.name || '').trim();
    if (byNum.has(num) && byNum.get(num) !== name) {
      conflicts.push({
        stationNumber: num,
        existingName: byNum.get(num),
        incomingName: name,
        reason: `رقم اللجنة (${num}) مسجل باسم «${byNum.get(num)}» وفي الملف باسم «${name}».`
      });
    } else if (byName.has(name.toLowerCase()) && byName.get(name.toLowerCase()) !== num) {
      const existingNum = byName.get(name.toLowerCase());
      conflicts.push({
        stationNumber: num,
        existingName: name,
        incomingName: name,
        reason: `اسم اللجنة «${name}» مسجل برقم (${existingNum}) وفي الملف برقم (${num}).`
      });
    }
  }
  return { hasConflict: conflicts.length > 0, conflicts };
}

export function generateUniqueArabicNames(count) {
  const firstNames = [
    'أحمد', 'محمد', 'محمود', 'إبراهيم', 'خالد', 'عمر', 'طارق', 'مصطفى',
    'يوسف', 'كريم', 'حسن', 'حسين', 'علي', 'زياد', 'ياسين', 'آدم',
    'سارة', 'منى', 'ندى', 'ريم', 'هبة', 'ياسمين', 'فاطمة', 'مريم',
    'نور', 'ليلى', 'دينا', 'رنا', 'آية', 'ملك', 'سلمى', 'هدير'
  ]; // 32
  const middleNames = [
    'محمود', 'إبراهيم', 'حسن', 'عادل', 'فاروق', 'سمير', 'كريم', 'عبد الرحمن',
    'سعد', 'كمال', 'رفعت', 'صلاح', 'جمال', 'شريف', 'وليد', 'هشام',
    'أيمن', 'تامر', 'عماد', 'ماجد', 'مجدي', 'نبيل', 'فتحي', 'صبري',
    'سليمان', 'مختار', 'زكريا', 'منير', 'فوزي', 'محسن', 'عصام'
  ]; // 31 (prime)
  const thirdNames = [
    'عبد الله', 'عبد العزيز', 'عبد الحميد', 'عبد الفتاح', 'السيد', 'أبو بكر', 'فهمي', 'حلمي',
    'رشاد', 'بركات', 'سلامة', 'خليل', 'سالم', 'عطية', 'عثمان', 'داود',
    'موسى', 'عيسى', 'يحيى', 'نوح', 'صادق', 'أمين', 'راضي', 'ماهر',
    'بهجت', 'فكري', 'مرسي', 'عمران', 'حمدي'
  ]; // 29 (prime)
  const familyNames = [
    'الشناوي', 'المنصوري', 'نصار', 'فؤاد', 'السعيد', 'الجوهري', 'البنا', 'الزيني',
    'الشرقاوي', 'الغريب', 'المصري', 'الهلالي', 'الشافعي', 'الحسيني', 'النجار', 'العربي',
    'البيومي', 'الطنطاوي', 'الدمياطي', 'الفيومي', 'الدسوقي', 'القاضي', 'الوكيل', 'الشريف', 'الخطيب'
  ]; // 25

  const totalSpace = 32 * 31 * 29 * 25; // 719,200
  const names = new Array(count);
  for (let i = 0; i < count; i++) {
    // 7919 is prime and coprime to 719,200 -> strict bijection (0 duplicates up to 719,200)
    const n = (i * 7919) % totalSpace;
    const fn = firstNames[n % 32];
    const mn = middleNames[Math.floor(n / 32) % 31];
    const tn = thirdNames[Math.floor(n / 992) % 29];
    const ln = familyNames[Math.floor(n / 28768) % 25];
    names[i] = `${fn} ${mn} ${tn} ${ln}`;
  }
  return names;
}

export function normalizeArabicForSearch(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/\u0621/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export function validateUniqueStationSerials(voters) {
  const seen = new Map();
  for (const v of voters || []) {
    const st = String(v.station || '').trim();
    const ser = v.id_station;
    if (!st || ser === '' || ser === null || ser === undefined) continue;
    let set = seen.get(st);
    if (!set) {
      set = new Set();
      seen.set(st, set);
    }
    const key = String(ser);
    if (set.has(key)) {
      return { valid: false, error: `الرقم داخل اللجنة (${key}) مكرر داخل اللجنة رقم (${st}).` };
    }
    set.add(key);
  }
  return { valid: true, error: null };
}

export function recomputeStationSerials(voters) {
  const counters = new Map();
  return (voters || []).map((v) => {
    const st = String(v.station || '').trim();
    if (!st) {
      return { ...v, id_station: '' };
    }
    const next = (counters.get(st) || 0) + 1;
    counters.set(st, next);
    return { ...v, id_station: next };
  });
}

export function addOrImportVoters({ existingVoters = [], incomingVoters = [], stations = [], totalEligible = 0 }) {
  const stationList = Array.isArray(stations) ? stations : [];
  if (stationList.length === 0) {
    return { ok: false, error: 'يرجى إعداد اللجان الانتخابية أولاً قبل إضافة الأعضاء.', voters: existingVoters, addedCount: 0, notices: [] };
  }

  const stationByNum = new Map(stationList.map((s) => [String(s.stationNumber).trim(), s]));
  const capByNum = new Map(stationList.map((s) => [String(s.stationNumber).trim(), computeStationCapacity(s, totalEligible)]));

  const combined = existingVoters.map((v) => ({ ...v }));
  const byIdNumber = new Map();
  let maxId = 0;
  const countInStation = new Map();

  for (const v of combined) {
    const idNum = String(v.id_number || '').trim();
    if (idNum) byIdNumber.set(idNum, v);
    const numId = parseInt(v.id, 10) || 0;
    if (numId > maxId) maxId = numId;
    const st = String(v.station || '').trim();
    if (st) countInStation.set(st, (countInStation.get(st) || 0) + 1);
  }

  const hasRoom = (stNum) => {
    if (!stationByNum.has(stNum)) return false;
    const cap = capByNum.get(stNum);
    if (cap === null) return true;
    return (countInStation.get(stNum) || 0) < cap;
  };

  const findFirstAvailableStation = () => {
    for (const s of stationList) {
      const num = String(s.stationNumber).trim();
      if (hasRoom(num)) return num;
    }
    return String(stationList[0].stationNumber).trim();
  };

  const notices = [];
  let addedCount = 0;

  for (let i = 0; i < incomingVoters.length; i++) {
    const raw = incomingVoters[i];
    const name = String(raw.name || '').trim();
    const idNumber = String(raw.id_number || '').trim();
    if (!name) {
      return { ok: false, error: `السجل رقم ${i + 1}: الاسم بالكامل إلزامي.`, voters: existingVoters, addedCount: 0, notices: [] };
    }
    if (!idNumber) {
      return { ok: false, error: `السجل رقم ${i + 1} (${name}): رقم التعريف إلزامي.`, voters: existingVoters, addedCount: 0, notices: [] };
    }
    if (byIdNumber.has(idNumber)) {
      return { ok: false, error: `رقم التعريف (${idNumber}) مكرر للعضو «${name}».`, voters: existingVoters, addedCount: 0, notices: [] };
    }

    const qualified = raw.qualified === 0 || raw.qualified === '0' ? 0 : 1;
    const parent = String(raw.parent || '').trim();
    const requestedStation = String(raw.station || '').trim();
    let assignedStation = '';

    if (parent) {
      const primary = byIdNumber.get(parent);
      if (!primary || !primary.station) {
        return {
          ok: false,
          error: `معرف العضو الأساسي (${parent}) للتابع «${name}» غير مسجل؛ يجب تسجيل العضو الأساسي أولاً في الموقع أو في صف يسبق صف العضو التابع.`,
          voters: existingVoters,
          addedCount: 0,
          notices: []
        };
      }
      const primarySt = String(primary.station).trim();
      if (hasRoom(primarySt)) {
        assignedStation = primarySt;
      } else {
        if (requestedStation && hasRoom(requestedStation)) {
          assignedStation = requestedStation;
        } else {
          assignedStation = findFirstAvailableStation();
        }
        notices.push(`لجنة العضو الأساسي (${parent}) ممتلئة؛ تم إلحاق التابع «${name}» باللجنة رقم (${assignedStation}).`);
      }
    }

    if (!assignedStation) {
      if (requestedStation && stationByNum.has(requestedStation)) {
        if (hasRoom(requestedStation)) {
          assignedStation = requestedStation;
        } else {
          assignedStation = findFirstAvailableStation();
          notices.push(`اللجنة (${requestedStation}) ممتلئة؛ تم تحويل العضو «${name}» إلى اللجنة (${assignedStation}).`);
        }
      } else {
        assignedStation = findFirstAvailableStation();
      }
    }

    maxId += 1;
    const rec = {
      id: maxId,
      name,
      id_number: idNumber,
      qualified,
      station: assignedStation,
      id_station: 0,
      parent
    };
    combined.push(rec);
    byIdNumber.set(idNumber, rec);
    countInStation.set(assignedStation, (countInStation.get(assignedStation) || 0) + 1);
    addedCount += 1;
  }

  const finalVoters = recomputeStationSerials(combined);
  return { ok: true, error: null, voters: finalVoters, addedCount, notices };
}

export function computeCheckingStats({ settings = {}, stations = [], voters = [], attendance = {}, events = [] }) {
  const totalRegisteredInTables = Math.max(0, parseInt(settings.totalRegisteredInTables, 10) || 0);
  const totalEligibleSetting = Math.max(0, parseInt(settings.totalEligibleVoters, 10) || 0);
  const attMap = attendance && typeof attendance === 'object' ? attendance : {};
  const list = Array.isArray(voters) ? voters : [];
  const evList = Array.isArray(events) ? events : [];
  const inquiryCount = evList.filter((e) => e && e.type === 'VOTER_INQUIRY').length;
  const printCount = evList.filter((e) => e && e.type === 'PRINT_EVENT').length;

  const totalRegistered = list.length;
  const byStation = new Map();
  let totalQualified = 0;
  let totalDependents = 0;
  for (const v of list) {
    if (v.qualified === 1) totalQualified++;
    const isDep = String(v.parent || '').trim() !== '';
    if (isDep) totalDependents++;
    const stKey = String(v.station || '').trim();
    let bucket = byStation.get(stKey);
    if (!bucket) {
      bucket = { total: 0, qualified: 0, dependents: 0, checkedIn: 0 };
      byStation.set(stKey, bucket);
    }
    bucket.total++;
    if (v.qualified === 1) bucket.qualified++;
    if (isDep) bucket.dependents++;
    if (attMap[v.id_number]) bucket.checkedIn++;
  }
  const totalUnqualified = totalRegistered - totalQualified;
  const totalPrimary = totalRegistered - totalDependents;
  const totalCheckedIn = Object.keys(attMap).length;

  const perStation = (stations || []).map((st) => {
    const stNum = String(st.stationNumber).trim();
    const b = byStation.get(stNum) || { total: 0, qualified: 0, dependents: 0, checkedIn: 0 };
    const cap = computeStationCapacity(st, totalEligibleSetting);
    const remainingCapacity = cap === null ? null : Math.max(0, cap - b.total);
    return {
      stationNumber: stNum,
      name: st.name,
      allocationMode: st.allocationMode || 'free',
      allocationValue: st.allocationValue || 0,
      expectedVotes: cap === null ? b.total : cap,
      capacityLimit: cap,
      assignedCount: b.total,
      qualifiedCount: b.qualified,
      unqualifiedCount: b.total - b.qualified,
      dependentsCount: b.dependents,
      checkedInCount: b.checkedIn,
      remainingCapacity
    };
  });

  return {
    totalRegisteredInTables,
    totalEligibleSetting,
    totalRegistered,
    totalQualified,
    totalUnqualified,
    totalPrimary,
    totalDependents,
    totalCheckedIn,
    inquiryCount,
    printCount,
    stationsCount: perStation.length,
    perStation
  };
}

/**
 * Return true when no election data, stations, voters, or attendance records exist yet.
 */
export function isCheckingStateClean(state) {
  if (!state || typeof state !== 'object') return true;
  const s = state.settings || {};
  const hasTitle = String(s.electionTitle || '').trim().length > 0;
  const hasRegistered = Number(s.totalRegisteredInTables) > 0;
  const hasEligible = Number(s.totalEligibleVoters) > 0;
  const hasStations = Array.isArray(state.stations) && state.stations.length > 0;
  const hasVoters = Array.isArray(state.voters) && state.voters.length > 0;
  const hasAttendance = Boolean(state.attendance && Object.keys(state.attendance).length > 0);
  return !(hasTitle || hasRegistered || hasEligible || hasStations || hasVoters || hasAttendance);
}
