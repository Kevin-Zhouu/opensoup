# Real-Time Compute Labs (`tensorGraph` & `lab` v2, `--kind compute`)

Use `tensorGraph` for live 60fps 2D PDE/physics fields, analytical autograd neural network training, or live causal Transformer/attention forward passes directly inside the exported HTML file (zero server, zero custom JavaScript).

## Three Core Compute Modes
1. **Live 2D Feedback Fields (PDEs, diffusion, waves, automata):** Declare 2D/3D tensors (`[1, H, W]`), `conv2d` stencils, `binary`/`unary` updates, `packRgb`, and `feedback: [{ from, to }]`. Advance via `{"tgTick": 1}`.
2. **Neural Networks & Analytical Autograd Training (CNNs, MLPs, 3D Loss Landscapes, Ablation):** See the dedicated benchmark guide [type-neural-networks.md](type-neural-networks.md) and the full flagship 2-frame CNN example [../examples/live-cnn-vision.json](../examples/live-cnn-vision.json) + [../examples/live-cnn-vision.md](../examples/live-cnn-vision.md).
3. **Causal Sequence / Transformer Labs:** Declare `tokenizer`, `embed`, `norm`, `linear`, `attention` (`causal: "param:..."`), `softmax`, `topk`, and optional SHA-256 verified DataPacks created with `opensoup pack`.

Run `node "<skill-dir>/bin/opensoup.mjs" guide --ext tensorgraph` or `--ext lab` for the complete op and widget catalog.

## Verified Exemplar: 2D Heat Diffusion & CFL Stability

```json
{
  "title": "2D Heat Diffusion & CFL Stability",
  "subtitle": "Watch a 5-point Laplacian stencil diffuse smoothly below 0.25 and blow up above it",
  "summary": "Real-time 2D finite-difference diffusion compiled into a declarative TensorGraph with explicit CFL stability controls.",
  "trust": "computed",
  "params": [
    { "id": "alpha", "label": "Diffusivity alpha", "type": "number", "default": 0.16, "min": 0.04, "max": 0.34, "step": 0.02 }
  ],
  "scenarios": [
    {
      "id": "stable",
      "title": "Stable Diffusion (0.16)",
      "description": "Below the 0.25 explicit 2D CFL ceiling, heat spreads smoothly.",
      "params": { "alpha": 0.16 }
    },
    {
      "id": "cfl_blowup",
      "title": "CFL Instability (0.34)",
      "description": "Above 0.25, explicit steps overshoot into checkerboard oscillations.",
      "params": { "alpha": 0.34 }
    }
  ],
  "stages": [
    { "id": "init", "title": "Initial Thermal Pulse" },
    { "id": "diffuse", "title": "Explicit Stencil Updates" }
  ],
  "tensorGraph": {
    "id": "heat_2d",
    "checkpointInterval": 4,
    "tensors": {
      "u": {
        "kind": "literal",
        "shape": [1, 8, 8],
        "data": [
          0, 0, 0, 0, 0, 0, 0, 0,
          0, 0, 0, 0.1, 0.1, 0, 0, 0,
          0, 0, 0.2, 0.5, 0.5, 0.2, 0, 0,
          0, 0.1, 0.5, 1.0, 1.0, 0.5, 0.1, 0,
          0, 0.1, 0.5, 1.0, 1.0, 0.5, 0.1, 0,
          0, 0, 0.2, 0.5, 0.5, 0.2, 0, 0,
          0, 0, 0, 0.1, 0.1, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0
        ]
      },
      "lap_k": {
        "kind": "literal",
        "shape": [1, 1, 3, 3],
        "data": [0, 1, 0, 1, -4, 1, 0, 1, 0]
      }
    },
    "ops": [
      { "op": "conv2d", "in": "u", "w": "lap_k", "stride": 1, "pad": 1, "out": "lap" },
      { "op": "binary", "fn": "mul", "a": "lap", "b": "param:alpha", "out": "delta" },
      { "op": "binary", "fn": "add", "a": "u", "b": "delta", "out": "u_next" },
      { "op": "unary", "fn": "clamp", "in": "u_next", "min": 0, "max": 1, "out": "r" },
      { "op": "binary", "fn": "mul", "a": "r", "b": 0.55, "out": "g" },
      { "op": "binary", "fn": "mul", "a": "r", "b": 0.35, "out": "r_cool" },
      { "op": "binary", "fn": "sub", "a": 0.35, "b": "r_cool", "out": "b" },
      { "op": "packRgb", "r": "r", "g": "g", "b": "b", "out": "rgb" }
    ],
    "feedback": [{ "from": "u_next", "to": "u" }],
    "views": [
      { "tensor": "rgb", "label": "Temperature Field u(x,y,t)", "kind": "rgb", "x": 24, "y": 48, "w": 280, "h": 280 },
      { "tensor": "lap", "label": "Laplacian Curvature", "kind": "signed", "x": 344, "y": 48, "w": 220, "h": 220 }
    ]
  },
  "steps": [
    {
      "stage": "init",
      "title": "Measure Laplacian curvature",
      "watch": "Central hot spot shows negative Laplacian curvature.",
      "explain": "Each cell compares its temperature to its 4 immediate neighbors.",
      "do": [{ "tgFocus": "lap" }]
    },
    {
      "stage": "diffuse",
      "title": "Advance first diffusion tick",
      "watch": "Heat flows outward scaled by alpha={{alpha}}.",
      "explain": "Explicit Euler updates u_{t+1} = u_t + alpha * laplacian(u_t).",
      "do": [{ "tgTick": 1 }]
    },
    {
      "stage": "diffuse",
      "title": "Advance second diffusion tick",
      "watch": "Central peak cools while outer ring warms.",
      "explain": "Below 0.25, each update is a convex average of neighboring cells.",
      "do": [{ "tgTick": 1 }]
    },
    {
      "stage": "diffuse",
      "title": "Compare stability across steps",
      "watch": "Field smooths cleanly or ripples if alpha > 0.25.",
      "explain": "Switch to CFL Instability to trigger sign-flipping checkerboard growth.",
      "do": [{ "tgTick": 2 }, { "tgFocus": "rgb" }]
    }
  ]
}
```
