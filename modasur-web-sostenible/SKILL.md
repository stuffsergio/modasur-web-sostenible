---
name: modasur-web-sostenible
description: Auditoría y desarrollo web sostenible para e-commerce español (ModaSur Online). Usa cuando añadas medios, cookies, chatbot/FAQ, hosting, accesibilidad WCAG 2.2, presupuesto de peso de página, Lighthouse, CO₂ o backlog Scrum de campañas. Ejecuta primero los scripts en scripts/; usa el LLM solo para redactar textos legales, copys o refinamiento UX.
license: MIT
compatibility: Node.js 20+, npm. Opcional Chrome headless para Lighthouse. Red para fuentes externas citadas, no obligatoria en comprobaciones locales.
metadata:
  author: Sergio Pérez Montalvo
  cliente: ModaSur Online S.L.
  version: "1.0"
  curso: 1º DAW Sostenibilidad
---

# ModaSur — desarrollo web sostenible

Skill derivado del **Informe de Diagnóstico ModaSur Online S.L.** (45 empleados). Organiza el trabajo en **5 bloques** alineados con los problemas auditados.

## Principio de IA sostenible (obligatorio)

1. **Scripts deterministas** (`scripts/run-checks.mjs`, `compress-media.mjs`, informes).
2. **LLM solo** donde aporta valor: redacción FAQ, textos del banner cookies, mensajes del chatbot, descripción de ítems de backlog.
3. No sustituyas mediciones (Lighthouse, contraste, peso) por estimaciones del modelo.

## Flujo rápido

```bash
npm install
node modasur-web-sostenible/scripts/run-checks.mjs --target <carpeta-web> [--url http://localhost:PUERTO]
node modasur-web-sostenible/scripts/generate-report.mjs --target <carpeta-web> --output informe.md
```

Configura presupuestos en `modasur-sostenible.config.json` (por defecto **1024 KB**; contexto Almanac 2025 en [references/rendimiento.md](references/rendimiento.md)).

## 1. Rendimiento y peso

Al añadir o cambiar medios:

- Comprimir con `scripts/compress-media.mjs` (sharp → WebP/AVIF) o [Squoosh CLI](references/rendimiento.md).
- `loading="lazy"`, `srcset`/`sizes`; **sin** `autoplay` en vídeo.
- Tras cambios: `run-checks.mjs` y, con servidor local, Lighthouse (`--url`).

Detalle: [references/rendimiento.md](references/rendimiento.md)

## 2. Hosting verde

Antes de migrar producción, recorre la checklist en [references/hosting.md](references/hosting.md) (p. ej. GreenGeeks y nota sobre RECs). **No** integres la API de Green Web Foundation.

## 3. Diseño y UX / legal

- Contraste **WCAG 2.2 AA**: 4,5:1 texto normal, 3:1 texto grande — declara pares en `modasur-contrast.json`.
- `alt` en imágenes; `aria-label` en iconos/botones sin texto.
- Banner cookies: plantilla [assets/cookie-banner.html](assets/cookie-banner.html); guía AEPD y Ley 11/2023 en [references/diseno-ux.md](references/diseno-ux.md).
- Accesibilidad automatizada: pa11y/axe con `--url`.

## 4. IA en la web

- FAQ estática: [assets/faq-template.md](assets/faq-template.md).
- Chatbot acotado (≤3 mensajes) + derivación humana: [assets/chatbot-handoff-template.md](assets/chatbot-handoff-template.md).

## 5. Organización del equipo

- Backlog Scrum (Guía Scrum 2020): [assets/scrum-backlog-template.md](assets/scrum-backlog-template.md).
- Timeline campaña rebajas: [assets/timeline-rebajas.md](assets/timeline-rebajas.md).
- Horas extra: registro escrito (Estatuto de los Trabajadores, Ley 31/1995 PRL) — [references/organizacion.md](references/organizacion.md).

## CI y informes

- Plantilla GitHub Actions: [.github/workflows/modasur-sostenible-ci.yml](../../.github/workflows/modasur-sostenible-ci.yml) en la raíz del repositorio del skill.
- Informe por cambio: `generate-report.mjs` mapea hallazgos a **ODS 3, 8, 10, 12, 13** ([references/ods.md](references/ods.md)).

## Recursos

| Carpeta | Contenido |
| --- | --- |
| [references/](references/) | Fuentes verificadas, legal, ODS |
| [scripts/](scripts/) | Comprobaciones Node |
| [assets/](assets/) | Plantillas HTML/MD |