# DAWN V2 — cumulative recovery ledger
Baseline 92110d2137e7797f11a34c9d09a3eb251ccad761: 25 historical files; 62 URLs, 33 HTTP 200, 21 JS, 6 CSS, 27 map 404, 96 edges. V1 run 50001711919: 2/2 unit, build PASS, 4/4 browser PASS; artifacts 17091018143 and 17090658338. Earlier run 50001447083 artifacts 17091576526 and 17092150226 retained.

V2 adds a separate Next.js App Router lab, static AST/CSS/HTML/Flight metadata extraction and synthetic fixtures. Production code is not copied. Module factory hashes and offsets, candidate dependencies and Flight import IDs are evidence, not reconstructed source. Numeric module recognition is intentionally conservative. No runtime invocation of fetched code. Stop on first HTTP 403/429; no credentials, redirects, or raw production bytes uploaded. Production exact version, complete module graph, Flight route tree, original UI, asset bytes, motion and visual parity remain HOLD until actual evidence. New CI results pending.

## Mapping
Observed routes /, /download, /privacy -> next-lab/app/page.jsx, download/page.jsx, privacy/page.jsx. Shared shell -> components/SiteShell.jsx; modal -> DownloadDialog.jsx; hero and placeholder -> Hero.jsx and PhonePreview.jsx. All are independently authored, not recovered original module factories. No unverified API or environment contract implemented. Root Vite files retained byte-for-byte.
