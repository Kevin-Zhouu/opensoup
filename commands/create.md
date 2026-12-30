---
description: Create a real computational, float64-verified interactive OpenSoup HTML notebook for any topic
argument-hint: <topic or concept>
---

Use the `opensoup` skill to build a standalone interactive OpenSoup HTML notebook for: $ARGUMENTS

Follow the one-shot workflow in `skills/opensoup/SKILL.md`:
1. Select the isomorphic visual type (`plot`, `matrix`, `flow`, `math`, `canvas`, or `compute`) and read its matching reference under `skills/opensoup/references/`.
2. Write `.opensoup/<slug>.json` with live interactive `params`, float64 `derived` or tensor computation, 4 to 8 animated `steps`, 2 to 3 counterfactual `scenarios`, and `invariants` whenever state mutates.
3. Verify strictly and inspect valid anchors with `node "<skill-dir>/bin/opensoup.mjs" check .opensoup/<slug>.json --strict --inspect` until exit `0`.
4. Write paired study notes in `.opensoup/<slug>.md` (200 to 340 words, zero em dashes, exact `frame:` and `focus:` IDs).
5. Compile and open the portable offline HTML notebook with `node "<skill-dir>/bin/opensoup.mjs" build .opensoup/<slug>.json --note .opensoup/<slug>.md -o <slug>.html --open`.
