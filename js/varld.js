// Roller Coaster Builder: Idle – rutnätet: vägarna, allt som står i parken, marken som är köpt, och vägvisningen
// (avståndsfält längs vägarna till varje byggnad och till entrén). Allt i rutor; en ruta = 16 bildpunkter.
import { BANA, TEMAN, TEMA_ANTAL, TEMA_RUTOR, KATALOG, KARTA, OMRADEN, ENTRE, VAG_KOST, RIV_TILLBAKA } from './data.js';
import * as BN from './bana.js';
import { sparKost, S, spara, dagRakna, kand, byggKost, byggTid, ager } from './lager.js';

export const W = KARTA.W, H = KARTA.H;
const N = W * H;
const vag = new Uint8Array(N), agd = new Uint8Array(N), upptagen = new Int32Array(N), koRuta = new Int32Array(N), ljus = new Uint8Array(N), fin = new Uint8Array(N);
const vatten = new Uint8Array(N), sparRuta = new Int32Array(N), sparH = new Uint8Array(N);   // spåret till egna banor: vems, och lägsta höjden i rutan
let version = 0;
const objNr = new Map();
export const varldVersion = () => version;

export const iKarta = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
export const arVag = (x, y) => iKarta(x, y) && vag[y * W + x] === 1;
export const arAgd = (x, y) => iKarta(x, y) && agd[y * W + x] === 1;
export const arVatten = (x, y) => iKarta(x, y) && vatten[y * W + x] === 1;
export const objPa = (x, y) => (iKarta(x, y) && upptagen[y * W + x] ? objNr.get(upptagen[y * W + x]) || null : null);
// kön: åkattraktionerna har en kö-väg (o.ko = rutor från ingången och utåt). koPa ger attraktionen vars kö ligger på rutan.
export const koPa = (x, y) => (iKarta(x, y) && koRuta[y * W + x] ? objNr.get(koRuta[y * W + x]) || null : null);
export const harKo = (id) => KATALOG[id]?.kat === 'ak';
export const KO_START = 2, KO_LANGST = 30;
// ingången: rutan mitt under attraktionens framsida
export function ingang(id, x, y) { const d = KATALOG[id]; return [x + Math.floor((d.fot[0] - 1) / 2), y + d.fot[1]]; }
export function startKo(id, x, y) { const [ex, ey] = ingang(id, x, y); const ut = []; for (let k = 0; k < KO_START; k++) ut.push([ex, ey + k]); return ut; }
// utom = objektet som flyttas: rutorna det själv och dess kö står på räknas som lediga
let utom = 0;
const tagen = (i) => (upptagen[i] && upptagen[i] !== utom) || (koRuta[i] && koRuta[i] !== utom);
const iSpar = (i) => sparRuta[i] && sparRuta[i] !== utom;
const torr = (x, y) => arAgd(x, y) && !vag[y * W + x] && !tagen(y * W + x) && !iSpar(y * W + x);   // fri ruta, även ute i vattnet (en väg blir en brygga)
const ledig = (x, y) => torr(x, y) && !vatten[y * W + x];
// ---------- sjön, ån och dammen: en del av kartan, sparas inte ----------
function laggVatten() {
  vatten.fill(0);
  const typ = S.karta.typ || 'ang', satt = (x, y) => { if (iKarta(x, y)) vatten[y * W + x] = 1; };
  const sjo = (cx, cy, rx, ry) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + Math.sin(x * 1.3 + y * 2.1) * 0.12 < 1) satt(x, y); };
  if (typ === 'ang') {
    sjo(13.5, 2.4, 8.6, 2.7);
    for (let x = 20; x < W; x++) { const y = Math.round(2.6 + Math.sin(x * 0.55) * 1.3); satt(x, y); satt(x, y + 1); }   // ån ut mot öster
    sjo(3, 28, 2.5, 2.3);                                                                                                  // dammen i Västra lunden
  } else if (typ === 'strand') {
    for (let x = 0; x < W; x++) for (let y = 0; y < 13 + Math.round(Math.sin(x * 0.42) * 1.6); y++) satt(x, y);
  } else if (typ === 'gammal') sjo(23, 25, 2.6, 1.8);
}
export const vidVatten = (id, x, y) => { const [w, h] = KATALOG[id].fot; for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) if (arVatten(x + i, y + j)) return true; return false; };
// får motivet stå på just de här rutorna, med tanke på vattnet? null = ja
function vattenHinder(id, x, y) {
  const d = KATALOG[id];
  if (d.vatten === 'kraver' && !vidVatten(id, x, y)) return 'kravvatten';
  if (!d.vatten) for (let j = 0; j < d.fot[1]; j++) for (let i = 0; i < d.fot[0]; i++) if (arVatten(x + i, y + j)) return 'vatten';
  return null;
}
// ---------- temaområdena: dekor ur samma tema inom två rutor från åket ----------
const temaAv = new Map();
function raknaTeman() {
  temaAv.clear();
  const dek = S.karta.obj.filter((o) => KATALOG[o.id]?.tema);
  for (const o of S.karta.obj) {
    const T0 = TEMAN.find((t) => t.ak.includes(o.id)); if (!T0) continue;
    const [w, h] = KATALOG[o.id].fot;
    const n = dek.filter((q) => KATALOG[q.id].tema === T0.id && Math.max(o.x - q.x, q.x - (o.x + w - 1)) <= TEMA_RUTOR && Math.max(o.y - q.y, q.y - (o.y + h - 1)) <= TEMA_RUTOR).length;
    temaAv.set(o.n, { t: T0, n, klar: n >= TEMA_ANTAL });
  }
}
export const tema = (o) => temaAv.get(o.n) || null;
// vägrutan där kön börjar: en väg intill köns sista ruta (rakt fram först)
export function koSlut(ko) {
  if (!ko || !ko.length) return null;
  const [x, y] = ko[ko.length - 1], [px, py] = ko.length > 1 ? ko[ko.length - 2] : [x, y - 1];
  const fram = [x + (x - px), y + (y - py)];
  for (const [xx, yy] of [fram, [x, y + 1], [x + 1, y], [x - 1, y], [x, y - 1]]) if (arVag(xx, yy)) return [xx, yy];
  return null;
}
// köns grannar för ritningen: 1 upp, 2 höger, 4 ner, 8 vänster
export function koMask(o, k) {
  const ko = o.ko, [x, y] = ko[k], grann = [];
  grann.push(k === 0 ? [x, y - 1] : ko[k - 1]);
  if (k < ko.length - 1) grann.push(ko[k + 1]); else { const s = koSlut(ko); if (s) grann.push(s); }
  let m = 0;
  for (const [gx, gy] of grann) m |= gy < y ? 1 : gx > x ? 2 : gy > y ? 4 : gx < x ? 8 : 0;
  return m;
}
// kön som en linje i bildpunkter: från ingången (vid attraktionen) genom rutornas mitt till vägen
export function koLinje(o) {
  const ko = o.ko || [], pts = [];
  if (!ko.length) return pts;
  pts.push([ko[0][0] * 16 + 8, ko[0][1] * 16 + 2]);
  for (const [x, y] of ko) pts.push([x * 16 + 8, y * 16 + 9]);
  const s = koSlut(ko); if (s) pts.push([s[0] * 16 + 8, s[1] * 16 + 9]);
  return pts;
}
export const ljusPa = (x, y) => (iKarta(x, y) ? ljus[y * W + x] : 0);
export const finPa = (x, y) => (iKarta(x, y) ? fin[y * W + x] : 0);
export const objekt = () => S.karta.obj;
export const hittaObj = (n) => objNr.get(n) || null;
export const portRuta = () => ({ x: ENTRE.port, y: H - 1 });
// en bit av entrén som inte står i vägen: porten (vägen in) är fri
const arPort = (x, y) => x === ENTRE.port && y >= ENTRE.y;

// ---------- bygg om allt ur sparningen ----------
export function lasVarld() {
  const s = S.karta.vag;
  for (let i = 0; i < N; i++) vag[i] = s.charCodeAt(i) === 49 ? 1 : 0;
  agd.fill(0);
  for (const id of S.karta.omr) {
    const o = OMRADEN.find((x) => x.id === id);
    if (!o) continue;
    const rr = Array.isArray(o.r[0]) ? o.r : [o.r];
    for (const [x0, y0, w, h] of rr) for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) agd[y * W + x] = 1;
  }
  laggVatten(); sparRuta.fill(0);
  upptagen.fill(0); koRuta.fill(0); ljus.fill(0); fin.fill(0); objNr.clear();
  for (const o of S.karta.obj) {
    objNr.set(o.n, o);
    const d = KATALOG[o.id];
    if (!d) continue;
    if (o.id === 'egenbana') { if (!Array.isArray(o.spar)) o.spar = []; for (const r of BN.rutor(o)) if (iKarta(r.x, r.y)) { sparRuta[r.y * W + r.x] = o.n; sparH[r.y * W + r.x] = Math.min(r.h0, r.h1); } }
    if (harKo(o.id) && Array.isArray(o.ko)) for (const [x, y] of o.ko) if (iKarta(x, y)) koRuta[y * W + x] = o.n;
    for (let y = o.y; y < o.y + d.fot[1]; y++) for (let x = o.x; x < o.x + d.fot[0]; x++) if (iKarta(x, y) && !(o.id === 'entre' && arPort(x, y))) upptagen[y * W + x] = o.n;
    const cx = o.x + (d.fot[0] - 1) / 2, cy = o.y + (d.fot[1] - 1) / 2;
    if (d.lampa) stampla(ljus, cx, cy, d.lampa, 1);
    if (d.kat === 'ak' || d.kat === 'stand' || d.kat === 'spel') stampla(ljus, cx, cy, Math.max(d.fot[0], d.fot[1]) / 2 + 1.5, 1);
    if (d.fin) stampla(fin, cx, cy, 2.5, d.fin);
  }
  // äldre sparningar (före kön): attraktionen får de lediga rutorna framför ingången som kö
  for (const o of S.karta.obj) if (harKo(o.id) && !Array.isArray(o.ko)) {
    o.ko = [];
    for (const [x, y] of startKo(o.id, o.x, o.y)) { if (!ledig(x, y)) break; o.ko.push([x, y]); koRuta[y * W + x] = o.n; }
  }
  for (const o of S.karta.obj) if (KATALOG[o.id]?.vatten) o.vid = vidVatten(o.id, o.x, o.y);
  raknaTeman();
  version++;
  falt.clear();
}
function stampla(arr, cx, cy, r, v) {
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
    if (!iKarta(x, y) || (x - cx) ** 2 + (y - cy) ** 2 > r * r) continue;
    arr[y * W + x] = Math.min(255, arr[y * W + x] + v);
  }
}
function sparaVag() { let s = ''; for (let i = 0; i < N; i++) s += vag[i] ? '1' : '0'; S.karta.vag = s; }

// vägrutans grannar: 1 upp, 2 höger, 4 ner, 8 vänster (entrén räknas som väg nedåt från porten)
export function vagMask(x, y) {
  const v = (xx, yy) => arVag(xx, yy) || koMotVag(xx, yy, x, y);
  return (v(x, y - 1) ? 1 : 0) | (v(x + 1, y) ? 2 : 0) | (v(x, y + 1) || y === H - 1 ? 4 : 0) | (v(x - 1, y) ? 8 : 0);
}
// är (kx, ky) sista rutan i en kö som börjar på vägrutan (x, y)?
function koMotVag(kx, ky, x, y) {
  const o = koPa(kx, ky); if (!o) return false;
  const l = o.ko[o.ko.length - 1]; if (l[0] !== kx || l[1] !== ky) return false;
  const s = koSlut(o.ko); return !!s && s[0] === x && s[1] === y;
}

// ---------- placera, lägga väg, riva ----------
export function kanPlacera(id, x, y) {
  const d = KATALOG[id];
  if (!d || d.kat === 'fast') return { ok: false, varfor: 'fast' };
  if (d.kop && !ager(d.kop)) return { ok: false, varfor: 'kop' };
  if (d.max && S.karta.obj.filter((o) => o.id === id).length >= d.max) return { ok: false, varfor: 'max' };
  if (!kand(id)) return { ok: false, varfor: 'forsk' };
  for (let j = 0; j < d.fot[1]; j++) for (let i = 0; i < d.fot[0]; i++) {
    const xx = x + i, yy = y + j;
    if (!arAgd(xx, yy)) return { ok: false, varfor: 'mark' };
    if (vag[yy * W + xx] || upptagen[yy * W + xx] || koRuta[yy * W + xx] || sparRuta[yy * W + xx]) return { ok: false, varfor: 'upptaget' };
  }
  { const v = vattenHinder(id, x, y); if (v) return { ok: false, varfor: v }; }
  if (harKo(id)) for (const [xx, yy] of startKo(id, x, y)) {
    if (!arAgd(xx, yy)) return { ok: false, varfor: 'komark' };
    if (!torr(xx, yy)) return { ok: false, varfor: 'koplats' };
  }
  if (S.mynt < byggKost(id)) return { ok: false, varfor: 'mynt' };
  if (harKo(id)) return { ok: true, vagOk: !!koSlut(startKo(id, x, y)), ko: true };
  return { ok: true, vagOk: d.kat === 'dekor' || atkomstRutor({ id, x, y }).length > 0 };
}
// rutan närmast (cx, cy) där motivet får stå och når en väg (kön eller disken). null = ingen sådan plats.
export function bastaPlats(id, cx, cy, max = 12) {
  const d = KATALOG[id]; let bast = null, bd = 1e9;
  for (let y = Math.max(0, Math.floor(cy) - max); y < Math.min(H, cy + max); y++) for (let x = Math.max(0, Math.floor(cx) - max); x < Math.min(W, cx + max); x++) {
    const av = Math.hypot(x + d.fot[0] / 2 - cx, y + d.fot[1] / 2 - cy);
    if (av >= bd) continue;
    let fri = true;
    for (let j = 0; j < d.fot[1] && fri; j++) for (let i = 0; i < d.fot[0]; i++) if (!torr(x + i, y + j)) { fri = false; break; }
    if (!fri || vattenHinder(id, x, y)) continue;
    if (harKo(id)) { const ko = startKo(id, x, y); if (!ko.every(([a, b]) => torr(a, b)) || !koSlut(ko)) continue; }
    // ståndens disk vetter nedåt: vägen ska helst ligga framför den
    else if (d.kat !== 'dekor') { let fram = false; for (let i = 0; i < d.fot[0]; i++) if (arVag(x + i, y + d.fot[1])) fram = true; if (!fram) continue; }
    bast = [x, y]; bd = av;
  }
  return bast;
}
// guidens första väg: tre lediga rutor i rad från en väg, helst uppåt från tvärvägen
export function forslagVag() {
  let bast = null, bd = 1e9;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!arVag(x, y)) continue;
    for (const [dx, dy, p] of [[0, -1, 0], [-1, 0, 4], [1, 0, 4], [0, 1, 8]]) {
      const r = [1, 2, 3].map((k) => [x + dx * k, y + dy * k]);
      const av = Math.hypot(x - 15, y - 31) + p;
      if (av < bd && r.every(([a, b]) => ledig(a, b))) { bd = av; bast = [[x, y], ...r]; }
    }
  }
  return bast;
}
export function placera(id, x, y, fro) {
  if (!kanPlacera(id, x, y).ok) return null;
  const d = KATALOG[id], tid = byggTid(id);
  S.mynt -= byggKost(id);
  const o = { n: S.karta.nr++, id, x, y, niva: 1, klar: tid ? Date.now() + tid * 1000 : 0 };
  if (fro != null) o.fro = fro; else if (d.kat === 'dekor') o.fro = (Math.random() * 1000) | 0;
  if (id === 'hjul' && S.sett.guldhjul && !S.karta.obj.some((q) => q.guld)) o.guld = true;
  if (harKo(id)) o.ko = startKo(id, x, y);
  S.karta.obj.push(o);
  dagRakna('bygg', 1);
  lasVarld(); spara(true);
  return o;
}
// flytta ett åk eller stånd med kön och nivån till en ny plats, utan kostnad. Kön följer med i samma form om den får
// plats där, annars får åket en ny kö på två rutor och resten av kön betalas tillbaka.
export function kanFlytta(o, x, y) {
  if (!o || o.id === 'entre' || !KATALOG[o.id]) return { ok: false, varfor: 'fast' };
  const d = KATALOG[o.id];
  utom = o.n;
  try {
    for (let j = 0; j < d.fot[1]; j++) for (let i = 0; i < d.fot[0]; i++) {
      const xx = x + i, yy = y + j;
      if (!arAgd(xx, yy)) return { ok: false, varfor: 'mark' };
      if (vag[yy * W + xx] || tagen(yy * W + xx) || iSpar(yy * W + xx)) return { ok: false, varfor: 'upptaget' };
    }
    if (o.spar && o.spar.length) { const mx = x - o.x, my = y - o.y, egna = new Set(); for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) egna.add((y + j) * W + x + i); for (const [a, c] of startKo(o.id, x, y)) egna.add(c * W + a); if (!BN.rutor(o).every((r) => !egna.has((r.y + my) * W + r.x + mx) && sparFri(r.x + mx, r.y + my, r.h0, r.h1))) return { ok: false, varfor: 'spar' }; }
    { const v = vattenHinder(o.id, x, y); if (v) return { ok: false, varfor: v }; }
    if (harKo(o.id)) {
      const dx = x - o.x, dy = y - o.y, samma = (o.ko || []).map(([a, b]) => [a + dx, b + dy]);
      let ko = samma.length && samma.every(([a, b]) => torr(a, b)) ? samma : null;
      if (!ko) {
        ko = startKo(o.id, x, y);
        for (const [xx, yy] of ko) {
          if (!arAgd(xx, yy)) return { ok: false, varfor: 'komark' };
          if (!torr(xx, yy)) return { ok: false, varfor: 'koplats' };
        }
      }
      return { ok: true, vagOk: !!koSlut(ko), ko: true, koNy: ko };
    }
    return { ok: true, vagOk: d.kat === 'dekor' || atkomstRutor({ id: o.id, x, y }).length > 0 };
  } finally { utom = 0; }
}
export function flytta(o, x, y) {
  const k = kanFlytta(o, x, y);
  if (!k.ok) return null;
  const fore = (o.ko || []).length;
  if (o.spar) o.spar = o.spar.map(([a, c, l]) => [a + x - o.x, c + y - o.y, l]);
  o.x = x; o.y = y;
  let tillbaka = 0;
  if (k.koNy) { o.ko = k.koNy; tillbaka = Math.max(0, fore - o.ko.length) * VAG_KOST; S.mynt += tillbaka; }
  lasVarld(); spara(true);
  return { o, tillbaka, vagOk: k.vagOk };
}
export function kanVag(x, y) { const i = y * W + x; return torr(x, y) || (arAgd(x, y) && !vag[i] && !tagen(i) && sparH[i] >= 2); }   // under en hög bana går det bra
// ---------- spåret till en egen bana ----------
export const sparPa = (x, y) => (iKarta(x, y) && sparRuta[y * W + x] ? objNr.get(sparRuta[y * W + x]) || null : null);
// är rutan fri för spår på höjden h0–h1? Från nivå 2 får banan gå över vägar och köer.
export function sparFri(x, y, h0, h1) {
  const i = y * W + x;
  if (!arAgd(x, y) || iSpar(i) || (upptagen[i] && upptagen[i] !== utom)) return false;
  return Math.min(h0, h1) >= 2 || (!vag[i] && !(koRuta[i] && koRuta[i] !== utom) && y < ENTRE.y);
}
export function kanSpar(o, x, y, l) { return BN.nastaOk(o, x, y, l, sparFri); }
export function laggSpar(o, x, y, l) {
  const k = kanSpar(o, x, y, l); if (!k.ok) return k;
  const c = sparKost(Math.max(k.h0, k.h0 + k.l)); if (S.mynt < c) return { ok: false, varfor: 'mynt', kost: c };
  S.mynt -= c; o.sk = (o.sk || 0) + c; BN.lagg(o, x, y, k); lasVarld(); spara();
  return { ...k, kost: c, klar: BN.banKlar(o) };
}
// ta bort spåret från ruta k och framåt. del = hur mycket av priset man får tillbaka
export function kortaSpar(o, k, del = RIV_TILLBAKA) {
  if (!o?.spar || k < 0 || k >= o.spar.length) return 0;
  let c = 0; for (let i = k; i < o.spar.length; i++) c += sparKost(Math.max(BN.hojdEfter(o, i - 1), BN.hojdEfter(o, i)));
  o.spar.length = k; o.sk = Math.max(0, (o.sk || 0) - c);
  const t = Math.round(c * del); S.mynt += t; lasVarld(); spara();
  return t;
}
// resten av slingan åt spelaren. Svarar { ok, kost, n } eller varför det inte går
export function slutHem(o, bygg = true) {
  const v = BN.vagHem(o, sparFri, W, H); if (!v) return { ok: false, varfor: 'ingen' };
  let h = BN.hojdEfter(o), c = 0; for (const r of v) { c += sparKost(Math.max(h, h + r[2])); h += r[2]; }
  if (S.mynt < c) return { ok: false, varfor: 'mynt', kost: c };
  if (bygg) { S.mynt -= c; o.sk = (o.sk || 0) + c; o.spar.push(...v); lasVarld(); spara(true); }
  return { ok: true, kost: c, n: v.length };
}
// göra kön längre: nästa ruta ska ligga intill köns sista ruta (eller vara ingången om kön är tom)
export function kanKo(o, x, y) {
  if (!o || !harKo(o.id) || !torr(x, y)) return false;
  if ((o.ko || []).length >= KO_LANGST) return false;
  if (!o.ko.length) { const [ex, ey] = ingang(o.id, o.x, o.y); return x === ex && y === ey; }
  const [lx, ly] = o.ko[o.ko.length - 1];
  return Math.abs(lx - x) + Math.abs(ly - y) === 1;
}
export function laggKo(o, x, y) {
  if (!kanKo(o, x, y) || S.mynt < VAG_KOST) return false;
  S.mynt -= VAG_KOST; o.ko.push([x, y]); lasVarld(); spara();
  return true;
}
// ta bort kön från ruta k och utåt (rutorna ger tillbaka hälften)
export function kortaKo(o, k) {
  if (!o?.ko || k < 0 || k >= o.ko.length) return 0;
  const bort = o.ko.length - k;
  o.ko.length = k;
  S.mynt += Math.round(VAG_KOST * RIV_TILLBAKA) * bort;
  lasVarld(); spara();
  return bort;
}
export function laggVag(x, y) {
  if (!kanVag(x, y) || S.mynt < VAG_KOST) return false;
  S.mynt -= VAG_KOST; vag[y * W + x] = 1; sparaVag(); version++; falt.clear(); spara();
  return true;
}
// riv det som står på rutan (eller vägen). Ger tillbaka hälften. Entrén och vägen in genom den går inte att riva.
export function riv(x, y) {
  if (!iKarta(x, y) || !arAgd(x, y)) return null;
  const ko = koPa(x, y);
  if (ko) { const k = ko.ko.findIndex(([a, b]) => a === x && b === y); const n = kortaKo(ko, k); return { ko: true, obj: ko, tillbaka: Math.round(VAG_KOST * RIV_TILLBAKA) * n }; }
  const o = objPa(x, y), sb = !o && !vag[y * W + x] && sparPa(x, y);
  if (sb) return { spar: true, obj: sb, tillbaka: kortaSpar(sb, sb.spar.findIndex(([a, c]) => a === x && c === y)) };
  if (o) {
    if (o.id === 'entre') return null;
    const tillbaka = Math.round((byggKost(o.id) + (o.sk || 0)) * RIV_TILLBAKA);
    S.karta.obj.splice(S.karta.obj.indexOf(o), 1);
    S.mynt += tillbaka;
    lasVarld(); spara(true);
    return { obj: o, tillbaka };
  }
  if (vag[y * W + x] && !arPort(x, y)) {
    vag[y * W + x] = 0; sparaVag(); version++; falt.clear(); spara();
    S.mynt += Math.round(VAG_KOST * RIV_TILLBAKA);
    return { vag: true, tillbaka: Math.round(VAG_KOST * RIV_TILLBAKA) };
  }
  return null;
}

// ångra en nylagd väg: rutan blir gräs igen och hela priset kommer tillbaka
export function angraVag(x, y) {
  if (!iKarta(x, y) || !vag[y * W + x] || arPort(x, y)) return 0;
  vag[y * W + x] = 0; sparaVag(); version++; falt.clear();
  S.mynt += VAG_KOST; spara();
  return VAG_KOST;
}

// ---------- vägvisningen ----------
// rutorna där besökarna står när de använder något: vägrutor intill fotytan, framsidan (nedanför) först
export function atkomstRutor(o) {
  const d = KATALOG[o.id], ut = [];
  if (!d) return ut;
  if (harKo(o.id)) { const s = koSlut(o.ko || startKo(o.id, o.x, o.y)); return s ? [s] : []; }
  return runtOm(o);
}
// utgången från en åkattraktion: en väg intill den (inte kön), annars där kön börjar
export function utgang(o) { const r = runtOm(o); return r.length ? r[(Math.random() * r.length) | 0] : koSlut(o.ko); }
function runtOm(o) {
  const d = KATALOG[o.id], ut = [];
  const [w, h] = d.fot;
  for (let i = 0; i < w; i++) if (arVag(o.x + i, o.y + h)) ut.push([o.x + i, o.y + h]);
  if (o.id === 'entre') return [[ENTRE.port, ENTRE.y]];
  for (let j = h - 1; j >= 0; j--) { if (arVag(o.x - 1, o.y + j)) ut.push([o.x - 1, o.y + j]); if (arVag(o.x + w, o.y + j)) ut.push([o.x + w, o.y + j]); }
  for (let i = 0; i < w; i++) if (arVag(o.x + i, o.y - 1)) ut.push([o.x + i, o.y - 1]);
  return ut;
}
// avståndsfält: hur många steg längs vägarna det är till målet från varje vägruta (-1 = går inte att nå)
const falt = new Map();
function bfs(starter) {
  const d = new Int16Array(N).fill(-1), q = new Int32Array(N);
  let a = 0, b = 0;
  for (const [x, y] of starter) { const i = y * W + x; if (d[i] < 0) { d[i] = 0; q[b++] = i; } }
  while (a < b) {
    const i = q[a++], x = i % W, y = (i / W) | 0, v = d[i] + 1;
    if (y > 0 && vag[i - W] && d[i - W] < 0) { d[i - W] = v; q[b++] = i - W; }
    if (y < H - 1 && vag[i + W] && d[i + W] < 0) { d[i + W] = v; q[b++] = i + W; }
    if (x > 0 && vag[i - 1] && d[i - 1] < 0) { d[i - 1] = v; q[b++] = i - 1; }
    if (x < W - 1 && vag[i + 1] && d[i + 1] < 0) { d[i + 1] = v; q[b++] = i + 1; }
  }
  return d;
}
export function faltTill(o) {
  let f = falt.get(o.n);
  if (!f) { f = bfs(atkomstRutor(o)); falt.set(o.n, f); }
  return f;
}
export function faltEntre() {
  let f = falt.get(-1);
  if (!f) { f = bfs([[ENTRE.port, H - 1]]); falt.set(-1, f); }
  return f;
}
export const avst = (f, x, y) => (iKarta(x, y) ? f[y * W + x] : -1);
// nästa ruta mot målet från (x, y): grannen med lägst avstånd (slumpar mellan lika bra)
export function nastaSteg(f, x, y) {
  const har = avst(f, x, y);
  if (har <= 0) return null;
  let bast = null, n = 0;
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
    const v = avst(f, x + dx, y + dy);
    if (v >= 0 && v < har) { n++; if (!bast || Math.random() < 1 / n) bast = [x + dx, y + dy]; }
  }
  return bast;
}
// en slumpad vägruta bredvid (för att vandra omkring)
export function vandra(x, y, fran) {
  const val = [];
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
    const xx = x + dx, yy = y + dy;
    if (arVag(xx, yy) && !(fran && fran[0] === xx && fran[1] === yy)) val.push([xx, yy]);
  }
  if (!val.length) return fran && arVag(fran[0], fran[1]) ? fran : null;
  return val[(Math.random() * val.length) | 0];
}
export const antalVag = () => { let n = 0; for (let i = 0; i < N; i++) n += vag[i]; return n; };
