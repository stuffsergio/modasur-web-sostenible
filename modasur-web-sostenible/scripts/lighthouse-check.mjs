import { spawnSync } from 'node:child_process';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { globSync } from 'glob';
import { loadConfig } from './lib/config.mjs';

export function runLighthouse(url, targetDir, config = loadConfig(targetDir)) {
  if (!url) {
    return { skipped: true, hint: 'Pasa --url para Lighthouse', issues: [], scores: null };
  }
  const outDir = join(targetDir, '.modasur-reports');
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
  const reportPath = join(outDir, 'lighthouse.json');

  const result = spawnSync(
    'npx',
    [
      'lighthouse',
      url,
      '--output=json',
      `--output-path=${reportPath}`,
      '--quiet',
      '--chrome-flags=--headless --no-sandbox',
      '--only-categories=performance,accessibility',
    ],
    { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024, shell: false }
  );

  const issues = [];
  let scores = null;
  let path = existsSync(reportPath) ? reportPath : null;
  if (!path) {
    const jsonFiles = globSync('**/lhr-*.json', { cwd: outDir, absolute: true });
    path = jsonFiles[0];
  }
  if (path && existsSync(path)) {
    try {
      const report = JSON.parse(readFileSync(path, 'utf8'));
      scores = {
        performance: report.categories?.performance?.score ?? null,
        accessibility: report.categories?.accessibility?.score ?? null,
      };
      const min = config.lighthouse?.performanceMinScore ?? 0.75;
      if (scores.performance !== null && scores.performance < min) {
        issues.push({
          id: 'lighthouse-perf',
          file: url,
          detail: `Puntuación rendimiento Lighthouse ${(scores.performance * 100).toFixed(0)} < ${min * 100}`,
          ods: [13],
          meta: { ref: 'performance', score: Math.round(scores.performance * 100), min: Math.round(min * 100) },
        });
      }
    } catch {
      issues.push({
        id: 'lighthouse-perf',
        file: url,
        detail: 'No se pudo analizar lighthouse.json',
        ods: [13],
      });
    }
  } else if (result.status !== 0) {
    issues.push({
      id: 'lighthouse-perf',
      file: url,
      detail: (result.stderr || result.stdout || 'Lighthouse no disponible').slice(0, 500),
      ods: [13],
    });
  }
  return { skipped: false, issues, scores, exitCode: result.status };
}