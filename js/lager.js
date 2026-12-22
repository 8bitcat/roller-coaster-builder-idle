// Roller Coaster Builder: Idle – det som sparas (localStorage) och ekonomin: mynt, ädelstenar, zonerna och deras
// tomter (attraktion, nivå, bygge), personalen, parkbetyget, Pips uppdrag, gåvan, fyrverkeriet och köpen.
import { ZONER, ATT, TOMTER, NIVA_MAX, NIVA_PRIS, NIVA_FART, NIVA_KAP, NIVA_KOSTF, stjarnKrav, STJ_BELONING, ZON_STJ, BESOK_BAS,
  BESOK_PER_DRAG, PERSONAL, NAMN, BORTA_MAX_H, BORTA_F, KEDJA_F, FYR_TIMMAR, FYR_PAUS_H, UPPDRAG, UPPDRAG_GEM, UPPDRAG_ALLA_GEM,
  GAVOR, KOP, TEMA, listaFor, BALANS, FYR_GEM, TEMA_GEM } from './data.js';

const NYCKEL = 'coaster.spar';
const DAG = 864e5;

function ny() {
  return {
    v: 1, skapad: Date.now(), mynt: 40, gem: 0,
    zon: 0, zoner: [0],
    park: {},                                // per zon: { t: [tomt|null], tema: tomt|null, folk: { sopare: n … }, besok, stj }
    samling: {},                             // veckans temaattraktioner som byggts: att → tid
    turer: 0, intakt: 0,
    dag: { d: '', turer: 0, uppgr: 0, skrap: 0, laga: 0, glada: 0, mynt: 0, hjalp: 0, klara: [], alla: false },
    gava: { i: 0, sista: '' }, svit: { n: 0, sista: '', bast: 0, forlat: '' },
    borta: Date.now(), fyr: 0, boost: 0,
    kop: { own: {}, tx: [] }, erbj: { start: 0, startSedd: false, guldkassa: false, drake: false, ficka: '' },
    guide: { steg: 0, del: 0, klar: false },
    dagar: [], sessioner: 0, nick: '', ljud: { musik: 0.7, ljud: 1 }, sett: {}, namnNr: 0,
    ab: Math.random() < 0.5 ? 'a' : 'b',
    bal: { gamla: [], guld: false, ny: true },   // balansen från 1.0.2: gamla = zoner med de gamla siffrorna, ny = började efter den
  };
}
function lasIn() {
  try {
    const s = JSON.parse(localStorage.getItem(NYCKEL) || 'null');
    if (s && s.v === 1) {
      const b = ny();
      // en sparfil från före 1.0.2: öppna zoner behåller sina priser och krav, och den som köpt Guldkassan sin kassa
      if (!s.bal) s.bal = { gamla: [...(s.zoner || [0])], guld: !!(s.kop?.own?.guldkassa || s.kop?.own?.mogul), ny: false };
      for (const k of Object.keys(b)) if (s[k] === undefined) s[k] = b[k];
      for (const k of ['dag', 'gava', 'svit', 'kop', 'erbj', 'guide', 'ljud', 'park', 'samling', 'sett']) s[k] = { ...b[k], ...(s[k] || {}) };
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
  clearTimeout(sparTimer);
  if (direkt) { gor(); return; }
  sparTimer = setTimeout(gor, 300);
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
export function veckaNu(d = new Date()) { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return idag(x.getTime()); }
// veckans tema: följer veckans nummer sedan 2026, så alla spelare har samma tema samma vecka
export function temaNu(ms = Date.now()) { const v = Math.floor((Date.parse(veckaNu(new Date(ms)) + 'T12:00:00') - Date.UTC(2026, 0, 5)) / (7 * DAG)); return TEMA[((v % TEMA.length) + TEMA.length) % TEMA.length]; }

// ---------- svit: dagar i rad med dagens gåva. En missad dag förlåts en gång i veckan. ----------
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
export const gavaKlar = () => S.gava.sista !== idag();
// ädelstenarna i belöningarna (BALANS.gem); för den som spelade 1.0.1 gäller de gamla, och uppdragen är oförändrade första dagen.
// Gåvans rutor visar rätt belopp redan första dagen, så att inget som visats sänks sedan
const nyGem = () => S.bal.ny && speldagar() > 1;
export const gavaGem = (gv) => (S.bal.ny ? Math.round((gv.gem || 0) * BALANS.gem.gava) : gv.gem || 0);
export const uppdragGem = () => (nyGem() ? BALANS.gem.uppdrag : UPPDRAG_GEM);
export const uppdragAllaGem = () => (nyGem() ? BALANS.gem.alla : UPPDRAG_ALLA_GEM);
export const stjGem = (z, n) => (S.bal.ny && z > 0 ? BALANS.gem.stj[n] : STJ_BELONING[n].gem);
export const gavaMynt = (gv) => Math.round(gv.mynt * zf());
export function taGava() {
  if (!gavaKlar()) return null;
  svitIdag();
  const gv = GAVOR[S.gava.i % GAVOR.length], bonus = 1 + Math.min(1, Math.max(0, svitNu() - 1) * 0.1);
  const mynt = Math.round(gavaMynt(gv) * bonus);
  const gem = gavaGem(gv);
  S.mynt += mynt; S.gem += gem;
  S.gava.i++; S.gava.sista = idag();
  spara(true);
  return { mynt, gem };
}

// ---------- köp ----------
export const ager = (k) => !KOP[k]?.forbruk && (!!S.kop.own[k] || (['guldkassa', 'drake'].includes(k) && !!S.kop.own.mogul));
export const fyrKvar = (nu = Date.now()) => Math.max(0, (S.fyr || 0) + FYR_TIMMAR * 36e5 - nu);
export const fyrOm = (nu = Date.now()) => Math.max(0, (S.fyr || 0) + FYR_PAUS_H * 36e5 - nu);
export const boostKvar = (nu = Date.now()) => Math.max(0, (S.boost || 0) - nu);
// gratis var sjätte timme, eller för ädelstenar när det förra har slocknat
export function tandFyr(gem = false) {
  if (fyrOm() > 0) { if (!gem || fyrKvar() > 0 || S.gem < FYR_GEM) return false; S.gem -= FYR_GEM; }
  S.fyr = Date.now(); spara(true); return true;
}
// myntfaktorn: Guldkassan ×2, fyrverkeriet ×2, Invigningspaketets dygn ×2 (högst ×4 tillsammans)
export const myntFaktor = (nu = Date.now()) => Math.min(4, (ager('guldkassa') ? 2 : 1) * (fyrKvar(nu) > 0 ? 2 : 1) * (boostKvar(nu) > 0 ? 2 : 1));
export function geMynt(n) { n = Math.round(n); S.mynt += n; if (n > 0) { S.intakt += n; dagRakna('mynt', n); } spara(); }
export function geProdukt(k) {
  const p = KOP[k];
  if (!p) return false;
  if (p.forbruk) { S.gem += p.gem || 0; S.kop.antal = (S.kop.antal || 0) + 1; spara(true); return true; }
  const forst = !S.kop.own[k];
  S.kop.own[k] = Date.now();
  if (forst && p.gem) S.gem += p.gem;
  if (forst && k === 'startpaket') S.boost = Math.max(Date.now(), S.boost || 0) + 24 * 36e5;
  if (k === 'mogul') ZONER.forEach((_, i) => { if (!S.zoner.includes(i)) S.zoner.push(i); });
  spara(true);
  return true;
}

// ---------- zonerna ----------
export const gammal = (z = S.zon) => S.bal.gamla.includes(z);
export const zonKost = (i) => (gammal(i - 1) ? ZONER[i].kost : BALANS.zonKost[i]);
const kostF = (z, stj = 0) => (gammal(z) ? 1 : BALANS.zonF[z] * BALANS.stjF[stj]);
export const zon = () => ZONER[S.zon];
export const zf = (z = S.zon) => ZONER[z].f;
export const zonOppen = (i) => S.zoner.includes(i);
export function zonKrav(i) {
  // stjärnorna i zonen före och mynten (Parkmogulen öppnar alla zoner men stjärnkraven för attraktionerna är kvar)
  if (i <= 0) return { stj: true, mynt: true };
  return { stj: stjarnor(i - 1) >= ZON_STJ || ager('mogul'), mynt: S.mynt >= zonKost(i) || ager('mogul') };
}
export function oppnaZon(i) {
  if (zonOppen(i)) return false;
  const k = zonKrav(i);
  if (!k.stj || !k.mynt || !zonOppen(i - 1)) return false;
  if (!ager('mogul')) S.mynt -= zonKost(i);
  S.zoner.push(i); S.zon = i;
  spara(true);
  return true;
}
export function bytZon(i) { if (!zonOppen(i) || i === S.zon) return false; S.zon = i; spara(true); return true; }

// ---------- parken i en zon ----------
export function park(z = S.zon) {
  if (!S.park[z]) {
    const t = Array(TOMTER).fill(null);
    t[0] = { att: 'karusell', niva: 1, klar: 0 };            // den gamla karusellen som fortfarande snurrar
    S.park[z] = { t, tema: null, folk: { sopare: 0, mekaniker: 0, maskot: 0 }, besok: 0, stj: 0 };
  }
  return S.park[z];
}
export const klar = (p, nu = Date.now()) => !!p && (!p.klar || nu >= p.klar);
export const tomt = (i, z = S.zon) => (i === 'tema' ? park(z).tema : i === 'drake' ? (ager('drake') ? { att: 'drake', niva: 1, klar: 0 } : null) : park(z).t[i]);
// alla färdiga attraktioner i zonen: [{ i, att, niva }]
export function byggda(z = S.zon, nu = Date.now()) {
  const p = park(z), ut = [];
  p.t.forEach((x, i) => { if (klar(x, nu)) ut.push({ i, att: x.att, niva: x.niva }); });
  if (klar(p.tema, nu)) ut.push({ i: 'tema', att: p.tema.att, niva: p.tema.niva });
  if (ager('drake')) ut.push({ i: 'drake', att: 'drake', niva: 1 + (p.drakNiva || 0) });
  return ut;
}
export const finns = (att, z = S.zon) => park(z).t.some((x) => x && x.att === att);
export const pris = (att, niva, z = S.zon) => ATT[att].pris * zf(z) * (1 + NIVA_PRIS * (niva - 1));
export const turSek = (att, niva) => ATT[att].sek / (1 + NIVA_FART * (niva - 1));
export const kap = (att, niva) => ATT[att].kap + (ATT[att].typ === 'ak' ? NIVA_KAP.filter((l) => niva >= l).length : 0);
export const byggKost = (att, z = S.zon) => Math.round(ATT[att].kost * zf(z) * kostF(z, ATT[att].stj) * (ATT[att].tema ? 1 + z : 1));
export const byggTid = (att, z = S.zon) => Math.round(gammal(z) ? ATT[att].tid * (1 + 0.4 * z) : Math.min(BALANS.tidMax, (BALANS.tid[att] || ATT[att].tid) * BALANS.tidF[z]));
export const uppgrKost = (att, niva, z = S.zon) => (niva >= NIVA_MAX ? null : Math.round(Math.max(60, ATT[att].kost || 0) * 0.55 * zf(z) * kostF(z, ATT[att].stj) * Math.pow(NIVA_KOSTF, niva - 1) / 5) * 5);
export const stjLas = (att, z = S.zon) => stjarnor(z) < ATT[att].stj;
// ett tema som inte är veckans och saknas i samlingen går att bygga för ädelstenar
export const temaGem = (att) => att !== temaNu().att && !S.samling[att];
export function bygg(i, att) {
  const p = park(), c = byggKost(att);
  if (i === 'tema') {
    // veckans tema byggs på temaplatsen; en ny vecka får ersätta förra veckans (den finns kvar i samlingen)
    if (temaGem(att)) { if (p.tema || S.gem < TEMA_GEM) return false; S.gem -= TEMA_GEM; }
    else { if ((p.tema && p.tema.att === att) || att !== temaNu().att || S.mynt < c) return false; S.mynt -= c; }
    p.tema = { att, niva: 1, klar: Date.now() + byggTid(att) * 1000 };
    S.samling[att] = S.samling[att] || Date.now();
  } else {
    if (p.t[i] || finns(att) || stjLas(att) || S.mynt < c || !listaFor(S.zon).includes(att)) return false;
    S.mynt -= c; p.t[i] = { att, niva: 1, klar: byggTid(att) ? Date.now() + byggTid(att) * 1000 : 0 };
  }
  dagRakna('uppgr', 1);
  spara(true);
  return true;
}
export function uppgr(i) {
  const x = i === 'drake' ? null : tomt(i);
  if (i === 'drake') {
    const p = park(), n = 1 + (p.drakNiva || 0), c = uppgrKost('drake', n);
    if (!ager('drake') || c == null || S.mynt < c) return false;
    S.mynt -= c; p.drakNiva = n; dagRakna('uppgr', 1); spara(true); return true;
  }
  if (!x || !klar(x)) return false;
  const c = uppgrKost(x.att, x.niva);
  if (c == null || S.mynt < c) return false;
  S.mynt -= c; x.niva++; dagRakna('uppgr', 1); spara(true);
  return true;
}
// ädelstenar gör ett bygge klart direkt, med mängdrabatt på lång väntan: 10 min = 6, 45 min = 15, 2 h = 29, 6 h = 62
export const vantar = (x, nu = Date.now()) => !!x && x.klar > nu;
// det första bygget på minst en minut görs klart gratis, så att spelaren ser vad knappen gör
const gratisHopp = (x) => !S.sett.gratisHopp && byggTid(x.att) >= 60;
export const skyndaKost = (x, nu = Date.now()) => (!vantar(x, nu) || gratisHopp(x) ? 0 : Math.max(1, Math.ceil(Math.pow((x.klar - nu) / 60000, 0.7))));
export function skynda(i) {
  const x = tomt(i), c = skyndaKost(x);
  if (!vantar(x) || S.gem < c) return false;
  if (!c) S.sett.gratisHopp = true;
  S.gem -= c; x.klar = 0; spara(true);
  return true;
}
// guiden: det första bygget går fort och kostar inget extra
export function byggKlartNu(i) { const x = tomt(i); if (x) { x.klar = 0; spara(true); } }

// ---------- personalen ----------
export const folk = (k, z = S.zon) => park(z).folk[k] || 0;
export const folkKost = (k, z = S.zon) => { const c = PERSONAL[k].kost[folk(k, z)]; return c == null ? null : Math.round(c * zf(z) * kostF(z)); };
export function anstall(k) {
  const c = folkKost(k);
  if (c == null || S.mynt < c) return false;
  S.mynt -= c; park().folk[k] = folk(k) + 1; spara(true);
  return true;
}
export function nyttNamn() { const n = NAMN[S.namnNr % NAMN.length]; S.namnNr++; return n; }
// glädjen som maskoterna och Drakbergbanan ger (gånger varje tur)
export const gladF = (z = S.zon) => (1 + 0.1 * folk('maskot', z)) * (ager('drake') ? 1.25 : 1);

// ---------- parkbetyget ----------
export const stjarnor = (z = S.zon) => park(z).stj || 0;
// hur långt ett krav har kommit: { har, mal } (glada = besökarna som är glada just nu, från simuleringen)
export function kravLage(k, z = S.zon, gladaNu = 0) {
  const b = byggda(z).filter((x) => x.i !== 'drake' && x.i !== 'tema');
  switch (k.typ) {
    case 'har': return { har: b.some((x) => x.att === k.att) ? 1 : 0, mal: 1 };
    case 'bygg': return { har: b.length, mal: k.n };
    case 'besok': return { har: park(z).besok || 0, mal: k.n };
    case 'glada': return { har: gladaNu, mal: k.n };
    case 'niva': return { har: b.reduce((m, x) => Math.max(m, x.niva), 0), mal: k.n };
    case 'nivor': return { har: b.reduce((m, x) => m + x.niva, 0), mal: k.n };
    default: return { har: 0, mal: 1 };
  }
}
export const nastaKrav = (z = S.zon) => stjarnKrav(z, gammal(z))[stjarnor(z)] || null;
// klar = alla krav för nästa stjärna är uppfyllda just nu
export function stjarnaKlar(z = S.zon, gladaNu = 0) {
  const k = nastaKrav(z);
  return !!k && k.every((x) => { const l = kravLage(x, z, gladaNu); return l.har >= l.mal; });
}
export function geStjarna(z = S.zon) {
  const p = park(z), n = p.stj || 0, bel = STJ_BELONING[n];
  if (!bel) return null;
  p.stj = n + 1;
  const gem = stjGem(z, n);
  const mynt = Math.max(100 * zf(z), Math.round(parkTakt(z) * 60 * bel.min));
  S.gem += gem; S.mynt += mynt;
  spara(true);
  return { n: p.stj, gem, mynt };
}

// ---------- takten: besökare och vad parken tjänar ----------
export function besokPerSek(z = S.zon) {
  const b = byggda(z);
  return BESOK_BAS + BESOK_PER_DRAG * b.reduce((a, x) => a + ATT[x.att].drag * (1 + 0.08 * (x.niva - 1)), 0);
}
// mynt per sekund när parken går för fullt (utan spelaren): besökarna gör ungefär tre saker var
export function parkTakt(z = S.zon, utanFaktor = false) {
  const b = byggda(z);
  if (!b.length) return 0;
  const cap = b.map((x) => ({ c: kap(x.att, x.niva) / turSek(x.att, x.niva), p: pris(x.att, x.niva, z) }));
  const tot = cap.reduce((a, x) => a + x.c, 0), D = Math.min(besokPerSek(z), 70 / 60) * 3;
  const snitt = cap.reduce((a, x) => a + x.c * x.p, 0) / tot;
  return Math.min(D, tot * 0.6) * snitt * (utanFaktor ? 1 : (ager('guldkassa') ? 2 : 1));
}
export const bortaF = () => (S.bal.guld ? BORTA_F : BALANS.bortaF);
export const kedjaPerSek = () => S.zoner.filter((i) => i !== S.zon).reduce((a, i) => a + parkTakt(i) * (S.bal.guld ? KEDJA_F : BALANS.kedjaF), 0);

// ---------- Pips uppdrag i dag ----------
function dagNy() {
  const d = idag();
  if (S.dag.d !== d) S.dag = { d, turer: 0, uppgr: 0, skrap: 0, laga: 0, glada: 0, mynt: 0, hjalp: 0, klara: [], alla: false };
  return S.dag;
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
  return val.map((u, k) => { const def = UPPDRAG[u], mal = Math.round(def.n(S.zon)); return { k, typ: def.typ, text: def.text, mal, har: Math.min(mal, d[def.typ] || 0), tagen: !!d.klara[k] }; });
}
export function taUppdrag(k) {
  const u = uppdragIdag()[k], d = dagNy();
  if (!u || u.tagen || u.har < u.mal) return null;
  d.klara[k] = true;
  const mynt = Math.max(50 * zf(), Math.round(parkTakt() * 60));
  const gem = uppdragGem(), gemAlla = uppdragAllaGem();
  S.gem += gem; S.mynt += mynt;
  let alla = false;
  if (!d.alla && [0, 1, 2].every((i) => d.klara[i])) { d.alla = true; S.gem += gemAlla; alla = true; }
  spara(true);
  return { gem: gem + (alla ? gemAlla : 0), mynt, alla };
}
export const uppdragRedo = () => uppdragIdag().some((u) => !u.tagen && u.har >= u.mal);

// ---------- medan spelaren var borta: kassan samlar biljetter i upp till 8 timmar ----------
export function bortaKassa(nu = Date.now()) {
  const sek = Math.min(BORTA_MAX_H * 3600, Math.max(0, (nu - (S.borta || nu)) / 1000));
  S.borta = nu;
  if (sek < 60) return null;
  // fyrverkeriet och Invigningspaketet räknas för den tid de gällde
  const fran = nu - sek * 1000, dubbel = (slut) => Math.max(0, Math.min(nu, slut) - fran) / 1000;
  const fyrS = S.fyr ? dubbel(S.fyr + FYR_TIMMAR * 36e5) : 0, boostS = S.boost ? dubbel(S.boost) : 0;
  const takt = parkTakt() * bortaF(), kedja = kedjaPerSek();
  const summa = Math.round(takt * (sek + Math.min(sek, fyrS) + Math.min(sek, boostS)) + kedja * sek);
  const full = sek >= BORTA_MAX_H * 3600 - 60;
  if (!summa) return { sek, summa: 0, kedja: 0, full };
  S.mynt += summa; S.intakt += summa;
  park().besok += Math.floor(sek * Math.min(besokPerSek(), 1) * 0.5);
  spara(true);
  return { sek, summa, kedja: Math.round(kedja * sek), full, turer: Math.floor(takt * sek / Math.max(1, pris('karusell', 1))) };
}
