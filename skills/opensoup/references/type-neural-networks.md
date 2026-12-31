# Neural Networks & Deep Learning Benchmark (`--kind compute`)

Use this reference whenever the user asks for an interactive neural network, CNN, MLP, ResNet, autoencoder, backpropagation explainer, gradient descent / loss landscape explorer, or filter/head ablation lab.

## 1. Gold-Standard Benchmark: Live 2-Layer CNN

Read the complete, verified flagship example before authoring any neural network notebook:
- Spec JSON: [../examples/live-cnn-vision.json](../examples/live-cnn-vision.json)
- Paired Notes: [../examples/live-cnn-vision.md](../examples/live-cnn-vision.md)

You can compile it directly with `opensoup build` to inspect the target visual bar:

```bash
$OPENSOUP_CMD build "<skill-dir>/examples/live-cnn-vision.json" --note "<skill-dir>/examples/live-cnn-vision.md" -o live-cnn.html --open
```

### Why This Benchmark Passes the Mute Test
1. **100% Declarative `tensorGraph` Ops (Zero Custom JS):** Declares `conv2d` -> `act` (`param:activation`) -> `pool2d` -> `conv2d` -> `act` -> `pool2d` -> `linear` -> `softmax` -> `topk` directly in JSON. Every activation, gradient, and softmax probability is computed live in Float32.
2. **Two Purpose-Built Frames (`inference` + `training`):**
   - **Frame 1 (`role: "infer"`):** Loads real inline pretrained weights (`1,210` Float32 params, zero server) plus an initial `16x16` digit so the user can immediately draw on the pad, see all 28,872 synaptic links illuminate, and click `F0`..`F5` badges to ablate filters live.
   - **Frame 2 (`role: "train"`):** Uses seeded `randn` initialization (Step 0 noise) with `train` + `trainingPanels` (`landscape` 3D cross-entropy surface, `evolution` Conv1 filter birth + per-layer gradient health norms, and `curves` loss plot) plus a 4-phase sub-step walkthrough (`forward` -> `loss` -> `backward` -> `update`).
3. **Interactive Right-Pane ```` ```lab ```` + ```` ```diagram ```` Notes:** Pairs a `pixel-grid` draw pad, `bar-list` top-K probabilities, clickable `diagram` layer zoom map, `timeline` checkpoint scrubber, and failure-mode scenario cards (`vanishing` Sigmoid vs ReLU, `exploding` learning rate, `ablation` filter surgery, `weights2` 2-weight loss slice).

## 2. Architecture Anatomy (`connectome` + `train` + `trainingPanels`)

Adapt these exact building blocks from [live-cnn-vision.json](../examples/live-cnn-vision.json) to any architecture (CNN, MLP, ResNet block, Autoencoder, Vision Transformer):

- **Parameterized Ops:** Bind sliders and selectors directly via `"param:<id>"` (for example, `act.mode: "param:activation"`, `train.lr: "param:learningRate"`, `train.optimizer: "param:optimizer"`, `softmax.temperature: "param:temperature"`, `attention.causal: "param:causal"`).
- **Connectome Layers (`tensorGraph.connectome`):**
  - `input`: `{ tensor, title, subtitle, emptyLabel, mode: "inference" | "training" }`
  - `layers`: array of `{ id, tensor, kernelTensor?, gradTensor?, title, subtitle, kind: "sheets" | "orbs-2x2" | "class-orbs", colormap?: "prob" | "signed-pine", prefix?, ablatable?: true, sheetSize?, pitchY, colX, startY? }`
  - `links`: array of `{ from, to, kind: "conv-input" | "pool" | "conv-channel" | "pool-2x2" | "dense", weightTensor? }`
  - `hero`: `{ title, tensor, targetTensor }`
  - `stepPlans`: per-step visual focus (`activeStages`, `sweepLayer`, `traceLayer`, `showErrorTug`, `showBackprop`, `showRewireFlash`, `highlightLandscape`, `subStepPhase`)
- **Training Panels (`connectome.trainingPanels`):**
  - `landscape`: 3D loss surface computed from the real network weights (`1,210-D Plane` or `2 Weights` slice)
  - `evolution`: live kernel weight tiles + per-layer `gradNormParams` (`[{ label, param, tone: "pine" | "cobalt" | "violet" }]`) for diagnosing vanishing vs healthy gradients
  - `curves`: real-time loss and accuracy curve
- **Counterfactual Failure Modes (Mandatory):** Every neural-network notebook should include at least 2 failure-mode `scenarios` (e.g., Sigmoid vanishing gradients, high learning-rate overshoot, filter/head ablation, or missing residual skip via `bypass: "param:..."`).

## 3. Standalone Offline HTML vs. Hosted DataPacks

- **Default for Standalone `.html` (`file://`):** Omit `dataPacks`. Inline small pretrained weights (`<= ~2,500` floats as `kind: "literal"`) for instant offline inference, or use `kind: "xavier"` / `"he"` / `"randn"` with inline `literal` training samples for live browser autograd training. Never emit `/models/...` relative URLs in standalone offline HTML because `file://` cannot fetch them.
- **Optional Hosted / Multi-Thousand-Sample Mode (`opensoup pack`):** When building a notebook served via HTTP/HTTPS (or inside OpenSoup Studio) with large pretrained weights or multi-thousand-sample datasets (like 3,500 MNIST digits), attach SHA-256 verified `dataPacks` plus a shared `sharedId` across Frame 1 (`infer`) and Frame 2 (`train`) so trained weights live-sync between frames:

```json
"sharedId": "living-cnn-v2",
"dataPacks": {
  "weights": { "format": "opensoup-datapack-v1", "kind": "tensors", "url": "/models/cnn-mnist-v1.osdp", "sha256": "<64-hex>", "totalBytes": 5744 },
  "dataset": { "format": "opensoup-datapack-v1", "kind": "dataset", "url": "/models/mnist-16x16-q4.osds", "sha256": "<64-hex>", "totalBytes": 503320 }
}
```

## 4. Compact Verified Autograd Exemplar: Live 2-Layer MLP on XOR

For smaller non-image neural topics (MLPs, backprop chain rule, activation nonlinearity, learning-rate instability), use a compact `tensorGraph` with `train` and `views`:

```json
{
  "title": "XOR Neural Network: Live Analytical Backprop",
  "subtitle": "Watch a 2-4-1 MLP bend a nonlinear decision surface with real reverse-mode gradients",
  "summary": "Trains a 2-layer MLP on all 4 XOR inputs directly in the browser using declarative TensorGraph ops and analytical autograd.",
  "trust": "computed",
  "params": [
    { "id": "actMode", "label": "Hidden Activation", "type": "choice", "default": "tanh", "options": ["tanh", "relu", "sigmoid"] },
    { "id": "lr", "label": "Learning Rate", "type": "number", "default": 0.08, "min": 0.01, "max": 0.8, "step": 0.01 }
  ],
  "scenarios": [
    { "id": "tanh_clean", "title": "Tanh Smooth Fit (lr = 0.08)", "description": "Zero-centered Tanh separates XOR smoothly.", "params": { "actMode": "tanh", "lr": 0.08 } },
    { "id": "sigmoid_slow", "title": "Sigmoid Saturation", "description": "Flattened sigmoid derivatives slow early hidden-layer learning.", "params": { "actMode": "sigmoid", "lr": 0.08 } },
    { "id": "lr_overshoot", "title": "High LR Overshoot (lr = 0.8)", "description": "Oversized steps bounce across the MSE valley.", "params": { "actMode": "tanh", "lr": 0.8 } }
  ],
  "stages": [
    { "id": "init", "title": "Random Hidden Weights" },
    { "id": "train", "title": "Backprop & Weight Updates" }
  ],
  "tensorGraph": {
    "id": "xor_mlp",
    "tensors": {
      "x": { "kind": "literal", "shape": [4, 2], "data": [0, 0, 0, 1, 1, 0, 1, 1] },
      "y": { "kind": "literal", "shape": [4, 1], "data": [0, 1, 1, 0] },
      "w1": { "kind": "xavier", "shape": [2, 4], "seed": 42 },
      "b1": { "kind": "zeros", "shape": [4] },
      "w2": { "kind": "xavier", "shape": [4, 1], "seed": 43 },
      "b2": { "kind": "zeros", "shape": [1] }
    },
    "ops": [
      { "op": "linear", "in": "x", "w": "w1", "b": "b1", "out": "z1" },
      { "op": "act", "mode": "param:actMode", "in": "z1", "out": "h1" },
      { "op": "linear", "in": "h1", "w": "w2", "b": "b2", "out": "z2" },
      { "op": "act", "mode": "sigmoid", "in": "z2", "out": "pred" }
    ],
    "train": {
      "params": ["w1", "b1", "w2", "b2"],
      "input": "x",
      "target": "y",
      "output": "pred",
      "loss": "mse",
      "optimizer": "adam",
      "lr": "param:lr"
    },
    "views": [
      { "tensor": "h1", "label": "Hidden Activations h1 (4x4)", "kind": "signed", "x": 24, "y": 48, "w": 240, "h": 200 },
      { "tensor": "w1", "label": "Input->Hidden Weights W1", "kind": "weight", "x": 296, "y": 48, "w": 220, "h": 150 },
      { "tensor": "pred", "label": "XOR Predictions [0,1,1,0]", "kind": "prob", "x": 548, "y": 48, "w": 180, "h": 200 }
    ]
  },
  "steps": [
    {
      "stage": "init",
      "title": "Inspect untrained hidden features",
      "watch": "Random Xavier weights produce near-0.5 predictions for all four XOR pairs.",
      "explain": "A single linear separator cannot classify XOR; the hidden layer must fold input space.",
      "do": [{ "tgFocus": "pred" }]
    },
    {
      "stage": "train",
      "title": "Run first 10 analytical Adam steps",
      "watch": "Hidden weights W1 diverge to encode AND/OR-like feature detectors.",
      "explain": "Reverse-mode autograd computes exact dL/dW2 and dL/dW1 at lr={{lr}}.",
      "do": [{ "tgTrain": 10 }, { "tgFocus": "w1" }]
    },
    {
      "stage": "train",
      "title": "Run 30 more gradient steps",
      "watch": "Hidden activations h1 separate the two diagonal XOR classes.",
      "explain": "With actMode={{actMode}}, nonlinear units bend the representation so W2 becomes linearly separable.",
      "do": [{ "tgTrain": 30 }, { "tgFocus": "h1" }]
    },
    {
      "stage": "train",
      "title": "Verify converged XOR predictions",
      "watch": "Prediction bars approach [0, 1, 1, 0].",
      "explain": "Switch to Sigmoid Saturation or High LR Overshoot to observe gradient pathologies live.",
      "do": [{ "tgTrain": 40 }, { "tgFocus": "pred" }]
    }
  ]
}
```
