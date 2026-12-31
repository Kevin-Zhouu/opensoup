# Converting Jupyter Notebooks (`.ipynb`) Into Live OpenSoup Simulations

Use this guide whenever the user provides a `.ipynb` notebook and asks to turn it into an interactive, compiled OpenSoup Explorable Explanation.

## 1. Distill and Scaffold in One Turn

Never read raw `.ipynb` JSON directly into context (embedded base64 PNG plots waste thousands of tokens). Run the deterministic OpenSoup distiller first:

```bash
# Standalone distilled brief (or --format json for structured tooling):
$OPENSOUP_CMD ingest-ipynb <path.ipynb>

# Or distill, infer kind/pack, and write a Turn-1 scaffold in one command:
$OPENSOUP_CMD start .opensoup/<slug>.json --from <path.ipynb>
```

The distiller strips base64 PNG/JPEG/WebP/GIF/SVG payloads, bloated HTML tables, ANSI codes, and opaque matplotlib reprs while extracting:
- Markdown narrative and LaTeX equations
- Numbered code cells
- Candidate numeric hyperparameters (`params` sliders with sane `min`, `max`, and `step`)
- Ground-truth Python numeric outputs and tensor shapes (`numericOracles`)
- Honest convertibility classification (`simulation-ready`, `distilled-twin`, or `data-eda-warning`)
- Matched OpenSoup Teaching Pack and archetype

## 2. Honor Convertibility Honestly

- **`simulation-ready`** (math, calculus, autograd from scratch, physics, ODEs, algorithms): compile the exact equations and state transitions into OpenSoup float64 `derived`, `plots`, `flow`/`canvas`, `math`, or WebGPU `tensorGraph` with `"trust": "computed"`.
- **`distilled-twin`** (heavy PyTorch, CUDA, `sklearn`, or Transformers notebooks): build a faithful browser-executable twin (`tensorGraph` or float64 compiled math) preserving the architecture, loss function, and training dynamics, and include a 1-sentence `"caveat"` noting any dataset or parameter-count distillation.
- **`data-eda-warning`** (pure Pandas/SQL/BI wrangling): tell the user plainly that tabular ETL does not map 1:1 to a live simulation, and scope the OpenSoup notebook to a specific statistical model, data pipeline flow, or key quantitative comparison instead.

## 3. Promote Notebook Constants Into Live Controls and Counterfactuals

- Turn key hardcoded Python constants (`h`, `lr`, `w1`, `b`, `alpha`, `temp`, `steps`) into live `params` sliders that visibly mutate the compiled canvas.
- Add 1 to 2 failure or regime-shift `scenarios` that reveal why the mechanism works (for example: vanishing `tanh` saturation, forgotten `zero_grad()`, learning-rate divergence, or unregularized overfitting).
- Sync key Python lines via a concise `code` panel so readers connect source lines directly to live visual state.

## 4. Mandatory Numerical Parity Verification Rule

Encode the original Python notebook's ground-truth numeric outputs as explicit compiled `invariants` inside `.opensoup/<slug>.json`, for example:

```json
"invariants": [
  { "expr": "abs(o - 0.7071067811865476) < 1e-6", "label": "Output matches Python tanh(n) = 0.7071" },
  { "expr": "abs(dw1 - 1.0) < 1e-6", "label": "Gradient dw1 matches Python backprop" }
]
```

Then run strict verification and build the standalone offline HTML notebook:

```bash
$OPENSOUP_CMD check .opensoup/<slug>.json --note .opensoup/<slug>.md --strict --inspect
$OPENSOUP_CMD build .opensoup/<slug>.json --note .opensoup/<slug>.md -o <slug>.html --open
```

Never delete or weaken a failing parity invariant to silence an error; fix the underlying formula or update ordering until the compiled float64 simulation matches Python.
