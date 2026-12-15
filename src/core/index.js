export { escapeHtml } from './escape.js';
export {
  getVoteCountsMap,
  getInvalidVoteCountsMap,
  evaluateBallotValidity,
  computePerBoxCandidateVotes,
  computeResultsData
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
  importWrappedSigningKey
} from './crypto.js';
export {
  GENESIS_HASH,
  computeEventHash,
  appendEvent,
  verifyEventChain,
  deriveBallotsFromEvents,
  deriveStatusOverridesFromEvents,
  deriveTieDecisionsFromEvents
} from './eventLog.js';
export {
  VOTE_METHODS,
  PR_METHODS,
  QUOTA_PLACEMENT_MODES,
  PR_METHOD_LABELS_AR,
  VOTE_METHOD_LABELS_AR,
  validateOfficesAndLists,
  normalizeQuotasList,
  allocatePrSeats,
  applyQuotasAfterCount,
  getBallotsForOffice,
  computeMultiOfficeResults
} from './officesLists.js';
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
  setSimulatedIdbFailure
} from './storageDb.js';
