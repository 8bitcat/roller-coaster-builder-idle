// Röktest för den fria parken: node tools/friprov.mjs [sv|en] [bredd höjd dpr] [guide|park]
// Utan del körs guiden och parken samtidigt i var sin process (samma prov, halva tiden).
// Spelar guiden som en ny spelare (väg, glasstånd, toalett, tjäna, tekoppar, städare, natten, forskning, uppdrag), bygger sedan en
// större park med pengar från testet, låter den gå över natten och tar skärmbilder. Avslutar med fel om konsolen visar fel.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
const DEL = process.argv.slice(2).find((a) => a === 'guide' || a === 'park');
if (!DEL) {
  const arg = process.argv.slice(2);
  while (arg.length < 4) arg.push(['sv', '390', '844', '2'][arg.length]);
  const kor = (d) => new Promise((ok) => { let ut = ''; const p = spawn(process.execPath, [process.argv[1], ...arg, d]); p.stdout.on('data', (x) => (ut += x)); p.stderr.on('data', (x) => (ut += x)); p.on('close', (k) => { console.log(`== ${d}\n${ut.trim()}`); ok(k); }); });
  const k = await Promise.all([kor('guide'), kor('park')]);
  process.exit(k.some((x) => x) ? 1 : 0);
}
let stopp = false;
const lang = process.argv[2] || 'sv', W = +(process.argv[3] || 390), H = +(process.argv[4] || 844), D = +(process.argv[5] || 2);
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
for (const f of fs.readdirSync('shots')) if (f.startsWith(`fri-${lang}-${W}-${DEL}-`)) fs.rmSync('shots/' + f);
await pg.addInitScript(() => { if (!sessionStorage.getItem('prov')) { localStorage.clear(); sessionStorage.setItem('prov', '1'); } });
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
// ett startfel ska synas direkt, inte efter en minut
for (let k = 0; !(await pg.evaluate(() => !!(window.__G && window.__zon && window.__vy))); k++) { if (errs.length || k > 300) { console.log('STARTAR INTE', errs.join('\n')); process.exit(1); } await pg.waitForTimeout(200); }
const n = { i: 0, t0: Date.now() };
const shot = async (name) => { await pg.waitForTimeout(350); await pg.screenshot({ path: `shots/fri-${lang}-${W}-${DEL}-${String(++n.i).padStart(2, '0')}-${name}.png` }); };
const ev = (f, a) => pg.evaluate(f, a);
const skala = () => ev(() => { const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [r.width / v.W, r.height / v.H]; });
async function tryck(id, vanta = 300) {
  for (let f = 0; f < 60; f++) {
    const p = await ev((id) => { const z = window.__zon(id); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; }, id);
    if (p) { await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(vanta); return true; }
    await pg.waitForTimeout(100);
  }
  console.log('  läget', await ev(() => JSON.stringify([window.__G.mrull, window.__G.mrull0, window.__G.meny, window.__G.kat, window.__R.namn, window.__L.typ, window.__L.id, window.__zoner().filter((z) => /item|meny_/.test(z.id)).map((z) => [z.id, Math.round(z.x), Math.round(z.w)])])));
  throw new Error('hittar inte ' + id + ' (guide ' + await ev(() => window.__guide()) + ')');
}
// skärmpunkten (CSS) för mitten av en ruta på kartan; kameran flyttas dit först
async function rutaPunkt(tx, ty) {
  const [sx, sy] = await ev(([tx, ty]) => { const [x, y] = window.__vy.tillSkarm(tx * 16 + 8, ty * 16 + 8); return [x, y]; }, [tx, ty]);
  const [kx, ky] = await skala();
  return [sx * kx, sy * ky];
}
const sikta = (tx, ty) => ev(([tx, ty]) => window.__vy.visaRuta(tx + 0.5, ty + 0.5, true), [tx, ty]);
async function tryckRuta(tx, ty, vanta = 250) { await sikta(tx, ty); await pg.waitForTimeout(60); const [x, y] = await rutaPunkt(tx, ty); await pg.mouse.click(x, y); await pg.waitForTimeout(vanta); }
async function draRutor(lista) {
  { const m = lista[Math.floor(lista.length / 2)]; await sikta(m[0], m[1]); await pg.waitForTimeout(60); }
  const [x0, y0] = await rutaPunkt(...lista[0]);
  await pg.mouse.move(x0, y0); await pg.mouse.down();
  for (const r of lista.slice(1)) { const [x, y] = await rutaPunkt(...r); await pg.mouse.move(x, y, { steps: 6 }); await pg.waitForTimeout(60); }
  await pg.mouse.up(); await pg.waitForTimeout(200);
}
const guide = () => ev(() => window.__guide());
const logg = async (s) => console.log(((Date.now() - n.t0) / 1000).toFixed(0) + 's', s, '| guide', await guide(), '| mynt', await ev(() => Math.round(window.__S.mynt)), '| gäster', await ev(() => window.__P.gaster.length), '| fel', errs.length);
async function bygg(id, tx, ty) {
  const lage = await ev(() => [window.__L.typ, window.__L.id]);
  if (!(lage[0] === 'placera' && lage[1] === id)) {
    if (lage[0] === 'placera') await tryck('placera_av');
    await ev(() => { window.__G.mrull = 0; });
    // rulla tills kortet syns helt och inte ligger under pilarna i kanterna
    const synligt = (id) => ev((id) => { const z = window.__zon('item_' + id), v = window.__V; if (!z) return false; const p = window.__zon('meny_hoger'), q = window.__zon('meny_vanster');
      return z.w >= 40 && (!p || z.x + z.w <= p.x) && (!q || z.x >= q.x + q.w); }, id);
    for (let k = 0; k < 80 && !(await synligt(id)); k++) await ev(() => new Promise((ok) => { window.__G.mrull += 30; requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(ok))); }));
    await tryck('item_' + id, 300);
  }
  await tryckRuta(tx, ty);
  const info = await ev(([id, tx, ty]) => ({ L: [window.__L.typ, window.__L.gx, window.__L.gy], k: window.__L.typ === 'placera' ? window.__varld.kanPlacera(id, window.__L.gx, window.__L.gy) : { ok: true } }), [id, tx, ty]);
  if (!info.k.ok) { console.log('  bygg', id, tx, ty, JSON.stringify(info)); await tryck('placera_av'); return; }
  await tryck('bekrafta', 400);
}
try {
 if (DEL === 'guide') {
  await shot('start');
  // «Hoppa över» frågar först: Fortsätt guiden ska ta tillbaka skylten utan att guiden slutar
  await tryck('guide_hoppa'); await shot('hoppa-fraga');
  if (!(await ev(() => !!window.__zon('guide_hoppa_ja'))) || (await guide()) !== 'valkommen') throw new Error('Hoppa över frågade inte först');
  await tryck('guide_fortsatt');
  if ((await guide()) !== 'valkommen') throw new Error('guiden slutade efter Fortsätt guiden');
  await tryck('guide_nasta');
  await tryck('nav_bygg'); await shot('meny');
  await tryck('kat_vag'); await shot('vag-tips', 900);
  await draRutor([[15, 31], [15, 30], [15, 29], [15, 28]]); await shot('vag');
  await logg('efter väg');
  await tryck('vag_klar');
  await tryck('kat_stand');
  await bygg('glass', 12, 31); await shot('glass');
  await logg('efter glass');
  await tryck('nav_bygg');
  await bygg('toalett', 18, 33);
  await logg('efter toa');
  for (let k = 0; k < 160 && (await guide()) === 'tjana'; k++) { await ev(() => window.__sim(1)); await pg.waitForTimeout(150); }
  await shot('tjana');
  await logg('efter tjäna');
  await tryck('nav_bygg'); await tryck('kat_ak');
  // förslaget når redan en väg; en plats utan väg ska vägras i guiden
  await tryck('item_tekoppar', 400); await shot('tekoppar-forslag');
  const forslag = await ev(() => { const L = window.__L; return { x: L.gx, y: L.gy, k: window.__varld.kanPlacera('tekoppar', L.gx, L.gy) }; });
  console.log('  förslag', JSON.stringify(forslag));
  if (!forslag.k.ok || !forslag.k.vagOk) throw new Error('förslaget når ingen väg');
  await tryckRuta(20, 28); await tryck('bekrafta', 400); await shot('tekoppar-vagras');
  if ((await guide()) !== 'tekopp' || (await ev(() => window.__L.typ)) !== 'placera') throw new Error('guiden lät tekopparna byggas utan väg');
  await tryckRuta(forslag.x + 1, forslag.y + 1); await tryck('bekrafta', 500); await shot('tekoppar');
  if (await ev(() => !!window.__zon('meny_stang'))) await tryck('meny_stang');
  await tryck('nav_personal'); await shot('personal');
  await tryck('anstall_stadare', 500); await shot('sokande');
  await tryck('sok_0', 500);
  // ett tryck på en väg räcker; «Senare» ska finnas även under guiden
  await sikta(15, 29); await shot('pers-lage');
  if (!(await ev(() => !!window.__zon('pers_klar')))) throw new Error('Senare saknas när personalen placeras i guiden');
  await tryckRuta(15, 29);
  console.log('  städaren', JSON.stringify(await ev(() => window.__S.personal.map((p) => ({ namn: p.namn, s: p.s, hem: p.hem }))), ), 'läge', await ev(() => window.__L.typ));
  await logg('efter städare');
  await pg.waitForTimeout(6500); await shot('natt');
  console.log('  dygnet i nattsteget', await ev(() => window.__S.dygn.toFixed(2)));
  await tryck('guide_nasta');
  // forskningen: öppna labbet, forska fram hoppborgen och låt den bli klar
  await tryck('nav_forska'); await shot('forsk');
  await ev(() => { window.__S.mynt += 1000; });
  await tryck('forsk_hoppborg', 400); await shot('forsk-pagar');
  console.log('  i labbet', JSON.stringify(await ev(() => window.__S.forsk.pagar)));
  await tryck('guide_nasta');
  // labbet står kvar öppet efter «Nästa»: guiden ska synas och peka på ✕. Stäng det som en spelare, sedan pekar guiden på Uppdrag
  if (await ev(() => window.__R.namn === 'forsk')) {
    await pg.waitForTimeout(300); await shot('forsk-stang');
    if (!(await ev(() => !!window.__zon('guide_skylt')))) throw new Error('guiden syns inte medan labbet står öppet');
    await tryck('stang');
  }
  await ev(() => { for (const f of window.__S.forsk.pagar) f.klar = Date.now(); });
  await tryck('nav_uppdrag'); await shot('uppdrag');
  // första dagens uppdrag är redan klart: guiden slutar när spelaren hämtar det
  if (await ev(() => !!window.__zon('guide_nasta'))) throw new Error('inget uppdrag att hämta i guidens sista steg');
  await tryck('upp_0', 900); await shot('guide-slut');
  if (await guide()) throw new Error('guiden slutade inte vid Hämta');
  for (let k = 0; k < 6 && (await ev(() => window.__R.namn && window.__R.namn !== 'stjarna')); k++) { await ev(() => window.__stang()); await pg.waitForTimeout(500); }
  await shot('stjarnan');
  for (let k = 0; k < 6 && (await ev(() => !!window.__R.namn)); k++) { await ev(() => window.__stang()); await pg.waitForTimeout(250); }
  await pg.waitForTimeout(1500);
  console.log('  uppfunnet hoppborg:', await ev(() => window.__lager.kand('hoppborg')), '| ruta', await ev(() => window.__R.namn));
  if (await ev(() => window.__R.namn === 'beloning')) await shot('uppfunnen');
  await logg('guiden klar');
  await logg('guidens del slut');
 } else {
  // parkens del börjar där guiden slutar: samma väg, stånd, tekoppar med kö och en städare
  await ev(() => {
    const S = window.__S, V = window.__varld;
    S.guide.klar = true; S.sett.placera_hjalp = true; S.mynt = 5000;
    for (const y of [31, 30, 29, 28]) V.laggVag(15, y);
    V.placera('glass', 12, 31); V.placera('toalett', 18, 33); V.placera('tekoppar', 20, 28);
    window.__lager.sokande('stadare'); const p = window.__lager.anstall('stadare', 0); p.hem = [15, 29];
    window.__lager.spara(true);
  });
  for (let k = 0; k < 8 && (await ev(() => !!window.__R.namn)); k++) { await ev(() => window.__stang()); await pg.waitForTimeout(250); }
  // kön: tekopparnas kö når ingen väg, skylten står på köns slut. Tryck på den och dra kön fram till vägen.
  const koFore = await ev(() => { const o = window.__S.karta.obj.find((q) => q.id === 'tekoppar'); return { ko: o && o.ko, slut: o && window.__varld.koSlut(o.ko) }; });
  console.log('  tekopparnas kö', JSON.stringify(koFore));
  // stjärnan och gåvorna kan dyka upp en stund efter guiden: stäng dem först
  await pg.waitForTimeout(1500);
  for (let k = 0; k < 6 && (await ev(() => !!window.__R.namn)); k++) { await ev(() => window.__stang()); await pg.waitForTimeout(400); }
  await tryckRuta(21, 32); await shot('ko-lage');
  await tryckRuta(20, 32);
  const koEfter = await ev(() => { const o = window.__S.karta.obj.find((q) => q.id === 'tekoppar'); return { lage: window.__L.typ, ko: o.ko, slut: window.__varld.koSlut(o.ko) }; });
  console.log('  efter köbygget', JSON.stringify(koEfter));
  await shot('ko-klar');
  for (let k = 0; k < 6 && (await ev(() => !!window.__R.namn)); k++) { await ev(() => window.__stang()); await pg.waitForTimeout(250); }
  await tryck('ko_klar');
  await ev(() => window.__sim(30));
  console.log('  i kö till tekopparna:', await ev(() => { const o = window.__S.karta.obj.find((q) => q.id === 'tekoppar'); const a = window.__P.att.get(o.n); return a ? `${a.ko.length} i kö, ${window.__P.gaster.filter((g) => g.obj === o.n || g.mal?.n === o.n || g.dold === o.n).length} på väg eller i åket, turer ${o.turer || a.turer || 0}` : "ingen"; }));
  await ev(() => window.__vy.visaRuta(18.5, 29.5, true)); await shot('ko-gaster');
  for (let k = 0; k < 6 && (await ev(() => !!window.__R.namn)); k++) { await ev(() => window.__stang()); await pg.waitForTimeout(250); }
  // en större park
  await ev(() => { window.__S.mynt += 80000; window.__S.gem += 40; window.__S.stj = 3; window.__S.forsk.kand.push(...window.__lager.kvarAttForska()); if (!window.__S.karta.omr.includes('norr')) window.__S.karta.omr.push('norr'); window.__varld.lasVarld(); window.__lager.spara(true); });
  await tryck('nav_bygg'); await tryck('kat_vag');
  const vag = [];
  for (let y = 27; y >= 20; y--) vag.push([15, y]);
  await draRutor([[15, 28], ...vag]);
  await draRutor([[15, 25], [14, 25], [13, 25], [12, 25], [11, 25], [10, 25], [9, 25]]);
  await draRutor([[15, 25], [16, 25], [17, 25], [18, 25], [19, 25]]);
  await draRutor([[19, 25], [20, 25], [21, 25], [22, 25]]);
  await draRutor([[19, 32], [20, 32], [21, 32], [22, 32]]);
  await tryck('vag_klar');
  await tryck('kat_ak');
  await bygg('hjul', 17, 21);
  await bygg('kedjeflyg', 12, 21);
  await bygg('radiobil', 20, 21);
  await tryck('kat_spel');
  await bygg('lyckohjul', 8, 24);
  await bygg('ankdamm', 21, 24);
  await tryck('kat_stand');
  await bygg('popcorn', ...(await ev(() => { for (const y of [30, 29, 34, 35]) for (let x = 12; x < 24; x++) { const k = window.__varld.kanPlacera('popcorn', x, y); if (k.ok && k.vagOk !== false) return [x, y]; } return [16, 35]; })));
  await bygg('ballongstand', ...(await ev(() => { for (const y of [31, 33, 30, 29]) for (let x = 12; x < 24; x++) { const k = window.__varld.kanPlacera('ballongstand', x, y); if (k.ok && k.vagOk !== false) return [x, y]; } return [21, 31]; })));
  await tryck('kat_dekor');
  for (const [id, x, y] of [['lykta', 14, 26], ['lykta', 16, 26], ['lykta', 14, 31], ['korg', 16, 31], ['bank', 14, 24], ['slinga', 16, 24], ['blommor', 13, 26], ['trad', 9, 28], ['korsbar', 10, 28]]) await bygg(id, x, y);
  await tryck('placera_av'); await tryck('meny_stang');
  await ev(() => { for (const o of window.__S.karta.obj) o.klar = 0; window.__lager.anstall('mekaniker', 0); window.__lager.anstall('maskot', 0); window.__lager.anstall('maskot', 1); window.__lager.anstall('stadare', 2); });
  await logg('park byggd');
  // dra fungerar fortfarande: flytta den första städaren genom att dra till en annan väg
  { const nr = await ev(() => window.__S.personal[0].nr); await ev((nr) => window.__vy.satLage('pers', nr), nr);
    await draRutor([[15, 29], [15, 27], [15, 25]]);
    const hem = await ev((nr) => window.__S.personal.find((p) => p.nr === nr).hem, nr);
    console.log('  dragen till', JSON.stringify(hem), 'läge', await ev(() => window.__L.typ));
    if (!hem || hem[0] !== 15 || hem[1] !== 25) throw new Error('dra-placeringen hamnade fel: ' + JSON.stringify(hem)); }
  await ev(() => window.__vy.visaRuta(15.5, 28.5, true));
  await ev(() => window.__sim(40));
  await shot('park-dag');
  await ev(() => { window.__S.dygn = 0.6; window.__sim(3); });
  await shot('park-skymning');
  await ev(() => { window.__S.dygn = 0.76; window.__sim(3); });
  await shot('park-natt');
  await ev(() => window.__vy.visaRuta(15.5, 34, true));
  await shot('park-natt-entre');
  await ev(() => { window.__S.dygn = 0.2; window.__sim(20); });
  await ev(() => { const bort = ['vildamusen', 'forsranning', 'gokart', 'pizza', 'skjutbana', 'klocktorn', 'raketer', 'flygmatta', 'lekplats', 'souvenir'];
    window.__S.forsk.kand = window.__S.forsk.kand.filter((k) => !bort.includes(k)); window.__lager.startaForsk('gokart'); window.__lager.startaForsk('pizza'); });
  for (const [namn, data] of [['personal'], ['sok', { typ: 'mekaniker' }], ['pers', { p: { nr: -1 } }], ['mark'], ['uppdrag'], ['butik'], ['forsk', { fokus: 'vildamusen' }], ['obj', { n: 2 }]]) {
    await ev(([a, b]) => { if (a === 'pers') b = { p: window.__S.personal[0] }; window.__visa(a, b || {}); }, [namn, data]);
    await shot('ruta-' + namn);
    await ev(() => window.__stang()); await pg.waitForTimeout(250);
  }
  await logg('slut');
 }
} catch (e) { stopp = true; console.log('STOPP', e.message); await shot('stopp'); }
console.log(errs.length ? 'FEL:\n' + [...new Set(errs)].slice(0, 12).join('\n') : stopp ? 'STANNADE' : 'Inga fel');
await br.close(); srv.close();
process.exit(errs.length || stopp ? 1 : 0);
