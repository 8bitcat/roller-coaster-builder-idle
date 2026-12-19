// Skärmbilder av varje ruta: node tools/rutbilder.mjs [sprak]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const sprak = process.argv[2] || 'sv';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
const fel = [];
pg.on('pageerror', (e) => { fel.push(e.message); console.log('FEL', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')); });
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/coaster.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.addInitScript(() => localStorage.setItem('coaster.spar', JSON.stringify({
  v: 1, guide: { klar: true, steg: null }, mynt: 12000, tvattade: 40, dag: { n: 4, bilar: 3 }, bok: { sedan: 3, kombi: 2, taxi: 1 },
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 1 }, skolj: { folk: ['Sigge'], m: 0 }, tork: { folk: ['Kalle'], m: 0 } }, o: { skylt: 1 } } },
})));
await pg.goto(`http://127.0.0.1:${port}/?lang=${sprak}&notch=1`);
await pg.waitForTimeout(2500);
await pg.evaluate(() => window.__stang && window.__stang());
const rutor = [['hall', { id: 'tvatt' }], ['hall', { id: 'tork' }], ['hall', { id: 'puts' }], ['hallar', {}], ['omraden', {}], ['platser', {}], ['butik', {}], ['bok', { sida: 0 }], ['install', {}]];
let n = 0;
for (const [namn, data] of rutor) {
  await pg.evaluate(([a, b]) => { window.__stang(); window.__visa(a, b); }, [namn, data]);
  await pg.waitForTimeout(600);
  const fil = `shots/r-${sprak}-${String(++n).padStart(2, '0')}-${namn}.png`;
  await pg.screenshot({ path: fil });
  console.log(fil);
}
console.log(fel.length ? `${fel.length} fel` : 'inga fel');
process.exit(0);
