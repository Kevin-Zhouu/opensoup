---
description: Turn the current codebase or specified directory into an interactive OpenSoup HTML architecture walkthrough
argument-hint: [path or focus area]
---

Use the `opensoup` skill and read `skills/opensoup/references/upgrade-mermaid-and-codebase.md` to build a grounded interactive HTML walkthrough of this repository (focus: $ARGUMENTS).

1. Inspect real workspace files first so every node, edge, and failure mode corresponds to real modules and code paths (zero fabricated symbols).
2. Structure at most 2 frames: Frame 1 (`overview`) for the end-to-end architecture flow and Frame 2 (`mechanism`) drilling into the core algorithm or bottleneck with interactive parameters and a failure scenario.
3. Validate with `node "<skill-dir>/bin/opensoup.mjs" check .opensoup/<slug>.json --strict --inspect` until exit `0`.
4. Write linked notes referencing exact workspace files and valid `focus:` anchors, then compile one portable `.html` file via `opensoup build --open`.
