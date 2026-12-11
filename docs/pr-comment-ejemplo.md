> **Ejemplo** del comentario que publica el CI en un PR (la «rama base» es la demo con fallos; «este PR» aplica 3 arreglos: `autoplay`, `alt` y contraste). Rutas normalizadas a `examples/demo`. El primer comentario real lleva el marcador oculto de la línea siguiente.

<!-- modasur-sostenible-pr-comment -->
## 🌱 ModaSur — comprobaciones sostenibles

Comparativa **Antes (`main`)** vs. **Después (este PR)**.

| Métrica | Antes (`main`) | Después (este PR) | Δ |
| --- | ---: | ---: | --- |
| Peso total | 8446 KB | 8446 KB | ±0 KB (±0.0 %) |
| CO₂ por visita (estim.) | 1.2817 g | 1.2817 g | ±0.0000 g (±0.0 %) |
| Hallazgos totales | 16 | 13 | −3 (🆕 0 · ✔️ 3 resueltos) |
| Hallazgos bloqueantes | 10 | 7 | −3 |

| Hallazgos por categoría | Antes | Después | Nuevos | Resueltos |
| --- | ---: | ---: | ---: | ---: |
| Peso y CO₂ | 2 | 2 | 0 | 0 |
| HTML y medios | 8 | 7 | 0 | 1 |
| Contraste | 1 | 0 | 0 | 1 |
| Cookies (AEPD) | 2 | 2 | 0 | 0 |
| Accesibilidad | 3 | 2 | 0 | 1 |

| ODS | Antes | Después | Estado |
| --- | ---: | ---: | --- |
| ODS 3 — Salud y bienestar | 0 | 0 | ➖ Sin cambios |
| ODS 8 — Trabajo decente y crecimiento económico | 0 | 0 | ➖ Sin cambios |
| ODS 10 — Reducción de las desigualdades | 4 | 2 | ✅ Mejorado |
| ODS 12 — Producción y consumo responsables | 10 | 9 | ✅ Mejorado |
| ODS 13 — Acción por el clima | 10 | 9 | ✅ Mejorado |

<sub>ODS 3 y 8 (bienestar laboral, horas extra) no se miden con los scripts de front-end: aparecen como «sin cambios».</sub>

**✔️ Hallazgos resueltos en este PR (3)**

- 🔴 `img-alt-missing` — `index.html`: Imagen sin atributo alt (índice 0)
- 🔴 `video-autoplay` — `index.html`: Vídeo con reproducción automática (autoplay)
- 🔴 `contrast-fail` — `modasur-contrast.json`: Contraste 2.85:1 (Texto cuerpo sobre fondo (fallo deliberado) sobre #ffffff); mínimo 4.5:1

⚠️ **13 hallazgo(s)** pendiente(s) (7 bloqueantes, 6 advertencias).

<details>
<summary>Prompt listo para el siguiente agente (informe_implementacion.md)</summary>

````markdown
# informe_implementacion.md — Prompt para el siguiente agente (2026-12-11)

> Entrada directa para **Cursor, Claude Code, GitHub Copilot o Codex**. Generado automáticamente por `modasur-web-sostenible` a partir de mediciones deterministas (no lo edites a mano: se regenera con el comando del final). El informe ejecutivo con ODS está en `informe.md`.

## Rol y objetivo

Actúa como **desarrollador web sostenible de ModaSur Online**. Aplica las siguientes correcciones detectadas por los scripts de auditoría sobre `examples/demo` y deja la web lista para pasar `run-checks.mjs` sin hallazgos.

Estado medido: **8446 KB** (presupuesto 1024 KB) · **1.2817 g CO₂/visita** (umbral 0.5 g) · **13 hallazgo(s)**: 7 bloqueante(s), 6 advertencia(s)/mejora(s).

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

### 🔴 Bloqueantes (7)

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

#### Cookies (AEPD)

##### T4 · `cookie-reject-hidden`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** Botón «Rechazar» del banner de cookies
- **Actual → objetivo:** oculto o atenuado (opacity 0.7) → visible, mismo nivel que «Aceptar» (sin opacity < 0,85 ni display/visibility ocultos)
- **ODS:** ODS 12 — Producción y consumo responsables
- **Acción exacta:**
  - Quita `opacity`, `hidden`, `display:none` o `visibility:hidden` de «Rechazar» en `examples/demo/index.html` y su CSS.
  - Parte de la plantilla `modasur-web-sostenible/assets/cookie-banner.html`.

##### T5 · `cookie-reject-small`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** Botón «Rechazar» del banner de cookies
- **Actual → objetivo:** 11px (Aceptar: 18px) → mismo tamaño y peso visual que «Aceptar»
- **ODS:** ODS 12 — Producción y consumo responsables
- **Acción exacta:**
  - Iguala `font-size`, `padding` y estilo de «Rechazar» a los de «Aceptar» en `examples/demo/index.html` y su CSS.
  - Usa como referencia `modasur-web-sostenible/assets/cookie-banner.html` (guía AEPD: rechazar tan fácil como aceptar).

#### Accesibilidad

##### T6 · `button-label`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** `<button type="button" class="icon-only"></button>`
- **Actual → objetivo:** sin texto visible ni aria-label → nombre accesible
- **ODS:** ODS 10 — Reducción de las desigualdades, ODS 12 — Producción y consumo responsables
- **Acción exacta:**
  - Añade `aria-label="…"` en español que describa la acción (p. ej. «Abrir menú», «Añadir al carrito») o texto visible, en `examples/demo/index.html`.

##### T7 · `img-alt-missing`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** `<img src="banner-extra.jpg" width="800" height="600">`
- **Actual → objetivo:** sin atributo alt → alt descriptivo en español (o alt="" si es decorativa)
- **ODS:** ODS 10 — Reducción de las desigualdades, ODS 12 — Producción y consumo responsables
- **Acción exacta:**
  - Añade `alt` en `examples/demo/index.html`: describe la función o el contenido de la imagen en 1 frase; usa `alt=""` solo si es puramente decorativa.
  - No inventes datos del producto: si no sabes qué muestra la imagen, déjalo anotado como pendiente de contenido.

### 🟡 Advertencias y mejoras (6)

#### Peso y CO₂

##### T8 · `co2-high`

- **Archivo:** `examples/demo`
- **Elemento / regla:** CO₂ estimado por visita (@tgwf/co2, Sustainable Web Design)
- **Actual → objetivo:** 1.282 g/visita → ≤ 0.5 g/visita (≈ 3295 KB totales, el modelo es lineal en bytes)
- **ODS:** ODS 13 — Acción por el clima
- **Acción exacta:**
  - Se corrige reduciendo bytes transferidos: aplica las tareas de peso e imágenes; no hace falta tocar nada más.

#### HTML y medios

##### T9 · `img-format`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** `<img alt="Colección ModaSur" src="hero-heavy.jpg" width="1200" height="800">`
- **Actual → objetivo:** formato .jpg → WebP o AVIF
- **ODS:** ODS 12 — Producción y consumo responsables, ODS 13 — Acción por el clima
- **Acción exacta:**
  - Convierte con `node modasur-web-sostenible/scripts/compress-media.mjs --in examples/demo --out examples/demo/optimized` (añade `--avif` si quieres AVIF).
  - Cambia el `src="hero-heavy.jpg"` del HTML `examples/demo/index.html` al archivo `.webp` generado (o usa `<picture>` con fallback).

##### T10 · `img-format`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** `<img src="banner-extra.jpg" width="800" height="600">`
- **Actual → objetivo:** formato .jpg → WebP o AVIF
- **ODS:** ODS 12 — Producción y consumo responsables, ODS 13 — Acción por el clima
- **Acción exacta:**
  - Convierte con `node modasur-web-sostenible/scripts/compress-media.mjs --in examples/demo --out examples/demo/optimized` (añade `--avif` si quieres AVIF).
  - Cambia el `src="banner-extra.jpg"` del HTML `examples/demo/index.html` al archivo `.webp` generado (o usa `<picture>` con fallback).

##### T11 · `img-lazy`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** `<img src="banner-extra.jpg" width="800" height="600">`
- **Actual → objetivo:** sin loading="lazy" → loading="lazy" (+ decoding="async")
- **ODS:** ODS 13 — Acción por el clima
- **Acción exacta:**
  - Añade `loading="lazy" decoding="async"` a esa etiqueta `<img>` en `examples/demo/index.html`.
  - No lo añadas a la primera imagen visible (probable LCP).

##### T12 · `img-responsive`

- **Archivo:** `examples/demo/index.html`
- **Elemento / regla:** `<img alt="Colección ModaSur" src="hero-heavy.jpg" width="1200" height="800">`
- **Actual → objetivo:** sin srcset/sizes → srcset + sizes con 2–3 anchos
- **ODS:** ODS 13 — Acción por el clima
- **Acción exacta:**
  - Genera variantes con `node modasur-web-sostenible/scripts/compress-media.mjs --in <carpeta-imagen> --max-width 480` (repite con 800 y 1200 si hace falta).
  - Declara `srcset="img-480.webp 480w, img-800.webp 800w, img-1200.webp 1200w"` y `sizes="(max-width: 600px) 100vw, 800px"` en `examples/demo/index.html`; conserva `width`/`height` para evitar saltos de layout.

##### T13 · `img-responsive`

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
- Resueltas todas las tareas T1–T13 (bloqueantes primero).
- No empeora respecto a la rama base: sin hallazgos 🆕 ni aumento de KB/CO₂.

---
*Cliente: ModaSur Online S.L. · Skill: modasur-web-sostenible*
````

</details>
<sub>Informe ejecutivo con ODS (`informe.md`) y prompt (`informe_implementacion.md`) en el artifact `modasur-informes` del workflow. Este comentario se actualiza en cada push. · Generado por `modasur-web-sostenible`.</sub>
