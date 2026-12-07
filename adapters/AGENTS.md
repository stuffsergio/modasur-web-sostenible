# AGENTS.md — proyecto con ModaSur web sostenible

## Prioridad de trabajo

1. Ejecuta **scripts deterministas** del skill `modasur-web-sostenible` antes de usar el modelo para mediciones.
2. Objetivo cliente: **ModaSur Online S.L.** — e-commerce sostenible, accesible y conforme RGPD/AEPD.

## Comandos

```bash
npm install
node modasur-web-sostenible/scripts/run-checks.mjs --target <ruta-web> [--url http://127.0.0.1:PUERTO]
node modasur-web-sostenible/scripts/generate-report.mjs --target <ruta-web> --output .modasur-reports/informe.md
```

## Convenciones

- Presupuesto de peso por defecto: **1024 KB** (`modasur-sostenible.config.json`).
- Medios nuevos: WebP/AVIF, lazy loading, sin autoplay.
- Cookies: botones Aceptar/Rechazar equivalentes; ver `modasur-web-sostenible/assets/cookie-banner.html`.
- Chatbot: máximo 3 mensajes automatizados; luego derivación humana.

## Skill

Activa el skill **modasur-web-sostenible** (`.agents/skills/`, `.cursor/skills/`, `.claude/skills/` o `.github/skills/` según tu herramienta).