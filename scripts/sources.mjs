// Opens a source the same way for the writer and for the robot that checks it, so a quote found by one is found by the other.
import { extractText, getDocumentProxy } from 'unpdf';
const UA = 'Mozilla/5.0 (compatible; SideByPhoneBot/1.0; +https://sidebyphone.com/methodology/)';
const NAMED = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', plus: '+', apos: "'", ndash: '-', mdash: '-', rsquo: "'", lsquo: "'", rdquo: '"', ldquo: '"', reg: '', trade: '', copy: '' };
/** Plain text on one line, with simple quotes and dashes and no trademark signs. */
export const plain = (s) => String(s).replace(/&#x([\da-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&(\w+);/g, (m, k) => NAMED[k] ?? m)
  .replace(/[‘’′]/g, "'").replace(/[“”″]/g, '"').replace(/[‐-―−]/g, '-').replace(/[®™©​]/g, '').replace(/\s+/g, ' ').trim();
const kept = new Map();
/** { text, raw, data } of a page or a PDF. Throws when the site does not open it to robots: use another source then. */
export function open(url) {
  if (!kept.has(url)) kept.set(url, (async () => {
    if (!/^https:\/\//.test(url)) throw new Error('needs an https address');
    let r, error;
    for (const wait of [0, 3000]) { await new Promise((ok) => setTimeout(ok, wait)); try { r = await fetch(url, { headers: { 'user-agent': UA, accept: 'text/html,application/pdf,*/*' }, signal: AbortSignal.timeout(40000) }); if (r.ok) break; error = `answers ${r.status}`; } catch (e) { r = null; error = e.cause?.code ?? e.message; } }
    if (!r?.ok) throw new Error(error);
    if (/pdf/.test(r.headers.get('content-type') ?? '') || /\.pdf($|\?)/i.test(url)) { const { text } = await extractText(await getDocumentProxy(new Uint8Array(await r.arrayBuffer())), { mergePages: true }); return { text: plain(text), raw: '', data: '' }; }
    const raw = await r.text();
    // Samsung and Motorola write the price and the specs only in the data of the page, not in its text. No other site needs its data read.
    return { raw, data: /(^|\.)(samsung|motorola)\.com$/.test(HOST(url)) ? plain(raw) : '', text: plain(raw.replace(/<!--.*?-->/gs, ' ').replace(/<(script|style|noscript|svg)\b.*?<\/\1>/gs, ' ').replace(/<[^>]+>/g, ' ')) };
  })());
  return kept.get(url);
}
/** Sites of the makers themselves and of the US government. */
const MAKERS = 'apple samsung samsungmobilepress google blog motorola nothing tcl redmagic bluproducts mi'.split(' ');
/** The name before the ending: tcl in us.tcl.com and samsung in www.samsung.com. */
const owner = (url) => { const p = new URL(url).hostname.split('.'); return p.at(['co', 'com'].includes(p.at(-2)) ? -3 : -2); };
const HOST = (url) => new URL(url).hostname;
/** Pages that anyone can write do not count, even on a maker's address. Of Google only the store, the help pages and the official blog do. */
const OPEN_TO_ALL = /(^|\.)(discussions|community|forum|sites|docs|drive|groups)\./;
export const maker = (url) => { const h = HOST(url), o = owner(url); if (!MAKERS.includes(o) || OPEN_TO_ALL.test(h) || /\/(thread|community|forum)\//.test(url)) return false; return o === 'google' ? /^(store|support|fi)\.google\.com$/.test(h) : o === 'blog' ? h === 'blog.google' : o === 'nothing' ? h.endsWith('nothing.tech') : h.endsWith('.com') || h.endsWith('.gg') || h.endsWith('.co.uk'); };
export const official = (url) => maker(url) || /\.gov$/.test(HOST(url));
/** Studio photos also come from the image servers of the makers. The robot only accepts these. */
export const photoHost = (url) => { const u = new URL(url), h = u.hostname; return u.protocol === 'https:' && ((maker(url) && !/google/.test(h)) || /^(store\.storeimages\.cdn-apple\.com|images\.samsung\.com|p\d-ofp\.static\.pub|i\d\d\.appmifile\.com)$/.test(h) || (h === 'lh3.googleusercontent.com' && !/^\/a\//.test(u.pathname)) || (h === 'cdn.shopify.com' && u.pathname.startsWith('/s/files/1/0579/8091/1768/'))); };

/** What a metric figure is in US units. */
const UNITS = { mm: 1 / 25.4, cm: 1 / 2.54, g: 1 / 28.3495 };
/** Which unit belongs to each field, so that a weight can never prove a length, and the decimals that the site shows. */
const LENGTH = ['mm', 'cm'], FITS = { height: LENGTH, width: LENGTH, depth: LENGTH, foldedHeight: LENGTH, foldedWidth: LENGTH, foldedDepth: LENGTH, weight: ['g'] };
/** Does `from` ("71.5 mm"), written in the quote, make `value` in the field? In "149.6 x 71.5 x 8 mm" the unit is the one at the end. */
export function converts(field, value, from, quote) {
  const m = String(from ?? '').match(/^(\d+(?:\.\d+)?) (mm|cm|g)$/); if (!m || !FITS[field]?.includes(m[2])) return false;
  const text = plain(quote).replace(/(\d),(?=\d{3}(?!\d))/g, '$1'), unit = { mm: '(?:mm|millimeters?)', cm: '(?:cm|centimeters?)', g: '(?:g|grams?)' }[m[2]];
  const more = m[2] === 'g' ? '' : `(?:\\s?${unit}?\\s?(?:\\([HWDT]\\)\\s?)?[x\u00d7*]\\s?[\\d.]+){0,2}`;
  if (!new RegExp(`(?<![\\d.])${m[1].replace('.', '\\.')}${more}\\s?${unit}(?![a-z])`, 'i').test(text)) return false;
  return Math.abs(m[1] * UNITS[m[2]] - value) <= (field === 'weight' ? 0.05 : 0.005) + 1e-6;
}
