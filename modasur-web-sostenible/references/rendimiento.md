# Rendimiento y peso de página

## Presupuesto recomendado (ModaSur)

- **Por defecto del skill:** 1024 KB (~1 MB) en `modasur-sostenible.config.json`.
- **Contexto sectorial (HTTP Archive Web Almanac 2025, julio 2025):**
  - Mediana **móvil** (todas las páginas): **2 164 KB** — [Page Weight, fig. 14.3](https://almanac.httparchive.org/en/2025/page-weight)
  - Percentil **10** móvil: **516 KB** (sitios más ligeros del mismo conjunto)
  - Mediana home móvil: **2,56 MB** (capítulo Page Weight 2025)

Apunta a estar por debajo de la mediana y acercarte al percentil 10 sin degradar la experiencia de compra.

## Herramientas

| Herramienta | Uso |
| --- | --- |
| [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview) | CLI / CI; categorías rendimiento y accesibilidad |
| [Website Carbon Calculator](https://www.websitecarbon.com/) | Referencia educativa de huella |
| [@tgwf/co2](https://github.com/thegreenwebfoundation/co2.js) | Estimación en `scripts/estimate-co2.mjs` |
| [Squoosh CLI](https://github.com/GoogleChromeLabs/squoosh/tree/dev/cli) | Compresión alternativa a `compress-media.mjs` |
| [sharp](https://sharp.pixelplumbing.com/) | WebP/AVIF en el script del skill |

## Checklist al subir medios

- [ ] Comprimir y servir WebP/AVIF con fallback si es necesario
- [ ] `loading="lazy"` en imágenes bajo el pliegue
- [ ] `srcset` + `sizes` responsive
- [ ] Sin `autoplay` en `<video>`
- [ ] Ejecutar `npm run modasur:checks` o CI antes de producción