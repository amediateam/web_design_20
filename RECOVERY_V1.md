# DAWN V1 — evidence ledger (2026-12-17)
Status: HOLD source recovery; independent scaffold, not original code.
## Observed
- https://dawn.xyz/ : public rendered content includes hero, app-download buttons, QR prompt, phone illustration and a second account/identity section.
- https://dawn.xyz/download : two app store links; URLs recorded in src/config/production.mjs.
- https://dawn.xyz/privacy : legal page, shared download UI. Original legal text not copied.
- https://dawn.xyz/assets/phone/iphone-16-pro-natural-titanium.webp : observed image URL, not imported.
## Retrieval
Web text extraction available; it does not expose raw HTML or JS. Local curl failed DNS resolution. robots.txt, sitemap.xml, .vite/manifest.json, manifest.json were not accessible via web extraction; actual HTTP status unknown. No source map or bundle retrieved at initial discovery. React/Vite is a user-provided hypothesis, not verified.
## Evidence mapping
| Visible behavior | New implementation | Confidence |
|---|---|---|
| / | pages/Home.jsx | route observed, source inferred |
| /download | pages/Download.jsx | route and outbound links observed |
| /privacy | pages/Privacy.jsx | route observed, content link placeholder |
| shared CTA | components/layout/SiteLayout.jsx | UI observed, structure inferred |
| QR download | components/download/DownloadDialog.jsx | UI observed, lifecycle inferred |
| phone image | components/home/PhonePreview.jsx | asset URL observed, placeholder |
| routing / lazy imports | app/App.jsx | new implementation, production router unknown |
| hook | hooks/useDialog.js | new implementation |
| style | styles/global.css | illustrative, not production recovered |
## Gates
HOLD: production bundle module map, source maps, exact dependencies, styles, motion, assets, APIs, env variables, production parity. No original business logic reconstructed. No backend, wallet, payment or identity collection. No public deployment. No original source or asset bytes committed. Require authorized production archive before importing original code, and permission before publishing it in this public repo.
## Discovery
tools/discover.py runs bounded same-origin public GET requests and records metadata only; no auth, no query tokens, no cross-origin redirect, no retries after 403/429, no raw bundles in artifacts. It checks linked scripts, modulepreload, CSS, manifest, source map header/comment and adjacent .map candidate. Heuristic dependency references are not a proven AST graph. CI smoke verifies only the new scaffold, never parity.

## CI follow-up: verified production facts
Run 50001447083, discovery job 154128488062, metadata artifact 17091576526. See evidence/v1/discovery.json (recorded metadata, not raw source).
- 62 requests: 33 HTTP 200, 29 HTTP 404; 21 JS + 6 CSS successfully fetched and hashed; 27 adjacent .map candidates all HTTP 404. 96 edges (including repeated HTML references). No restrictions encountered, queue exhausted within scope.
- robots.txt and sitemap.xml both HTTP 200. Vite and web manifests both HTTP 404.
- Framework correction: production paths are /_next/static/chunks/ and include turbopack-2u1d16houkiyo.js, strong direct evidence of Next.js/Turbopack, NOT a Vite production build. Existing Vite scaffold is an independent compatibility lab, not production architecture. Exact Next version and module-level IDs remain HOLD. No production bytes persisted.
- Route chunk counts (unique JS/CSS HTML references): home 24, download 17, privacy 16. Shared dependencies vs page-specific candidates are captured in JSON; these are chunk associations, not module identity or execution traces.
- Scaffold job 154128488576: npm install PASS, node tests 2/2 PASS, Vite build PASS (3 page chunks); browser tests SKIPPED because Playwright 1.56.1 did not support ubuntu26.04-x64. Artifact 17092150226 contains build and generated lockfile, not a tracked lockfile. Workflow pinned to ubuntu-24.04 for subsequent checks. No parity claim.
