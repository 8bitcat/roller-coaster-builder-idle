// Prov för rutan för ett åk (u7): Flytta, vad nästa nivå ger, «Tjänat i dag» och att rutan inte har något tomt fält.
// node tools/akprov.mjs [sv|en] [bredd höjd dpr] → shots/ak-<språk>-<bredd>-NN-<namn>.png, slutar med «Inga fel».
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const lang = process.argv[2] || 'sv', W = +(process.argv[3] || 390), H = +(process.argv[4] || 844), D = +(process.argv[5] || 3);
const srv = await startServer(0), PORT = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: D, hasTouch: true });
const errs = [], fel = [];
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/coaster.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
fs.mkdirSync('shots', { recursive: true });
const pre = `ak-${lang}-${W}-`;
for (const f of fs.readdirSync('shots')) if (f.startsWith(pre)) fs.rmSync('shots/' + f);
await pg.addInitScript(() => { if (!sessionStorage.getItem('prov')) { localStorage.clear(); sessionStorage.setItem('prov', '1'); } });
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
await pg.waitForFunction(() => window.__G && window.__zon && window.__vy, null, { timeout: 60000 });
const n = { i: 0 };
const shot = async (name) => { await pg.waitForTimeout(350); await pg.screenshot({ path: `shots/${pre}${String(++n.i).padStart(2, '0')}-${name}.png` }); };
const ev = (f, a) => pg.evaluate(f, a);
const koll = (ok, s) => { console.log((ok ? '✓ ' : '✗ ') + s); if (!ok) fel.push(s); };
const pt = (id) => ev((id) => { const z = window.__zon(id), r = document.getElementById('spel').getBoundingClientRect(); return z && [z.w * r.width / window.__V.W, z.h * r.height / window.__V.H]; }, id);
async function tryck(id, vanta = 300) {
  for (let f = 0; f < 40; f++) {
    const p = await ev((id) => { const z = window.__zon(id); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; }, id);
    if (p) { await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(vanta); return true; }
    await pg.waitForTimeout(100);
  }
  throw new Error('hittar inte ' + id);
}
const stangAllt = async () => { for (let k = 0; k < 8 && (await ev(() => !!window.__R.namn)); k++) { await ev(() => window.__stang()); await pg.waitForTimeout(150); } };
// tomrummet i rutan: avståndet från det som står längst ner (knapparna) till ramens nederkant, i bildpunkter
const tomt = () => ev(() => { const ram = window.__zon('ram'); const ids = ['flytta_obj', 'riv', 'uppgr', 'bygg_ko']; const z = ids.map((i) => window.__zon(i)).filter(Boolean); return ram && z.length ? ram.y + ram.h - Math.max(...z.map((q) => q.y + q.h)) : null; });
try {
  await ev(() => {
    const S = window.__S, V = window.__varld; S.guide.klar = true; S.mynt = 200000; S.gem = 50; S.stj = 3; S.sett.placera_hjalp = true;
    for (let y = 22; y <= 32; y++) V.laggVag(15, y);
    for (let x = 9; x <= 21; x++) V.laggVag(x, 26);
    window.__lager.spara(true);
  });
  await stangAllt();
  const byggt = await ev(() => {
    const V = window.__varld, ut = [];
    for (const [id, x, y] of [['karusell', 16, 27], ['tekoppar', 11, 27], ['glass', 16, 23], ['bank', 13, 24]]) {
      for (let dx = 0; dx < 4; dx++) { const o = V.placera(id, x + dx, y); if (o) { o.klar = 0; ut.push(id); break; } }
    }
    V.lasVarld(); return ut;
  });
  koll(byggt.includes('tekoppar'), 'parken byggd: ' + byggt.join(', '));
  await ev(() => window.__sim(60));
  const tek = await ev(() => { const o = window.__S.karta.obj.find((q) => q.id === 'tekoppar'); o.niva = 2; return { n: o.n, x: o.x, y: o.y, ko: o.ko.length, tj: o.tj }; });
  koll(tek.tj && tek.tj.m > 0, 'tekopparna har tjänat i dag: ' + JSON.stringify(tek.tj));
  await ev((n) => { window.__vy.visaRuta(13, 28, true); window.__visa('obj', { n }); }, tek.n);
  await shot('tekoppar');
  for (const id of ['flytta_obj', 'riv', 'uppgr', 'bygg_ko']) { const s = await pt(id); koll(s && s[1] >= 43.5, `${id} ${s ? s.map((v) => v.toFixed(1)).join('×') : 'saknas'} pt`); }
  const tom = await tomt();
  koll(tom != null && tom <= 14, `tomt under knapparna: ${tom} bildpunkter`);
  // Flytta: placeringsläget med åket, gratis
  const mynt0 = await ev(() => window.__S.mynt);
  await tryck('flytta_obj');
  const L = await ev(() => [window.__L.typ, window.__L.flyttN, window.__L.gx, window.__L.gy]);
  koll(L[0] === 'placera' && L[1] === tek.n && L[2] === tek.x && L[3] === tek.y, 'Flytta startar placeringen vid åket: ' + L.join(' '));
  const mal = await ev((n) => { const V = window.__varld, o = V.hittaObj(n); for (let y = 27; y < 36; y++) for (let x = 2; x < 28; x++) { if (Math.abs(x - o.x) < 3 && Math.abs(y - o.y) < 3) continue; const k = V.kanFlytta(o, x, y); if (k.ok && k.vagOk) return [x, y]; } for (let y = 20; y < 36; y++) for (let x = 2; x < 28; x++) { if (Math.abs(x - o.x) < 3 && Math.abs(y - o.y) < 3) continue; if (V.kanFlytta(o, x, y).ok) return [x, y]; } return null; }, tek.n);
  koll(!!mal, 'hittade en ny plats: ' + mal);
  await ev(([x, y]) => { window.__L.gx = x; window.__L.gy = y; window.__vy.visaRuta(x + 1.5, y + 1.5, true); }, mal);
  await shot('flytta-spoke');
  await tryck('bekrafta');
  const efter = await ev((n) => { const o = window.__varld.hittaObj(n); return { x: o.x, y: o.y, niva: o.niva, ko: o.ko.length, mynt: window.__S.mynt, lage: window.__L.typ }; }, tek.n);
  koll(efter.x === mal[0] && efter.y === mal[1], `åket står på ${efter.x},${efter.y}`);
  koll(efter.niva === 2, 'nivån följde med: ' + efter.niva);
  koll(efter.ko >= 2, 'kön följde med: ' + efter.ko + ' rutor (före ' + tek.ko + ')');
  koll(efter.mynt >= mynt0, `flytten kostade inget (${mynt0} → ${efter.mynt})`);
  koll(efter.lage === 'titta', 'tillbaka i titta-läget');
  await ev(() => window.__sim(5));
  await shot('flyttad');
  // Tillbaka i flytta-läget öppnar rutan igen
  await ev((n) => window.__visa('obj', { n }), tek.n);
  await tryck('flytta_obj');
  await tryck('placera_av');
  koll(await ev(() => window.__R.namn === 'obj'), 'Tillbaka öppnar rutan för åket igen');
  await stangAllt();
  // glasståndet och bänken
  for (const id of ['glass', 'bank', 'karusell']) {
    const nn = await ev((id) => window.__S.karta.obj.find((q) => q.id === id)?.n, id);
    if (nn == null) continue;
    await ev((n) => { const o = window.__varld.hittaObj(n); window.__vy.visaRuta(o.x + 1, o.y + 1, true); window.__visa('obj', { n }); }, nn);
    await shot(id);
    const t2 = await tomt();
    koll(t2 != null && t2 <= 14, `${id}: tomt under knapparna ${t2} bildpunkter`);
    await stangAllt();
  }
} catch (e) { console.log('STOPP', e.message); fel.push('STOPP ' + e.message); await shot('stopp'); }
if (errs.length) console.log('FEL:\n' + [...new Set(errs)].slice(0, 12).join('\n'));
console.log(errs.length || fel.length ? `${fel.length} fel i provet` : 'Inga fel');
await br.close(); srv.close();
process.exit(errs.length || fel.length ? 1 : 0);
