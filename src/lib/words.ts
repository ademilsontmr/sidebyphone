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
  const t = plain(q); if (!t) return 0;
  const one = t.replace(/ /g, ''), [model, full] = words.split(' '), all = ` ${words}`;
  if (model === one || full === one) return 0;
  if (model.startsWith(one) || full.startsWith(one)) return 1;
  if (t.split(/\s+/).every((w) => all.includes(` ${w}`))) return 2;
  return (one.length > 2 && full.includes(one)) || t.split(/\s+/).every((w) => (w.length > 2 ? words.includes(w) : all.includes(` ${w}`))) ? 3 : -1;
}
