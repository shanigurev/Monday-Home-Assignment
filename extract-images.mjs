import { FigDeck } from './node_modules/openfig-cli/lib/core/fig-deck.mjs';
import { hashToHex } from './node_modules/openfig-cli/lib/core/image-helpers.mjs';
import { copyFileSync, mkdirSync, existsSync, writeFileSync } from 'fs';
import { join } from 'path';

const FIG_PATH = '/Users/shani/Downloads/flownumber1.fig';
const OUT = '/Users/shani/Desktop/trying/assets';

function hashFromFill(fill) {
  if (!fill?.hash) return null;
  if (typeof fill.hash === 'string') return fill.hash;
  if (fill.hash instanceof Uint8Array) return hashToHex(fill.hash);
  if (typeof fill.hash === 'object') return hashToHex(Uint8Array.from(Object.values(fill.hash)));
  return null;
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const deck = await FigDeck.fromFile(FIG_PATH);
  const imagesDir = deck.imagesDir || join('/Users/shani/Desktop/trying/figma-extract/images');

  const frame = deck.getNode('1:638');
  const fx = frame.transform?.m02 ?? 0;
  const fy = frame.transform?.m12 ?? 0;

  const layers = [];
  for (const child of deck.getChildren('1:638')) {
    const id = `${child.guid.sessionID}:${child.guid.localID}`;
    const cx = child.transform?.m02 ?? 0;
    const cy = child.transform?.m12 ?? 0;
    const layer = {
      id,
      name: child.name,
      type: child.type,
      x: Math.round(cx - fx),
      y: Math.round(cy - fy),
      width: Math.round(child.size?.x ?? 0),
      height: Math.round(child.size?.y ?? 0),
      symbolId: child.symbolData?.symbolID ? `${child.symbolData.symbolID.sessionID}:${child.symbolData.symbolID.localID}` : null,
    };

    const paint = child.fillPaints?.find(p => p.visible !== false && p.type === 'IMAGE');
    if (paint) {
      const hex = hashFromFill(paint.image);
      layer.imageHash = hex;
      const src = join(imagesDir, hex);
      const dest = join(OUT, `${child.name.replace(/\s+/g, '-')}.png`);
      if (hex && existsSync(src)) {
        copyFileSync(src, dest);
        layer.file = `assets/${child.name.replace(/\s+/g, '-')}.png`;
      }
    }
    layers.push(layer);
  }

  writeFileSync(join(OUT, 'layers.json'), JSON.stringify({
    frame: { width: frame.size?.x, height: frame.size?.y },
    layers,
  }, null, 2));

  console.log(JSON.stringify({ frame: { width: frame.size?.x, height: frame.size?.y }, layers }, null, 2));
}

main().catch(console.error);
