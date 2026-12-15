/**
 * Versioned IndexedDB storage for Farz working state, settings, and append-only events.
 * Object stores:
 *  - `events` (keyPath: 'seq') — each event written in its own transaction
 *  - `snapshots` (keyPath: 'id') — current election snapshot ('current')
 *  - `settings` (keyPath: 'id') — frozen/active settings ('current')
 */

export const FARZ_DB_NAME = 'farz_app_db_v1';
export const FARZ_DB_VERSION = 1;
export const STORE_EVENTS = 'events';
export const STORE_SNAPSHOTS = 'snapshots';
export const STORE_SETTINGS = 'settings';

let simulatedWriteFailure = false;

export function setSimulatedIdbFailure(flag) {
  simulatedWriteFailure = !!flag;
}

export function openFarzDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB غير متاح في هذا المتصفح.'));
      return;
    }
    const req = indexedDB.open(FARZ_DB_NAME, FARZ_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_EVENTS)) {
        db.createObjectStore(STORE_EVENTS, { keyPath: 'seq' });
      }
      if (!db.objectStoreNames.contains(STORE_SNAPSHOTS)) {
        db.createObjectStore(STORE_SNAPSHOTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('فشل فتح قاعدة بيانات IndexedDB.'));
  });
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

/**
 * Writes a single event in its own IndexedDB transaction.
 * @param {object} ev
 */
export async function idbAppendEvent(ev) {
  if (simulatedWriteFailure) {
    throw new Error('فشل محاكى في الكتابة إلى IndexedDB.');
  }
  const db = await openFarzDb();
  const tx = db.transaction(STORE_EVENTS, 'readwrite');
  tx.objectStore(STORE_EVENTS).put(ev);
  await txDone(tx);
  db.close();
}

/**
 * Writes state snapshot and settings to IndexedDB without rewriting events.
 * @param {object} stateObj
 */
export async function idbSaveStateSnapshot(stateObj) {
  if (simulatedWriteFailure) {
    throw new Error('فشل محاكى في الكتابة إلى IndexedDB.');
  }
  const db = await openFarzDb();
  const { settings, events: _events, ...rest } = stateObj;
  const tx = db.transaction([STORE_SNAPSHOTS, STORE_SETTINGS], 'readwrite');
  tx.objectStore(STORE_SNAPSHOTS).put({ id: 'current', ...rest });
  tx.objectStore(STORE_SETTINGS).put({ id: 'current', ...(settings || {}) });
  await txDone(tx);
  db.close();
}

/**
 * Loads snapshot, settings, and all events from IndexedDB.
 * Returns null if no snapshot exists yet.
 */
export async function idbLoadFullState() {
  const db = await openFarzDb();
  const tx = db.transaction([STORE_SNAPSHOTS, STORE_SETTINGS, STORE_EVENTS], 'readonly');
  const snapReq = tx.objectStore(STORE_SNAPSHOTS).get('current');
  const setReq = tx.objectStore(STORE_SETTINGS).get('current');
  const evReq = tx.objectStore(STORE_EVENTS).getAll();
  const [snap, settingsRec, events] = await Promise.all([
    reqPromise(snapReq),
    reqPromise(setReq),
    reqPromise(evReq)
  ]);
  db.close();
  if (!snap) return null;
  const { id: _sid, ...cleanSnap } = snap;
  let cleanSettings = {};
  if (settingsRec) {
    const { id: _setId, ...restSet } = settingsRec;
    cleanSettings = restSet;
  }
  const sortedEvents = Array.isArray(events)
    ? events.sort((a, b) => (a.seq || 0) - (b.seq || 0))
    : [];
  return {
    ...cleanSnap,
    settings: cleanSettings,
    events: sortedEvents
  };
}

/**
 * Clears all IndexedDB stores (used only on explicit user Reset).
 */
export async function idbClearAllState() {
  const db = await openFarzDb();
  const tx = db.transaction([STORE_SNAPSHOTS, STORE_SETTINGS, STORE_EVENTS], 'readwrite');
  tx.objectStore(STORE_SNAPSHOTS).clear();
  tx.objectStore(STORE_SETTINGS).clear();
  tx.objectStore(STORE_EVENTS).clear();
  await txDone(tx);
  db.close();
}

/**
 * Atomically replaces snapshot, settings, and events in IndexedDB.
 * Used when restoring a full backup, applying a coordinator merge, or loading sample data.
 * @param {object} stateObj
 */
export async function idbReplaceFullState(stateObj) {
  if (simulatedWriteFailure) {
    throw new Error('فشل محاكى في الكتابة إلى IndexedDB.');
  }
  const db = await openFarzDb();
  const events = Array.isArray(stateObj.events) ? stateObj.events : [];
  const { settings, events: _ev, ...rest } = stateObj;
  const tx = db.transaction([STORE_SNAPSHOTS, STORE_SETTINGS, STORE_EVENTS], 'readwrite');
  const snapStore = tx.objectStore(STORE_SNAPSHOTS);
  const setStore = tx.objectStore(STORE_SETTINGS);
  const evStore = tx.objectStore(STORE_EVENTS);
  snapStore.clear();
  setStore.clear();
  evStore.clear();
  snapStore.put({ id: 'current', ...rest });
  setStore.put({ id: 'current', ...(settings || {}) });
  for (const ev of events) {
    evStore.put(ev);
  }
  await txDone(tx);
  db.close();
}

/**
 * Migrates legacy localStorage state into IndexedDB and verifies record count.
 * Keeps the original localStorage key intact until user confirms cleanup.
 * @param {object} parsedState
 * @returns {Promise<{ migrated: boolean, eventCount: number }>}
 */
export async function idbMigrateFromState(parsedState) {
  if (simulatedWriteFailure) {
    throw new Error('فشل محاكى أثناء الترحيل إلى IndexedDB.');
  }
  const db = await openFarzDb();
  const events = Array.isArray(parsedState.events) ? parsedState.events : [];
  const { settings, events: _ev, ...rest } = parsedState;
  const tx = db.transaction([STORE_SNAPSHOTS, STORE_SETTINGS, STORE_EVENTS], 'readwrite');
  tx.objectStore(STORE_SNAPSHOTS).put({ id: 'current', ...rest });
  tx.objectStore(STORE_SETTINGS).put({ id: 'current', ...(settings || {}) });
  const evStore = tx.objectStore(STORE_EVENTS);
  for (const ev of events) {
    evStore.put(ev);
  }
  await txDone(tx);

  // Verify migrated event count matches original
  const verifyTx = db.transaction(STORE_EVENTS, 'readonly');
  const count = await reqPromise(verifyTx.objectStore(STORE_EVENTS).count());
  db.close();
  if (count !== events.length) {
    throw new Error(`فشل التحقق من الترحيل: عدد الأحداث (${count}) لا يطابق الأصل (${events.length}).`);
  }
  return { migrated: true, eventCount: count };
}

export const APP_LOCK_KEY = 'app_lock';

/**
 * Stores the optional PIN lock configuration (salt + PBKDF2 hash, never plaintext PIN) in IndexedDB.
 * @param {{ enabled: boolean, saltB64: string, hashB64: string, iterations: number, idleMinutes: number }} lockRecord
 */
export async function idbSaveAppLock(lockRecord) {
  const db = await openFarzDb();
  const tx = db.transaction(STORE_SETTINGS, 'readwrite');
  tx.objectStore(STORE_SETTINGS).put({ id: APP_LOCK_KEY, ...lockRecord });
  await txDone(tx);
  db.close();
}

/**
 * Loads the optional PIN lock record from IndexedDB. Returns null if not set.
 */
export async function idbLoadAppLock() {
  const db = await openFarzDb();
  const tx = db.transaction(STORE_SETTINGS, 'readonly');
  const rec = await reqPromise(tx.objectStore(STORE_SETTINGS).get(APP_LOCK_KEY));
  db.close();
  if (!rec) return null;
  const { id: _id, ...clean } = rec;
  return clean;
}

/**
 * Removes the PIN lock record from IndexedDB.
 */
export async function idbClearAppLock() {
  const db = await openFarzDb();
  const tx = db.transaction(STORE_SETTINGS, 'readwrite');
  tx.objectStore(STORE_SETTINGS).delete(APP_LOCK_KEY);
  await txDone(tx);
  db.close();
}
