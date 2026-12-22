// Roller Coaster Builder: Idle – spelets nav. Här möts parken, kartan, arken, ljudet och appen.
// Du ärver Brightpier, en rostig nöjespark längst ut på en pir där bara karusellen snurrar. Bygg attraktioner och stånd,
// anställ personal, samla stjärnor och öppna nya zoner: Skogsdalen, Spökkullen, Rymdhamnen och Kristallviken.
// Skärmen uppifrån: en träskylt med meny, mynt, ädelstenar och stjärnor, raden «Nästa stjärna» med gåvan, fyrverkeriet
// och kompisarna, piren uppifrån (dra för att se mer) och längst ner verktygslådan med fyra fack och butiken.
import { VERSION, WEB, APP_STORE_ID, BUNDLE, STATS_APP as APPNAMN } from './config.js';
import * as skarm from './skarm.js';
import { ikon, stor } from './grafik.js';
import * as lager from './lager.js';
import * as D from './data.js';
import * as park from './park.js';
import { P } from './park.js';
import * as karta from './karta.js';
import { KAM } from './karta.js';
import * as rutor from './rutor.js';
import * as ljud from './ljud.js';
import * as guide from './guide.js';
import * as butik from './shop.js';
import * as notiser from './notify.js';
import { happyMoment as gladStund } from './rate.js';
import { shareInvite as delaKod } from './share.js';
import { vanner as kompisar } from './vanner.js';
import * as uppd from './appupdate.js';
import { T, tal } from './sprak.js';

const { g, V, PAL, rect, px, bild, panel, skriv, textW, zon, stapel, prick } = skarm;
const { S } = lager;
const { visa, stang, oppen, R } = rutor;

uppd.startaAppuppdatering();
function mat(h) { try { if (window.stats8) window.stats8.h(h); } catch { /* utan nät */ } }
// balansagentens tre händelser (balans8.js), bara för den som börjat med 1.0.2: annars stämmer inte speltiden
const b8 = (f, n) => { try { if (S.bal.mat && window.balans8) window.balans8[f](n); } catch { /* utan nät */ } };
try { if (window.stats8) window.stats8.start(APPNAMN, { version: VERSION, befintlig: false, forsta: new Date(S.skapad).toISOString().slice(0, 10) }); } catch { /* ok */ }

// smeknamnet till kompisarna: två ord ur en egen lista och ett tal, aldrig något spelaren skriver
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

const spel = { mynt: { flyger: [], iLuften: 0, visat: null, studs: 0 }, meddelande: null, kompisar: [], topplista: null, flerSpel: [], versionsrad: '', siffror: [], kassaT: 0, skrikT: 0 };
Object.assign(window, { __G: spel, __S: S, __R: R, __P: P, __K: KAM });
function oppnaLank(url) {
  const webb = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
  try { if (webb && webb.open) return webb.open({ url }); } catch { /* faller tillbaka */ }
  window.open(url, '_blank');
}
function meddela(s, farg = PAL.vit, extra = {}) { spel.meddelande = Object.assign({ s, farg, t: performance.now(), d: 2.8 }, extra); }
function siffra(x, y, s, farg = PAL.gul1) { if (spel.siffror.length < 24) spel.siffror.push({ x, y, s, farg, t: 0 }); }
function spelaMusik() { ljud.musik(D.ZONER[S.zon].musik); }
const forsta = (nyckel) => { if (S.sett[nyckel]) return false; S.sett[nyckel] = true; lager.spara(); return true; };

// ---------- parken ----------
park.parkHandelser({
  betalt(i, summa, n) {
    lager.geMynt(summa); park.laggInkomst(summa);
    const r = park.ruta(i), x = i === 'drake' ? r.x + 30 : r.sida ? r.x + r.w - 14 : r.x + 14;
    siffra(x, r.y + r.h - 14, '+' + tal(summa));
    const nu = performance.now();
    if (nu - spel.kassaT > 350) { spel.kassaT = nu; ljud.spela('kassa'); }
    if (S.turer < 1 + n) mat('forsta_vinst');
    if (S.turer >= 10 && forsta('tio_turer')) mat('tio_turer');
    kollaGuideMynt();
  },
  skrik(i, n) {
    const att = lager.tomt(i)?.att;
    const nu = performance.now();
    if (nu - spel.skrikT < 1500 || !['bergbana', 'drake', 'stock', 'spokhus', 'raket', 'kristall', 'radiobil'].includes(att)) return;
    spel.skrikT = nu; ljud.spela(att === 'drake' ? 'vral' : att === 'stock' ? 'plask' : 'skrik', { ton: 0.9 + Math.random() * 0.3 });
    void n;
  },
  trasig(i) {
    ljud.spela('warn'); mat('trasig');
    if (forsta('trasig')) meddela(T(['The {0} broke down! Tap it to fix it, or hire a mechanic.', '{0} gick sönder! Tryck på den och laga, eller anställ en mekaniker.'], T(D.ATT[lager.tomt(i).att].namn)), PAL.ora1, { d: 5 });
  },
  lagad(i, sjalv) { ljud.spela(sjalv ? 'levelup' : 'pling'); },
  tappade(b) { if (forsta('tappade')) meddela(T(['Oops, someone dropped their ice cream! Tap the litter to pick it up.', 'Hoppsan, någon tappade glassen! Tryck på skräpet och plocka upp det.']), PAL.gul0, { d: 5 }); void b; },
  ingenWc() { if (S.guide.klar && forsta('ingen_wc')) meddela(T(['A visitor needed a toilet and went home grumpy. Build Toilets!', 'En besökare behövde en toalett och gick hem sur. Bygg toaletter!']), PAL.ora1, { d: 5 }); },
  gick() { mat('besok_gick'); },
  sopat() {},
});
function kollaGuideMynt() { if (guide.guideSteg() === 'tjana' && S.mynt >= lager.byggKost('tekopp')) guide.guideHandelse('mynt_tekopp'); }

karta.kartHandelser({
  tomt(i) {
    const x = lager.tomt(i);
    if (!x) visa('bygg', { i });
    else if (!lager.klar(x)) visa('bygge', { i });
    else visa('tomt', { i });
  },
  bygge: (i) => visa('bygge', { i }),
  laga(i) { if (park.laga(i)) { ljud.spela('laga'); mat('laga'); } },
  besok(b) { if (park.pigga(b)) { ljud.spela('pling', { ton: 1.2 }); if (forsta('pigga')) mat('forsta_pigga'); } },
  plocka(k) {
    if (!park.plocka(k)) return;
    const n = Math.max(1, Math.round(lager.zf()));
    lager.geMynt(n); ljud.spela('coins'); siffra(k.x, k.y - 6, '+' + tal(n));
  },
  drakeLas() { mat('drake_las_tryck'); erbjud('drake', { sjalv: true, skal: T(['A dragon coaster, right here on the pier!', 'En drakbergbana, här på piren!']) }); },
  pip() { visa('uppdrag'); mat('pip_tryck'); },
});

// ---------- stjärnorna ----------
function kollaStjarna() {
  if (oppen() || guide.guideAktiv() || window.__ingenStj || !lager.stjarnaKlar(S.zon, P.glada)) return;
  const res = lager.geStjarna();
  if (!res) return;
  mat(`stjarna_${S.zon}_${res.n}`); b8('niva', S.zoner.reduce((a, i) => a + lager.stjarnor(i), 0)); ljud.spela('cheer'); karta.fest();
  const z = S.zon, oppnar = res.n === D.ZON_STJ && D.ZONER[z + 1];
  const nya = D.listaFor(z).filter((a) => D.ATT[a].stj === res.n).map((a) => T(D.ATT[a].namn));
  let text = nya.length ? T(['New to build: {0}.', 'Nytt att bygga: {0}.'], nya.join(', ')) : T(['Visitors love your park!', 'Besökarna älskar din park!']);
  if (oppnar) text += ' ' + T(['{0} can now be opened on the pier map!', '{0} går nu att öppna på pirkartan!'], T(D.ZONER[z + 1].namn));
  setTimeout(() => visa('stjarna', { n: res.n, mynt: res.mynt, gem: res.gem, text, sedan() {
    gladStund('stjarna', lager.speldagar());
    if (res.n === 1 && notiser.canAsk() && !S.sett.notisFragad) { S.sett.notisFragad = true; lager.spara(); visa('notis'); }
    setTimeout(visaErbjudande, 300);
  } }), 900);
}

// ---------- erbjudandena ----------
// högst ett per spelpass, och Invigningspaketet före de andra. Det spelaren själv trycker fram räknas inte.
let erbjudet = false;
const farErbjuda = (k) => !erbjudet && (k === 'startpaket' || S.erbj.startSedd || lager.ager('startpaket'));
function erbjud(k, data = {}) {
  if (lager.ager(k)) return;
  if (!data.sjalv) erbjudet = true;
  mat('erbjudande_visat'); mat('erbj_' + k);
  visa('erbjudande', Object.assign({ k }, data));
}
// Invigningspaketet: en gång efter första stjärnan, från session 3 (variant b: session 2). Det ligger alltid i butiken till samma pris, så ingen nedräkning
function visaErbjudande() {
  if (oppen() || guide.guideAktiv() || lager.ager('startpaket') || S.erbj.startSedd || !farErbjuda('startpaket')) return;
  const fran = S.ab === 'b' ? 2 : 3;
  if (lager.stjarnor(0) < 1 || S.sessioner < fran) return;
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
  mat('kop_tryck_' + k); mat(`kop_tryck:${k}:${fran}`);
  const svar = await butik.buy(k);
  if (svar === 'ok') { mat(`kop:${k}:d${lager.speldagar()}`); mat(`kop_pris:${k}:${D.KOP[k].usd.replace(/[^0-9]/g, '')}:${fran}`); kopKlart(k); return; }
  mat(`kop_svar:${k}:${svar}`);
  if (KOP_SVAR[svar]) KOP_SVAR[svar]();
}
function kopKlart(k) {
  ljud.spela('kassa');
  if (R.namn === 'erbjudande' || R.namn === 'butik') stang();
  karta.rensaCache();
  if (k === 'drake') { karta.visaTomt('drake'); setTimeout(() => ljud.spela('vral'), 600); }
  if (k === 'mogul') S.zoner.sort();
  const p = D.KOP[k];
  visa('beloning', { titel: T(['Thank you!', 'Tack!']), ikon: p.gem && p.forbruk ? 'gem' : k === 'drake' ? 'drake' : 'gava', text: T(['{0} is yours. Enjoy your park!', '{0} är din. Lycka till med parken!'], T(p.namn)) });
}

// ---------- vad arken kan be om ----------
const utanNat = () => T(['No connection right now.', 'Inget nät just nu.']);
rutor.handlingar({
  ljud: (n) => ljud.spela(n),
  visad(namn, data) {
    mat('ruta_' + namn);
    if (namn === 'butik') { mat('butik_oppnad'); mat('butik_fran_' + ((data && data.fran) || 'annat')); }
    else if (namn === 'fler') laddaFlerSpel();
    else if (namn === 'vanner') kompisar.lista(lager.idag()).then((svar) => { spel.kompisar = (svar && svar.vanner) || []; }).catch(() => {});
    else if (namn === 'topp') { spel.topplista = null; skickaVecka(); kompisar.topp(lager.idag()).then((t) => { spel.topplista = t || { topp: [], cachad: true }; }).catch(() => { spel.topplista = { topp: [], cachad: true }; }); }
    // guiden ger mynten till sina köp, så att ingen fastnar i steget
    const steg = guide.guideSteg();
    if (namn === 'bygg' && steg === 'bygg') S.mynt = Math.max(S.mynt, lager.byggKost('glass'));
    if (namn === 'tomt' && steg === 'uppgr') S.mynt = Math.max(S.mynt, lager.uppgrKost('karusell', lager.tomt(0).niva) || 0);
  },
  stangd(namn, data) {
    if (namn === 'erbjudande' && data && data.k && !lager.ager(data.k)) mat('erbjudande_nej_' + data.k);
    if (namn === 'bort' && data && data.res && (data.res.full || data.res.sek >= 2 * 3600) && !S.erbj.guldkassa && !lager.ager('guldkassa') && S.guide.klar && farErbjuda('guldkassa')) {
      S.erbj.guldkassa = true; lager.spara();
      setTimeout(() => erbjud('guldkassa', { skal: T(['Your till was full! The Golden Till doubles every ticket, also while you are away.', 'Kassan var full! Guldkassan dubblar varje biljett, även när du är borta.']) }), 300);
      return;
    }
    if (['bort', 'gava', 'stjarna'].includes(namn)) setTimeout(visaErbjudande, 50);
  },
  bygg(i, att) {
    if (!lager.bygg(i, att)) return;
    ljud.spela('build'); mat('bygg_' + att);
    if (guide.guideAktiv() && (att === 'glass' || att === 'tekopp')) lager.byggKlartNu(i);
    stang();
    const tid = lager.byggTid(att);
    meddela(lager.klar(lager.tomt(i)) ? T(['{0} is open!', '{0} har öppnat!'], T(D.ATT[att].namn)) : T(['The builders start on the {0}. Ready in {1}.', 'Byggarna börjar på {0}. Klart om {1}.'], T(D.ATT[att].namn), rutor.tidText(tid)), PAL.gul0);
    // ädelstensfickan: när ett bygge har några minuter kvar och ädelstenarna inte räcker
    if (tid >= 120 && tid <= 600 && S.gem < lager.skyndaKost(lager.tomt(i)) && S.erbj.ficka !== lager.idag() && S.guide.klar && !lager.ager('mogul') && (S.erbj.guldkassa || S.erbj.drake) && farErbjuda('ficka')) {
      S.erbj.ficka = lager.idag(); lager.spara();
      setTimeout(() => erbjud('ficka', { skal: T(['Don\'t want to wait {0}? Gems finish builds right away.', 'Vill du inte vänta {0}? Ädelstenar gör byggen klara direkt.'], rutor.tidText(tid)) }), 900);
    }
  },
  uppgr(i) {
    if (!lager.uppgr(i)) return;
    const x = lager.tomt(i);
    ljud.spela('levelup'); mat('uppgr_' + (x ? x.att + '_' + x.niva : i));
    const n = i === 'drake' ? 1 + (lager.park().drakNiva || 0) : x.niva;
    meddela(T(['Level {0}! Tickets cost more now.', 'Nivå {0}! Biljetterna kostar mer nu.'], n), PAL.gul0);
    if (n === 5 || n === 10) gladStund('niva', lager.speldagar());
  },
  skynda(i) { if (lager.skynda(i)) { ljud.spela('shine'); mat('skynda'); stang(); meddela(T(['Done! The builders worked extra fast.', 'Klart! Byggarna jobbade extra fort.']), PAL.gul0); } },
  anstall(k) { if (lager.anstall(k)) { ljud.spela('cheer'); mat(`anstall_${k}_${lager.folk(k)}`); meddela(T(['{0} {1} starts working!', '{0} {1} börjar jobba!'], T(D.PERSONAL[k].namn), lager.nyttNamn()), PAL.gul0); } },
  oppnaZon(i) {
    if (!lager.oppnaZon(i)) return;
    stang(); byttZon(); ljud.spela('unlock'); mat('zon_' + i);
    visa('beloning', { titel: T(['Welcome to {0}!', 'Välkommen till {0}!'], T(D.ZONER[i].namn)), ikon: 'karta',
      text: T(['A new part of the coast, with bigger tickets. Your old zones keep earning money for you.', 'En ny del av kusten, med dyrare biljetter. Dina gamla zoner fortsätter att tjäna pengar åt dig.']),
      sedan: () => { gladStund('zon', lager.speldagar()); if (i >= 1 && !S.erbj.drake && !lager.ager('drake') && farErbjuda('drake')) { S.erbj.drake = true; lager.spara(); setTimeout(() => erbjud('drake', { skal: T(['The Dragon Coaster can be seen from the whole coast!', 'Drakbergbanan syns från hela kusten!']) }), 400); } } });
  },
  bytZon(i) { if (lager.bytZon(i)) { stang(); byttZon(); mat('byt_zon_' + i); meddela(T(D.ZONER[i].namn), PAL.gul0); } },
  taUppdrag(k) {
    const res = lager.taUppdrag(k);
    if (!res) return;
    ljud.spela('gift'); mat('uppdrag_' + k); if (res.alla) mat('uppdrag_alla');
    meddela(T(['+{0} gems and {1} coins from Pip!', '+{0} ädelstenar och {1} mynt från Pip!'], res.gem, tal(res.mynt)), PAL.bla0);
    flygMynt(V.W / 2, V.H / 2, res.mynt);
    if (res.alla) gladStund('uppdrag', lager.speldagar());
  },
  saknas(c) {
    ljud.spela('warn');
    skarm.skaka(skarm.senastTryckt());
    meddela(c ? T(['You need {0} more coins.', 'Du saknar {0} mynt.'], tal(c - S.mynt)) : T(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), PAL.ora0, { d: 3 });
    mat('mynt_saknas');
  },
  toast: (s) => meddela(s, PAL.gul0),
  mat: (h) => mat(h),
  farGuld: () => farErbjuda('guldkassa'), guldVisad: () => { erbjudet = true; },
  valutaSlut: () => b8('valutaSlut'),
  tandFyr(gem) {
    if (!lager.tandFyr(gem)) return;
    mat('fyrverkeri'); if (gem) mat('fyrverkeri_gem'); ljud.spela('fyr'); karta.fyrverkeri(10); setTimeout(() => ljud.spela('fyr'), 700);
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
    meddela(svar.ok ? T(['Friend code erased. You got a new one.', 'Kompiskoden är raderad. Du har fått en ny.']) : utanNat());
    if (svar.ok) spel.kompisar = [];
  },
  minKod: () => kompisar.kod(),
  bjudIn() { const kod = kompisar.kod(); if (!kod) return meddela(utanNat()); mat('bjud_in'); delaKod(kod); },
  vanLista: () => spel.kompisar,
  async laggTill(kod) {
    const svar = await kompisar.laggTill(kod);
    if (svar && svar.ok) { spel.kompisar = svar.vanner || spel.kompisar; meddela(T(['Friend added!', 'Kompis tillagd!']), PAL.gul0); mat('van_tillagd'); return; }
    const fel = { kod: T(['No player has that code.', 'Ingen spelare har den koden.']), egen: T(['That is your own code.', 'Det är din egen kod.']), full: T(['Your friend list is full.', 'Kompislistan är full.']) };
    meddela(fel[svar && svar.fel] || utanNat(), PAL.rod0);
  },
  topp: () => spel.topplista,
  vaxlaMusik() { ljud.vaxlaMusik(); spelaMusik(); },
  vaxlaLjud: () => ljud.vaxlaLjud(),
  notisPa: () => notiser.notisOn(),
  vaxlaNotis: () => notiser.setNotis(!notiser.notisOn()),
  guide() { guide.startaOm(4); mat('guide_omstart'); },
  betyg() { mat('betyg_lank'); oppnaLank(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`); },
  lank: (vilken) => oppnaLank(WEB + (vilken === 'privacy' ? 'privacy.html' : 'support.html')),
  versionsrad: () => spel.versionsrad || 'Roller Coaster Builder ' + VERSION,
  flerLista: () => spel.flerSpel,
  oppnaApp(app) { mat('fler_spel_tryck'); oppnaLank(app.url); },
  notisJa: () => notiser.askOnce(),
  notisNej: () => notiser.declineAsk(),
  laga(i) { if (park.laga(i)) { ljud.spela('laga'); mat('laga'); } },
});
function byttZon() { karta.rensaCache(); park.nollstall(); KAM.y = 9999; spelaMusik(); }
const STARTGAVA = 100;
guide.guideHandlingar({
  st8: mat,
  klar() {
    S.mynt += STARTGAVA; lager.spara(true); mat('guide_startgava');
    visa('beloning', { titel: T(['From Pip', 'Från Pip']), ikon: 'pip', text: T(['Brightpier is open! Here are {0} coins to start with. Open the gift every day for more.', 'Brightpier har öppnat! Här är {0} mynt att börja med. Öppna gåvan varje dag för fler.'], tal(STARTGAVA)) });
    flygMynt(V.W / 2, V.H / 2, STARTGAVA);
    if (lager.gavaKlar()) visa('gava');
  },
  hoppad() { if (lager.gavaKlar()) visa('gava'); },
});

// veckans turer till kompisservern (högst var 20:e sekund)
let senastSkickad = 0;
function skickaVecka() {
  if (Date.now() - senastSkickad < 2e4) return;
  senastSkickad = Date.now();
  const v = lager.veckaNu(), d = S.vecka && S.vecka.v === v ? S.vecka.n : 0;
  try { kompisar.rapportera({ dag: lager.idag(), stjarnor: d, tips: S.turer, ledtradar: S.zon, streak: lager.svitNu(), rang: Math.max(...S.zoner) + 1 }); } catch { /* inget nät */ }
}
// veckans turer räknas här (topplistan)
let turerVid = S.turer;
function raknaVecka() {
  const v = lager.veckaNu();
  if (!S.vecka || S.vecka.v !== v) S.vecka = { v, n: 0 };
  if (S.turer > turerVid) { S.vecka.n += S.turer - turerVid; turerVid = S.turer; }
}

// «Fler spel från 8bitcat» (regel 9): listan från appar.8bitcat.io, och en inbyggd reserv utan nät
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
const SKYLT_H = 28, RAD_H = 29, BORD_H = 47;
const BORD = [
  { id: 'bygg', ikon: 'bygg', namn: ['Build', 'Bygg'], gor: () => byggKnapp(), lampa: () => kanBygga() },
  { id: 'personal', ikon: 'personal', namn: ['Staff', 'Personal'], gor: () => visa('personal'), lampa: () => D.PERSONAL_ORDNING.some((k) => { const c = lager.folkKost(k); return c != null && S.mynt >= c && lager.folk(k) === 0; }) },
  { id: 'karta', ikon: 'karta', namn: ['Pier map', 'Pirkarta'], gor: () => visa('pirkarta'), lampa: () => D.ZONER.some((_, i) => i > 0 && !lager.zonOppen(i) && lager.zonOppen(i - 1) && lager.zonKrav(i).stj && lager.zonKrav(i).mynt) },
  { id: 'uppdrag', ikon: 'uppdrag', namn: ['Tasks', 'Uppdrag'], gor: () => visa('uppdrag'), lampa: () => lager.uppdragRedo() },
];
// Bygg: den första tomma tomten (kameran åker dit), annars den attraktion som är billigast att uppgradera
function byggKnapp() {
  const p = lager.park(), tom = p.t.findIndex((x) => !x);
  if (tom >= 0) { karta.visaTomt(tom); visa('bygg', { i: tom }); return; }
  const bb = lager.byggda().filter((x) => x.i !== 'drake' && x.i !== 'tema').sort((a, b) => lager.uppgrKost(a.att, a.niva) - lager.uppgrKost(b.att, b.niva));
  if (bb[0]) { karta.visaTomt(bb[0].i); visa('tomt', { i: bb[0].i }); }
}
const kanKopa = () => kanBygga() || D.PERSONAL_ORDNING.some((k) => { const c = lager.folkKost(k); return c != null && S.mynt >= c; }) || D.ZONER.some((_, i) => i && !lager.zonOppen(i) && lager.zonOppen(i - 1) && lager.zonKrav(i).stj && lager.zonKrav(i).mynt);
function kanBygga() {
  const p = lager.park();
  if (p.t.some((x) => !x) && D.listaFor(S.zon).some((a) => !lager.finns(a) && !lager.stjLas(a) && S.mynt >= lager.byggKost(a))) return true;
  return lager.byggda().some((x) => { const c = lager.uppgrKost(x.att, x.niva); return c != null && S.mynt >= c; });
}
function ritaAllt(t, dt) {
  const sy = V.top + SKYLT_H + RAD_H, bordY = V.H - V.bot - BORD_H;
  rect(0, 0, V.W, V.H, '#3e9ad0');
  karta.vy(sy, bordY - 14);
  karta.rita(t, dt, {});
  ritaSiffror(dt);
  ritaInfo(bordY - 14);
  ritaSkylt(t);
  ritaRad(t);
  ritaBord(t, bordY);
  ritaFlygandeMynt(t);
}
function ritaSiffror(dt) {
  g.save(); g.beginPath(); g.rect(0, KAM.top, V.W, KAM.bot - KAM.top); g.clip();
  spel.siffror = spel.siffror.filter((f) => {
    f.t += dt;
    const [sx, sy] = karta.tillSkarm(f.x, f.y);
    skriv(f.s, Math.round(sx), Math.round(sy - f.t * 16), { align: 'c', color: f.farg, shadow: PAL.kontur });
    return f.t < 1.2;
  });
  g.restore();
}
// infolisten under piren: inkomst per sekund, kön och glada besökare
function ritaInfo(y) {
  const h = 14;
  rect(0, y, V.W, h, PAL.tra4); rect(0, y, V.W, 1, PAL.tra2);
  const ips = park.inkomstPerSek();
  let x = 6;
  bild(ikon('mynt'), x, y + 1); skriv(T(['+{0}/s', '+{0}/s'], tal(ips)), x + 14, y + 4, { color: PAL.gul0 }); x += 14 + textW(T(['+{0}/s', '+{0}/s'], tal(ips))) + 10;
  bild(ikon('glad'), x, y + 1); skriv(tal(P.glada), x + 14, y + 4, { color: PAL.filt0 }); x += 14 + textW(tal(P.glada)) + 10;
  skriv(T(['Queue: {0}', 'Kö: {0}'], park.koLangd()), x, y + 4, { color: PAL.vit1 });
  const mf = lager.myntFaktor();
  if (mf > 1) { const s = '×' + mf, w = textW(s) + 8, mx = V.W - w - 4; rect(mx, y + 2, w, 11, PAL.rod2); skriv(s, mx + w / 2, y + 3, { align: 'c', color: PAL.vit }); }
  zon('info', 0, y, V.W, h, () => visa('info', { titel: T(['Your park', 'Din park']), text: T(['The park earns about {0} coins per second. {1} visitors are happy right now. The till keeps selling tickets for up to 8 hours while you are away.', 'Parken tjänar ungefär {0} mynt per sekund. {1} besökare är glada just nu. Kassan säljer biljetter i upp till 8 timmar medan du är borta.'], tal(ips), P.glada) }));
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
  const studs = t - spel.mynt.studs < 0.15, lw = Math.min(84, Math.round(V.W * 0.36)), lx = 30;
  panel(lx, y + 4, lw, 21);
  if (studs) rect(lx + 2, y + 6, lw - 4, 15, PAL.gul0);
  bild(ikon('mynt'), lx + 4, y + 8);
  skriv(tal(saldoAttVisa()), lx + lw - 6, y + 10, { align: 'r', color: PAL.ink });
  zon('hud_mynt', lx, y + 2, lw, 24, () => visa('butik', { fran: 'mynt' }));
  const gx = lx + lw + 3, gw = Math.min(46, Math.round(V.W * 0.2));
  panel(gx, y + 4, gw, 21);
  bild(ikon('gem'), gx + 3, y + 8);
  skriv(tal(S.gem), gx + gw - 5, y + 10, { align: 'r', color: PAL.bla4 });
  zon('hud_gem', gx, y + 2, gw, 24, () => visa('butik', { fran: 'gem', markera: 'ficka' }));
  const sx = gx + gw + 3, sw = V.W - sx - 4;
  panel(sx, y + 4, sw, 21);
  bild(ikon('stjarna'), sx + 3, y + 8);
  skriv(`${lager.stjarnor()}/5`, sx + sw - 5, y + 10, { align: 'r', color: PAL.ink });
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
// raden under: nästa stjärna på en biljettskylt, och märken för gåvan, fyrverkeriet och kompisarna
function ritaRad(t) {
  const y = V.top + SKYLT_H, h = RAD_H;
  const etik = { tb_gava: T(['Gift', 'Gåva']), tb_fyr: T(['Fireworks', 'Fyrverkeri']), tb_vanner: T(['Friends', 'Vänner']) };
  const bredd = (id) => Math.max(24, textW(etik[id]) + 6);
  const ids = ['tb_gava', 'tb_fyr', 'tb_vanner'];
  const skW = V.W - 8 - ids.reduce((a, id) => a + bredd(id) + 3, 0);
  tra(0, y, V.W, h); rect(0, y + h - 1, V.W, 1, PAL.kontur); rect(0, y + h - 2, V.W, 1, PAL.tra2);
  panel(4, y + 1, skW, h - 5);
  const krav = lager.nastaKrav();
  if (krav) {
    // den sämsta delen av nästa stjärnas krav: «Nästa ★ 8/10 glada»
    const lage = krav.map((k) => ({ k, l: lager.kravLage(k, S.zon, P.glada) })).filter((x) => x.l.har < x.l.mal);
    const v = lage[0] || { k: krav[0], l: lager.kravLage(krav[0], S.zon, P.glada) };
    bild(ikon('stjarna'), 8, y + 6);
    let s = lage.length ? rutor.kravText(v.k) : T(['The next star is ready!', 'Nästa stjärna är klar!']);
    const del = v.k.typ === 'har' || !lage.length ? '' : ` ${tal(Math.min(v.l.har, v.l.mal))}/${tal(v.l.mal)}`;
    if (textW(s + del) <= skW - 25) skriv(s + del, 23, y + 6, { color: PAL.ink });
    else if (!lage.length) skriv('✓', 23, y + 6, { color: PAL.filt3 });
    else { bild(ikon(rutor.KRAVIKON[v.k.typ]), 23, y + 3); skriv(`${tal(Math.min(v.l.har, v.l.mal))}/${tal(v.l.mal)}`, 39, y + 6, { color: PAL.ink }); }
    const klara = krav.filter((k) => { const l = lager.kravLage(k, S.zon, P.glada); return l.har >= l.mal; }).length;
    stapel(23, y + 16, skW - 24, 5, (klara + Math.min(0.99, v.l.har / v.l.mal)) / krav.length, PAL.gul2, PAL.pap3);
    if (lage.length === 0) prick(skW, y + 3);
  } else { bild(ikon('stjarna'), 8, y + 6); const s5 = T(['5 stars! Open the next zone.', '5 stjärnor! Öppna nästa zon.']); skriv(textW(s5) <= skW - 25 ? s5 : '5/5 ✓', 23, y + 9, { color: PAL.ink }); }
  zon('nasta_stj', 4, y, skW, h - 2, () => visa('uppdrag'));
  let x = 4 + skW + 3;
  const marke = (id, ik, farg, gor, lampa) => {
    const nere = skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === id, mw = bredd(id), dy = nere ? 2 : 0;
    skarm.platta(x, y, mw, h - 1, farg, nere);
    bild(ikon(ik), Math.round(x + mw / 2 - 6), y + 2 + dy);
    skriv(etik[id], x + mw / 2, y + 15 + dy, { align: 'c', color: farg === 'papp' || farg === 'gul' ? PAL.ink : PAL.vit, shadow: farg === 'papp' || farg === 'gul' ? null : 'rgba(30,26,20,0.4)' });
    zon(id, x - 1, y, mw + 2, h, gor);
    if (lampa) prick(x + mw - 3, y + 2);
    x += mw + 3;
  };
  marke('tb_gava', 'gava', lager.gavaKlar() ? 'gul' : 'papp', () => visa('gava'), lager.gavaKlar());
  const fyrRedo = lager.fyrOm() <= 0 && S.guide.klar;
  marke('tb_fyr', 'fyr', lager.fyrKvar() > 0 ? 'ora' : fyrRedo ? 'bla' : 'papp', () => visa('fyr'), fyrRedo);
  marke('tb_vanner', 'vanner', 'gron', () => visa('vanner'));
}
// verktygslådan längst ner: fyra fack och butiken
function ritaBord(t, y) {
  const h = V.H - y;
  rect(0, y, V.W, 1, PAL.kontur);
  tra(0, y + 1, V.W, h - 1);
  rect(0, y + 1, V.W, 1, PAL.tra1);
  const butikW = 46, yta = V.W - 10 - butikW, cellW = Math.floor(yta / BORD.length);
  const namn = BORD.map((b) => T(b.namn)), bredd = namn.map((s) => textW(s));
  const vanster = BORD.map((b, i) => 6 + i * cellW + cellW / 2 - bredd[i] / 2);
  for (let i = 0; i < vanster.length; i++) vanster[i] = Math.max(vanster[i], i ? vanster[i - 1] + bredd[i - 1] + 3 : 2);
  for (let i = vanster.length - 1; i >= 0; i--) vanster[i] = Math.min(vanster[i], (i < vanster.length - 1 ? vanster[i + 1] - 3 : V.W - butikW - 7) - bredd[i]);
  BORD.forEach((b, i) => {
    const cx = 6 + i * cellW + cellW / 2, id = 'nav_' + b.id;
    const nere = skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === id;
    const fw = Math.min(38, cellW - 4), fx = Math.round(cx - fw / 2), fy = y + 4, dy = nere ? 1 : 0;
    // facket: en ljus träplatta med en mörk fördjupning
    skarm.fasad(fx, fy, fw, 28, 2, PAL.kontur);
    skarm.fasad(fx + 1, fy + 1, fw - 2, 26, 1, nere ? PAL.pap2 : PAL.tra1);
    rect(fx + 2, fy + 1, fw - 4, 1, nere ? PAL.tra2 : PAL.tra0); rect(fx + 1, fy + 2, 1, 23, nere ? PAL.tra2 : PAL.tra0);
    rect(fx + 2, fy + 25, fw - 4, 2, PAL.tra2); rect(fx + fw - 2, fy + 2, 1, 23, PAL.tra2);
    const ic = stor(b.ikon);
    g.save(); g.beginPath(); g.rect(fx + 1, fy - 2, fw - 2, 29); g.clip();
    bild(ic, Math.round(cx - ic.width / 2), fy + 26 - ic.height + dy); g.restore();
    let s = namn[i];
    const fri = (i < BORD.length - 1 ? vanster[i + 1] - 3 : V.W - butikW - 7) - Math.max(2, vanster[i]);
    while (textW(s) > fri && s.length > 3) s = s.slice(0, -2) + '.';
    skriv(s, Math.round(Math.max(2, vanster[i])), y + 34, { color: PAL.vit, shadow: PAL.kontur });
    if (b.lampa()) prick(fx + fw - 3, fy + 1);
    zon(id, Math.round(cx - cellW / 2), y + 2, cellW, 43, b.gor);
  });
  const bx = V.W - butikW - 4, nereB = skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === 'nav_butik', by = y + 4 + (nereB ? 2 : 0);
  skarm.platta(bx, y + 4, butikW, 41, 'rod', nereB);
  skriv(T(['Shop', 'Butik']), bx + butikW / 2, by + 5, { align: 'c', color: PAL.vit, shadow: PAL.rod3 });
  bild(stor('butik'), bx + butikW / 2 - 15, by + 12);
  zon('nav_butik', bx - 2, y + 2, butikW + 4, 43, () => visa('butik', { fran: 'knapp' }));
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
  // medan ett ark är öppet väntar meddelandet (klockan står still), så att det inte ritas över arket
  if (oppen()) { m.t = nu - Math.min(0.15, (nu - m.t) / 1000) * 1000; return; }
  const a = (nu - m.t) / 1000;
  if (a > m.d) { spel.meddelande = null; return; }
  const golv = V.H - V.bot - BORD_H - 20;
  const rader = skarm.wrap(m.s, V.W - 30).slice(0, 3), w = Math.min(V.W - 16, Math.max(...rader.map((r) => textW(r))) + 20);
  const x = (V.W - w) >> 1, h = 9 + rader.length * 11, y = golv - h + Math.round(Math.max(0, 0.15 - a) * 60);
  panel(x, y, w, h, 'mork');
  rader.forEach((r, i) => skriv(r, V.W / 2, y + 5 + i * 11, { align: 'c', color: m.farg }));
}

// ---------- fingret, bakgrunden och starten ----------
skarm.pekskarm({ tryck: (id) => guide.guideTryck(id), ljud(n) { ljud.vacka(); ljud.spela(n); }, sparning: () => ljud.vacka() });
document.addEventListener('visibilitychange', () => {
  const borta = document.hidden;
  ljud.tyst(borta);
  if (!borta && S.borta && Date.now() - S.borta > 18e5) erbjudet = false;   // ett nytt spelpass efter en halvtimme
  if (borta) { S.borta = Date.now(); lager.spara(true); skickaVecka(); return; }
  const res = lager.bortaKassa();
  if (!res || guide.guideAktiv() || res.sek <= 600 || !res.summa) return;
  visa('bort', { res }); mat('kassa_full');
});
butik.startShop((k) => k && kopKlart(k));
notiser.startNotify((djup) => { if (djup === 'kassa') return; if (lager.gavaKlar()) visa('gava'); });
function lasVersion() {
  uppd.appinfo().then((info) => { spel.versionsrad = ['Roller Coaster Builder ' + info.spel, info.app && 'app ' + info.app, info.vantar && T(['update ready', 'uppdatering klar'])].filter(Boolean).join(' · '); }).catch(() => {});
}
uppd.vidAppinfo(lasVersion); lasVersion();
if (lager.nySpelare) mat('ny_spelare');
(function forstaBilden() {
  lager.park();
  if (guide.guideAktiv()) { P.nasta = 0.5; return; }
  const res = lager.nySpelare ? null : lager.bortaKassa();
  if (res && res.summa && res.sek > 120) { visa('bort', { res }); mat('kassa_full'); }
  if (dagarBorta >= 3 && !lager.nySpelare) {
    const gava = Math.round({ 3: 400, 7: 800, 14: 1500 }[dagarBorta >= 14 ? 14 : dagarBorta >= 7 ? 7 : 3] * lager.zf());
    S.mynt += gava; S.gem += 10; lager.spara(true); mat('valkommen_tillbaka');
    visa('beloning', { titel: T(['Welcome back!', 'Välkommen tillbaka!']), ikon: 'pip', text: T(['The visitors missed you! A welcome-back gift: {0} coins and 10 gems.', 'Besökarna har saknat dig! En välkommen-tillbaka-gåva: {0} mynt och 10 ädelstenar.'], tal(gava)) });
  }
  if (lager.gavaKlar() && !lager.nySpelare) visa('gava');
  setTimeout(visaErbjudande, 400);
  // några besökare finns redan i parken när man kommer tillbaka
  for (let i = 0; i < 8; i++) park.uppdatera(0.5);
  for (let i = 0; i < Math.min(12, lager.besokPerSek() * 20); i++) { const b = park.nyBesokare(); b.y = 250 + Math.random() * 280; b.x = 106 + Math.random() * 12; b.vag = []; b.fas = 'val'; }
})();
Object.assign(window, { __visa: visa, __stang: stang, __V: V, __zon: skarm.zonAv, __guide: () => guide.guideSteg(), __sim: (sek) => { for (let i = 0; i < sek * 30; i++) park.uppdatera(1 / 30); }, __byt: (i) => { if (lager.bytZon(i)) byttZon(); } });

// ---------- bildrutan ----------
let sistaRuta = performance.now(), guideVisat = '', stjT = 0;
function ruta(nu) {
  const dt = Math.min(0.1, (nu - sistaRuta) / 1000), t = nu / 1000;
  sistaRuta = nu;
  const pausad = oppen(), steg = guide.guideSteg();
  if (steg && steg !== guideVisat && !pausad) {
    guideVisat = steg;
    if (steg === 'bygg') karta.visaTomt(1);
    if (steg === 'tekopp') karta.visaTomt(2);
    if (steg === 'uppgr') karta.visaTomt(0);
  }
  if (steg === 'uppgr' && R.namn === 'tomt') { const c = lager.uppgrKost('karusell', lager.tomt(0).niva); if (c && S.mynt < c) S.mynt = c; }
  if (!pausad) park.uppdatera(dt);
  if (!document.hidden) b8('tick', dt);
  raknaVecka();
  stjT += dt;
  if (stjT > 1) { stjT = 0; kollaStjarna(); kollaGuideMynt(); if (S.guide.klar && !kanKopa()) b8('ingetAttKopa'); }
  ritaAllt(t, pausad ? 0 : dt);
  rutor.ritaRuta(t);
  guide.ritaGuide({ var: 'spel', ruta: R.namn, argument: [tal(lager.byggKost('tekopp'))] }, t);
  ritaMeddelande(nu);
  skarm.zonerKlara();
  requestAnimationFrame(ruta);
}
skarm.anpassa();
window.addEventListener('resize', skarm.anpassa);
spelaMusik();
requestAnimationFrame(ruta);
setInterval(() => { if (!document.hidden) skickaVecka(); }, 12e4);
