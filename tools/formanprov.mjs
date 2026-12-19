// Förmännen (rapporten s3): köper förman, kör 4 min och räknar köpen, provar borta-tvätten och tar bilder. node tools/formanprov.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
pg.on('pageerror', (e) => console.log('FEL', e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
const lang = process.argv[2] || 'sv';
await pg.addInitScript(() => localStorage.setItem('carwash.spar', JSON.stringify({
  v: 1, guide: { klar: true, steg: null }, mynt: 30000, tvattade: 120, dag: { n: 5, bilar: 3 }, sessioner: 5,
  gava: { i: 1, sista: new Date().toISOString().slice(0, 10) }, erbj: { startSedd: true },
  fab: { 0: { h: { tvatt: { folk: ['Majken'], m: 0 }, skolj: { folk: ['Sigge'], m: 1 }, tork: { folk: ['Kalle'], m: 0 } }, o: { skylt: 1 } } },
})));
await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1`);
await pg.waitForTimeout(1500);
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
// hallrutan före köpet
await pg.evaluate(() => window.__visa('hall', { id: 'tvatt' }));
await pg.waitForTimeout(400);
await pg.screenshot({ path: `shots/forman-fore-${lang}.png` });
const k = await pg.evaluate(() => { const z = window.__zon('forman'); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; });
console.log('knapp', k);
if (k) await pg.mouse.click(k[0], k[1]);
await pg.waitForTimeout(500);
await pg.screenshot({ path: `shots/forman-efter-${lang}.png` });
const r = await pg.evaluate(async () => {
  const l = await import('/js/lager.js');
  while (window.__R.namn) window.__stang();
  const fore = { folk: l.folk('tvatt').length, m: l.maskin('tvatt'), mynt: window.__S.mynt };
  return { forman: l.forman('tvatt'), fore, bortaF: l.bortaF() };
});
console.log(JSON.stringify(r));
// 4 minuter spel i realtid går inte, så kör förmannens köp-slinga för hand 50 gånger med lite simulering emellan
const r2 = await pg.evaluate(async () => {
  const l = await import('/js/lager.js'); let kop = [];
  for (let i = 0; i < 48; i++) { window.__sim(5); while (window.__R.namn) window.__stang(); const k = l.formanKop(); if (k) kop.push(k.typ + ':' + k.kost); }
  return { kop, folk: l.folk('tvatt').length, m: l.maskin('tvatt'), mynt: Math.round(window.__S.mynt) };
});
console.log(JSON.stringify(r2));
await pg.evaluate(() => { window.__K.mal = 70; });
await pg.waitForTimeout(1200);
await pg.screenshot({ path: `shots/forman-karta.png` });
process.exit(0);
