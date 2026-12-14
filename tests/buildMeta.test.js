import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('build identifier (farz-app-version)', () => {
  it('embeds a 12-char hex build hash in dist/index.html matching dist/sw.js CACHE_NAME', () => {
    const htmlPath = path.resolve('dist/index.html');
    const swPath = path.resolve('dist/sw.js');
    expect(fs.existsSync(htmlPath)).toBe(true);
    expect(fs.existsSync(swPath)).toBe(true);

    const html = fs.readFileSync(htmlPath, 'utf8');
    const sw = fs.readFileSync(swPath, 'utf8');

    const metaMatch = html.match(/<meta\s+name="farz-app-version"\s+content="([0-9a-f]{12})">/);
    expect(metaMatch).not.toBeNull();
    const versionHash = metaMatch[1];
    expect(html).not.toContain('__FARZ_APP_VERSION__');
    expect(sw).toContain(`farz-pwa-v6-${versionHash}`);
  });
});
