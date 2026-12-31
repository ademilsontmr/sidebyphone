// Finds where the phone sits inside a studio photo, so all phones show at the same size.
import sharp from 'sharp';
export async function box(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0', accept: 'image/png,image/jpeg,image/webp' }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`answers ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer()), meta = await sharp(buf).metadata();
  if (meta.width < 400) throw new Error(`only ${meta.width} pixels wide`);
  const { data, info: { width: w, height: h } } = await sharp(buf).resize(600).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const cols = Array(w).fill(0), rows = Array(h).fill(0);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (data[i + 3] > 150 && Math.min(data[i], data[i + 1], data[i + 2]) < 225) { cols[x]++; rows[y]++; } }
  const x0 = cols.findIndex((n) => n > 2), x1 = cols.findLastIndex((n) => n > 2) + 1, y0 = rows.findIndex((n) => n > 4), y1 = rows.findLastIndex((n) => n > 4) + 1;
  const b = [x0 / w, y0 / h, x1 / w, y1 / h, w / h].map((n) => +n.toFixed(3)), shape = ((b[2] - b[0]) * b[4]) / (b[3] - b[1]);
  if (!(shape > 0.3 && shape < 2.4)) throw new Error(`the phone could not be told from the background (shape ${shape.toFixed(2)}). Use a studio photo on white or transparent`);
  if (b[0] <= 0.003 && b[2] >= 0.997 && b[1] <= 0.003 && b[3] >= 0.997 && !meta.hasAlpha) throw new Error('the photo has a scene behind the phone. Use one on white or transparent');
  return { box: b, width: meta.width, height: meta.height, png: await sharp(buf).resize({ width: 800, withoutEnlargement: true }).flatten({ background: '#fff' }).png().toBuffer() };
}
