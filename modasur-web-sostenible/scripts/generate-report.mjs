#!/usr/bin/env node
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, relative, basename } from 'node:path';
import { runAllChecks } from './run-checks.mjs';
import { parseArgs } from './lib/config.mjs';
import { formatOdsList } from './lib/ods.mjs';
import { CATEGORIES } from './lib/issue-meta.mjs';
import {
  buildSnapshot,
  loadBaseline,
  compareSnapshots,
  formatDelta,
  ODS_STATUS_LABELS,
  ODS_TRACKED,
} from './lib/snapshot.mjs';
import { renderImplementation } from './lib/implementation.mjs';

function renderComparison(c) {
  const lines = [
    '## Comparativa con la rama base (antes vs. después)',
    '',
    '| Métrica | Antes (base) | Después | Δ |',
    '| --- | --- | --- | --- |',
    `| Peso total | ${c.base.totalKb} KB | ${c.current.totalKb} KB | ${formatDelta(c.delta.kb, 'KB', 0, c.delta.kbPercent)} |`,
    `| CO₂ por visita | ${c.base.co2.toFixed(4)} g | ${c.current.co2.toFixed(4)} g | ${formatDelta(c.delta.co2, 'g', 4, c.delta.co2Percent)} |`,
    `| Hallazgos | ${c.base.issues} | ${c.current.issues} | ${formatDelta(c.delta.issues)} (nuevos ${c.newIssues.length}, resueltos ${c.resolvedIssues.length}) |`,
    '',
    '| Categoría | Antes | Después | Nuevos | Resueltos |',
    '| --- | --- | --- | --- | --- |',
    ...Object.values(c.categories).map(
      (x) => `| ${x.label} | ${x.before} | ${x.after} | ${x.new} | ${x.resolved} |`
    ),
    '',
    '| ODS | Antes | Después | Estado |',
    '| --- | --- | --- | --- |',
    ...ODS_TRACKED.map(
      (n) => `| ${c.ods[n].label} | ${c.ods[n].before} | ${c.ods[n].after} | ${ODS_STATUS_LABELS[c.ods[n].status]} |`
    ),
    '',
  ];
  return lines.join('\n');
}

function renderMarkdown(result, snapshot, comparison, implementationName) {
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
    ...(comparison ? [renderComparison(comparison)] : []),
    '## Hallazgos y ODS',
    '',
  ];

  if (result.issues.length === 0) {
    lines.push('_Sin hallazgos en esta ejecución._', '');
  } else {
    lines.push('| ID | Categoría | Detalle | ODS |', '| --- | --- | --- | --- |');
    for (const issue of snapshot.issues) {
      lines.push(
        `| \`${issue.id}\` | ${CATEGORIES[issue.category] || issue.category} | ${issue.detail.replace(/\|/g, '\\|')} | ${formatOdsList(issue.ods || [])} |`
      );
    }
    lines.push('');
  }

  lines.push(
    ...(implementationName && result.issues.length
      ? [
          `> **Siguiente paso para el agente de IA:** abre \`${implementationName}\` (prompt con las tareas exactas) y aplícalo.`,
          '',
        ]
      : []),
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
  const snapshot = buildSnapshot(result);
  const baseline = args.baseline ? loadBaseline(args.baseline) : null;
  const comparison = baseline ? compareSnapshots(baseline, snapshot) : null;
  if (comparison) snapshot.comparison = comparison;

  const out =
    args.output ||
    join(result.targetDir, '.modasur-reports', `informe-${new Date().toISOString().slice(0, 10)}.md`);
  const dir = dirname(out);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  let implementationPath = null;
  let implementation = null;
  if (!args.noImplementation) {
    implementationPath = args.implementationOutput || join(dir, 'informe_implementacion.md');
    const implDir = dirname(implementationPath);
    if (!existsSync(implDir)) mkdirSync(implDir, { recursive: true });
    const rel = relative(process.cwd(), out).split('\\').join('/');
    implementation = renderImplementation(snapshot, {
      comparison,
      outputHint: rel.startsWith('..') ? basename(out) : rel,
    });
    writeFileSync(implementationPath, implementation, 'utf8');
  }

  const md = renderMarkdown(
    result,
    snapshot,
    comparison,
    implementationPath ? implementationPath.split('\\').pop().split('/').pop() : null
  );
  writeFileSync(out, md, 'utf8');

  if (args.jsonOutput) {
    const jdir = dirname(args.jsonOutput);
    if (!existsSync(jdir)) mkdirSync(jdir, { recursive: true });
    writeFileSync(args.jsonOutput, JSON.stringify(snapshot, null, 2), 'utf8');
  }
  return { path: out, markdown: md, implementationPath, implementation, snapshot, comparison, result };
}

const isMain = process.argv[1]?.endsWith('generate-report.mjs');
if (isMain) {
  const reportOnly = process.env.MODASUR_REPORT_ONLY === '1';
  const { path, implementationPath, result } = await generateReport();
  console.log(`Informe escrito en ${path} (${result.issues.length} hallazgos)`);
  if (implementationPath) console.log(`Prompt de implementación escrito en ${implementationPath}`);
  if (reportOnly) {
    process.exit(0);
  }
  process.exit(result.passed ? 0 : 1);
}