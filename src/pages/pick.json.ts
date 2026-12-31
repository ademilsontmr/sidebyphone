// The phones for the window that picks one (src/lib/pick.ts). It is downloaded only when someone opens it.
import { existsSync } from 'node:fs';
import { phones, MAKES, makeSlug, pairs } from '../lib/data.ts';
import { apart } from '../lib/specs.ts';
import { wordsOf } from '../lib/words.ts';
/** The phones of the written comparisons, in their order. */
const sold = [...new Set(pairs.flatMap((p) => [p.a, p.b]))], place = (id: string) => sold.indexOf(id) + 1 || 999;
/** The phones we compare it with in writing, then the same kind of phone with the closest price. */
const rivals = (c: (typeof phones)[number]) => [...new Set([...pairs.filter((p) => p.a === c.id || p.b === c.id).map((p) => (p.a === c.id ? p.b : p.a)), ...phones.filter((x) => x !== c && x.group === c.group).sort((a, b) => apart(a, c) - apart(b, c)).map((x) => x.id)])].slice(0, 8);
export const GET = () => new Response(JSON.stringify({
  makes: MAKES.map((m) => ({ make: m.make, logo: existsSync(`public/makes/${makeSlug(m.make)}.svg`) ? `/makes/${makeSlug(m.make)}.svg` : null })),
  popular: sold.filter((id) => phones.some((c) => c.id === id)).slice(0, 12),
  phones: [...phones].sort((a, b) => place(a.id) - place(b.id)).map((c) => ({ id: c.id, make: c.make, model: c.model, msrp: c.msrp, group: c.group, photo: c.photo, photoBox: c.photoBox, words: wordsOf(c), rivals: rivals(c) })),
}), { headers: { 'Content-Type': 'application/json' } });
