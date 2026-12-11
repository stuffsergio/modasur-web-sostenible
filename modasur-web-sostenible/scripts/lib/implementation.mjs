/**
 * informe_implementacion.md — prompt de entrada directo para el siguiente agente de IA
 * (Cursor, Claude Code, GitHub Copilot, Codex). Se genera solo a partir de datos medidos
 * por los scripts deterministas (snapshot JSON); no inventa métricas.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, posix } from 'node:path';
import { globSync } from 'glob';
import { CATEGORIES, SEVERITY_LABELS } from './issue-meta.mjs';
import { parseCssColor, suggestForeground, contrastRatio } from './wcag-contrast.mjs';
import { formatOdsList } from './ods.mjs';

const SCRIPTS = 'modasur-web-sostenible/scripts';
const ASSETS = 'modasur-web-sostenible/assets';
const MAX_TASKS_PER_ID = 25;

const p = (...parts) => posix.join(...parts.filter(Boolean).map((x) => String(x).split('\\').join('/')));
const code = (s) => `\`${s}\``;

/** Busca dónde se usa un color (hex) en CSS/HTML del target para citar archivo:línea. */
function findColorUsages(targetDir, hex) {
  if (!targetDir || !hex || !existsSync(targetDir)) return [];
  const variants = new Set([hex.toLowerCase()]);
  const short = hex.toLowerCase().match(/^#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3$/);
  if (short) variants.add(`#${short[1]}${short[2]}${short[3]}`);
  const files = globSync('**/*.{css,html,htm}', {
    cwd: targetDir,
    ignore: ['**/node_modules/**', '**/dist/**', '**/.git/**'],
  });
  const out = [];
  for (const f of files.sort()) {
    const lines = readFileSync(join(targetDir, f), 'utf8').split('\n');
    lines.forEach((line, idx) => {
      const low = line.toLowerCase();
      for (const v of variants) {
        const re = new RegExp(`${v}(?![0-9a-f])`);
        if (re.test(low)) {
          out.push(`${p(f)}:${idx + 1}`);
          break;
        }
      }
    });
  }
  return out.slice(0, 5);
}

/** Convierte un hallazgo del snapshot en una tarea ejecutable. */
export function taskFor(issue, ctx) {
  const m = issue.meta || {};
  const target = ctx.targetDir;
  const inTarget = (rel) => (rel && rel !== '.' ? p(target, rel) : target);
  const htmlFile = inTarget(issue.fileRel);
  const t = {
    id: issue.id,
    severity: issue.severity,
    category: issue.category,
    file: htmlFile,
    element: null,
    current: null,
    goal: null,
    actions: [],
    isNew: ctx.newKeys?.has(issue.key) || false,
    ods: issue.ods,
  };

  switch (issue.id) {
    case 'page-weight': {
      t.file = target;
      t.element = 'Peso total de la página (HTML + CSS + JS + medios)';
      t.current = `${m.kb ?? ctx.snapshot.totalKb} KB`;
      t.goal = `≤ ${m.budgetKb ?? ctx.snapshot.budgetKb} KB`;
      t.actions = [
        'Resuelve primero las tareas `image-heavy` e `img-format` (los medios suelen ser la mayor parte del peso).',
        'Elimina medios que ningún HTML referencia y minifica CSS/JS propios si siguen por encima del presupuesto.',
        `Mide de nuevo con ${code(`node ${SCRIPTS}/run-checks.mjs --target ${target}`)}; no estimes el peso a ojo.`,
      ];
      break;
    }
    case 'image-heavy': {
      const asset = m.asset || m.ref;
      const assetPath = inTarget(asset);
      const dir = p(dirname(assetPath));
      t.file = assetPath;
      t.element = `Archivo de imagen ${code(assetPath)}`;
      t.current = `${m.kb} KB`;
      t.goal = `≤ ${m.maxKb ?? ctx.snapshot.maxImageKb} KB`;
      t.actions = [
        `Ejecuta ${code(`node ${SCRIPTS}/compress-media.mjs --in ${dir} --out ${p(dir, 'optimized')} --max-width 1600 --quality 75`)}.`,
        `Copia ${code(p(dir, 'optimized', asset.split('/').pop().replace(/\.[^.]+$/, '.webp')))} junto al original (misma carpeta de la web) y actualiza el ${code('src')}/${code('srcset')} del HTML que lo referencia.`,
        'Si tras la compresión sigue por encima del máximo, baja `--quality` (60–70) o reduce `--max-width`; no cambies el diseño visible.',
        'Elimina el original y la carpeta `optimized/` solo cuando nada los referencie.',
      ];
      break;
    }
    case 'img-format': {
      const asset = m.asset || m.ref;
      const assetPath = inTarget(asset);
      t.element = m.element ? code(m.element) : `Imagen ${code(assetPath)}`;
      t.current = `formato ${m.ext || 'no WebP/AVIF'}`;
      t.goal = 'WebP o AVIF';
      t.actions = [
        `Convierte con ${code(`node ${SCRIPTS}/compress-media.mjs --in ${p(dirname(assetPath))} --out ${p(dirname(assetPath), 'optimized')}`)} (añade ${code('--avif')} si quieres AVIF).`,
        `Cambia el ${code(`src="${m.src}"`)} del HTML ${code(htmlFile)} al archivo ${code('.webp')} generado (o usa ${code('<picture>')} con fallback).`,
      ];
      break;
    }
    case 'img-lazy': {
      t.element = code(m.element || `<img src="${m.src}">`);
      t.current = 'sin loading="lazy"';
      t.goal = 'loading="lazy" (+ decoding="async")';
      t.actions = [
        `Añade ${code('loading="lazy" decoding="async"')} a esa etiqueta ${code('<img>')} en ${code(htmlFile)}.`,
        'No lo añadas a la primera imagen visible (probable LCP).',
      ];
      break;
    }
    case 'img-responsive': {
      t.element = code(m.element || `<img src="${m.src}">`);
      t.current = 'sin srcset/sizes';
      t.goal = 'srcset + sizes con 2–3 anchos';
      t.actions = [
        `Genera variantes con ${code(`node ${SCRIPTS}/compress-media.mjs --in <carpeta-imagen> --max-width 480`)} (repite con 800 y 1200 si hace falta).`,
        `Declara ${code('srcset="img-480.webp 480w, img-800.webp 800w, img-1200.webp 1200w"')} y ${code('sizes="(max-width: 600px) 100vw, 800px"')} en ${code(htmlFile)}; conserva ${code('width')}/${code('height')} para evitar saltos de layout.`,
      ];
      break;
    }
    case 'img-alt-missing': {
      t.element = code(m.element || `<img src="${m.src}">`);
      t.current = 'sin atributo alt';
      t.goal = 'alt descriptivo en español (o alt="" si es decorativa)';
      t.actions = [
        `Añade ${code('alt')} en ${code(htmlFile)}: describe la función o el contenido de la imagen en 1 frase; usa ${code('alt=""')} solo si es puramente decorativa.`,
        'No inventes datos del producto: si no sabes qué muestra la imagen, déjalo anotado como pendiente de contenido.',
      ];
      break;
    }
    case 'video-autoplay': {
      t.element = code(m.element || '<video autoplay>');
      t.current = 'autoplay activo';
      t.goal = 'sin autoplay';
      t.actions = [
        `Quita el atributo ${code('autoplay')} (y ${code('loop')} si no es imprescindible) de ese ${code('<video>')} en ${code(htmlFile)}.`,
        `Añade ${code('controls preload="none"')} y un ${code('poster')} ligero (WebP) para que no se descargue el vídeo hasta que el usuario lo pida.`,
      ];
      break;
    }
    case 'button-label': {
      t.element = code(m.element || '<button>');
      t.current = 'sin texto visible ni aria-label';
      t.goal = 'nombre accesible';
      t.actions = [
        `Añade ${code('aria-label="…"')} en español que describa la acción (p. ej. «Abrir menú», «Añadir al carrito») o texto visible, en ${code(htmlFile)}.`,
      ];
      break;
    }
    case 'contrast-fail': {
      const cfile = issue.fileRel ? inTarget(issue.fileRel) : p(target, 'modasur-contrast.json');
      t.file = cfile;
      t.element = `Par de color «${m.label || m.foreground}» (${m.foreground} sobre ${m.background}${m.large ? ', texto grande' : ''})`;
      t.current = `${m.ratio}:1`;
      t.goal = `≥ ${m.required}:1 (WCAG 2.2 AA)`;
      const fg = parseCssColor(m.foreground || '');
      const bg = parseCssColor(m.background || '');
      const sug = fg && bg ? suggestForeground(fg, bg, m.required) : null;
      const usages = findColorUsages(target, m.foreground);
      if (sug) {
        t.actions.push(
          `Sustituye el color de texto ${code(m.foreground)} por ${code(sug.hex)} (calculado: ${contrastRatio(parseCssColor(sug.hex), bg).toFixed(2)}:1 sobre ${m.background}).`
        );
      } else {
        t.actions.push(
          `Oscurece/aclara ${code(m.foreground)} hasta alcanzar ${m.required}:1 sobre ${m.background} y verifícalo con el script.`
        );
      }
      if (usages.length) {
        t.actions.push(`Úsalo en el CSS/HTML donde aparece: ${usages.map((u) => code(p(target, u))).join(', ')}.`);
      }
      t.actions.push(
        `Actualiza el mismo par en ${code(cfile)} para que el script mida el color nuevo.`
      );
      break;
    }
    case 'cookie-reject-small': {
      t.element = 'Botón «Rechazar» del banner de cookies';
      t.current = `${m.fontReject}px (Aceptar: ${m.fontAccept}px)`;
      t.goal = 'mismo tamaño y peso visual que «Aceptar»';
      t.actions = [
        `Iguala ${code('font-size')}, ${code('padding')} y estilo de «Rechazar» a los de «Aceptar» en ${code(htmlFile)} y su CSS.`,
        `Usa como referencia ${code(`${ASSETS}/cookie-banner.html`)} (guía AEPD: rechazar tan fácil como aceptar).`,
      ];
      break;
    }
    case 'cookie-reject-hidden': {
      t.element = 'Botón «Rechazar» del banner de cookies';
      t.current = m.reason === 'missing' ? 'no existe un control «Rechazar»' : `oculto o atenuado (opacity ${m.opacity ?? '<0,85'})`;
      t.goal = 'visible, mismo nivel que «Aceptar» (sin opacity < 0,85 ni display/visibility ocultos)';
      t.actions = [
        m.reason === 'missing'
          ? `Añade un botón «Rechazar» (${code('<button type="button">Rechazar</button>')}) junto a «Aceptar» en ${code(htmlFile)}.`
          : `Quita ${code('opacity')}, ${code('hidden')}, ${code('display:none')} o ${code('visibility:hidden')} de «Rechazar» en ${code(htmlFile)} y su CSS.`,
        `Parte de la plantilla ${code(`${ASSETS}/cookie-banner.html`)}.`,
      ];
      break;
    }
    case 'cookie-no-explanation': {
      t.element = 'Texto del banner de cookies';
      t.current = `${m.chars ?? '<40'} caracteres`;
      t.goal = `≥ ${m.minChars ?? 40} caracteres explicando finalidad y enlace a política`;
      t.actions = [
        `Amplía el texto del banner en ${code(htmlFile)} (qué cookies, para qué, enlace a la política) siguiendo ${code(`${ASSETS}/cookie-banner.html`)}.`,
        'Redacta el texto en español claro (el LLM es válido aquí); no inventes proveedores que la web no use.',
      ];
      break;
    }
    case 'a11y-violation': {
      t.file = issue.file && issue.file.startsWith('http') ? issue.file : htmlFile;
      t.element = `Regla ${code(m.code || 'pa11y')} en ${code(m.selector || 'selector no indicado')}`;
      t.current = 'incumplimiento WCAG 2.2 AA detectado por pa11y';
      t.goal = 'sin incumplimientos (pa11y)';
      t.actions = [
        `Mensaje de pa11y: ${(m.message || issue.detail).replace(/\s+/g, ' ')}`,
        `Corrige el elemento ${code(m.selector || '?')} según el mensaje y vuelve a ejecutar ${code(`node ${SCRIPTS}/run-checks.mjs --target ${target} --url <URL-local>`)}.`,
      ];
      break;
    }
    case 'co2-high': {
      const g = m.grams ?? ctx.snapshot.co2.gramsPerVisit;
      const approxKb = g > 0 ? Math.round(((m.bytes ?? ctx.snapshot.co2.bytes) / 1024) * (m.threshold ?? 0.5) / g) : null;
      t.file = target;
      t.element = 'CO₂ estimado por visita (@tgwf/co2, Sustainable Web Design)';
      t.current = `${g.toFixed(3)} g/visita`;
      t.goal = `≤ ${m.threshold ?? 0.5} g/visita${approxKb ? ` (≈ ${approxKb} KB totales, el modelo es lineal en bytes)` : ''}`;
      t.actions = [
        'Se corrige reduciendo bytes transferidos: aplica las tareas de peso e imágenes; no hace falta tocar nada más.',
      ];
      break;
    }
    case 'lighthouse-perf': {
      t.file = ctx.snapshot.url || target;
      t.element = 'Puntuación de rendimiento Lighthouse';
      t.current = `${m.score}`;
      t.goal = `≥ ${m.min}`;
      t.actions = [
        'Aplica primero las tareas de peso e imágenes; vuelve a medir con Lighthouse (`--url`). No inventes puntuaciones.',
      ];
      break;
    }
    case 'hosting-checklist': {
      t.element = 'Checklist de hosting verde';
      t.current = issue.detail;
      t.goal = 'checklist completa';
      t.actions = ['Sigue `modasur-web-sostenible/references/hosting.md`.'];
      break;
    }
    default: {
      t.element = issue.detail;
      t.current = issue.detail;
      t.goal = 'sin hallazgo';
      t.actions = [`Revisa ${code('modasur-web-sostenible/references/')} y corrige según el detalle.`];
    }
  }
  return t;
}

function renderTask(n, t) {
  const lines = [
    `##### T${n} · ${code(t.id)}${t.isNew ? ' · 🆕 nuevo en este cambio' : ''}`,
    '',
    `- **Archivo:** ${code(t.file)}`,
    `- **Elemento / regla:** ${t.element}`,
    `- **Actual → objetivo:** ${t.current} → ${t.goal}`,
    `- **ODS:** ${t.ods.length ? formatOdsList(t.ods) : '—'}`,
    '- **Acción exacta:**',
    ...t.actions.map((a) => `  - ${a}`),
    '',
  ];
  return lines.join('\n');
}

export function renderImplementation(snapshot, { comparison = null, date = new Date().toISOString().slice(0, 10), outputHint = 'informe.md' } = {}) {
  const target = snapshot.targetDir;
  const ctx = {
    targetDir: target,
    snapshot,
    newKeys: comparison ? new Set(comparison.newIssues.map((i) => i.key)) : null,
  };
  const checksCmd = `node ${SCRIPTS}/run-checks.mjs --target ${target}${snapshot.url ? ` --url ${snapshot.url}` : ''}`;
  const reportCmd = `node ${SCRIPTS}/generate-report.mjs --target ${target}${snapshot.url ? ` --url ${snapshot.url}` : ''} --output ${outputHint}`;
  const { blockers, warnings, total } = snapshot.summary;

  const out = [
    `# informe_implementacion.md — Prompt para el siguiente agente (${date})`,
    '',
    '> Entrada directa para **Cursor, Claude Code, GitHub Copilot o Codex**. Generado automáticamente por `modasur-web-sostenible` a partir de mediciones deterministas (no lo edites a mano: se regenera con el comando del final). El informe ejecutivo con ODS está en `informe.md`.',
    '',
    '## Rol y objetivo',
    '',
    `Actúa como **desarrollador web sostenible de ModaSur Online**. Aplica las siguientes correcciones detectadas por los scripts de auditoría sobre ${code(target)} y deja la web lista para pasar \`run-checks.mjs\` sin hallazgos.`,
    '',
    `Estado medido: **${snapshot.totalKb} KB** (presupuesto ${snapshot.budgetKb} KB) · **${snapshot.co2.gramsPerVisit.toFixed(4)} g CO₂/visita** (umbral ${snapshot.co2.threshold} g) · **${total} hallazgo(s)**: ${blockers} bloqueante(s), ${warnings} advertencia(s)/mejora(s).`,
    '',
    '## Reglas obligatorias',
    '',
    '1. **IA sostenible: scripts primero.** Mide y comprime con los scripts deterministas (`run-checks.mjs`, `compress-media.mjs`); usa el LLM solo para redactar textos (alt, banner de cookies, copys).',
    '2. **No inventes métricas** (pesos, CO₂, contrastes, puntuaciones): vuelve a ejecutar los scripts y cita su salida.',
    '3. **No rompas el diseño ni la funcionalidad:** cambios mínimos y localizados; conserva `width`/`height`, enlaces y comportamiento.',
    `4. **Cumple los presupuestos:** página ≤ ${snapshot.budgetKb} KB, imagen individual ≤ ${snapshot.maxImageKb} KB, CO₂ ≤ ${snapshot.co2.threshold} g/visita.`,
    '5. **Accesibilidad WCAG 2.2 AA:** contraste 4,5:1 (texto normal) / 3:1 (texto grande); `alt` en imágenes; nombre accesible en botones.',
    `6. **Cookies (guía AEPD):** «Rechazar» tan visible y accesible como «Aceptar»; usa ${code(`${ASSETS}/cookie-banner.html`)} como plantilla.`,
    '7. **Medios:** formato WebP/AVIF, `loading="lazy"` (salvo la imagen LCP), `srcset`/`sizes`, **sin `autoplay`** en vídeo.',
    '8. Responde al usuario en español (España) y no toques archivos ajenos a las tareas.',
    '',
    '## Tareas pendientes',
    '',
  ];

  let taskCount = 0;
  if (total === 0) {
    out.push(
      '### ✅ Sin correcciones pendientes',
      '',
      'Los scripts no han detectado hallazgos. **No modifiques ningún archivo.** Limítate a ejecutar la verificación del final y confirmar el resultado.',
      ''
    );
  } else {
    let n = 1;
    for (const severity of ['blocker', 'warning']) {
      const group = snapshot.issues.filter((i) => i.severity === severity);
      if (!group.length) continue;
      out.push(`### ${severity === 'blocker' ? '🔴' : '🟡'} ${SEVERITY_LABELS[severity]} (${group.length})`, '');
      for (const [cat, label] of Object.entries(CATEGORIES)) {
        const inCat = group.filter((i) => i.category === cat);
        if (!inCat.length) continue;
        out.push(`#### ${label}`, '');
        const perId = {};
        const sorted = [...inCat].sort((a, b) => (a.fileRel || '').localeCompare(b.fileRel || '') || a.id.localeCompare(b.id));
        for (const issue of sorted) {
          perId[issue.id] = (perId[issue.id] || 0) + 1;
          if (perId[issue.id] > MAX_TASKS_PER_ID) continue;
          out.push(renderTask(n++, taskFor(issue, ctx)));
        }
        for (const [id, count] of Object.entries(perId)) {
          if (count > MAX_TASKS_PER_ID) {
            out.push(`> …y ${count - MAX_TASKS_PER_ID} hallazgo(s) más de tipo ${code(id)}; consulta \`informe.md\` o el JSON (\`--json-output\`) y aplica la misma acción.`, '');
          }
        }
      }
    }
    taskCount = n - 1;
  }

  const acceptance = [
    `- ${code('run-checks.mjs')} termina con código de salida **0** (sin hallazgos).`,
    `- Peso total ≤ ${snapshot.budgetKb} KB y CO₂ ≤ ${snapshot.co2.threshold} g/visita según la salida del script.`,
    '- Ninguna tarea nueva aparece al regenerar `informe_implementacion.md`; el bloque «Sin correcciones pendientes» está presente.',
    '- El diseño y la funcionalidad siguen igual (revisión visual rápida de las páginas tocadas).',
  ];
  if (taskCount > 0) {
    acceptance.push(`- Resueltas todas las tareas T1–T${taskCount} (bloqueantes primero).`);
  }
  if (comparison) {
    acceptance.push('- No empeora respecto a la rama base: sin hallazgos 🆕 ni aumento de KB/CO₂.');
  }

  out.push(
    '## Verificación (ejecuta exactamente esto al terminar)',
    '',
    '```bash',
    'npm install',
    checksCmd,
    reportCmd,
    '```',
    '',
    `Regenera ${code('informe.md')} y ${code('informe_implementacion.md')} (en la misma carpeta). Si sirves la web en local, añade ${code('--url http://127.0.0.1:PUERTO')} a ambos comandos para incluir pa11y/Lighthouse. Si queda algún hallazgo, vuelve a las tareas y repite.`,
    '',
    '## Criterios de aceptación',
    '',
    ...acceptance,
    '',
    '---',
    '*Cliente: ModaSur Online S.L. · Skill: modasur-web-sostenible*',
    ''
  );
  return out.join('\n');
}
