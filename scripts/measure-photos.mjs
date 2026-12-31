// Measures the photo of every phone again (scripts/photo-box.mjs). Run by hand after changing photos in phones.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { box } from './photo-box.mjs';
const file = new URL('../src/data/phones.json', import.meta.url), phones = JSON.parse(readFileSync(file));
for (const c of phones) { if (!c.photo) { c.photoBox = null; continue; } try { c.photoBox = (await box(c.photo)).box; console.log(c.id, c.photoBox.join(' ')); } catch (e) { console.log('KEPT AS IT WAS', c.id, e.message); } }
writeFileSync(file, JSON.stringify(phones, null, 1));
