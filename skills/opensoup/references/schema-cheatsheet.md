# OpenSoup Spec Schema Cheat-Sheet

Every OpenSoup notebook is a single JSON object (`.opensoup/<slug>.json`). You describe **what** exists and **how** state evolves; the deterministic engine handles float64 math, ELK/atomic layout, animation easing, camera framing, and hover provenance.

## Top-Level Structure

```text
{
  "title": "Concise Notebook Title (<= 56 chars, 0 em dashes)",
  "subtitle": "One crisp line explaining the mechanism",
  "summary": "1-2 sentences describing what the reader explores",
  "trust": "computed" | "simulated" | "narrated",
  "stages": [{ "id": "s1", "title": "Stage label" }],
  "params": [...],
  "state": { ... },
  "derived": { ... },
  "plots" | "math" | "flow" | "canvas" | "tensorGraph": ...,
  "equations": [{ "id": "eq1", "caption": "...", "tex": "...", "near": "targetId", "place": "below" }],
  "steps": [...],
  "invariants": [{ "label": "...", "expr": "..." }],
  "scenarios": [...]
}
```

## Exact Field Rules (Avoids Repair Loops)

1. **`params` (Interactive Controls):**
   - Valid `type` values: `"number"`, `"choice"`, `"boolean"`, `"text"`.
   - Always use `"default"` (never `"value"`, `"initial"`, or `"slider"`).
   - Every declared param MUST visibly change the canvas (`opensoup check --strict` rejects dead params with exit `2`).
   ```json
   [
     { "id": "lr", "label": "Learning rate", "type": "number", "default": 0.2, "min": 0.05, "max": 1.2, "step": 0.05 },
     { "id": "mode", "label": "Regime", "type": "choice", "default": "safe", "options": ["safe", "burst"] },
     { "id": "masked", "label": "Causal mask", "type": "boolean", "default": true }
   ]
   ```

2. **`state` and `derived` (Float64 Expression Engine):**
   - `state`: initial numeric, boolean, string, or numeric array values mutated across `steps` via `{"let": {"var": "expr"}}`.
   - `derived`: pure float64 expressions recomputed automatically whenever `params` or `state` changes.
   - Supported math functions: `sin`, `cos`, `tan`, `exp`, `log`, `sqrt`, `abs`, `min`, `max`, `floor`, `ceil`, `round`, `pow`, `clamp`, `fixed(v, digits)`, ternary `cond ? a : b`, `pi`, `e`, array indexing `arr[i]`, and quantifiers `all(k, start, end, expr)`.
   - Never name a `state` variable `x` when `plots` exist (`x` is the plot sampling variable); use `px`, `u`, `w`, or `t0`.
   - Always guard denominators against division by zero across EVERY scenario (non-finite `NaN`/`Infinity` fails compilation).

3. **`steps` (One Coherent Trajectory: 5+ for systems, 6+ for math/ML, 7+ for algorithms, 4+ for compute labs):**
   - Every step MUST visibly mutate the canvas (zero static `do: []` steps).
   - Keep `watch` <= 10 words (what moves right now) and `explain` <= 15 words (why it matters).
   - Core step verbs inside `do`:
     - State mutation: `{"let": {"var": "expr"}}` (optional `"while": "cond"` for fast-forward loops)
     - Plots: `{"draw": "plotId"}`, `{"reveal": "plotId"}`, `{"highlight": "plotId"}` (ONE id per action)
     - Math tensors: `{"compute": "T"}` or `{"compute": ["T1", "T2"]}`, `{"highlight": "T"}` (never `reveal` on matrix tensors; `reveal` is for `view: "array"` / `"table"` or plots)
     - Flow graphs: `{"call": "a->b", "label": "...", "glyph": "lock|key|check|bug|mail|data"}` (replies run backwards with `b->a`), `{"block": "a->b", "reason": "..."}`, `{"badge": "nodeId", "glyph": "ok|warn|fail|lock|bug", "text": "..."}`, `{"status": "nodeId", "to": "ok|warn|fail|busy|compromised"}`, `{"gate": "gateId", "to": "pass|fail"}`, `{"beat": "good|bad"}`
     - Equations: `{"highlight": "eqId"}`
     - TensorGraph compute: `{"tgTick": 1}`, `{"tgTrain": 1}`, `{"tgFocus": "tensorName"}`

4. **`invariants` (Deterministic Truth Checks):**
   - Whenever `steps` mutate `state`, include 1 to 2 invariants (`{"label": "...", "expr": "..."}`) checked after every step of every scenario.
   - Never delete an invariant to hide a bug; fix the math or state transition instead.

5. **`scenarios` (Counterfactuals & Failure Modes):**
   - Include 2 to 3 scenarios: default healthy/balanced case + 1 to 2 contrasting regime shifts (`params` override) or branching failure paths (custom `steps` array).
   - Never fuse failure and recovery onto the end of `main.steps`.

6. **KaTeX & Typography Hygiene:**
   - Double-escape every LaTeX backslash inside JSON strings (`\\frac`, `\\top`, `\\theta`, `\\sqrt`).
   - Use `{{expr}}` or `{{fixed(val, 2)}}` for live computed values inside labels, watch lines, and captions.
   - Zero em dashes (U+2014) anywhere in JSON strings or Markdown notes.
