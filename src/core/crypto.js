/**
 * Cryptographic helpers for device identity, deterministic hashing,
 * and non-extractable ECDSA P-256 signing via WebCrypto + IndexedDB.
 */

const DEVICE_ID_KEY = 'farz_device_id_v1';
const IDB_NAME = 'farz_crypto_v1';
const IDB_STORE = 'keys';
const SIGNING_KEY_ID = 'device_signing_keypair';

/**
 * Deterministic JSON stringification with sorted object keys.
 * @param {unknown} value
 * @returns {string}
 */
export function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return '[' + value.map((item) => canonicalJson(item)).join(',') + ']';
  }
  const keys = Object.keys(value).sort();
  const parts = [];
  for (const k of keys) {
    if (value[k] === undefined) continue;
    parts.push(JSON.stringify(k) + ':' + canonicalJson(value[k]));
  }
  return '{' + parts.join(',') + '}';
}

/**
 * Computes lowercase hex SHA-256 digest of a UTF-8 string.
 * @param {string} input
 * @returns {Promise<string>}
 */
export async function sha256Hex(input) {
  const bytes = new TextEncoder().encode(String(input ?? ''));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Computes a deterministic SHA-256 thumbprint of a canonicalized JWK public key (RFC 7638 for EC).
 * @param {JsonWebKey} jwk
 * @returns {Promise<string>}
 */
export async function computeJwkThumbprint(jwk) {
  if (!jwk || typeof jwk !== 'object') return '';
  const normalized = jwk.kty === 'EC'
    ? { crv: jwk.crv || '', kty: jwk.kty, x: jwk.x || '', y: jwk.y || '' }
    : jwk;
  return sha256Hex(canonicalJson(normalized));
}

/**
 * Returns or creates a persistent deviceId using crypto.randomUUID().
 * @param {Storage} [storage]
 * @returns {string}
 */
export function getOrCreateDeviceId(
  storage = typeof localStorage !== 'undefined' ? localStorage : null,
  deviceIdKey = DEVICE_ID_KEY
) {
  if (storage) {
    const existing = storage.getItem(deviceIdKey);
    if (existing && typeof existing === 'string' && existing.length >= 8) {
      return existing;
    }
  }
  const id = crypto.randomUUID();
  if (storage) {
    try {
      storage.setItem(deviceIdKey, id);
    } catch (_e) {
      // Ignore storage quota errors
    }
  }
  return id;
}

/**
 * Generates a collision-resistant entity ID prefixed with the deviceId.
 * @param {string} prefix
 * @param {string} deviceId
 * @returns {string}
 */
export function generateEntityId(prefix, deviceId) {
  const shortDev = String(deviceId || 'local').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 8) || 'local';
  return `${prefix}_${shortDev}_${crypto.randomUUID()}`;
}

function bytesToBase64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function openKeyDb(dbName = IDB_NAME) {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(dbName, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
  });
}

function idbGet(db, key) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

function idbPut(db, key, val) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    const req = tx.objectStore(IDB_STORE).put(val, key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

const PUB_THUMBPRINT_KEY = 'farz_signing_pub_thumbprint_v1';
const IDB_ROTATION_KEY = 'key_rotation_state';

/**
 * Loads or generates a non-extractable ECDSA P-256 keypair stored in IndexedDB.
 * Detects key loss when a prior public-key thumbprint exists in localStorage or IndexedDB.
 * Stores the rotation marker inside IndexedDB (`key_rotation_state`) as well.
 * Returns null if WebCrypto or IndexedDB is unavailable.
 * @param {Storage} [storage]
 * @returns {Promise<{ privateKey: CryptoKey, publicKeyJwk: JsonWebKey, rotated: boolean, previousThumbprint?: string, newThumbprint?: string } | null>}
 */
export async function getOrCreateSigningKeyPair(
  storage = typeof localStorage !== 'undefined' ? localStorage : null,
  opts = {}
) {
  if (typeof crypto === 'undefined' || !crypto.subtle || typeof indexedDB === 'undefined') {
    return null;
  }
  const dbName = opts.dbName || IDB_NAME;
  const thumbprintKey = opts.thumbprintKey || PUB_THUMBPRINT_KEY;
  try {
    const db = await openKeyDb(dbName);
    const existing = await idbGet(db, SIGNING_KEY_ID);
    const idbRot = await idbGet(db, IDB_ROTATION_KEY);
    if (existing && existing.privateKey && existing.publicKeyJwk) {
      const thumb = await computeJwkThumbprint(existing.publicKeyJwk);
      if (storage && !storage.getItem(thumbprintKey)) {
        try {
          storage.setItem(thumbprintKey, thumb);
        } catch (_e) {
          // Ignore storage quota errors
        }
      }
      const rotActive = Boolean(idbRot && idbRot.rotated && idbRot.newThumbprint === thumb);
      return {
        ...existing,
        rotated: rotActive,
        ...(rotActive && idbRot.previousThumbprint ? { previousThumbprint: idbRot.previousThumbprint } : {}),
        newThumbprint: thumb
      };
    }

    const previousThumbprint = storage ? (storage.getItem(thumbprintKey) || '') : '';
    const keyPair = await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      true, // wrapped only via PBKDF2+AES-GCM on explicit user passphrase backup; never exported in plaintext
      ['sign', 'verify']
    );
    const publicKeyJwk = await crypto.subtle.exportKey('jwk', keyPair.publicKey);
    const newThumbprint = await computeJwkThumbprint(publicKeyJwk);
    const record = { privateKey: keyPair.privateKey, publicKeyJwk };
    await idbPut(db, SIGNING_KEY_ID, record);

    const rotated = Boolean(previousThumbprint && previousThumbprint !== newThumbprint);
    if (rotated) {
      await idbPut(db, IDB_ROTATION_KEY, {
        rotated: true,
        previousThumbprint,
        newThumbprint,
        detectedAt: new Date().toISOString()
      });
    }

    if (storage) {
      try {
        storage.setItem(thumbprintKey, newThumbprint);
      } catch (_e) {
        // Ignore storage quota errors
      }
    }

    return {
      ...record,
      rotated,
      ...(rotated ? { previousThumbprint } : {}),
      newThumbprint
    };
  } catch (_e) {
    return null;
  }
}

export async function clearKeyRotationMarker(opts = {}) {
  try {
    const db = await openKeyDb(opts.dbName || IDB_NAME);
    await idbPut(db, IDB_ROTATION_KEY, { rotated: false });
  } catch (_e) {
    // ignore
  }
}

async function deriveWrappingKey(passphrase, salt, iterations = 250000, usages = ['wrapKey']) {
  const baseKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    usages
  );
}

/**
 * Wraps the device's ECDSA P-256 private key with a user-supplied passphrase
 * using PBKDF2-SHA256 (250,000 iterations) + AES-256-GCM.
 * Never outputs plaintext private key material.
 */
export async function exportWrappedSigningKey({ privateKey, publicKeyJwk, deviceId, passphrase }) {
  if (!privateKey || !publicKeyJwk) {
    throw new Error('مفتاح التوقيع غير متاح على هذا الجهاز.');
  }
  if (typeof passphrase !== 'string' || passphrase.length < 8) {
    throw new Error('كلمة المرور يجب أن تكون 8 أحرف على الأقل.');
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const iterations = 250000;
  const aesKey = await deriveWrappingKey(passphrase, salt, iterations, ['wrapKey']);
  const wrappedBuf = await crypto.subtle.wrapKey(
    'jwk',
    privateKey,
    aesKey,
    { name: 'AES-GCM', iv }
  );
  const thumbprint = await computeJwkThumbprint(publicKeyJwk);
  return {
    backupVersion: 1,
    algorithm: 'PBKDF2-SHA256-AES256GCM',
    iterations,
    deviceId: String(deviceId || ''),
    thumbprint,
    publicKeyJwk,
    saltB64: bytesToBase64(salt),
    ivB64: bytesToBase64(iv),
    wrappedKeyB64: bytesToBase64(new Uint8Array(wrappedBuf)),
    exportedAt: new Date().toISOString()
  };
}

/**
 * Unwraps a passphrase-protected ECDSA P-256 key backup and stores it in IndexedDB.
 */
export async function importWrappedSigningKey({
  backupObj,
  passphrase,
  storage = typeof localStorage !== 'undefined' ? localStorage : null,
  dbName = IDB_NAME,
  thumbprintKey = PUB_THUMBPRINT_KEY
}) {
  if (!backupObj || typeof backupObj !== 'object' || backupObj.backupVersion !== 1) {
    throw new Error('ملف النسخة الاحتياطية للمفتاح غير صالح.');
  }
  if (typeof passphrase !== 'string' || passphrase.length < 8) {
    throw new Error('يرجى إدخال كلمة المرور الصحيحة (8 أحرف على الأقل).');
  }
  const expectedThumb = await computeJwkThumbprint(backupObj.publicKeyJwk);
  if (!expectedThumb || expectedThumb !== backupObj.thumbprint) {
    throw new Error('بصمة المفتاح العام في النسخة الاحتياطية غير متطابقة.');
  }
  const salt = base64ToBytes(backupObj.saltB64);
  const iv = base64ToBytes(backupObj.ivB64);
  const wrappedBytes = base64ToBytes(backupObj.wrappedKeyB64);
  const iterations = Number(backupObj.iterations) || 250000;
  const aesKey = await deriveWrappingKey(passphrase, salt, iterations, ['unwrapKey']);

  let privateKey;
  try {
    privateKey = await crypto.subtle.unwrapKey(
      'jwk',
      wrappedBytes,
      aesKey,
      { name: 'AES-GCM', iv },
      { name: 'ECDSA', namedCurve: 'P-256' },
      true,
      ['sign']
    );
  } catch (_e) {
    throw new Error('تعذر فك تشفير المفتاح: كلمة المرور غير صحيحة أو الملف تالف.');
  }

  const db = await openKeyDb(dbName);
  await idbPut(db, SIGNING_KEY_ID, { privateKey, publicKeyJwk: backupObj.publicKeyJwk });
  await idbPut(db, IDB_ROTATION_KEY, { rotated: false });
  if (storage) {
    try {
      storage.setItem(thumbprintKey, expectedThumb);
    } catch (_e) {}
  }
  return { thumbprint: expectedThumb, publicKeyJwk: backupObj.publicKeyJwk };
}

/**
 * Signs a UTF-8 string with an ECDSA P-256 private key.
 * @param {string} payloadStr
 * @param {CryptoKey} privateKey
 * @returns {Promise<string>}
 */
export async function signPayload(payloadStr, privateKey) {
  const bytes = new TextEncoder().encode(payloadStr);
  const sigBuf = await crypto.subtle.sign(
    { name: 'ECDSA', hash: { name: 'SHA-256' } },
    privateKey,
    bytes
  );
  return bytesToBase64(new Uint8Array(sigBuf));
}

/**
 * Verifies an ECDSA P-256 signature against a JWK public key.
 * @param {string} payloadStr
 * @param {string} signatureB64
 * @param {JsonWebKey} publicKeyJwk
 * @returns {Promise<boolean>}
 */
export async function verifyPayloadSignature(payloadStr, signatureB64, publicKeyJwk) {
  try {
    if (!payloadStr || !signatureB64 || !publicKeyJwk) return false;
    const pubKey = await crypto.subtle.importKey(
      'jwk',
      publicKeyJwk,
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify']
    );
    const bytes = new TextEncoder().encode(payloadStr);
    const sigBytes = base64ToBytes(signatureB64);
    return await crypto.subtle.verify(
      { name: 'ECDSA', hash: { name: 'SHA-256' } },
      pubKey,
      sigBytes,
      bytes
    );
  } catch (_e) {
    return false;
  }
}

export const ENCRYPTED_EXPORT_FORMAT = 'farz-encrypted-export';
export const ENCRYPTED_EXPORT_VERSION = 1;
export const EXPORT_KDF_ITERATIONS = 250000;
export const MIN_EXPORT_PASSPHRASE_LENGTH = 12;

export function isEncryptedExportContainer(obj) {
  return Boolean(
    obj &&
    typeof obj === 'object' &&
    !Array.isArray(obj) &&
    obj.format === ENCRYPTED_EXPORT_FORMAT &&
    obj.version === ENCRYPTED_EXPORT_VERSION
  );
}

/**
 * Encrypts a v3 export package using PBKDF2-SHA256 (250,000 iterations) + AES-256-GCM.
 * Never stores or logs the passphrase.
 * @param {{ pkg: object, passphrase: string }} opts
 * @returns {Promise<object>}
 */
export async function encryptExportPackage({ pkg, passphrase }) {
  if (!pkg || typeof pkg !== 'object') {
    throw new Error('حزمة التصدير غير صالحة.');
  }
  if (typeof passphrase !== 'string' || passphrase.length < MIN_EXPORT_PASSPHRASE_LENGTH) {
    throw new Error(`كلمة مرور التشفير يجب أن تكون ${MIN_EXPORT_PASSPHRASE_LENGTH} حرفاً على الأقل.`);
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const aesKey = await deriveWrappingKey(passphrase, salt, EXPORT_KDF_ITERATIONS, ['encrypt']);
  const plaintextBytes = new TextEncoder().encode(JSON.stringify(pkg));
  const cipherBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    aesKey,
    plaintextBytes
  );
  return {
    format: ENCRYPTED_EXPORT_FORMAT,
    version: ENCRYPTED_EXPORT_VERSION,
    kdf: {
      name: 'PBKDF2',
      hash: 'SHA-256',
      iterations: EXPORT_KDF_ITERATIONS,
      saltB64: bytesToBase64(salt)
    },
    cipher: {
      name: 'AES-GCM',
      ivB64: bytesToBase64(iv)
    },
    ciphertextB64: bytesToBase64(new Uint8Array(cipherBuf)),
    encryptedAt: new Date().toISOString()
  };
}

/**
 * Decrypts a `farz-encrypted-export` v1 container using the supplied passphrase.
 * @param {{ container: object, passphrase: string }} opts
 * @returns {Promise<object>}
 */
export async function decryptExportPackage({ container, passphrase }) {
  if (!isEncryptedExportContainer(container)) {
    throw new Error('تنسيق الملف المشفّر غير معروف أو غير مدعوم.');
  }
  if (typeof passphrase !== 'string' || !passphrase) {
    throw new Error('يرجى إدخال كلمة مرور فك التشفير.');
  }
  const kdf = container.kdf || {};
  const cipher = container.cipher || {};
  if (!kdf.saltB64 || !cipher.ivB64 || !container.ciphertextB64) {
    throw new Error('بيانات التشفير داخل الملف غير مكتملة.');
  }
  const salt = base64ToBytes(kdf.saltB64);
  const iv = base64ToBytes(cipher.ivB64);
  const ciphertext = base64ToBytes(container.ciphertextB64);
  const iterations = Number(kdf.iterations) || EXPORT_KDF_ITERATIONS;
  const aesKey = await deriveWrappingKey(passphrase, salt, iterations, ['decrypt']);

  let plainBuf;
  try {
    plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      aesKey,
      ciphertext
    );
  } catch (_e) {
    throw new Error('كلمة المرور غير صحيحة أو تم العبث بمحتوى الملف المشفّر.');
  }
  try {
    const jsonStr = new TextDecoder().decode(plainBuf);
    return JSON.parse(jsonStr);
  } catch (_e) {
    throw new Error('تعذر قراءة حزمة JSON بعد فك التشفير.');
  }
}

export const PIN_MIN_LENGTH = 4;
export const PIN_MAX_LENGTH = 8;
export const PIN_KDF_ITERATIONS = 250000;

export function isValidPinFormat(pin) {
  return typeof pin === 'string' && /^\d{4,8}$/.test(pin);
}

/**
 * Hashes a 4-8 digit PIN using PBKDF2-SHA256 with a random 16-byte salt.
 * Never stores or returns the plaintext PIN.
 * @param {string} pin
 * @param {string} [existingSaltB64]
 * @returns {Promise<{ saltB64: string, hashB64: string, iterations: number, algorithm: string }>}
 */
export async function hashPin(pin, existingSaltB64 = null) {
  if (!isValidPinFormat(pin)) {
    throw new Error('رمز القفل (PIN) يجب أن يتكون من 4 إلى 8 أرقام فقط.');
  }
  const salt = existingSaltB64 ? base64ToBytes(existingSaltB64) : crypto.getRandomValues(new Uint8Array(16));
  const baseKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(pin),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PIN_KDF_ITERATIONS, hash: 'SHA-256' },
    baseKey,
    256
  );
  return {
    algorithm: 'PBKDF2-SHA256',
    iterations: PIN_KDF_ITERATIONS,
    saltB64: bytesToBase64(salt),
    hashB64: bytesToBase64(new Uint8Array(bits))
  };
}

/**
 * Verifies a plaintext PIN against a stored `{ saltB64, hashB64, iterations }` record.
 * @param {string} pin
 * @param {object} lockRecord
 * @returns {Promise<boolean>}
 */
export async function verifyPin(pin, lockRecord) {
  if (!isValidPinFormat(pin) || !lockRecord || !lockRecord.saltB64 || !lockRecord.hashB64) {
    return false;
  }
  const candidate = await hashPin(pin, lockRecord.saltB64);
  if (candidate.hashB64.length !== lockRecord.hashB64.length) return false;
  let diff = 0;
  for (let i = 0; i < candidate.hashB64.length; i++) {
    diff |= candidate.hashB64.charCodeAt(i) ^ lockRecord.hashB64.charCodeAt(i);
  }
  return diff === 0;
}
