// Kassan är full med raden om Gyllene skum (rapporten u5): node tools/kassaprov.mjs [sprak]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const sprak = process.argv[2] || 'sv';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
pg.on('pageerror', (e) => console.log('FEL', e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.addInitScript(() => localStorage.setItem('carwash.spar', JSON.stringify({
  v: 1, guide: { klar: true, steg: null }, mynt: 2000, tvattade: 80, dag: { n: 4, bilar: 3 }, borta: Date.now() - 3 * 3600e3, sessioner: 5,
  gava: { i: 1, sista: new Date().toISOString().slice(0, 10) }, erbj: { startSedd: true },
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 1 }, skolj: { folk: ['Sigge'], m: 1 }, tork: { folk: ['Kalle'], m: 1 } }, o: { skylt: 1 } } },
})));
await pg.goto(`http://127.0.0.1:${port}/?lang=${sprak}&notch=1`);
await pg.waitForTimeout(2500);
console.log('ruta', await pg.evaluate(() => window.__R.namn));
await pg.screenshot({ path: `shots/kassa-${sprak}.png` });
console.log(`shots/kassa-${sprak}.png`);
process.exit(0);
