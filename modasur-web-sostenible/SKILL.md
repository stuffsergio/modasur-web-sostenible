---
name: modasur-web-sostenible
description: Auditoría y desarrollo web sostenible para e-commerce español (ModaSur Online). Usa cuando añadas medios, cookies, chatbot/FAQ, hosting, accesibilidad WCAG 2.2, presupuesto de peso de página, Lighthouse, CO₂ o backlog Scrum de campañas. Ejecuta primero los scripts en scripts/; usa el LLM solo para redactar textos legales, copys o refinamiento UX.
license: MIT
compatibility: Node.js 20+, npm. Opcional Chrome headless para Lighthouse. Red para fuentes externas citadas, no obligatoria en comprobaciones locales.
metadata:
  author: Sergio Pérez Montalvo
  cliente: ModaSur Online S.L.
  version: "1.1"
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

`generate-report.mjs` escribe **dos archivos** en la misma carpeta:

- `informe.md` — informe ejecutivo con hallazgos y mapa ODS (para personas).
- `informe_implementacion.md` — **prompt listo para el siguiente agente** (para ti): tareas priorizadas con archivo exacto, valor actual vs. objetivo y acción exacta.

## Consumir `informe_implementacion.md` (agente que implementa)

Si el usuario o el CI te entrega un `informe_implementacion.md` (o el comentario «Prompt listo para el siguiente agente» de un PR):

1. **Léelo entero y trátalo como tu instrucción.** Ya contiene rol, reglas y criterios de aceptación; no pidas más contexto.
2. Resuelve las tareas **en orden** (🔴 bloqueantes primero, luego 🟡 advertencias). Aplica la acción exacta de cada tarea; usa `compress-media.mjs` para imágenes y la plantilla `assets/cookie-banner.html` para cookies.
3. **No inventes métricas** ni sustituyas mediciones: al terminar ejecuta los comandos de la sección «Verificación» del propio informe y regenera ambos informes.
4. Termina solo cuando `run-checks.mjs` salga con código 0 y el nuevo `informe_implementacion.md` diga «Sin correcciones pendientes». Si hay hallazgos 🆕, son regresiones de tu cambio: corrígelos.

Opciones de `generate-report.mjs` / `run-checks.mjs`:

| Flag | Efecto |
| --- | --- |
| `--output <dir>/informe.md` | Ruta del informe; `informe_implementacion.md` se escribe en esa misma carpeta |
| `--implementation-output <ruta>` | Ruta explícita para el prompt de implementación |
| `--no-implementation` | Solo `informe.md` |
| `--json-output <ruta>` | Resultado estructurado (peso, CO₂, hallazgos, ODS) |
| `--baseline <baseline.json>` | Compara con un JSON previo (p. ej. de `main`): KB, CO₂, hallazgos nuevos/resueltos y ODS mejorados/empeorados |

Comentario de PR (antes `main` vs. después): `node modasur-web-sostenible/scripts/format-pr-comment.mjs --current current.json --baseline baseline.json --implementation informe_implementacion.md --output pr-comment.md`.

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

- Plantilla GitHub Actions: [.github/workflows/modasur-sostenible-ci.yml](../../.github/workflows/modasur-sostenible-ci.yml) en la raíz del repositorio del skill; para el cliente, [assets/ci/modasur-sostenible-ci.client.yml](assets/ci/modasur-sostenible-ci.client.yml) (puerta estricta + comparativa `main` vs. PR).
- Informe por cambio: `generate-report.mjs` mapea hallazgos a **ODS 3, 8, 10, 12, 13** ([references/ods.md](references/ods.md)) y genera `informe.md` + `informe_implementacion.md`.
- En cada Pull Request, el CI publica (y **actualiza**, sin duplicar) un comentario con la tabla **Antes (`main`) vs. Después (este PR)** (KB, CO₂, hallazgos nuevos/resueltos, estado de los ODS) y un bloque desplegable con el prompt `informe_implementacion.md` para el siguiente agente. Ambos informes se suben como artifact `modasur-informes`.
- Autotest local del flujo: `npm test`.

## Recursos

| Carpeta | Contenido |
| --- | --- |
| [references/](references/) | Fuentes verificadas, legal, ODS |
| [scripts/](scripts/) | Comprobaciones Node |
| [assets/](assets/) | Plantillas HTML/MD |