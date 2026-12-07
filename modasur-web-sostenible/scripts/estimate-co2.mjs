import co2 from '@tgwf/co2';
import { loadConfig } from './lib/config.mjs';
import { scanHtmlFiles } from './lib/html-scan.mjs';

export function estimateCo2ForTarget(targetDir, config = loadConfig(targetDir)) {
  const { totalBytes } = scanHtmlFiles(targetDir);
  const bytes = totalBytes;
  const co2Opts = config.co2 || {};
  const co2Model = new co2.co2(co2Opts);
  const grams = co2Model.perByte(bytes);
  const perVisit = co2Model.perVisit(bytes, Boolean(co2Opts.greenHosting));
  return {
    bytes,
    bytesKb: Math.round(bytes / 1024),
    gramsPerByte: grams,
    gramsPerVisit: perVisit,
    model: 'Sustainable Web Design Model (@tgwf/co2)',
    source: 'https://github.com/thegreenwebfoundation/co2.js',
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const target = process.argv[2] || process.cwd();
  const config = loadConfig(target);
  console.log(JSON.stringify(estimateCo2ForTarget(target, config), null, 2));
}