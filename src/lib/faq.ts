// Questions and answers of a comparison, written from the numbers of its two phones. A question is left out when a number is missing.
import { name, short, gapOf, usd, type Phone } from './specs.ts';
const num = (v: number, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: d });
export function faq(a: Phone, b: Phone): [string, string][] {
  const out: [string, string][] = [];
  const by = (get: (c: Phone) => number | null | undefined) => { const x = get(a), y = get(b); return x == null || y == null ? null : x >= y ? { hi: a, lo: b, h: x, l: y, gap: x - y } : { hi: b, lo: a, h: y, l: x, gap: y - x }; };
  const price = by((c) => c.msrp);
  if (price) out.push([`Which is cheaper, the ${name(a)} or the ${name(b)}?`, `${gapOf(price.h, price.l) > 1 ? `The ${name(price.lo)}. Its list price is ${usd(price.l)}, ${usd(gapOf(price.h, price.l))} less than the ${short(price.hi)} at ${usd(price.h)}.` : `They cost about the same: ${usd(price.l)} and ${usd(price.h)}.`}${a.storage !== b.storage ? ` The ${short(a)} has ${a.storage}GB at that price and the ${short(b)} has ${b.storage}GB.` : ` Both come with ${a.storage}GB at that price.`} Stores often sell for less.`]);
  const away = [a, b].filter((c) => c.msrp == null);
  if (away.length) out.push([`Can I buy the ${name(away[0])} in the US?`, `Not from ${away[0].make}, which does not sell phones in the US. ${away.length > 1 ? `The ${short(away[1])} is not sold here either. ` : ''}Some stores import them, but an imported phone can miss network bands that US carriers use, so signal can be weak.`]);
  const bat = by((c) => c.battery), hours = by((c) => c.videoHours);
  if (hours) out.push(['Which battery lasts longer?', hours.gap ? `The ${short(hours.hi)}, by the maker's own video test: up to ${hours.h} hours against ${hours.l}.` : `They are even. Both play up to ${hours.h} hours of video, by the maker's own test.`]);
  else if (bat) out.push(['Which has the bigger battery?', `${bat.gap ? `The ${short(bat.hi)}, with ${num(bat.h)} mAh. The ${short(bat.lo)} has ${num(bat.l)}.` : `Both have ${num(bat.h)} mAh.`} A bigger battery usually lasts longer, but the chip and the screen matter too.`]);
  const w = by((c) => c.weight);
  if (w) out.push([`Is the ${short(a)} or the ${short(b)} lighter?`, w.gap ? `The ${short(w.lo)}, at ${w.l.toFixed(1)} oz. The ${short(w.hi)} weighs ${w.h.toFixed(1)} oz.` : `Neither. Both weigh ${w.h.toFixed(1)} oz.`]);
  const s = by((c) => c.display);
  if (s) out.push(['Which has the bigger screen?', s.gap >= 0.05 ? `The ${short(s.hi)}, with ${num(s.h, 2)} inches against ${num(s.l, 2)} on the ${short(s.lo)}.` : `They are the same size, ${num(s.h, 2)} inches.`]);
  const zoom = (c: Phone) => (c.zoom ? `a telephoto camera with ${c.zoom}x optical zoom` : 'no telephoto camera');
  if (a.zoom || b.zoom) { if (![a, b].some((c) => c.teleMp && !c.zoom)) out.push(['Which has the better zoom?', a.zoom === b.zoom ? `They match: both have ${zoom(a)}.` : `The ${short((a.zoom ?? 0) > (b.zoom ?? 0) ? a : b)}. The ${short(a)} has ${zoom(a)} and the ${short(b)} has ${zoom(b)}.`]); }
  if (a.sim && b.sim) { const only = [a, b].filter((c) => c.sim === 'eSIM only'); const card = [a, b].filter((c) => c.sim === 'Nano-SIM'); out.push(['Can I use a plastic SIM card?', only.length === 2 ? 'No. Both work with eSIM only in the US, so your line is set up by software.' : only.length ? `Only on the ${short(only[0] === a ? b : a)}. The ${short(only[0])} works with eSIM only in the US.` : card.length ? `Yes, on both. The ${card.map((c) => short(c)).join(' and the ')} ${card.length > 1 ? 'take' : 'takes'} plastic cards only, with no eSIM.` : 'Yes. Both have a SIM card slot and also work with eSIM.']); }
  return out;
}
