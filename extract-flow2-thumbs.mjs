import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const assetsDir = join(__dirname, 'assets');
const sourceSvg = '/Users/danielpolosetsky/Downloads/suggestion.svg';

const thumbs = [
  { name: 'flow-2-thumb-global-spread', viewBox: '27 57 100 60' },
  { name: 'flow-2-thumb-market-table', viewBox: '27 143 100 60' },
  { name: 'flow-2-thumb-financial-graph', viewBox: '27 229 100 60' },
];

function cropSvg(svg, viewBox) {
  return svg
    .replace(/width="[^"]+"/, 'width="100"')
    .replace(/height="[^"]+"/, 'height="60"')
    .replace(/viewBox="[^"]+"/, `viewBox="${viewBox}"`);
}

const svg = readFileSync(sourceSvg, 'utf8');
copyFileSync(sourceSvg, join(assetsDir, 'flow-2-track-popup-ref.svg'));

for (const thumb of thumbs) {
  const out = join(assetsDir, `${thumb.name}.svg`);
  writeFileSync(out, cropSvg(svg, thumb.viewBox));
  console.log(`Wrote ${thumb.name}.svg`);
}
