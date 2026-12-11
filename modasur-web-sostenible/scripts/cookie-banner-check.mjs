import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import * as cheerio from 'cheerio';
import { findHtmlFiles } from './lib/html-scan.mjs';

const COOKIE_SELECTORS = [
  '#cookie-banner',
  '.cookie-banner',
  '[class*="cookie"]',
  '[id*="cookie"]',
  '[class*="consent"]',
  '[id*="consent"]',
  '[data-cookie]',
];

function collectCssText(htmlPath, $) {
  let css = $('style').text();
  $('link[rel="stylesheet"]').each((_, el) => {
    const href = $(el).attr('href');
    if (!href || href.startsWith('http')) return;
    const p = join(dirname(htmlPath), href.split('?')[0]);
    if (existsSync(p)) css += readFileSync(p, 'utf8');
  });
  return css;
}

function fontSizeForClass(css, className) {
  const m = css.match(new RegExp(`\\.${className}\\b[^}]*font-size\\s*:\\s*([\\d.]+)px`, 'i'));
  return m ? Number(m[1]) : null;
}

export function checkCookieBanners(targetDir) {
  const issues = [];
  for (const htmlPath of findHtmlFiles(targetDir)) {
    const $ = cheerio.load(readFileSync(htmlPath, 'utf8'));
    let $banner = null;
    for (const sel of COOKIE_SELECTORS) {
      const found = $(sel).first();
      if (found.length) {
        $banner = found;
        break;
      }
    }
    if (!$banner || !$banner.length) continue;

    const cssText = collectCssText(htmlPath, $);
    const text = $banner.text();
    if (text.length < 40) {
      issues.push({
        id: 'cookie-no-explanation',
        file: htmlPath,
        detail: 'Banner de cookies con poco texto explicativo',
        ods: [12],
        meta: { ref: 'no-explanation', chars: text.trim().length, minChars: 40 },
      });
    }

    const buttons = $banner.find('button, a[role="button"], input[type="button"], input[type="submit"]');
    let accept = null;
    let reject = null;
    buttons.each((_, el) => {
      const label = $(el).text().trim().toLowerCase();
      if (/aceptar|accept|consentir|agree/.test(label)) accept = el;
      if (/rechazar|reject|denegar|decline/.test(label)) reject = el;
    });

    if (!reject) {
      issues.push({
        id: 'cookie-reject-hidden',
        file: htmlPath,
        detail: 'No se encontró un control visible de «Rechazar» en el banner de cookies',
        ods: [12],
        meta: { ref: 'reject-missing', reason: 'missing' },
      });
    }

    if (accept && reject) {
      const $a = $(accept);
      const $r = $(reject);
      const fontA =
        parseFontSize($a.attr('style') || '') ||
        fontSizeForClass(cssText, ($a.attr('class') || '').split(/\s+/)[0]) ||
        16;
      const fontR =
        parseFontSize($r.attr('style') || '') ||
        fontSizeForClass(cssText, ($r.attr('class') || '').split(/\s+/)[0]) ||
        16;
      if (fontR < fontA * 0.85) {
        issues.push({
          id: 'cookie-reject-small',
          file: htmlPath,
          detail: `«Rechazar» parece más pequeño que «Aceptar» (${fontR}px vs ${fontA}px)`,
          ods: [12],
          meta: { ref: 'reject-small', fontReject: fontR, fontAccept: fontA },
        });
      }
      const styleReject = $r.attr('style') || '';
      const rejectClass = ($r.attr('class') || '').split(/\s+/)[0];
      const opacityCss = cssText.match(
        new RegExp(`\\.${rejectClass}\\b[^}]*opacity\\s*:\\s*([\\d.]+)`, 'i')
      );
      const opacity =
        parseFloat($r.attr('style')?.match(/opacity\s*:\s*([\d.]+)/)?.[1] ||
          opacityCss?.[1] ||
          '1');
      const hiddenReject =
        $r.attr('hidden') !== undefined ||
        /display\s*:\s*none/i.test(styleReject) ||
        /visibility\s*:\s*hidden/i.test(styleReject) ||
        opacity < 0.85;
      if (hiddenReject) {
        issues.push({
          id: 'cookie-reject-hidden',
          file: htmlPath,
          detail: 'El botón «Rechazar» está oculto o muy atenuado (patrón oscuro)',
          ods: [12],
          meta: { ref: 'reject-attenuated', reason: 'attenuated', opacity },
        });
      }
    }
  }
  return issues;
}

function parseFontSize(style) {
  const m = style.match(/font-size\s*:\s*([\d.]+)px/i);
  return m ? Number(m[1]) : null;
}

const isMain = process.argv[1]?.endsWith('cookie-banner-check.mjs');
if (isMain) {
  const target = process.argv[2] || process.cwd();
  const issues = checkCookieBanners(target);
  console.log(JSON.stringify(issues, null, 2));
  process.exit(issues.length ? 1 : 0);
}