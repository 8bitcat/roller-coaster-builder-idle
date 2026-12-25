// Roller Coaster Builder: Idle – spelets nav. Här möts parken, kartan, menyerna, ljudet och appen.
// Du ärver Brightpier: en äng med en entré, en väg och en gammal karusell. Lägg ut vägar, attraktioner, stånd, spel,
// bänkar, papperskorgar, lyktor och träd. Anställ städare, mekaniker och maskotar. Dygnet går runt, och på natten lyser
// parken. Skärmen uppifrån: träskylten (meny, mynt, ädelstenar, stjärnor), raden med nästa stjärna och märkena, parken
// (dra för att se mer), en infolist och längst ner verktygslådan eller byggmenyn.
import { VERSION, WEB, APP_STORE_ID, BUNDLE, STATS_APP as APPNAMN } from './config.js';
import * as skarm from './skarm.js';
import { ikon, stor } from './grafik.js';
import * as lager from './lager.js';
import * as D from './data.js';
import { scenKarta } from './scen.js';
import { packa, rensa } from './besok.js';
import * as varld from './varld.js';
import * as sim from './sim.js';
import { P } from './sim.js';
import * as vy from './vy.js';
import { KAM, LAGE, GFX } from './vy.js';
import { himmel } from './natt.js';
import * as banModul from './bana.js';
import { bana, banKlar } from './bana.js';
import * as rutor from './rutor.js';
import * as ljud from './ljud.js';
import * as guide from './guide.js';
import * as butik from './shop.js';
import * as notiser from './notify.js';
import { happyMoment as gladStund } from './rate.js';
import { shareInvite as delaKod, delaBild } from './share.js';
import { vanner as kompisar } from './vanner.js';
import * as uppd from './appupdate.js';
import { T, tal } from './sprak.js';

const { g, V, PAL, rect, px, bild, panel, skriv, textW, zon, stapel, prick, knapp } = skarm;
const { S } = lager;
const { visa, stang, oppen, R } = rutor;

uppd.startaAppuppdatering();
function mat(h) { if (lager.paBesok() && !/^van_/.test(h)) return; try { if (window.stats8) window.stats8.h(h); } catch { /* utan nät */ } }
try { if (window.stats8) window.stats8.start(APPNAMN, { version: VERSION, befintlig: false, forsta: new Date(S.skapad).toISOString().slice(0, 10) }); } catch { /* ok */ }
await vy.laddaGrafik();
varld.lasVarld(); scenSkrap();

if (!S.nick) {
  const forled = ['Happy', 'Loopy', 'Sunny', 'Lucky', 'Speedy', 'Breezy', 'Giddy', 'Jolly', 'Sparkly', 'Dizzy', 'Merry', 'Zippy'];
  const efterled = ['Rider', 'Builder', 'Looper', 'Clown', 'Ringmaster', 'Mechanic', 'Captain', 'Juggler', 'Dreamer', 'Boss'];
  const valj = (l) => l[(Math.random() * l.length) | 0];
  S.nick = [valj(forled), valj(efterled), 10 + ((Math.random() * 90) | 0)].join(' ');
  lager.spara();
}
const dagarBorta = (() => {
  const sist = S.dagar.at(-1);
  if (!sist || sist === lager.idag()) return 0;
  return Math.round((Date.parse(lager.idag() + 'T12:00') - Date.parse(sist + 'T12:00')) / 864e5);
})();
lager.markeraDag();
if (!S.sett.ab) { S.sett.ab = true; mat('ab_' + S.ab); lager.spara(); }

const spel = { mynt: { flyger: [], iLuften: 0, visat: null, studs: 0 }, meddelande: null, kompisar: [], topplista: null, flerSpel: [], versionsrad: '', siffror: [], kassaT: 0, skrikT: 0,
  meny: false, kat: 'ak', katFore: 'ak', mrull: 0, mrull0: null, vagNu: 0, fyr: [], fest: [],
  drag: null, angra: [], senast: 0 };   // vägläget: rutorna i dragningen som pågår, dragningar att ångra, och hur många rutor den senaste fick
Object.assign(window, { __G: spel, __S: S, __R: R, __P: P, __K: KAM, __L: LAGE });
function oppnaLank(url) {
  const webb = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
  try { if (webb && webb.open) return webb.open({ url }); } catch { /* faller tillbaka */ }
  window.open(url, '_blank');
}
function meddela(s, farg = PAL.vit, extra = {}) { spel.meddelande = Object.assign({ s, farg, t: performance.now(), d: 2.8 }, extra); }
function siffra(x, y, s, farg = PAL.gul1) { if (spel.siffror.length < 24) spel.siffror.push({ x, y, s, farg, t: 0 }); }
function spelaMusik() { ljud.musik(P.parad ? 'parad' : P.natt > 0.5 ? 'skog' : 'piren'); }
const forsta = (nyckel) => { if (S.sett[nyckel]) return false; S.sett[nyckel] = true; lager.spara(); return true; };
const namnPa = (id) => T(D.KATALOG[id].namn);

// ---------- fler parker: åk dit, kolla målen, åk hem ----------
function scenSkrap() { if (S.scen?.id === 'gammal' && !S.scen.klar) sim.stokigt(Math.max(0, 25 - S.scen.stadat), ['papper', 'burk', 'strut', 'glass']); }
function bytPark() {   // allt på skärmen hör till den gamla parken
  R.ko.length = 0; stang(); spel.meny = false; spel.kat = 'ak'; vy.satLage('titta'); varld.lasVarld(); sim.nollstall(); scenSkrap();
  Object.assign(spel, { siffror: [], angra: [], drag: null, meddelande: null }); spel.mynt.visat = null; vy.zooma(false); vy.tillEntren();
  spel.svep = performance.now();
}
function scenStart(id) {
  if (!lager.scenStart(id, scenKarta(id))) return;
  bytPark(); mat('scen_start_' + id); ljud.spela('unlock');
  const s = lager.scenDef(); meddela(T(['Welcome to {0}! Tap the goal at the top.', 'Välkommen till {0}! Tryck på målet högst upp.'], T(s.namn)), PAL.gul0, { d: 5 });
}
function scenHem() {
  const klart = S.scen?.klar, id = S.scen?.id, res = lager.scenHem();
  bytPark(); mat((klart ? 'scen_hem_' : 'scen_paus_') + id); ljud.spela('page');
  if (res && res.summa && res.sek > 120) setTimeout(() => visa('bort', { res }), 500);
}
function kollaScen() {
  if (oppen() || spel.foto || !lager.scenKlart(sim.parkLage())) return;
  const dag = Math.max(1, Math.ceil(S.scen.d)), v = lager.scenVinst(); mat(`scen_klar_${v.id}_${v.n}`);
  ljud.spela('cheer'); fest(); spel.meny = false; vy.satLage('titta');
  setTimeout(() => visa('scenklar', { ...v, dag }), 900);
}

// ---------- besök hos en vän ----------
let hamtar = false, turerVid = S.turer;
async function besokVan(v) {
  if (hamtar || lager.paBesok()) return;
  hamtar = true; meddela(T(['On the way to {0} …', 'På väg till {0} …'], v.namn), PAL.vit, { d: 5 });
  const r = await kompisar.park(v.kod, lager.idag()); hamtar = false;
  if (!r || !r.ok) { mat('van_besok_fel'); meddela(r && r.fel === 'tom' ? T(['{0} has no park to show yet.', '{0} har ingen park att visa än.'], v.namn) : utanNat(), PAL.ora0); return; }
  const p = rensa(r.park);
  if (!p || guide.guideAktiv()) { meddela(T(['The park could not be shown.', 'Parken gick inte att visa.']), PAL.ora0); return; }
  if (spel.foto) spel.foto = null;
  lager.besokStart(p); spel.besok = { kod: v.kod, namn: v.namn, gillad: !!r.gillad };
  try { bytPark(); for (let i = 0; i < 60; i++) sim.uppdatera(0.5); } catch (e) { console.warn('besök', e); besokHem(); return; }
  mat('van_besok'); ljud.spela('unlock');
}
// hem igen. Kan också ske av sig själv: ett köp som blir klart avslutar besöket (lager.geProdukt)
function besokHem() {
  lager.besokSlut(); spel.besok = null; bytPark(); turerVid = S.turer;
  for (let i = 0; i < 40; i++) sim.uppdatera(0.5);
}
function gillaPark() {
  const B = spel.besok; if (!B || B.gillad) return;
  B.gillad = true; mat('van_gilla'); ljud.spela('levelup'); fest();
  const [x, y] = vy.tillKarta(V.W / 2, V.H / 2); for (let i = 0; i < 9; i++) siffra(x + (i - 4) * 11, y + ((i * 37) % 40) - 10, '♥', i % 2 ? PAL.rod1 : PAL.rod0);
  kompisar.gilla(B.kod, lager.idag());
}
function ritaBesok(t, dt) {
  const B = spel.besok, kh = KNAPP_H(), by = V.H - V.bot - kh - 6, topp = V.top + SKYLT_H + 8;
  rect(0, 0, V.W, V.H, PAL.plo4);
  vy.vy(topp, by - 5); vy.rita(t, dt); ritaFyrverkeri(dt, topp, by - 5); ritaSiffror(dt);
  tra(0, 0, V.W, topp); rect(0, topp - 1, V.W, 1, PAL.kontur);
  panel(6, V.top + 3, V.W - 12, 29);
  const n = P.gaster.length, pct = n ? Math.round(100 * P.glada / n) : 0;
  let s = B.namn; while (textW(s) > V.W - 90 && s.length > 4) s = s.slice(0, -1);
  skriv(s, 13, V.top + 8, { color: PAL.ink }); skriv('★'.repeat(S.stj), V.W - 13, V.top + 8, { align: 'r', color: PAL.gul3 });
  skriv(T(['{0} visitors · {1}% happy', '{0} besökare · {1} % glada'], n, pct), 13, V.top + 19, { color: PAL.ink2 });
  tra(0, by - 5, V.W, V.H - by + 5); rect(0, by - 5, V.W, 1, PAL.kontur);
  const w = Math.floor((V.W - 16) / 2);
  knapp('besok_gilla', 6, by, w, kh, B.gillad ? T(['Liked', 'Gillad']) + ' ♥' : T(['Like', 'Gilla']) + ' ♥', gillaPark, { farg: 'gron', av: B.gillad, ljud: null });
  knapp('besok_hem', 10 + w, by, w, kh, T(['Go home', 'Åk hem']), () => { mat('van_hem'); besokHem(); ljud.spela('page'); visa('vanner'); }, { farg: 'papp', ljud: null });
  if (vy.kanZooma()) knapp('besok_zoom', V.W - kh - 4, topp + 4, kh, kh, vy.utzoomad() ? '+' : '–', () => vy.zooma(!vy.utzoomad()), { farg: 'papp', ljud: 'tap' });
}
// min park till servern så att vännerna ser den som den är nu: bara när jag har vänner, när något har ändrats och högst var tionde minut
let parkT = 0, parkSand = '';
async function skickaPark(nu = false) {
  if (lager.paBesok() || guide.guideAktiv() || !((kompisar.cachad() || {}).vanner || []).length || (!nu && Date.now() - parkT < 6e5)) return;
  const h = S.hem || S, p = packa(h.karta, h.personal, S.stj, lager.ager('mogul')), s = JSON.stringify(p);
  if (s === parkSand) return;
  parkT = Date.now(); if (await kompisar.sparaPark(p)) parkSand = s;
}
// vänner som har gillat parken sedan sist: 50 mynt var, mer med fler stjärnor
async function hamtaGillor() {
  if (document.hidden || lager.paBesok() || guide.guideAktiv() || !((kompisar.cachad() || {}).vanner || []).length) return;
  tackaGillor(await kompisar.gillor());
}
function tackaGillor(namn) {
  if (!namn.length) return;
  if (lager.paBesok()) { setTimeout(tackaGillor, 1500, namn); return; }   // efter besöket
  const m = Math.round(D.GILLA_MYNT * lager.skala()) * namn.length; lager.hemMynt(m); lager.spara(true); mat('van_gillad'); ljud.spela('gift');
  meddela(namn.length === 1 ? T(['{0} liked your park! +{1} coins', '{0} gillade din park! +{1} mynt'], namn[0], tal(m)) : T(['{0} friends liked your park! +{1} coins', '{0} vänner gillade din park! +{1} mynt'], namn.length, tal(m)), PAL.gul0, { d: 6 });
}

// ---------- parken ----------
sim.simHandelser({
  betalt(o, summa) {
    lager.geMynt(summa);
    const [x, y] = vy.mittPa(o);
    siffra(x, y - 10, '+' + tal(summa));
    const nu = performance.now();
    if (nu - spel.kassaT > 350) { spel.kassaT = nu; ljud.spela('kassa'); }
    if (forsta('forsta_vinst')) mat('forsta_vinst');
    kollaGuideMynt();
  },
  skrik(o) {
    const nu = performance.now();
    if (nu - spel.skrikT < 1500 || !['bergbana', 'drakbergbana', 'stockranna', 'falltorn', 'piratskepp', 'radiobil', 'egenbana', 'vildamusen'].includes(o.id)) return;
    if (!synlig(o)) return;
    spel.skrikT = nu; ljud.spela(o.id === 'drakbergbana' ? 'vral' : o.id === 'stockranna' ? 'plask' : 'skrik', { ton: 0.9 + Math.random() * 0.3 });
  },
  trasig(o) {
    ljud.spela('warn'); mat('trasig');
    if (forsta('trasig')) meddela(T(['The {0} broke down! Tap it and fix it, or hire a mechanic under Staff. Left alone it takes over a minute.', '{0} gick sönder! Tryck på den och laga, eller anställ en mekaniker under Personal. Annars tar det över en minut.'], namnPa(o.id)), PAL.ora1, { d: 5 });
  },
  lagad(o, sjalv) { if (spel.besok) return;  if (synlig(o) || sjalv) ljud.spela(sjalv ? 'levelup' : 'pling'); vy.effektPa('lagad', o); if (synlig(o)) { const [x, y] = vy.mittPa(o); siffra(x, y - 44, T(['Fixed!', 'Lagad!'])); } },
  skrap() { if (S.guide.klar && forsta('skrap')) meddela(T(['Litter on the path! Tap it to pick it up, or hire a sweeper. Bins help too.', 'Skräp på vägen! Tryck och plocka upp det, eller anställ en städare. Papperskorgar hjälper också.']), PAL.gul0, { d: 5 }); },
  ingenWc() { if (S.guide.klar && forsta('ingen_wc')) meddela(T(['A visitor needed a toilet and went home grumpy. Build Toilets!', 'En besökare behövde en toalett och gick hem sur. Bygg toaletter!']), PAL.ora1, { d: 5 }); },
  gick() { mat('besok_gick'); },
  regn(pa) {
    ljud.regn(pa);
    if (!pa) return;
    mat('regn');
    if (forsta('regn')) meddela(T(['It\'s raining! Rides with a roof fill up, and an umbrella stand sells well.', 'Det regnar! Åk med tak fylls, och ett paraplystånd säljer bra.']), PAL.bla0, { d: 5 });
  },
  parad(pa) {
    spelaMusik();
    if (!pa) return;
    ljud.spela('cheer'); mat('parad');
    if (forsta('parad')) meddela(T(['The parade! Pip and the mascots walk through the park every evening.', 'Paraden! Pip och maskotarna går genom parken varje kväll.']), PAL.gul0, { d: 5 });
  },
  sopat() {},
  ballong() { if (forsta('forsta_ballong')) mat('forsta_ballong'); },
});
const synlig = (o) => { const [x, y] = vy.mittPa(o), [sx, sy] = vy.tillSkarm(x, y); return vy.iVyn(sx, sy); };
function kollaGuideMynt() {
  // guiden: Pip skjuter till så att steget tar ungefär en halv minut
  if (guide.guideSteg() === 'tjana' && !spel.knuff) { spel.knuff = true; S.mynt = Math.max(S.mynt, Math.round(lager.byggKost('tekoppar') * 0.75)); }
  if (guide.guideSteg() === 'tekopp') S.mynt = Math.max(S.mynt, lager.byggKost('tekoppar')); if (guide.guideSteg() === 'tjana' && S.mynt >= lager.byggKost('tekoppar')) guide.guideHandelse('mynt_tekopp'); }

// fingret på kartan
// placera personal: tryck på en väg (eller dra figuren dit och släpp)
function persLage(p) {
  // listen nertill säger vad som ska göras, så ingen remsa ovanför med samma text
  spel.meny = false; vy.satLage('pers', p.nr);
}
function koLage(o) {
  spel.meny = false; vy.satLage('ko', o.n); ljud.spela('tap');
  meddela(varld.koSlut(o.ko) ? T(['Drag from the end of the queue to make it longer. Longer queue = more guests wait.', 'Dra från köns slut för att göra den längre. Längre kö = fler gäster kan vänta.']) : T(['No guests can line up: the queue doesn\'t reach a path. Drag from its end to a path.', 'Inga gäster kan ställa sig i kö: kön når ingen väg. Dra från köns slut fram till en väg.']), PAL.gul0, { d: 4 });
}
// ---------- den egna banan ----------
function sparLage(o) {
  R.ko.length = 0; stang(); spel.meny = false; vy.satLage('spar', o.n); vy.visaRuta(o.x + 1.5, o.y + 1); spel.sparL = 0; ljud.spela('tap'); mat('bana_rita');
  if (forsta('spar_hjalp')) meddela(T(['Drag the track from the station and back round to the other side.', 'Dra spåret från stationen och runt till andra sidan.']), PAL.gul0, { d: 5 });
}
function sparKlart(o) {
  const b = bana(o);
  o.ko = o.ko || []; ljud.spela('cheer'); vy.effektPa('klar', o); fest(); mat('bana_klar:' + Math.round(b.spanning)); lager.spara(true);
  if (forsta('forsta_bana')) mat('forsta_bana');
  meddela(T(['{0} is ready! Excitement {1}, ticket {2} coins.', '{0} är klar! Spänning {1}, biljett {2} mynt.'], rutor.namnO(o), rutor.bet(b.spanning), tal(b.def.pris)), PAL.gul0, { d: 5 });
}
function slutIhop() {
  const o = varld.hittaObj(LAGE.koN); if (!o) return;
  if (banKlar(o)) { vy.satLage('titta'); visa('obj', { n: o.n }); return; }
  const r = varld.slutHem(o);
  if (r.ok) { sparKlart(o); mat('bana_slutihop'); return; }
  if (r.varfor === 'mynt') { saknas(r.kost); return; }
  ljud.spela('warn'); meddela(T(['No free way back to the station from here. Undo a bit or make room.', 'Det finns ingen fri väg tillbaka till stationen härifrån. Ångra lite eller gör plats.']), PAL.ora0, { d: 4 });
}
// listen: verktygen överst, sedan betygen som ändras medan man ritar, Ångra och Slut ihop/Klar
function ritaSparBar(y) {
  const o = varld.hittaObj(LAGE.koN); if (!o) { vy.satLage('titta'); return; }
  const kh = KNAPP_H(), b = bana(o), klar = banKlar(o), n = o.spar.length, h = n ? b.rr[n - 1].h1 : 0;
  const verktyg = [['rakt', 0, T(['Flat', 'Rakt'])], ['backe', 1, T(['Hill', 'Backe'])], ['fall', -1, T(['Drop', 'Fall'])], ['brant', -2, T(['Steep', 'Brant'])]];
  const bw = Math.floor((V.W - 5) / 4) - 3;
  verktyg.forEach(([id, l, s], i) => {
    const x = 4 + i * (bw + 3), vald = (spel.sparL || 0) === l && !LAGE.flytta, ner = vald ? 0 : 0;
    knapp('spar_' + id, x, y + 4, bw, kh, '', () => { spel.sparL = l; LAGE.flytta = false; }, { farg: vald ? 'gul' : 'papp', ljud: 'tap' });
    const cx = x + (bw >> 1), my = y + 4 + ((kh - 3) >> 1) - 2 + ner;
    // en liten räls i knappens lutning
    const kb = l === -2 ? 5 : 7;
    for (let k = -kb; k <= kb; k++) { const dy = Math.round(-l * k * 0.4); rect(cx + k, my - 6 + dy, 1, 2, k % 3 ? PAL.rod1 : PAL.rod3); if (k % 3 === 0) rect(cx + k, my - 4 + dy, 1, Math.max(1, 4 - dy > 7 ? 7 : 3), PAL.tra3); }
    skriv(s, cx, my + 2, { align: 'c', color: PAL.ink });
  });
  let ry = y + 4 + kh + 3;
  const kol = Math.floor((V.W - 8) / 3);
  [[T(['Thrill', 'Spänning']), b.spanning, PAL.gul1], [T(['Force', 'Intensitet']), b.intensitet, b.intensitet > 8.5 ? PAL.rod1 : PAL.ora1], [T(['Nausea', 'Illamående']), b.illamaende, b.illamaende > 7 ? PAL.rod1 : PAL.filt1]].forEach(([s, v, f], i) => {
    const x = 4 + i * kol; let nm = s; while (textW(nm) > kol - 24 && nm.length > 3) nm = nm.slice(0, -1);
    skriv(nm, x, ry, { color: PAL.vit1, shadow: PAL.tra4 }); skriv(rutor.bet(v), x + kol - 5, ry, { align: 'r', color: PAL.vit, shadow: PAL.tra4 }); stapel(x, ry + 10, kol - 5, 5, v / 10, f, PAL.tra4);
  });
  ry += 18;
  const s2 = klar ? T(['Done', 'Klar']) : T(['Close loop', 'Slut ihop']), w2 = Math.max(56, textW(s2) + 14), aw = Math.max(kh, textW(T(['Undo', 'Ångra'])) + 12), fw = kh;
  knapp('spar_klar', V.W - w2 - 4, ry, w2, kh, s2, slutIhop, { farg: klar ? 'gron' : 'bla', ljud: null });
  knapp('spar_angra', V.W - w2 - aw - 8, ry, aw, kh, T(['Undo', 'Ångra']), () => { varld.kortaSpar(o, o.spar.length - 1, 1); }, { farg: 'papp', av: !n });
  knapp('spar_flytta', 4, ry, fw, kh, '', () => { LAGE.flytta = !LAGE.flytta; }, { farg: LAGE.flytta ? 'gul' : 'papp' }); bild(ikon('hand'), 4 + ((fw - 12) >> 1), ry + ((kh - 15) >> 1));
  knapp('spar_stang', 4 + fw + 3, ry, fw, kh, '✗', () => { vy.satLage('titta'); }, { farg: 'rod', ljud: 'close' });
  const tx = 4 + 2 * fw + 9;
  bild(ikon('mynt'), tx, ry + 1); skriv(tal(lager.sparKost(h)), tx + 13, ry + 4, { color: S.mynt < lager.sparKost(h) ? PAL.rod0 : PAL.gul0, shadow: PAL.tra4 });
  skriv(T(['Height {0}', 'Höjd {0}'], h), tx, ry + 16, { color: PAL.vit1, shadow: PAL.tra4 });
}
vy.vyHandelser({
  blockerad: () => oppen(),
  bara: () => !!spel.foto || !!spel.besok,
  byggKlar(o) { if (synlig(o)) ljud.spela('pling'); },
  vag(tx, ty, drag) {
    if (varld.arVag(tx, ty)) return;
    if (!varld.kanVag(tx, ty)) { if (!drag) { ljud.spela('warn'); meddela(varld.arAgd(tx, ty) ? T(['Something is in the way.', 'Något står i vägen.']) : T(['Buy this land first.', 'Köp den här marken först.']), PAL.ora0); } return; }
    if (S.mynt < D.VAG_KOST) { saknas(D.VAG_KOST); return; }
    if (varld.laggVag(tx, ty)) {
      ljud.spela('tap'); spel.vagNu++;
      (spel.drag || (spel.drag = [])).push([tx, ty]);
      if (!drag) vagDragKlar();
      if (spel.vagNu >= 3) guide.guideHandelse('vag3');
      if (spel.vagNu === 1) mat('vag_lagd');
    }
  },
  riv(tx, ty, drag) {
    const o = varld.objPa(tx, ty);
    if (drag && o) return;                    // att dra river bara vägar
    if (drag && (varld.koPa(tx, ty) || varld.sparPa(tx, ty))) return;   // kön tas bara bort med ett tryck
    if (o && D.KATALOG[o.id].kat !== 'dekor' && !(LAGE.rivMal && LAGE.rivMal[4] === o.n)) {
      const d = D.KATALOG[o.id]; LAGE.rivMal = [o.x, o.y, d.fot[0], d.fot[1], o.n];
      meddela(T(['Tap again to remove the {0}.', 'Tryck igen för att riva {0}.'], namnPa(o.id)), PAL.ora0); return;
    }
    if (o && o.id === 'entre') return;
    const res = varld.riv(tx, ty);
    LAGE.rivMal = null;
    if (res) { ljud.spela('build'); if (res.tillbaka) siffra(tx * 16 + 8, ty * 16, '+' + tal(res.tillbaka)); }
  },
  flyttad() { ljud.spela('tap'); },
  dragSlut() { vagDragKlar(); },
  // köläget: dra eller tryck intill köns slut för att göra den längre, tillbaka på sista rutan tar bort den
  ko(tx, ty, drag) {
    const o = varld.hittaObj(LAGE.koN); if (!o) return;
    const n = o.ko.length, sist = n ? o.ko[n - 1] : null;
    if (sist && sist[0] === tx && sist[1] === ty) { if (!drag) { varld.kortaKo(o, n - 1); ljud.spela('tap'); } return; }
    if (drag && n > 1 && o.ko[n - 2][0] === tx && o.ko[n - 2][1] === ty) { varld.kortaKo(o, n - 1); ljud.spela('tap'); return; }
    if (varld.kanKo(o, tx, ty)) {
      if (S.mynt < D.VAG_KOST) { saknas(D.VAG_KOST); return; }
      if (varld.laggKo(o, tx, ty)) {
        ljud.spela('tap');
        if (varld.koSlut(o.ko)) { ljud.spela('pling', { ton: 1.3 }); if (!drag) meddela(T(['The queue reaches the path. Guests can line up!', 'Kön når vägen. Nu kan gästerna ställa sig i kö!']), PAL.gul0); guide.guideHandelse('ko_klar'); }
      }
      return;
    }
    if (!drag) { ljud.spela('warn'); meddela(varld.koPa(tx, ty) || varld.objPa(tx, ty) || varld.arVag(tx, ty) ? T(['The queue grows from its end, next to the green squares.', 'Kön växer från sitt slut, vid de gröna rutorna.']) : varld.arAgd(tx, ty) ? T(['The queue grows from its end, next to the green squares.', 'Kön växer från sitt slut, vid de gröna rutorna.']) : T(['Buy this land first.', 'Köp den här marken först.']), PAL.ora0); }
  },
  koTryck(o) { koLage(o); },
  // spårläget: dra banan ruta för ruta med det valda verktyget, tillbaka på förra rutan tar bort den sista
  kanSpar: (o, x, y) => varld.kanSpar(o, x, y, spel.sparL || 0).ok,
  spar(tx, ty, drag) {
    const o = varld.hittaObj(LAGE.koN); if (!o) return;
    const n = o.spar.length, sist = n ? o.spar[n - 1] : null;
    if (sist && sist[0] === tx && sist[1] === ty) { if (!drag) { varld.kortaSpar(o, n - 1, 1); ljud.spela('tap'); } return; }
    if (drag && n > 1 && o.spar[n - 2][0] === tx && o.spar[n - 2][1] === ty) { varld.kortaSpar(o, n - 1, 1); ljud.spela('tap'); return; }
    const r = varld.laggSpar(o, tx, ty, spel.sparL || 0);
    if (r.ok) { ljud.spela('tap', { ton: 0.9 + 0.12 * (r.h0 + r.l) }); if (r.klar) sparKlart(o); return; }
    if (r.varfor === 'mynt') { saknas(r.kost); return; }
    if (drag && r.varfor === 'intill') return;
    const s = { klar: T(['The loop is closed. Tap Done!', 'Slingan är sluten. Tryck på Klar!']), lang: T(['That\'s the longest track there is.', 'Längre än så här blir ingen bana.']), hogt: T(['Come down to the ground before the station.', 'Kom ner till marken före stationen.']),
      upptaget: T(['Something is in the way. From height 2 the track can cross paths.', 'Något är i vägen. Från höjd 2 kan banan gå över vägar.']), intill: T(['Drag from the green square.', 'Dra från den gröna rutan.']) }[r.varfor];
    if (s && (!drag || performance.now() - (spel.sparT || 0) > 2500)) { spel.sparT = performance.now(); if (!drag) ljud.spela('warn'); meddela(s, PAL.ora0); }
  },
  slapp(x, y) {
    const p = S.personal.find((q) => q.nr === LAGE.persNr); if (!p) { vy.satLage('titta'); return; }
    if (!varld.arVag(x, y)) { ljud.spela('warn'); meddela(T(['Let go on a path. Staff walk on the paths.', 'Släpp på en väg. Personalen går på vägarna.']), PAL.ora0); return; }
    lager.satHem(p.nr, x, y); sim.flyttaPersonal(p.nr, x, y);
    ljud.spela('pling', { ton: 1.2 }); mat('personal_placerad');
    meddela(T(['{0} works here now!', '{0} jobbar här nu!'], p.namn), PAL.gul0);
    vy.satLage('titta');
    guide.guideHandelse('placerad_personal');
  },
  bekrafta: () => byggHar(),
  gast(q) { vy.visaOvanfor(q.x, q.y - 8); if (sim.pigga(q)) { ljud.spela('pling', { ton: 1.2 }); if (forsta('pigga')) mat('forsta_pigga'); } visa('gast', { q, tanke: TANKAR[sim.tanke(q)] }); },
  plocka(k) {
    if (!sim.plocka(k)) return;
    const n = Math.max(1, Math.round(lager.skala()));
    lager.geMynt(n); ljud.spela('coins'); siffra(k.x, k.y - 6, '+' + tal(n));
  },
  personal(p) { vy.visaOvanfor(p.x, p.y - 8); visa('pers', { p: S.personal.find((x) => x.nr === p.nr) || p }); },
  obj(o) { const [mx, my] = vy.mittPa(o); vy.visaOvanfor(mx, my); visa('obj', { n: o.n }); mat('obj_' + o.id); },
  mark() { if (!S.scen) visa('mark'); },
  // ringen på kartan: det som rutan som är öppen handlar om
  valt() {
    const d = R.data || {};
    if (R.namn === 'obj') { const o = varld.hittaObj(d.n); return o ? { o } : null; }
    if (R.namn === 'gast' && d.q && !d.q.dold && P.gaster.includes(d.q)) return { q: d.q };
    if (R.namn === 'pers' && d.p) { const p = P.personal.find((x) => x.nr === d.p.nr); return p ? { p } : null; }
    return null;
  },
});
const TANKAR = {
  wc: ['I really need a toilet!', 'Jag måste verkligen gå på toa!'], torst: ['I\'m so thirsty…', 'Jag är så törstig …'], hunger: ['I\'m hungry!', 'Jag är hungrig!'],
  trott: ['My feet hurt. Is there a bench?', 'Jag har ont i fötterna. Finns det en bänk?'], yr: ['Everything is spinning…', 'Allt snurrar …'],
  glad: ['What a lovely park!', 'Vilken härlig park!'], arg: ['This park is no fun.', 'Den här parken är inte rolig.'], hjarta: ['I like it here.', 'Jag trivs här.'],
  regn: ['I\'m getting soaked!', 'Jag blir alldeles blöt!'],
  dyrt: ['That ticket is way too expensive!', 'Den biljetten är alldeles för dyr!'], fart: ['Isn\'t there anything scary here?', 'Finns det inget läskigt här?'],
  lugnt: ['I wish there was one more gentle ride.', 'Jag önskar att det fanns ett lugnt åk till.'], spel: ['I want to play a game and win a teddy!', 'Jag vill spela ett spel och vinna en nalle!'],
};

// ---------- stjärnorna ----------
function kollaStjarna() {
  if (S.scen) { kollaScen(); return; }
  if (oppen() || spel.foto || guide.guideAktiv() || !lager.stjarnaKlar(sim.parkLage())) return;
  const res = lager.geStjarna();
  if (!res) return;
  mat(`stjarna_${res.n}`); if (window.balans8) window.balans8.niva(res.n); ljud.spela('cheer'); fest();
  const nya = Object.keys(D.KATALOG).filter((k) => D.KATALOG[k].stj === res.n && !lager.kand(k)).map(namnPa);
  const pip = spel.pipMynt || 0; spel.pipMynt = 0;
  const text = (pip ? T(['The park is open, and Pip adds {0} coins!', 'Parken är öppen, och Pip lägger till {0} mynt!'], tal(pip)) + ' ' : res.n === 3 ? T(['Mascots in costume hand out balloons now: tap Staff.', 'Nu kan maskotar i dräkt dela ut ballonger: tryck på Personal.']) + ' ' : '') + (nya.length ? T(['New to research: {0}.', 'Nytt att forska fram: {0}.'], nya.slice(0, 6).join(', ') + (nya.length > 6 ? ' …' : '')) : T(['Visitors love your park!', 'Besökarna älskar din park!']));
  setTimeout(() => visa('stjarna', { n: res.n, mynt: res.mynt + pip, gem: res.gem, text: res.n === D.STJ_KRAV.length ? T(['The finest park around! Under Tasks you can sell it now and start a new one with +{0}% on every ticket, forever.', 'Finaste parken i trakten! Under Uppdrag kan du nu sälja den och börja om med +{0} % på varje biljett, för alltid.'], res.n * 10) : text, sedan() {
    gladStund('stjarna', lager.speldagar());
    if (res.n === 1 && notiser.canAsk() && !S.sett.notisFragad) { S.sett.notisFragad = true; lager.spara(); visa('notis'); }
    // stjärna 3: marken börjar kosta. Parkmogulen visas en gång, med extra ädelstenar i 48 timmar
    if (res.n === 3 && !S.erbj.mogul && !lager.ager('mogul')) { S.erbj.mogul = Date.now(); lager.spara(true); setTimeout(() => { if (!oppen()) erbjud('mogul', { fraga: true, plats: 'stjarna3', skal: T(['Three stars! Open all the land at once.', 'Tre stjärnor! Öppna all mark på en gång.']) }); }, 500); return; }
    setTimeout(visaErbjudande, 300);
  } }), 900);
}

// ---------- säsongen ----------
function kollaSasong() {
  const fore = lager.sasong && lager.sasong.id, s = lager.kollaSasong();
  if ((s && s.id) !== fore) spel.mrull = 0;
  if (!s || S.scen || guide.guideAktiv() || oppen() || spel.foto || LAGE.typ !== 'titta' || spel.meny) return;
  const l = lager.sasLage();
  if (l.l.sedd) return;
  l.l.sedd = true; lager.spara(true); mat('sasong_' + s.id); ljud.spela('shine');
  visa('sasong');
}
function sasongByggt(id) {
  const r = lager.sasByggt(id); if (!r) return;
  mat('sasong_bygg_' + id);
  if (!r.klar) { meddela(T(['{0}: {1} of {2} collected!', '{0}: {1} av {2} samlade!'], T(r.def.namn), r.har, r.av), PAL.gul0, { d: 3.5 }); return; }
  mat('sasong_klar_' + r.def.id); fest(); ljud.spela('cheer');
  setTimeout(() => visa('beloning', { titel: T(r.def.namn), ikon: 'gem', text: T(['Everything of the season is in your park! Here are {0} gems.', 'Allt från säsongen står i din park! Här är {0} ädelstenar.'], r.gem) }), 700);
}
// märket i kartans övre vänstra hörn medan säsongen pågår och samlingen inte är klar
function ritaSasong() {
  const s = lager.sasLage();
  if (!s || S.scen || s.l.klar || guide.guideAktiv() || LAGE.typ !== 'titta' || spel.meny) return;
  const kb = KNAPP_H(), y = KAM.vy + 4 + (vy.utzoomad() ? 16 : 0), ic = rutor.motivIkon(s.def.ikon);
  knapp('sasong', 4, y, kb, kb, '', () => visa('sasong'), { farg: 'bla', ljud: 'open' });
  const ner = skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === 'sasong' ? 2 : 0;
  if (ic) bild(ic, 4 + ((kb - ic.width) >> 1), y + ((kb - 3 - ic.height) >> 1) + ner - 1);
  const n = `${s.har}/${s.saker.length}`, w = textW(n) + 6;
  rect(4 + ((kb - w) >> 1), y + kb - 1, w, 10, PAL.kontur); skriv(n, 4 + kb / 2, y + kb, { align: 'c', color: PAL.gul0 });
}

// ---------- fotoläget ----------
function startaFoto() {
  stang(); spel.meny = false; vy.satLage('titta'); spel.meddelande = null;
  spel.foto = { natt: P.natt > 0.5, ta: false }; mat('foto');
}
const kanFoto = () => WEB || spel.fotoApp;   // bilden sparas av iOS, och det kräver en app från 1.1 (NSPhotoLibraryAddUsageDescription)
function ritaFoto(t, dt) {
  const kh = KNAPP_H(), F = spel.foto, by = V.H - V.bot - kh - 6;
  rect(0, 0, V.W, V.H, PAL.plo4);
  const hoj = KAM.vh, topp = KAM.vy;
  vy.vy(0, V.H);
  if (hoj !== KAM.vh) { KAM.y -= (topp / vy.zf()); KAM.mal = null; }   // parken står still när listerna försvinner
  vy.rita(t, dt); ritaFyrverkeri(dt, 0, V.H);
  if (F.ta) {
    F.ta = false;
    // remsan med namnet är med på bilden, knapparna är det inte
    const s = T(['My park in Roller Coaster Builder', 'Min park i Roller Coaster Builder']), h = 24;
    rect(0, V.H - h, V.W, h, PAL.tra4); rect(0, V.H - h, V.W, 1, PAL.gul2);
    skriv(s, V.W / 2, V.H - h + 4, { align: 'c', color: PAL.vit });
    skriv('★'.repeat(S.stj) || S.nick, V.W / 2, V.H - h + 14, { align: 'c', color: PAL.gul1 });
    const c = document.createElement('canvas'), z = vy.zoomBild(), k = c.getContext('2d');
    c.width = V.W * V.S; c.height = V.H * V.S; k.imageSmoothingEnabled = false;
    k.fillStyle = PAL.plo4; k.fillRect(0, 0, c.width, c.height);
    if (z) k.drawImage(z, 0, 0);
    k.drawImage(skarm.cv, 0, 0, c.width, c.height);
    F.blixt = t; ljud.spela('pling', { ton: 1.6 }); mat('foto_tagen');
    delaBild(c).then((r) => { mat('foto_' + r); if (r === 'delad') meddela(T(['Your park is on its way!', 'Din park är på väg!']), PAL.gul0, { foto: true }); });
    spel.senastFoto = c;
  }
  const b = Math.floor((V.W - 20 - kh) / 2) - 2;
  knapp('foto_ljus', 6, by, b, kh, F.natt ? T(['Day', 'Dag']) : T(['Night', 'Natt']), () => { F.natt = !F.natt; }, { farg: 'papp', ljud: 'tap' });
  knapp('foto_ta', 6 + b + 4, by, b, kh, T(['Take photo', 'Ta bild']), () => { F.ta = true; }, { farg: 'gron', ikon: ikon('kamera'), ljud: null });
  knapp('foto_stang', V.W - kh - 6, by, kh, kh, '✗', () => { spel.foto = null; KAM.y += V.top + SKYLT_H + RAD_H; }, { farg: 'rod', ljud: 'close' });
  const nu = V.top + 4;
  if (vy.kanZooma()) knapp('foto_zoom', V.W - kh - 6, nu, kh, kh, vy.utzoomad() ? '+' : '–', () => vy.zooma(!vy.utzoomad()), { farg: 'papp', ljud: 'tap' });
  if (F.blixt && t - F.blixt < 0.25) { g.globalAlpha = 1 - (t - F.blixt) / 0.25; rect(0, 0, V.W, V.H, PAL.vit); g.globalAlpha = 1; }
}

// ---------- sälj parken ----------
function saljParken() {
  const r = lager.saljPark(); if (!r) return;
  R.ko.length = 0; stang(); spel.meny = false; vy.satLage('titta');
  varld.lasVarld(); sim.nollstall(); spel.mynt.visat = null; spel.siffror = []; spel.angra = [];
  vy.tillEntren(); mat('park_sald_' + S.parker); ljud.spela('cheer'); fest();
  setTimeout(() => visa('beloning', { titel: T(['A new meadow!', 'En ny äng!']), ikon: 'topp', text: T(['Your park reputation is now +{0}% on every ticket. You start with {1} coins, and everything you invented comes along.', 'Ditt parkrykte ger nu +{0} % på varje biljett. Du börjar med {1} mynt, och allt du har uppfunnit följer med.'], Math.round((lager.ryktF() - 1) * 100), tal(r.mynt)) }), 900);
}

// humöret: en lapp när färre än 30 % är glada, med den största orsaken (högst var tredje minut)
let humorT = 0;
function kollaHumor() {
  const n = P.gaster.length, nu = performance.now();
  if (guide.guideAktiv() || spel.foto || oppen() || n < 15 || nu - humorT < 18e4 || spel.meddelande || P.glada / n >= 0.3) return;
  const o = sim.orsaker()[0];
  if (!o) return;
  humorT = nu; mat('humor_lagt');
  meddela(T(['Only {0}% are happy. Worst: {1}. Tap the smiley to see where.', 'Bara {0} % är glada. Värst: {1}. Tryck på smilisen och se var.'], Math.round(100 * P.glada / n), rutor.orsakText(o)), PAL.ora0, { d: 6 });
}

// ---------- erbjudandena ----------
function startpaketKvar() { return S.erbj.start ? Math.max(0, S.erbj.start + D.START_TIMMAR * 36e5 - Date.now()) : 0; }
// ett erbjudande som visar sig självt kommer högst en gång per spelpass; data.fraga = spelaren tryckte själv
let erbjudet = false;
function erbjud(k, data = {}) {
  if (lager.ager(k)) return;
  if (!data.fraga) { if (erbjudet) return; erbjudet = true; }
  if (lager.mogulKvar() > 0 && k === 'mogul') data.skal = (data.skal ? data.skal + ' ' : '') + T(['+{0} gems if you get it within {1}.', '+{0} ädelstenar om du köper inom {1}.'], D.MOGUL_BONUS, rutor.timmar(lager.mogulKvar()));
  mat('erbjudande_visat'); mat('erbj_' + k);
  visa('erbjudande', Object.assign({ k }, data));
}
function visaErbjudande() {
  if (oppen() || guide.guideAktiv() || lager.ager('startpaket')) return;
  const fran = S.ab === 'b' ? 2 : 3;
  if (!S.erbj.start && S.stj >= 1 && S.sessioner >= fran) { S.erbj.start = Date.now(); lager.spara(); }
  if (!startpaketKvar() || S.erbj.startSedd || erbjudet) return;
  S.erbj.startSedd = true; lager.spara();
  erbjud('startpaket');
}

// ---------- köpen ----------
const KOP_SVAR = {
  web: () => visa('info', { titel: T(['In the app', 'I appen']), text: T(['Purchases are made in the iPhone and iPad app.', 'Köpen görs i appen på iPhone och iPad.']) }),
  pending: () => meddela(T(['Waiting for approval…', 'Väntar på godkännande …'])),
  error: () => meddela(T(['The purchase did not go through.', 'Köpet gick inte igenom.']), PAL.rod0),
};
async function kop(k, fran = 'annat') {
  if (lager.ager(k)) return;
  const svar = await butik.buy(k, fran);   // mätningen (kopStart, kop, kopAvbrutet, kopVantar, kopFel) görs i shop.js
  if (svar === 'ok') { mat('kop_dag:d' + lager.speldagar()); kopKlart(k); return; }
  if (KOP_SVAR[svar]) KOP_SVAR[svar]();
}
function kopKlart(k) {
  ljud.spela('kassa');
  if (R.namn === 'erbjudande' || R.namn === 'butik') stang();
  varld.lasVarld();
  if (k === 'drake') setTimeout(() => ljud.spela('vral'), 600);
  const p = D.KOP[k];
  const extra = k === 'drake' ? ' ' + T(['Find it under Build → Rides.', 'Du hittar den under Bygg → Åk.']) : k === 'startpaket' ? ' ' + T(['Your Ferris wheels are golden now.', 'Dina pariserhjul är av guld nu.']) : k === 'mogul' ? ' ' + T(['The golden things are under Build → Decor.', 'Guldpyntet finns under Bygg → Dekor.']) : k === 'sasongspass' ? ' ' + T(['All seasons are under Build now.', 'Alla säsonger finns under Bygg nu.']) : '';
  visa('beloning', { titel: T(['Thank you!', 'Tack!']), ikon: p.gem && p.forbruk ? 'gem' : k === 'mogul' ? 'stjarna' : k === 'drake' ? 'drake' : 'gava', text: T(['{0} is yours. Enjoy your park!', '{0} är din. Lycka till med parken!'], T(p.namn)) + extra });
}
// knappen «Dubbla mynten» på «Du saknar X mynt»: högst en gång om dagen, när spelaren är klar med guiden
function guldKnapp() {
  if (!S.guide.klar || guide.guideAktiv() || lager.ager('guldkassa') || S.erbj.saknas === lager.idag()) return null;
  S.erbj.saknas = lager.idag(); lager.spara(); mat('saknas_guld_visad');
  return { id: 'saknas_guld', s: T(['Double my coins', 'Dubbla mynten']), f: () => { mat('saknas_guld_tryck'); erbjud('guldkassa', { fraga: true, plats: 'slut_pa_mynt' }); } };
}
function saknas(c) {
  ljud.spela('warn');
  skarm.skaka(skarm.senastTryckt());
  meddela(c ? T(['You need {0} more coins.', 'Du saknar {0} mynt.'], tal(c - S.mynt)) : T(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), PAL.ora0, c ? (() => { const k = guldKnapp(); return k ? { d: 6, knapp: k } : { d: 3 }; })() : { d: 3 });
  mat('mynt_saknas');
}
function valutaSlut() { if (window.balans8) window.balans8.valutaSlut(); }

// en liten mätare på byggkortet medan något forskas fram
function stapelLiten(x, y, w, del) { rect(x, y, w, 4, PAL.kontur); rect(x + 1, y + 1, w - 2, 2, PAL.pap3); rect(x + 1, y + 1, Math.round((w - 2) * Math.max(0, Math.min(1, del))), 2, PAL.filt1); }
// det som blivit klart i labbet (även medan spelet var stängt)
function kollaForskningNu() { kollaForskning(true); }
function kollaForskning(direkt = false) {
  if (guide.guideAktiv() && !direkt) return;
  for (const id of lager.kollaForsk()) {
    mat('forsk_klar');
    ljud.spela('cheer');
    visa('beloning', { bild: rutor.motivIkon(id) || ikon('forska'), titel: T(['Invented!', 'Uppfunnet!']), text: T(['{0} is ready. Find it in Build.', '{0} är klar. Du hittar den under Bygg.'], namnPa(id)), knapp: T(['Build it', 'Bygg den']),
      sedan: () => { spel.meny = true; spel.kat = D.KATALOG[id].kat === 'tjanst' ? 'stand' : D.KATALOG[id].kat; spel.mrull = 0; } });
  }
}

// ---------- att bygga ----------
function oppnaMeny() { spel.meny = true; vy.satLage('titta'); mat('bygg_meny'); }
function stangMeny() { spel.meny = false; vy.satLage('titta'); }
function valjKat(k) {
  if (k === 'vag' && spel.kat !== 'vag' && spel.kat !== 'riv') spel.katFore = spel.kat;   // Klar i vägläget går tillbaka hit
  spel.kat = k; spel.mrull = 0;
  if (k === 'vag') { vy.satLage('vag'); spel.vagNu = 0; spel.meny = false; spel.drag = null; spel.angra = []; spel.senast = 0; return; }
  if (k === 'riv') { vy.satLage('riv'); spel.meny = false; return; }
}
// vägläget: en dragning (eller ett tryck) är klar, och Ångra tar bort den senaste med hela priset tillbaka
function vagDragKlar() {
  if (spel.drag && spel.drag.length) { spel.angra.push(spel.drag); if (spel.angra.length > 20) spel.angra.shift(); spel.senast = spel.drag.length; }
  spel.drag = null;
}
function angraVag() {
  const d = spel.angra.pop();
  if (!d) { ljud.spela('warn'); meddela(T(['Nothing to undo.', 'Inget att ångra.']), PAL.ora0); return; }
  let tillbaka = 0;
  for (const [x, y] of d.slice().reverse()) tillbaka += varld.angraVag(x, y);
  spel.vagNu = Math.max(0, spel.vagNu - d.length); spel.senast = 0;
  ljud.spela('tap'); mat('vag_angra');
  if (tillbaka) siffra(d[0][0] * 16 + 8, d[0][1] * 16, '+' + tal(tillbaka));
}
function vagKlar() { vagDragKlar(); vy.satLage('titta'); spel.meny = true; spel.kat = spel.katFore || 'ak'; spel.mrull = 0; }
function valjSak(id) {
  const d = D.KATALOG[id];
  if (d.kop && !lager.ager(d.kop)) { erbjud(d.kop, { fraga: true, plats: 'bygg_' + id, skal: d.kop === 'drake' ? T(['A dragon coaster for your park!', 'En drakbergbana till din park!']) : T(['{0} comes with it.', '{0} följer med.'], namnPa(id)) }); return; }
  if (!lager.kand(id)) { spel.meny = false; visa('forsk', { fokus: id }); return; }
  if (d.max && S.karta.obj.filter((o) => o.id === id).length >= d.max) { meddela(T(['You already have one.', 'Du har redan en.']), PAL.ora0); return; }
  // guiden ger mynten till sina byggen
  const steg = guide.guideSteg();
  if ((steg === 'glass' && id === 'glass') || (steg === 'toa' && id === 'toalett')) S.mynt = Math.max(S.mynt, lager.byggKost(id));
  spel.meny = false;
  vy.satLage('placera', id);
  if (forsta('placera_hjalp')) meddela(T(['Tap where it should stand, then Build.', 'Tryck där den ska stå och sedan på Bygg.']), PAL.gul0, { d: 4 });
}
// placeringen: varför det inte går att bygga där spöket står (null = det går, eller bara mynten fattas)
const HINDER = {
  vag: ['On a path', 'Står på väg'], ko: ['On a queue', 'Står på en kö'], upptaget: ['Something is in the way', 'Något står i vägen'],
  mark: ['Buy the land first', 'Köp marken först'], komark: ['The queue needs your land', 'Kön behöver din mark'], koplats: ['The queue needs room', 'Kön behöver plats'],
  spar: ['The track has no room', 'Spåret får inte plats'],
  vatten: ['In the water', 'Står i vattnet'], kravvatten: ['Must be next to water', 'Måste ligga vid vatten'],
  forsk: ['Research it first', 'Forska fram först'], max: ['You already have one', 'Du har redan en'],
};
const hinderText = (h) => T(HINDER[h] || ['Can\'t build here', 'Går inte att bygga här']);
function hinder(id, gx, gy, k) {
  if (!k || k.ok || k.varfor === 'mynt') return null;
  if (k.varfor !== 'upptaget') return k.varfor;
  const d = D.KATALOG[id], rutorna = [];
  for (let j = 0; j < d.fot[1]; j++) for (let i = 0; i < d.fot[0]; i++) rutorna.push([gx + i, gy + j]);
  if (rutorna.some(([x, y]) => varld.arVag(x, y))) return 'vag';
  if (rutorna.some(([x, y]) => varld.koPa(x, y))) return 'ko';
  return 'upptaget';
}
// en skylt ovanför spöket med orsaken, så att den syns utan att man först trycker på den grå knappen
function ritaHinderSkylt() {
  if (LAGE.typ !== 'placera') return;
  const h = hinder(LAGE.id, LAGE.gx, LAGE.gy, vy.spokeLage());
  if (!h) return;
  const d = D.KATALOG[LAGE.id], spr = GFX.SPR[d.gfx], hojd = (spr && spr.hojd) || 8;
  const [sx, sy] = vy.tillSkarm(LAGE.gx * 16 + d.fot[0] * 8, LAGE.gy * 16 - hojd);
  const s = hinderText(h), w = textW(s) + 10, hh = 13;
  const x = Math.round(Math.max(2, Math.min(V.W - w - 2, sx - w / 2))), y = Math.round(Math.max(KAM.vy + 2, Math.min(KAM.vy + KAM.vh - hh - 2, sy - hh - 4)));
  panel(x, y, w, hh, 'mork');
  skriv(s, x + w / 2, y + 3, { align: 'c', color: PAL.ora0 });
}
const d0tema = (id) => !!D.KATALOG[id].tema || D.TEMAN.some((t) => t.ak.includes(id));
function byggHar() {
  if (LAGE.typ !== 'placera') return;
  if (LAGE.flyttN != null) return flyttaHit();
  const id = LAGE.id, k = varld.kanPlacera(id, LAGE.gx, LAGE.gy);
  if (!k.ok) {
    if (k.varfor === 'mynt') return saknas(lager.byggKost(id));
    ljud.spela('warn');
    meddela({ vatten: T(['Only water rides can stand in the water. Paths become a bridge.', 'Bara vattenåk kan stå i vattnet. Vägar blir en brygga.']), kravvatten: T(['This ride needs water. There is a pond in West Grove and a lake at Lakeside Top.', 'Åket behöver vatten. Det finns en damm i Västra lunden och en sjö i Sjötoppen.']),
      mark: T(['Buy this land first (Land).', 'Köp den här marken först (Mark).']), upptaget: T(['Something is in the way.', 'Något står i vägen.']),
      komark: T(['The queue needs two squares of your own land in front of the arrow.', 'Kön behöver två rutor egen mark framför pilen.']),
      koplats: T(['The queue needs two free squares in front of the arrow.', 'Kön behöver två lediga rutor framför pilen.']) }[k.varfor] || T(['Can\'t build here.', 'Går inte att bygga här.']), PAL.ora0);
    return;
  }
  if (guide.guideAktiv() && !k.vagOk) {
    ljud.spela('warn');
    meddela(k.ko ? T(['The red queue doesn\'t reach a path. Tap a spot closer to one.', 'Den röda kön når ingen väg. Tryck på en plats närmare en väg.']) : T(['No path reaches it there. Tap a spot next to a path.', 'Ingen väg når fram dit. Tryck på en plats bredvid en väg.']), PAL.ora0, { d: 4 });
    return;
  }
  const temaFore = d0tema(id) ? S.karta.obj.filter((q) => varld.tema(q)?.klar).map((q) => q.n) : null;
  const o = varld.placera(id, LAGE.gx, LAGE.gy, LAGE.fro);
  if (o) spel.meddelande = null;
  if (!o) return;
  ljud.spela('build'); mat('bygg_' + id);
  const d = D.KATALOG[id];
  if (d.kat === 'ak' && !guide.guideAktiv() && forsta('forsta_egna_ak')) mat('forsta_egna_ak');
  if (guide.guideAktiv() && d.tid) o.klar = 0;
  if (!k.vagOk && k.ko) meddela(T(['The queue doesn\'t reach a path. Tap the sign to build a longer queue.', 'Kön når ingen väg. Tryck på skylten för att bygga en längre kö.']), PAL.ora0, { d: 5 });
  else if (!k.vagOk) meddela(T(['No path reaches it yet. Lay a path to its front.', 'Ingen väg når fram än. Lägg en väg till framsidan.']), PAL.ora0, { d: 4 });
  else if (d.tid && o.klar) meddela(T(['The builders start on the {0}. Ready in {1}.', 'Byggarna börjar på {0}. Klart om {1}.'], namnPa(id), rutor.tidText(d.tid)), PAL.gul0);
  guide.guideHandelse('placerad_' + id);
  if (d.sasong) sasongByggt(id);
  if (temaFore) for (const q of S.karta.obj) {
    const tm = varld.tema(q); if (!tm) continue;
    if (tm.klar && !temaFore.includes(q.n)) { ljud.spela('shine'); vy.effektPa('klar', q); mat('tema_' + tm.t.id); meddela(T(['{0}! The riders of {1} get 20% happier.', '{0}! Åkarna på {1} blir 20 % gladare.'], T(tm.t.namn), namnPa(q.id)), PAL.gul0, { d: 4 }); break; }
    if (!tm.klar && tm.n && d.tema === tm.t.id && Math.abs(q.x - o.x) < 9 && Math.abs(q.y - o.y) < 9) meddela(`${T(tm.t.namn)}: ${tm.n}/${D.TEMA_ANTAL}`, PAL.gul0, { d: 2 });
  }
  if (id === 'egenbana') { o.nn = (Math.random() * D.BANNAMN.length) | 0; o.farg = S.karta.obj.filter((q) => q.id === id).length - 1; sparLage(o); return; }
  if (d.kat === 'dekor') { LAGE.fro = (Math.random() * 1000) | 0; return; }   // fortsätt plantera
  vy.satLage('titta'); spel.meny = !guide.guideAktiv() && k.vagOk !== false;
  // ädelstensfickan: när ett bygge har några minuter kvar och ädelstenarna inte räcker
  if (d.tid >= 120 && S.gem < lager.skyndaKost(o) && S.erbj.ficka !== lager.idag() && S.guide.klar && !lager.ager('mogul') && !erbjudet) {
    S.erbj.ficka = lager.idag(); lager.spara();
    setTimeout(() => erbjud('ficka', { skal: T(['Don\'t want to wait {0}? Gems finish builds right away.', 'Vill du inte vänta {0}? Ädelstenar gör byggen klara direkt.'], rutor.tidText(d.tid)) }), 900);
  }
}

// ---------- vad arken kan be om ----------
const utanNat = () => T(['No connection right now.', 'Inget nät just nu.']);
rutor.handlingar({
  scenStart, scenHem, flerParker() { S.sett.scen = true; mat('scen_visa'); R.ko.length = 0; stang(); visa('scen'); },
  foto: () => startaFoto(), kanFoto, saljPark: () => saljParken(),
  sasBygg(id) { stang(); const kt = D.KATALOG[id].kat; spel.meny = true; spel.kat = kt; spel.mrull = 0; valjSak(id); },
  ljud: (n) => ljud.spela(n),
  visad(namn, data) {
    mat('ruta_' + namn);
    if (namn === 'butik') { try { window.stats8?.butik?.((data && data.fran) || 'annat'); } catch { /* utan nät */ } }
    else if (namn === 'fler') laddaFlerSpel();
    else if (namn === 'vanner') kompisar.lista(lager.idag()).then((svar) => { spel.kompisar = (svar && svar.vanner) || []; }).catch(() => {});
    else if (namn === 'topp') { spel.topplista = null; skickaVecka(); kompisar.topp(lager.idag()).then((t) => { spel.topplista = t || { topp: [], cachad: true }; }).catch(() => { spel.topplista = { topp: [], cachad: true }; }); }
    if (namn === 'sok' && guide.guideSteg() === 'personal') S.mynt = Math.max(S.mynt, ...lager.sokande('stadare').map((a) => lager.sokKost('stadare', a) || 0));
  },
  stangd(namn, data) {
    if (namn === 'erbjudande' && data && data.k && !lager.ager(data.k)) mat('erbjudande_nej_' + data.k);
    if (['bort', 'gava', 'stjarna'].includes(namn)) setTimeout(visaErbjudande, 50);
  },
  prisSteg(o, d) { if (!lager.prisSteg(o, d)) return; ljud.spela('tap'); if (forsta('pris')) mat('pris_andrat'); spel.prisT = performance.now(); },
  uppgr(o) {
    const c = lager.uppgrKost(o);
    if (c != null && S.mynt < c) return saknas(c);
    if (!lager.uppgr(o)) return;
    ljud.spela('levelup'); mat('uppgr_' + o.id + '_' + o.niva);
    meddela(T(['Level {0}! Tickets cost more now.', 'Nivå {0}! Biljetterna kostar mer nu.'], o.niva), PAL.gul0);
    if (o.niva === 5 || o.niva === 10) gladStund('niva', lager.speldagar());
  },
  skynda(o) { if (lager.skynda(o)) { ljud.spela('shine'); mat('skynda'); stang(); meddela(T(['Done! The builders worked extra fast.', 'Klart! Byggarna jobbade extra fort.']), PAL.gul0); } else { ljud.spela('warn'); valutaSlut(); visa('butik', { fran: 'skynda', markera: 'ficka' }); } },
  forska(id) {
    const l = lager.forskLage(id);
    if (l === 'mynt') return saknas(D.forskKost(id));
    if (l === 'full') { ljud.spela('warn'); meddela(T(['All lab benches are busy. More benches with more stars.', 'Alla labbänkar är upptagna. Fler bänkar med fler stjärnor.']), PAL.ora0, { d: 3.5 }); return; }
    if (l === 'stj') { ljud.spela('warn'); meddela(T(['{0} needs {1} stars. Tap Tasks to see how.', '{0} kräver {1} stjärnor. Tryck på Uppdrag och se hur.'], namnPa(id), D.KATALOG[id].stj), PAL.ora0, { d: 3.5 }); return; }
    if (lager.startaForsk(id)) { ljud.spela('pling'); mat('forsk_' + id); }
  },
  kopBank() {
    if (lager.kopBank()) { ljud.spela('shine'); mat('extrabank'); fest(); return; }
    ljud.spela('warn'); valutaSlut(); visa('butik', { fran: 'bank' });
  },
  skyndaForsk(id) { if (lager.skyndaForsk(id)) { ljud.spela('shine'); mat('forsk_skynda'); stang(); kollaForskningNu(); } else { ljud.spela('warn'); valutaSlut(); visa('butik', { fran: 'skynda', markera: 'ficka' }); } },
  laga(o) { if (sim.laga(o)) { ljud.spela('laga'); mat('laga'); } },
  koObj(o) { stang(); koLage(o); },
  sparObj: (o) => sparLage(o),
  bytNamn(o) { o.nn = ((o.nn | 0) + 1) % D.BANNAMN.length; lager.spara(); ljud.spela('page'); },
  flyttaObj: (o) => flyttaObj(o),
  rivObj(o) { const res = varld.riv(o.x, o.y); if (res) { ljud.spela('build'); meddela(T(['Removed. You got {0} coins back.', 'Riven. Du fick tillbaka {0} mynt.'], tal(res.tillbaka)), PAL.gul0); } },
  pigga(q) { if (sim.pigga(q)) ljud.spela('pling', { ton: 1.2 }); },
  anstall(k, i) {
    const a = lager.sokande(k)[i], c = a && lager.sokKost(k, a);
    if (c != null && S.mynt < c) return saknas(c);
    const p = lager.anstall(k, i);
    if (!p) return;
    ljud.spela('cheer'); mat(`anstall_${k}_${lager.antal(k)}`);
    R.ko.length = 0; stang();
    persLage(p);
  },
  nyaSok(k) { if (S.mynt < D.SOK_KOST) return saknas(D.SOK_KOST); if (lager.nyaSokande(k)) { ljud.spela('tap'); lager.sokande(k); } },
  flytta(p) { R.ko.length = 0; stang(); persLage(p); },
  visaPers(p) { R.ko.length = 0; stang(); vy.visaRuta(p.x / 16, p.y / 16); },
  sagUpp(nr) { if (lager.sagUpp(nr)) meddela(T(['Thanks for the work!', 'Tack för jobbet!']), PAL.gul0); },
  visaMark(id) {
    const o = D.OMRADEN.find((x) => x.id === id), r = Array.isArray(o.r[0]) ? o.r[0] : o.r;
    stang(); spel.meny = false; vy.satLage('mark', id); vy.visaRuta(r[0] + r[2] / 2, r[1] + r[3] / 2 + 1); mat('mark_visad');
  },
  visaPlats(x, y) { stang(); vy.visaRuta(x + 0.5, y + 0.5); ljud.spela('pling'); mat('humor_visa'); },
  guldkassan() { stang(); erbjud('guldkassa', { fraga: true, plats: 'din_park' }); },
  mogul(plats) { stang(); erbjud('mogul', { fraga: true, plats }); },
  pass(plats) { stang(); erbjud('sasongspass', { fraga: true, plats }); },
  // det ädelstenarna räcker till. Räcker de inte öppnas butiken vid Ädelstensfickan
  gemSlut(plats) { ljud.spela('warn'); valutaSlut(); mat('gem_saknas'); stang(); visa('butik', { fran: plats || 'slut_pa_gem', markera: 'ficka' }); },
  toppSok(k) { if (!lager.toppSokande(k)) return this.gemSlut('toppsokande'); ljud.spela('shine'); mat('gem_toppsok'); },
  tandFyrGem() {
    if (!lager.tandFyrGem()) return this.gemSlut('fyrverkeri');
    mat('gem_fyr'); ljud.spela('fyr'); fyrverkeri(26, true); setTimeout(() => ljud.spela('fyr'), 700);
    meddela(T(['Fireworks! Double income for one hour.', 'Fyrverkeri! Dubbel inkomst i en timme.']), PAL.gul0, { d: 4 });
  },
  vip() {
    if (P.vip) return;
    const m = lager.betalaVip(); if (!m) return this.gemSlut('kandis');
    sim.bjudVip(); R.ko.length = 0; stang(); ljud.spela('cheer'); mat('gem_vip'); vy.tillEntren(); flygMynt(V.W / 2, V.H / 2, m);
    meddela(T(['A celebrity is here! {0} coins at the gate, and fans are on their way.', 'En kändis är här! {0} mynt i entrén, och fansen är på väg.'], tal(m)), PAL.gul0, { d: 5 });
  },
  kopGuld(o) {
    if (!lager.kopGuld(o.id)) return this.gemSlut('guldutseende');
    ljud.spela('shine'); mat('gem_guld_' + o.id); R.ko.length = 0; stang(); vy.effektPa('klar', o); fest();
    meddela(T(['{0} in gold, now and forever!', '{0} i guld, nu och för alltid!'], namnPa(o.id)), PAL.gul0, { d: 4 });
  },
  vaxlaGuld(o) { o.guld = !o.guld; lager.spara(); ljud.spela('tap'); },
  kopMark: (id) => kopMark(id),
  stjarnLjud: () => ljud.spela('unlock'),
  taUppdrag(k) {
    const res = lager.taUppdrag(k);
    if (!res) return;
    ljud.spela('gift'); mat('uppdrag_' + k); if (res.alla) mat('uppdrag_alla');
    meddela(T(['+{0} gems and {1} coins from Pip!', '+{0} ädelstenar och {1} mynt från Pip!'], res.gem, tal(res.mynt)), PAL.bla0);
    flygMynt(V.W / 2, V.H / 2, res.mynt);
    if (res.alla) gladStund('uppdrag', lager.speldagar());
  },
  saknas,
  toast: (s) => meddela(s, PAL.gul0),
  mat: (h) => mat(h),
  startKvar: startpaketKvar,
  tandFyr() {
    if (!lager.tandFyr()) return;
    mat('fyrverkeri'); ljud.spela('fyr'); fyrverkeri(26, true); setTimeout(() => ljud.spela('fyr'), 700);
    meddela(T(['Fireworks! Double income for one hour.', 'Fyrverkeri! Dubbel inkomst i en timme.']), PAL.gul0, { d: 4 });
  },
  gava() {
    const fick = lager.taGava();
    if (!fick) return;
    ljud.spela('gift'); mat('gava');
    const text = fick.gem ? T(['{0} coins and {1} gems!', '{0} mynt och {1} ädelstenar!'], tal(fick.mynt), fick.gem) : T(['{0} coins for the park!', '{0} mynt till parken!'], tal(fick.mynt));
    visa('beloning', { titel: T(['Daily gift!', 'Dagens gåva!']), ikon: 'gava', text });
    flygMynt(V.W / 2, V.H / 2, fick.mynt);
  },
  pris: (k) => butik.priceText(k),
  kop,
  async aterstall() {
    const n = await butik.restore(false);
    if (n === 'web') meddela(T(['Purchases are made in the app.', 'Köpen görs i appen.']));
    else if (n === 'error') meddela(T(['Could not reach the App Store.', 'Kunde inte nå App Store.']), PAL.rod0);
    else meddela(n ? T(['{0} purchases restored.', '{0} köp återställda.'], n) : T(['No purchases to restore.', 'Inga köp att återställa.']));
  },
  async nollstall() {
    const svar = await kompisar.nollstall();
    meddela(svar.ok ? T(['Friend code erased. You got a new one.', 'Vänkoden är raderad. Du har fått en ny.']) : utanNat());
    if (svar.ok) spel.kompisar = [];
  },
  minKod: () => kompisar.kod(),
  bjudIn() { const kod = kompisar.kod(); if (!kod) return meddela(utanNat()); mat('bjud_in'); delaKod(kod); },
  vanLista: () => spel.kompisar, besokVan,
  async laggTill(kod) {
    const svar = await kompisar.laggTill(kod);
    if (svar && svar.ok) { spel.kompisar = svar.vanner || spel.kompisar; skickaPark(true); meddela(T(['Friend added!', 'Vän tillagd!']), PAL.gul0); mat('van_tillagd'); return; }
    const fel = { kod: T(['No player has that code.', 'Ingen spelare har den koden.']), egen: T(['That is your own code.', 'Det är din egen kod.']), full: T(['Your friend list is full.', 'Vänlistan är full.']) };
    meddela(fel[svar && svar.fel] || utanNat(), PAL.rod0);
  },
  topp: () => spel.topplista,
  vaxlaMusik() { ljud.vaxlaMusik(); spelaMusik(); },
  vaxlaLjud: () => ljud.vaxlaLjud(),
  notisPa: () => notiser.notisOn(),
  vaxlaNotis: () => notiser.setNotis(!notiser.notisOn()),
  guide() { guide.startaOm(1); mat('guide_omstart'); },
  betyg() { mat('betyg_lank'); oppnaLank(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`); },
  lank: (vilken) => oppnaLank(WEB + (vilken === 'privacy' ? 'privacy.html' : 'support.html')),
  versionsrad: () => spel.versionsrad || 'Roller Coaster Builder ' + VERSION,
  flerLista: () => spel.flerSpel,
  oppnaApp(app) { mat('fler_spel_tryck'); oppnaLank(app.url); },
  notisJa: () => notiser.askOnce(),
  notisNej: () => notiser.declineAsk(),
});
function kopMark(id) {
    const o = D.OMRADEN.find((x) => x.id === id);
    if (S.mynt < o.kost) return saknas(o.kost);
    if (!lager.kopOmrade(id)) return;
    varld.lasVarld(); if (R.namn) stang(); vy.satLage('titta'); ljud.spela('unlock'); mat('mark_' + id);
    const r = Array.isArray(o.r[0]) ? o.r[0] : o.r;
    vy.visaRuta(r[0] + r[2] / 2, r[1] + r[3] / 2);
    visa('beloning', { titel: T(['New land!', 'Ny mark!']), ikon: 'karta', text: T(['{0} is part of your park now. Lay paths and build!', '{0} är en del av din park nu. Lägg vägar och bygg!'], T(o.namn)), sedan: () => gladStund('mark', lager.speldagar()) });
  }
const STARTGAVA = 300;
guide.guideHandlingar({
  st8: mat,
  klar() {
    S.mynt += STARTGAVA; lager.spara(true); mat('guide_startgava');
    if (oppen()) stang();
    if (lager.stjarnaKlar(sim.parkLage())) { spel.pipMynt = STARTGAVA; kollaStjarna(); return; }
    visa('beloning', { titel: T(['From Pip', 'Från Pip']), ikon: 'pip', text: T(['Brightpier is open! Here are {0} coins to start with. Open the gift every day for more.', 'Brightpier har öppnat! Här är {0} mynt att börja med. Öppna gåvan varje dag för fler.'], tal(STARTGAVA)) });
    flygMynt(V.W / 2, V.H / 2, STARTGAVA);
  },
  hoppad() { if (lager.gavaKlar()) visa('gava'); },
});

// veckans turer till kompisservern (högst var 20:e sekund)
let senastSkickad = 0;
function skickaVecka() {
  if (lager.paBesok()) return;
  skickaPark(); hamtaGillor();
  if (Date.now() - senastSkickad < 2e4) return;
  senastSkickad = Date.now();
  const v = lager.veckaNu(), d = S.vecka && S.vecka.v === v ? S.vecka.n : 0;
  try { kompisar.rapportera({ dag: lager.idag(), stjarnor: d, tips: S.turer, ledtradar: S.stj, streak: lager.svitNu(), rang: S.stj + 1 }); } catch { /* inget nät */ }
}
function raknaVecka() {
  const v = lager.veckaNu();
  if (!S.vecka || S.vecka.v !== v) S.vecka = { v, n: 0 };
  if (S.turer > turerVid) { S.vecka.n += S.turer - turerVid; turerVid = S.turer; }
}

// «Fler spel från 8bitcat» (regel 9)
const INBYGGDA = {
  6818844405: 'Pixelcity: Life Sim', 6844266864: 'Add & Conquer', 6845627013: 'Kurvkungen', 6845551031: 'Survive the Sea',
  6843474604: 'Moon Dust Inc', 6843512242: 'Last Fire: Survive the Night', 6839119728: 'Smartphone Empire: Tycoon',
  6840295031: 'Imperium: Laws & Nations', 6843678986: '2011 Jupiter Incident Lite', 6846817380: 'Tinker Lane',
};
const butiksLank = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=coaster-flerspel&mt=8`;
async function laddaFlerSpel() {
  if (spel.flerSpel.length) return;
  const reserv = Object.entries(INBYGGDA).map(([id, namn]) => ({ id, namn, ikon: `img/more/${id}.jpg`, url: butiksLank(id) }));
  let appar = reserv;
  try { const h = window.flerspel8 && await window.flerspel8.hamta({ app: APPNAMN, bundle: BUNDLE, reserv }); if (h && h.length) appar = h; } catch { /* reserven duger */ }
  spel.flerSpel = appar.filter((a) => `${a.id}` !== `${APP_STORE_ID}`).map((a) => { const b = new Image(); b.src = a.ikon || `img/more/${a.id}.jpg`; return Object.assign({}, a, { url: butiksLank(a.id), bild: b }); });
}

// ---------- skärmen ----------
const SKYLT_H = 28, RAD_H = 29, BORD_H = 47, INFO_H = 14;
const BORD = [
  { id: 'bygg', ikon: 'bygg', namn: ['Build', 'Bygg'], gor: () => oppnaMeny(), lampa: () => false },
  { id: 'forska', ikon: 'forska', namn: ['Research', 'Forska'], gor: () => visa('forsk'), lampa: () => S.forsk.pagar.length < lager.forskPlatser() && lager.kvarAttForska().some((k) => lager.forskLage(k) === 'ok') },
  { id: 'personal', ikon: 'personal', namn: ['Staff', 'Personal'], gor: () => visa('personal'), lampa: () => D.PERSONAL_ORDNING.some((k) => { const c = lager.folkKost(k); return c != null && S.mynt >= c && lager.antal(k) === 0; }) },
  { id: 'mark', ikon: 'karta', namn: ['Land', 'Mark'], gor: () => visa('mark'), lampa: () => (S.stj >= 1 && !S.sett.scen) || D.OMRADEN.some((o) => lager.omradeKan(o.id) && S.mynt >= o.kost) },
  { id: 'uppdrag', ikon: 'uppdrag', namn: ['Tasks', 'Uppdrag'], gor: () => visa('uppdrag'), lampa: () => lager.uppdragRedo() },
];
// i en annan park: ingen forskning och ingen mark att köpa, men en väg hem
const BORD_SCEN = [BORD[0], BORD[2], { id: 'uppdrag', ikon: 'uppdrag', namn: ['Goals', 'Mål'], gor: () => visa('uppdrag'), lampa: () => !!S.scen?.klar }, { id: 'hem', ikon: 'karta', namn: ['Home', 'Hem'], gor: () => (S.scen.klar ? scenHem() : visa('uppdrag')), lampa: () => !!S.scen?.klar }];
const bordNu = () => (S.scen ? BORD_SCEN : BORD);
const KNAPP_H = skarm.knappH;
// höjden på listen i väg- och placeringsläget: knapparna är 44 pt, med en rad text över eller under
const lageH = () => (LAGE.typ === 'vag' ? 30 + KNAPP_H() : LAGE.typ === 'placera' ? 26 + KNAPP_H() : LAGE.typ === 'spar' ? 34 + 2 * KNAPP_H() : Math.max(LAGE.typ === 'pers' ? 36 : 34, 9 + KNAPP_H()));
const nedreH = () => (spel.meny ? menyH() : LAGE.typ !== 'titta' ? lageH() : BORD_H);
function ritaAllt(t, dt) {
  if (spel.besok) { ritaBesok(t, dt); return; }
  if (spel.foto) { ritaFoto(t, dt); return; }
  const sy = V.top + SKYLT_H + RAD_H, bordY = V.H - V.bot - nedreH();
  rect(0, 0, V.W, V.H, PAL.plo4);
  vy.vy(sy, bordY - INFO_H);
  vy.rita(t, dt);
  ritaHinderSkylt();
  ritaFyrverkeri(dt, sy, bordY - INFO_H);
  ritaSiffror(dt);
  ritaZoom();
  ritaSasong();
  ritaInfo(bordY - INFO_H, t);
  ritaSkylt(t);
  ritaRad(t);
  if (spel.meny) ritaMeny(t, bordY);
  else if (LAGE.typ !== 'titta') ritaLageBar(t, bordY);
  else ritaBord(t, bordY);
}
function ritaSiffror(dt) {
  g.save(); g.beginPath(); g.rect(KAM.vx, KAM.vy, KAM.vw, KAM.vh); g.clip();
  spel.siffror = spel.siffror.filter((f) => {
    f.t += dt;
    const [sx, sy] = vy.tillSkarm(f.x, f.y);
    skriv(f.s, Math.round(sx), Math.round(sy - f.t * 16), { align: 'c', color: f.farg, shadow: PAL.kontur });
    return f.t < 1.2;
  });
  g.restore();
}
// zoomen: ＋ och － byter mellan nära och hela parken (två lägen, som nypet), 🏠 går tillbaka till entrén.
// Knapparna står i kartans övre högra hörn, 44 pt, och syns inte medan guiden pågår (där kan de ändå inte tryckas).
function ritaZoom() {
  if (!vy.kanZooma()) return;
  const ut = vy.utzoomad();
  if (ut) {
    const s = T(['Whole park', 'Hela parken']), w = textW(s) + 12;
    panel(4, KAM.vy + 4, w, 13, 'mork');
    skriv(s, 4 + w / 2, KAM.vy + 7, { align: 'c', color: PAL.gul0 });
  }
  if (guide.guideAktiv()) return;
  // kartans övre högra hörn: nertill står meddelandena och listen med knappar
  const kb = KNAPP_H(), x = V.W - kb - 4, steg = kb + 3;
  let y = KAM.vy + 4;
  if (y + 3 * steg > KAM.vy + KAM.vh) return;
  const ner = (id) => (skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === id ? 2 : 0);
  const mitt = (yy, id) => [x + Math.floor(kb / 2), yy + Math.floor((kb - 3) / 2) + ner(id)];
  const zoomIn = () => { vy.zooma(false); mat('zoom_in'); }, zoomUt = () => { vy.zooma(true); mat('zoom_ut'); };
  knapp('zoom_in', x, y, kb, kb, '', zoomIn, { farg: 'papp', av: !ut, ljud: 'tap' });
  { const [cx, cy] = mitt(y, 'zoom_in'), f = ut ? PAL.ink : PAL.sten3; rect(cx - 4, cy - 1, 9, 3, f); rect(cx - 1, cy - 4, 3, 9, f); }
  y += steg;
  knapp('zoom_ut', x, y, kb, kb, '', zoomUt, { farg: 'papp', av: ut, ljud: 'tap' });
  { const [cx, cy] = mitt(y, 'zoom_ut'), f = ut ? PAL.sten3 : PAL.ink; rect(cx - 4, cy - 1, 9, 3, f); }
  y += steg;
  knapp('zoom_hem', x, y, kb, kb, '', () => { vy.tillEntren(); mat('zoom_hem'); }, { farg: 'papp', ljud: 'tap' });
  {
    // ett litet hus: rött tak, gräddvit vägg och en dörr
    const [cx, cy] = mitt(y, 'zoom_hem');
    rect(cx - 5, cy - 1, 11, 8, PAL.kontur); rect(cx - 4, cy - 1, 9, 7, PAL.vit); rect(cx - 4, cy + 5, 9, 1, PAL.gr3);
    for (let i = 0; i <= 6; i++) rect(cx - i - 1, cy - 7 + i, 2 * i + 3, 1, PAL.kontur);
    for (let i = 0; i <= 5; i++) rect(cx - i, cy - 6 + i, 2 * i + 1, 1, i === 0 ? PAL.rod0 : PAL.rod1);
    rect(cx - 1, cy + 2, 3, 4, PAL.tra3); px(cx + 1, cy + 4, PAL.gul1);
  }
}
// infolisten under parken: inkomst, besökare, glada och dygnet
function ritaInfo(y, t) {
  const h = INFO_H;
  rect(0, y, V.W, h, PAL.tra4); rect(0, y, V.W, 1, PAL.tra2);
  const ips = sim.inkomstPerSek(), n = P.gaster.length, pct = n ? Math.round(100 * P.glada / n) : 0;
  let x = 5;
  const del = (ik, s, f) => { bild(ikon(ik), x, y + 1); skriv(s, x + 14, y + 4, { color: f }); x += 14 + textW(s) + 8; };
  del('mynt', T(['+{0}/s', '+{0}/s'], tal(ips)), PAL.gul0);
  del('personal', tal(n), PAL.vit1);
  del('glad', pct + '%', PAL.filt0);
  // ⓘ: listen går att trycka på och förklarar siffrorna
  { const iy = y + 2; rect(x + 2, iy, 5, 1, PAL.bla2); rect(x + 1, iy + 1, 7, 1, PAL.bla2); rect(x, iy + 2, 9, 5, PAL.bla2); rect(x + 1, iy + 7, 7, 1, PAL.bla2); rect(x + 2, iy + 8, 5, 1, PAL.bla2);
    rect(x + 2, iy, 5, 1, PAL.bla1); rect(x + 4, iy + 2, 1, 1, PAL.vit); rect(x + 4, iy + 4, 1, 3, PAL.vit); rect(x + 3, iy + 4, 1, 1, PAL.vit); }
  // dygnet: en sol eller en måne och klockan
  const tim = Math.floor(((S.dygn + 0.25) % 1) * 24), min = Math.floor(((((S.dygn + 0.25) % 1) * 24) % 1) * 6) * 10;
  const kl = `${String(tim).padStart(2, '0')}:${String(min).padStart(2, '0')}`, kw = textW(kl);
  const mf = lager.myntFaktor();
  let rx = V.W - 5;
  if (mf > 1) { const s = '×' + mf, w = textW(s) + 8; rect(rx - w, y + 2, w, 10, PAL.rod2); skriv(s, rx - w / 2, y + 3, { align: 'c', color: PAL.vit }); rx -= w + 4; }
  skriv(kl, rx, y + 4, { align: 'r', color: P.natt > 0.5 ? PAL.bla0 : PAL.gul0 }); rx -= kw + 3;
  if (P.vader.s > 0.4) moln(rx - 9, y + 3, t); else solMane(rx - 8, y + 3, P.natt > 0.5, t);
  zon('info', 0, y, V.W, h, () => visa('park'));
}
function moln(x, y, t) {
  rect(x + 2, y, 4, 5, PAL.sten0); rect(x, y + 2, 9, 3, PAL.sten0); rect(x, y + 4, 9, 1, PAL.sten1);
  const f = Math.floor(t * 5) % 3; for (let i = 0; i < 3; i++) rect(x + 1 + i * 3, y + 5 + ((i + f) % 3), 1, 2, PAL.bla0);
}
function solMane(x, y, natt, t) {
  if (natt) { rect(x + 1, y, 5, 8, PAL.gul0); rect(x, y + 1, 7, 6, PAL.gul0); rect(x + 3, y, 4, 6, PAL.tra4); px(x + 6, y + 2, PAL.gul1); return; }
  rect(x + 1, y + 1, 6, 6, PAL.gul1); rect(x + 2, y, 4, 8, PAL.gul1); rect(x, y + 2, 8, 4, PAL.gul1); rect(x + 2, y + 2, 2, 2, PAL.gul0);
  void t;
}
// träskylten överst: meny, mynt, ädelstenar och stjärnor
function ritaSkylt(t) {
  const y = V.top, h = SKYLT_H;
  tra(0, 0, V.W, y + h);
  rect(0, y + h - 1, V.W, 1, PAL.kontur);
  const nere = skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === 'hud_install', dy = nere ? 1 : 0;
  panel(4, y + 4 + dy, 22, 21);
  for (let i = 0; i < 3; i++) rect(9, y + 9 + dy + i * 4, 12, 2, PAL.tra3);
  zon('hud_install', 2, y + 1, 28, 26, () => visa('install'));
  const studs = t - spel.mynt.studs < 0.15, lw = Math.min(84, Math.round(V.W * 0.34)), lx = 30;
  panel(lx, y + 4, lw, 21);
  if (studs) rect(lx + 2, y + 6, lw - 4, 15, PAL.gul0);
  bild(ikon('mynt'), lx + 4, y + 8);
  skriv(tal(saldoAttVisa()), lx + lw - 6, y + 10, { align: 'r', color: PAL.ink });
  zon('hud_mynt', lx, y + 2, lw, 24, () => visa('park'));
  const gx = lx + lw + 3, gw = Math.min(60, Math.round(V.W * 0.26));
  panel(gx, y + 4, gw, 21);
  bild(ikon('gem'), gx + 3, y + 8);
  // ädelstenarna säljs i butiken: ett grönt plus säger att det går att trycka
  { const px0 = gx + gw - 14, py = y + 9; rect(px0, py + 1, 11, 9, PAL.kontur); rect(px0 + 1, py, 9, 11, PAL.kontur); rect(px0 + 1, py + 1, 9, 9, PAL.filt2); rect(px0 + 1, py + 1, 9, 1, PAL.filt0); rect(px0 + 3, py + 5, 5, 1, PAL.vit); rect(px0 + 5, py + 3, 1, 5, PAL.vit); }
  skriv(tal(S.gem), gx + gw - 17, y + 10, { align: 'r', color: PAL.bla4 });
  zon('hud_gem', gx, y + 2, gw, 24, () => visa('butik', { fran: 'gem', markera: 'ficka' }));
  const sx = gx + gw + 3, sw = V.W - sx - 4;
  panel(sx, y + 4, sw, 21);
  bild(ikon('stjarna'), sx + 3, y + 8);
  skriv(`${S.stj}/5`, sx + sw - 5, y + 10, { align: 'r', color: PAL.ink });
  zon('hud_stj', sx - 2, y + 2, sw + 4, 24, () => visa('uppdrag'));
}
// träet i skylten och verktygslådan: plankor med egen ton, ådring, skarvar och spikar. Ritas en gång per storlek.
const TRAYTOR = new Map();
function tra(x, y, w, h) {
  const k = w + 'x' + h;
  let c = TRAYTOR.get(k);
  if (!c) {
    if (TRAYTOR.size > 6) TRAYTOR.clear();
    const P = window.ARK.Pix(w, h), hs = window.ARK.hash, F = [0xa46a3a, 0x8c5832, 0x7c4a2a, 0x66401f, 0x56321e];
    for (let yy = 0, n = 0; yy < h; yy += 9, n++) {
      let x0 = 0;
      while (x0 < w) {
        const lang = 60 + Math.floor(hs(x0, n, 3) * 60), mork = hs(x0, n, 5) > 0.55 ? 1 : 0, x1 = Math.min(w, x0 + lang);
        P.rect(x0, yy, x1 - x0, 9, F[1 + mork]); P.rect(x0, yy, x1 - x0, 1, F[mork]); P.rect(x0, yy + 8, x1 - x0, 1, F[4]);
        for (let r = 0; r < 3; r++) { const a = x0 + 6 + Math.floor(hs(x0, n, 7 + r) * (lang - 30)), l = 8 + Math.floor(hs(x0, n, 11 + r) * 16); P.rect(a, yy + 2 + r * 2, Math.min(l, x1 - a - 3), 1, F[2 + mork]); }
        P.rect(x1 - 1, yy, 1, 9, F[4]); P.px(x0 + 2, yy + 2, F[4]); P.px(x0 + 2, yy + 6, F[4]); P.px(x1 - 4, yy + 2, F[4]); P.px(x1 - 4, yy + 6, F[4]);
        x0 = x1;
      }
    }
    c = P.canvas(); TRAYTOR.set(k, c);
  }
  bild(c, x, y);
}
// raden under: nästa stjärna, och märken för gåvan, fyrverkeriet och kompisarna
function ritaRad(t) {
  const y = V.top + SKYLT_H, h = RAD_H;
  // fyrverkeriet säger hur det står till: tiden som är kvar (×2), Redo! eller tiden tills nästa
  const kortTid = (ms) => { const m = Math.max(1, Math.ceil(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60}` : `${m} min`; };
  const fyrRedo = lager.fyrOm() <= 0 && S.guide.klar, fyrPa = lager.fyrKvar() > 0;
  const etik = { tb_gava: T(['Gift', 'Gåva']), tb_fyr: fyrPa ? '×2 ' + kortTid(lager.fyrKvar()) : fyrRedo ? T(['Ready!', 'Redo!']) : lager.fyrOm() > 0 ? kortTid(lager.fyrOm()) : T(['Later', 'Senare']) };
  const bredd = (id) => Math.max(id === 'tb_fyr' ? 44 : 30, textW(etik[id]) + 8);
  const ids = ['tb_gava', 'tb_fyr'];
  const skW = V.W - 8 - ids.reduce((a, id) => a + bredd(id) + 3, 0);
  rect(0, y, V.W, h, PAL.tra4);
  panel(4, y + 1, skW, h - 4);
  const krav = lager.nastaKrav(), L = sim.parkLage();
  if (krav) {
    const lage = krav.map((k) => ({ k, l: lager.kravLage(k, L) })).filter((x) => x.l.har < x.l.mal);
    const v = lage[0] || { k: krav[0], l: lager.kravLage(krav[0], L) };
    bild(ikon('stjarna'), 8, y + 6);
    let s = lage.length ? rutor.kravText(v.k) : S.scen ? (S.scen.klar ? T(['All goals done!', 'Alla mål klara!']) : T(['Goals', 'Målen'])) : guide.guideAktiv() ? T(['Star {0}: all done!', 'Stjärna {0}: allt klart!'], S.stj + 1) : T(['The next star is ready!', 'Nästa stjärna är klar!']);
    const del = v.k.typ === 'har' || !lage.length ? '' : ` ${tal(Math.min(v.l.har, v.l.mal))}/${tal(v.l.mal)}`;
    while (textW(s + del) > skW - 26 && s.length > 4) s = s.slice(0, -2) + '.';
    skriv(s + del, 23, y + 5, { color: PAL.ink });
    const klara = krav.filter((k) => { const l = lager.kravLage(k, L); return l.har >= l.mal; }).length;
    stapel(23, y + 15, skW - 26, 5, (klara + Math.min(0.99, v.l.har / v.l.mal)) / krav.length, PAL.gul2, PAL.pap3);
    if (lage.length === 0) prick(skW, y + 3);
  } else { bild(ikon('stjarna'), 7, y + 6); skriv(T(['5 stars! Sell the park?', '5 stjärnor! Sälja parken?']), 21, y + 8, { color: PAL.ink }); }
  zon('nasta_stj', 4, y, skW, h - 2, () => visa('uppdrag'));
  let x = 4 + skW + 3;
  const marke = (id, ik, farg, gor, lampa) => {
    const nere = skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === id, mw = bredd(id), dy = nere ? 2 : 0;
    skarm.platta(x, y, mw, h - 2, farg, nere);
    bild(ikon(ik), Math.round(x + mw / 2 - 6), y + 1 + dy);
    skriv(etik[id], x + mw / 2, y + 13 + dy, { align: 'c', color: farg === 'papp' || farg === 'gul' ? PAL.ink : PAL.vit, shadow: farg === 'papp' || farg === 'gul' ? null : 'rgba(30,26,20,0.4)' });
    zon(id, x - 1, y, mw + 2, h, gor);
    if (lampa) prick(x + mw - 3, y + 2);
    x += mw + 3;
  };
  marke('tb_gava', 'gava', lager.gavaKlar() ? 'gul' : 'papp', () => visa('gava'), lager.gavaKlar());
  marke('tb_fyr', 'fyr', fyrPa ? 'ora' : fyrRedo ? 'bla' : 'papp', () => visa('fyr'), fyrRedo);
  void t;
}
// verktygslådan längst ner: fyra fack och butiken
function ritaBord(t, y) {
  const h = V.H - y;
  rect(0, y, V.W, 1, PAL.kontur);
  tra(0, y + 1, V.W, h - 1);
  rect(0, y + 1, V.W, 1, PAL.tra1);
  const butikW = 46, yta = V.W - 10 - butikW, cellW = Math.floor(yta / bordNu().length);
  bordNu().forEach((b, i) => {
    const cx = 6 + i * cellW + cellW / 2, id = 'nav_' + b.id;
    const nere = skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === id;
    const fw = Math.min(38, cellW - 3), fx = Math.round(cx - fw / 2), fy = y + 4, dy = nere ? 1 : 0, gul = b.id === 'bygg';
    // facket: en ljus träplatta med en mörk fördjupning, Bygg i gult
    skarm.fasad(fx, fy, fw, 28, 2, PAL.kontur);
    skarm.fasad(fx + 1, fy + 1, fw - 2, 26, 1, nere ? PAL.pap2 : gul ? PAL.gul1 : PAL.tra1);
    rect(fx + 2, fy + 1, fw - 4, 1, nere ? PAL.tra2 : gul ? PAL.gul0 : PAL.tra0); rect(fx + 1, fy + 2, 1, 23, nere ? PAL.tra2 : gul ? PAL.gul0 : PAL.tra0);
    rect(fx + 2, fy + 25, fw - 4, 2, gul ? PAL.gul3 : PAL.tra2); rect(fx + fw - 2, fy + 2, 1, 23, gul ? PAL.gul3 : PAL.tra2);
    const ic = stor(b.ikon);
    g.save(); g.beginPath(); g.rect(fx + 1, fy - 2, fw - 2, 29); g.clip();
    bild(ic, Math.round(cx - ic.width / 2), fy + 26 - ic.height + dy); g.restore();
    let s = T(b.namn);
    while (textW(s) > cellW - 1 && s.length > 3) s = s.slice(0, -2) + '.';
    skriv(s, Math.round(cx), y + 34, { align: 'c', color: PAL.vit, shadow: PAL.kontur });
    const antalTrasiga = b.id === 'personal' && !lager.antal('mekaniker') ? S.karta.obj.filter((o) => P.att.get(o.n)?.trasig).length : 0;
    if (antalTrasiga) { const s2 = String(antalTrasiga), w2 = Math.max(9, textW(s2) + 5); rect(fx + fw - w2 + 1, fy - 2, w2, 11, PAL.kontur); rect(fx + fw - w2 + 2, fy - 1, w2 - 2, 9, PAL.rod1); skriv(s2, fx + fw - w2 / 2 + 1, fy, { align: 'c', color: PAL.vit }); }
    else if (b.lampa()) prick(fx + fw - 3, fy + 1);
    zon(id, Math.round(cx - cellW / 2), y + 2, cellW, 43, b.gor);
  });
  const bx = V.W - butikW - 4, nereB = skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === 'nav_butik', by = y + 4 + (nereB ? 2 : 0);
  skarm.platta(bx, y + 4, butikW, 41, 'rod', nereB);
  skriv(T(['Shop', 'Butik']), bx + butikW / 2, by + 5, { align: 'c', color: PAL.vit, shadow: PAL.rod3 });
  bild(stor('butik'), bx + butikW / 2 - 15, by + 12);
  zon('nav_butik', bx - 2, y + 2, butikW + 4, 43, () => visa('butik', { fran: 'knapp' }));
  void t;
}
// byggmenyn: flikarna med namn överst, sakerna som kort med namn och pris i en rad som går att dra i sidled,
// och under korten en rad som säger hur många som finns och att man kan dra för fler
function menyIkon(k) { try { return GFX.MENY[k] ? GFX.MENY[k]() : ikon('bygg'); } catch { return ikon('bygg'); } }
const KORT_W = 48, KORT_H = 58;
const flikH = () => Math.max(27, skarm.pt(44));
const menyH = () => 3 + flikH() + 3 + KORT_H + 12;
// kortets namn på högst två rader. Ett ord som inte får plats delas med bindestreck: helst vid ett bindestreck, sedan
// före en känd ordled (hjul, karusell, bana …) och sist före en konsonant som följs av en vokal.
const namnRader = new Map();
const VOKAL = /[aeiouyåäöéüAEIOUYÅÄÖ]/;
const ORDLED = ['karusell', 'labyrint', 'rutschbana', 'raketerna', 'pistolracet', 'kastning', 'målning', 'klockan', 'ränning', 'hjul', 'bilar', 'skepp', 'huset', 'hus',
  'ränna', 'banan', 'bana', 'borg', 'båtar', 'tåget', 'fisken', 'mattan', 'musen', 'stånd', 'vagn', 'kiosk', 'vadd', 'bod', 'damm', 'spelet', 'korg', 'stolpe',
  'rabatt', 'träd', 'slinga', 'stång', 'båge', 'häst', 'klocka', 'plats', 'dosa', 'staty', 'pistol', 'flowers', 'ground'];
function delaOrd(o, w) {
  // kandidater [plats, vikt]: högre vikt vinner, sedan den längsta början vars rest får plats på en rad
  const kand = [];
  for (let i = 2; i < o.length - 1; i++) {
    if (textW(o.slice(0, i) + (o[i - 1] === '-' ? '' : '-')) > w) break;
    const rest = o.slice(i).toLowerCase();
    const vikt = o[i - 1] === '-' ? 3 : ORDLED.some((l) => rest.startsWith(l)) && i >= 3 ? 2 : !VOKAL.test(o[i]) && VOKAL.test(o[i + 1]) ? 1 : 0;
    kand.push([i, vikt, textW(o.slice(i)) <= w]);
  }
  if (!kand.length) return 1;
  kand.sort((a, b) => b[1] - a[1] || (b[2] ? 1 : 0) - (a[2] ? 1 : 0) || b[0] - a[0]);
  return kand[0][0];
}
function kortNamn(s, w) {
  const nyckel = s + '|' + w;
  if (namnRader.has(nyckel)) return namnRader.get(nyckel);
  const ut = [];
  for (const ord of s.split(' ')) {
    const sist = ut.length ? ut[ut.length - 1] : null;
    if (sist != null && textW(sist + ' ' + ord) <= w) { ut[ut.length - 1] = sist + ' ' + ord; continue; }
    let o = ord;
    while (textW(o) > w && o.length > 2) { const i = delaOrd(o, w); ut.push(o.slice(0, i) + (o[i - 1] === '-' ? '' : '-')); o = o.slice(i); }
    ut.push(o);
  }
  if (ut.length > 2) { let r = ut[1].replace(/-$/, '') + ut[2]; while (textW(r + '.') > w && r.length > 1) r = r.slice(0, -1); ut.length = 2; ut[1] = r + '.'; }
  else if (ut.length === 2 && textW(ut[1]) > w) { let r = ut[1]; while (textW(r + '.') > w && r.length > 1) r = r.slice(0, -1); ut[1] = r + '.'; }
  namnRader.set(nyckel, ut);
  return ut;
}
// en pil i kanten av kortraden: det finns fler kort åt det hållet. Ett tryck rullar tre kort.
function rullPil(id, x, y, h, hoger, gor) {
  g.globalAlpha = 0.85; rect(x, y, 11, h, PAL.tra4); g.globalAlpha = 1;
  rect(hoger ? x : x + 10, y, 1, h, PAL.kontur);
  const cy = Math.round(y + h / 2), cx = x + 4;
  for (let i = 0; i < 4; i++) { const dx = hoger ? i : 3 - i; rect(cx + dx, cy - 4 + i, 2, 1, PAL.gul0); rect(cx + dx, cy + 3 - i, 2, 1, PAL.gul0); }
  zon(id, x, y, 11, h, gor, { nyp: 2 });
}
function ritaMeny(t, y) {
  const h = V.H - y;
  rect(0, y, V.W, 1, PAL.kontur);
  tra(0, y + 1, V.W, h - 1);
  // flikarna: ikon och namn, 44 pt höga
  const fh = flikH(), stangW = Math.max(22, skarm.pt(44)), n = D.KATEGORIER.length, fw = Math.floor((V.W - 6 - stangW - 2) / n);
  D.KATEGORIER.forEach((k, i) => {
    const x = 3 + i * fw, vald = spel.kat === k.id, id = 'kat_' + k.id, nere = skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === id;
    rect(x, y + 3, fw - 1, fh, PAL.kontur);
    rect(x + 1, y + 4, fw - 3, fh - 2, vald ? PAL.gul1 : nere ? PAL.tra0 : PAL.tra1);
    rect(x + 1, y + 4, fw - 3, 1, vald ? PAL.gul0 : PAL.tra0);
    rect(x + 1, y + fh + 1, fw - 3, 1, vald ? PAL.gul3 : PAL.tra2);
    const ic = menyIkon(k.id);
    bild(ic, Math.round(x + (fw - 1) / 2 - ic.width / 2), y + 4 + Math.max(0, Math.floor((fh - 25 - ic.height) / 2)));
    let s = T(k.flik || k.namn); while (textW(s) > fw - 3 && s.length > 2) s = s.slice(0, -1);
    skriv(s, Math.round(x + (fw - 1) / 2), y + 3 + fh - 10, { align: 'c', color: vald ? PAL.ink : PAL.vit, shadow: vald ? null : PAL.tra4 });
    zon(id, x, y + 2, fw - 1, fh + 2, () => valjKat(k.id));
  });
  knapp('meny_stang', V.W - stangW - 3, y + 3, stangW, fh, '', stangMeny, { farg: 'rod', ljud: 'close' });
  { const cx = V.W - Math.round(stangW / 2) - 3, cy = y + 3 + Math.round((fh - 3) / 2) - 1; for (let i = -3; i <= 3; i++) { rect(cx + i, cy + i, 2, 1, PAL.vit); rect(cx + i, cy - i, 2, 1, PAL.vit); } }
  // korten
  const lista = D.listaKat(spel.kat).filter((k) => (S.scen || D.KATALOG[k].scen ? lager.kand(k) : true)).sort((a, b) => (D.KATALOG[b].sasong ? 1 : 0) - (D.KATALOG[a].sasong ? 1 : 0) || (lager.kand(b) ? 1 : 0) - (lager.kand(a) ? 1 : 0)), kw = KORT_W, steg = kw + 3, ky = y + fh + 6, kh = KORT_H;
  const total = lista.length * steg - 3;
  const max = Math.max(0, total - (V.W - 8));
  if (skarm.pek.ner && skarm.pek.drag && skarm.pek.y0 > ky && skarm.pek.y0 < ky + kh + 4) {
    if (spel.mrull0 == null) spel.mrull0 = spel.mrull;
    spel.mrull = Math.max(0, Math.min(max, spel.mrull0 + skarm.pek.x0 - skarm.pek.x)); skarm.pek.rullar = true;
  } else if (!skarm.pek.ner) spel.mrull0 = null;
  spel.mrull = Math.max(0, Math.min(max, spel.mrull));
  g.save(); g.beginPath(); g.rect(2, ky - 1, V.W - 4, kh + 2); g.clip();
  const fran = skarm.zonAntal();
  lista.forEach((id, i) => {
    const d = D.KATALOG[id], x = 4 + i * steg - Math.round(spel.mrull);
    if (x + kw < 0 || x > V.W) return;
    const las = !lager.kand(id), kopLas = d.kop && !lager.ager(d.kop), dyr = !las && !kopLas && S.mynt < d.kost;
    rect(x, ky, kw, kh, PAL.kontur);
    rect(x + 1, ky + 1, kw - 2, kh - 2, las ? PAL.sten1 : PAL.pap1);
    rect(x + 1, ky + 1, kw - 2, 1, las ? PAL.sten0 : PAL.pap0);
    if (d.sasong) { rect(x + 1, ky + 1, kw - 2, kh - 2, PAL.bla0); rect(x + 1, ky + 1, kw - 2, 2, PAL.bla2); }   // säsongens saker är blå
    const ic = rutor.motivIkon(id, lager.harGuld(id));
    if (ic) { if (las) g.globalAlpha = 0.45; bild(ic, x + Math.round((kw - ic.width) / 2), ky + 2); g.globalAlpha = 1; }
    // namnet, även på låsta kort
    const rader = kortNamn(namnPa(id), kw - 4);
    rader.forEach((r, j) => skriv(r, x + kw / 2, ky + 28 + j * 9, { align: 'c', color: las ? PAL.ink2 : PAL.ink }));
    const py = ky + kh - 11;
    if (las) {
      const pag = lager.forskar(id);
      if (pag) stapelLiten(x + 4, py + 2, kw - 8, 1 - Math.max(0, pag.klar - Date.now()) / (pag.tid * 1000));
      else if (lager.stjLas(id)) { const s = d.stj + '★', w = 12 + 2 + textW(s), lx = Math.round(x + (kw - w) / 2); bild(ikon('las'), lx, py - 2); skriv(s, lx + 14, py, { color: PAL.ink2 }); }
      else { const s = T(['Research', 'Forska']), w = 12 + 1 + textW(s); if (w <= kw - 2) { const lx = Math.round(x + (kw - w) / 2); bild(ikon('forska'), lx, py - 2); skriv(s, lx + 13, py, { color: PAL.ink2 }); } else skriv(s, x + kw / 2, py, { align: 'c', color: PAL.ink2 }); }
    }
    else if (kopLas) { rect(x + 2, py - 2, kw - 4, 10, PAL.filt2); skriv(butik.priceText(d.kop) || D.KOP[d.kop].usd, x + kw / 2, py, { align: 'c', color: PAL.vit }); }
    else skriv(tal(d.kost), x + kw / 2, py, { align: 'c', color: dyr ? PAL.rod2 : PAL.ink });
    zon('item_' + id, x, ky, kw, kh, () => valjSak(id));
  });
  g.restore();
  skarm.klippZoner(fran, ky, ky + kh);
  // fler kort åt sidan: pilar i kanterna och en rad under korten
  if (max > 0) {
    if (spel.mrull > 0) rullPil('meny_vanster', 2, ky, kh, false, () => { spel.mrull = Math.max(0, spel.mrull - 3 * steg); });
    if (spel.mrull < max) rullPil('meny_hoger', V.W - 13, ky, kh, true, () => { spel.mrull = Math.min(max, spel.mrull + 3 * steg); });
    const forst = Math.min(lista.length, Math.floor(spel.mrull / steg + 0.5) + 1), sist = Math.min(lista.length, Math.floor((spel.mrull + V.W - 8 + 3) / steg));
    const s = spel.mrull < max ? T(['{0}–{1} of {2} · drag for more', '{0}–{1} av {2} · dra för fler'], forst, sist, lista.length) : T(['{0}–{1} of {2}', '{0}–{1} av {2}'], forst, sist, lista.length);
    skriv(s, V.W / 2, ky + kh + 3, { align: 'c', color: PAL.vit1, shadow: PAL.tra4 });
  }
  void t;
}
// Flytta i rutan för ett åk: samma placeringsläge, men åket tar med sig kön och nivån och det kostar ingenting
function flyttaObj(o) {
  R.ko.length = 0; stang();
  spel.meny = false;
  vy.satLage('placera', o.id, o.n);
  meddela(T(['Tap where it should stand, then Move.', 'Tryck där det ska stå och sedan på Flytta.']), PAL.gul0, { d: 3.5 });
  mat('flytta_start');
}
function flyttaHit() {
  const o = varld.hittaObj(LAGE.flyttN), k = vy.spokeLage();
  if (!o) { vy.satLage('titta'); return; }
  if (!k || !k.ok) { ljud.spela('warn'); meddela(hinderText(hinder(o.id, LAGE.gx, LAGE.gy, k)), PAL.ora0); return; }
  if (o.x === LAGE.gx && o.y === LAGE.gy) { vy.satLage('titta'); return; }
  const res = varld.flytta(o, LAGE.gx, LAGE.gy);
  if (!res) return;
  sim.flyttad(o);
  ljud.spela('build'); mat('flytta_' + o.id);
  vy.satLage('titta');
  if (!res.vagOk && varld.harKo(o.id)) meddela(T(['Moved! The queue doesn\'t reach a path yet. Tap the sign to build a longer queue.', 'Flyttat! Kön når ingen väg än. Tryck på skylten för att bygga en längre kö.']), PAL.ora0, { d: 5 });
  else if (!res.vagOk) meddela(T(['Moved! No path reaches it yet.', 'Flyttat! Ingen väg når fram än.']), PAL.ora0, { d: 4 });
  else meddela(res.tillbaka ? T(['Moved! The queue was shortened, you got {0} coins back.', 'Flyttat! Kön blev kortare, du fick tillbaka {0} mynt.'], tal(res.tillbaka)) : T(['Moved!', 'Flyttat!']), PAL.gul0);
}
// listen i väg-, riv- och placeringsläget
function ritaLageBar(t, y) {
  const h = V.H - y;
  rect(0, y, V.W, 1, PAL.kontur);
  tra(0, y + 1, V.W, h - 1);
  const klarW = 58;
  if (LAGE.typ === 'vag') {
    // överst räknaren: vad dragningen kostar medan du drar (eller vad den senaste kostade)
    const nu = spel.drag ? spel.drag.length : spel.senast, kh = KNAPP_H(), by = y + 15;
    bild(menyIkon('vag'), 4, y + 1);
    skriv(nu ? T(['{0} new tiles · {1} coins', '{0} nya rutor · {1} mynt'], nu, tal(nu * D.VAG_KOST)) : T(['Paths · {0} coins per tile', 'Väg · {0} mynt per ruta'], tal(D.VAG_KOST)), 23, y + 5, { color: nu ? PAL.gul0 : PAL.vit, shadow: PAL.tra4 });
    // knapparna: flytta kartan / lägga väg, ångra och klar
    const fs = LAGE.flytta ? T(['Lay path', 'Lägg väg']) : T(['Move map', 'Flytta karta']);
    const fw = Math.min(Math.max(textW(T(['Lay path', 'Lägg väg'])), textW(T(['Move map', 'Flytta karta']))) + 24, Math.floor((V.W - 12) * 0.42)), aw = Math.min(textW(T(['Undo', 'Ångra'])) + 24, Math.floor((V.W - 12) * 0.3)), kw = V.W - 8 - fw - aw - 8;
    knapp('vag_flytta', 4, by, fw, kh, fs, () => { LAGE.flytta = !LAGE.flytta; vagDragKlar(); }, { farg: LAGE.flytta ? 'gul' : 'bla', ikon: LAGE.flytta ? menyIkon('vag') : ikon('hand') });
    knapp('vag_angra', 4 + fw + 4, by, aw, kh, T(['Undo', 'Ångra']), angraVag, { farg: 'papp', ikon: ikon('angra'), av: !spel.angra.length, tryckAv: true });
    knapp('vag_klar', V.W - kw - 4, by, kw, kh, T(['Done', 'Klar']), vagKlar, { farg: 'gron' });
    skriv(LAGE.flytta ? T(['Drag = move the map', 'Dra = flytta kartan']) : T(['Drag = lay path · two fingers = move', 'Dra = lägg väg · två fingrar = flytta']), V.W / 2, by + kh + 2, { align: 'c', color: PAL.vit1, shadow: PAL.tra4 });
  } else if (LAGE.typ === 'mark') {
    const o = D.OMRADEN.find((x) => x.id === LAGE.id), kan = lager.omradeKan(o.id), kh = KNAPP_H(), ks = kan ? tal(o.kost) : T(['Locked', 'Låst']);
    const tw = Math.max(44, textW(T(['Back', 'Tillbaka'])) + 14), bw = Math.max(52, textW(ks) + 32), tx = V.W - bw - tw - 8;
    bild(ikon(kan ? 'karta' : 'las'), 5, y + 4 + ((kh - 12) >> 1));
    skarm.wrap(T(o.namn), tx - 24).slice(0, 2).forEach((r, i) => skriv(r, 21, y + 6 + i * 11, { color: PAL.vit, shadow: PAL.tra4 }));
    knapp('mark_tillbaka', tx, y + 4, tw, kh, T(['Back', 'Tillbaka']), () => { vy.satLage('titta'); visa('mark'); }, { farg: 'papp' });
    knapp('mark_kop', V.W - bw - 4, y + 4, bw, kh, ks, () => { if (!kan) { ljud.spela('warn'); meddela(T(['Buy {0} first', 'Köp {0} först'], T(D.OMRADEN.find((x) => x.id === o.kraver).namn)), PAL.ora0); return; } if (S.mynt < o.kost) return saknas(o.kost); kopMark(o.id); }, { farg: kan && S.mynt >= o.kost ? 'gron' : 'gra', ikon: ikon(kan ? 'mynt' : 'las'), ljud: null, tryckAv: true });
  } else if (LAGE.typ === 'spar') ritaSparBar(y);
  else if (LAGE.typ === 'riv') {
    bild(menyIkon('riv'), 6, y + 8);
    skriv(T(['Tap what should go', 'Tryck på det som ska bort']), 26, y + 12, { color: PAL.vit, shadow: PAL.tra4 });
    knapp('riv_klar', V.W - klarW - 4, y + 4, klarW, KNAPP_H(), T(['Done', 'Klar']), () => { vy.satLage('titta'); spel.meny = true; spel.kat = 'ak'; }, { farg: 'gron' });
  } else if (LAGE.typ === 'ko') {
    const o = varld.hittaObj(LAGE.koN);
    bild(menyIkon('vag'), 6, y + 8);
    const n = o ? o.ko.length : 0, nar = o && varld.koSlut(o.ko);
    skriv(T(['Queue · {0} squares · {1} each', 'Kö · {0} rutor · {1} st'], n, tal(D.VAG_KOST)), 26, y + 7, { color: PAL.vit, shadow: PAL.tra4 });
    skriv(nar ? T(['Reaches the path', 'Når vägen']) : T(['Drag to a path', 'Dra fram till en väg']), 26, y + 18, { color: nar ? PAL.gul0 : PAL.ora0, shadow: PAL.tra4 });
    knapp('ko_klar', V.W - klarW - 4, y + 4, klarW, KNAPP_H(), T(['Done', 'Klar']), () => { vy.satLage('titta'); }, { farg: 'gron' });
  } else if (LAGE.typ === 'pers') {
    const p = S.personal.find((q) => q.nr === LAGE.persNr);
    // figuren själv i listen, i en liten ram
    rect(4, y + 3, 20, 28, PAL.kontur); rect(5, y + 4, 18, 26, PAL.vit1);
    if (p) { g.save(); g.beginPath(); g.rect(5, y + 4, 18, 26); g.clip(); rutor.portratt(p, 14, y + 29, t); g.restore(); }
    const kh = KNAPP_H(), sw = Math.max(klarW, textW(T(['Later', 'Senare'])) + 20), tw = V.W - sw - 36;
    const rad = skarm.wrap(T(['Tap a path where {0} should work', 'Tryck på en väg där {0} ska jobba'], p ? p.namn : ''), tw).slice(0, 2);
    rad.forEach((r, i) => skriv(r, 28, y + 4 + i * 10, { color: PAL.vit, shadow: PAL.tra4 }));
    skriv(T(['Yellow paths work · or drag', 'De gula vägarna går · eller dra']), 28, y + 4 + rad.length * 10, { color: PAL.gul0, shadow: PAL.tra4 });
    // Senare finns alltid, även i guiden: då jobbar hen i hela parken och guiden går vidare
    knapp('pers_klar', V.W - sw - 4, y + 3, sw, kh, T(['Later', 'Senare']), () => {
      vy.satLage('titta');
      if (guide.guideAktiv() && p) { meddela(T(['{0} works in the whole park for now.', '{0} jobbar i hela parken så länge.'], p.namn), PAL.gul0); guide.guideHandelse('placerad_personal'); }
    }, { farg: 'papp' });
  } else if (LAGE.typ === 'placera') {
    const d = D.KATALOG[LAGE.id], k = vy.spokeLage(), h = hinder(LAGE.id, LAGE.gx, LAGE.gy, k), kh = KNAPP_H(), flytt = LAGE.flyttN != null;
    const byggS = flytt ? T(['Move', 'Flytta']) : T(['Build', 'Bygg']);
    const bw = Math.max(44, textW(byggS) + 20), tw = Math.max(44, textW(T(['Back', 'Tillbaka'])) + 14), tx = V.W - bw - tw - 8;
    const ic = rutor.motivIkon(LAGE.id);
    if (ic) bild(ic, 3, y + 3 + Math.max(0, Math.floor((kh - 24) / 2)));
    let s = namnPa(LAGE.id); while (textW(s) > tx - 34 && s.length > 3) s = s.slice(0, -2) + '.';
    skriv(s, 30, y + 5, { color: PAL.vit, shadow: PAL.tra4 });
    if (flytt) skriv(T(['Move · free', 'Flytta · gratis']), 30, y + 18, { color: PAL.gul0, shadow: PAL.tra4 });
    else { bild(ikon('mynt'), 30, y + 15); skriv(tal(d.kost), 44, y + 18, { color: S.mynt >= d.kost ? PAL.gul0 : PAL.rod0, shadow: PAL.tra4 }); }
    const tillbaka = () => { const n = LAGE.flyttN; vy.satLage('titta'); if (n != null) visa('obj', { n }); else spel.meny = true; };
    knapp('placera_av', tx, y + 4, tw, kh, T(['Back', 'Tillbaka']), tillbaka, { farg: 'papp' });
    knapp('bekrafta', V.W - bw - 4, y + 4, bw, kh, byggS, byggHar, { farg: h ? 'gra' : 'gron', ljud: null, tryckAv: true });
    // varför Bygg är grå, direkt under knapparna (och vid spöket på kartan)
    if (h) skriv(hinderText(h), V.W - 4, y + 4 + kh + 2, { align: 'r', color: PAL.ora0, shadow: PAL.tra4 });
    skriv(flytt ? T(['Tap where it goes · tap again = move', 'Tryck där det ska stå · tryck igen = flytta']) : T(['Tap where it goes · tap again = build', 'Tryck där det ska stå · tryck igen = bygg']), V.W / 2, y + 4 + kh + 12, { align: 'c', color: PAL.vit1, shadow: PAL.tra4 });
  }
  void t;
}

// ---------- fyrverkeri och fest över parken ----------
const FYR_F = [[PAL.rod1, PAL.ora0], [PAL.gul1, PAL.vit], [PAL.bla1, PAL.bla0], [PAL.filt0, PAL.gul0], [PAL.ora0, PAL.gul0], ['#d878c8', '#fff0f8']];
const FYR_FORM = ['ring', 'dubbel', 'palm', 'klot', 'stjarna'];
// stor = fyrverkeriet spelaren tänder själv: större smällar, tätare, och en salva på slutet
function fyrverkeri(n, stor = false) {
  for (let i = 0; i < n; i++) {
    const salva = stor && i >= n - 6;
    spel.fyr.push({ x: 24 + Math.random() * (KAM.vw - 48), y: 34 + Math.random() * (stor ? KAM.vh * 0.42 : 60), t: -(salva ? (n - 6) * 0.3 + 0.8 + (i - n + 6) * 0.08 : i * 0.3), r: (stor ? 34 : 22) + Math.random() * 12, f: FYR_F[(Math.random() * FYR_F.length) | 0], form: FYR_FORM[(Math.random() * FYR_FORM.length) | 0], v: Math.random() * 6, svaj: (Math.random() - 0.5) * 16, stor });
  }
}
function fest() { fyrverkeri(7); }
function ritaFyrverkeri(dt, top, bot) {
  if (!spel.fyr.length) { if (lager.fyrKvar() > 0 && P.natt > 0.4 && Math.random() < dt * 0.8) fyrverkeri(1); return; }
  g.save(); g.beginPath(); g.rect(0, top, V.W, bot - top); g.clip();
  spel.fyr = spel.fyr.filter((f) => {
    f.t += dt;
    if (f.t < 0) return true;
    const x = Math.round(KAM.vx + f.x), y0 = top + Math.round(f.y);
    if (f.t < 0.7) {   // raketen med svans av gnistor
      for (let k = 0; k < 7; k++) {
        const u = f.t / 0.7 - k * 0.035; if (u < 0) break;
        const e = 1 - (1 - u) * (1 - u);
        g.globalAlpha = 1 - k / 7; rect(Math.round(x + f.svaj * (1 - e)) + (k % 2 && k > 2 ? 1 : 0), Math.round(bot - (bot - y0) * e), k < 2 ? 2 : 1, 3, k < 2 ? PAL.vit : f.f[1]);
      }
      g.globalAlpha = 1; return true;
    }
    const s = f.t - 0.7, a = s / 1.7;
    if (a >= 1) return false;
    // blixten lyser upp parken ett ögonblick
    if (s < 0.12) { g.globalAlpha = (f.stor ? 0.2 : 0.1) * (1 - s / 0.12); rect(0, top, V.W, bot - top, f.f[1]); g.globalAlpha = 1; rect(x - 3, y0 - 3, 7, 7, PAL.vit); rect(x - 5, y0 - 1, 11, 3, PAL.vit); rect(x - 1, y0 - 5, 3, 11, PAL.vit); }
    const ut = 1 - Math.pow(1 - Math.min(1, a * 1.5), 3), fall = a * a * 26, antal = f.form === 'palm' ? 9 : f.form === 'klot' ? 26 : 18;
    const prickar = (r, v, storlek, farg) => rect(Math.round(x + Math.cos(v) * r), Math.round(y0 + Math.sin(v) * r + fall), storlek, storlek, farg);
    g.globalAlpha = a < 0.55 ? 1 : (1 - a) / 0.45;
    for (let k = 0; k < antal; k++) {
      const v = f.v + k / antal * Math.PI * 2;
      let r = f.r * ut;
      if (f.form === 'klot') r *= 0.35 + 0.65 * ((k * 7) % 13) / 12;
      else if (f.form === 'stjarna') r *= k % 2 ? 0.55 : 1;
      prickar(r, v, a < 0.4 ? 3 : 2, f.f[0]);
      prickar(r * 0.86, v, 2, f.f[1]); prickar(r * 0.72, v, a < 0.6 ? 2 : 1, f.f[0]); if (a < 0.45) prickar(r * 0.56, v, 1, f.f[1]);   // strålen: en svans in mot mitten
      if (f.form === 'palm') for (let q = 1; q < 5; q++) rect(Math.round(x + Math.cos(v) * r * (1 - q * 0.13)), Math.round(y0 + Math.sin(v) * r * (1 - q * 0.13) + fall * (1 - q * 0.16)), 2, 2, f.f[q % 2]);
      if (f.form === 'dubbel') prickar(r * 0.5, v + 0.17, 2, f.f[1]);
    }
    // glittret som faller och blinkar
    if (a > 0.3) for (let k = 0; k < 14; k++) if (Math.floor(f.t * 14 + k) % 3) { const v = f.v + k * 2.4; rect(Math.round(x + Math.cos(v) * f.r * (0.3 + (k % 5) * 0.16)), Math.round(y0 + Math.sin(v) * f.r * (0.3 + (k % 4) * 0.18) + (a - 0.3) * (34 + k * 2)), 1, 1, k % 2 ? PAL.vit : PAL.gul0); }
    g.globalAlpha = 1;
    return true;
  });
  g.restore();
}

// ---------- mynten flyger till skylten och räknas upp ----------
function lcdPunkt() { return { x: 40, y: V.top + 10 }; }
function flygMynt(x, y, summa) {
  if (!summa) return;
  const t = performance.now() / 1000, antal = Math.min(6, 2 + Math.floor(Math.log10(summa + 1))), del = Math.floor(summa / antal);
  for (let i = 0; i < antal; i++) spel.mynt.flyger.push({ x, y, t0: t + i * 0.07, v: i < antal - 1 ? del : summa - del * (antal - 1), sida: (Math.random() - 0.5) * 30 });
  spel.mynt.iLuften += summa;
}
function ritaFlygandeMynt(t) {
  const mal = lcdPunkt(), m = spel.mynt, bm = ikon('mynt');
  m.flyger = m.flyger.filter((f) => {
    const a = (t - f.t0) / 0.6;
    if (a < 0) return true;
    if (a >= 1) { m.iLuften = Math.max(0, m.iLuften - f.v); m.studs = t; return false; }
    const e = a * a * (3 - 2 * a), kx = f.x + f.sida, ky = f.y - 50, u = 1 - e;
    bild(bm, Math.round(u * u * f.x + 2 * u * e * kx + e * e * mal.x - 6), Math.round(u * u * f.y + 2 * u * e * ky + e * e * mal.y - 6));
    return true;
  });
}
function saldoAttVisa() {
  const m = spel.mynt, mal = S.mynt - m.iLuften;
  if (m.visat == null || mal < m.visat) m.visat = mal;
  else if (mal > m.visat) m.visat = Math.min(mal, m.visat + Math.max(1, Math.ceil((mal - m.visat) * 0.18)));
  return m.visat;
}

// ---------- korta meddelanden: en remsa ovanför verktygslådan ----------
function ritaMeddelande(nu) {
  const m = spel.meddelande;
  if (!m) return;
  if (spel.besok || (spel.foto && !m.foto)) { spel.meddelande = null; return; }
  if (oppen()) { m.t = nu - Math.min(0.15, (nu - m.t) / 1000) * 1000; return; }
  const a = (nu - m.t) / 1000;
  if (a > m.d) { spel.meddelande = null; return; }
  const golv = V.H - V.bot - nedreH() - INFO_H - 6;
  const rader = skarm.wrap(m.s, V.W - 30).slice(0, 3), w = Math.min(V.W - 16, Math.max(...rader.map((r) => textW(r))) + 20);
  const kh = m.knapp ? KNAPP_H() : 0, x = (V.W - w) >> 1, h = 9 + rader.length * 11 + (kh ? kh + 4 : 0), y = golv - h + Math.round(Math.max(0, 0.15 - a) * 60);
  panel(x, y, w, h, 'mork');
  rader.forEach((r, i) => skriv(r, V.W / 2, y + 5 + i * 11, { align: 'c', color: m.farg }));
  if (kh) { const kw = Math.min(w - 12, textW(m.knapp.s) + 34); knapp(m.knapp.id, (V.W - kw) >> 1, y + h - kh - 5, kw, kh, m.knapp.s, () => { const k = m.knapp; spel.meddelande = null; k.f(); }, { farg: 'gron', ikon: ikon('mynt') }); }
}

// ---------- fingret, bakgrunden och starten ----------
skarm.pekskarm({ tryck: (id) => guide.guideTryck(id), ljud(n) { ljud.vacka(); ljud.spela(n); }, sparning: () => ljud.vacka() });
document.addEventListener('visibilitychange', () => {
  const borta = document.hidden;
  ljud.tyst(borta);
  if (borta) { S.borta = Date.now(); lager.spara(true); skickaVecka(); return; }
  const res = lager.bortaKassa();
  if (!res || guide.guideAktiv() || res.sek <= 600 || !res.summa) return;
  visa('bort', { res }); mat('kassa_full');
});
butik.startShop((k) => k && kopKlart(k));
notiser.startNotify((djup) => { if (djup === 'kassa') return; if (lager.gavaKlar()) visa('gava'); });
function lasVersion() {
  uppd.appinfo().then((info) => { { const v = String(info.app || '').split('.').map(Number); spel.fotoApp = !!info.app && (v[0] > 1 || (v[0] === 1 && v[1] >= 1)); } spel.versionsrad = ['Roller Coaster Builder ' + info.spel, info.app && 'app ' + info.app, info.vantar && T(['update ready', 'uppdatering klar'])].filter(Boolean).join(' · '); }).catch(() => {});
}
uppd.vidAppinfo(lasVersion); lasVersion();
if (lager.nySpelare) mat('ny_spelare');
(function forstaBilden() {
  if (S.sett.franV1 && !S.sett.franV1Visad) {
    S.sett.franV1Visad = true; S.guide = { steg: 0, del: 0, klar: false }; lager.spara(true); mat('fran_v1');
    visa('beloning', { titel: T(['A brand new park!', 'En helt ny park!']), ikon: 'pip', text: T(['Brightpier has moved to a big meadow, and now you build everything yourself: paths, rides, stalls and lights. Your coins and gems came along, plus 1,000 coins and 20 gems as a thank you.', 'Brightpier har flyttat till en stor äng, och nu bygger du allt själv: vägar, åk, stånd och lampor. Dina mynt och ädelstenar följde med, plus 1 000 mynt och 20 ädelstenar som tack.']) });
    return;
  }
  if (guide.guideAktiv()) { P.nasta = 0.5; return; }
  const res = lager.nySpelare ? null : lager.bortaKassa(), kassa = res && res.summa && res.sek > 120 ? res : null;
  // kassan, välkomstgåvan och dagens gåva i ett enda ark
  let valk = null;
  if (dagarBorta >= 3 && !lager.nySpelare) {
    valk = { mynt: Math.round({ 3: 400, 7: 800, 14: 1500 }[dagarBorta >= 14 ? 14 : dagarBorta >= 7 ? 7 : 3] * lager.skala()), gem: 10 };
    S.mynt += valk.mynt; S.gem += valk.gem; lager.spara(true); mat('valkommen_tillbaka');
  }
  if (kassa) {
    const gava = lager.gavaKlar() ? lager.taGava() : null;
    if (gava) mat('gava');
    visa('bort', { res: kassa, valk, gava }); mat('kassa_full');
  } else {
    if (valk) visa('beloning', { titel: T(['Welcome back!', 'Välkommen tillbaka!']), ikon: 'pip', text: T(['The visitors missed you! A welcome-back gift: {0} coins and 10 gems.', 'Besökarna har saknat dig! En välkommen-tillbaka-gåva: {0} mynt och 10 ädelstenar.'], tal(valk.mynt)) });
    if (lager.gavaKlar() && !lager.nySpelare) visa('gava');
  }
  setTimeout(visaErbjudande, 400);
  // några besökare finns redan i parken när man kommer tillbaka
  for (let i = 0; i < 40; i++) sim.uppdatera(0.5);
})();
Object.assign(window, { __visa: visa, __stang: stang, __V: V, __zon: skarm.zonAv, __zoner: skarm.allaZoner, __guide: () => guide.guideSteg(), __sim: (sek) => { for (let i = 0; i < sek * 20; i++) sim.uppdatera(1 / 20); }, __varld: varld, __bana: banModul, __vy: vy, __lager: lager, __sim$: sim, __fyr: fyrverkeri, __H: { scenStart, scenHem, besokVan, skickaVecka } });

// ---------- bildrutan ----------
let sistaRuta = performance.now(), stjT = 0, varNatt = P.natt > 0.5;
function ruta(nu) {
  const dt = Math.min(0.1, (nu - sistaRuta) / 1000), t = nu / 1000;
  sistaRuta = nu;
  const pausad = oppen();
  if (!pausad) sim.uppdatera(dt);
  if (spel.foto) { const h = himmel(spel.foto.natt ? 0.8 : 0.3); P.natt = h.natt; P.ton = h.ton; }
  if (window.balans8 && !document.hidden && !spel.besok) window.balans8.tick(dt);
  // guidens natt: skymningen spolas fram medan Pip berättar, och natten får gå i lugn takt sedan
  if (guide.guideSteg() === 'natt' && !pausad && S.dygn < 0.7) S.dygn = Math.max(S.dygn, 0.5) + dt * 0.035;
  vy.TIPS.vag = guide.guideSteg() === 'vag' && LAGE.typ === 'vag' ? (vy.TIPS.vag || varld.forslagVag()) : null;
  if (spel.besok && !lager.paBesok()) besokHem();
  if (!spel.besok) raknaVecka();
  stjT += spel.besok ? 0 : dt;
  if (stjT > 1) { stjT = 0; kollaSasong(); kollaHumor(); kollaStjarna(); kollaGuideMynt(); kollaForskning(); }
  const natt = P.natt > 0.5;
  if (natt !== varNatt) { varNatt = natt; spelaMusik(); if (natt && forsta('natt_forsta')) mat('natt_forsta'); if (natt && forsta('forsta_natt') && S.guide.klar) meddela(T(['Night falls and the lights come on. Dark paths make visitors uneasy: put up lamp posts!', 'Det blir natt och lamporna tänds. Mörka vägar gör besökarna oroliga: sätt ut lyktstolpar!']), PAL.bla0, { d: 5 }); }
  // parken är full: fler biljetter kommer bara av högre nivåer eller dubbla mynt. Visas en gång
  if (P.gaster.length >= D.GAST_MAX && !S.sett.park_full && !S.scen && !spel.besok && S.guide.klar && !oppen() && !spel.foto && !spel.meny && LAGE.typ === 'titta' && !guide.guideAktiv()) {
    S.sett.park_full = true; lager.spara(); mat('park_full');
    const s = T(['The park is full! Upgrade your rides or double the tickets.', 'Parken är full! Uppgradera åken eller dubbla biljetterna.']);
    if (lager.ager('guldkassa')) meddela(T(['The park is full! Upgrade your rides to earn more.', 'Parken är full! Uppgradera åken för att tjäna mer.']), PAL.gul0, { d: 5 }); else erbjud('guldkassa', { fraga: true, plats: 'park_full', skal: s });
  }
  ritaAllt(t, pausad ? 0 : dt);
  rutor.ritaRuta(t);
  ritaFlygandeMynt(t);
  guide.ritaGuide({ var: 'spel', ruta: R.namn, argument: [tal(lager.byggKost('tekoppar')), tal(Math.min(S.mynt, lager.byggKost('tekoppar')))] }, t);
  ritaMeddelande(nu);
  skarm.zonerKlara();
  requestAnimationFrame(ruta);
}
skarm.anpassa();
window.addEventListener('resize', skarm.anpassa);
spelaMusik();
requestAnimationFrame(ruta);
setInterval(() => { if (!document.hidden) skickaVecka(); }, 12e4);
// vännerna kan ha lagt till mig sedan sist: hämta listan, skicka upp parken och ta emot gillningarna
setTimeout(async () => { if (!kompisar.kod()) return; try { const l = await kompisar.lista(lager.idag()); if (l) spel.kompisar = l.vanner || []; } catch { /* inget nät */ } skickaPark(true); hamtaGillor(); }, 4000);
