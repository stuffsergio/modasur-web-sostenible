# AGENTS.md — repositorio modasur-web-sostenible

Este repositorio distribuye el **Agent Skill** homónimo para Cursor, Claude Code, GitHub Copilot y OpenAI Codex.

## Desarrollo del skill

```bash
npm install
node modasur-web-sostenible/scripts/prepare-demo.mjs
MODASUR_SKIP_LIGHTHOUSE=1 npm run modasur:checks -- --target examples/demo
node modasur-web-sostenible/scripts/generate-report.mjs --target examples/demo --output docs/informe-ejemplo.md \
  --implementation-output docs/informe_implementacion-ejemplo.md
npm test   # autotest: informe.md + informe_implementacion.md + comparativa baseline + comentario de PR
```

## Instalación en otro proyecto

```bash
./install/install.sh /ruta/al/proyecto-cliente copy
```

## Reglas para agentes

- No inventar estadísticas; citar `modasur-web-sostenible/references/fuentes.md`.
- Scripts primero, LLM después (ver `references/ia-sostenible.md`).
- `generate-report.mjs` genera `informe.md` (ejecutivo + ODS) **y** `informe_implementacion.md` (prompt para el siguiente agente). Si recibes un `informe_implementacion.md` (o el desplegable «Prompt listo para el siguiente agente» de un PR), **es tu instrucción**: aplica las tareas en orden (bloqueantes primero), verifica con los comandos del propio archivo y regenera los informes hasta que diga «Sin correcciones pendientes».
- Respuestas al usuario del cliente en **español (España)**.