#!/usr/bin/env node
/**
 * Comprime imágenes con sharp → WebP (y AVIF si --avif).
 * Ejecutar antes de pedir ayuda al LLM (principio IA sostenible del skill).
 */
import sharp from 'sharp';
import { globSync } from 'glob';
import { dirname, join, extname, basename } from 'node:path';
import { existsSync, mkdirSync } from 'node:fs';

const args = process.argv.slice(2);
const inputDir = args.find((a, i) => args[i - 1] === '--in') || args[0] || '.';
const outDir = args.find((a, i) => args[i - 1] === '--out') || join(inputDir, 'optimized');
const useAvif = args.includes('--avif');
const quality = Number(args.find((a, i) => args[i - 1] === '--quality') || 80);

if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

const patterns = ['**/*.{jpg,jpeg,png,gif,tiff}'];
const files = globSync(patterns, {
  cwd: inputDir,
  ignore: ['**/node_modules/**', '**/optimized/**'],
  absolute: true,
});

const results = [];
for (const file of files) {
  const rel = file.slice(inputDir.length).replace(/^\//, '');
  const base = basename(file, extname(file));
  const sub = dirname(rel);
  const destDir = join(outDir, sub);
  if (!existsSync(destDir)) mkdirSync(destDir, { recursive: true });

  const webpOut = join(destDir, `${base}.webp`);
  await sharp(file).webp({ quality }).toFile(webpOut);
  results.push({ from: file, to: webpOut, format: 'webp' });

  if (useAvif) {
    const avifOut = join(destDir, `${base}.avif`);
    await sharp(file).avif({ quality: quality - 10 }).toFile(avifOut);
    results.push({ from: file, to: avifOut, format: 'avif' });
  }
}

console.log(JSON.stringify({ converted: results.length, files: results }, null, 2));