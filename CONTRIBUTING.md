# Contributing to OpenSoup

Thank you for contributing to OpenSoup. Every reference exemplar, compiler gate, and skill rule exists to keep generated computational notebooks accurate, interactive, and visually calm.

## Repository Layout

- `skills/opensoup/SKILL.md`: Thin coding-agent router, one-shot workflow, and anti-slop rules.
- `skills/opensoup/bin/opensoup.mjs`: Zero-external standalone deterministic compiler and offline HTML builder (built from `@opensoup/core` + OpenSoup CLI).
- `skills/opensoup/assets/viewer.html.gz`: Gzip-compressed single-file offline interactive viewer template.
- `skills/opensoup/references/`: Modular progressive-disclosure authoring guides with verified float64 exemplars.
- `skills/opensoup/agents/openai.yaml`: OpenAI Codex / ChatGPT skill descriptor.
- `.claude-plugin/`, `.codex-plugin/`, `.factory-plugin/`, `.qoder-plugin/`, `commands/`: Multi-host plugin manifests and slash commands.
- `scripts/verify-skill.mjs`: Zero-dependency Node >= 20 verification gate (manifest sync, hygiene, secret scan, exemplar checks, and isolated `/tmp` execution).

## Local Verification Gate

Before opening a pull request, run:

```bash
node scripts/verify-skill.mjs
```

This checks:
1. Multi-host manifest schema and synchronized versions across all plugins and `SKILL.md`.
2. LF line endings, broken local Markdown links, and zero em dashes (U+2014).
3. Zero leaked secrets, `.env` files, or personal machine paths.
4. True isolated `/tmp` zero-`node_modules` execution of `skills/opensoup/bin/opensoup.mjs` (version, guide, start, strict build, and dead-param rejection).
5. Strict compiler validation (`check --strict`) of every full JSON notebook exemplar inside `skills/opensoup/references/*.md`.

## License

All contributions are licensed under the MIT License ([LICENSE](LICENSE)).
