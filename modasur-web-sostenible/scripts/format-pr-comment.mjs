#!/usr/bin/env node
/**
 * Genera el comentario Markdown del Pull Request (antes `main` vs. después este PR).
 *
 *   node format-pr-comment.mjs --current current.json [--baseline baseline.json] \
 *     [--implementation informe_implementacion.md] [--output comment.md] \
 *     [--max-chars 60000] [--artifact-url URL] [--base-label main]
 *
 * El comentario lleva el marcador oculto PR_COMMENT_MARKER para que el workflow
 * actualice el comentario existente en lugar de crear uno nuevo en cada push.
 */
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compareSnapshots, formatDelta, ODS_STATUS_LABELS, ODS_TRACKED } from './lib/snapshot.mjs';

export const PR_COMMENT_MARKER = '<!-- modasur-sostenible-pr-comment -->';
/** Límite de GitHub: 65 536 caracteres por comentario; dejamos margen. */
export const DEFAULT_MAX_CHARS = 60000;

const DETAILS_SUMMARY = 'Prompt listo para el siguiente agente (informe_implementacion.md)';

function fmtG(n) {
  return `${n.toFixed(4)} g`;
}

function issueLine(i) {
  const where = i.fileRel && i.fileRel !== '.' ? ` — \`${i.fileRel}\`` : '';
  const sev = i.severity === 'blocker' ? '🔴' : '🟡';
  return `- ${sev} \`${i.id}\`${where}: ${i.detail.replace(/\|/g, '\\|')}`;
}

function listBlock(title, issues, limit = 15) {
  if (!issues.length) return [];
  const lines = [`**${title} (${issues.length})**`, ''];
  lines.push(...issues.slice(0, limit).map(issueLine));
  if (issues.length > limit) lines.push(`- …y ${issues.length - limit} más (ver artifact \`modasur-informes\`).`);
  lines.push('');
  return lines;
}

/** Trunca por líneas, sin partir una línea a medias. */
export function truncateLines(text, maxChars) {
  if (text.length <= maxChars) return { text, truncated: false };
  const cut = text.slice(0, Math.max(0, maxChars));
  const lastNl = cut.lastIndexOf('\n');
  return { text: (lastNl > 0 ? cut.slice(0, lastNl) : cut).trimEnd(), truncated: true };
}

export function formatPrComment({
  current,
  baseline = null,
  implementation = '',
  maxChars = DEFAULT_MAX_CHARS,
  artifactUrl = null,
  baseLabel = 'main',
  prLabel = 'este PR',
} = {}) {
  const cmp = baseline ? compareSnapshots(baseline, current) : null;
  const artifactRef = artifactUrl
    ? `[artifact \`modasur-informes\`](${artifactUrl})`
    : 'artifact `modasur-informes` del workflow';

  const head = [
    PR_COMMENT_MARKER,
    '## 🌱 ModaSur — comprobaciones sostenibles',
    '',
    cmp
      ? `Comparativa **Antes (\`${baseLabel}\`)** vs. **Después (${prLabel})**.`
      : `Sin baseline de \`${baseLabel}\`: se muestra solo el estado de ${prLabel}.`,
    '',
  ];

  const body = [];
  if (cmp) {
    body.push(
      `| Métrica | Antes (\`${baseLabel}\`) | Después (${prLabel}) | Δ |`,
      '| --- | ---: | ---: | --- |',
      `| Peso total | ${cmp.base.totalKb} KB | ${cmp.current.totalKb} KB | ${`${formatDelta(cmp.delta.kb, 'KB', 0, cmp.delta.kbPercent)} ${cmp.delta.kb < 0 ? '✅' : cmp.delta.kb > 0 ? '⚠️' : ''}`.trim()} |`,
      `| CO₂ por visita (estim.) | ${fmtG(cmp.base.co2)} | ${fmtG(cmp.current.co2)} | ${`${formatDelta(cmp.delta.co2, 'g', 4, cmp.delta.co2Percent)} ${Number(cmp.delta.co2.toFixed(4)) < 0 ? '✅' : Number(cmp.delta.co2.toFixed(4)) > 0 ? '⚠️' : ''}`.trim()} |`,
      `| Hallazgos totales | ${cmp.base.issues} | ${cmp.current.issues} | ${formatDelta(cmp.delta.issues)} (🆕 ${cmp.newIssues.length} · ✔️ ${cmp.resolvedIssues.length} resueltos) |`,
      `| Hallazgos bloqueantes | ${cmp.base.blockers} | ${cmp.current.blockers} | ${formatDelta(cmp.current.blockers - cmp.base.blockers)} |`,
      ''
    );
    body.push(
      '| Hallazgos por categoría | Antes | Después | Nuevos | Resueltos |',
      '| --- | ---: | ---: | ---: | ---: |',
      ...Object.values(cmp.categories).map(
        (c) => `| ${c.label} | ${c.before} | ${c.after} | ${c.new} | ${c.resolved} |`
      ),
      ''
    );
    body.push(
      '| ODS | Antes | Después | Estado |',
      '| --- | ---: | ---: | --- |',
      ...ODS_TRACKED.map((n) => {
        const o = cmp.ods[n];
        return `| ${o.label} | ${o.before} | ${o.after} | ${ODS_STATUS_LABELS[o.status]} |`;
      }),
      '',
      '<sub>ODS 3 y 8 (bienestar laboral, horas extra) no se miden con los scripts de front-end: aparecen como «sin cambios».</sub>',
      ''
    );
    body.push(...listBlock('🆕 Hallazgos nuevos en este PR', cmp.newIssues));
    body.push(...listBlock('✔️ Hallazgos resueltos en este PR', cmp.resolvedIssues));
  } else {
    body.push(
      '| Métrica | Valor |',
      '| --- | ---: |',
      `| Peso total | ${current.totalKb} KB (presupuesto ${current.budgetKb} KB) |`,
      `| CO₂ por visita (estim.) | ${fmtG(current.co2.gramsPerVisit)} |`,
      `| Hallazgos | ${current.summary.total} (${current.summary.blockers} bloqueantes) |`,
      ''
    );
    body.push(...listBlock('Hallazgos', current.issues));
  }

  const status =
    current.summary.total === 0
      ? '✅ **Sin hallazgos pendientes.**'
      : `⚠️ **${current.summary.total} hallazgo(s)** pendiente(s) (${current.summary.blockers} bloqueantes, ${current.summary.warnings} advertencias).`;
  body.push(status, '');

  const footer = [
    '',
    `<sub>Informe ejecutivo con ODS (\`informe.md\`) y prompt (\`informe_implementacion.md\`) en el ${artifactRef}. Este comentario se actualiza en cada push. · Generado por \`modasur-web-sostenible\`.</sub>`,
  ];

  const fixed = [...head, ...body].join('\n');
  const footerText = footer.join('\n');

  let details = '';
  if (implementation && implementation.trim()) {
    const open = [
      '<details>',
      `<summary>${DETAILS_SUMMARY}</summary>`,
      '',
      '````markdown',
    ].join('\n');
    const close = '\n````\n\n</details>';
    const notice = `\n\n> ⚠️ Prompt truncado por el límite de comentarios de GitHub. Descarga el completo en el ${artifactRef}.`;
    // 4 backticks seguidos romperían la valla exterior.
    const safe = implementation.replace(/^`{4,}/gm, '```').trimEnd();
    const room = maxChars - fixed.length - footerText.length - open.length - close.length - notice.length - 8;
    const { text, truncated } = truncateLines(safe, room);
    details = `${open}\n${text}${close}${truncated ? notice : ''}`;
  }

  return `${fixed}\n${details}${footerText}\n`;
}

function parseCli(argv) {
  const a = {
    current: null,
    baseline: null,
    implementation: null,
    output: null,
    maxChars: DEFAULT_MAX_CHARS,
    artifactUrl: null,
    baseLabel: 'main',
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === '--current' && v) a.current = argv[++i];
    else if (k === '--baseline' && v) a.baseline = argv[++i];
    else if (k === '--implementation' && v) a.implementation = argv[++i];
    else if (k === '--output' && v) a.output = argv[++i];
    else if (k === '--max-chars' && v) a.maxChars = Number(argv[++i]);
    else if (k === '--artifact-url' && v) a.artifactUrl = argv[++i];
    else if (k === '--base-label' && v) a.baseLabel = argv[++i];
  }
  return a;
}

function readJson(path, label) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (err) {
    console.error(`No se pudo leer ${label} (${path}): ${err.message}`);
    process.exit(2);
  }
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const a = parseCli(process.argv);
  if (!a.current) {
    console.error('Uso: format-pr-comment.mjs --current current.json [--baseline baseline.json] [--implementation informe_implementacion.md] [--output comment.md]');
    process.exit(2);
  }
  const current = readJson(a.current, '--current');
  const baseline = a.baseline && existsSync(a.baseline) ? readJson(a.baseline, '--baseline') : null;
  if (a.baseline && !baseline) console.warn(`⚠ Baseline no encontrado (${a.baseline}); comentario sin comparativa.`);
  const implementation =
    a.implementation && existsSync(a.implementation) ? readFileSync(a.implementation, 'utf8') : '';
  const md = formatPrComment({
    current,
    baseline,
    implementation,
    maxChars: a.maxChars,
    artifactUrl: a.artifactUrl,
    baseLabel: a.baseLabel,
  });
  if (a.output) {
    mkdirSync(dirname(a.output), { recursive: true });
    writeFileSync(a.output, md, 'utf8');
    console.log(`Comentario del PR escrito en ${a.output} (${md.length} caracteres)`);
  } else {
    process.stdout.write(md);
  }
}
