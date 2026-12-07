#!/usr/bin/env node
import sharp from 'sharp';
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const demoDir = join(__dirname, '../../examples/demo');

if (!existsSync(demoDir)) mkdirSync(demoDir, { recursive: true });

async function heavyNoisyJpeg(outPath, width, height) {
  const raw = Buffer.alloc(width * height * 3);
  for (let i = 0; i < raw.length; i++) raw[i] = Math.floor(Math.random() * 256);
  await sharp(raw, { raw: { width, height, channels: 3 } })
    .jpeg({ quality: 100, mozjpeg: true })
    .toFile(outPath);
}

const heavyJpeg = join(demoDir, 'hero-heavy.jpg');
await heavyNoisyJpeg(heavyJpeg, 2200, 1400);

const extraJpeg = join(demoDir, 'banner-extra.jpg');
await heavyNoisyJpeg(extraJpeg, 2200, 1400);

writeFileSync(
  join(demoDir, 'modasur-contrast.json'),
  JSON.stringify(
    {
      pairs: [
        {
          label: 'Texto cuerpo sobre fondo (fallo deliberado)',
          foreground: '#999999',
          background: '#ffffff',
          large: false,
        },
        {
          label: 'Titular grande',
          foreground: '#666666',
          background: '#ffffff',
          large: true,
        },
      ],
    },
    null,
    2
  ),
  'utf8'
);

console.log('Demo preparada en examples/demo');