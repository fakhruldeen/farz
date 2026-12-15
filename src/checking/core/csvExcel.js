/**
 * Offline UTF-8 BOM CSV & Excel-compatible template generator and parser
 * for Stations (اللجان) and Eligible Voters (من لهم حق التصويت).
 */

export function sanitizeCsvCell(val) {
  let s = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  return `"${s.replace(/"/g, '""')}"`;
}

export function buildCsvString(rows) {
  return '\uFEFF' + rows.map((r) => r.map(sanitizeCsvCell).join(',')).join('\r\n');
}

function detectDelimiter(firstLine) {
  let commas = 0;
  let semis = 0;
  let inQuotes = false;
  for (let i = 0; i < firstLine.length; i++) {
    const ch = firstLine[i];
    if (ch === '"') inQuotes = !inQuotes;
    else if (!inQuotes) {
      if (ch === ',') commas++;
      else if (ch === ';') semis++;
    }
  }
  return semis > commas ? ';' : ',';
}

export function parseCsvText(rawText) {
  const clean = String(rawText || '').replace(/^\uFEFF/, '');
  const lines = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  const firstBreak = clean.search(/\r?\n/);
  const firstLine = firstBreak >= 0 ? clean.slice(0, firstBreak) : clean;
  const delim = detectDelimiter(firstLine);

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r') {
      if (clean[i + 1] === '\n') i++;
      row.push(cell.trim());
      if (row.some((c) => c !== '')) lines.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      if (row.some((c) => c !== '')) lines.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if (row.some((c) => c !== '')) lines.push(row);
  return lines;
}

export function buildStationsTemplateCsv() {
  const rows = [
    ['رقم اللجنة', 'اسم اللجنة', 'نوع التوزيع', 'القيمة'],
    ['1', 'اللجنة الفرعية 1 (أ - خ)', 'نسبة', '50'],
    ['2', 'اللجنة الفرعية 2 (د - ي)', 'عدد', '300'],
    ['3', 'اللجنة الفرعية 3 (احتياطي)', 'حر', '0']
  ];
  return buildCsvString(rows);
}

function normalizeHeaderKey(h) {
  return String(h || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function parseStationsCsv(rawText) {
  const rows = parseCsvText(rawText);
  if (rows.length < 2) {
    throw new Error('ملف اللجان فارغ أو لا يحتوي على صفوف بيانات بعد العناوين.');
  }
  const headers = rows[0].map(normalizeHeaderKey);
  const findCol = (candidates, fallbackIdx) => {
    const idx = headers.findIndex((h) => candidates.some((c) => h.includes(c)));
    return idx >= 0 ? idx : fallbackIdx;
  };
  const numIdx = findCol(['رقم اللجنة', 'station_number', 'station', 'number'], 0);
  const nameIdx = findCol(['اسم اللجنة', 'name', 'الاسم'], 1);
  const modeIdx = findCol(['نوع التوزيع', 'mode', 'type'], 2);
  const valIdx = findCol(['القيمة', 'value', 'count', 'percent'], 3);

  const parsed = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const stationNumber = String(r[numIdx] || '').trim() || String(i);
    const name = String(r[nameIdx] || '').trim();
    if (!name) continue;
    const rawMode = normalizeHeaderKey(r[modeIdx] || '');
    let allocationMode = 'free';
    if (rawMode.includes('نسب') || rawMode === 'percent' || rawMode === '%') {
      allocationMode = 'percent';
    } else if (rawMode.includes('عدد') || rawMode === 'count' || rawMode === 'fixed') {
      allocationMode = 'count';
    }
    const allocationValue = allocationMode === 'free'
      ? 0
      : Math.max(0, Number(String(r[valIdx] || '0').replace(/[^\d.]/g, '')) || 0);
    parsed.push({
      stationNumber,
      name,
      allocationMode,
      allocationValue
    });
  }
  if (parsed.length === 0) {
    throw new Error('لم يتم العثور على أي لجنة صالحة في الملف.');
  }
  return parsed;
}

export function buildVotersTemplateCsv() {
  const rows = [
    [
      'المعرف التلقائي',
      'الاسم بالكامل',
      'رقم التعريف',
      'أهلية التصويت',
      'رقم اللجنة',
      'الرقم داخل اللجنة',
      'معرف العضو الأساسي (التابع له)'
    ],
    ['1', 'أحمد محمود الشناوي', '10001', '1', '1', '1', ''],
    ['2', 'منى أحمد الشناوي', '10002', '1', '', '', '10001'],
    ['3', 'خالد إبراهيم نصار', '10003', '0', '2', '1', '']
  ];
  return buildCsvString(rows);
}

export function parseVotersCsv(rawText) {
  const rows = parseCsvText(rawText);
  if (rows.length < 2) {
    throw new Error('ملف الأعضاء فارغ أو لا يحتوي على صفوف بيانات بعد العناوين.');
  }
  const headers = rows[0].map(normalizeHeaderKey);
  const findCol = (candidates, fallbackIdx) => {
    const idx = headers.findIndex((h) => candidates.some((c) => h.includes(c)));
    return idx >= 0 ? idx : fallbackIdx;
  };
  const nameIdx = findCol(['الاسم بالكامل', 'الاسم', 'name'], 1);
  const idNumIdx = findCol(['رقم التعريف', 'رقم العضوية', 'القومي', 'id_number'], 2);
  const qualIdx = findCol(['أهلية', 'qualified', 'الحق'], 3);
  const stationIdx = findCol(['رقم اللجنة', 'station'], 4);
  const parentIdx = findCol(['التابع', 'الأساسي', 'parent'], 6);

  const parsed = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const name = String(r[nameIdx] || '').trim();
    const idNumber = String(r[idNumIdx] || '').trim();
    if (!name && !idNumber) continue;
    const rawQual = normalizeHeaderKey(r[qualIdx] ?? '1');
    const qualified = (rawQual === '0' || rawQual === 'لا' || rawQual === 'no' || rawQual === 'false') ? 0 : 1;
    const station = String(r[stationIdx] || '').trim();
    const parent = String(r[parentIdx] || '').trim();
    parsed.push({
      name,
      id_number: idNumber,
      qualified,
      station,
      parent
    });
  }
  if (parsed.length === 0) {
    throw new Error('لم يتم العثور على أي سجل عضو صالح في الملف.');
  }
  return parsed;
}
