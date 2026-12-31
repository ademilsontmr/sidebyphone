// The numbers a comparison says that are not in the records of its two phones. The tests of the site and the daily check use this same rule,
// so the writer hears about a problem before sending, not after.
const nums = (t) => (t.match(/\d[\d,]*(\.\d+)?/g) ?? []).map((x) => +x.replace(/,/g, ''));
export function strange(p, phones) {
  const two = [p.a, p.b].map((id) => phones.find((c) => c.id === id)), ok = new Set(two.flatMap((c) => nums(JSON.stringify({ ...c, photo: '', sources: '', photoBox: '' }))));
  for (const k of Object.keys(two[0])) if (typeof two[0][k] === 'number' && typeof two[1][k] === 'number') ok.add(+Math.abs(two[0][k] - two[1][k]).toFixed(1));
  // The gap between two prices of the records, such as two versions with ABS, and what a note of the same brand says.
  const big = [...ok].filter((n) => n > 4000); for (const x of big) for (const y of big) ok.add(Math.abs(x - y));
  for (const c of phones) if (two.some((x) => x.make === c.make)) nums(c.notes.join(' ')).forEach((n) => ok.add(n));
  for (const near of [Math.floor, Math.ceil]) ok.add(near(Math.abs(two[0].msrp - two[1].msrp))); two.forEach((c) => ok.add(Math.round(c.msrp)));
  // Names of phones and systems carry numbers of their own.
  let t = [p.summary, ...p.pickA, ...p.pickB, ...p.text.flat()].join(' ').replace(/about \$700|under \$[\d,]+/g, '');
  for (const m of phones.map((c) => c.model).sort((x, y) => y.length - x.length)) t = t.replaceAll(m, '');
  t = t.replace(/\b(S\d+|Fold\d|Flip\d|IP\d\d|17e|18 Pro|\dK)\b/g, '');
  return nums(t).filter((n) => !ok.has(n) && n > 4);
}
