#!/usr/bin/env node
import { loadConfig, parseArgs } from './lib/config.mjs';
import { scanHtmlFiles } from './lib/html-scan.mjs';
import { checkCookieBanners } from './cookie-banner-check.mjs';
import { checkContrastPairs } from './contrast-check.mjs';
import { estimateCo2ForTarget } from './estimate-co2.mjs';
import { runA11y } from './a11y-check.mjs';
import { runLighthouse } from './lighthouse-check.mjs';

export async function runAllChecks(options = {}) {
  const args = options.args || parseArgs(process.argv);
  const targetDir = options.target || args.target;
  const url = options.url ?? args.url;
  const config = loadConfig(targetDir);

  const scan = scanHtmlFiles(targetDir);
  const issues = [...scan.issues];

  const budgetKb = config.pageWeightBudgetKb ?? 1024;
  const totalKb = Math.round(scan.totalBytes / 1024);
  if (totalKb > budgetKb) {
    issues.push({
      id: 'page-weight',
      file: targetDir,
      detail: `Peso estimado ${totalKb} KB supera el presupuesto ${budgetKb} KB`,
      ods: [12, 13],
    });
  }

  const maxImg = config.maxSingleImageKb ?? 200;
  for (const m of scan.media.filter((x) => x.type === 'image')) {
    const kb = Math.round(m.bytes / 1024);
    if (kb > maxImg) {
      issues.push({
        id: 'image-heavy',
        file: m.path,
        detail: `Imagen ${kb} KB > máximo ${maxImg} KB`,
        ods: [12, 13],
      });
    }
  }

  issues.push(...checkCookieBanners(targetDir));
  const contrast = checkContrastPairs(targetDir, config);
  issues.push(...(contrast.issues || []));

  const co2 = estimateCo2ForTarget(targetDir, config);
  if (co2.gramsPerVisit > 0.5) {
    issues.push({
      id: 'co2-high',
      file: targetDir,
      detail: `CO₂ estimado ${co2.gramsPerVisit.toFixed(3)} g/visita (umbral orientativo 0,5 g)`,
      ods: [13],
    });
  }

  const a11y = await runA11y(url);
  if (!a11y.skipped) issues.push(...a11y.issues);

  const skipLh = options.skipLighthouse || process.env.MODASUR_SKIP_LIGHTHOUSE === '1';
  const lh = skipLh
    ? { skipped: true, issues: [], scores: null }
    : runLighthouse(url, targetDir, config);
  if (!lh.skipped) issues.push(...lh.issues);

  return {
    targetDir,
    url,
    config,
    totalBytes: scan.totalBytes,
    totalKb,
    budgetKb,
    co2,
    lighthouse: lh.scores,
    contrastSkipped: contrast.skipped,
    a11ySkipped: a11y.skipped,
    lighthouseSkipped: lh.skipped || skipLh,
    issues,
    passed: issues.length === 0,
  };
}

const isMain = process.argv[1]?.endsWith('run-checks.mjs');
if (isMain) {
  const args = parseArgs(process.argv);
  if (process.env.MODASUR_SKIP_LIGHTHOUSE === undefined && !args.url) {
    process.env.MODASUR_SKIP_LIGHTHOUSE = '1';
  }
  const result = await runAllChecks({ args });
  if (args.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(
      result.passed
        ? `✓ Comprobaciones superadas (${result.totalKb} KB)`
        : `✗ ${result.issues.length} hallazgo(s) — ${result.totalKb} KB (presupuesto ${result.budgetKb} KB)`
    );
  }
  process.exit(result.passed ? 0 : 1);
}