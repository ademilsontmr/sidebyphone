// Stops the build when a phone or a comparison holds something that cannot be right.
import { readFileSync } from 'node:fs';
const read = (f) => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url)));
const phones = read('phones.json'), pairs = read('pairs.json'), bad = [];
const range = { msrp: [80, 3500], storage: [64, 2048], ram: [3, 24], display: [5, 11], coverDisplay: [2.5, 7], ppi: [200, 600], refresh: [60, 185], nits: [400, 15000], height: [2.5, 7.5], width: [2.4, 7], depth: [0.15, 0.7], foldedHeight: [2.5, 7], foldedWidth: [2.4, 4], foldedDepth: [0.3, 0.8], weight: [4, 13], battery: [2500, 9000], videoHours: [10, 60], wired: [10, 150], wireless: [5, 80], mainMp: [8, 250], ultrawideMp: [2, 250], teleMp: [5, 250], zoom: [2, 12], frontMp: [4, 70] };
const groups = ['Flagship phones', 'Midrange phones', 'Budget phones', 'Foldable phones'], proof = JSON.parse(readFileSync(new URL('../data/proof.json', import.meta.url)));
const ids = new Set();
for (const c of phones) {
  if (ids.has(c.id)) bad.push(`${c.id}: repeated`); ids.add(c.id);
  if (/TEST/.test(JSON.stringify(c))) bad.push(`${c.id}: test data`);
  for (const [k, [lo, hi]] of Object.entries(range)) if (c[k] != null && !(typeof c[k] === 'number' && c[k] >= lo && c[k] <= hi)) bad.push(`${c.id}: ${k} = ${c[k]}`);
  for (const k of ['make', 'model', 'version', 'year', 'group', 'market', 'os', 'chip', 'storage', 'ram', 'display', 'height', 'width', 'depth', 'weight']) if (c[k] == null) bad.push(`${c.id}: no ${k}`);
  if (!['global', 'us', 'abroad', 'eu', 'cn'].includes(c.market)) bad.push(`${c.id}: unknown market ${c.market}`);
  // No US price only when the phone is not sold in the US, and the place of sale has its proof too.
  if ((c.msrp == null) !== ['abroad', 'eu', 'cn'].includes(c.market)) bad.push(`${c.id}: price and market do not agree`);
  if (!proof[c.id]?.market) bad.push(`${c.id}: no proof for market`);
  if (!groups.includes(c.group)) bad.push(`${c.id}: unknown type ${c.group}`);
  if (!c.battery && !c.videoHours) bad.push(`${c.id}: no battery size and no hours of video`);
  // No number without the passage it was read from.
  for (const k of Object.keys(range)) if (c[k] != null && !proof[c.id]?.[k]) bad.push(`${c.id}: no proof for ${k}`);
  for (const u of Object.values(c.sources)) if (!/^https:\/\//.test(u)) bad.push(`${c.id}: source ${u}`);
}
const seen = new Set();
for (const p of pairs) { for (const k of ['a', 'b']) if (!ids.has(p[k])) bad.push(`pair: unknown ${p[k]}`); const key = [p.a, p.b].sort().join(); if (seen.has(key)) bad.push(`pair repeated: ${key}`); seen.add(key); if (p.summary.length > 165) bad.push(`${key}: summary ${p.summary.length} characters`); }
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`data ok: ${phones.length} phones, ${pairs.length} comparisons`);
