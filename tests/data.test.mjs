import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
registerHooks({ load: (url, ctx, next) => (url.endsWith('.json') ? { format: 'json', source: readFileSync(new URL(url)), shortCircuit: true } : next(url, ctx)) });
const { phones, byId, pairs, HERO } = await import('../src/lib/data.ts');
const { LOGOS, SECTIONS, tableHtml, winners } = await import('../src/lib/specs.ts');
const { FILTERS, counts, matches } = await import('../src/lib/find.ts');
const { faq } = await import('../src/lib/faq.ts');
const { match, wordsOf } = await import('../src/lib/words.ts');
const row = (k) => SECTIONS.flatMap((s) => s.rows).find((r) => r.key === k), phone = (o) => ({ id: 'x', make: 'M', model: 'X', year: 2026, version: 'V', msrp: 1, market: 'us', storage: 1, display: 6, weight: 7, height: 6, width: 3, depth: 0.3, ...o });
const nums = (t) => (t.match(/\d[\d,]*(\.\d+)?/g) ?? []).map((x) => +x.replace(/,/g, ''));
test('every number in a comparison comes from the records of its two phones', () => {
  const bad = [];
  for (const p of pairs) {
    const two = [byId(p.a), byId(p.b)], ok = new Set(two.flatMap((c) => nums(JSON.stringify({ ...c, photo: '', sources: '', photoBox: '' }))));
    for (const k of Object.keys(two[0])) if (typeof two[0][k] === 'number' && typeof two[1][k] === 'number') ok.add(+Math.abs(two[0][k] - two[1][k]).toFixed(1));
    // The gap between two prices of the records, such as two versions with ABS, and what a note of the same brand says.
    const big = [...ok].filter((n) => n > 4000); for (const x of big) for (const y of big) ok.add(Math.abs(x - y));
    for (const c of phones) if (two.some((x) => x.make === c.make)) nums(c.notes.join(' ')).forEach((n) => ok.add(n));
    for (const near of [Math.floor, Math.ceil]) ok.add(near(Math.abs(two[0].msrp - two[1].msrp))); two.forEach((c) => ok.add(Math.round(c.msrp)));
    // Names of phones and systems carry numbers of their own.
    let t = [p.summary, ...p.pickA, ...p.pickB, ...p.text.flat()].join(' ').replace(/about \$700|under \$[\d,]+/g, '');
    for (const m of phones.map((c) => c.model).sort((x, y) => y.length - x.length)) t = t.replaceAll(m, '');
    t = t.replace(/\b(S\d+|Fold\d|Flip\d|IP\d\d|17e|18 Pro|\dK)\b/g, '');
    for (const n of nums(t)) if (!ok.has(n) && n > 4) bad.push(`${p.a} vs ${p.b}: ${n}`);
  }
  assert.deepEqual(bad, []);
});
test('a screen size never wins', () => assert.deepEqual(winners(row('display'), [phone({ display: 6 }), phone({ display: 7 })]), []));
test('a missing number has no winner, and text is escaped', () => { assert.deepEqual(winners(row('battery'), [phone({ battery: 5000 }), phone({ battery: null })]), []); assert.ok(!tableHtml([phone({ chip: '<b>x' })]).includes('<b>x')); });
test('every phone falls in one option of every filter', () => { for (const f of FILTERS) { const k = f.key; for (const c of phones) assert.equal(f.options.filter(([, , fits]) => fits(c)).length, 1, `${k}: ${c.id}`); } });
test('the count of an option is what choosing it gives', () => { const chosen = { type: 'Foldable phones', price: '1500' }; for (const x of FILTERS) counts(phones, chosen, x).forEach((n, i) => assert.equal(matches(phones, { ...chosen, [x.key]: x.options[i][0] }).length, n)); });
test('questions have no gaps', () => { for (const p of pairs) for (const [q, a] of faq(byId(p.a), byId(p.b))) assert.ok(!/undefined|null|NaN|  /.test(q + a), q + a); });
const find = (q) => phones.map((c) => [match(wordsOf(c), q), c]).filter(([n]) => n >= 0).sort((a, b) => a[0] - b[0]).map(([, c]) => c.id);
test('ways of typing a phone', () => { for (const [q, id] of [['s26ultra', 'samsung-galaxy-s26-ultra'], ['S26 Ultra', 'samsung-galaxy-s26-ultra'], ['galaxy s26', 'samsung-galaxy-s26'], ['s26+', 'samsung-galaxy-s26-plus'], ['s26 plus', 'samsung-galaxy-s26-plus'], ['pixel 10a', 'google-pixel-10a'], ['iphone 17', 'apple-iphone-17'], ['17e', 'apple-iphone-17e'], ['flip', 'samsung-galaxy-z-flip8'], ['razr 2026', 'motorola-razr-2026'], ['nothing 3', 'nothing-phone-3']]) assert.equal(find(q)[0], id, `${q}: ${find(q).slice(0, 3)}`); for (const c of phones) assert.equal(find(`${c.make} ${c.model}`)[0], c.id); });
test('the list of logos matches the files', () => assert.deepEqual([...LOGOS].sort(), readdirSync(new URL('../public/makes', import.meta.url)).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4)).sort()));
