# modasur-web-sostenible

**Agent Skill** multiplataforma para que el equipo de desarrollo de **ModaSur Online S.L.** mantenga una tienda online más ligera, accesible, ética y alineada con los ODS — entregable del informe de *Sostenibilidad* (1.º DAW).

**Autor:** Sergio Pérez Montalvo · **Licencia:** MIT

## Qué es

Carpeta de skill conforme al estándar abierto [Agent Skills](https://agentskills.io/specification) (`SKILL.md` + `scripts/` + `references/` + `assets/`). Enseña al agente de IA **cómo** aplicar las cinco soluciones del diagnóstico ModaSur y ejecuta **comprobaciones deterministas** (peso, CO₂, cookies, contraste, accesibilidad) antes de depender del modelo.

### Relación con la auditoría ModaSur

| Problema detectado | Qué aporta el skill |
| --- | --- |
| Rendimiento y peso | `compress-media.mjs`, presupuesto KB, Lighthouse, `@tgwf/co2` |
| Hosting | Checklist verde en `references/hosting.md` (sin API GWF) |
| Diseño y UX / legal | WCAG 2.2, pa11y, banner cookies AEPD/RGPD, Ley 11/2023 |
| IA en la web | FAQ + chatbot ≤3 mensajes; principio «scripts primero» |
| Organización | Plantillas Scrum y timeline rebajas; recordatorio jornada/horas extra |

## Estructura

```
modasur-web-sostenible/   # Skill canónico
install/                  # install.sh / install.ps1
adapters/                 # AGENTS.md, copilot-instructions.md
examples/demo/            # HTML con fallos deliberados para probar scripts
.github/workflows/        # Plantilla CI
```

## Instalación por herramienta

| Herramienta | Ubicación del skill | Notas |
| --- | --- | --- |
| **Cursor** | `.cursor/skills/modasur-web-sostenible/` | También `.agents/skills/` ([docs](https://cursor.com/docs/context/skills)) |
| **Claude Code** | `.claude/skills/modasur-web-sostenible/` | [code.claude.com/docs/en/skills](https://code.claude.com/docs/en/skills) |
| **GitHub Copilot** | `.github/skills/modasur-web-sostenible/` | + opcional `.github/copilot-instructions.md` |
| **OpenAI Codex** | `.agents/skills/modasur-web-sostenible/` | + `AGENTS.md` en la raíz ([documentación](https://learn.chatgpt.com/docs/build-skills)) |

### Instalación automática en un proyecto cliente

```bash
chmod +x install/install.sh
./install/install.sh /ruta/al/repo-del-cliente copy   # o link
```

```powershell
.\install\install.ps1 -Target C:\ruta\repo -Mode copy
```

En el repositorio del skill puedes usar el skill directamente desde `modasur-web-sostenible/` o instalar enlaces en la raíz con `./install/install.sh . link`.

## Uso (desarrolladores)

```bash
npm install
node modasur-web-sostenible/scripts/prepare-demo.mjs
MODASUR_SKIP_LIGHTHOUSE=1 node modasur-web-sostenible/scripts/run-checks.mjs --target examples/demo
node modasur-web-sostenible/scripts/generate-report.mjs --target examples/demo --output docs/informe-ejemplo.md
```

### Dos informes: `informe.md` + `informe_implementacion.md`

`generate-report.mjs` genera **dos archivos** en la misma carpeta:

| Archivo | Para quién | Contenido |
| --- | --- | --- |
| `informe.md` | Personas (equipo, cliente, clase) | Resumen, hallazgos, mapa **ODS 3, 8, 10, 12, 13** y, con `--baseline`, la comparativa antes/después |
| `informe_implementacion.md` | **El siguiente agente de IA** (Cursor, Claude Code, Copilot, Codex) | Prompt ejecutable: rol y objetivo, reglas obligatorias, tareas priorizadas (🔴 bloqueantes → 🟡 mejoras) con **archivo exacto, elemento, valor actual → objetivo y acción exacta**, comandos de verificación y criterios de aceptación. Si no hay fallos: «Sin correcciones pendientes» |

Ejemplos reales generados sobre `examples/demo`: [`docs/informe-ejemplo.md`](docs/informe-ejemplo.md), [`docs/informe_implementacion-ejemplo.md`](docs/informe_implementacion-ejemplo.md) y el [comentario de PR de ejemplo](docs/pr-comment-ejemplo.md).

```bash
# Genera informe.md + informe_implementacion.md (misma carpeta)
node modasur-web-sostenible/scripts/generate-report.mjs --target examples/demo --output .modasur-reports/informe.md

# Ruta propia para el prompt / solo el informe ejecutivo
... --implementation-output docs/prompt.md
... --no-implementation
```

**Flujo con agentes:** (1) el CI o tú generáis los informes → (2) abres el agente y le pasas `informe_implementacion.md` (por ejemplo: «Aplica `.modasur-reports/informe_implementacion.md`») → (3) el agente aplica las tareas, ejecuta los comandos de verificación y regenera ambos informes → (4) repites hasta «Sin correcciones pendientes».

### Comparativa antes/después y comentario en Pull Requests

```bash
# 1) Medir la rama base (main) y guardar el JSON
node modasur-web-sostenible/scripts/run-checks.mjs --target <web-en-main> --json-output baseline.json
# 2) Medir el PR comparando con la base (informe.md incluye la comparativa)
node modasur-web-sostenible/scripts/generate-report.mjs --target <web> --output informe.md \
  --json-output current.json --baseline baseline.json
# 3) Comentario Markdown del PR
node modasur-web-sostenible/scripts/format-pr-comment.mjs --current current.json --baseline baseline.json \
  --implementation informe_implementacion.md --output pr-comment.md
```

La comparativa incluye peso (KB) y CO₂ por visita antes/después con su delta, hallazgos **nuevos vs. resueltos** por categoría (peso, HTML/medios, contraste, cookies, accesibilidad) y el estado de los **ODS 3, 8, 10, 12, 13** (mejorado / empeorado / sin cambios; el 3 y el 8 no se miden con scripts de front-end).

El comentario del PR lleva el marcador oculto `<!-- modasur-sostenible-pr-comment -->`: el workflow **actualiza el mismo comentario en cada push** en vez de crear uno nuevo, y añade un `<details>` desplegable «Prompt listo para el siguiente agente (informe_implementacion.md)» (truncado con aviso al artifact si superase el límite de GitHub). Ambos informes se suben como artifact `modasur-informes`.

Autotest local (sin red ni navegador): `npm test`.

Con servidor local (pa11y / Lighthouse):

```bash
npx serve examples/demo -p 4173 &
node modasur-web-sostenible/scripts/run-checks.mjs --target examples/demo --url http://127.0.0.1:4173
```

### Prompts de ejemplo (español)

- «Usa **modasur-web-sostenible**: optimiza las imágenes nuevas de `public/catalogo` y genera el informe.»
- «Revisa el banner de cookies con el skill ModaSur; Rechazar debe ser igual de visible que Aceptar.»
- «Genera ítems de backlog Scrum para la campaña de rebajas según las plantillas del skill.»
- «Antes de integrar el chatbot, aplica el límite de 3 mensajes y la plantilla de derivación humana.»

## CI

En **este** repositorio, el workflow genera el informe sin fallar por hallazgos de la demo y ejecuta `verify-demo-ci.mjs` (comprueba que la página de prueba dispara los avisos esperados).

Para la **tienda ModaSur**, copia la plantilla estricta `modasur-web-sostenible/assets/ci/modasur-sostenible-ci.client.yml` a `.github/workflows/` y sustituye `TU_CARPETA_WEB`; allí `run-checks.mjs` **bloquea** el merge si se superan presupuestos.

En `pull_request`, el workflow mide `main` (con git worktree) y el PR, genera `informe.md` + `informe_implementacion.md`, los sube como artifact y **crea o actualiza** el comentario con la tabla **Antes (`main`) vs. Después (este PR)** y el prompt para el siguiente agente. Requiere `permissions: { contents: read, pull-requests: write }` (ya incluido en las plantillas). Los informes también aparecen en el resumen del job.

## Configuración

Crea `modasur-sostenible.config.json` en el proyecto:

```json
{
  "pageWeightBudgetKb": 1024,
  "maxSingleImageKb": 200,
  "lighthouse": { "performanceMinScore": 0.75 }
}
```

Contexto de peso: mediana móvil **2 164 KB** y percentil 10 **516 KB** (Web Almanac 2025, [capítulo Page Weight](https://almanac.httparchive.org/en/2025/page-weight)).

## Créditos

Sergio Pérez Montalvo — 1.º DAW — asignatura **Sostenibilidad** — cliente ficticio **ModaSur Online S.L.** (45 empleados).

Fuentes enlazadas en `modasur-web-sostenible/references/fuentes.md`.