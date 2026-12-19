// Bilbokens guldsidor (rapporten s5): räknar guldbilar på 4 min, fyller en guldsida och visar alla dekorationer.
// node tools/guldprov.mjs [språk]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
pg.on('pageerror', (e) => console.log('FEL', e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/coaster.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
const lang = process.argv[2] || 'sv';
await pg.addInitScript(() => localStorage.setItem('coaster.spar', JSON.stringify({
  v: 1, guide: { klar: true, steg: null }, mynt: 3000, tvattade: 120, dag: { n: 5, bilar: 3 }, sessioner: 5, bok: { 0: 3, 1: 2, 2: 4 },
  gava: { i: 1, sista: new Date().toISOString().slice(0, 10) }, erbj: { startSedd: true }, guld: { '0:0': 1, '0:1': 1 },
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Ines', 'Omar'], m: 2 }, skolj: { folk: ['Sigge', 'Tove'], m: 1 }, tork: { folk: ['Kalle'], m: 1 } }, o: { skylt: 1, bana: 1 } } },
})));
await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1`);
await pg.waitForTimeout(1500);
const r = await pg.evaluate(async () => {
  const sett = new Set(); let guld = 0, n = 0, sida = null;
  for (let i = 0; i < 240 * 30; i++) {
    while (window.__R.namn) { if (window.__R.namn === 'beloning') sida = window.__R.data.titel; window.__stang(); }
    window.__sim(1 / 30);
    for (const b of window.__F.bilar) if (!sett.has(b.id)) { sett.add(b.id); n++; if (b.guld) guld++; }
  }
  return { bilar: n, guld, guldSparat: window.__S.guld, dekor: window.__S.dekor, sida };
});
console.log(JSON.stringify(r));
// en guldbil på kartan
for (let i = 0; i < 400; i++) { const har = await pg.evaluate(() => { window.__sim(0.2); while (window.__R.namn) window.__stang(); const b = window.__F.bilar.find((x) => x.guld && x.fas !== 'ut'); if (b) window.__K.mal = Math.max(0, b.y - 120); return !!b; }); if (har) { await pg.waitForTimeout(700); break; } }
await pg.screenshot({ path: `shots/guld-bil.png` });
// alla dekorationer och boken
await pg.evaluate(() => { for (const k of ['blommor', 'flagga', 'fontan', 'staty', 'guldbil']) window.__S.dekor[k] = 1; window.__K.mal = 0; while (window.__R.namn) window.__stang(); });
await pg.waitForTimeout(1200);
await pg.screenshot({ path: `shots/guld-dekor.png` });
await pg.evaluate(() => window.__visa('bok', { sida: 3 }));
await pg.waitForTimeout(400);
await pg.screenshot({ path: `shots/guld-bok-${lang}.png` });
await pg.evaluate(() => { window.__stang(); window.__visa('bok', { sida: 5 }); });
await pg.waitForTimeout(400);
await pg.screenshot({ path: `shots/guld-bok-last-${lang}.png` });
process.exit(0);
