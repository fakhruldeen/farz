import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { appendEvent, verifyEventChain } from '../src/core/eventLog.js';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const TARGET_EVENTS = 50000;
const BUDGET_MS = 60000;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

function findChromium() {
  const candidates = [
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/snap/bin/chromium'
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  const cacheDir = path.join(process.env.HOME || '', '.cache/ms-playwright');
  if (fs.existsSync(cacheDir)) {
    const dirs = fs.readdirSync(cacheDir).filter((d) => d.startsWith('chromium-')).sort().reverse();
    for (const d of dirs) {
      for (const sub of ['chrome-linux/chrome', 'chrome-linux64/chrome']) {
        const full = path.join(cacheDir, d, sub);
        if (fs.existsSync(full)) return full;
      }
    }
  }
  return undefined;
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      let filePath = path.join(DIST_DIR, rel);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(DIST_DIR, 'index.html');
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, url: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

async function main() {
  assert.ok(fs.existsSync(DIST_DIR), 'dist/ missing — run npm run build first');
  const { server, url } = await startStaticServer();
  const executablePath = findChromium();
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    headless: true,
    env: { ...process.env, LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8' },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const tStart = Date.now();
  try {
    // 1. Generate 50,000 hash-chained events in Node
    const tGen0 = Date.now();
    const events = [];
    for (let i = 1; i <= TARGET_EVENTS; i++) {
      await appendEvent(events, {
        deviceId: 'scale_dev_1',
        boxId: 'box_1',
        type: 'BALLOT_ADD',
        payload: { ballotId: `bal_${i}`, ballotType: 'valid', candidateIds: ['c1'] },
        ts: '2026-12-15T12:00:00.000Z'
      });
    }
    const genMs = Date.now() - tGen0;

    // 2. Open app in Chromium and write 50,000 events to IndexedDB
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    page.setDefaultTimeout(BUDGET_MS);
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForSelector('#legalConsentModal:not(.hidden)');
    await page.check('#consentTermsLicenseCheck');
    await page.check('#consentPrivacyCookiesCheck');
    await page.click('#acceptLegalConsentBtn');
    await page.waitForSelector('#legalConsentModal.hidden', { state: 'hidden' });

    const tWrite0 = Date.now();
    await page.evaluate(async (evs) => {
      const db = await new Promise((resolve, reject) => {
        const req = indexedDB.open('farz_app_db_v1', 1);
        req.onupgradeneeded = () => {
          const d = req.result;
          if (!d.objectStoreNames.contains('events')) d.createObjectStore('events', { keyPath: 'seq' });
          if (!d.objectStoreNames.contains('snapshots')) d.createObjectStore('snapshots', { keyPath: 'id' });
          if (!d.objectStoreNames.contains('settings')) d.createObjectStore('settings', { keyPath: 'id' });
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      const tx = db.transaction(['events', 'snapshots'], 'readwrite');
      const evStore = tx.objectStore('events');
      evStore.clear();
      for (const ev of evs) evStore.put(ev);
      await new Promise((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    }, events);
    const writeMs = Date.now() - tWrite0;

    // 3. Reload the page and read all 50,000 events back from IndexedDB
    const tReload0 = Date.now();
    await page.reload({ waitUntil: 'networkidle' });
    const readEvents = await page.evaluate(async () => {
      const db = await new Promise((resolve, reject) => {
        const req = indexedDB.open('farz_app_db_v1', 1);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      const all = await new Promise((resolve, reject) => {
        const tx = db.transaction('events', 'readonly');
        const g = tx.objectStore('events').getAll();
        g.onsuccess = () => resolve(g.result || []);
        g.onerror = () => reject(g.error);
      });
      db.close();
      return all.sort((a, b) => (a.seq || 0) - (b.seq || 0));
    });
    const reloadAndReadMs = Date.now() - tReload0;

    assert.equal(readEvents.length, TARGET_EVENTS, `Expected ${TARGET_EVENTS} events after reload, got ${readEvents.length}`);

    // 4. Verify entire 50,000-event hash chain
    const tVerify0 = Date.now();
    const chainCheck = await verifyEventChain(readEvents);
    const verifyMs = Date.now() - tVerify0;
    assert.equal(chainCheck.valid, true, `Chain verification failed: ${chainCheck.error}`);

    const totalMs = Date.now() - tStart;
    console.log(
      `SCALE_TEST_50K_PASSED | events=${readEvents.length} | genMs=${genMs} | idbWriteMs=${writeMs} | reloadAndReadMs=${reloadAndReadMs} | verifyChainMs=${verifyMs} | totalMs=${totalMs}`
    );
    await ctx.close();
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
