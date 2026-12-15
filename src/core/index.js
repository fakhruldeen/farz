export { escapeHtml } from './escape.js';
export { getAuthorPhotoDataUrl } from './authorPhoto.js';
export {
  extractAppVersionFromHtml,
  isVersionDifferent,
  fetchRemoteAppVersion,
  applyLocalAppUpdate
} from './appUpdate.js';
export {
  getVoteCountsMap,
  getInvalidVoteCountsMap,
  evaluateBallotValidity,
  computePerBoxCandidateVotes,
  computeResultsData,
  computeTaxonomyBreakdown
} from './counting.js';
export {
  canonicalJson,
  sha256Hex,
  getOrCreateDeviceId,
  generateEntityId,
  getOrCreateSigningKeyPair,
  signPayload,
  verifyPayloadSignature,
  computeJwkThumbprint,
  clearKeyRotationMarker,
  exportWrappedSigningKey,
  importWrappedSigningKey,
  ENCRYPTED_EXPORT_FORMAT,
  ENCRYPTED_EXPORT_VERSION,
  EXPORT_KDF_ITERATIONS,
  MIN_EXPORT_PASSPHRASE_LENGTH,
  isEncryptedExportContainer,
  encryptExportPackage,
  decryptExportPackage,
  PIN_MIN_LENGTH,
  PIN_MAX_LENGTH,
  isValidPinFormat,
  hashPin,
  verifyPin
} from './crypto.js';
export {
  GENESIS_HASH,
  computeEventHash,
  appendEvent,
  verifyEventChain,
  deriveBallotsFromEvents,
  deriveStatusOverridesFromEvents
} from './eventLog.js';
export {
  EXPORT_SCHEMA_VERSION,
  computeSettingsFingerprint,
  buildExportSignaturePayload,
  buildExportPackage,
  buildDeviceEnrollmentPackage,
  computeBoxCloseReceipt
} from './exportPackage.js';
export {
  MAX_IMPORT_FILE_BYTES,
  MAX_JSON_DEPTH,
  MAX_IMPORT_ARRAY_LENGTH,
  isValidSafeId,
  validateSettings,
  validateImportedPayload,
  safeJsonParseWithLimits
} from './validation.js';
export { mergeDevicePackages } from './merge.js';
export { evaluateReconciliation } from './reconciliation.js';
export {
  FARZ_DB_NAME,
  FARZ_DB_VERSION,
  idbAppendEvent,
  idbSaveStateSnapshot,
  idbLoadFullState,
  idbClearAllState,
  idbReplaceFullState,
  idbMigrateFromState,
  idbSaveAppLock,
  idbLoadAppLock,
  idbClearAppLock,
  setSimulatedIdbFailure
} from './storageDb.js';
