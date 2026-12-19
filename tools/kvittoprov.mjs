// Beloppet och stjärnorna vid kassan (rapporten m3/a4): node tools/kvittoprov.mjs → shots/kvitto-N.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
pg.on('pageerror', (e) => console.log('FEL', e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/coaster.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.addInitScript(() => localStorage.setItem('coaster.spar', JSON.stringify({
  v: 1, guide: { klar: true, steg: null }, mynt: 2000, tvattade: 80, dag: { n: 4, bilar: 3 }, sessioner: 5, bok: Object.fromEntries([...Array(40).keys()].map((m) => [m, 1])),
  gava: { i: 1, sista: new Date().toISOString().slice(0, 10) }, erbj: { startSedd: true },
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Bengt', 'Sigge'], m: 2 }, skolj: { folk: ['Sigge'], m: 2 } }, o: { skylt: 1 } } },
})));
await pg.goto(`http://127.0.0.1:${port}/?lang=sv&notch=1`);
await pg.waitForTimeout(1500);
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
let n = 0;
for (let i = 0; i < 200 && n < 4; i++) {
  await pg.evaluate(() => { while (window.__R.namn) window.__stang(); window.__K.mal = window.__FL.kassa - 60; window.__sim(0.3); });
  const k = await pg.evaluate(() => window.__G.kvitto && (performance.now() - window.__G.kvitto.t));
  if (k != null && k < 100) { await pg.waitForTimeout(500); await pg.screenshot({ path: `shots/kvitto-${++n}.png`, clip: { x: 0, y: 300, width: 390, height: 500 } }); await pg.waitForTimeout(1500); }
  else await pg.waitForTimeout(150);
}
console.log('bilder', n);
process.exit(0);
