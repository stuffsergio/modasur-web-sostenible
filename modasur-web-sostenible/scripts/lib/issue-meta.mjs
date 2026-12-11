/** Catálogo de hallazgos: categoría, severidad y etiquetas legibles. */

export const CATEGORIES = {
  peso: 'Peso y CO₂',
  'html-medios': 'HTML y medios',
  contraste: 'Contraste',
  cookies: 'Cookies (AEPD)',
  accesibilidad: 'Accesibilidad',
};

/** severity: 'blocker' (bloquea el merge/deploy) | 'warning' (mejora / advertencia). */
export const ISSUE_CATALOG = {
  'page-weight': { category: 'peso', severity: 'blocker' },
  'co2-high': { category: 'peso', severity: 'warning' },
  'lighthouse-perf': { category: 'peso', severity: 'warning' },
  'hosting-checklist': { category: 'peso', severity: 'warning' },
  'image-heavy': { category: 'html-medios', severity: 'blocker' },
  'video-autoplay': { category: 'html-medios', severity: 'blocker' },
  'img-format': { category: 'html-medios', severity: 'warning' },
  'img-lazy': { category: 'html-medios', severity: 'warning' },
  'img-responsive': { category: 'html-medios', severity: 'warning' },
  'contrast-fail': { category: 'contraste', severity: 'blocker' },
  'cookie-reject-small': { category: 'cookies', severity: 'blocker' },
  'cookie-reject-hidden': { category: 'cookies', severity: 'blocker' },
  'cookie-no-explanation': { category: 'cookies', severity: 'blocker' },
  'img-alt-missing': { category: 'accesibilidad', severity: 'blocker' },
  'button-label': { category: 'accesibilidad', severity: 'blocker' },
  'a11y-violation': { category: 'accesibilidad', severity: 'blocker' },
};

export function classifyIssue(id) {
  return ISSUE_CATALOG[id] || { category: 'html-medios', severity: 'warning' };
}

export const SEVERITY_LABELS = {
  blocker: 'Bloqueantes',
  warning: 'Advertencias y mejoras',
};
