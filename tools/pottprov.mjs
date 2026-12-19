// Veckopotten (rapporten s7): servern svarar att spelaren kom tvåa förra veckan → pokal, belöning och topplistan. node tools/pottprov.mjs [språk]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
pg.on('pageerror', (e) => console.log('FEL', e.message));
const anrop = [];
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/carwash.8bitcat.io/**', (r) => {
  const u = new URL(r.request().url()); anrop.push(u.pathname + u.search.replace(/id=[^&]+/, 'id=…'));
  const j = (o) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(o) });
  if (u.pathname === '/pott') return j({ ok: true, vecka: u.searchParams.get('vecka'), slut: true, topp: [{ plats: 1, namn: 'Bubbly Otter', lager: 210 }, { plats: 2, namn: 'Du', lager: 140, jag: true }, { plats: 3, namn: 'Shiny Fox', lager: 95 }], min: { plats: 2, lager: 140 } });
  if (u.pathname === '/topp') return j({ ok: true, vecka: '2026-12-14', topp: [{ plats: 1, namn: 'Shiny Fox', lager: 88 }, { plats: 2, namn: 'Tinker', lager: 40, jag: true }, { plats: 3, namn: 'Soapy Bear', lager: 12 }], min: { plats: 2, lager: 40 }, antal: 3 });
  return j({ ok: true, kod: '123456', vanner: [] });
});
const lang = process.argv[2] || 'sv';
await pg.addInitScript(() => localStorage.setItem('carwash.spar', JSON.stringify({
  v: 1, guide: { klar: true, steg: null }, mynt: 3000, tvattade: 120, dag: { n: 5, bilar: 3 }, sessioner: 5,
  gava: { i: 1, sista: new Date().toISOString().slice(0, 10) }, erbj: { startSedd: true }, dekor: { fontan: 1, flagga: 1 },
  fab: { 0: { h: { tvatt: { folk: ['Majken'], m: 1 } }, o: {} } },
})));
await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1`);
await pg.waitForTimeout(5500);
const r = await pg.evaluate(() => ({ namn: window.__R.namn, titel: window.__R.data && window.__R.data.titel, pokaler: window.__S.pokaler, koll: window.__S.pottKoll }));
console.log(JSON.stringify(r));
await pg.screenshot({ path: `shots/pott-beloning-${lang}.png` });
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); window.__K.mal = 0; });
await pg.waitForTimeout(1500);
await pg.screenshot({ path: `shots/pott-karta.png` });
await pg.evaluate(() => window.__visa('topp'));
await pg.waitForTimeout(1200);
await pg.screenshot({ path: `shots/pott-topp-${lang}.png` });
// en gång till: samma vecka ska inte ge en pokal till
await pg.reload(); await pg.waitForTimeout(5500);
console.log(JSON.stringify(await pg.evaluate(() => ({ pokaler: window.__S.pokaler.length, namn: window.__R.namn }))));
console.log(anrop.filter((a) => a.startsWith('/pott')).join(' | '));
process.exit(0);
