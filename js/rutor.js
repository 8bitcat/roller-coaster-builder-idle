// Roller Coaster Builder: Idle – rutorna: varje meny är ett pergamentark som glider upp nerifrån, med en röd biljett som
// rubrik och en röd knapp i hörnet. Ett ark i taget; nästa i kön visas när det förra har glidit ner. main.js ger
// handlingarna (H), så att modulerna inte importerar varandra i cirkel.
import { g, V, PAL, rect, px, panel, band, knapp, zon, skriv, stycke, textW, wrap, LINE, stapel, pek, zonAntal, klippZoner, bild, knappH, knappRita } from './skarm.js';
import * as GR from './grafik.js';
import { scenDef, scenKan, harGuld, vipMynt, mogulKvar, sasLage, ryktF, kanSalja, saljStart } from './lager.js';
import { S, ager, klar, pris, turSek, kap, uppgrKost, skyndaKost, antal, folkKost, sokande, sokKost, omradeAgt, omradeKan, gavaKlar, gavaMynt, svitNu, uppdragIdag,
  fyrKvar, fyrOm, boostKvar, myntFaktor, prisF, dagbok, nastaKrav, kravLage, forskar, forskPlatser, forskLage, kvarAttForska, skyndaForskKost } from './lager.js';
import { SCEN, SCEN_GULD, SCEN_SILVER, SCEN_GEM, KATALOG, OMRADEN, PERSONAL, PERSONAL_ORDNING, KOSTYMER, KOP, GAVOR, KOPORDNING, NIVA_MAX, RIV_TILLBAKA, NAMN, SOK_KOST, omdome,
  behoverForsk, forskKost, FYR_GEM, SOK_GEM, VIP_GEM, MOGUL_BONUS, guldPris, kanGuld, BANNAMN, TEMA_ANTAL, GAST_MAX, TYPER, TRIVS_GRANS, PRIS_STEG, STAT_DAGAR, forskTid, FORSK_PLATSER, BANK_GEM } from './data.js';
import { hittaObj, harKo, koSlut, tema } from './varld.js';
import { bana, banKlar, defO } from './bana.js';
import { koInfo } from './sim.js';
import { P, attLage, parkLage, tjanatIdag, orsaker, inkomstPerSek, smak, onskemal } from './sim.js';
import { GFX, ritaGuldig } from './vy.js';
import { T, tal, SPRAKLISTA, SPRAK, sprakNamn, bytSprak } from './sprak.js';

// ---------- arkens kö ----------
export const R = { namn: null, data: null, ko: [], t0: 0, ner: null };
let H = {};
export function handlingar(h) { H = h; }
const ljud = (n) => H.ljud && H.ljud(n);
export function visa(namn, data = {}) {
  if (R.namn) { R.ko.push({ namn, data }); return; }
  Object.assign(R, { namn, data, t0: performance.now() });
  ljud('open');
  if (H.visad) H.visad(namn, data);
}
function ovanpa(namn, data = {}) {
  if (R.namn) R.ko.unshift({ namn: R.namn, data: R.data });
  R.namn = null;
  visa(namn, data);
}
export { ovanpa };
export function stang() {
  const gammal = { namn: R.namn, data: R.data };
  R.ner = gammal.namn ? { ...gammal, t0: performance.now() } : null;
  R.namn = null; R.data = null;
  if (H.stangd) H.stangd(gammal.namn, gammal.data);
  const nasta = R.ko.shift();
  if (nasta) visa(nasta.namn, nasta.data);
}
export function oppen() { return R.namn != null; }
export function timmar(ms) { const min = Math.max(0, Math.floor(ms / 60000)); return `${Math.floor(min / 60)} h ${min % 60} min`; }
export const tidText = (sek) => { sek = Math.max(0, Math.round(sek)); if (sek < 60) return `${sek} s`; if (sek < 3600) return `${Math.floor(sek / 60)} min${sek % 60 ? ' ' + (sek % 60) + ' s' : ''}`; const min = Math.floor(sek / 60) % 60; return `${Math.floor(sek / 3600)} h${min ? ` ${min} min` : ''}`; };

// ---------- arkets ram ----------
const GLID = 170;
const mjuk = (a) => 1 - Math.pow(1 - Math.min(1, Math.max(0, a)), 3);
let glid = 0, morker = 0.55;
const ink = PAL.ink, ink2 = PAL.ink2;
function ark(w, h, titel, o = {}) {
  g.globalAlpha = morker; rect(0, 0, V.W, V.H, PAL.plo4); g.globalAlpha = 1;
  zon('dimma', 0, 0, V.W, V.H, null, { ljud: null });
  const bw = Math.min(w + 12, V.W - 6, 300), bh = Math.min(h, V.H - V.top - V.bot - 26);
  const x = Math.round((V.W - bw) / 2), y = V.H - V.bot - bh - 4 + glid;
  zon('ram', x, y, bw, bh, null, { ljud: null, nyp: 0 });
  panel(x, y, bw, bh, o.typ || 'papp');
  if (titel) band(V.W / 2, y - 7, titel, o.skylt);
  if (o.stang !== false) {
    // knappen ritas 22 bred och 20 hög, men tryckytan är 44 pt
    const kh = knappH(), nere = !!(pek.ner && pek.zon?.id === 'stang');
    knappRita(x + bw - 23, y - 7, 22, 20, '', { farg: 'rod', nere });
    const cx = x + bw - 13, cy = y + 1 + (nere ? 2 : 0);
    for (let i = -3; i <= 3; i++) { rect(cx + i, cy + i, 2, 1, PAL.vit); rect(cx + i, cy - i, 2, 1, PAL.vit); }
    zon('stang', x + bw - 12 - Math.round(kh / 2), y + 3 - Math.round(kh / 2), kh, kh, stang, { ljud: 'close' });
  }
  return { x, y, w: bw, h: bh, ix: x + 10, iy: y + 16, iw: bw - 20 };
}
function rulla(x, y, w, h, total) {
  const d = R.data || {}, max = Math.max(0, total - h);
  d.sy = Math.min(max, Math.max(0, d.sy || 0));
  const inne = pek.x0 >= x && pek.x0 < x + w && pek.y0 >= y && pek.y0 < y + h;
  if (max && pek.ner && pek.drag && inne) {
    if (d.sy0 == null) d.sy0 = d.sy;
    d.sy = Math.min(max, Math.max(0, d.sy0 + pek.y0 - pek.y));
    pek.rullar = true;
  } else if (!pek.ner) d.sy0 = null;
  g.save(); g.beginPath(); g.rect(x - 4, y, w + 8, h); g.clip();
  return { dy: -Math.round(d.sy), fran: zonAntal(), x, y, w, h, max, d };
}
function rullaKlar(rr) {
  g.restore();
  klippZoner(rr.fran, rr.y, rr.y + rr.h);
  if (!rr.max) return;
  const lang = Math.max(12, Math.round(rr.h * rr.h / (rr.h + rr.max))), top = rr.y + Math.round((rr.h - lang) * rr.d.sy / rr.max);
  rect(rr.x + rr.w + 3, rr.y, 2, rr.h, PAL.gr2);
  rect(rr.x + rr.w + 3, top, 2, lang, PAL.tra3);
}
// en anställd eller sökande som liten figur (fötterna i x, y)
export function portratt(p, x, y, t) {
  const F = GFX.FOLK; if (!F) return;
  const L = { fro: p.fro ?? p.nr, dir: 0, gar: false, handling: null };
  try { if (p.typ === 'maskot') F.maskot(g, x, y, t, p.kostym || 'bjorn', L); else F.personal(g, x, y, t, p.typ, L); } catch (e) { void e; }
}
const omdomeFarg = (s) => ((s[0] + s[1]) >= 9 ? PAL.gul1 : (s[0] + s[1]) >= 7 ? PAL.filt2 : (s[0] + s[1]) >= 5 ? PAL.bla1 : PAL.sten2);
// fem små stjärnor (fyllda = färdigheten)
function miniStjarnor(x, y, n) {
  for (let i = 0; i < 5; i++) {
    const sx = x + i * 9, f = i < n ? PAL.gul1 : PAL.pap3, k = i < n ? PAL.ora3 : PAL.pap3;
    rect(sx + 2, y, 3, 7, k); rect(sx, y + 2, 7, 3, k);
    rect(sx + 3, y + 1, 1, 5, f); rect(sx + 1, y + 3, 5, 1, f); rect(sx + 2, y + 2, 3, 3, f);
  }
}
function bricka(x, y, w, h, markerad = false, list = PAL.tra2) {
  rect(x, y + 1, w, h - 1, PAL.gr2);
  rect(x, y, w, h - 2, markerad ? PAL.gul0 : PAL.vit);
  rect(x, y, 2, h - 2, markerad ? PAL.gul2 : list);
}
// konfetti i arken för belöningar och stjärnor
function konfetti(r, t) {
  const F = [PAL.rod1, PAL.gul1, PAL.bla1, PAL.filt1, PAL.ora1];
  for (let i = 0; i < 18; i++) {
    const a = (t * 0.4 + i * 0.137) % 1, bx = Math.round(r.x + 8 + ((i * 53) % (r.w - 16)) + Math.sin(t * 2 + i) * 4), by = Math.round(r.y - 4 - a * 64);
    g.globalAlpha = 1 - a; rect(bx, by, 2, 2, F[i % 5]); g.globalAlpha = 1;
  }
}
// en rad som inte får plats kortas med en punkt på slutet
const kort = (s, w) => { if (textW(s) <= w) return s; while (s.length > 3 && textW(s + '.') > w) s = s.slice(0, -1); return s.trimEnd() + '.'; };
const pris$ = (k) => (H.pris && H.pris(k)) || KOP[k].usd;
// vad ädelstenar motsvarar i pengar, räknat på Ädelstensfickan i spelarens egen valuta. Tomt om priset inte går att läsa.
// « · 2,40 kr» efter ett pris i ädelstenar, så att man ser vad det motsvarar
const iKr = (n) => (iPengar(n) ? ` · ${iPengar(n)}` : '');
function iPengar(n) {
  const s = pris$('ficka'), m = s.match(/\d[\d.,\s\u00a0\u202f]*\d|\d/);
  if (!m) return '';
  const d = m[0].match(/[.,](\d{1,2})$/), v = Number(d ? m[0].slice(0, -d[0].length).replace(/\D/g, '') + '.' + d[1] : m[0].replace(/\D/g, ''));
  if (!(v > 0)) return '';
  const t = (v / KOP.ficka.gem) * n;
  return s.replace(m[0], d || t < 10 ? t.toFixed(2).replace('.', d ? d[0][0] : '.') : String(Math.round(t)));
}
const KOPIKON = { sasongspass: 'karta', startpaket: 'gava', ficka: 'gem', drake: 'drake', guldkassa: 'mynt', valv: 'gem', mogul: 'stjarna' };
const kopIkon = (k) => GR.ikon(KOPIKON[k] || 'mynt');
const stor = (s, x, y, f) => skriv(s, x, y, { color: f, scale: 2 });
function storSumma(summa, y, ik = 'mynt') {
  const s = '+' + tal(summa), bredd = textW(s, 2) + 16, x = Math.round(V.W / 2 - bredd / 2);
  bild(GR.ikon(ik), x, y + 1); stor(s, x + 16, y, ik === 'gem' ? PAL.bla4 : PAL.gul4);
  return 20;
}
// knapparna i rutorna är minst 44 pt höga: nerY = överkanten på en knapp längst ner, plus(n) = extra höjd för n knappar
const nerY = (r, n = 1) => r.y + r.h - 10 - n * knappH() - (n - 1) * 4;
const plus = (n = 1) => n * (knappH() - 22);
const okKnapp = (id, r, s, f, farg = 'gul') => knapp(id, r.ix + 26, nerY(r), r.iw - 52, knappH(), s, f, { farg });
function chip(x, y, ik, s) {
  const c = GR.ikon(ik), w = c.width + textW(s) + 7;
  rect(x, y, w, 15, PAL.tra2); rect(x + 1, y + 1, w - 2, 13, PAL.pap0);
  bild(c, x + 2, y + ((15 - c.height) >> 1));
  skriv(s, x + c.width + 4, y + 4, { color: ink });
  return w;
}
const CHIPS = { startpaket: () => [['gem', '150'], ['glad', T(['Gold wheel', 'Guldhjul'])], ['mynt', T(['×2 24 h', '×2 24 h'])]] };
// en krav-rad: ikon, text, mätare
const KRAVIKON = { har: 'bygg', ak: 'bygg', gaster: 'glad', glada: 'glad', personal: 'personal', lampor: 'fyr', omrade: 'karta', gladaN: 'glad', vatten: 'bygg', lagade: 'nyckel', stadat: 'kvast', tjana: 'mynt' };
export function kravText(k) {
  switch (k.typ) {
    case 'har': return T(['Build {0}', 'Bygg {0}'], T(KATALOG[k.id].namn));
    case 'ak': return T(['{0} rides', '{0} åkattraktioner'], k.n);
    case 'gaster': return T(['{0} visitors in the park', '{0} besökare i parken'], k.n);
    case 'glada': return T(['{0}% happy visitors', '{0} % glada besökare'], k.n);
    case 'personal': return T(['Hire a {0}', 'Anställ en {0}'], T(PERSONAL[k.id].namn).toLowerCase());
    case 'lampor': return T(['{0} lamps', '{0} lampor'], k.n);
    case 'omrade': return T(['Buy {0} pieces of land', 'Köp {0} markbitar'], k.n);
    case 'gladaN': return T(['{0} happy visitors', '{0} glada besökare'], k.n);
    case 'vatten': return T(['{0} water rides by the sea', '{0} vattenåk vid havet'], k.n);
    case 'lagade': return T(['Fix {0} old rides', 'Laga {0} gamla åk'], k.n);
    case 'stadat': return T(['Clean up {0} pieces of litter', 'Städa upp {0} skräp'], k.n);
    case 'tjana': return T(['Earn {0} coins', 'Tjäna {0} mynt'], tal(k.n));
    default: return '';
  }
}
function kravRad(x, y, w, k, L) {
  const l = kravLage(k, L), ok = l.har >= l.mal;
  bild(GR.ikon(ok ? 'bock' : KRAVIKON[k.typ] || 'stjarna'), x, y);
  const s = k.typ === 'har' ? (ok ? '✓' : '') : `${tal(Math.min(l.har, l.mal))}/${tal(l.mal)}`;
  skriv(kort(kravText(k), w - 19 - textW(s)), x + 15, y + 1, { color: ok ? PAL.filt3 : ink });
  if (s) skriv(s, x + w, y + 1, { align: 'r', color: ok ? PAL.filt3 : ink2 });
  if (k.typ !== 'har') stapel(x + 15, y + 10, w - 15, 4, l.har / l.mal, ok ? PAL.filt1 : PAL.gul2, PAL.pap3);
  return 17;
}
// medaljen: band och en rund skiva i brons, silver eller guld (0 = tom plats)
const MEDALJ = [null, [PAL.ora1, PAL.tra1, PAL.tra3], [PAL.vit, PAL.sten1, PAL.sten3], [PAL.gul0, PAL.gul1, PAL.gul3]];
const MEDALJNAMN = [null, ['Bronze', 'Brons'], ['Silver', 'Silver'], ['Gold', 'Guld']];
export function medalj(x, y, n, z = 1) {
  const f = MEDALJ[n], q = (a, c, w, h, col) => rect(x + a * z, y + c * z, w * z, h * z, col);
  if (!f) { q(4, 5, 5, 1, PAL.pap3); q(4, 15, 5, 1, PAL.pap3); q(1, 8, 1, 5, PAL.pap3); q(11, 8, 1, 5, PAL.pap3); for (const [a, c] of [[3, 6], [2, 7], [9, 6], [10, 7], [2, 13], [3, 14], [10, 13], [9, 14]]) q(a, c, 1, 1, PAL.pap3); return; }
  // bandet: två remsor som möts i en öglan
  for (let i = 0; i < 6; i++) { q(1 + (i >> 1), i, 4, 1, i ? PAL.rod1 : PAL.rod2); q(8 - (i >> 1), i, 4, 1, i ? PAL.bla2 : PAL.bla3); }
  // skivan: rund, med ljus kant uppe till vänster och en stjärna i mitten
  const kant = [4, 2, 1, 1, 0, 0, 0, 0, 1, 1, 2, 4];
  kant.forEach((a, i) => q(a + 0.5 | 0, 4 + i, 13 - 2 * a, 1, PAL.kontur));
  kant.slice(1, -1).forEach((a, i) => { q(a + 1, 5 + i, 11 - 2 * a, 1, f[1]); q(a + 1, 5 + i, i < 5 ? 2 : 1, 1, f[0]); q(10 - a + 1, 5 + i, 1, 1, f[2]); });
  q(3, 14, 7, 1, f[2]);
  for (const [a, c, w] of [[6, 6, 1], [6, 7, 1], [4, 8, 5], [5, 9, 3], [5, 10, 3], [4, 11, 2], [7, 11, 2]]) q(a, c, w, 1, n === 2 ? PAL.sten4 : PAL.ora3);
}
function stjarnRad(x, y, n, max = 5) { for (let i = 0; i < max; i++) { if (i < n) bild(GR.ikon('stjarna'), x + i * 13, y); else { g.globalAlpha = 0.3; bild(GR.ikon('stjarna'), x + i * 13, y); g.globalAlpha = 1; } } }
// motivets ikon ur grafiken (24 × 24)
export function motivIkon(id, guld) {
  const s = GFX.SPR[KATALOG[id]?.gfx];
  try { const ik = s && s.ikon ? s.ikon(guld) : null; return ik && (KATALOG[id].guld || (guld && KATALOG[id].gfx !== 'hjul')) ? guldIkon(ik, id) : ik; } catch { return null; }
}
const guldIk = new Map();
function guldIkon(ik, id) {
  let c = guldIk.get(id); if (c) return c;
  c = document.createElement('canvas'); c.width = ik.width; c.height = ik.height;
  const k = c.getContext('2d'); k.drawImage(ik, 0, 0);
  k.globalCompositeOperation = 'color'; k.globalAlpha = 0.86; k.fillStyle = '#f0b428'; k.fillRect(0, 0, c.width, c.height);
  k.globalCompositeOperation = 'destination-in'; k.globalAlpha = 1; k.drawImage(ik, 0, 0); guldIk.set(id, c);
  return c;
}
const pipBild = () => { try { return GFX.FOLK?.pipPortratt?.() || GR.ikon('pip'); } catch { return GR.ikon('pip'); } };
export { pipBild };
// en mätare med namn
function matare(x, y, w, namn, del, f) {
  skriv(namn, x, y, { color: ink2 });
  stapel(x + 52, y + 1, w - 52, 6, del, f, PAL.pap3);
  return 11;
}
const gastNamn = (q) => NAMN[q.fro % NAMN.length];
// vad nästa nivå ger: dyrare biljett, ibland en plats till, och fler besökare väljer åket
export const namnO = (o) => (o.id === 'egenbana' ? T(BANNAMN[(o.nn | 0) % BANNAMN.length]) : T(KATALOG[o.id].namn));
export const bet = (v) => { const s = v.toFixed(1); return SPRAK && SPRAK.startsWith && SPRAK.startsWith('en') ? s : s.replace('.', ','); };
function nastaNiva(o) {
  const n = { ...o, niva: o.niva + 1 }, delar = [T(['ticket {0} → {1}', 'biljett {0} → {1}'], tal(Math.round(pris(o))), tal(Math.round(pris(n))))];
  if (kap(n) > kap(o)) delar.push(T(['+1 seat', '+1 plats']));
  delar.push(KATALOG[o.id].kat === 'ak' ? T(['more pick it', 'fler väljer åket']) : T(['more visitors stop', 'fler stannar']));
  return T(['Gives: ', 'Ger: ']) + delar.join(' · ');
}

// orsakerna till att besökarna är ledsna: ikon och text
const ORSAK = { skrap: 'kvast', morkt: 'fyr', trasigt: 'nyckel', ko: 'personal', dyrt: 'mynt', wc: 'glad', hunger: 'glad', torst: 'glad', trott: 'glad' };
export function orsakText(o) {
  switch (o.id) {
    case 'skrap': return T(['litter on the paths ({0})', 'skräp på vägarna ({0})'], o.n);
    case 'morkt': return T(['dark paths ({0} tiles)', 'mörka vägar ({0} rutor)'], o.n);
    case 'trasigt': return T(['broken rides ({0})', 'trasiga åk ({0})'], o.n);
    case 'ko': return T(['long wait in line ({0})', 'lång väntan i kön ({0})'], o.n);
    case 'dyrt': return T(['tickets too expensive ({0})', 'för dyra biljetter ({0})'], o.n);
    case 'wc': return T(['need a toilet ({0})', 'behöver en toalett ({0})'], o.n);
    case 'hunger': return T(['hungry ({0})', 'hungriga ({0})'], o.n);
    case 'torst': return T(['thirsty ({0})', 'törstiga ({0})'], o.n);
    default: return T(['tired, need a bench ({0})', 'trötta, behöver en bänk ({0})'], o.n);
  }
}
const DAGNAMN = [['Sun', 'Sön'], ['Mon', 'Mån'], ['Tue', 'Tis'], ['Wed', 'Ons'], ['Thu', 'Tor'], ['Fri', 'Fre'], ['Sat', 'Lör']];
const KLAGO = { dyrt: ['Too expensive', 'För dyrt'], ko: ['The line was too long', 'Kön var för lång'], trasigt: ['The ride was broken', 'Åket var trasigt'], wc: ['Found no toilet', 'Hittade ingen toalett'] };
const kortTal = (n) => (n >= 1e6 ? (n / 1e6).toFixed(n < 1e7 ? 1 : 0) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(n < 1e4 ? 1 : 0) + 'k' : String(Math.round(n)));
// det besökarna saknar: «14 vill ha ett fartfyllt åk till»
export function onskeRader() {
  const v = onskemal(), TX = { fart: ['{0} want another thrill ride', '{0} vill ha ett fartfyllt åk till'], lugnt: ['{0} want another gentle ride', '{0} vill ha ett lugnt åk till'], spel: ['{0} children want another game', '{0} barn vill ha ett spel till'] };
  return Object.keys(TX).filter((k) => v[k]).sort((a, c) => v[c] - v[a]).slice(0, 2).map((k) => T(TX[k], v[k]));
}
const stort = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- ritningen ----------
export function ritaRuta(t) {
  const nu = performance.now();
  if (R.namn) {
    R.ner = null;
    const a = mjuk((nu - R.t0) / GLID);
    glid = Math.round((1 - a) * 0.6 * V.H); morker = 0.55 * a;
    try { RUTA[R.namn] && RUTA[R.namn](R.data || {}, t); } finally { glid = 0; morker = 0.55; }
    return;
  }
  const n = R.ner;
  if (!n) return;
  const a = (nu - n.t0) / GLID;
  if (a >= 1 || !RUTA[n.namn]) { R.ner = null; return; }
  const fran = zonAntal(), sparad = R.data;
  R.data = n.data;
  glid = Math.round(mjuk(a) * 0.6 * V.H); morker = 0.55 * (1 - mjuk(a));
  try { RUTA[n.namn](n.data || {}, t); } finally { glid = 0; morker = 0.55; R.data = sparad; klippZoner(fran, 0, 0); }
}

// ---------- arken ----------
const RUTA = {
  // något som står i parken: vad det gör, kön, nivån, vad nästa nivå ger, vad det tjänat i dag, laga, uppgradera,
  // flytta och riva. Höjden räknas fram ur raderna, så att rutan inte får något tomt fält.
  obj(d, t) {
    const o = hittaObj(d.n);
    if (!o) { stang(); return; }
    const df = defO(o), a = attLage(o), nu = Date.now(), ar = klar(o, nu), eb = o.id === 'egenbana' ? bana(o) : null, ebKlar = !eb || banKlar(o);
    const harPris = !!df.pris, ik = motivIkon(o.id, o.guld), kh = knappH();
    const medKo = harKo(o.id) && ar, c = ar ? uppgrKost(o) : null;
    const bw = Math.min(244, V.W - 6, 300) - 20;
    const textH = Math.max(30, wrap(T(df.text), bw - 34).length * LINE) + 4;
    const nastaS = c != null ? nastaNiva(o) : '';
    const hogt = o.id === 'entre' ? 120 : 16 + textH + 10 + (!ar ? 25 + kh + 4
      : (harPris ? 33 + kh + 16 + (df.kat === 'ak' ? 23 : 0) + (tema(o) ? 11 : 0) + (o.vid ? 11 : 0) : df.korg || df.sitt ? 11 : 0) + (a.trasig ? kh + 8 : 0) + (medKo ? kh + 4 : 0)
        + (c != null ? wrap(nastaS, bw).length * LINE + 3 + kh + 4 : 0) + kh + 4 + (eb ? kh + 4 + 18 : 0));
    const r = ark(232, hogt, eb ? namnO(o) : T(df.namn));
    if (eb) zon('byt_namn', r.x + 40, r.y - 12, r.w - 80, 24, () => H.bytNamn && H.bytNamn(o));
    let y = r.iy;
    rect(r.ix, y, 28, 28, PAL.kontur); rect(r.ix + 1, y + 1, 26, 26, PAL.pap0);
    if (ik) bild(ik, r.ix + 2, y + 2);
    y += stycke(T(df.text), r.ix + 34, y, r.iw - 34, { color: ink2 });
    y = Math.max(y, r.iy + 30) + 4;
    if (o.id === 'entre') {
      y += stycke(T(['{0} visitors in the park, {1} of them happy. {2} rides and treats so far.', '{0} besökare i parken, {1} av dem glada. {2} turer och godsaker hittills.'], P.gaster.length, P.glada, tal(S.turer)), r.ix, y, r.iw, { color: ink });
      return;
    }
    if (!ar) {
      const kvar = Math.max(0, (o.klar - nu) / 1000), del = df.tid ? 1 - kvar / df.tid : 1;
      skriv(T(['Building… {0}', 'Byggs … {0}'], tidText(kvar)), r.ix, y, { color: ink }); y += 11;
      stapel(r.ix, y, r.iw, 7, del, PAL.gul2, PAL.pap3); y += 14;
      const c = skyndaKost(o), vard = iPengar(c);
      if (vard) skriv(`${c} = ${vard}`, r.ix + r.iw, y, { align: 'r', color: ink2 });
      knapp('skynda', r.ix, r.y + r.h - 10 - kh, r.iw, kh, c ? T(['Finish now: {0} gems', 'Klart nu: {0} ädelstenar'], c) : T(['Finish now: free', 'Klart nu: gratis']), () => H.skynda && H.skynda(o), { farg: S.gem >= c ? 'bla' : 'gra', ikon: GR.ikon('gem'), ljud: null });
      return;
    }
    if (eb) {
      const kol = Math.floor(r.iw / 3);
      [[T(['Thrill', 'Spänning']), eb.spanning, PAL.gul2], [T(['Force', 'Intensitet']), eb.intensitet, eb.intensitet > 8.5 ? PAL.rod1 : PAL.ora1], [T(['Nausea', 'Illamående']), eb.illamaende, eb.illamaende > 7 ? PAL.rod1 : PAL.filt1]].forEach(([s, v, f], i) => {
        const x = r.ix + i * kol; skriv(kort(s, kol - 22), x, y, { color: ink2 }); skriv(bet(v), x + kol - 5, y, { align: 'r', color: ink }); stapel(x, y + 10, kol - 5, 4, v / 10, f, PAL.pap3);
      });
      y += 18;
    }
    if (harPris) {
      const rad = (namn, s) => { skriv(namn, r.ix, y, { color: ink2 }); skriv(s, r.ix + r.iw, y, { align: 'r', color: ink }); y += 11; };
      // priset väljer spelaren själv, och besökarna svarar
      const pf = prisF(o), pi = PRIS_STEG.indexOf(pf), bw2 = Math.max(kh, 34), mx = r.ix + (r.iw >> 1);
      knapp('pris_ner', r.ix, y, bw2, kh, '', () => H.prisSteg && H.prisSteg(o, -1), { farg: 'papp', av: pi <= 0, ljud: null });
      knapp('pris_upp', r.ix + r.iw - bw2, y, bw2, kh, '', () => H.prisSteg && H.prisSteg(o, 1), { farg: 'papp', av: pi >= PRIS_STEG.length - 1, ljud: null });
      { const my = y + (kh >> 1) - 2, a = r.ix + (bw2 >> 1), z = r.ix + r.iw - (bw2 >> 1); rect(a - 4, my, 9, 2, ink); rect(z - 4, my, 9, 2, ink); rect(z - 1, my - 4, 2, 10, ink); }
      skriv(T(['Price: {0} coins', 'Pris: {0} mynt'], tal(Math.max(1, Math.round(pris(o))))), mx, y + (kh >> 1) - 10, { align: 'c', color: ink });
      const svar = pf < 0.9 ? [T(['A bargain! Longer queues.', 'Fynd! Längre köer.']), PAL.filt3] : pf <= 1 ? [T(['Visitors: just right', 'Besökarna: lagom']), PAL.filt3] : pf <= 1.25 ? [T(['A few say no', 'Några säger nej']), PAL.ora3] : pf <= 1.5 ? [T(['Half say no', 'Hälften säger nej']), PAL.ora3] : [T(['Too expensive for most', 'För dyrt för de flesta']), PAL.rod2];
      wrap(svar[0], r.iw - 2 * bw2 - 6).slice(0, 2).forEach((s2, j) => skriv(s2, mx, y + (kh >> 1) + 2 + j * 10, { align: 'c', color: svar[1] }));
      y += kh + 5;
      if (df.kat === 'ak') rad(T(['Favourite of', 'Favorit hos']), kort(Object.keys(TYPER).filter((k) => smak(k, df) >= TRIVS_GRANS).map((k) => T(TYPER[k].fler).toLowerCase()).join(', ') || T(['everyone', 'alla']), r.iw - textW(T(['Favourite of', 'Favorit hos'])) - 8));
      if (df.kat === 'ak') rad(T(['Seats · ride', 'Platser · tur']), `${kap(o)} · ${Math.round(turSek(o))} s`);
      { const tm = tema(o); if (tm) rad(T(tm.t.namn), tm.klar ? T(['+20% happier', '+20 % gladare']) : T(['{0} of {1} decorations', '{0} av {1} dekorer'], tm.n, TEMA_ANTAL)); }
      if (o.vid) rad(T(['By the water', 'Vid vattnet']), T(['+25% ticket', '+25 % biljett']));
      rad(T(['Level · queue', 'Nivå · kö']), `${o.niva}/${NIVA_MAX} · ${a.ko.length}`);
      rad(T(['Earned today', 'Tjänat i dag']), tal(Math.round(tjanatIdag(o))) + ' ' + T(['coins', 'mynt']));
      if (df.kat === 'ak') { skriv(T(['Wear', 'Slitage']), r.ix, y, { color: ink2 }); stapel(r.ix + 52, y + 1, r.iw - 52, 6, Math.min(1, a.slit), a.slit > 0.7 ? PAL.rod1 : PAL.gul2, PAL.pap3); y += 12; }
    } else if (df.korg) { y += matare(r.ix, y, r.iw, T(['Full', 'Fullhet']), Math.min(1, (P.korgar.get(o.n) || 0) / 8), PAL.ora1); }
    else if (df.sitt) { skriv(T(['{0} sitting', '{0} sitter'], a.sitter.length), r.ix, y, { color: ink }); y += 11; }
    if (a.trasig) {
      rect(r.ix, y, r.iw, kh + 4, PAL.rod0); skriv(T(['Broken!', 'Trasig!']), r.ix + 6, y + (kh >> 1) - 2, { color: PAL.rod3 });
      if (a.laga > 0) skriv(T(['Fixing…', 'Lagas …']), r.ix + r.iw - 6, y + (kh >> 1) - 2, { align: 'r', color: PAL.rod3 });
      else knapp('laga', r.ix + r.iw - 70, y + 2, 68, kh, T(['Fix it', 'Laga']), () => H.laga && H.laga(o), { farg: 'gul', ikon: GR.ikon('nyckel') });
      y += kh + 8;
    }
    // knapparna nerifrån: Flytta och Riv, uppgraderingen med vad den ger, kön
    const gu = kanGuld(o.id) && S.guide.klar, tre = gu ? Math.floor(r.iw * 0.29) : 0, halv = gu ? Math.floor((r.iw - tre - 8) / 2) : (r.iw >> 1) - 2;
    let by = r.y + r.h - 10 - kh;
    knapp('flytta_obj', r.ix, by, halv, kh, T(['Move', 'Flytta']), () => H.flyttaObj && H.flyttaObj(o), { farg: 'bla', ikon: gu ? null : GR.ikon('flytta') });
    if (gu) knapp('guld_obj', r.ix + halv + 4, by, tre, kh, T(['Gold', 'Guld']), () => (harGuld(o.id) ? H.vaxlaGuld && H.vaxlaGuld(o) : ovanpa('guld', { n: o.n })), { farg: o.guld ? 'gul' : 'papp', ikon: harGuld(o.id) ? null : GR.ikon('gem') });
    knapp('riv', r.ix + halv + 4 + (gu ? tre + 4 : 0), by, r.iw - halv - 4 - (gu ? tre + 4 : 0), kh, d.bek ? T(['Sure?', 'Säker?']) : T(['Remove', 'Riv']), () => { if (d.bek) { stang(); if (H.rivObj) H.rivObj(o); } else d.bek = true; }, { farg: d.bek ? 'rod' : 'papp' });
    if (c != null) {
      by -= kh + 4;
      knapp('uppgr', r.ix, by, r.iw, kh, T(['Level {0}: {1}', 'Nivå {0}: {1}'], o.niva + 1, tal(c)), () => H.uppgr && H.uppgr(o), { farg: S.mynt >= c ? 'gron' : 'gra', ikon: GR.ikon('mynt'), ljud: null, tryckAv: true });
      const rader = wrap(nastaS, r.iw);
      rader.forEach((s, i) => skriv(s, r.ix, by - 3 - rader.length * LINE + i * LINE + 2, { color: PAL.filt3 }));
      by -= rader.length * LINE + 3;
    }
    if (eb) { by -= kh + 4; knapp('bygg_spar', r.ix, by, r.iw, kh, ebKlar ? T(['Change the track', 'Bygg om spåret']) : T(['Draw the track', 'Rita spåret']), () => H.sparObj && H.sparObj(o), { farg: ebKlar ? 'papp' : 'gul' }); }
    if (medKo) {
      by -= kh + 4;
      const nar = koSlut(o.ko), info = koInfo(o);
      knapp('bygg_ko', r.ix, by, r.iw, kh, nar ? T(['Queue: {0} places · make longer', 'Kö: {0} platser · gör längre'], info.plats) : T(['No queue reaches a path · build queue', 'Kön når ingen väg · bygg kö'], 0), () => H.koObj && H.koObj(o), { farg: nar ? 'papp' : 'gul' });
    }
  },

  // guldutseendet: åket i guld som det kommer att se ut
  guld(d, t) {
    const o = hittaObj(d.n); if (!o) { stang(); return; }
    const df = KATALOG[o.id], s = GFX.SPR[df.gfx], c = guldPris(o.id), kh = knappH(), hj = Math.min(110, (s?.hojd || 50) + df.fot[1] * 16 + 14), text = T(['A golden look for every {0} you build, also in your next park.', 'Guldutseende på alla {0} du bygger, även i nästa park.'], T(df.namn).toLowerCase());
    const r = ark(214, 20 + hj + wrap(text, 194).length * LINE + kh + 22, T(['In gold', 'I guld']));
    rect(r.ix, r.iy, r.iw, hj, PAL.filt1); rect(r.ix, r.iy + hj - 3, r.iw, 3, PAL.filt3);
    g.save(); g.beginPath(); g.rect(r.ix, r.iy, r.iw, hj); g.clip();
    const x = Math.round(V.W / 2 - df.fot[0] * 8), y = r.iy + hj - 10 - df.fot[1] * 16, L = { kor: 1, fas: (t % 8) / 8, akare: 4, niva: o.niva, farg: o.farg || 0, fro: o.n, guld: true, natt: 0 };
    try { if (df.gfx === 'hjul') s.rita(g, x, y, t, L); else ritaGuldig(g, s, df, x, y, t, L); } catch (e) { void e; }
    g.restore();
    stycke(text, r.ix, r.iy + hj + 6, r.iw, { color: ink, align: 'c' });
    knapp('guld_kop', r.ix, nerY(r), r.iw, kh, T(['{0} gems', '{0} ädelstenar'], c) + iKr(c), () => H.kopGuld && H.kopGuld(o), { farg: S.gem >= c ? 'gul' : 'gra', ikon: GR.ikon('gem'), ljud: null, tryckAv: true });
  },

  // Din park: inkomsten och vad som höjer den, besökarna och vad som gör dem ledsna (tryck = kartan visar var det är värst)
  park(d) {
    const nu = performance.now();
    if (!d.or || nu - d.orT > 1500) { d.or = orsaker().slice(0, 3); d.orT = nu; }
    const kh = knappH(), n = P.gaster.length, pct = n ? Math.round(100 * P.glada / n) : 0, f = myntFaktor(), guld = ager('guldkassa');
    const tips = T(['More rides, higher levels and happier visitors earn more. The till also sells tickets for up to 8 hours while you are away.', 'Fler åk, högre nivåer och gladare besökare ger mer. Kassan säljer också biljetter i upp till 8 timmar medan du är borta.']);
    const on = onskeRader(), visaOr = d.or.slice(0, on.length ? 2 : 3);
    const r = ark(230, 16 + 16 + wrap(tips, 210).length * LINE + 6 + (guld ? 0 : kh + 6) + 8 + 28 + 14 + Math.max(0.5, visaOr.length) * (kh + 3) + (on.length ? on.length * 13 + 4 : 0) + 2 * kh + 16, T(['Your park', 'Din park']));
    let y = r.iy;
    bild(GR.ikon('mynt'), r.ix, y - 2); skriv(T(['+{0} coins per second', '+{0} mynt per sekund'], tal(Math.round(inkomstPerSek() * 10) / 10)), r.ix + 16, y, { color: ink });
    { const rk = S.rykte ? `+${Math.round((ryktF() - 1) * 100)} %` : '', s2 = [f > 1 ? '×' + f : '', rk].filter(Boolean).join(' '); if (s2) skriv(s2, r.ix + r.iw, y, { align: 'r', color: PAL.rod2 }); }
    y += 15;
    y += stycke(tips, r.ix, y, r.iw, { color: ink2 }) + 4;
    if (!guld) { knapp('park_guld', r.ix, y, r.iw, kh, T(['Golden Till: double coins', 'Guldkassan: dubbla mynt']), () => H.guldkassan && H.guldkassan(), { farg: 'gron', ikon: GR.ikon('mynt') }); y += kh + 6; }
    rect(r.ix, y, r.iw, 1, PAL.pap3); y += 6;
    bild(GR.ikon('glad'), r.ix, y - 1); skriv(T(['{0} of {1} visitors · {2}% happy', '{0} av {1} besökare · {2} % glada'], n, GAST_MAX, pct), r.ix + 16, y + 1, { color: ink }); y += 14;
    stapel(r.ix, y, r.iw, 6, pct / 100, pct >= 60 ? PAL.filt1 : pct >= 30 ? PAL.gul2 : PAL.rod1, PAL.pap3); y += 12;
    stycke(d.or.length ? T(['This makes them sad:', 'Det här gör dem ledsna:']) : pct >= 60 ? T(['Everyone is having a good time!', 'Alla har det bra!']) : T(['Nothing bothers them. Rides and food cheer them up.', 'Inget stör dem. Åk och mat gör dem gladare.']), r.ix, y, r.iw, { color: d.or.length ? ink : PAL.filt3 }); y += 13;
    visaOr.forEach((o, i) => {
      bricka(r.ix - 2, y, r.iw + 4, kh + 1, false, PAL.rod1);
      const my = y + ((kh - 9) >> 1);
      bild(GR.ikon(ORSAK[o.id]), r.ix + 4, my - 2);
      skriv(kort(stort(orsakText(o)), r.iw - 62), r.ix + 20, my, { color: ink });
      skriv(T(['Show', 'Visa']) + ' →', r.ix + r.iw - 2, my, { align: 'r', color: PAL.bla4 });
      zon('orsak_' + i, r.ix - 2, y, r.iw + 4, kh, () => H.visaPlats && H.visaPlats(o.x, o.y), { nyp: 1 });
      y += kh + 3;
    });
    if (on.length) { y += 2; for (const s2 of on) { bild(GR.ikon('stjarna'), r.ix, y - 2); skriv(kort(s2, r.iw - 16), r.ix + 16, y, { color: PAL.bla4 }); y += 13; } }
    knapp('vip', r.ix, nerY(r, 2), r.iw, kh, P.vip ? T(['The celebrity is in your park', 'Kändisen är i din park']) : T(['Invite a celebrity: {0}', 'Bjud in en kändis: {0}'], VIP_GEM), () => ovanpa('vip'), { farg: P.vip ? 'gra' : 'bla', av: !!P.vip, ikon: P.vip ? null : GR.ikon('gem') });
    knapp('statistik', r.ix, nerY(r), r.iw, kh, T(['Statistics', 'Statistik']), () => ovanpa('statistik'), { farg: 'papp', ikon: GR.ikon('topp') });
  },

  vip() {
    const text = T(['A celebrity strolls around your park for four minutes. {0} coins right away at the gate, more visitors come to look, and everyone nearby gets happier.', 'En kändis strosar i din park i fyra minuter. {0} mynt direkt i entrén, fler besökare kommer för att titta och alla i närheten blir gladare.'], tal(vipMynt()));
    const kh = knappH(), r = ark(214, 24 + wrap(text, 194).length * LINE + kh + 22, T(['Celebrity visit', 'Kändisbesök']));
    bild(GR.ikon('stjarna'), V.W / 2 - 6, r.iy);
    stycke(text, r.ix, r.iy + 16, r.iw, { color: ink, align: 'c' });
    knapp('vip_ja', r.ix, nerY(r), r.iw, kh, T(['{0} gems', '{0} ädelstenar'], VIP_GEM) + iKr(VIP_GEM), () => H.vip && H.vip(), { farg: S.gem >= VIP_GEM ? 'bla' : 'gra', ikon: GR.ikon('gem'), ljud: null, tryckAv: true });
  },

  // säsongen: vad som finns, vad man redan har byggt och hur länge det är kvar
  sasong(d, t) {
    const s = sasLage(); if (!s) { stang(); return; }
    const kh = knappH(), text = T(s.def.text) + ' ' + T(['These can only be built now, but stay in your park.', 'Det här går bara att bygga nu, men står kvar i parken.']), rh = Math.max(30, kh + 3);
    const r = ark(226, 16 + wrap(text, 206).length * LINE + 18 + s.saker.length * rh + 22 + (ager('sasongspass') ? 0 : kh + 5), T(s.def.namn));
    let y = r.iy;
    y += stycke(text, r.ix, y, r.iw, { color: ink }) + 3;
    skriv(s.dagar === 1 ? T(['Last day!', 'Sista dagen!']) : T(['{0} days left', '{0} dagar kvar'], s.dagar), r.ix, y, { color: PAL.rod2 }); skriv(`${s.har}/${s.saker.length}`, r.ix + r.iw, y, { align: 'r', color: ink2 }); y += 13;
    for (const id of s.saker) {
      const har = s.l.har.includes(id), ik = motivIkon(id), my = y + ((rh - 12) >> 1);
      bricka(r.ix - 2, y, r.iw + 4, rh - 1, false, har ? PAL.filt2 : PAL.bla2);
      if (ik) bild(ik, r.ix + 4, y + ((rh - 3 - ik.height) >> 1));
      skriv(kort(T(KATALOG[id].namn), r.iw - 90), r.ix + 32, my, { color: ink });
      if (har) skriv('✓', r.ix + r.iw - 8, my, { align: 'r', color: PAL.filt3 });
      else { bild(GR.ikon('mynt'), r.ix + r.iw - 14, my - 2); skriv(tal(KATALOG[id].kost), r.ix + r.iw - 17, my, { align: 'r', color: S.mynt < KATALOG[id].kost ? PAL.rod2 : ink }); zon('sas_' + id, r.ix - 2, y, r.iw + 4, rh, () => H.sasBygg && H.sasBygg(id), { nyp: 1 }); }
      y += rh;
    }
    y += 5;
    bild(GR.ikon('gem'), r.ix, y - 2); skriv(s.l.klar ? T(['Collected! Well done.', 'Alla samlade! Bra jobbat.']) : T(['Build them all: {0} gems', 'Bygg alla: {0} ädelstenar'], s.def.gem * (ager('sasongspass') ? 2 : 1)), r.ix + 16, y, { color: s.l.klar ? PAL.filt3 : PAL.bla4 });
    if (!ager('sasongspass')) knapp('sas_pass', r.ix, nerY(r), r.iw, kh, T(['Season Pass: all year round', 'Säsongspasset: året om']), () => H.pass && H.pass('sasong'), { farg: 'gul' });
    void t; void d;
  },

  // sälj parken: vad som följer med och vad som börjar om
  salj() {
    if (!kanSalja()) { stang(); return; }
    const kh = knappH(), nu = Math.round((ryktF() - 1) * 100), nytt = nu + S.stj * 10;
    const rader = [
      ['stjarna', T(['Park reputation: +{0}% on every ticket, forever', 'Parkrykte: +{0} % på varje biljett, för alltid'], nytt), PAL.filt3],
      ['mynt', T(['You start with {0} coins', 'Du börjar med {0} mynt'], tal(saljStart())), PAL.filt3],
      ['gem', T(['Gems, purchases and inventions come along', 'Ädelstenar, köp och uppfinningar följer med']), PAL.filt3],
      ['karta', T(['Rides, land, staff, stars and coins start over', 'Åk, mark, personal, stjärnor och mynt börjar om']), PAL.rod2],
    ];
    const intro = T(['A family wants to buy your five-star park. You move on to an empty meadow, and people have heard of you.', 'En familj vill köpa din femstjärniga park. Du flyttar till en tom äng, och folk har hört talas om dig.']);
    const hojd = rader.reduce((a, q) => a + wrap(q[1], 190).length * LINE + 5, 0);
    const r = ark(230, 18 + wrap(intro, 210).length * LINE + 8 + hojd + 2 * kh + 20, T(['Sell the park', 'Sälj parken']));
    let y = r.iy;
    y += stycke(intro, r.ix, y, r.iw, { color: ink }) + 7;
    for (const [ik, s, f] of rader) { bild(GR.ikon(ik), r.ix, y - 2); y += stycke(s, r.ix + 18, y, r.iw - 18, { color: f }) + 5; }
    knapp('salj_ja', r.ix, nerY(r, 2), r.iw, kh, T(['Sell and start over', 'Sälj och börja om']), () => H.saljPark && H.saljPark(), { farg: 'gron' });
    knapp('salj_nej', r.ix, nerY(r), r.iw, kh, T(['Keep my park', 'Behåll min park']), stang, { farg: 'papp', ljud: 'close' });
  },

  // statistiken: inkomsten de senaste dagarna, vad som drar in mest och minst, och vad besökarna klagade på i dag
  statistik() {
    const dagar = dagbok(), kh = knappH(), nu = Date.now();
    const lista = S.karta.obj.filter((o) => KATALOG[o.id]?.pris && klar(o, nu)).map((o) => ({ o, m: Math.round(tjanatIdag(o)) })).sort((a, c) => c.m - a.m);
    const bast = lista.slice(0, 3), sist = lista.length > 4 ? lista.slice(-Math.min(2, lista.length - 3)) : [];
    const klag = Object.entries(S.dag.klag || {}).sort((a, c) => c[1] - a[1]).slice(0, 3);
    const hj = 66, r = ark(230, 14 + hj + 22 + 14 + Math.max(1, bast.length) * 12 + (sist.length ? 18 + sist.length * 12 : 0) + 20 + Math.max(1, klag.length) * 12 + kh + 14, T(['Statistics', 'Statistik']));
    let y = r.iy;
    skriv(T(['Income per day', 'Inkomst per dag']), r.ix, y, { color: ink }); y += 13;
    const mest = Math.max(1, ...dagar.map((q) => q.mynt)), bw = Math.floor(r.iw / STAT_DAGAR);
    dagar.forEach((q, i) => {
      const x = r.ix + i * bw, h = Math.round((hj - 26) * q.mynt / mest), idag2 = i === dagar.length - 1;
      rect(x + 2, y + hj - 12, bw - 4, 1, PAL.pap3);
      if (h) { rect(x + 3, y + hj - 12 - h, bw - 6, h, idag2 ? PAL.gul2 : PAL.tra1); rect(x + 3, y + hj - 12 - h, bw - 6, 1, idag2 ? PAL.gul0 : PAL.tra0); }
      if (q.mynt) skriv(kortTal(q.mynt), x + (bw >> 1), y + hj - 22 - h, { align: 'c', color: ink2 });
      skriv(idag2 ? T(['Today', 'I dag']) : T(DAGNAMN[new Date(q.d + 'T12:00:00').getDay()]), x + (bw >> 1), y + hj - 9, { align: 'c', color: idag2 ? ink : ink2 });
    });
    y += hj + 6;
    const rader = (rubrik, rad2, f) => {
      skriv(rubrik, r.ix, y, { color: ink }); y += 13;
      if (!rad2.length) { skriv(T(['Nothing yet', 'Inget än']), r.ix + 4, y, { color: ink2 }); y += 12; }
      for (const [namn, v] of rad2) { skriv(kort(namn, r.iw - textW(v) - 12), r.ix + 4, y, { color: ink2 }); skriv(v, r.ix + r.iw, y, { align: 'r', color: f }); y += 12; }
      y += 5;
    };
    rader(T(['Earned most today', 'Drog in mest i dag']), bast.map((q) => [T(KATALOG[q.o.id].namn), tal(q.m)]), PAL.filt3);
    if (sist.length) rader(T(['Earned least today', 'Drog in minst i dag']), sist.map((q) => [T(KATALOG[q.o.id].namn), tal(q.m)]), PAL.rod2);
    rader(T(['Complaints today', 'Klagomål i dag']), klag.map(([k, n]) => [T(KLAGO[k] || KLAGO.ko), String(n)]), ink);
    okKnapp('stat_ok', r, T(['OK', 'OK']), () => stang(), 'papp');
  },

  // en besökare: vad den tänker och behöver
  gast(d) {
    const q = d.q;
    if (!q || q.borta) { stang(); return; }
    const r = ark(214, 118 + knappH(), gastNamn(q) + (q.typ ? ' · ' + T(TYPER[q.typ].namn).toLowerCase() : ''));
    let y = r.iy;
    const tanke = d.tanke ? T(d.tanke) : '';
    y += stycke(tanke, r.ix, y, r.iw, { color: ink, align: 'c' }) + 4;
    y += matare(r.ix, y, r.iw, T(['Happy', 'Glad']), q.glad / 100, PAL.filt1);
    y += matare(r.ix, y, r.iw, T(['Hungry', 'Hungrig']), Math.min(1, q.hunger / 100), PAL.ora1);
    y += matare(r.ix, y, r.iw, T(['Thirsty', 'Törstig']), Math.min(1, q.torst / 100), PAL.bla1);
    y += matare(r.ix, y, r.iw, T(['Toilet', 'Kissnödig']), Math.min(1, q.wc / 100), PAL.gul2);
    y += matare(r.ix, y, r.iw, T(['Tired', 'Trött']), Math.min(1, q.trott / 100), PAL.sten2);
    const kan = q.pigg <= 0;
    knapp('pigga', r.ix, nerY(r), r.iw, knappH(), kan ? T(['Cheer up', 'Pigga upp']) : T(['Happy now!', 'Glad nu!']), () => { if (kan && H.pigga) H.pigga(q); }, { farg: kan ? 'gul' : 'gra', ikon: GR.ikon('glad'), ljud: null });
  },

  // personalen: städare, mekaniker och maskotar
  personal(d, t) {
    // per roll: kortet med Anställ, och under det alla anställda som går att trycka på
    const kh = knappH(), topp = kh + 13, kortH = (k) => topp + (antal(k) ? Math.ceil(antal(k) / 6) * 40 : 0);
    const total = PERSONAL_ORDNING.reduce((a, k) => a + kortH(k) + 4, 0);
    const r = ark(236, Math.min(total + 28, V.H - V.top - V.bot - 40), T(['Staff', 'Personal']));
    const rr = rulla(r.ix - 2, r.iy - 4, r.iw + 4, r.h - 20, total);
    let y = r.iy - 4 + rr.dy;
    for (const k of PERSONAL_ORDNING) {
      const p = PERSONAL[k], n = antal(k), c = folkKost(k), h = kortH(k);
      bricka(r.ix - 2, y, r.iw + 4, h, false, n ? PAL.filt2 : PAL.tra2);
      bild(GR.ikon(p.ikon), r.ix + 4, y + 4);
      skriv(T(p.namn) + (n ? ` × ${n}` : ''), r.ix + 20, y + 5, { color: ink });
      wrap(T(p.text), r.iw - 80).slice(0, 3).forEach((s2, j) => skriv(s2, r.ix + 4, y + 17 + j * 10, { color: ink2 }));
      if (c == null) skriv(T(['Full team', 'Fullt lag']), r.ix + r.iw - 4, y + 10, { align: 'r', color: PAL.filt3 });
      else knapp('anstall_' + k, r.ix + r.iw - 74, y + 5, 72, kh, T(['Hire', 'Anställ']), () => ovanpa('sok', { typ: k }), { farg: 'gron' });
      let i = 0;
      for (const a of S.personal.filter((q) => q.typ === k)) {
        const cx = r.ix + 2 + (i % 6) * 36, cy = y + topp + Math.floor(i / 6) * 40;
        rect(cx, cy, 34, 38, PAL.pap1); rect(cx, cy + 37, 34, 1, PAL.pap3);
        g.save(); g.beginPath(); g.rect(cx, cy, 34, 28); g.clip(); portratt(a, cx + 17, cy + 27, t); g.restore();
        skriv(kort(a.namn, 33), cx + 17, cy + 29, { align: 'c', color: ink });
        rect(cx + 2, cy + 2, 4, 4, omdomeFarg(a.s || [3, 3]));
        zon('anst_' + a.nr, cx, cy, 34, 38, () => ovanpa('pers', { p: a }), { ljud: 'tap' });
        i++;
      }
      y += h + 4;
    }
    rullaKlar(rr);
  },
  // labbet: det som forskas fram just nu (bänkarna) och allt som finns kvar att forska på, per sort
  forsk(d, t) {
    const nu = Date.now(), platser = forskPlatser(), maxP = FORSK_PLATSER[FORSK_PLATSER.length - 1] + 1, kvar = kvarAttForska();
    const GRUPPER = [['ak', ['Rides', 'Åk']], ['stand', ['Food and shops', 'Mat och bodar']], ['spel', ['Games', 'Spel']], ['dekor', ['Park', 'Park']]];
    const lista = [];
    for (const [k, namn] of GRUPPER) {
      const ids = kvar.filter((id) => KATALOG[id].kat === k || (k === 'stand' && KATALOG[id].kat === 'tjanst'))
        .sort((a, b) => (KATALOG[a].stj - KATALOG[b].stj) || (KATALOG[a].kost - KATALOG[b].kost));
      if (ids.length) { lista.push({ rubrik: T(namn) }); for (const id of ids) lista.push({ id }); }
    }
    const kh = knappH(), RAD = kh + 9, RUB = 15, BANK = kh + 7;
    const total = lista.reduce((a, e) => a + (e.rubrik ? RUB : RAD), 0);
    const r = ark(236, V.H - V.top - V.bot - 40, T(['Research lab', 'Forskningslabbet']));
    const alla = Object.keys(KATALOG).filter(behoverForsk).length;
    skriv(T(['Invented {0} of {1}', 'Uppfunnet {0} av {1}'], alla - kvar.length, alla), r.ix, r.iy - 4, { color: ink2 });
    stapel(r.ix + 110, r.iy - 3, r.iw - 110, 6, (alla - kvar.length) / alla, PAL.filt1, PAL.pap3);
    // bänkarna
    let y = r.iy + 8;
    for (let i = 0; i < maxP; i++) {
      const f = S.forsk.pagar[i];
      if (i === maxP - 1 && !S.extraBank) {
        // en bänk till för ädelstenar: den enda bänken som inte kräver stjärnor
        bricka(r.ix - 2, y, r.iw + 4, BANK - 2, false, PAL.pap3);
        bild(GR.ikon('forska'), r.ix + 6, y + 7);
        skriv(T(['Extra bench forever', 'En extra bänk för alltid']), r.ix + 24, y + 4, { color: ink });
        if (iPengar(BANK_GEM)) skriv(`${BANK_GEM} = ${iPengar(BANK_GEM)}`, r.ix + 24, y + 14, { color: ink2 });
        knapp('extrabank', r.ix + r.iw - 60, y + 2, 58, kh, String(BANK_GEM), () => H.kopBank && H.kopBank(), { farg: S.gem >= BANK_GEM ? 'bla' : 'gra', ikon: GR.ikon('gem'), ljud: null, tryckAv: true });
      } else if (i >= platser) {
        const n = FORSK_PLATSER.findIndex((v) => v + (S.extraBank ? 1 : 0) > i);
        bricka(r.ix - 2, y, r.iw + 4, BANK - 2, false, PAL.sten2);
        bild(GR.ikon('las'), r.ix + 6, y + 7);
        skriv(T(['Another bench at {0} stars', 'En bänk till vid {0} stjärnor'], n), r.ix + 24, y + 9, { color: ink2 });
      } else if (f) {
        const del = 1 - Math.max(0, f.klar - nu) / (f.tid * 1000), c = skyndaForskKost(f, nu), ik = motivIkon(f.id);
        bricka(r.ix - 2, y, r.iw + 4, BANK - 2, false, PAL.filt2);
        if (ik) bild(ik, r.ix + 1, y + 1);
        const vard = c ? iPengar(c) : '';
        skriv(kort(T(KATALOG[f.id].namn), r.iw - 100 - (vard ? textW(vard) + 4 : 0)), r.ix + 30, y + 3, { color: ink });
        if (vard) skriv(vard, r.ix + r.iw - 66, y + 3, { align: 'r', color: ink2 });
        const kvarT = tidText((f.klar - nu) / 1000);
        stapel(r.ix + 30, y + 15, r.iw - 100 - textW(kvarT) - 4, 6, del, PAL.filt1, PAL.pap3);
        skriv(kvarT, r.ix + r.iw - 66, y + 14, { align: 'r', color: ink2 });
        if (f.klar > nu) knapp('fsky_' + i, r.ix + r.iw - 60, y + 2, 58, kh, c ? String(c) : T(['Free', 'Gratis']), () => H.skyndaForsk && H.skyndaForsk(f.id), { farg: S.gem >= c ? 'bla' : 'gra', ikon: c ? GR.ikon('gem') : null, ljud: null, tryckAv: true });
      } else {
        bricka(r.ix - 2, y, r.iw + 4, BANK - 2, false, PAL.gul2);
        bild(GR.ikon('forska'), r.ix + 6, y + 7);
        skriv(T(['Free bench: pick something below', 'Ledig bänk: välj något här under']), r.ix + 24, y + 9, { color: ink });
      }
      y += BANK;
    }
    // listan
    const ly = y + 2, lh = r.y + r.h - 8 - ly;
    if (d.fokus && d.sy == null) {
      let off = 0;
      for (const e of lista) { if (e.id === d.fokus) break; off += e.rubrik ? RUB : RAD; }
      d.sy = Math.max(0, off - RUB);
    }
    if (!lista.length) { stycke(T(['You have invented everything! More is coming.', 'Du har uppfunnit allt! Mer kommer.']), r.ix, ly + 20, r.iw, { color: ink, align: 'c' }); return; }
    const rr = rulla(r.ix - 2, ly, r.iw + 4, lh, total);
    y = ly + rr.dy;
    for (const e of lista) {
      if (e.rubrik) { skriv(e.rubrik, r.ix, y + 5, { color: PAL.tra3 }); rect(r.ix + textW(e.rubrik) + 4, y + 8, r.iw - textW(e.rubrik) - 4, 1, PAL.pap3); y += RUB; continue; }
      const id = e.id, df = KATALOG[id], l = forskLage(id), ik = motivIkon(id);
      if (y + RAD > ly - 4 && y < ly + lh + 4) {
        bricka(r.ix - 2, y, r.iw + 4, RAD - 3, id === d.fokus, l === 'stj' ? PAL.sten2 : l === 'pagar' ? PAL.filt2 : PAL.tra2);
        if (ik) { if (l === 'stj') g.globalAlpha = 0.5; bild(ik, r.ix + 1, y + 2); g.globalAlpha = 1; }
        skriv(kort(T(df.namn), r.iw - 100), r.ix + 30, y + 4, { color: ink });
        bild(GR.ikon('mynt'), r.ix + 30, y + 14);
        skriv(tal(forskKost(id)) + ' · ' + tidText(forskTid(id)), r.ix + 44, y + 16, { color: l === 'mynt' ? PAL.rod2 : ink2 });
        const bx = r.ix + r.iw - 60;
        if (l === 'pagar') skriv(T(['In the lab', 'I labbet']), bx + 30, y + 10, { align: 'c', color: PAL.filt3 });
        else if (l === 'stj') { bild(GR.ikon('las'), bx + 8, y + 7); skriv(df.stj + '★', bx + 24, y + 10, { color: ink2 }); }
        else knapp('forsk_' + id, bx, y + 2, 58, kh, T(['Research', 'Forska']), () => H.forska && H.forska(id), { farg: l === 'ok' ? 'gron' : 'gra', ljud: null, tryckAv: true });
      }
      y += RAD;
    }
    rullaKlar(rr);
    void t;
  },
  // de sökande till en roll: välj en av tre, eller be om nya
  sok(d, t) {
    const k = d.typ, p = PERSONAL[k], lista = sokande(k);
    const r = ark(236, 40 + lista.length * 58 + 12 + plus() + knappH() + 4, T(['Applicants: {0}', 'Sökande: {0}'], T(p.namn)));
    let y = r.iy - 2;
    lista.forEach((a, i) => {
      const c = sokKost(k, a), om = omdome(a.s);
      bricka(r.ix - 2, y, r.iw + 4, 54, false, omdomeFarg(a.s));
      rect(r.ix + 2, y + 3, 32, 46, PAL.pap1);
      g.save(); g.beginPath(); g.rect(r.ix + 2, y + 3, 32, 46); g.clip(); portratt({ ...a, typ: k }, r.ix + 18, y + 40, t); g.restore();
      skriv(a.namn, r.ix + 40, y + 4, { color: ink });
      skriv(T(om.namn), r.ix + 40 + textW(a.namn) + 6, y + 4, { color: omdomeFarg(a.s) === PAL.filt2 ? PAL.filt3 : ink2 });
      p.skill.forEach((f, j) => { skriv(kort(T(f.namn), r.iw - 60 - 46 - 42), r.ix + 40, y + 17 + j * 11, { color: ink2 }); miniStjarnor(r.ix + r.iw - 60 - 46, y + 17 + j * 11, a.s[j]); });
      if (k === 'maskot' && a.kostym) skriv(T((KOSTYMER.find((x) => x.id === a.kostym) || KOSTYMER[0]).namn), r.ix + 40, y + 40, { color: ink2 });
      if (c != null) knapp('sok_' + i, r.ix + r.iw - 58, y + 14, 58, knappH(), tal(c), () => H.anstall && H.anstall(k, i), { farg: S.mynt >= c ? 'gron' : 'gra', ikon: GR.ikon('mynt'), ljud: null, tryckAv: true });
      y += 58;
    });
    knapp('topp_sok', r.ix, nerY(r, 2), r.iw, knappH(), T(['Only the best · {0}', 'Bara de bästa · {0}'], SOK_GEM) + iKr(SOK_GEM), () => H.toppSok && H.toppSok(k), { farg: S.gem >= SOK_GEM ? 'bla' : 'gra', ikon: GR.ikon('gem'), tryckAv: true, ljud: null });
    knapp('nya_sok', r.ix, nerY(r), r.iw, knappH(), T(['New applicants · {0}', 'Nya sökande · {0}'], tal(SOK_KOST)), () => H.nyaSok && H.nyaSok(k), { farg: S.mynt >= SOK_KOST ? 'papp' : 'gra', ikon: GR.ikon('mynt') });
  },
  // en anställd: färdigheterna, vad hen gör, var hen jobbar, flytta och säga upp
  pers(d, t) {
    const p = S.personal.find((x) => x.nr === d.p.nr) || d.p, live = P.personal.find((x) => x.nr === p.nr) || p;
    const r = ark(216, p.hem ? 146 + 2 * knappH() : 126 + knappH(), p.namn);
    let y = r.iy;
    rect(r.ix, y, 36, 50, PAL.pap1);
    g.save(); g.beginPath(); g.rect(r.ix, y, 36, 50); g.clip(); portratt(live, r.ix + 18, y + 42, t); g.restore();
    const s = p.s || [3, 3];
    skriv(T(PERSONAL[p.typ].namn) + ' · ' + T(omdome(s).namn), r.ix + 44, y + 2, { color: ink });
    PERSONAL[p.typ].skill.forEach((f, j) => { skriv(T(f.namn), r.ix + 44, y + 15 + j * 11, { color: ink2 }); miniStjarnor(r.ix + 104, y + 15 + j * 11, s[j]); });
    const vad = live.handling === 'sopar' ? T(['Sweeping up litter.', 'Sopar upp skräp.']) : live.handling === 'lagar' ? T(['Fixing a ride.', 'Lagar en attraktion.'])
      : live.handling === 'tommer' ? T(['Emptying a bin.', 'Tömmer en papperskorg.']) : live.handling === 'ger' ? T(['Handing out a balloon!', 'Delar ut en ballong!'])
        : live.handling === 'vinkar' ? T(['Waving to the visitors.', 'Vinkar till besökarna.']) : T(['Walking around.', 'Går omkring.']);
    skriv(vad, r.ix + 44, y + 39, { color: ink });
    y += 56;
    stycke(p.hem ? T(['Works around the spot where you put them.', 'Jobbar runt platsen där du ställde hen.']) : T(['Works all over the park. Move them to give them a spot.', 'Jobbar i hela parken. Flytta hen för att ge hen en plats.']), r.ix, y, r.iw, { color: ink2 });
    const kh = knappH(), by = nerY(r), halv = (r.iw >> 1) - 2;
    knapp('flytta', r.ix, by, halv, kh, T(['Move', 'Flytta']), () => H.flytta && H.flytta(p), { farg: 'bla' });
    knapp('sagupp', r.ix + halv + 4, by, halv, kh, d.bek ? T(['Sure?', 'Säker?']) : T(['Let go', 'Säg upp']), () => { if (d.bek) { stang(); if (H.sagUpp) H.sagUpp(p.nr); } else d.bek = true; }, { farg: d.bek ? 'rod' : 'papp' });
    if (p.hem) knapp('visa_plats', r.ix, by - kh - 4, r.iw, kh, T(['Show on the map', 'Visa på kartan']), () => H.visaPers && H.visaPers(live), { farg: 'papp' });
  },

  // marken: områdena runt parken som går att köpa
  // fler parker: tre parker med egna mål. Hemmaparken väntar och tjänar mynt under tiden
  scen(d) {
    if (S.scen) { stang(); return; }
    const kh = knappH(), r = ark(236, V.H - V.top - V.bot - 50, T(['More parks', 'Fler parker'])), inre = r.iw - 6, bw = inre - 66;
    let y = r.iy;
    y += stycke(T(['Build a park with goals of its own. Your park waits at home and keeps earning.', 'Bygg en park med egna mål. Din park väntar hemma och tjänar mynt så länge.']), r.ix, y, r.iw, { color: ink2 }) + 5;
    const hojd = (s) => 32 + wrap(T(s.text), inre - 8).length * LINE + s.krav.length * 11 + kh, tot = SCEN.reduce((a, s) => a + hojd(s) + 6, 0);
    const u = rulla(r.ix, y, r.iw, r.y + r.h - y - 8, tot); let yy = y + u.dy;
    for (const s of SCEN) {
      const h = hojd(s), kan = scenKan(s.id), m = (S.medalj && S.medalj[s.id]) || 0, paus = S.scenPaus?.scen.id === s.id;
      bricka(r.ix - 2, yy, r.iw + 4, h, false, m ? PAL.filt2 : kan ? PAL.gul2 : PAL.sten2);
      const ic = motivIkon(s.ikon); if (ic) bild(ic, r.ix + 4, yy + 3);
      skriv(T(s.namn), r.ix + 32, yy + 6, { color: kan ? ink : PAL.gr4 });
      skriv(m ? T(MEDALJNAMN[m]) : T(['No medal yet', 'Ingen medalj än']), r.ix + 32, yy + 17, { color: ink2 });
      medalj(r.ix + r.iw - 18, yy + 5, m);
      let ty = yy + 29; ty += stycke(T(s.text), r.ix + 6, ty, inre - 8, { color: ink2 }) + 2;
      for (const k of s.krav) { bild(GR.ikon(KRAVIKON[k.typ] || 'stjarna'), r.ix + 4, ty - 2); skriv(kort(kravText(k), inre - 20), r.ix + 19, ty, { color: kan ? ink : PAL.gr4 }); ty += 11; }
      if (kan) knapp('scen_' + s.id, r.ix + 4, ty, inre - 2, kh, paus ? T(['Continue', 'Fortsätt']) : m ? T(['Play again', 'Spela igen']) : T(['Go there', 'Åk dit']), () => H.scenStart && H.scenStart(s.id), { farg: 'gron', ljud: null });
      else { bild(GR.ikon('las'), r.ix + 6, ty + 8); skriv(T(['Opens at {0} stars', 'Öppnar vid {0} stjärnor'], s.stj), r.ix + 22, ty + 11, { color: PAL.gr4 }); }
      yy += h + 6;
    }
    rullaKlar(u); void bw; void d;
  },
  // målen i parken man är i: ersätter Pips uppdrag så länge
  scenmal() {
    const s = scenDef(); if (!s) { stang(); return; }
    const kh = knappH(), L = parkLage(), r = ark(236, 24 + wrap(T(s.text), 200).length * LINE + s.krav.length * 17 + 74 + kh, T(s.namn));
    let y = r.iy; y += stycke(T(s.text), r.ix, y, r.iw, { color: ink2 }) + 5;
    for (const k of s.krav) y += kravRad(r.ix, y, r.iw, k, L);
    y += 4; rect(r.ix, y, r.iw, 1, PAL.pap3); y += 6;
    const dag = Math.floor(S.scen.d) + 1;
    skriv(T(['Day {0}', 'Dygn {0}'], dag), r.ix, y, { color: ink }); y += 12;
    const kol = Math.floor(r.iw / 3);
    [[3, T(['{0} days', '{0} dygn'], SCEN_GULD)], [2, T(['{0} days', '{0} dygn'], SCEN_SILVER)], [1, T(['Any time', 'När som'])]].forEach(([n, tx], i) => {
      const x = r.ix + i * kol, kvar = n === 1 || S.scen.d <= (n === 3 ? SCEN_GULD : SCEN_SILVER);
      g.globalAlpha = kvar ? 1 : 0.35; medalj(x, y, n); skriv(kort(tx, kol - 16), x + 15, y + 1, { color: ink }); skriv('+' + SCEN_GEM[n], x + 15, y + 11, { color: PAL.bla4 }); g.globalAlpha = 1;
    });
    knapp('scen_hem', r.ix, nerY(r), r.iw, kh, S.scen.klar ? T(['Go home', 'Åk hem']) : T(['Go home, continue later', 'Åk hem, fortsätt sen']), () => H.scenHem && H.scenHem(), { farg: S.scen.klar ? 'gron' : 'papp', ljud: null });
  },
  scenklar(d) {
    const s = SCEN.find((q) => q.id === d.id), kh = knappH();
    const tx = d.n === 3 ? T(['Done in {0} days. Nobody has done it faster!', 'Klart på {0} dygn. Snabbare än så går det knappt!'], d.dag) : T(['Done in {0} days. Come back and try for gold!', 'Klart på {0} dygn. Kom tillbaka och försök ta guld!'], d.dag);
    const plus2 = d.forsta && d.id === 'strand' ? ' ' + T(['Palms, beach umbrellas and sandcastles can now be built at home too.', 'Palmer, parasoller och sandslott går nu att bygga hemma också.']) : '';
    const r = ark(220, 124 + wrap(tx + plus2, 196).length * LINE + 2 * kh, T(s.namn), { stang: false });
    medalj(Math.round(V.W / 2) - 20, r.iy, d.n, 3); let y = r.iy + 54;
    skriv(T(MEDALJNAMN[d.n]), V.W / 2, y, { align: 'c', color: ink }); y += 14;
    y += stycke(tx + plus2, r.ix, y, r.iw, { color: ink2, align: 'c' });
    if (d.gem) skriv('+' + d.gem + ' ' + T(['gems', 'ädelstenar']), V.W / 2, y + 2, { align: 'c', color: PAL.bla4 });
    knapp('scenklar_hem', r.ix, nerY(r, 2), r.iw, kh, T(['Go home', 'Åk hem']), () => H.scenHem && H.scenHem(), { farg: 'gron', ljud: null });
    knapp('scenklar_kvar', r.ix, nerY(r), r.iw, kh, T(['Stay a while', 'Stanna kvar en stund']), stang, { farg: 'papp', ljud: 'close' });
  },

  mark() {
    const lista = OMRADEN.filter((o) => o.id !== 'start');
    const kh = knappH(), sc = S.stj >= 1, mog = !ager('mogul') && lista.some((o) => !omradeAgt(o.id));
    const r = ark(236, 26 + lista.length * (kh + 11) + (mog ? kh + 6 : 0) + (sc ? kh + 6 : 0), T(['Buy land', 'Köp mark']));
    let y = r.iy;
    for (const o of lista) {
      const agd = omradeAgt(o.id), kan = omradeKan(o.id);
      bricka(r.ix - 2, y, r.iw + 4, kh + 8, false, agd ? PAL.filt2 : kan ? PAL.gul2 : PAL.sten2);
      bild(GR.ikon(agd ? 'bock' : kan ? 'karta' : 'las'), r.ix + 4, y + 9);
      skriv(T(o.namn), r.ix + 20, y + 5, { color: agd || kan ? ink : PAL.gr4 });
      const under = agd ? T(['Yours', 'Din']) : kan ? T(['{0} × {1} tiles · show →', '{0} × {1} rutor · visa →'], ...(Array.isArray(o.r[0]) ? [o.r[0][2] * 2, o.r[0][3]] : [o.r[2], o.r[3]])) : T(['Buy {0} first', 'Köp {0} först'], T(OMRADEN.find((x) => x.id === o.kraver).namn));
      skriv(kort(under, r.iw - (kan ? 98 : 60)), r.ix + 20, y + 16, { color: kan ? PAL.bla4 : ink2 });
      // raden visar var marken ligger, knappen köper
      if (!agd) { zon('visamark_' + o.id, r.ix - 2, y, r.iw + 4, kh + 6, () => H.visaMark && H.visaMark(o.id), { nyp: 1 }); if (!kan) skriv(T(['Show', 'Visa']) + ' →', r.ix + r.iw - 4, y + (kh >> 1), { align: 'r', color: PAL.bla4 }); }
      if (!agd && kan) knapp('kopmark_' + o.id, r.ix + r.iw - 76, y + 3, 74, kh, tal(o.kost), () => H.kopMark && H.kopMark(o.id), { farg: S.mynt >= o.kost ? 'gron' : 'gra', ikon: GR.ikon('mynt'), ljud: null, tryckAv: true });
      y += kh + 11;
    }
    if (mog) knapp('mark_mogul', r.ix - 2, y, r.iw + 4, kh, T(['Park Mogul opens all land', 'Parkmogulen öppnar all mark']), () => H.mogul && H.mogul('kop_mark'), { farg: 'gul', ikon: GR.ikon('stjarna') });
    if (sc) knapp('mark_scen', r.ix - 2, y + (mog ? kh + 6 : 0), r.iw + 4, kh, S.scenPaus ? T(['More parks: continue', 'Fler parker: fortsätt']) : T(['More parks with goals', 'Fler parker med mål']), () => H.flerParker && H.flerParker(), { farg: 'bla', ikon: GR.ikon('karta') });
  },

  // Pips uppdrag: nästa stjärna, dagens tre uppdrag och gåvan
  uppdrag(d, t) {
    if (S.scen) { RUTA.scenmal(); return; }
    const krav = nastaKrav(), upp = uppdragIdag(), L = parkLage();
    const kravH = krav ? krav.length * 17 + 30 : 30 + knappH();
    const r = ark(236, Math.min(V.H - V.top - V.bot - 40, kravH + 3 * 40 + 120 + plus()), T(['Pip\'s tasks', 'Pips uppdrag']));
    let y = r.iy;
    const pb = pipBild();
    if (pb.width > 20) { g.drawImage(pb, 0, 0, pb.width, pb.height, r.ix - 4, y - 8, 24, 24); } else bild(pb, r.ix - 2, y - 4);
    stjarnRad(r.ix + 22, y, S.stj);
    y += 16;
    if (krav) {
      skriv(T(['Next star needs:', 'Nästa stjärna kräver:']), r.ix, y, { color: ink });
      y += 12;
      for (const k of krav) y += kravRad(r.ix, y, r.iw, k, L);
    } else { skriv(T(['Five stars! The best park in the land.', 'Fem stjärnor! Landets finaste park.']), r.ix, y, { color: PAL.filt3 }); y += 13; knapp('salj', r.ix, y, r.iw, knappH(), T(['Sell the park …', 'Sälj parken …']), () => ovanpa('salj'), { farg: 'gul', ikon: GR.ikon('topp') }); y += knappH() + 3; }
    y += 6;
    rect(r.ix, y, r.iw, 1, PAL.pap3); y += 6;
    skriv(T(['Today\'s tasks', 'Dagens uppdrag']), r.ix, y, { color: ink }); y += 12;
    for (const u of upp) {
      bricka(r.ix - 2, y, r.iw + 4, 36, false, u.tagen ? PAL.sten2 : u.har >= u.mal ? PAL.filt2 : PAL.tra2);
      skriv(kort(T(u.text, tal(u.mal)), r.iw - (u.tagen || u.har < u.mal ? 50 : 84)), r.ix + 4, y + 4, { color: u.tagen ? PAL.gr4 : ink });
      stapel(r.ix + 4, y + 16, r.iw - 84, 5, u.har / u.mal, PAL.filt1, PAL.pap3);
      skriv(`${tal(u.har)}/${tal(u.mal)}`, r.ix + 4, y + 23, { color: ink2 });
      if (u.tagen) skriv('✓', r.ix + r.iw - 30, y + 12, { align: 'c', color: PAL.filt3 });
      else if (u.har >= u.mal) knapp('upp_' + u.k, r.ix + r.iw - 76, y + ((35 - knappH()) >> 1), 74, knappH(), T(['Collect', 'Hämta']), () => H.taUppdrag && H.taUppdrag(u.k), { farg: 'gron', ikon: GR.ikon('gem'), ljud: null });
      else { bild(GR.ikon('gem'), r.ix + r.iw - 40, y + 10); skriv('+5', r.ix + r.iw - 26, y + 12, { color: PAL.bla4 }); }
      y += 40;
    }
    y += stycke(T(['All three: +10 gems extra.', 'Alla tre: +10 ädelstenar extra.']), r.ix, y, r.iw, { color: ink2, align: 'c' });
    const kan = gavaKlar();
    knapp('upp_gava', r.ix, nerY(r), r.iw, knappH(), kan ? T(['Daily gift is waiting!', 'Dagens gåva väntar!']) : T(['Daily gift: tomorrow', 'Dagens gåva: i morgon']), () => ovanpa('gava'), { farg: kan ? 'ora' : 'papp', ikon: GR.ikon('gava') });
    void t;
  },

  butik(d) {
    const bredd = Math.min(236, V.W - 18), inre = bredd - 8, textB = inre - 92;
    const mk = mogulKvar(), kopText = (k) => T(KOP[k].text) + (k === 'mogul' && mk ? ' ' + T(['+{0} gems for {1} more.', '+{0} ädelstenar i {1} till.'], MOGUL_BONUS, timmar(mk)) : '');
    const radH = (k) => (CHIPS[k] ? Math.max(52, 46 + plus()) : Math.max(46 + plus(), wrap(kopText(k), textB).length * LINE + 24));
    const ordning = KOPORDNING.filter((k) => KOP[k]).sort((a, b) => Number(ager(a)) - Number(ager(b)));
    const fot = T(['No subscriptions and no ads. All land and almost every attraction can be reached with coins and time; purchases only make it faster and prettier.', 'Inga prenumerationer och ingen reklam. All mark och nästan varje attraktion går att nå med mynt och tid; köpen gör det bara snabbare och vackrare.']);
    const innehall = ordning.reduce((s, k) => s + radH(k) + 4, 0) + 30 + plus() + wrap(fot, inre).length * LINE + 16;
    const r = ark(bredd, Math.min(V.H - V.top - V.bot - 36, innehall + 34), T(['Shop', 'Butik']));
    const rr = rulla(r.ix - 2, r.iy + 4, r.iw + 4, r.h - 28, innehall);
    let y = r.iy + 4 + rr.dy;
    skriv(T(['You have {0} gems', 'Du har {0} ädelstenar'], tal(S.gem)), r.ix, y, { color: PAL.bla4 });
    if (iPengar(10)) skriv(`10 = ${iPengar(10)}`, r.ix + r.iw, y, { align: 'r', color: ink2 }), bild(GR.ikon('gem'), r.ix + r.iw - textW(`10 = ${iPengar(10)}`) - 14, y - 2);
    y += 14;
    for (const k of ordning) {
      const p = KOP[k], ag = ager(k), h = radH(k);
      const lyft = !ag && (d.markera === k || p.basta);
      rect(r.ix - 2, y, r.iw + 4, h, PAL.kontur);
      rect(r.ix - 1, y + 1, r.iw + 2, h - 2, lyft ? PAL.gul0 : PAL.vit);
      rect(r.ix - 1, y + 1, 3, h - 2, lyft ? PAL.gul2 : PAL.tra2);
      bild(kopIkon(k), r.ix + 4, y + 4);
      skriv(T(p.namn), r.ix + 20, y + 4, { color: ink });
      let lapp = null;
      if (p.basta) lapp = T(['Best value', 'Bäst värde']);
      if (lapp && !ag) { const lw = textW(lapp) + 6, lx = r.ix + r.iw - lw; rect(lx, y + 3, lw, 10, PAL.rod2); skriv(lapp, lx + lw / 2, y + 4, { align: 'c', color: PAL.vit }); }
      if (CHIPS[k]) { let cx = r.ix + 20, cy = y + 16; for (const [ik, s2] of CHIPS[k]()) { const cw = GR.ikon(ik).width + textW(s2) + 7; if (cx > r.ix + 20 && cx + cw > r.ix + r.iw - 68) { cx = r.ix + 20; cy += 17; } cx += chip(cx, cy, ik, s2) + 3; } }
      else stycke(kopText(k), r.ix + 20, y + 16, textB, { color: ink2 });
      knapp('kop_' + k, r.ix + r.iw - 66, y + h - knappH() - 4, 66, knappH(), ag ? T(['Owned', 'Köpt']) : pris$(k), () => H.kop && H.kop(k, d.fran || 'butik'), { farg: ag ? 'gra' : 'gron', av: ag, ljud: null });
      y += h + 4;
    }
    knapp('aterstall', r.ix, y + 2, r.iw, knappH(), T(['Restore purchases', 'Återställ köp']), () => H.aterstall && H.aterstall(), { farg: 'papp' });
    stycke(fot, r.ix, y + 8 + knappH(), r.iw, { color: PAL.gr4, align: 'c' });
    rullaKlar(rr);
  },

  // dagens gåva: sju biljetter i rad
  gava(d, t) {
    const gtext = T(['A new gift waits every day you open the park. One missed day a week is forgiven.', 'En ny gåva väntar varje dag du öppnar parken. En missad dag i veckan förlåts.']);
    const r = ark(226, 16 + 104 + 16 + wrap(gtext, 200).length * LINE + 8 + knappH() + 10, T(['Daily gift', 'Dagens gåva']));
    const idag = S.gava.i % 7, kan = gavaKlar(), rw = Math.floor((r.iw - 6) / 4), rh = 48;
    for (let i = 0; i < GAVOR.length; i++) {
      const gv = GAVOR[i], rad2 = i >= 4, gx = r.ix + (i % 4) * (rw + 2) + (rad2 ? rw >> 1 : 0), gy = r.iy + (rad2 ? rh + 4 : 0);
      const denna = i === idag, tagen = i < idag;
      rect(gx, gy, rw, rh, PAL.kontur);
      rect(gx + 1, gy + 1, rw - 2, rh - 2, denna && kan ? PAL.gul0 : tagen ? PAL.gr2 : PAL.vit);
      rect(gx + 1, gy + 1, rw - 2, 10, tagen ? PAL.sten1 : PAL.rod2);
      skriv(T(['Day {0}', 'Dag {0}'], i + 1), gx + rw / 2, gy + 3, { align: 'c', color: PAL.vit });
      const ik = GR.ikon(gv.stor ? 'gava' : 'mynt');
      bild(ik, gx + ((rw - ik.width) >> 1), gy + 14);
      skriv(tal(gavaMynt(gv)), gx + rw / 2, gy + 28, { align: 'c', color: ink });
      if (gv.gem) skriv(`+${gv.gem}`, gx + rw / 2 + 4, gy + 38, { align: 'c', color: PAL.bla4 }), bild(GR.ikon('gem'), gx + rw / 2 - 14, gy + 35);
      if (tagen) bild(GR.ikon('bock'), gx + rw - 13, gy + 12);
      if (denna && kan && Math.floor(t * 3) % 2) { rect(gx, gy, rw, 2, PAL.ora2); rect(gx, gy + rh - 2, rw, 2, PAL.ora2); rect(gx, gy, 2, rh, PAL.ora2); rect(gx + rw - 2, gy, 2, rh, PAL.ora2); }
    }
    const sv = svitNu();
    let y = r.iy + 2 * (rh + 4) + 4;
    skriv(T(['Streak: {0} days · +{1}% coins', 'Svit: {0} dagar · +{1} % mynt'], sv, Math.min(100, Math.max(0, sv - 1) * 10)), r.ix, y, { color: ink });
    y += 12;
    stycke(gtext, r.ix, y, r.iw, { color: ink2 });
    const ta = () => { if (!kan) return; stang(); if (H.gava) H.gava(); };
    knapp('ta_gava', r.ix, nerY(r), r.iw, knappH(), kan ? T(['Take it', 'Ta den']) : T(['Come back tomorrow', 'Kom tillbaka i morgon']), ta, { farg: kan ? 'ora' : 'gra', av: !kan, ljud: null });
  },

  // kassan: biljetterna medan spelaren var borta
  bort(d) {
    const res = d.res, h = Math.floor(res.sek / 3600), m = Math.floor(res.sek / 60) % 60;
    const forst = T(['You were away for {0} h {1} min. The till kept selling tickets.', 'Du var borta i {0} h {1} min. Kassan sålde biljetter hela tiden.'], h, m);
    const kedja = '';
    const visaGuld = res.summa > 0 && !ager('guldkassa') && S.erbj.guldDag !== new Date().toDateString() && S.guide.klar;
    if (d.guld == null) { d.guld = visaGuld; if (visaGuld) { S.erbj.guldDag = new Date().toDateString(); if (H.mat) H.mat('kassa_guld_visad'); } }
    // välkomstgåvan och dagens gåva ligger i samma ark, som egna rader
    const rader = [d.valk && [T(['Welcome back', 'Välkommen tillbaka']), d.valk], d.gava && [T(['Daily gift', 'Dagens gåva']), d.gava]].filter(Boolean);
    const textH = wrap(forst, 196).length * LINE + (kedja ? wrap(kedja, 196).length * LINE + 4 : 0) + rader.length * 15 + (rader.length ? 4 : 0);
    const kh = knappH(), gH = d.guld ? kh + 14 : 0;
    const r = ark(212, 100 + plus() + textH + gH, rader.length ? T(['While you were away', 'Medan du var borta']) : res.full ? T(['The till is full!', 'Kassan är full!']) : T(['The till', 'Kassan']), { stang: false });
    let y = r.iy + 2;
    y += stycke(forst, r.ix, y, r.iw, { color: ink, align: 'c' }) + 4;
    if (res.summa) y += storSumma(res.summa, y);
    if (rader.length) y += 4;
    for (const [namn, v] of rader) {
      skriv(namn, r.ix, y, { color: ink });
      let x = r.ix + r.iw; const hoger = (ik, s2, f2) => { x -= textW(s2); skriv(s2, x, y, { color: f2 }); x -= 14; bild(GR.ikon(ik), x, y - 2); x -= 6; };
      if (v.gem) hoger('gem', '+' + v.gem, PAL.bla4);
      hoger('mynt', '+' + tal(v.mynt), PAL.ora3);
      y += 15;
    }
    if (kedja) stycke(kedja, r.ix, y, r.iw, { color: PAL.filt3, align: 'c' });
    const by = nerY(r) - gH;
    knapp('bort_ok', r.ix + 26, by, r.iw - 52, kh, T(['Collect', 'Ta emot']), stang, { farg: 'gul' });
    if (d.guld) {
      const s = T(['With the Golden Till: +{0}', 'Med Guldkassan: +{0}'], tal(res.summa * 2));
      const kw = 58, sy = by + kh + 14, rad = wrap(s, r.iw - kw - 6);
      rad.forEach((t2, i) => skriv(t2, r.ix, sy + (kh >> 1) - rad.length * 5 + i * 10, { color: PAL.ora3 }));
      knapp('bort_guld', r.ix + r.iw - kw, sy, kw, kh, pris$('guldkassa'), () => { if (H.mat) H.mat('kassa_guld_tryck'); stang(); if (H.kop) H.kop('guldkassa', 'kassa'); }, { farg: 'gron', ljud: null });
    }
  },

  // en ny stjärna i parkbetyget
  stjarna(d, t) {
    const r = ark(214, 134 + plus() + wrap(d.text, 194).length * LINE, T(['A new star!', 'En ny stjärna!']), { stang: false });
    if (d.t0 == null) d.t0 = t;
    const a = t - d.t0, inne = Math.min(1, Math.max(0, (a - 0.35) / 0.55)), rakna = Math.min(1, Math.max(0, (a - 0.9) / 0.9));
    let y = r.iy + 2;
    const sx0 = Math.round(V.W / 2 - 32), px = sx0 + (d.n - 1) * 13 + 6, py = y + 6;
    stjarnRad(sx0, y, inne >= 1 ? d.n : d.n - 1);
    if (inne >= 1 && !d.plingat) { d.plingat = true; H.stjarnLjud && H.stjarnLjud(); }
    y += 18;
    y += stycke(d.text, r.ix, y, r.iw, { color: ink, align: 'c' }) + 4;
    y += storSumma(Math.round(d.mynt * rakna), y);
    storSumma(Math.round(d.gem * rakna), y, 'gem');
    okKnapp('stj_ok', r, T(['Wonderful!', 'Underbart!']), () => { stang(); if (d.sedan) d.sedan(); });
    if (inne > 0 && inne < 1) {   // den nya stjärnan faller in, stor först
      const st = GR.ikon('stjarna'), k = inne < 0.45 ? 4 : inne < 0.72 ? 3 : inne < 0.9 ? 2 : 1, e = inne * inne;
      const cx = V.W / 2 + (px - V.W / 2) * e, cy = r.y - 70 + (py - r.y + 70) * e;
      g.imageSmoothingEnabled = false; g.drawImage(st, Math.round(cx - st.width * k / 2), Math.round(cy - st.height * k / 2), st.width * k, st.height * k);
    } else if (inne >= 1 && a < 1.5) {   // smällen när den landar
      const u = (a - 0.9) / 0.6;
      for (let i = 0; i < 12; i++) { const v = i / 12 * 6.283, q = 7 + u * 22; rect(Math.round(px + Math.cos(v) * q), Math.round(py + Math.sin(v) * q), u < 0.5 ? 3 : 2, u < 0.5 ? 3 : 2, i % 2 ? PAL.gul2 : PAL.ora1); }
    }
    // konfettin faller framför allt
    if (inne >= 1 && a < 5) {
      const F = [PAL.rod1, PAL.gul1, PAL.bla1, PAL.filt1, PAL.ora1], u = a - 0.9;
      for (let i = 0; i < 46; i++) {
        const fall = u * (120 + (i * 37) % 70) - (i * 29) % 70, x = Math.round(((i * 97) % V.W) + Math.sin(u * 3 + i) * 7), snurr = Math.floor(u * 7 + i) % 4;
        if (fall > 0 && fall < V.H) rect(x, Math.round(fall), snurr === 1 ? 1 : 4, snurr === 3 ? 1 : 3, F[i % 5]);
      }
    }
  },

  // kompisarna och koden
  vanner(d) {
    const lista = (H.vanLista && H.vanLista()) || [], kh = knappH(), rh = kh + 5, plats = V.H - V.top - V.bot - 30;
    const fast = 16 + 40 + kh + 2 * kh + 18, lh = lista.length ? Math.min(lista.length * rh, Math.max(rh * 1.6, Math.min(rh * 4.5, plats - fast - 6))) : 50;
    const r = ark(230, fast + lh + 4, T(['Friends', 'Vänner']));
    const kod = String((H.minKod && H.minKod()) || '······');
    skriv(T(['Your friend code', 'Din vänkod']), V.W / 2, r.iy, { align: 'c', color: ink2 });
    rect(r.ix + 30, r.iy + 9, r.iw - 60, 19, PAL.gul1); rect(r.ix + 30, r.iy + 9, r.iw - 60, 1, PAL.gul0);
    skriv(kod.replace(/(\d{3})(\d{3})/, '$1 $2'), V.W / 2, r.iy + 12, { align: 'c', color: PAL.kontur, scale: 2 });
    const halv = (r.iw >> 1) - 2;
    knapp('bjud', r.ix, r.iy + 33, halv, kh, T(['Invite', 'Bjud in']), () => H.bjudIn && H.bjudIn(), { farg: 'gron', ikon: GR.ikon('dela') });
    knapp('laggtill', r.ix + halv + 4, r.iy + 33, halv, kh, T(['Add code', 'Lägg till']), () => ovanpa('kod', { s: '' }), { farg: 'papp' });
    const y0 = r.iy + 38 + kh;
    if (!lista.length) stycke(T(['No friends yet. Share your code, visit each other\'s parks and see who gives the most rides this week.', 'Inga vänner än. Dela din kod, besök varandras parker och se vem som ger flest turer den här veckan.']), r.ix, y0 + 2, r.iw, { color: ink2, align: 'c' });
    else {
      const u = rulla(r.ix, y0, r.iw, lh, lista.length * rh); let y = y0 + u.dy;
      for (const v of lista) {
        bricka(r.ix - 2, y, r.iw + 4, rh - 2, false, v.inne ? PAL.filt2 : PAL.gr3);
        const w = 62; skriv(kort(v.namn, r.iw - w - 12), r.ix + 6, y + 5, { color: ink });
        skriv('★'.repeat(Math.max(0, Math.min(5, (v.rang || 1) - 1))) || '·', r.ix + 6, y + 16, { color: PAL.ora2 });
        if (v.park) knapp('besok_' + v.kod, r.ix + r.iw - w, y + 1, w, kh, T(['Visit', 'Besök']), () => H.besokVan && H.besokVan(v), { farg: 'gron' });
        y += rh;
      }
      rullaKlar(u);
    }
    const nollstall = () => { if (d.bek) { d.bek = false; if (H.nollstall) H.nollstall(); } else d.bek = true; };
    knapp('topp_v', r.ix, nerY(r, 2), halv, kh, T(['Top list', 'Topplista']), () => ovanpa('topp'), { farg: 'gul', ikon: GR.ikon('topp') });
    knapp('nollstall', r.ix + halv + 4, nerY(r, 2), halv, kh, d.bek ? T(['Tap again', 'Tryck igen']) : T(['New code', 'Ny kod']), nollstall, { farg: d.bek ? 'ora' : 'papp' });
    knapp('fler_v', r.ix, nerY(r), r.iw, kh, T(['More games from 8bitcat', 'Fler spel från 8bitcat']), () => ovanpa('fler'), { farg: 'bla', ikon: GR.ikon('fler') });
  },
  kod(d) {
    const r = ark(196, 246 + 4 * (knappH() - 22) - 88, T(['Friend code', 'Vänkod']));
    const s = d.s || '', fylld = s.length === 6;
    rect(r.ix, r.iy, r.iw, 22, PAL.plo3); rect(r.ix + 1, r.iy + 1, r.iw - 2, 20, PAL.filt4);
    skriv((s + '------'.slice(s.length)).replace(/(.{3})(.{3})/, '$1 $2'), V.W / 2, r.iy + 4, { align: 'c', color: PAL.filt0, scale: 2 });
    const tw = Math.floor((r.iw - 8) / 3);
    const tangent = (tk) => {
      if (tk === '<') d.s = s.slice(0, -1);
      else if (tk === 'OK') { if (fylld) { if (H.laggTill) H.laggTill(s); stang(); } }
      else if (!fylld) d.s = s + tk;
    };
    '123456789<0'.split('').concat('OK').forEach((tk, i) => {
      const farg = tk === 'OK' ? (fylld ? 'gron' : 'gra') : tk === '<' ? 'gul' : 'papp';
      knapp('tk' + tk, r.ix + (i % 3) * (tw + 4), r.iy + 28 + Math.floor(i / 3) * (knappH() + 4), tw, knappH(), tk, () => tangent(tk), { farg });
    });
  },
  topp() {
    const antalT = (((H.topp && H.topp()) || {}).topp || []).length;
    const r = ark(230, antalT ? 90 + Math.min(10, antalT) * 18 : 130, T(['Weekly top list', 'Veckans topplista']));
    const lista = H.topp && H.topp();
    let y = r.iy;
    y += stycke(T(['Most rides and treats given this week.', 'Flest turer och godsaker den här veckan.']), r.ix + 4, y, r.iw - 8, { color: ink2, align: 'c' }) + 6;
    if (!lista) { skriv(T(['Loading…', 'Hämtar …']), V.W / 2, y + 10, { align: 'c', color: PAL.gr4 }); return; }
    const rader = (lista.topp || []).slice(0, 10);
    for (const e of rader) {
      bricka(r.ix - 2, y, r.iw + 4, 17, e.jag, e.plats <= 3 ? PAL.gul2 : PAL.tra2);
      skriv(e.plats + '.', r.ix + 4, y + 5, { color: ink2 });
      skriv(e.namn, r.ix + 20, y + 5, { color: ink });
      skriv(T(['{0} rides', '{0} turer'], tal(e.lager)), r.ix + r.iw - 2, y + 5, { align: 'r', color: PAL.filt3 });
      y += 18;
    }
    if (!rader.length) y += stycke(T(['Nobody is on the list this week yet. Open the gates and be first!', 'Ingen står på listan den här veckan än. Öppna grindarna och bli först!']), r.ix, y, r.iw, { color: ink2, align: 'c' });
    if (lista.min) skriv(T(['You: place {0} of {1}', 'Du: plats {0} av {1}'], lista.min.plats, lista.antal), V.W / 2, y + 4, { align: 'c', color: PAL.ora3 });
    if (lista.cachad) skriv(T(['(offline)', '(utan nät)']), V.W / 2, r.y + r.h - 22, { align: 'c', color: PAL.gr4 });
  },

  // menyn: inställningarna och länkarna
  install() {
    const kh = knappH(), info = T(['Roller Coaster Builder collects anonymous statistics (no name, no tracking) to make the game better.', 'Roller Coaster Builder samlar anonym statistik (inget namn, ingen spårning) för att göra spelet bättre.']);
    const r = ark(226, 54 + 8 * kh + 28 + wrap(info, 206).length * LINE, T(['Menu', 'Meny']));
    let y = r.iy;
    const foto = H.kanFoto && H.kanFoto(), hw = foto ? (r.iw >> 1) - 2 : r.iw;
    knapp('in_fortsatt', r.ix, y, hw, kh, T(['Continue', 'Fortsätt']), stang, { farg: 'gron' });
    if (foto) knapp('in_foto', r.ix + hw + 4, y, hw, kh, T(['Photo', 'Fotoläge']), () => H.foto(), { farg: 'gul', ikon: GR.ikon('kamera') });
    y += kh + 5;
    const reglage = [
      ['m', T(['Music', 'Musik']), S.ljud.musik > 0, () => H.vaxlaMusik && H.vaxlaMusik()],
      ['l', T(['Sound', 'Ljud']), S.ljud.ljud > 0, () => H.vaxlaLjud && H.vaxlaLjud()],
      ['n', T(['Notifications', 'Notiser']), !!(H.notisPa && H.notisPa()), () => H.vaxlaNotis && H.vaxlaNotis()],
    ];
    for (const [id, namn, pa, f] of reglage) {
      const my = (kh >> 1) - 1;
      bricka(r.ix - 2, y, r.iw + 4, kh, false, pa ? PAL.filt2 : PAL.sten2);
      skriv(namn, r.ix + 6, y + my - 4, { color: ink });
      const sx = r.ix + r.iw - 26, ry = y + my - 9;
      rect(sx, ry + 3, 24, 11, PAL.kontur); rect(sx + 1, ry + 4, 22, 9, pa ? PAL.filt2 : PAL.sten2);
      rect(pa ? sx + 12 : sx + 1, ry + 4, 11, 9, PAL.vit); rect(pa ? sx + 12 : sx + 1, ry + 12, 11, 1, PAL.gr3);
      skriv(pa ? T(['ON', 'PÅ']) : T(['OFF', 'AV']), sx - 5, y + my - 4, { align: 'r', color: pa ? PAL.filt3 : ink2 });
      zon('in_' + id, r.ix - 2, y, r.iw + 4, kh, f, { nyp: 1 });
      y += kh + 2;
    }
    y += 3;
    const halv = (r.iw >> 1) - 2;
    const par = [
      [['s', kort(T(['Language: {0}', 'Språk: {0}'], sprakNamn()), halv - 6), () => ovanpa('sprak')], ['g', T(['How to play', 'Så spelar man']), () => { stang(); if (H.guide) H.guide(); }]],
      [['a', T(['Restore', 'Återställ köp']), () => H.aterstall && H.aterstall()], ['b', T(['Rate the game', 'Betygsätt']), () => H.betyg && H.betyg()]],
      [['i', T(['Privacy', 'Integritet']), () => H.lank && H.lank('privacy')], ['h', T(['Support', 'Hjälp']), () => H.lank && H.lank('support')]],
      [['k', T(['Friends', 'Vänner']), () => ovanpa('vanner')], ['f', T(['More games', 'Fler spel']), () => ovanpa('fler')]],
    ];
    for (const rad of par) {
      rad.forEach(([id, s, f], i) => knapp(id === 'k' ? 'in_kompisar' : 'in_' + id, r.ix + i * (halv + 4), y, halv, kh, s, f, { farg: id === 'f' ? 'bla' : 'papp' }));
      y += kh + 3;
    }
    y += 2;
    stycke(info, r.ix, y, r.iw, { color: PAL.gr4, align: 'c' });
    skriv((H.versionsrad && H.versionsrad()) || '', V.W / 2, r.y + r.h - 18, { align: 'c', color: PAL.gr4 });
  },
  sprak() {
    const r = ark(226, 28 + Math.ceil(SPRAKLISTA.length / 2) * (knappH() + 3), T(['Language', 'Språk']));
    const halv = (r.iw >> 1) - 2;
    SPRAKLISTA.forEach(([k, namn], i) => {
      const valt = k === SPRAK;
      knapp('sp_' + k, r.ix + (i & 1) * (halv + 4), r.iy + (i >> 1) * (knappH() + 3), halv, knappH(), (valt ? '✓ ' : '') + namn, () => bytSprak(k), { farg: valt ? 'bla' : 'papp' });
    });
  },
  fler() {
    const r = ark(230, 304, T(['More games', 'Fler spel']));
    const appar = (H.flerLista && H.flerLista()) || [];
    if (!appar.length) { skriv(T(['Loading…', 'Hämtar …']), V.W / 2, r.iy + 10, { align: 'c', color: PAL.gr4 }); return; }
    const rr = rulla(r.ix - 2, r.iy, r.iw + 4, r.h - 28, appar.length * (knappH() + 3));
    appar.forEach((a, i) => {
      const rh = knappH(), y = r.iy + rr.dy + i * (rh + 3), my = (rh - 24) >> 1;
      bricka(r.ix - 2, y, r.iw + 4, rh);
      if (a.bild && a.bild.complete && a.bild.naturalWidth) g.drawImage(a.bild, r.ix + 2, y + my + 2, 20, 20); else rect(r.ix + 2, y + my + 2, 20, 20, PAL.gr3);
      skriv(a.namn.length > 27 ? a.namn.slice(0, 26) + '…' : a.namn, r.ix + 28, y + my + 8, { color: ink });
      zon('fler_' + i, r.ix - 2, y, r.iw + 4, rh, () => H.oppnaApp && H.oppnaApp(a));
    });
    rullaKlar(rr);
  },
  erbjudande(d) {
    const p = KOP[d.k];
    const hh = 16 + (d.k === 'drake' ? 32 : 19) + 12 + (d.skal ? wrap(d.skal, 200).length * LINE + 3 : 0) + wrap(T(p.text), 200).length * LINE + 8 + 2 * knappH() + 14;
    const r = ark(220, hh, T(['Special offer', 'Erbjudande']));
    const mi = d.k === 'drake' ? motivIkon('drakbergbana') : null;
    if (mi) { rect(r.ix + r.iw / 2 - 15, r.iy - 4, 30, 30, PAL.gul0); bild(mi, V.W / 2 - 12, r.iy - 1); }
    else { rect(r.ix + r.iw / 2 - 11, r.iy - 2, 22, 18, PAL.gul0); bild(kopIkon(d.k), V.W / 2 - 6, r.iy); }
    let y = r.iy + (d.k === 'drake' ? 32 : 19);
    skriv(T(p.namn), V.W / 2, y, { align: 'c', color: ink }); y += 12;
    if (d.skal) y += stycke(d.skal, r.ix, y, r.iw, { color: PAL.ora3, align: 'c' }) + 3;
    stycke(T(p.text), r.ix, y, r.iw, { color: ink2, align: 'c' });
    knapp('erbj_kop', r.ix, nerY(r, 2), r.iw, knappH(), pris$(d.k), () => H.kop && H.kop(d.k, d.plats || 'erbjudande'), { farg: 'gron', ljud: null });
    knapp('erbj_nej', r.ix, nerY(r), r.iw, knappH(), T(['Not now', 'Inte nu']), stang, { farg: 'papp' });
  },
  notis() {
    const r = ark(218, 74 + 2 * knappH(), T(['Notifications?', 'Notiser?']), { stang: false });
    stycke(T(['Want a note when the till is full or a ride breaks down? Friends can also cheer you on.', 'Vill du få veta när kassan är full eller ett åk går sönder? Vänner kan också heja på dig.']), r.ix, r.iy + 2, r.iw, { color: ink2, align: 'c' });
    knapp('notis_ja', r.ix, nerY(r, 2), r.iw, knappH(), T(['Yes please', 'Ja tack']), () => { stang(); if (H.notisJa) H.notisJa(); }, { farg: 'gron' });
    knapp('notis_nej', r.ix, nerY(r), r.iw, knappH(), T(['Not now', 'Inte nu']), () => { stang(); if (H.notisNej) H.notisNej(); }, { farg: 'papp' });
  },
  // fyrverkeriet: dubbel inkomst i en timme, var sjätte timme
  fyr() {
    const kvar = fyrKvar(), om = fyrOm(), kan = om <= 0 && kvar <= 0, gem = !kan && kvar <= 0;
    const r = ark(214, gem ? 62 + 2 * knappH() : 100 + knappH(), T(['Fireworks', 'Fyrverkeri']));
    let y = r.iy + 2;
    const s = kvar > 0 ? T(['The sky is full of fireworks! Double income for {0} more.', 'Himlen är full av fyrverkerier! Dubbel inkomst i {0} till.'], timmar(kvar))
      : kan ? T(['Light the evening fireworks: double income for one hour, also when you close the app.', 'Tänd kvällens fyrverkeri: dubbel inkomst i en timme, även när du stänger appen.'])
        : T(['The next fireworks are ready in {0}.', 'Nästa fyrverkeri är redo om {0}.'], timmar(om));
    y += stycke(s, r.ix, y, r.iw, { color: ink, align: 'c' });
    if (boostKvar() > 0) stycke(T(['Grand Opening bonus: ×2 for {0}.', 'Invigningsbonus: ×2 i {0}.'], timmar(boostKvar())), r.ix, y + 4, r.iw, { color: PAL.filt3, align: 'c' });
    if (gem) knapp('fyr_gem', r.ix, nerY(r, 2), r.iw, knappH(), T(['Light them now: {0}', 'Tänd nu: {0}'], FYR_GEM) + iKr(FYR_GEM), () => { stang(); if (H.tandFyrGem) H.tandFyrGem(); }, { farg: S.gem >= FYR_GEM ? 'bla' : 'gra', ikon: GR.ikon('gem'), ljud: null, tryckAv: true });
    knapp('fyr_tand', r.ix, nerY(r), r.iw, knappH(), kan ? T(['Light them!', 'Tänd det!']) : 'OK', () => { stang(); if (kan && H.tandFyr) H.tandFyr(); }, { farg: kan ? 'ora' : 'papp', ikon: kan ? GR.ikon('fyr') : null, ljud: null });
  },
  beloning(d, t) {
    const ik = d.bild || GR.ikon(d.ikon || 'mynt'), txt = d.text || '';
    const r = ark(206, 80 + plus() + ik.height + wrap(txt, 190).length * LINE, d.titel || T(['Reward!', 'Belöning!']), { stang: false });
    konfetti(r, t);
    bild(ik, V.W / 2 - (ik.width >> 1), r.iy + 2);
    stycke(txt, r.ix, r.iy + ik.height + 8, r.iw, { color: ink, align: 'c' });
    okKnapp('ok_bel', r, d.knapp || T(['Nice!', 'Toppen!']), () => { stang(); if (d.sedan) d.sedan(); });
  },
  info(d) {
    const txt = d.text || '';
    const r = ark(206, 70 + plus() + wrap(txt, 190).length * LINE, d.titel || '', { stang: false });
    stycke(txt, r.ix, r.iy + 2, r.iw, { color: ink, align: 'c' });
    okKnapp('ok_info', r, d.knapp || 'OK', () => { stang(); if (d.sedan) d.sedan(); });
  },
};
