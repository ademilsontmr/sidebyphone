import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAN, nameless, natural, nextFix, numbers, plan, shows, tells } from '../scripts/daily.mjs';
import { converts, maker, photoHost } from '../scripts/sources.mjs';

test('each hour has its job, and the last run makes up for one that failed', () => {
  const d = '2027-01-05', x = (kind) => ({ date: d, kind });
  assert.equal(plan([], d, '06').job, 'phone');
  assert.equal(plan([x('phone')], d, '07').job, 'phone');
  assert.equal(plan([x('phone'), x('phone')], d, '07').job, null);
  assert.equal(plan([x('phone'), x('phone'), x('guide'), x('fix')], d, '11').job, 'news');
  assert.equal(plan(PLAN.map(([, k]) => x(k)), d, '11').job, null);
});
test('a metric figure proves only its own field and only the right value', () => {
  assert.ok(converts('width', 2.81, '71.5 mm', 'Dimensions 149.6 x 71.5 x 8 mm'));
  assert.ok(converts('height', 6.58, '167.15 mm', '167.15x76.40x8.44 mm'));
  assert.ok(converts('height', 6.42, '163.03 mm', 'Dimensions 163.03mm x 75.96mm x 8.55mm'));
  assert.ok(converts('weight', 6.2, '177 g', 'Weight: 177 grams'));
  assert.ok(!converts('width', 2.9, '71.5 mm', '149.6 x 71.5 x 8 mm'));
  assert.ok(!converts('width', 2.81, '71.5 mm', '149.6 x 171.5 x 8 mm'));
  assert.ok(!converts('weight', 2.81, '71.5 mm', '149.6 x 71.5 x 8 mm'));
  assert.ok(!converts('height', 6.2, '177 g', 'Weight 177 g'));
  assert.ok(!converts('battery', 5000, '5000 mAh', '5000 mAh'));
});
test('a number needs a quote with that number and that field', () => {
  const p = [{ fields: ['ram', 'storage'], quote: '12GB + 256GB' }, { fields: ['msrp'], quote: 'Connect on your own later. $929.00' }];
  assert.equal(shows(p, 'ram', 12).length, 1); assert.equal(shows(p, 'ram', 8).length, 0); assert.equal(shows(p, 'msrp', 929).length, 1); assert.equal(shows(p, 'msrp', 256).length, 0);
  assert.deepEqual(numbers('$1,399.99 and 6.9-in'), ['1399.99', '6.9']);
});
test('a fact in words needs a quote that says it', () => {
  const p = (k, quote) => [{ fields: [k], quote }];
  assert.ok(tells(p('chip', 'Snapdragon® 8 Elite Gen 5 Mobile Platform'), 'chip', 'Snapdragon 8 Elite Gen 5').length); assert.ok(!tells(p('chip', 'Snapdragon 8 Elite'), 'chip', 'Snapdragon 8 Elite Gen 5').length);
  assert.ok(tells(p('ip', 'Rated IP68 for dust'), 'ip', 'IP68').length); assert.ok(!tells(p('ip', 'Rated IP68'), 'ip', 'IP68/IP69').length);
  assert.ok(tells(p('sim', 'Dual SIM (nano-SIM and eSIM)'), 'sim', 'Nano-SIM + eSIM').length); assert.ok(!tells(p('sim', 'Dual nano-SIM'), 'sim', 'Nano-SIM + eSIM').length);
  assert.ok(!tells(p('sim', 'Dual eSIM (two active eSIMs)'), 'sim', 'Nano-SIM + eSIM').length); assert.ok(tells(p('sim', 'Dual eSIM'), 'sim', 'eSIM only').length); assert.ok(!tells(p('displayType', 'OLED display'), 'displayType', 'AMOLED').length);
  assert.ok(tells(p('usb', 'USB Type-C 3.2'), 'usb', 'USB-C 3.2').length); assert.ok(!tells(p('chip', 'A19 Pro chip'), 'chip', 'Apple A18').length); assert.ok(!tells(p('video', '4K at 30 fps'), 'video', '4K up to 60 fps').length);
  assert.ok(!tells(p('displayType', 'LCD display'), 'displayType', 'OLED').length); assert.ok(!tells(p('os', 'Android 16'), 'os', 'Android 17').length);
});
test('the numbers in the names of phones are not facts, but the rest is', () => {
  const l = [{ make: 'Samsung', model: 'Galaxy S26' }, { make: 'Samsung', model: 'Galaxy S26 Ultra' }, { make: 'Xiaomi', model: '17' }];
  assert.deepEqual(numbers(nameless('The Galaxy S26 Ultra and the Xiaomi 17 cost $1,399.', l)), ['1399']); assert.deepEqual(numbers(nameless('It has 17 hours.', l)), ['17']);
});
test('only sites of the makers are official', () => {
  for (const u of ['https://www.apple.com/uk/x', 'https://store.google.com/gb/x', 'https://us.nothing.tech/x', 'https://global.redmagic.gg/x', 'https://news.samsung.com/us/x', 'https://blog.google/x']) assert.ok(maker(u), u);
  for (const u of ['https://discussions.apple.com/x', 'https://us.community.samsung.com/x', 'https://sites.google.com/x', 'https://support.google.com/pixelphone/thread/1', 'https://apple.example.com/x', 'https://apple.com.example.org/', 'https://www.gsmarena.com/x', 'https://someone.blog/x']) assert.ok(!maker(u), u);
  assert.ok(photoHost('https://images.samsung.com/a.png')); assert.ok(photoHost('https://p1-ofp.static.pub/a.png')); assert.ok(!photoHost('https://example.com/a.png')); assert.ok(!photoHost('https://cdn.shopify.com/s/files/1/0001/0001/0001/files/a.png'));
});
test('two phones for each article in the corrections, and signs of a stiff text', () => {
  const phones = [{ id: 'a', sources: {} }], reads = [{ path: '/news/x/', head: { date: '2026-12-01' } }], f = { kind: 'fix', path: '/phones/a/', date: '2027-01-01' };
  assert.equal(nextFix([], phones, reads), '/phones/a/'); assert.equal(nextFix([f, f], phones, reads), '/news/x/');
  const bad = []; natural('It is one. It is two. It is three.', bad); assert.equal(bad.length, 1);
});
