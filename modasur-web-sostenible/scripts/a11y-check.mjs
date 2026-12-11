import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Ejecuta pa11y contra una URL (requiere servidor local).
 * En CI usar la misma URL que Lighthouse.
 */
export async function runA11y(url) {
  if (!url) {
    return {
      skipped: true,
      hint: 'Pasa --url http://127.0.0.1:PUERTO para análisis con pa11y',
      issues: [],
    };
  }
  const pa11yPath = join(process.cwd(), 'node_modules', 'pa11y', 'bin', 'pa11y.js');
  const cmd = existsSync(pa11yPath) ? `node "${pa11yPath}"` : 'npx --yes pa11y';
  const result = spawnSync(
    `${cmd} "${url}" --reporter json --standard WCAG2AA`,
    { shell: true, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }
  );
  let issues = [];
  if (result.stdout) {
    try {
      const findings = JSON.parse(result.stdout);
      issues = findings.map((f) => ({
        id: 'a11y-violation',
        file: url,
        detail: `${f.code}: ${f.message} (${f.selector})`,
        ods: [10, 12],
        meta: { ref: `${f.code}|${f.selector}`, code: f.code, selector: f.selector, message: f.message },
      }));
    } catch {
      issues.push({
        id: 'a11y-violation',
        file: url,
        detail: result.stderr || result.stdout || 'Error ejecutando pa11y',
        ods: [10, 12],
      });
    }
  }
  return { skipped: false, issues, exitCode: result.status };
}