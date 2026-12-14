import fs from 'node:fs';
import path from 'node:path';

/**
 * Checks that all user-facing visible text in the new Offices/Lists/Quotas/Ties
 * UI sections (src/index.html) and Arabic label maps (src/core/officesLists.js)
 * contains no Latin letters ([A-Za-z]).
 */
const html = fs.readFileSync(path.resolve('src/index.html'), 'utf8');
const startMarker = '<!-- بطاقة 4: المناصب والقوائم والكوتا (صفحة مستقلة قبل المرشحين) -->';
const endMarker = '<form data-ev="submit" data-fn="handleAddCandidate"';
const sIdx = html.indexOf(startMarker);
const eIdx = html.indexOf(endMarker);
if (sIdx === -1 || eIdx === -1 || eIdx <= sIdx) {
  console.error('Could not locate Offices/Lists UI block in src/index.html');
  process.exit(1);
}

const block = html.slice(sIdx, eIdx);
// Strip HTML tags and inspect visible text + aria-label / placeholder attributes
const visibleTexts = [];
const textOnly = block.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
if (textOnly) visibleTexts.push(textOnly);
for (const m of block.matchAll(/(?:aria-label|placeholder)="([^"]*)"/g)) {
  if (m[1]) visibleTexts.push(m[1]);
}

const latinRe = /[A-Za-z]/;
const violations = [];
for (const t of visibleTexts) {
  if (latinRe.test(t)) {
    violations.push(`UI text contains Latin letters: "${t}"`);
  }
}

// Also verify PR_METHOD_LABELS_AR and VOTE_METHOD_LABELS_AR in src/core/officesLists.js
const coreSrc = fs.readFileSync(path.resolve('src/core/officesLists.js'), 'utf8');
for (const mapName of ['PR_METHOD_LABELS_AR', 'VOTE_METHOD_LABELS_AR']) {
  const m = coreSrc.match(new RegExp(`export const ${mapName} = \\{([\\s\\S]*?)\\};`));
  if (!m) {
    violations.push(`Missing ${mapName} in src/core/officesLists.js`);
    continue;
  }
  for (const valMatch of m[1].matchAll(/:\s*'([^']*)'/g)) {
    if (latinRe.test(valMatch[1])) {
      violations.push(`${mapName} label contains Latin letters: "${valMatch[1]}"`);
    }
  }
}

if (violations.length > 0) {
  console.error('Arabic-only UI check failed:\n' + violations.join('\n'));
  process.exit(1);
}

console.log(`Arabic-only UI check passed (${visibleTexts.length} UI text segments verified, 0 Latin violations).`);
