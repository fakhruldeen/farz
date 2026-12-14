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
export function getOrCreateDeviceId(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (storage) {
    const existing = storage.getItem(DEVICE_ID_KEY);
    if (existing && typeof existing === 'string' && existing.length >= 8) {
      return existing;
    }
  }
  const id = crypto.randomUUID();
  if (storage) {
    try {
      storage.setItem(DEVICE_ID_KEY, id);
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

function openKeyDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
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
export async function getOrCreateSigningKeyPair(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (typeof crypto === 'undefined' || !crypto.subtle || typeof indexedDB === 'undefined') {
    return null;
  }
  try {
    const db = await openKeyDb();
    const existing = await idbGet(db, SIGNING_KEY_ID);
    const idbRot = await idbGet(db, IDB_ROTATION_KEY);
    if (existing && existing.privateKey && existing.publicKeyJwk) {
      const thumb = await computeJwkThumbprint(existing.publicKeyJwk);
      if (storage && !storage.getItem(PUB_THUMBPRINT_KEY)) {
        try {
          storage.setItem(PUB_THUMBPRINT_KEY, thumb);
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

    const previousThumbprint = storage ? (storage.getItem(PUB_THUMBPRINT_KEY) || '') : '';
    const keyPair = await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      false, // non-extractable private key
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
        storage.setItem(PUB_THUMBPRINT_KEY, newThumbprint);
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

export async function clearKeyRotationMarker() {
  try {
    const db = await openKeyDb();
    await idbPut(db, IDB_ROTATION_KEY, { rotated: false });
  } catch (_e) {
    // ignore
  }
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
