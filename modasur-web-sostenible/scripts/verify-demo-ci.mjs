#!/usr/bin/env node
/**
 * Puerta del repositorio del skill: la demo DEBE disparar hallazgos esperados.
 * En proyectos cliente usar run-checks.mjs directamente (exit 1 = bloquear deploy).
 */
import { runAllChecks } from './run-checks.mjs';

const REQUIRED_IDS = ['page-weight', 'cookie-reject-small', 'contrast-fail', 'video-autoplay'];
const MIN_FINDINGS = 8;

const target = process.argv.find((a, i) => process.argv[i - 1] === '--target') || 'examples/demo';
const url = process.argv.find((a, i) => process.argv[i - 1] === '--url') || null;

process.env.MODASUR_SKIP_LIGHTHOUSE = '1';
const result = await runAllChecks({ target, url });

const ids = new Set(result.issues.map((i) => i.id));
const missing = REQUIRED_IDS.filter((id) => !ids.has(id));

if (result.issues.length < MIN_FINDINGS) {
  console.error(`Se esperaban al menos ${MIN_FINDINGS} hallazgos; hay ${result.issues.length}.`);
  process.exit(1);
}
if (missing.length) {
  console.error(`Faltan hallazgos obligatorios de la demo: ${missing.join(', ')}`);
  process.exit(1);
}

console.log(
  `OK: demo de auditoría operativa (${result.issues.length} hallazgos, peso ${result.totalKb} KB).`
);
process.exit(0);