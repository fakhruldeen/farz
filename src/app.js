    import {
      escapeHtml,
      getAuthorPhotoDataUrl,
      isVersionDifferent,
      fetchRemoteAppVersion,
      applyLocalAppUpdate,
      evaluateBallotValidity as coreEvaluateBallotValidity,
      computePerBoxCandidateVotes as coreComputePerBoxCandidateVotes,
      computeResultsData as coreComputeResultsData,
      computeTaxonomyBreakdown as coreComputeTaxonomyBreakdown,
      getVoteCountsMap as coreGetVoteCountsMap,
      getInvalidVoteCountsMap as coreGetInvalidVoteCountsMap,
      canonicalJson,
      sha256Hex,
      getOrCreateDeviceId,
      generateEntityId,
      getOrCreateSigningKeyPair,
      computeJwkThumbprint,
      clearKeyRotationMarker,
      exportWrappedSigningKey,
      importWrappedSigningKey,
      MIN_EXPORT_PASSPHRASE_LENGTH,
      isEncryptedExportContainer,
      encryptExportPackage,
      decryptExportPackage,
      isValidPinFormat,
      hashPin,
      verifyPin,
      appendEvent,
      verifyEventChain,
      deriveBallotsFromEvents,
      deriveStatusOverridesFromEvents,
      buildExportPackage,
      buildDeviceEnrollmentPackage,
      computeBoxCloseReceipt,
      computeSettingsFingerprint,
      MAX_IMPORT_FILE_BYTES,
      safeJsonParseWithLimits,
      validateImportedPayload,
      mergeDevicePackages,
      evaluateReconciliation,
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
    } from './core/index.js';

    const ENABLE_SAMPLE_DATA = import.meta.env.VITE_ENABLE_SAMPLE_DATA === 'true';
    const STORAGE_KEY = 'farz_election_app_v3';
    const PWA_MODAL_SEEN_KEY = 'farz_pwa_modal_seen_v1';
    const PWA_BANNER_DISMISSED_KEY = 'farz_pwa_banner_dismissed_v1';
    const APP_ICON_URL = './icon-192.png';
    const DEVICE_ID = getOrCreateDeviceId();
    const EXPORT_REMINDER_INTERVAL = 25;
    let deferredInstallPrompt = null;
    let confirmCallback = null;
    const selectedCandidateIds = new Set();
    let eventWriteQueue = Promise.resolve();
    let lastRecordedBallotSummary = '';
    let storageWriteBlocked = false;
    let signingUnavailable = false;
    let keyRotationBlocked = false;

    function blockOnStorageError(reason) {
      storageWriteBlocked = true;
      const banner = document.getElementById('storageBlockedBanner');
      const textEl = document.getElementById('storageBlockedBannerText');
      if (textEl && reason) {
        textEl.textContent = `${reason} — تم إيقاف تسجيل أي أوراق جديدة حمايةً للأصوات. يُرجى تصدير نسخة احتياطية فوراً.`;
      }
      if (banner) banner.classList.remove('hidden');
      showToast('⛔ توقف التسجيل: تعذر حفظ البيانات في IndexedDB!', 'error');
    }

    function getAppVersion() {
      const meta = document.querySelector('meta[name="farz-app-version"]');
      const v = meta ? meta.getAttribute('content') : '';
      return v && v !== '__FARZ_APP_VERSION__' ? v : 'dev';
    }

    function buildExportFilename(typeSlug, ext, suffix = '') {
      const rawTitle = (state.settings?.title || 'الانتخابات').trim() || 'الانتخابات';
      const safeTitle = rawTitle
        .replace(/[\\/:*?"<>|]+/g, '-')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || 'الانتخابات';
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const ts = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
      const tail = suffix ? `_${suffix}` : '';
      return `${safeTitle}_${ts}_${typeSlug}${tail}.${ext}`;
    }

    function enqueueAuditEvent(type, boxId, payload) {
      eventWriteQueue = eventWriteQueue.then(async () => {
        if (storageWriteBlocked) {
          throw new Error('التخزين متوقف بسبب خطأ سابق في قاعدة البيانات.');
        }
        if (!Array.isArray(state.events)) state.events = [];
        const ev = await appendEvent(state.events, {
          deviceId: DEVICE_ID,
          boxId: boxId ?? null,
          type,
          payload
        });
        await idbAppendEvent(ev);
        saveState();
        if (state.events.length > 0 && state.events.length % EXPORT_REMINDER_INTERVAL === 0) {
          showToast(`تم تسجيل ${state.events.length} حدثاً — يُنصح بتصدير نسخة احتياطية JSON الآن.`, 'info');
        }
      }).catch((err) => {
        console.error('فشل تسجيل الحدث في سجل التدقيق:', err);
        if (type === 'BALLOT_ADD' && payload && payload.ballotId) {
          state.ballots = (state.ballots || []).filter((b) => b.id !== payload.ballotId);
          renderTallyStage();
        }
        blockOnStorageError(err && err.message ? err.message : 'فشل الكتابة في IndexedDB');
      });
      return eventWriteQueue;
    }

    // الحصول على تاريخ اليوم بصيغة YYYY-MM-DD بالتوقيت المحلي
    function getTodayDateString() {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const d = String(now.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }

    // الحصول على الوقت الحالي بصيغة HH:MM بالتوقيت المحلي
    function getNowTimeString() {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const min = String(now.getMinutes()).padStart(2, '0');
      return `${h}:${min}`;
    }

    function createDefaultState() {
      const today = getTodayDateString();
      const nowTime = getNowTimeString();
      return {
        schemaVersion: 2,
        deviceId: DEVICE_ID,
        stage: 'setup',
        soundEnabled: true,
        settings: {
          title: 'فرز أصوات الانتخابات',
          eligibleVoters: 0,
          winnersCount: 1,
          ballotChoicesMode: 'range',
          minChoices: 1,
          maxChoices: 1,
          exactChoices: 1,
          hideResultsDuringTally: false,
          quorumEnabled: false,
          quorumMinAttendees: 50,
          minVotesType: 'none',
          minVotesValue: 0,
          electionDurationMode: 'single',
          electionStartDate: today,
          electionEndDate: today,
          votingOpenTime: '',
          votingCloseTime: '',
          tallyDate: today,
          tallyStartTime: nowTime,
          tallyEndAuto: true,
          tallyEndDate: today,
          tallyEndTime: '',
          boxMode: 'single',
          seatRules: [],
          listRules: [],
          quotaRules: [],
          deviceKeyRegistry: [],
          committeeDecisionType: 'اعتماد النتيجة وإعلانها',
          committeeDecision: '',
          resultsTallyEndMode: 'now',
          approvalMode: 'now',
          approvalDate: '',
          approvalTime: ''
        },
        boxes: [
          { id: 'box_1', name: 'صندوق 1', capacity: 0 }
        ],
        activeBoxId: 'box_1',
        candidates: [],
        committeeMembers: [],
        observers: [],
        ballots: [],
        statusOverrides: {},
        tallyPaused: false,
        pauseLogs: [],
        tallyFinished: false,
        tallyFinishedIso: '',
        resultApproved: false,
        approvedIso: '',
        approvedReportSha256: '',
        workflowLogs: [],
        reconciliation: {},
        taxonomyOverrides: {},
        events: [],
        mergedFromSources: null
      };
    }

    let stateLoadCorruptError = false;
    let state = loadState();

    function loadState() {
      let raw = null;
      try {
        raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return createDefaultState();
        const parsed = JSON.parse(raw);
        if (!parsed.schemaVersion) {
          try {
            const backupKey = `${STORAGE_KEY}_backup_${Date.now()}`;
            if (!localStorage.getItem(`${STORAGE_KEY}_migrated_v2`)) {
              localStorage.setItem(backupKey, raw);
              localStorage.setItem(`${STORAGE_KEY}_migrated_v2`, '1');
            }
          } catch (_e) {
            // Ignore backup quota errors
          }
        }
        const def = createDefaultState();
        return {
          ...def,
          ...parsed,
          schemaVersion: 2,
          deviceId: parsed.deviceId || DEVICE_ID,
          settings: { ...def.settings, ...(parsed.settings || {}) },
          boxes: Array.isArray(parsed.boxes) && parsed.boxes.length ? parsed.boxes : def.boxes,
          candidates: Array.isArray(parsed.candidates) ? parsed.candidates : [],
          committeeMembers: Array.isArray(parsed.committeeMembers) ? parsed.committeeMembers : [],
          observers: Array.isArray(parsed.observers) ? parsed.observers : [],
          ballots: Array.isArray(parsed.ballots) ? parsed.ballots : [],
          statusOverrides: parsed.statusOverrides || {},
          tallyPaused: !!parsed.tallyPaused,
          pauseLogs: Array.isArray(parsed.pauseLogs) ? parsed.pauseLogs : [],
          tallyFinished: !!(parsed.tallyFinished || parsed.resultApproved),
          tallyFinishedIso: parsed.tallyFinishedIso || '',
          resultApproved: !!parsed.resultApproved,
          approvedIso: parsed.approvedIso || '',
          approvedReportSha256: parsed.approvedReportSha256 || '',
          workflowLogs: Array.isArray(parsed.workflowLogs) ? parsed.workflowLogs : [],
          reconciliation: parsed.reconciliation && typeof parsed.reconciliation === 'object' ? parsed.reconciliation : {},
          events: Array.isArray(parsed.events) ? parsed.events : [],
          mergedFromSources: Array.isArray(parsed.mergedFromSources) ? parsed.mergedFromSources : null
        };
      } catch (e) {
        console.warn('تعذر قراءة البيانات المحفوظة:', e);
        stateLoadCorruptError = true;
        if (raw) {
          try {
            localStorage.setItem(`${STORAGE_KEY}_corrupt_${Date.now()}`, raw);
          } catch (_bErr) {
            // Ignore backup quota errors
          }
        }
        return createDefaultState();
      }
    }

    let saveErrorToastShown = false;
    function saveState() {
      if (typeof indexedDB !== 'undefined') {
        idbSaveStateSnapshot(state).catch((e) => {
          console.error('تعذر حفظ لقطة الحالة في IndexedDB:', e);
          blockOnStorageError(e && e.message ? e.message : 'فشل الحفظ في IndexedDB');
        });
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        saveErrorToastShown = false;
      } catch (e) {
        console.warn('تعذر حفظ البيانات في localStorage:', e);
        if (typeof indexedDB === 'undefined' && !saveErrorToastShown) {
          saveErrorToastShown = true;
          showToast('تحذير: تعذر حفظ البيانات في المتصفح (قد تكون الذاكرة ممتلئة) — يُرجى تصدير نسخة JSON فوراً!', 'error');
        }
      }
    }

    function saveFullStateWithEvents() {
      if (typeof indexedDB !== 'undefined') {
        const snapshotCopy = JSON.parse(JSON.stringify(state));
        eventWriteQueue = eventWriteQueue.then(() => idbReplaceFullState(snapshotCopy)).catch((e) => {
          console.error('تعذر استبدال الحالة الكاملة وسجل الأحداث في IndexedDB:', e);
          blockOnStorageError(e && e.message ? e.message : 'فشل حفظ السجل الكامل في IndexedDB');
        });
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        saveErrorToastShown = false;
      } catch (e) {
        console.warn('تعذر حفظ البيانات في localStorage:', e);
        if (typeof indexedDB === 'undefined' && !saveErrorToastShown) {
          saveErrorToastShown = true;
          showToast('تحذير: تعذر حفظ البيانات في المتصفح (قد تكون الذاكرة ممتلئة) — يُرجى تصدير نسخة JSON فوراً!', 'error');
        }
      }
    }

    function generateId(prefix) {
      return generateEntityId(prefix, DEVICE_ID);
    }

    // =========================================================
    // الإشعارات السريعة والمؤثرات الصوتية
    // =========================================================
    let tallyLockToastShown = false;

    function showToast(message, type = 'info') {
      const container = document.getElementById('toastContainer');
      if (!container) return;
      const alreadyVisible = Array.from(container.children).some((el) => el.textContent === message);
      if (alreadyVisible) return;
      const colors = {
        success: 'bg-emerald-700 text-white border-emerald-700',
        error: 'bg-rose-600 text-white border-rose-700',
        warning: 'bg-amber-500 text-slate-950 border-amber-600',
        info: 'bg-civic-900 text-white border-civic-800'
      };
      const toast = document.createElement('div');
      toast.className = `pointer-events-auto px-4 py-3 rounded-xl shadow-lg border text-xs sm:text-sm font-extrabold transition ${colors[type] || colors.info}`;
      toast.textContent = message;
      container.appendChild(toast);
      setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 250);
      }, 2800);
    }

    function playTone(freq = 520, duration = 0.09, type = 'sine') {
      if (!state.soundEnabled) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch (_e) {
        // تجاهل قيود الصوت قبل تفاعل المستخدم
      }
    }

    function toggleSound() {
      state.soundEnabled = !state.soundEnabled;
      saveState();
      updateSoundIcons();
      showToast(state.soundEnabled ? 'تم تفعيل المؤثرات الصوتية' : 'تم كتم المؤثرات الصوتية', 'info');
    }

    function updateSoundIcons() {
      document.querySelectorAll('.sound-toggle-btn').forEach((btn) => {
        btn.textContent = state.soundEnabled ? '🔊' : '🔇';
      });
    }

    // =========================================================
    // التنقل بين المراحل
    // =========================================================
    function switchStage(stageName) {
      if ((stageName === 'tally' || stageName === 'results') && state.candidates.length === 0) {
        showToast('يرجى إضافة مرشح واحد على الأقل قبل الانتقال للفرز.', 'warning');
        stageName = 'setup';
      }
      state.stage = stageName;
      saveState();
      renderApp();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function startTallyStage() {
      if (state.candidates.length === 0) {
        showToast('أضف مرشحاً واحداً على الأقل للبدء في الفرز.', 'warning');
        activeSetupStep = 'candidates';
        if (state.stage === 'setup') renderSetupStage();
        return;
      }
      if (state.settings.boxMode === 'multiple' && state.boxes.length === 0) {
        state.boxes = [{ id: generateId('box'), name: 'صندوق 1', capacity: 0 }];
        state.activeBoxId = state.boxes[0].id;
      }
      switchStage('tally');
    }

    function renderApp() {
      const title = state.settings.title.trim() || 'فرز أصوات الانتخابات';
      const headerTitleEl = document.getElementById('headerElectionTitle');
      if (headerTitleEl) headerTitleEl.textContent = title;

      const navCountEl = document.getElementById('navTallyCount');
      if (navCountEl) navCountEl.textContent = state.ballots.length;

      ['setup', 'tally', 'results'].forEach((st) => {
        const sec = document.getElementById(`stage-${st}`);
        const nav = document.getElementById(`nav-${st}`);
        if (sec) sec.classList.toggle('hidden', state.stage !== st);
        if (nav) {
          if (state.stage === st) {
            nav.className = 'flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 bg-white text-civic-900 shadow-sm';
          } else {
            nav.className = 'flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1.5 text-slate-300 hover:bg-civic-700 hover:text-white';
          }
        }
      });

      if (state.stage === 'setup') renderSetupStage();
      if (state.stage === 'tally') renderTallyStage();
      if (state.stage === 'results') renderResultsStage();
      applyFinalApprovalLock();
    }

    // =========================================================
    // المرحلة 1: منطق الإعداد
    // =========================================================
    const VOTING_RULE_SETTING_KEYS = new Set([
      'title', 'eligibleVoters', 'hideResultsDuringTally',
      'winnersCount', 'ballotChoicesMode', 'minChoices', 'maxChoices', 'exactChoices',
      'quorumEnabled', 'quorumMinAttendees', 'minVotesType', 'minVotesValue',
      'electionDurationMode', 'electionStartDate', 'electionEndDate',
      'votingOpenTime', 'votingCloseTime',
      'tallyDate', 'tallyStartTime', 'tallyEndAuto', 'tallyEndDate', 'tallyEndTime',
      'boxMode'
    ]);

    function isTallyInProgressOrDone() {
      return state.ballots.length > 0 || !!state.tallyFinished || !!state.resultApproved || !!state.tallyPaused;
    }

    function guardBeforeTallyLock() {
      if (isTallyInProgressOrDone()) {
        if (!tallyLockToastShown) {
          tallyLockToastShown = true;
          showToast('لا يمكن تعديل ضوابط التصويت والفوز أو قائمة المرشحين بعد بدء عملية الفرز.', 'warning');
        }
        return false;
      }
      tallyLockToastShown = false;
      return true;
    }

    function updateSetting(key, value) {
      if (state.resultApproved) return;
      if (VOTING_RULE_SETTING_KEYS.has(key) && isTallyInProgressOrDone()) {
        renderSetupStage();
        applyFinalApprovalLock();
        return;
      }
      state.settings[key] = value;
      saveState();
      if (key === 'title') {
        const headerTitleEl = document.getElementById('headerElectionTitle');
        if (headerTitleEl) headerTitleEl.textContent = value.trim() || 'فرز أصوات الانتخابات';
      }
      updateSetupSidebarSummaries();
    }

    function toggleQuorumSetting(enabled) {
      if (!guardBeforeTallyLock()) {
        renderSetupStage();
        applyFinalApprovalLock();
        return;
      }
      state.settings.quorumEnabled = enabled;
      saveState();
      document.getElementById('quorumInputBox').classList.toggle('hidden', !enabled);
    }

    function applyMinVotesTypeUi(val) {
      const box = document.getElementById('minVotesValueBox');
      const lbl = document.getElementById('minVotesValueLabel');
      if (!box || !lbl) return;
      if (val === 'none') {
        box.classList.add('hidden');
      } else {
        box.classList.remove('hidden');
        lbl.textContent = val === 'fixed' ? 'الحد الأدنى لعدد الأصوات' : 'النسبة المئوية المطلوبة (%)';
      }
    }

    function updateMinVotesType(val) {
      if (!guardBeforeTallyLock()) {
        renderSetupStage();
        applyFinalApprovalLock();
        return;
      }
      state.settings.minVotesType = val;
      saveState();
      applyMinVotesTypeUi(val);
    }

    function applyElectionDurationModeUi(mode) {
      const endBox = document.getElementById('electionEndDateBox');
      const startLbl = document.getElementById('electionStartDateLabel');
      if (!endBox || !startLbl) return;
      if (mode === 'multi') {
        endBox.classList.remove('hidden');
        startLbl.textContent = 'من تاريخ';
      } else {
        endBox.classList.add('hidden');
        startLbl.textContent = 'تاريخ إجراء الانتخابات';
      }
    }

    function setElectionDurationMode(mode) {
      if (!guardBeforeTallyLock()) {
        renderSetupStage();
        applyFinalApprovalLock();
        return;
      }
      state.settings.electionDurationMode = mode;
      saveState();
      applyElectionDurationModeUi(mode);
    }

    function applyTallyEndAutoUi(isAuto) {
      const manualBox = document.getElementById('tallyEndManualBox');
      if (manualBox) manualBox.classList.toggle('hidden', isAuto);
    }

    function toggleTallyEndAuto(isAuto) {
      if (!guardBeforeTallyLock()) {
        renderSetupStage();
        applyFinalApprovalLock();
        return;
      }
      state.settings.tallyEndAuto = isAuto;
      saveState();
      applyTallyEndAutoUi(isAuto);
    }

    function setBoxMode(mode) {
      if (!guardBeforeTallyLock()) {
        renderSetupStage();
        applyFinalApprovalLock();
        return;
      }
      state.settings.boxMode = mode;
      if (mode === 'multiple' && state.boxes.length === 0) {
        state.boxes = [{ id: generateId('box'), name: 'صندوق 1', capacity: 0 }];
        state.activeBoxId = state.boxes[0].id;
      }
      saveState();
      renderBoxesList();
    }

    function addBox() {
      if (!guardBeforeTallyLock()) return;
      const nameInput = document.getElementById('newBoxNameInput');
      const capInput = document.getElementById('newBoxCapacityInput');
      const name = nameInput.value.trim() || `صندوق ${state.boxes.length + 1}`;
      const capacity = Math.max(0, parseInt(capInput.value, 10) || 0);
      const newBox = { id: generateId('box'), name, capacity };
      state.boxes.push(newBox);
      if (!state.activeBoxId) state.activeBoxId = newBox.id;
      nameInput.value = '';
      capInput.value = '';
      saveState();
      enqueueAuditEvent('SETUP_CHANGE', newBox.id, { action: 'box_add', name, capacity });
      renderBoxesList();
      showToast(`تمت إضافة "${name}"`, 'success');
    }

    function generateQuickBoxes() {
      if (!guardBeforeTallyLock()) return;
      const count = Math.min(50, Math.max(1, parseInt(document.getElementById('quickBoxCountInput').value, 10) || 2));
      const cap = Math.max(0, parseInt(document.getElementById('quickBoxCapInput').value, 10) || 0);
      state.boxes = [];
      for (let i = 1; i <= count; i++) {
        state.boxes.push({ id: generateId('box'), name: `صندوق ${i}`, capacity: cap });
      }
      state.activeBoxId = state.boxes[0].id;
      saveState();
      enqueueAuditEvent('SETUP_CHANGE', null, { action: 'boxes_bulk_generate', count, capacity: cap });
      renderBoxesList();
      showToast(`تم إنشاء ${count} صناديق بنجاح`, 'success');
    }

    function removeBox(boxId) {
      if (!guardBeforeTallyLock()) return;
      if (state.boxes.length <= 1) {
        showToast('يجب وجود صندوق واحد على الأقل.', 'warning');
        return;
      }
      state.boxes = state.boxes.filter((b) => b.id !== boxId);
      if (state.activeBoxId === boxId) {
        state.activeBoxId = state.boxes[0].id;
      }
      saveState();
      renderBoxesList();
    }

    function moveBox(index, dir) {
      if (!guardBeforeTallyLock()) return;
      const target = index + dir;
      if (target < 0 || target >= state.boxes.length) return;
      const temp = state.boxes[index];
      state.boxes[index] = state.boxes[target];
      state.boxes[target] = temp;
      saveState();
      renderBoxesList();
    }

    function renderBoxesList() {
      const panel = document.getElementById('multipleBoxesPanel');
      const container = document.getElementById('boxesListContainer');
      document.querySelectorAll('input[name="boxMode"]').forEach((r) => {
        r.checked = r.value === state.settings.boxMode;
      });
      if (state.settings.boxMode !== 'multiple') {
        panel.classList.add('hidden');
        return;
      }
      panel.classList.remove('hidden');
      container.innerHTML = state.boxes.map((b, idx) => `
        <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-6 h-6 rounded-lg bg-civic-900 text-white text-xs font-black flex items-center justify-center shrink-0">${idx + 1}</span>
            <span class="text-xs sm:text-sm font-extrabold text-slate-900 truncate">${escapeHtml(b.name)}</span>
            <span class="text-[11px] text-slate-500 font-semibold">${b.capacity > 0 ? `(${b.capacity} ورقة)` : '(عدد مفتوح)'}</span>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" data-ev="click" data-fn="moveBox" data-arg="${idx}" data-arg2="-1" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أعلى">↑</button>
            <button type="button" data-ev="click" data-fn="moveBox" data-arg="${idx}" data-arg2="1" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أسفل">↓</button>
            <button type="button" data-ev="click" data-fn="removeBox" data-arg="${escapeHtml(b.id)}" class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" title="حذف" aria-label="حذف الصندوق">✕</button>
          </div>
        </div>
      `).join('');
      updateSetupSidebarSummaries();
    }

    let currentKeyBackupMode = 'export';

    function openKeyBackupModal(mode) {
      currentKeyBackupMode = mode === 'import' ? 'import' : 'export';
      const modal = document.getElementById('keyBackupModal');
      const titleEl = document.getElementById('keyBackupModalTitle');
      const descEl = document.getElementById('keyBackupModalDesc');
      const fileWrap = document.getElementById('keyBackupFileWrap');
      const fileInput = document.getElementById('keyBackupFileInput');
      const passInput = document.getElementById('keyBackupPassphraseInput');
      const submitBtn = document.getElementById('keyBackupSubmitBtn');
      if (!modal || !titleEl || !descEl || !submitBtn) return;

      if (fileInput) fileInput.value = '';
      if (passInput) passInput.value = '';

      if (currentKeyBackupMode === 'export') {
        titleEl.textContent = '🔐 تصدير نسخة احتياطية مشفّرة للمفتاح';
        descEl.textContent = 'يتم تغليف المفتاح الخاص للجهاز بكلمة مرور (PBKDF2 + AES-256-GCM) دون كشفه كنص صريح، لحفظه واستعادته عند مسح بيانات المتصفح.';
        if (fileWrap) fileWrap.classList.add('hidden');
        submitBtn.textContent = '🔐 تنزيل النسخة المشفّرة';
      } else {
        titleEl.textContent = '🗝️ استعادة مفتاح التوقيع المشفّر';
        descEl.textContent = 'اختر ملف النسخة المشفّرة للمفتاح وأدخل كلمة المرور لاستعادة مفتاح التوقيع إلى IndexedDB.';
        if (fileWrap) fileWrap.classList.remove('hidden');
        submitBtn.textContent = '🗝️ فك التشفير والاستعادة';
      }

      modal.classList.remove('hidden');
      if (passInput) setTimeout(() => passInput.focus(), 50);
    }

    function closeKeyBackupModal() {
      const modal = document.getElementById('keyBackupModal');
      if (modal) modal.classList.add('hidden');
    }

    async function submitKeyBackupAction() {
      const passInput = document.getElementById('keyBackupPassphraseInput');
      const fileInput = document.getElementById('keyBackupFileInput');
      const passphrase = passInput ? passInput.value : '';
      if (!passphrase || passphrase.length < 8) {
        showToast('كلمة المرور يجب أن تكون 8 أحرف على الأقل.', 'warning');
        if (passInput) passInput.focus();
        return;
      }

      try {
        if (currentKeyBackupMode === 'export') {
          const keyPair = await getOrCreateSigningKeyPair();
          if (!keyPair) {
            showToast('مفتاح التوقيع غير متاح على هذا المتصفح.', 'error');
            return;
          }
          const wrappedPkg = await exportWrappedSigningKey({
            privateKey: keyPair.privateKey,
            publicKeyJwk: keyPair.publicKeyJwk,
            deviceId: DEVICE_ID,
            passphrase
          });
          const blob = new Blob([JSON.stringify(wrappedPkg, null, 2)], { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = buildExportFilename('key_backup', 'json', DEVICE_ID.slice(0, 8));
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          closeKeyBackupModal();
          showToast('تم تصدير النسخة الاحتياطية المشفّرة للمفتاح بنجاح.', 'success');
        } else {
          const file = fileInput && fileInput.files && fileInput.files[0];
          if (!file) {
            showToast('يرجى اختيار ملف النسخة المشفّرة للمفتاح.', 'warning');
            return;
          }
          if (file.size > MAX_IMPORT_FILE_BYTES) {
            showToast('حجم الملف يتجاوز الحد الأقصى المسموح به.', 'error');
            return;
          }
          const parsedRes = safeJsonParseWithLimits(await file.text());
          if (!parsedRes.ok) {
            showToast(parsedRes.error || 'ملف JSON غير صالح.', 'error');
            return;
          }
          const restored = await importWrappedSigningKey({
            backupObj: parsedRes.value,
            passphrase
          });
          keyRotationBlocked = false;
          signingUnavailable = false;
          await enqueueAuditEvent('KEY_RESTORED', null, {
            thumbprint: restored.thumbprint,
            deviceId: DEVICE_ID
          });
          closeKeyBackupModal();
          showToast('تمت استعادة مفتاح التوقيع المشفّر إلى IndexedDB بنجاح.', 'success');
        }
      } catch (err) {
        showToast(err && err.message ? err.message : 'فشلت عملية النسخ الاحتياطي للمفتاح.', 'error');
      }
    }

    async function exportDeviceEnrollment() {
      try {
        const keyInfo = await getOrCreateSigningKeyPair();
        if (!keyInfo || !keyInfo.publicKeyJwk) {
          showToast('تعذر توليد أو الوصول إلى مفتاح التوقيع الرقمي على هذا المتصفح.', 'error');
          return;
        }
        const pkg = await buildDeviceEnrollmentPackage({
          deviceId: DEVICE_ID,
          label: state.settings.title || 'جهاز فرز',
          publicKeyJwk: keyInfo.publicKeyJwk
        });
        const blob = new Blob([JSON.stringify(pkg, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = buildExportFilename('device_enrollment', 'json', DEVICE_ID.slice(0, 8));
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        await clearKeyRotationMarker();
        keyRotationBlocked = false;
        showToast('تم تصدير ملف تعريف الجهاز والمفتاح العام بنجاح.', 'success');
      } catch (err) {
        showToast(err && err.message ? err.message : 'فشل تصدير ملف تعريف الجهاز.', 'error');
      }
    }

    async function handleEnrollmentFilesImport(inputEl) {
      if (!guardBeforeTallyLock()) {
        if (inputEl) inputEl.value = '';
        return;
      }
      const files = Array.from((inputEl && inputEl.files) || []);
      if (files.length === 0) return;

      if (!Array.isArray(state.settings.deviceKeyRegistry)) {
        state.settings.deviceKeyRegistry = [];
      }

      let addedCount = 0;
      for (const file of files) {
        try {
          const parsed = JSON.parse(await file.text());
          if (!parsed || typeof parsed !== 'object' || typeof parsed.deviceId !== 'string' || !parsed.publicKeyJwk || typeof parsed.publicKeyJwk !== 'object') {
            showToast(`الملف "${file.name}" ليس ملف تعريف جهاز صالحاً.`, 'error');
            continue;
          }
          const devId = parsed.deviceId.trim();
          const thumbprint = await computeJwkThumbprint(parsed.publicKeyJwk);
          if (!thumbprint) {
            showToast(`تعذر حساب بصمة المفتاح في "${file.name}".`, 'error');
            continue;
          }
          if (parsed.thumbprint && parsed.thumbprint !== thumbprint) {
            showToast(`بصمة المفتاح في "${file.name}" غير متطابقة.`, 'error');
            continue;
          }
          const idx = state.settings.deviceKeyRegistry.findIndex((e) => e.deviceId === devId);
          const entry = {
            deviceId: devId,
            label: typeof parsed.label === 'string' ? parsed.label.trim() : '',
            thumbprint,
            publicKeyJwk: parsed.publicKeyJwk,
            enrolledAt: new Date().toISOString()
          };
          if (idx >= 0) {
            state.settings.deviceKeyRegistry[idx] = entry;
          } else {
            state.settings.deviceKeyRegistry.push(entry);
          }
          addedCount++;
        } catch (_e) {
          showToast(`تعذر قراءة ملف تعريف الجهاز "${file.name}".`, 'error');
        }
      }

      if (inputEl) inputEl.value = '';
      if (addedCount > 0) {
        saveState();
        renderDeviceRegistryList();
        showToast(`تم تسجيل ${addedCount} جهاز في سجل المفاتيح الموثوقة.`, 'success');
      }
    }

    function removeEnrolledDevice(deviceId) {
      if (!guardBeforeTallyLock()) return;
      if (!Array.isArray(state.settings.deviceKeyRegistry)) return;
      state.settings.deviceKeyRegistry = state.settings.deviceKeyRegistry.filter((e) => e.deviceId !== deviceId);
      saveState();
      renderDeviceRegistryList();
    }

    function renderDeviceRegistryList() {
      const container = document.getElementById('deviceRegistryListContainer');
      const badge = document.getElementById('deviceRegistryCountBadge');
      const list = Array.isArray(state.settings?.deviceKeyRegistry) ? state.settings.deviceKeyRegistry : [];
      if (badge) badge.textContent = `${list.length} جهاز`;
      if (!container) return;
      if (list.length === 0) {
        container.innerHTML = `<p class="text-[11px] text-slate-500">لم يُسجّل أي جهاز موثوق بعد (اختياري للفرز على جهاز واحد، وإلزامي للدمج).</p>`;
        return;
      }
      container.innerHTML = list.map((e) => `
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <div class="min-w-0">
            <span class="font-extrabold text-slate-900">${escapeHtml(e.deviceId.slice(0, 12))}</span>
            <span class="text-[11px] text-slate-600 mr-1.5 font-mono" dir="ltr">${escapeHtml(e.thumbprint.slice(0, 14))}…</span>
          </div>
          <button type="button" data-ev="click" data-fn="removeEnrolledDevice" data-arg="${escapeHtml(e.deviceId)}" class="p-1 rounded-lg hover:bg-rose-100 text-rose-700 font-bold text-xs" aria-label="إزالة الجهاز الموثوق">✕</button>
        </div>
      `).join('');
    }

    function formatCandidateMetaBadgesHtml(c) {
      if (!c) return '';
      const chips = [];
      if (c.listName) chips.push(`<span class="px-1.5 py-0.5 rounded bg-civic-50 text-civic-900 border border-civic-200 text-[10px] font-extrabold">📜 ${escapeHtml(c.listName)}</span>`);
      if (c.seatName) chips.push(`<span class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-900 border border-emerald-200 text-[10px] font-extrabold">🏛️ ${escapeHtml(c.seatName)}</span>`);
      if (c.quotaName) chips.push(`<span class="px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 text-[10px] font-extrabold">⚖️ ${escapeHtml(c.quotaName)}</span>`);
      return chips.length > 0 ? `<div class="flex flex-wrap items-center gap-1 mt-1">${chips.join('')}</div>` : '';
    }

    function formatCandidateMetaPlainText(c) {
      if (!c) return '';
      const parts = [];
      if (c.listName) parts.push(`القائمة: ${c.listName}`);
      if (c.seatName) parts.push(`المقعد: ${c.seatName}`);
      if (c.quotaName) parts.push(`الكوتا: ${c.quotaName}`);
      return parts.join(' • ');
    }

    // إدارة المرشحين
    function handleAddCandidate(e) {
      e.preventDefault();
      if (!guardBeforeTallyLock()) return;
      const nameInput = document.getElementById('candidateNameInput');
      const symbolInput = document.getElementById('candidateSymbolInput');
      const listSelect = document.getElementById('candidateListSelect');
      const seatSelect = document.getElementById('candidateSeatSelect');
      const quotaSelect = document.getElementById('candidateQuotaSelect');
      const name = nameInput.value.trim();
      const symbol = symbolInput.value.trim();
      const listName = listSelect ? listSelect.value.trim() : '';
      const seatName = seatSelect ? seatSelect.value.trim() : '';
      const quotaName = quotaSelect ? quotaSelect.value.trim() : '';
      if (!name) {
        showToast('يرجى إدخال اسم المرشح أولاً.', 'warning');
        return;
      }
      state.candidates.push({
        id: generateId('cand'),
        name,
        symbol,
        ...(listName ? { listName } : {}),
        ...(seatName ? { seatName } : {}),
        ...(quotaName ? { quotaName } : {})
      });
      nameInput.value = '';
      symbolInput.value = '';
      if (listSelect) listSelect.value = '';
      if (seatSelect) seatSelect.value = '';
      if (quotaSelect) quotaSelect.value = '';
      saveState();
      enqueueAuditEvent('SETUP_CHANGE', null, { action: 'candidate_add', name, symbol, listName, seatName, quotaName });
      renderCandidatesList();
      refreshObserverCandidateDropdown();
      playTone(620, 0.07);
    }

    function openBulkModal() {
      if (!guardBeforeTallyLock()) return;
      document.getElementById('bulkCandidatesTextarea').value = '';
      document.getElementById('bulkModal').classList.remove('hidden');
    }

    function closeBulkModal() {
      document.getElementById('bulkModal').classList.add('hidden');
    }

    function saveBulkCandidates() {
      if (!guardBeforeTallyLock()) return;
      const raw = document.getElementById('bulkCandidatesTextarea').value;
      const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines.length === 0) {
        showToast('يرجى كتابة اسم مرشح واحد على الأقل.', 'warning');
        return;
      }
      lines.forEach((line) => {
        const parts = line.split(/\s*[-–—|]\s*/);
        const name = parts[0].trim();
        const symbol = parts[1] ? parts[1].trim() : '';
        if (name) {
          state.candidates.push({ id: generateId('cand'), name, symbol });
        }
      });
      saveState();
      closeBulkModal();
      renderCandidatesList();
      refreshObserverCandidateDropdown();
      showToast(`تمت إضافة ${lines.length} مرشح بنجاح`, 'success');
    }

    async function addSampleCandidates() {
      if (!ENABLE_SAMPLE_DATA) {
        showToast('البيانات التجريبية معطّلة في نسخة الإنتاج.', 'warning');
        return;
      }
      if (!guardBeforeTallyLock()) return;
      const today = getTodayDateString();
      const nowTime = getNowTimeString();
      const def = createDefaultState();

      const candidateSpecs = [
        { name: 'أحمد محمود عبد الرحمن', symbol: '1 - النخلة', weight: 24 },
        { name: 'سارة إبراهيم الشافعي', symbol: '2 - الميزان', weight: 21 },
        { name: 'خالد حسن مصطفى', symbol: '3 - الكتاب', weight: 15 },
        { name: 'مريم عادل سليمان', symbol: '4 - الشمس', weight: 14 },
        { name: 'يوسف طارق المنصور', symbol: '5 - القلم', weight: 10 },
        { name: 'نورهان وليد العطار', symbol: '6 - الغصن', weight: 7 },
        { name: 'مصطفى كمال الدسوقي', symbol: '7 - السفينة', weight: 4 },
        { name: 'هدى سعيد البنا', symbol: '8 - المصباح', weight: 3 },
        { name: 'عمر شريف الزهيري', symbol: '9 - النجمة', weight: 2 },
        { name: 'ليلى فؤاد النجار', symbol: '10 - المفتاح', weight: 1.5 }
      ];
      const candidates = candidateSpecs.map((spec) => ({
        id: generateId('cand'),
        name: spec.name,
        symbol: spec.symbol
      }));

      const boxSpecs = [
        { name: 'صندوق 1 - اللجنة الرئيسية أ', count: 42 },
        { name: 'صندوق 2 - اللجنة الرئيسية ب', count: 58 },
        { name: 'صندوق 3 - قطاع الشمال', count: 37 },
        { name: 'صندوق 4 - قطاع الجنوب', count: 74 },
        { name: 'صندوق 5 - قطاع الشرق', count: 63 },
        { name: 'صندوق 6 - قطاع الغرب', count: 49 },
        { name: 'صندوق 7 - لجان السيدات أ', count: 81 },
        { name: 'صندوق 8 - لجان السيدات ب', count: 39 },
        { name: 'صندوق 9 - الفروع الإقليمية', count: 66 },
        { name: 'صندوق 10 - الوافدون واللجنة الخاصة', count: 51 }
      ];
      const boxes = boxSpecs.map((b) => ({
        id: generateId('box'),
        name: b.name,
        capacity: b.count
      }));

      // مولّد عشوائي حتمي لضمان نسب تصويت واقعية وقابلة للتكرار
      let seed = 20261214;
      const nextRand = () => {
        seed = (seed + 0x6D2B79F5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };

      const pickDistinctWeighted = (k) => {
        const chosen = [];
        const used = new Set();
        while (chosen.length < k && used.size < candidates.length) {
          let totalW = 0;
          for (let i = 0; i < candidates.length; i++) {
            if (!used.has(i)) totalW += candidateSpecs[i].weight;
          }
          let r = nextRand() * totalW;
          for (let i = 0; i < candidates.length; i++) {
            if (used.has(i)) continue;
            r -= candidateSpecs[i].weight;
            if (r <= 0) {
              used.add(i);
              chosen.push(candidates[i].id);
              break;
            }
          }
        }
        return chosen;
      };

      const totalBallots = boxSpecs.reduce((acc, b) => acc + b.count, 0);
      const baseMs = Date.now() - totalBallots * 12000;
      const ballots = [];
      const events = [];

      let globalIdx = 0;
      for (let bIdx = 0; bIdx < boxSpecs.length; bIdx++) {
        const box = boxes[bIdx];
        const count = boxSpecs[bIdx].count;
        for (let i = 0; i < count; i++) {
          const ts = new Date(baseMs + globalIdx * 12000).toISOString();
          globalIdx++;
          const roll = nextRand();
          let type = 'valid';
          let candidateIds = [];
          let invalidReason = '';

          if (roll < 0.04) {
            type = 'blank';
            candidateIds = [];
          } else if (roll < 0.07) {
            type = 'invalid';
            candidateIds = pickDistinctWeighted(4);
            invalidReason = 'تجاوز الحد الأقصى للاختيارات (4 من أصل 3)';
          } else {
            type = 'valid';
            const sizeRoll = nextRand();
            const k = sizeRoll < 0.22 ? 1 : (sizeRoll < 0.56 ? 2 : 3);
            candidateIds = pickDistinctWeighted(k);
          }

          const balId = generateId('bal');
          ballots.push({
            id: balId,
            type,
            candidateIds,
            boxId: box.id,
            timestamp: ts
          });

          const evPayload = type === 'invalid'
            ? { ballotId: balId, ballotType: 'invalid', candidateIds, invalidReason }
            : { ballotId: balId, ballotType: type, candidateIds };

          await appendEvent(events, {
            deviceId: DEVICE_ID,
            boxId: box.id,
            type: 'BALLOT_ADD',
            payload: evPayload,
            ts
          });
        }
      }

      state = {
        ...def,
        stage: 'results',
        soundEnabled: state.soundEnabled,
        settings: {
          ...def.settings,
          title: 'انتخابات مجلس الإدارة (نموذج تجريبي)',
          eligibleVoters: 850,
          winnersCount: 3,
          ballotChoicesMode: 'range',
          minChoices: 1,
          maxChoices: 3,
          hideResultsDuringTally: false,
          quorumEnabled: true,
          quorumMinAttendees: 300,
          minVotesType: 'pct_valid',
          minVotesValue: 10,
          electionDurationMode: 'single',
          electionStartDate: today,
          electionEndDate: today,
          votingOpenTime: '09:00',
          votingCloseTime: '17:00',
          tallyDate: today,
          tallyStartTime: nowTime,
          tallyEndAuto: true,
          tallyEndDate: today,
          tallyEndTime: nowTime,
          boxMode: 'multiple',
          committeeDecisionType: 'اعتماد النتيجة',
          committeeDecision: ''
        },
        boxes,
        activeBoxId: boxes[boxes.length - 1].id,
        candidates,
        committeeMembers: [
          { id: generateId('cm'), name: 'د. طارق عبد الله المنياوي', role: 'رئيس لجنة الفرز' },
          { id: generateId('cm'), name: 'أ. ندى سمير حسين', role: 'أمين السر' },
          { id: generateId('cm'), name: 'م. عمر فاروق السيد', role: 'عضو لجنة الفرز' }
        ],
        observers: [
          { id: generateId('obs'), role: 'مراقب / جهة إشرافية', name: 'مراقب تجريبي 1', candidateId: '', note: 'ممثل الجهة المشرفة' },
          { id: generateId('obs'), role: 'ممثل مرشح / وكيل', name: 'وكيل تجريبي 1', candidateId: candidates[0].id, note: `عن المرشح: #1 ${candidates[0].name} (${candidates[0].symbol})` },
          { id: generateId('obs'), role: 'مرشح حاضر بنفسه', name: candidates[1].name, candidateId: candidates[1].id, note: candidates[1].symbol }
        ],
        ballots,
        events,
        statusOverrides: {},
        tallyPaused: false,
        pauseLogs: [],
        tallyFinished: false,
        tallyFinishedIso: '',
        resultApproved: false,
        approvedIso: '',
        workflowLogs: []
      };

      selectedCandidateIds.clear();
      saveFullStateWithEvents();
      renderApp();
      showToast(`تم تحميل البيانات التجريبية (${candidates.length} مرشحين، ${boxes.length} صناديق، ${ballots.length} ورقة، ${events.length} حدثاً موثقاً).`, 'success');
    }

    function confirmLoadGuidedDemoData() {
      const hasExisting = (state.candidates && state.candidates.length > 0) || (state.ballots && state.ballots.length > 0);
      if (!hasExisting) {
        loadGuidedDemoData();
        return;
      }
      openConfirmModal(
        'اختبار التطبيق ببيانات تجريبية',
        'سيتم استبدال البيانات الحالية ببيانات استرشادية لاختبار كافة متغيرات التطبيق (8 مرشحين بقوائم ومقاعد وكوتا، 4 صناديق، وحوالي 800 صوت) والانتقال مباشرة إلى صفحة النتيجة. هل تريد المتابعة؟',
        () => {
          loadGuidedDemoData();
        }
      );
    }

    async function loadGuidedDemoData() {
      const today = getTodayDateString();
      const nowTime = getNowTimeString();
      const boxes = [
        { id: 'box_1', name: 'صندوق 1 (اللجنة الفرعية 1)', capacity: 200 },
        { id: 'box_2', name: 'صندوق 2 (اللجنة الفرعية 2)', capacity: 200 },
        { id: 'box_3', name: 'صندوق 3 (اللجنة الفرعية 3)', capacity: 200 },
        { id: 'box_4', name: 'صندوق 4 (اللجنة الفرعية 4)', capacity: 200 }
      ];
      const candidates = [
        { id: generateId('cand'), name: 'أحمد محمود الشناوي', symbol: '101', listName: 'قائمة الأمل', seatName: 'أمين الصندوق', quotaName: 'عامة' },
        { id: generateId('cand'), name: 'سارة حسن المنصوري', symbol: '102', listName: 'قائمة الأمل', seatName: 'عضو فوق السن', quotaName: 'سيدات' },
        { id: generateId('cand'), name: 'خالد إبراهيم نصار', symbol: '103', listName: 'قائمة الأمل', seatName: 'عضو تحت السن', quotaName: 'شباب' },
        { id: generateId('cand'), name: 'منى عبد الرحمن فؤاد', symbol: '201', listName: 'قائمة المستقبل', seatName: 'عضو فوق السن', quotaName: 'سيدات' },
        { id: generateId('cand'), name: 'طارق عادل السعيد', symbol: '202', listName: 'قائمة المستقبل', seatName: 'عضو فوق السن', quotaName: 'عامة' },
        { id: generateId('cand'), name: 'عمر فاروق البنا', symbol: '203', listName: 'قائمة المستقبل', seatName: 'أمين الصندوق', quotaName: 'عامة' },
        { id: generateId('cand'), name: 'ندى كريم الجوهري', symbol: '301', listName: 'مستقلون', seatName: 'عضو تحت السن', quotaName: 'شباب' },
        { id: generateId('cand'), name: 'ريم مصطفى الزيني', symbol: '302', listName: 'مستقلون', seatName: 'عضو فوق السن', quotaName: 'سيدات' }
      ];

      const weights = [0.22, 0.19, 0.12, 0.15, 0.11, 0.10, 0.06, 0.05];
      let seed = 424242;
      const nextRand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      const pickDistinctWeighted = (k) => {
        const picked = new Set();
        let guard = 0;
        while (picked.size < k && guard < 40) {
          guard++;
          const r = nextRand();
          let acc = 0;
          for (let i = 0; i < candidates.length; i++) {
            acc += weights[i];
            if (r <= acc) {
              picked.add(candidates[i].id);
              break;
            }
          }
        }
        return Array.from(picked);
      };

      const ballots = [];
      const events = [];
      const consentRec = getLegalConsentRecord();
      if (consentRec) {
        await appendEvent(events, {
          deviceId: DEVICE_ID,
          boxId: null,
          type: 'LEGAL_CONSENT_ACCEPTED',
          payload: consentRec
        });
      }

      const baseMs = Date.now() - 810 * 1500;
      let seqOffset = 0;
      for (const box of boxes) {
        for (let i = 0; i < 200; i++) {
          const ts = new Date(baseMs + seqOffset * 1500).toISOString();
          seqOffset++;
          const roll = nextRand();
          let type = 'valid';
          let candidateIds = [];
          let invalidReason = '';
          if (roll < 0.055) {
            type = 'blank';
          } else if (roll < 0.10) {
            type = 'invalid';
            candidateIds = pickDistinctWeighted(5);
            invalidReason = 'عدد المختارين (5) تجاوز الحد الأقصى المسموح به (4) لاعتبار الصوت صحيحاً';
          } else {
            type = 'valid';
            const sizeRoll = nextRand();
            const k = sizeRoll < 0.25 ? 1 : (sizeRoll < 0.65 ? 2 : 3);
            candidateIds = pickDistinctWeighted(k);
          }

          const balId = generateId('bal');
          ballots.push({ id: balId, type, candidateIds, ...(invalidReason ? { invalidReason } : {}), boxId: box.id, timestamp: ts });
          await appendEvent(events, {
            deviceId: DEVICE_ID,
            boxId: box.id,
            type: 'BALLOT_ADD',
            payload: type === 'invalid'
              ? { ballotId: balId, ballotType: 'invalid', candidateIds, invalidReason }
              : { ballotId: balId, ballotType: type, candidateIds },
            ts
          });
        }
      }

      await appendEvent(events, {
        deviceId: DEVICE_ID,
        boxId: null,
        type: 'TALLY_FINISH',
        payload: { tallyEndDate: today, tallyEndTime: nowTime }
      });

      const def = createDefaultState();
      state = {
        ...def,
        stage: 'results',
        soundEnabled: state.soundEnabled,
        legalConsent: consentRec || null,
        settings: {
          ...def.settings,
          title: 'انتخابات مجلس إدارة الجمعية العمومية 2026',
          eligibleVoters: 1200,
          winnersCount: 4,
          ballotChoicesMode: 'range',
          minChoices: 1,
          maxChoices: 4,
          quorumEnabled: true,
          quorumMinAttendees: 500,
          minVotesType: 'fixed',
          minVotesValue: 50,
          electionDurationMode: 'single',
          electionStartDate: today,
          votingOpenTime: '09:00',
          votingCloseTime: '17:00',
          tallyStartDate: (() => { const d = new Date(baseMs); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })(),
          tallyStartTime: (() => { const d = new Date(baseMs); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; })(),
          tallyEndDate: today,
          tallyEndTime: nowTime,
          resultsTallyEndMode: 'now',
          approvalMode: 'now',
          boxMode: 'multiple',
          seatRules: [
            { id: generateId('seat'), name: 'أمين الصندوق', targetMode: 'count', targetValue: 1, min: 1, max: 1 },
            { id: generateId('seat'), name: 'عضو فوق السن', targetMode: 'count', targetValue: 2, min: 1, max: 3 },
            { id: generateId('seat'), name: 'عضو تحت السن', targetMode: 'count', targetValue: 1, min: 1, max: 2 }
          ],
          listRules: [
            { id: generateId('lst'), name: 'قائمة الأمل', targetMode: 'percent', targetValue: 50, min: null, max: null },
            { id: generateId('lst'), name: 'قائمة المستقبل', targetMode: 'percent', targetValue: 25, min: null, max: null },
            { id: generateId('lst'), name: 'مستقلون', targetMode: 'count', targetValue: 1, min: null, max: null }
          ],
          quotaRules: [
            { id: generateId('qta'), name: 'سيدات', targetMode: 'count', targetValue: 1, min: 1, max: null },
            { id: generateId('qta'), name: 'شباب', targetMode: 'count', targetValue: 1, min: 1, max: null },
            { id: generateId('qta'), name: 'عامة', targetMode: 'count', targetValue: 2, min: null, max: null }
          ],
          committeeDecisionType: 'اعتماد النتيجة وإعلانها',
          committeeDecision: 'تمت مراجعة جميع الصناديق الأربعة والتحقق من اكتمال النصاب القانوني.'
        },
        boxes,
        activeBoxId: boxes[boxes.length - 1].id,
        candidates,
        committeeMembers: [
          { id: generateId('cm'), name: 'د. طارق عبد الله المنياوي', role: 'رئيس لجنة الفرز' },
          { id: generateId('cm'), name: 'أ. ندى سمير حسين', role: 'أمين السر' },
          { id: generateId('cm'), name: 'م. عمر فاروق السيد', role: 'عضو لجنة الفرز' }
        ],
        observers: [
          { id: generateId('obs'), role: 'مراقب / جهة إشرافية', name: 'مراقب اللجنة العليا', candidateId: '', note: 'ممثل الجهة المشرفة' },
          { id: generateId('obs'), role: 'ممثل مرشح / وكيل', name: 'وكيل قائمة الأمل', candidateId: candidates[0].id, note: `عن المرشح: ${candidates[0].name}` },
          { id: generateId('obs'), role: 'مرشح حاضر بنفسه', name: candidates[3].name, candidateId: candidates[3].id, note: candidates[3].symbol }
        ],
        ballots,
        events,
        statusOverrides: {},
        tallyPaused: false,
        pauseLogs: [{
          id: generateId('pause'),
          reason: 'استراحة اللجنة ومراجعة محضر الصندوق الثاني',
          pausedDate: today,
          pausedAt: '18:10',
          pausedIso: new Date(baseMs + 400 * 1500).toISOString(),
          resumedDate: today,
          resumedAt: '18:25',
          resumedIso: new Date(baseMs + 405 * 1500).toISOString()
        }],
        tallyFinished: true,
        tallyFinishedIso: new Date().toISOString(),
        resultApproved: false,
        approvedIso: '',
        workflowLogs: [{
          id: generateId('wf'),
          action: 'finish',
          label: '🏁 إنهاء عملية الفرز (نتيجة أولية)',
          reason: `تعبئة بيانات استرشادية (${ballots.length} صوت على ${boxes.length} صناديق)`,
          date: today,
          time: nowTime,
          iso: new Date().toISOString()
        }]
      };

      selectedCandidateIds.clear();
      saveFullStateWithEvents();
      renderApp();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`تمت تعبئة البيانات الاسترشادية (${candidates.length} مرشحين، ${ballots.length} ورقة على ${boxes.length} صناديق) والانتقال للنتيجة.`, 'success');
    }

    function openEditModal(candId) {
      if (!guardBeforeTallyLock()) return;
      const cand = state.candidates.find((c) => c.id === candId);
      if (!cand) return;
      renderCandidateTaxonomyDropdowns();
      document.getElementById('editCandidateIdInput').value = cand.id;
      document.getElementById('editCandidateNameInput').value = cand.name;
      document.getElementById('editCandidateSymbolInput').value = cand.symbol || '';
      const lEl = document.getElementById('editCandidateListSelect');
      const sEl = document.getElementById('editCandidateSeatSelect');
      const qEl = document.getElementById('editCandidateQuotaSelect');
      if (lEl) lEl.value = cand.listName || '';
      if (sEl) sEl.value = cand.seatName || '';
      if (qEl) qEl.value = cand.quotaName || '';
      document.getElementById('editModal').classList.remove('hidden');
    }

    function closeEditModal() {
      document.getElementById('editModal').classList.add('hidden');
    }

    function saveEditCandidate() {
      if (!guardBeforeTallyLock()) return;
      const id = document.getElementById('editCandidateIdInput').value;
      const name = document.getElementById('editCandidateNameInput').value.trim();
      const symbol = document.getElementById('editCandidateSymbolInput').value.trim();
      const listName = (document.getElementById('editCandidateListSelect')?.value || '').trim();
      const seatName = (document.getElementById('editCandidateSeatSelect')?.value || '').trim();
      const quotaName = (document.getElementById('editCandidateQuotaSelect')?.value || '').trim();
      if (!name) {
        showToast('اسم المرشح لا يمكن أن يكون فارغاً.', 'warning');
        return;
      }
      const cand = state.candidates.find((c) => c.id === id);
      if (cand) {
        cand.name = name;
        cand.symbol = symbol;
        if (listName) cand.listName = listName;
        else delete cand.listName;
        if (seatName) cand.seatName = seatName;
        else delete cand.seatName;
        if (quotaName) cand.quotaName = quotaName;
        else delete cand.quotaName;
        saveState();
        enqueueAuditEvent('SETUP_CHANGE', null, { action: 'candidate_edit', candidateId: id, name, symbol, listName, seatName, quotaName });
        renderCandidatesList();
        refreshObserverCandidateDropdown();
        showToast('تم تحديث بيانات المرشح', 'success');
      }
      closeEditModal();
    }

    function moveCandidate(index, dir) {
      if (!guardBeforeTallyLock()) return;
      const target = index + dir;
      if (target < 0 || target >= state.candidates.length) return;
      const temp = state.candidates[index];
      state.candidates[index] = state.candidates[target];
      state.candidates[target] = temp;
      saveState();
      renderCandidatesList();
      refreshObserverCandidateDropdown();
    }

    function removeCandidate(candId) {
      if (!guardBeforeTallyLock()) return;
      const usedInBallots = state.ballots.some((b) => Array.isArray(b.candidateIds) && b.candidateIds.includes(candId));
      if (usedInBallots) {
        showToast('لا يمكن حذف مرشح تم تسجيل أصوات له بالفعل.', 'error');
        return;
      }
      state.candidates = state.candidates.filter((c) => c.id !== candId);
      selectedCandidateIds.delete(candId);
      saveState();
      enqueueAuditEvent('SETUP_CHANGE', null, { action: 'candidate_remove', candidateId: candId });
      renderCandidatesList();
      refreshObserverCandidateDropdown();
    }

    function renderCandidatesList() {
      const badge = document.getElementById('candidatesCountBadge');
      const container = document.getElementById('candidatesListContainer');
      if (badge) badge.textContent = state.candidates.length;
      if (!container) return;

      if (state.candidates.length === 0) {
        container.innerHTML = `
          <div class="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs sm:text-sm text-slate-500">
            لم يتم إضافة أي مرشحين بعد. أضف أسماء المرشحين أعلاه.
          </div>`;
        updateSetupSidebarSummaries();
        return;
      }

      container.innerHTML = state.candidates.map((c, idx) => `
        <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-7 h-7 rounded-lg bg-civic-900 text-white text-xs font-black flex items-center justify-center shrink-0">${idx + 1}</span>
            <div class="min-w-0">
              <p class="text-xs sm:text-sm font-extrabold text-slate-900 truncate">${escapeHtml(c.name)}</p>
              ${c.symbol ? `<span class="text-[11px] text-slate-500 font-semibold">${escapeHtml(c.symbol)}</span>` : ''}
              ${formatCandidateMetaBadgesHtml(c)}
            </div>
          </div>
          <div class="flex items-center gap-1 shrink-0">
            <button type="button" data-ev="click" data-fn="moveCandidate" data-arg="${idx}" data-arg2="-1" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أعلى">↑</button>
            <button type="button" data-ev="click" data-fn="moveCandidate" data-arg="${idx}" data-arg2="1" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="أسفل">↓</button>
            <button type="button" data-ev="click" data-fn="openEditModal" data-arg="${escapeHtml(c.id)}" class="p-1.5 rounded-lg hover:bg-slate-200 text-xs" title="تعديل" aria-label="تعديل المرشح">✏️</button>
            <button type="button" data-ev="click" data-fn="removeCandidate" data-arg="${escapeHtml(c.id)}" class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" title="حذف" aria-label="حذف المرشح">✕</button>
          </div>
        </div>
      `).join('');
      updateSetupSidebarSummaries();
    }

    // إدارة لجنة الفرز والحضور
    function handleAddCommitteeMember(e) {
      e.preventDefault();
      const nameInput = document.getElementById('committeeNameInput');
      const roleSelect = document.getElementById('committeeRoleSelect');
      const name = nameInput.value.trim();
      if (!name) {
        showToast('يرجى إدخال اسم عضو اللجنة.', 'warning');
        return;
      }
      state.committeeMembers.push({
        id: generateId('comm'),
        name,
        role: roleSelect.value
      });
      nameInput.value = '';
      saveState();
      renderCommitteeList();
    }

    function removeCommitteeMember(id) {
      state.committeeMembers = state.committeeMembers.filter((m) => m.id !== id);
      saveState();
      renderCommitteeList();
    }

    function renderCommitteeList() {
      const container = document.getElementById('committeeListContainer');
      if (!container) return;
      if (state.committeeMembers.length === 0) {
        container.innerHTML = `<p class="text-xs text-slate-400">لم يتم إضافة أعضاء لجنة الفرز بعد.</p>`;
        updateSetupSidebarSummaries();
        return;
      }
      container.innerHTML = state.committeeMembers.map((m) => `
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
          <div class="min-w-0">
            <span class="text-xs sm:text-sm font-extrabold text-slate-900">${escapeHtml(m.name)}</span>
            <span class="mr-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-civic-100 text-civic-900">${escapeHtml(m.role)}</span>
          </div>
          <button type="button" data-ev="click" data-fn="removeCommitteeMember" data-arg="${escapeHtml(m.id)}" class="p-1 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" aria-label="حذف عضو اللجنة">✕</button>
        </div>
      `).join('');
      updateSetupSidebarSummaries();
    }

    function handleObserverRoleChange() {
      const role = document.getElementById('observerRoleSelect').value;
      const textInput = document.getElementById('observerNameTextInput');
      const candSelect = document.getElementById('observerCandidateSelect');
      const noteInput = document.getElementById('observerNoteInput');
      const repCandSelect = document.getElementById('observerRepCandidateSelect');

      if (role === 'مرشح حاضر بنفسه') {
        textInput.classList.add('hidden');
        candSelect.classList.remove('hidden');
        if (repCandSelect) repCandSelect.classList.add('hidden');
        noteInput.classList.remove('hidden');
        refreshObserverCandidateDropdown();
        noteInput.placeholder = 'الرمز / الرقم الانتخابي للمرشح...';
      } else if (role === 'ممثل مرشح / وكيل') {
        candSelect.classList.add('hidden');
        textInput.classList.remove('hidden');
        textInput.placeholder = 'اسم ممثل المرشح / الوكيل...';
        noteInput.classList.add('hidden');
        if (repCandSelect) repCandSelect.classList.remove('hidden');
        refreshObserverCandidateDropdown();
      } else {
        candSelect.classList.add('hidden');
        textInput.classList.remove('hidden');
        textInput.placeholder = 'اسم الحاضر...';
        if (repCandSelect) repCandSelect.classList.add('hidden');
        noteInput.classList.remove('hidden');
        noteInput.placeholder = 'الجهة الإشرافية / الصفة...';
      }
    }

    function refreshObserverCandidateDropdown() {
      const candSelect = document.getElementById('observerCandidateSelect');
      const repCandSelect = document.getElementById('observerRepCandidateSelect');

      if (candSelect) {
        const registeredCandIds = new Set(
          state.observers
            .filter((o) => o.role === 'مرشح حاضر بنفسه' && o.candidateId)
            .map((o) => o.candidateId)
        );
        const currentVal = candSelect.value;
        candSelect.innerHTML = `<option value="">-- اختر المرشح من القائمة --</option>` +
          state.candidates.map((c, idx) => {
            const already = registeredCandIds.has(c.id);
            const label = `${idx + 1}. ${c.name}${c.symbol ? ` — ${c.symbol}` : ''}${already ? ' [مسجل مسبقاً]' : ''}`;
            return `<option value="${c.id}" ${already ? 'disabled' : ''}>${escapeHtml(label)}</option>`;
          }).join('');
        if (currentVal && !registeredCandIds.has(currentVal)) {
          candSelect.value = currentVal;
        }
      }

      if (repCandSelect) {
        const currentRepVal = repCandSelect.value;
        repCandSelect.innerHTML = `<option value="">-- اختر المرشح المُوكِّل (الرقم / الاسم / الرمز) --</option>` +
          state.candidates.map((c, idx) => {
            const label = `#${idx + 1} — ${c.name}${c.symbol ? ` (الرمز/الرقم: ${c.symbol})` : ''}`;
            return `<option value="${c.id}">${escapeHtml(label)}</option>`;
          }).join('');
        if (currentRepVal && state.candidates.some((c) => c.id === currentRepVal)) {
          repCandSelect.value = currentRepVal;
        }
      }
    }

    function handleObserverCandidateSelectChange() {
      const candId = document.getElementById('observerCandidateSelect').value;
      const noteInput = document.getElementById('observerNoteInput');
      const cand = state.candidates.find((c) => c.id === candId);
      if (cand && cand.symbol) {
        noteInput.value = cand.symbol;
      }
    }

    function handleAddObserver(e) {
      e.preventDefault();
      const role = document.getElementById('observerRoleSelect').value;
      const noteInput = document.getElementById('observerNoteInput');
      let note = noteInput.value.trim();

      let name = '';
      let candidateId = '';

      if (role === 'مرشح حاضر بنفسه') {
        const candSelect = document.getElementById('observerCandidateSelect');
        candidateId = candSelect.value;
        const cand = state.candidates.find((c) => c.id === candidateId);
        if (!cand) {
          showToast('يرجى اختيار المرشح من القائمة.', 'warning');
          return;
        }
        name = cand.name;
        candSelect.value = '';
      } else if (role === 'ممثل مرشح / وكيل') {
        const textInput = document.getElementById('observerNameTextInput');
        const repCandSelect = document.getElementById('observerRepCandidateSelect');
        name = textInput.value.trim();
        if (!name) {
          showToast('يرجى إدخال اسم ممثل المرشح / الوكيل.', 'warning');
          return;
        }
        if (state.candidates.length === 0) {
          showToast('يرجى إضافة المرشحين أولاً لتحديد المرشح المُوكِّل.', 'warning');
          return;
        }
        candidateId = repCandSelect ? repCandSelect.value : '';
        const candIdx = state.candidates.findIndex((c) => c.id === candidateId);
        const cand = candIdx >= 0 ? state.candidates[candIdx] : null;
        if (!cand) {
          showToast('يرجى اختيار المرشح المُوكِّل من القائمة.', 'warning');
          return;
        }
        note = `عن المرشح: #${candIdx + 1} ${cand.name}${cand.symbol ? ` (${cand.symbol})` : ''}`;
        textInput.value = '';
        if (repCandSelect) repCandSelect.value = '';
      } else {
        const textInput = document.getElementById('observerNameTextInput');
        name = textInput.value.trim();
        if (!name) {
          showToast('يرجى إدخال اسم الحاضر.', 'warning');
          return;
        }
        textInput.value = '';
      }

      state.observers.push({
        id: generateId('obs'),
        role,
        name,
        candidateId,
        note
      });
      noteInput.value = '';
      saveState();
      renderObserversList();
      refreshObserverCandidateDropdown();
    }

    function removeObserver(id) {
      state.observers = state.observers.filter((o) => o.id !== id);
      saveState();
      renderObserversList();
      refreshObserverCandidateDropdown();
    }

    function renderObserversList() {
      const container = document.getElementById('observersListContainer');
      if (!container) return;
      if (state.observers.length === 0) {
        container.innerHTML = `<p class="text-xs text-slate-400">لم يتم تسجيل حضور مراقبين أو مرشحين بعد.</p>`;
        return;
      }
      container.innerHTML = state.observers.map((o) => `
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
          <div class="min-w-0">
            <span class="text-xs sm:text-sm font-extrabold text-slate-900">${escapeHtml(o.name)}</span>
            <span class="mr-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">${escapeHtml(o.role)}</span>
            ${o.note ? `<span class="block text-[11px] text-slate-500 mt-0.5">${escapeHtml(o.note)}</span>` : ''}
          </div>
          <button type="button" data-ev="click" data-fn="removeObserver" data-arg="${escapeHtml(o.id)}" class="p-1 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold" aria-label="حذف الحاضر">✕</button>
        </div>
      `).join('');
      updateSetupSidebarSummaries();
    }

    function updateBallotChoicesMode(mode) {
      if (!guardBeforeTallyLock()) {
        renderSetupStage();
        applyFinalApprovalLock();
        return;
      }
      state.settings.ballotChoicesMode = mode === 'exact' ? 'exact' : 'range';
      saveState();
      const rangeBox = document.getElementById('ballotChoicesRangeBox');
      const exactBox = document.getElementById('ballotChoicesExactBox');
      if (rangeBox) rangeBox.classList.toggle('hidden', state.settings.ballotChoicesMode === 'exact');
      if (exactBox) exactBox.classList.toggle('hidden', state.settings.ballotChoicesMode !== 'exact');
    }

    function renderSetupStage() {
      const s = state.settings;
      document.getElementById('electionTitleInput').value = s.title || '';
      document.getElementById('eligibleVotersInput').value = s.eligibleVoters || '';
      document.getElementById('winnersCountInput').value = s.winnersCount || 1;
      const mode = s.ballotChoicesMode === 'exact' ? 'exact' : 'range';
      const modeSel = document.getElementById('ballotChoicesModeSelect');
      if (modeSel) modeSel.value = mode;
      const minEl = document.getElementById('minChoicesInput');
      if (minEl) minEl.value = s.minChoices ?? 1;
      document.getElementById('maxChoicesInput').value = s.maxChoices ?? 1;
      const exactEl = document.getElementById('exactChoicesInput');
      if (exactEl) exactEl.value = s.exactChoices ?? 1;
      const rangeBox = document.getElementById('ballotChoicesRangeBox');
      const exactBox = document.getElementById('ballotChoicesExactBox');
      if (rangeBox) rangeBox.classList.toggle('hidden', mode === 'exact');
      if (exactBox) exactBox.classList.toggle('hidden', mode !== 'exact');
      document.getElementById('hideResultsCheckbox').checked = !!s.hideResultsDuringTally;

      document.getElementById('quorumEnabledCheckbox').checked = !!s.quorumEnabled;
      document.getElementById('quorumMinInput').value = s.quorumMinAttendees || 50;
      document.getElementById('quorumInputBox').classList.toggle('hidden', !s.quorumEnabled);

      document.getElementById('minVotesTypeSelect').value = s.minVotesType || 'none';
      document.getElementById('minVotesValueInput').value = s.minVotesValue || '';
      applyMinVotesTypeUi(s.minVotesType || 'none');

      document.querySelectorAll('input[name="electionDurationMode"]').forEach((r) => {
        r.checked = r.value === (s.electionDurationMode || 'single');
      });
      document.getElementById('electionStartDateInput').value = s.electionStartDate || getTodayDateString();
      document.getElementById('electionEndDateInput').value = s.electionEndDate || s.electionStartDate || getTodayDateString();
      document.getElementById('votingOpenTimeInput').value = s.votingOpenTime || '';
      document.getElementById('votingCloseTimeInput').value = s.votingCloseTime || '';
      applyElectionDurationModeUi(s.electionDurationMode || 'single');

      document.getElementById('tallyDateInput').value = s.tallyDate || getTodayDateString();
      document.getElementById('tallyStartTimeInput').value = s.tallyStartTime || getNowTimeString();
      document.getElementById('tallyEndAutoCheckbox').checked = s.tallyEndAuto !== false;
      document.getElementById('tallyEndDateInput').value = s.tallyEndDate || getTodayDateString();
      document.getElementById('tallyEndTimeInput').value = s.tallyEndTime || '';
      applyTallyEndAutoUi(s.tallyEndAuto !== false);

      renderBoxesList();
      renderDeviceRegistryList();
      renderTaxonomySetup();
      renderCandidatesList();
      renderCommitteeList();
      renderObserversList();
      handleObserverRoleChange();
      renderSetupStep();
    }

    function getTaxonomyRulesKey(kind) {
      if (kind === 'seat') return 'seatRules';
      if (kind === 'list') return 'listRules';
      return 'quotaRules';
    }

    function addTaxonomyRule(kind) {
      if (!guardBeforeTallyLock()) return;
      const prefix = kind === 'seat' ? 'seatRule' : (kind === 'list' ? 'listRule' : 'quotaRule');
      const nameEl = document.getElementById(`${prefix}NameInput`);
      const modeEl = document.getElementById(`${prefix}ModeSelect`);
      const targetEl = document.getElementById(`${prefix}TargetInput`);
      const minEl = document.getElementById(`${prefix}MinInput`);
      const maxEl = document.getElementById(`${prefix}MaxInput`);
      const name = (nameEl?.value || '').trim();
      if (!name) {
        showToast('يرجى إدخال الاسم أولاً.', 'warning');
        if (nameEl) nameEl.focus();
        return;
      }
      const key = getTaxonomyRulesKey(kind);
      if (!Array.isArray(state.settings[key])) state.settings[key] = [];
      if (state.settings[key].some((r) => r.name === name)) {
        showToast(`البند "${name}" مضاف بالفعل.`, 'warning');
        return;
      }
      const targetMode = modeEl?.value === 'percent' ? 'percent' : 'count';
      const targetRaw = (targetEl?.value || '').trim();
      const minRaw = (minEl?.value || '').trim();
      const maxRaw = (maxEl?.value || '').trim();
      const rule = {
        id: generateId(kind),
        name,
        targetMode,
        targetValue: targetRaw !== '' ? Math.max(0, Number(targetRaw) || 0) : null,
        min: minRaw !== '' ? Math.max(0, Number(minRaw) || 0) : null,
        max: maxRaw !== '' ? Math.max(0, Number(maxRaw) || 0) : null
      };
      if (rule.min !== null && rule.max !== null && rule.min > rule.max) {
        showToast('الحد الأدنى لا يمكن أن يتجاوز الحد الأعلى.', 'error');
        return;
      }
      state.settings[key].push(rule);
      if (nameEl) nameEl.value = '';
      if (targetEl) targetEl.value = '';
      if (minEl) minEl.value = '';
      if (maxEl) maxEl.value = '';
      saveState();
      enqueueAuditEvent('SETUP_CHANGE', null, { action: `${kind}_rule_add`, name, targetMode, targetValue: rule.targetValue, min: rule.min, max: rule.max });
      renderTaxonomySetup();
      showToast(`تمت إضافة "${name}" بنجاح.`, 'success');
    }

    function removeSeatRule(id) {
      if (!guardBeforeTallyLock()) return;
      state.settings.seatRules = (state.settings.seatRules || []).filter((r) => r.id !== id);
      saveState();
      enqueueAuditEvent('SETUP_CHANGE', null, { action: 'seat_rule_remove', id });
      renderTaxonomySetup();
    }

    function removeListRule(id) {
      if (!guardBeforeTallyLock()) return;
      state.settings.listRules = (state.settings.listRules || []).filter((r) => r.id !== id);
      saveState();
      enqueueAuditEvent('SETUP_CHANGE', null, { action: 'list_rule_remove', id });
      renderTaxonomySetup();
    }

    function removeQuotaRule(id) {
      if (!guardBeforeTallyLock()) return;
      state.settings.quotaRules = (state.settings.quotaRules || []).filter((r) => r.id !== id);
      saveState();
      enqueueAuditEvent('SETUP_CHANGE', null, { action: 'quota_rule_remove', id });
      renderTaxonomySetup();
    }

    function formatRuleSummaryText(r) {
      const unit = r.targetMode === 'percent' ? '%' : ' مقعد/ناجح';
      const parts = [];
      if (r.targetValue !== null && r.targetValue !== undefined) parts.push(`المطلوب: ${r.targetValue}${unit}`);
      if (r.min !== null && r.min !== undefined) parts.push(`أدنى: ${r.min}${r.targetMode === 'percent' ? '%' : ''}`);
      if (r.max !== null && r.max !== undefined) parts.push(`أعلى: ${r.max}${r.targetMode === 'percent' ? '%' : ''}`);
      return parts.length > 0 ? parts.join(' • ') : 'تصنيف بدون حد عددي';
    }

    function renderCandidateTaxonomyDropdowns() {
      const s = state.settings || {};
      const seatRules = Array.isArray(s.seatRules) ? s.seatRules : [];
      const listRules = Array.isArray(s.listRules) ? s.listRules : [];
      const quotaRules = Array.isArray(s.quotaRules) ? s.quotaRules : [];

      const bindSel = (wrapId, selId, rules, emptyLabel) => {
        const wrap = document.getElementById(wrapId);
        const sel = document.getElementById(selId);
        if (wrap) wrap.classList.toggle('hidden', rules.length === 0);
        if (sel) {
          const prev = sel.value;
          sel.innerHTML = [
            `<option value="">${emptyLabel}</option>`,
            ...rules.map((r) => `<option value="${escapeHtml(r.name)}">${escapeHtml(r.name)}</option>`)
          ].join('');
          sel.value = rules.some((r) => r.name === prev) ? prev : '';
        }
      };

      bindSel('candidateSeatWrap', 'candidateSeatSelect', seatRules, 'بدون تحديد');
      bindSel('candidateListWrap', 'candidateListSelect', listRules, 'فردي (بدون قائمة)');
      bindSel('candidateQuotaWrap', 'candidateQuotaSelect', quotaRules, 'عامة (بدون كوتا محددة)');

      bindSel('editCandidateSeatWrap', 'editCandidateSeatSelect', seatRules, 'بدون تحديد');
      bindSel('editCandidateListWrap', 'editCandidateListSelect', listRules, 'فردي (بدون قائمة)');
      bindSel('editCandidateQuotaWrap', 'editCandidateQuotaSelect', quotaRules, 'عامة (بدون كوتا محددة)');
    }

    function renderTaxonomySetup() {
      const s = state.settings || {};
      const renderList = (contId, rules, removeFn) => {
        const el = document.getElementById(contId);
        if (!el) return;
        el.innerHTML = (Array.isArray(rules) ? rules : []).map((r) => `
          <div class="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs">
            <div>
              <strong class="text-civic-900">${escapeHtml(r.name)}</strong>
              <span class="text-slate-600 mr-1.5">(${escapeHtml(formatRuleSummaryText(r))})</span>
            </div>
            <button type="button" data-ev="click" data-fn="${removeFn}" data-arg="${escapeHtml(r.id)}" class="px-2 py-0.5 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold" aria-label="حذف">✕</button>
          </div>
        `).join('');
      };
      renderList('seatRulesListContainer', s.seatRules, 'removeSeatRule');
      renderList('listRulesListContainer', s.listRules, 'removeListRule');
      renderList('quotaRulesListContainer', s.quotaRules, 'removeQuotaRule');
      renderCandidateTaxonomyDropdowns();
      updateSetupSidebarSummaries();
    }

    const SETUP_STEPS = [
      { id: 'rules', cardId: 'votingRulesCard' },
      { id: 'schedule', cardId: 'scheduleCard' },
      { id: 'boxes', cardId: 'boxesCard' },
      { id: 'taxonomy', cardId: 'taxonomyCard' },
      { id: 'candidates', cardId: 'candidatesCard' },
      { id: 'committee', cardId: 'committeeCard' }
    ];
    let activeSetupStep = 'rules';

    function setSetupStep(stepId) {
      if (!SETUP_STEPS.some((s) => s.id === stepId)) return;
      activeSetupStep = stepId;
      renderSetupStep();
    }

    function nextSetupStep() {
      const idx = SETUP_STEPS.findIndex((s) => s.id === activeSetupStep);
      if (idx >= 0 && idx < SETUP_STEPS.length - 1) {
        activeSetupStep = SETUP_STEPS[idx + 1].id;
        renderSetupStep();
      }
    }

    function prevSetupStep() {
      const idx = SETUP_STEPS.findIndex((s) => s.id === activeSetupStep);
      if (idx > 0) {
        activeSetupStep = SETUP_STEPS[idx - 1].id;
        renderSetupStep();
      }
    }

    function updateSetupSidebarSummaries() {
      const s = state.settings;
      const rulesSum = document.getElementById('setupSummaryRules');
      if (rulesSum) {
        rulesSum.textContent = (s.title && s.title.trim())
          ? s.title.trim()
          : `عدد المقاعد: ${s.winnersCount || 1}`;
      }
      const schedSum = document.getElementById('setupSummarySchedule');
      if (schedSum) {
        schedSum.textContent = s.tallyDate || getTodayDateString();
      }
      const boxesSum = document.getElementById('setupSummaryBoxes');
      if (boxesSum) {
        boxesSum.textContent = s.boxMode === 'multiple'
          ? `${state.boxes.length} صناديق`
          : 'صندوق واحد';
      }
      const taxSum = document.getElementById('setupSummaryTaxonomy');
      if (taxSum) {
        const sc = (s.seatRules || []).length;
        const lc = (s.listRules || []).length;
        const qc = (s.quotaRules || []).length;
        const totalTax = sc + lc + qc;
        taxSum.textContent = totalTax > 0
          ? `${sc} مقعد • ${lc} قائمة • ${qc} كوتا`
          : 'اختياري (فارغ)';
      }
      const candSum = document.getElementById('setupSummaryCandidates');
      if (candSum) {
        candSum.textContent = `${state.candidates.length} مرشح`;
      }
      const commSum = document.getElementById('setupSummaryCommittee');
      if (commSum) {
        commSum.textContent = `${(state.committeeMembers || []).length} أعضاء • ${(state.observers || []).length} حضور`;
      }
      const hint = document.getElementById('setupReadinessHint');
      if (hint) {
        if (state.candidates.length === 0) {
          hint.className = 'p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-900';
          hint.textContent = 'أضف مرشحاً واحداً على الأقل قبل بدء الفرز.';
        } else {
          hint.className = 'p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-900';
          hint.textContent = `جاهز لبدء الفرز (${state.candidates.length} مرشح).`;
        }
      }
    }

    function renderSetupStep() {
      const idx = Math.max(0, SETUP_STEPS.findIndex((s) => s.id === activeSetupStep));
      const current = SETUP_STEPS[idx];
      activeSetupStep = current.id;

      SETUP_STEPS.forEach((step) => {
        const card = document.getElementById(step.cardId);
        if (card) card.classList.toggle('hidden', step.id !== current.id);
      });

      document.querySelectorAll('.setup-step-btn').forEach((btn) => {
        const isActive = btn.getAttribute('data-setup-step') === current.id;
        const num = btn.querySelector('.setup-step-num');
        const sub = btn.querySelector('.setup-step-sub');
        if (isActive) {
          btn.className = 'setup-step-btn w-full text-right p-3 rounded-xl border transition flex items-start gap-2.5 bg-civic-900 text-white border-civic-900 shadow-sm';
          btn.setAttribute('aria-current', 'step');
          if (num) num.className = 'setup-step-num w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 bg-white text-civic-900';
          if (sub) sub.className = 'setup-step-sub block text-[11px] truncate mt-0.5 text-civic-100';
        } else {
          btn.className = 'setup-step-btn w-full text-right p-3 rounded-xl border transition flex items-start gap-2.5 bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200';
          btn.removeAttribute('aria-current');
          if (num) num.className = 'setup-step-num w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 bg-civic-100 text-civic-900';
          if (sub) sub.className = 'setup-step-sub block text-[11px] truncate mt-0.5 text-slate-600';
        }
      });

      const progEl = document.getElementById('setupSidebarProgress');
      if (progEl) progEl.textContent = `${idx + 1} / ${SETUP_STEPS.length}`;
      const counterEl = document.getElementById('setupStepCounter');
      if (counterEl) counterEl.textContent = `صفحة ${idx + 1} من ${SETUP_STEPS.length}`;

      const prevBtn = document.getElementById('setupPrevBtn');
      if (prevBtn) prevBtn.disabled = idx === 0;
      const nextBtn = document.getElementById('setupNextBtn');
      if (nextBtn) nextBtn.classList.toggle('hidden', idx === SETUP_STEPS.length - 1);
      const finishBtn = document.getElementById('setupFinishToTallyBtn');
      if (finishBtn) finishBtn.classList.toggle('hidden', idx !== SETUP_STEPS.length - 1);

      updateSetupSidebarSummaries();
    }

    // =========================================================
    // المرحلة 2: منطق الفرز المباشر
    // =========================================================
    function getVoteCountsMap() {
      return coreGetVoteCountsMap(state.ballots, state.candidates);
    }

    function getInvalidVoteCountsMap() {
      return coreGetInvalidVoteCountsMap(state.ballots, state.candidates);
    }

    function ensureTallyEditable() {
      if (storageWriteBlocked) {
        showToast('⛔ تم إيقاف الفرز بسبب فشل الحفظ في قاعدة بيانات المتصفح (IndexedDB).', 'error');
        return false;
      }
      if (state.resultApproved) {
        showToast('تم اعتماد النتيجة نهائياً ولا يمكن تعديل الفرز.', 'warning');
        return false;
      }
      if (state.tallyFinished) {
        showToast('تم إنهاء عملية الفرز؛ لتعديل الفرز اضغط "إعادة فتح الفرز".', 'warning');
        return false;
      }
      if (state.tallyPaused) {
        showToast('عملية الفرز متوقفة مؤقتاً؛ اضغط "استئناف عملية الفرز" للمتابعة.', 'warning');
        return false;
      }
      return true;
    }

    function toggleCandidateSelection(candId) {
      if (!ensureTallyEditable()) return;
      if (selectedCandidateIds.has(candId)) {
        selectedCandidateIds.delete(candId);
        playTone(420, 0.05);
      } else {
        selectedCandidateIds.add(candId);
        playTone(620, 0.06);
      }
      renderTallySelectionUi();
    }

    function clearCurrentSelection() {
      selectedCandidateIds.clear();
      renderTallySelectionUi();
    }

    function formatBallotChoicesRuleLabel() {
      const s = state.settings;
      const mode = s.ballotChoicesMode === 'exact' ? 'exact' : 'range';
      if (mode === 'exact') {
        const exact = Math.max(1, parseInt(s.exactChoices, 10) || 1);
        return exact === 1 ? 'رقم ثابت: مرشح واحد (1) بالضبط' : `رقم ثابت: ${exact} مرشحين بالضبط`;
      }
      const min = Math.max(0, parseInt(s.minChoices, 10) || 0);
      const max = Math.max(0, parseInt(s.maxChoices, 10) || 0);
      if (min > 0 && max > 0) {
        if (min === max) return min === 1 ? 'مرشح واحد (1)' : `${min} مرشحين`;
        return `من ${min} إلى ${max} مرشحين`;
      }
      if (min > 0) return `الحد الأدنى ${min} (بدون حد أقصى)`;
      if (max > 0) return max === 1 ? 'الحد الأقصى: مرشح واحد (1)' : `الحد الأقصى: ${max} مرشحين`;
      return '';
    }

    function evaluateBallotValidity(count) {
      return coreEvaluateBallotValidity(count, state.settings);
    }

    function renderTallySelectionUi() {
      const count = selectedCandidateIds.size;
      const check = evaluateBallotValidity(count);
      const isRuleViolated = count > 0 && !check.valid;

      const badge = document.getElementById('selectedCountBadge');
      if (badge) {
        badge.textContent = check.badgeText;
      }

      const overAlert = document.getElementById('overLimitAlert');
      const overAlertText = document.getElementById('overLimitAlertText');
      if (overAlert) overAlert.classList.toggle('hidden', !isRuleViolated);
      if (overAlertText && isRuleViolated) {
        overAlertText.textContent = `⚠️ ${check.reason} — ستُسجّل الورقة كـ «ورقة باطلة» مع تجميع صوت باطل لكل مرشح من المختارين (${count}).`;
      }

      const submitBtn = document.getElementById('submitValidBtn');
      if (submitBtn) {
        submitBtn.disabled = count === 0;
        submitBtn.classList.toggle('opacity-50', count === 0);
        if (isRuleViolated) {
          submitBtn.className = 'py-3.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-black shadow-sm transition flex items-center justify-center gap-2';
          submitBtn.innerHTML = `<span>⚠️ تسجيل ورقة باطلة (${count})</span><span class="text-[11px] opacity-80">(Enter)</span>`;
        } else {
          submitBtn.className = 'py-3.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-black shadow-sm transition flex items-center justify-center gap-2' + (count === 0 ? ' opacity-50' : '');
          submitBtn.innerHTML = '<span>✅ اعتماد صوت صحيح</span><span class="text-[11px] opacity-80">(Enter)</span>';
        }
      }

      document.querySelectorAll('[data-tally-cand-id]').forEach((card) => {
        const cid = card.getAttribute('data-tally-cand-id');
        const isSelected = selectedCandidateIds.has(cid);
        card.classList.toggle('candidate-card-selected', isSelected);
        const checkEl = card.querySelector('.cand-check-indicator');
        if (checkEl) {
          checkEl.textContent = isSelected ? '✓' : '';
          checkEl.className = isSelected
            ? 'cand-check-indicator w-6 h-6 rounded-lg bg-emerald-700 text-white text-xs font-black flex items-center justify-center shrink-0'
            : 'cand-check-indicator w-6 h-6 rounded-lg border border-slate-300 bg-white text-xs font-black flex items-center justify-center shrink-0';
        }
      });
    }

    function checkActiveBoxCompletionAfterBallot(boxId) {
      if (state.settings.boxMode !== 'multiple') return;
      const box = state.boxes.find((b) => b.id === boxId);
      if (!box || !box.capacity || box.capacity <= 0) return;
      const boxCount = state.ballots.filter((b) => b.boxId === boxId).length;
      if (boxCount >= box.capacity) {
        showToast(`اكتمل عدد أوراق "${box.name}" (${boxCount}/${box.capacity}). يمكنك الانتقال للصندوق التالي.`, 'warning');
      }
    }

    function updateQuickUndoBanner(summary) {
      lastRecordedBallotSummary = summary || '';
      const banner = document.getElementById('quickUndoBanner');
      const textEl = document.getElementById('quickUndoText');
      if (!banner || !textEl) return;
      if (lastRecordedBallotSummary && !state.tallyFinished && !state.resultApproved && !state.tallyPaused) {
        textEl.textContent = lastRecordedBallotSummary;
        banner.classList.remove('hidden');
      } else {
        banner.classList.add('hidden');
      }
    }

    function recordValidBallot() {
      if (!ensureTallyEditable()) return;
      const count = selectedCandidateIds.size;
      if (count === 0) {
        showToast('اختر مرشحاً واحداً على الأقل لاعتماد الصوت الصحيح، أو اختر "ورقة فارغة".', 'warning');
        return;
      }
      const check = evaluateBallotValidity(count);
      const boxId = state.settings.boxMode === 'multiple' ? state.activeBoxId : (state.boxes[0]?.id || 'box_1');
      if (!check.valid) {
        const pickedIds = Array.from(selectedCandidateIds);
        const balId = generateId('bal');
        state.ballots.push({
          id: balId,
          type: 'invalid',
          candidateIds: pickedIds,
          invalidReason: check.reason,
          boxId,
          timestamp: new Date().toISOString()
        });
        selectedCandidateIds.clear();
        saveState();
        enqueueAuditEvent('BALLOT_ADD', boxId, { ballotId: balId, ballotType: 'invalid', candidateIds: pickedIds, invalidReason: check.reason });
        playTone(260, 0.12, 'sawtooth');
        renderTallyStage();
        updateQuickUndoBanner(`تم تسجيل الورقة #${state.ballots.length} كـ «ورقة باطلة» (${pickedIds.length} اختيار).`);
        checkActiveBoxCompletionAfterBallot(boxId);
        showToast(`تم تسجيل الورقة كـ «ورقة باطلة» وإضافة صوت باطل لكل مرشح من المختارين (${pickedIds.length}).`, 'warning');
        return;
      }
      const pickedIds = Array.from(selectedCandidateIds);
      const balId = generateId('bal');
      state.ballots.push({
        id: balId,
        type: 'valid',
        candidateIds: pickedIds,
        boxId,
        timestamp: new Date().toISOString()
      });
      selectedCandidateIds.clear();
      saveState();
      enqueueAuditEvent('BALLOT_ADD', boxId, { ballotId: balId, ballotType: 'valid', candidateIds: pickedIds });
      playTone(760, 0.09);
      renderTallyStage();
      updateQuickUndoBanner(`تم اعتماد الورقة #${state.ballots.length} (صوت صحيح — ${pickedIds.length} مرشح).`);
      checkActiveBoxCompletionAfterBallot(boxId);
    }

    function recordBlankBallot() {
      if (!ensureTallyEditable()) return;
      const boxId = state.settings.boxMode === 'multiple' ? state.activeBoxId : (state.boxes[0]?.id || 'box_1');
      const balId = generateId('bal');
      state.ballots.push({
        id: balId,
        type: 'blank',
        candidateIds: [],
        boxId,
        timestamp: new Date().toISOString()
      });
      selectedCandidateIds.clear();
      saveState();
      enqueueAuditEvent('BALLOT_ADD', boxId, { ballotId: balId, ballotType: 'blank', candidateIds: [] });
      playTone(480, 0.09);
      renderTallyStage();
      updateQuickUndoBanner(`تم تسجيل الورقة #${state.ballots.length} (ورقة فارغة).`);
      checkActiveBoxCompletionAfterBallot(boxId);
    }

    function recordInvalidBallot() {
      if (!ensureTallyEditable()) return;
      const boxId = state.settings.boxMode === 'multiple' ? state.activeBoxId : (state.boxes[0]?.id || 'box_1');
      const pickedIds = Array.from(selectedCandidateIds);
      const check = pickedIds.length > 0 ? evaluateBallotValidity(pickedIds.length) : { valid: true, reason: '' };
      const balId = generateId('bal');
      const invalidReason = !check.valid ? check.reason : '';
      state.ballots.push({
        id: balId,
        type: 'invalid',
        candidateIds: pickedIds,
        invalidReason,
        boxId,
        timestamp: new Date().toISOString()
      });
      selectedCandidateIds.clear();
      saveState();
      enqueueAuditEvent('BALLOT_ADD', boxId, { ballotId: balId, ballotType: 'invalid', candidateIds: pickedIds, invalidReason });
      playTone(260, 0.12, 'sawtooth');
      renderTallyStage();
      updateQuickUndoBanner(`تم تسجيل الورقة #${state.ballots.length} (صوت باطل).`);
      checkActiveBoxCompletionAfterBallot(boxId);
      if (pickedIds.length > 0) {
        showToast(`تم تسجيل الورقة كـ «ورقة باطلة» وإضافة صوت باطل لكل مرشح من المختارين (${pickedIds.length}).`, 'warning');
      }
    }

    function handlePauseResumeClick() {
      if (state.tallyFinished || state.resultApproved) {
        showToast('عملية الفرز منتهية بالفعل.', 'info');
        return;
      }
      if (state.tallyPaused) {
        resumeTally();
      } else {
        openPauseTallyModal();
      }
    }

    function openPauseTallyModal() {
      const input = document.getElementById('pauseReasonInput');
      if (input) input.value = '';
      const modal = document.getElementById('pauseTallyModal');
      if (modal) modal.classList.remove('hidden');
      setTimeout(() => { if (input) input.focus(); }, 60);
    }

    function closePauseTallyModal() {
      const modal = document.getElementById('pauseTallyModal');
      if (modal) modal.classList.add('hidden');
    }

    function confirmPauseTally() {
      const input = document.getElementById('pauseReasonInput');
      const reason = input ? input.value.trim() : '';
      if (!reason) {
        showToast('يرجى ذكر سبب إيقاف عملية الفرز.', 'warning');
        if (input) input.focus();
        return;
      }
      if (!Array.isArray(state.pauseLogs)) state.pauseLogs = [];
      const pauseId = generateId('pause');
      const pausedDate = getTodayDateString();
      const pausedAt = getNowTimeString();
      state.pauseLogs.push({
        id: pauseId,
        reason,
        pausedDate,
        pausedAt,
        pausedIso: new Date().toISOString(),
        resumedDate: '',
        resumedAt: '',
        resumedIso: ''
      });
      state.tallyPaused = true;
      selectedCandidateIds.clear();
      closePauseTallyModal();
      saveState();
      enqueueAuditEvent('TALLY_PAUSE', null, { pauseId, reason, pausedDate, pausedAt });
      renderTallyStage();
      updateQuickUndoBanner('');
      showToast('تم إيقاف عملية الفرز مؤقتاً وتعطيل لوحة التصويت.', 'warning');
    }

    function resumeTally() {
      if (!state.tallyPaused) return;
      if (!Array.isArray(state.pauseLogs)) state.pauseLogs = [];
      let resumedLog = null;
      for (let i = state.pauseLogs.length - 1; i >= 0; i--) {
        if (!state.pauseLogs[i].resumedIso) {
          state.pauseLogs[i].resumedDate = getTodayDateString();
          state.pauseLogs[i].resumedAt = getNowTimeString();
          state.pauseLogs[i].resumedIso = new Date().toISOString();
          resumedLog = state.pauseLogs[i];
          break;
        }
      }
      state.tallyPaused = false;
      saveState();
      if (resumedLog) {
        enqueueAuditEvent('TALLY_RESUME', null, { pauseId: resumedLog.id, resumedDate: resumedLog.resumedDate, resumedAt: resumedLog.resumedAt });
      }
      renderTallyStage();
      const pauseBtnEl = document.getElementById('pauseTallyBtn');
      if (pauseBtnEl && document.activeElement === pauseBtnEl) {
        pauseBtnEl.blur();
      }
      if (document.activeElement && document.activeElement.closest && document.activeElement.closest('#tallyPausedBanner')) {
        document.activeElement.blur();
      }
      showToast('تم استئناف عملية الفرز وتفعيل لوحة التصويت.', 'success');
    }

    function undoLastBallot() {
      if (!ensureTallyEditable()) return;
      if (state.ballots.length === 0) {
        showToast('لا توجد أوراق مسجلة للتراجع عنها.', 'info');
        return;
      }
      const removed = state.ballots.pop();
      selectedCandidateIds.clear();
      logWorkflowEvent('void_undo', '↩️ تراجع عن آخر ورقة', `إلغاء الورقة (${removed.id})`);
      saveState();
      enqueueAuditEvent('BALLOT_VOID', removed.boxId || null, { targetBallotId: removed.id, reason: 'undo' });
      playTone(360, 0.08);
      renderTallyStage();
      updateQuickUndoBanner('');
      showToast('تم التراجع عن آخر ورقة مسجلة وتوثيق الإجراء في السجل', 'info');
    }

    function deleteBallotById(ballotId) {
      if (!ensureTallyEditable()) return;
      const target = state.ballots.find((b) => b.id === ballotId);
      if (!target) return;
      state.ballots = state.ballots.filter((b) => b.id !== ballotId);
      logWorkflowEvent('void_delete', '🗑️ حذف ورقة من السجل', `حذف الورقة (${target.id})`);
      saveState();
      enqueueAuditEvent('BALLOT_VOID', target.boxId || null, { targetBallotId: target.id, reason: 'delete' });
      renderTallyStage();
      updateQuickUndoBanner('');
      showToast('تم حذف الورقة من السجل وإعادة الحساب وتوثيق الإجراء', 'info');
    }

    function selectActiveBox(boxId) {
      state.activeBoxId = boxId;
      saveState();
      renderTallyStage();
    }

    function goToNextBox() {
      const idx = state.boxes.findIndex((b) => b.id === state.activeBoxId);
      if (idx >= 0 && idx < state.boxes.length - 1) {
        state.activeBoxId = state.boxes[idx + 1].id;
        saveState();
        renderTallyStage();
        showToast(`تم الانتقال إلى "${state.boxes[idx + 1].name}"`, 'success');
      } else {
        showToast('هذا هو الصندوق الأخير في القائمة.', 'info');
      }
    }

    function finishTallyAndShowResults() {
      if (state.settings.tallyEndAuto !== false) {
        state.settings.tallyEndDate = getTodayDateString();
        state.settings.tallyEndTime = getNowTimeString();
        saveState();
      }
      switchStage('results');
    }

    function renderTallyStage() {
      const total = state.ballots.length;
      const valid = state.ballots.filter((b) => b.type === 'valid').length;
      const blank = state.ballots.filter((b) => b.type === 'blank').length;
      const invalid = state.ballots.filter((b) => b.type === 'invalid').length;

      document.getElementById('statTotalBallots').textContent = total;
      document.getElementById('statValidBallots').textContent = valid;
      document.getElementById('statBlankBallots').textContent = blank;
      document.getElementById('statInvalidBallots').textContent = invalid;
      document.getElementById('navTallyCount').textContent = total;
      document.getElementById('currentBallotNumber').textContent = total + 1;

      const ruleLabel = formatBallotChoicesRuleLabel();
      document.getElementById('tallyRuleHint').textContent = ruleLabel
        ? `شرط صحة الورقة: ${ruleLabel} — وأي اختيار يخالف الشرط يُسجّل كورقة باطلة مع تجميع الأصوات الباطلة لكل مرشح.`
        : 'الاختيار مفتوح لأي عدد من المرشحين في الورقة الواحدة';

      // شريط الصندوق النشط
      const boxBanner = document.getElementById('activeBoxBanner');
      if (state.settings.boxMode === 'multiple' && state.boxes.length > 0) {
        boxBanner.classList.remove('hidden');
        if (!state.boxes.some((b) => b.id === state.activeBoxId)) {
          state.activeBoxId = state.boxes[0].id;
        }
        const activeBox = state.boxes.find((b) => b.id === state.activeBoxId) || state.boxes[0];
        const activeIdx = state.boxes.findIndex((b) => b.id === activeBox.id);
        const boxBallotsCount = state.ballots.filter((b) => b.boxId === activeBox.id).length;

        document.getElementById('activeBoxTitle').textContent = `${activeBox.name} (${activeIdx + 1} من ${state.boxes.length})`;
        document.getElementById('activeBoxProgressText').textContent = activeBox.capacity > 0
          ? `تم فرز ${boxBallotsCount} من أصل ${activeBox.capacity} ورقة`
          : `تم فرز ${boxBallotsCount} ورقة في هذا الصندوق`;

        const selector = document.getElementById('activeBoxSelector');
        selector.innerHTML = state.boxes.map((b) => {
          const c = state.ballots.filter((bal) => bal.boxId === b.id).length;
          return `<option value="${b.id}" ${b.id === activeBox.id ? 'selected' : ''}>${escapeHtml(b.name)} (${c}${b.capacity > 0 ? '/' + b.capacity : ''})</option>`;
        }).join('');

        const nextBtn = document.getElementById('nextBoxBtn');
        nextBtn.classList.toggle('hidden', activeIdx >= state.boxes.length - 1);

        const barWrap = document.getElementById('activeBoxProgressBarWrap');
        const bar = document.getElementById('activeBoxProgressBar');
        if (activeBox.capacity > 0) {
          barWrap.classList.remove('hidden');
          const pct = Math.min(100, Math.round((boxBallotsCount / activeBox.capacity) * 100));
          bar.style.width = `${pct}%`;
        } else {
          barWrap.classList.add('hidden');
        }
      } else {
        boxBanner.classList.add('hidden');
      }

      // بطاقات المرشحين
      const voteMap = getVoteCountsMap();
      const invalidVoteMap = getInvalidVoteCountsMap();
      const hideCounts = !!state.settings.hideResultsDuringTally;
      const grid = document.getElementById('tallyCandidatesGrid');
      const allowNumberShortcuts = state.candidates.length <= 9;
      grid.innerHTML = state.candidates.map((c, idx) => {
        const shortcut = (allowNumberShortcuts && idx < 9) ? `<span class="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-black">${idx + 1}</span>` : '<span></span>';
        const invCount = invalidVoteMap[c.id] || 0;
        const votesBadge = !hideCounts
          ? `<div class="flex items-center gap-1.5 flex-wrap justify-end">
              <span class="px-2 py-0.5 rounded-full bg-civic-50 text-civic-900 text-xs font-extrabold">${voteMap[c.id] || 0} صوت</span>
              ${invCount > 0 ? `<span class="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-extrabold">باطل: ${invCount}</span>` : ''}
            </div>`
          : `<span class="text-[11px] text-slate-400 font-semibold">مخفي</span>`;
        return `
          <button type="button" data-tally-cand-id="${c.id}" data-ev="click" data-fn="toggleCandidateSelection" data-arg="${c.id}"
            class="text-right p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border-2 border-slate-200 transition flex flex-col justify-between gap-2">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="text-sm font-black text-slate-900 leading-snug">${escapeHtml(c.name)}</p>
                ${c.symbol ? `<span class="text-xs text-slate-500 font-semibold block mt-0.5">${escapeHtml(c.symbol)}</span>` : ''}
                ${formatCandidateMetaBadgesHtml(c)}
              </div>
              <span class="cand-check-indicator w-6 h-6 rounded-lg border border-slate-300 bg-white text-xs font-black flex items-center justify-center shrink-0"></span>
            </div>
            <div class="flex items-center justify-between pt-2 border-t border-slate-200/70">
              ${shortcut}
              ${votesBadge}
            </div>
          </button>`;
      }).join('');

      renderTallySelectionUi();

      // قائمة أعلى المرشحين بالأصوات (بحد أقصى 5) عند عدم تفعيل إخفاء النتائج أثناء الفرز
      const topCard = document.getElementById('tallyTopCandidatesCard');
      const topList = document.getElementById('tallyTopCandidatesList');
      if (topCard && topList) {
        if (hideCounts) {
          topCard.classList.add('hidden');
        } else {
          topCard.classList.remove('hidden');
          const topCandidates = state.candidates
            .map((c) => ({ ...c, votes: voteMap[c.id] || 0, invalidVotes: invalidVoteMap[c.id] || 0 }))
            .sort((a, b) => b.votes - a.votes)
            .slice(0, 5);

          if (topCandidates.length === 0 || valid === 0) {
            topList.innerHTML = `<p class="text-xs text-slate-400 text-center py-3">لم تُسجل أصوات صحيحة بعد.</p>`;
          } else {
            topList.innerHTML = topCandidates.map((c, idx) => {
              const pct = valid > 0 ? ((c.votes / valid) * 100).toFixed(1) : '0.0';
              const rankBadgeClass = idx === 0 && c.votes > 0
                ? 'bg-emerald-700 text-white'
                : 'bg-slate-200 text-slate-700';
              return `
                <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-6 h-6 rounded-lg ${rankBadgeClass} text-[11px] font-black flex items-center justify-center shrink-0">${idx + 1}</span>
                    <div class="min-w-0">
                      <p class="text-xs font-extrabold text-slate-900 truncate">${escapeHtml(c.name)}</p>
                      ${c.symbol ? `<span class="text-[10px] text-slate-500 font-semibold block truncate">${escapeHtml(c.symbol)}</span>` : ''}
                    </div>
                  </div>
                  <div class="text-left shrink-0">
                    <span class="block text-xs font-black text-civic-900">${c.votes} صوت</span>
                    <span class="block text-[10px] font-bold text-slate-500">${pct}%${c.invalidVotes > 0 ? ` · <span class="text-rose-700">باطل: ${c.invalidVotes}</span>` : ''}</span>
                  </div>
                </div>`;
            }).join('');
          }
        }
      }

      // حالة انتهاء الفرز / الاعتماد / الإيقاف المؤقت
      const isApproved = !!state.resultApproved;
      const isFinished = !!(state.tallyFinished || isApproved);
      const isPaused = !isFinished && !!state.tallyPaused;
      const isBoardLocked = isFinished || isPaused;
      const pauseLogs = Array.isArray(state.pauseLogs) ? state.pauseLogs : [];
      const workflowLogs = Array.isArray(state.workflowLogs) ? state.workflowLogs : [];
      const finishedBanner = document.getElementById('tallyFinishedBanner');
      const pausedBanner = document.getElementById('tallyPausedBanner');
      const boardArea = document.getElementById('tallyBoardArea');
      const pauseBtn = document.getElementById('pauseTallyBtn');
      const undoBtn = document.getElementById('undoBallotBtn');

      if (finishedBanner) {
        finishedBanner.classList.toggle('hidden', !isFinished);
        if (isFinished) {
          const titleEl = document.getElementById('tallyFinishedTitle');
          const subEl = document.getElementById('tallyFinishedSubtext');
          const reopenBannerBtn = document.getElementById('tallyReopenFromBannerBtn');
          if (titleEl) {
            titleEl.textContent = isApproved
              ? '🔒 تم اعتماد النتيجة نهائياً — لوحة الفرز مغلقة تماماً'
              : '🔒 تم إنهاء عملية الفرز (نتيجة أولية) — لوحة الفرز غير نشطة';
          }
          if (subEl) {
            subEl.textContent = isApproved
              ? 'لا يمكن إعادة فتح الفرز أو تعديل البيانات بعد الاعتماد النهائي.'
              : 'يمكنك معاينة وطباعة النتيجة الأولية من صفحة النتيجة، أو إعادة فتح الفرز مع ذكر السبب.';
          }
          if (reopenBannerBtn) reopenBannerBtn.classList.toggle('hidden', isApproved);
        }
      }

      if (pausedBanner) {
        pausedBanner.classList.toggle('hidden', !isPaused);
        if (isPaused) {
          const activePause = pauseLogs.slice().reverse().find((p) => !p.resumedIso) || pauseLogs[pauseLogs.length - 1];
          const reasonEl = document.getElementById('tallyPausedReasonText');
          const timeEl = document.getElementById('tallyPausedTimeText');
          if (reasonEl) reasonEl.textContent = activePause ? `السبب: ${activePause.reason}` : '';
          if (timeEl) timeEl.textContent = activePause ? `وقت الإيقاف: ${activePause.pausedDate} ${activePause.pausedAt}` : '';
        }
      }

      if (boardArea) {
        if (isBoardLocked) {
          boardArea.style.opacity = '0.45';
          boardArea.style.pointerEvents = 'none';
          boardArea.style.filter = 'grayscale(45%)';
          boardArea.setAttribute('aria-disabled', 'true');
          boardArea.querySelectorAll('button').forEach((btn) => { btn.disabled = true; });
        } else {
          boardArea.style.opacity = '';
          boardArea.style.pointerEvents = '';
          boardArea.style.filter = '';
          boardArea.removeAttribute('aria-disabled');
          boardArea.querySelectorAll('button').forEach((btn) => {
            if (btn.id !== 'submitValidBtn') btn.disabled = false;
          });
        }
      }

      if (undoBtn) {
        undoBtn.disabled = isBoardLocked;
        undoBtn.style.opacity = isBoardLocked ? '0.45' : '';
        undoBtn.style.pointerEvents = isBoardLocked ? 'none' : '';
      }

      if (pauseBtn) {
        pauseBtn.disabled = isFinished;
        pauseBtn.style.opacity = isFinished ? '0.45' : '';
        pauseBtn.style.pointerEvents = isFinished ? 'none' : '';
        if (isPaused) {
          pauseBtn.textContent = '▶️ استئناف عملية الفرز';
          pauseBtn.className = 'px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black shadow-sm transition';
        } else {
          pauseBtn.textContent = '⏸️ إيقاف عملية الفرز';
          pauseBtn.className = 'px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-black shadow-sm transition';
        }
      }

      // سجل الأوراق وأحداث الإيقاف والإنهاء وإعادة الفتح
      document.getElementById('logCountBadge').textContent = `${total} ورقة`;
      const logContainer = document.getElementById('ballotLogContainer');

      const candNameMap = {};
      state.candidates.forEach((c) => { candNameMap[c.id] = c.name; });
      const boxNameMap = {};
      state.boxes.forEach((b) => { boxNameMap[b.id] = b.name; });

      const timeline = [];
      state.ballots.forEach((b, idx) => {
        timeline.push({
          kind: 'ballot',
          num: idx + 1,
          item: b,
          sortMs: b.timestamp ? Date.parse(b.timestamp) || idx : idx
        });
      });
      pauseLogs.forEach((p, idx) => {
        timeline.push({
          kind: 'pause',
          item: p,
          sortMs: p.pausedIso ? Date.parse(p.pausedIso) || (idx + 0.1) : (idx + 0.1)
        });
        if (p.resumedIso) {
          timeline.push({
            kind: 'resume',
            item: p,
            sortMs: Date.parse(p.resumedIso) || (idx + 0.2)
          });
        }
      });
      workflowLogs.forEach((w, idx) => {
        timeline.push({
          kind: 'workflow',
          item: w,
          sortMs: w.iso ? Date.parse(w.iso) || (idx + 0.3) : (idx + 0.3)
        });
      });

      if (timeline.length === 0) {
        logContainer.innerHTML = `<p class="text-xs text-slate-400 text-center py-6">لا توجد أوراق مسجلة بعد.</p>`;
        return;
      }

      timeline.sort((a, b) => b.sortMs - a.sortMs);

      logContainer.innerHTML = timeline.map((entry) => {
        if (entry.kind === 'workflow') {
          const w = entry.item;
          const badgeCls = w.action === 'approve'
            ? 'bg-emerald-700 text-white'
            : (w.action === 'reopen' ? 'bg-amber-500 text-slate-950' : 'bg-civic-900 text-white');
          const boxCls = w.action === 'approve'
            ? 'bg-emerald-50 border-emerald-200'
            : (w.action === 'reopen' ? 'bg-amber-50 border-amber-300' : 'bg-civic-50 border-civic-200');
          return `
            <div class="p-2.5 rounded-xl border ${boxCls} space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${badgeCls}">${escapeHtml(w.label || w.action)}</span>
                <span class="text-[10px] font-bold text-slate-600">${escapeHtml(w.date || '')} ${escapeHtml(w.time || '')}</span>
              </div>
              ${w.reason ? `<p class="text-xs font-bold text-slate-800 leading-snug">السبب / البيان: ${escapeHtml(w.reason)}</p>` : ''}
            </div>`;
        }
        if (entry.kind === 'pause') {
          const p = entry.item;
          return `
            <div class="p-2.5 rounded-xl bg-amber-50 border border-amber-300 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500 text-slate-950">⏸️ إيقاف الفرز</span>
                <span class="text-[10px] font-bold text-amber-800">${escapeHtml(p.pausedDate || '')} ${escapeHtml(p.pausedAt || '')}</span>
              </div>
              <p class="text-xs font-bold text-amber-950 leading-snug">السبب: ${escapeHtml(p.reason || '-')}</p>
            </div>`;
        }
        if (entry.kind === 'resume') {
          const p = entry.item;
          return `
            <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-700 text-white">▶️ استئناف الفرز</span>
                <span class="text-[10px] font-bold text-emerald-800">${escapeHtml(p.resumedDate || '')} ${escapeHtml(p.resumedAt || '')}</span>
              </div>
              <p class="text-[11px] font-semibold text-emerald-900 truncate">استئناف بعد: ${escapeHtml(p.reason || '-')}</p>
            </div>`;
        }

        const b = entry.item;
        const num = entry.num;
        let badge = '';
        let details = '';
        if (b.type === 'valid') {
          badge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">صحيح</span>`;
          details = (b.candidateIds || []).map((id) => escapeHtml(candNameMap[id] || '')).join('، ');
        } else if (b.type === 'blank') {
          badge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">فارغ</span>`;
          details = 'ورقة بيضاء بدون اختيارات';
        } else {
          badge = `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800">باطل</span>`;
          const pickedNames = (b.candidateIds || []).map((id) => escapeHtml(candNameMap[id] || '')).filter(Boolean).join('، ');
          details = pickedNames ? `المختارون (غير صحيح): ${pickedNames}` : 'صوت غير صحيح';
        }
        const boxTag = state.settings.boxMode === 'multiple' && boxNameMap[b.boxId]
          ? `<span class="text-[10px] text-slate-400 font-bold">[${escapeHtml(boxNameMap[b.boxId])}]</span>`
          : '';
        return `
          <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-xs font-black text-slate-800">#${num}</span>
                ${badge}
                ${boxTag}
              </div>
              <p class="text-xs text-slate-600 truncate mt-0.5">${details}</p>
            </div>
            ${!isBoardLocked ? `<button type="button" data-ev="click" data-fn="deleteBallotById" data-arg="${escapeHtml(b.id)}" title="حذف الورقة" aria-label="حذف الورقة"
              class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 text-xs font-bold shrink-0">✕</button>` : ''}
          </div>`;
      }).join('');
    }

    // =========================================================
    // المرحلة 3: حساب النتائج وحالات الفوز والإعادة والنصاب
    // =========================================================
    function computeResultsData() {
      return coreComputeResultsData(state);
    }

    let pendingStatusOverride = null;

    function setCandidateStatusOverride(candId, statusVal) {
      if (state.resultApproved) {
        renderResultsStage();
        return;
      }
      const cand = (state.candidates || []).find((c) => c.id === candId);
      const prevVal = state.statusOverrides[candId] || 'auto';
      if (prevVal === statusVal) return;

      pendingStatusOverride = { candId, prevVal, newVal: statusVal };
      const sumEl = document.getElementById('statusOverrideSummary');
      const reasonEl = document.getElementById('statusOverrideReasonInput');
      if (sumEl) {
        sumEl.textContent = `المرشح: ${cand ? cand.name : candId} — من "${getStatusPlainLabel(prevVal === 'auto' ? 'lost' : prevVal)}" إلى "${statusVal === 'auto' ? 'تلقائي' : getStatusPlainLabel(statusVal)}"`;
      }
      if (reasonEl) reasonEl.value = '';
      const modal = document.getElementById('statusOverrideModal');
      if (modal) modal.classList.remove('hidden');
      if (reasonEl) setTimeout(() => reasonEl.focus(), 50);
    }

    function closeStatusOverrideModal() {
      pendingStatusOverride = null;
      const modal = document.getElementById('statusOverrideModal');
      if (modal) modal.classList.add('hidden');
      renderResultsStage();
    }

    async function confirmStatusOverride() {
      if (!pendingStatusOverride) return;
      const reasonEl = document.getElementById('statusOverrideReasonInput');
      const reason = reasonEl ? reasonEl.value.trim() : '';
      if (!reason) {
        showToast('يرجى كتابة السبب الرسمي لتعديل حالة المرشح.', 'warning');
        if (reasonEl) reasonEl.focus();
        return;
      }
      const { candId, prevVal, newVal } = pendingStatusOverride;
      pendingStatusOverride = null;
      const modal = document.getElementById('statusOverrideModal');
      if (modal) modal.classList.add('hidden');

      await enqueueAuditEvent('STATUS_OVERRIDE', null, {
        candidateId: candId,
        previousValue: prevVal,
        newValue: newVal,
        reason,
        coordinatorId: DEVICE_ID
      });
      state.statusOverrides = deriveStatusOverridesFromEvents(state.events);
      saveState();
      renderResultsStage();
      showToast('تم توثيق تعديل حالة المرشح في سجل الأحداث.', 'success');
    }

    let pendingTaxonomyOverride = null;

    function openTaxonomyOverrideModal(encodedKey) {
      if (state.resultApproved) {
        showToast('النتيجة معتمدة نهائياً ولا يمكن تعديلها.', 'warning');
        return;
      }
      const sepIdx = String(encodedKey || '').indexOf('::');
      if (sepIdx < 0) return;
      const category = encodedKey.slice(0, sepIdx);
      const name = encodedKey.slice(sepIdx + 2);
      const catLabels = { seat: 'المنصب / المقعد', list: 'القائمة الانتخابية', quota: 'الكوتا' };
      const data = computeResultsData();
      const tax = computeTaxonomyBreakdownForState(data);
      const listMap = { seat: tax.seats, list: tax.lists, quota: tax.quotas };
      const item = (listMap[category] || []).find((x) => x.name === name);
      const existing = (state.taxonomyOverrides && state.taxonomyOverrides[`${category}:${name}`]) || {};

      pendingTaxonomyOverride = { category, name };
      const sumEl = document.getElementById('taxonomyOverrideSummary');
      const statusEl = document.getElementById('taxonomyOverrideStatusSelect');
      const winnersEl = document.getElementById('taxonomyOverrideWinnersInput');
      const reasonEl = document.getElementById('taxonomyOverrideReasonInput');
      if (sumEl) {
        sumEl.textContent = `${catLabels[category] || category}: ${name} — الفائزون الحاليون: ${item ? item.winnersCount : 0} | الحالة التلقائية: ${item ? item.autoStatusLabel : '—'}`;
      }
      if (statusEl) statusEl.value = existing.statusOverride || 'auto';
      if (winnersEl) winnersEl.value = (existing.winnersOverride !== null && existing.winnersOverride !== undefined && existing.winnersOverride !== '') ? String(existing.winnersOverride) : '';
      if (reasonEl) reasonEl.value = existing.reason || '';
      const modal = document.getElementById('taxonomyOverrideModal');
      if (modal) modal.classList.remove('hidden');
      if (reasonEl) setTimeout(() => reasonEl.focus(), 50);
    }

    function closeTaxonomyOverrideModal() {
      pendingTaxonomyOverride = null;
      const modal = document.getElementById('taxonomyOverrideModal');
      if (modal) modal.classList.add('hidden');
    }

    async function confirmTaxonomyOverride() {
      if (!pendingTaxonomyOverride) return;
      const statusEl = document.getElementById('taxonomyOverrideStatusSelect');
      const winnersEl = document.getElementById('taxonomyOverrideWinnersInput');
      const reasonEl = document.getElementById('taxonomyOverrideReasonInput');
      const statusOverride = statusEl ? statusEl.value : 'auto';
      const winnersRaw = winnersEl ? winnersEl.value.trim() : '';
      const winnersOverride = winnersRaw === '' ? null : Math.max(0, parseInt(winnersRaw, 10) || 0);
      const reason = reasonEl ? reasonEl.value.trim() : '';
      if (!reason) {
        showToast('يرجى كتابة التعليق / سبب التعديل قبل الحفظ.', 'warning');
        if (reasonEl) reasonEl.focus();
        return;
      }
      const { category, name } = pendingTaxonomyOverride;
      pendingTaxonomyOverride = null;
      const modal = document.getElementById('taxonomyOverrideModal');
      if (modal) modal.classList.add('hidden');

      if (!state.taxonomyOverrides || typeof state.taxonomyOverrides !== 'object') {
        state.taxonomyOverrides = {};
      }
      const key = `${category}:${name}`;
      if (statusOverride === 'auto' && winnersOverride === null) {
        delete state.taxonomyOverrides[key];
      } else {
        state.taxonomyOverrides[key] = {
          statusOverride,
          winnersOverride,
          reason,
          updatedAt: new Date().toISOString()
        };
      }

      await enqueueAuditEvent('TAXONOMY_OVERRIDE', null, {
        category,
        name,
        statusOverride,
        winnersOverride,
        reason,
        coordinatorId: DEVICE_ID
      });
      logWorkflowEvent('taxonomy_override', `⚖️ تعديل نتيجة (${name})`, `${statusOverride !== 'auto' ? `الحالة: ${statusOverride} | ` : ''}${winnersOverride !== null ? `الفائزون: ${winnersOverride} | ` : ''}السبب: ${reason}`);
      saveState();
      renderResultsStage();
      showToast('تم توثيق تعديل البند وسبب التعديل في سجل الأحداث.', 'success');
    }

    function getStatusBadgeHtml(status) {
      if (status === 'winner') {
        return `<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">🏆 فائز</span>`;
      }
      if (status === 'runoff') {
        return `<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800">🔄 جولة إعادة</span>`;
      }
      if (status === 'no_quorum') {
        return `<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-200 text-slate-700">معلق (عدم اكتمال النصاب)</span>`;
      }
      return `<span class="inline-block whitespace-nowrap px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">لم يوفق</span>`;
    }

    function getStatusPlainLabel(status) {
      if (status === 'winner') return 'فائز';
      if (status === 'runoff') return 'جولة إعادة';
      if (status === 'no_quorum') return 'معلق (عدم اكتمال النصاب)';
      return 'لم يوفق';
    }

    function formatScheduleSummary() {
      const s = state.settings;
      const electionDateStr = s.electionDurationMode === 'multi'
        ? `من ${s.electionStartDate || '-'} إلى ${s.electionEndDate || '-'}`
        : `${s.electionStartDate || '-'}`;
      const votingHoursStr = (s.votingOpenTime || s.votingCloseTime)
        ? `فتح اللجان: ${s.votingOpenTime || '-'} — إغلاق اللجان: ${s.votingCloseTime || '-'}`
        : '';
      const startStr = `${s.tallyDate || '-'} الساعة ${s.tallyStartTime || '-'}`;
      const endStr = s.tallyEndDate
        ? `${s.tallyEndDate}${s.tallyEndTime ? ' الساعة ' + s.tallyEndTime : ''}`
        : 'جاري الفرز';
      const approvalStr = s.approvalDate
        ? `${s.approvalDate}${s.approvalTime ? ' الساعة ' + s.approvalTime : ''}`
        : '';
      return { electionDateStr, votingHoursStr, startStr, endStr, approvalStr };
    }

    function setResultsTallyEndNow() {
      const today = getTodayDateString();
      const now = getNowTimeString();
      state.settings.resultsTallyEndMode = 'now';
      state.settings.tallyEndDate = today;
      state.settings.tallyEndTime = now;
      saveState();
      renderResultsStage();
      showToast('تم ضبط تاريخ وساعة نهاية الفرز على الوقت الحالي (الآن).', 'info');
    }

    function importResultsTallyEndFromSetup() {
      const s = state.settings;
      s.resultsTallyEndMode = 'setup';
      s.tallyEndDate = s.tallyEndDate || s.tallyDate || s.electionStartDate || getTodayDateString();
      s.tallyEndTime = s.tallyEndTime || s.tallyStartTime || getNowTimeString();
      saveState();
      renderResultsStage();
      showToast('تم استيراد تاريخ وساعة نهاية الفرز من بيانات الصفحة الأولى.', 'info');
    }

    function updateResultsTallyEndManual() {
      const d = document.getElementById('resultsTallyEndDate');
      const t = document.getElementById('resultsTallyEndTime');
      state.settings.resultsTallyEndMode = 'manual';
      if (d) state.settings.tallyEndDate = d.value;
      if (t) state.settings.tallyEndTime = t.value;
      saveState();
      const sched = formatScheduleSummary();
      const subEl = document.getElementById('resultsMetaSubtitle');
      if (subEl) {
        const votingPart = sched.votingHoursStr ? ` (${sched.votingHoursStr})` : '';
        subEl.textContent = `تاريخ الانتخابات: ${sched.electionDateStr}${votingPart} | بدء الفرز: ${sched.startStr} | نهاية الفرز: ${sched.endStr}`;
      }
    }

    function setResultsApprovalNow() {
      const today = getTodayDateString();
      const now = getNowTimeString();
      state.settings.approvalMode = 'now';
      state.settings.approvalDate = today;
      state.settings.approvalTime = now;
      saveState();
      renderResultsStage();
      showToast('تم ضبط تاريخ وساعة الاعتماد والإعلان على الوقت الحالي (الآن).', 'info');
    }

    function importResultsApprovalFromSetup() {
      const s = state.settings;
      s.approvalMode = 'setup';
      s.approvalDate = s.tallyEndDate || s.tallyDate || s.electionStartDate || getTodayDateString();
      s.approvalTime = s.tallyEndTime || s.tallyStartTime || getNowTimeString();
      saveState();
      renderResultsStage();
      showToast('تم استيراد تاريخ وساعة الاعتماد والإعلان من الصفحة الأولى.', 'info');
    }

    function updateResultsApprovalManual() {
      const d = document.getElementById('resultsApprovalDate');
      const t = document.getElementById('resultsApprovalTime');
      state.settings.approvalMode = 'manual';
      if (d) state.settings.approvalDate = d.value;
      if (t) state.settings.approvalTime = t.value;
      saveState();
    }

    function logWorkflowEvent(action, label, reason = '') {
      if (!Array.isArray(state.workflowLogs)) state.workflowLogs = [];
      state.workflowLogs.push({
        id: generateId('wf'),
        action,
        label,
        reason: (reason || '').trim(),
        date: getTodayDateString(),
        time: getNowTimeString(),
        iso: new Date().toISOString()
      });
    }

    function finishTallyProcess() {
      if (state.resultApproved) return;
      const s = state.settings;
      const today = getTodayDateString();
      const now = getNowTimeString();

      if (s.resultsTallyEndMode === 'now' || !s.tallyEndDate || !s.tallyEndTime) {
        s.tallyEndDate = (s.tallyEndDate && s.resultsTallyEndMode !== 'now') ? s.tallyEndDate : today;
        s.tallyEndTime = (s.tallyEndTime && s.resultsTallyEndMode !== 'now') ? s.tallyEndTime : now;
      }

      if (state.tallyPaused && Array.isArray(state.pauseLogs)) {
        for (let i = state.pauseLogs.length - 1; i >= 0; i--) {
          if (!state.pauseLogs[i].resumedIso) {
            state.pauseLogs[i].resumedDate = today;
            state.pauseLogs[i].resumedAt = now;
            state.pauseLogs[i].resumedIso = new Date().toISOString();
            break;
          }
        }
        state.tallyPaused = false;
      }

      state.tallyFinished = true;
      state.tallyFinishedIso = new Date().toISOString();
      logWorkflowEvent('finish', '🏁 إنهاء عملية الفرز (نتيجة أولية)', `نهاية الفرز: ${s.tallyEndDate} ${s.tallyEndTime}`);
      saveState();
      enqueueAuditEvent('TALLY_FINISH', null, { tallyEndDate: s.tallyEndDate, tallyEndTime: s.tallyEndTime });
      renderApp();
      showToast('تم إنهاء عملية الفرز بنجاح؛ التقرير جاهز للطباعة كنتيجة أولية، ويمكنك الآن اعتماد النتيجة نهائياً أو إعادة فتح الفرز.', 'success');
    }

    function openReopenTallyModal() {
      if (state.resultApproved) {
        showToast('لا يمكن إعادة فتح الفرز بعد اعتماد النتيجة نهائياً.', 'error');
        return;
      }
      const input = document.getElementById('reopenReasonInput');
      if (input) input.value = '';
      const modal = document.getElementById('reopenTallyModal');
      if (modal) modal.classList.remove('hidden');
      setTimeout(() => { if (input) input.focus(); }, 60);
    }

    function closeReopenTallyModal() {
      const modal = document.getElementById('reopenTallyModal');
      if (modal) modal.classList.add('hidden');
    }

    function confirmReopenTally() {
      if (state.resultApproved) {
        closeReopenTallyModal();
        return;
      }
      const input = document.getElementById('reopenReasonInput');
      const reason = input ? input.value.trim() : '';
      if (!reason) {
        showToast('يرجى ذكر سبب إعادة فتح عملية الفرز.', 'warning');
        if (input) input.focus();
        return;
      }
      state.tallyFinished = false;
      logWorkflowEvent('reopen', '🔓 إعادة فتح عملية الفرز', reason);
      closeReopenTallyModal();
      saveState();
      enqueueAuditEvent('TALLY_REOPEN', null, { reason });
      switchStage('tally');
      showToast('تمت إعادة فتح عملية الفرز وتسجيل السبب والوقت في السجل.', 'info');
    }

    function confirmApproveResults() {
      if (!state.tallyFinished) {
        showToast('يرجى إنهاء عملية الفرز أولاً قبل الاعتماد النهائي.', 'warning');
        return;
      }
      if (state.resultApproved) return;
      const recCheck = evaluateReconciliation(state.boxes, state.ballots, state.reconciliation);
      if (!recCheck.allClear) {
        showToast(recCheck.blockingReasons[0] || 'يرجى استكمال مطابقة العدد الورقي لكل صندوق قبل الاعتماد النهائي.', 'error');
        const recCard = document.getElementById('reconciliationCard');
        if (recCard && recCard.scrollIntoView) recCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      openConfirmModal(
        'تأكيد اعتماد النتيجة نهائياً',
        'تنبيه هام: بعد اعتماد النتيجة نهائياً لا يمكن إعادة فتح الفرز أو تعديل القرارات أو الملاحظات أو أي بيانات أخرى، وستتحول كافة خانات الإدخال إلى وضع غير نشط (للقراءة فقط). هل أنت متأكد من الاعتماد النهائي؟',
        () => {
          approveResultsFinal();
        }
      );
    }

    async function computeReportSha256() {
      const data = computeResultsData();
      const s = state.settings;
      const sched = formatScheduleSummary();
      const payload = {
        title: s.title || '',
        status: state.resultApproved ? 'approved' : 'preliminary',
        schedule: sched,
        totals: {
          total: data.totalBallots,
          valid: data.validBallots,
          blank: data.blankBallots,
          invalid: data.invalidBallots
        },
        ranked: data.ranked.map((c) => ({ id: c.id, name: c.name, symbol: c.symbol || '', votes: c.votes, invalidVotes: c.invalidVotes || 0, status: c.finalStatus })),
        decisionType: s.committeeDecisionType || '',
        decisionNotes: s.committeeDecision || '',
        committee: state.committeeMembers,
        observers: state.observers,
        reconciliation: state.reconciliation || {},
        statusOverrides: getStatusOverrideLogRows(),
        taxonomy: computeTaxonomyBreakdownForState(data),
        pauseLogs: state.pauseLogs || [],
        workflowLogs: state.workflowLogs || []
      };
      return sha256Hex(canonicalJson(payload));
    }

    async function approveResultsFinal() {
      const s = state.settings;
      const today = getTodayDateString();
      const now = getNowTimeString();

      if (s.approvalMode === 'now' || !s.approvalDate || !s.approvalTime) {
        s.approvalDate = (s.approvalDate && s.approvalMode !== 'now') ? s.approvalDate : today;
        s.approvalTime = (s.approvalTime && s.approvalMode !== 'now') ? s.approvalTime : now;
      }

      state.tallyFinished = true;
      state.resultApproved = true;
      state.approvedIso = new Date().toISOString();
      const reportHash = await computeReportSha256();
      state.approvedReportSha256 = reportHash;
      logWorkflowEvent(
        'approve',
        '✅ اعتماد النتيجة نهائياً',
        `${s.committeeDecisionType || 'اعتماد النتيجة وإعلانها'} (${s.approvalDate} ${s.approvalTime}) | SHA-256: ${reportHash.slice(0, 16)}...`
      );
      saveState();
      await enqueueAuditEvent('RESULT_APPROVE', null, {
        decisionType: s.committeeDecisionType || 'اعتماد النتيجة وإعلانها',
        approvalDate: s.approvalDate,
        approvalTime: s.approvalTime,
        reportSha256: reportHash
      });
      renderApp();
      showToast('تم اعتماد النتيجة نهائياً وتوثيق بصمة SHA-256 في سجل الأحداث؛ المحضر النهائي جاهز للطباعة PDF.', 'success');
    }

    function applyFinalApprovalLock() {
      const locked = !!state.resultApproved;
      const tallyLocked = isTallyInProgressOrDone();

      ['stage-setup', 'stage-results'].forEach((secId) => {
        const sec = document.getElementById(secId);
        if (!sec) return;
        sec.querySelectorAll('input, select, textarea').forEach((el) => {
          if (el.type === 'file') return;
          if (el.closest && el.closest('#appLockSection')) return;
          el.disabled = locked;
          el.style.opacity = locked ? '0.65' : '';
          el.style.cursor = locked ? 'not-allowed' : '';
        });
      });

      // تعطيل أزرار تعديل التواريخ في صفحة النتيجة بعد الاعتماد النهائي
      const resultsSec = document.getElementById('stage-results');
      if (resultsSec) {
        resultsSec.querySelectorAll('button[data-fn^="setResults"], button[data-fn^="importResults"]').forEach((btn) => {
          btn.disabled = locked;
          btn.style.opacity = locked ? '0.45' : '';
          btn.style.pointerEvents = locked ? 'none' : '';
        });
      }

      // تعطيل أزرار التعديل/الإضافة/الحذف في الصفحة الأولى بعد الاعتماد النهائي
      const setupSec = document.getElementById('stage-setup');
      if (setupSec) {
        setupSec.querySelectorAll('button[type="submit"], button[data-fn*="add"], button[data-fn*="remove"], button[data-fn*="delete"], button[data-fn*="openBulk"], button[data-fn*="openEdit"], button[data-fn*="moveCandidate"]').forEach((btn) => {
          btn.disabled = locked;
          btn.style.opacity = locked ? '0.45' : '';
          btn.style.pointerEvents = locked ? 'none' : '';
        });
      }

      // قفل بيانات اللجنة وضوابط التصويت والفوز بالكامل بمجرد البدء في عملية الفرز
      const votingRulesCard = document.getElementById('votingRulesCard');
      if (votingRulesCard) {
        const isLocked = locked || tallyLocked;
        votingRulesCard.querySelectorAll('input, select, textarea').forEach((el) => {
          if (el.closest && el.closest('#appLockSection')) return;
          el.disabled = isLocked;
          el.style.opacity = isLocked ? '0.6' : '';
          el.style.cursor = isLocked ? 'not-allowed' : '';
        });
        const sampleBtn = document.getElementById('loadSampleDataBtn');
        if (sampleBtn) {
          sampleBtn.disabled = isLocked;
          sampleBtn.style.opacity = isLocked ? '0.45' : '';
          sampleBtn.style.pointerEvents = isLocked ? 'none' : '';
          sampleBtn.style.cursor = isLocked ? 'not-allowed' : '';
        }
      }
      const rulesBadge = document.getElementById('votingRulesLockedBadge');
      if (rulesBadge) rulesBadge.classList.toggle('hidden', !tallyLocked);

      // قفل قائمة المرشحين بالكامل بمجرد البدء في عملية الفرز
      const candCard = document.getElementById('candidatesCard');
      if (candCard) {
        const isLocked = locked || tallyLocked;
        candCard.querySelectorAll('input, select, textarea').forEach((el) => {
          el.disabled = isLocked;
          el.style.opacity = isLocked ? '0.6' : '';
          el.style.cursor = isLocked ? 'not-allowed' : '';
        });
        candCard.querySelectorAll('button').forEach((btn) => {
          btn.disabled = isLocked;
          btn.style.opacity = isLocked ? '0.45' : '';
          btn.style.pointerEvents = isLocked ? 'none' : '';
          btn.style.cursor = isLocked ? 'not-allowed' : '';
        });
      }
      const candBadge = document.getElementById('candidatesLockedBadge');
      if (candBadge) candBadge.classList.toggle('hidden', !tallyLocked);

      const taxCard = document.getElementById('taxonomyCard');
      if (taxCard) {
        const isLocked = locked || tallyLocked;
        taxCard.querySelectorAll('input, select, button').forEach((el) => {
          el.disabled = isLocked;
          el.style.opacity = isLocked ? '0.6' : '';
          el.style.cursor = isLocked ? 'not-allowed' : '';
        });
      }
      const taxBadge = document.getElementById('taxonomyLockedBadge');
      if (taxBadge) taxBadge.classList.toggle('hidden', !tallyLocked);

      // قفل تواريخ ومواعيد الانتخابات والفرز بمجرد البدء في عملية الفرز
      const scheduleCard = document.getElementById('scheduleCard');
      if (scheduleCard) {
        const isLocked = locked || tallyLocked;
        scheduleCard.querySelectorAll('input, select, textarea').forEach((el) => {
          el.disabled = isLocked;
          el.style.opacity = isLocked ? '0.6' : '';
          el.style.cursor = isLocked ? 'not-allowed' : '';
        });
      }
      const scheduleBadge = document.getElementById('scheduleLockedBadge');
      if (scheduleBadge) scheduleBadge.classList.toggle('hidden', !tallyLocked);

      // قفل صناديق الاقتراع بالكامل بمجرد البدء في عملية الفرز
      const boxesCard = document.getElementById('boxesCard');
      if (boxesCard) {
        const isLocked = locked || tallyLocked;
        boxesCard.querySelectorAll('input, select, textarea').forEach((el) => {
          el.disabled = isLocked;
          el.style.opacity = isLocked ? '0.6' : '';
          el.style.cursor = isLocked ? 'not-allowed' : '';
        });
        boxesCard.querySelectorAll('button').forEach((btn) => {
          btn.disabled = isLocked;
          btn.style.opacity = isLocked ? '0.45' : '';
          btn.style.pointerEvents = isLocked ? 'none' : '';
          btn.style.cursor = isLocked ? 'not-allowed' : '';
        });
      }
      const boxesBadge = document.getElementById('boxesLockedBadge');
      if (boxesBadge) boxesBadge.classList.toggle('hidden', !tallyLocked);
    }

    function computePerBoxCandidateVotes() {
      return coreComputePerBoxCandidateVotes(state.boxes, state.ballots, state.candidates);
    }

    function computeTaxonomyBreakdownForState(data) {
      const s = state.settings || {};
      return coreComputeTaxonomyBreakdown({
        ranked: data?.ranked || [],
        validBallots: data?.validBallots || 0,
        seatRules: s.seatRules || [],
        listRules: s.listRules || [],
        quotaRules: s.quotaRules || [],
        taxonomyOverrides: state.taxonomyOverrides || {}
      });
    }

    function renderTaxonomyResultsCards(data) {
      const cont = document.getElementById('taxonomyResultsContainer');
      if (!cont) return;
      const tax = computeTaxonomyBreakdownForState(data);
      if (!tax.hasAny) {
        cont.classList.add('hidden');
        cont.innerHTML = '';
        return;
      }
      const renderTableCard = (title, items, showRank = false, categoryKey = 'seat') => {
        if (!items || items.length === 0) return '';
        return `
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
            <h3 class="text-base font-black text-civic-900 border-b border-slate-100 pb-2.5">${escapeHtml(title)}</h3>
            <div class="overflow-x-auto">
              <table class="w-full text-right text-xs sm:text-sm">
                <thead>
                  <tr class="bg-slate-50 text-slate-700 border-b border-slate-200">
                    ${showRank ? '<th class="p-2.5 font-extrabold">الترتيب</th>' : ''}
                    <th class="p-2.5 font-extrabold">البند</th>
                    <th class="p-2.5 font-extrabold">الضابط (المطلوب / الأدنى / الأعلى)</th>
                    <th class="p-2.5 font-extrabold">المرشحون</th>
                    <th class="p-2.5 font-extrabold">الأصوات</th>
                    <th class="p-2.5 font-extrabold">الفائزون</th>
                    <th class="p-2.5 font-extrabold">الحالة</th>
                    <th class="p-2.5 font-extrabold">تعديل اللجنة</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${items.map((item, idx) => {
                    const badgeCls = item.status === 'ok'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-amber-50 text-amber-900 border-amber-200';
                    const winnersTxt = item.winnersCount > 0
                      ? `${item.winnersCount} (${item.pctWinners}%)${item.winnerNames.length && !item.overridden ? ' — ' + item.winnerNames.map((n) => escapeHtml(n)).join('، ') : ''}`
                      : `0 (0.0%)`;
                    const reasonHtml = item.overrideReason
                      ? `<div class="text-[11px] text-civic-800 font-semibold mt-1">📝 ${escapeHtml(item.overrideReason)}</div>`
                      : '';
                    return `
                      <tr>
                        ${showRank ? `<td class="p-2.5 font-black text-civic-900">#${idx + 1}</td>` : ''}
                        <td class="p-2.5 font-black text-slate-900">${escapeHtml(item.name)}${reasonHtml}</td>
                        <td class="p-2.5 text-xs text-slate-600 font-semibold">${escapeHtml(formatRuleSummaryText(item))}</td>
                        <td class="p-2.5 font-bold text-slate-700">${item.candidatesCount}</td>
                        <td class="p-2.5 font-black text-civic-900">${item.votes} <span class="text-[11px] font-semibold text-slate-500">(${item.pctVotes}%)</span></td>
                        <td class="p-2.5 text-xs font-bold text-slate-800">${winnersTxt}</td>
                        <td class="p-2.5"><span class="inline-block whitespace-nowrap px-2 py-0.5 rounded-full border text-[11px] font-extrabold ${badgeCls}">${escapeHtml(item.statusLabel)}</span></td>
                        <td class="p-2.5">
                          <button type="button" data-ev="click" data-fn="openTaxonomyOverrideModal" data-arg="${escapeHtml(`${categoryKey}::${item.name}`)}" ${state.resultApproved ? 'disabled' : ''} class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-extrabold disabled:opacity-40 disabled:cursor-not-allowed">
                            ✏️ تعديل
                          </button>
                        </td>
                      </tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>`;
      };

      const renderGroupedLeaderCards = (sectionTitle, prefixLabel, items) => {
        if (!items || items.length === 0) return '';
        const cardsHtml = items.map((item, idx) => {
          const cands = Array.isArray(item.candidates) ? item.candidates : [];
          const rowsHtml = cands.length > 0
            ? cands.map((c, cIdx) => `
                <tr>
                  <td class="p-2 font-black text-slate-700">${cIdx + 1}</td>
                  <td class="p-2 font-extrabold text-slate-900">${escapeHtml(c.name)}</td>
                  <td class="p-2 text-xs text-slate-600">${formatCandidateMetaBadgesHtml(c) || '—'}</td>
                  <td class="p-2 font-black text-civic-900">${c.votes}</td>
                  <td class="p-2 font-bold text-slate-600">${c.pctValid}%</td>
                </tr>`).join('')
            : `<tr><td colspan="5" class="p-3 text-center text-xs text-slate-400">لا يوجد مرشحون مسجلون في هذا البند</td></tr>`;
          return `
            <div class="rounded-xl border border-slate-200 bg-slate-50/50 overflow-hidden">
              <div class="px-3.5 py-2.5 bg-slate-100/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div class="font-black text-xs sm:text-sm text-civic-900">
                  ${prefixLabel === 'قائمة' ? `المركز #${idx + 1} — ` : ''}${escapeHtml(prefixLabel)}: ${escapeHtml(item.name)}
                </div>
                <div class="text-xs font-bold text-slate-700">
                  إجمالي الأصوات: <strong class="text-civic-900">${item.votes}</strong> (${item.pctVotes}%) | المرشحون: <strong>${item.candidatesCount}</strong>
                </div>
              </div>
              <div class="overflow-x-auto bg-white">
                <table class="w-full text-right text-xs">
                  <thead class="bg-slate-50 text-slate-600 border-b border-slate-100">
                    <tr>
                      <th class="p-2 font-extrabold">الترتيب</th>
                      <th class="p-2 font-extrabold">المرشح</th>
                      <th class="p-2 font-extrabold">الصفة</th>
                      <th class="p-2 font-extrabold">الأصوات</th>
                      <th class="p-2 font-extrabold">النسبة</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">${rowsHtml}</tbody>
                </table>
              </div>
            </div>`;
        }).join('');
        return `
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
            <h3 class="text-base font-black text-civic-900 border-b border-slate-100 pb-2.5">${escapeHtml(sectionTitle)}</h3>
            <div class="space-y-4">${cardsHtml}</div>
          </div>`;
      };

      cont.innerHTML = [
        renderTableCard('🏛️ ملخص نتائج المناصب أو المقاعد', tax.seats, false, 'seat'),
        renderTableCard('📜 ترتيب القوائم الانتخابية (مجمّعة ومرتبة حسب الأصوات)', tax.lists, true, 'list'),
        renderTableCard('⚖️ ملخص نتائج الكوتا', tax.quotas, false, 'quota'),
        renderGroupedLeaderCards('🏛️ أعلى الأصوات وتجميع المرشحين حسب المنصب / المقعد', 'المرشحون على منصب/مقعد', tax.seats),
        renderGroupedLeaderCards('⚖️ أعلى الأصوات وتجميع المرشحين حسب الكوتا', 'المرشحون على كوتا', tax.quotas),
        renderGroupedLeaderCards('📜 تجميع وترتيب المرشحين حسب القوائم الانتخابية', 'قائمة', tax.lists)
      ].join('');
      cont.classList.remove('hidden');
    }

    function renderResultsStage() {
      const data = computeResultsData();
      const s = state.settings;
      const sched = formatScheduleSummary();

      document.getElementById('resultsElectionTitle').textContent = s.title || 'النتيجة النهائية للفرز';
      const votingMetaPart = sched.votingHoursStr ? ` (${sched.votingHoursStr})` : '';
      document.getElementById('resultsMetaSubtitle').textContent =
        `تاريخ الانتخابات: ${sched.electionDateStr}${votingMetaPart} | بدء الفرز: ${sched.startStr} | نهاية الفرز: ${sched.endStr}`;

      const isFinished = !!(state.tallyFinished || state.resultApproved);
      const isApproved = !!state.resultApproved;

      // حالة زر معاينة وطباعة محضر الفرز (غير نشط حتى إنهاء عملية الفرز)
      const printBtn = document.getElementById('openPrintPreviewBtn');
      if (printBtn) {
        printBtn.disabled = !isFinished;
        printBtn.classList.toggle('opacity-50', !isFinished);
        printBtn.style.opacity = isFinished ? '1' : '0.45';
        printBtn.style.cursor = isFinished ? 'pointer' : 'not-allowed';
        printBtn.title = isApproved
          ? 'معاينة وطباعة محضر الفرز النهائي المعتمد (PDF)'
          : (isFinished
            ? 'معاينة وطباعة النتيجة الأولية (PDF)'
            : 'اضغط «إنهاء عملية الفرز» أسفل الصفحة لتفعيل المعاينة والطباعة');
        printBtn.innerHTML = isApproved
          ? '🖨️ معاينة وطباعة محضر الفرز المعتمد / PDF'
          : (isFinished
            ? '🖨️ معاينة وطباعة النتيجة الأولية / PDF'
            : '🖨️ معاينة وطباعة محضر الفرز / PDF');
      }

      // حالة أزرار إنهاء الفرز / إعادة الفتح / الاعتماد النهائي
      const approvalBox = document.getElementById('resultApprovalStatusBox');
      const approvalText = document.getElementById('resultApprovalStatusText');
      const approvalBadge = document.getElementById('resultApprovalStatusBadge');
      const finishBtn = document.getElementById('finishTallyProcessBtn');
      const postFinishBox = document.getElementById('postFinishActionsBox');

      if (finishBtn) finishBtn.classList.toggle('hidden', isFinished);
      if (postFinishBox) postFinishBox.classList.toggle('hidden', !isFinished || isApproved);

      if (approvalBox && approvalText && approvalBadge) {
        if (isApproved) {
          approvalBox.classList.remove('hidden');
          approvalBox.className = 'p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2';
          const decisionLabel = s.committeeDecisionType || 'اعتماد النتيجة وإعلانها';
          approvalText.textContent = `✅ تم اعتماد النتيجة نهائياً (${decisionLabel}) بتاريخ ${sched.approvalStr || sched.endStr} — كافة الخانات مغلقة للقراءة فقط.`;
          approvalBadge.textContent = 'معتمد نهائياً 🔒';
          approvalBadge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-700 text-white';
        } else if (isFinished) {
          approvalBox.classList.remove('hidden');
          approvalBox.className = 'p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2';
          approvalText.textContent = `⏳ تم إنهاء عملية الفرز (${sched.endStr}) — التقرير جاهز للطباعة كـ "نتيجة أولية"، ويمكنك الاعتماد النهائي أو إعادة فتح الفرز.`;
          approvalBadge.textContent = 'نتيجة أولية';
          approvalBadge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-500 text-slate-950';
        } else {
          approvalBox.classList.add('hidden');
        }
      }

      // تنبيه النصاب
      const quorumBanner = document.getElementById('quorumAlertBanner');
      if (!data.quorumMet) {
        quorumBanner.classList.remove('hidden');
        document.getElementById('quorumAlertText').textContent =
          `إجمالي الحضور الفعلي (${data.totalBallots} ورقة) أقل من الحد الأدنى المطلوب للنصاب القانوني (${data.quorumMin} ورقة). لذلك تم عرض نتائج الفرز دون إعلان فائزين، ويُرجى تدوين قرار اللجنة أدناه.`;
      } else {
        quorumBanner.classList.add('hidden');
      }

      // بطاقات الملخص
      const summaryGrid = document.getElementById('resultsSummaryGrid');
      summaryGrid.className = data.turnoutPct !== null
        ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3'
        : 'grid grid-cols-2 md:grid-cols-4 gap-3';
      summaryGrid.innerHTML = `
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <span class="text-xs font-bold text-slate-500 block">إجمالي الأوراق</span>
          <span class="text-2xl font-black text-civic-900 mt-1 block">${data.totalBallots}</span>
        </div>
        <div class="bg-emerald-50 rounded-2xl border border-emerald-200 p-4 shadow-sm">
          <span class="text-xs font-bold text-emerald-700 block">الأصوات الصحيحة</span>
          <span class="text-2xl font-black text-emerald-800 mt-1 block">${data.validBallots}</span>
        </div>
        <div class="bg-amber-50 rounded-2xl border border-amber-200 p-4 shadow-sm">
          <span class="text-xs font-bold text-amber-700 block">الأوراق الفارغة</span>
          <span class="text-2xl font-black text-amber-800 mt-1 block">${data.blankBallots}</span>
        </div>
        <div class="bg-rose-50 rounded-2xl border border-rose-200 p-4 shadow-sm">
          <span class="text-xs font-bold text-rose-700 block">الأصوات الباطلة</span>
          <span class="text-2xl font-black text-rose-800 mt-1 block">${data.invalidBallots}</span>
        </div>
        ${data.turnoutPct !== null ? `
        <div class="bg-civic-50 rounded-2xl border border-civic-200 p-4 shadow-sm">
          <span class="text-xs font-bold text-civic-700 block">نسبة الحضور</span>
          <span class="text-2xl font-black text-civic-900 mt-1 block">${data.turnoutPct}%</span>
        </div>` : ''}
      `;

      let ruleSummary = `عدد المقاعد المطلوبة: ${s.winnersCount || 1}`;
      if (data.requiredMinVotes > 0) {
        ruleSummary += ` | الحد الأدنى المطلوب للفوز: ${data.requiredMinVotes} صوت`;
      }
      document.getElementById('resultsRuleSummary').textContent = ruleSummary;

      // جدول المرشحين
      const tbody = document.getElementById('resultsTableBody');
      tbody.innerHTML = data.ranked.map((c, idx) => {
        const currentOverride = state.statusOverrides[c.id] || 'auto';
        const rowHighlight = c.finalStatus === 'winner'
          ? 'bg-emerald-50/60'
          : (c.finalStatus === 'runoff' ? 'bg-amber-50/60' : '');
        return `
          <tr class="${rowHighlight}">
            <td class="p-3 font-black text-slate-900">${idx + 1}</td>
            <td class="p-3 font-extrabold text-slate-900">${escapeHtml(c.name)}</td>
            <td class="p-3 text-xs">${formatCandidateMetaBadgesHtml(c) || '<span class="text-slate-400">—</span>'}</td>
            <td class="p-3 text-slate-600 font-semibold">${escapeHtml(c.symbol || '-')}</td>
            <td class="p-3 font-black text-civic-900 text-base">${c.votes}</td>
            <td class="p-3 font-extrabold ${c.invalidVotes > 0 ? 'text-rose-700' : 'text-slate-400'}">${c.invalidVotes || 0}</td>
            <td class="p-3 font-bold text-slate-700">${c.pctValid}%</td>
            <td class="p-3">${getStatusBadgeHtml(c.finalStatus)}</td>
            <td class="p-3">
              <select aria-label="تعديل حالة المرشح ${escapeHtml(c.name)}" data-ev="change" data-fn="setCandidateStatusOverride" data-arg="${escapeHtml(c.id)}" data-val="value" class="text-xs font-bold py-1.5 px-2.5 rounded-lg whitespace-nowrap min-w-[130px]">
                <option value="auto" ${currentOverride === 'auto' ? 'selected' : ''}>تلقائي (${getStatusPlainLabel(c.autoStatus)})</option>
                <option value="winner" ${currentOverride === 'winner' ? 'selected' : ''}>فائز</option>
                <option value="runoff" ${currentOverride === 'runoff' ? 'selected' : ''}>إعادة</option>
                <option value="lost" ${currentOverride === 'lost' ? 'selected' : ''}>لم يوفق</option>
              </select>
            </td>
          </tr>`;
      }).join('');

      renderTaxonomyResultsCards(data);

      // تفصيل الصناديق
      const boxesSec = document.getElementById('resultsBoxesSection');
      const boxesGrid = document.getElementById('resultsBoxesGrid');
      const boxesCandWrap = document.getElementById('resultsBoxesCandidatesWrap');
      if (s.boxMode === 'multiple' && state.boxes.length > 1) {
        boxesSec.classList.remove('hidden');
        const perBox = computePerBoxCandidateVotes();
        boxesGrid.innerHTML = state.boxes.map((b) => {
          const st = perBox[b.id];
          return `
            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div class="font-black text-sm text-civic-900">${escapeHtml(b.name)}</div>
              <div class="text-xs text-slate-600">الإجمالي: <strong>${st.totalBallots}</strong> | صحيح: <strong>${st.validBallots}</strong> | فارغ: <strong>${st.blankBallots}</strong> | باطل: <strong>${st.invalidBallots}</strong></div>
            </div>`;
        }).join('');

        if (boxesCandWrap) {
          if (state.boxes.length > 1 && data.ranked.length > 0) {
            boxesCandWrap.classList.remove('hidden');
            const perBoxCardsHtml = state.boxes.map((b) => {
              const st = perBox[b.id];
              const rowsHtml = st.ranked.map((c, idx) => `
                <tr class="hover:bg-slate-50">
                  <td class="p-2.5 font-black text-slate-700">${idx + 1}</td>
                  <td class="p-2.5 font-black text-slate-900">
                    <div>${escapeHtml(c.name)}</div>
                    ${formatCandidateMetaBadgesHtml(c)}
                  </td>
                  <td class="p-2.5 text-slate-600 font-semibold">${escapeHtml(c.symbol || '-')}</td>
                  <td class="p-2.5 font-black text-civic-900 text-sm">${c.votes}</td>
                  <td class="p-2.5 font-extrabold ${c.invalidVotes > 0 ? 'text-rose-700' : 'text-slate-400'}">${c.invalidVotes}</td>
                  <td class="p-2.5 font-bold text-slate-700">${c.pctValid}%</td>
                </tr>`).join('');

              const boxTax = coreComputeTaxonomyBreakdown({
                ranked: st.ranked,
                validBallots: st.validBallots,
                seatRules: s.seatRules || [],
                listRules: s.listRules || [],
                quotaRules: s.quotaRules || []
              });
              const renderBoxTaxBlock = (title, items, showRank = false) => {
                if (!items || items.length === 0) return '';
                return `
                  <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                    <div class="text-[11px] font-black text-civic-900">${escapeHtml(title)}</div>
                    <div class="space-y-1">
                      ${items.map((it, idx) => {
                        const topCand = it.candidates && it.candidates[0] && it.candidates[0].votes > 0
                          ? ` — الأعلى: ${escapeHtml(it.candidates[0].name)} (${it.candidates[0].votes})`
                          : '';
                        return `<div class="text-[11px] text-slate-700 flex flex-wrap items-center justify-between gap-1">
                          <span class="font-bold">${showRank ? `#${idx + 1} ` : ''}${escapeHtml(it.name)}</span>
                          <span class="font-black text-civic-900">${it.votes} صوت (${it.pctVotes}%)${topCand}</span>
                        </div>`;
                      }).join('')}
                    </div>
                  </div>`;
              };
              const boxTaxHtml = boxTax.hasAny
                ? `<div class="p-3 bg-slate-50/40 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    ${renderBoxTaxBlock('🏛️ أعلى الأصوات للمناصب في الصندوق', boxTax.seats, false)}
                    ${renderBoxTaxBlock('📜 ترتيب القوائم في الصندوق', boxTax.lists, true)}
                    ${renderBoxTaxBlock('⚖️ أعلى الأصوات للكوتا في الصندوق', boxTax.quotas, false)}
                  </div>`
                : '';

              return `
                <div class="rounded-xl border border-slate-200 overflow-hidden bg-white">
                  <div class="bg-slate-50 border-b border-slate-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div class="font-black text-sm text-civic-900">📦 ${escapeHtml(b.name)}</div>
                    <div class="text-xs text-slate-600">
                      إجمالي الأوراق: <strong>${st.totalBallots}</strong> |
                      صحيح: <strong class="text-emerald-700">${st.validBallots}</strong> |
                      فارغ: <strong>${st.blankBallots}</strong> |
                      باطل: <strong class="text-rose-700">${st.invalidBallots}</strong>
                    </div>
                  </div>
                  <div class="overflow-x-auto">
                    <table class="w-full text-right text-xs sm:text-sm">
                      <thead class="bg-slate-50 text-slate-700 border-b border-slate-200">
                        <tr>
                          <th class="p-2.5 font-extrabold">الترتيب</th>
                          <th class="p-2.5 font-extrabold">اسم المرشح</th>
                          <th class="p-2.5 font-extrabold">الرمز / الرقم</th>
                          <th class="p-2.5 font-extrabold">أصوات صحيحة</th>
                          <th class="p-2.5 font-extrabold">أصوات غير صحيحة</th>
                          <th class="p-2.5 font-extrabold">النسبة (من الصحيحة)</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-slate-100">${rowsHtml}</tbody>
                      <tfoot class="bg-slate-50 border-t border-slate-200">
                        <tr>
                          <td colspan="3" class="p-2.5 font-black text-slate-800">إجمالي الأصوات الممنوحة للمرشحين في الصندوق</td>
                          <td class="p-2.5 font-black text-civic-900">${st.totalValidVotes}</td>
                          <td class="p-2.5 font-extrabold ${st.totalInvalidVotes > 0 ? 'text-rose-700' : 'text-slate-400'}">${st.totalInvalidVotes}</td>
                          <td class="p-2.5 text-slate-500 text-xs">—</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                  ${boxTaxHtml}
                </div>`;
            }).join('');

            boxesCandWrap.innerHTML = `
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h4 class="text-sm font-black text-civic-900">نتائج وترتيب المرشحين في كل صندوق على حدة</h4>
                <span class="text-xs text-slate-500">ترتيب مستقل للمرشحين داخل كل صندوق حسب الأصوات الصحيحة (الأصوات غير الصحيحة منفصلة ولا تُحتسب)</span>
              </div>
              <div class="space-y-4">${perBoxCardsHtml}</div>`;
          } else {
            boxesCandWrap.classList.add('hidden');
            boxesCandWrap.innerHTML = '';
          }
        }
      } else {
        boxesSec.classList.add('hidden');
        if (boxesCandWrap) {
          boxesCandWrap.classList.add('hidden');
          boxesCandWrap.innerHTML = '';
        }
      }

      // قرار اللجنة وأعضاء اللجنة والحضور وتواريخ النهاية والاعتماد
      const decisionTypeEl = document.getElementById('committeeDecisionTypeSelect');
      if (decisionTypeEl) decisionTypeEl.value = s.committeeDecisionType || 'اعتماد النتيجة وإعلانها';
      document.getElementById('committeeDecisionInput').value = s.committeeDecision || '';

      const resEndDate = document.getElementById('resultsTallyEndDate');
      const resEndTime = document.getElementById('resultsTallyEndTime');
      if (resEndDate) resEndDate.value = s.tallyEndDate || getTodayDateString();
      if (resEndTime) resEndTime.value = s.tallyEndTime || getNowTimeString();

      const resAppDate = document.getElementById('resultsApprovalDate');
      const resAppTime = document.getElementById('resultsApprovalTime');
      if (resAppDate) resAppDate.value = s.approvalDate || getTodayDateString();
      if (resAppTime) resAppTime.value = s.approvalTime || getNowTimeString();

      const commEl = document.getElementById('resultsCommitteeList');
      commEl.innerHTML = state.committeeMembers.length > 0
        ? state.committeeMembers.map((m) => `<div>• <strong>${escapeHtml(m.name)}</strong> (${escapeHtml(m.role)})</div>`).join('')
        : `<span class="text-slate-400">لم تُسجّل بيانات أعضاء اللجنة.</span>`;

      const obsEl = document.getElementById('resultsObserversList');
      obsEl.innerHTML = state.observers.length > 0
        ? state.observers.map((o) => `<div>• <strong>${escapeHtml(o.name)}</strong> — ${escapeHtml(o.role)}${o.note ? ` (${escapeHtml(o.note)})` : ''}</div>`).join('')
        : `<span class="text-slate-400">لم يُسجّل حضور مراقبين أو مرشحين.</span>`;

      renderReconciliationPanel();
      renderMergeSourcesPanel();
    }

    function updateBoxPhysicalCount(boxId, rawValue) {
      if (state.resultApproved) return;
      if (!state.reconciliation || typeof state.reconciliation !== 'object') state.reconciliation = {};
      const parsed = rawValue === '' ? null : parseInt(rawValue, 10);
      const physicalCount = (parsed !== null && Number.isInteger(parsed) && parsed >= 0) ? parsed : null;
      const prev = state.reconciliation[boxId] || {};
      state.reconciliation[boxId] = {
        ...prev,
        physicalCount,
        updatedAt: new Date().toISOString()
      };
      const recordedCount = state.ballots.filter((b) => b.boxId === boxId).length;
      saveState();
      enqueueAuditEvent('RECONCILIATION_SET', boxId, {
        boxId,
        physicalCount,
        recordedCount,
        matched: physicalCount !== null && physicalCount === recordedCount
      });
      renderReconciliationPanel();
    }

    function saveReconciliationOverride(boxId) {
      if (state.resultApproved) return;
      const input = document.getElementById(`recOverrideReason_${boxId}`);
      const reason = input ? input.value.trim() : '';
      if (!reason) {
        showToast('يرجى كتابة سبب التجاوز قبل الحفظ.', 'warning');
        if (input) input.focus();
        return;
      }
      if (!state.reconciliation || typeof state.reconciliation !== 'object') state.reconciliation = {};
      const prev = state.reconciliation[boxId] || {};
      const recordedCount = state.ballots.filter((b) => b.boxId === boxId).length;
      state.reconciliation[boxId] = {
        ...prev,
        overrideReason: reason,
        updatedAt: new Date().toISOString()
      };
      logWorkflowEvent('reconciliation_override', '⚠️ تجاوز فرق مطابقة الصندوق', `${boxId}: ${reason}`);
      saveState();
      enqueueAuditEvent('RECONCILIATION_OVERRIDE', boxId, {
        boxId,
        physicalCount: prev.physicalCount ?? null,
        recordedCount,
        reason
      });
      renderReconciliationPanel();
      showToast('تم حفظ مبرر التجاوز وتسجيله في سجل الأحداث.', 'info');
    }

    function renderReconciliationPanel() {
      const container = document.getElementById('reconciliationBoxesList');
      const badge = document.getElementById('reconciliationStatusBadge');
      if (!container || !badge) return;
      const rec = evaluateReconciliation(state.boxes, state.ballots, state.reconciliation);
      if (rec.allClear) {
        badge.className = 'px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800';
        badge.textContent = 'المطابقة مكتملة ✓';
      } else {
        badge.className = 'px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800';
        badge.textContent = 'تتطلب المطابقة قبل الاعتماد';
      }

      const sourceByBox = new Map();
      if (Array.isArray(state.mergedFromSources)) {
        for (const src of state.mergedFromSources) {
          for (const bid of src.boxIds || []) {
            sourceByBox.set(bid, src.deviceId);
          }
        }
      }
      const deviceReported = (state.deviceReportedReconciliation && typeof state.deviceReportedReconciliation === 'object')
        ? state.deviceReportedReconciliation
        : {};

      container.innerHTML = rec.boxes.map((b) => {
        const safeId = escapeHtml(b.boxId);
        const countedByDevice = sourceByBox.get(b.boxId);
        const rep = deviceReported[b.boxId];
        let statusChip = '<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">بانتظار الإدخال</span>';
        if (b.status === 'matched') {
          statusChip = '<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800">مطابق ✓</span>';
        } else if (b.status === 'mismatch_blocked') {
          statusChip = `<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-800">فرق: ${b.diff > 0 ? '+' + b.diff : b.diff} (مقفل)</span>`;
        } else if (b.status === 'mismatch_overridden') {
          statusChip = `<span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800">فرق مبرر: ${b.diff > 0 ? '+' + b.diff : b.diff}</span>`;
        }

        const showOverride = b.status === 'mismatch_blocked' || b.status === 'mismatch_overridden';
        const showDeviceDisagreeNote = rep && typeof rep.physicalCount === 'number' && b.physicalCount !== null && rep.physicalCount !== b.physicalCount;
        const showDeviceInfoNote = rep && typeof rep.physicalCount === 'number' && b.physicalCount === null;
        return `
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="text-xs sm:text-sm font-extrabold text-slate-900">
                ${escapeHtml(b.boxName)}
                <span class="text-xs font-semibold text-slate-600">(المسجل: ${b.recordedCount} ورقة)</span>
                ${countedByDevice ? `<span class="mr-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-civic-100 text-civic-900">جهاز: ${escapeHtml(countedByDevice.slice(0, 8))}</span>` : ''}
              </div>
              ${statusChip}
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <label for="recPhysical_${safeId}" class="text-xs font-bold text-slate-700">العدد الورقي الفعلي:</label>
              <input type="number" id="recPhysical_${safeId}" min="0" value="${b.physicalCount !== null ? b.physicalCount : b.recordedCount}" data-ev="change" data-fn="updateBoxPhysicalCount" data-arg="${safeId}" data-val="value" placeholder="أدخل العدد الورقي..." class="w-36 text-xs font-bold" ${state.resultApproved ? 'disabled' : ''}>
              ${b.physicalCount === null && !state.resultApproved ? `<button type="button" data-ev="click" data-fn="confirmBoxPhysicalCount" data-arg="${safeId}" class="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold">✓ تأكيد</button>` : ''}
            </div>
            ${showDeviceInfoNote ? `<p class="text-[11px] font-semibold text-slate-600">ℹ️ العدد المُبلّغ من الجهاز المُصدِّر (معلوماتي فقط): ${rep.physicalCount} — يلزم إدخال وتأكيد المنسق.</p>` : ''}
            ${showDeviceDisagreeNote ? `<p class="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">⚠️ ملاحظة: الجهاز المُصدِّر (${escapeHtml(rep.deviceId.slice(0, 8))}) سجّل عدداً ورقياً (${rep.physicalCount}) يختلف عن إدخال المنسق (${b.physicalCount}).</p>` : ''}
            ${showOverride ? `
              <div class="flex flex-wrap items-center gap-2 pt-1">
                <input type="text" id="recOverrideReason_${safeId}" aria-label="سبب تجاوز فرق الصندوق" value="${escapeHtml(b.overrideReason)}" placeholder="اكتب سبب الفرق لتبرير التجاوز..." class="flex-1 min-w-0 text-xs font-semibold" ${state.resultApproved ? 'disabled' : ''}>
                <button type="button" data-ev="click" data-fn="saveReconciliationOverride" data-arg="${safeId}" class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold" ${state.resultApproved ? 'disabled' : ''}>حفظ التبرير</button>
              </div>
            ` : ''}
          </div>
        `;
      }).join('');
    }

    function renderMergeSourcesPanel() {
      const card = document.getElementById('mergeSourcesCard');
      const list = document.getElementById('mergeSourcesList');
      const badge = document.getElementById('mergeSourcesBadge');
      if (!card || !list || !badge) return;
      const sources = state.mergedFromSources;
      if (!Array.isArray(sources) || sources.length === 0) {
        card.classList.add('hidden');
        return;
      }
      card.classList.remove('hidden');
      badge.textContent = `${sources.length} جهاز`;
      list.innerHTML = sources.map((src, idx) => {
        const sigBadge = src.signatureStatus === 'signed'
          ? '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold">موقّع ECDSA ✓</span>'
          : '<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-extrabold">غير موقّع (unsigned)</span>';
        const rotBadge = src.keyRotated
          ? '<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-extrabold">🔑 مفتاح مُعاد توليده</span>'
          : '';
        return `
          <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span class="font-extrabold text-slate-900">جهاز #${idx + 1}: ${escapeHtml(src.deviceId)}</span>
              <span class="text-slate-600 mr-2">الصناديق: ${escapeHtml((src.boxIds || []).join(', '))} | الأوراق: ${src.ballotCount}</span>
            </div>
            <div class="flex items-center gap-1.5">${rotBadge}${sigBadge}</div>
          </div>
        `;
      }).join('');
    }

    // =========================================================
    // محضر الفرز الرسمي: المعاينة، الطباعة، PDF، النسخ، و Excel
    // =========================================================
    function getReconciliationSummaryRows() {
      const rec = evaluateReconciliation(state.boxes, state.ballots, state.reconciliation);
      const statusLabels = {
        matched: 'مطابق ✓',
        overridden: 'تجاوز مبرر',
        mismatch: 'فرق غير مبرر',
        pending: 'بانتظار المطابقة'
      };
      return (rec.perBox || []).map((b) => ({
        boxName: b.boxName,
        recordedCount: b.recordedCount,
        physicalCount: b.physicalCount === null ? null : b.physicalCount,
        diff: b.diff === null ? null : b.diff,
        statusLabel: statusLabels[b.status] || b.status,
        overrideReason: b.overrideReason || ''
      }));
    }

    function getStatusOverrideLogRows() {
      const candMap = new Map((state.candidates || []).map((c) => [c.id, c.name + (c.symbol ? ` (${c.symbol})` : '')]));
      const events = Array.isArray(state.events) ? state.events : [];
      return events
        .filter((e) => e && e.type === 'STATUS_OVERRIDE' && e.payload)
        .map((e) => ({
          candidateName: candMap.get(e.payload.candidateId) || e.payload.candidateId || '-',
          prevStatus: getStatusPlainLabel(e.payload.previousValue || e.payload.prevStatus || 'auto'),
          newStatus: getStatusPlainLabel(e.payload.newValue || e.payload.newStatus || 'auto'),
          reason: e.payload.reason || '-',
          ts: e.ts || '-'
        }));
    }

    async function buildOfficialReportHtml(autoTriggerPrint = false) {
      const data = computeResultsData();
      const s = state.settings;
      const sched = formatScheduleSummary();
      const totalCandidateVotes = data.ranked.reduce((sum, c) => sum + c.votes, 0);
      const totalCandidateInvalidVotes = data.ranked.reduce((sum, c) => sum + (c.invalidVotes || 0), 0);
      const reportHash = state.approvedReportSha256 || (await computeReportSha256());
      const authorPhoto = await getAuthorPhotoDataUrl('./fakhr-sm.jpg');

      const candidatesRows = data.ranked.map((c, idx) => {
        const statusBg = c.finalStatus === 'winner'
          ? 'background:#ecfdf5;color:#065f46;'
          : (c.finalStatus === 'runoff' ? 'background:#fffbeb;color:#92400e;' : 'color:#334155;');
        const invStyle = (c.invalidVotes || 0) > 0 ? 'font-weight:800;color:#9f1239;background:#fff1f2;' : 'color:#94a3b8;';
        const metaPlain = formatCandidateMetaPlainText(c);
        return `
        <tr>
          <td style="font-weight:800;">${idx + 1}</td>
          <td style="text-align:right;font-weight:800;color:#0f172a;">${escapeHtml(c.name)}${metaPlain ? `<div style="font-size:10px;color:#475569;font-weight:600;margin-top:2px;">${escapeHtml(metaPlain)}</div>` : ''}</td>
          <td>${escapeHtml(c.symbol || '-')}</td>
          <td style="font-weight:900;font-size:14px;color:#102a43;">${c.votes}</td>
          <td style="${invStyle}">${c.invalidVotes || 0}</td>
          <td style="font-weight:700;">${c.pctValid}%</td>
          <td style="font-weight:800;${statusBg}">${escapeHtml(getStatusPlainLabel(c.finalStatus))}</td>
        </tr>`;
      }).join('');

      const boxesHtml = (s.boxMode === 'multiple' && state.boxes.length > 1) ? (() => {
        const perBox = computePerBoxCandidateVotes();
        const summaryTable = `
          <h3>تفصيل الفرز حسب صناديق الاقتراع</h3>
          <table>
            <thead>
              <tr>
                <th>اسم / رقم الصندوق</th>
                <th>إجمالي الأوراق</th>
                <th>الأصوات الصحيحة</th>
                <th>الأوراق الفارغة</th>
                <th>الأصوات الباطلة</th>
              </tr>
            </thead>
            <tbody>
              ${state.boxes.map((b) => {
                const st = perBox[b.id];
                return `
                  <tr>
                    <td style="font-weight:700;">${escapeHtml(b.name)}${Number(b.capacity) > 0 ? ` <span style="font-weight:600;color:#475569;font-size:11px;">(السعة: ${Number(b.capacity)})</span>` : ''}</td>
                    <td style="font-weight:700;">${st.totalBallots}</td>
                    <td>${st.validBallots}</td>
                    <td>${st.blankBallots}</td>
                    <td>${st.invalidBallots}</td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>`;

        if (state.boxes.length <= 1 || data.ranked.length === 0) {
          return summaryTable;
        }

        const perBoxTablesHtml = state.boxes.map((b) => {
          const st = perBox[b.id];
          const rowsHtml = st.ranked.map((c, idx) => {
            const invStyle = c.invalidVotes > 0 ? 'font-weight:800;color:#9f1239;background:#fff1f2;' : 'color:#94a3b8;';
            return `
              <tr>
                <td style="font-weight:800;">${idx + 1}</td>
                <td style="text-align:right;font-weight:800;color:#0f172a;">${escapeHtml(c.name)}</td>
                <td>${escapeHtml(c.symbol || '-')}</td>
                <td style="font-weight:900;font-size:13px;color:#102a43;">${c.votes}</td>
                <td style="${invStyle}">${c.invalidVotes}</td>
                <td style="font-weight:700;">${c.pctValid}%</td>
              </tr>`;
          }).join('');

          const boxTax = coreComputeTaxonomyBreakdown({
            ranked: st.ranked,
            validBallots: st.validBallots,
            seatRules: s.seatRules || [],
            listRules: s.listRules || [],
            quotaRules: s.quotaRules || []
          });
          const boxTaxLine = (label, items, showRank = false) => {
            if (!items || items.length === 0) return '';
            const txt = items.map((it, idx) => {
              const top = it.candidates && it.candidates[0] && it.candidates[0].votes > 0
                ? ` — الأعلى: ${escapeHtml(it.candidates[0].name)} (${it.candidates[0].votes})`
                : '';
              return `${showRank ? `#${idx + 1} ` : ''}${escapeHtml(it.name)}: ${it.votes} (${it.pctVotes}%)${top}`;
            }).join(' | ');
            return `<div style="font-size:10.5px;color:#334155;margin-top:3px;"><strong>${escapeHtml(label)}:</strong> ${txt}</div>`;
          };
          const boxTaxSummaryHtml = boxTax.hasAny
            ? `<div style="padding:6px 10px;background:#f8fafc;border:1px solid #cbd5e1;border-top:none;border-radius:0 0 6px 6px;">
                ${boxTaxLine('المناصب في الصندوق', boxTax.seats, false)}
                ${boxTaxLine('ترتيب القوائم في الصندوق', boxTax.lists, true)}
                ${boxTaxLine('الكوتا في الصندوق', boxTax.quotas, false)}
              </div>`
            : '';

          return `
            <div style="margin-top:12px;page-break-inside:avoid;break-inside:avoid;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;background:#f8fafc;border:1px solid #cbd5e1;border-bottom:none;padding:6px 10px;border-radius:6px 6px 0 0;">
                <span style="font-weight:900;color:#102a43;font-size:12.5px;">نتائج وترتيب المرشحين في: ${escapeHtml(b.name)}</span>
                <span style="font-size:11px;color:#475569;font-weight:700;">إجمالي الأوراق: ${st.totalBallots} | صحيح: ${st.validBallots} | فارغ: ${st.blankBallots} | باطل: ${st.invalidBallots}</span>
              </div>
              <table style="margin-top:0;">
                <thead>
                  <tr>
                    <th style="width:9%;">الترتيب</th>
                    <th style="text-align:right;">اسم المرشح</th>
                    <th style="width:16%;">الرمز / الرقم</th>
                    <th style="width:15%;">أصوات صحيحة</th>
                    <th style="width:16%;">أصوات غير صحيحة</th>
                    <th style="width:15%;">النسبة (من الصحيحة)</th>
                  </tr>
                </thead>
                <tbody>
                  ${rowsHtml}
                  <tr style="background:#f1f5f9;">
                    <td colspan="3" style="text-align:right;font-weight:800;color:#0f172a;">إجمالي الأصوات الممنوحة للمرشحين في الصندوق</td>
                    <td style="font-weight:900;color:#102a43;">${st.totalValidVotes}</td>
                    <td style="${st.totalInvalidVotes > 0 ? 'font-weight:800;color:#9f1239;background:#fff1f2;' : 'color:#94a3b8;'}">${st.totalInvalidVotes}</td>
                    <td style="color:#64748b;">—</td>
                  </tr>
                </tbody>
              </table>
              ${boxTaxSummaryHtml}
            </div>`;
        }).join('');

        return summaryTable + perBoxTablesHtml;
      })() : '';

      const effectiveCommittee = state.committeeMembers.length > 0
        ? state.committeeMembers
        : [
            { name: '', role: 'رئيس لجنة الفرز' },
            { name: '', role: 'عضو لجنة الفرز' },
            { name: '', role: 'عضو لجنة الفرز' }
          ];

      const committeeHtml = `
        <h3>توقيعات رئيس وأعضاء لجنة الفرز</h3>
        <table>
          <thead>
            <tr>
              <th style="width:7%;">م</th>
              <th style="width:35%;">الاسم</th>
              <th style="width:26%;">الصفة في اللجنة</th>
              <th style="width:32%;">التوقيع</th>
            </tr>
          </thead>
          <tbody>
            ${effectiveCommittee.map((m, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td style="text-align:right;font-weight:700;height:34px;">${escapeHtml(m.name)}</td>
                <td style="font-weight:700;color:#102a43;">${escapeHtml(m.role)}</td>
                <td style="height:34px;"></td>
              </tr>`).join('')}
          </tbody>
        </table>
      `;

      const observersHtml = state.observers.length > 0 ? `
        <h3>توقيعات الحضور (المراقبون وممثلو المرشحين والمرشحون)</h3>
        <table>
          <thead>
            <tr>
              <th style="width:6%;">م</th>
              <th style="width:30%;">الاسم</th>
              <th style="width:22%;">الصفة</th>
              <th style="width:20%;">البيان / التوكيل</th>
              <th style="width:22%;">التوقيع</th>
            </tr>
          </thead>
          <tbody>
            ${state.observers.map((o, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td style="text-align:right;font-weight:700;">${escapeHtml(o.name)}</td>
                <td>${escapeHtml(o.role)}</td>
                <td>${escapeHtml(o.note || '-')}</td>
                <td style="height:32px;"></td>
              </tr>`).join('')}
          </tbody>
        </table>
      ` : '';

      const recRows = getReconciliationSummaryRows();
      const reconciliationHtml = recRows.length > 0 ? `
        <h3>مطابقة العدد الورقي الفعلي للصناديق</h3>
        <table>
          <thead>
            <tr>
              <th>الصندوق</th>
              <th>العدد الإلكتروني</th>
              <th>العدد الورقي الفعلي</th>
              <th>الفرق</th>
              <th>الحالة</th>
              <th>مبرر التجاوز (إن وجد)</th>
            </tr>
          </thead>
          <tbody>
            ${recRows.map((r) => `
              <tr>
                <td style="text-align:right;font-weight:700;">${escapeHtml(r.boxName)}</td>
                <td>${r.recordedCount}</td>
                <td>${r.physicalCount === null ? 'غير مُدخل' : r.physicalCount}</td>
                <td style="font-weight:700;${r.diff && r.diff !== 0 ? 'color:#9f1239;' : ''}">${r.diff === null ? '-' : (r.diff > 0 ? `+${r.diff}` : r.diff)}</td>
                <td style="font-weight:800;">${escapeHtml(r.statusLabel)}</td>
                <td style="text-align:right;">${escapeHtml(r.overrideReason || '-')}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      ` : '';

      const overrideRows = getStatusOverrideLogRows();
      const statusOverridesHtml = overrideRows.length > 0 ? `
        <h3>تعديلات حالة المرشحين اليدوية (STATUS_OVERRIDE)</h3>
        <table>
          <thead>
            <tr>
              <th style="width:6%;">م</th>
              <th style="width:24%;">المرشح</th>
              <th style="width:15%;">الحالة السابقة</th>
              <th style="width:15%;">الحالة الجديدة</th>
              <th style="width:26%;">السبب الموثق</th>
              <th style="width:14%;">التوقيت</th>
            </tr>
          </thead>
          <tbody>
            ${overrideRows.map((o, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td style="text-align:right;font-weight:700;">${escapeHtml(o.candidateName)}</td>
                <td>${escapeHtml(o.prevStatus)}</td>
                <td style="font-weight:800;">${escapeHtml(o.newStatus)}</td>
                <td style="text-align:right;">${escapeHtml(o.reason)}</td>
                <td style="font-size:10px;">${escapeHtml(o.ts)}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      ` : '';

      const pauseLogsHtml = (Array.isArray(state.pauseLogs) && state.pauseLogs.length > 0) ? `
        <h3>سجل إيقاف واستئناف عملية الفرز</h3>
        <table>
          <thead>
            <tr>
              <th style="width:7%;">م</th>
              <th style="width:41%;">سبب الإيقاف</th>
              <th style="width:26%;">وقت الإيقاف</th>
              <th style="width:26%;">وقت الاستئناف</th>
            </tr>
          </thead>
          <tbody>
            ${state.pauseLogs.map((p, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td style="text-align:right;font-weight:700;">${escapeHtml(p.reason || '-')}</td>
                <td>${escapeHtml([p.pausedDate, p.pausedAt].filter(Boolean).join(' ') || '-')}</td>
                <td>${escapeHtml([p.resumedDate, p.resumedAt].filter(Boolean).join(' ') || 'متوقف حالياً')}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      ` : '';

      const quorumNoticeHtml = !data.quorumMet ? `
        <div class="alert-box">
          ⚠️ تنبيه عدم اكتمال النصاب القانوني: إجمالي الحضور الفعلي (${data.totalBallots} ورقة) أقل من الحد الأدنى المطلوب للنصاب (${data.quorumMin} ورقة)، لذا لم يتم إعلان فائزين وتُعرض نتيجة الفرز لقرار اللجنة.
        </div>
      ` : '';

      const decisionTypeLabel = s.committeeDecisionType || 'اعتماد النتيجة وإعلانها';
      const decisionNotesHtml = (s.committeeDecision && s.committeeDecision.trim())
        ? `<p style="margin:6px 0 0;white-space:pre-line;font-weight:600;">${escapeHtml(s.committeeDecision.trim())}</p>`
        : `<p style="margin:6px 0 0;color:#475569;font-weight:600;">لا توجد ملاحظات او قرارات اضافية</p>`;
      const decisionText = `<p style="margin:6px 0 0;font-weight:900;color:#102a43;">القرار: ${escapeHtml(decisionTypeLabel)}</p>${decisionNotesHtml}`;

      const metaItems = [];
      if (sched.electionDateStr && sched.electionDateStr.trim() && sched.electionDateStr !== 'غير محدد') {
        metaItems.push({ label: 'تاريخ الانتخابات', html: `<strong>${escapeHtml(sched.electionDateStr)}</strong>` });
      }
      if (sched.votingHoursStr) {
        metaItems.push({ label: 'مواعيد التصويت باللجان', html: `<strong>${escapeHtml(sched.votingHoursStr)}</strong>` });
      }
      metaItems.push({
        label: 'عدد المرشحين / المقاعد',
        html: `<strong>${state.candidates.length}</strong> مرشح — <strong>${s.winnersCount || 1}</strong> ${(s.winnersCount || 1) === 1 ? 'مقعد مطلوب' : 'مقاعد مطلوبة'}`
      });
      if (sched.startStr && sched.startStr.trim() && sched.startStr !== 'غير محدد') {
        metaItems.push({ label: 'بدء عملية الفرز', html: `<strong>${escapeHtml(sched.startStr)}</strong>` });
      }
      if (sched.endStr && sched.endStr.trim() && sched.endStr !== 'غير محدد') {
        metaItems.push({ label: 'نهاية عملية الفرز', html: `<strong>${escapeHtml(sched.endStr)}</strong>` });
      }
      if (data.quorumEnabled && data.quorumMin > 0) {
        metaItems.push({
          label: 'الحد الأدنى للنصاب',
          html: `<strong>${data.quorumMin}</strong> ورقة / ناخب <span style="font-weight:800;color:${data.quorumMet ? '#065f46' : '#9f1239'};">(${data.quorumMet ? 'مكتمل ✓' : 'غير مكتمل ✗'})</span>`
        });
      }
      if (s.minVotesType && s.minVotesType !== 'none' && data.requiredMinVotes > 0) {
        let minVotesHtml = '';
        if (s.minVotesType === 'fixed') {
          minVotesHtml = `<strong>${data.requiredMinVotes}</strong> صوت (رقم ثابت)`;
        } else if (s.minVotesType === 'pct_valid') {
          minVotesHtml = `<strong>${data.requiredMinVotes}</strong> صوت (${escapeHtml(String(s.minVotesValue || 0))}% من الأصوات الصحيحة)`;
        } else if (s.minVotesType === 'pct_attendees') {
          minVotesHtml = `<strong>${data.requiredMinVotes}</strong> صوت (${escapeHtml(String(s.minVotesValue || 0))}% من إجمالي الحضور)`;
        } else if (s.minVotesType === 'pct_eligible' && data.eligible > 0) {
          minVotesHtml = `<strong>${data.requiredMinVotes}</strong> صوت (${escapeHtml(String(s.minVotesValue || 0))}% ممن لهم حق التصويت)`;
        }
        if (minVotesHtml) {
          metaItems.push({ label: 'عدد الأصوات اللازمة للفوز', html: minVotesHtml });
        }
      }
      const choicesRuleLabel = formatBallotChoicesRuleLabel();
      if (choicesRuleLabel) {
        metaItems.push({ label: 'ضابط الاختيارات بالورقة', html: `<strong>${escapeHtml(choicesRuleLabel)}</strong>` });
      }
      const boxModeLabel = s.boxMode === 'multiple'
        ? `صناديق متعددة (${state.boxes.length} ${state.boxes.length === 1 ? 'صندوق' : 'صناديق'})`
        : 'صندوق واحد';
      metaItems.push({ label: 'نظام صناديق الاقتراع', html: `<strong>${escapeHtml(boxModeLabel)}</strong>` });
      if (data.eligible > 0) {
        metaItems.push({ label: 'من لهم حق التصويت', html: `<strong>${data.eligible}</strong> ناخب` });
      }
      if (data.turnoutPct !== null) {
        metaItems.push({
          label: 'نسبة الحضور (المشاركة)',
          html: `<strong>${data.turnoutPct}%</strong> (${data.totalBallots} من ${data.eligible})`
        });
      }

      const evCount = Array.isArray(state.events) ? state.events.length : 0;
      const lastHash = evCount > 0 ? state.events[evCount - 1].hash : '0'.repeat(64);
      const boxReceipt = await computeBoxCloseReceipt({ chainHead: lastHash, eventCount: evCount });
      metaItems.push({
        label: 'إيصال إغلاق السجل',
        html: `<strong style="font-family:monospace;">${escapeHtml(boxReceipt.checksum)}</strong> (${boxReceipt.eventCount} حدث • <span style="font-family:monospace;">${escapeHtml(boxReceipt.chainHead.slice(0, 16))}…</span>)`
      });

      let metaRowsHtml = '';
      for (let i = 0; i < metaItems.length; i += 2) {
        const left = metaItems[i];
        const right = metaItems[i + 1];
        if (right) {
          metaRowsHtml += `
        <tr>
          <td class="lbl">${left.label}</td>
          <td>${left.html}</td>
          <td class="lbl">${right.label}</td>
          <td>${right.html}</td>
        </tr>`;
        } else {
          metaRowsHtml += `
        <tr>
          <td class="lbl">${left.label}</td>
          <td colspan="3">${left.html}</td>
        </tr>`;
        }
      }

      const autoPrintScript = autoTriggerPrint
        ? `<script>window.onload = function () { setTimeout(function () { window.print(); }, 350); };<\/script>`
        : '';

      const taxonomyReportHtml = (() => {
        const tax = computeTaxonomyBreakdownForState(data);
        if (!tax.hasAny) return '';
        const buildTbl = (title, items) => {
          if (!items || items.length === 0) return '';
          return `
            <h3>${escapeHtml(title)}</h3>
            <table>
              <thead>
                <tr>
                  <th>البند</th>
                  <th>الضابط</th>
                  <th>المرشحون</th>
                  <th>الأصوات</th>
                  <th>الفائزون</th>
                  <th>الحالة</th>
                </tr>
              </thead>
              <tbody>
                ${items.map((item) => `
                  <tr>
                    <td style="text-align:right;font-weight:800;">${escapeHtml(item.name)}${item.overrideReason ? `<div style="font-size:10px;color:#102a43;font-weight:600;margin-top:2px;">📝 ${escapeHtml(item.overrideReason)}</div>` : ''}</td>
                    <td>${escapeHtml(formatRuleSummaryText(item))}</td>
                    <td>${item.candidatesCount}</td>
                    <td style="font-weight:800;">${item.votes} (${item.pctVotes}%)</td>
                    <td style="text-align:right;">${item.winnersCount} (${item.pctWinners}%)${item.winnerNames.length && !item.overridden ? ' — ' + item.winnerNames.map(escapeHtml).join('، ') : ''}</td>
                    <td style="font-weight:800;">${escapeHtml(item.statusLabel)}</td>
                  </tr>`).join('')}
              </tbody>
            </table>`;
        };
        return [
          buildTbl('نتائج المناصب أو المقاعد', tax.seats),
          buildTbl('نتائج القوائم الانتخابية', tax.lists),
          buildTbl('نتائج الكوتا', tax.quotas)
        ].join('');
      })();

      return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>محضر فرز - ${escapeHtml(s.title || 'الانتخابات')}</title>
  <style>
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      font-family: 'Cairo', 'Segoe UI', Tahoma, Arial, sans-serif;
      direction: rtl;
      color: #0f172a;
      background: #cbd5e1;
      margin: 0;
      padding: 18px 12px;
      line-height: 1.55;
    }
    .a4-sheet {
      max-width: 210mm;
      min-height: 297mm;
      margin: 0 auto;
      background: #ffffff;
      padding: 13mm 15mm;
      border-radius: 4px;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.22);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .doc-header {
      border: 2px solid #102a43;
      border-radius: 10px;
      padding: 12px 16px;
      text-align: center;
      background: #f8fafc;
      margin-bottom: 12px;
    }
    .doc-header .doc-badge {
      display: inline-block;
      background: #102a43;
      color: #ffffff;
      font-size: 11px;
      font-weight: 800;
      padding: 2px 14px;
      border-radius: 999px;
      margin-bottom: 6px;
    }
    .doc-header h1 {
      margin: 0 0 6px;
      font-size: 20px;
      font-weight: 900;
      color: #102a43;
    }
    .meta-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 12px;
      font-size: 12px;
    }
    .meta-table td {
      border: 1px solid #cbd5e1;
      padding: 5px 9px;
      text-align: right;
      background: #ffffff;
    }
    .meta-table td.lbl {
      background: #f1f5f9;
      font-weight: 800;
      color: #102a43;
      width: 22%;
    }
    .preamble {
      font-size: 12.5px;
      color: #1e293b;
      margin: 0 0 12px;
      text-align: justify;
    }
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 8px;
      margin: 10px 0 14px;
    }
    .summary-box {
      border: 1.5px solid #cbd5e1;
      border-radius: 8px;
      padding: 7px 6px;
      text-align: center;
      background: #f8fafc;
    }
    .summary-box span {
      display: block;
      font-size: 11px;
      font-weight: 700;
      color: #475569;
    }
    .summary-box strong {
      display: block;
      font-size: 18px;
      font-weight: 900;
      color: #102a43;
      margin-top: 2px;
    }
    .summary-box.valid { background: #ecfdf5; border-color: #6ee7b7; }
    .summary-box.valid strong { color: #065f46; }
    .summary-box.blank { background: #fffbeb; border-color: #fcd34d; }
    .summary-box.blank strong { color: #92400e; }
    .summary-box.invalid { background: #fff1f2; border-color: #fda4af; }
    .summary-box.invalid strong { color: #9f1239; }
    .alert-box {
      border: 1.5px solid #d97706;
      background: #fffbeb;
      color: #78350f;
      padding: 8px 12px;
      border-radius: 8px;
      margin: 10px 0;
      font-size: 12px;
      font-weight: 800;
    }
    h3 {
      font-size: 13.5px;
      font-weight: 900;
      color: #102a43;
      margin: 14px 0 6px;
      border-right: 4px solid #102a43;
      padding-right: 8px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 10px;
      font-size: 12px;
    }
    th, td {
      border: 1px solid #94a3b8;
      padding: 6px 8px;
      text-align: center;
    }
    th {
      background: #e2e8f0;
      color: #0f172a;
      font-weight: 800;
    }
    tr:nth-child(even) td {
      background: #f8fafc;
    }
    tfoot td {
      background: #f1f5f9 !important;
      font-weight: 900;
      color: #102a43;
    }
    .decision-box {
      border: 1.5px solid #94a3b8;
      background: #f8fafc;
      padding: 8px 12px;
      border-radius: 8px;
      margin: 10px 0;
      font-size: 12px;
    }
    .ruled-lines div {
      border-bottom: 1px dashed #94a3b8;
      height: 22px;
    }
    .endorsement-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 0.95fr;
      gap: 10px;
      margin-top: 12px;
      page-break-inside: avoid;
    }
    .endorsement-card {
      border: 1.5px solid #64748b;
      border-radius: 8px;
      padding: 8px 10px;
      background: #ffffff;
      min-height: 112px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      font-size: 11.5px;
    }
    .endorsement-card .card-title {
      font-weight: 900;
      color: #102a43;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 4px;
      margin-bottom: 6px;
      text-align: center;
      background: #f1f5f9;
      margin: -8px -10px 6px;
      padding: 5px 8px;
      border-radius: 6px 6px 0 0;
    }
    .endorsement-field {
      margin: 4px 0;
      color: #334155;
      font-weight: 700;
    }
    .stamp-card {
      border: 1.5px dashed #475569;
      border-radius: 8px;
      padding: 8px;
      background: #f8fafc;
      min-height: 112px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      text-align: center;
    }
    .stamp-circle {
      width: 72px;
      height: 72px;
      border: 1.5px dashed #94a3b8;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 10px;
      color: #64748b;
      font-weight: 700;
      margin: auto;
    }
    .footer-dev {
      margin-top: 14px;
      padding-top: 8px;
      border-top: 1px solid #cbd5e1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      font-size: 10.5px;
      color: #475569;
      text-align: center;
    }
    .footer-dev img {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      object-fit: cover;
      border: 1px solid #cbd5e1;
    }
    .footer-dev a {
      color: #102a43;
      font-weight: 800;
      text-decoration: underline;
    }
    table.print-layout-table {
      width: 100%;
      border-collapse: collapse;
      margin: 0;
      border: none;
    }
    table.print-layout-table > thead > tr > td.layout-cell,
    table.print-layout-table > tbody > tr > td.layout-cell,
    table.print-layout-table > tfoot > tr > td.layout-cell {
      border: none !important;
      padding: 0 !important;
      background: transparent !important;
      text-align: right;
      vertical-align: top;
      font-weight: normal;
      color: inherit;
    }
    .running-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      padding-bottom: 6px;
      margin-bottom: 10px;
      border-bottom: 1.5px solid #102a43;
      font-size: 11px;
      color: #102a43;
    }
    .running-header .rh-title {
      font-weight: 900;
      font-size: 12px;
      color: #102a43;
    }
    .running-header .rh-md5 {
      font-size: 10px;
      font-weight: 700;
      color: #334155;
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      padding: 2px 8px;
      border-radius: 6px;
    }
    .running-header .rh-md5 code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      direction: ltr;
      unicode-bidi: embed;
      font-weight: 800;
      color: #102a43;
    }
    .running-footer {
      margin-top: 12px;
      padding-top: 7px;
      border-top: 1px solid #cbd5e1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 10px;
      color: #475569;
    }
    .end-of-report-bar {
      margin-top: 14px;
      padding: 6px 12px;
      border-top: 1.5px solid #102a43;
      border-bottom: 1.5px solid #102a43;
      background: #f8fafc;
      text-align: center;
      font-size: 11px;
      font-weight: 800;
      color: #102a43;
      page-break-inside: avoid;
    }
    .running-footer .rf-credit {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      text-align: right;
      gap: 6px;
    }
    .running-footer img {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      object-fit: cover;
      border: 1px solid #cbd5e1;
    }
    .running-footer a {
      color: #102a43;
      font-weight: 800;
      text-decoration: underline;
    }
    .screen-page-hint {
      font-size: 10px;
      font-weight: 800;
      color: #102a43;
      background: #f1f5f9;
      padding: 2px 8px;
      border-radius: 999px;
      border: 1px solid #cbd5e1;
    }
    @page {
      size: A4 portrait;
      margin: 10mm 10mm 16mm 10mm;
      @bottom-right {
        content: "تم تطوير تطبيق (فرز) بواسطة محمد فؤاد فخرالدين (fakhr.me/farz)، واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه";
        font-family: 'Cairo', 'Segoe UI', Tahoma, Arial, sans-serif;
        font-size: 8.5px;
        font-weight: 700;
        color: #475569;
        border-top: 1px solid #cbd5e1;
        padding-top: 4px;
        vertical-align: top;
        text-align: right;
      }
      @bottom-left {
        content: "صفحة " counter(page) " من " counter(pages);
        font-family: 'Cairo', 'Segoe UI', Tahoma, Arial, sans-serif;
        font-size: 9px;
        font-weight: 800;
        color: #102a43;
        border-top: 1px solid #cbd5e1;
        padding-top: 4px;
        vertical-align: top;
        text-align: left;
        white-space: nowrap;
      }
    }
    @media print {
      body {
        background: #ffffff !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      .a4-sheet {
        max-width: 100% !important;
        width: 100% !important;
        min-height: auto !important;
        box-shadow: none !important;
        border-radius: 0 !important;
        padding: 0 !important;
        margin: 0 !important;
        display: block !important;
      }
      table.print-layout-table > tfoot {
        display: none !important;
      }
      .screen-page-hint {
        display: none !important;
      }
    }
    @media (max-width: 640px) {
      .a4-sheet { padding: 12px; }
      .summary-grid { grid-template-columns: repeat(2, 1fr); }
      .endorsement-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="a4-sheet">
    <table class="print-layout-table">
      <thead>
        <tr>
          <td class="layout-cell">
            <div class="running-header">
              <div class="rh-title">${escapeHtml(s.title || 'محضر فرز أصوات الانتخابات')}</div>
              <div class="rh-md5">بصمة SHA-256 للمحضر (${state.resultApproved ? 'محفوظة عند الاعتماد' : 'أولية'}): <code>${reportHash}</code></div>
            </div>
          </td>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="layout-cell">
      <div class="doc-header">
        ${state.resultApproved
          ? `<span class="doc-badge">وثيقة رسمية — محضر فرز وإعلان نتيجة معتمدة</span>`
          : `<span class="doc-badge" style="background:#d97706;">نتيجة أولية — غير معتمدة نهائياً</span>`}
        <h1>${escapeHtml(s.title || 'محضر فرز أصوات الانتخابات')}</h1>
      </div>

      <table class="meta-table">${metaRowsHtml}
      </table>

      <p class="preamble">
        أُغلق باب التصويت وتم فتح صناديق الاقتراع ومراجعة أوراق التصويت ورقةً تلو الأخرى بحضور رئيس وأعضاء لجنة الفرز والحاضرين الموقّعين أدناه، وقد أسفرت أعمال الفرز والحصر العددي عن النتائج التالية:
      </p>

      ${quorumNoticeHtml}

      <div class="summary-grid" style="${data.turnoutPct === null ? 'grid-template-columns: repeat(4, 1fr);' : ''}">
        <div class="summary-box"><span>إجمالي الأوراق المفروزة</span><strong>${data.totalBallots}</strong></div>
        <div class="summary-box valid"><span>الأصوات الصحيحة</span><strong>${data.validBallots}</strong></div>
        <div class="summary-box blank"><span>الأوراق الفارغة</span><strong>${data.blankBallots}</strong></div>
        <div class="summary-box invalid"><span>الأصوات الباطلة</span><strong>${data.invalidBallots}</strong></div>
        ${data.turnoutPct !== null ? `<div class="summary-box"><span>نسبة الحضور</span><strong>${data.turnoutPct}%</strong></div>` : ''}
      </div>

      <h3>أولاً: بيان نتائج فرز أصوات المرشحين</h3>
      <table>
        <thead>
          <tr>
            <th style="width:7%;">الترتيب</th>
            <th style="width:32%;">اسم المرشح</th>
            <th style="width:15%;">الرمز / الرقم</th>
            <th style="width:11%;">أصوات صحيحة</th>
            <th style="width:11%;">أصوات غير صحيحة</th>
            <th style="width:10%;">النسبة</th>
            <th style="width:14%;">النتيجة</th>
          </tr>
        </thead>
        <tbody>
          ${candidatesRows}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="3" style="text-align:right;">إجمالي الأصوات الممنوحة للمرشحين</td>
            <td>${totalCandidateVotes}</td>
            <td style="color:#9f1239;">${totalCandidateInvalidVotes}</td>
            <td>100%</td>
            <td>—</td>
          </tr>
        </tfoot>
      </table>

      ${taxonomyReportHtml}
      ${boxesHtml}
      ${reconciliationHtml}
      ${statusOverridesHtml}
      ${pauseLogsHtml}

      <div class="decision-box">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;border-bottom:1px solid #cbd5e1;padding-bottom:5px;margin-bottom:4px;">
          <strong style="color:#102a43;">قرار وملاحظات لجنة الفرز:</strong>
          ${sched.approvalStr ? `<span style="font-size:11.5px;color:#334155;font-weight:700;">تاريخ وساعة الاعتماد والإعلان: <strong style="color:#102a43;">${escapeHtml(sched.approvalStr)}</strong></span>` : ''}
        </div>
        ${decisionText}
      </div>

      ${committeeHtml}
      ${observersHtml}

      <h3>الاعتماد النهائي والأختام الرسمية</h3>
      <div class="endorsement-grid">
        <div class="endorsement-card">
          <div class="card-title">اعتماد رئيس لجنة الفرز</div>
          <div class="endorsement-field">يُعتمد، الصفة: ............................</div>
          <div class="endorsement-field">الاسم: ....................................</div>
          <div class="endorsement-field">التوقيع: ..................................</div>
          <div class="endorsement-field">التاريخ: ........ / ........ / ........</div>
        </div>

        <div class="endorsement-card">
          <div class="card-title">اعتماد اللجنة العليا / الجهة المشرفة</div>
          <div class="endorsement-field">يُعتمد، الصفة: ............................</div>
          <div class="endorsement-field">الاسم: ....................................</div>
          <div class="endorsement-field">التوقيع: ..................................</div>
          <div class="endorsement-field">التاريخ: ........ / ........ / ........</div>
        </div>

        <div class="stamp-card">
          <div style="font-weight:900;font-size:11.5px;color:#102a43;">الختم الرسمي</div>
          <div class="stamp-circle">مكان الختم<br/>الرسمي</div>
          <div style="font-size:10px;color:#64748b;">خاتم اللجنة / الجهة</div>
        </div>
      </div>

      <div class="end-of-report-bar">
        نهاية محضر الفرز — أي محتوى أو إضافات أسفل هذا الخط لا تُعدّ جزءاً من المحضر النهائي
      </div>
          </td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <td class="layout-cell">
            <div class="running-footer">
              <div class="rf-credit">
                ${authorPhoto ? `<img src="${authorPhoto}" alt="محمد فؤاد فخرالدين" />` : ''}
                <div>
                  تم تطوير تطبيق (<a href="https://fakhr.me/farz" target="_blank" rel="noopener noreferrer">فرز</a>) بواسطة
                  <a href="https://fakhr.me" target="_blank" rel="noopener noreferrer">محمد فؤاد فخرالدين</a>,
                  واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه
                </div>
              </div>
              <span class="screen-page-hint">A4 — ترقيم الصفحات تلقائي عند الطباعة</span>
            </div>
          </td>
        </tr>
      </tfoot>
    </table>
  </div>
  ${autoPrintScript}
</body>
</html>`;
    }

    async function openPrintPreviewModal() {
      if (!state.tallyFinished && !state.resultApproved) {
        showToast('يرجى الضغط على "إنهاء عملية الفرز" أولاً لتفعيل معاينة وطباعة المحضر.', 'warning');
        return;
      }
      const html = await buildOfficialReportHtml(false);
      const previewFrame = document.getElementById('printPreviewFrame');
      document.getElementById('printPreviewModal').classList.remove('hidden');
      if (previewFrame) {
        try {
          const doc = previewFrame.contentWindow.document;
          doc.open();
          doc.write(html);
          doc.close();
        } catch (_e) {
          previewFrame.srcdoc = html;
        }
      }
    }

    function closePrintPreviewModal() {
      document.getElementById('printPreviewModal').classList.add('hidden');
    }

    async function printOfficialReportNow() {
      const modal = document.getElementById('printPreviewModal');
      const previewFrame = document.getElementById('printPreviewFrame');
      if (modal && !modal.classList.contains('hidden') && previewFrame && previewFrame.contentWindow) {
        try {
          previewFrame.contentWindow.focus();
          previewFrame.contentWindow.print();
          return;
        } catch (_e) {
          // الانتقال للإطار المخفي أو التحميل
        }
      }

      const reportHtml = await buildOfficialReportHtml(false);
      try {
        const frame = document.getElementById('hiddenPrintFrame');
        const doc = frame.contentWindow.document;
        doc.open();
        doc.write(reportHtml);
        doc.close();
        setTimeout(() => {
          frame.contentWindow.focus();
          frame.contentWindow.print();
        }, 350);
      } catch (_e) {
        downloadPrintHtml();
      }
    }

    async function downloadPrintHtml() {
      const reportHtml = await buildOfficialReportHtml(true);
      const blob = new Blob([reportHtml], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = buildExportFilename('official_minutes_html', 'html');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('تم تحميل ملف محضر الفرز؛ افتحه في المتصفح للطباعة أو الحفظ كـ PDF.', 'success');
    }

    function copyReportText() {
      const data = computeResultsData();
      const s = state.settings;
      const sched = formatScheduleSummary();
      const lines = [
        `محضر فرز أصوات: ${s.title || 'الانتخابات'}`,
        `تاريخ الانتخابات: ${sched.electionDateStr}`,
        ...(sched.votingHoursStr ? [`مواعيد التصويت: ${sched.votingHoursStr}`] : []),
        `بدء الفرز: ${sched.startStr} | نهاية الفرز: ${sched.endStr}`,
        `----------------------------------------`,
        `إجمالي الأوراق المفروزة: ${data.totalBallots}`,
        `الأصوات الصحيحة: ${data.validBallots}`,
        `الأوراق الفارغة: ${data.blankBallots}`,
        `الأصوات الباطلة: ${data.invalidBallots}`,
        `----------------------------------------`,
        `نتائج المرشحين:`
      ];
      data.ranked.forEach((c, i) => {
        const invNote = (c.invalidVotes || 0) > 0 ? ` | غير صحيح: ${c.invalidVotes}` : '';
        lines.push(`${i + 1}. ${c.name}${c.symbol ? ' (' + c.symbol + ')' : ''}: ${c.votes} صوت صحيح (${c.pctValid}%)${invNote} - [${getStatusPlainLabel(c.finalStatus)}]`);
      });
      if (s.committeeDecision && s.committeeDecision.trim()) {
        lines.push(`----------------------------------------`);
        lines.push(`قرار اللجنة: ${s.committeeDecision.trim()}`);
      }
      lines.push(`----------------------------------------`);
      lines.push(`تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me), واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه`);

      const text = lines.join('\n');
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast('تم نسخ نص المحضر إلى الحافظة بنجاح', 'success');
      } catch (_e) {
        showToast('تعذر النسخ التلقائي، يمكنك تحديد النص يدوياً.', 'warning');
      }
      document.body.removeChild(ta);
    }

    async function exportCsv() {
      const data = computeResultsData();
      const s = state.settings;
      const sched = formatScheduleSummary();
      const reportHash = state.approvedReportSha256 || (await computeReportSha256());
      const evCount = Array.isArray(state.events) ? state.events.length : 0;
      const lastHash = evCount > 0 ? state.events[evCount - 1].hash : '0'.repeat(64);
      const boxReceipt = await computeBoxCloseReceipt({ chainHead: lastHash, eventCount: evCount });
      const settingsFp = await computeSettingsFingerprint(s, state.candidates);
      const consentRec = getLegalConsentRecord();
      const totalCandidateVotes = data.ranked.reduce((sum, c) => sum + c.votes, 0);
      const totalCandidateInvalidVotes = data.ranked.reduce((sum, c) => sum + (c.invalidVotes || 0), 0);
      const validPct = data.totalBallots > 0 ? ((data.validBallots / data.totalBallots) * 100).toFixed(1) + '%' : '0%';
      const blankPct = data.totalBallots > 0 ? ((data.blankBallots / data.totalBallots) * 100).toFixed(1) + '%' : '0%';
      const invalidPct = data.totalBallots > 0 ? ((data.invalidBallots / data.totalBallots) * 100).toFixed(1) + '%' : '0%';

      const rows = [
        ['بيانات وضوابط محضر الفرز', 'القيمة'],
        ['اسم الانتخابات / اللجنة', s.title || 'الانتخابات'],
        ['تاريخ الانتخابات', sched.electionDateStr],
        ...(sched.votingHoursStr ? [['مواعيد فتح وإغلاق اللجان للتصويت', sched.votingHoursStr]] : []),
        ['موعد بدء الفرز', sched.startStr],
        ['موعد نهاية الفرز', sched.endStr],
        ['حالة الفرز والاعتماد', state.resultApproved ? 'معتمد نهائياً' : (state.tallyFinished ? 'نتيجة أولية (تم إنهاء الفرز قبل الاعتماد)' : 'جاري الفرز')],
        ['قرار لجنة الفرز', s.committeeDecisionType || 'اعتماد النتيجة وإعلانها'],
        ['عدد المرشحين', state.candidates.length],
        ['عدد المقاعد / الفائزين المطلوبين', s.winnersCount || 1],
        ['نظام صناديق الاقتراع', s.boxMode === 'multiple' ? `صناديق متعددة (${state.boxes.length})` : 'صندوق واحد']
      ];

      if (sched.approvalStr) {
        rows.splice(6, 0, ['تاريخ وساعة الاعتماد والإعلان', sched.approvalStr]);
      }

      const choicesRuleLabel = formatBallotChoicesRuleLabel();
      if (choicesRuleLabel) {
        rows.push(['ضابط الاختيارات بالورقة', choicesRuleLabel]);
      }
      if (data.quorumEnabled && data.quorumMin > 0) {
        rows.push(['الحد الأدنى للنصاب القانوني', `${data.quorumMin} (${data.quorumMet ? 'مكتمل' : 'غير مكتمل'})`]);
      }
      if (s.minVotesType && s.minVotesType !== 'none' && data.requiredMinVotes > 0) {
        let minVotesDesc = `${data.requiredMinVotes} صوت`;
        if (s.minVotesType === 'fixed') minVotesDesc += ' (رقم ثابت)';
        else if (s.minVotesType === 'pct_valid') minVotesDesc += ` (${s.minVotesValue || 0}% من الأصوات الصحيحة)`;
        else if (s.minVotesType === 'pct_attendees') minVotesDesc += ` (${s.minVotesValue || 0}% من إجمالي الحضور)`;
        else if (s.minVotesType === 'pct_eligible') minVotesDesc += ` (${s.minVotesValue || 0}% ممن لهم حق التصويت)`;
        rows.push(['عدد الأصوات اللازمة للفوز', minVotesDesc]);
      }
      if (data.eligible > 0) {
        rows.push(['إجمالي من لهم حق التصويت', data.eligible]);
      }
      if (data.turnoutPct !== null) {
        rows.push(['نسبة الحضور (المشاركة)', `${data.turnoutPct}% (${data.totalBallots} من ${data.eligible})`]);
      }
      rows.push(
        ['بصمة المحضر (SHA-256)', `${reportHash} (${state.resultApproved ? 'محفوظة عند الاعتماد' : 'أولية'})`],
        ['رمز إغلاق السجل (Checksum)', boxReceipt.checksum],
        ['عدد الأحداث في السجل', boxReceipt.eventCount],
        ['رأس سلسلة الأحداث (chainHead)', boxReceipt.chainHead],
        ['بصمة الإعدادات (settingsFingerprint)', settingsFp],
        ['إصدار التطبيق (appVersion)', getAppVersion()],
        ['معرّف الجهاز (deviceId)', DEVICE_ID],
        ['الموافقة القانونية على الشروط', consentRec ? `موافق (${consentRec.version || '-'} | ${consentRec.ts || '-'})` : 'غير مسجلة']
      );

      rows.push(
        [],
        ['ملخص الأصوات', 'العدد', 'النسبة من الإجمالي'],
        ['إجمالي الأوراق المفروزة', data.totalBallots, '100%'],
        ['الأصوات الصحيحة', data.validBallots, validPct],
        ['الأوراق الفارغة', data.blankBallots, blankPct],
        ['الأصوات الباطلة', data.invalidBallots, invalidPct],
        [],
        ['الترتيب', 'اسم المرشح', 'الرمز / الرقم', 'الأصوات الصحيحة', 'الأصوات غير الصحيحة', 'النسبة من الصحيحة', 'النتيجة']
      );

      data.ranked.forEach((c, idx) => {
        const metaPlain = formatCandidateMetaPlainText(c);
        const nameWithMeta = metaPlain ? `${c.name} (${metaPlain})` : c.name;
        rows.push([idx + 1, nameWithMeta, c.symbol || '-', c.votes, c.invalidVotes || 0, `${c.pctValid}%`, getStatusPlainLabel(c.finalStatus)]);
      });
      rows.push(['', 'إجمالي الأصوات الممنوحة للمرشحين', '', totalCandidateVotes, totalCandidateInvalidVotes, '100%', '']);

      const taxCsv = computeTaxonomyBreakdownForState(data);
      if (taxCsv.hasAny) {
        const pushTaxCsv = (title, items) => {
          if (!items || items.length === 0) return;
          rows.push([]);
          rows.push([title]);
          rows.push(['البند', 'الضابط', 'المرشحون', 'الأصوات', 'نسبة الأصوات', 'الفائزون', 'نسبة الفائزين', 'أسماء الفائزين', 'الحالة']);
          items.forEach((item) => {
            rows.push([
              item.name,
              formatRuleSummaryText(item),
              item.candidatesCount,
              item.votes,
              `${item.pctVotes}%`,
              item.winnersCount,
              `${item.pctWinners}%`,
              item.winnerNames.join('، ') || '-',
              item.statusLabel
            ]);
          });
        };
        pushTaxCsv('نتائج المناصب أو المقاعد', taxCsv.seats);
        pushTaxCsv('نتائج القوائم الانتخابية', taxCsv.lists);
        pushTaxCsv('نتائج الكوتا', taxCsv.quotas);
      }

      if (s.boxMode === 'multiple' && state.boxes.length > 1) {
        const perBox = computePerBoxCandidateVotes();
        rows.push([]);
        rows.push(['تفصيل صناديق الاقتراع', 'السعة التقديرية', 'إجمالي الأوراق', 'صحيح', 'فارغ', 'باطل']);
        state.boxes.forEach((b) => {
          const st = perBox[b.id];
          rows.push([
            b.name,
            Number(b.capacity) > 0 ? Number(b.capacity) : '-',
            st.totalBallots,
            st.validBallots,
            st.blankBallots,
            st.invalidBallots
          ]);
        });

        if (data.ranked.length > 0) {
          state.boxes.forEach((b) => {
            const st = perBox[b.id];
            rows.push([]);
            rows.push([
              'نتائج وترتيب المرشحين في الصندوق',
              b.name,
              `إجمالي الأوراق: ${st.totalBallots}`,
              `صحيح: ${st.validBallots}`,
              `فارغ: ${st.blankBallots}`,
              `باطل: ${st.invalidBallots}`
            ]);
            rows.push(['الترتيب في الصندوق', 'اسم المرشح', 'الرمز / الرقم', 'أصوات صحيحة', 'أصوات غير صحيحة', 'النسبة (من الصحيحة)']);
            st.ranked.forEach((c, idx) => {
              rows.push([idx + 1, c.name, c.symbol || '-', c.votes, c.invalidVotes, `${c.pctValid}%`]);
            });
            rows.push(['', 'إجمالي الأصوات الممنوحة للمرشحين في الصندوق', '', st.totalValidVotes, st.totalInvalidVotes, '']);
          });
        }
      }

      const recRows = getReconciliationSummaryRows();
      if (recRows.length > 0) {
        rows.push([]);
        rows.push(['مطابقة العدد الورقي الفعلي للصناديق']);
        rows.push(['الصندوق', 'العدد الإلكتروني', 'العدد الورقي الفعلي', 'الفرق', 'الحالة', 'مبرر التجاوز']);
        recRows.forEach((r) => {
          rows.push([
            r.boxName,
            r.recordedCount,
            r.physicalCount === null ? 'غير مُدخل' : r.physicalCount,
            r.diff === null ? '-' : r.diff,
            r.statusLabel,
            r.overrideReason || '-'
          ]);
        });
      }

      const overrideRows = getStatusOverrideLogRows();
      if (overrideRows.length > 0) {
        rows.push([]);
        rows.push(['تعديلات حالة المرشحين اليدوية (STATUS_OVERRIDE)']);
        rows.push(['م', 'المرشح', 'الحالة السابقة', 'الحالة الجديدة', 'السبب الموثق', 'التوقيت (ISO)']);
        overrideRows.forEach((o, idx) => {
          rows.push([idx + 1, o.candidateName, o.prevStatus, o.newStatus, o.reason, o.ts]);
        });
      }

      rows.push([]);
      rows.push(['أعضاء اللجنة الانتخابية (لجنة الفرز)']);
      rows.push(['م', 'الاسم', 'الصفة في اللجنة']);
      if (state.committeeMembers.length > 0) {
        state.committeeMembers.forEach((m, idx) => rows.push([idx + 1, m.name, m.role]));
      } else {
        rows.push(['-', 'لم يتم تسجيل أعضاء لجنة الفرز', '-']);
      }

      rows.push([]);
      rows.push(['المراقبون والحضور أثناء الفرز (مراقبون / ممثلو مرشحين / مرشحون)']);
      rows.push(['م', 'الاسم', 'الصفة', 'البيان / التوكيل']);
      if (state.observers.length > 0) {
        state.observers.forEach((o, idx) => rows.push([idx + 1, o.name, o.role, o.note || '-']));
      } else {
        rows.push(['-', 'لم يتم تسجيل حضور مراقبين أو ممثلين', '-', '-']);
      }

      rows.push([]);
      rows.push(['قرار لجنة الفرز', s.committeeDecisionType || 'اعتماد النتيجة وإعلانها']);
      rows.push([
        'ملاحظات لجنة الفرز',
        (s.committeeDecision && s.committeeDecision.trim()) ? s.committeeDecision.trim() : 'لا توجد ملاحظات او قرارات اضافية'
      ]);

      if (Array.isArray(state.pauseLogs) && state.pauseLogs.length > 0) {
        rows.push([]);
        rows.push(['سجل إيقاف واستئناف عملية الفرز']);
        rows.push(['م', 'سبب الإيقاف', 'تاريخ ووقت الإيقاف', 'تاريخ ووقت الاستئناف', 'الحالة']);
        state.pauseLogs.forEach((p, idx) => {
          const pausedStr = [p.pausedDate, p.pausedAt].filter(Boolean).join(' ') || '-';
          const resumedStr = [p.resumedDate, p.resumedAt].filter(Boolean).join(' ') || '-';
          const statusStr = p.resumedIso ? 'تم الاستئناف' : 'متوقف حالياً';
          rows.push([idx + 1, p.reason || '-', pausedStr, resumedStr, statusStr]);
        });
      }

      if (Array.isArray(state.workflowLogs) && state.workflowLogs.length > 0) {
        rows.push([]);
        rows.push(['سجل مراحل إنهاء وإعادة فتح واعتماد الفرز']);
        rows.push(['م', 'الإجراء', 'السبب / البيان', 'التاريخ', 'الوقت', 'الطابع الزمني (ISO)']);
        state.workflowLogs.forEach((w, idx) => {
          rows.push([idx + 1, w.label || w.action || '-', w.reason || '-', w.date || '-', w.time || '-', w.iso || '-']);
        });
      }

      if (state.ballots.length > 0) {
        const boxNameMap = new Map(state.boxes.map((b) => [b.id, b.name]));
        const candNameMap = new Map(state.candidates.map((c) => [c.id, c.name + (c.symbol ? ` (${c.symbol})` : '')]));
        rows.push([]);
        rows.push(['سجل الأوراق المفروزة التفصيلي']);
        rows.push(['رقم الورقة', 'الصندوق', 'النوع', 'المرشحون المختارون', 'وقت التسجيل']);
        state.ballots.forEach((b, idx) => {
          const typeLabel = b.type === 'valid' ? 'صوت صحيح' : (b.type === 'blank' ? 'ورقة فارغة' : 'صوت باطل');
          const picked = Array.isArray(b.candidateIds) && b.candidateIds.length > 0
            ? b.candidateIds.map((id) => candNameMap.get(id) || id).join(' + ')
            : '-';
          const boxLabel = (s.boxMode === 'multiple' && b.boxId) ? (boxNameMap.get(b.boxId) || b.boxId) : 'صندوق 1';
          rows.push([idx + 1, boxLabel, typeLabel, picked, b.timestamp || '-']);
        });
      }

      if (Array.isArray(state.events) && state.events.length > 0) {
        rows.push([]);
        rows.push(['سجل التدقيق التشفيري الكامل (events)']);
        rows.push(['م (seq)', 'نوع الحدث', 'الصندوق', 'التفاصيل', 'الطابع الزمني (ISO)', 'التجزئة السابقة (prevHash)', 'التجزئة (hash)']);
        state.events.forEach((ev) => {
          rows.push([
            ev.seq ?? '-',
            ev.type || '-',
            ev.boxId || '-',
            ev.payload ? JSON.stringify(ev.payload) : '-',
            ev.ts || '-',
            ev.prevHash || '-',
            ev.hash || '-'
          ]);
        });
      }

      const maxCols = rows.reduce((m, r) => Math.max(m, r.length), 0);
      const attributionRow = Array(maxCols).fill('');
      attributionRow.push('تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me), واتاحته مجانا للمؤسسات الغير هادفة للربح وذلك دون ادنى مسئولية عليه');
      rows.unshift(attributionRow, []);

      const sanitizeCsvCell = (cell) => {
        const str = String(cell ?? '');
        const safe = (/^[=+@\t\r]/.test(str) || (/^-/.test(str) && !/^-[0-9]+(\.[0-9]+)?%?$/.test(str) && str !== '-'))
          ? `'${str}`
          : str;
        return `"${safe.replace(/"/g, '""')}"`;
      };
      const csvContent = '\uFEFF' + rows.map((r) => r.map(sanitizeCsvCell).join(',')).join('\r\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = buildExportFilename('results_csv', 'csv');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('تم تصدير ملف الإكسل (CSV) بكافة البيانات بنجاح', 'success');
    }

    // =========================================================
    // تصدير واستيراد كافة بيانات التطبيق (JSON) والتصفير
    // =========================================================
    async function ensureSigningKeyAndLogRotation() {
      const keyPair = await getOrCreateSigningKeyPair();
      if (!keyPair) {
        signingUnavailable = true;
        showToast('⛔ تعذر الوصول إلى مفتاح التوقيع الرقمي (IndexedDB / WebCrypto غير متاح) — التصدير معطّل.', 'error');
        return null;
      }
      signingUnavailable = false;
      const registry = Array.isArray(state.settings?.deviceKeyRegistry) ? state.settings.deviceKeyRegistry : [];
      const enrolled = registry.find((e) => e.deviceId === DEVICE_ID);
      const enrolledMismatch = Boolean(enrolled && enrolled.thumbprint !== keyPair.newThumbprint);

      if (keyPair.rotated || enrolledMismatch) {
        keyRotationBlocked = true;
        const alreadyLogged = (state.events || []).some((ev) =>
          ev.type === 'KEY_ROTATED' && ev.payload && ev.payload.newThumbprint === keyPair.newThumbprint
        );
        if (!alreadyLogged) {
          logWorkflowEvent(
            'key_rotated',
            '🔑 إعادة توليد مفتاح التوقيع الرقمي',
            `تم فقدان المفتاح السابق (${(keyPair.previousThumbprint || enrolled?.thumbprint || '').slice(0, 12)}...) وتوليد مفتاح جديد`
          );
          saveState();
          await enqueueAuditEvent('KEY_ROTATED', null, {
            previousThumbprint: keyPair.previousThumbprint || enrolled?.thumbprint || '',
            newThumbprint: keyPair.newThumbprint || '',
            reason: 'indexeddb_key_lost'
          });
        }
        showToast('تنبيه أمني: تغيّر مفتاح التوقيع الرقمي؛ يُحظر التصدير حتى إعادة تسجيل المفتاح الجديد لدى المنسق.', 'warning');
      } else {
        keyRotationBlocked = false;
      }
      return keyPair;
    }

    async function exportBackupJson({ passphrase = '' } = {}) {
      await eventWriteQueue;
      const keyPair = await ensureSigningKeyAndLogRotation();
      if (!keyPair || signingUnavailable) {
        showToast('⛔ لا يمكن التصدير بدون مفتاح توقيع رقمي صالح (IndexedDB / WebCrypto مطلوب).', 'error');
        return;
      }
      if (keyRotationBlocked) {
        showToast('⛔ تم تدوير مفتاح الجهاز؛ صدّر ملف تعريف الجهاز الجديد وأعد تسجيله لدى المنسق أولاً.', 'error');
        return;
      }
      const exportPkg = await buildExportPackage({
        state,
        deviceId: DEVICE_ID,
        appVersion: getAppVersion(),
        keyPair,
        legalConsent: getLegalConsentRecord()
      });
      if (!exportPkg.signature || exportPkg.signature.status !== 'signed') {
        showToast('⛔ تعذر توقيع الحزمة رقمياً؛ تم إلغاء التصدير.', 'error');
        return;
      }
      let outputObj = exportPkg;
      let suffixTag = DEVICE_ID.slice(0, 8);
      if (passphrase) {
        outputObj = await encryptExportPackage({ pkg: exportPkg, passphrase });
        suffixTag = `${DEVICE_ID.slice(0, 8)}_encrypted`;
      }
      const payload = JSON.stringify(outputObj, null, 2);
      const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = buildExportFilename('full_export', 'json', suffixTag);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(
        passphrase
          ? 'تم تصدير حزمة الجهاز موقّعة ومشفّرة بكلمة مرور (PBKDF2 + AES-GCM) بنجاح'
          : 'تم تصدير حزمة الجهاز موقّعة رقمياً (ECDSA P-256) بنجاح',
        'success'
      );
    }

    function applyMergeResult(res, fileCount, missingReceiptBoxes = []) {
      const def = createDefaultState();
      state = {
        ...def,
        ...res.mergedState,
        schemaVersion: 2,
        deviceId: DEVICE_ID
      };
      if (Array.isArray(missingReceiptBoxes) && missingReceiptBoxes.length > 0) {
        logWorkflowEvent('merge_receipt_warning_override', '⚠️ متابعة الدمج بدون إيصال إغلاق لبعض الصناديق', missingReceiptBoxes.join('، '));
      }
      selectedCandidateIds.clear();
      updateSoundIcons();
      saveFullStateWithEvents();
      renderApp();
      if (res.warnings && res.warnings.length > 0) {
        showToast(`تم دمج ${fileCount} ملف بنجاح مع تنبيهات: ${res.warnings[0]}`, 'warning');
      } else {
        showToast(`تم دمج ${fileCount} ملف بنجاح والتحقق من التوقيعات وسلاسل الأحداث!`, 'success');
      }
    }

    let pendingDataFiles = [];
    let currentDataActionMode = '';
    let pendingMergeBoxesMeta = [];

    function collectEnteredMergeReceipts() {
      const expectedBoxReceipts = {};
      const missingReceiptBoxes = [];
      for (const b of pendingMergeBoxesMeta) {
        const csEl = document.querySelector(`[data-receipt-checksum-box="${b.boxId}"]`);
        const cntEl = document.querySelector(`[data-receipt-count-box="${b.boxId}"]`);
        const checksum = csEl ? csEl.value.trim() : '';
        const countStr = cntEl ? cntEl.value.trim() : '';
        if (!checksum && countStr === '') {
          missingReceiptBoxes.push(`${b.boxName} (${b.boxId})`);
        } else {
          expectedBoxReceipts[b.boxId] = {
            ...(checksum ? { checksum } : {}),
            ...(countStr !== '' ? { eventCount: Number(countStr) } : {})
          };
        }
      }
      return { expectedBoxReceipts, missingReceiptBoxes };
    }

    async function refreshMergeBoxReceiptsPreview() {
      const wrap = document.getElementById('mergeBoxReceiptsWrap');
      const listEl = document.getElementById('mergeBoxReceiptsList');
      pendingMergeBoxesMeta = [];
      if (!wrap || !listEl) return;
      if (currentDataActionMode !== 'merge' || pendingDataFiles.length === 0) {
        wrap.classList.add('hidden');
        listEl.innerHTML = '';
        return;
      }
      const boxes = [];
      const seen = new Set();
      for (const f of pendingDataFiles) {
        if (!f || f.size > MAX_IMPORT_FILE_BYTES) continue;
        try {
          const text = await f.text();
          const parsedRes = safeJsonParseWithLimits(text);
          if (!parsedRes.ok || !parsedRes.value || typeof parsedRes.value !== 'object') continue;
          const pkg = parsedRes.value;
          const pkgBoxes = Array.isArray(pkg.boxes) ? pkg.boxes : [];
          const boxIds = Array.isArray(pkg.boxIds) ? pkg.boxIds : pkgBoxes.map((b) => b.id).filter(Boolean);
          for (const boxId of boxIds) {
            if (!boxId || seen.has(boxId)) continue;
            seen.add(boxId);
            const found = pkgBoxes.find((b) => b && b.id === boxId);
            boxes.push({
              boxId: String(boxId),
              boxName: (found && found.name) ? String(found.name) : String(boxId)
            });
          }
        } catch (_e) {
          // Ignore malformed file preview here; handleCoordinatorMergeFiles will report exact error
        }
      }
      pendingMergeBoxesMeta = boxes;
      if (boxes.length === 0) {
        wrap.classList.add('hidden');
        listEl.innerHTML = '';
        return;
      }
      listEl.innerHTML = boxes.map((b) => `
        <div class="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1.5">
          <div class="text-xs font-extrabold text-slate-800">${escapeHtml(b.boxName)} <span class="text-[11px] font-mono text-slate-500">(${escapeHtml(b.boxId)})</span></div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input type="text" data-receipt-checksum-box="${escapeHtml(b.boxId)}" placeholder="رمز التحقق (مثال: A1B2C3D4)" aria-label="رمز تحقق إغلاق ${escapeHtml(b.boxName)}" class="w-full text-xs font-mono" dir="ltr">
            <input type="number" min="0" data-receipt-count-box="${escapeHtml(b.boxId)}" placeholder="عدد الأحداث (اختياري)" aria-label="عدد أحداث إغلاق ${escapeHtml(b.boxName)}" class="w-full text-xs font-mono" dir="ltr">
          </div>
        </div>
      `).join('');
      wrap.classList.remove('hidden');
    }

    function updateSelectedFilesDisplay() {
      const infoEl = document.getElementById('dataSelectedFilesInfo');
      if (!infoEl) return;
      if (pendingDataFiles.length === 0) {
        infoEl.classList.add('hidden');
        infoEl.textContent = '';
      } else {
        infoEl.classList.remove('hidden');
        infoEl.textContent = `الملفات المختارة (${pendingDataFiles.length}): ${pendingDataFiles.map((f) => f.name).join('، ')}`;
      }
      refreshMergeBoxReceiptsPreview();
    }

    function openDataActionModal(mode) {
      currentDataActionMode = mode;
      pendingDataFiles = [];
      const modal = document.getElementById('dataActionModal');
      const titleEl = document.getElementById('dataActionModalTitle');
      const descEl = document.getElementById('dataActionModalDesc');
      const metaEl = document.getElementById('dataActionMetaInfo');
      const dropWrap = document.getElementById('dataDropzoneWrap');
      const dropInput = document.getElementById('dataDropzoneInput');
      const dropTitle = document.getElementById('dataDropzoneTitle');
      const dropHint = document.getElementById('dataDropzoneHint');
      const encWrap = document.getElementById('exportEncryptedWrap');
      const encChk = document.getElementById('exportEncryptedCheckbox');
      const encBox = document.getElementById('exportEncryptedPassphraseBox');
      const encP1 = document.getElementById('exportPassphraseInput');
      const encP2 = document.getElementById('exportPassphraseConfirmInput');
      const primaryBtn = document.getElementById('dataActionPrimaryBtn');
      if (!modal || !titleEl || !descEl || !primaryBtn) return;

      if (dropInput) dropInput.value = '';
      if (encChk) encChk.checked = false;
      if (encBox) encBox.classList.add('hidden');
      if (encP1) encP1.value = '';
      if (encP2) encP2.value = '';
      if (encWrap) encWrap.classList.toggle('hidden', mode !== 'export');
      updateSelectedFilesDisplay();

      if (mode === 'export') {
        titleEl.textContent = '📤 تصدير بيانات الجهاز (JSON)';
        if (signingUnavailable) {
          descEl.textContent = '⛔ التصدير معطّل: IndexedDB أو WebCrypto غير متاح لتوقيع الحزمة رقمياً. لا يُسمح بتصدير بيانات غير موقّعة بصمت.';
          primaryBtn.disabled = true;
          primaryBtn.className = 'px-5 py-2 rounded-xl bg-slate-300 text-slate-600 text-xs sm:text-sm font-extrabold cursor-not-allowed';
        } else if (keyRotationBlocked) {
          descEl.textContent = '⛔ التصدير متوقف: تغيّر مفتاح التوقيع الرقمي لهذا الجهاز. الخطوات المطلوبة: (1) انتقل إلى الإعداد ← الصناديق ← تصدير ملف تعريف هذا الجهاز الجديد، (2) سجّله لدى المنسق، ثم أعد التصدير.';
          primaryBtn.disabled = true;
          primaryBtn.className = 'px-5 py-2 rounded-xl bg-slate-300 text-slate-600 text-xs sm:text-sm font-extrabold cursor-not-allowed';
        } else {
          descEl.textContent = 'يُصدر هذا الخيار ملف JSON يحتوي على الصناديق والأوراق وسجل الأحداث المتسلسل (SHA-256)، ويُوقَّع رقمياً بمفتاح الجهاز (ECDSA P-256) لنقله عبر USB أو الشبكة المحلية إلى جهاز المنسق.';
          primaryBtn.disabled = false;
          primaryBtn.className = 'px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-extrabold';
        }
        if (metaEl) {
          metaEl.classList.remove('hidden');
          const evCount = (state.events || []).length;
          const lastHash = evCount > 0 ? state.events[evCount - 1].hash : '0'.repeat(64);
          metaEl.textContent = `معرّف الجهاز: ${DEVICE_ID.slice(0, 8)}... | الصناديق: ${(state.boxes || []).length} | الأوراق: ${(state.ballots || []).length} | الأحداث: ${evCount} | سلسلة: ${lastHash.slice(0, 12)}...`;
          computeBoxCloseReceipt({ chainHead: lastHash, eventCount: evCount }).then((rec) => {
            if (currentDataActionMode === 'export' && metaEl) {
              metaEl.textContent = `معرّف الجهاز: ${DEVICE_ID.slice(0, 8)}... | الصناديق: ${(state.boxes || []).length} | الأوراق: ${(state.ballots || []).length} | الأحداث: ${rec.eventCount} | رمز الإغلاق: ${rec.checksum} (${rec.chainHead.slice(0, 12)}...)`;
            }
          });
        }
        if (dropWrap) dropWrap.classList.add('hidden');
        primaryBtn.textContent = '📤 تنزيل ملف التصدير';
        primaryBtn.onclick = async () => {
          if (signingUnavailable || keyRotationBlocked) return;
          let passphrase = '';
          if (encChk && encChk.checked) {
            const p1 = encP1 ? encP1.value : '';
            const p2 = encP2 ? encP2.value : '';
            if (p1.length < MIN_EXPORT_PASSPHRASE_LENGTH) {
              showToast(`كلمة مرور التشفير يجب أن تكون ${MIN_EXPORT_PASSPHRASE_LENGTH} حرفاً على الأقل.`, 'error');
              if (encP1) encP1.focus();
              return;
            }
            if (p1 !== p2) {
              showToast('كلمتا مرور التشفير غير متطابقتين.', 'error');
              if (encP2) encP2.focus();
              return;
            }
            passphrase = p1;
          }
          if (encP1) encP1.value = '';
          if (encP2) encP2.value = '';
          closeDataActionModal();
          await exportBackupJson({ passphrase });
        };
      } else if (mode === 'merge') {
        titleEl.textContent = '🔀 دمج ملفات الأجهزة (جهاز المنسق)';
        descEl.textContent = 'ارفع ملفات التصدير (JSON) القادمة من عدة أجهزة عدّ؛ يتحقق التطبيق من تطابق الإعدادات وسلامة التوقيعات الرقمية وسلاسل الأحداث، ويرفض أي تعارض في أرقام الصناديق قبل حساب النتيجة المجمّعة.';
        if (metaEl) metaEl.classList.add('hidden');
        if (dropWrap) dropWrap.classList.remove('hidden');
        if (dropInput) dropInput.multiple = true;
        if (dropTitle) dropTitle.textContent = 'اسحب ملفات الأجهزة (JSON) وأفلتها هنا، أو اضغط لاختيار عدة ملفات';
        if (dropHint) dropHint.textContent = 'يمكنك اختيار ملف واحد أو عدة ملفات معاً من أجهزة مختلفة';
        primaryBtn.textContent = '🔀 بدء الدمج والتحقق';
        primaryBtn.disabled = false;
        primaryBtn.className = 'px-5 py-2 rounded-xl bg-civic-900 hover:bg-civic-800 text-white text-xs sm:text-sm font-extrabold';
        primaryBtn.onclick = async () => {
          if (pendingDataFiles.length === 0) {
            showToast('يرجى اختيار أو إفلات ملف JSON واحد على الأقل للدمج.', 'warning');
            return;
          }
          const filesToMerge = [...pendingDataFiles];
          const { expectedBoxReceipts, missingReceiptBoxes } = collectEnteredMergeReceipts();
          closeDataActionModal();
          if (missingReceiptBoxes.length > 0) {
            openConfirmModal(
              '⚠️ تنبيه: لم يُدخل إيصال إغلاق لبعض الصناديق',
              `لم يتم إدخال إيصال إغلاق الصندوق المطبوع للصناديق التالية:\n• ${missingReceiptBoxes.join('\n• ')}\n\nهل تريد المتابعة في الدمج بدون التحقق من إيصالات هذه الصناديق؟ (سيتم تسجيل هذا الاختيار في سجل المراحل).`,
              async () => {
                await handleCoordinatorMergeFiles(filesToMerge, expectedBoxReceipts, missingReceiptBoxes);
              }
            );
            return;
          }
          await handleCoordinatorMergeFiles(filesToMerge, expectedBoxReceipts, []);
        };
      } else if (mode === 'restore') {
        titleEl.textContent = '📥 استعادة نسخة احتياطية (إعادة ضبط)';
        descEl.textContent = 'يستعيد هذا الخيار نسخة احتياطية كاملة (JSON) من هذا الإصدار أو من الإصدار السابق (v3). تنبيه: ستُستبدل البيانات الحالية على هذا الجهاز بعد خطوة التأكيد.';
        if (metaEl) metaEl.classList.add('hidden');
        if (dropWrap) dropWrap.classList.remove('hidden');
        if (dropInput) dropInput.multiple = false;
        if (dropTitle) dropTitle.textContent = 'اسحب ملف النسخة الاحتياطية (JSON) وأفلته هنا، أو اضغط للاختيار';
        if (dropHint) dropHint.textContent = 'يتم التحقق من صحة جميع الحقول قبل استبدال البيانات';
        primaryBtn.textContent = '📥 استعادة النسخة';
        primaryBtn.disabled = false;
        primaryBtn.className = 'px-5 py-2 rounded-xl bg-civic-900 hover:bg-civic-800 text-white text-xs sm:text-sm font-extrabold';
        primaryBtn.onclick = () => {
          if (pendingDataFiles.length === 0) {
            showToast('يرجى اختيار أو إفلات ملف النسخة الاحتياطية (JSON).', 'warning');
            return;
          }
          const fileToRestore = pendingDataFiles[0];
          closeDataActionModal();
          importBackupJson(fileToRestore);
        };
      }

      modal.classList.remove('hidden');
    }

    function closeDataActionModal() {
      const modal = document.getElementById('dataActionModal');
      if (modal) modal.classList.add('hidden');
      pendingDataFiles = [];
      currentDataActionMode = '';
    }

    function setupDataDropzone() {
      const dropzone = document.getElementById('dataDropzone');
      const dropInput = document.getElementById('dataDropzoneInput');
      if (!dropzone || !dropInput) return;

      dropInput.addEventListener('change', (e) => {
        pendingDataFiles = Array.from((e.target && e.target.files) || []);
        updateSelectedFilesDisplay();
      });

      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('border-civic-600', 'bg-civic-100');
      });

      dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('border-civic-600', 'bg-civic-100');
      });

      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('border-civic-600', 'bg-civic-100');
        const dropped = Array.from((e.dataTransfer && e.dataTransfer.files) || []);
        if (dropped.length === 0) return;
        pendingDataFiles = currentDataActionMode === 'restore' ? [dropped[0]] : dropped;
        updateSelectedFilesDisplay();
      });
    }

    async function handleCoordinatorMergeFiles(filesOrEvent, expectedBoxReceipts = null, missingReceiptBoxes = []) {
      const isEvent = filesOrEvent && filesOrEvent.target;
      const files = isEvent
        ? Array.from(filesOrEvent.target.files || [])
        : Array.from(filesOrEvent || []);
      if (files.length === 0) return;
      try {
        for (const f of files) {
          if (f.size > MAX_IMPORT_FILE_BYTES) {
            showToast(`الملف "${f.name}" يتجاوز الحد الأقصى المسموح به (50 ميجابايت).`, 'error');
            if (isEvent) filesOrEvent.target.value = '';
            return;
          }
        }
        const packages = [];
        let anyEncrypted = false;
        for (const f of files) {
          const text = await f.text();
          const parsedRes = safeJsonParseWithLimits(text);
          if (!parsedRes.ok) {
            showToast(`${f.name}: ${parsedRes.error}`, 'error');
            if (isEvent) filesOrEvent.target.value = '';
            return;
          }
          let pkgObj = parsedRes.value;
          if (isEncryptedExportContainer(pkgObj)) {
            anyEncrypted = true;
            pkgObj = await promptDecryptExportContainer(pkgObj, f.name);
            if (!pkgObj) {
              if (isEvent) filesOrEvent.target.value = '';
              return;
            }
          }
          packages.push(pkgObj);
        }
        let effectiveMissingReceipts = Array.isArray(missingReceiptBoxes) ? [...missingReceiptBoxes] : [];
        if (anyEncrypted && (!expectedBoxReceipts || Object.keys(expectedBoxReceipts).length === 0)) {
          const decryptedBoxLabels = [];
          const seenBox = new Set();
          for (const pkgObj of packages) {
            const pBoxes = Array.isArray(pkgObj?.boxes) ? pkgObj.boxes : [];
            const pIds = Array.isArray(pkgObj?.boxIds) ? pkgObj.boxIds : pBoxes.map((b) => b.id).filter(Boolean);
            for (const bid of pIds) {
              if (!bid || seenBox.has(bid)) continue;
              seenBox.add(bid);
              const found = pBoxes.find((b) => b && b.id === bid);
              decryptedBoxLabels.push(`${found?.name || bid} (${bid})`);
            }
          }
          if (decryptedBoxLabels.length > 0 && effectiveMissingReceipts.length === 0) {
            effectiveMissingReceipts = decryptedBoxLabels;
            const confirmed = await new Promise((resolve) => {
              openConfirmModal(
                '⚠️ تنبيه: لم يُدخل إيصال إغلاق للصناديق المشفّرة',
                `لم يتم إدخال إيصال إغلاق الصندوق المطبوع للصناديق التالية:\n• ${decryptedBoxLabels.join('\n• ')}\n\nهل تريد المتابعة في الدمج بدون التحقق من إيصالات هذه الصناديق؟ (سيتم تسجيل هذا الاختيار في سجل المراحل).`,
                () => resolve(true)
              );
              const cancelBtns = document.querySelectorAll('#confirmModal button[data-fn="closeConfirmModal"]');
              cancelBtns.forEach((btn) => {
                btn.addEventListener('click', () => resolve(false), { once: true });
              });
            });
            if (!confirmed) {
              if (isEvent) filesOrEvent.target.value = '';
              return;
            }
          }
        }
        const registry = Array.isArray(state.settings?.deviceKeyRegistry) ? state.settings.deviceKeyRegistry : [];
        const mergeOpts = {
          deviceKeyRegistry: registry,
          ...(expectedBoxReceipts && Object.keys(expectedBoxReceipts).length > 0 ? { expectedBoxReceipts } : {})
        };
        const res = await mergeDevicePackages(packages, mergeOpts);
        if (!res.ok && res.needsConfirmation) {
          openConfirmModal(
            'تحذير: استبدال تصدير أقدم لنفس الجهاز',
            res.errors.join('\n'),
            async () => {
              const confirmedRes = await mergeDevicePackages(packages, {
                allowSameDeviceReplace: true,
                ...mergeOpts
              });
              if (!confirmedRes.ok) {
                showToast(confirmedRes.errors[0] || 'فشل دمج الملفات.', 'error');
                return;
              }
              applyMergeResult(confirmedRes, files.length, effectiveMissingReceipts);
            }
          );
          if (isEvent) filesOrEvent.target.value = '';
          return;
        }
        if (!res.ok) {
          showToast(res.errors[0] || 'فشل دمج الملفات؛ راجع التفاصيل.', 'error');
          openConfirmModal(
            'فشل دمج ملفات الأجهزة',
            res.errors.join('\n'),
            () => {}
          );
          if (isEvent) filesOrEvent.target.value = '';
          return;
        }
        applyMergeResult(res, files.length, effectiveMissingReceipts);
      } catch (_err) {
        showToast('تعذر قراءة أحد ملفات JSON المختارة للدمج.', 'error');
      }
      if (isEvent) filesOrEvent.target.value = '';
    }

    function importBackupJson(fileOrEvent) {
      const isEvent = fileOrEvent && fileOrEvent.target;
      const file = isEvent
        ? (fileOrEvent.target.files && fileOrEvent.target.files[0])
        : fileOrEvent;
      if (!file) return;
      if (file.size > MAX_IMPORT_FILE_BYTES) {
        showToast('حجم الملف يتجاوز الحد الأقصى المسموح به (50 ميجابايت).', 'error');
        if (isEvent) fileOrEvent.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const parsedRes = safeJsonParseWithLimits(e.target.result);
          if (!parsedRes.ok) {
            showToast(parsedRes.error || 'ملف JSON غير صالح.', 'error');
            if (isEvent) fileOrEvent.target.value = '';
            return;
          }
          let parsed = parsedRes.value;
          if (isEncryptedExportContainer(parsed)) {
            parsed = await promptDecryptExportContainer(parsed, file.name);
            if (!parsed) {
              if (isEvent) fileOrEvent.target.value = '';
              return;
            }
          }
          const validation = validateImportedPayload(parsed);
          if (!validation.valid) {
            showToast(validation.errors[0] || 'ملف JSON غير صالح.', 'error');
            if (isEvent) fileOrEvent.target.value = '';
            return;
          }
          const source = (validation.format === 'legacy' && parsed.data && typeof parsed.data === 'object')
            ? parsed.data
            : parsed;

          if (Array.isArray(source.events) && source.events.length > 0) {
            const chainCheck = await verifyEventChain(source.events);
            if (!chainCheck.valid) {
              showToast(`فشل استعادة النسخة: سلسلة الأحداث تالفة أو تم التلاعب بها (${chainCheck.error}).`, 'error');
              if (isEvent) fileOrEvent.target.value = '';
              return;
            }
            if (parsed.chainHead && chainCheck.chainHead !== parsed.chainHead) {
              showToast('فشل استعادة النسخة: رأس سلسلة الأحداث (chainHead) لا يطابق نهاية السجل.', 'error');
              if (isEvent) fileOrEvent.target.value = '';
              return;
            }
          }

          openConfirmModal(
            'تأكيد استعادة نسخة كاملة (إعادة ضبط)',
            'تنبيه: استعادة النسخة ستستبدل كافة البيانات الحالية على هذا الجهاز. إذا كنت تريد دمج صناديق عدة أجهزة، استخدم زر «دمج ملفات الأجهزة». هل تريد المتابعة؟',
            () => {
              const def = createDefaultState();
              const importedBoxes = Array.isArray(source.boxes) && source.boxes.length ? source.boxes : def.boxes;
              const importedEvents = Array.isArray(source.events) ? source.events : [];
              const derivedOverrides = importedEvents.length > 0
                ? deriveStatusOverridesFromEvents(importedEvents)
                : (source.statusOverrides && typeof source.statusOverrides === 'object' ? source.statusOverrides : {});
              state = {
                ...def,
                ...source,
                schemaVersion: 2,
                deviceId: DEVICE_ID,
                settings: { ...def.settings, ...(source.settings || {}) },
                boxes: importedBoxes,
                activeBoxId: source.activeBoxId && importedBoxes.some((b) => b.id === source.activeBoxId)
                  ? source.activeBoxId
                  : importedBoxes[0].id,
                candidates: Array.isArray(source.candidates) ? source.candidates : [],
                committeeMembers: Array.isArray(source.committeeMembers) ? source.committeeMembers : [],
                observers: Array.isArray(source.observers) ? source.observers : [],
                ballots: Array.isArray(source.ballots) ? source.ballots : [],
                statusOverrides: derivedOverrides,
                tallyPaused: !!source.tallyPaused,
                pauseLogs: Array.isArray(source.pauseLogs) ? source.pauseLogs : [],
                tallyFinished: !!(source.tallyFinished || source.resultApproved),
                tallyFinishedIso: source.tallyFinishedIso || '',
                resultApproved: !!source.resultApproved,
                approvedIso: source.approvedIso || '',
                approvedReportSha256: source.approvedReportSha256 || '',
                workflowLogs: Array.isArray(source.workflowLogs) ? source.workflowLogs : [],
                reconciliation: source.reconciliation && typeof source.reconciliation === 'object' ? source.reconciliation : {},
                events: importedEvents,
                mergedFromSources: Array.isArray(source.mergedFromSources) ? source.mergedFromSources : null
              };
              selectedCandidateIds.clear();
              updateSoundIcons();
              saveFullStateWithEvents();
              renderApp();
              showToast('تمت استعادة النسخة بنجاح', 'success');
            }
          );
        } catch (_err) {
          showToast('تعذر قراءة الملف؛ تأكد أنه ملف JSON صحيح تم تصديره من تطبيق فرز.', 'error');
        }
        if (isEvent) fileOrEvent.target.value = '';
      };
      reader.readAsText(file);
    }

    function openConfirmModal(title, message, onConfirm) {
      document.getElementById('confirmModalTitle').textContent = title;
      document.getElementById('confirmModalMessage').textContent = message;
      confirmCallback = onConfirm;
      document.getElementById('confirmModal').classList.remove('hidden');
    }

    function closeConfirmModal() {
      document.getElementById('confirmModal').classList.add('hidden');
      confirmCallback = null;
    }

    document.getElementById('confirmModalActionBtn').addEventListener('click', () => {
      if (typeof confirmCallback === 'function') confirmCallback();
      closeConfirmModal();
    });

    function confirmResetAll() {
      openConfirmModal(
        'تأكيد أول: مسح كافة النتائج والبدء من جديد',
        'سيتم مسح جميع النتائج والمرشحين والأصوات وكافة البيانات المخزنة محلياً على جهازك والبدء من جديد. هل تريد المتابعة للخطوة الثانية؟',
        () => {
          openResetWordConfirmModal();
        }
      );
    }

    function openResetWordConfirmModal() {
      const input = document.getElementById('resetConfirmWordInput');
      if (input) {
        input.value = '';
        if (!input.dataset.enterBound) {
          input.dataset.enterBound = '1';
          input.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              executeResetAll();
            }
          });
        }
      }
      validateResetConfirmWord();
      const modal = document.getElementById('resetWordConfirmModal');
      if (modal) modal.classList.remove('hidden');
      setTimeout(() => { if (input) input.focus(); }, 60);
    }

    function closeResetWordConfirmModal() {
      const modal = document.getElementById('resetWordConfirmModal');
      if (modal) modal.classList.add('hidden');
    }

    function isResetConfirmWordValid(val) {
      const normalized = String(val || '').trim();
      return normalized === 'تأكيد' || normalized === 'تاكيد';
    }

    function validateResetConfirmWord() {
      const input = document.getElementById('resetConfirmWordInput');
      const btn = document.getElementById('resetConfirmWordBtn');
      const ok = input ? isResetConfirmWordValid(input.value) : false;
      if (btn) {
        btn.disabled = !ok;
        btn.style.opacity = ok ? '' : '0.45';
        btn.style.cursor = ok ? 'pointer' : 'not-allowed';
      }
      return ok;
    }

    function executeResetAll() {
      if (!validateResetConfirmWord()) {
        showToast('يرجى كتابة كلمة (تأكيد) بشكل صحيح لإتمام المسح.', 'warning');
        const input = document.getElementById('resetConfirmWordInput');
        if (input) input.focus();
        return;
      }
      closeResetWordConfirmModal();
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (_e) {}
      if (typeof indexedDB !== 'undefined') {
        idbClearAllState().catch(() => {});
        clearKeyRotationMarker().catch(() => {});
      }
      storageWriteBlocked = false;
      keyRotationBlocked = false;
      appLockRecord = null;
      if (appLockIdleTimer) {
        clearTimeout(appLockIdleTimer);
        appLockIdleTimer = null;
      }
      updateAppLockUi();
      const blockedBanner = document.getElementById('storageBlockedBanner');
      if (blockedBanner) blockedBanner.classList.add('hidden');
      selectedCandidateIds.clear();
      state = createDefaultState();
      updateSoundIcons();
      saveState();
      renderApp();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('تم مسح كافة البيانات المخزنة محلياً والبدء من جديد', 'info');
    }

    function openHelpModal() {
      const modal = document.getElementById('helpGuideModal');
      if (modal) modal.classList.remove('hidden');
    }

    function closeHelpModal() {
      const modal = document.getElementById('helpGuideModal');
      if (modal) modal.classList.add('hidden');
    }

    function openAboutModal() {
      const modal = document.getElementById('aboutFarzModal');
      if (modal) modal.classList.remove('hidden');
    }

    function closeAboutModal() {
      const modal = document.getElementById('aboutFarzModal');
      if (modal) modal.classList.add('hidden');
    }

    function openLicenseModal() {
      const modal = document.getElementById('licenseModal');
      if (modal) modal.classList.remove('hidden');
    }

    function closeLicenseModal() {
      const modal = document.getElementById('licenseModal');
      if (modal) modal.classList.add('hidden');
    }

    // =========================================================
    // اختصارات لوحة المفاتيح
    // =========================================================
    function getOpenModalEl() {
      const modalIds = [
        'appLockOverlay', 'decryptExportModal',
        'bulkModal', 'editCandidateModal', 'printPreviewModal', 'dataActionModal',
        'confirmModal', 'pauseTallyModal', 'reopenTallyModal', 'resetWordConfirmModal',
        'helpGuideModal', 'aboutFarzModal', 'licenseModal', 'installPwaModal', 'zipPackageModal'
      ];
      for (const id of modalIds) {
        const el = document.getElementById(id);
        if (el && !el.classList.contains('hidden')) return el;
      }
      return null;
    }

    function isAnyModalOpen() {
      return getOpenModalEl() !== null;
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        const openModal = getOpenModalEl();
        if (openModal) {
          const focusables = Array.from(
            openModal.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
          ).filter((el) => el.offsetParent !== null);
          if (focusables.length > 0) {
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
          return;
        }
      }

      if (e.key === 'Escape') {
        closeBulkModal();
        closeEditModal();
        closePrintPreviewModal();
        closeDataActionModal();
        closeConfirmModal();
        closePauseTallyModal();
        closeReopenTallyModal();
        closeResetWordConfirmModal();
        closeHelpModal();
        closeAboutModal();
        closeLicenseModal();
        closeInstallPwaModal();
        closeZipPackageModal();
        cancelDecryptExportModal();
        return;
      }

      if (e.repeat) return;
      if (isAnyModalOpen()) return;
      if (state.stage !== 'tally') return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undoLastBallot();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        openConfirmModal(
          'الانتقال إلى شاشة النتيجة',
          'هل تريد إنهاء الفرز المباشر والانتقال إلى شاشة النتيجة؟',
          () => finishTallyAndShowResults()
        );
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (state.tallyPaused || state.tallyFinished || state.resultApproved) return;

      if (e.key === '0' || e.key === '٠' || e.code === 'Digit0' || e.code === 'Numpad0') {
        e.preventDefault();
        recordBlankBallot();
      } else if (e.key >= '1' && e.key <= '9') {
        if (state.candidates.length <= 9) {
          const idx = parseInt(e.key, 10) - 1;
          if (state.candidates[idx]) {
            e.preventDefault();
            toggleCandidateSelection(state.candidates[idx].id);
          }
        }
      } else if (e.key === 'Enter') {
        if (e.target && e.target.id === 'pauseTallyBtn') {
          return;
        }
        e.preventDefault();
        recordValidBallot();
      } else if (e.key.toLowerCase() === 'x' || e.key === 'ء' || e.code === 'KeyX') {
        e.preventDefault();
        recordInvalidBallot();
      }
    });

    // =========================================================
    // إعدادات التطبيق التقدمي (PWA: Manifest, Icons, Offline)
    // =========================================================
    function createPwaIconBlob(size) {
      return new Promise((resolve) => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#102a43';
          ctx.fillRect(0, 0, size, size);
          ctx.fillStyle = '#10b981';
          ctx.font = `bold ${Math.round(size * 0.42)}px Cairo, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('فرز', size / 2, size / 2);
          canvas.toBlob((blob) => resolve(blob), 'image/png');
        } catch (_e) {
          resolve(null);
        }
      });
    }

    async function setupDynamicPwaManifest() {
      try {
        // إذا كان التطبيق مرفوعاً على استضافة (HTTP/HTTPS) يتم الاعتماد مباشرة على manifest.json و sw.js
        const isHttpHost = window.location.protocol === 'http:' || window.location.protocol === 'https:';
        if (isHttpHost && window.location.href !== 'about:srcdoc') {
          const manifestLink = document.getElementById('pwaManifestLink');
          if (manifestLink && manifestLink.getAttribute('href') !== './manifest.json') {
            manifestLink.setAttribute('href', './manifest.json');
          }
          if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('./sw.js', { scope: './' }).catch((err) => {
              console.warn('تعذر تسجيل Service Worker:', err);
            });
          }
          return;
        }

        const appleLink = document.getElementById('appleTouchIconLink');
        const favLink = document.getElementById('faviconLink');
        if (appleLink) appleLink.href = APP_ICON_URL;
        if (favLink) favLink.href = APP_ICON_URL;

        const isLogoReachable = await new Promise((resolve) => {
          const img = new Image();
          img.onload = () => resolve(true);
          img.onerror = () => resolve(false);
          img.src = APP_ICON_URL;
        });

        let icons = [];
        if (isLogoReachable) {
          icons = [
            { src: APP_ICON_URL, sizes: '192x192', type: 'image/jpeg', purpose: 'any' },
            { src: APP_ICON_URL, sizes: '512x512', type: 'image/jpeg', purpose: 'any maskable' }
          ];
        } else {
          const [blob192, blob512] = await Promise.all([createPwaIconBlob(192), createPwaIconBlob(512)]);
          if (blob192) {
            icons.push({ src: URL.createObjectURL(blob192), sizes: '192x192', type: 'image/png', purpose: 'any' });
          }
          if (blob512) {
            icons.push({ src: URL.createObjectURL(blob512), sizes: '512x512', type: 'image/png', purpose: 'any maskable' });
          }
        }

        const manifestObj = {
          name: 'فرز | تطبيق فرز أصوات الانتخابات الإلكتروني',
          short_name: 'فرز',
          description: 'تطبيق الفرز الإلكتروني للأصوات الورقية في الانتخابات واللجان - يعمل بدون إنترنت',
          start_url: window.location.href,
          display: 'standalone',
          orientation: 'any',
          dir: 'rtl',
          lang: 'ar',
          background_color: '#f8fafc',
          theme_color: '#102a43',
          icons
        };

        const manifestDataUrl = 'data:application/manifest+json;charset=utf-8,' + encodeURIComponent(JSON.stringify(manifestObj));
        const manifestLink = document.getElementById('pwaManifestLink');
        if (manifestLink) {
          manifestLink.setAttribute('href', manifestDataUrl);
        }
      } catch (e) {
        console.warn('تعذر إعداد ملف تعريف PWA الديناميكي:', e);
      }
    }

    function isAppStandalone() {
      return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    }

    function detectClientPlatform() {
      const ua = navigator.userAgent || '';
      let platform = 'desktop';
      if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
        platform = 'ios';
      } else if (/Android/i.test(ua)) {
        platform = 'android';
      }

      const guides = {
        android: document.getElementById('pwaGuideAndroid'),
        ios: document.getElementById('pwaGuideIos'),
        desktop: document.getElementById('pwaGuideDesktop')
      };

      Object.entries(guides).forEach(([key, el]) => {
        if (!el) return;
        const badge = el.querySelector('.device-current-badge');
        if (key === platform) {
          el.classList.add('border-emerald-500', 'bg-emerald-50');
          if (badge) badge.classList.remove('hidden');
        } else {
          el.classList.remove('border-emerald-500', 'bg-emerald-50');
          if (badge) badge.classList.add('hidden');
        }
      });
    }

    function updateNetworkStatusBadge() {
      const badge = document.getElementById('pwaConnectionBadge');
      if (!badge) return;
      if (navigator.onLine) {
        badge.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200/80';
        badge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span><span>جاهز للعمل بدون إنترنت</span>';
      } else {
        badge.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200';
        badge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span><span>وضع الأوفلاين (محفوظ محلياً)</span>';
      }
    }

    function updatePwaInstallUiState() {
      const standalone = isAppStandalone();
      const nativeBox = document.getElementById('nativeInstallPromptBox');
      const installedBox = document.getElementById('alreadyInstalledBox');
      const btnLabel = document.getElementById('installPwaBtnLabel');
      const swTitle = document.getElementById('pwaSwStatusTitle');
      const swSub = document.getElementById('pwaSwStatusSub');
      const promoBanner = document.getElementById('pwaPromoBanner');

      if (installedBox) installedBox.classList.toggle('hidden', !standalone);
      if (nativeBox) nativeBox.classList.toggle('hidden', standalone || !deferredInstallPrompt);

      if (btnLabel) {
        if (standalone) {
          btnLabel.textContent = 'مثبّت ✓';
        } else if (deferredInstallPrompt) {
          btnLabel.textContent = 'تثبيت التطبيق الآن';
        } else {
          btnLabel.textContent = 'تثبيت التطبيق';
        }
      }

      if (swTitle && swSub) {
        if (standalone) {
          swTitle.textContent = '✓ مُثبّت ويعمل';
          swSub.textContent = 'وضع التطبيق المستقل';
        } else {
          swTitle.textContent = 'جاهز للتثبيت';
          swSub.textContent = 'Standalone PWA';
        }
      }

      if (promoBanner) {
        const dismissed = localStorage.getItem(PWA_BANNER_DISMISSED_KEY) === '1';
        promoBanner.classList.toggle('hidden', standalone || dismissed);
      }
    }

    function openInstallPwaModal() {
      detectClientPlatform();
      updatePwaInstallUiState();
      const modal = document.getElementById('installPwaModal');
      if (modal) modal.classList.remove('hidden');
    }

    function closeInstallPwaModal() {
      const modal = document.getElementById('installPwaModal');
      if (modal) modal.classList.add('hidden');
      try {
        localStorage.setItem(PWA_MODAL_SEEN_KEY, '1');
      } catch (_e) {}
    }

    function dismissPwaBanner() {
      const promoBanner = document.getElementById('pwaPromoBanner');
      if (promoBanner) promoBanner.classList.add('hidden');
      try {
        localStorage.setItem(PWA_BANNER_DISMISSED_KEY, '1');
      } catch (_e) {}
    }

    async function triggerNativePwaInstall() {
      if (!deferredInstallPrompt) {
        openInstallPwaModal();
        return;
      }
      try {
        deferredInstallPrompt.prompt();
        const choiceResult = await deferredInstallPrompt.userChoice;
        if (choiceResult && choiceResult.outcome === 'accepted') {
          showToast('جاري تثبيت تطبيق (فرز) على جهازك...', 'success');
          closeInstallPwaModal();
        }
      } catch (e) {
        console.warn('تعذر تشغيل مطالبة التثبيت:', e);
      } finally {
        deferredInstallPrompt = null;
        updatePwaInstallUiState();
      }
    }

    function handleSmartPwaInstallClick() {
      if (deferredInstallPrompt) {
        triggerNativePwaInstall();
      } else {
        openInstallPwaModal();
      }
    }

    function _maybeShowWelcomePwaModal() {
      if (isAppStandalone()) return;
      try {
        if (localStorage.getItem(PWA_MODAL_SEEN_KEY) === '1') return;
        setTimeout(() => {
          if (!isAppStandalone() && localStorage.getItem(PWA_MODAL_SEEN_KEY) !== '1') {
            openInstallPwaModal();
            localStorage.setItem(PWA_MODAL_SEEN_KEY, '1');
          }
        }, 900);
      } catch (_e) {}
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      updatePwaInstallUiState();
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      updatePwaInstallUiState();
      closeInstallPwaModal();
      showToast('تم تثبيت تطبيق (فرز) على جهازك بنجاح!', 'success');
    });

    window.addEventListener('online', updateNetworkStatusBadge);
    window.addEventListener('offline', updateNetworkStatusBadge);

    // =========================================================
    // إنشاء وتحميل حزمة التطبيق الكاملة في ملف مضغوط (ZIP)
    // =========================================================
    function buildZipArchiveBlob(files) {
      const encoder = new TextEncoder();

      // جدول CRC-32 القياسي لضمان سلامة الملفات المضغوطة
      const crcTable = new Uint32Array(256);
      for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++) {
          c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        }
        crcTable[i] = c >>> 0;
      }

      function computeCrc32(bytes) {
        let crc = 0xFFFFFFFF;
        for (let i = 0; i < bytes.length; i++) {
          crc = crcTable[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
        }
        return (crc ^ 0xFFFFFFFF) >>> 0;
      }

      const now = new Date();
      const dosTime = ((now.getHours() & 0x1F) << 11) |
                      ((now.getMinutes() & 0x3F) << 5) |
                      ((Math.floor(now.getSeconds() / 2)) & 0x1F);
      const dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 0x7F) << 9) |
                      (((now.getMonth() + 1) & 0x0F) << 5) |
                      (now.getDate() & 0x1F);

      const localParts = [];
      const centralParts = [];
      let offset = 0;

      for (const file of files) {
        const nameBytes = encoder.encode(file.name);
        const dataBytes = encoder.encode(file.content);
        const crc = computeCrc32(dataBytes);
        const size = dataBytes.length;

        // ترويسة الملف المحلي (Local File Header)
        const localHeader = new Uint8Array(30 + nameBytes.length);
        const lView = new DataView(localHeader.buffer);
        lView.setUint32(0, 0x04034B50, true);
        lView.setUint16(4, 20, true);
        lView.setUint16(6, 0x0800, true); // دعم أسماء الملفات UTF-8
        lView.setUint16(8, 0, true);      // Store (بدون ضغط لتوافق 100%)
        lView.setUint16(10, dosTime, true);
        lView.setUint16(12, dosDate, true);
        lView.setUint32(14, crc, true);
        lView.setUint32(18, size, true);
        lView.setUint32(22, size, true);
        lView.setUint16(26, nameBytes.length, true);
        lView.setUint16(28, 0, true);
        localHeader.set(nameBytes, 30);

        localParts.push(localHeader, dataBytes);

        // ترويسة الدليل المركزي (Central Directory File Header)
        const centralHeader = new Uint8Array(46 + nameBytes.length);
        const cView = new DataView(centralHeader.buffer);
        cView.setUint32(0, 0x02014B50, true);
        cView.setUint16(4, 20, true);
        cView.setUint16(6, 20, true);
        cView.setUint16(8, 0x0800, true);
        cView.setUint16(10, 0, true);
        cView.setUint16(12, dosTime, true);
        cView.setUint16(14, dosDate, true);
        cView.setUint32(16, crc, true);
        cView.setUint32(20, size, true);
        cView.setUint32(24, size, true);
        cView.setUint16(28, nameBytes.length, true);
        cView.setUint16(30, 0, true);
        cView.setUint16(32, 0, true);
        cView.setUint16(34, 0, true);
        cView.setUint16(36, 0, true);
        cView.setUint32(38, 0, true);
        cView.setUint32(42, offset, true);
        centralHeader.set(nameBytes, 46);

        centralParts.push(centralHeader);
        offset += localHeader.length + dataBytes.length;
      }

      const centralSize = centralParts.reduce((acc, p) => acc + p.length, 0);
      const eocd = new Uint8Array(22);
      const eView = new DataView(eocd.buffer);
      eView.setUint32(0, 0x06054B50, true);
      eView.setUint16(4, 0, true);
      eView.setUint16(6, 0, true);
      eView.setUint16(8, files.length, true);
      eView.setUint16(10, files.length, true);
      eView.setUint32(12, centralSize, true);
      eView.setUint32(16, offset, true);
      eView.setUint16(20, 0, true);

      return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
    }

    function getCleanIndexHtmlForPackage() {
      const clone = document.documentElement.cloneNode(true);

      // إغلاق جميع النوافذ المنبثقة في النسخة المُصدّرة
      ['bulkModal', 'editModal', 'printPreviewModal', 'confirmModal', 'installPwaModal', 'zipPackageModal'].forEach((id) => {
        const el = clone.querySelector('#' + id);
        if (el) el.classList.add('hidden');
      });

      // ضبط رابط ملف manifest.json القياسي للاستضافة
      const manifestLink = clone.querySelector('#pwaManifestLink');
      if (manifestLink) {
        manifestLink.setAttribute('href', './manifest.json');
      }

      // تفريغ حاوية الإشعارات المؤقتة
      const toastBox = clone.querySelector('#toastContainer');
      if (toastBox) toastBox.innerHTML = '';

      return '<!DOCTYPE html>\n' + clone.outerHTML;
    }

    let generatedPackageFiles = [];

    function closeZipPackageModal() {
      const modal = document.getElementById('zipPackageModal');
      if (modal) modal.classList.add('hidden');
    }

    function downloadSinglePackageFile(index) {
      const item = generatedPackageFiles[index];
      if (!item) return;
      const blob = new Blob([item.content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = item.shortName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(`تم تنزيل ${item.shortName}`, 'success');
    }

    function copySinglePackageFile(index) {
      const item = generatedPackageFiles[index];
      if (!item) return;
      const ta = document.createElement('textarea');
      ta.value = item.content;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(`تم نسخ محتوى ${item.shortName} إلى الحافظة`, 'success');
      } catch (_e) {
        showToast('تعذر النسخ التلقائي.', 'warning');
      }
      document.body.removeChild(ta);
    }

    function blobToDataUrl(blob) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result || '#');
        reader.onerror = () => resolve('#');
        reader.readAsDataURL(blob);
      });
    }

    async function downloadFullAppZip() {
      const swCode = `const CACHE_NAME = 'farz-pwa-v3';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  '${APP_ICON_URL}'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request).then((response) => {
        if (response && (response.status === 200 || response.type === 'opaque')) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => cached || caches.match('./index.html'));
      return cached || networkFetch;
    })
  );
});
`;

      const manifestCode = JSON.stringify({
        name: 'فرز | تطبيق فرز أصوات الانتخابات الإلكتروني',
        short_name: 'فرز',
        description: 'تطبيق الفرز الإلكتروني للأصوات الورقية في الانتخابات واللجان - يعمل بدون إنترنت',
        start_url: './index.html',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        dir: 'rtl',
        lang: 'ar',
        background_color: '#f8fafc',
        theme_color: '#102a43',
        categories: ['utilities', 'productivity'],
        icons: [
          {
            src: APP_ICON_URL,
            sizes: '192x192',
            type: 'image/jpeg',
            purpose: 'any'
          },
          {
            src: APP_ICON_URL,
            sizes: '512x512',
            type: 'image/jpeg',
            purpose: 'any maskable'
          }
        ]
      }, null, 2);

      const readmeCode = `# تطبيق (فرز) — نظام فرز أصوات الانتخابات الإلكتروني (PWA)

## محتويات الحزمة:
1. index.html : الواجهة والمنطق البرمجي الكامل للتطبيق.
2. manifest.json : ملف تعريف التطبيق التقدمي (PWA Manifest) والأيقونات.
3. sw.js : ملف Service Worker لتخزين الملفات والعمل بدون إنترنت (Offline).

## طريقة التشغيل والاستضافة:
- للتشغيل المحلي المباشر: افتح ملف index.html في أي متصفح حديث.
- للنشر كتطبيق ويب تقدمي (PWA) قابل للتثبيت على الهواتف والكمبيوتر:
  ارفع جميع الملفات الموجودة في هذا المجلد إلى أي استضافة تدعم HTTPS (مثل GitHub Pages أو Netlify أو Vercel أو استضافة موقعك).

---
تم تطوير تطبيق (فرز) (https://fakhr.me/farz) بواسطة محمد فؤاد فخرالدين (https://fakhr.me)، وإتاحته مجاناً للمؤسسات غير الهادفة للربح وذلك دون أدنى مسؤولية عليه.
`;

      try {
        const cleanHtml = getCleanIndexHtmlForPackage();
        generatedPackageFiles = [
          { name: 'farz-app/index.html', shortName: 'index.html', desc: 'الصفحة الرئيسية والتطبيق الكامل', content: cleanHtml },
          { name: 'farz-app/manifest.json', shortName: 'manifest.json', desc: 'ملف تعريف PWA وأيقونة التطبيق', content: manifestCode },
          { name: 'farz-app/sw.js', shortName: 'sw.js', desc: 'ملف العمل بدون إنترنت (Service Worker)', content: swCode },
          { name: 'farz-app/README.md', shortName: 'README.md', desc: 'دليل التشغيل والرفع على الاستضافة', content: readmeCode }
        ];

        const zipBlob = buildZipArchiveBlob(generatedPackageFiles);
        const blobUrl = URL.createObjectURL(zipBlob);
        const dataUrl = await blobToDataUrl(zipBlob);

        const blobLink = document.getElementById('directZipBlobLink');
        const dataLink = document.getElementById('directZipDataLink');
        if (blobLink) {
          if (blobUrl) {
            blobLink.href = blobUrl;
            blobLink.classList.remove('hidden');
          } else {
            blobLink.removeAttribute('href');
            blobLink.classList.add('hidden');
          }
        }
        if (dataLink) {
          if (dataUrl) {
            dataLink.href = dataUrl;
            dataLink.classList.remove('hidden');
          } else {
            dataLink.removeAttribute('href');
            dataLink.classList.add('hidden');
          }
        }

        const listContainer = document.getElementById('zipFilesListContainer');
        if (listContainer) {
          listContainer.innerHTML = generatedPackageFiles.map((f, idx) => `
            <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <div class="min-w-0">
                <span class="text-xs sm:text-sm font-black text-civic-900" dir="ltr">${escapeHtml(f.shortName)}</span>
                <span class="block text-[11px] text-slate-500">${escapeHtml(f.desc)}</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" data-ev="click" data-fn="downloadSinglePackageFile" data-arg="${idx}"
                  class="px-2.5 py-1.5 rounded-lg bg-civic-900 hover:bg-civic-800 text-white text-xs font-bold">
                  ⬇️ تنزيل
                </button>
                <button type="button" data-ev="click" data-fn="copySinglePackageFile" data-arg="${idx}"
                  class="px-2.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold">
                  📋 نسخ
                </button>
              </div>
            </div>
          `).join('');
        }

        const modal = document.getElementById('zipPackageModal');
        if (modal) modal.classList.remove('hidden');

        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = 'farz-pwa-app.zip';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('تم تجهيز حزمة التطبيق المضغوطة (farz-pwa-app.zip)!', 'success');
      } catch (err) {
        console.error('خطأ أثناء إنشاء ملف ZIP:', err);
        showToast('حدث خطأ أثناء تجهيز الملف المضغوط.', 'error');
      }
    }

    async function requestStoragePersistence() {
      const badge = document.getElementById('storagePersistBadge');
      if (!navigator.storage || typeof navigator.storage.persist !== 'function') {
        if (badge) badge.textContent = 'تخزين محلي (يُنصح بالتصدير)';
        return;
      }
      try {
        const persisted = await navigator.storage.persisted() || await navigator.storage.persist();
        if (badge) {
          badge.textContent = persisted ? '🔒 تخزين محمي' : '⚠️ تخزين مؤقت — صدّر دورياً';
        }
      } catch (_e) {
        if (badge) badge.textContent = 'تخزين محلي';
      }
    }

    async function verifyAuditLogOnStartup() {
      if (!Array.isArray(state.events) || state.events.length === 0) return;
      const check = await verifyEventChain(state.events);
      if (!check.valid) {
        showToast(`تحذير أمني: ${check.error}`, 'error');
        return;
      }
      const derived = deriveBallotsFromEvents(state.events);
      if (derived.ballots.length !== state.ballots.length) {
        showToast('تنبيه: تم اكتشاف اختلاف بين سجل الأحداث وقائمة الأوراق؛ تمت المزامنة من سجل الأحداث.', 'warning');
        state.ballots = derived.ballots;
        saveState();
        renderApp();
      }
    }

    const LEGAL_CONSENT_KEY = 'farz_legal_consent_v1';

    function getLegalConsentRecord() {
      try {
        const raw = localStorage.getItem(LEGAL_CONSENT_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return (parsed && parsed.accepted === true) ? parsed : null;
      } catch {
        return null;
      }
    }

    function hasAcceptedLegalConsent() {
      return getLegalConsentRecord() !== null;
    }

    function updateLegalConsentButtonState() {
      const c1 = document.getElementById('consentTermsLicenseCheck');
      const c2 = document.getElementById('consentPrivacyCookiesCheck');
      const btn = document.getElementById('acceptLegalConsentBtn');
      if (btn) btn.disabled = !(c1 && c1.checked && c2 && c2.checked);
    }

    function acceptLegalConsent() {
      const c1 = document.getElementById('consentTermsLicenseCheck');
      const c2 = document.getElementById('consentPrivacyCookiesCheck');
      if (!(c1 && c1.checked && c2 && c2.checked)) {
        showToast('يرجى الموافقة على الشروط والرخصة وسياسات الخصوصية للمتابعة.', 'warning');
        return;
      }
      const consentRec = {
        accepted: true,
        version: '2026-12-14',
        ts: new Date().toISOString()
      };
      try {
        localStorage.setItem(LEGAL_CONSENT_KEY, JSON.stringify(consentRec));
      } catch {
        // ignore storage quota errors
      }
      state.legalConsent = consentRec;
      saveState();
      enqueueAuditEvent('LEGAL_CONSENT_ACCEPTED', null, consentRec);
      const modal = document.getElementById('legalConsentModal');
      if (modal) modal.classList.add('hidden');
    }

    function declineLegalConsent() {
      window.location.assign('https://fakhr.me');
    }

    function initLegalConsentOnLoad() {
      if (hasAcceptedLegalConsent()) return;
      const modal = document.getElementById('legalConsentModal');
      if (modal) {
        modal.classList.remove('hidden');
        updateLegalConsentButtonState();
      }
    }

    function switchLegalDocTab(tab) {
      const tabs = [
        { id: 'privacy', btnId: 'legalTabPrivacy', panelId: 'legalPanelPrivacy' },
        { id: 'terms', btnId: 'legalTabTerms', panelId: 'legalPanelTerms' },
        { id: 'cookies', btnId: 'legalTabCookies', panelId: 'legalPanelCookies' }
      ];
      tabs.forEach((t) => {
        const btn = document.getElementById(t.btnId);
        const panel = document.getElementById(t.panelId);
        const active = t.id === tab;
        if (panel) panel.classList.toggle('hidden', !active);
        if (btn) {
          btn.className = active
            ? 'px-3 py-1.5 rounded-xl text-xs font-extrabold transition bg-civic-900 text-white'
            : 'px-3 py-1.5 rounded-xl text-xs font-extrabold transition bg-white text-slate-700 border border-slate-200 hover:bg-slate-100';
        }
      });
    }

    function openLegalDocsModal(tab = 'privacy') {
      switchLegalDocTab(tab);
      const modal = document.getElementById('legalDocsModal');
      if (modal) modal.classList.remove('hidden');
    }

    function closeLegalDocsModal() {
      const modal = document.getElementById('legalDocsModal');
      if (modal) modal.classList.add('hidden');
    }

    function confirmBoxPhysicalCount(boxId) {
      const inp = document.getElementById(`recPhysical_${boxId}`);
      if (inp) updateBoxPhysicalCount(boxId, inp.value);
    }

    function openAboutFromHelp() {
      closeHelpModal();
      openAboutModal();
    }

    function setupDelegatedUiEvents() {
      const resolveVal = (el, ev) => {
        const mode = el.dataset.val;
        if (mode === 'this') return el;
        if (mode === 'value') return el.value;
        if (mode === 'checked') return el.checked;
        if (mode === 'int0') return parseInt(el.value, 10) || 0;
        if (mode === 'int1') return Math.max(1, parseInt(el.value, 10) || 1);
        if (mode === 'float0') return Math.max(0, parseFloat(el.value) || 0);
        if (mode === 'event') return ev;
        return undefined;
      };

      const dispatchFor = (eventType) => {
        document.addEventListener(eventType, (ev) => {
          if (eventType === 'click' && ev.target && ev.target.hasAttribute && ev.target.hasAttribute('data-backdrop-close')) {
            const closeFnName = ev.target.getAttribute('data-backdrop-close');
            const closeFn = window[closeFnName];
            if (typeof closeFn === 'function') closeFn();
            return;
          }
          const el = ev.target && ev.target.closest ? ev.target.closest(`[data-ev="${eventType}"][data-fn]`) : null;
          if (!el) return;
          const fnName = el.dataset.fn;
          const fn = window[fnName];
          if (typeof fn !== 'function') return;
          if (eventType === 'submit') ev.preventDefault();

          const hasArg = el.dataset.arg !== undefined;
          const hasArg2 = el.dataset.arg2 !== undefined;
          const hasVal = el.dataset.val !== undefined;

          if (hasArg && hasArg2) {
            fn(Number(el.dataset.arg), Number(el.dataset.arg2));
          } else if (hasArg && hasVal) {
            fn(el.dataset.arg, resolveVal(el, ev));
          } else if (hasArg) {
            const arg = (fnName === 'downloadSinglePackageFile' || fnName === 'copySinglePackageFile')
              ? Number(el.dataset.arg)
              : el.dataset.arg;
            fn(arg);
          } else if (hasVal) {
            fn(resolveVal(el, ev));
          } else {
            fn();
          }
        });
      };

      ['click', 'change', 'input', 'submit'].forEach(dispatchFor);

      document.addEventListener('error', (ev) => {
        const img = ev.target;
        if (!img || !img.dataset || !img.dataset.imgFallback) return;
        if (img.dataset.imgFallback === 'next') {
          img.classList.add('hidden');
          if (img.nextElementSibling) img.nextElementSibling.classList.remove('hidden');
        } else if (img.dataset.imgFallback === 'hide') {
          img.style.display = 'none';
        }
      }, true);
    }

    async function initIndexedDbAndMigration() {
      if (typeof indexedDB === 'undefined') {
        signingUnavailable = true;
        return;
      }
      try {
        const idbState = await idbLoadFullState();
        if (idbState) {
          const def = createDefaultState();
          state = {
            ...def,
            ...idbState,
            settings: { ...def.settings, ...(idbState.settings || {}) },
            boxes: Array.isArray(idbState.boxes) && idbState.boxes.length ? idbState.boxes : def.boxes,
            candidates: Array.isArray(idbState.candidates) ? idbState.candidates : [],
            committeeMembers: Array.isArray(idbState.committeeMembers) ? idbState.committeeMembers : [],
            observers: Array.isArray(idbState.observers) ? idbState.observers : [],
            ballots: Array.isArray(idbState.ballots) ? idbState.ballots : [],
            events: Array.isArray(idbState.events) ? idbState.events : []
          };
          state.statusOverrides = deriveStatusOverridesFromEvents(state.events);
          renderApp();
        } else {
          const rawLs = localStorage.getItem(STORAGE_KEY);
          if (rawLs) {
            try {
              localStorage.setItem(`${STORAGE_KEY}_migrated_backup`, rawLs);
            } catch (_e) {}
            const mig = await idbMigrateFromState(state);
            if (mig.migrated && mig.eventCount > 0) {
              showToast(`تم ترحيل البيانات (${mig.eventCount} حدثاً) إلى IndexedDB بنجاح مع الاحتفاظ بنسخة احتياطية.`, 'info');
            }
          }
        }
      } catch (err) {
        console.error('فشل تهيئة أو ترحيل IndexedDB:', err);
        blockOnStorageError(err && err.message ? err.message : 'تعذر فتح قاعدة بيانات IndexedDB');
      }
    }

    // =========================================================
    // التشفير الاختياري للتصدير (C2) وقفل الشاشة برمز PIN (C3)
    // =========================================================
    let pendingDecryptState = null;

    function toggleExportEncryptedInputs() {
      const chk = document.getElementById('exportEncryptedCheckbox');
      const box = document.getElementById('exportEncryptedPassphraseBox');
      if (box) box.classList.toggle('hidden', !(chk && chk.checked));
    }

    function promptDecryptExportContainer(container, fileName) {
      return new Promise((resolve) => {
        const modal = document.getElementById('decryptExportModal');
        const label = document.getElementById('decryptExportFileLabel');
        const input = document.getElementById('decryptExportPassphraseInput');
        if (!modal || !input) {
          resolve(null);
          return;
        }
        pendingDecryptState = { container, resolve };
        if (label) label.textContent = `الملف «${fileName || 'تصدير مشفّر'}» محمي بكلمة مرور. أدخل كلمة المرور لفك التشفير والتحقق من التوقيع.`;
        input.value = '';
        modal.classList.remove('hidden');
        setTimeout(() => input.focus(), 50);
      });
    }

    function cancelDecryptExportModal() {
      const modal = document.getElementById('decryptExportModal');
      const input = document.getElementById('decryptExportPassphraseInput');
      if (input) input.value = '';
      if (modal) modal.classList.add('hidden');
      if (pendingDecryptState) {
        const { resolve } = pendingDecryptState;
        pendingDecryptState = null;
        resolve(null);
      }
    }

    async function submitDecryptExportModal() {
      if (!pendingDecryptState) return;
      const input = document.getElementById('decryptExportPassphraseInput');
      const modal = document.getElementById('decryptExportModal');
      const passphrase = input ? input.value : '';
      if (!passphrase) {
        showToast('يرجى إدخال كلمة مرور فك التشفير.', 'warning');
        if (input) input.focus();
        return;
      }
      try {
        const decrypted = await decryptExportPackage({ container: pendingDecryptState.container, passphrase });
        if (input) input.value = '';
        if (modal) modal.classList.add('hidden');
        const { resolve } = pendingDecryptState;
        pendingDecryptState = null;
        resolve(decrypted);
      } catch (err) {
        showToast(err && err.message ? err.message : 'كلمة المرور غير صحيحة أو الملف تالف.', 'error');
        if (input) input.select();
      }
    }

    let appLockRecord = null;
    let appLockIdleTimer = null;

    function updateAppLockUi() {
      const chk = document.getElementById('appLockToggleCheckbox');
      const box = document.getElementById('appLockConfigBox');
      const badge = document.getElementById('appLockStatusBadge');
      const lockNowBtn = document.getElementById('lockAppNowBtn');
      const disableBtn = document.getElementById('disableAppLockBtn');
      const idleInput = document.getElementById('appLockIdleMinutesInput');
      const enabled = Boolean(appLockRecord && appLockRecord.enabled);

      if (chk) chk.checked = enabled;
      if (box) box.classList.toggle('hidden', !enabled && !(chk && chk.checked));
      if (lockNowBtn) lockNowBtn.classList.toggle('hidden', !enabled);
      if (disableBtn) disableBtn.classList.toggle('hidden', !enabled);
      if (idleInput && appLockRecord && appLockRecord.idleMinutes) {
        idleInput.value = String(appLockRecord.idleMinutes);
      }
      if (badge) {
        badge.textContent = enabled
          ? `مفعّل (${appLockRecord.idleMinutes || 10} د خمول)`
          : 'غير مفعّل';
        badge.className = enabled
          ? 'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-700 text-white'
          : 'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-slate-100 text-slate-700';
      }
    }

    function toggleAppLockPanel() {
      const chk = document.getElementById('appLockToggleCheckbox');
      const box = document.getElementById('appLockConfigBox');
      if (box && chk) {
        box.classList.toggle('hidden', !chk.checked);
      }
    }

    function resetAppLockIdleTimer() {
      if (appLockIdleTimer) {
        clearTimeout(appLockIdleTimer);
        appLockIdleTimer = null;
      }
      if (!appLockRecord || !appLockRecord.enabled) return;
      const overlay = document.getElementById('appLockOverlay');
      if (overlay && !overlay.classList.contains('hidden')) return;
      const mins = Math.max(1, parseInt(appLockRecord.idleMinutes, 10) || 10);
      appLockIdleTimer = setTimeout(() => {
        lockAppNow();
      }, mins * 60 * 1000);
    }

    async function saveAppLockSettings() {
      const pinEl = document.getElementById('appLockPinInput');
      const confEl = document.getElementById('appLockPinConfirmInput');
      const idleEl = document.getElementById('appLockIdleMinutesInput');
      const pin = pinEl ? pinEl.value.trim() : '';
      const conf = confEl ? confEl.value.trim() : '';
      const idleMinutes = Math.max(1, parseInt(idleEl ? idleEl.value : '10', 10) || 10);

      if (!isValidPinFormat(pin)) {
        showToast('رمز القفل (PIN) يجب أن يتكون من 4 إلى 8 أرقام فقط.', 'error');
        if (pinEl) pinEl.focus();
        return;
      }
      if (pin !== conf) {
        showToast('رمزا القفل (PIN) غير متطابقين.', 'error');
        if (confEl) confEl.focus();
        return;
      }
      const hashed = await hashPin(pin);
      const record = {
        enabled: true,
        ...hashed,
        idleMinutes
      };
      await idbSaveAppLock(record);
      appLockRecord = record;
      if (pinEl) pinEl.value = '';
      if (confEl) confEl.value = '';
      updateAppLockUi();
      resetAppLockIdleTimer();
      showToast(`تم تفعيل قفل الشاشة برمز PIN (قفل تلقائي بعد ${idleMinutes} دقيقة).`, 'success');
    }

    function setBackgroundInertForLock(isLocked) {
      document.querySelectorAll('body > header, body > main, body > footer').forEach((el) => {
        if (isLocked) {
          el.setAttribute('aria-hidden', 'true');
          el.inert = true;
        } else {
          el.removeAttribute('aria-hidden');
          el.inert = false;
        }
      });
    }

    function lockAppNow() {
      if (!appLockRecord || !appLockRecord.enabled) return;
      const overlay = document.getElementById('appLockOverlay');
      const input = document.getElementById('appLockUnlockInput');
      const errEl = document.getElementById('appLockUnlockError');
      if (errEl) errEl.classList.add('hidden');
      if (input) input.value = '';
      if (overlay) overlay.classList.remove('hidden');
      setBackgroundInertForLock(true);
      if (appLockIdleTimer) {
        clearTimeout(appLockIdleTimer);
        appLockIdleTimer = null;
      }
      setTimeout(() => { if (input) input.focus(); }, 50);
    }

    async function unlockAppWithPin() {
      if (!appLockRecord || !appLockRecord.enabled) return;
      const input = document.getElementById('appLockUnlockInput');
      const errEl = document.getElementById('appLockUnlockError');
      const overlay = document.getElementById('appLockOverlay');
      const pin = input ? input.value.trim() : '';
      const ok = await verifyPin(pin, appLockRecord);
      if (!ok) {
        if (errEl) {
          errEl.textContent = 'رمز PIN غير صحيح.';
          errEl.classList.remove('hidden');
        }
        if (input) input.select();
        return;
      }
      if (input) input.value = '';
      if (errEl) errEl.classList.add('hidden');
      if (overlay) overlay.classList.add('hidden');
      setBackgroundInertForLock(false);
      resetAppLockIdleTimer();
    }

    async function disableAppLock() {
      await idbClearAppLock();
      appLockRecord = null;
      if (appLockIdleTimer) {
        clearTimeout(appLockIdleTimer);
        appLockIdleTimer = null;
      }
      updateAppLockUi();
      showToast('تم إلغاء قفل الشاشة برمز PIN.', 'info');
    }

    async function initAppLockOnLoad() {
      if (typeof indexedDB === 'undefined') return;
      try {
        const rec = await idbLoadAppLock();
        if (rec && rec.enabled) {
          appLockRecord = rec;
          updateAppLockUi();
          lockAppNow();
        } else {
          updateAppLockUi();
        }
      } catch (_e) {
        // Ignore if IndexedDB unavailable
      }
      ['pointerdown', 'keydown', 'touchstart'].forEach((evt) => {
        document.addEventListener(evt, () => resetAppLockIdleTimer(), { passive: true });
      });
    }

    let dismissedUpdateVersion = '';

    function hasFarzExistingData() {
      const s = state.settings || {};
      const hasTitle = Boolean(String(s.electionTitle || '').trim());
      const hasCandidates = Array.isArray(state.candidates) && state.candidates.length > 0;
      const hasBallots = Array.isArray(state.ballots) && state.ballots.length > 0;
      const hasListsOrQuotas = (Array.isArray(s.lists) && s.lists.length > 0)
        || (Array.isArray(s.seatsList) && s.seatsList.length > 0)
        || (Array.isArray(s.quotas) && s.quotas.length > 0);
      return hasTitle || hasCandidates || hasBallots || hasListsOrQuotas;
    }

    async function checkForAppUpdate() {
      try {
        const isHttpHost = window.location.protocol === 'http:' || window.location.protocol === 'https:';
        if (!isHttpHost || window.location.href === 'about:srcdoc') return;
        if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
        const localVersion = getAppVersion();
        const remoteVersion = await fetchRemoteAppVersion('./index.html');
        if (!isVersionDifferent(localVersion, remoteVersion)) return;
        if (dismissedUpdateVersion === remoteVersion) return;

        if (!hasFarzExistingData()) {
          showToast('🔄 يتوفر إصدار أحدث من التطبيق، جاري التحديث تلقائياً...', 'info');
          await applyLocalAppUpdate();
          return;
        }

        const localEl = document.getElementById('appUpdateLocalVer');
        const remoteEl = document.getElementById('appUpdateRemoteVer');
        if (localEl) localEl.textContent = localVersion;
        if (remoteEl) remoteEl.textContent = remoteVersion;
        document.getElementById('appUpdateModal')?.classList.remove('hidden');
      } catch {
        // Ignore network errors while offline or unreachable
      }
    }

    function closeAppUpdateModal() {
      const remoteVer = document.getElementById('appUpdateRemoteVer')?.textContent || '';
      if (remoteVer && remoteVer !== '—') dismissedUpdateVersion = remoteVer;
      document.getElementById('appUpdateModal')?.classList.add('hidden');
    }

    function exportBeforeAppUpdate() {
      document.getElementById('appUpdateModal')?.classList.add('hidden');
      openDataActionModal('export');
    }

    async function confirmAppUpdateNow() {
      showToast('🔄 جاري تحديث التطبيق المحلي...', 'info');
      await applyLocalAppUpdate();
    }

    // التشغيل الأولي عند تحميل الصفحة
    window.addEventListener('DOMContentLoaded', () => {
      setupDelegatedUiEvents();
      if (!ENABLE_SAMPLE_DATA) {
        const sampleBtn = document.getElementById('loadSampleDataBtn');
        if (sampleBtn) sampleBtn.remove();
      }
      updateSoundIcons();
      updateNetworkStatusBadge();
      setupDynamicPwaManifest();
      updatePwaInstallUiState();
      requestStoragePersistence();
      setupDataDropzone();
      initIndexedDbAndMigration()
        .then(() => initAppLockOnLoad())
        .then(() => verifyAuditLogOnStartup())
        .then(() => ensureSigningKeyAndLogRotation())
        .then(() => setTimeout(() => checkForAppUpdate(), 1200));
      window.addEventListener('online', () => { checkForAppUpdate(); });
      renderApp();
      initLegalConsentOnLoad();
      if (stateLoadCorruptError) {
        showToast('تحذير: تعذر قراءة البيانات المحفوظة السابقة (تم حفظ نسخة احتياطية خام منها في المتصفح) — بدأ التطبيق بحالة جديدة.', 'error');
      }
    });

    window.__FARZ_SIMULATE_IDB_FAIL__ = (flag) => setSimulatedIdbFailure(flag);

    Object.assign(window, {
      acceptLegalConsent,
      addBox,
      addSampleCandidates,
      addTaxonomyRule,
      cancelDecryptExportModal,
      disableAppLock,
      lockAppNow,
      saveAppLockSettings,
      submitDecryptExportModal,
      toggleAppLockPanel,
      toggleExportEncryptedInputs,
      unlockAppWithPin,
      clearCurrentSelection,
      closeAppUpdateModal,
      confirmAppUpdateNow,
      exportBeforeAppUpdate,
      closeBulkModal,
      closeAboutModal,
      closeConfirmModal,
      closeDataActionModal,
      closeEditModal,
      closeHelpModal,
      closeInstallPwaModal,
      closeKeyBackupModal,
      closeLegalDocsModal,
      closeLicenseModal,
      closePauseTallyModal,
      closePrintPreviewModal,
      closeReopenTallyModal,
      closeResetWordConfirmModal,
      closeStatusOverrideModal,
      closeTaxonomyOverrideModal,
      closeZipPackageModal,
      confirmApproveResults,
      confirmBoxPhysicalCount,
      confirmLoadGuidedDemoData,
      confirmPauseTally,
      confirmReopenTally,
      confirmResetAll,
      confirmStatusOverride,
      confirmTaxonomyOverride,
      copyReportText,
      copySinglePackageFile,
      declineLegalConsent,
      deleteBallotById,
      dismissPwaBanner,
      downloadFullAppZip,
      downloadPrintHtml,
      downloadSinglePackageFile,
      executeResetAll,
      exportBackupJson,
      exportDeviceEnrollment,
      exportCsv,
      finishTallyAndShowResults,
      finishTallyProcess,
      generateQuickBoxes,
      goToNextBox,
      handleAddCandidate,
      handleAddCommitteeMember,
      handleAddObserver,
      handleCoordinatorMergeFiles,
      handleEnrollmentFilesImport,
      handleObserverCandidateSelectChange,
      handleObserverRoleChange,
      handlePauseResumeClick,
      handleSmartPwaInstallClick,
      importBackupJson,
      importResultsApprovalFromSetup,
      importResultsTallyEndFromSetup,
      moveBox,
      moveCandidate,
      nextSetupStep,
      openBulkModal,
      openAboutFromHelp,
      openAboutModal,
      openDataActionModal,
      openEditModal,
      openHelpModal,
      openInstallPwaModal,
      openKeyBackupModal,
      openLegalDocsModal,
      openLicenseModal,
      openPrintPreviewModal,
      openReopenTallyModal,
      openTaxonomyOverrideModal,
      prevSetupStep,
      printOfficialReportNow,
      recordBlankBallot,
      recordInvalidBallot,
      recordValidBallot,
      removeBox,
      removeCandidate,
      removeCommitteeMember,
      removeEnrolledDevice,
      removeListRule,
      removeObserver,
      removeQuotaRule,
      removeSeatRule,
      resumeTally,
      saveBulkCandidates,
      saveEditCandidate,
      saveReconciliationOverride,
      selectActiveBox,
      setBoxMode,
      setCandidateStatusOverride,
      setElectionDurationMode,
      setResultsApprovalNow,
      setResultsTallyEndNow,
      setSetupStep,
      startTallyStage,
      submitKeyBackupAction,
      switchLegalDocTab,
      switchStage,
      toggleCandidateSelection,
      toggleQuorumSetting,
      toggleSound,
      toggleTallyEndAuto,
      triggerNativePwaInstall,
      undoLastBallot,
      updateBallotChoicesMode,
      updateBoxPhysicalCount,
      updateLegalConsentButtonState,
      updateMinVotesType,
      updateResultsApprovalManual,
      updateResultsTallyEndManual,
      updateSetting,
      validateResetConfirmWord
    });