// Roller Coaster Builder: Idle – parken medan appen är öppen: kartans mått, besökarna som går, köar, åker och betalar,
// skräpet, sopare, trasiga åk och mekaniker. Allt mäts i bildpunkter (en ruta = 16). Kartan är 224 bred.
//
// Piren uppifrån: havet överst, Drakbergbanans plats, fem rader med två tomter var (rad 0 närmast entrén), temaplatsen
// och biljettkuren vid entrén längst ner. Huvudstigen går mitt i (x ≈ 112). Varje tomt har en kö-fil längst ner:
// besökarna går in från stigen och ställer sig i kön; den främsta står vid attraktionens grind i ytterkanten.
import { ATT, KO_MAX, FART, TALAMOD, BESOK_MAX, GLAD_GRANS, TRASIG_CHANS, LAGA_SEK, MEK_SEK } from './data.js';
import { S, park, byggda, pris, turSek, kap, myntFaktor, gladF, folk, besokPerSek, dagRakna, spara, klar, tomt } from './lager.js';

export const K = { W: 224, H: 604, MITT: 112, STIG0: 102, STIG1: 122, TW: 92, TH: 64, ATT_H: 50, HAV: 26, ENTRE: 556 };
export const radY = (r) => 104 + (4 - r) * 76;
// tomtens ruta: i = 0–9, 'tema' eller 'drake'
export function ruta(i) {
  if (i === 'drake') return { x: 6, y: K.HAV + 2, w: 212, h: 70, sida: 0 };
  if (i === 'tema') return { x: 6, y: 484, w: K.TW, h: K.TH, sida: 0 };
  const r = i >> 1, h = i & 1;
  return { x: h ? 126 : 6, y: radY(r), w: K.TW, h: K.TH, sida: h };
}
// var i kö-filen plats nr n står (0 = främst, vid grinden i ytterkanten)
export function koPlats(i, n) {
  const r = ruta(i), y = r.y + r.h - 6;
  if (i === 'drake') return { x: K.MITT - 14 - n * 9, y: r.y + r.h - 4 };
  return { x: r.sida ? r.x + r.w - 8 - n * 9 : r.x + 8 + n * 9, y };
}
const utY = (i) => { const r = ruta(i); return i === 'drake' ? r.y + r.h + 2 : r.y + r.h - 13; };

// ---------- tillståndet ----------
export const P = { besok: [], att: {}, skrap: [], sopare: [], nasta: 2, tid: 0, paus: false, inkomst: [], glada: 0, zon: -1, gick: 0 };
let H = {};
export const parkHandelser = (h) => { H = h; };
let nr = 0;
const slump = (a, b) => a + Math.random() * (b - a);
const stigX = () => K.MITT + Math.round(slump(-7, 7));

// attraktionernas läge i den här zonen (köer, åkare, tur, trasig)
function attLage(key) {
  if (!P.att[key]) P.att[key] = { ko: [], aker: [], t: 0, fas: 'vant', vant: 0, trasig: false, laga: 0, mek: 0, fasT: 0, varv: 0 };
  return P.att[key];
}
export function nollstall() { P.besok = []; P.att = {}; P.skrap = []; P.sopare = []; P.nasta = 1.5; P.zon = S.zon; }

export function nyBesokare(o = {}) {
  const b = { id: ++nr, x: K.MITT + slump(-6, 6), y: K.H + 6, look: (Math.random() * 1e9) | 0, vag: [], fas: 'ny', mal: null, glad: 48 + Math.random() * 10,
    hunger: slump(0, 50), wc: slump(0, 40), akt: 2 + ((Math.random() * 3) | 0), koT: 0, item: null, itemT: 0, gron: 0, bubbla: null, rikt: 1, t: Math.random() * 9, senast: null, pigg: 0, ...o };
  P.besok.push(b);
  b.vag = [[b.x, K.ENTRE + 30]];
  return b;
}
function bubbla(b, ik, sek = 2.2) { b.bubbla = { ik, t: sek }; }

// ---------- besökarens val ----------
function valj(b) {
  b.mal = null;
  if (b.akt <= 0 || b.glad < 12) return hem(b);
  const alla = byggda().filter((x) => P.att[x.i] && !P.att[x.i].trasig);
  const kan = (x) => attLage(x.i).ko.length < KO_MAX && x.i !== b.senast;
  if (b.wc > 70) {
    const wc = alla.find((x) => ATT[x.att].typ === 'wc' && kan(x));
    if (wc) return ga(b, wc.i);
    if (!alla.some((x) => ATT[x.att].typ === 'wc')) { b.glad -= 25; bubbla(b, 'wc', 3); H.ingenWc?.(b); return hem(b); }
  }
  let lista = alla.filter((x) => ATT[x.att].typ !== 'wc' && kan(x));
  if (b.hunger > 60) { const mat = lista.filter((x) => ATT[x.att].mat); if (mat.length) lista = mat; }
  if (!lista.length) { b.akt--; if (b.akt <= 0) return hem(b); b.vanta = 2; return null; }
  const vikt = lista.map((x) => ATT[x.att].drag * (1 + 0.1 * x.niva) / (1 + attLage(x.i).ko.length * 0.5));
  let r = Math.random() * vikt.reduce((a, v) => a + v, 0), val = lista[0];
  for (let k = 0; k < lista.length; k++) { r -= vikt[k]; if (r <= 0) { val = lista[k]; break; } }
  return ga(b, val.i);
}
function ga(b, i) {
  const a = attLage(i);
  b.mal = i; b.fas = 'ga'; b.koT = 0;
  a.ko.push(b);
  const p = koPlats(i, a.ko.length - 1), r = ruta(i), x = stigX();
  const ly = i === 'drake' ? r.y + r.h - 4 : r.y + r.h - 6;
  b.vag = [[x, b.y], [x, ly], [p.x, p.y]];
  if (Math.abs(b.x - x) < 2) b.vag.shift();
}
function hem(b) {
  b.fas = 'hem'; b.mal = null;
  const x = stigX();
  b.vag = [[x, b.y], [x, K.H + 8]];
}

// ---------- rörelsen ----------
function ga1(b, dt, fart = FART) {
  const m = b.vag[0];
  if (!m) return true;
  const dx = m[0] - b.x, dy = m[1] - b.y, d = Math.hypot(dx, dy), v = fart * dt;
  if (Math.abs(dx) > 0.5) b.rikt = dx > 0 ? 1 : -1;
  b.upp = dy < -0.5 && Math.abs(dy) > Math.abs(dx);
  if (d <= v) { b.x = m[0]; b.y = m[1]; b.vag.shift(); return !b.vag.length; }
  b.x += dx / d * v; b.y += dy / d * v; b.gar = true;
  return false;
}

// ---------- en bildruta ----------
export function uppdatera(dt) {
  if (P.zon !== S.zon) nollstall();
  P.tid += dt;
  const nu = Date.now(), bb = byggda(S.zon, nu), keys = new Set(bb.map((x) => String(x.i)));
  // en attraktion som byggts om eller rivits: släpp dess kö
  for (const k of Object.keys(P.att)) if (!keys.has(k)) { for (const b of [...P.att[k].ko, ...P.att[k].aker]) { b.dold = false; valj(b); } delete P.att[k]; }
  for (const x of bb) attLage(x.i);
  // nya besökare genom entrén
  if (!P.paus) {
    P.nasta -= dt;
    if (P.nasta <= 0) {
      P.nasta = (1 / besokPerSek()) * slump(0.6, 1.4);
      if (P.besok.length < BESOK_MAX) nyBesokare();
    }
  }
  // skräpet gör alla lite mindre glada; maskoterna och drakbanan gör varje tur gladare
  const skrapF = Math.min(10, P.skrap.length) * 0.08;
  let glada = 0;
  for (const b of P.besok) {
    b.t += dt;
    if (b.bubbla && (b.bubbla.t -= dt) <= 0) b.bubbla = null;
    if (b.gron > 0) b.gron -= dt;
    if (b.pigg > 0) b.pigg -= dt;
    if (b.dold) continue;
    b.hunger += dt * 0.9; b.wc += dt * 0.6;
    b.glad = Math.max(0, Math.min(100, b.glad - dt * skrapF));
    if (b.item && (b.itemT -= dt) <= 0) b.item = null;
    if (b.glad >= GLAD_GRANS) glada++;
    b.gar = false;
    if (b.fas === 'ny') { if (ga1(b, dt)) { b.fas = 'val'; } continue; }
    if (b.fas === 'val') { if (b.vanta > 0) { b.vanta -= dt; continue; } valj(b); continue; }
    if (b.fas === 'ga' || b.fas === 'ko') {
      const a = P.att[b.mal];
      if (!a) { valj(b); continue; }
      const n = a.ko.indexOf(b), p = koPlats(b.mal, Math.max(0, n));
      if (!b.vag.length || b.fas === 'ko') { const s = b.vag[b.vag.length - 1]; if (!s || s[0] !== p.x || s[1] !== p.y) b.vag = [[p.x, p.y]]; }
      if (ga1(b, dt) && b.fas === 'ga') b.fas = 'ko';
      if (b.fas === 'ko') {
        b.koT += dt;
        if (b.koT > TALAMOD) b.glad -= dt * 2;
        if (b.glad <= 5) { a.ko.splice(n, 1); bubbla(b, 'arg', 3); H.gick?.(b); hem(b); }
      }
      continue;
    }
    if (b.fas === 'ut') { if (ga1(b, dt)) { b.fas = 'val'; b.vanta = slump(0.2, 1.2); } continue; }
    if (b.fas === 'hem') { if (ga1(b, dt)) b.borta = true; continue; }
  }
  P.glada = glada;
  dagRakna('glada', glada);
  // attraktionerna
  for (const x of bb) {
    const a = P.att[x.i], def = ATT[x.att];
    a.fasT += dt;
    if (a.trasig) {
      if (a.laga > 0) { a.laga -= dt; if (a.laga <= 0) { a.trasig = false; H.lagad?.(x.i, true); } }
      else if (folk('mekaniker') > 0) { a.mek += dt; if (a.mek >= MEK_SEK / folk('mekaniker')) { a.trasig = false; a.mek = 0; H.lagad?.(x.i, false); } }
      continue;
    }
    if (a.fas === 'kor') {
      a.t -= dt; a.varv += dt / turSek(x.att, x.niva);
      if (a.t <= 0) turKlar(x, a);
      continue;
    }
    // vänta på åkare: framme i kön och främst
    const framme = a.ko.filter((b, n) => b.fas === 'ko' && n < kap(x.att, x.niva) && !b.vag.length);
    if (!framme.length) { a.vant = 0; continue; }
    a.vant += dt;
    const k = kap(x.att, x.niva);
    if (def.typ !== 'ak' || framme.length >= k || a.vant > 2.5 || a.ko.length > framme.length + 2) {
      a.aker = framme.slice(0, k);
      a.ko = a.ko.filter((b) => !a.aker.includes(b));
      for (const b of a.aker) b.dold = def.typ === 'ak';
      a.fas = 'kor'; a.t = turSek(x.att, x.niva); a.vant = 0;
      // biljetterna betalas när turen börjar
      const summa = Math.round(pris(x.att, x.niva) * myntFaktor() * a.aker.length);
      H.betalt?.(x.i, summa, a.aker.length);
      dagRakna('turer', a.aker.length);
      park().besok += a.aker.length;
      S.turer += a.aker.length;
    }
  }
  // skräpet: tappad glass och strutar, och soparna plockar det närmaste
  uppdateraTappa(dt);
  sopa(dt);
  P.besok = P.besok.filter((b) => !b.borta);
  // inkomsten de senaste 30 sekunderna (för «+24/s»)
  const sek = Math.floor(P.tid);
  if (!P.inkomst.length || P.inkomst[P.inkomst.length - 1][0] !== sek) { P.inkomst.push([sek, 0]); if (P.inkomst.length > 31) P.inkomst.shift(); }
}
function turKlar(x, a) {
  const def = ATT[x.att], r = ruta(x.i);
  for (const b of a.aker) {
    b.dold = false;
    b.glad = Math.min(100, b.glad + def.glad * gladF() * slump(0.8, 1.1));
    b.akt--; b.senast = x.i;
    if (def.typ === 'wc') b.wc = 0;
    if (def.mat) { b.hunger = 0; b.item = x.att; b.itemT = 7; }
    if (x.att === 'tekopp') { b.gron = 6; bubbla(b, 'yr', 2); }
    else if (def.typ === 'ak' && Math.random() < 0.5) bubbla(b, 'glad', 1.6);
    if (x.att === 'tombola' && Math.random() < 0.3) { b.item = 'nalle'; b.itemT = 12; }
    // grinden i ytterkanten → ut längs kö-filens överkant till stigen
    const p = koPlats(x.i, 0), y = utY(x.i);
    b.x = p.x; b.y = y; b.fas = 'ut';
    b.vag = [[stigX(), y]];
    // glassen: ibland tappar man den
    if (b.item === 'glass' && Math.random() < 0.14) { b.tappar = 1.2 + Math.random() * 3; }
  }
  if (def.typ === 'ak' && a.aker.length) H.skrik?.(x.i, a.aker.length);
  a.aker = []; a.fas = 'vant'; a.varv = 0;
  if (def.typ === 'ak' && Math.random() < TRASIG_CHANS * (S.guide.klar ? 1 : 0)) { a.trasig = true; a.mek = 0; H.trasig?.(x.i); }
  void r;
}
// skräp på stigen: tappad glass, popcornstrutar och papper
export function tappa(b) {
  if (P.skrap.length >= 24) return;
  P.skrap.push({ x: Math.round(b.x), y: Math.round(b.y + 4), typ: b.item === 'glass' ? 'glass' : Math.random() < 0.5 ? 'papper' : 'burk', t: 0 });
  b.item = null; b.glad -= 8; bubbla(b, 'ledsen', 2.4);
  H.tappade?.(b);
}
export function uppdateraTappa(dt) {
  for (const b of P.besok) if (b.tappar > 0 && !b.dold) { b.tappar -= dt; if (b.tappar <= 0) { b.tappar = 0; if (b.item) tappa(b); } }
  // popcorn och sockervadd: strutarna hamnar ibland på marken när de är uppätna
  for (const b of P.besok) if (b.item && b.itemT < 0.1 && b.item !== 'glass' && b.item !== 'nalle' && Math.random() < 0.08) tappa(b);
}
function sopa(dt) {
  const n = folk('sopare');
  while (P.sopare.length < n) P.sopare.push({ x: K.MITT + 4, y: K.ENTRE - 10, mal: null, t: 0, look: P.sopare.length });
  if (P.sopare.length > n) P.sopare.length = n;
  for (const s of P.sopare) {
    s.t += dt;
    if (!s.mal || !P.skrap.includes(s.mal)) s.mal = P.skrap.filter((k) => !P.sopare.some((o) => o !== s && o.mal === k)).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0] || null;
    const mx = s.mal ? s.mal.x : K.MITT + Math.sin(s.t * 0.3 + s.look) * 6, my = s.mal ? s.mal.y : 300 + Math.sin(s.t * 0.11 + s.look * 2) * 220;
    const dx = mx - s.x, dy = my - s.y, d = Math.hypot(dx, dy), v = 30 * dt;
    s.gar = d > 1; if (Math.abs(dx) > 0.5) s.rikt = dx > 0 ? 1 : -1;
    if (d <= v) { s.x = mx; s.y = my; if (s.mal) { P.skrap.splice(P.skrap.indexOf(s.mal), 1); s.mal = null; H.sopat?.(s); } }
    else { s.x += dx / d * v; s.y += dy / d * v; }
  }
}
export const inkomstPerSek = () => { const v = P.inkomst.slice(0, -1); return v.length ? v.reduce((a, x) => a + x[1], 0) / v.length : 0; };
export function laggInkomst(n) { if (P.inkomst.length) P.inkomst[P.inkomst.length - 1][1] += n; }

// ---------- spelaren trycker ----------
export function laga(i) { const a = P.att[i]; if (!a || !a.trasig || a.laga > 0) return false; a.laga = LAGA_SEK; dagRakna('laga', 1); spara(); return true; }
export function plocka(k) { const n = P.skrap.indexOf(k); if (n < 0) return false; P.skrap.splice(n, 1); dagRakna('skrap', 1); spara(); return true; }
export function pigga(b) { if (!b || b.dold || b.pigg > 0 || b.fas === 'hem') return false; b.glad = Math.min(100, b.glad + 15); b.pigg = 6; bubbla(b, 'hjarta', 1.6); dagRakna('hjalp', 1); spara(); return true; }
export const koLangd = () => Object.values(P.att).reduce((a, x) => a + x.ko.length, 0);
export { attLage, klar, tomt };
