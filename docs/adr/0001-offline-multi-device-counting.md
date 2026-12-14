# ADR 0001: Offline Multi-Device Counting & Bundling Architecture

## Context
Farz (فرز) is used by election and committee members in environments with **no internet connectivity** during counting. Previously, `index.html` loaded Tailwind CSS from `cdn.tailwindcss.com`, Cairo fonts from `fonts.googleapis.com`, and logo/avatar images from remote domains, while `sw.js` only precached 5 files. Multi-device counting was unsupported because `importBackupJson()` overwrote the entire `localStorage` state.

## Options Considered
1. **Keep single-file inline HTML/CSS/JS with manually copied Tailwind CSS**:
   - Pros: No build step.
   - Cons: Fragile CSS snapshot (116 used classes were missing from `#farz-core-styles`), no local `woff2` font bundling, hard to maintain and test `5,900+` lines in one file.
2. **Adopt a build-time Vite + Tailwind v4 + `@fontsource/cairo` pipeline with zero runtime dependencies**:
   - Pros: Compiles all used Tailwind utilities, bundles Cairo `woff2` fonts locally, generates an exact `dist/sw.js` precache manifest with content-hashed cache name, and allows extracting pure ES modules (`src/core/*`) for Vitest unit/golden testing.
   - Cons: Requires `npm run build` to produce `dist/`.

## Decision
We adopted **Option 2** (build-time Vite + Tailwind v4 + `@fontsource/cairo`, zero new runtime dependencies). We also assigned each device a persistent `deviceId` via `crypto.randomUUID()` and prefixed generated entity IDs with `deviceId` so exports from independent offline devices never collide.

## Consequences
- Zero runtime network requests after the first load (verified by Playwright offline reload and request interception).
- Pure counting and merge logic in `src/core/` is directly unit-tested with Vitest while preserving existing UI behavior and Arabic RTL wording.
- `dist/` is the deployable static bundle for HTTPS hosting or local serving.
