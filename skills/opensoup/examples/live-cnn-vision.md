# Inside a Living CNN: Neural Links & 3D Gradient Descent

All **2,084 live neurons**, **28,872 real neural links**, and **1,210 Float32 parameters** of a real 2-layer Convolutional Neural Network running and training live in your browser on OpenSoup's generic declarative `spec.tensorGraph` with zero external servers and zero model-specific TypeScript.

## 1. Try Inference: Draw Any Digit

Draw directly on the `16x16` pixel pad below (or on the large Canvas pad to the left). Frame 1 ships with pretrained MNIST weights (`1,210` inline Float32 parameters) so your brushstrokes propagate live through every layer on the canvas and illuminate the active neural path in green.

```lab
{
  "mode": "tensorGraph",
  "title": "Draw & Classify (Live Inference)",
  "sections": [
    {
      "type": "row",
      "gap": 14,
      "align": "stretch",
      "children": [
        {
          "type": "input",
          "input": {
            "param": "pixels",
            "kind": "pixel-grid",
            "gridSize": 16,
            "toolbar": true,
            "brushRadius": 1.2,
            "bridgeExpr": "bridge:pixels",
            "dispatch": "paintPixel",
            "onEndDispatch": "paintEnd",
            "clearDispatch": "clearPad"
          }
        },
        {
          "type": "col",
          "flex": 1,
          "minWidth": 185,
          "justify": "between",
          "gap": 8,
          "children": [
            {
              "type": "status",
              "status": {
                "variant": "hero",
                "heroExpr": "bridge:predictedDigit",
                "heroSubExpr": "bridge:confidencePct",
                "captionExpr": "bridge:sourceCaption"
              }
            },
            {
              "type": "output",
              "output": {
                "label": "",
                "expr": "bridge:top4Probs",
                "kind": "bar-list",
                "style": "monochrome",
                "maxItems": 4,
                "pct": true,
                "decimals": 1
              }
            },
            {
              "type": "row",
              "gap": 6,
              "align": "center",
              "children": [
                {
                  "type": "actions",
                  "items": [
                    { "label": "▶ Trace Flow", "kind": "dispatch", "target": "traceFlow", "tone": "accent" }
                  ]
                },
                { "type": "text", "text": "Draw any digit 0-9", "muted": true }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

[Walk through the forward pass](frame:inference) · [Try Sigmoid squash](frame:inference?scenario=sigmoid_squash)

---

## 2. How the Network Connects (Architecture Map)

Click any layer below to zoom directly into its live feature maps, `3x3` convolution kernels, and exact synaptic links on the canvas:

```diagram
title: SoupConv-Live · 2-Layer CNN Connectome
direction: down
pinned: false
nodes:
  - id: pad    | 16x16 Pixel Pad      | sub: 256 pixels -> right-edge bus  | tone: muted | focus: stage:input  | match: stage:input
  - id: conv1  | Conv1 (6 x 3x3)      | sub: 6 edge maps · 10,584 links    | tone: muted | focus: stage:conv1  | match: stage:conv1
  - id: pool1  | MaxPool1 (2x2)       | sub: 7x7 strongest winners         | tone: muted | focus: stage:pool1  | match: stage:pool1
  - id: conv2  | Conv2 (12 x 3x3x6)   | sub: 12 shape maps · 16,200 links  | tone: muted | focus: stage:conv2  | match: stage:conv2
  - id: pool2  | MaxPool2 -> 48 Nodes | sub: 48 aligned concept neurons    | tone: muted | focus: stage:pool2  | match: stage:pool2
  - id: out    | Softmax 0-9 & Result | sub: 480 dense votes -> winner     | tone: pine  | focus: stage:output | match: stage:output, stage:fc
edges:
  - pad -> conv1 -> pool1 -> conv2 -> pool2 -> out
  - out -.-> conv1 [label="Backprop dL/dw", style=tied]
```

> [!TIP] Two Complementary Frames
> - **[Frame 1: Inference](frame:inference)** runs inline pretrained MNIST weights (`1,210` Float32 parameters) so you can draw digits, ablate `F0` to `F5` kernels, and trace live neural paths immediately offline.
> - **[Frame 2: Training](frame:training)** starts untrained at **Step 0** (seeded `randn` noise, cross-entropy loss near `2.30`) so you can step through analytical backpropagation, watch Filter Birth, and explore the live 3D loss surface.

---

## 3. Train From Scratch & Scrub Through Time

Press **`▶ Train`** on **[Frame 2: Training](frame:training)** to watch random filters organize via analytical backpropagation while loss drops. Drag the **Training Timeline** anytime to travel backward to Step 0 noise and forward to convergence.

```lab
{
  "mode": "tensorGraph",
  "title": "Live Training Timeline & Gradient Descent",
  "sections": [
    {
      "type": "status",
      "status": {
        "variant": "hero",
        "titleExpr": "bridge:stepLabel",
        "badgeExpr": "bridge:stageName",
        "badgeActiveExpr": "bridge:stageActive",
        "metricsExpr": "bridge:trainMetrics"
      }
    },
    {
      "type": "output",
      "output": {
        "label": "TRAINING TIMELINE",
        "expr": "bridge:activeCheckpointIdx",
        "kind": "timeline",
        "min": 0,
        "maxExpr": "bridge:checkpointsMaxIdx",
        "step": 1,
        "subtitleExpr": "bridge:timelineSubtitle",
        "onChangeDispatch": "restoreCheckpoint",
        "milestones": ["Step 0 · Noise", "Edges Emerge", "bridge:timelineEndLabel"]
      }
    },
    {
      "type": "row",
      "gap": 6,
      "align": "center",
      "children": [
        {
          "type": "actions",
          "items": [
            { "label": "▶ Train", "activeLabel": "⏸ Pause", "activeExpr": "bridge:training", "kind": "dispatch", "target": "toggleTrain", "tone": "accent", "solid": true }
          ]
        },
        {
          "type": "input",
          "input": {
            "param": "speed",
            "kind": "choice",
            "style": "pills",
            "bridgeExpr": "bridge:speed",
            "dispatch": "setSpeed",
            "choiceOptions": [
              { "value": 1, "label": "1x" },
              { "value": 10, "label": "10x" },
              { "value": 100, "label": "100x" }
            ]
          }
        },
        {
          "type": "actions",
          "items": [
            { "label": "Step Detail ->", "kind": "dispatch", "target": "advanceSubStep" },
            { "label": "Reset", "kind": "dispatch", "target": "resetTrain" }
          ]
        }
      ]
    },
    {
      "type": "col",
      "gap": 5,
      "children": [
        {
          "type": "input",
          "input": {
            "param": "subStepPhase",
            "kind": "choice",
            "style": "grid",
            "cols": 4,
            "bridgeExpr": "bridge:subStepPhase",
            "dispatch": "setSubStepPhase",
            "choiceOptions": [
              { "value": "forward", "label": "1. Forward", "tone": "accent" },
              { "value": "loss", "label": "2. Loss", "tone": "danger" },
              { "value": "backward", "label": "3. Backprop", "tone": "violet" },
              { "value": "update", "label": "4. GD Step", "tone": "accent" }
            ]
          }
        },
        { "type": "text", "expr": "bridge:subPhaseDesc", "muted": true }
      ]
    }
  ]
}
```

[Try Vanishing Gradients (Sigmoid)](frame:training?scenario=vanishing_sigmoid) · [Try Exploding Learning Rate](frame:training?scenario=exploding_lr)

---

## 4. Explore Core Neural Network Mechanisms

Click any scenario below to trigger the mechanism or failure mode directly on the live canvas:

```lab
{
  "mode": "tensorGraph",
  "title": "Interactive Neural Network Scenarios",
  "sections": [
    {
      "type": "cards",
      "items": [
        {
          "id": "forward",
          "title": "Forward Pass (Pixels -> Prediction)",
          "subtitle": "Watch brushstroke pixels sweep through Conv1 edge maps, MaxPool winners, and Softmax bars.",
          "badge": "▶ Play",
          "activeExpr": "bridge:scenarioActive.forward",
          "action": { "label": "▶ Play", "kind": "dispatch", "target": "runScenario", "payload": { "id": "forward" } }
        },
        {
          "id": "backprop",
          "title": "Backpropagation (Blame Flowing Backward)",
          "subtitle": "Pause on a live mistake and trace exact gradients dL/dw flowing right -> left across all 1,210 weights.",
          "badge": "▶ Play",
          "activeExpr": "bridge:scenarioActive.backprop",
          "action": { "label": "▶ Play", "kind": "dispatch", "target": "runScenario", "payload": { "id": "backprop" } }
        },
        {
          "id": "gd3d",
          "title": "3D Gradient Descent (Roll Into the Valley)",
          "subtitle": "Watch the green ball slide down the real 1,210-D cross-entropy surface as edge filters crystallize from noise.",
          "badge": "▶ Run 10x",
          "activeBadge": "⏸ Pause",
          "activeExpr": "bridge:scenarioActive.gd3d",
          "action": { "label": "▶ Run 10x", "kind": "dispatch", "target": "runScenario", "payload": { "id": "gd3d" } }
        },
        {
          "id": "weights2",
          "title": "2-Weight Slice (Explore w_a, w_b Directly)",
          "subtitle": "Freeze 1,208 weights, highlight 2 live links in gold, and drag the 3D ball to warp predictions live.",
          "badge": "▶ Inspect",
          "activeBadge": "1,210-D View",
          "activeExpr": "bridge:scenarioActive.weights2",
          "action": { "label": "▶ Inspect", "kind": "dispatch", "target": "runScenario", "payload": { "id": "weights2" } }
        },
        {
          "id": "vanishing",
          "title": "Vanishing Gradients (Sigmoid vs. ReLU)",
          "subtitle": "Switch to Sigmoid and inspect Per-Layer Gradient Health to watch early Conv1 gradients starve near zero.",
          "badge": "▶ Break",
          "activeBadge": "Restore ReLU",
          "activeExpr": "bridge:scenarioActive.vanishing",
          "action": { "label": "▶ Break", "kind": "dispatch", "target": "runScenario", "payload": { "id": "vanishing" } }
        },
        {
          "id": "exploding",
          "title": "Exploding Learning Rate (eta = 0.45)",
          "subtitle": "Overshoot the valley walls: crank eta 50x higher and watch loss bounce wildly on the 3D surface.",
          "badge": "▶ Break",
          "activeBadge": "Restore eta=0.008",
          "activeExpr": "bridge:scenarioActive.exploding",
          "action": { "label": "▶ Break", "kind": "dispatch", "target": "runScenario", "payload": { "id": "exploding" } }
        },
        {
          "id": "ablation",
          "title": "Brain Surgery & Filter Ablation (Kill F0, F1)",
          "subtitle": "Ablate two Conv1 edge filters live to watch accuracy drop, then re-enable or retrain survivors.",
          "badge": "▶ Ablate",
          "activeBadge": "Heal Filters",
          "activeExpr": "bridge:scenarioActive.ablation",
          "action": { "label": "▶ Ablate", "kind": "dispatch", "target": "runScenario", "payload": { "id": "ablation" } }
        }
      ]
    }
  ]
}
```

---

## 5. How Real 1,210-Dimensional Gradient Descent Works in 3D

A neural network navigates a **1,210-dimensional loss surface** $\mathcal{L}(W)$ where every weight is its own axis:

$$W_{t+1} = W_t - \eta \cdot \nabla_W \mathcal{L}(W_t)$$

In **[Frame 2's 3D Gradient Descent Landscape](focus:stage:landscape3d)**, OpenSoup evaluates the real cross-entropy loss of the live CNN across two switchable 2D slices of $\mathbb{R}^{1210}$ (`1,210-D Plane` along the optimization vector and orthogonal gradient, or `2 Weights` freezing 1,208 weights to inspect two synaptic connections directly). Drag the green ball uphill on the 3D surface to warp all 1,210 weights live and watch predictions collapse, then drop it back into the valley.
