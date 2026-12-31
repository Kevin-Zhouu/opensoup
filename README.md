# OpenSoup

**Stop reading static AI diagrams. Compile real computational, float64-executed interactive HTML notebooks in one shot.**

[Live App](https://opensoup.app) · [Documentation](https://docs.opensoup.app) · [Blog](https://blog.opensoup.app) · [Security](SECURITY.md) · [Privacy](PRIVACY.md) · [MIT License](LICENSE)

OpenSoup is a **deterministic computational visualization engine and Coding Agent Skill** for Bret Victor and 3Blue1Brown-style Explorable Explanations.

Instead of asking an LLM to draw static SVG boxes or guess numbers, your coding agent writes a compact declarative JSON spec while OpenSoup's bundled compiler executes every equation, matrix, and TensorGraph in float64, checks state invariants across every scenario, rejects dead sliders and layout overlaps, computes ELK and atomic layouts, and exports **one self-contained offline `.html` file** that runs in any browser with zero network calls and zero API keys.

---

## Install in One Command (Zero `npm install`, Zero API Keys)

Requires only **Node.js >= 20**. The deterministic compiler (`bin/opensoup.mjs`) and offline interactive viewer (`assets/viewer.html.gz`) ship bundled inside `skills/opensoup/`.

### Universal (Claude Code, Codex, Cursor, Copilot, Gemini CLI, OpenCode, Windsurf)

```bash
npx skills add Kevin-Zhouu/opensoup
```

### Claude Code Plugin Marketplace (includes `/opensoup:*` slash commands)

```text
/plugin marketplace add Kevin-Zhouu/opensoup
/plugin install opensoup@opensoup
```

### Supported Coding Agents & Hosts

| Host | Install Method | What You Get |
| :--- | :--- | :--- |
| **Claude Code** | `npx skills add Kevin-Zhouu/opensoup` or `/plugin marketplace add Kevin-Zhouu/opensoup` | Skill + `/opensoup:create`, `/opensoup:explain-repo`, `/opensoup:upgrade-mermaid`, `/opensoup:export`, `/opensoup:check` |
| **OpenAI Codex / ChatGPT** | `npx skills add Kevin-Zhouu/opensoup` or `.codex-plugin/plugin.json` | Skill + `agents/openai.yaml` + zero-external compiler |
| **Cursor, GitHub Copilot, Gemini CLI, OpenCode, Windsurf** | `npx skills add Kevin-Zhouu/opensoup` | Self-contained `skills/opensoup/` runtime & references |
| **Factory Droid & Qoder** | Native `.factory-plugin/` and `.qoder-plugin/` manifests | Skill + slash commands + standalone HTML compiler |

---

## Try It Right Now (One-Shot Prompts)

After installing the skill, ask your coding agent any of these:

```text
Build an interactive OpenSoup HTML notebook explaining scaled dot-product attention
with a live scale/temperature slider and sharp vs over-scaled scenarios.
```

```text
Explain gradient descent step-size stability as an interactive OpenSoup HTML notebook
where I can drag learning rate and curvature to trigger overshoot and divergence.
```

```text
Turn this codebase's request architecture into an interactive OpenSoup HTML walkthrough
with happy-path and timeout/failure scenarios.
```

```text
Upgrade this static Mermaid diagram into an interactive OpenSoup HTML notebook I can
scrub step by step with live failure scenarios.
```

Your agent compiles, strictly verifies (`0` NaN, `0` broken invariants, `0` dead sliders, `0` bounding-box overlaps), pairs linked KaTeX study notes, and outputs a single portable `<topic>.html` file you can open offline or share directly.

---

## Why OpenSoup Instead of Static AI Diagrams

| Capability | Static AI Diagrams | OpenSoup Computational Notebooks |
| :--- | :--- | :--- |
| **Arithmetic & Plots** | LLM guesses coordinates and numbers | Deterministic float64 expression, matrix, and TensorGraph execution |
| **Time & Causality** | One frozen frame | Continuous pure-`f(t)` scrubbable animation (play, pause, step, scrub) |
| **Active Experimentation** | None | Live parameter sliders + counterfactual failure-mode scenarios |
| **Verification Gate** | Visual eyeballing | Deterministic CLI gate catches `NaN`/`Infinity`, broken invariants, dead sliders, bounding-box overlaps, and broken note links |
| **Study Notes & Math** | Disconnected prose | Linked Obsidian-portable KaTeX Markdown with bidirectional hover spotlight (`frame:`, `focus:`, `control:`) |
| **Offline Portability** | Often fetches external CDN fonts/scripts | Single `.html` file with all JS, CSS, KaTeX, and WOFF2 fonts inlined (0 network requests) |

### Honest Boundary

If you only need a quick 3-box static flowchart embedded directly inside a GitHub PR comment, plain Mermaid is faster and completely appropriate. Reach for OpenSoup whenever **live math, time evolution, parameter sensitivity, counterfactual failure modes, or multi-step system causality** is what makes the concept click.

---

## What the Compiler Supports

- **Calculus, Signals & Vector Geometry (`--kind plot`):** Equal-aspect 2D vector planes, Fourier synthesis, gradient descent, tangent probes, probability distributions, and Silent Compute (`math.silent: true`) paired with live KaTeX equations.
- **Matrix & Tensor Computation (`--kind matrix`):** Live float64 `matmul`, `transpose`, `scale`, `softmax`, `mask`, and attention weight matrices with cell-level hover provenance.
- **Distributed Systems & Protocols (`--kind flow`):** Zone-column ELK layouts, typed data/control planes, animated packets (`call`), midpoint shields (`block`), persistent badges, and branching failure `scenarios`.
- **Algorithms & Dynamic Programming (`--kind math`):** 1D array pointers (`L`, `mid`, `R`), sliding windows, 2D DP tables with dependency arcs, and verified loop invariants.
- **Neural Networks & Live 60fps Compute Labs (`--kind compute`):** Declarative `tensorGraph` CNNs, MLPs, analytical autograd trainers with live 3D loss landscapes and filter ablation surgery (see the bundled offline benchmark [skills/opensoup/examples/live-cnn-vision.json](skills/opensoup/examples/live-cnn-vision.json) + [skills/opensoup/references/type-neural-networks.md](skills/opensoup/references/type-neural-networks.md)), 2D PDE diffusion/wave fields, and causal sequence/LLM forward passes.
- **Codebase Walkthroughs, Jupyter `.ipynb` Conversion & Mermaid Upgrades:** Grounded 1-to-2-frame repository explanations, deterministic `.ipynb` distillation (`start --from <notebook.ipynb>`), and interactive upgrades of static Mermaid, draw.io, or PlantUML diagrams.

---

## Bundled CLI Commands (Zero `npm install`)

Your coding agent invokes the bundled binary automatically via `node "<skill-dir>/bin/opensoup.mjs"`:

```bash
# Compile the bundled offline 2-frame Live CNN neural-network benchmark directly
node skills/opensoup/bin/opensoup.mjs build skills/opensoup/examples/live-cnn-vision.json --note skills/opensoup/examples/live-cnn-vision.md -o live-cnn.html --open

# One-shot strict compile + verify + offline interactive HTML build (strict ON by default)
node skills/opensoup/bin/opensoup.mjs build .opensoup/attention.json --note .opensoup/attention.md -o attention.html --open

# Strict deterministic compiler gate + print valid frame:/focus: anchors
node skills/opensoup/bin/opensoup.mjs check .opensoup/attention.json --strict --inspect

# Topic-matched starter scaffold + resolved 3-layer Pack/Archetype authoring guide
node skills/opensoup/bin/opensoup.mjs start .opensoup/raft.json --topic "Raft leader election" --kind flow

# Print domain pack guides, extensions, component packages (ui:*), and exemplars
node skills/opensoup/bin/opensoup.mjs guide --topic "Fourier series"
node skills/opensoup/bin/opensoup.mjs guide --packages
```

## Verify the Package Locally

```bash
node scripts/verify-skill.mjs
```

Runs manifest validation, hygiene and secret-leak checks, strict validation of all embedded reference exemplars, and an isolated `/tmp` zero-`node_modules` end-to-end HTML build test.

## License

MIT License. See [LICENSE](LICENSE).
