// Bana 2 (rapporten p1): hur många bilar varje bana tvättar på 3 minuter. node tools/banprov.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
pg.on('pageerror', (e) => console.log('FEL', e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.addInitScript(() => localStorage.setItem('carwash.spar', JSON.stringify({
  v: 1, guide: { klar: true, steg: null }, mynt: 2000, tvattade: 80, dag: { n: 6, bilar: 0 }, sessioner: 5, bok: Object.fromEntries([...Array(40).keys()].map((m) => [m, 1])),
  gava: { i: 1, sista: new Date().toISOString().slice(0, 10) }, erbj: { startSedd: true }, plats: 0, platser: [0],
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 2 }, skolj: { folk: ['Sigge'], m: 2 }, tork: { folk: ['Kalle'], m: 1 } }, o: { skylt: 3, kafe: 2, bana: 1 } } },
})));
await pg.goto(`http://127.0.0.1:${port}/?lang=sv`);
await pg.waitForTimeout(1500);
const r = await pg.evaluate(() => {
  const per = [0, 0], tom2 = { n: 0, av: 0 };
  const F = window.__F;
  for (let i = 0; i < 180 * 30; i++) {
    while (window.__R.namn) window.__stang();
    const fore = new Set(F.bilar.filter((b) => b.fas === 'ut').map((b) => b.id));
    window.__sim(1 / 30);
    for (const b of F.bilar) if (b.fas === 'ut' && !fore.has(b.id)) per[b.bana]++;
    if (F.banor[1]) { tom2.av++; if (F.banor[1].st.every((s) => !s.bil) && F.banor[0].st[0].bil) tom2.n++; }
  }
  return { banor: F.banor.length, per, tom2: Math.round(100 * tom2.n / Math.max(1, tom2.av)) + ' %' };
});
console.log(JSON.stringify(r));
process.exit(0);
