// Roller Coaster Builder: Idle – parken medan appen är öppen: besökarna (behov, val, köer, turer, skräp, ballonger),
// attraktionernas turer och slitage, städarna, mekanikerna, maskotarna och dygnet. Allt i bildpunkter (en ruta = 16).
import { VIP_SEK, VIP_LOCK, VADER, SAS, TEMA_GLAD, TEMA_DRAG, PARAD, KOSTYMER, TYPER, TRIVS_GRANS, VILL_PER_AK, PRIS_TAL, PRIS_LUST, PRIS_MINNE, JONGLOR_RUTOR, KATALOG, GAST_MAX, GAST_BAS, GAST_PER_DRAG, FART, KO_MAX, BEHOV, SKRAP_GLAD, MORKT_GLAD, BALLONG_FLYG, GLAD_GRANS,
  SLITAGE, LAGA_SEK, LAGA_SJALV_SEK, LAGA_AUTO_SEK, SJALV_VANTA, DYGN_SEK, PERS_RADIE } from './data.js';
import { scenDef, S, spara, klar, iBruk, defO, ryktF, pris, prisF, turSek, kap, myntFaktor, dagRakna, ager, idag } from './lager.js';
import { W, H, arVag, objekt, harKo, koLinje, utgang, faltTill, faltEntre, avst, nastaSteg, vandra, atkomstRutor, ljusPa, finPa, varldVersion, hittaObj, iKarta, tema } from './varld.js';
import { himmel } from './natt.js';

const RUTA = 16;
export const P = { gaster: [], att: new Map(), skrap: [], korgar: new Map(), personal: [], flyg: [], tid: 0, nasta: 1, inkomst: [], glada: 0, paus: false, natt: 0, ton: 0xffffff, parad: null, paradGatt: false, vader: { typ: 'sol', kvar: 160, s: 0 } };
let Hn = {};
// utseendet avgör sorten (barn, gråhårig eller vuxen): vyn talar om det när bilderna är laddade
let sort = () => 'vuxen';
export const satSort = (f) => { sort = f; for (const g of P.gaster) g.typ = typFor(g.fro); };
function typFor(fro) {
  const s = sort(fro), r = ((fro >>> 8) % 100) / 100;
  return s === 'barn' ? 'barn' : s === 'gra' ? 'pensionar' : r < 0.46 ? 'tonaring' : r < 0.86 ? 'familj' : 'pensionar';
}
export const smak = (typ, d) => (TYPER[typ] || TYPER.familj).smak(d);
// det besökarna klagade på i dag, per orsak (statistiken)
function klaga(id) { dagRakna('turer', 0); const k = S.dag.klag || (S.dag.klag = {}); k[id] = (k[id] || 0) + 1; }
export const simHandelser = (h) => { Hn = h; };
const slump = (a, b) => a + Math.random() * (b - a);
const mitt = (t) => t * RUTA + 8;
let nr = 0;

// attraktionens läge (kö, åkare, tur, slitage, trasig)
export function attLage(o) {
  let a = P.att.get(o.n);
  if (!a) { a = { ko: [], aker: [], fas: 'vant', t: 0, vant: 0, slit: Math.random() * 0.2, trasig: !!o.tras, laga: 0, mek: null, kunder: 0, sitter: [], fasT: 0 }; P.att.set(o.n, a); }
  return a;
}
// Rostparken: åken är trasiga från början och lagar inte sig själva
function lagadTras(o) { if (!o.tras) return; delete o.tras; if (S.scen) S.scen.lagade++; spara(); }
const stadat = (n) => { if (S.scen) S.scen.stadat += n; };
// skräpet på vägarna när man kommer dit
export function stokigt(n, typer) {
  const r = []; for (let y = 0; y < H - 4; y++) for (let x = 0; x < W; x++) if (arVag(x, y)) r.push([x, y]);
  for (let i = 0; i < n && r.length; i++) { const [tx, ty] = r[(i * 7 + 3) % r.length]; P.skrap.push({ x: Math.round(mitt(tx) + slump(-5, 5)), y: Math.round(mitt(ty) + slump(-4, 5)), tx, ty, typ: typer[i % typer.length] }); }
}
// vad åket eller ståndet har tjänat i dag (sparas på objektet och börjar om varje dag)
function tjanat(o, summa) { const d = idag(); if (!o.tj || o.tj.d !== d) o.tj = { d, m: 0 }; o.tj.m += summa; }
export const tjanatIdag = (o) => (o && o.tj && o.tj.d === idag() ? o.tj.m : 0);
// åket har flyttats: besökarna i kön och på åket går vidare, slitaget och lagningen följer med
export function flyttad(o) {
  const a = P.att.get(o.n); if (!a) return;
  for (const g of [...a.ko, ...a.aker, ...a.sitter]) { g.dold = false; g.sitter = false; g.fas = 'val'; g.mal = null; }
  a.ko = []; a.aker = []; a.sitter = []; a.fas = 'vant'; a.t = 0; a.vant = 0;
}
// kö-vägen som linje: punkter, sträckan fram till varje punkt och hur många som får plats (en per KO_AVST bildpunkter)
const KO_AVST = 4.5, koC = new Map();
export function koInfo(o) {
  let c = koC.get(o.n);
  if (c && c.v === varldVersion() && c.len === o.ko.length) return c;
  const pts = koLinje(o), d = [0];
  for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const iKo = o.ko.length ? d[o.ko.length] : 0;   // fram till köns sista ruta (vägrutan räknas inte)
  c = { v: varldVersion(), len: o.ko.length, pts, d, tot: d[d.length - 1] || 0, plats: o.ko.length ? Math.floor(iKo / KO_AVST) + 1 : 0 };
  koC.set(o.n, c);
  return c;
}
function punktPa(c, s) {
  const { pts, d } = c;
  if (!pts.length) return [0, 0, 1];
  if (s <= 0) return [pts[0][0], pts[0][1], 1];
  for (let i = 1; i < pts.length; i++) if (s <= d[i]) {
    const f = (s - d[i - 1]) / (d[i] - d[i - 1] || 1), a = pts[i - 1], b = pts[i];
    const dx = a[0] - b[0], dy = a[1] - b[1];   // blicken: mot attraktionen
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1];
  }
  const l = pts[pts.length - 1]; return [l[0], l[1], 1];
}
export const koMax = (o) => (harKo(o.id) ? koInfo(o).plats : KO_MAX);
const anvandbar = (o, nu) => KATALOG[o.id] && KATALOG[o.id].kat !== 'dekor' && KATALOG[o.id].kat !== 'fast' && iBruk(o, nu);

// ---------- besökarna ----------
export function nyGast(o = {}) {
  const port = faltEntre();
  void port;
  const g = { id: ++nr, x: mitt(15) + slump(-4, 4), y: H * RUTA + 10, tx: 15, ty: H, fro: (Math.random() * 1e9) | 0, dir: 1, gar: true, t: Math.random() * 9,
    ox: Math.round(slump(-4, 4)), oy: Math.round(slump(-3, 3)), jx: slump(-2, 2), jy: slump(-1.6, 1.6), takt: slump(0.88, 1.12),   // jx, jy = eget spår inom filen
    hunger: slump(0, 40), torst: slump(0, 40), wc: slump(0, 30), trott: slump(0, 20), glad: slump(55, 70),
    akt: 4 + ((Math.random() * 5) | 0), item: null, itemT: 0, ballong: 0, gron: 0, bubbla: null, mal: null, fas: 'in', steg: [15, H - 1], senast: 0, vanta: 0, pigg: 0, ...o };
  g.typ = typFor(g.fro); g.tal = slump(...PRIS_TAL);
  P.gaster.push(g);
  return g;
}
// kändisen: en besökare som går runt en stund, lockar fler hit och gör dem omkring glada
export function bjudVip() { const g = nyGast({ vip: VIP_SEK, akt: 99, glad: 95 }); P.vip = g; return g; }
function vipSteg(dt) {
  const v = P.vip; if (!v) return;
  v.vip -= dt; v.glad = Math.max(60, v.glad); v.akt = Math.max(v.akt, 9);
  if (v.vip <= 0 || v.borta || !P.gaster.includes(v)) { v.akt = 0; P.vip = null; return; }
  for (const g of P.gaster) if (g !== v && Math.abs(g.x - v.x) < 72 && Math.abs(g.y - v.y) < 72) { g.glad = Math.min(100, g.glad + dt * 1.2); if (!g.bubbla && Math.random() < dt * 0.12) bubbla(g, 'hjarta', 1.6); }
}
function bubbla(g, ik, sek = 2.2) { g.bubbla = { ik, t: sek }; }

// välj vart besökaren ska: toalett, mat, dryck, bänk, eller något roligt. Ingen väg dit = något annat.
function valj(g, nu) {
  g.mal = null;
  if (g.akt <= 0 || g.glad < 15) return hem(g);
  const har = (o) => { const f = faltTill(o); return avst(f, g.tx, g.ty); };
  const kandidater = (filter) => objekt().filter((o) => anvandbar(o, nu) && filter(KATALOG[o.id], o) && !attLage(o).trasig && attLage(o).ko.length < koMax(o))
    .map((o) => ({ o, d: har(o) })).filter((x) => x.d >= 0 && !forDyrt(g, x.o));
  const narmast = (lista) => lista.sort((a, b) => a.d - b.d)[0];
  if (g.wc > 70) {
    const t = narmast(kandidater((d) => d.ger === 'wc'));
    if (t) return ga(g, t.o);
    if (g.wc > 95) { g.glad -= 20; bubbla(g, 'wc', 3); klaga('wc'); Hn.ingenWc?.(g); return hem(g); }
    bubbla(g, 'wc', 2);
  }
  if (g.torst > 65) { const t = narmast(kandidater((d) => d.ger === 'dricka')); if (t) return ga(g, t.o); bubbla(g, 'torst', 2); }
  if (g.hunger > 65) { const t = narmast(kandidater((d) => d.ger === 'mat')); if (t) return ga(g, t.o); bubbla(g, 'hunger', 2); }
  if (g.trott > 70) {
    const b = narmast(objekt().filter((o) => KATALOG[o.id]?.sitt && attLage(o).sitter.length < 2).map((o) => ({ o, d: har(o) })).filter((x) => x.d >= 0));
    if (b) return ga(g, b.o);
  }
  const lista = kandidater((d, o) => (d.kat === 'ak' || d.kat === 'spel' || d.ger === 'ballong' || (d.ger === 'souvenir' && g.item !== 'souvenir') || (d.ger === 'paraply' && !g.paraply && regnar()) || (d.ger === 'mat' && g.hunger > 35) || (d.ger === 'dricka' && g.torst > 35)) && o.n !== g.senast);
  if (!lista.length) { g.vanta = slump(1, 3); g.akt -= 0.5; return null; }
  if (Math.random() < 0.08) { const v = onskar(g); if (v) bubbla(g, v, 2.4); }
  const vikt = lista.map((x) => (defO(x.o).drag || 0.3) * smak(g.typ, defO(x.o)) * vaderF(KATALOG[x.o.id]) * (tema(x.o)?.klar ? TEMA_DRAG : 1) * (prisF(x.o) < 1 ? 1 + (1 - prisF(x.o)) * PRIS_LUST : 1) * (1 + 0.1 * x.o.niva) / (1 + attLage(x.o).ko.length * 0.4) / (1 + x.d * 0.04));
  let r = Math.random() * vikt.reduce((a, v) => a + v, 0);
  for (let k = 0; k < lista.length; k++) { r -= vikt[k]; if (r <= 0) return ga(g, lista[k].o); }
  return ga(g, lista[0].o);
}
// går besökaren med på priset? Annars tänker hen «För dyrt!» och väljer något annat
function forDyrt(g, o) {
  if (prisF(o) <= (g.tal || 2)) return false;
  if (g.dyrt !== o.n) { g.dyrt = o.n; g.dyrtT = 12; if (!g.klagat) { g.klagat = true; klaga('dyrt'); } if (Math.random() < 0.4) bubbla(g, 'dyrt', 2.2); }
  return true;
}
// räcker det med åk som passar besökartypen? Annars önskar sig besökaren ett till
let villT = -9, villC = {};
export function onskemal() {
  if (P.tid - villT < 1 && P.tid >= villT) return villC;
  villT = P.tid; villC = {};
  const nu = Date.now(), ak = objekt().filter((o) => KATALOG[o.id]?.kat === 'ak' && iBruk(o, nu));
  for (const vill of ['lugnt', 'fart']) {
    const v = P.gaster.filter((g) => (TYPER[g.typ] || TYPER.familj).vill === vill), n = ak.filter((o) => (vill === 'fart' ? defO(o).intens >= 0.5 : defO(o).intens <= 0.3)).length;
    if (v.length > 2 && v.length > n * VILL_PER_AK) villC[vill] = v.length - n * VILL_PER_AK;
  }
  const spel = objekt().filter((o) => KATALOG[o.id]?.kat === 'spel' && klar(o, nu)).length, b = P.gaster.filter((g) => g.typ === 'barn').length;
  if (b > 3 && b > spel * VILL_PER_AK) villC.spel = b - spel * VILL_PER_AK;
  return villC;
}
export const onskar = (g) => { const v = onskemal(), t = (TYPER[g.typ] || TYPER.familj).vill; return v[t] ? t : g.typ === 'barn' && v.spel ? 'spel' : null; };
function ga(g, o) { g.mal = o; g.fas = 'gar'; g.f = faltTill(o); g.fv = varldVersion(); return o; }
function hem(g) { g.mal = null; g.fas = 'hem'; g.f = faltEntre(); g.fv = varldVersion(); bubbla(g, g.glad >= GLAD_GRANS ? 'glad' : g.glad < 30 ? 'arg' : 'trott', 2); }

// gå mot rutan g.steg (rutans mitt + besökarens fil)
function gaSteg(g, dt, fart = FART) {
  if (g.jx != null) {   // besökarna håller till höger, var och en i sitt spår, och viker ut för personalen
    const sx = Math.sign(g.steg[0] - g.tx), sy = Math.sign(g.steg[1] - g.ty), fil = 3.6 + (P.personal.some((p) => Math.abs(p.x - g.x) < 8 && Math.abs(p.y - g.y) < 9) ? 2 : 0);
    if (sx) { g.oy = sx * fil + g.jy; g.ox = g.jx; } else if (sy) { g.ox = -sy * fil + g.jx; g.oy = g.jy; }
    fart *= g.takt;
  }
  const mx = mitt(g.steg[0]) + g.ox, my = mitt(g.steg[1]) + g.oy;
  const dx = mx - g.x, dy = my - g.y, d = Math.hypot(dx, dy), v = fart * dt;
  g.gar = d > 0.5;
  if (Math.abs(dx) > Math.abs(dy)) g.dir = dx > 0 ? 3 : 2; else if (Math.abs(dy) > 0.3) g.dir = dy > 0 ? 0 : 1;
  if (d <= v) { g.x = mx; g.y = my; g.tx = g.steg[0]; g.ty = g.steg[1]; return true; }
  g.x += dx / d * v; g.y += dy / d * v;
  return false;
}
// köplatsen k runt åtkomstrutan
const KO_PLATS = [[0, 0], [-5, 2], [5, 2], [-5, -3], [5, -3], [0, 5], [-2, -5], [2, 5], [-6, 6], [6, 6], [0, -6]];

function uppdateraGast(g, dt, nu, skrapRutor) {
  g.t += dt;
  if (g.bubbla && (g.bubbla.t -= dt) <= 0) g.bubbla = null;
  if (g.gron > 0) g.gron = Math.max(0, g.gron - dt * 0.12);
  if (g.pigg > 0) g.pigg -= dt;
  if (g.dyrtT > 0) g.dyrtT -= dt;
  if (g.fas === 'aker' || g.fas === 'anvander') return;
  if (g.fas === 'kliver') {   // ut från åket, en i taget, från kanten fram till vägen
    if ((g.utT -= dt) > 0) return;
    if (g.dold) { g.dold = false; if (g.utB) g.bubbla = g.utB; g.utB = null; }
    if (gaSteg(g, dt, FART * 0.8)) { g.fas = 'val'; g.vanta = slump(0, 0.4); }
    return;
  }
  // paraden går förbi: stå kvar, titta och bli glad
  if (P.parad && paradNara(g, dt)) return;
  // behoven växer
  g.hunger += dt * BEHOV.hunger; g.torst += dt * BEHOV.torst * (P.natt < 0.1 && P.vader.s < 0.1 && SAS.nu !== 'vinter' ? VADER.sol : 1); g.wc += dt * BEHOV.wc; g.trott += dt * BEHOV.trott;
  if (g.fas === 'sitter') { g.trott = Math.max(0, g.trott - dt * 20); g.glad = Math.min(100, g.glad + dt * 1.5); g.sittT -= dt; if (g.sittT <= 0) { const a = attLage(g.mal); a.sitter = a.sitter.filter((x) => x !== g); g.sitter = false; g.fas = 'val'; g.senast = g.mal.n; g.mal = null; } return; }
  // skräp nära, mörka vägar och vackra saker
  if (iKarta(g.tx, g.ty)) {
    const smuts = skrapRutor.get(g.ty * W + g.tx) || 0;
    if (smuts) { g.glad -= dt * SKRAP_GLAD * Math.min(3, smuts); if (Math.random() < dt * 0.15) bubbla(g, 'ledsen', 1.6); }
    if (P.natt > 0.5) { if (!ljusPa(g.tx, g.ty)) { g.glad -= dt * MORKT_GLAD; if (Math.random() < dt * 0.05) bubbla(g, 'ledsen', 1.6); } else g.glad += dt * 0.25; }
    const fin = finPa(g.tx, g.ty); if (fin) g.glad += dt * Math.min(8, fin) * 0.05;
  }
  if (regnar() && !g.paraply && g.fas !== 'sitter') { g.glad -= dt * VADER.blot; if (Math.random() < dt * 0.04) bubbla(g, 'regn', 2); if (g.fas === 'ko' && g.mal && !KATALOG[g.mal.id].tak) g.koT += dt; }
  if (g.hunger > 90 || g.torst > 90) g.glad -= dt * 0.8;
  g.glad = Math.max(0, Math.min(100, g.glad));
  // det man har i handen: äts upp, och sedan hamnar papperet i en korg eller på marken
  if (g.item && g.item !== 'ballong' && g.item !== 'nalle' && g.item !== 'souvenir') {
    g.itemT -= dt;
    if (g.item === 'glass' && !g.tappat && Math.random() < dt * 0.02) { g.tappat = true; slangSkrap(g, 'glass', true); }
    else if (g.itemT <= 0) slangSkrap(g, g.item === 'glass' ? 'strut' : g.item === 'dricka' ? 'burk' : g.item === 'popcorn' ? 'strut' : 'papper');
  }
  if (g.item === 'ballong' && Math.random() < dt * BALLONG_FLYG) { P.flyg.push({ x: g.x + 3, y: g.y - 26, t: 0, farg: g.ballong }); g.item = null; g.glad -= 5; bubbla(g, 'ledsen', 2); }
  if ((g.item === 'nalle' || g.item === 'souvenir') && (g.itemT -= dt) < -40) g.item = null;
  // rörelsen
  if (g.fas === 'in') { if (gaSteg(g, dt)) { g.fas = 'val'; } return; }
  if (g.fas === 'val') { if (g.vanta > 0) { g.vanta -= dt; vandraLite(g, dt); return; } valj(g, nu); return; }
  if (g.fas === 'hem' || g.fas === 'gar') {
    if (g.fv !== varldVersion()) { g.f = g.fas === 'hem' ? faltEntre() : g.mal && hittaObj(g.mal.n) ? faltTill(g.mal) : null; g.fv = varldVersion(); if (!g.f) { g.fas = 'val'; return; } }
    if (!gaSteg(g, dt)) return;
    // framme vid rutan: nästa steg eller framme vid målet
    const d = avst(g.f, g.tx, g.ty);
    if (d < 0) { // vägen försvann: vandra och välj om
      if (g.fas === 'hem' && g.ty >= H - 1) { g.borta = true; return; }
      g.fas = 'val'; g.vanta = 0.5; return;
    }
    if (d === 0) {
      if (g.fas === 'hem') { g.steg = [g.tx, H + 1]; g.fas = 'ut'; return; }
      return framme(g, nu);
    }
    g.steg = nastaSteg(g.f, g.tx, g.ty) || g.steg;
    return;
  }
  if (g.fas === 'ut') { if (gaSteg(g, dt)) g.borta = true; return; }
  if (g.fas === 'koUt') { // lämnar kön baklänges, ut till vägen
    const c = koInfo(g.mal);
    g.koD = Math.min(c.tot, g.koD + FART * 0.8 * dt);
    const [x, y] = punktPa(c, g.koD); g.x = x + g.ox * 0.3; g.y = y; g.gar = true; g.dir = 0;
    if (g.koD >= c.tot - 0.1 || !c.pts.length) { g.fas = 'val'; g.mal = null; g.x = mitt(g.tx) + g.ox; g.y = mitt(g.ty) + g.oy; g.steg = [g.tx, g.ty]; }
    return;
  }
  if (g.fas === 'ko' && g.mal && harKo(g.mal.id)) {
    const o = g.mal, a = attLage(o), k = a.ko.indexOf(g);
    if (k < 0 || !hittaObj(o.n)) { g.fas = 'val'; g.x = mitt(g.tx) + g.ox; g.y = mitt(g.ty) + g.oy; return; }
    const c = koInfo(o);
    if (!o.ko.length) { a.ko.splice(k, 1); g.fas = 'val'; g.mal = null; g.x = mitt(g.tx) + g.ox; g.y = mitt(g.ty) + g.oy; return; }
    g.koD = Math.min(g.koD, c.tot);
    const mal = k * KO_AVST, fore = g.koD;
    if (g.koD > mal) g.koD = Math.max(mal, g.koD - FART * 0.6 * dt);
    const [x, y, dir] = punktPa(c, g.koD);
    g.x = x + (k % 2 ? 1 : -1) * 0.5; g.y = y; g.gar = g.koD < fore - 0.01; g.dir = dir;
    const rolig = roligt(g); g.koT += rolig ? dt * 0.25 : dt;
    if (rolig) g.glad = Math.min(100, g.glad + dt * rolig); else if (g.koT > 45) g.glad -= dt * 1.2;
    if (g.glad < 10 || a.trasig || k >= c.plats + 2) { a.ko.splice(k, 1); bubbla(g, a.trasig ? 'arg' : 'trott', 2.5); g.senast = o.n; g.fas = 'koUt'; klaga(a.trasig ? 'trasigt' : 'ko'); Hn.gick?.(g); }
    return;
  }
  if (g.fas === 'ko') {
    const a = attLage(g.mal), k = a.ko.indexOf(g);
    if (k < 0 || !hittaObj(g.mal.n)) { g.fas = 'val'; return; }
    const p = KO_PLATS[Math.min(k, KO_PLATS.length - 1)], dx = mitt(g.ktx) + p[0] - g.x, dy = mitt(g.kty) + p[1] - g.y, d = Math.hypot(dx, dy);
    if (d > 0.6) { const v = Math.min(d, FART * 0.6 * dt); g.x += dx / d * v; g.y += dy / d * v; g.gar = true; } else g.gar = false;
    g.dir = 1;
    const rolig = roligt(g); g.koT += rolig ? dt * 0.25 : dt;
    if (rolig) g.glad = Math.min(100, g.glad + dt * rolig); else if (g.koT > 35) g.glad -= dt * 1.5;
    if (g.glad < 10 || a.trasig) { a.ko.splice(k, 1); bubbla(g, a.trasig ? 'arg' : 'trott', 2.5); g.senast = g.mal.n; g.fas = 'val'; g.mal = null; klaga(a.trasig ? 'trasigt' : 'ko'); Hn.gick?.(g); }
  }
}
// står en jonglör som uppträder nära kön? Ger glädjen per sekund, annars 0
function roligt(g) {
  for (const p of P.personal) if (p.typ === 'jonglor' && p.handling === 'jonglerar') { const r = JONGLOR_RUTOR(sk(p, 0)) * RUTA; if (Math.abs(p.x - g.x) < r && Math.abs(p.y - g.y) < r) return 0.2 + 0.12 * sk(p, 1); }
  return 0;
}
function vandraLite(g, dt) {
  if (!g.steg || (Math.abs(g.x - mitt(g.steg[0]) - g.ox) < 0.6 && Math.abs(g.y - mitt(g.steg[1]) - g.oy) < 0.6)) {
    const s = vandra(g.tx, g.ty, g.fran); g.fran = [g.tx, g.ty];
    if (s) g.steg = s;
  }
  if (g.steg) gaSteg(g, dt, FART * 0.7);
}
function framme(g, nu) {
  const o = g.mal;
  if (!o || !hittaObj(o.n) || !klar(o, nu)) { g.fas = 'val'; return; }
  const d = KATALOG[o.id], a = attLage(o);
  if (d.sitt) {
    if (a.sitter.length >= 2) { g.fas = 'val'; g.senast = o.n; return; }
    a.sitter.push(g); g.fas = 'sitter'; g.sitter = true; g.sittT = slump(5, 9);
    g.sx = o.x * RUTA + 4 + a.sitter.length * 4; g.sy = o.y * RUTA + 12; g.dir = 0;
    return;
  }
  if (a.trasig || a.ko.length >= koMax(o)) { g.senast = o.n; g.fas = 'val'; bubbla(g, a.trasig ? 'arg' : 'trott', 1.8); return; }
  a.ko.push(g); g.fas = 'ko'; g.koT = 0; g.ktx = g.tx; g.kty = g.ty;
  if (harKo(o.id)) g.koD = koInfo(o).tot;
}
// skräpet: i en korg inom 3 rutor om det finns plats, annars på marken
function slangSkrap(g, typ, tappat = false) {
  if (!tappat) g.item = null;
  else { g.item = null; g.glad -= 6; bubbla(g, 'ledsen', 2); }
  if (!tappat) {
    let bast = null, bd = 99;
    for (const o of objekt()) {
      if (!KATALOG[o.id]?.korg) continue;
      const d = Math.hypot(o.x - g.tx, o.y - g.ty), f = P.korgar.get(o.n) || 0;
      if (d <= 3 && f < 8 && d < bd) { bd = d; bast = o; }
    }
    if (bast) { P.korgar.set(bast.n, (P.korgar.get(bast.n) || 0) + 1); return; }
  }
  if (P.skrap.length >= 80 || !arVag(g.tx, g.ty)) return;
  P.skrap.push({ x: Math.round(g.x + slump(-3, 3)), y: Math.round(g.y + slump(0, 3)), tx: g.tx, ty: g.ty, typ });
  Hn.skrap?.(g);
}

// ---------- attraktionerna ----------
function uppdateraAtt(o, dt, nu) {
  const d = defO(o), a = attLage(o);
  a.fasT += dt;
  if (a.trasig) {
    if (a.laga > 0) { a.laga -= dt; if (a.laga <= 0) { a.trasig = false; lagadTras(o); a.slit = 0; a.ute = 0; const sj = !a.auto; a.auto = false; Hn.lagad?.(o, sj); } return; }
    // ingen lagar det: efter en minut lagar åket sig självt, långsamt
    a.ute = (a.ute || 0) + dt;
    if (a.ute > SJALV_VANTA && !a.mek && !o.tras) { a.laga = LAGA_AUTO_SEK; a.auto = true; }
    return;
  }
  if (a.fas === 'kor') {
    a.t -= dt;
    if (a.t <= 0) turKlar(o, a, d);
    return;
  }
  const framme = harKo(o.id) ? a.ko.filter((g, k) => k < kap(o) && Math.abs(g.koD - k * KO_AVST) < 1) : a.ko.filter((g, k) => k < kap(o) && Math.hypot(g.x - mitt(g.ktx) - KO_PLATS[Math.min(k, 10)][0], g.y - mitt(g.kty) - KO_PLATS[Math.min(k, 10)][1]) < 2);
  if (!framme.length) { a.vant = 0; return; }
  a.vant += dt;
  if (d.kat !== 'ak' || framme.length >= kap(o) || a.vant > 3 || a.ko.length > framme.length) {
    const n = d.kat === 'ak' ? Math.min(kap(o), framme.length) : 1;
    a.aker = framme.slice(0, n);
    a.ko = a.ko.filter((g) => !a.aker.includes(g));
    for (const g of a.aker) { g.fas = d.kat === 'ak' ? 'aker' : 'anvander'; g.dold = d.kat === 'ak'; g.gar = false; g.dir = 1; }
    a.fas = 'kor'; a.t = turSek(o); a.vant = 0; a.varv = 0;
    const summa = Math.round(pris(o) * myntFaktor() * ryktF() * a.aker.length);
    if (summa > 0) { P.inkomst[P.inkomst.length - 1][1] += summa / myntFaktor(); Hn.betalt?.(o, summa); tjanat(o, summa); }
    dagRakna('turer', a.aker.length); S.turer += a.aker.length;
  }
}
function turKlar(o, a, d) {
  const gladF = (ager('drake') ? 1.25 : 1) * (1 + 0.05 * P.personal.filter((p) => p.typ === 'maskot').length);
  let nrUt = 0;
  for (const g of a.aker) {
    g.dold = false;
    // rätt sorts åk gör gladare, och ett fyndpris likaså
    const sm = d.kat === 'ak' ? (smak(g.typ, d) >= TRIVS_GRANS ? 1.12 : smak(g.typ, d) <= 0.5 ? 0.8 : 1) : 1, pf = prisF(o);
    g.glad = Math.max(0, Math.min(100, g.glad + (d.glad || 0) * gladF * sm * (tema(o)?.klar ? TEMA_GLAD : 1) * slump(0.8, 1.1) + (pf < 1 ? (1 - pf) * 10 : (1 - pf) * 16)));
    if (pf > 1) g.tal -= (pf - 1) * PRIS_MINNE;   // plånboken krymper: nästa dyra åk lockar mindre
    g.akt -= 1; g.senast = o.n; g.fas = 'val'; g.vanta = slump(0.2, 1); g.mal = null;
    if (pf < 1 && Math.random() < 0.3) bubbla(g, 'fynd', 1.8);
    if (d.intens > 0.3) { const yr = d.illa ?? d.intens; g.gron = Math.max(g.gron, yr); if (Math.random() < yr * 0.6) bubbla(g, 'yr', 2); }
    else if (d.kat === 'ak' && Math.random() < 0.5) bubbla(g, 'glad', 1.6);
    if (d.ger === 'wc') g.wc = 0;
    if (d.ger === 'mat') { g.hunger = 0; g.item = d.item; g.itemT = slump(6, 10); g.tappat = false; }
    if (d.ger === 'dricka') { g.torst = 0; g.item = d.item || 'dricka'; g.itemT = slump(5, 8); }
    if (d.pigg) g.trott = Math.max(0, g.trott - 50);
    if (d.ger === 'paraply') { g.paraply = true; bubbla(g, 'hjarta', 2); }
    if (d.ger === 'souvenir') { g.item = 'souvenir'; g.itemT = 0; bubbla(g, 'hjarta', 2); }
    if (d.ger === 'ballong') { g.item = 'ballong'; g.ballong = (Math.random() * 6) | 0; S.ballonger++; dagRakna('ballong', 1); }
    if (d.ger === 'pris') { if (Math.random() < 0.4) { g.item = 'nalle'; g.itemT = 0; bubbla(g, 'hjarta', 2); } else bubbla(g, Math.random() < 0.5 ? 'glad' : 'pengar', 1.6); }
    // ut på vägen igen vid åtkomstrutan
    if (d.kat === 'ak') {
      const u = harKo(o.id) ? utgang(o) : null;
      if (u) { g.tx = u[0]; g.ty = u[1]; }
      g.steg = [g.tx, g.ty]; g.fran = null;
      // startar vid åkets kant närmast utgången
      g.x = Math.max(o.x * RUTA + 6, Math.min((o.x + d.fot[0]) * RUTA - 6, mitt(g.tx) + g.ox)); g.y = Math.max(o.y * RUTA + 8, Math.min((o.y + d.fot[1]) * RUTA - 1, mitt(g.ty)));
      g.fas = 'kliver'; g.dold = true; g.utT = 0.15 + nrUt++ * 0.32; g.utB = g.bubbla; g.bubbla = null;
    }
  }
  if (d.kat === 'ak' && a.aker.length) Hn.skrik?.(o, a.aker.length);
  a.aker = []; a.fas = 'vant';
  if (d.kat === 'ak') {
    a.slit += SLITAGE * (1 + d.intens);
    if (S.guide.klar && Math.random() < Math.pow(Math.min(1.2, a.slit), 3) * 0.35) { a.trasig = true; a.mek = null; a.ute = 0; Hn.trasig?.(o); }
  }
}

// ---------- personalen ----------
// bredden-först längs vägarna från (x, y) till närmaste ruta där mal(x, y) är sann. Ger vägen dit (lista med rutor).
function sokVag(x, y, mal, max = 600) {
  if (!arVag(x, y)) return null;
  const fr = new Int32Array(W * H).fill(-2), q = [y * W + x];
  fr[y * W + x] = -1;
  for (let a = 0; a < q.length && a < max; a++) {
    const i = q[a], cx = i % W, cy = (i / W) | 0;
    if (mal(cx, cy)) { const vag = []; let j = i; while (j >= 0) { vag.push([j % W, (j / W) | 0]); j = fr[j]; } return vag.reverse().slice(1); }
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
      const nx = cx + dx, ny = cy + dy, ni = ny * W + nx;
      if (arVag(nx, ny) && fr[ni] === -2) { fr[ni] = i; q.push(ni); }
    }
  }
  return null;
}
function synkaPersonal() {
  const vill = S.personal;
  for (const p of vill) {
    const q = P.personal.find((x) => x.nr === p.nr);
    if (!q) {
      const [hx, hy] = p.hem && arVag(p.hem[0], p.hem[1]) ? p.hem : [15, H - 1];
      P.personal.push({ ...p, x: mitt(hx), y: mitt(hy), tx: hx, ty: hy, steg: [hx, hy], vag: [], t: Math.random() * 9, dir: 0, gar: false, jobb: null, handling: null, hT: 0, ox: 0, oy: 0, giv: 0 });
    } else { q.hem = p.hem; q.s = p.s; q.namn = p.namn; }
  }
  P.personal = P.personal.filter((q) => vill.some((p) => p.nr === q.nr));
}
// flytta en anställd: hen står där man släppte hen och jobbar runt den platsen
export function flyttaPersonal(nr, x, y) {
  synkaPersonal();
  const p = P.personal.find((q) => q.nr === nr); if (!p) return;
  if (p.jobb) { const a = attLage(p.jobb); if (a.mek === p.nr) a.mek = null; p.jobb = null; }
  p.hem = [x, y]; p.x = mitt(x); p.y = mitt(y); p.tx = x; p.ty = y; p.steg = [x, y]; p.vag = []; p.handling = null; p.hT = 0; p.fran = null; p.dir = 0; p.hopp = 0.5;
}
const sk = (p, k) => (p.s ? p.s[k] : 3);
// inom arbetsområdet? (utan plats = hela parken)
const iOmr = (p, x, y, r = PERS_RADIE) => !p.hem || Math.hypot(x - p.hem[0], y - p.hem[1]) <= r;
function uppdateraPersonal(p, dt, nu, skrapRutor) {
  p.t += dt;
  if (p.hopp > 0) p.hopp -= dt;
  if (p.parad) return;
  const fart = FART * (0.7 + 0.12 * sk(p, 0));   // städare och mekaniker: första färdigheten är farten
  if (p.hT > 0) {
    if (p.tar && p.hT < 0.4) { const m = p.tar; p.tar = null; if (!m.dold && !m.borta) { m.item = 'ballong'; m.ballong = p.ballong; m.glad = Math.min(100, m.glad + 10); bubbla(m, 'hjarta', 1.8); } }
    p.hT -= dt; p.gar = false; if (p.hT <= 0) avslutaHandling(p); return; }
  // gå längs den planerade vägen
  if (p.vag.length || p.slut) {
    if (gaSteg(p, dt, p.typ === 'maskot' ? FART * 0.9 : fart * (p.typ === 'mekaniker' ? 1.25 : 1.05))) { if (p.vag.length) { p.steg = p.vag.shift(); p.slut = true; } else { p.slut = false; framPersonal(p, nu, skrapRutor); } }
    return;
  }
  // nytt jobb
  if (p.typ === 'stadare') {
    const v = sokVag(p.tx, p.ty, (x, y) => iOmr(p, x, y) && (skrapRutor.has(y * W + x) || objekt().some((o) => KATALOG[o.id]?.korg && (P.korgar.get(o.n) || 0) >= 5 && atkomstRutor(o).some(([ax, ay]) => ax === x && ay === y))));
    if (v) { p.slut = v.length > 0; p.vag = v; p.steg = v.shift() || [p.tx, p.ty]; if (!p.slut) framPersonal(p, nu, skrapRutor); return; }
  } else if (p.typ === 'mekaniker') {
    const trasiga = objekt().filter((o) => P.att.get(o.n)?.trasig && !(P.att.get(o.n).mek && P.att.get(o.n).mek !== p.nr) && P.att.get(o.n).laga <= 0);
    const slitna = objekt().filter((o) => KATALOG[o.id]?.kat === 'ak' && (P.att.get(o.n)?.slit || 0) > 0.55 && !P.att.get(o.n)?.trasig && !P.att.get(o.n)?.mek);
    for (const lista of [trasiga, slitna]) {
      const mal = new Map();
      for (const o of lista) for (const [x, y] of atkomstRutor(o)) if (iOmr(p, x, y, PERS_RADIE + 3)) mal.set(y * W + x, o);
      if (!mal.size) continue;
      const v = sokVag(p.tx, p.ty, (x, y) => mal.has(y * W + x));
      if (v) { const sl = v.length ? v[v.length - 1] : [p.tx, p.ty]; p.jobb = mal.get(sl[1] * W + sl[0]); attLage(p.jobb).mek = p.nr; p.slut = v.length > 0; p.vag = v; p.steg = v.shift() || [p.tx, p.ty]; if (!p.slut) framPersonal(p, nu, skrapRutor); return; }
    }
  } else if (p.typ === 'maskot') {
    p.giv -= dt;
    if (p.giv <= 0) {
      p.giv = slump(1.5, 3);
      const nara = P.gaster.filter((g) => !g.dold && Math.hypot(g.x - p.x, g.y - p.y) < 26);
      for (const g of nara) { g.glad = Math.min(100, g.glad + 1.5 + sk(p, 0)); }   // charm
      const mottagare = nara.find((g) => g.item !== 'ballong' && g.fas !== 'ko' && g.fas !== 'sitter');
      if (mottagare && Math.random() < 0.25 + 0.1 * sk(p, 1)) {   // givmild
        p.tar = mottagare; p.ballong = (Math.random() * 6) | 0; mottagare.vanta = Math.max(mottagare.vanta || 0, 0.6);
        p.handling = 'ger'; p.hT = 0.9; p.dir = mottagare.x < p.x ? 2 : 3; S.ballonger++; dagRakna('ballong', 1); Hn.ballong?.(p, mottagare);
        return;
      }
      if (nara.length && Math.random() < 0.4) { p.handling = 'vinkar'; p.hT = 1.2; p.dir = 0; return; }
    }
  }
  else if (p.typ === 'jonglor') {
    const r = JONGLOR_RUTOR(sk(p, 0)) * RUTA, vantar = (x, y) => P.gaster.some((g) => g.fas === 'ko' && Math.abs(g.x - x) < r && Math.abs(g.y - y) < r);
    if (vantar(p.x, p.y)) { p.handling = 'jonglerar'; p.hT = slump(4, 7); p.dir = 0; return; }
    const v = sokVag(p.tx, p.ty, (x, y) => iOmr(p, x, y) && vantar(mitt(x), mitt(y)));
    if (v && v.length) { p.vag = v; p.steg = v.shift(); p.slut = true; return; }
  }
  // inget att göra: vandra längs vägarna, och gå tillbaka till sin plats om man kommit för långt bort
  if (p.hem && !iOmr(p, p.tx, p.ty) && arVag(p.hem[0], p.hem[1])) {
    const v = sokVag(p.tx, p.ty, (x, y) => x === p.hem[0] && y === p.hem[1]);
    if (v && v.length) { p.vag = v; p.steg = v.shift(); return; }
  }
  if (Math.abs(p.x - mitt(p.steg[0])) < 0.6 && Math.abs(p.y - mitt(p.steg[1])) < 0.6) {
    let s = vandra(p.tx, p.ty, p.fran);
    if (s && !iOmr(p, s[0], s[1])) s = p.fran && arVag(p.fran[0], p.fran[1]) ? p.fran : s;
    p.fran = [p.tx, p.ty]; if (s) p.steg = s;
  }
  gaSteg(p, dt, FART * 0.6);
}
function framPersonal(p, nu, skrapRutor) {
  if (p.typ === 'stadare') {
    const i = p.ty * W + p.tx;
    if (skrapRutor.has(i)) { p.handling = 'sopar'; p.hT = 2 - 0.3 * sk(p, 1); return; }   // noggrann sopar fortare
    const korg = objekt().find((o) => KATALOG[o.id]?.korg && atkomstRutor(o).some(([x, y]) => x === p.tx && y === p.ty) && (P.korgar.get(o.n) || 0) >= 5);
    if (korg) { p.handling = 'tommer'; p.hT = 1.5; p.korg = korg.n; }
  } else if (p.typ === 'mekaniker' && p.jobb) {
    p.handling = 'lagar'; p.hT = (attLage(p.jobb).trasig ? LAGA_SEK : 2) * (1.6 - 0.2 * sk(p, 1));   // skicklig lagar fortare
    p.dir = 1;
  }
}
function avslutaHandling(p) {
  if (p.handling === 'sopar') { const n0 = P.skrap.length; P.skrap = P.skrap.filter((k) => !(k.tx === p.tx && k.ty === p.ty)); stadat(n0 - P.skrap.length); Hn.sopat?.(p, n0 - P.skrap.length); }
  if (p.handling === 'tommer' && p.korg) { P.korgar.set(p.korg, 0); p.korg = null; }
  if (p.handling === 'lagar' && p.jobb) {
    const a = attLage(p.jobb);
    if (a.trasig) { a.trasig = false; lagadTras(p.jobb); a.laga = 0; a.ute = 0; Hn.lagad?.(p.jobb, false); }
    a.slit = 0; a.mek = null; p.jobb = null;
  }
  p.handling = null;
}

// ---------- vädret ----------
// Sol, och ibland en regnskur (på vintern ett snöfall som bara är vackert). s = hur mycket det regnar just nu, 0–1.
export const regnar = () => P.vader.s > 0.35 && SAS.nu !== 'vinter';
export function borjaRegna(sek = slump(...VADER.regn)) { P.vader.typ = 'regn'; P.vader.kvar = sek; if (SAS.nu !== 'vinter') Hn.regn?.(true); }
function uppdateraVader(dt) {
  const v = P.vader; v.kvar -= dt;
  if (v.kvar <= 0) {
    if (v.typ === 'regn') { v.typ = 'sol'; v.kvar = slump(...VADER.torrt); Hn.regn?.(false); }
    else if (S.guide.klar && S.stj >= VADER.stj && !S.scen) borjaRegna(); else v.kvar = 60;
  }
  const mal = v.typ === 'regn' ? 1 : 0; v.s += Math.max(-dt / 5, Math.min(dt / 5, mal - v.s));
}
// hur lockande något är i vädret just nu
const vaderF = (d) => (!regnar() ? 1 : d.ger === 'paraply' ? VADER.paraply : d.kat === 'ak' ? (d.tak ? VADER.inne : VADER.ute) : VADER.bod);

// ---------- paraden ----------
// En gång per dygn, i skymningen: Pip går först med fanan, sedan maskotarna, från entrén längs vägarna till den plats som
// ligger längst bort. Besökarna längs vägen stannar, tittar och blir gladare.
export function startaParad() {
  const mask = P.personal.filter((p) => p.typ === 'maskot'); if (!mask.length || P.parad) return false;
  const f = faltEntre(); let bast = null, bd = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = arVag(x, y) ? avst(f, x, y) : -1; if (d > bd && d <= PARAD.langst) { bd = d; bast = [x, y]; } }
  if (bd < 6) return false;
  const vag = [bast]; let [x, y] = bast;
  for (let k = 0; k < 90 && avst(f, x, y) > 0; k++) { const s = nastaSteg(f, x, y); if (!s) break; [x, y] = s; vag.push(s); }
  vag.reverse(); vag.unshift([15, H + 1], [15, H]);
  const pts = vag.map(([a, c]) => [mitt(a), mitt(c)]), d = [0];
  for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const led = [{ typ: 'pip', fro: 0 }, ...mask.map((p) => ({ typ: 'maskot', kostym: p.kostym, fro: p.fro ?? p.nr, nr: p.nr }))];
  for (let i = 0; led.length < PARAD.minst; i++) led.push({ typ: 'maskot', kostym: KOSTYMER[(i + mask.length) % KOSTYMER.length].id, fro: i * 7 + 3 });
  for (const p of mask) { p.parad = true; if (p.tar) p.tar = null; p.handling = null; p.hT = 0; }
  P.parad = { pts, d, tot: d[d.length - 1], s: 0, led, t: 0, slut: bast, nr: (P.paradNr = (P.paradNr || 0) + 1), pos: [] };
  Hn.parad?.(true);
  return true;
}
function uppdateraParad(dt) {
  const q = P.parad; if (!q) return;
  q.t += dt; q.s += PARAD.fart * dt;
  q.pos = q.led.map((l, i) => {
    const s = q.s - i * PARAD.avst; if (s < 0 || s > q.tot) return null;
    let k = 1; while (k < q.d.length - 1 && q.d[k] < s) k++;
    const a = q.pts[k - 1], c = q.pts[k], u = (s - q.d[k - 1]) / (q.d[k] - q.d[k - 1] || 1), dx = c[0] - a[0], dy = c[1] - a[1];
    return { ...l, i, x: a[0] + dx * u, y: a[1] + dy * u, dir: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1, t: q.t + i * 0.13 };
  });
  if (q.s - (q.led.length - 1) * PARAD.avst < q.tot) return;
  // framme: maskotarna går tillbaka till sina platser
  for (const p of P.personal) if (p.parad) { p.parad = false; [p.tx, p.ty] = q.slut; p.x = mitt(p.tx); p.y = mitt(p.ty); p.steg = [p.tx, p.ty]; p.vag = []; p.slut = false; p.fran = null; p.handling = 'vinkar'; p.hT = 1.5; p.dir = 0; }
  P.parad = null; Hn.parad?.(false);
}
function paradNara(g, dt) {
  const q = P.parad; let bast = null, bd = PARAD.nara;
  for (const p of q.pos) if (p) { const d = Math.hypot(p.x - g.x, p.y - g.y); if (d < bd) { bd = d; bast = p; } }
  if (!bast) return false;
  if (g.paradNr !== q.nr) { g.paradNr = q.nr; g.glad = Math.min(100, g.glad + PARAD.glad); q.glada = (q.glada || 0) + 1; if (g.id % 2) bubbla(g, 'hjarta', 2); }
  if (g.fas !== 'gar' && g.fas !== 'val' && g.fas !== 'hem') return false;
  // ett steg åt sidan om man står i vägen, sedan stilla med blicken mot tåget
  const dx = bast.x - g.x, dy = bast.y - g.y;
  if (bd < 9) { const v = 14 * dt; if (Math.abs(dy) < Math.abs(dx) || bast.dir > 1) g.y += (g.y >= bast.y ? 1 : -1) * v; else g.x += (g.x >= bast.x ? 1 : -1) * v; }
  g.gar = false; g.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy > 0 ? 0 : 1;
  return true;
}
// parken är såld: allt som rörde sig i den gamla försvinner
export function nollstall() {
  Object.assign(P, { gaster: [], skrap: [], personal: [], flyg: [], inkomst: [], glada: 0, nasta: 0.5, parad: null, paradGatt: false });
  P.att.clear(); P.korgar.clear(); koC.clear();
}

// ---------- en bildruta ----------
export function uppdatera(dt) {
  const nu = Date.now();
  P.tid += dt;
  S.dygn = ((S.dygn || 0) + dt / DYGN_SEK) % 1;
  if (S.scen) { if (!S.scen.klar) S.scen.d += dt / DYGN_SEK; if (scenDef().natt) S.dygn = 0.8; }
  const h = himmel(S.dygn); P.natt = h.natt; P.ton = h.ton;
  uppdateraVader(dt); if (P.vader.s > 0 && window.ARK) P.ton = window.ARK.mix(h.ton, 0x8e98b8, (SAS.nu === 'vinter' ? 0.2 : 0.55) * P.vader.s);
  if (S.dygn < 0.5) P.paradGatt = false;
  else if (!P.paradGatt && S.dygn > PARAD.start && S.dygn < PARAD.slut && S.guide.klar) { P.paradGatt = true; startaParad(); }
  uppdateraParad(dt);
  const sek = Math.floor(P.tid);
  if (!P.inkomst.length || P.inkomst[P.inkomst.length - 1][0] !== sek) {
    P.inkomst.push([sek, 0]); if (P.inkomst.length > 61) P.inkomst.shift();
    const v = P.inkomst.slice(0, -1); if (v.length > 20) S.takt = v.reduce((a, x) => a + x[1], 0) / v.length;
  }
  // attraktioner som rivits: släpp kön
  for (const [n, a] of P.att) if (!hittaObj(n)) { for (const g of [...a.ko, ...a.aker, ...a.sitter]) { g.dold = false; g.sitter = false; g.fas = 'val'; g.mal = null; } P.att.delete(n); }
  // nya besökare genom entrén
  const drag = objekt().reduce((s, o) => s + (anvandbar(o, nu) ? (defO(o).drag || 0) * (1 + 0.06 * (o.niva - 1)) / Math.max(0.7, prisF(o)) : 0), 0);
  if (!P.paus && arVag(15, H - 1)) {
    P.nasta -= dt;
    if (P.nasta <= 0) {
      const takt = (GAST_BAS + GAST_PER_DRAG * drag) * (0.8 + 0.1 * S.stj);
      P.nasta = (1 / takt / (P.vip ? VIP_LOCK : 1)) * slump(0.6, 1.4);
      if (P.gaster.length < GAST_MAX) nyGast();
    }
  }
  vipSteg(dt);
  const skrapRutor = new Map();
  for (const k of P.skrap) skrapRutor.set(k.ty * W + k.tx, (skrapRutor.get(k.ty * W + k.tx) || 0) + 1);
  let glada = 0;
  for (const g of P.gaster) { uppdateraGast(g, dt, nu, skrapRutor); if (g.glad >= GLAD_GRANS) glada++; }
  P.glada = glada;
  dagRakna('glada', glada);
  for (const o of objekt()) if (anvandbar(o, nu)) uppdateraAtt(o, dt, nu);
  synkaPersonal();
  for (const p of P.personal) uppdateraPersonal(p, dt, nu, skrapRutor);
  for (const f of P.flyg) f.t += dt;
  P.flyg = P.flyg.filter((f) => f.t < 6);
  P.gaster = P.gaster.filter((g) => !g.borta);
}

// ---------- spelaren trycker ----------
export function laga(o) { const a = attLage(o); if (!a.trasig || (a.laga > 0 && !a.auto)) return false; a.auto = false; a.laga = a.laga > 0 ? Math.min(a.laga, LAGA_SJALV_SEK) : LAGA_SJALV_SEK; dagRakna('laga', 1); spara(); return true; }
export function plocka(k) { const n = P.skrap.indexOf(k); if (n < 0) return false; P.skrap.splice(n, 1); stadat(1); dagRakna('skrap', 1); spara(); return true; }
export function pigga(g) { if (!g || g.dold || g.pigg > 0 || g.fas === 'ut') return false; g.glad = Math.min(100, g.glad + 15); g.pigg = 6; bubbla(g, 'hjarta', 1.6); dagRakna('hjalp', 1); spara(); return true; }
// vad besökaren tänker på just nu (när man trycker)
export function tanke(g) {
  if (g.dyrtT > 0) return 'dyrt'; if (regnar() && !g.paraply) return 'regn';
  if (g.wc > 70) return 'wc'; if (g.torst > 70) return 'torst'; if (g.hunger > 70) return 'hunger'; if (g.trott > 75) return 'trott';
  if (g.gron > 0.4) return 'yr'; { const v = onskar(g); if (v && g.id % 2) return v; } if (g.glad >= GLAD_GRANS) return 'glad'; if (g.glad < 30) return 'arg'; return 'hjarta';
}
// vad som gör besökarna ledsna just nu, värst först: [{ id, n, x, y }]. (x, y) = rutan där det är värst.
export function orsaker() {
  const ut = [], nu = Date.now(), lagg = (id, n, vikt, x, y) => { if (n > 0) ut.push({ id, n, vikt, x, y }); };
  // skräpet: rutan med mest skräp inom två rutor
  let bast = null, bn = 0;
  for (const k of P.skrap) { let n = 0; for (const q of P.skrap) if (Math.abs(q.tx - k.tx) <= 2 && Math.abs(q.ty - k.ty) <= 2) n++; if (n > bn) { bn = n; bast = k; } }
  if (bast) lagg('skrap', P.skrap.length, P.skrap.length * 1.2, bast.tx, bast.ty);
  // mörka vägar: rutorna utan lampa, och den som ligger längst från ett ljus
  const morka = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (arVag(x, y) && !ljusPa(x, y)) morka.push([x, y]);
  if (morka.length > 3) { const p = morka[morka.length >> 1]; lagg('morkt', morka.length, morka.length * (P.natt > 0.3 ? 0.8 : 0.15), p[0], p[1]); }
  const trasiga = objekt().filter((o) => P.att.get(o.n)?.trasig);
  if (trasiga.length) lagg('trasigt', trasiga.length, 6 * trasiga.length, trasiga[0].x + 1, trasiga[0].y + 1);
  const langKo = objekt().map((o) => [o, (P.att.get(o.n)?.ko || []).filter((g) => (g.koT || 0) > 30).length]).sort((a, c) => c[1] - a[1])[0];
  if (langKo && langKo[1]) lagg('ko', langKo[1], langKo[1] * 1.5, langKo[0].x + 1, langKo[0].y + 1);
  const dyra = P.gaster.filter((g) => g.dyrtT > 0);
  if (dyra.length > 2) { const o = hittaObj(dyra[0].dyrt); if (o) lagg('dyrt', dyra.length, dyra.length * 0.8, o.x + 1, o.y + 1); }
  const finns = (f) => objekt().some((o) => klar(o, nu) && f(KATALOG[o.id]) && atkomstRutor(o).length);
  for (const [id, falt, f] of [['wc', 'wc', (d) => d.ger === 'wc'], ['hunger', 'hunger', (d) => d.ger === 'mat'], ['torst', 'torst', (d) => d.ger === 'dricka'], ['trott', 'trott', (d) => d.sitt]]) {
    const v = P.gaster.filter((g) => g[falt] > (finns(f) ? 85 : 60));
    if (v.length > 1) lagg(id, v.length, v.length * (finns(f) ? 0.6 : 2), v[0].tx, v[0].ty);
  }
  return ut.sort((a, c) => c.vikt - a.vikt);
}
// läget för stjärnkraven
export function parkLage() {
  const nu = Date.now(), ids = new Set(objekt().filter((o) => klar(o, nu)).map((o) => o.id));
  return {
    har: (id) => ids.has(id),
    ak: objekt().filter((o) => KATALOG[o.id]?.kat === 'ak' && iBruk(o, nu)).length,
    gaster: P.gaster.length, glada: P.glada,
    vatten: objekt().filter((o) => o.vid && KATALOG[o.id]?.kat === 'ak' && iBruk(o, nu)).length,
    gladaPct: P.gaster.length >= 10 ? Math.round(100 * P.glada / P.gaster.length) : 0,
    lampor: objekt().filter((o) => KATALOG[o.id]?.lampa && o.id !== 'entre').length,
  };
}
export const inkomstPerSek = () => { const v = P.inkomst.slice(-31, -1); return v.length ? v.reduce((a, x) => a + x[1], 0) / v.length * myntFaktor() : 0; };
