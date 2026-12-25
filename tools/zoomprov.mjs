// Prov för zoomen, åk före besökare, ringen, 🏠 och glidningen efter ett svep: node tools/zoomprov.mjs [sv|en] [bredd höjd dpr]
// Kör med riktig telefonskala (dpr 3) så att zoomen får flera heltalssteg. Avslutar med «Inga fel» eller en lista med fel.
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
const pre = `zoom-${lang}-${W}-`;
for (const f of fs.readdirSync('shots')) if (f.startsWith(pre)) fs.rmSync('shots/' + f);
await pg.addInitScript(() => { if (!sessionStorage.getItem('prov')) { localStorage.clear(); sessionStorage.setItem('prov', '1'); } });
await pg.addInitScript(() => { window.__datum = '2026-08-15T12:00'; });   // ingen säsong, annars öppnar vinterrutan sig mitt i provet
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
await pg.waitForFunction(() => window.__G && window.__zon && window.__vy, null, { timeout: 60000 });
const n = { i: 0 };
const shot = async (name) => { await pg.waitForTimeout(300); await pg.screenshot({ path: `shots/${pre}${String(++n.i).padStart(2, '0')}-${name}.png` }); };
const ev = (f, a) => pg.evaluate(f, a);
const koll = (ok, s) => { console.log((ok ? '✓ ' : '✗ ') + s); if (!ok) fel.push(s); };
const skala = () => ev(() => { const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [r.width / v.W, r.height / v.H]; });
async function tryck(id, vanta = 300) {
  for (let f = 0; f < 40; f++) {
    const p = await ev((id) => { const z = window.__zon(id); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; }, id);
    if (p) { await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(vanta); return true; }
    await pg.waitForTimeout(100);
  }
  throw new Error('hittar inte ' + id);
}
// skärmpunkten (CSS) för en kartpunkt i kartbildpunkter, utan att flytta kameran
async function kartPunkt(mx, my) {
  const [sx, sy] = await ev(([x, y]) => window.__vy.tillSkarm(x, y), [mx, my]);
  const [kx, ky] = await skala();
  return [sx * kx, sy * ky];
}
const stangAllt = async () => { for (let k = 0; k < 8 && (await ev(() => !!window.__R.namn)); k++) { await ev(() => window.__stang()); await pg.waitForTimeout(150); } };
const zoomKlar = () => pg.waitForFunction(() => { const K = window.__K, V = window.__V; return K.zs === (K.ut ? window.__vy.zsUt() : V.S); }, null, { timeout: 3000 });
async function nyp(fran, till) {
  await ev(([a, b]) => {
    const cv = document.getElementById('spel'), r = cv.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.45;
    const e = (typ, id, x, y) => cv.dispatchEvent(new PointerEvent(typ, { pointerId: id, clientX: x, clientY: y, bubbles: true, cancelable: true, pointerType: 'touch', isPrimary: id === 21 }));
    e('pointerdown', 21, cx - a, cy); e('pointerdown', 22, cx + a, cy);
    window.__nyp = [cx, cy, a, b, e];
  }, [fran, till]);
  for (let k = 1; k <= 8; k++) {
    await ev((k) => { const [cx, cy, a, b, e] = window.__nyp, d = a + (b - a) * k / 8; e('pointermove', 21, cx - d, cy); e('pointermove', 22, cx + d, cy); }, k);
    await pg.waitForTimeout(40);
  }
  await ev(() => { const [cx, cy, , b, e] = window.__nyp; e('pointerup', 22, cx + b, cy); e('pointerup', 21, cx - b, cy); });
  await pg.waitForTimeout(150);
}
try {
  // en park som kommit en bit: guiden klar, vägar och några åk
  await ev(() => {
    const S = window.__S, V = window.__varld; S.guide.klar = true; S.mynt = 200000; S.gem = 50; S.stj = 3; S.sett.placera_hjalp = true;
    for (let y = 22; y <= 32; y++) V.laggVag(15, y);
    for (let x = 9; x <= 21; x++) V.laggVag(x, 26);
    window.__lager.spara(true);
  });
  await stangAllt();
  const byggt = await ev(() => {
    const V = window.__varld, ut = [];
    for (const [id, x, y] of [['karusell', 16, 27], ['tekoppar', 11, 27], ['glass', 16, 23], ['toalett', 12, 24]]) {
      for (let dx = 0; dx < 4; dx++) { const o = V.placera(id, x + dx, y); if (o) { o.klar = 0; ut.push(id); break; } }
    }
    V.lasVarld(); return ut;
  });
  koll(byggt.includes('karusell'), 'parken byggd: ' + byggt.join(', '));
  await ev(() => window.__sim(40));
  await ev(() => window.__vy.visaRuta(15.5, 28.5, true));
  await shot('nara');
  const S0 = await ev(() => [window.__V.S, window.__K.zs, window.__vy.zsUt()]);
  console.log('skala V.S', S0[0], 'zs', S0[1], 'hela parken zs', S0[2]);

  // u5: knapparna är 44 pt
  const kb = await ev(() => { const z = window.__zon('zoom_ut'), r = document.getElementById('spel').getBoundingClientRect(); return z && [z.w * r.width / window.__V.W, z.h * r.height / window.__V.H]; });
  koll(kb && kb[0] >= 43.5 && kb[1] >= 43.5, `－ är ${kb && kb.map((v) => v.toFixed(1)).join('×')} pt`);

  // åket går före besökaren: ställ en besökare mitt på karusellens fot och tryck där
  const fot = await ev(() => { const o = window.__S.karta.obj.find((q) => q.id === 'karusell'); const q = window.__P.gaster.find((g) => !g.dold); if (q) { q.x = o.x * 16 + 24; q.y = o.y * 16 + 32; } return [o.x * 16 + 24, o.y * 16 + 24, !!q]; });
  { const [x, y] = await kartPunkt(fot[0], fot[1] + 0); await pg.mouse.click(x, y); await pg.waitForTimeout(300); }
  const r1 = await ev(() => [window.__R.namn, window.__R.data && window.__S.karta.obj.find((o) => o.n === window.__R.data.n)?.id]);
  koll(r1[0] === 'obj' && r1[1] === 'karusell', `tryck på karusellen med besökare där öppnar ${r1.join(' ')}`);
  await shot('ring-nara');
  await stangAllt();

  // zooma ut med －
  await tryck('zoom_ut'); await zoomKlar();
  await shot('hela-parken');
  const hel = await ev(() => { const v = window.__vy, K = window.__K; const a = v.tillSkarm(0, 0), b = v.tillSkarm(32 * 16, 40 * 16); return { a, b, K: [K.vx, K.vy, K.vw, K.vh], zs: K.zs, S: window.__V.S }; });
  koll(hel.a[0] >= hel.K[0] && hel.a[1] >= hel.K[1] && hel.b[0] <= hel.K[0] + hel.K[2] && hel.b[1] <= hel.K[1] + hel.K[3], `hela parken syns (${hel.a} – ${hel.b} i vyn ${hel.K}), zs ${hel.zs}/${hel.S}`);
  koll(Number.isInteger(hel.zs) && hel.zs < hel.S, 'zoomen är ett heltal: ' + hel.zs);

  // tryck på ett åk utzoomat
  { const [x, y] = await kartPunkt(fot[0], fot[1]); await pg.mouse.click(x, y); await pg.waitForTimeout(300); }
  const r2 = await ev(() => window.__R.namn);
  koll(r2 === 'obj', 'utzoomat: tryck på karusellen öppnar ' + r2);
  await shot('ring-ut');
  await stangAllt();

  // placera utzoomat: spöket hamnar på rutan som trycktes
  await ev(() => window.__vy.satLage('placera', 'karusell'));
  { const [x, y] = await kartPunkt(20 * 16 + 8, 30 * 16 + 8); await pg.mouse.click(x, y); await pg.waitForTimeout(250); }
  const sp = await ev(() => [window.__L.gx, window.__L.gy]);
  koll(sp[0] === 19 && sp[1] === 29, 'utzoomat: spöket står på ' + sp);
  await shot('placera-ut');
  await tryck('placera_av');
  await stangAllt();

  // vägläget utzoomat: ett tryck lägger väg på rätt ruta
  await ev(() => window.__vy.satLage('vag'));
  { const [x, y] = await kartPunkt(8 * 16 + 8, 26 * 16 + 8); await pg.mouse.click(x, y); await pg.waitForTimeout(250); }
  koll(await ev(() => window.__varld.arVag(8, 26)), 'utzoomat: väg lagd på (8, 26)');
  await shot('vag-ut');
  await ev(() => window.__vy.satLage('titta'));

  // personal utzoomat: ett tryck på en väg
  const nr = await ev(() => { const L = window.__lager; L.sokande('stadare'); const p = L.anstall('stadare', 0); return p && p.nr; });
  if (nr != null) {
    await stangAllt();
    await ev((nr) => window.__vy.satLage('pers', nr), nr);
    await shot('pers-ut');
    { const [x, y] = await kartPunkt(15 * 16 + 8, 24 * 16 + 8); await pg.mouse.click(x, y); await pg.waitForTimeout(300); }
    const hem = await ev((nr) => window.__S.personal.find((p) => p.nr === nr).hem, nr);
    koll(hem && hem[0] === 15 && hem[1] === 24, 'utzoomat: städaren placerad på ' + hem);
    await stangAllt();
  } else koll(false, 'kunde inte anställa en städare');

  // ＋ zoomar in igen
  await tryck('zoom_in'); await zoomKlar();
  koll(await ev(() => window.__K.zs === window.__V.S && !window.__K.ut), '＋ tillbaka till nära');

  // a12: nyp ut och in med två fingrar
  await nyp(70, 20); await zoomKlar();
  koll(await ev(() => window.__K.ut), 'nyp ihop zoomar ut');
  await shot('nyp-ut');
  await nyp(20, 80); await zoomKlar();
  koll(await ev(() => !window.__K.ut && window.__K.zs === window.__V.S), 'nyp isär zoomar in');

  // 🏠: dra iväg kartan och gå tillbaka till entrén
  await ev(() => window.__vy.visaRuta(4, 4, true));
  await tryck('zoom_hem'); await pg.waitForTimeout(1200);
  const e = await ev(() => { const o = window.__S.karta.obj.find((q) => q.id === 'entre'); const [sx, sy] = window.__vy.tillSkarm(o.x * 16 + 40, o.y * 16 + 16); return window.__vy.iVyn(sx, sy); });
  koll(e, '🏠 visar entrén');
  await shot('hem');

  // a9: ett snabbt svep, kartan fortsätter efter släppet
  await ev(() => window.__vy.visaRuta(15.5, 20, true));
  const cv = await ev(() => { const r = document.getElementById('spel').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.45]; });
  await pg.mouse.move(cv[0], cv[1]); await pg.mouse.down();
  for (let k = 1; k <= 6; k++) { await pg.mouse.move(cv[0], cv[1] + k * 25); await pg.waitForTimeout(16); }
  await pg.mouse.up();
  const y0 = await ev(() => window.__K.y);
  await pg.waitForTimeout(500);
  const y1 = await ev(() => [window.__K.y, window.__K.fart]);
  koll(y1[0] < y0 - 4, `svepet glider vidare: K.y ${y0.toFixed(1)} → ${y1[0].toFixed(1)}`);
  await pg.waitForTimeout(1500);
  koll(await ev(() => window.__K.fart == null), 'glidningen har stannat');
  // ett finger som stannar före släppet glider inte
  const yA = await ev(() => window.__K.y);
  await pg.mouse.move(cv[0], cv[1]); await pg.mouse.down();
  for (let k = 1; k <= 4; k++) { await pg.mouse.move(cv[0], cv[1] - k * 20); await pg.waitForTimeout(16); }
  await pg.waitForTimeout(300); await pg.mouse.up();
  const yB = await ev(() => window.__K.y); await pg.waitForTimeout(400);
  koll(Math.abs((await ev(() => window.__K.y)) - yB) < 2 && yB !== yA, 'stannat finger: ingen glidning');
  // vägläget: dra lägger väg och kartan glider inte
  await ev(() => { window.__vy.satLage('vag'); window.__vy.visaRuta(15.5, 28, true); });
  const yV = await ev(() => window.__K.y);
  { const [x0, y0p] = await kartPunkt(14 * 16 + 8, 29 * 16 + 8); await pg.mouse.move(x0, y0p); await pg.mouse.down(); for (let k = 1; k <= 3; k++) { const [x, y] = await kartPunkt(14 * 16 + 8, (29 - k) * 16 + 8); await pg.mouse.move(x, y, { steps: 3 }); await pg.waitForTimeout(16); } await pg.mouse.up(); }
  await pg.waitForTimeout(400);
  koll(await ev(() => window.__K.fart == null && window.__varld.arVag(14, 28)), `vägläget: väg dragen, ingen glidning (K.y ${yV} → ${await ev(() => window.__K.y)})`);
  await ev(() => window.__vy.satLage('titta'));
  await shot('slut');
} catch (e) { fel.push('AVBRÖT ' + e.message); console.log(e.stack); }
console.log(errs.length ? 'Konsolfel:\n' + errs.join('\n') : 'Konsolen utan fel');
console.log(fel.length || errs.length ? `FEL: ${fel.length + errs.length}` : 'Inga fel');
await br.close(); srv.close();
process.exit(fel.length || errs.length ? 1 : 0);
