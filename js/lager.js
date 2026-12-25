// Roller Coaster Builder: Idle – det som sparas (localStorage) och ekonomin runt omkring: mynt, ädelstenar, kartan
// (vägar och allt som står), marken, personalen, parkbetyget, Pips uppdrag, gåvan, fyrverkeriet och köpen.
// Själva rutnätet (placera, riva, vägar, vägvisning) ligger i varld.js.
import { SCEN, SCEN_GULD, SCEN_SILVER, SCEN_GEM, scenKost, MOGUL_TIMMAR, MOGUL_BONUS, FYR_GEM, SOK_GEM, VIP_GEM, VIP_DRICKS_MIN, VIP_DRICKS, guldPris, BANA, VATTEN_PRIS, SASONGER, SAS, sasongSaker, RYKTE_STJ, SALJ_START, PRIS_STEG, STAT_DAGAR, KATALOG, OMRADEN, NIVA_MAX, NIVA_PRIS, NIVA_FART, NIVA_KOSTF, STJ_KRAV, STJ_BELONING, PERSONAL, NAMN, SOK_ANTAL, SOK_KOST, BORTA_MAX_H, BORTA_F,
  FYR_TIMMAR, FYR_PAUS_H, UPPDRAG, UPPDRAG_START, UPPDRAG_GEM, UPPDRAG_ALLA_GEM, GAVOR, KOP, GEM_POT, BANK_GEM, KARTA, ENTRE,
  START_KAND, behoverForsk, forskKost, forskTid, FORSK_PLATSER } from './data.js';

import { defO, banKlar, bana } from './bana.js';
export { defO };

const NYCKEL = 'coaster.spar';
const DAG = 864e5;

// startparken: entrén, en väg upp, en tvärväg, den gamla karusellen, en bänk, en lykta och några träd
function startKarta() {
  const vag = new Array(KARTA.W * KARTA.H).fill(0);
  const satt = (x, y) => { vag[y * KARTA.W + x] = 1; };
  for (let y = 31; y <= 39; y++) satt(ENTRE.port, y);
  for (let x = 12; x <= 19; x++) satt(x, 32);
  const obj = [
    { n: 1, id: 'entre', x: ENTRE.x, y: ENTRE.y, niva: 1, klar: 0 },
    { n: 2, id: 'karusell', x: 16, y: 27, niva: 1, klar: 0, ko: [[17, 30], [17, 31]] },
    { n: 3, id: 'bank', x: 14, y: 33, niva: 1, klar: 0 },
    { n: 4, id: 'lykta', x: 16, y: 34, niva: 1, klar: 0 },
    { n: 5, id: 'trad', x: 11, y: 30, niva: 1, klar: 0, fro: 3 },
    { n: 6, id: 'trad', x: 20, y: 35, niva: 1, klar: 0, fro: 8 },
    { n: 7, id: 'buske', x: 12, y: 35, niva: 1, klar: 0, fro: 2 },
    { n: 8, id: 'blommor', x: 18, y: 34, niva: 1, klar: 0, fro: 5 },
    { n: 9, id: 'korg', x: 13, y: 33, niva: 1, klar: 0 },
  ];
  return { vag: vag.join(''), obj, omr: ['start'], nr: 10 };
}

function ny() {
  return {
    v: 2, skapad: Date.now(), dag1: idag(), mynt: 400, gem: 0,
    karta: startKarta(),
    personal: [],
    forsk: { kand: [...START_KAND], pagar: [] }, extraBank: false,
    stj: 0, turer: 0, intakt: 0, takt: 0, ballonger: 0,
    dygn: 0.12, rykte: 0, parker: 0, sas: {},
    dag: { d: '', turer: 0, bygg: 0, skrap: 0, laga: 0, glada: 0, mynt: 0, hjalp: 0, ballong: 0, klara: [], alla: false },
    gava: { i: 0, sista: '' }, svit: { n: 0, sista: '', bast: 0, forlat: '' },
    borta: Date.now(), fyr: 0, boost: 0,
    kop: { own: {}, tx: [] }, erbj: { start: 0, startSedd: false, guldkassa: false, drake: false, ficka: '' },
    guide: { steg: 0, del: 0, klar: false },
    hist: [], dagar: [], sessioner: 0, nick: '', ljud: { musik: 0.7, ljud: 1 }, sett: {}, namnNr: 0,
    ab: Math.random() < 0.5 ? 'a' : 'b',
  };
}
// Från 1.0 (piren med tomter): mynt, ädelstenar, köp, svit, gåva och inställningar följer med. Parken börjar om på
// ängen, och som tack får spelaren (efter omräkning av mynten) 1 000 mynt och 20 ädelstenar extra.
function franV1(s) {
  const b = ny();
  for (const k of ['skapad', 'gem', 'gava', 'svit', 'kop', 'erbj', 'dagar', 'sessioner', 'nick', 'ljud', 'namnNr', 'ab', 'turer', 'intakt', 'fyr', 'boost']) if (s[k] !== undefined) b[k] = s[k];
  // mynten i 1.0 var värda mycket mindre (zoner för 60 miljoner). Upp till 5 000 följer med rakt av, resten räknas om så att
  // den som har mer alltid får mer, men ingen kan köpa all mark första minuten: 5 miljoner → 20 000, 15 miljarder → cirka 37 000
  const m = Math.max(0, Number(s.mynt) || 0);
  b.mynt = Math.round(m <= 5000 ? m : 5000 * (1 + Math.log10(m / 5000))) + 1000;
  b.gem += 20;
  b.sett = { franV1: true };
  if (b.kop?.own?.mogul) b.karta.omr = OMRADEN.map((o) => o.id);   // Parkmogulen: all mark öppen, även i den nya parken
  return b;
}
function lasIn() {
  try {
    const s = JSON.parse(localStorage.getItem(NYCKEL) || 'null');
    if (s && s.v === 1) return franV1(s);
    if (s && s.v === 2) {
      const b = ny();
      // forskningen kom senare: det som redan står i parken räknas som uppfunnet
      if (!s.forsk) s.forsk = { kand: [...START_KAND], pagar: [] };
      for (const o of s.scen ? [] : s.karta?.obj || []) if (!s.forsk.kand.includes(o.id)) s.forsk.kand.push(o.id);
      for (const k of Object.keys(b)) if (s[k] === undefined) s[k] = b[k];
      for (const k of ['dag', 'gava', 'svit', 'kop', 'erbj', 'guide', 'ljud', 'sett']) s[k] = { ...b[k], ...(s[k] || {}) };
      return s;
    }
  } catch { /* trasig sparning: börja om */ }
  return null;
}
const lasad = typeof localStorage === 'undefined' ? null : lasIn();
export const S = lasad || ny();
export const nySpelare = !lasad;
let sparTimer = 0;
// besök hos en vän: S lånas ut till vännens park, och den egna ligger orörd i hemma. Inget sparas under tiden.
let hemma = null;
export const paBesok = () => !!hemma;
export function besokStart(p) {
  if (hemma) return false;
  S.borta = Date.now(); spara(true);
  hemma = { ...S };   // de egna delarna behålls som de är, besöket får kopior
  for (const k of Object.keys(S)) if (S[k] && typeof S[k] === 'object' && !['ljud', 'kop'].includes(k)) S[k] = JSON.parse(JSON.stringify(S[k]));
  delete S.scen; delete S.hem; delete S.scenPaus;
  Object.assign(S, { karta: p.karta, personal: p.personal, stj: p.stj, sok: {}, takt: 0, rykte: 0, vanMogul: p.mogul });
  return true;
}
export function besokSlut() {
  if (!hemma) return false;
  for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, hemma); hemma = null;
  return true;
}
export function spara(direkt = false) {
  if (hemma) return;
  const gor = () => { try { localStorage.setItem(NYCKEL, JSON.stringify(S)); } catch { /* fullt */ } };
  clearTimeout(sparTimer);
  if (direkt) { gor(); return; }
  sparTimer = setTimeout(gor, 300);
}
if (typeof window !== 'undefined') window.addEventListener?.('pagehide', () => { S.borta = Date.now(); spara(true); });

// ---------- dagar (telefonens lokala datum) ----------
export function idag(t = Date.now()) { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
const dagSkillnad = (a, b) => Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / DAG);
export function markeraDag() {
  const d = idag();
  if (!S.dagar.includes(d)) { S.dagar.push(d); if (S.dagar.length > 60) S.dagar.shift(); }
  S.sessioner++;
  spara();
}
export const speldagar = () => S.dagar.length;
export function veckaNu(d = new Date()) { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return idag(x.getTime()); }

// ---------- svit och dagens gåva ----------
export function svitNu() {
  if (!S.svit.sista) return 0;
  return dagSkillnad(S.svit.sista, idag()) <= 2 ? S.svit.n : 0;
}
function svitIdag() {
  const d = idag();
  if (S.svit.sista === d) return;
  const gap = S.svit.sista ? dagSkillnad(S.svit.sista, d) : 99;
  const forlatOk = !S.svit.forlat || dagSkillnad(S.svit.forlat, d) >= 7;
  if (gap === 1) S.svit.n += 1;
  else if (gap === 2 && forlatOk) { S.svit.n += 1; S.svit.forlat = d; }
  else S.svit.n = 1;
  S.svit.sista = d; S.svit.bast = Math.max(S.svit.bast, S.svit.n);
}
// parkens storlek styr gåvor och belöningar: 1 + stjärnorna
export const skala = () => Math.pow(1.6, S.stj);
export const gavaKlar = () => S.gava.sista !== idag();
export const gavaMynt = (gv) => Math.round(gv.mynt * skala());
export function taGava() {
  if (!gavaKlar()) return null;
  svitIdag();
  const gv = GAVOR[S.gava.i % GAVOR.length], bonus = 1 + Math.min(1, Math.max(0, svitNu() - 1) * 0.1);
  const mynt = Math.round(gavaMynt(gv) * bonus);
  hemMynt(mynt); S.gem += gv.gem || 0;
  S.gava.i++; S.gava.sista = idag();
  spara(true);
  return { mynt, gem: gv.gem || 0 };
}

// ---------- köp ----------
export const ager = (k) => !KOP[k]?.forbruk && (!!S.kop.own[k] || (['guldkassa', 'drake', 'sasongspass'].includes(k) && !!S.kop.own.mogul));
// S.fyr = det egna fyrverkeriet var sjätte timme, S.fyrG = det som tänts med ädelstenar
const fyrSenast = () => Math.max(S.fyr || 0, S.fyrG || 0);
export const fyrKvar = (nu = Date.now()) => Math.max(0, fyrSenast() + FYR_TIMMAR * 36e5 - nu);
export const fyrOm = (nu = Date.now()) => Math.max(0, (S.fyr || 0) + FYR_PAUS_H * 36e5 - nu);
export const boostKvar = (nu = Date.now()) => Math.max(0, (S.boost || 0) - nu);
export function tandFyr() { if (fyrOm() > 0) return false; S.fyr = Date.now(); spara(true); return true; }
export function tandFyrGem() { if (fyrKvar() > 0 || S.gem < FYR_GEM) return false; S.gem -= FYR_GEM; S.fyrG = Date.now(); spara(true); return true; }
// kändisen: betalar sin entré direkt (några minuters inkomst) och går sedan runt i parken. Ger mynten eller 0
export function betalaVip() { if (S.gem < VIP_GEM) return 0; S.gem -= VIP_GEM; const m = vipMynt(); geMynt(m); spara(true); return m; }
export const vipMynt = () => Math.round(Math.max(VIP_DRICKS * skala(), (S.takt || 0) * VIP_DRICKS_MIN * 60));
// guldutseendet för en sorts åk: för alltid, även i nästa park
export const harGuld = (id) => !!(S.guldAk && S.guldAk[id]);
export function geGuld(id) { if (!S.guldAk) S.guldAk = {}; S.guldAk[id] = true; for (const k of [S.karta, S.hem?.karta]) for (const o of k?.obj || []) if (o.id === id) o.guld = true; }
export function kopGuld(id) { const c = guldPris(id); if (harGuld(id) || S.gem < c) return false; S.gem -= c; geGuld(id); spara(true); return true; }
export const mogulKvar = (nu = Date.now()) => (ager('mogul') || !S.erbj.mogul ? 0 : Math.max(0, S.erbj.mogul + MOGUL_TIMMAR * 36e5 - nu));
// Guldkassan ×2, fyrverkeriet ×2, Invigningspaketets dygn ×2 (högst ×4 tillsammans)
export const myntFaktor = (nu = Date.now()) => Math.min(4, (ager('guldkassa') ? 2 : 1) * (fyrKvar(nu) > 0 ? 2 : 1) * (boostKvar(nu) > 0 ? 2 : 1));
export function geMynt(n) { n = Math.round(n); S.mynt += n; if (n > 0) { S.intakt += n; dagRakna('mynt', n); } spara(); }
export function geProdukt(k) {
  besokSlut();   // ett köp som blir klart under ett besök hör till den egna parken
  const p = KOP[k];
  if (!p) return false;
  if (p.forbruk) { S.gem += p.gem || 0; S.kop.antal = (S.kop.antal || 0) + 1; spara(true); return true; }
  const forst = !S.kop.own[k], bonus = k === 'mogul' && mogulKvar() > 0 ? MOGUL_BONUS : 0;
  S.kop.own[k] = Date.now();
  if (forst && p.gem) S.gem += p.gem + bonus;
  if (forst && k === 'startpaket') { S.boost = Math.max(Date.now(), S.boost || 0) + 24 * 36e5; S.sett.guldhjul = true; geGuld('hjul'); }
  if (k === 'mogul') geGuld('karusell');
  SAS.alla = ager('sasongspass');
  if (k === 'mogul') { const omr = (S.hem?.karta || S.karta).omr; OMRADEN.forEach((o) => { if (!omr.includes(o.id)) omr.push(o.id); }); }
  spara(true);
  return true;
}

// ---------- marken ----------
export const omradeAgt = (id) => S.karta.omr.includes(id);
export function omradeKan(id) {
  const o = OMRADEN.find((x) => x.id === id);
  if (!o || S.scen || omradeAgt(id)) return false;
  return !o.kraver || omradeAgt(o.kraver);
}
export function kopOmrade(id) {
  const o = OMRADEN.find((x) => x.id === id);
  if (!omradeKan(id) || S.mynt < o.kost) return false;
  S.mynt -= o.kost; S.karta.omr.push(id);
  dagRakna('bygg', 1);
  spara(true);
  return true;
}

// ---------- byggen ----------
export const def = (id) => KATALOG[id];
export const klar = (o, nu = Date.now()) => !!o && (!o.klar || nu >= o.klar);
export const iBruk = (o, nu) => klar(o, nu) && (o.id !== 'egenbana' || banKlar(o));   // en bana utan sluten slinga kör inte
export const sparKost = (h) => BANA.kost + BANA.hojd * h;
export const stjLas = (id) => !S.scen && S.stj < (KATALOG[id]?.stj || 0);
export const byggKost = (id) => { const c = KATALOG[id]?.kost || 0; return S.scen ? scenKost(c) : c; };
export const byggTid = (id) => { const t = KATALOG[id]?.tid || 0; return S.scen ? Math.min(15, t) : t; };
export const prisF = (o) => o.pf || 1;          // spelarens eget pris, 0,5–2 gånger det vanliga
export const vanligtPris = (o) => (defO(o).pris || 0) * (1 + NIVA_PRIS * ((o.niva || 1) - 1)) * (o.vid ? VATTEN_PRIS : 1);
export const pris = (o) => vanligtPris(o) * prisF(o);
export function prisSteg(o, d) {
  const i = PRIS_STEG.indexOf(prisF(o)), j = Math.max(0, Math.min(PRIS_STEG.length - 1, (i < 0 ? 2 : i) + d));
  if (PRIS_STEG[j] === prisF(o)) return false;
  o.pf = PRIS_STEG[j]; spara(); return true;
}
export const turSek = (o) => (defO(o).sek || 1) / (1 + NIVA_FART * ((o.niva || 1) - 1));
export const kap = (o) => (defO(o).kap || 1) + (KATALOG[o.id].kat === 'ak' && o.id !== 'egenbana' ? [3, 6, 9].filter((l) => (o.niva || 1) >= l).length : 0);
export const uppgrKost = (o) => (!KATALOG[o.id]?.pris || o.niva >= NIVA_MAX ? null : Math.round(Math.max(80, (KATALOG[o.id].kost || 400) + (o.id === 'egenbana' ? bana(o).n * 90 : 0)) * 0.6 * Math.pow(NIVA_KOSTF, o.niva - 1) / 5) * 5);
export function uppgr(o) {
  const c = uppgrKost(o);
  if (c == null || !klar(o) || S.mynt < c) return false;
  S.mynt -= c; o.niva++; dagRakna('bygg', 1); spara(true);
  return true;
}
// ädelstenar gör ett bygge klart direkt, med mängdrabatt på lång väntan
// det första som tar minst en minut (ett bygge eller en uppfinning) görs klart gratis, så att spelaren ser vad knappen gör
export const gratisHopp = (o) => !S.scen && !S.sett.gratisHopp && (o.tid || byggTid(o.id)) >= 60;
export const skyndaKost = (o, nu = Date.now()) => (o && o.klar > nu && !gratisHopp(o) ? Math.max(1, Math.ceil(Math.pow((o.klar - nu) / 60000, GEM_POT))) : 0);
export function skynda(o) {
  const c = skyndaKost(o);
  if (!o || !(o.klar > Date.now()) || S.gem < c) return false;
  if (!c) S.sett.gratisHopp = true;
  S.gem -= c; o.klar = 0; spara(true);
  return true;
}

// ---------- forskningen ----------
export function kand(id) {
  const sc = scenDef(); if (sc) return sc.saker.includes(id);
  const v = KATALOG[id]?.scen; if (v) return !!(S.medalj && S.medalj[v]);
  return !behoverForsk(id) || S.forsk.kand.includes(id);
}
export const forskPlatser = () => FORSK_PLATSER[Math.min(S.stj, FORSK_PLATSER.length - 1)] + (S.extraBank ? 1 : 0);
export function kopBank() {
  if (S.extraBank || S.gem < BANK_GEM) return false;
  S.gem -= BANK_GEM; S.extraBank = true; spara(true);
  return true;
}
export const forskar = (id) => S.forsk.pagar.find((f) => f.id === id);
export const kvarAttForska = () => Object.keys(KATALOG).filter((k) => !KATALOG[k].scen && !kand(k));
// varför man inte kan börja forska på något just nu ('ok' = det går)
export function forskLage(id) {
  if (kand(id)) return 'kand';
  if (forskar(id)) return 'pagar';
  if (S.stj < (KATALOG[id].stj || 0)) return 'stj';
  if (S.forsk.pagar.length >= forskPlatser()) return 'full';
  if (S.mynt < forskKost(id)) return 'mynt';
  return 'ok';
}
export function startaForsk(id) {
  if (forskLage(id) !== 'ok') return false;
  S.mynt -= forskKost(id);
  S.forsk.pagar.push({ id, klar: Date.now() + forskTid(id) * 1000, tid: forskTid(id) });
  spara(true);
  return true;
}
// flyttar det som är klart till det uppfunna och ger tillbaka listan (tiden räknas från klockan, så det blir klart även när spelet är stängt)
export function kollaForsk(nu = Date.now()) {
  const klara = S.forsk.pagar.filter((f) => f.klar <= nu);
  if (!klara.length) return [];
  S.forsk.pagar = S.forsk.pagar.filter((f) => f.klar > nu);
  for (const f of klara) if (!S.forsk.kand.includes(f.id)) S.forsk.kand.push(f.id);
  spara(true);
  return klara.map((f) => f.id);
}
export const skyndaForskKost = (f, nu = Date.now()) => skyndaKost(f, nu);
export function skyndaForsk(id) {
  const f = forskar(id), c = skyndaForskKost(f);
  if (!f || !(f.klar > Date.now()) || S.gem < c) return false;
  if (!c) S.sett.gratisHopp = true;
  S.gem -= c; f.klar = Date.now(); spara(true);
  return true;
}

// ---------- personalen ----------
export const antal = (typ) => S.personal.filter((p) => p.typ === typ).length;
// vad nästa anställda i rollen kostar i grunden (de sökandes pris räknas från det)
export const folkKost = (typ) => { const c = PERSONAL[typ].kost[antal(typ)]; return c == null ? null : c; };
export function nyttNamn() { const n = NAMN[S.namnNr % NAMN.length]; S.namnNr++; return n; }
// de sökande till en roll: tre personer med olika färdigheter, sparade tills någon anställs eller man ber om nya
export function sokande(typ, topp = false) {
  if (!S.sok) S.sok = {};
  if (S.sok[typ]?.length) return S.sok[typ];
  const kval = (topp ? [1, 0.95, 0.85] : [0.85, 0.5, 0.2]).sort(() => Math.random() - 0.5), tagna = new Set(S.personal.map((p) => p.namn));
  const ut = [];
  for (let i = 0; i < SOK_ANTAL; i++) {
    const q = kval[i % kval.length], st = () => Math.max(1, Math.min(5, Math.round(1 + 4 * q + (Math.random() - 0.5) * 2.4)));
    let namn = NAMN[(Math.random() * NAMN.length) | 0];
    for (let k = 0; k < 20 && (tagna.has(namn) || ut.some((a) => a.namn === namn)); k++) namn = NAMN[(Math.random() * NAMN.length) | 0];
    ut.push({ namn, fro: (Math.random() * 1e6) | 0, s: [st(), st()], kostym: typ === 'maskot' ? ['bjorn', 'kanin', 'katt'][(Math.random() * 3) | 0] : null });
  }
  S.sok[typ] = ut; spara();
  return ut;
}
// en sökandes pris: bättre folk kostar mer (0,7–1,5 gånger grundpriset)
export function sokKost(typ, a) { const c = folkKost(typ); return c == null ? null : Math.max(10, Math.round(c * (0.5 + 0.1 * (a.s[0] + a.s[1])) / 10) * 10); }
export function nyaSokande(typ) { if (S.mynt < SOK_KOST) return false; S.mynt -= SOK_KOST; if (S.sok) delete S.sok[typ]; spara(); return true; }
export function toppSokande(typ) { if (S.gem < SOK_GEM) return false; S.gem -= SOK_GEM; if (S.sok) delete S.sok[typ]; sokande(typ, true); spara(true); return true; }
export function anstall(typ, i = 0) {
  const a = sokande(typ)[i], c = a && sokKost(typ, a);
  if (c == null || S.mynt < c) return null;
  S.mynt -= c;
  S.namnNr++;
  const p = { typ, namn: a.namn, kostym: a.kostym, nr: (S.namnNr * 7919 + a.fro) % 1000000, fro: a.fro, s: a.s.slice(), hem: null };
  S.personal.push(p);
  delete S.sok[typ];
  spara(true);
  return p;
}
// var den anställda jobbar: en vägruta (null = i hela parken)
export function satHem(nr, x, y) { const p = S.personal.find((q) => q.nr === nr); if (!p) return false; p.hem = [x, y]; spara(true); return true; }
export const skill = (p, k) => (p.s ? p.s[k] : 3);
export function sagUpp(nr) { const i = S.personal.findIndex((p) => p.nr === nr); if (i < 0) return false; S.personal.splice(i, 1); spara(true); return true; }

// ---------- parkbetyget ----------
// lage = { har(id), ak, gaster, gladaPct, lampor } från simuleringen
export function kravLage(k, L) {
  switch (k.typ) {
    case 'har': return { har: L.har(k.id) ? 1 : 0, mal: 1 };
    case 'ak': return { har: L.ak, mal: k.n };
    case 'gaster': return { har: L.gaster, mal: k.n };
    case 'glada': return { har: L.gladaPct, mal: k.n };
    case 'personal': return { har: antal(k.id), mal: k.n };
    case 'lampor': return { har: L.lampor, mal: k.n };
    case 'omrade': return { har: S.karta.omr.length - 1, mal: k.n };
    case 'gladaN': return { har: L.glada, mal: k.n };
    case 'vatten': return { har: L.vatten, mal: k.n };
    case 'lagade': return { har: S.scen?.lagade || 0, mal: k.n };
    case 'stadat': return { har: S.scen?.stadat || 0, mal: k.n };
    case 'tjana': return { har: S.intakt - (S.scen?.int0 || 0), mal: k.n };
    default: return { har: 0, mal: 1 };
  }
}
export const nastaKrav = () => (S.scen ? scenDef().krav : STJ_KRAV[S.stj] || null);
export function stjarnaKlar(L) {
  const k = nastaKrav();
  return !!k && k.every((x) => { const l = kravLage(x, L); return l.har >= l.mal; });
}
export function geStjarna() {
  const bel = STJ_BELONING[S.stj];
  if (!bel) return null;
  S.stj++;
  S.gem += bel.gem; S.mynt += bel.mynt;
  spara(true);
  return { n: S.stj, gem: bel.gem, mynt: bel.mynt };
}

// ---------- parkryktet: sälj parken och börja om ----------
export const ryktF = () => 1 + RYKTE_STJ * (S.rykte || 0);
export const kanSalja = () => !S.scen && S.stj >= STJ_KRAV.length;
export const saljStart = () => SALJ_START * ((S.parker || 0) + 1);
// ny äng: parken, personalen, stjärnorna och mynten börjar om. Ädelstenar, köp, uppfinningar och ryktet följer med.
export function saljPark() {
  if (!kanSalja()) return null;
  delete S.scenPaus;
  const stj = S.stj, mynt = saljStart();
  S.rykte = (S.rykte || 0) + stj; S.parker = (S.parker || 0) + 1;
  S.karta = startKarta();
  if (ager('mogul')) S.karta.omr = OMRADEN.map((o) => o.id);
  Object.assign(S, { personal: [], sok: {}, mynt, takt: 0, stj: 0, dygn: 0.12 });
  spara(true);
  return { stj, mynt };
}

// ---------- fler parker ----------
// S.scen = parken man är i nu { id, d (dygn), lagade, stadat, int0, klar }, S.hem = hemmaparken undanlagd (t = när man åkte),
// S.scenPaus = en påbörjad park man åkt hem ifrån, S.medalj = bästa medaljen per park (1 brons, 2 silver, 3 guld)
export const scenDef = () => (S.scen ? SCEN.find((s) => s.id === S.scen.id) : null);
export function hemMynt(n) { if (S.hem) S.hem.mynt += n; else S.mynt += n; }
const undan = () => ({ karta: S.karta, personal: S.personal, sok: S.sok || {}, mynt: S.mynt, takt: S.takt, dygn: S.dygn });
export const scenKan = (id) => !S.scen && S.stj >= SCEN.find((s) => s.id === id).stj;
export function scenStart(id, karta) {
  if (!scenKan(id)) return false;
  const sc = SCEN.find((s) => s.id === id), p = S.scenPaus?.scen.id === id ? S.scenPaus : null;
  S.hem = { ...undan(), t: Date.now() };
  if (p) { const { tjanat, ...resten } = p; delete S.scenPaus; Object.assign(S, resten); S.scen.int0 = S.intakt - (tjanat || 0); }
  else Object.assign(S, { karta, personal: [], sok: {}, mynt: sc.mynt, takt: 0, dygn: sc.natt ? 0.8 : 0.12, scen: { id, d: 0, lagade: 0, stadat: 0, int0: S.intakt } });
  spara(true);
  return true;
}
// hem igen. Är målen inte klara väntar parken till nästa gång. Ger det kassan samlat hemma (samma uträkning som när appen är stängd)
export function scenHem() {
  if (!S.scen) return null;
  if (!S.scen.klar) S.scenPaus = { ...undan(), scen: S.scen, tjanat: S.intakt - S.scen.int0 };
  const { t, ...hem } = S.hem; Object.assign(S, hem, { borta: t });
  delete S.scen; delete S.hem;
  return bortaKassa();
}
export const scenMedalj = () => (S.scen.d <= SCEN_GULD ? 3 : S.scen.d <= SCEN_SILVER ? 2 : 1);
export const scenKlart = (L) => !!S.scen && !S.scen.klar && scenDef().krav.every((k) => { const l = kravLage(k, L); return l.har >= l.mal; });
export function scenVinst() {
  const id = S.scen.id, n = scenMedalj(); if (!S.medalj) S.medalj = {};
  const fore = S.medalj[id] || 0, gem = Math.max(0, SCEN_GEM[n] - SCEN_GEM[fore]);
  S.scen.klar = true; S.medalj[id] = Math.max(fore, n); S.gem += gem; spara(true);
  return { id, n, gem, forsta: !fore };
}

// ---------- säsongerna ----------
function paskdag(ar) {   // Gauss/Meeus: påskdagen i den gregorianska kalendern
  const a = ar % 19, c = (ar / 100) | 0, d = ar % 100, e = c >> 2, f = c % 4, h = (19 * a + c - e - ((c - (((c + 8) / 25) | 0) + 1) / 3 | 0) + 15) % 30, i = d >> 2, k = d % 4;
  const l = (32 + 2 * f + 2 * i - h - k) % 7, m = ((a + 11 * h + 22 * l) / 451) | 0, n = h + l - 7 * m + 114;
  return new Date(ar, ((n / 31) | 0) - 1, (n % 31) + 1);
}
// säsongen vid ett datum: { id, slut, nyckel } eller null
export function sasongVid(d = new Date()) {
  const ar = d.getFullYear();
  for (const s of SASONGER) {
    if (s.id === 'pask') { const p = paskdag(ar), fr = new Date(p), ti = new Date(p); fr.setDate(p.getDate() - 14); ti.setDate(p.getDate() + 8); if (d >= fr && d < ti) return { id: s.id, slut: ti, nyckel: s.id + ar }; continue; }
    const over = s.fran[0] > s.till[0], md = (d.getMonth() + 1) * 100 + d.getDate(), a = s.fran[0] * 100 + s.fran[1], z = s.till[0] * 100 + s.till[1];
    if (over ? md >= a || md <= z : md >= a && md <= z) { const slutAr = over && md >= a ? ar + 1 : ar; return { id: s.id, slut: new Date(slutAr, s.till[0] - 1, s.till[1] + 1), nyckel: s.id + slutAr }; }
  }
  return null;
}
export let sasong = null;
export function kollaSasong() {
  const d = globalThis.__datum ? new Date(globalThis.__datum) : new Date();
  sasong = sasongVid(d); SAS.nu = sasong ? sasong.id : null;
  SAS.alla = ager('sasongspass');
  if (S.sett.guldhjul && !harGuld('hjul')) geGuld('hjul');
  if (ager('mogul') && !harGuld('karusell')) geGuld('karusell');
  if (sasong) sasong.dagar = Math.max(1, Math.ceil((sasong.slut - d) / DAG));
  return sasong;
}
kollaSasong();
export const sasLage = () => { if (!sasong) return null; if (!S.sas) S.sas = {}; const l = S.sas[sasong.nyckel] || (S.sas[sasong.nyckel] = { har: [], klar: false, sedd: false }); const saker = sasongSaker(sasong.id); return { ...sasong, l, saker, def: SASONGER.find((s) => s.id === sasong.id), har: saker.filter((k) => l.har.includes(k)).length }; };
// något ur säsongen byggdes: bocka av det. Ger ädelstenarna när det sista är på plats.
export function sasByggt(id) {
  const s = sasLage(); if (!s || KATALOG[id].sasong !== s.id || s.l.har.includes(id)) return null;
  s.l.har.push(id);
  const klar2 = !s.l.klar && s.saker.every((k) => s.l.har.includes(k));
  const gem = s.def.gem * (ager('sasongspass') ? 2 : 1);
  if (klar2) { s.l.klar = true; S.gem += gem; }
  spara(true);
  return { ny: true, klar: klar2, har: s.har + 1, av: s.saker.length, gem, def: s.def };
}

// ---------- Pips uppdrag i dag ----------
function dagNy() {
  const d = idag();
  if (S.dag.d !== d) {
    // dagboken för statistiken: de senaste dagarnas inkomst
    if (S.dag.d) { S.hist = (S.hist || []).concat({ d: S.dag.d, mynt: Math.round(S.dag.mynt || 0), turer: S.dag.turer || 0 }).slice(-STAT_DAGAR); }
    S.dag = { d, turer: 0, bygg: 0, skrap: 0, laga: 0, glada: 0, mynt: 0, hjalp: 0, ballong: 0, klara: [], alla: false };
  }
  return S.dag;
}
// de senaste sju dagarna, äldst först: dagar man inte spelade har 0
export function dagbok() {
  const i = dagNy(), ut = [];
  for (let k = STAT_DAGAR - 1; k >= 0; k--) { const d = idag(Date.now() - k * DAG), h = k ? (S.hist || []).find((q) => q.d === d) : i; ut.push({ d, mynt: Math.round(h?.mynt || 0), turer: h?.turer || 0 }); }
  return ut;
}
export function dagRakna(typ, n = 1) {
  const d = dagNy();
  if (typ === 'glada') d.glada = Math.max(d.glada, n); else d[typ] = (d[typ] || 0) + n;
}
export function uppdragIdag() {
  const d = dagNy();
  let h = 17; for (const c of d.d) h = (h * 31 + c.charCodeAt(0)) | 0;
  const val = [], idx = [...UPPDRAG.keys()];
  for (let k = 0; k < 3; k++) { h = (h * 1103515245 + 12345) | 0; val.push(idx.splice(Math.abs(h) % idx.length, 1)[0]); }
  // första dagen: det första uppdraget är bygget från guiden, så att spelaren får hämta sin första belöning där
  if (S.dag1 === d.d) val[0] = 'start';
  return val.map((u, k) => { const df = u === 'start' ? UPPDRAG_START : UPPDRAG[u], mal = Math.round(df.n(S.stj)); return { k, typ: df.typ, text: df.text, mal, har: Math.min(mal, d[df.typ] || 0), tagen: !!d.klara[k] }; });
}
export function taUppdrag(k) {
  const u = uppdragIdag()[k], d = dagNy();
  if (!u || u.tagen || u.har < u.mal) return null;
  d.klara[k] = true;
  const mynt = Math.max(100 * skala(), Math.round(S.takt * 90));
  S.gem += UPPDRAG_GEM; hemMynt(mynt);
  let alla = false;
  if (!d.alla && [0, 1, 2].every((i) => d.klara[i])) { d.alla = true; S.gem += UPPDRAG_ALLA_GEM; alla = true; }
  spara(true);
  return { gem: UPPDRAG_GEM + (alla ? UPPDRAG_ALLA_GEM : 0), mynt, alla };
}
export const uppdragRedo = () => uppdragIdag().some((u) => !u.tagen && u.har >= u.mal);

// ---------- medan spelaren var borta: kassan samlar biljetter i upp till 8 timmar ----------
// S.takt = mynt per sekund som parken faktiskt tjänade senast (glidande medel, utan myntfaktorn)
export function bortaKassa(nu = Date.now()) {
  if (hemma) return null;
  if (S.scen) { S.borta = nu; return null; }   // hemmaparken räknas när man åker hem
  const sek = Math.min(BORTA_MAX_H * 3600, Math.max(0, (nu - (S.borta || nu)) / 1000));
  S.borta = nu;
  if (sek < 60) return null;
  const fran = nu - sek * 1000, dubbel = (slut) => Math.max(0, Math.min(nu, slut) - fran) / 1000;
  const fyrS = fyrSenast() ? dubbel(fyrSenast() + FYR_TIMMAR * 36e5) : 0, boostS = S.boost ? dubbel(S.boost) : 0;
  const takt = (S.takt || 0) * BORTA_F * (ager('guldkassa') ? 2 : 1);
  const summa = Math.round(takt * (sek + Math.min(sek, fyrS) + Math.min(sek, boostS)));
  const full = sek >= BORTA_MAX_H * 3600 - 60;
  // dygnet går vidare medan man är borta
  S.dygn = ((S.dygn || 0) + sek / 360) % 1;
  if (!summa) { spara(true); return { sek, summa: 0, full }; }
  S.mynt += summa; S.intakt += summa;
  spara(true);
  return { sek, summa, full };
}
