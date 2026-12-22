// Roller Coaster Builder: Idle – parken på skärmen: kameran (dra för att se mer), marken (gräs, vägar, skog runt om,
// mark som går att köpa), allt som står (sorterat efter fötterna), besökarna, personalen, skräpet, pratbubblorna, natten
// med lampor och ljuspölar, byggförhandsvisningen och fingret på kartan (titta, lägga väg, riva, placera).
// Grafiken kommer från js/gfx/ (Fable, Drömgården-stilen). Saknas en modul ritas enkla lådor.
import { g, V, pek, zon } from './skarm.js';
import { KATALOG, OMRADEN, KARTA, PERS_RADIE } from './data.js';
import { S, klar, turSek } from './lager.js';
import { W, H, arVag, arAgd, objPa, objekt, vagMask, varldVersion, kanPlacera, kanVag, iKarta, koPa, harKo, koMask, koSlut, startKo, ingang, kanKo, hittaObj } from './varld.js';
import { P, attLage } from './sim.js';
import { nattTon, glod } from './natt.js';

const RUTA = 16, M = 4;                       // M = skogens bredd runt kartan, i rutor
export const GFX = { SPR: {}, MARK: null, MENY: {}, FOLK: null, klar: false };
export async function laddaGrafik() {
  const moduler = ['mark', 'dekor', 'akA', 'akB', 'stand', 'folk', 'akC', 'akD', 'standB', 'dekorB'];
  const svar = await Promise.allSettled(moduler.map((m) => import(`./gfx/${m}.js`)));
  svar.forEach((s, i) => {
    if (s.status !== 'fulfilled') { console.warn('grafik saknas:', moduler[i], s.reason?.message); return; }
    const m = s.value;
    if (m.SPRITES) Object.assign(GFX.SPR, m.SPRITES);
    if (m.MARK) GFX.MARK = m.MARK;
    if (m.MENY) GFX.MENY = m.MENY;
    if (m.FOLK) GFX.FOLK = m.FOLK;
  });
  GFX.klar = true;
}

// ---------- kameran ----------
// KAM.x/y = kartans punkt i vyns övre vänstra hörn. Vyn = rutan [vx, vy, vw, vh] på skärmen.
export const KAM = { x: 0, y: 0, x0: null, y0: null, mal: null, vx: 0, vy: 0, vw: 0, vh: 0, start: false };
export function vy(top, bot) {
  KAM.vx = 0; KAM.vy = top; KAM.vw = V.W; KAM.vh = bot - top;
  if (!KAM.start) { KAM.start = true; visaRuta(15.5, 33.5, true); }
}
const minX = () => -M * RUTA + 8, maxX = () => W * RUTA + M * RUTA - 8 - KAM.vw;
const minY = () => -M * RUTA + 8, maxY = () => H * RUTA + M * RUTA - 8 - KAM.vh;
// är skärmen bredare/högre än kartan (datorn) står kartan i mitten och skogen fyller resten
const begr = () => {
  KAM.x = maxX() < minX() ? Math.round((W * RUTA - KAM.vw) / 2) : Math.max(minX(), Math.min(maxX(), KAM.x));
  KAM.y = maxY() < minY() ? Math.round((H * RUTA - KAM.vh) / 2) : Math.max(minY(), Math.min(maxY(), KAM.y));
};
export function visaRuta(tx, ty, direkt = false) {
  const x = tx * RUTA - KAM.vw / 2, y = ty * RUTA - KAM.vh * 0.55;
  if (direkt) { KAM.x = x; KAM.y = y; begr(); KAM.mal = null; } else KAM.mal = [x, y];
}
export const tillSkarm = (x, y) => [Math.round(KAM.vx + x - KAM.x), Math.round(KAM.vy + y - KAM.y)];
export const tillKarta = (sx, sy) => [sx - KAM.vx + KAM.x, sy - KAM.vy + KAM.y];
export const iVyn = (sx, sy) => sx >= KAM.vx && sx < KAM.vx + KAM.vw && sy >= KAM.vy && sy < KAM.vy + KAM.vh;
export const rutaUnder = (sx, sy) => { const [x, y] = tillKarta(sx, sy); return [Math.floor(x / RUTA), Math.floor(y / RUTA)]; };

// ---------- läget: titta, väg, riv eller placera ----------
// flytta = vägläget med ett finger som flyttar kartan i stället för att lägga väg
export const LAGE = { typ: 'titta', id: null, gx: null, gy: null, markerad: null, rivMal: null, koN: null, flytta: false };
let H_ = {};
export const vyHandelser = (h) => { H_ = h; };
export function satLage(typ, id = null) {
  LAGE.typ = typ; LAGE.id = id; LAGE.rivMal = null; LAGE.flytta = false;
  if (typ === 'ko') LAGE.koN = id;
  if (typ === 'pers') { LAGE.persNr = id; LAGE.drag = null; }
  if (typ === 'placera') {
    const d = KATALOG[id], [cx, cy] = [KAM.x + KAM.vw / 2, KAM.y + KAM.vh * 0.5];
    LAGE.gx = Math.round(cx / RUTA - d.fot[0] / 2); LAGE.gy = Math.round(cy / RUTA - d.fot[1] / 2);
    LAGE.fro = (Math.random() * 1000) | 0;
  }
}

let malade = null;   // rutan som senast fick väg medan fingret drogs
function styr(dt) {
  const inne = iVyn(pek.x0, pek.y0);
  // två fingrar flyttar alltid kartan, i alla lägen
  if (pek.tva) {
    if (pek.panX || pek.panY) { KAM.x -= pek.panX; KAM.y -= pek.panY; pek.panX = 0; pek.panY = 0; KAM.mal = null; }
    KAM.x0 = null; KAM.y0 = null; LAGE.drag = null;
    if (malade) { malade = null; H_.dragSlut?.(); }
    begr();
    return;
  }
  // placera personal: håll fingret där hen ska jobba och släpp
  if (LAGE.typ === 'pers') {
    if (pek.ner && inne && !H_.blockerad?.()) {
      LAGE.drag = rutaUnder(pek.x, pek.y); LAGE.dragPx = [pek.x, pek.y]; pek.rullar = true;
      const kant = 18;
      if (pek.x < KAM.vx + kant) KAM.x -= 120 * dt; if (pek.x > KAM.vx + KAM.vw - kant) KAM.x += 120 * dt;
      if (pek.y < KAM.vy + kant) KAM.y -= 120 * dt; if (pek.y > KAM.vy + KAM.vh - kant) KAM.y += 120 * dt;
      begr();
      return;
    }
    if (!pek.ner && LAGE.drag) { const [x, y] = LAGE.drag; LAGE.drag = null; H_.slapp?.(x, y); }
  }
  const malar = ((LAGE.typ === 'vag' && !LAGE.flytta) || LAGE.typ === 'riv' || LAGE.typ === 'ko') && pek.ner && inne && !H_.blockerad?.();
  if (malar && pek.drag) {
    pek.rullar = true;
    const [tx, ty] = rutaUnder(pek.x, pek.y), k = tx + ',' + ty;
    if (k !== malade) { malade = k; if (LAGE.typ === 'vag') H_.vag?.(tx, ty, true); else if (LAGE.typ === 'ko') H_.ko?.(tx, ty, true); else H_.riv?.(tx, ty, true); }
    // kanten: kameran följer med
    const kant = 18;
    if (pek.x < KAM.vx + kant) KAM.x -= 120 * dt; if (pek.x > KAM.vx + KAM.vw - kant) KAM.x += 120 * dt;
    if (pek.y < KAM.vy + kant) KAM.y -= 120 * dt; if (pek.y > KAM.vy + KAM.vh - kant) KAM.y += 120 * dt;
    begr();
    return;
  }
  if (!pek.ner && malade) { malade = null; H_.dragSlut?.(); }
  if (!malar && pek.ner && pek.drag && inne && !H_.blockerad?.()) {
    if (KAM.x0 == null) { KAM.x0 = KAM.x; KAM.y0 = KAM.y; }
    KAM.x = KAM.x0 + (pek.x0 - pek.x); KAM.y = KAM.y0 + (pek.y0 - pek.y); KAM.mal = null; pek.rullar = true;
  } else if (!pek.ner) { KAM.x0 = null; KAM.y0 = null; }
  if (KAM.mal) { KAM.x += (KAM.mal[0] - KAM.x) * Math.min(1, dt * 6); KAM.y += (KAM.mal[1] - KAM.y) * Math.min(1, dt * 6); if (Math.abs(KAM.mal[0] - KAM.x) + Math.abs(KAM.mal[1] - KAM.y) < 1) KAM.mal = null; }
  begr();
}
// ett tryck på kartan
function tryck() {
  const sx = pek.x, sy = pek.y, [mx, my] = tillKarta(sx, sy), [tx, ty] = [Math.floor(mx / RUTA), Math.floor(my / RUTA)];
  if (LAGE.typ === 'vag') { if (!LAGE.flytta) H_.vag?.(tx, ty, false); return; }
  if (LAGE.typ === 'riv') { H_.riv?.(tx, ty, false); return; }
  if (LAGE.typ === 'ko') { H_.ko?.(tx, ty, false); return; }
  // placera personal: ett tryck på en väg räcker (håller fingret kvar en bildruta sköts släppet i styr())
  if (LAGE.typ === 'pers') { if (!LAGE.drag) H_.slapp?.(tx, ty); return; }
  if (LAGE.typ === 'placera') {
    const d = KATALOG[LAGE.id], nx = tx - Math.floor((d.fot[0] - 1) / 2), ny = ty - Math.floor((d.fot[1] - 1) / 2);
    if (nx === LAGE.gx && ny === LAGE.gy) { H_.bekrafta?.(); return; }
    LAGE.gx = nx; LAGE.gy = ny; H_.flyttad?.();
    return;
  }
  // titta: besökare, skräp, sedan det som står (även det som sticker upp ovanför fotytan)
  let bast = null, bd = 9;
  for (const q of P.gaster) { if (q.dold) continue; const d = Math.hypot(q.x - mx, q.y - 8 - my); if (d < bd) { bd = d; bast = q; } }
  if (bast) { H_.gast?.(bast); return; }
  for (const k of P.skrap) if (Math.hypot(k.x - mx, k.y - my) < 7) { H_.plocka?.(k); return; }
  for (const p of P.personal) if (Math.hypot(p.x - mx, p.y - 10 - my) < 9) { H_.personal?.(p); return; }
  // kön eller skylten «ingen kan köa»: bygg kön längre
  const ko = koPa(tx, ty) || skyltPa(tx, ty);
  if (ko) { H_.koTryck?.(ko); return; }
  const o = objPa(tx, ty) || hogtObj(mx, my);
  if (o) { H_.obj?.(o); return; }
  if (iKarta(tx, ty) && !arAgd(tx, ty)) { H_.mark?.(tx, ty); return; }
}
// rutan där skylten «ingen kan köa» står: köns sista ruta (eller ingången om kön är tom) när kön inte når en väg
export function skyltRuta(o) {
  if (!harKo(o.id) || koSlut(o.ko)) return null;
  return o.ko.length ? o.ko[o.ko.length - 1] : ingang(o.id, o.x, o.y);
}
function skyltPa(tx, ty) { for (const o of objekt()) { const r = skyltRuta(o); if (r && r[0] === tx && r[1] === ty) return o; } return null; }
function hogtObj(mx, my) {
  // tryck på ett högt motiv ovanför dess fotyta (pariserhjulet, tornet)
  let bast = null;
  for (const o of objekt()) {
    const d = KATALOG[o.id], s = GFX.SPR[d.gfx], hojd = (s && s.hojd) || 0;
    const x0 = o.x * RUTA, y0 = o.y * RUTA - hojd, x1 = x0 + d.fot[0] * RUTA, y1 = o.y * RUTA;
    if (mx >= x0 && mx < x1 && my >= y0 && my < y1 && (!bast || o.y > bast.y)) bast = o;
  }
  return bast;
}

// ---------- marken (ritas en gång per ändring) ----------
let mark = null, markV = -1, markOmr = '';
function ritaMark() {
  const bw = (W + 2 * M) * RUTA, bh = (H + 2 * M) * RUTA;
  if (!mark) { mark = document.createElement('canvas'); mark.width = bw; mark.height = bh; }
  const k = mark.getContext('2d'); k.imageSmoothingEnabled = false;
  const MK = GFX.MARK;
  for (let ty = -M; ty < H + M; ty++) for (let tx = -M; tx < W + M; tx++) {
    const x = (tx + M) * RUTA, y = (ty + M) * RUTA;
    const ute = !iKarta(tx, ty);
    // vägen ut från entrén fortsätter ner genom skogen
    if (ute && tx === 15 && ty >= H) { MK?.gras ? MK.gras(k, x, y, tx, ty) : fyll(k, x, y, '#86c04a'); MK?.vag ? MK.vag(k, x, y, 5, tx, ty) : fyll(k, x, y, '#e2c27e'); continue; }
    if (ute) { if (MK?.skog) MK.skog(k, x, y, tx, ty, 0); else fyll(k, x, y, '#386c2e'); continue; }
    if (!arAgd(tx, ty)) { if (MK?.ejKopt) MK.ejKopt(k, x, y, tx, ty); else fyll(k, x, y, '#67a63e'); continue; }
    if (MK?.gras) MK.gras(k, x, y, tx, ty); else fyll(k, x, y, (tx + ty) % 2 ? '#86c04a' : '#80bc48');
    if (arVag(tx, ty)) { if (MK?.vag) MK.vag(k, x, y, vagMask(tx, ty), tx, ty); else fyll(k, x, y, '#e2c27e'); }
    const ko = koPa(tx, ty);
    if (ko) { const i = ko.ko.findIndex(([a, b]) => a === tx && b === ty); ritaKoRuta(k, x, y, koMask(ko, i), tx, ty); }
  }
  // staket mellan köpt och inte köpt mark, och små «till salu»-skyltar
  for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
    if (!arAgd(tx, ty)) continue;
    const x = (tx + M) * RUTA, y = (ty + M) * RUTA;
    if (MK?.staket) {
      if (iKarta(tx, ty - 1) && !arAgd(tx, ty - 1)) MK.staket(k, x, y, 'n');
      if (iKarta(tx + 1, ty) && !arAgd(tx + 1, ty)) MK.staket(k, x, y, 'o');
      if (iKarta(tx, ty + 1) && !arAgd(tx, ty + 1)) MK.staket(k, x, y, 's');
      if (iKarta(tx - 1, ty) && !arAgd(tx - 1, ty)) MK.staket(k, x, y, 'v');
    }
  }
  if (MK?.saljskylt) for (const o of OMRADEN) {
    if (S.karta.omr.includes(o.id)) continue;
    const r = Array.isArray(o.r[0]) ? o.r[0] : o.r;
    MK.saljskylt(k, (r[0] + Math.floor(r[2] / 2) + M) * RUTA, (r[1] + Math.floor(r[3] / 2) + M) * RUTA);
  }
  markV = varldVersion(); markOmr = S.karta.omr.join();
}
// skogen utanför kartan, som ett upprepat mönster (8×8 rutor)
let skogP = null;
function skogMonster() {
  if (skogP) return skogP;
  const c = document.createElement('canvas'); c.width = c.height = 8 * RUTA;
  const k = c.getContext('2d'); k.imageSmoothingEnabled = false;
  for (let ty = 0; ty < 8; ty++) for (let tx = 0; tx < 8; tx++) { if (GFX.MARK?.skog) GFX.MARK.skog(k, tx * RUTA, ty * RUTA, tx - 8, ty - 8, 0); else fyll(k, tx * RUTA, ty * RUTA, '#386c2e'); }
  skogP = g.createPattern(c, 'repeat');
  return skogP;
}
function ritaKoRuta(k, x, y, mask, tx, ty) {
  const MK = GFX.MARK;
  if (MK?.ko) { MK.ko(k, x, y, mask, tx, ty); return; }
  if (MK?.vag) MK.vag(k, x, y, mask, tx, ty); else fyll(k, x, y, '#e2c27e');
  k.fillStyle = 'rgba(90,110,160,0.35)'; k.fillRect(x + 1, y + 1, RUTA - 2, RUTA - 2);
  k.fillStyle = '#c23e3a';
  if (!(mask & 2)) k.fillRect(x + RUTA - 2, y + 2, 1, RUTA - 4);
  if (!(mask & 8)) k.fillRect(x + 1, y + 2, 1, RUTA - 4);
  if (!(mask & 1)) k.fillRect(x + 2, y + 1, RUTA - 4, 1);
  if (!(mask & 4)) k.fillRect(x + 2, y + RUTA - 2, RUTA - 4, 1);
}
// pilen vid ingången och skylten när kön inte når någon väg
function ritaPil(x, y, t) {
  const MK = GFX.MARK;
  if (MK?.koPil) { MK.koPil(g, x, y, t); return; }
  const b = Math.round(Math.sin(t * 4)), cx = x + 8;
  g.fillStyle = '#2a1c1e'; g.fillRect(cx - 5, y + 6 + b, 11, 2); g.fillRect(cx - 2, y + 7 + b, 5, 6);
  g.fillStyle = '#fff8ec'; g.fillRect(cx - 4, y + 6 + b, 9, 1); g.fillRect(cx - 3, y + 5 + b, 7, 1); g.fillRect(cx - 1, y + 3 + b, 3, 2); g.fillRect(cx - 1, y + 7 + b, 3, 5);
}
function ritaSkylt(x, y, t) {
  const MK = GFX.MARK;
  if (MK?.ingenKo) { MK.ingenKo(g, x, y, t); return; }
  const r = 7 + (Math.sin(t * 6) > 0.6 ? 1 : 0);
  g.fillStyle = '#c23e3a'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff8ec'; g.beginPath(); g.arc(x, y, r - 2, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#2a1c1e'; g.fillRect(x - 1, y - 4, 3, 3); g.fillRect(x - 2, y - 1, 5, 5);
  g.fillStyle = '#c23e3a'; for (let i = -4; i <= 4; i++) g.fillRect(x + i, y - i, 2, 1);
}
function fyll(k, x, y, f) { k.fillStyle = f; k.fillRect(x, y, RUTA, RUTA); }

// ---------- figurerna ----------
function ritaGast(q, sx, sy, t) {
  const F = GFX.FOLK;
  if (F) { F.gast(g, sx, sy, q.t, { fro: q.fro, dir: q.dir, gar: q.gar, item: q.item, ballong: q.ballong, gron: q.gron, sitter: q.sitter, natt: P.natt }); return; }
  g.fillStyle = '#e8604c'; g.fillRect(sx - 3, sy - 12, 6, 12);
}
function ritaPersonal(p, sx, sy, t) {
  const F = GFX.FOLK;
  if (!F) { g.fillStyle = p.typ === 'stadare' ? '#4c8a36' : p.typ === 'mekaniker' ? '#3d6cb8' : '#c98e52'; g.fillRect(sx - 4, sy - 16, 8, 16); return; }
  const L = { fro: p.fro ?? p.nr, dir: p.dir, gar: p.gar, handling: p.handling, natt: P.natt };
  if (p.typ === 'maskot') F.maskot(g, sx, sy, p.t, p.kostym || 'bjorn', L); else F.personal(g, sx, sy, p.t, p.typ, L);
  // ett litet märke över huvudet så att personalen syns bland besökarna (hoppar när hen just placerats)
  const hy = sy - (p.typ === 'maskot' ? 30 : 25) - (p.hopp > 0 ? Math.round(Math.abs(Math.sin(p.hopp * 12)) * 3) : 0);
  const f = p.typ === 'stadare' ? '#86c04a' : p.typ === 'mekaniker' ? '#5a8ee0' : '#f6a050';
  g.fillStyle = '#2a1c1e'; g.fillRect(sx - 2, hy - 1, 5, 5); g.fillRect(sx - 1, hy - 2, 3, 7); g.fillRect(sx - 3, hy, 7, 3);
  g.fillStyle = f; g.fillRect(sx - 1, hy, 3, 3); g.fillRect(sx - 2, hy + 1, 5, 1); g.fillRect(sx, hy - 1, 1, 5);
  g.fillStyle = '#fff8ec'; g.fillRect(sx - 1, hy, 1, 1);
}

// ---------- en bildruta av parken ----------
const ljusLista = [], lampLista = [], animT = new Map();
let ramDt = 0;
export function rita(t, dt) {
  ramDt = dt;
  styr(dt);
  zon('karta', KAM.vx, KAM.vy, KAM.vw, KAM.vh, tryck, { ljud: null, nyp: 0 });
  if (!GFX.klar) return;
  if (!mark || markV !== varldVersion() || markOmr !== S.karta.omr.join()) ritaMark();
  g.save();
  g.beginPath(); g.rect(KAM.vx, KAM.vy, KAM.vw, KAM.vh); g.clip();
  const ox = Math.round(KAM.vx - KAM.x), oy = Math.round(KAM.vy - KAM.y);
  if (ox - M * RUTA > KAM.vx || oy - M * RUTA > KAM.vy || ox + (W + M) * RUTA < KAM.vx + KAM.vw || oy + (H + M) * RUTA < KAM.vy + KAM.vh) {
    const p = skogMonster();
    if (p) { p.setTransform(new DOMMatrix().translate(ox, oy)); g.fillStyle = p; g.fillRect(KAM.vx, KAM.vy, KAM.vw, KAM.vh); }
  }
  g.drawImage(mark, ox - M * RUTA, oy - M * RUTA);
  // rutnätet i byggläget
  if (LAGE.typ !== 'titta') rutnat(ox, oy);
  // pilen vid varje ingång (under besökarna som står först i kön)
  for (const o of objekt()) {
    if (!harKo(o.id)) continue;
    if (o.ko.length) ritaPil(ox + o.ko[0][0] * RUTA, oy + o.ko[0][1] * RUTA, t);
    else ritaPil(ox + ingang(o.id, o.x, o.y)[0] * RUTA, oy + ingang(o.id, o.x, o.y)[1] * RUTA, t);
  }

  // skräpet
  const F = GFX.FOLK;
  for (const k of P.skrap) { const sx = ox + k.x, sy = oy + k.y; if (sx > KAM.vx - 8 && sx < KAM.vx + KAM.vw + 8 && sy > KAM.vy - 8 && sy < KAM.vy + KAM.vh + 8) { if (F) F.skrap(g, sx, sy, k.typ); else { g.fillStyle = '#fff8ec'; g.fillRect(sx - 1, sy - 1, 3, 2); } } }
  // allt som står, besökarna och personalen sorteras efter fötterna
  const lista = [], nu = Date.now(), natt = P.natt;
  ljusLista.length = 0; lampLista.length = 0;
  for (const o of objekt()) {
    const d = KATALOG[o.id]; if (!d) continue;
    const s = GFX.SPR[d.gfx], hojd = (s && s.hojd) || 24;
    const x = ox + o.x * RUTA, y = oy + o.y * RUTA, w = d.fot[0] * RUTA, h = d.fot[1] * RUTA;
    if (x + w + 8 < KAM.vx || x - 8 > KAM.vx + KAM.vw || y + h + 8 < KAM.vy || y - hojd - 8 > KAM.vy + KAM.vh) continue;
    lista.push({ y: y + h, f: () => ritaObj(o, d, s, x, y, t, nu, natt) });
  }
  for (const q of P.gaster) {
    if (q.dold) continue;
    const sx = ox + Math.round(q.sitter ? q.sx : q.x), sy = oy + Math.round(q.sitter ? q.sy : q.y);
    if (sx < KAM.vx - 12 || sx > KAM.vx + KAM.vw + 12 || sy < KAM.vy - 4 || sy > KAM.vy + KAM.vh + 40) continue;
    lista.push({ y: sy + (q.sitter ? 2 : 0), f: () => ritaGast(q, sx, sy, t) });
  }
  for (const p of P.personal) {
    const sx = ox + Math.round(p.x), sy = oy + Math.round(p.y);
    if (sx < KAM.vx - 14 || sx > KAM.vx + KAM.vw + 14 || sy < KAM.vy - 4 || sy > KAM.vy + KAM.vh + 40) continue;
    lista.push({ y: sy, f: () => ritaPersonal(p, sx, sy, t) });
  }
  lista.sort((a, b) => a.y - b.y);
  for (const e of lista) e.f();
  // köerna: pilen vid ingången, skylten där kön inte når en väg, och nästa möjliga ruta i köläget
  if (LAGE.typ === 'ko') ritaKoLage(ox, oy, t);
  if (LAGE.typ === 'pers') ritaPersLage(ox, oy, t);
  for (const o of objekt()) { const r = skyltRuta(o); if (r) skyltLista.push([ox + r[0] * RUTA + 8, oy + r[1] * RUTA + 2]); }
  // förhandsvisningen
  if (LAGE.typ === 'placera') ritaSpoke(ox, oy, t);
  if (LAGE.typ === 'riv' && LAGE.rivMal) { const [rx, ry, rw, rh] = LAGE.rivMal; g.globalAlpha = 0.35 + 0.15 * Math.sin(t * 8); g.fillStyle = '#e8604c'; g.fillRect(ox + rx * RUTA, oy + ry * RUTA, rw * RUTA, rh * RUTA); g.globalAlpha = 1; }
  // natten: mörkret, ljuspölarna och det som lyser
  if (natt > 0.02) {
    nattTon(g, V.W, V.H, P.ton);
    for (const l of ljusLista) glod(g, l[0], l[1], l[2], l[3], (l[4] == null ? 1 : l[4]) * Math.min(1, natt * 1.4));
    for (const f of lampLista) { try { f(); } catch (e) { void e; } }
  }
  // det som ska synas ovanpå även på natten: bubblorna, trasigt, flygande ballonger
  if (F) {
    for (const q of P.gaster) if (q.bubbla && !q.dold) { const sx = ox + Math.round(q.sitter ? q.sx : q.x), sy = oy + Math.round(q.sitter ? q.sy : q.y); F.bubbla(g, sx, sy - (F.HOJD || 18) - 2, q.bubbla.ik); }
    for (const f of P.flyg) F.ballongFlyg(g, ox + f.x, oy + f.y - f.t * 22, f.t, f.farg);
  }
  for (const [sx, sy] of skyltLista) ritaSkylt(sx, sy, t);
  skyltLista.length = 0;
  for (const o of objekt()) {
    const a = P.att.get(o.n); if (!a || !a.trasig) continue;
    const d = KATALOG[o.id], s = GFX.SPR[d.gfx], x = ox + o.x * RUTA + d.fot[0] * 8, y = oy + o.y * RUTA - Math.min(30, (s && s.hojd) || 10);
    if (F) { F.rok(g, x, y + 6, t); F.verktyg(g, x, y - 6, t); }
    if (a.laga > 0) { g.fillStyle = '#2a1c1e'; g.fillRect(x - 13, y + 12, 26, 4); g.fillStyle = '#86c04a'; g.fillRect(x - 12, y + 13, Math.round(24 * (1 - a.laga / 8)), 2); }
  }
  g.restore();
}
function ritaObj(o, d, s, x, y, t, nu, natt) {
  const fw = d.fot[0], fh = d.fot[1];
  if (!klar(o, nu)) {
    const del = o.klar && d.tid ? 1 - (o.klar - nu) / (d.tid * 1000) : 1;
    if (GFX.FOLK) GFX.FOLK.bygge(g, x, y, fw, fh, t, Math.max(0, Math.min(1, del)));
    else { g.fillStyle = '#c98e52'; g.fillRect(x, y, fw * RUTA, fh * RUTA); }
    return;
  }
  const a = P.att.get(o.n);
  const L = { kor: a && a.fas === 'kor' ? 1 : 0, fas: a && a.fas === 'kor' ? Math.max(0, Math.min(1, 1 - a.t / Math.max(0.1, turSek(o)))) : 0, trasig: !!(a && a.trasig), natt,
    akare: a ? a.aker.length : 0, niva: o.niva, fro: o.fro || o.n, full: (P.korgar.get(o.n) || 0) >= 5, guld: !!o.guld };
  if (!s) { g.fillStyle = d.kat === 'ak' ? '#c23e3a' : d.kat === 'dekor' ? '#4c8a36' : '#d8a030'; g.fillRect(x + 1, y + 1, fw * RUTA - 2, fh * RUTA - 2); return; }
  // tiden för rörelsen: står attraktionen still fryser snurret där det var
  let at = animT.get(o.n) || 0;
  if (L.kor) { at += ramDt; animT.set(o.n, at); }
  const tt = KATALOG[o.id].kat === 'ak' ? at : t;
  try { s.rita(g, x, y, tt, L); } catch (e) { void e; }
  if (natt > 0.02) {
    if (s.ljus) try { for (const l of s.ljus(tt, L) || []) ljusLista.push([x + l[0], y + l[1], l[2], l[3], l[4]]); } catch (e) { void e; }
    if (s.lampor) lampLista.push(() => s.lampor(g, x, y, tt, L));
  }
}
function rutnat(ox, oy) {
  g.fillStyle = 'rgba(255,248,236,0.10)';
  const x0 = Math.max(0, Math.floor(KAM.x / RUTA)), y0 = Math.max(0, Math.floor(KAM.y / RUTA));
  const x1 = Math.min(W, Math.ceil((KAM.x + KAM.vw) / RUTA)), y1 = Math.min(H, Math.ceil((KAM.y + KAM.vh) / RUTA));
  for (let ty = y0; ty < y1; ty++) for (let tx = x0; tx < x1; tx++) if (arAgd(tx, ty)) { g.fillRect(ox + tx * RUTA, oy + ty * RUTA, RUTA, 1); g.fillRect(ox + tx * RUTA, oy + ty * RUTA, 1, RUTA); }
  if (LAGE.typ === 'vag' && !LAGE.flytta && !pek.tva && pek.ner && iVyn(pek.x, pek.y)) {
    const [tx, ty] = rutaUnder(pek.x, pek.y);
    g.fillStyle = kanVag(tx, ty) || arVag(tx, ty) ? 'rgba(168,214,90,0.45)' : 'rgba(232,96,76,0.45)';
    g.fillRect(ox + tx * RUTA, oy + ty * RUTA, RUTA, RUTA);
  }
}
const skyltLista = [];
// placera personal: vägarna där hen får stå lyser gult, arbetsområdet runt platsen grönt, och figuren hänger under fingret
function ritaPersLage(ox, oy, t) {
  const p = P.personal.find((q) => q.nr === LAGE.persNr) || S.personal.find((q) => q.nr === LAGE.persNr);
  if (!p) return;
  if (!LAGE.drag) {
    const x0 = Math.max(0, Math.floor(KAM.x / RUTA)), y0 = Math.max(0, Math.floor(KAM.y / RUTA));
    const x1 = Math.min(W, Math.ceil((KAM.x + KAM.vw) / RUTA)), y1 = Math.min(H, Math.ceil((KAM.y + KAM.vh) / RUTA));
    g.globalAlpha = 0.5 + 0.2 * Math.sin(t * 5); g.fillStyle = '#ffe85a';
    for (let ty = y0; ty < y1; ty++) for (let tx = x0; tx < x1; tx++) if (arVag(tx, ty)) g.fillRect(ox + tx * RUTA + 1, oy + ty * RUTA + 1, RUTA - 2, RUTA - 2);
    g.globalAlpha = 1;
  }
  const mitt = LAGE.drag || p.hem;
  if (mitt) {
    const ok = arVag(mitt[0], mitt[1]);
    g.globalAlpha = ok ? 0.3 : 0.2; g.fillStyle = ok ? '#a8d65a' : '#e8604c';
    for (let y = mitt[1] - PERS_RADIE; y <= mitt[1] + PERS_RADIE; y++) for (let x = mitt[0] - PERS_RADIE; x <= mitt[0] + PERS_RADIE; x++) {
      if (!arVag(x, y) || Math.hypot(x - mitt[0], y - mitt[1]) > PERS_RADIE) continue;
      g.fillRect(ox + x * RUTA, oy + y * RUTA, RUTA, RUTA);
    }
    g.globalAlpha = 0.6 + 0.3 * Math.sin(t * 6); g.fillStyle = ok ? '#fff8ec' : '#e8604c';
    const x0 = ox + mitt[0] * RUTA, y0 = oy + mitt[1] * RUTA;
    g.fillRect(x0, y0, RUTA, 1); g.fillRect(x0, y0 + RUTA - 1, RUTA, 1); g.fillRect(x0, y0, 1, RUTA); g.fillRect(x0 + RUTA - 1, y0, 1, RUTA);
    g.globalAlpha = 1;
  }
  if (LAGE.drag && LAGE.dragPx) {
    const L = { ...p, dir: 0, gar: true, handling: null, t: t * 1.5 };
    ritaPersonal(L, Math.round(LAGE.dragPx[0]), Math.round(LAGE.dragPx[1]) - 6, t);
  }
}
function ritaKoLage(ox, oy, t) {
  const o = hittaObj(LAGE.koN); if (!o) return;
  const blink = 0.35 + 0.2 * Math.sin(t * 6);
  // köns rutor lyser svagt, nästa möjliga rutor grönt
  g.globalAlpha = 0.25; g.fillStyle = '#fff8ec';
  for (const [x, y] of o.ko) g.fillRect(ox + x * RUTA, oy + y * RUTA, RUTA, RUTA);
  g.globalAlpha = blink; g.fillStyle = '#a8d65a';
  const [lx, ly] = o.ko.length ? o.ko[o.ko.length - 1] : ingang(o.id, o.x, o.y);
  const kand = o.ko.length ? [[lx, ly - 1], [lx + 1, ly], [lx, ly + 1], [lx - 1, ly]] : [[lx, ly]];
  for (const [x, y] of kand) if (kanKo(o, x, y)) g.fillRect(ox + x * RUTA + 1, oy + y * RUTA + 1, RUTA - 2, RUTA - 2);
  g.globalAlpha = 1;
}
function ritaSpoke(ox, oy, t) {
  const d = KATALOG[LAGE.id], s = GFX.SPR[d.gfx], k = kanPlacera(LAGE.id, LAGE.gx, LAGE.gy);
  const x = ox + LAGE.gx * RUTA, y = oy + LAGE.gy * RUTA, w = d.fot[0] * RUTA, h = d.fot[1] * RUTA;
  const ok = k.ok || k.varfor === 'mynt';
  g.globalAlpha = 0.5;
  g.fillStyle = ok ? (k.vagOk === false ? '#f6d050' : '#a8d65a') : '#e8604c';
  g.fillRect(x, y, w, h);
  // kön som följer med: två rutor framför ingången, med pilen och skylten om den inte når en väg
  if (harKo(LAGE.id)) {
    const ko = startKo(LAGE.id, LAGE.gx, LAGE.gy), slut = koSlut(ko);
    g.globalAlpha = 0.8;
    ko.forEach(([tx, ty], i) => {
      let m = i === 0 ? 1 : 0;
      if (i > 0) m |= 1; if (i < ko.length - 1) m |= 4;
      if (i === ko.length - 1 && slut) m |= slut[1] > ty ? 4 : slut[0] > tx ? 2 : slut[0] < tx ? 8 : 0;
      ritaKoRuta(g, ox + tx * RUTA, oy + ty * RUTA, m, tx, ty);
      if (!ok) { g.fillStyle = 'rgba(232,96,76,0.5)'; g.fillRect(ox + tx * RUTA, oy + ty * RUTA, RUTA, RUTA); }
    });
    g.globalAlpha = 1;
    ritaPil(ox + ko[0][0] * RUTA, oy + ko[0][1] * RUTA, t);
    if (ok && !slut) skyltLista.push([ox + ko[ko.length - 1][0] * RUTA + 8, oy + ko[ko.length - 1][1] * RUTA + 2]);
  }
  g.globalAlpha = 0.75 + 0.15 * Math.sin(t * 6);
  if (s) try { s.rita(g, x, y, t, { kor: 0, fas: 0, trasig: false, natt: 0, akare: 0, niva: 1, fro: LAGE.fro, full: false }); } catch (e) { void e; }
  g.globalAlpha = 1;
  // ram med hörn
  g.fillStyle = ok ? '#fff8ec' : '#ff9a84';
  for (const [cx, cy] of [[x, y], [x + w - 4, y], [x, y + h - 1], [x + w - 4, y + h - 1]]) g.fillRect(cx, cy, 4, 1);
  for (const [cx, cy] of [[x, y], [x + w - 1, y], [x, y + h - 4], [x + w - 1, y + h - 4]]) g.fillRect(cx, cy, 1, 4);
}
export const spokeLage = () => (LAGE.typ === 'placera' ? kanPlacera(LAGE.id, LAGE.gx, LAGE.gy) : null);
export const mittPa = (o) => { const d = KATALOG[o.id]; return [o.x * RUTA + d.fot[0] * 8, o.y * RUTA + d.fot[1] * 8]; };
void attLage; void KARTA;
