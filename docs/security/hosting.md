# Hosting & HTTP Security Headers Guide

Because Farz is a static Progressive Web Application (PWA), some security headers **cannot** be enforced via `<meta http-equiv="Content-Security-Policy">` (notably `frame-ancestors`, `Strict-Transport-Security`, and `X-Content-Type-Options`) and **must** be configured on the web server or CDN hosting `index.html`.

> **Important:** The `<meta>` CSP tag inside `index.html` (`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; ...`) does **not** enforce `frame-ancestors`. Always configure the headers below at the HTTP response layer.

## Recommended HTTP Response Headers

```http
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none';
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: geolocation=(), microphone=(), camera=(), payment=()
```

## Notes
- `style-src 'self' 'unsafe-inline'` is retained only for runtime `CSSOM` / progress-bar width updates and Tailwind utility inline print styles; `script-src 'self'` has **zero** `'unsafe-inline'`.
- Serve over HTTPS so `Service Worker`, `WebCrypto`, and `navigator.storage.persist()` operate reliably.
