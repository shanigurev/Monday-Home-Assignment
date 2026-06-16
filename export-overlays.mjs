import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { FigDeck } from './node_modules/openfig-cli/lib/core/fig-deck.mjs';
import { frameToSvg } from './node_modules/openfig-cli/lib/rasterizer/svg-builder.mjs';
import { svgToPng, registerFontDir } from './node_modules/openfig-cli/lib/rasterizer/deck-rasterizer.mjs';
import { resolveFonts } from './node_modules/openfig-cli/lib/rasterizer/font-resolver.mjs';

const FIG = '/Users/shani/Downloads/flownumber1.fig';
const OUT = '/Users/shani/Desktop/trying/assets';

async function exportNode(deck, id, name) {
  const node = deck.getNode(id);
  if (!node) throw new Error(`Node ${id} not found`);
  const svg = frameToSvg(deck, node);
  writeFileSync(join(OUT, `${name}.svg`), svg);
  console.log('exported', name, node.size?.x, 'x', node.size?.y);
}

mkdirSync(OUT, { recursive: true });
const deck = await FigDeck.fromFile(FIG);
await resolveFonts(deck, { quiet: true });

await exportNode(deck, '1:642', 'overlay-selection', 2);
await exportNode(deck, '1:643', 'overlay-suggestion', 2);
