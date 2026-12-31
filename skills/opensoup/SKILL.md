---
name: opensoup
description: Compile real computational, float64-executed interactive HTML notebooks (pan-and-zoom animated canvas + live sliders + counterfactual failure scenarios + linked KaTeX Markdown notes) in one shot with zero npm install and zero API keys. Use whenever the user asks for an interactive visual explanation, math/calculus/linear algebra animation, ML/attention/backprop explorer, algorithm/DP trace, distributed system or protocol simulation, codebase architecture walkthrough, Jupyter (.ipynb) conversion, paper breakdown, or upgrading a static Mermaid/draw.io diagram into an interactive HTML explainer.
compatibility: Node.js >= 20 (self-contained runtime bundled in bin/opensoup.mjs; zero npm install, zero API keys)
metadata:
  author: opensoup
  version: "0.4.0"
---

# OpenSoup: Real Computational Notebooks in One Shot

Author **Bret Victor / 3Blue1Brown / Distill.pub-grade** Explorable Explanations as standalone offline `.html` files. You write compact declarative JSON (structure, equations, state transitions, parameters, failure scenarios); OpenSoup's deterministic compiler executes every number in float64, checks invariants, verifies zero overlaps and zero dead sliders, computes layouts, and compiles one portable interactive `.html` file that runs offline in any browser.

## 1. Zero-Config CLI Resolution
Resolve `OPENSOUP_CMD` once using the bundled Node >= 20 executable beside this `SKILL.md` (never run `npm install` or ask for API keys):
```bash
OPENSOUP_CMD="node \"<skill-dir>/bin/opensoup.mjs\""
# Fallback if installed globally or inside a repo checkout: command -v opensoup >/dev/null && OPENSOUP_CMD="opensoup"
```

## 2. Visual Type Router (Load Only What You Need)
Pick the visual primitive **isomorphic** to the concept's invariant, then read **only** its matching reference file before writing JSON:

| Concept / User Request | `--kind` | Read Reference |
| :--- | :--- | :--- |
| Schema essentials, `params`, verbs, `scenarios`, `invariants` | any | [references/schema-cheatsheet.md](references/schema-cheatsheet.md) |
| Curves, calculus, Fourier waves, 2D vectors, linear transforms, distributions | `plot` | [references/type-plots-calculus.md](references/type-plots-calculus.md) |
| Matrix multiplication, self-attention weights, softmax, conv kernels | `matrix` | [references/type-math-tensors.md](references/type-math-tensors.md) |
| APIs, distributed systems, Raft, queues, auth/PKCE, graphs, incidents | `flow` | [references/type-systems-flow.md](references/type-systems-flow.md) |
| Binary search, two pointers, sorting, sliding window, 2D DP tables | `math` | [references/type-algorithms-dp.md](references/type-algorithms-dp.md) |
| Live 60fps 2D PDE/field sims, sequence/LLM labs, general `tensorGraph` | `compute` | [references/type-compute-lab.md](references/type-compute-lab.md) |
| Neural networks, CNNs, MLPs, backprop, 3D loss landscapes, ablation surgery | `compute` | [references/type-neural-networks.md](references/type-neural-networks.md) + [examples/live-cnn-vision.json](examples/live-cnn-vision.json) |
| Linked Markdown study notes (`frame:`, `focus:`, `control:`, KaTeX) | any | [references/notes-and-bindings.md](references/notes-and-bindings.md) |
| Codebase walkthrough, RFC/paper breakdown, or upgrading Mermaid/draw.io | `flow` | [references/upgrade-mermaid-and-codebase.md](references/upgrade-mermaid-and-codebase.md) |
| Convert a Jupyter notebook (`.ipynb`) via `ingest-ipynb` / `start --from` | auto | [references/ipynb-conversion.md](references/ipynb-conversion.md) |

Run `$OPENSOUP_CMD guide --topic "<topic>"` or `$OPENSOUP_CMD guide --ext <plot|flow|math|canvas|tensorgraph|lab>` for live engine schemas.

## 3. One-Shot Standalone HTML Workflow (Default)
Save working files under `.opensoup/<slug>.json` and `.opensoup/<slug>.md`, and emit `<slug>.html` (or the requested output path). Never overwrite `.opensoup/<slug>.edits.json`.

1. **Route & scaffold (or distill a `.ipynb` via `--from`):**
   ```bash
   $OPENSOUP_CMD start .opensoup/<slug>.json --topic "<user topic>" --kind <plot|matrix|math|flow|canvas|compute>
   # Or for Jupyter notebooks: $OPENSOUP_CMD start .opensoup/<slug>.json --from <path.ipynb>
   ```
   Standalone mode prints the matched Pack, Archetype, and exemplar (plus distilled `.ipynb` params and Python numeric oracles when `--from` is passed) without needing a web server. Built repo checkouts also open the live hot-reload viewer.
2. **Write the complete compact spec (`.opensoup/<slug>.json`):**
   Include `title`, `subtitle`, `summary`, `trust`, `stages`, interactive `params`, `state`, float64 `derived`, primary visual (`plots`, `flow`, `math`, `canvas`, or `tensorGraph`), `equations`, 6 to 8 animated `steps` (4+ for `compute` labs), 2 to 3 counterfactual `scenarios`, and `invariants` whenever state mutates (or when verifying `.ipynb` Python parity).
3. **Strict compiler gate + anchor inspection:**
   ```bash
   $OPENSOUP_CMD check .opensoup/<slug>.json --strict --inspect
   ```
   - Exit `0`: valid float64 execution, `0` overlaps, `0` dead params, Mute Test clean; prints every exact `frame:`, `scenario`, `param`, and `focus:<id>` target.
   - Exit `1` (hard errors) or Exit `2` (`--strict` taste/layout defects): repair the reported JSON paths (`$OPENSOUP_CMD patch` or direct edit) and re-run until exit `0`. Never delete an `invariant` to silence a failure.
4. **Write linked study notes (`.opensoup/<slug>.md`):**
   200 to 340 words, 3 to 4 topic-specific `##` sections, 1 Play link `[Title](frame:<id>)` per section, 1 to 2 alternate scenario links `[Try ...](frame:<id>?scenario=<sc>)`, and 2 to 4 inline `[label](focus:<id>)` mentions using **only** IDs printed in Step 3.
5. **Compile & open the portable offline HTML notebook (ONE command):**
   ```bash
   $OPENSOUP_CMD build .opensoup/<slug>.json --note .opensoup/<slug>.md -o <slug>.html --open
   ```
   `build` runs `--strict` validation on both spec and notes before writing `<slug>.html`. Report the exact `.html` file path, the interactive controls/scenarios included, and tell the user they can open it offline in any browser or share it directly.

*(Live Studio Mode: if `start` opened a live `http://127.0.0.1:...` tab, write core visuals + first 2 to 3 steps first, pipe remaining steps/scenarios/invariants via `$OPENSOUP_CMD patch .opensoup/<slug>.json --strict --inspect`, then write `.md` and finish with `build`.)*

## 4. Non-Negotiable Quality & Anti-Slop Rules
- **Pass the Mute Test:** Hide all prose. Pressing Play, scrubbing, dragging sliders, and toggling failure scenarios must convey the core intuition in under 30 seconds.
- **Real Compute, Never Fake Numbers:** Use float64 `derived`, `plots`, `math.tensors`, or `tensorGraph` so every plotted point, cell, and label updates live. Never hardcode computed numbers when a `{{binding}}` computes them.
- **Zero Dead Sliders & Zero Static Steps:** Every declared `param` must visibly mutate the canvas. Every `step` must visibly change state, highlight, call, draw, or compute (`do` is never empty).
- **Silent Compute, Intuitive Projection:** When geometric `plots` (`style: "math"`) carries the insight, set `math.silent: true` (or keep `<= 2` matrices). Never sprawl 4+ raw matrix boxes beside a hero plot.
- **One Trajectory on `main`, Branches in `scenarios`:** Keep `main.steps` on a single coherent path. Put crashes, split-brain, dropped requests, or unstable learning rates in `scenarios`.
- **Calm Editorial Craft:** Follow OpenSoup's warm alabaster/obsidian + Matte Pine visual restraint. Never use em dashes (U+2014) in titles, subtitles, labels, captions, or Markdown notes.
- **Honest Trust Labels:** Use `"trust": "computed"` only when the engine executes the numbers; `"simulated"` for authored system traces; `"narrated"` for documented incidents with sources.
- **Honest Boundary:** If the user only needs a static 3-box flowchart in a PR comment, plain Mermaid is enough. Use OpenSoup when live math, time evolution, parameter sensitivity, or failure modes deliver real understanding.
