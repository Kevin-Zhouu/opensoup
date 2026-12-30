---
description: Run OpenSoup's deterministic float64, layout overlap, Mute-Test, and note-binding strict check
argument-hint: <spec.json> [--note <note.md>]
---

Run the strict deterministic compiler gate on: $ARGUMENTS

```bash
node "<skill-dir>/bin/opensoup.mjs" check <spec.json> --strict --inspect
```

Include `--note <note.md>` if a sibling Markdown note exists. Report exit status, quality score, overlaps, valid `focus:<id>` targets, and exact remediation hints for any error or taste defect.
