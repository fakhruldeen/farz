import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const DIST_DIR = path.resolve('dist');
const AXE_SOURCE = fs.readFileSync(path.resolve('node_modules/axe-core/axe.min.js'), 'utf8');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml'
};

function startStaticServer() {
  const server = http.createServer((req, res) => {
    const reqPath = (req.url || '/').split('?')[0];
    let filePath = path.join(DIST_DIR, reqPath === '/' ? 'index.html' : reqPath);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      const dirIndex = path.join(filePath, 'index.html');
      filePath = fs.existsSync(dirIndex) ? dirIndex : path.join(DIST_DIR, 'index.html');
    } else if (!fs.existsSync(filePath)) {
      filePath = path.join(DIST_DIR, 'index.html');
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}/` });
    });
  });
}

async function runAxe(page, stageName) {
  await page.evaluate(AXE_SOURCE);
  const results = await page.evaluate(() => window.axe.run());
  const critical = results.violations.filter((v) => v.impact === 'critical');
  const serious = results.violations.filter((v) => v.impact === 'serious');
  const contrast = results.violations.filter((v) => v.id === 'color-contrast');
  console.log(`[axe-core:${stageName}] total=${results.violations.length}, critical=${critical.length}, serious=${serious.length}, color-contrast-nodes=${contrast.reduce((s, v) => s + v.nodes.length, 0)}`);
  for (const v of results.violations) {
    console.log(`  - [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nodes)`);
    for (const n of v.nodes) {
      const checkData = n.any?.[0]?.data || {};
      const colorInfo = checkData.fgColor
        ? `fg=${checkData.fgColor} bg=${checkData.bgColor} ratio=${checkData.contrastRatio} expected=${checkData.expectedContrastRatio}`
        : (n.failureSummary || '').replace(/\s+/g, ' ').trim();
      console.log(`      selector: ${n.target.join(' ')} | ${colorInfo}`);
    }
  }
  assert.equal(critical.length, 0, `Expected 0 critical axe-core violations on ${stageName}`);
  assert.equal(serious.length, 0, `Expected 0 serious axe-core violations on ${stageName}`);
  assert.equal(contrast.length, 0, `Expected 0 color-contrast axe-core violations on ${stageName}`);
}

async function main() {
  const { server, url } = await startStaticServer();
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox'],
    env: { ...process.env, LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8' }
  });

  const externalRequests = [];

  try {
    // 1. Main E2E flow: setup -> tally -> keyboard -> reconciliation -> approve -> report + axe-core + offline
    const context = await browser.newContext({ acceptDownloads: true });
    const page = await context.newPage();

    page.on('request', (req) => {
      const reqUrl = req.url();
      if (!reqUrl.startsWith(url) && !reqUrl.startsWith('data:') && !reqUrl.startsWith('blob:')) {
        externalRequests.push(reqUrl);
      }
    });

    await page.goto(url, { waitUntil: 'networkidle' });

    // Wait for service worker registration
    await page.evaluate(async () => {
      if ('serviceWorker' in navigator) {
        await navigator.serviceWorker.ready;
      }
    });

    // Verify startup legal consent modal appears on first load, run axe-core on it, open policy modal, and accept
    await page.waitForSelector('#legalConsentModal:not(.hidden)');
    assert.equal(await page.isDisabled('#acceptLegalConsentBtn'), true, 'Consent button must be disabled until both checkboxes are checked');
    await runAxe(page, 'legalConsent');

    await page.click('#legalConsentModal button:has-text("سياسة الخصوصية")');
    await page.waitForSelector('#legalDocsModal:not(.hidden)');
    await page.click('#legalDocsModal button[aria-label="إغلاق"]');
    await page.waitForSelector('#legalDocsModal.hidden', { state: 'hidden' });

    await page.check('#consentTermsLicenseCheck');
    await page.check('#consentPrivacyCookiesCheck');
    assert.equal(await page.isDisabled('#acceptLegalConsentBtn'), false, 'Consent button must be enabled after both checkboxes are checked');
    await page.click('#acceptLegalConsentBtn');
    await page.waitForSelector('#legalConsentModal.hidden', { state: 'hidden' });

    await runAxe(page, 'setup');

    // Verify no visible control links to "#"
    const visibleHashLinks = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('a[href="#"]'))
        .filter((el) => el.offsetParent !== null).length;
    });
    assert.equal(visibleHashLinks, 0, 'No visible control should link to "#"');

    // Navigate Setup sub-pages smoothly via left-column navigation & next button
    await page.setViewportSize({ width: 1280, height: 800 });
    const setupLayout = await page.evaluate(() => {
      const grid = document.querySelector('#stage-setup > div:nth-child(2)');
      const mainCol = grid.children[0].getBoundingClientRect();
      const sideCol = grid.children[1].getBoundingClientRect();
      return { mainCol, sideCol };
    });
    assert.ok(setupLayout.sideCol.right <= setupLayout.mainCol.left, `Setup sidebar should be on the left of main column (side.right=${setupLayout.sideCol.right}, main.left=${setupLayout.mainCol.left})`);
    assert.ok(Math.abs(setupLayout.sideCol.top - setupLayout.mainCol.top) < 10, `Setup sidebar should align at top with main column (side.top=${setupLayout.sideCol.top}, main.top=${setupLayout.mainCol.top})`);

    assert.equal(await page.isVisible('#votingRulesCard'), true, 'Setup should start on Voting Rules page');
    assert.equal(await page.isVisible('#candidatesCard'), false, 'Candidates card should be hidden on page 1');
    await page.click('#setupNextBtn');
    assert.equal(await page.isVisible('#scheduleCard'), true, 'Next button should move to Schedule page');
    await page.click('[data-setup-step="candidates"]');
    assert.equal(await page.isVisible('#candidatesCard'), true, 'Sidebar button should open Candidates page');

    // Add 2 candidates
    await page.fill('#candidateNameInput', 'أحمد علي');
    await page.click('#stage-setup button[type="submit"]:has-text("+ إضافة")');
    await page.fill('#candidateNameInput', 'سارة حسن');
    await page.click('#stage-setup button[type="submit"]:has-text("+ إضافة")');

    // Go to tally
    await page.click('button:has-text("الانتقال إلى شاشة الفرز المباشر")');
    await page.waitForSelector('#stage-tally:not(.hidden)');
    assert.equal(await page.isVisible('#activeBoxBanner'), false, 'Active box banner must be hidden in single-box mode');
    const tallyFold = await page.evaluate(() => {
      const grid = document.getElementById('tallyCandidatesGrid');
      const submitBtn = document.getElementById('submitValidBtn');
      return {
        gridTop: grid.getBoundingClientRect().top,
        submitBottom: submitBtn.getBoundingClientRect().bottom,
        vh: window.innerHeight
      };
    });
    assert.ok(tallyFold.gridTop < tallyFold.vh && tallyFold.submitBottom <= tallyFold.vh, `Candidate grid and submit button should be above the fold (gridTop=${tallyFold.gridTop}, submitBottom=${tallyFold.submitBottom}, vh=${tallyFold.vh})`);
    await runAxe(page, 'tally');

    // Record ballots via keyboard: 1 + Enter, 2 + Enter, 0 (blank), X (invalid)
    await page.keyboard.press('1');
    await page.keyboard.press('Enter');
    await page.keyboard.press('2');
    await page.keyboard.press('Enter');
    await page.keyboard.press('0');
    await page.keyboard.press('x');

    // Verify repeat keydown is ignored
    await page.evaluate(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '0', code: 'Digit0', repeat: true, bubbles: true }));
    });

    const totalText = await page.textContent('#statTotalBallots');
    assert.equal(totalText.trim(), '4', 'Expected 4 ballots after keyboard entry + ignored repeat');

    // Visit Setup while tallying is in progress: data must remain visible and rules locked
    await page.click('#nav-setup');
    await page.waitForSelector('#stage-setup:not(.hidden)');
    await page.click('[data-setup-step="rules"]');
    assert.equal(await page.isVisible('#votingRulesLockedBadge'), true, 'Locked badge should be visible in Setup');
    assert.equal(await page.isDisabled('#electionTitleInput'), true, 'Election title should be disabled in Setup');
    assert.equal(await page.isDisabled('#eligibleVotersInput'), true, 'Eligible voters should be disabled in Setup');
    assert.equal(await page.isDisabled('#hideResultsCheckbox'), true, 'Hide results checkbox should be disabled in Setup');
    assert.equal(await page.isDisabled('#winnersCountInput'), true, 'Voting rules should be disabled in Setup');

    await page.click('[data-setup-step="schedule"]');
    assert.equal(await page.isVisible('#scheduleLockedBadge'), true, 'Schedule locked badge should be visible in Setup');
    assert.equal(await page.isDisabled('#electionStartDateInput'), true, 'Election dates should be disabled in Setup');
    assert.equal(await page.isDisabled('#tallyDateInput'), true, 'Tally date should be disabled in Setup');

    await page.click('[data-setup-step="boxes"]');
    assert.equal(await page.isVisible('#boxesLockedBadge'), true, 'Boxes locked badge should be visible in Setup');
    assert.equal(await page.isDisabled('input[name="boxMode"][value="multiple"]'), true, 'Box mode should be disabled in Setup');

    await page.click('[data-setup-step="candidates"]');
    const setupCandText = await page.textContent('#candidatesListContainer');
    assert.ok(setupCandText.includes('أحمد علي') && setupCandText.includes('سارة حسن'), 'Candidates must remain visible in Setup during tally');
    assert.equal(await page.isVisible('#candidatesLockedBadge'), true, 'Candidates locked badge should be visible in Setup');
    await page.click('#nav-tally');
    await page.waitForSelector('#stage-tally:not(.hidden)');

    // Ctrl+Enter must open confirmation modal instead of jumping directly
    await page.keyboard.press('Control+Enter');
    const confirmVisible = await page.isVisible('#confirmModal');
    assert.equal(confirmVisible, true, 'Ctrl+Enter should open confirmation modal');
    await page.click('#confirmModalActionBtn');
    await page.waitForSelector('#stage-results:not(.hidden)');
    await runAxe(page, 'results');

    // Finish tally process
    await page.click('#finishTallyProcessBtn');
    await page.waitForSelector('#postFinishActionsBox:not(.hidden)');

    // Verify physical count input is prepopulated with counted ballots (4), and can be changed/confirmed
    const prepopulatedVal = await page.inputValue('#recPhysical_box_1');
    assert.equal(prepopulatedVal, '4', 'Physical count input should be prepopulated with counted ballots (4)');

    // Try approving without confirming physical count -> should be blocked (confirmModal stays hidden)
    await page.click('#approveResultsBtn');
    assert.equal(await page.isVisible('#confirmModal'), false, 'Approval must be blocked before physical reconciliation');

    // Confirm prepopulated physical count = 4 and approve
    await page.click('#reconciliationBoxesList button:has-text("✓ تأكيد")');
    await page.click('#approveResultsBtn');
    assert.equal(await page.isVisible('#confirmModal'), true, 'Approval confirm modal should open after reconciliation');
    await page.click('#confirmModalActionBtn');
    await page.waitForSelector('#resultApprovalStatusBox:not(.hidden)');

    // Open official report preview and verify SHA-256 hash is rendered
    await page.click('#openPrintPreviewBtn');
    await page.waitForSelector('#printPreviewModal:not(.hidden)');
    const reportText = await page.frameLocator('#printPreviewFrame').locator('body').innerText();
    assert.ok(reportText.includes('SHA-256'), 'Official report should display SHA-256 hash');
    await page.click('#printPreviewModal button[aria-label="إغلاق"]');

    // Test offline mode after first load
    await context.setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded' });
    const offlineTitle = await page.textContent('#headerElectionTitle');
    assert.ok(offlineTitle.trim().length > 0, 'App should load offline from Service Worker cache');
    await context.close();

    // 2. Multi-device export -> Coordinator merge E2E
    const tmpDir = fs.mkdtempSync('/tmp/farz-e2e-');
    const enrollPaths = [];
    const deviceSessions = [];

    // Step 2a: Enroll two devices by exporting their public key enrollment files
    for (const [idx, boxId] of [['0', 'box_1'], ['1', 'box_2']]) {
      const ctx = await browser.newContext({ acceptDownloads: true });
      const p = await ctx.newPage();
      await p.goto(url, { waitUntil: 'networkidle' });
      await p.evaluate((bId) => {
        localStorage.setItem('farz_legal_consent_v1', JSON.stringify({ accepted: true, version: '2026-12-14' }));
        const raw = localStorage.getItem('farz_election_app_v3');
        const st = raw ? JSON.parse(raw) : {};
        st.settings = st.settings || {};
        st.settings.tallyStartTime = '09:00';
        st.candidates = [
          { id: 'c1', name: 'مرشح 1', symbol: '1' },
          { id: 'c2', name: 'مرشح 2', symbol: '2' }
        ];
        st.boxes = [{ id: bId, name: `صندوق ${bId}`, capacity: 0 }];
        st.activeBoxId = bId;
        localStorage.setItem('farz_election_app_v3', JSON.stringify(st));
      }, boxId);
      await p.reload({ waitUntil: 'networkidle' });
      await p.click('[data-setup-step="boxes"]');
      const [enrollDl] = await Promise.all([
        p.waitForEvent('download'),
        p.click('#exportDeviceEnrollmentBtn')
      ]);
      const enrollPath = path.join(tmpDir, `enroll_${boxId}.json`);
      await enrollDl.saveAs(enrollPath);
      enrollPaths.push(enrollPath);
      deviceSessions.push({ idx, boxId, ctx, p });
    }

    // Step 2b: Import both enrollment files on each device (so settingsFingerprint includes the same registry), tally, and export
    const exportPaths = [];
    for (const { idx, boxId, ctx, p } of deviceSessions) {
      await p.setInputFiles('#importDeviceEnrollmentInput', enrollPaths);
      await p.waitForFunction(() => document.getElementById('deviceRegistryCountBadge')?.textContent?.trim() === '2 جهاز');

      await p.click('#nav-tally');
      await p.keyboard.press(idx === '0' ? '1' : '2');
      await p.keyboard.press('Enter');
      await p.keyboard.press(idx === '0' ? '1' : '2');
      await p.keyboard.press('Enter');

      await p.click('footer button[data-fn="openDataActionModal"][data-arg="export"]');
      await p.waitForSelector('#dataActionModal:not(.hidden)');
      const [download] = await Promise.all([
        p.waitForEvent('download'),
        p.click('#dataActionPrimaryBtn')
      ]);
      const outPath = path.join(tmpDir, `dev_${boxId}.json`);
      const suggested = download.suggestedFilename();
      assert.ok(suggested.includes('full_export') && /\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}/.test(suggested), `Export filename should include election title, timestamp, and full_export, got: ${suggested}`);
      await download.saveAs(outPath);
      exportPaths.push(outPath);
      await ctx.close();
    }

    // Step 2c: Coordinator enrolls both devices, rejects a tampered copy, then merges valid files, enters paper counts, and approves
    const coordCtx = await browser.newContext();
    const coordPage = await coordCtx.newPage();
    await coordPage.goto(url, { waitUntil: 'networkidle' });
    await coordPage.check('#consentTermsLicenseCheck');
    await coordPage.check('#consentPrivacyCookiesCheck');
    await coordPage.click('#acceptLegalConsentBtn');

    await coordPage.evaluate(() => {
      const raw = localStorage.getItem('farz_election_app_v3');
      const st = raw ? JSON.parse(raw) : {};
      st.settings = st.settings || {};
      st.settings.tallyStartTime = '09:00';
      localStorage.setItem('farz_election_app_v3', JSON.stringify(st));
    });
    await coordPage.reload({ waitUntil: 'networkidle' });
    await coordPage.click('[data-setup-step="boxes"]');
    await coordPage.setInputFiles('#importDeviceEnrollmentInput', enrollPaths);
    await coordPage.waitForFunction(() => document.getElementById('deviceRegistryCountBadge')?.textContent?.trim() === '2 جهاز');

    // Tamper copies of exportPaths[0] across ballot, statusOverrides, reconciliation, committee, and settings date -> all must be rejected
    const tamperCases = [
      ['ballot', (o) => { o.events[0].payload.candidateIds = ['c2']; }],
      ['statusOverrides', (o) => { o.statusOverrides = { c2: 'winner' }; }],
      ['reconciliation', (o) => { o.reconciliation = { box_1: { physicalCount: 99 } }; }],
      ['committee', (o) => { o.committeeMembers = [{ id: 'cm_x', name: 'مخترق', role: 'رئيس' }]; }],
      ['settingsDate', (o) => { o.settings.electionStartDate = '2099-01-01'; }]
    ];
    for (const [label, mutator] of tamperCases) {
      const tObj = JSON.parse(fs.readFileSync(exportPaths[0], 'utf8'));
      mutator(tObj);
      const tPath = path.join(tmpDir, `dev_box_1_tampered_${label}.json`);
      fs.writeFileSync(tPath, JSON.stringify(tObj));

      await coordPage.click('footer button[data-fn="openDataActionModal"][data-arg="merge"]');
      await coordPage.waitForSelector('#dataActionModal:not(.hidden)');
      await coordPage.setInputFiles('#dataDropzoneInput', [tPath, exportPaths[1]]);
      await coordPage.waitForSelector('#mergeBoxReceiptsWrap:not(.hidden)');
      await coordPage.click('#dataActionPrimaryBtn');
      await coordPage.waitForSelector('#confirmModal:not(.hidden)');
      // Confirm proceeding without receipts to reach package verification
      await coordPage.click('#confirmModalActionBtn');
      await coordPage.waitForSelector('#confirmModal:not(.hidden)');
      const errTitle = await coordPage.textContent('#confirmModalTitle');
      assert.ok(errTitle.includes('فشل دمج'), `Tampered file (${label}) must be rejected, got title: ${errTitle}`);
      await coordPage.click('#confirmModal button:has-text("إلغاء")');
      await coordPage.waitForSelector('#confirmModal.hidden', { state: 'hidden' });
    }

    // Wrong receipt checksum must block merge with no override
    await coordPage.click('footer button[data-fn="openDataActionModal"][data-arg="merge"]');
    await coordPage.waitForSelector('#dataActionModal:not(.hidden)');
    await coordPage.setInputFiles('#dataDropzoneInput', exportPaths);
    await coordPage.waitForSelector('#mergeBoxReceiptsWrap:not(.hidden)');
    await coordPage.fill('[data-receipt-checksum-box="box_1"]', 'BAD00000');
    await coordPage.fill('[data-receipt-checksum-box="box_2"]', 'BAD00000');
    await coordPage.click('#dataActionPrimaryBtn');
    await coordPage.waitForSelector('#confirmModal:not(.hidden)');
    const badReceiptTitle = await coordPage.textContent('#confirmModalTitle');
    assert.ok(badReceiptTitle.includes('فشل دمج'), `Wrong box receipt must block merge, got title: ${badReceiptTitle}`);
    await coordPage.click('#confirmModal button:has-text("إلغاء")');
    await coordPage.waitForSelector('#confirmModal.hidden', { state: 'hidden' });

    // Now merge the valid untampered exports with empty receipts -> warning modal -> confirm -> logs workflow event
    await coordPage.click('footer button[data-fn="openDataActionModal"][data-arg="merge"]');
    await coordPage.waitForSelector('#dataActionModal:not(.hidden)');
    await coordPage.setInputFiles('#dataDropzoneInput', exportPaths);
    await coordPage.waitForSelector('#mergeBoxReceiptsWrap:not(.hidden)');
    await coordPage.click('#dataActionPrimaryBtn');
    await coordPage.waitForSelector('#confirmModal:not(.hidden)');
    const warnTitle = await coordPage.textContent('#confirmModalTitle');
    assert.ok(warnTitle.includes('تنبيه'), `Missing receipts should show warning modal, got: ${warnTitle}`);
    await coordPage.click('#confirmModalActionBtn');
    await coordPage.waitForSelector('#mergeSourcesCard:not(.hidden)');
    const mergeBadge = await coordPage.textContent('#mergeSourcesBadge');
    assert.equal(mergeBadge.trim(), '2 جهاز', 'Coordinator should merge 2 enrolled device exports');

    // Coordinator must enter physical paper counts for both boxes before approval
    await coordPage.click('#approveResultsBtn');
    assert.equal(await coordPage.isVisible('#confirmModal'), false, 'Merged approval must be blocked before coordinator physical counts');
    await coordPage.fill('#recPhysical_box_1', '2');
    await coordPage.dispatchEvent('#recPhysical_box_1', 'change');
    await coordPage.fill('#recPhysical_box_2', '2');
    await coordPage.dispatchEvent('#recPhysical_box_2', 'change');
    await coordPage.click('#approveResultsBtn');
    await coordPage.waitForSelector('#confirmModal:not(.hidden)');
    await coordPage.click('#confirmModalActionBtn');
    await coordPage.waitForSelector('#resultApprovalStatusBox:not(.hidden)');
    await coordCtx.close();

    // 3. Verify production build has NO sample-data button, XSS candidate name renders as text, multi-box left sidebar, and IDB failure blocks ballots
    const hardenCtx = await browser.newContext();
    const hardenPage = await hardenCtx.newPage();
    await hardenPage.goto(url, { waitUntil: 'networkidle' });
    await hardenPage.check('#consentTermsLicenseCheck');
    await hardenPage.check('#consentPrivacyCookiesCheck');
    await hardenPage.click('#acceptLegalConsentBtn');
    assert.equal(await hardenPage.locator('#loadSampleDataBtn').count(), 0, 'Production build must not include sample-data button');

    // XSS candidate name test
    await hardenPage.click('[data-setup-step="candidates"]');
    await hardenPage.fill('#candidateNameInput', '<img src=x onerror=window.__xssFired=1>');
    await hardenPage.click('#stage-setup button[type="submit"]:has-text("+ إضافة")');
    const xssCheck = await hardenPage.evaluate(() => ({
      xssFired: !!window.__xssFired,
      imgCount: document.querySelectorAll('#candidatesListContainer img').length,
      text: document.getElementById('candidatesListContainer')?.textContent || ''
    }));
    assert.equal(xssCheck.xssFired, false, 'XSS payload must never execute');
    assert.equal(xssCheck.imgCount, 0, 'XSS payload must not render an img element');
    assert.ok(xssCheck.text.includes('<img src=x onerror=window.__xssFired=1>'), 'Candidate name must render as literal text');

    // Multi-box left sidebar check in Tally
    await hardenPage.click('[data-setup-step="boxes"]');
    await hardenPage.click('input[name="boxMode"][value="multiple"]');
    await hardenPage.click('#boxesCard button:has-text("إنشاء")');
    await hardenPage.setViewportSize({ width: 1280, height: 800 });
    await hardenPage.click('#nav-tally');
    await hardenPage.waitForSelector('#activeBoxBanner:not(.hidden)');
    const multiBoxPos = await hardenPage.evaluate(() => {
      const mainRect = document.querySelector('#stage-tally .lg\\:col-span-8').getBoundingClientRect();
      const bannerRect = document.getElementById('activeBoxBanner').getBoundingClientRect();
      return { mainRect, bannerRect };
    });
    assert.ok(multiBoxPos.bannerRect.right <= multiBoxPos.mainRect.left, `Active box banner should be in left column (banner.right=${multiBoxPos.bannerRect.right}, main.left=${multiBoxPos.mainRect.left})`);

    // Simulate IndexedDB write failure and verify ballots are blocked
    await hardenPage.evaluate(() => window.__FARZ_SIMULATE_IDB_FAIL__(true));
    await hardenPage.keyboard.press('0');
    await hardenPage.waitForSelector('#storageBlockedBanner:not(.hidden)');
    const blockedCount = await hardenPage.textContent('#statTotalBallots');
    await hardenPage.keyboard.press('0');
    const afterBlockedCount = await hardenPage.textContent('#statTotalBallots');
    assert.equal(afterBlockedCount, blockedCount, 'Ballots must be blocked after IndexedDB failure');
    await hardenCtx.close();

    // 4. Verify Decline button on legal consent modal redirects to https://fakhr.me
    const declineCtx = await browser.newContext();
    const declinePage = await declineCtx.newPage();
    let redirectedUrl = '';
    await declinePage.route('https://fakhr.me/**', async (route) => {
      redirectedUrl = route.request().url();
      await route.fulfill({ status: 200, contentType: 'text/html', body: '<html><body>fakhr.me</body></html>' });
    });
    await declinePage.goto(url, { waitUntil: 'networkidle' });
    await declinePage.waitForSelector('#declineLegalConsentBtn');
    await Promise.all([
      declinePage.waitForURL('https://fakhr.me/**'),
      declinePage.click('#declineLegalConsentBtn')
    ]);
    assert.ok(redirectedUrl.startsWith('https://fakhr.me'), `Expected redirect to https://fakhr.me, got ${redirectedUrl}`);
    await declineCtx.close();

    // 5. Confidentiality & Retention (C2 Encrypted Export, C3 PIN App Lock + Auto-Lock, C4 Reset clears IDB)
    const confCtx = await browser.newContext({ acceptDownloads: true });
    const confPage = await confCtx.newPage();
    await confPage.clock.install();
    await confPage.goto(url, { waitUntil: 'networkidle' });
    await confPage.waitForSelector('#legalConsentModal:not(.hidden)');
    await confPage.check('#consentTermsLicenseCheck');
    await confPage.check('#consentPrivacyCookiesCheck');
    await confPage.click('#acceptLegalConsentBtn');
    await confPage.waitForSelector('#legalConsentModal.hidden', { state: 'hidden' });
    await confPage.click('[data-setup-step="candidates"]');
    await confPage.fill('#candidateNameInput', 'المرشح السري للاختبار');
    await confPage.click('#stage-setup button[type="submit"]:has-text("+ إضافة")');
    await confPage.click('#nav-tally');
    await confPage.keyboard.press('1');
    await confPage.keyboard.press('Enter');

    // C2: Export encrypted JSON with 12+ char passphrase
    await confPage.click('footer button[data-fn="openDataActionModal"][data-arg="export"]');
    await confPage.waitForSelector('#dataActionModal:not(.hidden)');
    await confPage.check('#exportEncryptedCheckbox');
    await confPage.fill('#exportPassphraseInput', 'ConfidentialityTestPass2026!');
    await confPage.fill('#exportPassphraseConfirmInput', 'ConfidentialityTestPass2026!');
    const [encDl] = await Promise.all([
      confPage.waitForEvent('download'),
      confPage.click('#dataActionPrimaryBtn')
    ]);
    const encPath = path.join(tmpDir, encDl.suggestedFilename());
    await encDl.saveAs(encPath);
    const encRaw = fs.readFileSync(encPath, 'utf8');
    const encJson = JSON.parse(encRaw);
    assert.equal(encJson.format, 'farz-encrypted-export');
    assert.equal(encJson.version, 1);
    assert.equal(encRaw.includes('المرشح السري للاختبار'), false, 'Encrypted export must not expose candidate name in plaintext');

    // C3: Enable PIN lock (6 digits, 1 min idle), verify PIN not stored in plaintext in IDB/localStorage, test auto-lock & unlock
    await confPage.click('#nav-setup');
    await confPage.click('[data-setup-step="rules"]');
    await confPage.waitForSelector('#votingRulesCard:not(.hidden)');
    await confPage.check('#appLockToggleCheckbox');
    await confPage.fill('#appLockPinInput', '135790');
    await confPage.fill('#appLockPinConfirmInput', '135790');
    await confPage.fill('#appLockIdleMinutesInput', '1');
    await confPage.click('button[data-fn="saveAppLockSettings"]');
    await confPage.waitForFunction(() => document.getElementById('appLockStatusBadge')?.textContent?.trim().startsWith('مفعّل'));

    const lockStorageCheck = await confPage.evaluate(async () => {
      const lsStr = JSON.stringify(localStorage);
      const db = await new Promise((resolve, reject) => {
        const r = indexedDB.open('farz_app_db_v1', 1);
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
      });
      const allSettings = await new Promise((resolve) => {
        const tx = db.transaction('settings', 'readonly');
        const g = tx.objectStore('settings').getAll();
        g.onsuccess = () => resolve(g.result || []);
      });
      db.close();
      const rec = allSettings.find((r) => r && r.id === 'app_lock') || null;
      return { lsHasPin: lsStr.includes('135790'), idbHasPin: JSON.stringify(allSettings).includes('135790'), hasHash: !!rec?.hashB64 };
    });
    assert.equal(lockStorageCheck.lsHasPin, false, 'PIN must never be stored in localStorage');
    assert.equal(lockStorageCheck.idbHasPin, false, 'PIN must never be stored in plaintext in IndexedDB');
    assert.equal(lockStorageCheck.hasHash, true, 'PBKDF2 PIN hash must be stored in IndexedDB');

    // Trigger auto-lock after 1 minute idle
    await confPage.clock.fastForward(61000);
    await confPage.waitForSelector('#appLockOverlay:not(.hidden)');
    // Wrong PIN stays locked
    await confPage.fill('#appLockUnlockInput', '000000');
    await confPage.click('#appLockUnlockBtn');
    await confPage.waitForSelector('#appLockUnlockError:not(.hidden)');
    assert.equal(await confPage.isVisible('#appLockOverlay'), true);
    // Correct PIN unlocks
    await confPage.fill('#appLockUnlockInput', '135790');
    await confPage.click('#appLockUnlockBtn');
    await confPage.waitForSelector('#appLockOverlay.hidden', { state: 'hidden' });

    // C4: Double-confirm Reset clears IndexedDB event store
    await confPage.click('footer button[data-fn="confirmResetAll"]');
    await confPage.waitForSelector('#confirmModal:not(.hidden)');
    await confPage.click('#confirmModalActionBtn');
    await confPage.waitForSelector('#resetWordConfirmModal:not(.hidden)');
    await confPage.fill('#resetConfirmWordInput', 'تأكيد');
    await confPage.click('#resetWordConfirmModal button[data-fn="executeResetAll"]');
    await confPage.waitForSelector('#resetWordConfirmModal.hidden', { state: 'hidden' });
    await confPage.waitForFunction(async () => {
      const db = await new Promise((resolve, reject) => {
        const r = indexedDB.open('farz_app_db_v1', 1);
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
      });
      const cnt = await new Promise((resolve) => {
        const tx = db.transaction('events', 'readonly');
        const c = tx.objectStore('events').count();
        c.onsuccess = () => resolve(c.result);
      });
      db.close();
      return cnt === 0;
    });
    const idbEventCountAfterReset = 0;
    assert.equal(idbEventCountAfterReset, 0, 'Reset must clear IndexedDB events store');

    // Restore encrypted export with wrong passphrase (fails) then right passphrase (succeeds)
    await confPage.click('footer button[data-fn="openDataActionModal"][data-arg="restore"]');
    await confPage.waitForSelector('#dataActionModal:not(.hidden)');
    await confPage.setInputFiles('#dataDropzoneInput', encPath);
    await confPage.click('#dataActionPrimaryBtn');
    await confPage.waitForSelector('#decryptExportModal:not(.hidden)');
    await confPage.fill('#decryptExportPassphraseInput', 'WrongPassphrase2026!');
    await confPage.click('#decryptExportModal button[type="submit"]');
    await confPage.waitForFunction(() => document.getElementById('toastContainer')?.textContent?.includes('كلمة المرور غير صحيحة'));
    await confPage.fill('#decryptExportPassphraseInput', 'ConfidentialityTestPass2026!');
    await confPage.click('#decryptExportModal button[type="submit"]');
    await confPage.waitForSelector('#confirmModal:not(.hidden)');
    await confPage.click('#confirmModalActionBtn');
    await confPage.waitForFunction(() => document.getElementById('navTallyCount')?.textContent?.trim() === '1');
    await confCtx.close();

    // Test /checking/ (استعلام) flow + Admin PIN + parent assignment + Inquiry + axe-core
    const chkCtx = await browser.newContext();
    const chkPage = await chkCtx.newPage();
    chkPage.on('pageerror', (err) => { throw new Error(`/checking pageerror: ${err.message}`); });
    await chkPage.goto(`${url.replace(/\/$/, '')}/checking/`, { waitUntil: 'networkidle' });
    await chkPage.waitForSelector('#legalConsentModal:not(.hidden)');
    await chkPage.check('#consentTermsLicenseCheck');
    await chkPage.check('#consentPrivacyCookiesCheck');
    await chkPage.click('#acceptLegalConsentBtn');
    await chkPage.waitForSelector('#legalConsentModal', { state: 'hidden' });
    await runAxe(chkPage, 'checking-home');

    // Open Admin and create PIN
    await chkPage.click('#chkNavAdmin');
    await chkPage.waitForSelector('#adminPinConfirmWrap:not(.hidden)');
    await chkPage.fill('#adminPinInput', '1234');
    await chkPage.fill('#adminPinConfirmInput', '1234');
    await chkPage.click('#adminPinGateCard button[data-fn="submitAdminPin"]');
    await chkPage.waitForSelector('#adminWorkspace:not(.hidden)');

    // Load demo data from Home and verify Inquiry requires search, shows primary member for dependent
    await chkPage.click('#chkNavHome');
    await chkPage.click('#chkDemoBtn');
    await chkPage.waitForSelector('#chk-stage-inquiry:not(.hidden)');
    const emptyPrompt = await chkPage.textContent('#inqResultsContainer');
    assert.ok(emptyPrompt.includes('أدخل الاسم بالكامل'), 'Inquiry must not list all voters until search query is entered');
    await chkPage.fill('#inqSearchInput', 'منى');
    const inqHtml = await chkPage.innerHTML('#inqResultsContainer');
    assert.ok(inqHtml.includes('منى أحمد الشناوي') && inqHtml.includes('أحمد محمود الشناوي'), 'Dependent inquiry card must display primary member');
    await runAxe(chkPage, 'checking-inquiry');

    // Open Station Management and verify fingerprint
    await chkPage.click('#chkNavStation');
    await chkPage.waitForSelector('#chk-stage-station:not(.hidden)');
    const fpText = await chkPage.textContent('#chkStationFingerprint');
    assert.ok(fpText && fpText.trim().length >= 16, 'Device fingerprint must be rendered in Station Management');
    await chkCtx.close();

    assert.equal(externalRequests.length, 0, `Expected 0 external network requests, got: ${externalRequests.join(', ')}`);
    console.log('ALL E2E & AXE-CORE CHECKS PASSED!');
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
