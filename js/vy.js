// Roller Coaster Builder: Idle – parken på skärmen: kameran (dra för att se mer), marken (gräs, vägar, skog runt om,
// mark som går att köpa), allt som står (sorterat efter fötterna), besökarna, personalen, skräpet, pratbubblorna, natten
// med lampor och ljuspölar, byggförhandsvisningen och fingret på kartan (titta, lägga väg, riva, placera).
// Grafiken kommer från js/gfx/ (Fable, Drömgården-stilen). Saknas en modul ritas enkla lådor.
import { g as skarmG, cv, V, pek, zon, nypBas } from './skarm.js';
import { SAS, KATALOG, OMRADEN, KARTA, PERS_RADIE, LAGA_AUTO_SEK, LAGA_SJALV_SEK } from './data.js';
import { paBesok, S, klar, turSek, ager } from './lager.js';
import { W, H, arVag, arAgd, objPa, objekt, vagMask, varldVersion, kanPlacera, kanFlytta, kanVag, iKarta, arVatten, sparPa, bastaPlats, atkomstRutor, koPa, harKo, koMask, koSlut, startKo, ingang, kanKo, hittaObj } from './varld.js';
import { P, attLage, satSort } from './sim.js';
import { nattTon, glod } from './natt.js';
import { bana, banKlar, lage as tagLage, vid as tagVid, forstaRuta, sistaRuta } from './bana.js';

const RUTA = 16, M = 4;                       // M = skogens bredd runt kartan, i rutor
// duken som parken ritas på just nu: spelets duk, eller zoomduken under den när kartan är utzoomad
let g = skarmG;
export const GFX = { SPR: {}, MARK: null, MENY: {}, FOLK: null, VATTEN: null, SAND: null, TORR: null, BANA: null, klar: false };
const UTAN_NIVA = new Set();   // motiven som inte själva ritar nivå 5 och 10: de får flaggor, lampor och guldkant här
export async function laddaGrafik() {
  const moduler = ['mark', 'dekor', 'akA', 'akB', 'stand', 'folk', 'akC', 'akD', 'standB', 'dekorB', 'sasong', 'vatten', 'bana'];
  const svar = await Promise.allSettled(moduler.map((m) => import(`./gfx/${m}.js`)));
  svar.forEach((s, i) => {
    if (s.status !== 'fulfilled') { console.warn('grafik saknas:', moduler[i], s.reason?.message); return; }
    const m = s.value;
    if (m.SPRITES) { Object.assign(GFX.SPR, m.SPRITES); if (['akA', 'akB', 'stand'].includes(moduler[i])) for (const k of Object.keys(m.SPRITES)) UTAN_NIVA.add(k); }
    if (m.MARK) GFX.MARK = m.MARK;
    if (m.MENY) GFX.MENY = m.MENY;
    if (m.FOLK) GFX.FOLK = m.FOLK;
    for (const k of ['VATTEN', 'SAND', 'TORR', 'BANA']) if (m[k]) GFX[k] = m[k];
  });
  if (GFX.FOLK?.sort) satSort((fro) => GFX.FOLK.sort(fro));
  GFX.klar = true;
}

// ---------- kameran ----------
// KAM.x/y = kartans punkt i vyns övre vänstra hörn. Vyn = rutan [vx, vy, vw, vh] på skärmen, i spelets bildpunkter.
// Zoomen: kartan ritas med KAM.zs skärmpixlar per kartbildpunkt, alltid ett heltal så att pixlarna förblir skarpa.
// Nära är zs = V.S (som resten av spelet). Hela parken (KAM.ut) är den största heltalsskalan där hela kartan får plats.
// Bytet går ett heltalssteg i taget, så att det glider utan att en enda bildruta blir suddig.
// fart = kartan glider vidare efter ett svep och bromsar (kartbildpunkter per sekund), svep = farten medan fingret drar.
export const KAM = { x: 0, y: 0, x0: null, y0: null, mal: null, vx: 0, vy: 0, vw: 0, vh: 0, start: false, zs: 0, ut: false, zT: 0, ankare: null, fart: null, svep: null, forra: null };
export function vy(top, bot) {
  KAM.vx = 0; KAM.vy = top; KAM.vw = V.W; KAM.vh = bot - top;
  if (!KAM.start) { KAM.start = true; visaRuta(15.5, 33.5, true); }
}
export const kanZooma = () => V.S > 1;
// zoomen för hela parken, i skärmpixlar per kartbildpunkt
export function zsUt() {
  const f = Math.floor(Math.min((KAM.vw * V.S) / (W * RUTA), (KAM.vh * V.S) / (H * RUTA)));
  return Math.max(1, Math.min(V.S - 1, f));
}
const zsMal = () => (KAM.ut && kanZooma() ? zsUt() : V.S);
// skärmens bildpunkter per kartbildpunkt (1 nära, mindre utzoomat)
export const zf = () => (KAM.zs || V.S) / V.S;
export const utzoomad = () => KAM.ut;
// zooma ut till hela parken (ut = true) eller in igen, kring punkten (sx, sy) på skärmen
export function zooma(ut, sx, sy) {
  if (!kanZooma()) return;
  KAM.ut = !!ut; KAM.fart = null; KAM.x0 = null; KAM.y0 = null;
  KAM.ankare = [sx == null ? KAM.vx + KAM.vw / 2 : sx, sy == null ? KAM.vy + KAM.vh / 2 : sy];
}
function zoomSteg() {
  if (!KAM.zs || KAM.zs > V.S || (!KAM.ut && KAM.zs !== V.S && !KAM.ankare && !KAM.mal)) KAM.zs = V.S;
  const mal = zsMal();
  if (KAM.zs === mal) { KAM.ankare = null; return; }
  const nu = performance.now();
  if (nu - KAM.zT < 45) return;
  KAM.zT = nu;
  const [sx, sy] = KAM.ankare || [KAM.vx + KAM.vw / 2, KAM.vy + KAM.vh / 2], [wx, wy] = tillKarta(sx, sy);
  KAM.zs += mal > KAM.zs ? 1 : -1;
  // punkten under fingrarna (eller mitten) står still medan skalan byts, om inte kameran redan är på väg någonstans
  if (!KAM.mal) { KAM.x = wx - (sx - KAM.vx) / zf(); KAM.y = wy - (sy - KAM.vy) / zf(); }
  begr();
}
// vyns storlek i kartbildpunkter
const vwK = () => KAM.vw / zf(), vhK = () => KAM.vh / zf();
const minX = () => -M * RUTA + 8, maxX = () => W * RUTA + M * RUTA - 8 - vwK();
const minY = () => -M * RUTA + 8, maxY = () => H * RUTA + M * RUTA - 8 - vhK();
// är skärmen bredare/högre än kartan (datorn, eller hela parken) står kartan i mitten och skogen fyller resten
const begr = () => {
  KAM.x = maxX() < minX() ? Math.round((W * RUTA - vwK()) / 2) : Math.max(minX(), Math.min(maxX(), KAM.x));
  KAM.y = maxY() < minY() ? Math.round((H * RUTA - vhK()) / 2) : Math.max(minY(), Math.min(maxY(), KAM.y));
};
export function visaRuta(tx, ty, direkt = false) {
  // målet räknas för zoomen kameran är på väg till
  const z = zsMal() / V.S, x = tx * RUTA - KAM.vw / z / 2, y = ty * RUTA - (KAM.vh / z) * 0.55;
  KAM.fart = null;
  if (direkt) { KAM.zs = zsMal(); KAM.ankare = null; KAM.x = x; KAM.y = y; begr(); KAM.mal = null; } else KAM.mal = [x, y];
}
// 🏠: tillbaka till entrén, nära
export function tillEntren() {
  const e = objekt().find((o) => o.id === 'entre');
  KAM.ut = false; KAM.ankare = null;
  if (e) { const d = KATALOG.entre; visaRuta(e.x + d.fot[0] / 2, e.y + d.fot[1] / 2 - 1.5); } else visaRuta(15.5, 33.5);
}
export const tillSkarm = (x, y) => { const z = zf(); return [Math.round(KAM.vx + (x - KAM.x) * z), Math.round(KAM.vy + (y - KAM.y) * z)]; };
export const tillKarta = (sx, sy) => { const z = zf(); return [(sx - KAM.vx) / z + KAM.x, (sy - KAM.vy) / z + KAM.y]; };
export const iVyn = (sx, sy) => sx >= KAM.vx && sx < KAM.vx + KAM.vw && sy >= KAM.vy && sy < KAM.vy + KAM.vh;
export const rutaUnder = (sx, sy) => { const [x, y] = tillKarta(sx, sy); return [Math.floor(x / RUTA), Math.floor(y / RUTA)]; };

// ---------- läget: titta, väg, riv eller placera ----------
// flytta = vägläget med ett finger som flyttar kartan i stället för att lägga väg
// flyttN = placeringsläget flyttar ett åk som redan står i parken (objektets nummer) i stället för att bygga ett nytt
export const LAGE = { typ: 'titta', id: null, gx: null, gy: null, markerad: null, rivMal: null, koN: null, flytta: false, flyttN: null };
let H_ = {};
export const vyHandelser = (h) => { H_ = h; };
export function satLage(typ, id = null, flyttN = null) {
  LAGE.typ = typ; LAGE.id = id; LAGE.rivMal = null; LAGE.flytta = false; LAGE.flyttN = typ === 'placera' ? flyttN : null;
  if (typ === 'ko' || typ === 'spar') LAGE.koN = id;
  if (typ === 'pers') { LAGE.persNr = id; LAGE.drag = null; }
  if (typ === 'placera') {
    const d = KATALOG[id], [cx, cy] = [KAM.x + vwK() / 2, KAM.y + vhK() * 0.5];
    LAGE.gx = Math.round(cx / RUTA - d.fot[0] / 2); LAGE.gy = Math.round(cy / RUTA - d.fot[1] / 2);
    LAGE.fro = (Math.random() * 1000) | 0;
    const p = flyttN == null && KATALOG[id].kat !== 'dekor' && bastaPlats(id, cx / RUTA, cy / RUTA);
    if (p) { LAGE.gx = p[0]; LAGE.gy = p[1]; if (!iVyn(...tillSkarm(p[0] * RUTA + 8, p[1] * RUTA + 8))) visaRuta(p[0] + d.fot[0] / 2, p[1] + d.fot[1] / 2); }
    const o = flyttN != null && hittaObj(flyttN);
    if (o) { LAGE.gx = o.x; LAGE.gy = o.y; LAGE.fro = o.fro ?? o.n; }
  }
}

let malade = null;   // rutan som senast fick väg medan fingret drogs
// glider kartan vidare efter ett svep? Inte i lägena där fingret lägger väg, river, drar kö eller placerar personal.
const glider = () => LAGE.typ === 'titta' || LAGE.typ === 'mark' || LAGE.typ === 'placera' || (LAGE.typ === 'vag' && LAGE.flytta);
function styr(dt) {
  zoomSteg();
  const inne = iVyn(pek.x0, pek.y0), z = zf();
  // ett finger på skärmen stoppar glidningen, och fingret som stoppade den trycker inte på något
  if (pek.ner && KAM.fart) { if (Math.hypot(KAM.fart[0], KAM.fart[1]) > 40) pek.rullar = true; KAM.fart = null; }
  // två fingrar flyttar alltid kartan, i alla lägen, och nyper man zoomar den
  if (pek.tva) {
    if (pek.panX || pek.panY) { KAM.x -= pek.panX / z; KAM.y -= pek.panY / z; pek.panX = 0; pek.panY = 0; KAM.mal = null; }
    if (kanZooma() && pek.nyp < 0.75 && !KAM.ut) { zooma(true, pek.mx, pek.my); nypBas(); }
    else if (pek.nyp > 1.33 && KAM.ut) { zooma(false, pek.mx, pek.my); nypBas(); }
    KAM.x0 = null; KAM.y0 = null; KAM.svep = null; LAGE.drag = null;
    if (malade) { malade = null; H_.dragSlut?.(); }
    begr();
    return;
  }
  // placera personal: håll fingret där hen ska jobba och släpp
  if (LAGE.typ === 'pers') {
    if (pek.ner && inne && !H_.blockerad?.()) {
      LAGE.drag = rutaUnder(pek.x, pek.y); LAGE.dragPx = [pek.x, pek.y]; pek.rullar = true;
      const kant = 18;
      if (pek.x < KAM.vx + kant) KAM.x -= (120 * dt) / z; if (pek.x > KAM.vx + KAM.vw - kant) KAM.x += (120 * dt) / z;
      if (pek.y < KAM.vy + kant) KAM.y -= (120 * dt) / z; if (pek.y > KAM.vy + KAM.vh - kant) KAM.y += (120 * dt) / z;
      begr();
      return;
    }
    if (!pek.ner && LAGE.drag) { const [x, y] = LAGE.drag; LAGE.drag = null; H_.slapp?.(x, y); }
  }
  const malar = ((LAGE.typ === 'vag' && !LAGE.flytta) || LAGE.typ === 'riv' || LAGE.typ === 'ko' || (LAGE.typ === 'spar' && !LAGE.flytta)) && pek.ner && inne && !H_.blockerad?.();
  if (malar && pek.drag) {
    pek.rullar = true;
    // alla rutor mellan förra läget och fingret tas med, ruta för ruta, så att ett snabbt drag inte hoppar över någon
    const [mx, my] = rutaUnder(pek.x, pek.y), steg = [];
    let [tx, ty] = malade || rutaUnder(pek.x0, pek.y0);
    if (!malade) steg.push([tx, ty]);
    while ((tx !== mx || ty !== my) && steg.length < 60) { if (Math.abs(mx - tx) >= Math.abs(my - ty)) tx += Math.sign(mx - tx); else ty += Math.sign(my - ty); steg.push([tx, ty]); }
    for ([tx, ty] of steg) { malade = [tx, ty]; if (LAGE.typ === 'vag') H_.vag?.(tx, ty, true); else if (LAGE.typ === 'ko') H_.ko?.(tx, ty, true); else if (LAGE.typ === 'spar') H_.spar?.(tx, ty, true); else H_.riv?.(tx, ty, true); }
    // kanten: kameran följer med
    const kant = 18;
    if (pek.x < KAM.vx + kant) KAM.x -= (120 * dt) / z; if (pek.x > KAM.vx + KAM.vw - kant) KAM.x += (120 * dt) / z;
    if (pek.y < KAM.vy + kant) KAM.y -= (120 * dt) / z; if (pek.y > KAM.vy + KAM.vh - kant) KAM.y += (120 * dt) / z;
    begr();
    return;
  }
  if (!pek.ner && malade) { malade = null; H_.dragSlut?.(); }
  if (!malar && pek.ner && pek.drag && inne && !H_.blockerad?.()) {
    if (KAM.x0 == null) { KAM.x0 = KAM.x; KAM.y0 = KAM.y; KAM.svep = [0, 0]; KAM.forra = [KAM.x, KAM.y]; }
    KAM.x = KAM.x0 + (pek.x0 - pek.x) / z; KAM.y = KAM.y0 + (pek.y0 - pek.y) / z; KAM.mal = null; pek.rullar = true;
    begr();
    // farten mäts per bildruta och jämnas ut, så att ett finger som stannat före släppet inte kastar iväg kartan
    if (dt > 0 && KAM.svep) {
      const k = 0.45;
      KAM.svep[0] = KAM.svep[0] * (1 - k) + ((KAM.x - KAM.forra[0]) / dt) * k;
      KAM.svep[1] = KAM.svep[1] * (1 - k) + ((KAM.y - KAM.forra[1]) / dt) * k;
      KAM.forra = [KAM.x, KAM.y];
    }
  } else if (!pek.ner) {
    // fingret släppte efter ett svep: kartan fortsätter en bit åt samma håll
    if (KAM.x0 != null && KAM.svep && glider()) {
      const [fx, fy] = KAM.svep, v = Math.hypot(fx, fy), tak = 1400 / z;
      if (v > 60 / z) KAM.fart = v > tak ? [(fx * tak) / v, (fy * tak) / v] : [fx, fy];
    }
    KAM.x0 = null; KAM.y0 = null; KAM.svep = null;
  }
  if (KAM.fart && !pek.ner) {
    if (!glider() || KAM.mal) KAM.fart = null;
    else {
      const fx = KAM.x + KAM.fart[0] * dt, fy = KAM.y + KAM.fart[1] * dt;
      KAM.x = fx; KAM.y = fy; begr();
      // mjuk broms, och stopp mot kanten
      const b = Math.exp(-dt * 4.5);
      KAM.fart[0] = KAM.x === fx ? KAM.fart[0] * b : 0; KAM.fart[1] = KAM.y === fy ? KAM.fart[1] * b : 0;
      if (Math.hypot(KAM.fart[0], KAM.fart[1]) < 12 / z) KAM.fart = null;
    }
  }
  // kameran på väg till ett mål glider i verklig tid, även när en ruta är öppen och parken står still
  const nu = performance.now(), kdt = Math.min(0.1, (nu - (KAM.tid || nu)) / 1000);
  KAM.tid = nu;
  if (KAM.mal) {
    const fx = KAM.x, fy = KAM.y;
    KAM.x += (KAM.mal[0] - KAM.x) * Math.min(1, kdt * 6); KAM.y += (KAM.mal[1] - KAM.y) * Math.min(1, kdt * 6);
    begr();
    // framme, eller stoppad av kanten
    if (Math.abs(KAM.mal[0] - KAM.x) + Math.abs(KAM.mal[1] - KAM.y) < 1 || (kdt > 0 && Math.abs(KAM.x - fx) + Math.abs(KAM.y - fy) < 0.05)) KAM.mal = null;
  }
  begr();
}
// det som just valts ska synas ovanför rutan som öppnas: ligger kartpunkten i vyns nedre del glider kameran så att
// den hamnar ungefär en fjärdedel ner
export function visaOvanfor(mx, my) {
  const [, sy] = tillSkarm(mx, my);
  if (sy < KAM.vy + KAM.vh * 0.38) return;
  KAM.fart = null;
  KAM.mal = [KAM.x, my - (KAM.vh * 0.26) / zf()];
}
// ett tryck på kartan
function tryck() {
  if (H_.bara?.()) return;   // fotoläget: bara dra och zooma
  const sx = pek.x, sy = pek.y, [mx, my] = tillKarta(sx, sy), [tx, ty] = [Math.floor(mx / RUTA), Math.floor(my / RUTA)];
  if (LAGE.typ === 'vag') { if (!LAGE.flytta) H_.vag?.(tx, ty, false); return; }
  if (LAGE.typ === 'riv') { H_.riv?.(tx, ty, false); return; }
  if (LAGE.typ === 'ko') { H_.ko?.(tx, ty, false); return; }
  if (LAGE.typ === 'spar') { H_.spar?.(tx, ty, false); return; }
  // placera personal: ett tryck på en väg räcker (håller fingret kvar en bildruta sköts släppet i styr())
  if (LAGE.typ === 'pers') { if (!LAGE.drag) H_.slapp?.(tx, ty); return; }
  if (LAGE.typ === 'mark') return;
  if (LAGE.typ === 'placera') {
    const d = KATALOG[LAGE.id], nx = tx - Math.floor((d.fot[0] - 1) / 2), ny = ty - Math.floor((d.fot[1] - 1) / 2);
    if (nx === LAGE.gx && ny === LAGE.gy) { H_.bekrafta?.(); return; }
    LAGE.gx = nx; LAGE.gy = ny; H_.flyttad?.();
    return;
  }
  // titta: ett tryck inom ett åks eller stånds fot öppnar det, även när besökare står där. Sedan skräp, personal och
  // besökare, kön och sist det som sticker upp ovanför fotytan. Avstånden är i skärmens bildpunkter (lika lätt utzoomat).
  const z = zf();
  const fot = objPa(tx, ty);
  if (fot && fot.id !== 'entre' && KATALOG[fot.id] && KATALOG[fot.id].kat !== 'dekor') { H_.obj?.(fot); return; }
  for (const k of P.skrap) if (Math.hypot(k.x - mx, k.y - my) < 7 / z) { H_.plocka?.(k); return; }
  for (const p of P.personal) if (Math.hypot(p.x - mx, p.y - 10 - my) < 9 / z) { H_.personal?.(p); return; }
  let bast = null, bd = 9 / z;
  for (const q of P.gaster) { if (q.dold) continue; const d = Math.hypot(q.x - mx, q.y - 8 - my); if (d < bd) { bd = d; bast = q; } }
  if (bast) { H_.gast?.(bast); return; }
  // kön eller skylten «ingen kan köa»: bygg kön längre
  const ko = koPa(tx, ty) || skyltPa(tx, ty);
  if (ko) { H_.koTryck?.(ko); return; }
  const o = objPa(tx, ty) || sparPa(tx, ty) || hogtObj(mx, my);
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
const vattenRutor = [];
function ritaMark() {
  const bw = (W + 2 * M) * RUTA, bh = (H + 2 * M) * RUTA;
  if (!mark) { mark = document.createElement('canvas'); mark.width = bw; mark.height = bh; }
  const k = mark.getContext('2d'); k.imageSmoothingEnabled = false;
  const MK = GFX.MARK, strand = S.karta.typ === 'strand', GRUND = strand ? GFX.SAND : S.karta.typ === 'gammal' ? GFX.TORR : null;
  vattenRutor.length = 0; for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) if (arVatten(tx, ty) && !arVag(tx, ty) && !objPa(tx, ty) && !koPa(tx, ty)) vattenRutor.push([tx, ty]);
  for (let ty = -M; ty < H + M; ty++) for (let tx = -M; tx < W + M; tx++) {
    const x = (tx + M) * RUTA, y = (ty + M) * RUTA;
    const ute = !iKarta(tx, ty);
    // vägen ut från entrén fortsätter ner genom skogen
    if (ute && tx === 15 && ty >= H) { MK?.gras ? MK.gras(k, x, y, tx, ty) : fyll(k, x, y, '#86c04a'); MK?.vag ? MK.vag(k, x, y, 5, tx, ty) : fyll(k, x, y, '#e2c27e'); continue; }
    if (ute && strand && arVatten(Math.max(0, Math.min(W - 1, tx)), Math.max(0, ty)) && GFX.VATTEN) { GFX.VATTEN.havRuta(k, x, y, 255, tx, ty); continue; }
    if (ute) { if (MK?.skog) MK.skog(k, x, y, tx, ty, 0); else fyll(k, x, y, '#386c2e'); continue; }
    if (arVatten(tx, ty)) {
      const a = (i, j) => (arVatten(tx + i, ty + j) || (!iKarta(tx + i, ty + j) && arVatten(Math.max(0, Math.min(W - 1, tx + i)), Math.max(0, Math.min(H - 1, ty + j)))) ? 1 : 0), VT = GFX.VATTEN;
      const m = a(0, -1) | (a(1, 0) << 1) | (a(0, 1) << 2) | (a(-1, 0) << 3) | (a(1, -1) << 4) | (a(1, 1) << 5) | (a(-1, 1) << 6) | (a(-1, -1) << 7);
      if (!strand) { if (!arAgd(tx, ty) && GRUND?.ejKopt) GRUND.ejKopt(k, x, y, tx, ty); else if (!arAgd(tx, ty) && MK?.ejKopt) MK.ejKopt(k, x, y, tx, ty); else if (GRUND) GRUND.ruta(k, x, y, tx, ty); else MK?.gras?.(k, x, y, tx, ty); }
      if (VT) (strand ? VT.havRuta : VT.ruta).call(VT, k, x, y, m, tx, ty); else fyll(k, x, y, '#58b0d8');
      const kv = koPa(tx, ty);
      if (kv) { ritaKoRuta(k, x, y, koMask(kv, kv.ko.findIndex(([p, q]) => p === tx && q === ty)), tx, ty); continue; }
      if (arVag(tx, ty)) { if (VT?.brygga) VT.brygga(k, x, y, vagMask(tx, ty), tx, ty); else MK.vag(k, x, y, vagMask(tx, ty), tx, ty); }
      continue;
    }
    if (!arAgd(tx, ty) && GRUND?.ejKopt) { GRUND.ejKopt(k, x, y, tx, ty); continue; }
    if (!arAgd(tx, ty)) { if (MK?.ejKopt) MK.ejKopt(k, x, y, tx, ty); else fyll(k, x, y, '#67a63e'); continue; }
    if (GRUND) GRUND.ruta(k, x, y, tx, ty); else if (MK?.gras) MK.gras(k, x, y, tx, ty); else fyll(k, x, y, (tx + ty) % 2 ? '#86c04a' : '#80bc48');
    if (arVag(tx, ty)) { if (MK?.vag) MK.vag(k, x, y, vagMask(tx, ty), tx, ty, !GRUND); else fyll(k, x, y, '#e2c27e'); }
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
  if (MK?.saljskylt && !S.scen) for (const o of OMRADEN) {
    if (S.karta.omr.includes(o.id)) continue;
    const r = Array.isArray(o.r[0]) ? o.r[0] : o.r;
    MK.saljskylt(k, (r[0] + Math.floor(r[2] / 2) + M) * RUTA, (r[1] + Math.floor(r[3] / 2) + M) * RUTA);
  }
  if (snoNu) snoa(k, bw, bh);
  markV = varldVersion(); markOmr = S.karta.omr.join();
}
// ---------- vintern: allt grönt på marken blir snö, granarna får vita grenar ----------
let snoNu = false;
const SNO = [[172, 0xffffff], [152, 0xf4f7f8], [132, 0xe2eaf0], [112, 0xc6d6e4], [92, 0x9db8cc], [70, 0x4c7c78], [0, 0x2c5654]];
function snoa(k, w, h, grans = 0) {
  const im = k.getImageData(0, 0, w, h), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], gg = d[i + 1], bb = d[i + 2];
    if (d[i + 3] < 200 || gg < r * 1.04 || gg < bb * 1.1) continue;
    const l = (r * 3 + gg * 6 + bb) / 10;
    if (l < grans) continue;
    for (const [m, f] of SNO) if (l >= m) { d[i] = f >> 16; d[i + 1] = (f >> 8) & 255; d[i + 2] = f & 255; break; }
  }
  k.putImageData(im, 0, 0);
}
// guldutseendet: motivet ritas på en egen yta, färgas i guld med ljus och skugga kvar och läggs tillbaka. Går för alla motiv och följer rörelsen
let guldA = null, guldB = null;
export function ritaGuldig(mal, s, d, x, y, t, L) {
  const w = d.fot[0] * RUTA + 40, h = (s.hojd || 60) + d.fot[1] * RUTA + 44, ox = 20, oy = (s.hojd || 60) + 20;
  if (!guldA) { guldA = document.createElement('canvas'); guldB = document.createElement('canvas'); }
  if (guldA.width < w || guldA.height < h) { guldA.width = guldB.width = Math.max(w, guldA.width); guldA.height = guldB.height = Math.max(h, guldA.height); }
  const a = guldA.getContext('2d'), k = guldB.getContext('2d'); a.imageSmoothingEnabled = k.imageSmoothingEnabled = false;
  a.clearRect(0, 0, w, h); s.rita(a, ox, oy, t, L);
  k.globalCompositeOperation = 'copy'; k.drawImage(guldA, 0, 0);
  k.globalCompositeOperation = 'color'; k.globalAlpha = 0.86; k.fillStyle = '#f0b428'; k.fillRect(0, 0, w, h);
  k.globalCompositeOperation = 'soft-light'; k.globalAlpha = 0.5; k.fillStyle = '#ffe890'; k.fillRect(0, 0, w, h);
  k.globalAlpha = 1; k.globalCompositeOperation = 'destination-in'; k.drawImage(guldA, 0, 0); k.globalCompositeOperation = 'source-over';
  mal.drawImage(guldB, 0, 0, w, h, x - ox, y - oy, w, h);
  // en glimt som vandrar
  const n = Math.floor(performance.now() / 260), bw = d.fot[0] * RUTA, bh = (s.hojd || 20) * 0.8;
  for (let i = 0; i < 2; i++) { const q = (n + i * 3) % 6; if (q > 2) continue; const f = Math.floor((n + i * 3) / 6) * 37 + i * 91, gx = Math.round(x + 2 + (f * 13) % (bw - 4)), gy = Math.round(y + d.fot[1] * RUTA - 6 - (f * 29) % (bh + 8)), r = q === 1 ? 2 : 1; mal.fillStyle = '#fff8ec'; mal.fillRect(gx - r, gy, r * 2 + 1, 1); mal.fillRect(gx, gy - r, 1, r * 2 + 1); }
}
const SNOIGA = new Set(['trad', 'gran', 'buske', 'hack', 'korsbar']), snoBild = new Map();
// ett träd med snö: bladens ljusa delar och varje överkant blir vita. (x, y) som för motivets egen rita()
function ritaSnoig(id, s, x, y, L) {
  const nr = id + (((L.fro | 0) % 9) + 9) % 9;
  let c = snoBild.get(nr);
  if (!c) {
    c = document.createElement('canvas'); c.width = 48; c.height = 72;
    const k = c.getContext('2d', { willReadFrequently: true }); s.rita(k, 16, 48, 0.01, { ...L, natt: 0, fro: (((L.fro | 0) % 9) + 9) % 9 });
    const im = k.getImageData(0, 0, 48, 72), d = im.data, a = (i, j) => (j < 0 ? 0 : d[(j * 48 + i) * 4 + 3]);
    const vit = [];
    for (let i = 0; i < 48; i++) for (let j = 0; j < 60; j++) if (a(i, j) > 200) {
      const q = (j * 48 + i) * 4, l = (d[q] * 3 + d[q + 1] * 6 + d[q + 2]) / 10, blad = d[q + 1] > d[q + 2] * 1.05 || id === 'korsbar';
      if (l < 60 || !blad) continue;                       // konturen och stammen
      let upp = 0; while (upp < 4 && a(i, j - 1 - upp) > 200 && (d[((j - 1 - upp) * 48 + i) * 4 + 1] > 70 || upp < 1)) upp++;
      if (upp < 3) vit.push([q, upp < 2 ? 0xfdfdfb : 0xd6e2ec]); else if (l > 128) vit.push([q, 0xeef3f6]);
    }
    for (const [q, f] of vit) { d[q] = f >> 16; d[q + 1] = (f >> 8) & 255; d[q + 2] = f & 255; }
    k.putImageData(im, 0, 0);
    snoBild.set(nr, c);
  }
  g.drawImage(c, x - 16, y - 48);
}
// flingorna: långsamt snett neråt över hela vyn, i skärmens rutnät så att de följer med när man drar kartan lite
function ritaSnofall(t, n) {
  for (let i = 0; i < n; i++) {
    const v = 9 + (i % 4) * 5, st = i % 5 === 0 ? 2 : 1;
    const x = RV.x + ((((i * 97.3 + t * (4 + (i % 3) * 3) + Math.sin(t * 0.8 + i) * 5 - KAM.x * 0.5) % RV.w) + RV.w) % RV.w), y = RV.y + ((((i * 57.7 + t * v - KAM.y * 0.5) % RV.h) + RV.h) % RV.h);
    g.fillStyle = i % 3 ? '#ffffff' : '#dbe6f0'; g.fillRect(Math.round(x), Math.round(y), st, st);
  }
}
// skogen utanför kartan, som ett upprepat mönster (8×8 rutor), ett mönster per duk
let skogC = null;
const skogP = new Map();
function skogMonster() {
  if (skogP.has(g)) return skogP.get(g);
  if (!skogC) {
    skogC = document.createElement('canvas'); skogC.width = skogC.height = 8 * RUTA;
    const k = skogC.getContext('2d'); k.imageSmoothingEnabled = false;
    for (let ty = 0; ty < 8; ty++) for (let tx = 0; tx < 8; tx++) { if (GFX.MARK?.skog) GFX.MARK.skog(k, tx * RUTA, ty * RUTA, tx - 8, ty - 8, 0); else fyll(k, tx * RUTA, ty * RUTA, '#386c2e'); }
  }
  if (snoNu && !skogC.sno) { snoa(skogC.getContext('2d'), skogC.width, skogC.height); skogC.sno = true; }
  const p = g.createPattern(skogC, 'repeat');
  skogP.set(g, p);
  return p;
}
// zoomduken: ligger under spelets duk med skärmens fulla upplösning. Utzoomat ritas parken där med heltalsskalan
// KAM.zs, och spelets duk görs genomskinlig över kartan. Nära används den inte.
let zcv = null, zg = null;
function zoomDuk() {
  if (!zcv) {
    zcv = document.createElement('canvas');
    zcv.style.cssText = 'display:block;position:fixed;left:0;top:0;image-rendering:pixelated;image-rendering:crisp-edges';
    cv.parentNode.insertBefore(zcv, cv);
  }
  const w = V.W * V.S, h = V.H * V.S;
  if (zcv.width !== w || zcv.height !== h) { zcv.width = w; zcv.height = h; zg = null; }
  if (!zg) { zg = zcv.getContext('2d'); skogP.delete(zg); }
  zcv.style.width = cv.style.width; zcv.style.height = cv.style.height;
  if (zcv.style.display !== 'block') zcv.style.display = 'block';
  zg.imageSmoothingEnabled = false;
  return zg;
}
// duken med kartan när den är utzoomad (fotot läggs ihop av den och spelets duk)
export const zoomBild = () => (zf() !== 1 ? zcv : null);
function zoomDukAv() { if (zcv && zcv.style.display !== 'none') zcv.style.display = 'none'; }
// vyn på duken som ritas (RV), i kartbildpunkter: nära = skärmens vy, utzoomat = zoomdukens från (0, 0)
const RV = { x: 0, y: 0, w: 0, h: 0 };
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
  if (F) { F.gast(g, sx, sy, q.t, { fro: q.fro, dir: q.dir, gar: q.gar, item: q.item, ballong: q.ballong, gron: q.gron, sitter: q.sitter, natt: P.natt }); if (q.paraply && P.vader.s > 0.25 && !SAS_VINTER()) ritaParaply(q, sx, sy); if (q.vip) ritaVip(sx, sy, t); return; }
  g.fillStyle = '#e8604c'; g.fillRect(sx - 3, sy - 12, 6, 12);
}
// kändisen: en guldstjärna över huvudet och kamerablixtar runt om
function ritaVip(sx, sy, t) {
  const y = sy - 36 + Math.round(Math.sin(t * 3)), S5 = [[0, -4, 1], [0, -3, 1], [-1, -2, 3], [-4, -1, 9], [-3, 0, 7], [-2, 1, 5], [-2, 2, 5], [-3, 3, 2], [2, 3, 2]];
  g.fillStyle = '#2a1c1e'; for (const [a, c, w] of S5) g.fillRect(sx + a - 1, y + c - 1, w + 2, 3);
  g.fillStyle = '#f6c840'; for (const [a, c, w] of S5) g.fillRect(sx + a, y + c, w, 1);
  g.fillStyle = '#fff4b8'; g.fillRect(sx - 3, y - 1, 3, 1); g.fillRect(sx - 1, y - 2, 1, 2); g.fillRect(sx, y - 4, 1, 1);
  const n = Math.floor(t * 5); if (n % 3 === 0) { const a = (n * 47) % 34 - 17, c = -6 - (n * 31) % 20; g.fillStyle = '#ffffff'; g.fillRect(sx + a - 3, sy + c, 7, 1); g.fillRect(sx + a, sy + c - 3, 1, 7); g.fillRect(sx + a - 1, sy + c - 1, 3, 3); }
}
const SAS_VINTER = () => SAS.nu === 'vinter';
const PARAPLY = [['#ff9a84', '#e8604c', '#c23e3a'], ['#c4ecf8', '#5a8ee0', '#3d6cb8'], ['#fff0a0', '#f6d050', '#d8a030'], ['#d0f0a8', '#86c04a', '#4c8a36'], ['#ffd0e0', '#f6a0c0', '#c86a94']];
// ett uppfällt paraply över besökaren: fem våder, ljust till vänster
function ritaParaply(q, sx, sy) {
  const [l, m, d] = PARAPLY[q.fro % 5], barn = GFX.FOLK.sort(q.fro) === 'barn', y = sy - (barn ? 24 : 28), x = sx - 7;
  g.fillStyle = '#5a3a2c'; g.fillRect(sx, y + 5, 1, 12);
  g.fillStyle = '#2a1c1e'; g.fillRect(x + 4, y - 1, 7, 1); g.fillRect(x + 2, y, 11, 1); g.fillRect(x + 1, y + 1, 13, 2); g.fillRect(x, y + 3, 15, 3); g.fillRect(sx, y - 2, 1, 1);
  g.fillStyle = m; g.fillRect(x + 4, y, 7, 1); g.fillRect(x + 2, y + 1, 11, 2); g.fillRect(x + 1, y + 3, 13, 2);
  g.fillStyle = l; g.fillRect(x + 4, y, 3, 1); g.fillRect(x + 2, y + 1, 4, 2); g.fillRect(x + 1, y + 3, 3, 2);
  g.fillStyle = d; g.fillRect(x + 10, y + 1, 3, 2); g.fillRect(x + 11, y + 3, 3, 2); g.fillRect(x + 6, y + 2, 1, 3); g.fillRect(x + 9, y + 3, 1, 2);
}
// regnet: snabba sneda streck, och små ringar där dropparna slår i marken
function ritaRegn(t, s) {
  const n = Math.round(RV.w * RV.h / 520 * s);
  for (let i = 0; i < n; i++) {
    const v = 210 + (i % 5) * 26, x = RV.x + ((((i * 61.7 - t * v * 0.22 - KAM.x) % RV.w) + RV.w) % RV.w), y = RV.y + ((((i * 37.3 + t * v - KAM.y) % RV.h) + RV.h) % RV.h);
    g.fillStyle = i % 3 ? 'rgba(210,228,246,0.55)' : 'rgba(240,248,255,0.75)'; g.fillRect(Math.round(x), Math.round(y), 1, 4); g.fillRect(Math.round(x) - 1, Math.round(y) + 4, 1, 2);
  }
  for (let i = 0; i < n / 5; i++) {
    const f = (t * 2.6 + i * 0.37) % 1, k = Math.floor(t * 2.6 + i * 0.37) * 53 + i * 97, x = Math.round(RV.x + (((k * 7.3 - KAM.x) % RV.w) + RV.w) % RV.w), y = Math.round(RV.y + (((k * 11.9 - KAM.y) % RV.h) + RV.h) % RV.h);
    g.fillStyle = `rgba(225,238,250,${0.6 * (1 - f)})`; const r = f < 0.4 ? 1 : 2; g.fillRect(x - r, y, 1, 1); g.fillRect(x + r, y, 1, 1); g.fillRect(x - r + 1, y - 1, r * 2 - 1, 1); g.fillRect(x - r + 1, y + 1, r * 2 - 1, 1);
  }
}
function ritaPersonal(p, sx, sy, t) {
  const F = GFX.FOLK;
  if (!F) { g.fillStyle = p.typ === 'stadare' ? '#4c8a36' : p.typ === 'mekaniker' ? '#3d6cb8' : '#c98e52'; g.fillRect(sx - 4, sy - 16, 8, 16); return; }
  const L = { fro: p.fro ?? p.nr, dir: p.dir, gar: p.gar, handling: p.handling === 'ger' && !p.tar ? 'vinkar' : p.handling, ballong: p.ballong || 0, natt: P.natt, guld: (paBesok() ? S.vanMogul : ager('mogul')) };
  if (p.typ === 'maskot') F.maskot(g, sx, sy, p.t, p.kostym || 'bjorn', L); else F.personal(g, sx, sy, p.t, p.typ, L);
  // ett litet märke över huvudet så att personalen syns bland besökarna (hoppar när hen just placerats)
  const hy = sy - (p.typ === 'maskot' ? 30 : 25) - (p.hopp > 0 ? Math.round(Math.abs(Math.sin(p.hopp * 12)) * 3) : 0);
  const f = p.typ === 'stadare' ? '#86c04a' : p.typ === 'mekaniker' ? '#5a8ee0' : p.typ === 'jonglor' ? '#e0588c' : '#f6a050';
  g.fillStyle = '#2a1c1e'; g.fillRect(sx - 2, hy - 1, 5, 5); g.fillRect(sx - 1, hy - 2, 3, 7); g.fillRect(sx - 3, hy, 7, 3);
  g.fillStyle = f; g.fillRect(sx - 1, hy, 3, 3); g.fillRect(sx - 2, hy + 1, 5, 1); g.fillRect(sx, hy - 1, 1, 5);
  g.fillStyle = '#fff8ec'; g.fillRect(sx - 1, hy, 1, 1);
}

// paraden: Pip med fanan först, sedan maskotarna som vinkar i tur och ordning, konfetti och ett varmt sken på kvällen
const KONF = ['#e8604c', '#f6d050', '#5a8ee0', '#86c04a', '#f6a0c0', '#fff8ec'];
function ritaParadled(p, sx, sy) {
  const F = GFX.FOLK; if (!F) return;
  if (P.natt > 0.02) ljusLista.push([sx, sy - 6, 26, 0xffe0a0, 0.8]);
  if (p.typ === 'pip') {
    F.pip(g, sx, sy, p.t, { dir: p.dir, gar: true });
    const v = Math.floor(p.t * 6) % 2, fx = sx + 7;
    g.fillStyle = '#2a1c1e'; g.fillRect(fx - 1, sy - 34, 3, 28); g.fillRect(fx + 1, sy - 34, 15, 11);
    g.fillStyle = '#d8b088'; g.fillRect(fx, sy - 33, 1, 26);
    g.fillStyle = '#e8604c'; g.fillRect(fx + 2, sy - 33, 13, 9); g.fillStyle = '#ff9a84'; g.fillRect(fx + 2, sy - 33 + v, 13, 1); g.fillStyle = '#c23e3a'; g.fillRect(fx + 2, sy - 25, 13, 1);
    g.fillStyle = '#f6d050'; g.fillRect(fx + 8, sy - 32, 1, 1); g.fillRect(fx + 6, sy - 31, 5, 2); g.fillRect(fx + 7, sy - 29, 3, 1); g.fillRect(fx + 6, sy - 28, 1, 1); g.fillRect(fx + 10, sy - 28, 1, 1);
  } else F.maskot(g, sx, sy, p.t, p.kostym || 'bjorn', { fro: p.fro, dir: p.dir, gar: (p.t + p.i * 0.7) % 3 > 0.8, handling: (p.t + p.i * 0.7) % 3 > 0.8 ? null : 'vinkar', natt: P.natt });
  // konfettin yr runt tåget
  for (let i = 0; i < 5; i++) { const a = (p.t * 0.7 + i * 0.37 + p.i * 0.21) % 1, n = i * 13 + p.i * 29 + Math.floor(p.t * 0.7 + i * 0.37 + p.i * 0.21) * 7; g.fillStyle = KONF[n % 6]; g.fillRect(Math.round(sx - 12 + (n * 17) % 25 + Math.sin(p.t * 5 + i) * 2), Math.round(sy - 40 + a * 40), (Math.floor(p.t * 8) + i) % 2 ? 2 : 1, 1); }
}

// ---------- en bildruta av parken ----------
const ljusLista = [], lampLista = [], animT = new Map();
let ramDt = 0;
export function rita(t, dt) {
  ramDt = dt;
  styr(dt);
  zon('karta', KAM.vx, KAM.vy, KAM.vw, KAM.vh, tryck, { ljud: null, nyp: 0 });
  if (!GFX.klar) return;
  if (snoNu !== (SAS.nu === 'vinter')) { snoNu = SAS.nu === 'vinter'; skogC = null; skogP.clear(); mark = null; }
  if (!mark || markV !== varldVersion() || markOmr !== S.karta.omr.join()) ritaMark();
  const z = zf();
  if (z !== 1) {
    g = zoomDuk();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.setTransform(KAM.zs, 0, 0, KAM.zs, KAM.vx * V.S, KAM.vy * V.S);
    RV.x = 0; RV.y = 0;
  } else { zoomDukAv(); RV.x = KAM.vx; RV.y = KAM.vy; }
  RV.w = KAM.vw / z; RV.h = KAM.vh / z;
  try { ritaParken(t); } finally {
    if (g !== skarmG) { g = skarmG; g.clearRect(KAM.vx, KAM.vy, KAM.vw, KAM.vh); }
  }
}
function ritaParken(t) {
  g.save();
  g.beginPath(); g.rect(RV.x, RV.y, RV.w, RV.h); g.clip();
  const ox = Math.round(RV.x - KAM.x), oy = Math.round(RV.y - KAM.y);
  if (ox - M * RUTA > RV.x || oy - M * RUTA > RV.y || ox + (W + M) * RUTA < RV.x + RV.w || oy + (H + M) * RUTA < RV.y + RV.h) {
    const p = skogMonster();
    if (p) { p.setTransform(new DOMMatrix().translate(ox, oy)); g.fillStyle = p; g.fillRect(RV.x, RV.y, RV.w, RV.h); }
  }
  g.drawImage(mark, ox - M * RUTA, oy - M * RUTA);
  if (GFX.VATTEN?.glitter) for (const [tx, ty] of vattenRutor) { const x = ox + tx * RUTA, y = oy + ty * RUTA; if (x > RV.x - RUTA && x < RV.x + RV.w && y > RV.y - RUTA && y < RV.y + RV.h) GFX.VATTEN.glitter(g, x, y, tx, ty, t, P.natt); }
  // rutnätet i byggläget
  if (LAGE.typ !== 'titta' && LAGE.typ !== 'mark') rutnat(ox, oy);
  // pilen vid varje ingång (under besökarna som står först i kön)
  for (const o of objekt()) {
    if (!harKo(o.id)) continue;
    if (o.ko.length) ritaPil(ox + o.ko[0][0] * RUTA, oy + o.ko[0][1] * RUTA, t);
    else ritaPil(ox + ingang(o.id, o.x, o.y)[0] * RUTA, oy + ingang(o.id, o.x, o.y)[1] * RUTA, t);
  }

  // skräpet
  const F = GFX.FOLK;
  for (const k of P.skrap) { const sx = ox + k.x, sy = oy + k.y; if (sx > RV.x - 8 && sx < RV.x + RV.w + 8 && sy > RV.y - 8 && sy < RV.y + RV.h + 8) { if (F) F.skrap(g, sx, sy, k.typ); else { g.fillStyle = '#fff8ec'; g.fillRect(sx - 1, sy - 1, 3, 2); } } }
  // allt som står, besökarna och personalen sorteras efter fötterna
  const lista = [], nu = Date.now(), natt = P.natt;
  ljusLista.length = 0; lampLista.length = 0;
  for (const o of objekt()) {
    const d = KATALOG[o.id]; if (!d) continue;
    const s = GFX.SPR[d.gfx], hojd = (s && s.hojd) || 24;
    const x = ox + o.x * RUTA, y = oy + o.y * RUTA, w = d.fot[0] * RUTA, h = d.fot[1] * RUTA;
    if (x + w + 8 < RV.x || x - 8 > RV.x + RV.w || y + h + 8 < RV.y || y - hojd - 8 > RV.y + RV.h) continue;
    if (o.id === 'egenbana') { lista.push({ y: y + h, f: () => ritaObj(o, d, s, x, y, t, nu, natt) }); continue; }
    lista.push({ y: y + h, f: () => ritaObj(o, d, s, x, y, t, nu, natt) });
  }
  for (const o of objekt()) if (o.id === 'egenbana' && klar(o, nu)) listaBana(o, ox, oy, t, natt, lista);
  for (const q of P.gaster) {
    if (q.dold) continue;
    const sx = ox + Math.round(q.sitter ? q.sx : q.x), sy = oy + Math.round(q.sitter ? q.sy : q.y);
    if (sx < RV.x - 12 || sx > RV.x + RV.w + 12 || sy < RV.y - 4 || sy > RV.y + RV.h + 40) continue;
    lista.push({ y: sy + (q.sitter ? 2 : 0), f: () => ritaGast(q, sx, sy, t) });
  }
  if (P.parad) for (const p of P.parad.pos) if (p) { const sx = ox + Math.round(p.x), sy = oy + Math.round(p.y); lista.push({ y: sy + 1, f: () => ritaParadled(p, sx, sy) }); }
  for (const p of P.personal) {
    if (p.parad) continue;
    const sx = ox + Math.round(p.x), sy = oy + Math.round(p.y);
    if (sx < RV.x - 14 || sx > RV.x + RV.w + 14 || sy < RV.y - 4 || sy > RV.y + RV.h + 40) continue;
    lista.push({ y: sy, f: () => ritaPersonal(p, sx, sy, t) });
  }
  lista.sort((a, b) => a.y - b.y);
  bevakaBygget(nu);
  for (const e of lista) e.f();
  // köerna: pilen vid ingången, skylten där kön inte når en väg, och nästa möjliga ruta i köläget
  if (LAGE.typ === 'ko') ritaKoLage(ox, oy, t);
  if (LAGE.typ === 'spar') ritaSparLage(ox, oy, t);
  if (LAGE.typ === 'pers') ritaPersLage(ox, oy, t);
  for (const o of objekt()) { const r = skyltRuta(o); if (r) skyltLista.push([ox + r[0] * RUTA + 8, oy + r[1] * RUTA + 2]); }
  // förhandsvisningen
  if (LAGE.typ === 'placera') ritaSpoke(ox, oy, t);
  if (LAGE.typ === 'vag' && TIPS.vag) ritaVagTips(ox, oy, t);
  if (LAGE.typ === 'mark') ritaMarkRam(ox, oy, t);
  if (LAGE.typ === 'riv' && LAGE.rivMal) { const [rx, ry, rw, rh] = LAGE.rivMal; g.globalAlpha = 0.35 + 0.15 * Math.sin(t * 8); g.fillStyle = '#e8604c'; g.fillRect(ox + rx * RUTA, oy + ry * RUTA, rw * RUTA, rh * RUTA); g.globalAlpha = 1; }
  // natten: mörkret, ljuspölarna och det som lyser
  if (natt <= 0.02 && P.ton !== 0xffffff) nattTon(g, RV.x + RV.w, RV.y + RV.h, P.ton);
  if (natt > 0.02) {
    nattTon(g, RV.x + RV.w, RV.y + RV.h, P.ton);
    for (const l of ljusLista) glod(g, l[0], l[1], l[2], l[3], (l[4] == null ? 1 : l[4]) * Math.min(1, natt * 1.4));
    for (const f of lampLista) { try { f(); } catch (e) { void e; } }
  }
  // ringen kring det som är valt (åket, ståndet, besökaren eller personalen i rutan som är öppen)
  ritaRing(ox, oy, t);
  // det som ska synas ovanpå även på natten: bubblorna, trasigt, flygande ballonger
  if (F) {
    for (const q of P.gaster) if (q.bubbla && !q.dold) { const sx = ox + Math.round(q.sitter ? q.sx : q.x), sy = oy + Math.round(q.sitter ? q.sy : q.y); F.bubbla(g, sx, sy - (F.HOJD || 18) - 2, q.bubbla.ik); }
    for (const f of P.flyg) F.ballongFlyg(g, ox + f.x, oy + f.y - f.t * 22, f.t, f.farg);
  }
  ritaEffekter(ox, oy, t);
  if (snoNu) ritaSnofall(t, Math.round(RV.w * RV.h / 1600 * (1 + 4 * P.vader.s))); else if (P.vader.s > 0.05) ritaRegn(t, P.vader.s);
  for (const [sx, sy] of skyltLista) ritaSkylt(sx, sy, t);
  skyltLista.length = 0;
  for (const o of objekt()) {
    const a = P.att.get(o.n); if (!a || !a.trasig) continue;
    const d = KATALOG[o.id], s = GFX.SPR[d.gfx], x = ox + o.x * RUTA + d.fot[0] * 8, y = oy + o.y * RUTA - Math.min(30, (s && s.hojd) || 10);
    if (F) { F.rok(g, x, y + 6, t); F.verktyg(g, x, y - 6, t); }
    if (a.laga > 0) { g.fillStyle = '#2a1c1e'; g.fillRect(x - 13, y - 24, 26, 4); g.fillStyle = '#86c04a'; g.fillRect(x - 12, y - 23, Math.round(24 * (1 - Math.min(1, a.laga / (a.auto ? LAGA_AUTO_SEK : LAGA_SJALV_SEK)))), 2); }
  }
  g.restore();
}
// en ring av korta streck som vandrar runt det valda, med en mörk kant under så att den syns på gräs och väg
function ritaRing(ox, oy, t) {
  const v = H_.valt?.();
  if (!v) return;
  let cx, cy, rx, ry;
  if (v.o) {
    const d = KATALOG[v.o.id]; if (!d) return;
    cx = ox + v.o.x * RUTA + d.fot[0] * 8; cy = oy + v.o.y * RUTA + d.fot[1] * 8;
    rx = Math.round(d.fot[0] * 8 * 1.3) + 2; ry = Math.round(d.fot[1] * 8 * 1.3) + 1;
  } else {
    const q = v.q || v.p; if (!q) return;
    cx = ox + Math.round(q.sitter ? q.sx : q.x); cy = oy + Math.round(q.sitter ? q.sy : q.y);
    rx = 7; ry = 3;
  }
  const steg = Math.max(24, Math.round((rx + ry) * 3)), fas = (t * 0.25) % 1;
  for (let i = 0; i < steg; i++) {
    if ((((i / steg + fas) * 12) | 0) % 2 && rx > 8) continue;   // streckad på stora ringar
    const a = (i / steg) * Math.PI * 2, x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
    g.fillStyle = '#2a1c1e'; g.fillRect(x, y + 1, 1, 1);
    g.fillStyle = (i + ((t * 8) | 0)) % 6 < 3 ? '#fff8ec' : '#f6d050'; g.fillRect(x, y, 1, 1);
  }
}
// den egna banan: varje ruta spår och varje vagn sorteras för sig, så att banan kan gå över vägar och bakom träd
function listaBana(o, ox, oy, t, natt, lista) {
  const BA = GFX.BANA, b = bana(o), farg = o.farg || 0; if (!BA) return;
  if (!b.mjuk) { BA.mjuk?.(b.rr, false); b.rr.forEach((r, i) => { r.nr = i; }); b.mjuk = true; }
  for (const r of b.rr) {
    const x = ox + r.x * RUTA, y = oy + r.y * RUTA;
    if (x + RUTA + 4 < RV.x || x - 4 > RV.x + RV.w || y + RUTA < RV.y || y - 64 > RV.y + RV.h) continue;
    const d = { ...r, farg, natt };
    lista.push({ y: y + (Math.min(r.h0, r.h1) >= 2 ? RUTA + 1 : 3), f: () => BA.spar(g, x, y, d) });
    if (natt > 0.02 && BA.lampor) lampLista.push(() => BA.lampor(g, x, y, d, t));
  }
  // tåget: vagnarna följer rälsens mitt. Utan sluten slinga står det i stationen.
  const a = P.att.get(o.n), kor = a && a.fas === 'kor' && banKlar(o), f = kor ? 1 - a.t / Math.max(0.1, turSek(o)) : 0, s0 = tagLage(o, f), n = b.vagnar, ak = kor ? a.aker.length : 0;
  for (let i = 0; i < n; i++) {
    const { r, u } = tagVid(o, s0 - i * 0.86), p = BA.delPunkt(r, u), q = BA.delPunkt(r, Math.min(1, u + 0.12)), q0 = BA.delPunkt(r, Math.max(0, u - 0.12)), x = ox + r.x * RUTA + p[0], y = oy + r.y * RUTA + p[1];
    const h = (h1) => h1 * (BA.NIVA || 10), lut = r.l > 0 ? 1 : r.l < 0 ? -1 : 0, gy = (q[1] - q0[1]) + (h(r.h0 + r.l * Math.min(1, u + 0.12)) - h(r.h0 + r.l * Math.max(0, u - 0.12)));
    const mark = r.y * RUTA + oy, hog = Math.min(r.h0, r.h1) >= 2, stn = r.y === o.y && r.x >= o.x && r.x <= o.x + 2;
    lista.push({ y: mark + (hog ? RUTA * 2 + 2 : stn ? RUTA * 2 + 1 : RUTA + 4), f: () => BA.vagn(g, Math.round(x), Math.round(y), { v: Math.atan2(gy, q[0] - q0[0]), lut: r.l, forst: i === 0, akare: Math.max(0, Math.min(2, ak - i * 2)), armar: kor && lut < 0, farg, fro: (o.n * 31 + i * 7 + (a ? a.kunder | 0 : 0)) | 0 }) });
  }
}
// spårläget: nästa möjliga rutor lyser grönt, stationens in- och utfart har pilar
function ritaSparLage(ox, oy, t) {
  const o = hittaObj(LAGE.koN); if (!o) return;
  const puls = 0.35 + 0.2 * Math.sin(t * 6);
  if (!banKlar(o)) {
    const n = o.spar.length, [lx, ly] = n ? o.spar[n - 1] : [o.x + 2, o.y];
    g.fillStyle = '#a8d65a'; g.globalAlpha = puls;
    for (const [x, y] of n ? [[lx, ly - 1], [lx + 1, ly], [lx, ly + 1], [lx - 1, ly]] : [forstaRuta(o)]) if (H_.kanSpar?.(o, x, y)) g.fillRect(ox + x * RUTA + 1, oy + y * RUTA + 1, RUTA - 2, RUTA - 2);
    const [ex, ey] = sistaRuta(o); g.globalAlpha = 0.5 + 0.3 * Math.sin(t * 4); g.fillStyle = '#ffe85a';
    streckRam(ox + ex * RUTA + 1, oy + ey * RUTA + 1, RUTA - 2, RUTA - 2, t); g.fillRect(ox + ex * RUTA + 5, oy + ey * RUTA + 7, 5, 2); g.fillRect(ox + ex * RUTA + 8, oy + ey * RUTA + 5, 2, 6);
    g.globalAlpha = 1;
    if (!n && !pek.ner) { const [fx, fy] = forstaRuta(o), a = (t * 0.6) % 1.2; if (a < 1) ritaHand(Math.round(ox + (fx - 0.6 + a * 2.4) * RUTA), Math.round(oy + fy * RUTA + 6)); }
  }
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
    akare: a ? a.aker.length : 0, niva: o.niva, farg: o.farg || 0, fro: o.fro || o.n, full: (P.korgar.get(o.n) || 0) >= 5, guld: !!o.guld || !!d.guld };
  if (!s) { g.fillStyle = d.kat === 'ak' ? '#c23e3a' : d.kat === 'dekor' ? '#4c8a36' : '#d8a030'; g.fillRect(x + 1, y + 1, fw * RUTA - 2, fh * RUTA - 2); return; }
  // tiden för rörelsen: står attraktionen still fryser snurret där det var
  let at = animT.get(o.n) || 0;
  // farten växer mjukt i början av turen och mattas av på slutet, så att inget hoppar tillbaka till sitt utgångsläge
  if (L.kor) { const m = Math.max(0.04, Math.min(1, L.fas / 0.14, (1 - L.fas) / 0.16)); at += ramDt * m * m * (3 - 2 * m); animT.set(o.n, at); }
  const tt = KATALOG[o.id].kat === 'ak' ? at : t;
  // åket som flyttas syns blekt där det står tills det har en ny plats
  const blek = LAGE.typ === 'placera' && LAGE.flyttN === o.n;
  if (blek) g.globalAlpha = 0.35;
  // det nybyggda studsar till
  const ny = nyT.get(o.n);
  if (ny != null) { if (ny > 0.55) nyT.delete(o.n); else { nyT.set(o.n, ny + ramDt); y -= Math.round(Math.abs(Math.sin(ny * 11.4)) * 5 * (1 - ny / 0.55)); } }
  try { if (L.guld && d.gfx !== 'hjul') ritaGuldig(g, s, d, x, y, tt, L); else if (snoNu && SNOIGA.has(d.gfx)) ritaSnoig(d.gfx, s, x, y, L); else s.rita(g, x, y, tt, L); } catch (e) { void e; }
  const pynt = o.niva >= 5 && UTAN_NIVA.has(d.gfx);
  if (pynt) ritaNiva(o, d, x, y, t);
  g.globalAlpha = 1;
  if (natt > 0.02) {
    if (s.ljus) try { for (const l of s.ljus(tt, L) || []) ljusLista.push([x + l[0], y + l[1], l[2], l[3], l[4]]); } catch (e) { void e; }
    if (pynt) { const w = d.fot[0] * RUTA, by = y + d.fot[1] * RUTA - 1; ljusLista.push([x + w / 2, by, w * 0.55, 0xffe0a0, 0.5]); lampLista.push(() => { g.fillStyle = '#fff0a0'; for (let q = x + 6; q < x + w - 6; q += 5) g.fillRect(q, by, 2, 2); }); }
    if (s.lampor) lampLista.push(() => s.lampor(g, x, y, tt, L));
  }
}
// nivå 5: två vimplar och en rad lampor längs framkanten. Nivå 10: kanten och stolparna i guld med en stjärna.
function ritaNiva(o, d, x, y, t) {
  const w = d.fot[0] * RUTA, h = d.fot[1] * RUTA, guld = o.niva >= 10, by = y + h - 1;
  const [l, m, s] = guld ? ['#fff0a0', '#f0c040', '#a87020'] : ['#d8b088', '#a8744a', '#6e4428'];
  g.fillStyle = '#2a1c1e'; g.fillRect(x + 1, by - 1, w - 2, 4);
  g.fillStyle = m; g.fillRect(x + 2, by, w - 4, 2); g.fillStyle = l; g.fillRect(x + 2, by, w - 4, 1);
  for (const [px, f, dir] of [[x + 1, '#e8604c', 1], [x + w - 4, '#5a90dc', -1]]) {
    const ph = 15;
    g.fillStyle = '#2a1c1e'; g.fillRect(px - 1, by - ph, 4, ph + 3); g.fillStyle = m; g.fillRect(px, by - ph + 1, 2, ph + 1); g.fillStyle = s; g.fillRect(px + 1, by - ph + 1, 1, ph + 1);
    const v = Math.floor(t * 5 + px) % 2;
    g.fillStyle = '#2a1c1e'; g.fillRect(dir > 0 ? px + 2 : px - 8, by - ph, 8, 6);
    g.fillStyle = guld ? '#f0c040' : f; g.fillRect(dir > 0 ? px + 2 : px - 7, by - ph + 1, 7, 2); g.fillRect(dir > 0 ? px + 2 : px - 5 + v, by - ph + 3, 5 - v, 2);
  }
  const bl = Math.floor(t * 3);
  for (let i = 0, q = x + 6; q < x + w - 6; q += 5, i++) { g.fillStyle = (i + bl) % 2 ? '#fff0a0' : '#e8604c'; g.fillRect(q, by, 2, 2); }
  if (guld) { const mx = x + (w >> 1); [[0, -3, 1], [-1, -2, 3], [-3, -1, 7], [-2, 0, 5], [-2, 1, 2], [1, 1, 2]].forEach(([dx, dy, b]) => { g.fillStyle = '#2a1c1e'; g.fillRect(mx + dx - 1, by + dy - 1, b + 2, 3); }); [[0, -3, 1], [-1, -2, 3], [-3, -1, 7], [-2, 0, 5], [-2, 1, 2], [1, 1, 2]].forEach(([dx, dy, b]) => { g.fillStyle = '#ffe85a'; g.fillRect(mx + dx, by + dy, b, 1); }); }
}
function rutnat(ox, oy) {
  g.fillStyle = 'rgba(255,248,236,0.10)';
  const x0 = Math.max(0, Math.floor(KAM.x / RUTA)), y0 = Math.max(0, Math.floor(KAM.y / RUTA));
  const x1 = Math.min(W, Math.ceil((KAM.x + RV.w) / RUTA)), y1 = Math.min(H, Math.ceil((KAM.y + RV.h) / RUTA));
  for (let ty = y0; ty < y1; ty++) for (let tx = x0; tx < x1; tx++) if (arAgd(tx, ty)) { g.fillRect(ox + tx * RUTA, oy + ty * RUTA, RUTA, 1); g.fillRect(ox + tx * RUTA, oy + ty * RUTA, 1, RUTA); }
  if (LAGE.typ === 'vag' && !LAGE.flytta && !pek.tva && pek.ner && iVyn(pek.x, pek.y)) {
    const [tx, ty] = rutaUnder(pek.x, pek.y);
    g.fillStyle = kanVag(tx, ty) || arVag(tx, ty) ? 'rgba(168,214,90,0.45)' : 'rgba(232,96,76,0.45)';
    g.fillRect(ox + tx * RUTA, oy + ty * RUTA, RUTA, RUTA);
  }
}
// guidens första väg: tre streckade rutor och en hand som drar längs dem
export const TIPS = { vag: null };
function streckRam(x, y, w, h, t) {
  const o = Math.floor(t * 8);
  for (let i = 0; i < w; i++) if (((i + o) >> 1) % 3 < 2) { g.fillRect(x + i, y, 1, 1); g.fillRect(x + w - 1 - i, y + h - 1, 1, 1); }
  for (let i = 0; i < h; i++) if (((i + o) >> 1) % 3 < 2) { g.fillRect(x + w - 1, y + i, 1, 1); g.fillRect(x, y + h - 1 - i, 1, 1); }
}
const HAND = ['....kk......', '...kvvk.....', '...kvvk.....', '...kvvk.....', '...kvvkkk...', '.kkkvvkvvkk.', 'kvvkvvkvvkvk', 'kvvvvvvvvvvk', '.kvvvvvvvvvk', '..kvvvvvvvvk', '...kvvvvvvk.', '...kbbbbbbk.', '...kbbbbbbk.', '...kkkkkkkk.'];
function ritaHand(x, y) { const F = { k: '#2a1c1e', v: '#fff8ec', b: '#5a8ee0' }; HAND.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (F[r[i]]) { g.fillStyle = F[r[i]]; g.fillRect(x + i, y + j, 1, 1); } }); }
function ritaVagTips(ox, oy, t) {
  const v = TIPS.vag, kvar = v.slice(1).filter(([x, y]) => !arVag(x, y));
  g.globalAlpha = 0.28 + 0.12 * Math.sin(t * 5); g.fillStyle = '#ffe85a';
  for (const [x, y] of kvar) g.fillRect(ox + x * RUTA + 1, oy + y * RUTA + 1, RUTA - 2, RUTA - 2);
  g.globalAlpha = 1; g.fillStyle = '#fff8ec';
  for (const [x, y] of kvar) streckRam(ox + x * RUTA + 1, oy + y * RUTA + 1, RUTA - 2, RUTA - 2, t);
  if (pek.ner || !kvar.length) return;
  const f = (t * 0.55) % 1.35, a = Math.min(1, f), i = Math.min(v.length - 2, Math.floor(a * (v.length - 1))), u = a * (v.length - 1) - i;
  if (f > 1.2) return;
  const x = v[i][0] + (v[i + 1][0] - v[i][0]) * u, y = v[i][1] + (v[i + 1][1] - v[i][1]) * u;
  ritaHand(Math.round(ox + x * RUTA + 4), Math.round(oy + y * RUTA + 6));
}
// marken som går att köpa: en ram runt varje bit av området
function ritaMarkRam(ox, oy, t) {
  const o = OMRADEN.find((q) => q.id === LAGE.id); if (!o) return;
  for (const [x, y, w, h] of Array.isArray(o.r[0]) ? o.r : [o.r]) {
    g.globalAlpha = 0.16 + 0.06 * Math.sin(t * 4); g.fillStyle = '#ffe85a'; g.fillRect(ox + x * RUTA, oy + y * RUTA, w * RUTA, h * RUTA); g.globalAlpha = 1;
    g.fillStyle = '#2a1c1e'; streckRam(ox + x * RUTA + 1, oy + y * RUTA + 1, w * RUTA, h * RUTA, t);
    g.fillStyle = '#ffe85a'; streckRam(ox + x * RUTA, oy + y * RUTA, w * RUTA, h * RUTA, t); streckRam(ox + x * RUTA + 1, oy + y * RUTA, w * RUTA - 2, h * RUTA - 1, t);
  }
}
// det som händer på kartan: glitter när ett bygge är klart, damm vid rivning, bock och gnistor när något lagats
const EFF = [], kanda = new Map(), nyT = new Map();
let kandaV = null;
export function effekt(typ, x, y, w, h) { EFF.push({ typ, x, y, w, h, t: 0 }); if (EFF.length > 24) EFF.shift(); }
export function effektPa(typ, o) { const d = KATALOG[o.id]; effekt(typ, o.x * RUTA, o.y * RUTA, d.fot[0] * RUTA, d.fot[1] * RUTA); }
// jämför med förra bilden: nytt och färdigt = glitter, borta = damm
function bevakaBygget(nu) {
  const forsta = kandaV !== S.karta; kandaV = S.karta;
  if (forsta) kanda.clear();
  const finns = new Set();
  for (const o of objekt()) {
    finns.add(o.n);
    const ar = klar(o, nu), k = kanda.get(o.n);
    if (!forsta && ar && (!k || !k.klar)) { effektPa('klar', o); nyT.set(o.n, 0); if (k) H_.byggKlar?.(o); }
    if (!k || k.klar !== ar || k.x !== o.x || k.y !== o.y) kanda.set(o.n, { klar: ar, x: o.x, y: o.y, id: o.id });
  }
  for (const [n, k] of kanda) if (!finns.has(n)) { kanda.delete(n); effektPa('damm', k); }
}
function ritaEffekter(ox, oy, t) {
  for (const e of EFF) {
    e.t += ramDt;
    const x = ox + e.x, y = oy + e.y, mx = x + e.w / 2, a = e.t;
    if (e.typ === 'klar' && a < 1.4) {
      const n = Math.max(1, Math.round(e.w / 20));
      for (let i = 0; i < n; i++) GFX.FOLK?.stjarnor(g, Math.round(x + (i + 0.5) * e.w / n), Math.round(y + e.h * 0.4 - (i % 2) * 9), t + i * 0.23);
    } else if (e.typ === 'damm' && a < 0.8) {
      const u = a / 0.8;
      g.globalAlpha = 1 - u;
      for (let i = 0; i < 18; i++) {
        const v = i / 18 * 6.283, r = (i % 3 === 0 ? 0.45 : 1) * (4 + e.w * 0.25 + u * (e.w * 0.35)), s = Math.round(5 + (i % 3) + u * 3), px = Math.round(mx + Math.cos(v) * r - s / 2), py = Math.round(y + e.h * 0.65 + Math.sin(v) * r * 0.5 - u * 5 - s / 2);
        g.fillStyle = '#c0a07e'; g.fillRect(px, py + 1, s, s); g.fillStyle = '#ead8bc'; g.fillRect(px, py, s - 1, s - 1);
      }
      g.globalAlpha = 1;
    } else if (e.typ === 'lagad' && a < 1.3) {
      const by = Math.round(y - 8 - Math.min(1, a * 5) * 6), bx = Math.round(mx);
      if (a < 0.5) for (let i = 0; i < 9; i++) { const v = i / 9 * 6.283 + 0.3, r = 5 + a * 44; g.fillStyle = i % 2 ? '#ffe85a' : '#fff8ec'; g.fillRect(Math.round(bx + Math.cos(v) * r), Math.round(by + 7 + Math.sin(v) * r * 0.8 + a * a * 24), 2, 2); }
      g.globalAlpha = Math.min(1, (1.3 - a) * 4);
      g.fillStyle = '#2a1c1e'; g.fillRect(bx - 8, by - 6, 17, 13); g.fillRect(bx - 7, by - 7, 15, 15);
      g.fillStyle = '#4c8a36'; g.fillRect(bx - 7, by - 6, 15, 13); g.fillStyle = '#86c04a'; g.fillRect(bx - 7, by - 6, 15, 2);
      g.fillStyle = '#fff8ec'; for (let i = 0; i < 3; i++) g.fillRect(bx - 4 + i, by + i, 2, 2); for (let i = 0; i < 6; i++) g.fillRect(bx - 2 + i, by + 2 - i, 2, 2);
      g.globalAlpha = 1;
    } else e.slut = true;
  }
  for (let i = EFF.length - 1; i >= 0; i--) if (EFF[i].slut) EFF.splice(i, 1);
}
const skyltLista = [];
// placera personal: vägarna där hen får stå lyser gult, arbetsområdet runt platsen grönt, och figuren hänger under fingret
function ritaPersLage(ox, oy, t) {
  const p = P.personal.find((q) => q.nr === LAGE.persNr) || S.personal.find((q) => q.nr === LAGE.persNr);
  if (!p) return;
  if (!LAGE.drag) {
    const x0 = Math.max(0, Math.floor(KAM.x / RUTA)), y0 = Math.max(0, Math.floor(KAM.y / RUTA));
    const x1 = Math.min(W, Math.ceil((KAM.x + RV.w) / RUTA)), y1 = Math.min(H, Math.ceil((KAM.y + RV.h) / RUTA));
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
    // fingret är i skärmens bildpunkter, figuren ritas i dukens
    const z = zf(), fx = RV.x + (LAGE.dragPx[0] - KAM.vx) / z, fy = RV.y + (LAGE.dragPx[1] - KAM.vy) / z;
    ritaPersonal(L, Math.round(fx), Math.round(fy) - 6, t);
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
  const d = KATALOG[LAGE.id], s = GFX.SPR[d.gfx], k = spokeLage();
  const x = ox + LAGE.gx * RUTA, y = oy + LAGE.gy * RUTA, w = d.fot[0] * RUTA, h = d.fot[1] * RUTA;
  const ok = k.ok || k.varfor === 'mynt';
  g.globalAlpha = 0.5;
  g.fillStyle = ok ? (k.vagOk === false ? '#f6d050' : '#a8d65a') : '#e8604c';
  g.fillRect(x, y, w, h);
  // kön som följer med: två rutor framför ingången, med pilen och skylten om den inte når en väg
  if (harKo(LAGE.id)) {
    const ko = k.koNy || startKo(LAGE.id, LAGE.gx, LAGE.gy), slut = koSlut(ko);
    g.globalAlpha = 0.8;
    const riktning = (tx, ty, gx, gy) => (gy < ty ? 1 : gx > tx ? 2 : gy > ty ? 4 : gx < tx ? 8 : 0);
    ko.forEach(([tx, ty], i) => {
      const fore = i === 0 ? [tx, ty - 1] : ko[i - 1], efter = i < ko.length - 1 ? ko[i + 1] : slut;
      let m = riktning(tx, ty, fore[0], fore[1]);
      if (efter) m |= riktning(tx, ty, efter[0], efter[1]);
      ritaKoRuta(g, ox + tx * RUTA, oy + ty * RUTA, m, tx, ty);
      // köns rutor: gröna när kön når en väg, röda annars
      g.fillStyle = ok && slut ? 'rgba(134,212,74,0.45)' : 'rgba(232,96,76,0.5)'; g.fillRect(ox + tx * RUTA, oy + ty * RUTA, RUTA, RUTA);
    });
    g.globalAlpha = 1;
    ritaPil(ox + ko[0][0] * RUTA, oy + ko[0][1] * RUTA, t);
    if (ok && !slut) skyltLista.push([ox + ko[ko.length - 1][0] * RUTA + 8, oy + ko[ko.length - 1][1] * RUTA + 2]);
  }
  g.globalAlpha = 0.75 + 0.15 * Math.sin(t * 6);
  if (s) try { s.rita(g, x, y, t, { kor: 0, fas: 0, trasig: false, natt: 0, akare: 0, niva: 1, fro: LAGE.fro, full: false }); } catch (e) { void e; }
  g.globalAlpha = 1;
  // disken: en grön kant där besökarna når den från vägen, en röd när ingen väg når fram
  if (d.kat !== 'dekor' && d.kat !== 'ak') {
    const nar = ok && k.vagOk !== false, at = nar ? atkomstRutor({ id: LAGE.id, x: LAGE.gx, y: LAGE.gy }) : [];
    g.fillStyle = nar ? '#a8d65a' : '#e8604c'; g.fillRect(x, y + h, w, 2);
    for (const [ax, ay] of at.slice(0, d.fot[0])) { g.globalAlpha = 0.35 + 0.2 * Math.sin(t * 6); g.fillRect(ox + ax * RUTA + 1, oy + ay * RUTA + 1, RUTA - 2, RUTA - 2); g.globalAlpha = 1; }
  }
  // ram med hörn
  g.fillStyle = ok ? '#fff8ec' : '#ff9a84';
  for (const [cx, cy] of [[x, y], [x + w - 4, y], [x, y + h - 1], [x + w - 4, y + h - 1]]) g.fillRect(cx, cy, 4, 1);
  for (const [cx, cy] of [[x, y], [x + w - 1, y], [x, y + h - 4], [x + w - 1, y + h - 4]]) g.fillRect(cx, cy, 1, 4);
}
export const spokeLage = () => (LAGE.typ !== 'placera' ? null : LAGE.flyttN != null ? kanFlytta(hittaObj(LAGE.flyttN), LAGE.gx, LAGE.gy) : kanPlacera(LAGE.id, LAGE.gx, LAGE.gy));
export const mittPa = (o) => { const d = KATALOG[o.id]; return [o.x * RUTA + d.fot[0] * 8, o.y * RUTA + d.fot[1] * 8]; };
void attLage; void KARTA;
