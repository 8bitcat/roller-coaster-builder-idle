// Bilarna svänger (rapporten a1): ark med bilarna åt höger, snett och ner, och räkning av svängarna. node tools/svangprov.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
pg.on('pageerror', (e) => console.log('FEL', e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/coaster.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.addInitScript(() => localStorage.setItem('coaster.spar', JSON.stringify({
  v: 1, guide: { klar: true, steg: null }, mynt: 2000, tvattade: 80, dag: { n: 4, bilar: 3 }, sessioner: 5, bok: Object.fromEntries([...Array(40).keys()].map((m) => [m, 1])),
  gava: { i: 1, sista: new Date().toISOString().slice(0, 10) }, erbj: { startSedd: true },
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 2 } }, o: { skylt: 3 } } },
})));
await pg.goto(`http://127.0.0.1:${port}/?lang=sv`);
await pg.waitForTimeout(1500);
// arket: åt höger, snett och ner för var femte modell, förstorat 4 gånger utan utjämning
await pg.evaluate(async () => {
  const { bilOvan } = await import('/js/bilar.js');
  const c = document.createElement('canvas'); c.width = 1400; c.height = 700; c.style = 'position:fixed;left:0;top:0;z-index:99;background:#7ab55c';
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#7ab55c'; g.fillRect(0, 0, 1400, 700);
  [0, 3, 6, 9, 12, 14].forEach((m, i) => ['hoger', 'diag', 'ner'].forEach((r, j) => { const s = bilOvan(m, r); g.drawImage(s.c, 20 + j * 220 + (i % 2) * 700, 20 + (i >> 1) * 220, s.w * 4, s.h * 4); }));
  document.body.appendChild(c);
});
await pg.setViewportSize({ width: 1400, height: 700 });
await pg.screenshot({ path: 'shots/svang-ark.png', clip: { x: 0, y: 0, width: 1400, height: 700 } });
await pg.setViewportSize({ width: 390, height: 844 });
let diag = 0;
for (let i = 0; i < 1500; i++) diag += await pg.evaluate(() => { while (window.__R.namn) window.__stang(); window.__sim(1 / 30); return window.__F.bilar.filter((b) => b.rikt === 'diag').length ? 1 : 0; });
const stilla = await pg.evaluate(() => window.__F.bilar.filter((b) => b.rikt === 'diag' && !b.vag.length).length);
console.log('shots/svang-ark.png · bildrutor med sned bil', diag, '· sneda bilar som står still', stilla);
process.exit(0);
