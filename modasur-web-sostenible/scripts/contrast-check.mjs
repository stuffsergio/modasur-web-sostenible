import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { contrastRatio, parseCssColor } from './lib/wcag-contrast.mjs';
import { loadConfig } from './lib/config.mjs';

/**
 * Comprueba pares de color declarados en modasur-contrast.json junto al HTML.
 * Ejemplo: { "pairs": [{ "foreground": "#999", "background": "#fff", "large": false }] }
 */
export function checkContrastPairs(targetDir, config = loadConfig(targetDir)) {
  const issues = [];
  const path = join(targetDir.replace(/\/$/, ''), 'modasur-contrast.json');
  if (!existsSync(path)) {
    return {
      issues: [],
      skipped: true,
      hint: 'Crea modasur-contrast.json con pares foreground/background para auditar contraste WCAG 2.2',
    };
  }
  const data = JSON.parse(readFileSync(path, 'utf8'));
  const minNormal = config.contrast?.normalText ?? 4.5;
  const minLarge = config.contrast?.largeText ?? 3;

  for (const pair of data.pairs || []) {
    const fg = parseCssColor(pair.foreground);
    const bg = parseCssColor(pair.background);
    if (!fg || !bg) continue;
    const ratio = contrastRatio(fg, bg);
    const required = pair.large ? minLarge : minNormal;
    if (ratio < required) {
      issues.push({
        id: 'contrast-fail',
        file: path,
        detail: `Contraste ${ratio.toFixed(2)}:1 (${pair.label || pair.foreground} sobre ${pair.background}); mínimo ${required}:1`,
        ods: [10],
        meta: {
          ref: `${pair.label || ''}|${pair.foreground}|${pair.background}`,
          label: pair.label || null,
          foreground: pair.foreground,
          background: pair.background,
          large: Boolean(pair.large),
          ratio: Number(ratio.toFixed(2)),
          required,
        },
      });
    }
  }
  return { issues, skipped: false };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const target = process.argv[2] || process.cwd();
  const result = checkContrastPairs(target);
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.issues?.length ? 1 : 0);
}