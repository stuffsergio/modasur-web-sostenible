# Informe ModaSur — Web sostenible (2026-12-07)

> Generado por `modasur-web-sostenible`. Ejecuta scripts deterministas antes de usar el LLM.

## Resumen

| Métrica | Valor |
| --- | --- |
| Peso estimado | **8447 KB** (presupuesto 1024 KB) |
| CO₂ por visita (estim.) | **1.2819 g** |
| Hallazgos | **16** |
| Lighthouse rendimiento | — (no ejecutado) |
| Lighthouse accesibilidad | — |

### Contexto (HTTP Archive Web Almanac 2025)

- Mediana móvil (todas las páginas): **2 164 KB** — [Figura 14.3](https://almanac.httparchive.org/en/2025/page-weight)
- Percentil 10 móvil: **516 KB** (referencia de sitios ligeros)
- Presupuesto por defecto del skill: **1 024 KB** (~1 MB), configurable en `modasur-sostenible.config.json`

## Hallazgos y ODS

| ID | Detalle | ODS |
| --- | --- | --- |
| `img-format` | Imagen no optimizada (.jpg): /workspace/examples/demo/hero-heavy.jpg | ODS 12 — Producción y consumo responsables, ODS 13 — Acción por el clima |
| `img-alt-missing` | Imagen sin atributo alt (índice 0) | ODS 10 — Reducción de las desigualdades, ODS 12 — Producción y consumo responsables |
| `img-responsive` | Sin srcset/sizes: hero-heavy.jpg | ODS 13 — Acción por el clima |
| `img-format` | Imagen no optimizada (.jpg): /workspace/examples/demo/banner-extra.jpg | ODS 12 — Producción y consumo responsables, ODS 13 — Acción por el clima |
| `img-alt-missing` | Imagen sin atributo alt (índice 1) | ODS 10 — Reducción de las desigualdades, ODS 12 — Producción y consumo responsables |
| `img-lazy` | Falta loading="lazy" en imagen fuera de LCP probable: banner-extra.jpg | ODS 13 — Acción por el clima |
| `img-responsive` | Sin srcset/sizes: banner-extra.jpg | ODS 13 — Acción por el clima |
| `video-autoplay` | Vídeo con reproducción automática (autoplay) | ODS 13 — Acción por el clima |
| `button-label` | Botón/enlace sin texto visible ni aria-label | ODS 10 — Reducción de las desigualdades, ODS 12 — Producción y consumo responsables |
| `page-weight` | Peso estimado 8447 KB supera el presupuesto 1024 KB | ODS 12 — Producción y consumo responsables, ODS 13 — Acción por el clima |
| `image-heavy` | Imagen 4222 KB > máximo 200 KB | ODS 12 — Producción y consumo responsables, ODS 13 — Acción por el clima |
| `image-heavy` | Imagen 4223 KB > máximo 200 KB | ODS 12 — Producción y consumo responsables, ODS 13 — Acción por el clima |
| `cookie-reject-small` | «Rechazar» parece más pequeño que «Aceptar» (11px vs 18px) | ODS 12 — Producción y consumo responsables |
| `cookie-reject-hidden` | El botón «Rechazar» está oculto o muy atenuado (patrón oscuro) | ODS 12 — Producción y consumo responsables |
| `contrast-fail` | Contraste 2.85:1 (Texto cuerpo sobre fondo (fallo deliberado) sobre #ffffff); mínimo 4.5:1 | ODS 10 — Reducción de las desigualdades |
| `co2-high` | CO₂ estimado 1.282 g/visita (umbral orientativo 0,5 g) | ODS 13 — Acción por el clima |

## Comprobaciones de cookies y accesibilidad

- Banner cookies / RGPD: ⚠ revisar
- Contraste WCAG 2.2 AA: ⚠ fallos
- pa11y: no ejecutado (falta --url)

## Referencias legales y éticas (ModaSur)

- [Guía cookies AEPD](https://www.aepd.es/guias/guia-cookies.pdf)
- Ley 11/2023 — accesibilidad tiendas online
- Estatuto de los Trabajadores / Ley 31/1995 PRL — registro de jornada y horas extra

---
*Cliente: ModaSur Online S.L. · Skill: modasur-web-sostenible*
