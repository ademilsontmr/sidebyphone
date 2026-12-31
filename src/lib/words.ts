// The search for a phone, shared by the list of all phones and by the window that picks one. "s26ultra", "S26 Ultra" and "galaxy s26" find the same phone.
import type { Phone } from './specs.ts';
export const plain = (t: string) => t.toLowerCase().replace(/\+/g, ' plus ').normalize('NFD').replace(/[^a-z0-9 ]/g, '').trim();
const ALSO: Record<string, string> = { Apple: 'ios', Samsung: 'galaxy android', Google: 'pixel android', Motorola: 'moto android', Nothing: 'android', Xiaomi: 'mi redmi poco android', TCL: 'nxtpaper android', RedMagic: 'nubia red magic gaming android', BLU: 'android' };
const KIND: Record<string, string> = { 'Flagship phones': 'flagship premium', 'Midrange phones': 'midrange mid range', 'Budget phones': 'budget cheap', 'Foldable phones': 'fold folding foldable' };
/** What can be typed to find a phone. The first word is the model in one piece. */
export const wordsOf = (c: Pick<Phone, 'make' | 'model' | 'group' | 'year' | 'version'>) => {
  const one = (t: string) => t.replace(/\+/g, 'plus').replace(/[- ]/g, '');
  return plain(`${one(c.model)} ${one(c.make + c.model)} ${c.make} ${c.make.replace('-', ' ')} ${c.model} ${c.model.replace(/-/g, ' ')} ${ALSO[c.make] ?? ''} ${KIND[c.group] ?? ''} ${c.model.replace(/\+/g, ' plus')} ${c.year} ${c.version}`).replace(/\s+/g, ' ');
};
/** How well a phone matches: 0 is best, -1 is no match. One or two letters must start a word, or "s2" would find every phone with those letters inside. */
export function match(words: string, q: string): number {
  const t = plain(q), n = rank(words, t); if (n >= 0) return n;
  // "Telluride 2026": the year may not be the one on the page, so it does not hide the model.
  const short = t.replace(/(^| )20[23]\d(?= |$)/g, '').trim();
  const m = short && short !== t ? rank(words, short) : -1;
  return m < 0 ? -1 : 4 + m;
}
function rank(words: string, t: string): number {
  if (!t) return 0;
  const one = t.replace(/ /g, ''), [model, full, ...rest] = words.split(' '), all = ` ${words}`;
  if (model === one || full === one) return 0;
  if (model.startsWith(one) || full.startsWith(one)) return 1;
  if (t.split(/\s+/).every((w) => all.includes(` ${w}`))) return 2;
  // Letters that only meet across two words do not count: "xyz" is not a Galaxy Z.
  const part = rest.join(' ');
  return (one.length > 2 && rest.some((_, i) => rest.slice(i).join('').startsWith(one))) || t.split(/\s+/).every((w) => (w.length > 2 ? part.includes(w) : all.includes(` ${w}`))) ? 3 : -1;
}
