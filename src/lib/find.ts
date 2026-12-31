// The filters of the comparison tool. Every one reads the version of the phone that we compare.
import { GROUPS, type Phone } from './specs.ts';
type Option = [value: string, label: string, fits: (c: Phone) => boolean];
export interface Filter { key: string; label: string; any: string; options: Option[]; }
const between = (get: (c: Phone) => number | null, lo: number, hi = Infinity) => (c: Phone) => { const v = get(c); return v != null && v >= lo && v < hi; };
const price = (c: Phone) => c.msrp, screen = (c: Phone) => c.display, battery = (c: Phone) => c.battery, weight = (c: Phone) => c.weight;
export const FILTERS: Filter[] = [
  { key: 'price', label: 'Price', any: 'Any price', options: [['0', 'Under $400', between(price, 0, 400)], ['400', '$400 to $699', between(price, 400, 700)], ['700', '$700 to $999', between(price, 700, 1000)], ['1000', '$1,000 to $1,499', between(price, 1000, 1500)], ['1500', '$1,500 and up', between(price, 1500)], ['none', 'Not sold in the US', (c) => c.msrp == null]] },
  { key: 'type', label: 'Type', any: 'Any type', options: GROUPS.map((g): Option => [g, g, (c) => c.group === g]) },
  { key: 'system', label: 'System', any: 'Any system', options: [['ios', 'iPhone (iOS)', (c) => c.os.startsWith('iOS')], ['android', 'Android', (c) => c.os.startsWith('Android')]] },
  { key: 'screen', label: 'Screen size', any: 'Any size', options: [['0', 'Under 6.4 in', between(screen, 0, 6.4)], ['64', '6.4 to 6.7 in', between(screen, 6.4, 6.75)], ['68', '6.8 to 7 in', between(screen, 6.75, 7.1)], ['71', 'Over 7 in', between(screen, 7.1)]] },
  { key: 'storage', label: 'Storage', any: 'Any storage', options: [['128', '128GB', (c) => c.storage === 128], ['256', '256GB', (c) => c.storage === 256], ['512', '512GB', (c) => c.storage === 512]] },
  { key: 'weight', label: 'Weight', any: 'Any weight', options: [['0', 'Under 6.5 oz', between(weight, 0, 6.5)], ['65', '6.5 to 7.4 oz', between(weight, 6.5, 7.45)], ['75', '7.5 oz and up', between(weight, 7.45)]] },
];
export type Chosen = Record<string, string>;
/** The phones that fit every filter in use. An empty value means any. */
export const matches = (phones: Phone[], chosen: Chosen) => phones.filter((c) => FILTERS.every((f) => { const o = chosen[f.key] && f.options.find(([v]) => v === chosen[f.key]); return !o || o[2](c); }));
/** How many phones each option of a filter would leave, with the other filters as they are. */
export const counts = (phones: Phone[], chosen: Chosen, f: Filter) => { const rest = matches(phones, { ...chosen, [f.key]: '' }); return f.options.map(([, , fits]) => rest.filter(fits).length); };
// A phone without a number goes last.
const low = (get: (c: Phone) => number | null) => (a: Phone, b: Phone) => (get(a) ?? 1e9) - (get(b) ?? 1e9);
export const SORTS: [string, string, (a: Phone, b: Phone) => number][] = [['price', 'Lowest price', low(price)], ['battery', 'Biggest battery', (a, b) => (battery(b) ?? 0) - (battery(a) ?? 0)], ['weight', 'Lightest', low(weight)], ['display', 'Biggest screen', (a, b) => b.display - a.display]];
