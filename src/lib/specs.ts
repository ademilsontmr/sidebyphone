// One definition of every row, shared by the static pages, the interactive tool and the tests.
/** Where the maker sells the phone. The proof is in data/proof.json. */
export type Market = 'global' | 'us' | 'abroad' | 'eu' | 'cn';
export interface Phone {
  id: string; make: string; model: string; year: number; version: string; group: string; released: string | null; msrp: number | null; market: Market;
  os: string; chip: string; ram: number | null; storage: number; microSD: string | null;
  display: number; displayType: string | null; resolution: string | null; ppi: number | null; refresh: number | null; nits: number | null; coverDisplay: number | null;
  height: number; width: number; depth: number; foldedHeight: number | null; foldedWidth: number | null; foldedDepth: number | null; weight: number; ip: string | null;
  battery: number | null; videoHours: number | null; fastCharge: string | null; wired: number | null; wireless: number | null;
  mainMp: number | null; ultrawideMp: number | null; teleMp: number | null; zoom: number | null; frontMp: number | null; video: string | null;
  sim: string | null; usb: string | null; jack: string | null; stylus: string | null; updates: string | null;
  notes: string[]; photo: string | null; photoNote: string | null; photoBox: number[] | null; sources: Record<string, string>;
}
export interface Row { key: string; label: string; get: (c: Phone) => number | string | null; show?: (v: number, c: Phone) => string; better?: 'high' | 'low'; folds?: boolean; }

const n = (d = 0) => (v: number) => v.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: d });
/** $999 and $999.99: the cents show only when the maker prints them. */
export const usd = (v: number) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 });
/** The US list price, or why there is none. */
export const priceOf = (c: Pick<Phone, 'msrp'>) => (c.msrp == null ? 'Not sold in the US' : usd(c.msrp));
/** How far apart two phones are: by price, or by screen size when one has no US price. */
export const apart = (a: Pick<Phone, 'msrp' | 'display'>, b: Pick<Phone, 'msrp' | 'display'>) => (a.msrp == null || b.msrp == null ? 5000 + Math.abs(a.display - b.display) : Math.abs(a.msrp - b.msrp));
const unit = (u: string, d = 0) => (v: number) => `${n(d)(v)} ${u}`;
const inches = (v: number) => `${v.toFixed(2)} in`;
export const GROUPS = ['Flagship phones', 'Midrange phones', 'Budget phones', 'Foldable phones'];
export const name = (c: Pick<Phone, 'make' | 'model'>) => (c.make === 'Apple' || /^(POCO|Redmi) /.test(c.model) ? c.model : `${c.make} ${c.model}`);
/** The model alone, or with its brand when the model is only a number, such as the Xiaomi 17. */
export const short = (c: Pick<Phone, 'make' | 'model'>) => (/^\d/.test(c.model) ? name(c) : c.model);
const folds = (c: Phone) => c.foldedDepth != null;

export const SECTIONS: { id: string; title: string; rows: Row[] }[] = [
  { id: 'price', title: 'Price', rows: [
    { key: 'msrp', label: 'List price, unlocked', get: (c) => c.msrp, show: usd, better: 'low' },
    { key: 'storage', label: 'Storage, this version', get: (c) => c.storage, show: unit('GB'), better: 'high' },
    { key: 'market', label: 'Where it is sold', get: (c) => MARKETS[c.market]?.text ?? null },
    { key: 'released', label: 'Released', get: (c) => c.released },
  ] },
  { id: 'screen', title: 'Screen', rows: [
    { key: 'display', label: 'Screen size', get: (c) => c.display, show: unit('in', 2) },
    { key: 'coverDisplay', label: 'Outer screen', get: (c) => c.coverDisplay, show: unit('in', 2), folds: true },
    { key: 'displayType', label: 'Screen type', get: (c) => c.displayType },
    { key: 'resolution', label: 'Resolution', get: (c) => c.resolution },
    { key: 'ppi', label: 'Sharpness', get: (c) => c.ppi, show: unit('ppi'), better: 'high' },
    { key: 'refresh', label: 'Refresh rate, up to', get: (c) => c.refresh, show: unit('Hz'), better: 'high' },
    { key: 'nits', label: 'Peak brightness', get: (c) => c.nits, show: unit('nits'), better: 'high' },
  ] },
  { id: 'battery', title: 'Battery and charging', rows: [
    { key: 'battery', label: 'Battery size', get: (c) => c.battery, show: unit('mAh'), better: 'high' },
    { key: 'videoHours', label: 'Video playback (maker)', get: (c) => c.videoHours, show: (v) => `up to ${v} hours`, better: 'high' },
    { key: 'fastCharge', label: 'Fast charge', get: (c) => c.fastCharge },
    { key: 'wired', label: 'Wired charging', get: (c) => c.wired, show: (v) => `up to ${v}W`, better: 'high' },
    { key: 'wireless', label: 'Wireless charging', get: (c) => c.wireless, show: (v) => `up to ${v}W`, better: 'high' },
  ] },
  { id: 'cameras', title: 'Cameras', rows: [
    { key: 'mainMp', label: 'Main camera', get: (c) => c.mainMp, show: unit('MP', 1) },
    { key: 'ultrawideMp', label: 'Ultrawide camera', get: (c) => c.ultrawideMp, show: unit('MP', 1) },
    { key: 'teleMp', label: 'Telephoto camera', get: (c) => c.teleMp, show: unit('MP', 1) },
    { key: 'zoom', label: 'Optical zoom', get: (c) => c.zoom, show: (v) => `${v}x`, better: 'high' },
    { key: 'frontMp', label: 'Front camera', get: (c) => c.frontMp, show: unit('MP', 1) },
    { key: 'video', label: 'Best video', get: (c) => c.video },
  ] },
  { id: 'speed', title: 'Chip, memory and software', rows: [
    { key: 'chip', label: 'Chip', get: (c) => c.chip },
    { key: 'ram', label: 'RAM', get: (c) => c.ram, show: unit('GB'), better: 'high' },
    { key: 'microSD', label: 'Memory card slot', get: (c) => c.microSD },
    { key: 'os', label: 'Launched with', get: (c) => c.os },
    { key: 'updates', label: 'Promised updates', get: (c) => c.updates },
  ] },
  { id: 'body', title: 'Size and body', rows: [
    { key: 'weight', label: 'Weight', get: (c) => c.weight, show: (v) => `${v.toFixed(1)} oz`, better: 'low' },
    { key: 'height', label: 'Height', get: (c) => c.height, show: inches },
    { key: 'width', label: 'Width', get: (c) => c.width, show: inches },
    { key: 'depth', label: 'Thickness', get: (c) => c.depth, show: inches },
    { key: 'foldedHeight', label: 'Height, folded', get: (c) => c.foldedHeight, show: inches, folds: true },
    { key: 'foldedWidth', label: 'Width, folded', get: (c) => c.foldedWidth, show: inches, folds: true },
    { key: 'foldedDepth', label: 'Thickness, folded', get: (c) => c.foldedDepth, show: inches, folds: true },
    { key: 'ip', label: 'Water and dust rating', get: (c) => c.ip },
    { key: 'sim', label: 'SIM', get: (c) => c.sim },
    { key: 'usb', label: 'Port', get: (c) => c.usb },
    { key: 'jack', label: 'Headphone jack', get: (c) => c.jack },
    { key: 'stylus', label: 'Stylus', get: (c) => c.stylus },
  ] },
];

export const text = (r: Row, c: Phone) => { const v = r.get(c); return v == null ? null : typeof v === 'number' ? r.show!(v, c) : v; };

/** Indexes of the phones that win a row. Nobody wins a tie of everyone, or a row where a value is missing. */
export function winners(r: Row, phones: Phone[]): number[] {
  if (!r.better || phones.length < 2) return [];
  const v = phones.map((c) => r.get(c));
  if (v.some((x) => typeof x !== 'number')) return [];
  // Two numbers that look the same in the table are a tie.
  const seen = (v as number[]).map((x, i) => r.show!(x, phones[i])), best = Math[r.better === 'high' ? 'max' : 'min'](...(v as number[])), top = seen[v.indexOf(best)];
  const won = seen.flatMap((x, i) => (x === top ? [i] : []));
  return won.length === phones.length ? [] : won;
}

export const esc = (s: string) => s.replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]!);
export const makeSlug = (make: string) => make.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** The brands with a drawing in public/makes/. */
export const LOGOS = ['apple', 'google', 'motorola', 'samsung', 'xiaomi'];
/** The brand's small logo in the top left corner of every photo. A brand without a file in public/makes/ shows none. */
const cornerHtml = (make: string) => LOGOS.includes(makeSlug(make)) ? `<img class="corner" src="/makes/${makeSlug(make)}.svg" alt="" width="32" height="32" loading="lazy" decoding="async" onerror="this.remove()">` : '';

/** Makers that also serve a narrower copy of the same photo. The lists use it, so a phone does not download a poster. */
export function narrow(url: string): string {
  return url.replace(/(googleusercontent\.com.*=w)900$/, '$1450').replace(/^(https:\/\/i02\.appmifile\.com\/[^?]+)$/, '$1?w=600&h=600&f=webp').replace(/^(https:\/\/cdn\.shopify\.com\/[^?]+)$/, '$1?width=600').replace(/(\/cdn\/shop\/.*[?&]width=)(?:1000|1500)$/, '$1600');
}

/** The same photo for the top of a page: Xiaomi keeps files of up to 760 KB and gives a light copy of them when asked. */
export const wide = (url: string) => url.replace(/^(https:\/\/i02\.appmifile\.com\/[^?]+)$/, '$1?w=900&h=900&f=webp');

/** The maker's studio photo. If it stops loading, a plain label takes its place. */
export function photoHtml(c: Pick<Phone, 'photo' | 'photoBox' | 'make' | 'model'>, eager = false): string {
  if (!c.photo) return '<span class="ph"><span class="nophoto">Photo not available</span></span>';
  return `<span class="ph"><img src="${esc(eager ? wide(c.photo) : narrow(c.photo))}" alt="${esc(name(c))}" style="${fit(c.photoBox)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" referrerpolicy="no-referrer" onerror="this.outerHTML='<span class=&quot;nophoto&quot;>Photo not available</span>'">${cornerHtml(c.make)}</span>`;
}

/** The brand's logo for the corner of a photo. The name of the phone is always beside it, so it says nothing to a screen reader. */
export const logoHtml = (make: string, file?: string) => `<span class="badge" aria-hidden="true">${file ? `<img src="${esc(file)}" alt="" width="40" height="40" decoding="async">` : esc(make)}</span>`;

/** Places the photo in the middle of a 3:2 frame, at the same height for every phone. */
export function fit(box: number[] | null): string {
  if (!box) return 'width:100%;height:100%;object-fit:contain';
  const [x0, y0, x1, y1, ratio] = box;
  const width = Math.min(0.7 / (x1 - x0), (0.84 * ratio) / (1.5 * (y1 - y0)));
  const height = (width / ratio) * 1.5;
  const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
  return `width:${pct(width)};height:${pct(height)};left:${pct(0.5 - width * ((x0 + x1) / 2))};top:${pct(0.5 - height * ((y0 + y1) / 2))}`;
}

/** A number and its unit stay on the same line. */
export const tight = (s: string) => s.replace(/(\d) (mAh|in|oz|GB|TB|MP|Hz|W)(?![a-z])/g, '$1\u00a0$2');
/** A short model name, such as MT-07 or CR-V, never breaks at its hyphen. */
export const whole = (s: string) => esc(s).replace(/\b\w{1,4}-\w{1,5}\b/g, '<span class="nw">$&</span>');
/** The names bar that stays in view above a long table. */
export const namesHtml = (phones: Phone[]) => `<div class="row"><div class="cols c${phones.length}"><span></span>${phones.map((c) => `<span>${photoHtml(c)}<b>${whole(name(c))}</b></span>`).join('')}</div></div>`;

const GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></g></svg>';
const flag = (d: string) => `<svg class="flag" viewBox="0 0 30 20" aria-hidden="true">${d}</svg>`;
const star = (x: number, y: number, r: number) => `M${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, k = i % 2 ? r * 0.4 : r; return `${(x + k * Math.cos(a)).toFixed(2)} ${(y + k * Math.sin(a)).toFixed(2)}`; }).join('L')}Z`;
const US = flag(`<path fill="#fff" d="M0 0h30v20H0z"/><path stroke="#b22234" stroke-width="1.54" d="M0 .77h30M0 3.85h30M0 6.92h30M0 10h30M0 13.08h30M0 16.15h30M0 19.23h30"/><path fill="#3c3b6e" d="M0 0h13v10.77H0z"/><path fill="#fff" d="${[2.6, 6.5, 10.4].flatMap((x) => [2.1, 5.4, 8.7].map((y) => star(x, y, 1.3))).join('')}"/>`);
const EU = flag(`<path fill="#039" d="M0 0h30v20H0z"/><path fill="#fc0" d="${Array.from({ length: 12 }, (_, i) => star(15 + 6.7 * Math.sin((i * Math.PI) / 6), 10 - 6.7 * Math.cos((i * Math.PI) / 6), 1.3)).join('')}"/>`);
const CN = flag(`<path fill="#ee1c25" d="M0 0h30v20H0z"/><path fill="#ff0" d="${star(5, 5, 3)}${[[10, 2], [12, 4], [12, 7], [10, 9]].map(([x, y]) => star(x, y, 1.1)).join('')}"/>`);
/** The badge of each phone: a drawing, never alone, and the words of the table. */
export const MARKETS: Record<Market, { icon: string; label: string; text: string }> = {
  global: { icon: GLOBE, label: 'Sold globally', text: 'US and other countries' },
  us: { icon: US, label: 'Sold in the US', text: 'US' },
  abroad: { icon: GLOBE, label: 'Global, not US', text: 'Other countries, not the US' },
  eu: { icon: EU, label: 'Europe only', text: 'Europe only' },
  cn: { icon: CN, label: 'China only', text: 'China only' },
};
export const marketHtml = (c: Pick<Phone, 'market'>) => { const m = MARKETS[c.market]; return `<span class="market ${c.market}">${m.icon}${m.label}</span>`; };

/** An empty cell says why: the phone has no such part, or nobody we trust lists it. */
const missing = (r: Row, c: Phone) => (r.key === 'msrp' ? priceOf(c) : NONE[r.key]?.(c) ? 'None' : 'Not listed');
const NONE: Record<string, (c: Phone) => boolean> = { zoom: (c) => c.teleMp == null, teleMp: () => true, ultrawideMp: (c) => ['iPhone Air', 'iPhone 17e', 'Moto G 2026', 'Redmi Note 17'].includes(c.model) };

export function tableHtml(phones: Phone[], link = true): string {
  const head = phones.map((c, i) => `<th scope="col" class="c${i}">${phones.length > 1 ? photoHtml(c) : ''}${link ? `<a href="/phones/${c.id}/">${whole(name(c))}</a>` : esc(name(c))}<small>${esc(c.version)}</small></th>`).join('');
  const body = SECTIONS.map((s) => {
    const rows = s.rows.map((r) => {
      const t = phones.map((c) => text(r, c));
      if (t.every((x) => x == null)) return '';
      const w = winners(r, phones);
      const same = phones.length > 1 && t.every((x) => x === t[0]);
      return `<tr${same ? ' class="same"' : ''}><th scope="row">${r.label}</th>${t.map((x, i) => `<td class="c${i}${w.includes(i) ? ' win' : ''}">${x == null ? `<span class="na">${r.folds && !folds(phones[i]) ? 'Does not fold' : missing(r, phones[i])}</span>` : esc(x)}${w.includes(i) ? '<span class="sr"> (better)</span>' : ''}</td>`).join('')}</tr>`;
    }).join('');
    return rows ? `<tbody id="${s.id}"><tr class="sec"><th colspan="${phones.length + 1}" scope="rowgroup"><span>${s.title}</span></th></tr>${rows}</tbody>` : '';
  }).join('');
  return `<table class="cmp n${phones.length}"><thead><tr><th scope="col"><span class="sr">Spec</span></th>${head}</tr></thead>${body}</table>`;
}
/** The leaders of a list for one number, ties included. */
export const lead = (list: Phone[], get: (c: Phone) => number | null | undefined, low = false) => { const v = list.filter((c) => get(c) != null), best = Math[low ? 'min' : 'max'](...v.map((c) => get(c)!)); return { best, who: v.filter((c) => get(c) === best), of: v.length }; };
/** "A, B and C" */
export const and = (l: string[]) => (l.length < 3 ? l.join(' and ') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);

/** Three quick facts for each of two phones, with the better one marked. A screen size is never better or worse. */
export function duelFacts(a: Phone, b: Phone): [string, string] {
  const two = [a, b], rows = ([['msrp', 'Price'], ['display', 'Screen'], ['weight', 'Weight']] as const).map(([k, label]) => ({ r: SECTIONS.flatMap((s) => s.rows).find((x) => x.key === k)!, label }));
  return two.map((c, i) => rows.map(({ r, label }) => { const win = winners(r, two).includes(i); return `<div${win ? ' class="win"' : ''}><dt>${label}</dt><dd>${text(r, c) ?? missing(r, c)}${win ? '<span class="sr"> (better)</span>' : ''}</dd></div>`; }).join('')) as [string, string];
}

/** The difference between two prices, without cents that come only from $999 against $999.99. */
export const gapOf = (x: number, y: number) => Math.round(Math.abs(x - y));
/** One or two sentences on how two phones differ in price and in weight or battery, only from their records. */
export function versus(a: Phone, b: Phone): string {
  const pa = a.msrp, pb = b.msrp, away = [a, b].filter((c) => c.msrp == null), low = (pa ?? 0) <= (pb ?? 0) ? a : b, gap = gapOf(pa ?? 0, pb ?? 0);
  const price = away.length === 2 ? 'Neither is sold in the US.' : away.length ? `The ${short(away[0])} is not sold in the US.` : gap > 1 ? `The ${short(low)} costs ${usd(gap)} less.` : `Both cost about ${usd(Math.round(pa!))}.`;
  if (a.battery && b.battery && a.battery !== b.battery) { const [x, y] = a.battery > b.battery ? [a, b] : [b, a]; return `${price} The ${short(x)} has the bigger battery, ${n()(x.battery!)} mAh against ${n()(y.battery!)}.`; }
  if (a.weight !== b.weight) { const [x, y] = a.weight < b.weight ? [a, b] : [b, a]; return `${price} The ${short(x)} weighs ${x.weight.toFixed(1)} oz, against ${y.weight.toFixed(1)}.`; }
  return price;
}
