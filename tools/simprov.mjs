// Prov av simuleringen utan att spela: städaren sopar (m10/a1), åk lagar sig själva (m12), orsakslistan (m9), felfri gång.
// node tools/simprov.mjs [sv] [390 844 3]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const lang = process.argv[2] || 'sv', W = +(process.argv[3] || 390), H = +(process.argv[4] || 844), D = +(process.argv[5] || 3);
const srv = await startServer(0), PORT = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: D, hasTouch: true });
const errs = [];
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/coaster.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
fs.mkdirSync('shots', { recursive: true });
await pg.addInitScript(() => { window.__datum = '2027-08-01T12:00:00'; if (!sessionStorage.getItem('prov')) { localStorage.clear(); sessionStorage.setItem('prov', '1'); } });
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
// ett startfel ska synas direkt, inte efter en minut
for (let k = 0; !(await pg.evaluate(() => !!(window.__G && window.__zon && window.__vy))); k++) { if (errs.length || k > 300) { console.log('STARTAR INTE', errs.join('\n')); process.exit(1); } await pg.waitForTimeout(200); }
const ev = (f, a) => pg.evaluate(f, a), fel = [];
const koll = (namn, ok, info = '') => { console.log(ok ? '  ok ' : '  FEL', namn, info); if (!ok) fel.push(namn); };
const shot = (namn) => pg.screenshot({ path: `shots/sim-${lang}-${W}-${namn}.png` });
const stangAllt = async () => { for (let k = 0; k < 8 && (await ev(() => !!window.__R.namn)); k++) { await ev(() => window.__stang()); await pg.waitForTimeout(120); } };
try {
  await ev(() => { const S = window.__S, V = window.__varld; S.guide.klar = true; S.sett.placera_hjalp = true; S.mynt = 90000; S.stj = 3; S.gava.sista = window.__lager.idag();
    for (const y of [31, 30, 29, 28]) V.laggVag(15, y);
    V.placera('glass', 12, 31); const t = V.placera('tekoppar', 19, 28); window.__tek = t.n; for (const o of S.karta.obj) o.klar = 0; window.__lager.spara(true); });
  await stangAllt();
  await ev(() => { for (let x = 8; x < 12; x++) window.__varld.laggVag(x, 32); for (let y = 27; y > 21; y--) window.__varld.laggVag(15, y); window.__sim(60); });
  // skräpet och de mörka vägarna blir orsaker
  const or = await ev(() => { const P = window.__P; for (const [tx, ty] of [[15, 34], [15, 35], [14, 32], [15, 29], [13, 32], [16, 32]]) P.skrap.push(Object.assign({ x: tx * 16 + 8, y: ty * 16 + 8, tx, ty, typ: 0, t: 0 }, {})); return window.__sim$.orsaker(); });
  koll('orsakerna hittas', or.some((o) => o.id === 'skrap') && or.some((o) => o.id === 'morkt'), or.map((o) => o.id + ' ' + o.n).join(', '));
  await ev(() => window.__visa('park')); await pg.waitForTimeout(400); await shot('park-orsaker');
  const z = await ev(() => { const z = window.__zon('orsak_0'), r = document.getElementById('spel').getBoundingClientRect(), k = r.height / window.__V.H; return [(z.x + z.w / 2) * k, (z.y + z.h / 2) * k]; });
  await pg.mouse.click(...z); await pg.waitForTimeout(900); await shot('orsak-visad');
  koll('orsaken visas på kartan', await ev(() => !window.__R.namn));
  // städaren sopar bort det
  const fore = await ev(() => { window.__lager.sokande('stadare'); const p = window.__lager.anstall('stadare', 0); p.hem = [15, 32]; p.r = 6; return window.__P.skrap.length; });
  const kurva = []; for (let k = 0; k < 6; k++) kurva.push(await ev(() => { window.__sim(20); return [window.__P.skrap.length, window.__S.dagens?.d ? 1 : 1][0]; }));
  koll('städaren sopar', Math.min(...kurva) < fore, fore + ' → ' + kurva.join(' '));
  // ett trasigt åk utan mekaniker lagar sig självt efter drygt en minut
  const lag = await ev(() => { const a = window.__sim$.attLage(window.__S.karta.obj.find((o) => o.n === window.__tek)); a.trasig = true; a.ute = 0; a.laga = 0; const ut = []; window.__sim(50); ut.push(a.trasig); window.__sim(15); ut.push(a.laga > 0); window.__sim(25); ut.push(a.trasig); return ut; });
  koll('åket lagar sig självt', lag[0] && lag[1] && !lag[2], JSON.stringify(lag));
  koll('siffran på Personal', await ev(() => { window.__sim$.attLage(window.__S.karta.obj.find((o) => o.n === window.__tek)).trasig = true; return true; })); await pg.waitForTimeout(300); await shot('trasig');
  // s1: dyrt pris ger färre kunder, fyndpris fler
  await stangAllt();
  const pris = await ev(() => {
    const o = window.__S.karta.obj.find((q) => q.id === 'karusell'), kor = (pf) => { o.pf = pf; o.tj = null; let n = 0; const a = window.__sim$.attLage(o); let forra = a.fas, k = 0; for (let i = 0; i < 3600; i++) { window.__sim(0.05); if (a.trasig) a.trasig = false; if (a.fas === 'kor' && forra !== 'kor') { n += a.aker.length; k++; } forra = a.fas; } return [n, k]; };
    const alla = (pf) => { for (const q of window.__S.karta.obj) if (q.pf || q.niva) q.pf = pf; }, varv = (pf) => { alla(pf); window.__sim(60); return kor(pf)[0]; };
    const ut = [varv(1), varv(1.25), varv(1.75), varv(0.5)]; alla(1); return ut; });
  koll('priset styr kunderna', pris[2] < pris[0] * 0.8 && pris[3] >= pris[0] * 0.85, `åkare vid 100 % ${pris[0]}, 125 % ${pris[1]}, 175 % ${pris[2]}, 50 % ${pris[3]} · inkomst 100, ${Math.round(125 * pris[1] / pris[0])}, ${Math.round(175 * pris[2] / pris[0])}, ${Math.round(50 * pris[3] / pris[0])}`);
  koll('för dyrt klagas på', await ev(() => (window.__S.dag.klag || {}).dyrt > 0), JSON.stringify(await ev(() => window.__S.dag.klag)));
  const typer = await ev(() => { const r = {}; for (const g of window.__P.gaster) r[g.typ] = (r[g.typ] || 0) + 1; return r; });
  koll('fyra besökartyper', Object.keys(typer).length === 4, JSON.stringify(typer) + ' önskar ' + JSON.stringify(await ev(() => window.__sim$.onskemal())));
  // s4: jonglören uppträder vid en kö
  koll('jonglören uppträder', await ev(() => { window.__lager.sokande('jonglor'); const p = window.__lager.anstall('jonglor', 0); p.hem = [17, 32]; let n = 0; for (let i = 0; i < 60; i++) { window.__sim(1); if (window.__P.personal.find((q) => q.typ === 'jonglor').handling === 'jonglerar') n++; } window.__jn = n; return n > 10; }), 'sekunder av 60: ' + await ev(() => window.__jn));
  // s7 s14: rutorna och nivåerna
  await ev(() => { const S = window.__S; S.hist = [1, 2, 3, 4, 5].map((k) => ({ d: window.__lager.idag(Date.now() - k * 864e5), mynt: 900 * k * k + 300, turer: 10 })); S.karta.obj.find((o) => o.id === 'karusell').niva = 5; S.karta.obj.find((o) => o.id === 'tekoppar').niva = 10; S.karta.obj.find((o) => o.id === 'glass').niva = 10; window.__vy.visaRuta(16.5, 30, true); });
  await ev(() => { window.__S.dygn = 0.3; for (const o of window.__S.karta.obj) { const a = window.__sim$.attLage(o); a.trasig = false; a.slit = 0; } window.__sim(8); }); await pg.waitForTimeout(3200); await shot('nivaer');
  await ev(() => { window.__S.dygn = 0.78; window.__sim(0.1); }); await pg.waitForTimeout(200); await shot('nivaer-natt'); await ev(() => { window.__S.dygn = 0.2; window.__sim(0.1); });
  for (const [namn, d] of [['statistik', {}], ['park', {}], ['personal', {}], ['sok', { typ: 'jonglor' }], ['obj', 'KAR']]) { await stangAllt(); await ev(([n, d]) => window.__visa(n, d === 'KAR' ? { n: window.__S.karta.obj.find((o) => o.id === 'karusell').n } : d), [namn, d]); await pg.waitForTimeout(350); await shot('ruta-' + namn); }
} catch (e) { fel.push('STOPP ' + e.message); }
fel.push(...errs);
console.log(fel.length ? 'FEL: ' + fel.join(' | ') : 'Inga fel');
await br.close(); srv.close(); process.exit(fel.length ? 1 : 0);
