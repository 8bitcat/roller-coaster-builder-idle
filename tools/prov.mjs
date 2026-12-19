// Röktest och skärmbilder med Playwright: node tools/prov.mjs [sv|en] [bredd höjd dpr]
// Spelar som en ny spelare genom guiden (glasstånd, tjäna till Tekopparna, bygga dem, uppgradera karusellen, Uppdrag),
// låter parken gå en stund, öppnar alla rutor och tar en skärmbild av varje. Avslutar med fel om konsolen visar fel.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const lang = process.argv[2] || 'sv', W = +(process.argv[3] || 390), H = +(process.argv[4] || 844), D = +(process.argv[5] || 2);
const srv = await startServer(0), PORT = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: D, hasTouch: true });
const errs = [];
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/coaster.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[{"kod":"222333","namn":"Loopy Rider 42","rang":2,"streak":4,"idag":null,"inne":true}],"topp":[{"plats":1,"namn":"Loopy Rider 42","lager":37,"poang":80}],"antal":1}' }));
fs.mkdirSync('shots', { recursive: true });
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1&testkop=1`);
await pg.waitForFunction(() => window.__G && window.__zon, null, { timeout: 60000 });
const n = { i: 0 };
const shot = async (name) => { await pg.waitForTimeout(350); await pg.screenshot({ path: `shots/${lang}-${String(++n.i).padStart(2, '0')}-${name}.png` }); };
const ev = (f, a) => pg.evaluate(f, a);
async function tryck(id, vanta = 300) {
  for (let f = 0; f < 60; f++) {
    const p = await ev((id) => { const z = window.__zon(id); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; }, id);
    if (p) { await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(vanta); return true; }
    await pg.waitForTimeout(100);
  }
  throw new Error('hittar inte ' + id + ' (guide ' + await ev(() => window.__guide()) + ')');
}
const guide = () => ev(() => window.__guide());
const logg = async (s) => console.log(s, '| guide', await guide(), '| mynt', await ev(() => Math.round(window.__S.mynt)), '| fel', errs.length);
try {
  await shot('start');
  await tryck('tomt_1'); await shot('bygg');
  await tryck('bygg_glass', 600); await shot('glass');
  await logg('efter glass');
  // låt parken gå tills det finns mynt till Tekopparna
  for (let k = 0; k < 120 && (await guide()) === 'tjana'; k++) await pg.waitForTimeout(500);
  await shot('tjana');
  await logg('efter tjäna');
  await tryck('tomt_2'); await tryck('bygg_tekopp', 600);
  await tryck('tomt_0'); await shot('karusell');
  await tryck('uppgr', 500);
  await tryck('stang', 400);
  await logg('efter uppgr');
  await tryck('nav_uppdrag', 400); await shot('uppdrag');
  await tryck('guide_nasta', 400);
  await pg.waitForTimeout(500); await shot('guide-klar');
  for (let k = 0; k < 6 && (await ev(() => !!window.__R.namn)); k++) { await ev(() => window.__stang()); await pg.waitForTimeout(250); }
  await logg('guiden klar');
  await ev(() => { window.__S.mynt += 50000; window.__S.gem += 40; window.__sim(60); });
  await pg.waitForTimeout(3000); await shot('park');
  for (const [namn, data] of [['bygg', { i: 3 }], ['personal'], ['pirkarta'], ['uppdrag'], ['butik'], ['gava'], ['fyr'], ['vanner'], ['install'], ['sprak'], ['bort', { res: { sek: 9 * 3600, summa: 12345, kedja: 0, full: true, turer: 300 } }], ['stjarna', { n: 2, mynt: 500, gem: 15, text: 'Nytt att bygga: Pariserhjul.' }], ['erbjudande', { k: 'drake', skal: 'En drakbergbana!' }], ['notis']]) {
    await ev(([a, b]) => window.__visa(a, b || {}), [namn, data]);
    await shot('ruta-' + namn);
    await ev(() => window.__stang()); await pg.waitForTimeout(250);
  }
  // dra kartan uppåt för att se de övre tomterna
  await pg.mouse.move(W / 2, H / 2); await pg.mouse.down(); await pg.mouse.move(W / 2, H / 2 + 300, { steps: 12 }); await pg.mouse.up();
  await shot('uppe');
} catch (e) { errs.push('PROV ' + e.message); await shot('fel'); }
console.log(errs.length ? 'FEL:\n' + [...new Set(errs)].join('\n') : 'Inga fel');
await br.close(); srv.close();
process.exit(errs.length ? 1 : 0);
