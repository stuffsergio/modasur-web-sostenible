import { readFileSync, statSync, existsSync } from 'node:fs';
import { join, extname, dirname, relative } from 'node:path';
import { globSync } from 'glob';
import * as cheerio from 'cheerio';

export function findHtmlFiles(targetDir) {
  return globSync('**/*.{html,htm}', {
    cwd: targetDir,
    ignore: ['**/node_modules/**', '**/dist/**', '**/.git/**'],
    absolute: true,
  });
}

export function resolveAssetPath(htmlPath, src) {
  if (!src || src.startsWith('data:') || src.startsWith('http')) return null;
  const base = dirname(htmlPath);
  const clean = src.split('?')[0].split('#')[0];
  const full = join(base, clean);
  return existsSync(full) ? full : null;
}

export function scanHtmlFiles(targetDir) {
  const htmlFiles = findHtmlFiles(targetDir);
  const issues = [];
  const media = [];
  let totalBytes = 0;

  const rel = (p) => relative(targetDir, p).split('\\').join('/');
  const snippet = ($, el) => {
    const html = $.html(el).replace(/\s+/g, ' ').trim();
    return html.length > 120 ? `${html.slice(0, 117)}…` : html;
  };

  const countBytes = (path) => {
    if (!path || !existsSync(path)) return 0;
    const b = statSync(path).size;
    totalBytes += b;
    return b;
  };

  for (const htmlPath of htmlFiles) {
    const html = readFileSync(htmlPath, 'utf8');
    const $ = cheerio.load(html);
    countBytes(htmlPath);

    $('link[rel="stylesheet"]').each((_, el) => {
      const href = $(el).attr('href');
      const p = resolveAssetPath(htmlPath, href);
      if (p) media.push({ type: 'css', path: p, bytes: countBytes(p) });
    });

    $('script[src]').each((_, el) => {
      const src = $(el).attr('src');
      const p = resolveAssetPath(htmlPath, src);
      if (p) media.push({ type: 'js', path: p, bytes: countBytes(p) });
    });

    $('img').each((i, el) => {
      const src = $(el).attr('src');
      const loading = ($(el).attr('loading') || '').toLowerCase();
      const alt = $(el).attr('alt');
      const p = resolveAssetPath(htmlPath, src);
      const bytes = p ? countBytes(p) : 0;
      if (p) {
        media.push({ type: 'image', path: p, bytes });
        const ext = extname(p).toLowerCase();
        if (!['.webp', '.avif'].includes(ext)) {
          issues.push({
            id: 'img-format',
            file: htmlPath,
            detail: `Imagen no optimizada (${ext || 'sin ext.'}): ${p}`,
            ods: [12, 13],
            meta: { ref: rel(p), src, asset: rel(p), ext, element: snippet($, el) },
          });
        }
      }
      if (alt === undefined || alt === null) {
        issues.push({
          id: 'img-alt-missing',
          file: htmlPath,
          detail: `Imagen sin atributo alt (índice ${i})`,
          ods: [10, 12],
          meta: { ref: src || `img#${i}`, src, index: i, element: snippet($, el) },
        });
      }
      if (loading !== 'lazy' && i > 0) {
        issues.push({
          id: 'img-lazy',
          file: htmlPath,
          detail: `Falta loading="lazy" en imagen fuera de LCP probable: ${src}`,
          ods: [13],
          meta: { ref: src || `img#${i}`, src, index: i, element: snippet($, el) },
        });
      }
      if (!$(el).attr('srcset') && !$(el).attr('sizes')) {
        issues.push({
          id: 'img-responsive',
          file: htmlPath,
          detail: `Sin srcset/sizes: ${src}`,
          ods: [13],
          meta: { ref: src || `img#${i}`, src, index: i, element: snippet($, el) },
        });
      }
    });

    $('video').each((vi, el) => {
      const autoplay = $(el).attr('autoplay') !== undefined;
      const p = resolveAssetPath(htmlPath, $(el).attr('src'));
      if (p) media.push({ type: 'video', path: p, bytes: countBytes(p) });
      if (autoplay) {
        issues.push({
          id: 'video-autoplay',
          file: htmlPath,
          detail: 'Vídeo con reproducción automática (autoplay)',
          ods: [13],
          meta: {
            ref: $(el).attr('src') || `video#${vi}`,
            src: $(el).attr('src'),
            element: snippet($, el),
          },
        });
      }
    });

    $('button, a[role="button"]').each((bi, el) => {
      const text = $(el).text().trim();
      const aria = $(el).attr('aria-label');
      if (!text && !aria) {
        issues.push({
          id: 'button-label',
          file: htmlPath,
          detail: 'Botón/enlace sin texto visible ni aria-label',
          ods: [10, 12],
          meta: { ref: snippet($, el), index: bi, element: snippet($, el) },
        });
      }
    });
  }

  // Assets pesados sueltos en carpeta
  for (const pattern of ['**/*.{jpg,jpeg,png,gif,webp,avif,mp4,webm}']) {
    for (const p of globSync(pattern, {
      cwd: targetDir,
      ignore: ['**/node_modules/**'],
      absolute: true,
    })) {
      if (!media.some((m) => m.path === p)) {
        const bytes = countBytes(p);
        media.push({ type: 'asset', path: p, bytes });
      }
    }
  }

  return { htmlFiles, issues, media, totalBytes };
}