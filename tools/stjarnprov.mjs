// Stjärnpersonal (rapporten p7): köp i butiken (testläge), fart före och efter, bilder på kartan, hallrutan, personalkortet och butiken.
// node tools/stjarnprov.mjs [språk]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
pg.on('pageerror', (e) => console.log('FEL', e.message));
await pg.route('**/*8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
const lang = process.argv[2] || 'sv';
await pg.addInitScript(() => localStorage.setItem('carwash.spar', JSON.stringify({
  v: 1, guide: { klar: true, steg: null }, mynt: 3000, tvattade: 120, dag: { n: 5, bilar: 3 }, sessioner: 5,
  gava: { i: 1, sista: new Date().toISOString().slice(0, 10) }, erbj: { startSedd: true },
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Ines', 'Omar'], m: 1 }, skolj: { folk: ['Sigge'], m: 1 }, tork: { folk: ['Kalle'], m: 0 } }, o: {} } },
})));
await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1&testkop=1`);
await pg.waitForTimeout(1500);
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); window.__visa('butik', { fran: 'knapp' }); });
await pg.waitForTimeout(500);
await pg.screenshot({ path: `shots/stjarna-butik-${lang}.png` });
const r = await pg.evaluate(async () => {
  const l = await import('/js/lager.js'), b = await import('/js/shop.js');
  const fore = ['tvatt', 'skolj', 'tork'].map((id) => +l.hallSek(id).toFixed(2));
  const svar = await b.buy('personalpaket');
  const efter = ['tvatt', 'skolj', 'tork'].map((id) => +l.hallSek(id).toFixed(2));
  return { svar, fore, efter, ager: l.ager('personalpaket'), stj: ['tvatt', 'skolj', 'tork'].map(l.stjarnFolk) };
});
console.log(JSON.stringify(r));
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
for (let i = 0; i < 40; i++) await pg.evaluate(() => { window.__sim(0.5); while (window.__R.namn) window.__stang(); });
await pg.evaluate(async () => { const f = await import('/js/fabrik.js'), k = await import('/js/karta.js'); k.visaRad(f.L.rader[0].y + 60); });
await pg.waitForTimeout(1500);
await pg.screenshot({ path: `shots/stjarna-karta.png` });
await pg.evaluate(() => window.__visa('hall', { id: 'skolj' }));
await pg.waitForTimeout(400);
await pg.screenshot({ path: `shots/stjarna-hall-${lang}.png` });
await pg.evaluate(() => { window.__stang(); window.__visa('personal', {}); });
await pg.waitForTimeout(400);
await pg.screenshot({ path: `shots/stjarna-kort-${lang}.png` });
process.exit(0);
