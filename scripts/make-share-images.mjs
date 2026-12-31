// Draws the 1200x630 image shown when a page is shared. Run by hand after adding a phone or a comparison: npm run share-images
// To draw only some, give their names: npm run share-images -- apple-iphone-17, or news or guides for all of them
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { promisify } from 'node:util';
import sharp from 'sharp';
const root = new URL('..', import.meta.url).pathname, out = `${root}public/share`, tmp = mkdtempSync(`${tmpdir()}/share-`);
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const phones = JSON.parse(readFileSync(`${root}src/data/phones.json`)), pairs = JSON.parse(readFileSync(`${root}src/data/pairs.json`)), by = Object.fromEntries(phones.map((c) => [c.id, c]));
const font = readFileSync(`${root}node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2`).toString('base64'), logo = readFileSync(`${root}public/favicon.svg`, 'utf8');
// The phone cut out of its photo by photoBox, on white. Kept in node_modules/.cache, so a phone in ten comparisons is downloaded once.
const cache = `${root}node_modules/.cache/share-photos`, wait = {}; mkdirSync(cache, { recursive: true });
const load = async (c) => {
  if (!c.photo || !c.photoBox) return '';
  const file = `${cache}/${createHash('sha1').update(c.photo + c.photoBox).digest('hex')}.jpg`;
  if (!existsSync(file)) try {
    const r = await fetch(c.photo, { headers: { 'user-agent': 'Mozilla/5.0', accept: 'image/png,image/jpeg,image/webp' }, signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error(`answers ${r.status}`);
    const img = await sharp(Buffer.from(await r.arrayBuffer())).flatten({ background: '#fff' }).toBuffer({ resolveWithObject: true }), { width: w, height: h } = img.info, [x0, y0, x1, y1] = c.photoBox;
    const left = Math.max(0, Math.floor((x0 - .012) * w)), top = Math.max(0, Math.floor((y0 - .012) * h));
    writeFileSync(file, await sharp(img.data).extract({ left, top, width: Math.min(w - left, Math.ceil((x1 - x0 + .024) * w)), height: Math.min(h - top, Math.ceil((y1 - y0 + .024) * h)) }).resize({ width: 1100, height: 600, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 90 }).toBuffer());
  } catch (e) { console.log('NO PHOTO, only the name', c.id, e.message); return ''; }
  return `<img src="data:image/jpeg;base64,${readFileSync(file).toString('base64')}">`;
};
const photo = (c) => (wait[c.id] ??= load(c));
const big = async (c) => `<div>${await photo(c)}<p><small>${c.make}</small><b${c.model.length > 13 ? ' class="long"' : c.model.split(' ').some((w) => w.length > 8) ? ' class="word"' : ''}>${c.model}</b></p></div>`;
const reads = ['news', 'guides'].flatMap((k) => readdirSync(`${root}src/content/${k}`).filter((f) => f.endsWith('.md')).map((f) => [`${k}-${f.slice(0, -3)}`, `<h2>${readFileSync(`${root}src/content/${k}/${f}`, 'utf8').match(/^title: "?(.*?)"?$/m)[1]}</h2>`, k === 'news' ? 'Phone news' : 'Phone guide']));
const only = process.argv.slice(2);
const jobs = [...reads, ['default', '<h1>Compare phones<br><i>side by side</i></h1>', 'Price, screen, battery and cameras'], ...pairs.map((p) => [`${p.a}-vs-${p.b}`, async () => `<div class="duo">${await big(by[p.a])}<em>VS</em>${await big(by[p.b])}</div>`, 'Price, screen, battery and cameras side by side']), ...phones.map((c) => [c.id, async () => `<div class="one">${await big(c)}</div>`, 'Price, specs and rivals'])].filter(([id]) => !only.length || only.some((o) => id === o || (/^(news|guides)$/.test(o) && id.startsWith(`${o}-`))));
const page = (body, line) => `<!doctype html><meta charset="utf-8"><style>@font-face{font-family:M;font-weight:100 900;src:url(data:font/woff2;base64,${font})}*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;font-family:M;color:#0b2d5b;background:linear-gradient(#dfe8f7,#fff);padding:40px 56px 36px;display:flex;flex-direction:column;justify-content:space-between;border-top:14px solid;border-image:linear-gradient(90deg,#0b2d5b 50%,#1f5fbf 50%) 14}header{display:flex;align-items:center;gap:20px;font-size:42px;font-weight:750;letter-spacing:-.03em}header svg{width:76px}h1{font-size:98px;line-height:1.05;letter-spacing:-.04em;font-weight:750}h2{font-size:82px;line-height:1.08;letter-spacing:-.035em;font-weight:750;text-wrap:balance}h1 i{font-style:normal;color:#1f5fbf}.duo{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;position:relative}.duo div,.one div{background:#fff;border-radius:26px;padding:24px 24px;text-align:center;box-shadow:0 14px 40px -18px #0b2d5b55}.duo img{display:block;width:100%;height:240px;object-fit:contain;margin-bottom:12px;padding:0 26px}.duo em{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%)}small{display:block;font-size:28px;font-weight:600;color:#4a5667}b{display:block;font-size:46px;line-height:1.1;font-weight:750;letter-spacing:-.03em}b.long{font-size:36px;line-height:1.28}.one div{display:flex;align-items:center;gap:36px;text-align:left;padding:28px 44px;min-height:200px}.one p{flex:1;min-width:0}.one img{order:2;width:480px;height:330px;object-fit:contain}.one small{font-size:38px}.one b{font-size:68px;line-height:1.04}.one b.word{font-size:54px}.one b.long{font-size:52px;line-height:1.08}em{font-style:normal;font-weight:750;font-size:30px;color:#fff;background:#0b2d5b;border-radius:50%;width:84px;height:84px;display:grid;place-items:center}footer{font-size:32px;font-weight:600;color:#4a5667;display:flex;justify-content:space-between}header b{color:#1f5fbf;font:inherit;letter-spacing:inherit;margin-left:-20px;display:inline}footer span{color:#1f5fbf}</style><header>${logo}SideBy<b>Phone</b></header>${body}<footer>${line}<span>sidebyphone.com</span></footer>`;
mkdirSync(out, { recursive: true });
let n = 0;
await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map(async (w) => { while (n < jobs.length) {
  const [id, body, line] = jobs[n++]; writeFileSync(`${tmp}/${id}.html`, page(typeof body === 'string' ? body : await body(), line));
  await promisify(execFile)(chrome, ['--headless=new', '--hide-scrollbars', `--user-data-dir=${tmp}/w${w}`, '--window-size=1200,630', `--screenshot=${tmp}/${id}.png`, `file://${tmp}/${id}.html`]);
  await sharp(`${tmp}/${id}.png`).png({ palette: true, colours: 128 }).toFile(`${out}/${id}.png`);
} }));
console.log(`${jobs.length} images`);
