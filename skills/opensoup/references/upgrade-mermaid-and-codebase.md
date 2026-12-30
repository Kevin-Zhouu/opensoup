# Upgrading Static Mermaid / draw.io Diagrams & Codebase Walkthroughs

Two of the highest-value OpenSoup workflows are turning an existing static diagram into a live interactive HTML explainer and mapping a real repository's architecture into a grounded walkthrough.

## A. Upgrading Mermaid, draw.io, or PlantUML to Interactive HTML

When a user pastes a static Mermaid/PlantUML diagram or points to a `.mmd` / `.drawio` file:

1. **Preserve Real Topology, Upgrade the Dimension of Time:**
   - Extract real actors, services, and edges into `flow.zones`, `flow.nodes`, and `flow.edges`.
   - Never dump a giant static box graph with 1 step! Decompose the static arrows into **4 to 8 sequential causal `steps`** showing actual packets, locks, retries, or state transitions moving in order.
2. **Add What Static Diagrams Cannot Show:**
   - Add 1 to 2 meaningful `params` (e.g., retry count, timeout, error rate, cache hit ratio, queue depth) wired into `derived` expressions and node `facts`.
   - Add 1 to 2 counterfactual `scenarios` (e.g., timeout retry storm, cache miss fallback, auth token rejected) using `block`, `badge`, or custom `scenario.steps`.
   - Pair with a crisp linked `.md` note so readers can jump straight to failure modes and hover any component name to spotlight it.
3. **Compile and Verify:**
   - Run `node "<skill-dir>/bin/opensoup.mjs" build .opensoup/<slug>.json --note .opensoup/<slug>.md -o <slug>.html --open`.

## B. Real Codebase, RFC, or Research Paper Walkthroughs

When explaining a real repository or paper in the current workspace:

1. **Read Real Files First (Zero Hallucinated Symbols):**
   - Inspect the actual entry points, routers, data models, or paper sections before authoring JSON.
   - Cite real file/module names in node `role` / `facts` and in `.opensoup/<slug>.md`.
2. **Cap at 2 Frames Maximum (`frames` array):**
   - **Frame 1 (`overview`):** High-level architecture map (3 to 4 zones, <= 10 core modules) showing the end-to-end happy path.
   - **Frame 2 (`mechanism`, `drills_into`):** Zoom into the single hardest mechanism (e.g., token bucket limiter, WAL commit, KV-cache paging, attention block) with real float64 `plots` or `math` plus a failure-mode scenario.
3. **Keep Trust Honest:**
   - Codebase flow traces use `"trust": "simulated"`.
   - Quantitative math/scaling curves inside Frame 2 use `"trust": "computed"` when derived by the float64 engine.
