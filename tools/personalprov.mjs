// Personal med egenskaper (rapporten s4): kör 4 min, räknar nivåer och bonusar, och tar bilder på hallrutan och personalkortet.
// node tools/personalprov.mjs [språk]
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
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Ines', 'Omar'], m: 1, xp: [70, 15, 0] }, skolj: { folk: ['Sigge', 'Tove'], m: 1, xp: [200, 5] }, tork: { folk: ['Kalle'], m: 0, xp: [330] } }, o: { skylt: 1 } } },
})));
await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1`);
await pg.waitForTimeout(1500);
const r = await pg.evaluate(async () => {
  const l = await import('/js/lager.js');
  while (window.__R.namn) window.__stang();
  const fore = { glad: l.bonus('glad'), noggrann: l.bonus('noggrann'), snabbSkolj: l.bonus('snabb', 'skolj') };
  let upp = 0; const orig = console.log;
  for (let i = 0; i < 240 * 30; i++) { while (window.__R.namn) window.__stang(); window.__sim(1 / 30); }
  const xp = Object.fromEntries(l.hallar().map((id) => [id, l.folk(id).map((n, i) => `${n}:${l.egenskap(n)}:${l.xpAv(id, i)}:N${l.niva(l.xpAv(id, i))}`)]));
  return { fore, efter: { glad: l.bonus('glad'), noggrann: l.bonus('noggrann') }, xp };
});
console.log(JSON.stringify(r, null, 1));
await pg.evaluate(() => window.__visa('hall', { id: 'tvatt' }));
await pg.waitForTimeout(400);
await pg.screenshot({ path: `shots/personal-hall-${lang}.png` });
const k = await pg.evaluate(() => { const z = window.__zon('pers_1'); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; });
if (k) await pg.mouse.click(k[0], k[1]);
await pg.waitForTimeout(500);
await pg.screenshot({ path: `shots/personal-kort-${lang}.png` });
process.exit(0);
