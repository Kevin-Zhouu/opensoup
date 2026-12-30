# Plots, Calculus, Signals & Vector Geometry (`--kind plot`)

Use `plots` with `"style": "math"` whenever the core insight is geometric: functions, derivatives, gradient descent, Fourier superposition, probability distributions, or 2D vectors and linear transformations.

## Visual Craft Rules
- **Hero Plot First:** Prefer 1 generous `plots` canvas (`"size": "hero"` for 2D vector planes with `"aspect": "equal"`). Keep supporting `math` tensors `"silent": true` so raw matrix grids never crowd the geometry.
- **Ghost Components + Bold Result:** Mark constituent terms or reference curves `"role": "component"` and the active synthesized curve `"role": "result"`.
- **Live Computed Markers:** Attach `markers` whose `x` and `y` bind directly to `state` / `derived` expressions so markers glide smoothly along the exact curve as the reader scrubs or drags sliders.
- **Avoid `x` in `state`:** Reserve `x` for the horizontal curve variable; name point coordinates `w`, `px`, `u`, or `t0`.

## Verified Float64 Exemplar: Gradient Descent Step-Size Stability

```json
{
  "title": "Gradient Descent Step-Size Stability",
  "subtitle": "How learning rate controls convergence vs overshoot on a quadratic loss",
  "summary": "Tracks exact float64 gradient updates w_{k+1} = w_k - eta * 2 * a * w_k across smooth convergence and oscillation regimes.",
  "trust": "computed",
  "stages": [
    { "id": "surface", "title": "Loss Landscape" },
    { "id": "iterate", "title": "Gradient Updates" },
    { "id": "settle", "title": "Stability Limit" }
  ],
  "params": [
    { "id": "eta", "label": "Learning rate", "type": "number", "default": 0.35, "min": 0.1, "max": 1.1, "step": 0.05 },
    { "id": "curv", "label": "Curvature a", "type": "number", "default": 0.8, "min": 0.4, "max": 1.2, "step": 0.1 }
  ],
  "state": { "w": 2.4, "iter": 0 },
  "derived": {
    "loss": "curv * w * w",
    "grad": "2 * curv * w",
    "factor": "1 - 2 * eta * curv"
  },
  "plots": [
    {
      "id": "loss_plot",
      "title": "Quadratic Loss L(w) = a * w^2",
      "style": "math",
      "x": { "label": "weight w", "from": -3.2, "to": 3.2 },
      "y": { "label": "L(w)", "min": -0.3, "max": 8.5 },
      "series": [
        { "name": "L(w)", "expr": "curv * x * x", "role": "result" },
        { "name": "tangent", "expr": "loss + grad * (x - w)", "role": "component" }
      ],
      "markers": [
        { "id": "w_dot", "x": "w", "y": "loss", "label": "w={{fixed(w,2)}}, L={{fixed(loss,2)}}" }
      ]
    }
  ],
  "equations": [
    {
      "id": "eq_gd",
      "caption": "Exact float64 update rule",
      "tex": "w_{k+1} = w_k - \\eta \\nabla L(w_k) = (1 - 2\\eta a)\\,w_k",
      "near": "loss_plot",
      "place": "below"
    }
  ],
  "steps": [
    {
      "stage": "surface",
      "title": "Plot loss bowl and initial weight",
      "watch": "Marker sits at w=2.40 with local tangent slope.",
      "explain": "Steeper curvature creates a larger gradient magnitude at the same weight.",
      "do": [{ "draw": "loss_plot" }]
    },
    {
      "stage": "iterate",
      "title": "First gradient step",
      "watch": "Weight moves downhill to w={{fixed(w,2)}}.",
      "explain": "Update subtracts learning rate times the local derivative.",
      "do": [{ "let": { "w": "w - eta * 2 * curv * w", "iter": "1" } }]
    },
    {
      "stage": "iterate",
      "title": "Second gradient step",
      "watch": "Marker moves to w={{fixed(w,2)}}, loss={{fixed(loss,2)}}.",
      "explain": "Multiplier (1 - 2*eta*a) governs contraction or sign flip.",
      "do": [{ "let": { "w": "w - eta * 2 * curv * w", "iter": "2" } }, { "highlight": "eq_gd" }]
    },
    {
      "stage": "iterate",
      "title": "Third gradient step",
      "watch": "Step 3 lands at w={{fixed(w,2)}}.",
      "explain": "When |1 - 2*eta*a| < 1, each step shrinks error geometrically.",
      "do": [{ "let": { "w": "w - eta * 2 * curv * w", "iter": "3" } }]
    },
    {
      "stage": "iterate",
      "title": "Fourth gradient step",
      "watch": "Step 4 reaches w={{fixed(w,2)}}, loss={{fixed(loss,2)}}.",
      "explain": "Tangent flattens near the minimum for stable step sizes.",
      "do": [{ "let": { "w": "w - eta * 2 * curv * w", "iter": "4" } }]
    },
    {
      "stage": "settle",
      "title": "Fifth step reveals final regime",
      "watch": "Weight settles or diverges at w={{fixed(w,2)}}.",
      "explain": "Beyond eta = 1/a, updates bounce past the minimum and diverge.",
      "do": [{ "let": { "w": "w - eta * 2 * curv * w", "iter": "5" } }, { "highlight": "loss_plot" }]
    }
  ],
  "invariants": [
    { "label": "Loss stays non-negative", "expr": "loss >= 0" },
    { "label": "Iteration count stays bounded", "expr": "iter <= 5" }
  ],
  "scenarios": [
    {
      "id": "smooth",
      "title": "Smooth Convergence",
      "description": "Moderate step size shrinks weight monotonically toward zero.",
      "params": { "eta": 0.35, "curv": 0.8 }
    },
    {
      "id": "oscillate",
      "title": "Damped Overshoot",
      "description": "Large step size flips sign each step while bouncing across the valley.",
      "params": { "eta": 0.95, "curv": 0.8 }
    },
    {
      "id": "diverge",
      "title": "Unstable Divergence",
      "description": "Step size exceeds 1/a so error grows on every update.",
      "params": { "eta": 1.1, "curv": 1.0 }
    }
  ]
}
```
