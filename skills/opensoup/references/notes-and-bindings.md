# Linked Study Notes & Doc-to-Scene Bindings (`.md`)

Every standalone OpenSoup HTML notebook pairs its live interactive canvas with calm, Obsidian-portable Markdown notes (`.opensoup/<slug>.md`).

## Strict Contract (Checked Automatically by `check --note --strict` and `build`)

1. **Length & Structure:**
   - Optional YAML frontmatter (`tags`, `defaultFrame`), followed by `# Notebook Title` and **3 to 4 topic-specific `##` sections** (200 to 340 words total).
   - Never use generic filler headings like `## Overview`, `## Summary`, or `## Conclusion`.
   - Zero em dashes (U+2014) anywhere in the Markdown file.

2. **Exact Interactive Link Protocols (Always copy exact IDs from `check --strict --inspect`):**
   - **Play / Frame card (1 per section, on its own line):** `[Concise Action Title](frame:<frameId>)`
     - Never put emojis or `$math$` inside a link label.
   - **Alternate scenario triggers (1 to 2 on one line beneath the Play link):**
     `[Try <failure mode>](frame:<frameId>?scenario=<scenarioId>)`
     - Never link the default scenario; only link contrasting alternate scenarios.
   - **Inline canvas focus highlights (2 to 4 across prose):**
     `[Element Name](focus:<exactId>)`
     - Hovering or clicking highlights that exact element on the live canvas.
   - **Inline parameter control chip (optional):**
     `[Learning rate](control:<paramId>?min=0.1&max=1.1&step=0.05)`

3. **KaTeX Math Rules:**
   - Inline math `$...$` and display math `$$...$$` are strictly validated by KaTeX.
   - Never use unsupported macros (`\href`, `\htmlClass`, raw unescaped `%` or `_` outside math).

## Verified Companion Note Example

```markdown
---
tags: [optimization, calculus, gradient-descent]
defaultFrame: main
---

# Gradient Descent Step-Size Stability

## Why step size dictates convergence
Each update moves the weight downhill along the local slope of [Quadratic Loss](focus:loss_plot) following [Exact float64 update rule](focus:eq_gd). On a quadratic bowl $L(w) = a w^2$, one step multiplies the weight by $(1 - 2\eta a)$.

## Exploring convergence vs overshoot
[Trace gradient updates](frame:main)
[Try Damped Overshoot](frame:main?scenario=oscillate) · [Try Unstable Divergence](frame:main?scenario=diverge)

Drag [Learning rate](control:eta?min=0.1&max=1.1&step=0.05) and watch the marker glide along the exact float64 parabola. Whenever $|1 - 2\eta a| < 1$, error shrinks geometrically every iteration.

## Key stability boundary
- Safe monotonic descent requires $0 < \eta < \frac{1}{2a}$.
- Overshoot with sign flips begins at $\frac{1}{2a} < \eta < \frac{1}{a}$, and divergence erupts once $\eta > \frac{1}{a}$.
```
