# Diseño, UX y cumplimiento (España)

## Accesibilidad

- **WCAG 2.2 nivel AA** — [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)
  - Texto normal: ratio **4,5:1**
  - Texto grande (≥18 pt o 14 pt negrita): **3:1**
- **Ley 11/2023** — accesibilidad de productos y servicios (tiendas online en el ámbito de consumo).
- Comprobaciones: `modasur-contrast.json`, pa11y/axe (`--url`), revisión manual de lectores de pantalla.

## Cookies y RGPD

- **Guía de cookies de la AEPD:** [PDF oficial](https://www.aepd.es/guias/guia-cookies.pdf)
- Consentimiento **libre, informado y sin ambigüedad**; botón **Rechazar** tan visible y del mismo tamaño que **Aceptar**.
- Sin patrones oscuros (ocultar rechazo, enlaces disfrazados).
- Plantilla: [assets/cookie-banner.html](../assets/cookie-banner.html)

## ODS

- **10** — inclusión digital
- **12** — transparencia y consumo responsable