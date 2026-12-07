/** Mapas de hallazgos → ODS según el informe ModaSur (Sergio Pérez Montalvo). */

export const ODS_LABELS = {
  3: 'ODS 3 — Salud y bienestar',
  8: 'ODS 8 — Trabajo decente y crecimiento económico',
  10: 'ODS 10 — Reducción de las desigualdades',
  12: 'ODS 12 — Producción y consumo responsables',
  13: 'ODS 13 — Acción por el clima',
};

export const ISSUE_ODS = {
  'page-weight': [12, 13],
  'image-heavy': [12, 13],
  'img-format': [12, 13],
  'img-lazy': [13],
  'img-responsive': [13],
  'video-autoplay': [13],
  'img-alt-missing': [10, 12],
  'button-label': [10, 12],
  'contrast-fail': [10],
  'cookie-reject-small': [12],
  'cookie-reject-hidden': [12],
  'cookie-no-explanation': [12],
  'a11y-violation': [10, 12],
  'co2-high': [13],
  'lighthouse-perf': [13],
  'hosting-checklist': [13],
};

export function formatOdsList(codes) {
  const unique = [...new Set(codes)];
  return unique
    .sort((a, b) => a - b)
    .map((n) => ODS_LABELS[n] || `ODS ${n}`)
    .join(', ');
}