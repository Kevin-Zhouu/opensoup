---
description: Upgrade a static Mermaid, draw.io, or PlantUML diagram into an interactive OpenSoup HTML notebook
argument-hint: <file path or pasted diagram>
---

Use the `opensoup` skill and read `skills/opensoup/references/upgrade-mermaid-and-codebase.md` to upgrade the provided static diagram into an interactive OpenSoup HTML notebook: $ARGUMENTS

1. Preserve the real actors, components, and relationships from the source diagram.
2. Transform the static topology into 4 to 8 sequential animated `steps` showing cause and effect over time.
3. Add 1 to 2 live `params` and 1 to 2 counterfactual failure or edge-case `scenarios` that a static diagram cannot express.
4. Validate strictly (`check --strict --inspect`), write concise linked notes (`.md`, zero em dashes), and build one standalone offline `.html` file (`build --open`).
