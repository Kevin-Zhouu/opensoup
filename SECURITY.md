# Security Policy

## Supported Versions

Security fixes are applied to the latest commit on the `main` branch of `Kevin-Zhouu/opensoup`.

## Reporting a Vulnerability Privately

Please report suspected security vulnerabilities privately through [GitHub Security Advisories](https://github.com/Kevin-Zhouu/opensoup/security/advisories/new). Do not open public issues, pull requests, or social posts for undisclosed vulnerabilities.

Please include:
- The affected file, CLI command, parser, renderer, or export path
- A concise description of impact and required preconditions
- Minimal reproduction steps or proof of concept
- A suggested mitigation if you have one

## Security Model of OpenSoup & Standalone HTML Exports

- **Zero Arbitrary Code Execution in Specs:** OpenSoup specs are declarative JSON compiled by a sandboxed float64 expression parser and static validator (`validateSpec`). Specs never execute user JavaScript via `eval` or `new Function`.
- **XSS-Safe Standalone HTML Embedding:** Inline notebook payloads embedded by `opensoup build` and `opensoup export` escape `<`, `>`, `&`, `U+2028`, and `U+2029` so untrusted titles or Markdown notes cannot break out of `<script>`.
- **Zero Secrets & Offline Execution:** The bundled `skills/opensoup/` compiler and offline viewer require zero API keys, zero credentials, and zero outbound network requests.

Thank you for helping keep OpenSoup and its users safe.
