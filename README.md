# DAWN recovery workspace

Independent recovery laboratory for the public landing pages of https://dawn.xyz/. Source-level parity is not established. Do not deploy as an official financial service. No login, wallet, payment or personal-data collection is implemented.

See `RECOVERY_V1.md` for evidence and limitations. Run `npm install`, `npm run dev`, `npm run build`, `npm test`. Run `python3 tools/discover.py` for bounded public production metadata discovery.

Production discovery subsequently identified Next.js/Turbopack rather than Vite. The current Vite app is a standalone compatibility scaffold only. See the CI follow-up and evidence/v1/discovery.json.
