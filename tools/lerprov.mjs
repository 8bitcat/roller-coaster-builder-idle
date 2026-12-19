// Lerdagen (rapporten s2): hittar veckans lerdag, kör 3 min vanlig dag och 3 min lerdag och jämför. node tools/lerprov.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
async function kor(lerig) {
  const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  pg.on('pageerror', (e) => console.log('FEL', e.message));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  // hitta en dag den här veckan som är (eller inte är) lerdag, och ställ klockan dit
  await pg.goto(`http://127.0.0.1:${port}/?lang=sv&notch=1`);
  const dag = await pg.evaluate(async (lerig) => {
    const l = await import('/js/lager.js'), n = new Date(); n.setHours(12, 0, 0, 0);
    const mon = new Date(n); mon.setDate(n.getDate() - ((n.getDay() + 6) % 7));
    for (let k = 0; k < 7; k++) { const d = new Date(mon); d.setDate(mon.getDate() + k); if (l.lerdag(d.getTime()) === lerig) return d.getTime(); }
  }, lerig);
  await pg.clock.install({ time: dag });
  await pg.addInitScript(() => localStorage.setItem('carwash.spar', JSON.stringify({
    v: 1, guide: { klar: true, steg: null }, mynt: 2000, tvattade: 80, dag: { n: 4, bilar: 3 }, sessioner: 5,
    gava: { i: 1, sista: new Date().toISOString().slice(0, 10) }, erbj: { startSedd: true },
    fab: { 0: { h: { tvatt: { folk: ['Majken', 'Bengt', 'Sigge'], m: 2 }, skolj: { folk: ['Sigge'], m: 2 } }, o: { skylt: 1 } } },
  })));
  await pg.reload();
  await pg.clock.runFor(1500);
  await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
  const r = await pg.evaluate(async () => {
    const l = await import('/js/lager.js'), m0 = window.__S.mynt, b0 = window.__S.tvattade;
    let lera = 0, n = 0; const sedda = new Set();
    for (let i = 0; i < 180 * 30; i++) {
      while (window.__R.namn) window.__stang();
      window.__sim(1 / 30);
      for (const b of window.__F.bilar) if (!sedda.has(b.id)) { sedda.add(b.id); lera += b.lera; n++; }
    }
    return { lerdag: l.lerdagNu(), bilar: window.__S.tvattade - b0, mynt: Math.round(window.__S.mynt - m0), lera: +(lera / n).toFixed(2), sett: window.__S.sett.lerdag || null };
  });
  console.log(JSON.stringify(r));
  if (lerig) { await pg.clock.runFor(800); await pg.screenshot({ path: 'shots/lerdag.png' }); }
  await pg.close();
}
await kor(false); await kor(true);
process.exit(0);
