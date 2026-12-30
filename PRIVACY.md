# Privacy Policy

OpenSoup is an open-source project published by OpenSoup Contributors. This policy covers the OpenSoup coding agent skill, multi-host plugins (Claude Code, Codex, Cursor, Copilot, Factory Droid, Qoder, Gemini CLI), and standalone offline `.html` notebooks exported by the bundled `opensoup` compiler.

Effective 2026-12-31.

## Zero Telemetry, Zero Servers

The OpenSoup skill (`skills/opensoup/`) consists of plain Markdown instructions, a local bundled Node.js compiler (`bin/opensoup.mjs`), and a local offline HTML viewer template (`assets/viewer.html.gz`). It contains:
- No remote server calls
- No analytics, tracking beacons, or telemetry
- No accounts, sign-ins, or API keys

OpenSoup Contributors collect zero personal data from your use of the skill or exported `.html` files.

## How Your Data Is Processed

- **Inside Your Coding Agent:** Prompts, specs, codebases, and diagrams you share with your coding agent are processed strictly under your agent provider's privacy policy (for example Anthropic, OpenAI, GitHub, Google, or Cursor). OpenSoup does not transmit your files outside your machine.
- **100% Offline Exported `.html` Files:** Every notebook built by `opensoup build` or `opensoup export` bundles all required CSS, JavaScript, KaTeX math styles, and WOFF2 fonts directly inside the single `.html` file. Opening an exported notebook makes zero external network requests (no external font fetches, no CDN scripts, no telemetry). The top bar includes a plain link to `https://opensoup.app` that only opens if a reader clicks it.

## Retention and Controls

- Generated specs (`.opensoup/*.json`), notes (`.opensoup/*.md`), and exported notebooks (`*.html`) remain ordinary local files on your machine until you delete them.
- Uninstall the skill or plugin at any time via your agent's plugin manager or by deleting the skill folder.

## Contact

Questions can be opened on [GitHub Issues](https://github.com/Kevin-Zhouu/opensoup/issues). Report security vulnerabilities privately following [SECURITY.md](SECURITY.md).
