# AGENTS.md — repositorio modasur-web-sostenible

Este repositorio distribuye el **Agent Skill** homónimo para Cursor, Claude Code, GitHub Copilot y OpenAI Codex.

## Desarrollo del skill

```bash
npm install
node modasur-web-sostenible/scripts/prepare-demo.mjs
MODASUR_SKIP_LIGHTHOUSE=1 npm run modasur:checks -- --target examples/demo
node modasur-web-sostenible/scripts/generate-report.mjs --target examples/demo --output docs/informe-ejemplo.md
```

## Instalación en otro proyecto

```bash
./install/install.sh /ruta/al/proyecto-cliente copy
```

## Reglas para agentes

- No inventar estadísticas; citar `modasur-web-sostenible/references/fuentes.md`.
- Scripts primero, LLM después (ver `references/ia-sostenible.md`).
- Respuestas al usuario del cliente en **español (España)**.