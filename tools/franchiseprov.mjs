// Franchise (rapporten s6): Platser → Läs mer → Sälj kedjan två gånger → omladdning → belöning och nystart. node tools/franchiseprov.mjs [språk]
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
const fore = {
  v: 1, guide: { klar: true, steg: null }, mynt: 420000, intakt: 1500000, tvattade: 3000, dag: { n: 30, bilar: 3 }, sessioner: 40, plats: 4, platser: [0, 1, 2, 3, 4], stj: [60, 160, 340, 640, 100],
  bok: { 0: 3, 1: 2, 2: 4 }, sidor: { 0: 1 }, borste: true, dekor: { blommor: 1 }, guld: { '0:0': 1 }, kop: { own: { extragata: 1 }, tx: [] },
  gava: { i: 1, sista: new Date().toISOString().slice(0, 10) }, erbj: { startSedd: true },
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Ines', 'Omar'], m: 3 } }, o: {} }, 4: { h: { tvatt: { folk: ['Lisa'], m: 1 } }, o: {} } },
};
await pg.addInitScript((f) => { if (!sessionStorage.getItem('satt')) { localStorage.setItem('coaster.spar', JSON.stringify(f)); sessionStorage.setItem('satt', '1'); } }, fore);
await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1`);
await pg.waitForTimeout(1500);
const tryck = async (id) => {
  const p = await pg.evaluate((id) => { const z = window.__zon(id); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; }, id);
  if (p) { await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(350); } else console.log('saknas', id);
  return !!p;
};
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); window.__visa('platser'); });
await pg.waitForTimeout(300);
await pg.evaluate(() => { window.__R.data.sy = 9999; });
await pg.waitForTimeout(300);
await pg.screenshot({ path: `shots/franchise-platser-${lang}.png` });
await tryck('franchise');
await pg.screenshot({ path: `shots/franchise-ruta-${lang}.png` });
await tryck('salj');
await pg.screenshot({ path: `shots/franchise-igen-${lang}.png` });
await Promise.all([pg.waitForNavigation({ timeout: 10000 }).catch(() => console.log('ingen omladdning')), tryck('salj')]);
await pg.waitForTimeout(1800);
const efter = await pg.evaluate(() => ({ namn: window.__R.namn, mynt: window.__S.mynt, plats: window.__S.plats, platser: window.__S.platser, fab: Object.keys(window.__S.fab), franchise: window.__S.franchise, dag: window.__S.dag, bok: Object.keys(window.__S.bok).length, kop: window.__S.kop.own, dekor: window.__S.dekor, borste: window.__S.borste }));
console.log(JSON.stringify(efter));
await pg.screenshot({ path: `shots/franchise-efter-${lang}.png` });
const pris = await pg.evaluate(async () => { const l = await import('/js/lager.js'); return { faktor: l.myntFaktor(), pris: Math.round(l.bilPris(0)) }; });
console.log(JSON.stringify(pris));
process.exit(0);
