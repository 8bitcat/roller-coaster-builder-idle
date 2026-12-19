// Roller Coaster Builder – det som sparas (localStorage) och ekonomin: mynt, stjärnor, platser, fabriken på varje plats
// (hallar, personal, maskiner och områden), dagens mål, Bilboken, gåvor och köp.
import { PLATSER, BILAR, HALLAR, HALLID, FOLK_MAX, FOLK_KOST, FOLK_F, HALL_KOSTF, NAMN, OMR, KOP, GAVOR, TALAMOD, BORTA_MAX_H, BORTA_F,
  KEDJA_PER_MIN, SIDOR, dagMal, STJARNOR } from './data.js';

const NYCKEL = 'coaster.spar';
const DAG = 864e5;

function ny() {
  return {
    v: 1, skapad: Date.now(), mynt: 100,
    plats: 0, platser: [0],                 // platsen man står på och de som är öppnade
    stj: [0, 0, 0, 0, 0],                    // stjärnor per plats (öppnar nästa)
    fab: {},                                 // fabriken per plats: { h: { hall: { folk: [namn], m: maskinnivå } }, o: { område: nivå } }
    namnNr: 1,                               // nästa namn i NAMN-listan (Majken är redan anställd)
    dag: { n: 1, bilar: 0 },                 // dagens mål (skiftet)
    bok: {},                                 // Bilboken: modell → antal tvättade
    sidor: {},                               // Bilbokens fulla sidor: index → tid
    guld: {},                                // guldbilarna: 'plats:modell' → antal
    dekor: {},                               // dekorationerna vid fabriken: namn → tid
    franchise: { marken: 0, intaktVid: 0, ggr: 0, t: 0 },   // Glansmärken från sålda kedjor (rapporten s6)
    rusning: 0,                              // när rusningen senast startade (ms), rapporten s8
    pokaler: [], pottKoll: '',              // veckopottens pokaler [{ vecka, plats }] och senast kollade vecka (rapporten s7)
    borste: false,                           // den gyllene borsten (första sidan)
    special: { dag: '', klar: false, modell: -1 },
    tvattade: 0, auto: 0, intakt: 0, gick: 0, vecka: { v: '', n: 0 },
    gava: { i: 0, sista: '' }, svit: { n: 0, sista: '', bast: 0, forlat: '' },
    borta: Date.now(),
    kop: { own: {}, tx: [] }, erbj: { start: 0, startSedd: false, gata: false, gyllene: false },
    guide: { steg: 0, del: 0, klar: false },
    dagar: [], sessioner: 0, nick: '', ljud: { musik: 0.7, ljud: 1 }, sett: {},
    ab: Math.random() < 0.5 ? 'a' : 'b',     // G4: A/B-variant per installation (b får Startpaketet redan i session 2)
  };
}
function lasIn() {
  try {
    const s = JSON.parse(localStorage.getItem(NYCKEL) || 'null');
    if (s && s.v === 1) {
      const b = ny();
      for (const k of Object.keys(b)) if (s[k] === undefined) s[k] = b[k];
      for (const k of ['dag', 'special', 'vecka', 'gava', 'svit', 'kop', 'erbj', 'guide', 'ljud', 'fab', 'bok', 'sidor', 'sett', 'franchise']) s[k] = { ...b[k], ...(s[k] || {}) };
      return s;
    }
  } catch { /* trasig sparning: börja om */ }
  return null;
}
const lasad = typeof localStorage === 'undefined' ? null : lasIn();
export const S = lasad || ny();
export const nySpelare = !lasad;
let sparTimer = 0;
export function spara(direkt = false) {
  const gor = () => { try { localStorage.setItem(NYCKEL, JSON.stringify(S)); } catch { /* fullt */ } };
  if (direkt) { clearTimeout(sparTimer); gor(); return; }
  clearTimeout(sparTimer); sparTimer = setTimeout(gor, 300);
}
if (typeof window !== 'undefined') window.addEventListener?.('pagehide', () => { S.borta = Date.now(); spara(true); });

// ---------- dagar (telefonens lokala datum) ----------
export const idag = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dagSkillnad = (a, b) => Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / DAG);
export function markeraDag() {
  const d = idag();
  if (!S.dagar.includes(d)) { S.dagar.push(d); if (S.dagar.length > 60) S.dagar.shift(); }
  S.sessioner++;
  spara();
}
export const speldagar = () => S.dagar.length;
// lerdagen: en dag i veckan regnar det (vilken dag följer veckan), alla bilar är leriga, det kommer fler och de betalar 50 % mer.
// Från dag 3, så att guiden och de första dagarna är som vanligt.
export const LERDAG_PRIS = 1.5, LERDAG_KUNDER = 1.3;
export function lerdag(ms = Date.now()) {
  const d = new Date(ms), v = veckaNu(d);
  let h = 7; for (const c of v) h = (h * 31 + c.charCodeAt(0)) | 0;
  return (d.getDay() + 6) % 7 === Math.abs(h) % 7;
}
export const lerdagNu = () => S.dag.n >= 3 && lerdag();
export const forraVeckan = () => veckaNu(new Date(Date.now() - 7 * 864e5));
export function veckaNu(d = new Date()) { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return idag(x.getTime()); }

// ---------- svit: dagar i rad med dagens gåva. En missad dag förlåts (men bara en i taget). ----------
export function svitNu() {
  if (!S.svit.sista) return 0;
  return dagSkillnad(S.svit.sista, idag()) <= 2 ? S.svit.n : 0;
}
function svitIdag() {
  const d = idag();
  if (S.svit.sista === d) return;
  const gap = S.svit.sista ? dagSkillnad(S.svit.sista, d) : 99;
  if (gap === 1) S.svit.n += 1;
  else if (gap === 2 && S.svit.forlat !== S.svit.sista) { S.svit.n += 1; S.svit.forlat = d; }
  else S.svit.n = 1;
  S.svit.sista = d; S.svit.bast = Math.max(S.svit.bast, S.svit.n);
}
export const gavaKlar = () => S.gava.sista !== idag();
export function taGava() {
  if (!gavaKlar()) return null;
  svitIdag();
  const gv = GAVOR[S.gava.i % GAVOR.length], bonus = 1 + Math.min(1, Math.max(0, svitNu() - 1) * 0.1);
  const mynt = Math.round(gv.mynt * bonus * (1 + S.plats * 0.5));
  S.mynt += mynt;
  if (gv.stj) S.stj[S.plats] += gv.stj;
  S.gava.i++; S.gava.sista = idag();
  spara(true);
  return { mynt, stj: gv.stj || 0 };
}

// ---------- köp ----------
export const ager = (k) => !KOP[k]?.forbruk && (!!S.kop.own[k] || (['gyllene', 'extragata', 'lyxbox'].includes(k) && !!S.kop.own.allt));
export const myntFaktor = () => (ager('gyllene') ? 2 : 1) * (1 + GLANS_PER * glansMarken());
// ---------- franchise (rapporten s6): sälj kedjan när Lyxgatan är öppen och börja om med Glansmärken ----------
// märkena räknas ur det som tjänats sedan förra starten: roten ur (intäkt / 50 000). Varje märke ger +10 % mynt för alltid.
export const GLANS_PER = 0.10, GLANS_BAS = 50000, FRANCHISE_START = 1000;
export const glansMarken = () => (S.franchise && S.franchise.marken) || 0;
const intaktSedan = () => Math.max(0, S.intakt - ((S.franchise && S.franchise.intaktVid) || 0));
export const nyaMarken = () => Math.floor(Math.sqrt(intaktSedan() / GLANS_BAS));
export const nastaMarkeKvar = () => Math.max(0, (nyaMarken() + 1) ** 2 * GLANS_BAS - intaktSedan());
export const franchiseOppen = () => S.platser.includes(PLATSER.length - 1);
export function saljKedjan() {
  const n = nyaMarken();
  if (!franchiseOppen() || n < 1) return 0;
  const b = ny();
  for (const k of ['plats', 'platser', 'stj', 'fab', 'dag', 'special']) S[k] = b[k];
  S.mynt = FRANCHISE_START; S.borta = Date.now();
  S.franchise = { marken: glansMarken() + n, intaktVid: S.intakt, ggr: ((S.franchise && S.franchise.ggr) || 0) + 1, t: Date.now() };
  S.sett.franchiseNy = n;
  spara(true);
  return n;
}
export function geMynt(n) { S.mynt += Math.round(n); S.intakt += Math.max(0, Math.round(n)); spara(); }
export function geProdukt(k) {
  const p = KOP[k];
  if (!p) return false;
  if (p.forbruk) { S.mynt += k === 'myntficka' ? spannMynt() : p.mynt; S.kop.antal = (S.kop.antal || 0) + 1; spara(true); return true; }
  const forst = !S.kop.own[k];
  S.kop.own[k] = Date.now();
  if (forst && p.mynt) S.mynt += p.mynt;
  if (k === 'startpaket') {
    const h = fab().h.tvatt;
    if (h.folk.length < 2) h.folk.push(nyttNamn());
    h.m = Math.max(1, h.m);
  }
  spara(true);
  return true;
}

// ---------- platser och stjärnor ----------
export const plats = () => PLATSER[S.plats];
export const platsPris = () => plats().pris;
export const nastaPlats = () => PLATSER[S.plats + 1] || null;
export const platsOppen = (i) => S.platser.includes(i);
export const kanFlytta = () => { const n = nastaPlats(); return !!n && S.stj[S.plats] >= n.stj && S.mynt >= n.kost; };
export function flytta() {
  const n = nastaPlats();
  if (!n || S.stj[S.plats] < n.stj || S.mynt < n.kost) return false;
  S.mynt -= n.kost; S.plats++; if (!S.platser.includes(S.plats)) S.platser.push(S.plats);
  spara(true);
  return true;
}
// gå tillbaka till en plats man redan öppnat (kedjan)
export function bytPlats(i) { if (!platsOppen(i) || i === S.plats) return false; S.plats = i; spara(true); return true; }
export function geStj(n) { S.stj[S.plats] += n; spara(); }
// kedjan: de andra öppnade platserna tjänar lite per minut
export const kedjaPerMin = () => S.platser.filter((i) => i !== S.plats).reduce((a, i) => a + PLATSER[i].pris * KEDJA_PER_MIN, 0) * myntFaktor();

// ---------- fabriken på platsen ----------
function nyttNamn() { const n = NAMN[S.namnNr % NAMN.length]; S.namnNr++; return n; }
export function fab(p = S.plats) {
  if (!S.fab[p]) S.fab[p] = { h: { tvatt: { folk: [p === 0 ? 'Majken' : nyttNamn()], m: 0 } }, o: {} };
  return S.fab[p];
}
const platsF = () => PLATSER[S.plats].pris / PLATSER[0].pris;     // allt kostar mer på de finare platserna
const hallNr = (id) => HALLID.indexOf(id);
export const hallDef = (id) => HALLAR[hallNr(id)];
export const byggd = (id) => !!fab().h[id];
export const hallar = () => HALLID.filter(byggd);
export const nastaHall = () => HALLID.find((id) => !byggd(id)) || null;
export const hallKost = (id) => Math.round(hallDef(id).kost * platsF());
export const hallDag = (id) => hallDef(id).dag;
export function bygg(id) {
  const c = hallKost(id);
  if (byggd(id) || id !== nastaHall() || S.mynt < c || S.dag.n < hallDag(id)) return false;
  S.mynt -= c; fab().h[id] = { folk: [nyttNamn()], m: 0 }; spara(true);
  return true;
}
export const folk = (id) => (fab().h[id] ? fab().h[id].folk : []);
export const folkKost = (id) => { const n = folk(id).length; return n >= FOLK_MAX ? null : Math.round(FOLK_KOST[n] * HALL_KOSTF[hallNr(id)] * platsF()); };
export function anstall(id) {
  const c = folkKost(id);
  if (!byggd(id) || c == null || S.mynt < c) return false;
  S.mynt -= c; fab().h[id].folk.push(nyttNamn()); spara(true);
  return true;
}
export const maskin = (id) => (fab().h[id] ? fab().h[id].m : 0);
export const maskinKost = (id) => { const m = hallDef(id).maskiner[maskin(id)]; return m ? Math.round(m.kost * platsF()) : null; };
export function kopMaskin(id) {
  const c = maskinKost(id);
  if (!byggd(id) || c == null || S.mynt < c) return false;
  S.mynt -= c; fab().h[id].m++; spara(true);
  return true;
}
// förmannen (rapporten s3): från dag 4 kan varje hall få en förman. Den anställer och köper maskiner i sin hall själv när
// det finns minst dubbelt så mycket mynt som det kostar (så att spelaren alltid har kvar hälften), och medan spelaren är
// borta tvättar hallarna med förman dubbelt så mycket.
export const FORMAN_DAG = 4;
export const forman = (id) => (fab().h[id] && fab().h[id].forman) || null;
export const formanKost = (id) => (forman(id) ? null : Math.round(2500 * HALL_KOSTF[hallNr(id)] * platsF()));
export function anstallForman(id) {
  const c = formanKost(id);
  if (!byggd(id) || c == null || S.dag.n < FORMAN_DAG || S.mynt < c) return false;
  S.mynt -= c; fab().h[id].forman = nyttNamn(); spara(true);
  return true;
}
// ett köp i taget: först i den långsammaste hallen som har förman
export function formanKop() {
  const lista = hallar().filter(forman).sort((a, b) => hallSek(b) - hallSek(a));
  for (const id of lista) {
    const fk = folkKost(id);
    if (fk != null && S.mynt >= fk * 2 && anstall(id)) return { typ: 'folk', id, namn: forman(id), kost: fk };
    const mk = maskinKost(id);
    if (mk != null && S.mynt >= mk * 2 && kopMaskin(id)) return { typ: 'maskin', id, namn: forman(id), kost: mk };
  }
  return null;
}
export const bortaF = () => { const h = hallar(); return BORTA_F * (1 + (h.length ? h.filter(forman).length / h.length : 0)); };
// områdena runt fabriken
export const omr = (k) => fab().o[k] || 0;
export const omrMax = (k) => OMR[k].kost.length;
export const omrKost = (k) => { const c = OMR[k].kost[omr(k)]; return c == null ? null : Math.round(c * platsF()); };
export function kopOmr(k) {
  const c = omrKost(k);
  if (c == null || S.mynt < c) return false;
  S.mynt -= c; fab().o[k] = omr(k) + 1; spara(true);
  return true;
}
export const banor = () => (omr('bana') || ager('extragata') ? 2 : 1);
// skylten lockar fler kunder, och bana 2 dubblar flödet (köpet lovar «dubbelt så många bilar»)
export const kundFaktor = () => (1 + omr('skylt') * 0.2) * banor() * (lerdagNu() ? LERDAG_KUNDER : 1) * (rusningKvar() > 0 ? 2 : 1);
// rusning (rapporten s8): ett tryck på kassan ger 60 sekunder med dubbelt så många kunder, en gång i timmen
export const RUSNING_S = 60, RUSNING_PAUS = 3600e3, RUSNING_FRAN = 10;
export const rusningKvar = (nu = Date.now()) => Math.max(0, (S.rusning || 0) + RUSNING_S * 1000 - nu) / 1000;
export const rusningOm = (nu = Date.now()) => Math.max(0, (S.rusning || 0) + RUSNING_PAUS - nu) / 1000;      // sekunder till nästa
export const rusningOppen = () => S.tvattade >= RUSNING_FRAN;
export function startaRusning() {
  if (!rusningOppen() || rusningOm() > 0) return false;
  S.rusning = Date.now(); spara(true);
  return true;
}
export const talamod = () => TALAMOD * (1 + omr('kafe') * 0.3);
// ---------- personalens egenskaper (rapporten s4) ----------
// varje anställd har en egenskap ur namnet och går upp i nivå (1–5) av bilarna den tvättar. Bonusen växer med nivån:
// snabb = hallen går fortare, glad = mer dricks, noggrann = bilen betalar mer.
export const EGENSKAP = {
  snabb: { ikon: 'blixt', namn: ['Fast', 'Snabb'], per: 0.05, text: ['+{0}% speed in the hall', '+{0} % fart i hallen'] },
  glad: { ikon: 'hjarta', namn: ['Cheerful', 'Glad'], per: 0.10, text: ['+{0}% tips from every car', '+{0} % dricks från varje bil'] },
  noggrann: { ikon: 'glans', namn: ['Thorough', 'Noggrann'], per: 0.02, text: ['+{0}% pay from every car', '+{0} % betalt för varje bil'] },
};
const FASTA = { majken: 'glad', bengt: 'noggrann', sigge: 'snabb', kalle: 'snabb' };
export function egenskap(namn) {
  const k = namn.toLowerCase(); if (FASTA[k]) return FASTA[k];
  let h = 0; for (const c of namn) h = (h * 31 + c.charCodeAt(0)) | 0;
  return ['snabb', 'glad', 'noggrann'][Math.abs(h) % 3];
}
export const NIVA_XP = [0, 20, 80, 180, 320];          // bilar som behövs för nivå 2–5
export const niva = (xp) => NIVA_XP.filter((x) => xp >= x).length;
export const xpAv = (id, i) => ((fab().h[id] && fab().h[id].xp) || [])[i] || 0;
// bonus från all personal på platsen med en viss egenskap (eller bara i en hall)
export function bonus(eg, hallId = null) {
  let b = 0;
  for (const id of hallId ? [hallId] : hallar()) folk(id).forEach((n, i) => { if (egenskap(n) === eg) b += EGENSKAP[eg].per * niva(xpAv(id, i)); });
  return b;
}
// en bil klar i hallen: alla i hallen får en bil till. Ger tillbaka de som gick upp i nivå.
export function geXp(id, n = 1) {
  const h = fab().h[id]; if (!h) return [];
  h.xp = h.xp || [];
  const upp = [];
  h.folk.forEach((namn, i) => { const fore = niva(h.xp[i] || 0); h.xp[i] = (h.xp[i] || 0) + n; const ny = niva(h.xp[i]); if (ny > fore) upp.push({ namn, niva: ny, id }); });
  return upp;
}
// stjärnpersonalen i en hall (köpet personalpaket): jobbar 50 % snabbare och följer med till alla platser
export const STJARN_F = 0.5;
export const stjarnFolk = (id) => (ager('personalpaket') && byggd(id) ? STJARNOR.filter((s) => s.hall === id).map((s) => s.namn) : []);
// sekunder för en bil (storlek f) i hallen
export function hallSek(id, f = 1) {
  const h = hallDef(id), n = Math.max(1, folk(id).length), m = maskin(id);
  const mf = m ? h.maskiner[m - 1].f : 1;
  return h.sek * f / (FOLK_F[n] * mf * (1 + omr('rast') * 0.1) * (1 + bonus('snabb', id)) * (1 + STJARN_F * stjarnFolk(id).length));
}
// vad en bil betalar (utan dricks): Tvätthallen ger grundpriset och varje byggd hall lägger till sin andel
export const andel = () => hallar().reduce((a, id) => a + hallDef(id).andel, 0);
export function bilPris(modell, special = false) {
  return PLATSER[S.plats].pris * BILAR[modell].f * andel() * (special ? 3 : 1) * myntFaktor() * (lerdagNu() ? LERDAG_PRIS : 1) * (1 + bonus('noggrann'));
}
// flaskhalsen: hallen som tar längst tid
export function flaskhals(f = 1) { return hallar().reduce((b, id) => (!b || hallSek(id, f) > hallSek(b, f) ? id : b), null); }
// fabrikens takt i bilar per sekund (utan kundernas begränsning)
export const kapacitet = (f = 1) => banor() / hallSek(flaskhals(f), f);
// vad fabriken tjänar i minuten (full takt, snittbilen på platsen) och vad Myntspann ger: 10 minuter, minst 3 000
export function fabrikPerMin() {
  if (!hallar().length) return 0;
  const m = PLATSER[S.plats].bilar, snitt = m.reduce((a, b) => a + bilPris(b), 0) / m.length;
  return kapacitet() * 60 * snitt;
}
export const spannMynt = () => Math.max(3000, Math.round(fabrikPerMin() * 10 / 100) * 100);

// ---------- dagens mål ----------
export const dagensMal = () => dagMal(S.dag.n);
// räknar en tvättad bil; svarar true när dagens mål nåddes just nu
export function raknaBil() {
  S.dag.bilar++;
  const v = veckaNu();
  if (S.vecka.v !== v) S.vecka = { v, n: 0 };
  S.vecka.n++;
  spara();
  return S.dag.bilar >= dagensMal();
}
export function nastaDag() { S.dag.n++; S.dag.bilar = 0; spara(true); }

// ---------- Bilboken ----------
export const iBoken = (m) => (S.bok[m] || 0) > 0;
export const bokAntal = () => BILAR.filter((_, m) => iBoken(m)).length;
// svarar med sidans index om en sida blev full just nu
// guldbilarna räknas per plats: guldsidan för en plats fylls bara av guldbilar som tvättats där
export const iGuld = (p, m) => (S.guld[`${p}:${m}`] || 0) > 0;
export function laggIGuld(m) {
  const ny = !iGuld(S.plats, m);
  S.guld[`${S.plats}:${m}`] = (S.guld[`${S.plats}:${m}`] || 0) + 1;
  let sida = -1;
  if (ny) SIDOR.forEach((s, i) => { if (s.guld && s.plats === S.plats && !S.sidor[i] && s.bilar.every((x) => iGuld(s.plats, x))) { S.sidor[i] = Date.now(); sida = i; S.dekor[s.pris.dekor] = Date.now(); } });
  spara();
  return { ny, sida };
}
export function laggIBoken(m) {
  const ny = !iBoken(m);
  S.bok[m] = (S.bok[m] || 0) + 1;
  let sida = -1;
  if (ny) SIDOR.forEach((s, i) => { if (!s.guld && !S.sidor[i] && s.bilar.every(iBoken)) { S.sidor[i] = Date.now(); sida = i; if (s.pris.typ === 'borste') S.borste = true; else S.mynt += s.pris.mynt; } });
  spara();
  return { ny, sida };
}

// ---------- dagens specialbil (en om dagen, betalar tre gånger) ----------
export function specialIdag() {
  const d = idag();
  if (S.special.dag !== d) {
    const n = Math.floor(Date.parse(d + 'T12:00:00') / DAG);
    S.special = { dag: d, klar: false, modell: [12, 13, 14][n % 3] };
    spara();
  }
  return S.special;
}

// ---------- medan spelaren var borta ----------
// fabriken tvättar så länge kunderna räcker, högst 8 timmar och lite långsammare än med spelaren. Kedjan tjänar per minut.
export function bortaTvatt(nu = Date.now()) {
  const sek = Math.min(BORTA_MAX_H * 3600, Math.max(0, (nu - (S.borta || nu)) / 1000));
  S.borta = nu;
  if (sek < 60) return null;
  const bilar = PLATSER[S.plats].bilar, f = bilar.reduce((a, m) => a + BILAR[m].f, 0) / bilar.length;
  const kunder = sek / (PLATSER[S.plats].takt / kundFaktor());
  const antal = Math.floor(Math.min(sek * kapacitet(f), kunder) * bortaF());     // personalen hinner mindre utan dig
  const snitt = bilar.reduce((a, m) => a + bilPris(m), 0) / bilar.length;
  const kedja = Math.round(kedjaPerMin() * sek / 60);
  const summa = Math.round(antal * snitt) + kedja;
  if (!summa) return { sek, antal: 0, summa: 0, kedja: 0, folk: 1 };
  S.mynt += summa; S.intakt += summa; S.auto += antal; S.tvattade += antal;
  if (antal) { S.stj[S.plats] += Math.floor(antal / 3); S.dag.bilar += Math.floor(antal / 3); hallar().forEach((id) => geXp(id, antal)); }
  spara(true);
  return { sek, antal, summa, kedja, folk: 1 };
}
