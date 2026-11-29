// Usage: node gerbers-to-svg.mjs <gerber-dir> <out-dir>
// Writes stackup-top.svg / stackup-bottom.svg (realistic renders) and one SVG per layer.
// Handles KiCad and Altium exports: report/job files are skipped, and when the export has several
// mechanical layers that look like outlines, only the real board outline is used.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const pcbStackup = require('pcb-stackup');
const gerberToSvg = require('gerber-to-svg');
const whatsThatGerber = require('whats-that-gerber');

const [, , inDir, outDir] = process.argv;
fs.mkdirSync(outDir, { recursive: true });

// Not Gerbers: Altium/KiCad reports, job files, aperture libraries, drill drawings
const SKIP = /(status|report|\.rep$|\.drr$|\.extrep$|\.apr|\.ldp$|\.gbrjob$|\.gd1$|\.gg1$|\.xlsx$|\.csv$|\.png$|\.pdf$)/i;
const files = fs.readdirSync(inDir).filter((f) => !f.startsWith('.') && !SKIP.test(f)).map((f) => path.join(inDir, f));
const types = whatsThatGerber(files);
// Altium "descriptive name" exports (e.g. "Board2-Top Layer.gbr") aren't recognised by extension; map them by name.
const ALTIUM = [
  [/top layer/i, 'top', 'copper'], [/bottom layer/i, 'bottom', 'copper'],
  [/top overlay/i, 'top', 'silkscreen'], [/bottom overlay/i, 'bottom', 'silkscreen'],
  [/top solder/i, 'top', 'soldermask'], [/bottom solder/i, 'bottom', 'soldermask'],
  [/top paste/i, 'top', 'solderpaste'], [/bottom paste/i, 'bottom', 'solderpaste'],
];
for (const f of files) {
  if (types[f] && types[f].type && types[f].type !== 'drawing') continue;
  const hit = ALTIUM.find(([re]) => re.test(path.basename(f)));
  if (hit) types[f] = { side: hit[1], type: hit[2] };
}
let known = files.filter((f) => types[f] && types[f].type);

// One outline: prefer the keep-out / Edge_Cuts layer, then Mechanical 1, then whatever came first.
const outlines = known.filter((f) => types[f].type === 'outline');
if (outlines.length > 1) {
  const rank = (f) => (/\.gko$|edge_cuts/i.test(f) ? 0 : /\.gm1$|mechanical 1/i.test(f) ? 1 : 2);
  const keep = [...outlines].sort((a, b) => rank(a) - rank(b))[0];
  known = known.filter((f) => types[f].type !== 'outline' || f === keep);
}
// The plated-through-hole drill file is the one the line-art uses; write it last so it wins.
const drillRank = (f) => (types[f].type !== 'drill' ? 0 : /npth|slot/i.test(f) ? 1 : 2);
known.sort((a, b) => drillRank(a) - drillRank(b));

const layers = known.map((f) => ({ filename: f, type: types[f].type, side: types[f].side, gerber: fs.createReadStream(f) }));
console.log(layers.map((l) => `${path.basename(l.filename)} -> ${l.side}/${l.type}`).join('\n'));

const stack = await pcbStackup(layers, { useOutline: true });
fs.writeFileSync(path.join(outDir, 'stackup-top.svg'), stack.top.svg);
fs.writeFileSync(path.join(outDir, 'stackup-bottom.svg'), stack.bottom.svg);

for (const f of known) {
  const t = types[f];
  const svg = await new Promise((res, rej) => gerberToSvg(fs.readFileSync(f, 'utf8'), { attributes: { color: 'currentColor' } }, (e, s) => (e ? rej(e) : res(s))));
  if (!svg.includes('</svg>')) continue; // empty or unreadable layer
  fs.writeFileSync(path.join(outDir, `layer-${t.side}-${t.type}.svg`), svg);
}
console.log('done');
