#!/usr/bin/env node
/**
 * Autotest del flujo de informes (sin red ni navegador):
 *  - informe.md + informe_implementacion.md (generación dual, --no-implementation, --implementation-output)
 *  - --json-output y comparativa --baseline (antes vs. después)
 *  - format-pr-comment.mjs (marcador, tabla, <details>, truncado seguro)
 * Uso: node modasur-web-sostenible/scripts/selftest-report.mjs
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const script = (n) => join(here, n);
const demo = join(root, 'examples', 'demo');
const env = { ...process.env, MODASUR_SKIP_LIGHTHOUSE: '1' };
const failures = [];

function check(cond, msg) {
  if (!cond) failures.push(msg);
  console.log(`${cond ? '✓' : '✗'} ${msg}`);
}

function run(file, args, { allowFail = true } = {}) {
  try {
    return { code: 0, out: execFileSync('node', [script(file), ...args], { env, cwd: root, encoding: 'utf8' }) };
  } catch (e) {
    if (!allowFail) throw e;
    return { code: e.status, out: String(e.stdout || '') + String(e.stderr || '') };
  }
}

if (!existsSync(join(demo, 'hero-heavy.jpg'))) {
  execFileSync('node', [script('prepare-demo.mjs')], { cwd: root, stdio: 'ignore' });
}

const tmp = mkdtempSync(join(tmpdir(), 'modasur-selftest-'));
try {
  // 1) Baseline = demo con fallos
  const before = join(tmp, 'before');
  cpSync(demo, before, { recursive: true });
  const r1 = run('generate-report.mjs', [
    '--target', before, '--output', join(tmp, 'out-before', 'informe.md'),
    '--json-output', join(tmp, 'before.json'),
  ]);
  check(r1.code === 1, 'demo con fallos: generate-report sale con código 1');
  check(existsSync(join(tmp, 'out-before', 'informe.md')), 'genera informe.md');
  check(existsSync(join(tmp, 'out-before', 'informe_implementacion.md')), 'genera informe_implementacion.md en la misma carpeta');
  const impl = readFileSync(join(tmp, 'out-before', 'informe_implementacion.md'), 'utf8');
  for (const needle of [
    'Actúa como **desarrollador web sostenible de ModaSur Online**',
    '## Reglas obligatorias',
    '### 🔴 Bloqueantes',
    '`image-heavy`',
    '**Acción exacta:**',
    '## Verificación',
    '## Criterios de aceptación',
    'compress-media.mjs',
  ]) check(impl.includes(needle), `prompt contiene «${needle}»`);
  check(impl.indexOf('🔴 Bloqueantes') < impl.indexOf('🟡 Advertencias'), 'bloqueantes antes que advertencias');
  check(!/(^|[\s`(])\/(?:home|workspace|tmp|Users|runner|var)\//.test(impl), 'el prompt no contiene rutas absolutas');

  // flags
  run('generate-report.mjs', ['--target', before, '--output', join(tmp, 'out-b', 'informe.md'), '--no-implementation']);
  check(existsSync(join(tmp, 'out-b', 'informe.md')) && !existsSync(join(tmp, 'out-b', 'informe_implementacion.md')), '--no-implementation solo genera informe.md');
  run('generate-report.mjs', ['--target', before, '--output', join(tmp, 'out-c', 'informe.md'), '--implementation-output', join(tmp, 'otra', 'prompt.md')]);
  check(existsSync(join(tmp, 'otra', 'prompt.md')), '--implementation-output respeta la ruta indicada');

  // 2) Después = demo corregida a mano
  const after = join(tmp, 'after');
  cpSync(demo, after, { recursive: true });
  const html = readFileSync(join(after, 'index.html'), 'utf8')
    .replace(' autoplay', '')
    .replace('<img src="hero-heavy.jpg"', '<img alt="Hero" src="hero-heavy.jpg"');
  writeFileSync(join(after, 'index.html'), html);
  writeFileSync(
    join(after, 'modasur-contrast.json'),
    readFileSync(join(after, 'modasur-contrast.json'), 'utf8').replace('#999999', '#747474')
  );
  run('generate-report.mjs', [
    '--target', after, '--output', join(tmp, 'out-after', 'informe.md'),
    '--json-output', join(tmp, 'after.json'), '--baseline', join(tmp, 'before.json'),
  ]);
  const after_ = JSON.parse(readFileSync(join(tmp, 'after.json'), 'utf8'));
  const c = after_.comparison;
  check(Boolean(c), 'el JSON incluye la comparativa con baseline');
  check(c && c.resolvedIssues.length >= 3 && c.newIssues.length === 0, 'hallazgos resueltos ≥ 3 y ninguno nuevo');
  check(c && ['improved', 'unchanged', 'worsened'].includes(c.ods[10].status) && c.ods[10].status === 'improved', 'ODS 10 mejorado');
  check(c && Object.keys(c.ods).join() === '3,8,10,12,13', 'estado de los ODS 3, 8, 10, 12, 13');
  const rep = readFileSync(join(tmp, 'out-after', 'informe.md'), 'utf8');
  check(rep.includes('## Comparativa con la rama base'), 'informe.md incluye la comparativa');
  const rc = run('run-checks.mjs', ['--target', after, '--baseline', join(tmp, 'before.json'), '--json-output', join(tmp, 'rc.json')]);
  check(rc.out.includes('Comparativa baseline'), 'run-checks imprime la comparativa con --baseline');
  check(existsSync(join(tmp, 'rc.json')), 'run-checks --json-output escribe el JSON');

  // 3) Comentario del PR
  const cm = join(tmp, 'comment.md');
  run('format-pr-comment.mjs', [
    '--current', join(tmp, 'after.json'), '--baseline', join(tmp, 'before.json'),
    '--implementation', join(tmp, 'out-after', 'informe_implementacion.md'), '--output', cm,
  ], { allowFail: false });
  const comment = readFileSync(cm, 'utf8');
  check(comment.startsWith('<!-- modasur-sostenible-pr-comment -->'), 'comentario con marcador oculto');
  check(comment.includes('Antes (`main`)') && comment.includes('Después (este PR)'), 'tabla Antes (main) vs. Después (este PR)');
  check(/\| ODS 13 .*(Mejorado|Sin cambios|Empeorado)/.test(comment), 'tabla de ODS');
  check(comment.includes('<summary>Prompt listo para el siguiente agente (informe_implementacion.md)</summary>'), 'bloque <details> con el prompt');
  check(comment.length < 65536, 'comentario < 65 536 caracteres');

  const small = join(tmp, 'small.md');
  run('format-pr-comment.mjs', [
    '--current', join(tmp, 'after.json'), '--baseline', join(tmp, 'before.json'),
    '--implementation', join(tmp, 'out-after', 'informe_implementacion.md'),
    '--max-chars', '4000', '--output', small,
  ], { allowFail: false });
  const sc = readFileSync(small, 'utf8');
  check(sc.length <= 4000, `truncado seguro respeta --max-chars (${sc.length} ≤ 4000)`);
  check(sc.includes('Prompt truncado') && sc.trimEnd().endsWith('</sub>') && sc.includes('</details>'), 'aviso de truncado y <details> bien cerrado');

  const nobase = join(tmp, 'nobase.md');
  run('format-pr-comment.mjs', ['--current', join(tmp, 'after.json'), '--baseline', join(tmp, 'no-existe.json'), '--output', nobase], { allowFail: false });
  check(readFileSync(nobase, 'utf8').includes('Sin baseline'), 'sin baseline: comentario degradado sin romper');

  // 4) Sitio limpio → prompt sin correcciones
  const clean = join(tmp, 'clean');
  mkdirSync(clean);
  writeFileSync(join(clean, 'index.html'), '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Ok</title></head><body><h1>ModaSur</h1></body></html>');
  const r4 = run('generate-report.mjs', ['--target', clean, '--output', join(tmp, 'out-clean', 'informe.md')]);
  check(r4.code === 0, 'sitio limpio: código de salida 0');
  const cleanImpl = readFileSync(join(tmp, 'out-clean', 'informe_implementacion.md'), 'utf8');
  check(cleanImpl.includes('Sin correcciones pendientes') && !cleanImpl.includes('Bloqueantes ('), 'sitio limpio: bloque «Sin correcciones pendientes»');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`\n${failures.length} comprobación(es) fallida(s).`);
  process.exit(1);
}
console.log('\nOK: flujo informe.md + informe_implementacion.md + comparativa + comentario de PR.');
