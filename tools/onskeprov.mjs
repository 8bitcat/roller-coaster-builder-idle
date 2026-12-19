// Kundönskemål (rapporten s1): räknar önskemål och uppfyllda, och tar en bild på en bubbla. node tools/onskeprov.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
pg.on('pageerror', (e) => console.log('FEL', e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.addInitScript(() => localStorage.setItem('carwash.spar', JSON.stringify({
  v: 1, guide: { klar: true, steg: null }, mynt: 2000, tvattade: 80, dag: { n: 4, bilar: 3 }, sessioner: 5, bok: Object.fromEntries([...Array(40).keys()].map((m) => [m, 1])),
  gava: { i: 1, sista: new Date().toISOString().slice(0, 10) }, erbj: { startSedd: true },
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Bengt', 'Sigge'], m: 2 }, skolj: { folk: ['Sigge'], m: 2 } }, o: { skylt: 1 } } },
})));
await pg.goto(`http://127.0.0.1:${port}/?lang=sv&notch=1`);
await pg.waitForTimeout(1500);
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
const r = await pg.evaluate(async () => {
  const f = await import('/js/fabrik.js');
  let sedda = new Set(), ok = 0, betalt = 0;
  for (let i = 0; i < 240 * 30; i++) {
    while (window.__R.namn) window.__stang();
    window.__sim(1 / 30);
    for (const b of f.F.bilar) {
      if (b.onskan) sedda.add(b.id);
      const st = b.bana >= 0 && f.F.banor[b.bana] && f.F.banor[b.bana].st[b.st];
      if (b.onskan && !b.onskOk && b.fas === 'jobb' && st && st.hall === b.onskan) { f.hjalp(b); if (b.onskOk) ok++; }
    }
  }
  return { onskemal: sedda.size, uppfyllda: ok, bilar: window.__S.tvattade };
});
console.log(JSON.stringify(r));
await pg.evaluate(() => { window.__K.mal = 40; });
for (let i = 0; i < 300; i++) { const har = await pg.evaluate(() => { window.__sim(0.2); const b = window.__F.bilar.find((x) => x.onskan && x.fas !== 'ut'); if (b) window.__K.mal = Math.max(0, b.y - 120); return !!b; }); if (har) { await pg.waitForTimeout(600); break; } }
await pg.screenshot({ path: 'shots/onskan.png' });
process.exit(0);
