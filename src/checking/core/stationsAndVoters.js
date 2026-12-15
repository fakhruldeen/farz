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

export function validateStationsAllocation(stations, totalEligible) {
  const total = Math.max(0, parseInt(totalEligible, 10) || 0);
  if (!Array.isArray(stations) || stations.length === 0) {
    return { valid: false, error: 'يجب إضافة لجنة انتخابية واحدة على الأقل.', allocatedTotal: 0 };
  }
  const seenNumbers = new Set();
  let pctSum = 0;
  let allocatedTotal = 0;

  for (const st of stations) {
    const num = String(st.stationNumber || '').trim();
    const name = String(st.name || '').trim();
    if (!num || !name) {
      return { valid: false, error: 'كل لجنة يجب أن تحتوي على رقم اللجنة واسم اللجنة.', allocatedTotal: 0 };
    }
    if (seenNumbers.has(num)) {
      return { valid: false, error: `رقم اللجنة (${num}) مكرر؛ يجب أن يكون رقم كل لجنة فريداً.`, allocatedTotal: 0 };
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
      error: `مجموع النسب المخصصة للجان (${pctSum}%) يتجاوز 100%.`,
      allocatedTotal
    };
  }
  if (total > 0 && allocatedTotal > total) {
    return {
      valid: false,
      error: `إجمالي الأصوات المخصصة للجان (${allocatedTotal}) يتجاوز عدد من لهم حق التصويت (${total}).`,
      allocatedTotal
    };
  }
  return { valid: true, error: null, allocatedTotal };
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
      return { ok: false, error: `السجل رقم ${i + 1} (${name}): رقم العضوية / القومي إلزامي.`, voters: existingVoters, addedCount: 0, notices: [] };
    }
    if (byIdNumber.has(idNumber)) {
      return { ok: false, error: `رقم العضوية / القومي (${idNumber}) مكرر للعضو «${name}».`, voters: existingVoters, addedCount: 0, notices: [] };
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

export function computeCheckingStats({ settings = {}, stations = [], voters = [], attendance = {} }) {
  const totalEligibleSetting = Math.max(0, parseInt(settings.totalEligibleVoters, 10) || 0);
  const attMap = attendance && typeof attendance === 'object' ? attendance : {};
  const list = Array.isArray(voters) ? voters : [];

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
    totalEligibleSetting,
    totalRegistered,
    totalQualified,
    totalUnqualified,
    totalPrimary,
    totalDependents,
    totalCheckedIn,
    stationsCount: perStation.length,
    perStation
  };
}
