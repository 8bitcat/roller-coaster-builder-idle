// Roller Coaster Builder: Idle – spelets nav. Här möts fabriken, kartan, arken, ljudet och appen.
// Du har tagit över farbror Bengts lilla biltvätt vid landsvägen i Glimmersby och bygger den till en hel fabrik:
// bilarna väntar vid rödljuset, kör genom hallarna (tvätt, skölj, tork, puts, vax, interiör) och betalar i kassan.
// Skärmen uppifrån: myntautomaten (meny, mynt, stjärnor), dagens mål som en vägskylt, fabriken sedd uppifrån
// (dra för att se mer) och längst ner kontrollbordet med fyra runda knappar och butiksautomaten.
import { VERSION, WEB, APP_STORE_ID, BUNDLE, STATS_APP as APPNAMN } from './config.js';
import * as skarm from './skarm.js';
import { ikon } from './grafik.js';
import * as lager from './lager.js';
import * as D from './data.js';
import * as fabrik from './fabrik.js';
import { F, forstaKund, koLangd } from './fabrik.js';
import * as karta from './karta.js';
import { KAM, rensaCache } from './karta.js';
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

const { g, V, PAL, rect, px, bild, panel, skriv, textW, knapp, zon, stapel, prick } = skarm;
const { S } = lager;
const { visa, stang, oppen, R } = rutor;

uppd.startaAppuppdatering();      // måste ske inom 15 s, annars rullar Capgo tillbaka till förra versionen
// statistiken (stats8.js): händelser i spelet, aldrig något om spelaren
function mat(h) { try { if (window.stats8) window.stats8.h(h); } catch { /* utan nät eller blockerad */ } }
try { if (window.stats8) window.stats8.start(APPNAMN, { version: VERSION, befintlig: false, forsta: new Date(S.skapad).toISOString().slice(0, 10) }); } catch { /* ok */ }

// smeknamnet till kompisarna och topplistan: två ord ur en egen lista och ett tal, aldrig något spelaren skriver
if (!S.nick) {
  const forled = ['Sudsy', 'Shiny', 'Bubbly', 'Speedy', 'Sparkly', 'Foamy', 'Lucky', 'Sunny', 'Turbo', 'Happy', 'Glossy', 'Breezy'];
  const efterled = ['Washer', 'Scrubber', 'Polisher', 'Driver', 'Racer', 'Detailer', 'Rinser', 'Mechanic', 'Waxer', 'Boss'];
  const valj = (lista) => lista[(Math.random() * lista.length) | 0];
  S.nick = [valj(forled), valj(efterled), 10 + ((Math.random() * 90) | 0)].join(' ');
  lager.spara();
}
// hur många dagar spelaren har varit borta (välkommen tillbaka-gåvan, grundregel 15)
const dagarBorta = (() => {
  const sist = S.dagar.at(-1);
  if (!sist || sist === lager.idag()) return 0;
  return Math.round((Date.parse(lager.idag() + 'T12:00') - Date.parse(sist + 'T12:00')) / 864e5);
})();
lager.markeraDag();
if (!S.sett.ab) { S.sett.ab = true; mat('ab_' + S.ab); lager.spara(); }

// det som bara lever medan appen är öppen
const spel = {
  mynt: { flyger: [], iLuften: 0, visat: null, studs: 0 }, meddelande: null, kompisar: [], topplista: null, flerSpel: [],
  versionsrad: '', siffror: [], kundSurT: 0, kvitto: null, dagVisad: false,
};
Object.assign(window, { __G: spel, __S: S, __R: R, __F: F, __K: KAM, __FL: fabrik.L });
// ny plats eller ny bana: bilarna börjar om
function nollaFabrik() { rensaCache(); F.bilar = []; F.ko = []; F.banor = []; fabrik.L.nyckel = ''; KAM.y = 0; }
function oppnaLank(url) {
  const webblasare = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
  try { if (webblasare && webblasare.open) return webblasare.open({ url }); } catch { /* faller tillbaka */ }
  window.open(url, '_blank');
}
function meddela(s, farg = PAL.vit, extra = {}) { spel.meddelande = Object.assign({ s, farg, t: performance.now(), d: 2.6 }, extra); }
// siffror som stiger från en plats på kartan (x, y i kartans bildpunkter)
function siffra(x, y, s, farg = PAL.gul1) { spel.siffror.push({ x, y, s, farg, t: 0 }); }
function spelaMusik() { ljud.musik(lager.ager('lyxbox') ? 'lyx' : 'garage'); }

// ---------- betalningen i kassan ----------
// stjärnorna kommer av hur länge kunden fick vänta i kön; snabb service ger dricks
function stjarnor(b) { return b.vantat < 8 ? 5 : b.vantat < 18 ? 4 : b.vantat < 30 ? 3 : 2; }
fabrik.fabrikHandelser({
  // en bil klar i en hall: personalen där får erfarenhet, och den som går upp i nivå firas
  hallKlar(b, hall) {
    for (const u of lager.geXp(hall)) {
      const eg = lager.EGENSKAP[lager.egenskap(u.namn)];
      mat('niva_' + u.niva); ljud.spela('levelup');
      meddela(T(['{0} reached level {1}! {2}: {3}', '{0} nådde nivå {1}! {2}: {3}'], u.namn, u.niva, T(eg.namn), T(eg.text, Math.round(eg.per * u.niva * 100))), PAL.gul0);
    }
  },
  betalt(b) {
    const stj = stjarnor(b), pris = lager.bilPris(b.modell, b.special) * (b.guld ? 2 : 1);
    const dricks = Math.round(pris * Math.max(0, stj - 3) * D.DRICKS_PER_STJARNA * (S.borste ? 1.2 : 1) * (1 + lager.bonus('glad')));
    const onsk = b.onskan && b.onskOk ? Math.round(pris) : 0;      // uppfyllt önskemål: dubbelt betalt
    const summa = Math.round(pris) + dricks + onsk;
    lager.geMynt(summa); lager.geStj(stj);
    if (b.onskan) mat(b.onskOk ? 'onskan_ok' : 'onskan_miss');
    S.tvattade += 1; lager.spara();
    ljud.spela('kassa');
    const kx = b.x, ky = fabrik.L.kassa + 6;
    siffra(kx, ky, '+' + tal(summa));
    if (dricks) siffra(kx, ky + 11, T(['Tip +{0}', 'Dricks +{0}'], tal(dricks)), PAL.filt0);
    spel.kvitto = { n: stj, t: performance.now(), x: kx, y: ky + (dricks ? 22 : 11) };   // stjärnorna på en egen rad under beloppet
    const [sx, sy] = karta.tillSkarm(kx, ky);
    karta.kassaBetalt(summa, stj);
    // första bilen efter guiden: kameran åker ner till kassan så att spelaren ser betalningen
    if (spel.visaKassa) { spel.visaKassa = false; karta.visaRad(fabrik.L.kassa + 10); }
    const fran = sy > KAM.top && sy < KAM.bot ? [sx, sy] : karta.kassaremsaPunkt();
    if (fran) flygMynt(fran[0], fran[1], summa);
    if (S.tvattade === 1) { mat('forsta_vinst'); mat('forsta_bil'); }
    if (S.tvattade === 3) mat('tre_bilar');
    guide.guideHandelse('bil_klar');
    efterBil(b);
  },
  gick() {
    ljud.spela('horn'); mat('kund_gick');
    const nu = performance.now();
    if (nu - spel.kundSurT > 15000 && !oppen()) { spel.kundSurT = nu; meddela(T(['A customer got tired of waiting and drove off!', 'En kund tröttnade på att vänta och åkte iväg!']), PAL.ora0); }
  },
  full() {
    if (S.erbj.gata || lager.ager('extragata') || lager.banor() > 1 || guide.guideAktiv() || S.tvattade < 8) return;
    S.erbj.gata = true; lager.spara();
    setTimeout(() => erbjud('extragata', { skal: T(['The queue is full and customers are leaving! Lane 2 washes twice as many cars.', 'Kön är full och kunderna åker iväg! Bana 2 tvättar dubbelt så många bilar.']) }), 200);
  },
});
// rusningen: ett tryck på kassan när den är redo, annars en lapp om hur länge det är kvar
function rusningTryck() {
  if (lager.startaRusning()) {
    F.nasta = Math.min(F.nasta || 0, 0.4);
    mat('rusning_start'); ljud.spela('horn'); setTimeout(() => ljud.spela('horn', { ton: 1.25 }), 300);
    meddela(T(['Rush hour! Twice as many customers for 60 seconds. Tap the cars to help!', 'Rusning! Dubbelt så många kunder i 60 sekunder. Tryck på bilarna och hjälp till!']), PAL.ora1, { d: 4 });
  } else if (lager.rusningKvar() > 0) meddela(T(['The rush is on! Help in the halls.', 'Rusningen pågår! Hjälp till i hallarna.']), PAL.ora1);
  else meddela(T(['The next rush is ready in {0} minutes.', 'Nästa rusning är redo om {0} minuter.'], Math.ceil(lager.rusningOm() / 60)), PAL.gul0);
}
karta.kartHandelser({
  rusning: () => rusningTryck(),
  hall: (id) => visa('hall', { id }),
  omrade: (k) => visa('omraden', { markera: k }),
  // första kunden med önskemål: en lapp som förklarar
  nyOnskan(b) {
    if (S.sett.onskan) return;
    S.sett.onskan = true; lager.spara(); mat('onskan_forsta');
    meddela(T(['A customer with a speech bubble wants extra care in the {0}. Tap the car there and it pays double!', 'En kund med pratbubbla vill ha extra omsorg i {0}. Tryck på bilen där så betalar den dubbelt!'], T(lager.hallDef(b.onskan).namn)), PAL.gul0, { d: 6 });
  },
  onskan(b) {
    ljud.spela('pling'); mat('onskan_uppfylld');
    meddela(T(['Wish granted! This car pays double.', 'Önskan uppfylld! Bilen betalar dubbelt.']), PAL.gul0);
  },
  hjalp(b, hall) {
    ljud.spela({ tvatt: 'borste', skolj: 'skolj', tork: 'flakt', puts: 'vax', vax: 'vax', inne: 'flakt' }[hall] || 'borste');
    if (!S.sett.hjalp) { S.sett.hjalp = true; lager.spara(); mat('forsta_hjalp'); }
  },
});
// efter varje tvättad bil (egen eller personalens): specialbilen, Bilboken och dagens mål
function efterBil(bilen) {
  const bok = lager.laggIBoken(bilen.modell), att = [];
  const namn = T(D.BILAR[bilen.modell].namn);
  if (bilen.special) {
    S.special.klar = true; lager.spara(); mat('specialbil');
    att.push(['nybil', { modell: bilen.modell, titel: T(['Today\'s special car!', 'Dagens specialbil!']), text: T(['The {0} paid three times the price. Come back tomorrow for a new one!', '{0} betalade tre gånger så mycket. I morgon kommer en ny!'], namn) }]);
  } else if (bok.ny && S.tvattade > 1 && !guide.guideAktiv()) {
    att.push(['nybil', { modell: bilen.modell, titel: T(['New in the Car Book!', 'Ny i Bilboken!']), text: T(['{0}: {1} of {2} cars collected.', '{0}: {1} av {2} bilar samlade.'], namn, lager.bokAntal(), D.BILAR.length) }]);
  }
  // guldbilen: i guldsidan för platsen, och en full guldsida ger en dekoration vid fabriken
  if (bilen.guld) {
    const gb = lager.laggIGuld(bilen.modell);
    mat(gb.ny ? 'guldbil_ny' : 'guldbil');
    if (gb.ny && gb.sida < 0) meddela(T(['Golden car! {0} paid double and is now on the gold page of the Car Book.', 'Guldbil! {0} betalade dubbelt och finns nu på guldsidan i Bilboken.'], namn), PAL.gul0, { d: 5 });
    if (gb.sida >= 0) {
      const dk = D.SIDOR[gb.sida].pris.dekor;
      mat('guld_sida_' + gb.sida); ljud.spela('cheer');
      att.push(['beloning', { titel: T(['Gold page complete!', 'En guldsida är full!']), ikon: 'glans', text: T(['All golden cars from {0} are collected. A new decoration stands by your factory: {1}.', 'Alla gyllene bilar från {0} är samlade. En ny dekoration står vid fabriken: {1}.'], T(D.PLATSER[D.SIDOR[gb.sida].plats].namn), T(D.DEKOR[dk])), sedan: () => karta.visaDekor(dk) }]);
    }
  }
  if (bok.sida >= 0) {
    const sida = D.SIDOR[bok.sida], borste = sida.pris.typ === 'borste';
    mat('bok_sida_' + bok.sida); ljud.spela('cheer');
    att.push(['beloning', {
      titel: T(['Car Book page complete!', 'En sida i Bilboken är full!']), ikon: borste ? 'borste' : 'mynt',
      text: borste ? T(['You earned the Golden Brush: +20% tips from every car, forever.', 'Du fick Gyllene borsten: +20 % dricks från varje bil, för alltid.']) : T(['{0} coins from the Car Book club!', '{0} mynt från Bilboksklubben!'], tal(sida.pris.mynt)),
      sedan: () => gladStund('bok', lager.speldagar()),
    }]);
  }
  if (lager.raknaBil() && !spel.dagVisad) dagenKlar();
  att.forEach(([n, d]) => visa(n, d));
}
function dagenKlar() {
  const n = S.dag.n, mynt = Math.round(D.dagBelonning(n, S.plats) * lager.myntFaktor());
  spel.dagVisad = true;
  lager.geMynt(mynt); lager.geStj(D.DAG_STJARNOR);
  ljud.spela('levelup'); mat('dag_klar_' + Math.min(n, 30));
  // först firar fabriken på kartan: konfetti och bilarna tutar, sedan kommer arket
  karta.fest(); setTimeout(() => ljud.spela('horn'), 350); setTimeout(() => ljud.spela('horn', { ton: 1.2 }), 800);
  setTimeout(() => visa('dagklar', {
    n, bilar: S.dag.bilar, mynt, stj: D.DAG_STJARNOR, nasta: D.dagMal(n + 1),
    sedan() {
      lager.nastaDag(); spel.dagVisad = false;
      gladStund('dag', lager.speldagar());
      if (notiser.canAsk() && !S.sett.notisFragad) { S.sett.notisFragad = true; lager.spara(); visa('notis'); }
      skickaVecka();
      setTimeout(visaErbjudande, 300);
    },
  }), 1500);
}

// ---------- erbjudandena (Startpaketet i 72 timmar, Extra tvättgata vid full kö, Gyllene skum vid bana 2) ----------
const START_TIMMAR = 72;
function startpaketKvar() { return S.erbj.start ? Math.max(0, S.erbj.start + START_TIMMAR * 36e5 - Date.now()) : 0; }
function erbjud(k, data = {}) {
  if (lager.ager(k)) return;
  mat('erbjudande_visat'); mat('erbj_' + k);
  visa('erbjudande', Object.assign({ k }, data));
}
function visaErbjudande() {
  if (oppen() || guide.guideAktiv() || lager.ager('startpaket')) return;
  const fran = S.ab === 'b' ? 2 : 3;
  if (!S.erbj.start && S.dag.n >= 2 && S.sessioner >= fran) { S.erbj.start = Date.now(); lager.spara(); }
  if (!startpaketKvar() || S.erbj.startSedd) return;
  S.erbj.startSedd = true; lager.spara();
  erbjud('startpaket', { kvar: startpaketKvar, skal: T(['A one-time offer for new car wash owners!', 'Ett engångserbjudande för nya biltvättsägare!']) });
}

// ---------- köpen i App Store ----------
const KOP_SVAR = {
  web: () => visa('info', { titel: T(['In the app', 'I appen']), text: T(['Purchases are made in the iPhone and iPad app.', 'Köpen görs i appen på iPhone och iPad.']) }),
  pending: () => meddela(T(['Waiting for approval…', 'Väntar på godkännande …'])),
  error: () => meddela(T(['The purchase did not go through.', 'Köpet gick inte igenom.']), PAL.rod0),
};
// fran: var köpet trycktes (butik, erbjudande, lapp, kassa), så att mätningen ser vilken väg som säljer
async function kop(k, fran = 'annat') {
  if (lager.ager(k)) return;
  mat('kop_tryck_' + k); mat(`kop_tryck:${k}:${fran}`);
  const svar = await butik.buy(k);
  if (svar === 'ok') { mat(`kop:${k}:d${lager.speldagar()}`); mat(`kop_pris:${k}:${D.KOP[k].usd.replace(/[^0-9]/g, "")}:${fran}`); kopKlart(k); return; }
  mat(`kop_svar:${k}:${svar}`);
  if (KOP_SVAR[svar]) KOP_SVAR[svar]();
}
function kopKlart(k) {
  ljud.spela('kassa');
  if (R.namn === 'erbjudande' || R.namn === 'butik') stang();
  if (k === 'lyxbox' || k === 'allt') { rensaCache(); spelaMusik(); }
  if (k === 'personalpaket') for (const id of ['tvatt', 'skolj', 'tork']) if (lager.byggd(id)) karta.nyAnstalld(id, lager.folk(id).length);
  visa('beloning', { titel: T(['Thank you!', 'Tack!']), ikon: 'gava', text: T(['{0} is yours. Enjoy your car wash!', '{0} är din. Lycka till med biltvätten!'], T(D.KOP[k].namn)) });
}

// ---------- vad arken kan be om ----------
const stor = (n) => n.charAt(0).toUpperCase() + n.slice(1);
const utanNat = () => T(['No connection right now.', 'Inget nät just nu.']);
rutor.handlingar({
  ljud: (n) => ljud.spela(n),
  visad(namn, data) {
    mat('ruta_' + namn);
    if (namn === 'butik') { mat('butik_oppnad'); mat('butik_fran_' + ((data && data.fran) || 'annat')); }
    else if (namn === 'bok') ljud.spela('page');
    else if (namn === 'fler') laddaFlerSpel();
    else if (namn === 'vanner') kompisar.lista(lager.idag()).then((svar) => { spel.kompisar = (svar && svar.vanner) || []; }).catch(() => {});
    else if (namn === 'topp') {
      spel.topplista = null; skickaVecka(); kollaPott();
      kompisar.topp(lager.idag()).then((t) => { spel.topplista = t || { topp: [], cachad: true }; }).catch(() => { spel.topplista = { topp: [], cachad: true }; });
    }
    // guiden ger mynten till sitt första köp, så att ingen fastnar i steget
    const steg = guide.guideSteg();
    if (namn === 'hall' && steg === 'bygg') S.mynt = Math.max(S.mynt, lager.hallKost('skolj'));
    if (namn === 'hall' && steg === 'folk') S.mynt = Math.max(S.mynt, lager.folkKost('tvatt') || 0);
    if (namn === 'hall' && steg === 'maskin') S.mynt = Math.max(S.mynt, lager.maskinKost('tvatt') || 0);
  },
  // Startpaketet visas efter Dag klar eller när starten är klar (kassan, gåvan), aldrig direkt efter ett bygge eller köp
  stangd(namn, data) {
    if (namn === 'erbjudande' && data && data.k && !lager.ager(data.k)) mat('erbjudande_nej_' + data.k);
    if (['dagklar', 'bort', 'gava'].includes(namn)) setTimeout(visaErbjudande, 50);
  },
  byggt(id) {
    ljud.spela('build'); mat('hall_' + id); rensaCache(); karta.byggStart(id);
    meddela(T(['The {0} is built! Cars pay more now.', '{0} är byggd! Bilarna betalar mer nu.'], T(lager.hallDef(id).namn)), PAL.gul0);
    const r = fabrik.layout().rader.find((x) => x.id === id); if (r) karta.visaRad(r.y);
  },
  anstalld(id) { karta.nyAnstalld(id); ljud.spela('cheer'); mat('anstalld_' + id + '_' + lager.folk(id).length); meddela(T(['{0} is hired and gets to work!', '{0} är anställd och börjar jobba!'], lager.folk(id).at(-1)), PAL.gul0); },
  // franchise: kedjan säljs, spelet sparas och laddas om från början (märkena visas vid starten)
  franchise() {
    const n = lager.saljKedjan();
    if (!n) return;
    mat('franchise_salj_' + n); ljud.spela('cheer');
    setTimeout(() => location.reload(), 300);
  },
  forman(id) { ljud.spela('cheer'); mat('forman_' + id); meddela(T(['Foreman {0} takes charge of the {1}!', 'Förman {0} tar hand om {1}!'], lager.forman(id), T(lager.hallDef(id).namn)), PAL.gul0); },
  maskin(id) { ljud.spela('levelup'); mat(`maskin_${id}_${lager.maskin(id)}`); meddela(T(['{0} is in place. The hall is much faster now!', '{0} är på plats. Hallen går mycket fortare nu!'], T(lager.hallDef(id).maskiner[lager.maskin(id) - 1].namn)), PAL.gul0); },
  omrKopt(k) {
    ljud.spela('build'); mat(`omr_${k}_${lager.omr(k)}`); rensaCache();
    meddela(T(['{0} level {1}!', '{0} nivå {1}!'], T(D.OMR[k].namn), lager.omr(k)), PAL.gul0);
    if (k === 'bana') { F.banor = []; fabrik.L.nyckel = ''; }
  },
  saknas(text) {
    ljud.spela('warn');
    if (text) return meddela(text, PAL.ora0);
    skarm.skaka(skarm.senastTryckt());
    meddela(T(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), PAL.ora0, { d: 4, kop: 'myntficka' });
    mat('mynt_saknas');
  },
  banaLas() {
    if (S.erbj.gyllene || lager.ager('gyllene')) return;
    S.erbj.gyllene = true; lager.spara();
    setTimeout(() => { if (R.namn === 'omraden') stang(); erbjud('gyllene', { skal: T(['Double coins from every car gets you to Lane 2 much faster.', 'Dubbla mynt från varje bil tar dig till Bana 2 mycket snabbare.']) }); }, 900);
  },
  flyttat(i) {
    ljud.spela('levelup'); mat('plats_' + i); rensaCache();
    nollaFabrik(); spel.dagVisad = false;
    visa('beloning', {
      titel: T(['Welcome to {0}!', 'Välkommen till {0}!'], T(D.PLATSER[i].namn)), ikon: 'plats',
      text: T(['New cars, bigger prices: {0} coins per wash. Your old car wash keeps earning money for you.', 'Nya bilar och högre priser: {0} mynt per tvätt. Din gamla biltvätt fortsätter att tjäna pengar åt dig.'], tal(D.PLATSER[i].pris)),
      sedan: () => { gladStund('plats', lager.speldagar()); skickaVecka(); },
    });
  },
  plats(i) { nollaFabrik(); mat('byt_plats_' + i); meddela(T(D.PLATSER[i].namn), PAL.gul0); },
  toast: (s) => meddela(s, PAL.gul0),
  mat: (h) => mat(h),
  startKvar: startpaketKvar,
  gava() {
    const fick = lager.taGava();
    if (!fick) return;
    ljud.spela('gift'); mat('gava');
    const text = fick.stj ? T(['{0} coins and {1} stars!', '{0} mynt och {1} stjärnor!'], tal(fick.mynt), fick.stj) : T(['{0} coins for the car wash!', '{0} mynt till biltvätten!'], tal(fick.mynt));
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
  guide() { guide.startaOm(3); mat('guide_omstart'); },
  betyg() { mat('betyg_lank'); oppnaLank(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`); },
  lank: (vilken) => oppnaLank(WEB + (vilken === 'privacy' ? 'privacy.html' : 'support.html')),
  versionsrad: () => spel.versionsrad || 'Roller Coaster Builder ' + VERSION,
  flerLista: () => spel.flerSpel,
  oppnaApp(app) { mat('fler_spel_tryck'); oppnaLank(app.url); },
  notisJa: () => notiser.askOnce(),
  notisNej: () => notiser.declineAsk(),
});
const STARTGAVA = 150;   // + dagens gåva dag 1 (150) = ~300 mynt efter guiden
guide.guideHandlingar({
  st8: mat,
  // guiden slutar med en startgåva från Bengt och dagens gåva, så att spelaren har något att köpa direkt
  klar() {
    F.paus = false; F.nasta = 1; spel.visaKassa = true;
    S.mynt += STARTGAVA; lager.spara(true); mat('guide_startgava');
    visa('beloning', { titel: T(['From Bengt', 'Från Bengt']), ikon: 'mynt', text: T(['Your car wash is open! Here are {0} coins to start with. Open the Gift every day for more.', 'Din biltvätt är öppen! Här är {0} mynt att börja med. Öppna Gåvan varje dag för fler.'], tal(STARTGAVA)) });
    flygMynt(V.W / 2, V.H / 2, STARTGAVA);
    if (lager.gavaKlar()) visa('gava');
  },
  hoppad() { F.paus = false; F.nasta = 1; if (lager.gavaKlar()) visa('gava'); },
});
// veckans tvättade bilar till kompisservern (högst var 20:e sekund)
let senastSkickad = 0;
// veckopotten (rapporten s7): när en ny vecka har börjat frågar spelet servern om förra veckans topp 3. Var spelaren
// bland de tre får fabriken Guldborste-pokalen (en per vinst).
let pottFragad = '';
function kollaPott() {
  const forra = lager.forraVeckan();
  if (S.pottKoll === forra || pottFragad === forra || guide.guideAktiv()) return;
  pottFragad = forra;
  kompisar.pott(forra).then((j) => {
    if (!j || !j.slut) { pottFragad = ''; return; }
    S.pottKoll = forra;
    if (j.min && j.min.plats <= 3) {
      S.pokaler.push({ vecka: forra, plats: j.min.plats }); mat('pokal_' + j.min.plats);
      visa('beloning', { titel: T(['The Golden Brush Trophy!', 'Guldborste-pokalen!']), ikon: 'topp', text: T(['You finished in place {0} on last week\'s top list with {1} cars. The trophy now stands by your factory!', 'Du kom på plats {0} på förra veckans topplista med {1} bilar. Pokalen står nu vid fabriken!'], j.min.plats, tal(j.min.lager)), sedan: () => karta.visaDekor('pokal') });
    }
    lager.spara();
  }).catch(() => { pottFragad = ''; });
}
function skickaVecka() {
  if (Date.now() - senastSkickad < 2e4) return;
  senastSkickad = Date.now();
  const vecka = S.vecka.v === lager.veckaNu() ? S.vecka.n : 0;
  try { kompisar.rapportera({ dag: lager.idag(), stjarnor: vecka, tips: S.tvattade, ledtradar: S.plats, streak: lager.svitNu(), rang: S.plats + 1 }); } catch { /* inget nät */ }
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
  try { const hamtat = window.flerspel8 && await window.flerspel8.hamta({ app: APPNAMN, bundle: BUNDLE, reserv }); if (hamtat && hamtat.length) appar = hamtat; } catch { /* reserven duger */ }
  spel.flerSpel = appar.filter((a) => `${a.id}` !== `${APP_STORE_ID}`).map((a) => {
    const bildEl = new Image();
    bildEl.src = a.ikon || `img/more/${a.id}.jpg`;
    return Object.assign({}, a, { url: butiksLank(a.id), bild: bildEl });
  });
}

// ---------- skärmen ----------
const AUTOMAT_H = 28, SKYLT_H = 26, BORD_H = 44;
const BORD = [
  { id: 'hallar', ikon: 'hall', namn: ['Halls', 'Hallar'], ruta: 'hallar', lampa: () => kanHallar() },
  { id: 'omraden', ikon: 'omrade', namn: ['Around', 'Runtom'], ruta: 'omraden', lampa: () => kanOmrade() },
  { id: 'platser', ikon: 'plats', namn: ['Places', 'Platser'], ruta: 'platser', lampa: () => kanFlyttaNu() },
  { id: 'bok', ikon: 'bok', namn: ['Car Book', 'Bilboken'], ruta: 'bok', lampa: () => false },
];
function ritaAllt(t, dt) {
  const sy = V.top + AUTOMAT_H + SKYLT_H, bordY = V.H - V.bot - BORD_H;
  rect(0, 0, V.W, V.H, PAL.plo4);
  karta.vy(sy, bordY);
  karta.rita(t, dt, { las: oppen() || (guide.guideAktiv() && guide.guideSteg() !== 'mal' && false) });
  kollaLerdag();
  ritaSiffror(dt);
  ritaKvitto();
  ritaAutomat(t);
  ritaVagskylt(t);
  ritaKontrollbord(t, bordY);
  ritaFlygandeMynt(t);
}
function ritaSiffror(dt) {
  g.save(); g.beginPath(); g.rect(0, KAM.top, V.W, KAM.bot - KAM.top); g.clip();
  spel.siffror = spel.siffror.filter((f) => {
    f.t += dt;
    const [sx, sy] = karta.tillSkarm(f.x, f.y);
    skriv(f.s, Math.round(sx), Math.round(sy - f.t * 16), { align: 'c', color: f.farg, shadow: PAL.kontur });
    return f.t < 1.4;
  });
  g.restore();
}
// kundens stjärnor stiger upp vid kassan när bilen kör ut, på en egen rad under beloppet och i samma takt som det
function ritaKvitto() {
  const k = spel.kvitto;
  if (!k) return;
  const a = (performance.now() - k.t) / 1000;
  if (a >= 1.4) { spel.kvitto = null; return; }
  const [sx, sy] = karta.tillSkarm(k.x, k.y);
  const y0 = Math.round(sy - a * 16);
  if (y0 < KAM.top || y0 > KAM.bot - 12) return;
  const x0 = Math.round(sx - k.n * 6);
  for (let i = 0; i < k.n; i++) if (a > i * 0.08) bild(ikon('stjarna'), x0 + i * 12, y0);
}

// ---------- mynten flyger till LCD:n, som väntar in dem och räknar upp ----------
function lcdPunkt() { return { x: Math.round(V.W / 2 - 12), y: V.top + 14 }; }
function flygMynt(x, y, summa) {
  if (!summa) return;
  const t = performance.now() / 1000, antal = Math.min(6, 2 + Math.floor(Math.log10(summa + 1))), del = Math.floor(summa / antal);
  for (let i = 0; i < antal; i++) spel.mynt.flyger.push({ x, y, t0: t + i * 0.07, v: i < antal - 1 ? del : summa - del * (antal - 1), sida: (Math.random() - 0.5) * 30 });
  spel.mynt.iLuften += summa;
}
function ritaFlygandeMynt(t) {
  const mal = lcdPunkt(), m = spel.mynt, bildM = ikon('mynt');
  m.flyger = m.flyger.filter((f) => {
    const a = (t - f.t0) / 0.6;
    if (a < 0) return true;
    if (a >= 1) { m.iLuften = Math.max(0, m.iLuften - f.v); m.studs = t; return false; }
    const e = a * a * (3 - 2 * a), kx = f.x + f.sida, ky = f.y - 50, u = 1 - e;
    bild(bildM, Math.round(u * u * f.x + 2 * u * e * kx + e * e * mal.x - 6), Math.round(u * u * f.y + 2 * u * e * ky + e * e * mal.y - 6));
    return true;
  });
}
function saldoAttVisa() {
  const m = spel.mynt, mal = S.mynt - m.iLuften;
  if (m.visat == null || mal < m.visat) m.visat = mal;
  else if (mal > m.visat) m.visat = Math.min(mal, m.visat + Math.max(1, Math.ceil((mal - m.visat) * 0.18)));
  return m.visat;
}

// ---------- myntautomaten överst: menyknapp, mynt-LCD och stjärnmätare ----------
function ritaAutomat(t) {
  const y = V.top, h = AUTOMAT_H + SKYLT_H;
  tra(0, 0, V.W, y + h);
  rect(0, y + h - 1, V.W, 1, PAL.kontur);
  // menyknappen: en liten pergamentskylt med tre bruna streck
  const nere = skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === 'hud_install', dy = nere ? 1 : 0;
  panel(4, y + 4 + dy, 22, 21);
  for (let i = 0; i < 3; i++) rect(9, y + 9 + dy + i * 4, 12, 2, PAL.tra3);
  zon('hud_install', 2, y + 1, 28, 26, () => visa('install'));
  // mynten på en pergamentskylt
  const studs = t - spel.mynt.studs < 0.15, lw = 86, lx = Math.round(V.W / 2 - lw / 2) - 6;
  panel(lx, y + 4, lw, 21);
  if (studs) rect(lx + 2, y + 6, lw - 4, 15, PAL.gul0);
  bild(ikon('mynt'), lx + 5, y + 8);
  skriv(tal(saldoAttVisa()), lx + lw - 7, y + 10, { align: 'r', color: PAL.ink });
  zon('hud_mynt', lx, y + 2, lw, 24, () => visa('butik', { fran: 'mynt' }));
  // stjärnorna mot nästa plats
  const nasta = lager.nastaPlats(), stj = S.stj[S.plats], sx = lx + lw + 4, sw = V.W - sx - 4;
  panel(sx, y + 4, sw, 21);
  bild(ikon('stjarna'), sx + 3, y + 5);
  skriv(nasta ? `${tal(Math.min(stj, nasta.stj))}/${tal(nasta.stj)}` : tal(stj), sx + 18, y + 7, { color: PAL.ink });
  stapel(sx + 4, y + 18, sw - 8, 4, nasta ? stj / nasta.stj : 1, PAL.gul2, PAL.pap3);
  if (nasta && stj >= nasta.stj) prick(V.W - 6, y + 5);
  zon('hud_stj', sx - 2, y + 2, sw + 4, 24, () => visa('platser'));
}
// trä: plankor med mörka fogar och en ljus kant överst på varje planka
function tra(x, y, w, h) {
  rect(x, y, w, h, PAL.tra3);
  for (let yy = y + 1; yy < y + h; yy += 8) { rect(x, yy, w, 1, PAL.tra2); rect(x, yy + 7, w, 1, PAL.tra4); }
  for (let yy = y + 1, n = 0; yy < y + h; yy += 8, n++) for (let xx = x + 20 + ((n * 71) % 97); xx < x + w; xx += 97) { rect(xx, yy + 1, 1, 6, PAL.tra4); px(xx + 1, yy + 1, PAL.tra2); }
}

// ---------- dagens mål på pergament, och små skyltar för gåvan, specialbilen och kompisarna ----------
function ritaVagskylt(t) {
  const y = V.top + AUTOMAT_H, h = SKYLT_H;
  const etik = { tb_gava: T(['Gift', 'Gåva']), tb_vanner: T(['Friends', 'Vänner']) };
  const bredd = (id) => Math.max(22, etik[id] ? textW(etik[id]) + 6 : 22);
  const ids = ['tb_gava', ...(specialenVantar() ? ['tb_special'] : []), ...(lager.lerdagNu() ? ['tb_regn'] : []), 'tb_vanner'];
  const skyltW = V.W - 8 - ids.reduce((a, id) => a + bredd(id) + 3, 0);
  const mal = lager.dagensMal(), del = Math.min(1, S.dag.bilar / mal);
  panel(4, y, skyltW, h - 3);
  skriv(T(['Day {0}: {1}/{2} cars', 'Dag {0}: {1}/{2} bilar'], S.dag.n, Math.min(S.dag.bilar, mal), mal), 4 + skyltW / 2, y + 5, { align: 'c', color: PAL.ink });
  stapel(9, y + 14, skyltW - 10, 5, del, PAL.filt1, PAL.pap3);
  zon('dag_mal', 4, y, skyltW, h - 2, () => visa('info', { titel: T(['Today\'s goal', 'Dagens mål']), text: T(['Wash {0} cars to finish day {1}. Each day gives coins and stars, and stars open the next place.', 'Tvätta {0} bilar för att klara dag {1}. Varje dag ger mynt och stjärnor, och stjärnor öppnar nästa plats.'], mal, S.dag.n) }));
  let x = 4 + skyltW + 3;
  const marke = (id, ik, farg, gor, lampa) => {
    const nere = skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === id, mw = bredd(id), dy = nere ? 2 : 0;
    skarm.platta(x, y - 1, mw, h - 1, farg, nere);
    if (etik[id]) {
      // ikonen till vänster om texten när det finns plats, annars bara texten under en liten ikon
      bild(ikon(ik), Math.round(x + mw / 2 - 6), y + dy);
      skriv(etik[id], x + mw / 2, y + 13 + dy, { align: 'c', color: farg === 'papp' || farg === 'gul' ? PAL.ink : PAL.vit, shadow: farg === 'papp' || farg === 'gul' ? null : 'rgba(30,26,20,0.4)' });
    } else bild(ikon(ik), Math.round(x + mw / 2 - 6), y + 5 + dy);
    zon(id, x - 1, y - 1, mw + 2, h, gor);
    if (lampa) prick(x + mw - 3, y + 1);
    x += mw + 3;
  };
  marke('tb_gava', 'gava', lager.gavaKlar() ? 'gul' : 'papp', () => visa('gava'), lager.gavaKlar());
  if (specialenVantar()) {
    const sp = lager.specialIdag();
    marke('tb_special', 'bil', 'ora', () => visa('info', { titel: T(['Today\'s special car', 'Dagens specialbil']), text: T(['Today a {0} comes to wash. It pays three times the price!', 'I dag kommer en {0} och vill bli tvättad. Den betalar tre gånger så mycket!'], T(D.BILAR[sp.modell].namn)) }));
  }
  if (lager.lerdagNu()) marke('tb_regn', 'regn', 'bla', () => { mat('lerdag_info'); visa('info', { titel: T(['Mud day', 'Lerdag']), text: lerdagText() }); });
  marke('tb_vanner', 'vanner', 'gron', () => visa('vanner'));
}
const lerdagText = () => T(['It\'s raining in Glimmersby today. Every car is muddy, {0}% more customers come and they all pay 50% more. One day a week is a mud day.', 'Det regnar i Glimmersby i dag. Alla bilar är leriga, det kommer {0} % fler kunder och alla betalar 50 % mer. En dag i veckan är lerdag.'], Math.round((lager.LERDAG_KUNDER - 1) * 100));
// första gången spelet öppnas på en lerdag: en lapp som säger vad som gäller
let lerdagSedd = '';
function kollaLerdag() {
  if (!lager.lerdagNu() || guide.guideAktiv() || oppen() || lerdagSedd === lager.idag()) return;
  lerdagSedd = lager.idag();
  if (S.sett.lerdag === lerdagSedd) return;
  S.sett.lerdag = lerdagSedd; lager.spara(); mat('lerdag_visad');
  meddela(T(['Mud day! It\'s raining and every car pays 50% more today.', 'Lerdag! Det regnar och alla bilar betalar 50 % mer i dag.']), PAL.bla1, { d: 6 });
}
function specialenVantar() { return !lager.specialIdag().klar; }

// ---------- verktygslådan längst ner: träram med fyra fack och butiken som en orange skylt ----------
function ritaKontrollbord(t, y) {
  const h = V.H - y;
  rect(0, y, V.W, 1, PAL.kontur);
  tra(0, y + 1, V.W, h - 1);
  rect(0, y + 1, V.W, 1, PAL.tra1);
  const butikW = 46, yta = V.W - 10 - butikW, cellW = Math.floor(yta / BORD.length);
  // etiketterna får breda ut sig mot grannarna (Equipment, Ausrüstung …) och klipps bara om de ändå krockar
  const namn = BORD.map((b) => T(b.namn)), bredd = namn.map((s) => textW(s));
  const vanster = BORD.map((b, i) => 6 + i * cellW + cellW / 2 - bredd[i] / 2);
  for (let i = 0; i < vanster.length; i++) vanster[i] = Math.max(vanster[i], i ? vanster[i - 1] + bredd[i - 1] + 3 : 2);
  for (let i = vanster.length - 1; i >= 0; i--) vanster[i] = Math.min(vanster[i], (i < vanster.length - 1 ? vanster[i + 1] - 3 : V.W - butikW - 7) - bredd[i]);
  BORD.forEach((b, i) => {
    const cx = 6 + i * cellW + cellW / 2, id = 'nav_' + b.id;
    const nere = skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === id;
    // facket: ljust trä med mörk kant, som Drömgårdens verktygsrad
    const fw = Math.min(30, cellW - 4), fx = Math.round(cx - fw / 2), fy = y + 4;
    rect(fx, fy, fw, 24, PAL.kontur);
    rect(fx + 1, fy + 1, fw - 2, 22, nere ? PAL.pap1 : PAL.tra1);
    rect(fx + 1, fy + 1, fw - 2, 1, nere ? PAL.pap0 : PAL.tra0);
    rect(fx + 1, fy + 22, fw - 2, 1, nere ? PAL.pap3 : PAL.tra2);
    if (nere) { rect(fx, fy, fw, 1, PAL.gul1); rect(fx, fy + 23, fw, 1, PAL.gul1); rect(fx, fy, 1, 24, PAL.gul1); rect(fx + fw - 1, fy, 1, 24, PAL.gul1); }
    const ic = ikon(b.ikon);
    bild(ic, Math.round(cx - ic.width / 2), fy + 6);
    let s = namn[i];
    const fri = (i < BORD.length - 1 ? vanster[i + 1] - 3 : V.W - butikW - 7) - Math.max(2, vanster[i]);
    while (textW(s) > fri && s.length > 3) s = s.slice(0, -2) + '.';
    skriv(s, Math.round(Math.max(2, vanster[i])), y + 31, { color: PAL.vit, shadow: PAL.tra4 });
    if (b.lampa()) prick(fx + fw - 3, fy + 1);
    zon(id, Math.round(cx - cellW / 2), y + 2, cellW, 40, () => visa(b.ruta, b.ruta === 'bok' ? { sida: 0 } : b.ruta === 'omraden' ? { markera: forstaOmrade() } : {}));
  });
  // butiken: en orange skylt med rubrik, mynt och gåva
  const bx = V.W - butikW - 4, nereB = skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === 'nav_butik', by = y + 4 + (nereB ? 2 : 0);
  skarm.platta(bx, y + 4, butikW, 37, 'ora', nereB);
  for (const [hx, hy] of [[bx + 3, by + 3], [bx + butikW - 5, by + 3]]) { px(hx, hy, PAL.ora4); px(hx + 1, hy, PAL.ora0); }
  skriv(T(['Shop', 'Butik']), bx + butikW / 2, by + 5, { align: 'c', color: PAL.vit, shadow: PAL.ora4 });
  bild(ikon('mynt'), bx + butikW / 2 - 14, by + 17);
  bild(ikon('gava'), bx + butikW / 2 + 2, by + 17);
  zon('nav_butik', bx - 2, y + 2, butikW + 4, 40, () => visa('butik', { fran: 'knapp' }));
  const kvar = startpaketKvar();
  if (kvar && !lager.ager('startpaket')) {
    const s = rutor.timmar(kvar).replace(/ \d+ min$/, ''), lw = textW(s) + 5;
    rect(bx + butikW - lw, y - 2, lw, 9, PAL.kontur); rect(bx + butikW - lw + 1, y - 1, lw - 2, 7, PAL.rod2);
    skriv(s, bx + butikW - lw / 2, y - 1, { align: 'c', color: PAL.vit });
  }
}
function kanHallar() {
  const n = lager.nastaHall();
  if (n && S.dag.n >= lager.hallDag(n) && S.mynt >= lager.hallKost(n)) return true;
  return lager.hallar().some((id) => { const a = lager.folkKost(id), b = lager.maskinKost(id); return (a != null && S.mynt >= a) || (b != null && S.mynt >= b); });
}
// området som Runtom-lampan pekar på: det första spelaren har råd med (oftast skylten)
function forstaOmrade() { return D.OMRORDNING.find((k) => { const c = lager.omrKost(k); return c != null && S.mynt >= c && !(k === 'bana' && lager.ager('extragata')); }) || null; }
function kanOmrade() { return D.OMRORDNING.some((k) => { const c = lager.omrKost(k); return c != null && S.mynt >= c && !(k === 'bana' && lager.ager('extragata')); }); }
function kanFlyttaNu() { const n = lager.nastaPlats(); return !!n && S.stj[S.plats] >= n.stj && S.mynt >= n.kost; }

// ---------- korta meddelanden: en remsa ovanför kontrollbordet ----------
function ritaMeddelande(nu) {
  const m = spel.meddelande;
  if (!m) return;
  const a = (nu - m.t) / 1000;
  if (a > m.d) { spel.meddelande = null; return; }
  const golv = V.H - V.bot - BORD_H - 6;
  if (m.kop && !(S.kop.own && S.kop.own[m.kop])) {
    const kw = Math.min(V.W - 20, 176), kx = (V.W - kw) >> 1, ky = golv - 44;
    panel(kx, ky, kw, 44, 'mork');
    skriv(m.s, V.W / 2, ky + 6, { align: 'c', color: m.farg });
    const etikett = `${T(D.KOP[m.kop].namn)} · ${butik.priceText(m.kop) || D.KOP[m.kop].usd}`;
    knapp('toast_kop', kx + 6, ky + 18, kw - 12, 20, etikett, () => { spel.meddelande = null; kop(m.kop, 'lapp'); }, { farg: 'gron', ikon: ikon('mynt'), ljud: 'tap' });
    return;
  }
  const rader = skarm.wrap(m.s, V.W - 30).slice(0, 2), w = Math.min(V.W - 16, Math.max(...rader.map((r) => textW(r))) + 20);
  const x = (V.W - w) >> 1, h = 9 + rader.length * 11, y = golv - h + Math.round(Math.max(0, 0.15 - a) * 60);
  panel(x, y, w, h, 'mork');
  rader.forEach((r, i) => skriv(r, V.W / 2, y + 5 + i * 11, { align: 'c', color: m.farg }));
}

// ---------- fingret, bakgrunden och starten ----------
skarm.pekskarm({ tryck: (id) => guide.guideTryck(id), ljud(n) { ljud.vacka(); ljud.spela(n); }, sparning: () => ljud.vacka() });
document.addEventListener('visibilitychange', () => {
  const borta = document.hidden;
  ljud.tyst(borta);
  if (borta) { S.borta = Date.now(); lager.spara(true); skickaVecka(); return; }
  const res = formanBorta(lager.bortaTvatt());
  if (!res || guide.guideAktiv() || res.sek <= 600 || !(res.summa || !res.folk)) return;
  visa('bort', { res });
  if (res.antal) mat('borta_tvatt');
});
butik.startShop((k) => k && kopKlart(k));
notiser.startNotify((djup) => {
  if (djup === 'kassa') visa('hallar');
  else if (lager.gavaKlar()) visa('gava');
});
function lasVersion() {
  uppd.appinfo().then((info) => {
    spel.versionsrad = ['Roller Coaster Builder ' + info.spel, info.app && 'app ' + info.app, info.vantar && T(['update ready', 'uppdatering klar'])].filter(Boolean).join(' · ');
  }).catch(() => {});
}
uppd.vidAppinfo(lasVersion); lasVersion();
if (lager.nySpelare) mat('ny_spelare');
// första bilen, eller det personalen gjorde medan spelaren var borta, och välkommen tillbaka-gåvan
(function forstaBilden() {
  if (guide.guideAktiv()) { fabrik.layout(); F.paus = true; F.ko = []; F.bilar = []; if (guide.guideSteg() === 'hjalp') forstaKund(); return; }
  const res = lager.nySpelare ? null : formanBorta(lager.bortaTvatt());
  if (res && (res.summa || res.sek > 3600)) { visa('bort', { res }); if (res.antal) mat('borta_tvatt'); }
  if (dagarBorta >= 3 && !lager.nySpelare) {
    const gava = Math.round({ 3: 400, 7: 800, 14: 1500 }[dagarBorta >= 14 ? 14 : dagarBorta >= 7 ? 7 : 3] * (1 + S.plats * 0.6));
    S.mynt += gava; lager.spara(true); mat('valkommen_tillbaka');
    visa('beloning', { titel: T(['Welcome back!', 'Välkommen tillbaka!']), ikon: 'gava', text: T(['The muddy cars missed you! A welcome-back gift: {0} coins.', 'De leriga bilarna har saknat dig! En välkommen-tillbaka-gåva: {0} mynt.'], tal(gava)) });
  }
  if (S.sett.franchiseNy) {
    const n = S.sett.franchiseNy; delete S.sett.franchiseNy; lager.spara(true);
    visa('beloning', { titel: T(['A new start!', 'En ny start!']), ikon: 'glans', text: T(['You sold the chain and got {0} Shine Badges. All your coins are now worth +{1}%. Build it up again, faster this time!', 'Du sålde kedjan och fick {0} Glansmärken. Alla dina mynt är nu värda +{1} %. Bygg upp den igen, fortare den här gången!'], n, Math.round(lager.glansMarken() * lager.GLANS_PER * 100)) });
  }
  if (lager.gavaKlar() && !lager.nySpelare) visa('gava');
  if (S.dag.bilar >= lager.dagensMal()) setTimeout(dagenKlar, 600);
  setTimeout(visaErbjudande, 400);
  setTimeout(kollaPott, 4000);
})();
Object.assign(window, { __visa: visa, __stang: stang, __V: V, __zon: skarm.zonAv, __guide: () => guide.guideSteg(), __sim: (sek) => { for (let i = 0; i < sek * 30; i++) fabrik.uppdatera(1 / 30); } });

// ---------- bildrutan ----------
let sistaRuta = performance.now(), guideVisat = '', formanT = 0;
function formanGjorde(k) {
  const hall = T(lager.hallDef(k.id).namn);
  mat('forman_kop_' + k.typ);
  if (k.typ === 'folk') { karta.nyAnstalld(k.id); ljud.spela('pling'); meddela(T(['Foreman {0} hired {1} for the {2}.', 'Förman {0} anställde {1} till {2}.'], k.namn, lager.folk(k.id).at(-1), hall), PAL.gul0); }
  else { ljud.spela('levelup'); meddela(T(['Foreman {0} bought a {1} for the {2}.', 'Förman {0} köpte {1} till {2}.'], k.namn, T(lager.hallDef(k.id).maskiner[lager.maskin(k.id) - 1].namn), hall), PAL.gul0); }
}
// medan spelaren var borta: förmännen handlar med det som kom in (högst 12 köp)
function formanBorta(res) {
  if (!res) return res;
  let n = 0; while (n < 12 && lager.formanKop()) n++;
  if (n) { res.formanKop = n; mat('forman_borta'); }
  return res;
}
function ruta(nu) {
  const dt = Math.min(0.1, (nu - sistaRuta) / 1000), t = nu / 1000;
  sistaRuta = nu;
  const pausad = oppen(), steg = guide.guideSteg();
  F.paus = !!steg && steg !== 'mal';
  // guiden visar kameran var nästa sak finns
  if (steg && steg !== guideVisat && !pausad) {
    guideVisat = steg;
    const L2 = fabrik.layout();
    if (steg === 'bygg' && L2.rader[1]) karta.visaRad(L2.rader[1].y + 20);
    if (steg === 'folk' || steg === 'maskin' || steg === 'hjalp') karta.visaRad(L2.rader[0].y);
    if (steg === 'mal') KAM.mal = 0;
  }
  // guiden ger mynten till sitt köp även när hallrutan redan står öppen (anställ → maskin i samma ruta)
  if (steg && R.namn === 'hall') {
    const behov = steg === 'bygg' ? lager.hallKost('skolj') : steg === 'folk' ? lager.folkKost('tvatt') : steg === 'maskin' ? lager.maskinKost('tvatt') : 0;
    if (behov && S.mynt < behov) S.mynt = behov;
  }
  if (!pausad) fabrik.uppdatera(dt);
  // förmännen köper en sak var femte sekund när det finns mynt för det
  formanT += pausad || steg ? 0 : dt;
  if (formanT > 5) { formanT = 0; const k = lager.formanKop(); if (k) formanGjorde(k); }
  ritaAllt(t, pausad ? 0 : dt);
  rutor.ritaRuta(t);
  guide.ritaGuide({ var: 'spel', ruta: R.namn }, t);
  ritaMeddelande(nu);
  skarm.zonerKlara();
  requestAnimationFrame(ruta);
}
skarm.anpassa();
window.addEventListener('resize', skarm.anpassa);
spelaMusik();
requestAnimationFrame(ruta);
setInterval(() => { if (!document.hidden) skickaVecka(); }, 12e4);
