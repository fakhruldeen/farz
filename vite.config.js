import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

function swPrecachePlugin() {
  return {
    name: 'farz-sw-precache',
    closeBundle() {
      const rootDir = path.resolve('.');
      const distDir = path.resolve('dist');
      if (!fs.existsSync(distDir)) return;

      // Copy static PWA & SEO files to dist
      for (const file of ['manifest.json', 'icon-192.png', 'icon-512.png', 'fakhr-sm.jpg', 'robots.txt', 'sitemap.xml']) {
        const src = path.join(rootDir, file);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, path.join(distDir, file));
        }
      }

      // Collect all files in dist for precaching
      const assets = ['./'];
      const hash = crypto.createHash('sha256');

      function walk(dir) {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            walk(full);
          } else if (entry.name !== 'sw.js') {
            const rel = './' + path.relative(distDir, full).replace(/\\/g, '/');
            assets.push(rel);
            hash.update(rel);
            hash.update(fs.readFileSync(full));
          }
        }
      }
      walk(distDir);

      const buildDigest = hash.digest('hex').slice(0, 12);
      const swTemplate = fs.readFileSync(path.join(rootDir, 'src', 'sw.template.js'), 'utf8');
      const swBuilt = swTemplate
        .replace(/const CACHE_NAME = ['"][^'"]+['"];/, `const CACHE_NAME = 'farz-pwa-v6-${buildDigest}';`)
        .replace(/const CORE_ASSETS = \[[\s\S]*?\];/, `const CORE_ASSETS = ${JSON.stringify(assets, null, 2)};`);

      fs.writeFileSync(path.join(distDir, 'sw.js'), swBuilt, 'utf8');

      // Inject build hash as appVersion meta tag in all built HTML entrypoints
      for (const htmlRel of ['index.html', 'checking/index.html']) {
        const distHtmlPath = path.join(distDir, htmlRel);
        if (fs.existsSync(distHtmlPath)) {
          let html = fs.readFileSync(distHtmlPath, 'utf8');
          html = html.replaceAll('__FARZ_APP_VERSION__', buildDigest);
          fs.writeFileSync(distHtmlPath, html, 'utf8');
        }
      }
    }
  };
}

export default defineConfig({
  root: 'src',
  base: './',
  plugins: [swPrecachePlugin()],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: path.resolve('src/index.html'),
        checking: path.resolve('src/checking/index.html')
      }
    }
  },
  test: {
    root: path.resolve('.')
  }
});
