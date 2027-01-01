// Every internal link must lead to a page that exists, and titles must be unique.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const dist = fileURLToPath(new URL('../dist', import.meta.url)), bad = [], titles = new Map(); let links = 0;
const pages = readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html'));
for (const f of pages) {
  const h = readFileSync(`${dist}/${f}`, 'utf8'), t = h.match(/<title>(.*?)<\/title>/)?.[1];
  if (titles.has(t)) bad.push(`${f}: same title as ${titles.get(t)}`); titles.set(t, f);
  if ((h.match(/<h1/g) ?? []).length !== 1) bad.push(`${f}: needs exactly one h1`);
  const ld = [...h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].flatMap(([, j]) => JSON.parse(j)['@graph']);
  if (!/name="robots" content="noindex"/.test(h) && !ld.some((x) => x['@id']?.endsWith('#webpage'))) bad.push(`${f}: no structured data`);
  const og = h.match(/og:image" content="https:\/\/sidebyphone\.com([^"]+)/)?.[1];
  if (!og || !existsSync(`${dist}${og}`)) bad.push(`${f}: no share image (npm run share-images)`);
  if (!h.trimEnd().endsWith('</html>')) bad.push(`${f}: something comes after </html>`);
  const about = h.match(/name="description" content="(.*?)"/)?.[1] ?? '';
  if (t.replace(/&#?\w+;/g, '.').length > 60 || about.replace(/&#?\w+;/g, '.').length > 160) bad.push(`${f}: title or description too long`);
  const ids = new Set(ld.map((x) => x['@id']));
  for (const [, id] of JSON.stringify(ld).matchAll(/\{"@id":"([^"]+)"\}/g)) if (!ids.has(id)) bad.push(`${f}: structured data points to missing ${id}`);
  if (f.startsWith('phones/') && f !== 'phones/index.html') { const c = ld.find((x) => x['@type'] === 'Product'); const abroad = /class="market (abroad|eu|cn)"/.test(h.slice(h.indexOf('phone-top'), h.indexOf('<h1'))); if (abroad ? !c || c.offers || !h.includes('is not sold in the US') : !c?.offers?.lowPrice || !h.includes('$' + c.offers.lowPrice.toLocaleString('en-US'))) bad.push(`${f}: price in structured data is not on the page`); }
  if (/^(news|guides)\/(?!page\/).+\/index/.test(f)) { const a = ld.find((x) => x['@id']?.endsWith('#article')); if (!a?.datePublished || !a.citation?.length || !h.includes(`datetime="${a.datePublished.slice(0, 10)}"`)) bad.push(`${f}: article without date or sources`); }
  const from = (h.match(/<ul class="src">(.*?)<\/ul>/s)?.[1] ?? '').match(/<a [^>]*>/g) ?? [];
  if (from.length > 5) bad.push(`${f}: more than 5 sources on the page`);
  if (from.some((a) => !/target="_blank"/.test(a))) bad.push(`${f}: a source that does not open in a new tab`);
  for (const [, u] of h.matchAll(/href="(\/[^"#?]*)/g)) { links++; if (!existsSync(`${dist}${u}${u.endsWith('/') ? 'index.html' : ''}`)) bad.push(`${f}: broken link ${u}`); }
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`dist ok: ${pages.length} pages, ${links} internal links`);
