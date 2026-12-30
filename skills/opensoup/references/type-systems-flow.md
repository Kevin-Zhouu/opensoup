# Systems, Protocols & Architecture Flows (`--kind flow`)

Use `flow` for distributed systems, APIs, queues, caches, authentication protocols, Kubernetes/cloud architectures, incident postmortems, and codebase request lifecycles.

## Visual Craft Rules
- **Zones Create Instant Hierarchy:** Group components into 2 to 4 vertical `zones` with semantic tones (`caller`, `safety`, `platform`, `storage`, `secret`, `adversary`, `transport`, `observe`).
- **Typed Conversations:** Declare one edge per node pair (`https`, `grpc`, `tcp`, `queue`, `data`, `credential`, `approval`, `lookup`, `audit`, `attack`). Replies travel backwards automatically via `{"call": "b->a", "label": "..."}`.
- **Spotlight Motion:** Animate cause and effect with `call`, `block` (`{"block": "a->b", "reason": "..."}`), `badge` (`{"badge": "id", "glyph": "ok|warn|fail|lock|bug", "text": "..."}`), `status`, `gate`, and `beat`.
- **Branch Failures in `scenarios`:** Keep `main.steps` on ONE clean path. Put retries, timeouts, cache misses, split-brain, or rejected auth tokens in `scenarios` using `params` overrides or custom `scenario.steps`.
- **Honest Trust:** Flow replays are authored simulations: always set `"trust": "simulated"` (or `"narrated"` for documented incidents with sources).

## Verified Exemplar: Circuit Breaker Service Protection

```json
{
  "title": "Circuit Breaker Service Protection",
  "subtitle": "Fail fast during downstream outages to prevent thread-pool exhaustion",
  "summary": "Traces normal proxied traffic vs open-circuit fail-fast protection when downstream latency spikes.",
  "trust": "simulated",
  "stages": [
    { "id": "request", "title": "Incoming Request" },
    { "id": "check", "title": "Breaker Guard" },
    { "id": "downstream", "title": "Downstream Call" },
    { "id": "reply", "title": "Caller Response" }
  ],
  "params": [
    { "id": "error_rate", "label": "Downstream error %", "type": "number", "default": 5, "min": 0, "max": 90, "step": 5 }
  ],
  "state": { "open_trips": 0, "served": 0, "blocked": 0 },
  "derived": { "tripped": "error_rate >= 50 ? 1 : 0" },
  "flow": {
    "zones": [
      { "id": "z_caller", "label": "Caller", "tone": "caller" },
      { "id": "z_guard", "label": "Gateway Guard", "tone": "safety" },
      { "id": "z_backend", "label": "Downstream", "tone": "storage" }
    ],
    "nodes": [
      { "id": "client", "label": "API Client", "role": "Sends order requests", "zone": "z_caller", "facts": ["served={{served}}"] },
      { "id": "breaker", "label": "Circuit Breaker", "role": "Tracks rolling error rate", "zone": "z_guard", "facts": ["err={{error_rate}}%", "trips={{open_trips}}"] },
      { "id": "fallback", "label": "Cached Fallback", "role": "Returns degraded response", "zone": "z_guard", "facts": ["blocked={{blocked}}"] },
      { "id": "inventory", "label": "Inventory DB", "role": "Authoritative stock store", "zone": "z_backend", "facts": ["err={{error_rate}}%"] }
    ],
    "edges": [
      { "id": "e_in", "from": "client", "to": "breaker", "type": "https", "label": "GET /stock" },
      { "id": "e_db", "from": "breaker", "to": "inventory", "type": "grpc", "label": "Query stock" },
      { "id": "e_fb", "from": "breaker", "to": "fallback", "type": "lookup", "label": "Read stale cache" }
    ]
  },
  "steps": [
    {
      "stage": "request",
      "title": "Client requests stock level",
      "watch": "API Client sends GET /stock to Circuit Breaker.",
      "explain": "All downstream calls pass through the gateway breaker proxy.",
      "do": [{ "call": "client->breaker", "label": "GET /stock", "glyph": "lock" }]
    },
    {
      "stage": "check",
      "title": "Breaker checks rolling failure rate",
      "watch": "Error rate {{error_rate}}% stays under 50% threshold.",
      "explain": "Closed state permits traffic while sampling failure ratio.",
      "do": [{ "badge": "breaker", "glyph": "ok", "text": "CLOSED" }]
    },
    {
      "stage": "downstream",
      "title": "Forward call to Inventory DB",
      "watch": "Breaker invokes Inventory DB over gRPC.",
      "explain": "Healthy downstream responds before request timeout expires.",
      "do": [{ "call": "breaker->inventory", "label": "SELECT qty", "glyph": "data" }]
    },
    {
      "stage": "downstream",
      "title": "Inventory DB returns live row",
      "watch": "Inventory DB replies with authoritative quantity 42.",
      "explain": "Downstream confirms healthy read within latency SLA.",
      "do": [{ "call": "inventory->breaker", "label": "qty=42", "glyph": "check" }, { "badge": "inventory", "glyph": "ok", "text": "200 OK" }]
    },
    {
      "stage": "reply",
      "title": "Refresh fallback cache snapshot",
      "watch": "Breaker updates Cached Fallback with fresh stock count.",
      "explain": "Keeping a warm fallback readies fast degradation if failures spike.",
      "do": [{ "call": "breaker->fallback", "label": "cache qty=42", "glyph": "data" }, { "badge": "fallback", "glyph": "ok", "text": "WARM" }]
    },
    {
      "stage": "reply",
      "title": "Return live stock to client",
      "watch": "API Client receives fresh stock count and increments served.",
      "explain": "Successful completion keeps the circuit closed for future calls.",
      "do": [{ "let": { "served": "1" } }, { "call": "breaker->client", "label": "200 qty=42", "glyph": "check" }, { "badge": "client", "glyph": "ok", "text": "FRESH" }]
    }
  ],
  "invariants": [
    { "label": "Served count stays non-negative", "expr": "served >= 0" }
  ],
  "scenarios": [
    {
      "id": "closed",
      "title": "Closed (Healthy)",
      "description": "Low downstream error rate lets traffic flow directly to Inventory DB.",
      "params": { "error_rate": 5 }
    },
    {
      "id": "open_trip",
      "title": "Open (Fail Fast)",
      "description": "High error rate trips the breaker and routes directly to fallback cache.",
      "params": { "error_rate": 80 },
      "steps": [
        {
          "stage": "request",
          "title": "Client requests stock during outage",
          "watch": "API Client sends GET /stock during downstream spike.",
          "explain": "Caller traffic continues arriving while Inventory DB degrades.",
          "do": [{ "call": "client->breaker", "label": "GET /stock", "glyph": "lock" }]
        },
        {
          "stage": "check",
          "title": "Error rate trips breaker open",
          "watch": "Breaker sees {{error_rate}}% failures and trips OPEN.",
          "explain": "Exceeding 50% failure rate stops cascading queue buildup.",
          "do": [{ "let": { "open_trips": "1" } }, { "badge": "breaker", "glyph": "fail", "text": "OPEN" }]
        },
        {
          "stage": "downstream",
          "title": "Block call to overloaded DB",
          "watch": "Shield blocks gRPC call before touching Inventory DB.",
          "explain": "Failing fast sheds load so the struggling backend can recover.",
          "do": [{ "let": { "blocked": "1" } }, { "block": "breaker->inventory", "reason": "circuit open" }]
        },
        {
          "stage": "reply",
          "title": "Read stale snapshot from fallback",
          "watch": "Breaker fetches cached quantity without waiting on DB.",
          "explain": "Local fallback avoids piling up blocked worker threads.",
          "do": [{ "call": "breaker->fallback", "label": "read cached", "glyph": "data" }, { "badge": "fallback", "glyph": "warn", "text": "DEGRADED" }]
        },
        {
          "stage": "reply",
          "title": "Return fast degraded reply",
          "watch": "Client receives cached snapshot in under 2ms.",
          "explain": "Graceful fallback keeps checkout responsive during backend recovery.",
          "do": [{ "let": { "served": "1" } }, { "call": "breaker->client", "label": "200 (cached)", "glyph": "mail" }, { "beat": "bad" }]
        }
      ]
    }
  ]
}
```
