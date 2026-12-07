#!/usr/bin/env node
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { runAllChecks } from './run-checks.mjs';
import { parseArgs } from './lib/config.mjs';
import { formatOdsList } from './lib/ods.mjs';

function renderMarkdown(result) {
  const now = new Date().toISOString().slice(0, 10);
  const lines = [
    `# Informe ModaSur — Web sostenible (${now})`,
    '',
    '> Generado por `modasur-web-sostenible`. Ejecuta scripts deterministas antes de usar el LLM.',
    '',
    '## Resumen',
    '',
    `| Métrica | Valor |`,
    `| --- | --- |`,
    `| Peso estimado | **${result.totalKb} KB** (presupuesto ${result.budgetKb} KB) |`,
    `| CO₂ por visita (estim.) | **${result.co2.gramsPerVisit.toFixed(4)} g** |`,
    `| Hallazgos | **${result.issues.length}** |`,
    `| Lighthouse rendimiento | ${result.lighthouse?.performance != null ? (result.lighthouse.performance * 100).toFixed(0) : '— (no ejecutado)'} |`,
    `| Lighthouse accesibilidad | ${result.lighthouse?.accessibility != null ? (result.lighthouse.accessibility * 100).toFixed(0) : '—'} |`,
    '',
    '### Contexto (HTTP Archive Web Almanac 2025)',
    '',
    '- Mediana móvil (todas las páginas): **2 164 KB** — [Figura 14.3](https://almanac.httparchive.org/en/2025/page-weight)',
    '- Percentil 10 móvil: **516 KB** (referencia de sitios ligeros)',
    '- Presupuesto por defecto del skill: **1 024 KB** (~1 MB), configurable en `modasur-sostenible.config.json`',
    '',
    '## Hallazgos y ODS',
    '',
  ];

  if (result.issues.length === 0) {
    lines.push('_Sin hallazgos en esta ejecución._', '');
  } else {
    lines.push('| ID | Detalle | ODS |', '| --- | --- | --- |');
    for (const issue of result.issues) {
      lines.push(
        `| \`${issue.id}\` | ${issue.detail.replace(/\|/g, '\\|')} | ${formatOdsList(issue.ods || [])} |`
      );
    }
    lines.push('');
  }

  lines.push(
    '## Comprobaciones de cookies y accesibilidad',
    '',
    `- Banner cookies / RGPD: ${result.issues.some((i) => i.id.startsWith('cookie')) ? '⚠ revisar' : '✓ sin patrones oscuros detectados en HTML estático'}`,
    `- Contraste WCAG 2.2 AA: ${result.contrastSkipped ? '⚠ define `modasur-contrast.json`' : result.issues.some((i) => i.id === 'contrast-fail') ? '⚠ fallos' : '✓ pares declarados OK'}`,
    `- pa11y: ${result.a11ySkipped ? 'no ejecutado (falta --url)' : result.issues.some((i) => i.id === 'a11y-violation') ? '⚠ incidencias' : '✓'}`,
    '',
    '## Referencias legales y éticas (ModaSur)',
    '',
    '- [Guía cookies AEPD](https://www.aepd.es/guias/guia-cookies.pdf)',
    '- Ley 11/2023 — accesibilidad tiendas online',
    '- Estatuto de los Trabajadores / Ley 31/1995 PRL — registro de jornada y horas extra',
    '',
    '---',
    '*Cliente: ModaSur Online S.L. · Skill: modasur-web-sostenible*',
    ''
  );
  return lines.join('\n');
}

export async function generateReport(options = {}) {
  const args = options.args || parseArgs(process.argv);
  if (process.env.MODASUR_SKIP_LIGHTHOUSE === undefined && !args.url) {
    process.env.MODASUR_SKIP_LIGHTHOUSE = '1';
  }
  const result = await runAllChecks({ args, ...options });
  const md = renderMarkdown(result);
  const out =
    args.output ||
    join(result.targetDir, '.modasur-reports', `informe-${new Date().toISOString().slice(0, 10)}.md`);
  const dir = join(out, '..');
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(out, md, 'utf8');
  return { path: out, markdown: md, result };
}

const isMain = process.argv[1]?.endsWith('generate-report.mjs');
if (isMain) {
  const reportOnly = process.env.MODASUR_REPORT_ONLY === '1';
  const { path, result } = await generateReport();
  console.log(`Informe escrito en ${path} (${result.issues.length} hallazgos)`);
  if (reportOnly) {
    process.exit(0);
  }
  process.exit(result.passed ? 0 : 1);
}