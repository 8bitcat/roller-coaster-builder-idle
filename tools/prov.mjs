// Röktest och skärmbilder med Playwright: node tools/prov.mjs [sv|en] [bredd höjd dpr]
// Spelar som en ny spelare genom guiden (skum, skrubba, resten av bilen, utrustning, gata 2 + Majken, dagens mål),
// tvättar några bilar till, öppnar alla rutor och tar en skärmbild av varje. Avslutar med fel om konsolen visar fel.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const lang = process.argv[2] || 'sv', W = +(process.argv[3] || 390), H = +(process.argv[4] || 844), D = +(process.argv[5] || 2);
const srv = await startServer(0), PORT = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: D, hasTouch: true });
const errs = [];
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[{"kod":"222333","namn":"Sudsy Racer 42","rang":2,"streak":4,"idag":null,"inne":true}],"topp":[{"plats":1,"namn":"Sudsy Racer 42","lager":37,"poang":80}],"antal":1}' }));
fs.mkdirSync('shots', { recursive: true });
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1&testkop=1`);
await pg.waitForFunction(() => window.__G && window.__zon, null, { timeout: 60000 });
const n = { i: 0 };
const shot = async (name) => { await pg.waitForTimeout(300); await pg.screenshot({ path: `shots/${lang}-${String(++n.i).padStart(2, '0')}-${name}.png` }); };
const ev = (f, a) => pg.evaluate(f, a);
const skarm = (x, y) => ev(([x, y]) => { const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [x * r.width / v.W, y * r.height / v.H]; }, [x, y]);
async function tryck(id, vanta = 250) {
  for (let f = 0; f < 60; f++) {
    const p = await ev((id) => { const z = window.__zon(id); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; }, id);
    if (p) { await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(vanta); return true; }
    await pg.waitForTimeout(100);
  }
  throw new Error('hittar inte ' + id);
}
// dra fingret fram och tillbaka över bilen tills den är klar (eller högst n drag)
async function tvatta(bilder = [], max = 80) {
  await pg.waitForFunction(() => window.__W.fas === 'tvatt', null, { timeout: 60000 });
  for (let k = 0; k < max; k++) {
    const st = await ev(() => ({ fas: window.__W.fas, steg: window.__W.steg, x: window.__W.x, b: window.__W.bil && { w: window.__W.bil.b.w, h: window.__W.bil.b.h }, golv: window.__L.bay.golv }));
    if (st.fas !== 'tvatt' || !st.b) break;
    const y0 = st.golv - st.b.h, rad = k % 5;
    const yy = y0 + st.b.h * (0.15 + rad * 0.18);
    const a = await skarm(st.x + 2, yy), b = await skarm(st.x + st.b.w - 2, yy);
    await pg.mouse.move(a[0], a[1]); await pg.mouse.down();
    await pg.mouse.move(b[0], b[1], { steps: 10 });
    if (bilder.includes(st.steg) && k % 5 === 2) { await pg.screenshot({ path: `shots/${lang}-${String(++n.i).padStart(2, '0')}-steg${st.steg}.png` }); bilder.splice(bilder.indexOf(st.steg), 1); }
    await pg.mouse.up();
  }
}
await shot('start');
await tvatta([0, 1, 2, 4]);
await pg.waitForTimeout(500);
await shot('glans');
await pg.waitForTimeout(1500);
console.log('guide efter bilen:', await ev(() => window.__guide()), 'mynt', await ev(() => window.__S.mynt));
await tryck('nav_uppgr', 400); await shot('uppgr');
await tryck('utr_skum', 400);
await tryck('stang', 300);
await tryck('gata_ny', 400); await shot('personal');
await tryck('ny_gata', 400); await tryck('anst_majken', 400);
await tryck('stang', 300);
await shot('mal');
await tryck('guide_nasta', 400);
console.log('guide:', await ev(() => window.__guide()));
await pg.waitForTimeout(3000);
await shot('ko');
// tvätta några bilar till
for (let i = 0; i < 3; i++) { await tvatta(); await pg.waitForTimeout(1500); while (await ev(() => window.__R.namn)) { await ev(() => window.__stang()); await pg.waitForTimeout(200); } }
await shot('efter-tre');
for (const r of ['uppgr', 'personal', 'platser', 'bok', 'butik', 'gava', 'install', 'vanner', 'topp', 'fler', 'sprak']) {
  await ev((r) => { while (window.__R.namn) window.__stang(); window.__visa(r, r === 'bok' ? { sida: 0 } : {}); }, r);
  await pg.waitForTimeout(500);
  await shot('ruta-' + r);
}
await ev(() => { while (window.__R.namn) window.__stang(); window.__visa('dagklar', { n: 1, bilar: 7, mynt: 100, stj: 5, nasta: 10 }); });
await shot('dagklar');
console.log('tvättade', await ev(() => window.__S.tvattade), 'mynt', await ev(() => window.__S.mynt), 'stjärnor', await ev(() => window.__S.stj[0]));
await br.close(); srv.close();
if (errs.length) { console.log('FEL I KONSOLEN:\n' + errs.join('\n')); process.exit(1); }
console.log('PROVET GODKÄNT');
