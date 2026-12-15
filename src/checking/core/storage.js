/**
 * Versioned IndexedDB storage for /checking (استعلام) working state,
 * settings, append-only audit events, and Admin PIN hash.
 */

export const CHECKING_DB_NAME = 'farz-checking-db';
export const CHECKING_DB_VERSION = 1;
export const STORE_EVENTS = 'events';
export const STORE_SNAPSHOT = 'snapshot';
export const STORE_SETTINGS = 'settings';
export const STORE_ADMIN_PIN = 'admin_pin';

let dbPromise = null;

function openCheckingDb() {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB غير متاح في هذا المتصفح.'));
  }
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(CHECKING_DB_NAME, CHECKING_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_EVENTS)) {
        db.createObjectStore(STORE_EVENTS, { keyPath: 'seq' });
      }
      if (!db.objectStoreNames.contains(STORE_SNAPSHOT)) {
        db.createObjectStore(STORE_SNAPSHOT, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_ADMIN_PIN)) {
        db.createObjectStore(STORE_ADMIN_PIN, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('فشل فتح قاعدة بيانات استعلام (IndexedDB).'));
  });
  return dbPromise;
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('فشل تنفيذ معاملة IndexedDB.'));
    tx.onabort = () => reject(tx.error || new Error('تم إلغاء معاملة IndexedDB.'));
  });
}

function reqPromise(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('فشل قراءة IndexedDB.'));
  });
}

export async function chkAppendEvent(ev) {
  const db = await openCheckingDb();
  const tx = db.transaction([STORE_EVENTS], 'readwrite');
  tx.objectStore(STORE_EVENTS).put(ev);
  await txDone(tx);
}

export async function chkSaveSnapshot(stateObj) {
  const db = await openCheckingDb();
  const tx = db.transaction([STORE_SNAPSHOT, STORE_SETTINGS], 'readwrite');
  const { settings, events: _ev, ...snapshotRest } = stateObj || {};
  tx.objectStore(STORE_SNAPSHOT).put({ id: 'current', ...snapshotRest });
  tx.objectStore(STORE_SETTINGS).put({ id: 'current', ...(settings || {}) });
  await txDone(tx);
}

export async function chkLoadAllState() {
  const db = await openCheckingDb();
  const tx = db.transaction([STORE_SNAPSHOT, STORE_SETTINGS, STORE_EVENTS], 'readonly');
  const [snap, settingsRec, events] = await Promise.all([
    reqPromise(tx.objectStore(STORE_SNAPSHOT).get('current')),
    reqPromise(tx.objectStore(STORE_SETTINGS).get('current')),
    reqPromise(tx.objectStore(STORE_EVENTS).getAll())
  ]);
  await txDone(tx);
  if (!snap && !settingsRec && (!events || events.length === 0)) {
    return null;
  }
  const { id: _sId, ...snapClean } = snap || {};
  const { id: _setId, ...settingsClean } = settingsRec || {};
  const sortedEvents = (events || []).slice().sort((a, b) => (a.seq || 0) - (b.seq || 0));
  return {
    ...snapClean,
    settings: settingsClean,
    events: sortedEvents
  };
}

export async function chkReplaceFullState(stateObj) {
  const db = await openCheckingDb();
  const tx = db.transaction([STORE_SNAPSHOT, STORE_SETTINGS, STORE_EVENTS], 'readwrite');
  const evStore = tx.objectStore(STORE_EVENTS);
  evStore.clear();
  const events = Array.isArray(stateObj?.events) ? stateObj.events : [];
  for (const ev of events) {
    evStore.put(ev);
  }
  const { settings, events: _ev, ...snapshotRest } = stateObj || {};
  tx.objectStore(STORE_SNAPSHOT).put({ id: 'current', ...snapshotRest });
  tx.objectStore(STORE_SETTINGS).put({ id: 'current', ...(settings || {}) });
  await txDone(tx);
}

export async function chkClearAllData() {
  if (typeof indexedDB === 'undefined') return;
  const db = await openCheckingDb();
  const tx = db.transaction([STORE_SNAPSHOT, STORE_SETTINGS, STORE_EVENTS, STORE_ADMIN_PIN], 'readwrite');
  tx.objectStore(STORE_SNAPSHOT).clear();
  tx.objectStore(STORE_SETTINGS).clear();
  tx.objectStore(STORE_EVENTS).clear();
  tx.objectStore(STORE_ADMIN_PIN).clear();
  await txDone(tx);
}

export async function chkSaveAdminPin(pinRecord) {
  const db = await openCheckingDb();
  const tx = db.transaction([STORE_ADMIN_PIN], 'readwrite');
  tx.objectStore(STORE_ADMIN_PIN).put({
    id: 'admin',
    ...pinRecord,
    updatedAt: new Date().toISOString()
  });
  await txDone(tx);
}

export async function chkLoadAdminPin() {
  if (typeof indexedDB === 'undefined') return null;
  const db = await openCheckingDb();
  const tx = db.transaction([STORE_ADMIN_PIN], 'readonly');
  const rec = await reqPromise(tx.objectStore(STORE_ADMIN_PIN).get('admin'));
  await txDone(tx);
  return rec || null;
}

export async function chkClearAdminPin() {
  if (typeof indexedDB === 'undefined') return;
  const db = await openCheckingDb();
  const tx = db.transaction([STORE_ADMIN_PIN], 'readwrite');
  tx.objectStore(STORE_ADMIN_PIN).delete('admin');
  await txDone(tx);
}
