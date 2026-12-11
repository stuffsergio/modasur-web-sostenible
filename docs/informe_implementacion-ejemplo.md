# informe_implementacion.md — Prompt para el siguiente agente (2026-12-11)

> Entrada directa para **Cursor, Claude Code, GitHub Copilot o Codex**. Generado automáticamente por `modasur-web-sostenible` a partir de mediciones deterministas (no lo edites a mano: se regenera con el comando del final). El informe ejecutivo con ODS está en `informe.md`.

## Rol y objetivo

Actúa como **desarrollador web sostenible de ModaSur Online**. Aplica las siguientes correcciones detectadas por los scripts de auditoría sobre `examples/demo` y deja la web lista para pasar `run-checks.mjs` sin hallazgos.

Estado medido: **8446 KB** (presupuesto 1024 KB) · **1.2817 g CO₂/visita** (umbral 0.5 g) · **16 hallazgo(s)**: 10 bloqueante(s), 6 advertencia(s)/mejora(s).

## Reglas obligatorias

1. **IA sostenible: scripts primero.** Mide y comprime con los scripts deterministas (`run-checks.mjs`, `compress-media.mjs`); usa el LLM solo para redactar textos (alt, banner de cookies, copys).
2. **No inventes métricas** (pesos, CO₂, contrastes, puntuaciones): vuelve a ejecutar los scripts y cita su salida.
3. **No rompas el diseño ni la funcionalidad:** cambios mínimos y localizados; conserva `width`/`height`, enlaces y comportamiento.
4. **Cumple los presupuestos:** página ≤ 1024 KB, imagen individual ≤ 200 KB, CO₂ ≤ 0.5 g/visita.
5. **Accesibilidad WCAG 2.2 AA:** contraste 4,5:1 (texto normal) / 3:1 (texto grande); `alt` en imágenes; nombre accesible en botones.
6. **Cookies (guía AEPD):** «Rechazar» tan visible y accesible como «Aceptar»; usa `modasur-web-sostenible/assets/cookie-banner.html` como plantilla.
7. **Medios:** formato WebP/AVIF, `loading="lazy"` (salvo la imagen LCP), `srcset`/`sizes`, **sin `autoplay`** en vídeo.
8. Responde al usuario en español (España) y no toques archivos ajenos a las tareas.

## Tareas pendientes

### 🔴 Bloqueantes (10)

#### Peso y CO₂

##### T1 · `page-weight`

- **Archivo:** `examples/demo`
- **Elemento / regla:** Peso total de la página (HTML + CSS + JS + medios)
- **Actual → objetivo:** 8446 KB → ≤ 1024 KB
- **ODS:** ODS 12 — Producción y consumo responsables, ODS 13 — Acción por el clima
- **Acción exacta:**
  - Resuelve primero las tareas `image-heavy` e `img-format` (los medios suelen ser la mayor parte del peso).
  - Elimina medios que ningún HTML referencia y minifica CSS/JS propios si siguen por encima del presupuesto.
  - Mide de nuevo con `node modasur-web-sostenible/scripts/run-checks.mjs --target examples/demo`; no estimes el peso a ojo.

#### HTML y medios

##### T2 · `image-heavy`

- **Archivo:** `examples/demo/banner-extra.jpg`
- **Elemento / regla:** Archivo de imagen `examples/demo/banner-extra.jpg`
- **Actual → objetivo:** 4222 KB → ≤ 200 KB
- **ODS:** ODS 12 — Producción y consumo responsables, ODS 13 — Acción por el clima
- **Acción exacta:**
  - Ejecuta `node modasur-web-sostenible/scripts/compress-media.mjs --in examples/demo --out examples/demo/optimized --max-width 1600 --quality 75`.
  - Copia `examples/demo/optimized/banner-extra.webp` junto al original (misma carpeta de la web) y actualiza el `src`/`srcset` del HTML que lo referencia.
  - Si tras la compresión sigue por encima del máximo, baja `--quality` (60–70) o reduce `--max-width`; no cambies el diseño visible.
  - Elimina el original y la carpeta `optimized/` solo cuando nada los referencie.

##### T3 · `image-heavy`

- **Archivo:** `examples/demo/hero-heavy.jpg`
- **Elemento / regla:** Archivo de imagen `examples/demo/hero-heavy.jpg`
- **Actual → objetivo:** 4222 KB → ≤ 200 KB
- **ODS:** ODS 12 — Producción y consumo responsables, ODS 13 — Acción por el clima
- **Acción exacta:**
  - Ejecuta `node modasur-web-sostenible/scripts/compress-media.mjs --in examples/demo --out examples/demo/optimized --max-width 1600 --quality 75`.
  - Copia `examples/demo/optimized/hero-heavy.webp` junto al original (misma carpeta de la web) y actualiza el `src`/`srcset` del HTML que lo referencia.
  - Si tras la compresión sigue por encima del máximo, baja `--quality` (60–70) o reduce `--max-width`; no cambies el diseño visible.
  - Elimina el original y la carpeta `optimized/` solo cuando nada los referencie.

##### T4 · `video-autoplay`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** `<video src="promo.mp4" autoplay="" muted="" loop="" width="320" height="180"></video>`
- **Actual → objetivo:** autoplay activo → sin autoplay
- **ODS:** ODS 13 — Acción por el clima
- **Acción exacta:**
  - Quita el atributo `autoplay` (y `loop` si no es imprescindible) de ese `<video>` en `examples/demo/index.html`.
  - Añade `controls preload="none"` y un `poster` ligero (WebP) para que no se descargue el vídeo hasta que el usuario lo pida.

#### Contraste

##### T5 · `contrast-fail`

- **Archivo:** `examples/demo/modasur-contrast.json`
- **Elemento / regla:** Par de color «Texto cuerpo sobre fondo (fallo deliberado)» (#999999 sobre #ffffff)
- **Actual → objetivo:** 2.85:1 → ≥ 4.5:1 (WCAG 2.2 AA)
- **ODS:** ODS 10 — Reducción de las desigualdades
- **Acción exacta:**
  - Sustituye el color de texto `#999999` por `#747474` (calculado: 4.67:1 sobre #ffffff).
  - Úsalo en el CSS/HTML donde aparece: `examples/demo/styles.css:10`.
  - Actualiza el mismo par en `examples/demo/modasur-contrast.json` para que el script mida el color nuevo.

#### Cookies (AEPD)

##### T6 · `cookie-reject-hidden`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** Botón «Rechazar» del banner de cookies
- **Actual → objetivo:** oculto o atenuado (opacity 0.7) → visible, mismo nivel que «Aceptar» (sin opacity < 0,85 ni display/visibility ocultos)
- **ODS:** ODS 12 — Producción y consumo responsables
- **Acción exacta:**
  - Quita `opacity`, `hidden`, `display:none` o `visibility:hidden` de «Rechazar» en `examples/demo/index.html` y su CSS.
  - Parte de la plantilla `modasur-web-sostenible/assets/cookie-banner.html`.

##### T7 · `cookie-reject-small`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** Botón «Rechazar» del banner de cookies
- **Actual → objetivo:** 11px (Aceptar: 18px) → mismo tamaño y peso visual que «Aceptar»
- **ODS:** ODS 12 — Producción y consumo responsables
- **Acción exacta:**
  - Iguala `font-size`, `padding` y estilo de «Rechazar» a los de «Aceptar» en `examples/demo/index.html` y su CSS.
  - Usa como referencia `modasur-web-sostenible/assets/cookie-banner.html` (guía AEPD: rechazar tan fácil como aceptar).

#### Accesibilidad

##### T8 · `button-label`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** `<button type="button" class="icon-only"></button>`
- **Actual → objetivo:** sin texto visible ni aria-label → nombre accesible
- **ODS:** ODS 10 — Reducción de las desigualdades, ODS 12 — Producción y consumo responsables
- **Acción exacta:**
  - Añade `aria-label="…"` en español que describa la acción (p. ej. «Abrir menú», «Añadir al carrito») o texto visible, en `examples/demo/index.html`.

##### T9 · `img-alt-missing`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** `<img src="hero-heavy.jpg" width="1200" height="800">`
- **Actual → objetivo:** sin atributo alt → alt descriptivo en español (o alt="" si es decorativa)
- **ODS:** ODS 10 — Reducción de las desigualdades, ODS 12 — Producción y consumo responsables
- **Acción exacta:**
  - Añade `alt` en `examples/demo/index.html`: describe la función o el contenido de la imagen en 1 frase; usa `alt=""` solo si es puramente decorativa.
  - No inventes datos del producto: si no sabes qué muestra la imagen, déjalo anotado como pendiente de contenido.

##### T10 · `img-alt-missing`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** `<img src="banner-extra.jpg" width="800" height="600">`
- **Actual → objetivo:** sin atributo alt → alt descriptivo en español (o alt="" si es decorativa)
- **ODS:** ODS 10 — Reducción de las desigualdades, ODS 12 — Producción y consumo responsables
- **Acción exacta:**
  - Añade `alt` en `examples/demo/index.html`: describe la función o el contenido de la imagen en 1 frase; usa `alt=""` solo si es puramente decorativa.
  - No inventes datos del producto: si no sabes qué muestra la imagen, déjalo anotado como pendiente de contenido.

### 🟡 Advertencias y mejoras (6)

#### Peso y CO₂

##### T11 · `co2-high`

- **Archivo:** `examples/demo`
- **Elemento / regla:** CO₂ estimado por visita (@tgwf/co2, Sustainable Web Design)
- **Actual → objetivo:** 1.282 g/visita → ≤ 0.5 g/visita (≈ 3295 KB totales, el modelo es lineal en bytes)
- **ODS:** ODS 13 — Acción por el clima
- **Acción exacta:**
  - Se corrige reduciendo bytes transferidos: aplica las tareas de peso e imágenes; no hace falta tocar nada más.

#### HTML y medios

##### T12 · `img-format`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** `<img src="hero-heavy.jpg" width="1200" height="800">`
- **Actual → objetivo:** formato .jpg → WebP o AVIF
- **ODS:** ODS 12 — Producción y consumo responsables, ODS 13 — Acción por el clima
- **Acción exacta:**
  - Convierte con `node modasur-web-sostenible/scripts/compress-media.mjs --in examples/demo --out examples/demo/optimized` (añade `--avif` si quieres AVIF).
  - Cambia el `src="hero-heavy.jpg"` del HTML `examples/demo/index.html` al archivo `.webp` generado (o usa `<picture>` con fallback).

##### T13 · `img-format`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** `<img src="banner-extra.jpg" width="800" height="600">`
- **Actual → objetivo:** formato .jpg → WebP o AVIF
- **ODS:** ODS 12 — Producción y consumo responsables, ODS 13 — Acción por el clima
- **Acción exacta:**
  - Convierte con `node modasur-web-sostenible/scripts/compress-media.mjs --in examples/demo --out examples/demo/optimized` (añade `--avif` si quieres AVIF).
  - Cambia el `src="banner-extra.jpg"` del HTML `examples/demo/index.html` al archivo `.webp` generado (o usa `<picture>` con fallback).

##### T14 · `img-lazy`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** `<img src="banner-extra.jpg" width="800" height="600">`
- **Actual → objetivo:** sin loading="lazy" → loading="lazy" (+ decoding="async")
- **ODS:** ODS 13 — Acción por el clima
- **Acción exacta:**
  - Añade `loading="lazy" decoding="async"` a esa etiqueta `<img>` en `examples/demo/index.html`.
  - No lo añadas a la primera imagen visible (probable LCP).

##### T15 · `img-responsive`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** `<img src="hero-heavy.jpg" width="1200" height="800">`
- **Actual → objetivo:** sin srcset/sizes → srcset + sizes con 2–3 anchos
- **ODS:** ODS 13 — Acción por el clima
- **Acción exacta:**
  - Genera variantes con `node modasur-web-sostenible/scripts/compress-media.mjs --in <carpeta-imagen> --max-width 480` (repite con 800 y 1200 si hace falta).
  - Declara `srcset="img-480.webp 480w, img-800.webp 800w, img-1200.webp 1200w"` y `sizes="(max-width: 600px) 100vw, 800px"` en `examples/demo/index.html`; conserva `width`/`height` para evitar saltos de layout.

##### T16 · `img-responsive`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** `<img src="banner-extra.jpg" width="800" height="600">`
- **Actual → objetivo:** sin srcset/sizes → srcset + sizes con 2–3 anchos
- **ODS:** ODS 13 — Acción por el clima
- **Acción exacta:**
  - Genera variantes con `node modasur-web-sostenible/scripts/compress-media.mjs --in <carpeta-imagen> --max-width 480` (repite con 800 y 1200 si hace falta).
  - Declara `srcset="img-480.webp 480w, img-800.webp 800w, img-1200.webp 1200w"` y `sizes="(max-width: 600px) 100vw, 800px"` en `examples/demo/index.html`; conserva `width`/`height` para evitar saltos de layout.

## Verificación (ejecuta exactamente esto al terminar)

```bash
npm install
node modasur-web-sostenible/scripts/run-checks.mjs --target examples/demo
node modasur-web-sostenible/scripts/generate-report.mjs --target examples/demo --output informe.md
```

Regenera `informe.md` y `informe_implementacion.md` (en la misma carpeta). Si sirves la web en local, añade `--url http://127.0.0.1:PUERTO` a ambos comandos para incluir pa11y/Lighthouse. Si queda algún hallazgo, vuelve a las tareas y repite.

## Criterios de aceptación

- `run-checks.mjs` termina con código de salida **0** (sin hallazgos).
- Peso total ≤ 1024 KB y CO₂ ≤ 0.5 g/visita según la salida del script.
- Ninguna tarea nueva aparece al regenerar `informe_implementacion.md`; el bloque «Sin correcciones pendientes» está presente.
- El diseño y la funcionalidad siguen igual (revisión visual rápida de las páginas tocadas).
- Resueltas todas las tareas T1–T16 (bloqueantes primero).

---
*Cliente: ModaSur Online S.L. · Skill: modasur-web-sostenible*
