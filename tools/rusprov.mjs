// Rusning (rapporten s8): tryck på kassan, räkna nya kunder på 60 s med och utan rusning, och ta bilder. node tools/rusprov.mjs [språk]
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
  v: 1, guide: { klar: true, steg: null }, mynt: 3000, tvattade: 120, dag: { n: 5, bilar: 3 }, sessioner: 5,
  gava: { i: 1, sista: new Date().toISOString().slice(0, 10) }, erbj: { startSedd: true },
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Ines', 'Omar'], m: 2 }, skolj: { folk: ['Sigge'], m: 1 } }, o: { bana: 1 } } },
})));
await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1`);
await pg.waitForTimeout(1500);
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
// kameran till kassan, sedan ett riktigt tryck på kiosken
await pg.evaluate(async () => { const f = await import('/js/fabrik.js'), k = await import('/js/karta.js'); k.visaRad(f.L.kassa + 10); });
await pg.waitForTimeout(1200);
await pg.screenshot({ path: `shots/rus-redo-${lang}.png` });
const tryck = async (id) => {
  const p = await pg.evaluate((id) => { const z = window.__zon(id); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; }, id);
  if (p) { await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(400); } else console.log('saknas', id);
};
await tryck('rusning');
await pg.waitForTimeout(800);
await pg.screenshot({ path: `shots/rus-pagar-${lang}.png` });
const r = await pg.evaluate(async () => {
  const l = await import('/js/lager.js');
  const rakna = () => { const sett = new Set(window.__F.bilar.map((b) => b.id)); let n = 0; for (let i = 0; i < 60 * 30; i++) { while (window.__R.namn) window.__stang(); window.__sim(1 / 30); for (const b of window.__F.bilar) if (!sett.has(b.id)) { sett.add(b.id); n++; } } return n; };
  const med = { aktiv: l.rusningKvar() > 0, nya: rakna() };
  window.__S.rusning = Date.now() - 2 * 3600e3;          // rusningen slut
  const utan = { aktiv: l.rusningKvar() > 0, nya: rakna() };
  window.__S.rusning = Date.now() - 120e3;                // nyss slut: pausen räknar
  return { med, utan, om: Math.round(l.rusningOm() / 60) };
});
console.log(JSON.stringify(r));
await tryck('rusning');
await pg.waitForTimeout(300);
await pg.screenshot({ path: `shots/rus-paus-${lang}.png` });
process.exit(0);
