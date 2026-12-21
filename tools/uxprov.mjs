// Skärmbilder av byggmenyn, vägläget och placeringen i riktig telefonstorlek (dpr 3):
// node tools/uxprov.mjs [sv|en] [bredd höjd dpr]  → shots/ux-<språk>-<bredd>-NN-<namn>.png
// Hoppar över guiden, ger pengar och tre stjärnor, och visar sedan varje flik, vägläget (lägg, ångra, flytta, två fingrar)
// och placeringen där Bygg är grå av olika skäl. Mäter knapparnas höjd i punkter och avslutar med fel om konsolen visar fel.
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
await pg.addInitScript(() => { if (!sessionStorage.getItem('prov')) { localStorage.clear(); sessionStorage.setItem('prov', '1'); } });
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
await pg.waitForFunction(() => window.__G && window.__zon && window.__vy, null, { timeout: 60000 });
const n = { i: 0 };
const shot = async (name) => { await pg.waitForTimeout(300); await pg.screenshot({ path: `shots/ux-${lang}-${W}-${String(++n.i).padStart(2, '0')}-${name}.png` }); };
const ev = (f, a) => pg.evaluate(f, a);
const css = (z) => ev((z) => { const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [z.x * r.width / v.W, z.y * r.height / v.H, z.w * r.width / v.W, z.h * r.height / v.H]; }, z);
async function zonPt(id) { const z = await ev((id) => window.__zon(id), id); if (!z) return null; const [, , w, h] = await css(z); return [Math.round(w), Math.round(h)]; }
async function tryck(id, vanta = 250) {
  for (let f = 0; f < 40; f++) {
    const z = await ev((id) => window.__zon(id), id);
    if (z) { const [x, y, w, h] = await css(z); await pg.mouse.click(x + w / 2, y + h / 2); await pg.waitForTimeout(vanta); return; }
    await pg.waitForTimeout(100);
  }
  throw new Error('hittar inte ' + id);
}
async function rutaPunkt(tx, ty) {
  const [sx, sy] = await ev(([tx, ty]) => window.__vy.tillSkarm(tx * 16 + 8, ty * 16 + 8), [tx, ty]);
  const [x, y] = await css({ x: sx, y: sy, w: 0, h: 0 });
  return [x, y];
}
const sikta = (tx, ty) => ev(([tx, ty]) => window.__vy.visaRuta(tx + 0.5, ty + 0.5, true), [tx, ty]);
async function draRutor(lista, upp = true) {
  const [x0, y0] = await rutaPunkt(...lista[0]);
  await pg.mouse.move(x0, y0); await pg.mouse.down();
  for (const r of lista.slice(1)) { const [x, y] = await rutaPunkt(...r); await pg.mouse.move(x, y, { steps: 6 }); await pg.waitForTimeout(50); }
  if (upp) { await pg.mouse.up(); await pg.waitForTimeout(150); }
}
// två fingrar: pekarhändelser med två id direkt på duken
async function tvaFingrar(dx, dy) {
  await ev(([dx, dy]) => {
    const cv = document.getElementById('spel'), r = cv.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.45;
    const e = (typ, id, x, y) => cv.dispatchEvent(new PointerEvent(typ, { pointerId: id, clientX: x, clientY: y, bubbles: true, cancelable: true, pointerType: 'touch', isPrimary: id === 11 }));
    e('pointerdown', 11, cx - 30, cy); e('pointerdown', 12, cx + 30, cy);
    window.__tva = [cx, cy, dx, dy, e];
  }, [dx, dy]);
  for (let k = 1; k <= 8; k++) {
    await ev((k) => { const [cx, cy, dx, dy, e] = window.__tva; e('pointermove', 11, cx - 30 + dx * k / 8, cy + dy * k / 8); e('pointermove', 12, cx + 30 + dx * k / 8, cy + dy * k / 8); }, k);
    await pg.waitForTimeout(40);
  }
  await ev(() => { const [cx, cy, dx, dy, e] = window.__tva; e('pointerup', 12, cx + 30 + dx, cy + dy); e('pointerup', 11, cx - 30 + dx, cy + dy); });
  await pg.waitForTimeout(150);
}
const matt = {};
try {
  await ev(() => { const S = window.__S; S.guide.klar = true; S.mynt = 90000; S.gem = 50; S.stj = 3; S.sett.placera_hjalp = true; window.__lager.spara(true); });
  for (let k = 0; k < 6 && (await ev(() => !!window.__R.namn)); k++) { await ev(() => window.__stang()); await pg.waitForTimeout(200); }
  await tryck('nav_bygg');
  for (const k of ['ak', 'stand', 'spel', 'dekor']) {
    await tryck('kat_' + k); await shot('meny-' + k);
    if (k === 'ak') { await ev(() => { window.__G.mrull = 9999; }); await shot('meny-ak-slut'); await ev(() => { window.__G.mrull = 0; }); }
  }
  matt.flik = await zonPt('kat_ak'); matt.stang = await zonPt('meny_stang'); matt.kort = await zonPt('item_bank');
  // vägläget
  await tryck('kat_ak');
  await tryck('kat_vag');
  await sikta(15, 29);
  await draRutor([[15, 31], [15, 30], [15, 29], [15, 28]], false); await shot('vag-drar');
  await pg.mouse.up(); await pg.waitForTimeout(150);
  const efterDrag = await ev(() => ({ mynt: window.__S.mynt, vag: [28, 29, 30].map((y) => window.__varld.arVag(15, y)) }));
  await shot('vag-lagd');
  matt.angra = await zonPt('vag_angra'); matt.flytta = await zonPt('vag_flytta'); matt.klar = await zonPt('vag_klar');
  await tryck('vag_angra');
  const efterAngra = await ev(() => ({ mynt: window.__S.mynt, vag: [28, 29, 30].map((y) => window.__varld.arVag(15, y)) }));
  await shot('vag-angrad');
  console.log('  väg', JSON.stringify(efterDrag), '→ ångra', JSON.stringify(efterAngra));
  // flytta kartan med ett finger
  await tryck('vag_flytta');
  const k0 = await ev(() => [window.__K.x, window.__K.y]);
  await draRutor([[15, 28], [17, 26], [19, 24]]);
  const k1 = await ev(() => [window.__K.x, window.__K.y]), lagdVidFlytt = await ev(() => [window.__varld.arVag(17, 26), window.__varld.arVag(19, 24)]);
  await shot('vag-flytta');
  console.log('  flytta-läget: kameran', JSON.stringify(k0), '→', JSON.stringify(k1), 'väg lagd', JSON.stringify(lagdVidFlytt));
  await tryck('vag_flytta');
  // två fingrar i vägläget
  await sikta(15, 22);
  const k2 = await ev(() => [window.__K.x, window.__K.y]);
  await tvaFingrar(-60, 60);
  const k3 = await ev(() => [window.__K.x, window.__K.y]);
  console.log('  två fingrar: kameran', JSON.stringify(k2), '→', JSON.stringify(k3), 'läge', await ev(() => window.__L.typ));
  await tryck('vag_klar');
  console.log('  Klar → flik', await ev(() => [window.__G.meny, window.__G.kat]));
  await shot('vag-klar');
  // placeringen: på väg, köp marken, kön behöver plats
  await tryck('kat_ak'); await tryck('item_karusell');
  const fri = await ev(() => { for (let y = 20; y < 36; y++) for (let x = 2; x < 28; x++) if (window.__varld.kanPlacera(window.__L.id, x, y).ok) return [x, y]; return [18, 27]; });
  for (const [namn, tx, ty] of [['pa-vag', 14, 32], ['ej-kopt', 4, 12], ['ok', ...fri]]) {
    await ev(([tx, ty]) => { window.__L.gx = tx; window.__L.gy = ty; window.__vy.visaRuta(tx + 1.5, ty + 1.5, true); }, [tx, ty]);
    console.log('  placera', namn, JSON.stringify(await ev(() => window.__varld.kanPlacera(window.__L.id, window.__L.gx, window.__L.gy))));
    await shot('placera-' + namn);
  }
  matt.tillbaka = await zonPt('placera_av'); matt.bygg = await zonPt('bekrafta');
  console.log('  storlek i punkter', JSON.stringify(matt));
} catch (e) { console.log('STOPP', e.message); await shot('stopp'); }
console.log(errs.length ? 'FEL:\n' + [...new Set(errs)].slice(0, 12).join('\n') : 'Inga fel');
await br.close(); srv.close();
process.exit(errs.length ? 1 : 0);
