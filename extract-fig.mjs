import { FigDeck } from './node_modules/openfig-cli/lib/core/fig-deck.mjs';
import { writeFileSync, mkdirSync, copyFileSync, existsSync } from 'fs';
import { join } from 'path';

const FIG_PATH = '/Users/shani/Downloads/flownumber1.fig';
const OUT_DIR = '/Users/shani/Desktop/trying/figma-data';
const TARGET_FRAME = '1:638'; // Frame 6620 - flow screen 1

function colorToHex(c) {
  if (!c) return null;
  const r = Math.round((c.r ?? 0) * 255);
  const g = Math.round((c.g ?? 0) * 255);
  const b = Math.round((c.b ?? 0) * 255);
  const a = c.a ?? 1;
  if (a < 1) return `rgba(${r},${g},${b},${a.toFixed(3)})`;
  return `#${r.toString(16).padStart(2,'0')}${g.toString(16).padStart(2,'0')}${b.toString(16).padStart(2,'0')}`;
}

function getFill(node) {
  const paint = node.fillPaints?.find(p => p.visible !== false);
  if (!paint) return null;
  if (paint.type === 'SOLID') return colorToHex(paint.color);
  if (paint.type === 'IMAGE') return { type: 'IMAGE', hash: paint.image?.hash };
  return { type: paint.type };
}

function getStroke(node) {
  const paint = node.strokePaints?.find(p => p.visible !== false);
  if (!paint) return null;
  return {
    color: colorToHex(paint.color),
    weight: node.strokeWeight ?? 1,
    align: node.strokeAlign ?? 'CENTER',
  };
}

function mul(a, b) {
  return {
    m00: a.m00 * b.m00 + a.m01 * b.m10,
    m01: a.m00 * b.m01 + a.m01 * b.m11,
    m02: a.m00 * b.m02 + a.m01 * b.m12 + a.m02,
    m10: a.m10 * b.m00 + a.m11 * b.m10,
    m11: a.m10 * b.m01 + a.m11 * b.m11,
    m12: a.m10 * b.m02 + a.m11 * b.m12 + a.m12,
  };
}

function identity() {
  return { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 };
}

function nodeTransform(node) {
  return node.transform ?? identity();
}

function absBounds(node, parentAbs = identity()) {
  const t = mul(parentAbs, nodeTransform(node));
  const w = node.size?.x ?? 0;
  const h = node.size?.y ?? 0;
  return {
    x: t.m02,
    y: t.m12,
    width: w,
    height: h,
    transform: t,
  };
}

function extractNode(deck, id, parentAbs = identity(), depth = 0) {
  const node = deck.getNode(id);
  if (!node || node.phase === 'REMOVED') return null;

  const bounds = absBounds(node, parentAbs);
  const abs = bounds.transform;
  const children = deck.getChildren(id) || [];

  const info = {
    id,
    name: node.name,
    type: node.type,
    x: Math.round(bounds.x * 100) / 100,
    y: Math.round(bounds.y * 100) / 100,
    width: Math.round(bounds.width * 100) / 100,
    height: Math.round(bounds.height * 100) / 100,
    fill: getFill(node),
    stroke: getStroke(node),
    cornerRadius: node.cornerRadius ?? null,
    opacity: node.opacity ?? 1,
    stackMode: node.stackMode ?? null,
    stackSpacing: node.stackSpacing ?? null,
    stackPadding: node.stackPadding ?? null,
    effects: node.effects?.filter(e => e.visible !== false).map(e => ({
      type: e.type,
      color: colorToHex(e.color),
      radius: e.radius,
      offset: e.offset,
    })) ?? [],
    text: node.textData?.characters ?? null,
    fontSize: node.fontSize ?? null,
    fontFamily: node.fontName?.family ?? null,
    fontStyle: node.fontName?.style ?? null,
    textAlign: node.textAlignHorizontal ?? null,
    symbolId: node.symbolData?.symbolID ? `${node.symbolData.symbolID.sessionID}:${node.symbolData.symbolID.localID}` : null,
    overrides: node.symbolData?.symbolOverrides?.length ?? 0,
    children: [],
  };

  for (const child of children) {
    const childId = `${child.guid.sessionID}:${child.guid.localID}`;
    const extracted = extractNode(deck, childId, abs, depth + 1);
    if (extracted) info.children.push(extracted);
  }

  return info;
}

function flatten(nodes, out = []) {
  for (const n of nodes) {
    out.push(n);
    if (n.children) flatten(n.children, out);
  }
  return out;
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const deck = await FigDeck.fromFile(FIG_PATH);

  // Extract images from zip if available
  if (deck.imagesDir) {
    mkdirSync(join(OUT_DIR, 'images'), { recursive: true });
  }

  const frame = extractNode(deck, TARGET_FRAME);
  const rootFrame = deck.getNode(TARGET_FRAME);

  const spec = {
    frameId: TARGET_FRAME,
    frameName: rootFrame?.name,
    frameSize: { width: rootFrame?.size?.x, height: rootFrame?.size?.y },
    tree: frame,
    flat: flatten([frame]),
  };

  writeFileSync(join(OUT_DIR, 'screen-1-spec.json'), JSON.stringify(spec, null, 2));

  // Also list all top-level frames
  const pageChildren = deck.getChildren('0:1') || [];
  const frames = pageChildren
    .filter(n => n.type === 'FRAME')
    .map(n => ({
      id: `${n.guid.sessionID}:${n.guid.localID}`,
      name: n.name,
      width: n.size?.x,
      height: n.size?.y,
    }));
  writeFileSync(join(OUT_DIR, 'all-frames.json'), JSON.stringify(frames, null, 2));

  console.log('Frame:', rootFrame?.name, rootFrame?.size);
  console.log('Exported', spec.flat.length, 'nodes');
  console.log('Top frames:', frames.map(f => `${f.name} (${f.id}) ${f.width}x${f.height}`).join('\n'));
}

main().catch(console.error);
