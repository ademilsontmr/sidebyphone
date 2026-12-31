import raw from '../data/phones.json';
import pairsRaw from '../data/pairs.json';
import { GROUPS, makeSlug, name, type Phone } from './specs.ts';
export { GROUPS, makeSlug };
export const phones = raw as unknown as Phone[];
export const byId = (id: string) => { const c = phones.find((x) => x.id === id); if (!c) throw new Error(`Unknown phone: ${id}`); return c; };
export interface Pair { a: string; b: string; summary: string; pickA: string[]; pickB: string[]; text: [string, string][]; }
// Pages show the first ones first.
export const pairs = pairsRaw as unknown as Pair[];
export const slug = (p: Pick<Pair, 'a' | 'b'>) => `${p.a}-vs-${p.b}`;
export const title = (p: Pair) => `${name(byId(p.a))} vs ${name(byId(p.b))}`;
export interface Type { path: string; name: string; short: string; group: string; one: string; icon: string; title: string; intro: string; }
export const TYPES: Type[] = [
  { path: '/flagship-phones/', name: 'Flagship phones', short: 'Flagship', group: 'Flagship phones', one: 'flagship phone', icon: 'flagship', title: 'Compare Flagship Phones: Prices, Cameras and Battery', intro: 'The most expensive regular, one-piece phones of each brand, with their top chips, screens and cameras.' },
  { path: '/midrange-phones/', name: 'Midrange phones', short: 'Midrange', group: 'Midrange phones', one: 'midrange phone', icon: 'midrange', title: 'Compare Midrange Phones: Prices, Battery and Screens', intro: 'Phones priced between the budget models and the flagships. Storage and years of updates vary.' },
  { path: '/budget-phones/', name: 'Budget phones', short: 'Budget', group: 'Budget phones', one: 'budget phone', icon: 'budget', title: 'Compare Budget Phones: Prices, Battery and Storage', intro: 'Phones at $400 or less. Big batteries are common here. RAM and screens vary a lot.' },
  { path: '/foldable-phones/', name: 'Foldable phones', short: 'Foldable', group: 'Foldable phones', one: 'foldable phone', icon: 'foldable', title: 'Compare Foldable Phones: Prices, Screens and Size', intro: 'Some open like a book into a small tablet. Others fold in half to fit a small pocket.' },
];
export const typeOf = (c: Phone) => TYPES.find((t) => t.group === c.group)!;
/** The brands that have a phone here. A brand gets its page, /samsung/, with its first phone. */
export const MAKES = [...new Set(phones.map((c) => c.make))].sort((a, b) => a.localeCompare(b)).map((make) => ({ make, path: `/${makeSlug(make)}/`, phones: phones.filter((c) => c.make === make).sort((a, b) => (a.msrp ?? 1e9) - (b.msrp ?? 1e9)) }));
export type Make = (typeof MAKES)[number];
/** Keeps names with a hyphen on one line where it matters. */
export const unbroken = (t: string) => t.replace(/[\w]+-[\w]+/g, '<span class="nw">$&</span>');
/** The pairs that take turns at the top of the home page: written comparisons where both phones have a photo. */
export const HERO = pairs.map((p) => [byId(p.a), byId(p.b)] as [Phone, Phone]).filter((p) => p.every((c) => c.photo)).slice(0, 12);
