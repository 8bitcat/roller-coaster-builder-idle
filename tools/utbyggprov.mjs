// Prov av utbyggnaderna i 1.1: node tools/utbyggprov.mjs [sv] [390 844 3] [del …]
// delar: sasong (s6), parad (s8), foto (s3), salj (s5). Utan del körs alla samtidigt i var sin sida.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const arg = process.argv.slice(2), lang = arg[0] || 'sv', W = +(arg[1] || 390), H = +(arg[2] || 844), Dp = +(arg[3] || 3);
const srv = await startServer(0), PORT = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
fs.mkdirSync('shots', { recursive: true });
const fel = [];
async function sida(namn, datum) {
  const cx = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: Dp, hasTouch: true }), pg = await cx.newPage();
  pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fel.push(namn + ': ' + m.text()); });
  pg.on('pageerror', (e) => fel.push(namn + ': PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  for (const [u, s] of [['stats', 204], ['appar', 503], ['coaster', 503]]) await pg.route(`**/${u}.8bitcat.io/**`, (r) => r.fulfill({ status: s, body: '' }));
  await pg.addInitScript((d) => { if (!sessionStorage.getItem('prov')) { localStorage.clear(); sessionStorage.setItem('prov', '1'); } if (d) window.__datum = d; }, datum);
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
  for (let k = 0; !(await pg.evaluate(() => !!(window.__G && window.__zon && window.__vy))); k++) { if (fel.length || k > 300) throw new Error('startar inte'); await pg.waitForTimeout(100); }
  const q = { pg, ev: (f, a) => pg.evaluate(f, a), shot: (n) => pg.screenshot({ path: `shots/utb-${lang}-${W}-${namn}-${n}.png` }),
    koll: (n, ok, info = '') => { console.log(ok ? '  ok ' : '  FEL', namn, n, info); if (!ok) fel.push(namn + ' ' + n); },
    stang: async () => { for (let k = 0; k < 8 && (await q.ev(() => !!window.__R.namn)); k++) { await q.ev(() => window.__stang()); await pg.waitForTimeout(120); } },
    tryck: async (id, v = 400) => { const p = await q.ev((i) => { const z = window.__zon(i); if (!z) return null; const r = document.getElementById('spel').getBoundingClientRect(), k = r.height / window.__V.H; return [(z.x + z.w / 2) * k, (z.y + z.h / 2) * k]; }, id); if (!p) throw new Error('hittar inte ' + id); await pg.mouse.click(...p); await pg.waitForTimeout(v); } };
  await q.ev(() => { const S = window.__S, V = window.__varld; S.guide.klar = true; S.sett.placera_hjalp = true; S.mynt = 90000; S.stj = 2; S.gava.sista = window.__lager.idag();
    for (let y = 30; y > 22; y--) V.laggVag(15, y); for (let x = 9; x < 23; x++) V.laggVag(x, 25);
    for (const [id, x, y] of [['glass', 12, 31], ['tekoppar', 19, 28], ['trad', 10, 27], ['trad', 11, 28], ['gran', 9, 29], ['buske', 13, 27], ['korsbar', 12, 29], ['hack', 13, 26]]) { if (!S.forsk.kand.includes(id)) S.forsk.kand.push(id); V.placera(id, x, y, x); }
    for (const o of S.karta.obj) o.klar = 0; S.karta.obj.find((o) => o.id === 'karusell').niva = 3; window.__sim(40); });
  return q;
}
const DELAR = {
  async sasong() {
    const q = await sida('sasong', '2027-01-10T12:00:00');
    await q.pg.waitForTimeout(1600); q.koll('säsongsrutan öppnas själv', await q.ev(() => window.__R.namn === 'sasong')); await q.shot('ruta');
    await q.tryck('sas_isbana', 700); await q.shot('placera');
    q.koll('isbanan går att placera', await q.ev(() => window.__L.typ === 'placera' && window.__L.id === 'isbana'));
    const gem = await q.ev(() => { const V = window.__varld, S = window.__S; window.__vy.satLage('titta'); for (const [id, x, y] of [['isbana', 16, 20], ['glogg', 12, 24], ['julgran', 13, 33], ['snogubbe', 17, 34]]) { for (let k = 0, xx = x; k < 60; k++) { const px = 8 + (xx - 8 + k) % 14, py = y + Math.floor(k / 14); const o = V.placera(id, px, py, 3); if (o) { o.klar = 0; break; } } } return S.gem; });
    const r = await q.ev(() => ['isbana', 'glogg', 'julgran', 'snogubbe'].map((id) => window.__lager.sasByggt(id)));
    q.koll('samlingen blir klar', r[3] && r[3].klar && (await q.ev(() => window.__S.gem)) === gem + 25, JSON.stringify(r.map((x) => x && x.har)));
    await q.ev(() => { window.__sim(30); window.__S.dygn = 0.3; }); await q.pg.waitForTimeout(500); await q.shot('vinter-dag');
    await q.ev(() => { window.__S.dygn = 0.8; }); await q.pg.waitForTimeout(400); await q.shot('vinter-natt'); await q.ev(() => { window.__S.dygn = 0.3; });
    await q.ev(() => window.__vy.zooma(true)); await q.pg.waitForTimeout(700); await q.shot('vinter-ut'); await q.ev(() => window.__vy.zooma(false));
    const d = await q.ev(() => ['2027-02-28T20:00', '2027-03-01T08:00', '2027-03-28T10:00', '2027-04-06T10:00', '2028-04-16T10:00', '2027-06-20T10:00', '2027-10-31T10:00', '2027-12-24T10:00', '2027-08-01T10:00'].map((x) => (window.__lager.sasongVid(new Date(x)) || {}).nyckel || '-').join(' '));
    q.koll('datumen', d === 'vinter2027 - pask2027 - pask2028 midsommar2027 halloween2027 vinter2028 -', d);
    for (const [x, n] of [['2027-03-28T10:00', 'pask'], ['2027-06-20T10:00', 'midsommar'], ['2027-10-31T10:00', 'halloween']]) { await q.ev((x) => { window.__datum = x; window.__lager.kollaSasong(); }, x); await q.stang(); await q.ev(() => window.__visa('sasong')); await q.pg.waitForTimeout(400); await q.shot(n); }
  },
  async parad() {
    const q = await sida('parad', '2027-08-01T12:00:00');
    await q.ev(() => { window.__lager.sokande('maskot'); window.__lager.anstall('maskot', 0); window.__sim(5); window.__S.dygn = 0.555; });
    const g = await q.ev(() => { for (let i = 0; i < 40; i++) window.__sim(0.1); return !!window.__P.parad; }); q.koll('paraden startar i skymningen', g);
    const st = await q.ev(() => { const P = window.__P; window.__sim(9); const s = P.gaster.filter((x) => x.paradNr); return [P.parad && P.parad.pos.filter(Boolean).length, s.length, P.gaster.length]; }); q.koll('besökarna stannar', st[1] > 0, JSON.stringify(st));
    await q.ev(() => { const p = window.__P.parad.pos.find(Boolean); window.__vy.visaRuta(p.x / 16, p.y / 16 + 1, true); }); await q.pg.waitForTimeout(250); await q.shot('tag'); await q.pg.waitForTimeout(2500); await q.shot('tag2');
    q.koll('paraden tar slut', await q.ev(() => { let k = 0; while (window.__P.parad && k++ < 80) window.__sim(1); return !window.__P.parad && window.__P.personal.every((p) => !p.parad); }));
    q.koll('bara en gång per dygn', await q.ev(() => { window.__S.dygn = 0.57; window.__sim(1); return !window.__P.parad; }));
  },
  async foto() {
    const q = await sida('foto', '2027-08-01T12:00:00');
    await q.ev(() => window.__visa('install')); await q.pg.waitForTimeout(400); await q.shot('meny'); await q.tryck('in_foto', 600); await q.shot('lage');
    await q.tryck('foto_ljus', 500); await q.shot('natt'); await q.tryck('foto_zoom', 800); await q.shot('ut');
    await q.tryck('foto_ta', 900); q.koll('bilden visas när den inte kan delas', await q.ev(() => !!document.querySelector('#foto img'))); await q.shot('tagen');
    const b = await q.ev(() => window.__G.senastFoto && window.__G.senastFoto.toDataURL('image/png').split(',')[1]); if (b) fs.writeFileSync(`shots/utb-${lang}-${W}-foto-BILD.png`, Buffer.from(b, 'base64')); q.koll('bilden finns', !!b);
    await q.pg.click('#foto button'); await q.tryck('foto_zoom', 700); await q.tryck('foto_stang', 500); q.koll('fotoläget stängs', await q.ev(() => !window.__G.foto && !!window.__zon('nav_bygg'))); await q.shot('efter');
  },
  async vader() {
    const q = await sida('vader', '2027-08-01T12:00:00');
    await q.ev(() => { const V = window.__varld, S = window.__S; S.forsk.kand.push('paraply', 'spokhus'); S.stj = 3; for (const id of ['spokhus', 'paraply']) { const p = V.bastaPlats(id, 15, 28); if (p) V.placera(id, ...p); } for (const o of S.karta.obj) o.klar = 0; window.__sim(40); window.__S.dygn = 0.2; });
    const r = await q.ev(() => { const P = window.__P, k = (id) => { const o = window.__S.karta.obj.find((x) => x.id === id); return o ? window.__sim$.attLage(o) : null; }; window.__sim$.borjaRegna(60); let par = 0; const ut = []; for (let i = 0; i < 12; i++) { window.__sim(3); ut.push(P.gaster.filter((g) => g.paraply).length); } return [P.vader.s, ut.join(' '), window.__S.karta.obj.map((o) => o.id).filter((x) => /spok|para/.test(x))]; });
    q.koll('regnet och paraplyerna', r[0] > 0.9 && Math.max(...r[1].split(' ').map(Number)) > 0, JSON.stringify(r)); await q.pg.waitForTimeout(300); await q.shot('regn');
    await q.ev(() => { window.__S.dygn = 0.8; }); await q.pg.waitForTimeout(300); await q.shot('regn-natt');
    q.koll('regnet slutar', await q.ev(() => { window.__S.dygn = 0.2; window.__sim(40); return window.__P.vader.s === 0 && window.__P.vader.typ === 'sol'; }));
  },
  async sjo() {
    const q = await sida('sjo', '2027-08-01T12:00:00');
    const r = await q.ev(() => { const V = window.__varld, S = window.__S; S.mynt = 5e6; S.stj = 4; S.karta.omr = ['start', 'vast', 'norr', 'topp']; for (const i of ['svanbatar', 'forsranning', 'piratskepp', 'piratflagga', 'skattkista']) S.forsk.kand.push(i); V.lasVarld();
      const ut = {}; ut.hinder = V.kanPlacera('forsranning', 14, 12).varfor; ut.tekopp = V.kanPlacera('tekoppar', 11, 1).varfor; for (let y = 20; y >= 0; y--) V.laggVag(15, y); ut.brygga = V.arVag(15, 3) && V.arVatten(15, 3);
      const a = V.placera('svanbatar', 9, 1); ut.svan = a && a.vid; const b = V.placera('forsranning', 17, 5); ut.fors = !!b && b.vid; for (let x = 8; x > 0; x--) V.laggVag(x, 32); for (let y = 31; y > 24; y--) V.laggVag(6, y);
      const p = V.placera('piratskepp', 16, 12); V.placera('piratflagga', 20, 12); V.placera('skattkista', 20, 13); ut.tema2 = V.tema(p).n; V.placera('piratflagga', 16, 11); ut.tema = V.tema(p).klar; window.__p = p.n; for (const o of S.karta.obj) o.klar = 0; window.__sim(5); window.__vy.visaRuta(15, 6, true); return ut; });
    q.koll('sjön, bryggan och temat', r.hinder === 'kravvatten' && r.tekopp === 'vatten' && r.brygga && r.svan && r.fors && r.tema2 === 2 && r.tema, JSON.stringify(r));
    await q.pg.waitForTimeout(400); await q.shot('topp'); await q.ev(() => window.__vy.visaRuta(4, 29, true)); await q.pg.waitForTimeout(300); await q.shot('damm');
    await q.ev(() => window.__visa('obj', { n: window.__p })); await q.pg.waitForTimeout(400); await q.shot('tema'); await q.stang();
    await q.ev(() => window.__visa('obj', { n: window.__S.karta.obj.find((o) => o.id === 'svanbatar').n })); await q.pg.waitForTimeout(400); await q.shot('vid'); await q.stang();
    await q.ev(() => { window.__vy.visaRuta(18, 13, true); window.__vy.zooma(true); }); await q.pg.waitForTimeout(700); await q.shot('ut');
  },
  async bana() {
    const q = await sida('bana', '2027-08-01T12:00:00');
    await q.ev(() => { const V = window.__varld, S = window.__S; S.karta.omr = ['start', 'vast', 'norr']; S.karta.obj = S.karta.obj.filter((o) => o.id === 'entre' || o.y > 24); V.lasVarld(); S.mynt = 9e5; S.forsk.kand.push('egenbana'); const kp = V.kanPlacera('egenbana', 11, 21); if (!kp.ok) throw new Error(JSON.stringify(kp)); window.__p = V.placera('egenbana', 11, 21).n; const o = V.hittaObj(window.__p); o.klar = 0; o.farg = 0; window.__sim(1); window.__visa('obj', { n: window.__p }); });
    await q.pg.waitForTimeout(500); await q.shot('obj-tom'); await q.tryck('bygg_spar', 700); await q.shot('rita-start');
    q.koll('spårläget', await q.ev(() => window.__L.typ === 'spar'));
    const punkt = (x, y) => q.ev(([x, y]) => { const r = document.getElementById('spel').getBoundingClientRect(), k = r.height / window.__V.H, [a, b] = window.__vy.tillSkarm(x * 16 + 8, y * 16 + 8); return [a * k, b * k]; }, [x, y]);
    const drag = async (l, ps) => { await q.tryck('spar_' + l, 150); let first = true; for (const p of ps) { const [a, b] = await punkt(...p); await q.pg.mouse.move(a, b); if (first) { await q.pg.mouse.down(); first = false; } await q.pg.waitForTimeout(40); } await q.pg.mouse.up(); await q.pg.waitForTimeout(120); };
    await drag('backe', [[14, 21], [15, 21], [16, 21]]); await drag('rakt', [[17, 21]]); await drag('rakt', [[17, 20], [17, 19]]);
    q.koll('spåret dras med fingret', (await q.ev(() => window.__varld.hittaObj(window.__p).spar.join(' '))) === '14,21,1 15,21,1 16,21,1 17,21,0 17,20,0 17,19,0', await q.ev(() => window.__varld.hittaObj(window.__p).spar.join(' ')));
    await q.shot('rita-mitt');
    const m = await q.ev(() => { const S = window.__S; const o = window.__varld.hittaObj(window.__p); return [S.mynt, o.spar.length]; });
    await q.tryck('spar_angra', 200); q.koll('ångra ger pengarna tillbaka', await q.ev(([a, n]) => window.__varld.hittaObj(window.__p).spar.length === n - 1 && window.__S.mynt > a, m));
    await drag('fall', [[17, 19]]); await drag('rakt', [[17, 18]]);
    await q.tryck('spar_klar', 1600); await q.shot('klar');
    const r = await q.ev(() => { const o = window.__varld.hittaObj(window.__p), b = window.__bana.bana(o); return { klar: window.__bana.banKlar(o), n: b.n, sp: b.spanning, int: b.intensitet, ill: b.illamaende, pris: b.def.pris, sek: b.def.sek, kap: b.def.kap, spar: o.spar.join(' ') }; });
    q.koll('slut ihop', r.klar, JSON.stringify(r));
    await q.ev(() => window.__vy.satLage('titta')); await q.ev(() => window.__visa('obj', { n: window.__p })); await q.pg.waitForTimeout(500); await q.shot('obj'); await q.stang();
    // en större bana med höga fall, över gången
    const st = await q.ev(() => { const V = window.__varld, B = window.__bana, o = V.hittaObj(window.__p); V.kortaSpar(o, 0, 1); window.__S.mynt = 9e5; let x = 14, y = 21, dx = 1, dy = 0; const ut = [];
      const g = (s) => { for (const c of s) { if ('NOSV'.includes(c)) { [dx, dy] = { N: [0, -1], O: [1, 0], S: [0, 1], V: [-1, 0] }[c]; continue; } const n = o.spar.length ? [o.spar.at(-1)[0] + dx, o.spar.at(-1)[1] + dy] : [x, y]; const k = V.laggSpar(o, ...n, { u: 1, r: 0, n: -1, b: -2 }[c]); if (!k.ok) ut.push(c + ':' + n + ':' + k.varfor); } };
      g('OuuuuurNrrrVrbbruurNrrVrbbrurr'); const s = V.slutHem(o); const b = B.bana(o); return { ut, s, klar: B.banKlar(o), n: b.n, h: b.hogst, fall: b.storst, sp: b.spanning, int: b.intensitet, ill: b.illamaende, pris: b.def.pris, sek: b.def.sek, kap: b.def.kap, v: b.vmax.toFixed(1), spar: o.spar.join(' ') }; });
    q.koll('stor bana', st.klar, JSON.stringify(st));
    await q.ev(() => { const o = window.__varld.hittaObj(window.__p); window.__vy.visaRuta(13, 18, true); const f = window.__varld.startKo; window.__sim(30); });
    await q.pg.waitForTimeout(500); await q.shot('stor1'); await q.ev(() => window.__sim(4)); await q.pg.waitForTimeout(200); await q.shot('stor2');
    await q.ev(() => window.__sim(40)); const k = await q.ev(() => { const o = window.__varld.hittaObj(window.__p); const a = window.__sim$.attLage(o); return [a && a.fas, a && a.aker.length, (o.ko || []).length]; }); q.koll('besökarna åker', k[0] === 'kor' && k[1] > 0, JSON.stringify(k));
    await q.ev(() => { window.__S.dygn = 0.8; }); await q.pg.waitForTimeout(400); await q.shot('stor-natt');
    const f = await q.ev(() => { const V = window.__varld, B = window.__bana, S = window.__S, o = V.hittaObj(window.__p), ut = {}; const h2 = B.rutor(o).find((r) => Math.min(r.h0, r.h1) >= 2), h0 = B.rutor(o).find((r) => Math.max(r.h0, r.h1) === 0);
      ut.under = V.laggVag(h2.x, h2.y) && V.arVag(h2.x, h2.y); ut.lagt = V.laggVag(h0.x, h0.y) === true; ut.kvar = B.banKlar(o); ut.trad = V.kanPlacera('trad', h2.x, h2.y).ok; V.rivPa?.(h2.x, h2.y);
      const fx = o.x, m0 = S.mynt, r = V.kanFlytta(o, o.x, o.y - 2); ut.kanFlytta = r.ok || r.varfor; if (r.ok) { V.flytta(o, o.x, o.y - 2); ut.klarEfter = B.banKlar(o); } ut.funk = Object.keys(V).filter((k) => /riv/i.test(k)).join(); return ut; });
    q.koll('väg under hög bana, flytt', f.under && !f.lagt && f.kvar && !f.trad && (f.kanFlytta !== true || f.klarEfter), JSON.stringify(f));
  },
  async kop() {
    const q = await sida('kop', '2027-08-01T12:00:00');
    await q.ev(() => { const S = window.__S; S.gem = 900; S.mynt = 5000; S.stj = 3; window.__visa('obj', { n: S.karta.obj.find((o) => o.id === 'tekoppar').n }); });
    await q.pg.waitForTimeout(400); await q.shot('obj'); await q.tryck('guld_obj', 500); await q.shot('guld'); await q.tryck('guld_kop', 900);
    q.koll('guldet köps och kostar 50', await q.ev(() => window.__S.gem === 850 && window.__S.karta.obj.find((o) => o.id === 'tekoppar').guld)); await q.shot('guld-kartan');
    await q.ev(() => window.__visa('park')); await q.pg.waitForTimeout(300); await q.shot('park'); await q.tryck('vip', 400); await q.shot('vip'); const m0 = await q.ev(() => window.__S.mynt); await q.tryck('vip_ja', 500);
    q.koll('kändisen kommer och betalar', await q.ev((m) => !!window.__P.vip && window.__S.gem === 825 && window.__S.mynt > m, m0)); await q.ev(() => window.__sim(9)); await q.pg.waitForTimeout(300); await q.ev(() => { const v = window.__P.vip; window.__vy.visaRuta(v.x / 16, v.y / 16, true); }); await q.pg.waitForTimeout(300); await q.shot('vip-kartan');
    q.koll('kändisen går hem', await q.ev(() => { window.__sim(245); return !window.__P.vip; }));
    await q.shot('efter-vip'); await q.stang(); await q.ev(() => window.__visa('sok', { typ: 'stadare' })); await q.pg.waitForTimeout(300); await q.tryck('topp_sok', 400); await q.shot('sok'); q.koll('de bästa sökande', await q.ev(() => window.__S.sok.stadare.every((a) => a.s[0] + a.s[1] >= 7) && window.__S.gem === 820)); await q.stang();
    await q.ev(() => { window.__S.fyr = Date.now() - 2 * 36e5; window.__visa('fyr'); }); await q.pg.waitForTimeout(300); await q.shot('fyr'); await q.tryck('fyr_gem', 400); q.koll('fyrverkeriet för 10', await q.ev(() => window.__S.gem === 810 && window.__lager.myntFaktor() === 2 && window.__lager.fyrOm() < 4.1 * 36e5));
    await q.ev(() => { window.__stang(); window.__visa('mark'); }); await q.pg.waitForTimeout(300); await q.shot('mark'); await q.tryck('mark_mogul', 400); await q.shot('mogul'); await q.stang();
    await q.ev(() => { window.__S.erbj.mogul = Date.now(); window.__visa('butik'); }); await q.pg.waitForTimeout(300); await q.shot('butik'); await q.stang();
    await q.ev(() => { window.__S.mynt = 5; window.__visa('obj', { n: window.__S.karta.obj.find((o) => o.id === 'karusell').n }); }); await q.pg.waitForTimeout(300); await q.tryck('uppgr', 300); await q.stang(); await q.pg.waitForTimeout(400); await q.shot('saknas'); q.koll('knappen Dubbla mynten', await q.ev(() => !!window.__zon('saknas_guld')));
    await q.ev(() => { window.__lager.geProdukt('mogul'); const V = window.__varld; window.__S.mynt = 1e6; let x = 9; for (const id of ['guldstaty', 'guldlykta', 'guldhast', 'guldgran', 'guldagg', 'guldpumpor']) V.placera(id, x++, 33, 1); V.placera('guldfontan', 9, 35, 1); V.placera('guldstang', 12, 35, 1); const p = V.bastaPlats('karusell', 20, 33); V.placera('karusell', ...p); for (const o of window.__S.karta.obj) o.klar = 0; for (const k of ['stadare', 'mekaniker']) { window.__lager.sokande(k); window.__lager.anstall(k, 0); } window.__sim(3); window.__vy.visaRuta(15, 32, true); });
    await q.pg.waitForTimeout(500); await q.shot('mogul-park'); q.koll('bonusen 300', await q.ev(() => window.__S.gem === 810 + 1800), await q.ev(() => window.__S.gem));
    await q.ev(() => { window.__datum = '2027-01-10T12:00:00'; window.__lager.kollaSasong(); });
  },
  async van() {
    const q = await sida('van', '2027-08-01T12:00:00'), cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    let uppladdad = null, gillat = 0, gillor = ['Merry Boss 12'];
    await q.pg.unroute('**/coaster.8bitcat.io/**'); await q.pg.route('**/coaster.8bitcat.io/**', async (r) => {
      const u = new URL(r.request().url()), b = JSON.parse(r.request().postData() || '{}'), ok = (j) => r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(j) });
      if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      const vanner = [['111111', 'Sunny Captain 42', 5, true], ['222222', 'Dizzy Mechanic 77', 3, false], ['333333', 'Lucky Rider 10', 2, true], ['444444', 'Zippy Clown 55', 1, true]].map(([kod, namn, rang, park], i) => ({ kod, namn, rang, park, inne: !i, streak: 1, idag: null }));
      if (u.pathname === '/vanner') return ok({ kod: '123456', vanner }); if (u.pathname === '/reg') return ok({ kod: '123456' });
      if (u.pathname === '/park' && b.park) { uppladdad = b.park; return ok({ ok: true }); }
      if (u.pathname === '/park') { const kod = u.searchParams.get('kod'); return ok(kod === '333333' ? { ok: false, fel: 'tom' } : kod === '444444' ? { ok: true, namn: 'x', park: { vag: 'x', obj: [] } } : { ok: true, namn: 'Sunny Captain 42', park: { ...uppladdad, stj: 4, mogul: 1, obj: [...uppladdad.obj, { id: 'skurk', x: 1, y: 1 }, { id: 'hjul', x: 9, y: 32, niva: 3, guld: 1, ko: [[10, 34], [99, 1]] }, { id: 'trad', x: 90, y: 2 }] }, gillad: false }); }
      if (u.pathname === '/gilla') { gillat++; return ok({ ok: true, ny: true }); } if (u.pathname === '/gillor') { const n = gillor; gillor = []; return ok({ ok: true, namn: n }); }
      return ok({ ok: true });
    });
    await q.ev(() => { window.__lager.sokande('maskot'); window.__lager.anstall('maskot', 0); window.__visa('vanner'); }); await q.pg.waitForTimeout(900); await q.shot('lista'); await q.stang();
    await q.ev(() => { window.__lager.spara(true); }); const m0 = await q.ev(() => window.__S.mynt); await q.ev(() => window.__H.skickaVecka()); await q.pg.waitForTimeout(700); await q.shot('gillad');
    q.koll('parken skickas till servern', !!uppladdad && uppladdad.obj.length > 8 && uppladdad.vag.length === 1280, uppladdad && JSON.stringify(uppladdad).length + ' tecken'); q.koll('gillningen ger mynt', (await q.ev(() => window.__S.mynt)) >= m0 + 128);
    const fore = await q.ev(() => JSON.stringify([window.__S.karta, window.__S.personal, window.__S.stj, window.__S.gem]));
    await q.ev(() => window.__visa('vanner')); await q.pg.waitForTimeout(500); await q.tryck('besok_111111', 1500);
    q.koll('besöket öppnas, med bara kända saker', await q.ev(() => window.__lager.paBesok() && window.__S.stj === 4 && window.__S.karta.obj.some((o) => o.id === 'hjul' && o.ko.length === 1) && !window.__S.karta.obj.some((o) => o.id === 'skurk' || o.x > 31))); await q.shot('besok');
    await q.ev(() => window.__vy.zooma(true)); await q.pg.waitForTimeout(700); await q.shot('ut'); await q.ev(() => window.__vy.zooma(false)); await q.pg.waitForTimeout(500);
    await q.tryck('besok_gilla', 500); await q.shot('gilla'); q.koll('gillningen skickas en gång', gillat === 1);
    q.koll('inget sparas under besöket', await q.ev(() => { window.__sim(30); window.__lager.spara(true); return JSON.parse(localStorage.getItem('coaster.spar')).stj === 2; }));
    await q.tryck('besok_hem', 900); q.koll('den egna parken är orörd', fore === await q.ev(() => JSON.stringify([window.__S.karta, window.__S.personal, window.__S.stj, window.__S.gem])) || (await q.ev(() => window.__S.stj === 2 && !window.__S.karta.obj.some((o) => o.id === 'hjul')))); await q.shot('hemma');
    await q.stang(); await q.ev(() => window.__H.besokVan({ kod: '333333', namn: 'Lucky Rider 10' })); await q.pg.waitForTimeout(500); await q.shot('tom'); q.koll('en vän utan park', await q.ev(() => !window.__lager.paBesok()));
    await q.ev(() => window.__H.besokVan({ kod: '444444', namn: 'x' })); await q.pg.waitForTimeout(500); q.koll('en trasig park visas inte', await q.ev(() => !window.__lager.paBesok()));
    await q.ev(() => window.__H.besokVan({ kod: '111111', namn: 'Sunny Captain 42' })); await q.pg.waitForTimeout(900); const g = await q.ev(() => { const g0 = window.__S.gem; window.__lager.geProdukt('ficka'); return [g0, window.__S.gem, window.__lager.paBesok(), JSON.parse(localStorage.getItem('coaster.spar')).gem]; });
    await q.pg.waitForTimeout(400); q.koll('ett köp under besöket hamnar hemma', g[1] > g[0] && !g[2] && g[3] === g[1] && await q.ev(() => !!window.__zon('nav_bygg')), JSON.stringify(g));
  },
  async scen() {
    const q = await sida('scen', '2027-08-01T12:00:00');
    // roboten: bygger billigast först nära vägen, plockar, lagar och anställer
    await q.ev(() => { window.__bot = (max) => {
      const S = window.__S, V = window.__varld, L = window.__lager, m = window.__sim$, P = window.__P; let i = 0;
      const ratt = ['toalett', 'dricka', 'glass', 'popcorn', 'bank', 'korg', 'svanbatar', 'tekoppar', 'hoppborg', 'radiobatar', 'svanbatar', 'karusell', 'hjul', 'kedjeflyg', 'ballongkarusell', 'toalett', 'radiobatar', 'spokhus', 'bank', 'korg', 'glass', 'dricka'];
      for (let t = 0; t < max; t += 2) {
        for (const o of S.karta.obj) o.klar = 0; window.__sim(2); for (const o of S.karta.obj) m.laga(o); for (const k of P.skrap.slice(0, 2)) m.plocka(k);
        if (S.scen.id === 'natt' && S.karta.obj.filter((o) => o.id === 'lykta').length < 15 && S.mynt > 400) { const p = V.bastaPlats('lykta', 5 + (t * 7) % 17, 33); if (p) V.placera('lykta', ...p); }
        const id = ratt[i % ratt.length], vat = ['svanbatar', 'radiobatar'].includes(id);
        if (!L.kand(id) || (['bank', 'korg'].includes(id) && S.karta.obj.filter((o) => o.id === id).length > 7)) { i++; continue; } if (L.antal('stadare') < 3 && S.mynt > 700) L.anstall('stadare', 0);
        if (S.mynt >= L.byggKost(id)) { const p = (vat && V.bastaPlats(id, 12 + (i % 3) * 5, 12, 5)) || V.bastaPlats(id, 15, 30, 16); if (p) V.placera(id, ...p); i++; }
        if (L.scenKlart(m.parkLage())) return [t, +S.scen.d.toFixed(2)];
      } return ['nej', JSON.stringify(L.scenDef().krav.map((k) => L.kravLage(k, m.parkLage()))), S.mynt]; }; });
    await q.ev(() => { window.__S.stj = 3; window.__visa('mark'); }); await q.pg.waitForTimeout(400); await q.shot('mark'); await q.tryck('mark_scen', 500); await q.shot('lista');
    const hemma = await q.ev(() => [window.__S.karta.obj.length, window.__S.mynt]);
    for (const id of ['strand', 'gammal', 'natt']) {
      await q.ev((i) => { if (!window.__R.namn) window.__visa('scen'); void i; }, id); await q.pg.waitForTimeout(350);
      if (id === 'strand') await q.tryck('scen_strand', 600); else await q.ev((i) => window.__H.scenStart(i), id);
      await q.pg.waitForTimeout(700); await q.ev(() => window.__sim(15)); await q.shot(id + '-start'); await q.ev(() => window.__vy.zooma(true)); await q.pg.waitForTimeout(700); await q.shot(id + '-ut'); await q.ev(() => window.__vy.zooma(false));
      await q.pg.waitForTimeout(500); await q.tryck('nasta_stj', 400); await q.shot(id + '-mal'); await q.stang();
      if (id === 'strand') { await q.ev(() => { window.__visa('uppdrag'); }); await q.pg.waitForTimeout(300); await q.tryck('scen_hem', 700); q.koll('hem och tillbaka', await q.ev((h) => !window.__S.scen && window.__S.karta.obj.length === h[0] && !!window.__S.scenPaus, hemma)); await q.ev(() => window.__H.scenStart('strand')); q.koll('parken väntade', await q.ev(() => window.__S.scen.id === 'strand' && window.__S.scen.d > 0.01 && !window.__S.scenPaus)); }
      if (id === 'strand') await q.ev(() => { for (let x = 9; x < 23; x++) window.__varld.laggVag(x, 25); });
      const r = await q.ev(() => window.__bot(3600)); console.log('   ', id, 'roboten', JSON.stringify(r)); q.koll(id + ' går att klara', r[0] !== 'nej', JSON.stringify(r));
      await q.pg.waitForTimeout(2600); await q.shot(id + '-klar'); const kl = await q.ev(() => window.__R.namn); if (r[0] !== 'nej') q.koll(id + ' medaljen visas', kl === 'scenklar', kl);
      if (kl === 'scenklar') await q.tryck('scenklar_kvar', 400); await q.shot(id + '-park'); await q.stang(); await q.ev(() => window.__H.scenHem()); await q.pg.waitForTimeout(900); await q.stang();
    }
    q.koll('hemmaparken är kvar', await q.ev((h) => window.__S.karta.obj.length === h[0] && window.__S.mynt >= h[1], hemma), await q.ev(() => JSON.stringify([window.__S.medalj, window.__S.gem, window.__S.mynt])));
    await q.ev(() => window.__visa('scen')); await q.pg.waitForTimeout(400); await q.shot('lista2'); q.koll('palmen går att bygga hemma', await q.ev(() => window.__lager.kand('palm') && !window.__lager.kand('vrak')));
  },
  async salj() {
    const q = await sida('salj', '2027-08-01T12:00:00');
    await q.ev(() => { window.__S.stj = 5; window.__S.gem = 77; window.__S.forsk.kand.push('hjul'); window.__lager.sokande('stadare'); window.__lager.anstall('stadare', 0); window.__visa('uppdrag'); }); await q.pg.waitForTimeout(400); await q.shot('uppdrag');
    await q.tryck('salj', 500); await q.shot('ruta'); await q.tryck('salj_ja', 1700); await q.shot('ny');
    const s = await q.ev(() => { const S = window.__S; return [S.stj, S.rykte, S.parker, S.mynt, S.gem, S.personal.length, S.forsk.kand.includes('hjul'), S.karta.obj.length, window.__lager.ryktF()]; });
    q.koll('parken börjar om med ryktet', s[0] === 0 && s[1] === 5 && s[2] === 1 && s[4] === 77 && s[5] === 0 && s[6] && s[8] === 1.5, JSON.stringify(s));
    await q.stang(); await q.ev(() => { window.__sim(60); window.__visa('park'); }); await q.pg.waitForTimeout(400); await q.shot('park');
    q.koll('besökarna kommer till den nya parken', await q.ev(() => window.__P.gaster.length > 3 && window.__P.inkomst.some((x) => x[1] > 0)));
  },
};
const vilka = arg.slice(4).length ? arg.slice(4) : Object.keys(DELAR);
await Promise.all(vilka.map((d) => DELAR[d]().catch((e) => fel.push(d + ' STOPP ' + e.message))));
console.log(fel.length ? 'FEL: ' + fel.join('\n') : 'Inga fel');
await br.close(); srv.close(); process.exit(fel.length ? 1 : 0);
