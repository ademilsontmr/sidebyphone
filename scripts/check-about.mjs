// Stops the build when the text of a product page is short, repeats another one, reads like filler, or says a number that no record has.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { opinions } from './opinion.mjs';
const FILE = 'phones.json', LEAD = 25, MIN = 500; // LEAD: words of the sentence under the name, which the page writes from the record
const at = (f) => new URL(`../${f}`, import.meta.url), all = JSON.parse(readFileSync(at(`src/data/${FILE}`)));
const words = (t) => t.toLowerCase().match(/[a-z0-9$][a-z0-9$'’.,-]*/g)?.map((w) => w.replace(/[.,]+$/, '')) ?? [];
const nums = (t) => (t.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
const data = (c) => nums(JSON.stringify({ ...c, photo: 0, photoBox: 0, sources: 0 }));
const STOCK = /\b(delve|game[- ]changer|in today's|look no further|when it comes to|it's worth noting|in conclusion|whether you're|elevate your|navigate the|seamless|cutting-edge|boasts|testament to|bustling|ever-evolving|buckle up|we (?:tested|drove|rode)|in our test)\b/i;
export function check(files, items = all) {
  const bad = [], seen = new Map(), shapes = new Map(), heads = new Map(), opens = new Map();
  for (const { id, md } of files) {
    const c = items.find((x) => x.id === id), m = md.match(/^---\n(.*?)\n---\n(.+)$/s), say = (t) => bad.push(`${id}: ${t}`);
    if (!c) { say('no product with this id'); continue; } if (!m) { say('no front matter'); continue; }
    const head = parse(m[1]), body = m[2], text = `${head.title}\n${body.replace(/^#+ /gm, '')}`, n = words(`${text} ${c.notes.join(' ')}`).length + LEAD;
    // Each text is as long as its product needs. The minimum only keeps thin pages out.
    if (n < MIN) say(`${n} words of its own, at least ${MIN}`);
    if ((body.match(/^### /gm) ?? []).length < 4) say('at least 4 sections');
    if (/[—–]/.test(text)) say('no long dashes'); const o = [...new Set(opinions(text))]; if (o.length) say(`opinion: ${o.map((x) => `"${x}"`).join(', ')}`);
    const s = text.match(STOCK); if (s) say(`stock phrase "${s[0]}"`);
    // The products it may talk about: itself and the ones it names.
    let rest = text; const named = []; // longest name first, so "CR-V Hybrid" is not read as "CR-V"
    for (const x of [...items].sort((a, b) => b.model.length - a.model.length)) {
      const r = new RegExp(`(?<![\\w-])${x.model.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w+-])`, 'g');
      if (r.test(rest)) { if (x !== c) named.push(x); rest = rest.replace(r, ' '); }
    }
    const own = data(c), known = new Set(own), gap = (v) => [v, +v.toFixed(1), Math.round(v), Math.round(v / 10) * 10].forEach((x) => known.add(x));
    known.add(Math.round(c.msrp)); if (c.destination) known.add(c.msrp + c.destination);
    for (const x of named) { data(x).forEach((v) => known.add(v)); known.add(Math.round(x.msrp)); for (const k of Object.keys(c)) if (typeof c[k] === 'number' && typeof x[k] === 'number') gap(Math.abs(c[k] - x[k])); }
    // Sums, written in the front matter as "12000 / 30 * 3.25 = 1300". Every number on the left is in a record or is a stated assumption.
    for (const f of head.math ?? []) {
      const [l, r] = f.split(' = '); if (!/^[\d.\s()+*/-]+$/.test(l) || !(+r > 0)) { say(`math: "${f}"`); continue; }
      for (const v of nums(l)) if (!known.has(v) && ![12, 100, 1000, 12000, 3.25].includes(v)) say(`math: ${v} is in no record`);
      const v = Function(`return ${l}`)(); if (Math.abs(v - r) > Math.max(0.05, r * 0.02)) say(`math: "${f}" gives ${v}`); else { known.add(+r); if (l.includes('12000')) known.add(12000).add(3.25); }
    }
    for (const v of new Set(nums(rest.replace(/\b[A-Z]+-?\d+\w*/g, '')))) if (!known.has(v) && !(Number.isInteger(v) && v <= 10) && !(v >= 2024 && v <= 2030)) say(`${v} is in no record it names`);
    // Eight words in a row may appear in one page only. Plain figures (a warranty, a crash rating) can only be said in so many ways.
    const w = words(text), mine = new Set(); for (let i = 0; i + 8 <= w.length; i++) mine.add(w.slice(i, i + 8).join(' '));
    for (const r of mine) if (seen.has(r) && !/\d/.test(r)) { say(`same words as ${seen.get(r)}: "${r}"`); break; } for (const r of mine) seen.set(r, id);
    for (const [, h] of body.matchAll(/^### (.+)$/gm)) { const k = h.toLowerCase(); if (heads.has(k)) say(`heading "${h}" is also in ${heads.get(k)}`); heads.set(k, id); }
    const first = words(body).slice(0, 6).join(' '); if (opens.has(first)) say(`opens like ${opens.get(first)}: "${first}"`); opens.set(first, id);
    // The same sentence with another name and another number in it is still the same sentence.
    let plain = text; for (const n of new Set([c, ...named].flatMap((x) => [x.model, x.make]))) plain = plain.replaceAll(n, 'NAME');
    const p = words(plain).map((w) => (/\d/.test(w) ? '#' : w)), shape = []; for (let i = 0; i + 7 <= p.length; i++) shape.push(p.slice(i, i + 7).join(' '));
    const old = shape.filter((x) => shapes.has(x)); if (old.length > shape.length * 0.06) say(`${old.length} pieces built like other pages, such as "${old[0]}" (${shapes.get(old[0])}), "${old.at(-1)}" (${shapes.get(old.at(-1))})`);
    for (const x of shape) shapes.set(x, id);
    for (const p of body.split(/\n\s*\n/)) if (words(p).length > 95) say(`paragraph too long: "${p.slice(0, 50)}"`);
  }
  return bad;
}
/** The texts of the site: [{ id, md }]. */
export const texts = (dir = at('src/content/about/')) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => ({ id: f.slice(0, -3), md: readFileSync(new URL(f, dir), 'utf8') })) : []);
if (process.argv[1]?.endsWith('check-about.mjs')) {
  const files = texts(), only = process.argv.slice(2), bad = check(files).filter((b) => !only.length || only.includes(b.split(':')[0]));
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  console.log(`about ok: ${files.length} of ${all.length} products have their own text`);
}
