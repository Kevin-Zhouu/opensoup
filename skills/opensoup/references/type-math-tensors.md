# Matrix & Tensor Computation (`--kind matrix`)

Use `math.tensors` when matrix structure itself is the insight: self-attention score matrices, softmax normalization, matrix multiplication, transpose, scaling, or small convolution kernels (`2x2` to `4x4`).

## Visual Craft Rules
- **Keep Matrices Compact:** Use `2x2`, `3x2`, or `3x3` dimensions so every float64 cell stays legible without tiny zoom-out.
- **Exact Tensor Ops:** `input` (2D numeric `values`), `fill` (formula `expr` using row `i`, col `j`, and `params`), `transpose` (`of`), `matmul` (`a`, `b`), `scale` (`of`, `by`), `mul` (`a`, `b`), `add` (`a`, `b`), `softmax` (`of`, optional `by` temperature), `sum` (`of`, `over: "rows" | "cols"`).
- **Use `compute` Verb:** Animate matrix tensors with `{"compute": "id"}` or `{"compute": ["id1", "id2"]}` (never `reveal` on matrix tensors).
- **Silent Compute When Plot Leads:** If a hero plot explains the geometry, add `"silent": true` on `math` so raw tables stay hidden while powering hover provenance and plot expressions.

## Verified Float64 Exemplar: Scaled Dot-Product Attention

```json
{
  "title": "Scaled Dot-Product Attention",
  "subtitle": "How scaling by sqrt(d_k) keeps softmax weights sharp without saturating",
  "summary": "Computes live float64 query-key dot products, scaling, row-wise softmax weights, and value mixing across 3 tokens.",
  "trust": "computed",
  "stages": [
    { "id": "qk", "title": "Queries & Keys" },
    { "id": "score", "title": "Dot-Product Scores" },
    { "id": "attn", "title": "Softmax & Output" }
  ],
  "params": [
    { "id": "scale_div", "label": "Scale divisor", "type": "number", "default": 1.41, "min": 0.4, "max": 3.0, "step": 0.1 }
  ],
  "math": {
    "tensors": [
      {
        "id": "Q",
        "op": "input",
        "shape": [3, 2],
        "values": [[1.4, 0.2], [0.1, 1.3], [1.0, 1.0]],
        "stage": "qk",
        "title": "Q",
        "caption": "queries"
      },
      {
        "id": "K",
        "op": "input",
        "shape": [3, 2],
        "values": [[1.5, 0.1], [0.2, 1.4], [0.9, 0.9]],
        "stage": "qk",
        "title": "K",
        "caption": "keys"
      },
      {
        "id": "V",
        "op": "input",
        "shape": [3, 2],
        "values": [[2.0, 0.0], [0.0, 2.0], [1.0, 1.0]],
        "stage": "qk",
        "title": "V",
        "caption": "values"
      },
      {
        "id": "KT",
        "op": "transpose",
        "of": "K",
        "stage": "score",
        "title": "K^T",
        "caption": "transposed"
      },
      {
        "id": "S",
        "op": "matmul",
        "a": "Q",
        "b": "KT",
        "stage": "score",
        "title": "Q K^T",
        "caption": "scores"
      },
      {
        "id": "Scaled",
        "op": "scale",
        "of": "S",
        "by": "1 / scale_div",
        "stage": "attn",
        "title": "Scaled",
        "caption": "rescaled"
      },
      {
        "id": "A",
        "op": "softmax",
        "of": "Scaled",
        "stage": "attn",
        "title": "Attention A",
        "caption": "weights"
      },
      {
        "id": "Out",
        "op": "matmul",
        "a": "A",
        "b": "V",
        "stage": "attn",
        "title": "A V",
        "caption": "output"
      }
    ]
  },
  "equations": [
    {
      "id": "eq_attn",
      "caption": "Scaled dot-product attention",
      "tex": "\\mathrm{Attn}(Q,K,V) = \\mathrm{softmax}\\!\\left(\\frac{Q K^{\\top}}{s}\\right) V",
      "near": "Out",
      "place": "below"
    }
  ],
  "steps": [
    {
      "stage": "qk",
      "title": "Load token queries, keys, and values",
      "watch": "Matrices Q, K, and V encode 3 tokens.",
      "explain": "Each row represents one token projected into Q, K, and V spaces.",
      "do": [{ "compute": ["Q", "K", "V"] }]
    },
    {
      "stage": "score",
      "title": "Transpose key matrix",
      "watch": "K flips into K^T so columns align with queries.",
      "explain": "Transposing keys prepares all pairwise dot products in one matmul.",
      "do": [{ "compute": "KT" }]
    },
    {
      "stage": "score",
      "title": "Compute raw query-key dot products",
      "watch": "Q multiplies K^T to score every token pair.",
      "explain": "Aligned query-key vectors produce high inner products.",
      "do": [{ "compute": "S" }]
    },
    {
      "stage": "attn",
      "title": "Scale scores by divisor",
      "watch": "Scores rescale by 1 / {{fixed(scale_div,2)}}.",
      "explain": "Dividing by sqrt(d_k) keeps logits out of flat softmax regions.",
      "do": [{ "compute": "Scaled" }, { "highlight": "eq_attn" }]
    },
    {
      "stage": "attn",
      "title": "Normalize each row via softmax",
      "watch": "Attention matrix A turns rows into probability weights.",
      "explain": "Every row sums to 1 and selects which tokens matter most.",
      "do": [{ "compute": "A" }]
    },
    {
      "stage": "attn",
      "title": "Mix token values by attention weights",
      "watch": "Output A * V blends value rows by weight.",
      "explain": "Each output token becomes a weighted average of all token values.",
      "do": [{ "compute": "Out" }]
    }
  ],
  "scenarios": [
    {
      "id": "sqrt_dk",
      "title": "Balanced Scaling (sqrt(2))",
      "description": "Standard sqrt(d_k) divisor keeps gradients healthy and selective.",
      "params": { "scale_div": 1.41 }
    },
    {
      "id": "unscaled",
      "title": "Under-Scaled Saturation",
      "description": "Small divisor pushes softmax toward near-one-hot saturation.",
      "params": { "scale_div": 0.4 }
    },
    {
      "id": "over_scaled",
      "title": "Over-Scaled Blur",
      "description": "Large divisor flattens attention weights toward uniform averaging.",
      "params": { "scale_div": 3.0 }
    }
  ]
}
```
