---
description: Compile and export an existing OpenSoup spec + note pair into a portable offline interactive HTML file
argument-hint: <spec.json> [out.html]
---

Run OpenSoup's strict one-shot HTML build on: $ARGUMENTS

```bash
node "<skill-dir>/bin/opensoup.mjs" build <spec.json> -o <out.html> --open
```

If exit code is `1` (hard errors) or `2` (`--strict` taste/layout defects), report the exact diagnostics, fix them if the user asked to repair, and re-run until exit `0`.
