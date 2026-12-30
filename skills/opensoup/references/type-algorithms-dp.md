# Algorithms, Array Pointers & DP Tables (`--kind math`)

Use `math.tensors` with `"view": "array"` (1D) or `"view": "table"` (2D) bound to live `state` variables whenever teaching pointer algorithms, sorting, sliding windows, or dynamic programming.

## Visual Craft Rules
- **Bind Arrays to Live State:** Set `"bind": "arr"`, `"pointers": { "L": "L", "mid": "mid", "R": "R" }`, and `"window": ["L", "R"]` so pointers glide smoothly as state mutates.
- **Step Depth (`>= 7` Active Steps for Algorithms):** Every step must move a bound pointer (`L`, `R`, `mid`), shrink the highlighted `window`, or mutate visible array cells across the default scenario.
- **2D DP Tables:** Use `"view": "table"`, `"cursor": ["i", "j"]`, and `"deps": [["i-1", "j"], ["i", "j-1"]]` so the engine highlights dependency arrows automatically.
- **Encode True Loop Invariants:** Always include `invariants` (`L <= R`) checked after every step of every scenario.

## Verified Float64 Exemplar: Binary Search Interval Halving

```json
{
  "title": "Binary Search Interval Halving",
  "subtitle": "Watch L, mid, and R eliminate half of the remaining sorted cells each probe",
  "summary": "Live float64 trace of binary search bounds narrowing onto a chosen target in a 15-element sorted array.",
  "trust": "computed",
  "stages": [
    { "id": "probe1", "title": "First Halving" },
    { "id": "probe2", "title": "Second Halving" },
    { "id": "converge", "title": "Exact Match" }
  ],
  "params": [
    { "id": "target", "label": "Target value", "type": "choice", "default": 37, "options": [14, 37, 60] }
  ],
  "state": {
    "arr": [2, 5, 8, 11, 14, 18, 21, 25, 29, 33, 37, 41, 46, 52, 60],
    "L": 0,
    "R": 14,
    "mid": 0
  },
  "math": {
    "tensors": [
      {
        "id": "nums",
        "title": "Sorted Array (15 items)",
        "op": "input",
        "values": [[2, 5, 8, 11, 14, 18, 21, 25, 29, 33, 37, 41, 46, 52, 60]],
        "view": "array",
        "bind": "arr",
        "pointers": { "L": "L", "mid": "mid", "R": "R" },
        "window": ["L", "R"]
      }
    ]
  },
  "steps": [
    {
      "stage": "probe1",
      "title": "Probe center index 7",
      "watch": "mid jumps to index 7 (value 25) across [0, 14].",
      "explain": "Testing the midpoint splits all 15 sorted candidates evenly.",
      "do": [{ "let": { "mid": "floor((L + R) / 2)" } }, { "highlight": "nums" }]
    },
    {
      "stage": "probe1",
      "title": "Discard first eliminated half",
      "watch": "Window halves to [{{L}}, {{R}}] toward target={{target}}.",
      "explain": "Sorted order eliminates 8 candidates in a single comparison.",
      "do": [{ "let": { "L": "target > arr[mid] ? mid + 1 : L", "R": "target < arr[mid] ? mid - 1 : R" } }]
    },
    {
      "stage": "probe2",
      "title": "Probe second midpoint",
      "watch": "mid moves to index {{mid}} (value {{arr[mid]}}).",
      "explain": "Only 7 cells remain in the active search window.",
      "do": [{ "let": { "mid": "floor((L + R) / 2)" } }]
    },
    {
      "stage": "probe2",
      "title": "Discard second eliminated half",
      "watch": "Window tightens to [{{L}}, {{R}}] around target={{target}}.",
      "explain": "A second comparison cuts the window down to 3 cells.",
      "do": [{ "let": { "L": "target > arr[mid] ? mid + 1 : L", "R": "target < arr[mid] ? mid - 1 : R" } }]
    },
    {
      "stage": "converge",
      "title": "Probe third midpoint",
      "watch": "mid tests index {{mid}} (value {{arr[mid]}}).",
      "explain": "Three probes reduce 15 elements down to one final side.",
      "do": [{ "let": { "mid": "floor((L + R) / 2)" } }]
    },
    {
      "stage": "converge",
      "title": "Collapse bounds to single cell",
      "watch": "Window collapses to [{{L}}, {{R}}].",
      "explain": "Only one candidate index remains consistent with every comparison.",
      "do": [{ "let": { "L": "target > arr[mid] ? mid + 1 : L", "R": "target < arr[mid] ? mid - 1 : R" } }]
    },
    {
      "stage": "converge",
      "title": "Lock onto exact target cell",
      "watch": "Pointer mid hits index {{mid}} (value {{arr[mid]}}).",
      "explain": "O(log2 n) halving locates any item in 15 cells within 4 probes.",
      "do": [{ "let": { "mid": "floor((L + R) / 2)" } }, { "highlight": "nums" }]
    }
  ],
  "invariants": [
    { "label": "Window bounds stay ordered", "expr": "L <= R" }
  ],
  "scenarios": [
    { "id": "mid_upper", "title": "Zig-Zag to 37", "description": "Target 37 goes right, then left, then right onto index 10.", "params": { "target": 37 } },
    { "id": "mid_lower", "title": "Zig-Zag to 14", "description": "Target 14 goes left, then right, then left onto index 4.", "params": { "target": 14 } },
    { "id": "far_right", "title": "Max Edge (60)", "description": "Target 60 drives L all the way to the rightmost cell.", "params": { "target": 60 } }
  ]
}
```
