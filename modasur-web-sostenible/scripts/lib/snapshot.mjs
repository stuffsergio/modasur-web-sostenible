/**
 * Resultado estructurado (JSON) de las comprobaciones y comparativa baseline → actual.
 * El JSON es la fuente única para informe.md, informe_implementacion.md y el comentario del PR.
 */
import { readFileSync, existsSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { CATEGORIES, classifyIssue } from './issue-meta.mjs';
import { ODS_LABELS } from './ods.mjs';

export const SNAPSHOT_SCHEMA = 1;
export const ODS_TRACKED = [3, 8, 10, 12, 13];

const posix = (p) => p.split('\\').join('/');

function relTo(base, p) {
  if (!p || typeof p !== 'string') return p ?? null;
  if (/^https?:\/\//.test(p)) return p;
  return posix(relative(resolve(base), resolve(p))) || '.';
}

export function issueKey(issue, occurrence = 0) {
  const ref = issue.meta?.ref ?? String(issue.detail || '').replace(/[\d.,]+/g, '#');
  const base = `${issue.id}|${issue.fileRel ?? ''}|${ref}`;
  return occurrence ? `${base}#${occurrence}` : base;
}

/** Convierte el resultado de runAllChecks en un JSON estable y sin rutas absolutas. */
export function buildSnapshot(result, { cwd = process.cwd() } = {}) {
  const seen = new Map();
  const issues = result.issues.map((raw) => {
    const { category, severity } = classifyIssue(raw.id);
    const issue = {
      id: raw.id,
      category,
      severity,
      file: relTo(cwd, raw.file),
      fileRel: relTo(result.targetDir, raw.file),
      detail: String(raw.detail || '')
        .split(resolve(result.targetDir))
        .join('<target>')
        .split(cwd)
        .join('.'),
      ods: [...new Set(raw.ods || [])].sort((a, b) => a - b),
      meta: raw.meta || {},
    };
    const base = issueKey(issue);
    const n = seen.get(base) || 0;
    seen.set(base, n + 1);
    issue.key = issueKey(issue, n);
    return issue;
  });

  const byCategory = Object.fromEntries(Object.keys(CATEGORIES).map((c) => [c, 0]));
  for (const i of issues) byCategory[i.category] = (byCategory[i.category] || 0) + 1;

  const ods = Object.fromEntries(ODS_TRACKED.map((n) => [n, 0]));
  for (const i of issues) for (const n of i.ods) if (n in ods) ods[n] += 1;

  return {
    schema: SNAPSHOT_SCHEMA,
    generatedAt: result.checkedAt || new Date().toISOString(),
    targetDir: relTo(cwd, result.targetDir),
    url: result.url || null,
    totalKb: result.totalKb,
    budgetKb: result.budgetKb,
    maxImageKb: result.maxImageKb ?? result.config?.maxSingleImageKb ?? 200,
    co2: {
      gramsPerVisit: Number(result.co2.gramsPerVisit.toFixed(6)),
      bytes: result.co2.bytes,
      threshold: 0.5,
    },
    lighthouse: result.lighthouse || null,
    skipped: {
      contrast: Boolean(result.contrastSkipped),
      a11y: Boolean(result.a11ySkipped),
      lighthouse: Boolean(result.lighthouseSkipped),
    },
    passed: result.passed,
    summary: {
      total: issues.length,
      blockers: issues.filter((i) => i.severity === 'blocker').length,
      warnings: issues.filter((i) => i.severity === 'warning').length,
      byCategory,
      ods,
    },
    issues,
  };
}

export function loadBaseline(path) {
  if (!existsSync(path)) {
    console.warn(`⚠ Baseline no encontrado (${path}); se omite la comparativa.`);
    return null;
  }
  try {
    const data = JSON.parse(readFileSync(path, 'utf8'));
    if (!Array.isArray(data.issues) || typeof data.totalKb !== 'number') {
      throw new Error('formato inesperado (¿es un JSON generado con --json-output?)');
    }
    return data;
  } catch (err) {
    console.error(`Baseline inválido (${path}): ${err.message}`);
    process.exit(2);
  }
}

function odsStatus(before, after) {
  if (after < before) return 'improved';
  if (after > before) return 'worsened';
  return 'unchanged';
}

export function compareSnapshots(base, current) {
  const baseKeys = new Map(base.issues.map((i) => [i.key, i]));
  const curKeys = new Map(current.issues.map((i) => [i.key, i]));
  const newIssues = current.issues.filter((i) => !baseKeys.has(i.key));
  const resolvedIssues = base.issues.filter((i) => !curKeys.has(i.key));
  const persistingIssues = current.issues.filter((i) => baseKeys.has(i.key));

  const sumBy = (snap, field, value) => snap.issues.filter((i) => i[field] === value).length;
  const categories = Object.fromEntries(
    Object.entries(CATEGORIES).map(([id, label]) => {
      const before = sumBy(base, 'category', id);
      const after = sumBy(current, 'category', id);
      return [
        id,
        {
          label,
          before,
          after,
          new: newIssues.filter((i) => i.category === id).length,
          resolved: resolvedIssues.filter((i) => i.category === id).length,
        },
      ];
    })
  );

  const odsCount = (snap, n) => snap.issues.filter((i) => i.ods.includes(n)).length;
  const ods = Object.fromEntries(
    ODS_TRACKED.map((n) => {
      const before = odsCount(base, n);
      const after = odsCount(current, n);
      return [n, { label: ODS_LABELS[n], before, after, status: odsStatus(before, after) }];
    })
  );

  const kbDelta = current.totalKb - base.totalKb;
  const co2Delta = current.co2.gramsPerVisit - base.co2.gramsPerVisit;
  const blockers = (s) => s.issues.filter((i) => i.severity === 'blocker').length;

  return {
    base: {
      totalKb: base.totalKb,
      co2: base.co2.gramsPerVisit,
      issues: base.issues.length,
      blockers: blockers(base),
    },
    current: {
      totalKb: current.totalKb,
      co2: current.co2.gramsPerVisit,
      issues: current.issues.length,
      blockers: blockers(current),
    },
    delta: {
      kb: kbDelta,
      kbPercent: base.totalKb ? Number(((kbDelta / base.totalKb) * 100).toFixed(1)) : null,
      co2: Number(co2Delta.toFixed(6)),
      co2Percent: base.co2.gramsPerVisit
        ? Number(((co2Delta / base.co2.gramsPerVisit) * 100).toFixed(1))
        : null,
      issues: current.issues.length - base.issues.length,
    },
    categories,
    ods,
    newIssues,
    resolvedIssues,
    persistingCount: persistingIssues.length,
    hasRegressions: newIssues.length > 0 || (kbDelta > 0 && current.totalKb > current.budgetKb),
  };
}

export const ODS_STATUS_LABELS = {
  improved: '✅ Mejorado',
  worsened: '⚠️ Empeorado',
  unchanged: '➖ Sin cambios',
};

export function formatDelta(value, unit = '', digits = 0, percent = null) {
  const rounded = Number(value.toFixed(digits));
  const sign = rounded > 0 ? '+' : rounded < 0 ? '−' : '±';
  const abs = Math.abs(value).toFixed(digits);
  const pct = percent == null ? '' : ` (${percent > 0 ? '+' : percent < 0 ? '−' : '±'}${Math.abs(percent).toFixed(1)} %)`;
  return `${sign}${abs}${unit ? ` ${unit}` : ''}${pct}`;
}

export function describeComparison(c) {
  const lines = [
    `Comparativa baseline → actual:`,
    `  Peso: ${c.base.totalKb} KB → ${c.current.totalKb} KB (${formatDelta(c.delta.kb, 'KB', 0, c.delta.kbPercent)})`,
    `  CO₂/visita: ${c.base.co2.toFixed(4)} g → ${c.current.co2.toFixed(4)} g (${formatDelta(c.delta.co2, 'g', 4, c.delta.co2Percent)})`,
    `  Hallazgos: ${c.base.issues} → ${c.current.issues} (nuevos ${c.newIssues.length}, resueltos ${c.resolvedIssues.length})`,
    `  ODS: ${ODS_TRACKED.map((n) => `${n}=${c.ods[n].status}`).join(' · ')}`,
  ];
  return lines.join('\n');
}
