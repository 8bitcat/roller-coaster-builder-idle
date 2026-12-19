// Roller Coaster Builder – fabriken uppifrån i Drömgården-stilen: gräset, gatorna, hallarna med väggar och golv, rödljusen,
// bilarna med lera, skum, vatten och glans, gubbarna som skrubbar för hand och maskinerna som tar över.
// En bildpunkt överallt, ljuset uppifrån vänster, sel-out-kontur på allt som står på marken, varma färger.
// Det som står still ritas en gång till en egen bild (cache); bilar, gubbar, maskiner, ljus och partiklar varje bildruta.
import { g, V, PAL, rect, px, bild, skriv, textW, zon, pek, stapel, skugga } from './skarm.js';
import { bilOvan, bil } from './bilar.js';
import { figur, utseende, FOLK } from './figurer.js';
import { ikon } from './grafik.js';
import { BILAR, HALLAR, OMR } from './data.js';
import { S, stjarnFolk, lerdagNu, forman, rusningKvar, rusningOm, rusningOppen, ager, banor, folk, maskin, omr, omrKost, hallKost, hallDag, nastaHall, flaskhals, hallSek, folkKost, maskinKost } from './lager.js';
import { K, L, F, layout, ljusRott, hjalp } from './fabrik.js';
import { T, tal } from './sprak.js';

const A = () => window.ARK;
const cache = new Map();
const duk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
const minns = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export function rensaCache() { cache.clear(); statisk.nyckel = ''; }
const H2 = (s) => parseInt(s.slice(1), 16);

// ---------- kameran ----------
export const KAM = { y: 0, y0: null, top: 0, bot: 0, ox: 0, mal: null };
// fönstret på skärmen där kartan syns
export function vy(top, bot) { KAM.top = top; KAM.bot = bot; KAM.ox = Math.floor((V.W - K.W) / 2); }
const maxKam = () => Math.max(0, L.H - (KAM.bot - KAM.top));
export const tillSkarm = (x, y) => [KAM.ox + x, KAM.top + y - Math.round(KAM.y)];
export function visaRad(y) { KAM.mal = Math.max(0, Math.min(maxKam(), y - (KAM.bot - KAM.top) * 0.35)); }
function styrKamera(dt, las) {
  const inne = pek.y0 >= KAM.top && pek.y0 < KAM.bot;
  if (!las && pek.ner && pek.drag && inne) {
    if (KAM.y0 == null) KAM.y0 = KAM.y;
    KAM.y = KAM.y0 + (pek.y0 - pek.y); KAM.mal = null; pek.rullar = true;
  } else if (!pek.ner) KAM.y0 = null;
  if (KAM.mal != null) { KAM.y += (KAM.mal - KAM.y) * Math.min(1, dt * 6); if (Math.abs(KAM.mal - KAM.y) < 0.5) KAM.mal = null; }
  KAM.y = Math.max(0, Math.min(maxKam(), KAM.y));
}

// ---------- marken ----------
// gräset: fyra varianter av en 16 × 16-ruta (strån, tuvor, klöver, småsten), slumpade per ruta som i Drömgården
const GRAS = [0xa8d65a, 0x86c04a, 0x67a63e, 0x4c8a36, 0x386c2e];
const add = (c, dr, dg, db) => { const k = (v) => Math.max(0, Math.min(255, v | 0)); return (k(((c >> 16) & 255) + dr) << 16) | (k(((c >> 8) & 255) + dg) << 8) | k((c & 255) + db); };
function grasRuta(P, ox, oy, v, bas = GRAS[1]) {
  const hash = A().hash, mix = A().mix, set = (x, y, c) => { if (x >= 0 && y >= 0 && x < 16 && y < 16) P.px(ox + x, oy + y, c); };
  const GL = add(bas, 8, 10, 6), GD = add(bas, -9, -10, -5), GM = mix(bas, GRAS[2], 0.5), GT = GRAS[0], GS = GRAS[2], GY = mix(bas, 0xf6d050, 0.28), GC = add(bas, -10, -4, 8);
  P.rect(ox, oy, 16, 16, bas);
  const h = (i, j, k) => hash(i + v * 31, j + v * 17, k);
  for (let i = 0; i < 3; i++) {
    const cx = 2 + ((h(i, 1, 41) * 12) | 0), cy = 2 + ((h(i, 2, 43) * 12) | 0), c = i === 0 ? GY : i === 1 ? GC : mix(bas, GRAS[2], 0.22);
    for (let y = -1; y <= 1; y++) for (let x = -2; x <= 2; x++) if (Math.abs(x) + Math.abs(y) * 1.6 < 2.2 + h(cx + x, cy + y, 45) * 0.9) set(cx + x, cy + y, c);
  }
  for (let cy = 0; cy < 4; cy++) for (let cx = 0; cx < 4; cx++) {
    const x = cx * 4 + ((h(cx, cy, 1) * 4) | 0), y = cy * 4 + ((h(cx, cy, 2) * 4) | 0);
    switch ((h(cx, cy, 3) * 8) | 0) {
      case 0: set(x, y, GL); set(x, y + 1, GM); break;
      case 1: set(x - 1, y, GL); set(x + 1, y, GT); set(x, y + 1, GM); break;
      case 3: set(x, y - 1, GT); set(x, y, GL); set(x, y + 1, GS); break;
      case 4: set(x, y, GD); set(x + 1, y, GD); break;
      case 5: set(x, y, GT); break;
      default: set(x, y, GD); set(x, y - 1, GL);
    }
  }
  const ex = 3 + ((h(9, 1, 55) * 10) | 0), ey = 3 + ((h(9, 2, 57) * 10) | 0);
  if (v === 1) { set(ex, ey, GS); set(ex + 1, ey, GT); set(ex - 1, ey, GS); set(ex, ey - 1, GS); set(ex, ey + 1, GRAS[3]); }
  if (v === 2) { set(ex, ey, 0xfff8ec); set(ex + 1, ey + 1, GS); }
  if (v === 3) { set(ex, ey, 0xfff0a0); set(ex, ey + 1, GS); }
}
// platsens mark: gräs på landet, stenlagt i stan, gräs vid hamnen, sand vid rallybanan och ljust gräs på Lyxgatan
const MARKBAS = [GRAS[1], 0xc8c0b0, GRAS[1], 0xe2c27e, 0x94cc58];
function markRuta(P, ox, oy, typ, rx, ry) {
  const hash = A().hash, v = (hash(rx, ry, 7) * 4) | 0;
  if (typ === 1) {        // gatsten
    P.rect(ox, oy, 16, 16, 0xc8c0b0);
    for (let y = 0; y < 16; y += 4) for (let x = (y / 4) % 2 ? 2 : 0; x < 16; x += 4) { P.rect(ox + x, oy + y, 3, 3, hash(rx * 4 + x, ry * 4 + y, 3) < 0.5 ? 0xd8d0c0 : 0xc0b8a8); P.px(ox + x, oy + y, 0xe4dccc); }
    return;
  }
  if (typ === 3) {        // sand
    P.rect(ox, oy, 16, 16, 0xe2c27e);
    for (let i = 0; i < 6; i++) { const x = (hash(rx, ry, i) * 15) | 0, y = (hash(ry, rx, i + 9) * 15) | 0; P.px(ox + x, oy + y, i % 2 ? 0xf2dca0 : 0xc8a062); }
    return;
  }
  grasRuta(P, ox, oy, v, MARKBAS[typ]);
}
// asfalt med glesa ljusa korn, en trottoar och vägmarkering
const ASF = [0x8a8278, 0x6e6862, 0x5e5852, 0x4e4844];
function asfalt(P, x, y, w, h, fro = 0) {
  const hash = A().hash;
  P.rect(x, y, w, h, ASF[1]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const r = hash(x + i, y + j, 11 + fro); if (r < 0.035) P.px(x + i, y + j, ASF[0]); else if (r > 0.97) P.px(x + i, y + j, ASF[2]); }
}
function trottoar(P, x, y, w, h) {
  P.rect(x, y, w, h, 0xd8d0c0);
  for (let i = x; i < x + w; i += 8) P.rect(i, y, 1, h, 0xb0a898);
  P.rect(x, y + h - 1, w, 1, 0xb0a898);
}

// ---------- träd, buskar och lyktstolpar (sprites med sel-out) ----------
function trad(v) {
  return minns('trad' + v, () => {
    const P = A().Pix(24, 30), G = GRAS;
    P.skugga(12, 27, 9, 3, 0.3);
    P.rect(10, 18, 4, 9, 0x7c4a2a); P.rect(10, 18, 1, 9, 0xa46a3a);
    const kr = [[12, 11, 10, 9], [7, 14, 5, 4], [17, 14, 5, 4]];
    for (const [cx, cy, rx, ry] of kr) P.ellips(cx, cy, rx, ry, G[3]);
    for (const [cx, cy, rx, ry] of kr) P.ellips(cx - 1, cy - 1, rx - 1, ry - 1, G[2]);
    P.ellips(10, 8, 5, 4, G[1]); P.ellips(9, 7, 2, 2, G[0]);
    if (v === 1) for (const [x, y] of [[8, 12], [15, 9], [13, 15], [6, 15]]) { P.px(x, y, 0xe8604c); P.px(x, y - 1, 0xff9a84); }
    P.kontur();
    return P.canvas();
  });
}
function buske() {
  return minns('buske', () => {
    const P = A().Pix(16, 12);
    P.skugga(8, 10, 7, 2, 0.3);
    P.ellips(8, 6, 7, 4, GRAS[3]); P.ellips(7, 5, 5, 3, GRAS[2]); P.ellips(6, 4, 2, 1, GRAS[1]);
    P.px(4, 6, 0xfff0a0); P.px(11, 5, 0xff9a84);
    P.kontur();
    return P.canvas();
  });
}
function lykta() {
  return minns('lykta', () => {
    const P = A().Pix(8, 26);
    P.skugga(4, 24, 3, 1, 0.3);
    P.rect(3, 6, 2, 18, 0x645e58); P.px(3, 6, 0x8a8278);
    P.rect(1, 2, 6, 5, 0x443e3c); P.rect(2, 3, 4, 3, 0xfff0a0); P.px(2, 3, 0xfff8ec);
    P.kontur();
    return P.canvas();
  });
}

// ---------- hallen (det som står still) ----------
const HX0 = 48, HX1 = 176, VAGG = 12;
const ACCENT = { tvatt: ['#7ccbe6', '#4fb3d9', '#2f80b0'], skolj: ['#a8e4f0', '#6cc4e4', '#3e9ad0'], tork: ['#fff0a0', '#f6d050', '#d8a030'],
  puts: ['#e0b8f0', '#a874d0', '#7a4ca8'], vax: ['#ffc890', '#f6a04a', '#d07428'], inne: ['#b8e08a', '#7cc05a', '#4f9a44'] };
function hallBild(id, bana2, lyx) {
  return minns(`hall_${id}_${bana2}_${lyx}`, () => {
    const W = HX1 - HX0, Hh = K.HALL_H, P = A().Pix(W, Hh), hash = A().hash, ac = ACCENT[id].map(H2);
    const vit = [0xfff8ec, 0xf0e4cc, 0xd8c8ac, 0xb8a88c];
    // golvet: kakel med fogar (lyx: rutigt svartvitt), en mörkare bana med gula hjulskenor och golvbrunn
    const gy0 = VAGG, gy1 = Hh - 4;
    for (let y = gy0; y < gy1; y++) for (let x = 4; x < W - 4; x++) {
      const tx = (x - 4) >> 3, ty = (y - gy0) >> 3, fog = (x - 4) % 8 === 0 || (y - gy0) % 8 === 0;
      let c = lyx ? ((tx + ty) % 2 ? 0x3e384a : 0xf0e4cc) : ((tx + ty) % 2 ? 0xd8dcd4 : 0xccd4d0);
      if (fog) c = lyx ? 0x5a5268 : 0xb4bcb8;
      if (!fog && hash(x, y, 4) < 0.04) c = add(c, 10, 10, 10);
      P.px(x, y, c);
    }
    for (const b of bana2 ? [0, 1] : [0]) {
      const lx = K.BANA[b] - HX0;
      P.rect(lx - 13, gy0, 26, gy1 - gy0, lyx ? 0x5a5268 : 0xa8aca4);
      for (let y = gy0; y < gy1; y++) if ((y + 1) % 6 === 0) P.rect(lx - 13, y, 26, 1, lyx ? 0x4e4658 : 0x9a9e96);
      P.rect(lx - 12, gy0, 2, gy1 - gy0, 0xf6d050); P.rect(lx + 10, gy0, 2, gy1 - gy0, 0xf6d050);
      P.rect(lx - 12, gy0, 1, gy1 - gy0, 0xfff0a0); P.rect(lx + 10, gy0, 1, gy1 - gy0, 0xfff0a0);
      const by = gy0 + ((gy1 - gy0) >> 1) - 2;
      P.rect(lx - 5, by, 10, 5, 0x443e3c); for (let i = 0; i < 5; i++) P.rect(lx - 4 + i * 2, by + 1, 1, 3, 0x8a8278);
      // våta fläckar
      for (let i = 0; i < 5; i++) { const x = lx - 9 + ((hash(i, b, 21) * 18) | 0), y = gy0 + 4 + ((hash(b, i, 23) * (gy1 - gy0 - 8)) | 0); P.px(x, y, 0xa8e4f0); P.px(x + 1, y, 0xd8f2ff); }
    }
    if (!bana2) {
      // utan bana 2: förråd på högra sidan (hyllor, hinkar och däck)
      const sx = K.BANA[1] - HX0 - 18;
      P.rect(sx, gy0, 40, 8, 0xa46a3a); P.rect(sx, gy0, 40, 1, 0xc98e52); P.rect(sx, gy0 + 7, 40, 1, 0x7c4a2a);
      for (let i = 0; i < 4; i++) { P.rect(sx + 3 + i * 9, gy0 + 2, 6, 4, [0x5a90dc, 0xe8604c, 0xf6d050, 0x7cc05a][i]); P.px(sx + 3 + i * 9, gy0 + 2, 0xfff8ec); }
      for (let i = 0; i < 3; i++) { P.ellips(sx + 8 + i * 12, gy1 - 8, 4, 4, 0x443e3c); P.ellips(sx + 8 + i * 12, gy1 - 8, 1, 1, 0x8a8278); }
      P.rect(sx + 30, gy0 + 16, 7, 6, 0x5a90dc); P.rect(sx + 30, gy0 + 16, 7, 1, 0xb8d8ff); P.rect(sx + 31, gy0 + 14, 5, 1, 0x645e58);
    }
    // bakväggen: överkant (ljus) och framsida i vitt med en färgad list, dörrar vid banorna
    P.rect(0, 0, W, 3, vit[1]); P.rect(0, 0, W, 1, vit[0]);
    P.rect(0, 3, W, VAGG - 3, vit[0]);
    P.rect(0, 5, W, 2, ac[1]); P.rect(0, 5, W, 1, ac[0]); P.rect(0, VAGG - 1, W, 1, vit[2]);
    if (lyx) { P.rect(0, 8, W, 1, 0xff5cc0); for (let x = 2; x < W; x += 6) P.px(x, 8, 0xffc0e8); }
    for (const b of [0, 1]) {
      const lx = K.BANA[b] - HX0, oppen = b === 0 || bana2;
      if (oppen) {
        // öppning: rullporten är uppe, en gul-svart kant under balken
        P.rect(lx - 14, 3, 28, VAGG - 3, 0x645e58);
        P.rect(lx - 14, 3, 28, 2, vit[2]);
        for (let x = 0; x < 28; x++) P.px(lx - 14 + x, 5, (x >> 1) % 2 ? 0x2a1c1e : 0xf6d050);
        P.rect(lx - 14, 6, 28, VAGG - 6, 0x8a8278); P.rect(lx - 14, VAGG - 1, 28, 1, 0xa8aca4);
      } else {
        // stängd rullport (bana 2 är inte öppnad)
        P.rect(lx - 14, 3, 28, VAGG - 3, 0xb0a898);
        for (let y = 4; y < VAGG; y += 2) P.rect(lx - 14, y, 28, 1, 0x8a8278);
        P.rect(lx - 2, VAGG - 3, 4, 1, 0x645e58);
      }
    }
    // sidoväggarna och den låga framväggen
    for (const x of [0, W - 4]) { P.rect(x, 0, 4, Hh, vit[1]); P.rect(x, 0, 1, Hh, vit[0]); P.rect(x + 3, VAGG, 1, Hh - VAGG, vit[2]); }
    P.rect(0, Hh - 4, W, 2, vit[1]); P.rect(0, Hh - 4, W, 1, vit[0]); P.rect(0, Hh - 2, W, 2, vit[2]);
    for (const b of bana2 ? [0, 1] : [0]) { const lx = K.BANA[b] - HX0; P.rect(lx - 14, Hh - 4, 28, 4, 0xa8aca4); }
    // väggprydnader: en slangvinda och en hink i hörnet
    P.rect(6, VAGG + 1, 6, 6, 0x3d6cb8); P.ellips(9, VAGG + 4, 2, 2, 0x5a90dc); P.px(8, VAGG + 3, 0xb8d8ff);
    P.rect(7, Hh - 12, 6, 6, 0xe8604c); P.rect(7, Hh - 12, 6, 1, 0xff9a84); P.rect(8, Hh - 13, 4, 1, 0x645e58);
    P.kontur();
    return P.canvas();
  });
}
// byggplatsen för nästa hall: grus, staket och en skylt
function byggplats(id) {
  return minns('bygg_' + id, () => {
    const W = HX1 - HX0, Hh = K.HALL_H, P = A().Pix(W, Hh), hash = A().hash;
    for (let y = 2; y < Hh - 2; y++) for (let x = 2; x < W - 2; x++) { const r = hash(x, y, 31); P.px(x, y, r < 0.1 ? 0xb98450 : r > 0.93 ? 0xe2c27e : 0xd8a868); }
    // högar med sand och plankor
    P.ellips(26, 22, 10, 6, 0xe2c27e); P.ellips(24, 20, 6, 3, 0xf2dca0);
    P.rect(W - 46, Hh - 22, 30, 4, 0xc98e52); P.rect(W - 46, Hh - 22, 30, 1, 0xe8b878); P.rect(W - 44, Hh - 18, 30, 4, 0xa46a3a);
    // staket runt om (öppning vid banan)
    const lx = K.BANA[0] - HX0;
    for (let x = 0; x < W; x++) {
      if (x > lx - 16 && x < lx + 16) continue;
      for (const y of [1, Hh - 6]) { P.px(x, y + 2, 0xc98e52); P.px(x, y + 3, 0xa46a3a); if (x % 8 === 0) { P.rect(x, y, 2, 6, 0xa46a3a); P.px(x, y, 0xe8b878); } }
    }
    for (let y = 1; y < Hh - 1; y++) for (const x of [0, W - 2]) { P.px(x, y, 0xa46a3a); if (y % 8 === 0) P.rect(x, y, 2, 2, 0xe8b878); }
    P.kontur();
    return P.canvas();
  });
}
// kassan: en liten kiosk med markis och en kassörska i fönstret
function kiosk() {
  return minns('kiosk', () => {
    const P = A().Pix(30, 34);
    P.skugga(15, 31, 13, 3, 0.3);
    P.rect(2, 10, 26, 20, 0xfff8ec); P.rect(2, 10, 1, 20, 0xfff8ec); P.rect(27, 10, 1, 20, 0xd8c8ac);
    P.rect(6, 14, 18, 9, 0x6cc4e4); P.rect(6, 14, 18, 1, 0xa8e4f0); P.rect(6, 22, 18, 2, 0xa46a3a);
    P.rect(0, 2, 30, 8, 0xe8604c); for (let x = 0; x < 30; x += 6) P.rect(x, 2, 3, 8, 0xfff8ec);
    P.rect(0, 9, 30, 1, 0xc23e3a); P.rect(0, 2, 30, 1, 0xff9a84);
    P.rect(4, 26, 22, 4, 0xd8c8ac);
    P.kontur();
    const c = P.canvas(), x = c.getContext('2d');
    x.drawImage(figur(utseende(7, 'kund'), 0, 0), 7, 7, 16, 16, 7, 9, 16, 16);
    return c;
  });
}
// områdena: kaféet, reklamskylten och personalrummet
function omrBild(k, niva) {
  return minns(`omr_${k}_${niva}`, () => {
    const P = A().Pix(44, 44);
    if (!niva) {        // tom tomt med en «till salu»-skylt
      for (let x = 2; x < 42; x += 4) { P.rect(x, 38, 2, 4, 0xa46a3a); P.px(x, 38, 0xe8b878); }
      P.rect(2, 39, 40, 1, 0xc98e52);
      P.rect(20, 18, 2, 20, 0x7c4a2a); P.rect(12, 10, 18, 11, 0xc98e52); P.rect(12, 10, 18, 1, 0xe8b878); P.rect(12, 20, 18, 1, 0x7c4a2a);
      P.kontur(); return P.canvas();
    }
    P.skugga(22, 41, 20, 3, 0.3);
    if (k === 'skylt') {
      P.rect(8, 22, 3, 19, 0x7c4a2a); P.rect(33, 22, 3, 19, 0x7c4a2a);
      P.rect(2, 4, 40, 20, 0x3d6cb8); P.rect(3, 5, 38, 18, 0x5a90dc); P.rect(3, 5, 38, 1, 0xb8d8ff);
      P.ellips(14, 14, 5, 5, 0xfff8ec); P.ellips(13, 13, 2, 2, 0xb8d8ff);
      P.rect(22, 9, 16, 3, 0xfff0a0); P.rect(22, 14, 12, 2, 0xfff8ec); P.rect(22, 18, 14, 2, 0xfff8ec);
      for (let i = 0; i < Math.min(niva, 4); i++) P.px(5 + i * 3, 21, 0xf6d050);
    } else if (k === 'kafe') {
      P.rect(4, 16, 36, 24, 0xe8b878); P.rect(4, 16, 36, 1, 0xfff4dc);
      for (let y = 18; y < 40; y += 3) P.rect(4, y, 36, 1, 0xc98e52);
      P.rect(2, 6, 40, 10, 0x7cc05a); for (let x = 2; x < 42; x += 8) P.rect(x, 6, 4, 10, 0xfff8ec);
      P.rect(2, 15, 40, 1, 0x4f9a44);
      P.rect(9, 22, 12, 9, 0x6cc4e4); P.rect(9, 22, 12, 1, 0xa8e4f0); P.rect(26, 24, 8, 16, 0x7c4a2a); P.px(32, 32, 0xf6d050);
      P.ellips(12, 38, 3, 2, 0xfff8ec);
    } else {            // personalrummet: ett litet hus med tegeltak
      P.rect(5, 18, 34, 22, 0xfff4dc); P.rect(38, 18, 1, 22, 0xd8c8ac);
      for (let i = 0; i < 9; i++) P.rect(3 + i, 18 - i, 38 - i * 2, 1, i % 3 === 0 ? 0xa03a32 : 0xc8503e);
      P.rect(3, 18, 38, 1, 0x762a2a);
      P.rect(10, 24, 10, 8, 0x6cc4e4); P.rect(10, 24, 10, 1, 0xa8e4f0); P.rect(15, 24, 1, 8, 0xfff8ec);
      P.rect(25, 26, 8, 14, 0xa46a3a); P.px(31, 33, 0xf6d050);
      P.rect(30, 6, 4, 6, 0xa03a32);
    }
    P.kontur();
    return P.canvas();
  });
}

// ---------- hela kartan som står still ----------
const statisk = { c: null, nyckel: '' };
function ritaStatisk() {
  const nyckel = `${L.nyckel}|${['kafe', 'skylt', 'rast'].map(omr).join('')}|${ager('lyxbox') ? 1 : 0}|${S.plats}`;
  if (statisk.nyckel === nyckel) return statisk.c;
  statisk.nyckel = nyckel;
  const W = K.W, Hm = L.H, P = A().Pix(W, Hm), typ = S.plats, b2 = banor() > 1, lyx = ager('lyxbox');
  for (let y = 0; y < Hm; y += 16) for (let x = 0; x < W; x += 16) markRuta(P, x, y, typ, x >> 4, y >> 4);
  if (typ === 2) { for (let y = 0; y < Hm; y++) for (let x = 0; x < 30; x++) { const v = A().hash(x, y, 5); P.px(x, y, x > 26 ? 0xf2dca0 : v < 0.04 ? 0xa8e4f0 : 0x3e9ad0); } }
  // gatan överst och utfarten längst ner
  trottoar(P, 0, 0, W, 6); asfalt(P, 0, 6, W, 28); trottoar(P, 0, 34, W, 6);
  for (let x = 4; x < W; x += 16) P.rect(x, 19, 8, 2, 0xfff8ec);
  trottoar(P, 0, L.utfart - 6, W, 6); asfalt(P, 0, L.utfart, W, 28, 3); trottoar(P, 0, L.utfart + 28, W, 6);
  for (let x = 4; x < W; x += 16) P.rect(x, L.utfart + 13, 8, 2, 0xfff8ec);
  // infarten och ytan framför Tvätthallen
  asfalt(P, K.BANA[0] - 16, 34, 32, L.h0 - 34, 5);
  if (b2) asfalt(P, K.BANA[0] - 16, L.h0 - 52, K.BANA[1] - K.BANA[0] + 32, 52, 6);
  for (let y = 40; y < L.h0 - 8; y += 10) P.rect(K.BANA[0] - 1, y, 2, 5, 0xfff8ec);
  // gårdarna mellan hallarna och banorna
  L.rader.forEach((r, i) => {
    const y = r.y + K.HALL_H, h = K.BLOCK - K.HALL_H;
    P.rect(HX0 - 4, y, HX1 - HX0 + 8, h, 0xd8d0c0);
    for (let yy = y; yy < y + h; yy += 8) for (let xx = HX0 - 4 + ((yy >> 3) % 2) * 4; xx < HX1 + 4; xx += 8) { P.rect(xx, yy, 7, 7, 0xd0c8b8); P.px(xx, yy, 0xe4dccc); }
    for (const b of b2 ? [0, 1] : [0]) {
      asfalt(P, K.BANA[b] - 16, y, 32, h, 7 + i);
      P.rect(K.BANA[b] - 14, y + h - 3, 28, 2, 0xfff8ec);           // stopplinjen före nästa hall
    }
    if (!r.byggd) return;
  });
  // kassans yta
  P.rect(HX0 - 4, L.kassa, HX1 - HX0 + 8, K.KASSA_H - 6, 0xd8d0c0);
  for (const b of b2 ? [0, 1] : [0]) asfalt(P, K.BANA[b] - 16, L.kassa, 32, K.KASSA_H, 9);
  for (const b of b2 ? [0, 1] : [0]) asfalt(P, K.BANA[b] - 16, L.h0 - 12, 32, 12, 10);
  // hallarna och byggplatsen
  const c = P.canvas(), x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  for (const r of L.rader) x.drawImage(r.byggd ? hallBild(r.id, b2, lyx) : byggplats(r.id), HX0, r.y);
  x.drawImage(kiosk(), K.BANA[0] - 16 - 31, L.kassa + 8);
  // träd, buskar och lyktor längs kanterna (sidan där det finns plats)
  const hash = A().hash;
  for (let y = 44; y < Hm - 50; y += 30) {
    const v = hash(y, 3, 1);
    if (y > L.h0 - 30 && y < L.h0 + 40) continue;
    if (typ !== 2) x.drawImage(v < 0.6 ? trad(v < 0.2 ? 1 : 0) : buske(), 6 + ((hash(y, 1, 2) * 12) | 0), y);
    x.drawImage(v < 0.5 ? trad(0) : buske(), W - 30 + ((hash(y, 2, 2) * 6) | 0), y + 10);
  }
  for (const yy of [44, L.utfart - 30]) x.drawImage(lykta(), K.BANA[0] + 20, yy);
  // områdena
  const omrPlats = { skylt: [2, 42], kafe: [2, L.h0 - 4], rast: [W - 46, L.h0 + 74] };
  for (const [k, [ox, oy]] of Object.entries(omrPlats)) x.drawImage(omrBild(k, omr(k)), ox, oy);
  statisk.c = c;
  return c;
}
export const OMR_PLATS = () => ({ skylt: [4, 42], kafe: [4, L.h0 - 4], rast: [K.W - 47, L.h0 + 74] });     // 4 in från kanten: 430-skärmen visar 215 av 224

// ---------- lera, skum, vatten och glans på bilen ----------
// en mask per bil och nivå (0–6): leran är fläckar i jordtoner, skummet vita bubblor, vattnet blå glimtar
function overlag(modell, rikt, typ, niva) {
  return minns(`ol${modell}${rikt}${typ}${niva}`, () => {
    const b = bilOvan(modell, rikt), P = A().Pix(b.w, b.h), hash = A().hash, t = niva / 6;
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
      const m = b.mask[y * b.w + x];
      if (m !== 1 && m !== 2) continue;
      if (typ === 'lera') {
        // stora fläckar (4 × 4-block med mjuka kanter), mest nertill där hjulen stänker
        const r = hash(x >> 2, y >> 2, 3) * 0.75 + hash(x >> 1, y >> 1, 4) * 0.25 - (y / b.h) * 0.3 + 0.1;
        if (r < t * 0.8) {
          const kant = hash((x - 1) >> 2, y >> 2, 3) * 0.75 + hash((x - 1) >> 1, y >> 1, 4) * 0.25 - (y / b.h) * 0.3 + 0.1 >= t * 0.8;
          P.px(x, y, kant ? 0xb98450 : hash(x >> 2, y >> 2, 5) < 0.4 ? 0x74482c : 0x96643c);
        }
      } else if (typ === 'vat') {
        if (hash(x, y, 8) < t * 0.07) P.px(x, y, 0xa8e4f0);
      }
    }
    if (typ === 'skum') {
      const n = Math.round(t * 14);
      for (let i = 0; i < n; i++) {
        const cx = 2 + hash(i, modell, 9) * (b.w - 4), cy = 2 + hash(modell, i, 10) * (b.h - 4), r = 1 + ((hash(i, i, 11) * 2.5) | 0);
        P.ellips(Math.round(cx), Math.round(cy), r, r, 0xfff8ec); P.px(Math.round(cx) - 1, Math.round(cy) - 1, 0xffffff);
        if (r > 1) P.px(Math.round(cx) + 1, Math.round(cy) + r, 0xd8c8ac);
      }
      // klipp skummet till bilens form
      for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (!b.mask[y * b.w + x]) P.d[y * b.w + x] = -1;
    }
    return P.canvas();
  });
}
const steg6 = (v) => Math.max(0, Math.min(6, Math.round(v * 6)));
function ritaBil(b, t) {
  const sp = bilOvan(b.modell, b.rikt, b.guld ? 'guld' : null), [sx, sy] = tillSkarm(Math.round(b.x - sp.w / 2), Math.round(b.y - sp.h / 2));
  skugga(sx + sp.w / 2, sy + sp.h - 2, Math.round(sp.w / 2) + 1, 3);
  bild(sp.c, sx, sy);
  if (b.lera > 0.02) bild(overlag(b.modell, b.rikt, 'lera', steg6(b.lera / 0.8)), sx, sy);
  if (b.skum > 0.05) bild(overlag(b.modell, b.rikt, 'skum', steg6(b.skum)), sx, sy);
  if (b.vat > 0.05) bild(overlag(b.modell, b.rikt, 'vat', steg6(b.vat)), sx, sy);
  if (b.guld) {
    // guldbilen blänker hela tiden: ett vitt kors som vandrar över taket
    const a = (t * 0.9 + b.id * 0.31) % 1;
    if (a < 0.4) { const gx = sx + 3 + Math.round(a / 0.4 * (sp.w - 6)), gy = sy + 3 + Math.round((sp.h - 10) * (0.3 + 0.4 * (b.id % 2))), s = a < 0.1 || a > 0.3 ? 1 : 2; rect(gx - s, gy, s * 2 + 1, 1, PAL.vit); rect(gx, gy - s, 1, s * 2 + 1, PAL.vit); }
  }
  if (b.glans > 0.3) {
    // glittret: små kors som blinkar
    for (let i = 0; i < 3; i++) {
      const a = (t * 1.6 + i * 0.37 + b.id * 0.13) % 1;
      if (a > 0.5) continue;
      const gx = sx + 3 + ((i * 7 + b.id * 5) % (sp.w - 6)), gy = sy + 3 + ((i * 13 + b.id * 3) % (sp.h - 8)), s = a < 0.25 ? 1 : 2;
      rect(gx - s, gy, s * 2 + 1, 1, PAL.vit); rect(gx, gy - s, 1, s * 2 + 1, PAL.vit);
    }
  }
  return { sx, sy, w: sp.w, h: sp.h };
}

// ---------- gubbarna ----------
const ARB = new Map();          // nyckel hall:k → { x, y, t }
// en nyanställd kommer gående in från kartans vänsterkant i stället för att dyka upp i hallen
const NYA = new Set();
export function nyAnstalld(hall, k = folk(hall).length - 1) { NYA.add(`${hall}:${k}`); }
const VERKTYG = {
  tvatt: (x, y, t) => { rect(x, y, 4, 3, PAL.gul1); px(x, y, PAL.gul0); },
  skolj: (x, y) => { rect(x, y, 4, 2, '#3d6cb8'); px(x + 4, y, '#b8d8ff'); },
  tork: (x, y, t) => { rect(x, y, 5, 4, PAL.vit); rect(x, y + 3, 5, 1, PAL.vit2); },
  puts: (x, y) => { rect(x, y, 4, 3, PAL.rod1); px(x, y, PAL.rod0); },
  vax: (x, y) => { rect(x, y, 4, 4, PAL.ora1); rect(x, y, 4, 1, PAL.gul0); },
  inne: (x, y) => { rect(x - 2, y + 2, 5, 4, PAL.rod2); px(x - 2, y + 2, PAL.rod0); rect(x + 2, y, 1, 3, PAL.sten3); },
};
const PARTIKEL = { tvatt: 'bubbla', skolj: 'droppe', tork: 'luft', puts: 'glitter', vax: 'glitter', inne: 'damm' };
function look(namn) { const k = namn.toLowerCase(); if (FOLK[k]) return FOLK[k]; let h = 0; for (const c of namn) h = (h * 31 + c.charCodeAt(0)) | 0; return utseende(h, 'personal'); }
// en uppsättning personal per hall: med två banor går de till bilen som tvättas, och är båda banorna igång delar de
// upp sig (första och tredje i bana 1, andra i bana 2)
function gubbar(rad, bilar, t, dt, lista) {
  const egna = folk(rad.id), namn = [...egna, ...stjarnFolk(rad.id)], igang = bilar.map((b) => !!(b && b.fas === 'jobb'));
  namn.forEach((n, k) => {
    const bana = igang[0] && igang[1] ? k % 2 : igang[1] ? 1 : 0, bil = bilar[bana], bx = K.BANA[bana];
    const nyckel = `${rad.id}:${k}`;
    let a = ARB.get(nyckel);
    if (!a) { a = NYA.delete(nyckel) ? { x: -12, y: rad.y + K.HALL_H + 18 } : { x: bx + (k === 1 ? 22 : -22), y: rad.y + 28 + k * 10 }; ARB.set(nyckel, a); }
    let mx, my, dir = 0, spegel = false;
    const jobb = bil && bil.fas === 'jobb';
    if (jobb) {
      const sp = bilOvan(bil.modell, 'ner'), halv = sp.h / 2, sv = Math.sin(t * 0.9 + k * 2.1);
      if (k === 0) { mx = bx - 17; my = bil.y + sv * (halv - 8) + 8; dir = 2; }
      else if (k === 1) { mx = bx + 17; my = bil.y - sv * (halv - 8) + 8; dir = 2; spegel = true; }
      else if (k === 2) { mx = bx + Math.sin(t * 1.3) * 5; my = bil.y - halv + 1; dir = 0; }
      else { mx = bx - Math.sin(t * 1.1) * 5; my = bil.y + halv + 10; dir = 1; }               // den fjärde (stjärnpersonal) bakom bilen
    } else {
      mx = bx + (k === 1 ? 20 : k === 3 ? 20 : -20); my = rad.y + 30 + (k >= 2 ? 24 : 0);
    }
    const dx = mx - a.x, dy = my - a.y, d = Math.hypot(dx, dy), fart = 34 * dt;
    const gar = d > 1.5;
    if (gar) { a.x += dx / d * Math.min(d, fart); a.y += dy / d * Math.min(d, fart); if (!jobb) { dir = Math.abs(dx) > Math.abs(dy) ? 2 : dy > 0 ? 0 : 1; spegel = dx < 0; } }
    const bildNr = gar ? 1 + (Math.floor(t * 8) % 2) : jobb ? Math.floor(t * 4) % 2 : 0;
    lista.push({ y: a.y, rita: () => {
      const [sx, sy] = tillSkarm(Math.round(a.x - 8), Math.round(a.y - 26));
      skugga(sx + 8, sy + 25, 6, 2);
      bild(figur(look(n), dir, bildNr), sx, sy, spegel);
      if (k >= egna.length) bild(ikon('stjarna'), sx + 2, sy - 11 + (Math.floor(t * 2) % 2));      // stjärnpersonalen har en stjärna över huvudet
      if (jobb) {
        const hx = spegel ? sx - 1 : dir === 2 ? sx + 13 : sx + 6, hy = sy + 15 + (Math.floor(t * 6) % 2);
        (VERKTYG[rad.id] || VERKTYG.tvatt)(hx, hy, t);
        if (Math.random() < dt * 5) partikel(PARTIKEL[rad.id], a.x + (spegel ? -8 : dir === 2 ? 8 : 0), a.y - 12);
      }
    } });
  });
}

// förmannen: står mellan banorna nedanför sin hall med gul hjälm och skrivplatta, och tittar på bana 1 och bana 2 i tur och ordning
function formannen(rad, t, lista) {
  const fm = forman(rad.id), x = 112, y = rad.y + K.HALL_H + 24;
  const fas = Math.floor((t + rad.y * 0.07) / 2.6) % 3, dir = fas === 1 ? 2 : 0, spegel = fas === 2;
  lista.push({ y, rita: () => {
    const [sx, sy] = tillSkarm(x - 8, y - 26);
    skugga(sx + 8, sy + 25, 6, 2);
    bild(figur({ ...look(fm), hjalm: true }, fas === 2 ? 2 : dir, 0), sx, sy, spegel);
    // skrivplattan i händerna: brun platta med ett papper, och pennan rör sig ibland
    const px0 = dir === 0 && !spegel ? sx + 9 : spegel ? sx + 1 : sx + 11, py0 = sy + 13;
    rect(px0, py0, 5, 6, PAL.kontur); rect(px0 + 1, py0 + 1, 3, 4, PAL.vit); rect(px0 + 1, py0, 3, 1, PAL.tra2);
    if (Math.floor(t * 3) % 4 === 0) px(px0 + 2, py0 + 2 + (Math.floor(t * 6) % 2), PAL.ink);
  } });
}

// ---------- maskinerna ----------
const BAGE = { tvatt: ['#e8604c', '#c23e3a'], skolj: ['#5a90dc', '#3d6cb8'], tork: ['#f6d050', '#d8a030'], puts: ['#a874d0', '#7a4ca8'], vax: ['#f6a04a', '#d07428'], inne: ['#7cc05a', '#4f9a44'] };
function maskiner(rad, bana, bil, t, lista) {
  const niva = maskin(rad.id);
  if (!niva) return;
  const bx = K.BANA[bana], jobb = bil && bil.fas === 'jobb', [f0, f1] = BAGE[rad.id];
  const sp = bil ? bilOvan(bil.modell, 'ner') : null;
  const gy = jobb ? Math.round(bil.y - sp.h / 2 + 4 + (sp.h - 8) * (0.5 + 0.5 * Math.sin(t * 1.6))) : rad.y + 18;
  lista.push({ y: 9999, rita: () => {
    // nivå 3: plastgardiner i dörrarna (tunneln)
    if (niva >= 3) for (const yy of [rad.y + 6, rad.y + K.HALL_H - 6]) {
      const [x0, y0] = tillSkarm(bx - 13, yy);
      for (let i = 0; i < 13; i++) rect(x0 + i * 2, y0, 2, 6 + ((i + Math.floor(t * 3)) % 2), [PAL.rod1, PAL.bla2, PAL.gul1][i % 3]);
    }
    // rullborstar längs sidorna (nivå 2 och 3)
    if (niva >= 2) for (const s of [-1, 1]) {
      const [cx, cy] = tillSkarm(bx + s * 16, gy + 4);
      rect(cx - 4, cy - 4, 9, 9, PAL.kontur); rect(cx - 3, cy - 3, 7, 7, f0);
      const v = Math.floor(t * (jobb ? 14 : 2)) % 4;
      for (let i = 0; i < 4; i++) { const ax = [0, 2, 0, -2][(i + v) % 4], ay = [-2, 0, 2, 0][(i + v) % 4]; px(cx + ax, cy + ay, i % 2 ? PAL.vit : f1); }
      px(cx, cy, PAL.kontur);
    }
    // bågen: två stolpar och en balk som åker längs bilen
    const [x0, y0] = tillSkarm(bx - 18, gy);
    rect(x0, y0 - 2, 4, 8, PAL.kontur); rect(x0 + 32, y0 - 2, 4, 8, PAL.kontur);
    rect(x0 + 1, y0 - 1, 2, 6, PAL.sten1); rect(x0 + 33, y0 - 1, 2, 6, PAL.sten1);
    rect(x0, y0 - 4, 36, 7, PAL.kontur); rect(x0 + 1, y0 - 3, 34, 2, PAL.sten0); rect(x0 + 1, y0 - 1, 34, 3, f0); rect(x0 + 1, y0 + 1, 34, 1, f1);
    for (let i = 0; i < 5; i++) px(x0 + 5 + i * 6, y0 + 3, jobb && (Math.floor(t * 10) + i) % 2 ? PAL.gul0 : PAL.sten2);
    if (niva >= 3) { px(x0 + 2, y0 - 3, Math.floor(t * 4) % 2 ? PAL.gul0 : PAL.ora1); px(x0 + 33, y0 - 3, Math.floor(t * 4) % 2 ? PAL.ora1 : PAL.gul0); }
    if (jobb && Math.random() < 0.5) partikel(PARTIKEL[rad.id], bx - 12 + Math.random() * 24, gy + 4);
  } });
}

// ---------- rödljusen ----------
function ritaLjus(x, y, rott) {
  const [sx, sy] = tillSkarm(x, y);
  skugga(sx + 3, sy + 16, 3, 1);
  rect(sx + 2, sy + 9, 2, 8, PAL.sten3);
  rect(sx, sy - 4, 6, 14, PAL.kontur); rect(sx + 1, sy - 3, 4, 12, '#443e3c');
  rect(sx + 1, sy - 2, 4, 3, rott ? PAL.rod1 : '#5a3a3a'); if (rott) px(sx + 1, sy - 2, PAL.rod0);
  rect(sx + 1, sy + 2, 4, 2, '#5a5040');
  rect(sx + 1, sy + 5, 4, 3, rott ? '#3a4a3a' : '#62c86a'); if (!rott) px(sx + 1, sy + 5, '#c8ffb0');
}

// ---------- partiklarna ----------
const PART = [];
export function partikel(typ, x, y, n = 1) {
  for (let i = 0; i < n; i++) PART.push({ typ, x: x + (Math.random() - 0.5) * 4, y: y + (Math.random() - 0.5) * 4, vx: (Math.random() - 0.5) * 16, vy: -8 - Math.random() * 12, t: 0, d: 0.6 + Math.random() * 0.5 });
  if (PART.length > 220) PART.splice(0, PART.length - 220);
}
function ritaPartiklar(dt) {
  for (let i = PART.length - 1; i >= 0; i--) {
    const p = PART[i];
    p.t += dt; if (p.t > p.d) { PART.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; if (p.typ === 'droppe') p.vy += 60 * dt;
    const [sx, sy] = tillSkarm(Math.round(p.x), Math.round(p.y));
    if (p.typ === 'bubbla') { const s = p.t < p.d * 0.6 ? 1 : 0; rect(sx - s, sy, 2 * s + 1, 1, PAL.vit); rect(sx, sy - s, 1, 2 * s + 1, PAL.vit); px(sx, sy, '#c4ecf8'); }
    else if (p.typ === 'droppe') { px(sx, sy, '#6cc4e4'); px(sx, sy - 1, '#a8e4f0'); }
    else if (p.typ === 'luft') rect(sx - 2, sy, 4, 1, 'rgba(255,248,236,0.8)');
    else if (p.typ === 'glitter') { const s = (p.t * 8 | 0) % 2 + 1; rect(sx - s, sy, s * 2 + 1, 1, PAL.gul0); rect(sx, sy - s, 1, s * 2 + 1, PAL.vit); }
    else if (p.typ === 'damm') px(sx, sy, PAL.gr3);
    else if (p.typ === 'mynt') { bild(ikon('mynt'), sx - 6, sy - 6); }
  }
}

// ---------- ritningen ----------
let H = {};
export const kartHandelser = (h) => { H = h; };
export function rita(t, dt, o = {}) {
  layout();
  styrKamera(dt, o.las);
  g.save(); g.beginPath(); g.rect(0, KAM.top, V.W, KAM.bot - KAM.top); g.clip();
  rect(0, KAM.top, V.W, KAM.bot - KAM.top, '#' + MARKBAS[S.plats].toString(16).padStart(6, '0'));
  const st = ritaStatisk(), [ox, oy] = tillSkarm(0, 0);
  g.drawImage(st, ox, oy);
  const synlig = (y0, y1) => y1 >= Math.round(KAM.y) - 20 && y0 <= Math.round(KAM.y) + (KAM.bot - KAM.top) + 20;
  const lista = [];
  // hallarna: gubbar, maskiner och ljus
  L.rader.forEach((r) => {
    if (!r.byggd || !synlig(r.y - 40, r.y + K.HALL_H + 20)) return;
    const bilar = [];
    for (let b = 0; b < banor(); b++) {
      const bana = F.banor[b], s = bana && bana.st.find((x) => x.typ === 'hall' && x.hall === r.id);
      const bil = s && s.bil && !s.bil.vag.length ? s.bil : null;
      bilar.push(bil);
      maskiner(r, b, bil, t, lista);
      lista.push({ y: r.y - 2, rita: () => ritaLjus(K.BANA[b] + 16, r.y - 14, ljusRott(b, r.id)) });
    }
    gubbar(r, bilar, t, dt, lista);
    if (forman(r.id)) formannen(r, t, lista);
  });
  // bilarna
  for (const b of F.bilar) {
    if (!synlig(b.y - 30, b.y + 30)) continue;
    lista.push({ y: b.y + 14, bil: b, rita: () => {
      const r = ritaBil(b, t);
      if (b.fas === 'jobb') stapel(r.sx + 2, r.sy - 5, r.w - 4, 3, b.arbete, PAL.filt1, PAL.kontur);
      if (b.arg) { rect(r.sx + r.w / 2 - 3, r.sy - 12, 7, 9, PAL.kontur); rect(r.sx + r.w / 2 - 2, r.sy - 11, 5, 7, PAL.vit); rect(r.sx + r.w / 2, r.sy - 10, 1, 3, PAL.rod2); px(r.sx + r.w / 2, r.sy - 6, PAL.rod2); }
      else if (b.special && b.fas !== 'ut') bild(ikon('stjarna'), r.sx + r.w / 2 - 6, r.sy - 14);
      else if (b.onskan && b.fas !== 'ut') pratbubbla(r.sx + r.w / 2, r.sy - 3, b.onskOk ? 'bock' : HALLAR.find((h) => h.id === b.onskan).ikon, t);
      else if (F.ko.includes(b) && b.vantat > b.talamod * 0.6 && !b.special) bild(ikon('klocka'), r.sx + r.w / 2 - 6, r.sy - 14);
    } });
  }
  liv(t, lista, synlig);
  dekorer(t, lista, synlig);
  lista.sort((a, b) => a.y - b.y);
  for (const d of lista) d.rita();
  ritaPartiklar(dt);
  // texterna på byggplatsen: vad hallen heter och kostar
  for (const r of L.rader) {
    if (r.byggd || !synlig(r.y, r.y + K.HALL_H)) continue;
    const h = HALLAR.find((x) => x.id === r.id), [sx, sy] = tillSkarm(K.BANA[1] - 14, r.y + 20);
    const lasT = S.dag.n < hallDag(r.id);
    rect(sx - 26, sy - 4, 66, 30, PAL.kontur); rect(sx - 25, sy - 3, 64, 28, PAL.pap1); rect(sx - 25, sy - 3, 64, 1, PAL.vit); rect(sx - 25, sy + 23, 64, 1, PAL.pap3);
    bild(ikon(h.ikon), sx - 22, sy);
    skriv(T(h.namn), sx - 8, sy + 2, { color: PAL.ink });
    bild(ikon(lasT ? 'las' : 'mynt'), sx - 22, sy + 12);
    skriv(lasT ? T(['Day {0}', 'Dag {0}'], hallDag(r.id)) : tal(hallKost(r.id)), sx - 8, sy + 14, { color: lasT ? PAL.ink2 : S.mynt >= hallKost(r.id) ? PAL.filt3 : PAL.rod2 });
  }
  ritaBygge(synlig);
  if (lerdagNu()) ritaRegn(t);
  ritaFest();
  lappar(synlig);
  ritaRusning(t);
  ritaKassaremsa(t);
  g.restore();
  zoner(o);
}
// en liten lapp i kartans fönster: pergament med färgad list (röd = flaskhals, grön = något att köpa)
function lapp(sx, sy, s, list, hoger = false) {
  const w = textW(s) + 8, x = Math.round(hoger ? sx - w : sx), y = Math.round(sy);
  rect(x, y, w, 11, PAL.kontur); rect(x + 1, y + 1, w - 2, 9, PAL.pap0); rect(x + 1, y + 1, 2, 9, list); rect(x + 1, y + 9, w - 2, 1, PAL.pap2);
  skriv(s, x + 5, y + 2, { color: PAL.ink });
  return w;
}
// kundens önskemål: en pratbubbla med hallens ikon (eller en bock när önskan är uppfylld) ovanför bilen
function pratbubbla(cx, botten, ik, t) {
  const c = ikon(ik), w = c.width + 6, h = c.height + 5, x = Math.round(cx - w / 2), y = botten - h - 3 - (Math.floor(t * 2) % 2);
  rect(x + 1, y, w - 2, h, PAL.kontur); rect(x, y + 1, w, h - 2, PAL.kontur);
  rect(x + 1, y + 1, w - 2, h - 2, PAL.vit);
  rect(x + 3, y + h, 3, 1, PAL.kontur); rect(x + 4, y + h - 1, 1, 1, PAL.vit); px(x + 4, y + h + 1, PAL.kontur);
  bild(c, x + 3, y + 2);
}

// ---------- liv runt fabriken: gäster vid kaféet och personal på rast vid personalrummet ----------
function anga(sx, sy, t, fas) { const f = Math.floor(t * 3 + fas) % 3; px(sx + (f === 1 ? 1 : 0), sy - 2 - f, 'rgba(255,248,236,0.8)'); px(sx, sy - 5 - f, 'rgba(255,248,236,0.5)'); }
function liv(t, lista, synlig) {
  const kafe = omr('kafe'), rast = omr('rast');
  // kaféet: fler gäster ju högre nivå, med ryggen mot oss vid disken; en vänder sig om och dricker
  if (kafe && synlig(L.h0 - 4, L.h0 + 56)) {
    for (let i = 0; i < Math.min(2, kafe); i++) {
      const x = 12 + i * 16, y = L.h0 + 54, vand = Math.floor(t / 3 + i * 1.7) % 4 === 0;
      lista.push({ y, rita: () => {
        const [sx, sy] = tillSkarm(x, y - 26), hopp = vand ? 0 : Math.floor(t * 1.5 + i) % 2;
        skugga(sx + 8, sy + 25, 5, 2);
        bild(figur(utseende(31 + i * 7 + S.plats, 'kund'), vand ? 0 : 1, 0), sx, sy - hopp);
        if (vand) { rect(sx + 10, sy + 15, 3, 3, PAL.vit); anga(sx + 11, sy + 14, t, i); }
      } });
    }
  }
  // personalrummet: någon tar en kaffe framför dörren och vinkar ibland
  if (rast && synlig(L.h0 + 74, L.h0 + 124)) {
    const x = K.W - 46 + 21, y = L.h0 + 74 + 46;
    lista.push({ y, rita: () => {
      const [sx, sy] = tillSkarm(x, y - 26), vinka = Math.floor(t / 2.5) % 5 === 0;
      skugga(sx + 8, sy + 25, 5, 2);
      bild(figur(utseende(77 + S.plats, 'personal'), 0, vinka ? Math.floor(t * 6) % 2 + 1 : 0), sx, sy);
      rect(sx + 11, sy + 15, 3, 3, PAL.vit); anga(sx + 12, sy + 14, t, 0);
    } });
  }
}

// ---------- dekorationerna från Bilbokens guldsidor (rapporten s5): på gräsmattan till höger om infarten ----------
const DEKOR_PLATS = { pokal: [152, 66], blommor: [124, 124], flagga: [184, 62], fontan: [150, 96], staty: [126, 78], guldbil: [176, 128] };
let DEKOR_NY = null;
export function visaDekor(dk) { DEKOR_NY = { dk, t0: performance.now() / 1000 }; KAM.mal = 0; }
function blommor() {
  return minns('dek_blommor', () => {
    const P = A().Pix(28, 12);
    P.skugga(14, 10, 13, 1, 0.25);
    P.rect(1, 4, 26, 6, 0x96643c); P.rect(1, 4, 26, 1, 0xb98450); P.rect(1, 9, 26, 1, 0x74482c);
    const f = [0xe8604c, 0xf6d050, 0xfff8ec, 0xf2a090, 0xb884d8];
    for (let i = 0; i < 8; i++) { const x = 3 + i * 3, y = 2 + (i % 2); P.rect(x, y + 1, 1, 3, 0x4f9a44); P.rect(x - 1, y, 3, 1, f[i % 5]); P.px(x, y - 1, f[i % 5]); P.px(x, y, 0xfff0a0); }
    P.kontur();
    return P.canvas();
  });
}
function flaggStang() {
  return minns('dek_flagga', () => {
    const P = A().Pix(6, 36);
    P.skugga(3, 34, 3, 1, 0.3);
    P.rect(2, 2, 2, 31, 0xb0a898); P.rect(2, 2, 1, 31, 0xe8e4dc); P.rect(1, 0, 4, 3, 0xf6d050); P.px(2, 0, 0xfff0a0);
    P.rect(0, 32, 6, 2, 0x8a8278);
    P.kontur();
    return P.canvas();
  });
}
function flagga(fas) {
  // röd flagga med en gul bil, som fladdrar i två lägen
  return minns('dek_flaggtyg' + fas, () => {
    const P = A().Pix(16, 11);
    for (let x = 0; x < 14; x++) { const dy = fas ? (x % 6 < 3 ? 0 : 1) : (x % 6 < 3 ? 1 : 0), m = x > 0 ? dy : 0; P.rect(x, 1 + m, 1, 8, x % 6 < 3 ? 0xe8604c : 0xc23e3a); P.px(x, 1 + m, 0xff9a84); }
    P.rect(4, 4, 6, 2, 0xf6d050); P.rect(5, 3, 3, 1, 0xf6d050); P.px(5, 6, 0x443e3c); P.px(9, 6, 0x443e3c);
    P.kontur();
    return P.canvas();
  });
}
function fontanBas() {
  return minns('dek_fontan', () => {
    const P = A().Pix(30, 20);
    P.skugga(15, 17, 14, 2, 0.3);
    P.ellips(15, 12, 13, 5, 0x8a8278); P.ellips(15, 11, 12, 4, 0xd8d0c0); P.ellips(15, 11, 10, 3, 0x3e9ad0); P.ellips(14, 10, 6, 1, 0x7ccbe6);
    P.rect(14, 3, 3, 8, 0xd8d0c0); P.rect(14, 3, 1, 8, 0xfff8ec); P.rect(12, 2, 7, 2, 0xb0a898);
    P.kontur();
    return P.canvas();
  });
}
function staty() {
  // en tvättare i sten med svamp, på en sockel: figuren ritas om i stenens toner efter ljusheten
  return minns('dek_staty', () => {
    const fig = figur(look('Majken'), 0, 0), w = fig.width, h = fig.height;
    const P = A().Pix(w + 6, h + 10);
    P.skugga((w + 6) / 2, h + 8, 9, 1, 0.3);
    P.rect(1, h + 2, w + 4, 6, 0xb0a898); P.rect(1, h + 2, w + 4, 1, 0xe8e4dc); P.rect(1, h + 7, w + 4, 1, 0x8a8278); P.rect(4, h + 4, w - 2, 2, 0xf6d050);
    const g2 = fig.getContext('2d'), d = g2.getImageData(0, 0, w, h).data, STEN = [0x5e5658, 0x8a8278, 0xb0a898, 0xd8d0c0, 0xf0ece4];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; if (d[i + 3] < 128) continue;
      const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
      P.px(x + 3, y + 2, STEN[Math.min(4, Math.floor(l * 5))]);
    }
    P.kontur();
    return P.canvas();
  });
}
function guldbil() {
  return minns('dek_guldbil', () => {
    const c = bil(11, 30, 'guld').c, P = A().Pix(c.width + 4, c.height + 8);
    P.skugga((c.width + 4) / 2, c.height + 6, 16, 1, 0.3);
    P.rect(1, c.height, c.width + 2, 6, 0x7c4a2a); P.rect(1, c.height, c.width + 2, 1, 0xa46a3a); P.rect(4, c.height + 2, c.width - 4, 2, 0xf6d050);
    P.kontur();
    const cv = P.canvas(), x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 2, 1);
    return cv;
  });
}
// veckopottens Guldborste-pokal: en guldbägare med en rullborste, på en sockel med antalet vinster
function pokal() {
  return minns('dek_pokal', () => {
    const P = A().Pix(16, 26);
    P.skugga(8, 24, 7, 1, 0.3);
    P.rect(2, 19, 12, 5, 0x7c4a2a); P.rect(2, 19, 12, 1, 0xa46a3a); P.rect(4, 21, 8, 1, 0xf6d050);
    P.rect(6, 15, 4, 4, 0xd8a030); P.rect(5, 17, 6, 2, 0xf6d050);
    P.rect(3, 8, 10, 7, 0xf6d050); P.rect(4, 14, 8, 1, 0xd8a030); P.rect(3, 8, 2, 6, 0xfff0a0); P.rect(11, 9, 2, 5, 0xd8a030);
    P.rect(1, 9, 2, 4, 0xd8a030); P.rect(13, 9, 2, 4, 0xd8a030); P.px(1, 9, 0xf6d050); P.px(14, 9, 0xf6d050);
    // borsten som sticker upp ur bägaren: skaft och röda borst
    P.rect(9, 2, 2, 7, 0xa46a3a); P.rect(6, 0, 8, 3, 0xe8604c); P.rect(6, 0, 8, 1, 0xff9a84); P.px(7, 3, 0xc23e3a); P.px(12, 3, 0xc23e3a);
    P.kontur();
    return P.canvas();
  });
}
function dekorer(t, lista, synlig) {
  for (const dk of Object.keys(DEKOR_PLATS)) {
    if (dk === 'pokal' ? !(S.pokaler && S.pokaler.length) : !S.dekor || !S.dekor[dk]) continue;
    const [x, y] = DEKOR_PLATS[dk];
    if (!synlig(y - 40, y + 10)) continue;
    lista.push({ y, rita: () => {
      let c;
      if (dk === 'pokal') c = pokal();
      else if (dk === 'blommor') c = blommor();
      else if (dk === 'flagga') c = flaggStang();
      else if (dk === 'fontan') c = fontanBas();
      else if (dk === 'staty') c = staty();
      else c = guldbil();
      const [sx, sy] = tillSkarm(Math.round(x - c.width / 2), y - c.height);
      bild(c, sx, sy);
      if (dk === 'flagga') bild(flagga(Math.floor(t * 3) % 2), sx + 4, sy + 1);
      if (dk === 'pokal' && S.pokaler.length > 1) { const s2 = '×' + S.pokaler.length; rect(sx + 16, sy + 17, textW(s2) + 4, 9, PAL.kontur); rect(sx + 17, sy + 18, textW(s2) + 2, 7, PAL.pap0); skriv(s2, sx + 18, sy + 19, { color: PAL.ink }); }
      if (dk === 'pokal' && (t * 0.7) % 1 < 0.25) { const gx = sx + 5 + Math.round(((t * 0.7) % 1) / 0.25 * 6), gy = sy + 10; rect(gx - 1, gy, 3, 1, PAL.vit); rect(gx, gy - 1, 1, 3, PAL.vit); }
      if (dk === 'fontan') {
        // vattnet: droppar i en båge åt båda håll från pipen
        for (let i = 0; i < 8; i++) {
          const a = (t * 1.2 + i / 8) % 1, sida = i % 2 ? 1 : -1, dx = Math.round(sida * a * 9), dy = Math.round(-6 * a * 4 * (1 - a) * 1.2);
          px(sx + 15 + dx, sy + 3 + dy + Math.round(a * 6), a < 0.5 ? PAL.vit : PAL.bla1);
        }
      }
      if (dk === 'guldbil' && (t * 0.8) % 1 < 0.3) { const a = ((t * 0.8) % 1) / 0.3, gx = sx + 4 + Math.round(a * (c.width - 8)), gy = sy + 4; rect(gx - 1, gy, 3, 1, PAL.vit); rect(gx, gy - 1, 1, 3, PAL.vit); }
      // nyss vunnen: glitter runt dekorationen i tre sekunder
      if (DEKOR_NY && DEKOR_NY.dk === dk) {
        const tt = performance.now() / 1000 - DEKOR_NY.t0;
        if (tt > 3) DEKOR_NY = null;
        else for (let i = 0; i < 6; i++) { const a = (tt * 1.5 + i / 6) % 1, gx = sx + Math.round(c.width / 2 + Math.cos(i + tt * 2) * (c.width / 2 + 4)), gy = sy + Math.round(c.height / 2 + Math.sin(i * 1.7 + tt * 2) * (c.height / 2 + 2)); if (a < 0.6) { rect(gx - 1, gy, 3, 1, PAL.gul0); rect(gx, gy - 1, 1, 3, PAL.gul0); } }
      }
    } });
  }
}

// ---------- lerdagen: grå himmel och snedregn över fabriken ----------
// droppen är 1 × 3 bildpunkter i två blå toner och faller snett åt vänster; där den landar blir det ett litet plask
function ritaRegn(t) {
  const hash = A().hash, h = KAM.bot - KAM.top;
  g.save(); g.globalAlpha = 0.14; rect(0, KAM.top, V.W, h, PAL.kontur); g.restore();
  for (let i = 0; i < 70; i++) {
    const fart = 140 + hash(i, 4, 31) * 60, fas = hash(i, 5, 31), tt = ((t * fart / h) + fas) % 1;
    const y = Math.round(KAM.top + tt * h), x = Math.round(((hash(i, 6, 31) * V.W) - tt * h * 0.25 + V.W) % V.W);
    const f = i % 3 ? PAL.bla1 : PAL.vit;
    rect(x, y, 1, 3, f); px(x + 1, y - 1, f);
    if (tt > 0.94) { px(x - 1, y + 3, PAL.bla1); px(x + 2, y + 3, PAL.bla1); }
  }
}
// ---------- dagen klar: konfetti regnar över fabriken i 1,8 s innan arket kommer ----------
const FEST_S = 1.8, FEST_F = ['rod1', 'gul0', 'bla1', 'filt1', 'ora1', 'vit'];
let FEST = null;
export function fest() { FEST = performance.now() / 1000; }
function ritaFest() {
  if (FEST == null) return;
  const t = performance.now() / 1000 - FEST;
  if (t > FEST_S) { FEST = null; return; }
  const hash = A().hash;
  for (let i = 0; i < 90; i++) {
    const start = hash(i, 1, 21) * 0.5, tt = t - start;
    if (tt < 0) continue;
    const x = Math.round(hash(i, 2, 21) * V.W + Math.sin(tt * 5 + i) * 4), y = Math.round(KAM.top - 4 + tt * (50 + hash(i, 3, 21) * 50));
    if (y > KAM.bot) continue;
    const f = PAL[FEST_F[i % FEST_F.length]] || PAL.gul0, vand = Math.floor(tt * 8 + i) % 2;
    // en lapp på 4 × 2 som vänder sig: platt eller på kant, med en mörkare kant nertill
    if (vand) { rect(x, y, 4, 2, f); rect(x, y + 2, 4, 1, PAL.kontur); } else { rect(x + 1, y, 2, 4, f); rect(x + 1, y + 4, 2, 1, PAL.kontur); }
  }

}

// ---------- bygget av en hall: väggarna växer upp ur gruset bakom en byggställning, med damm och till sist glitter ----------
const BYGG_S = 2.2;
let BYGGE = null;
export function byggStart(id) { BYGGE = { id, t0: performance.now() / 1000, klar: false }; }
function ritaBygge(synlig) {
  if (!BYGGE) return;
  const p = (performance.now() / 1000 - BYGGE.t0) / BYGG_S, r = L.rader.find((x) => x.id === BYGGE.id);
  if (!r || p >= 1) { if (r && !BYGGE.klar) partikel('glitter', (HX0 + HX1) / 2, r.y + K.HALL_H / 2, 14); BYGGE = null; return; }
  if (!synlig(r.y, r.y + K.HALL_H)) return;
  const e = 1 - (1 - p) * (1 - p), tak = Math.round(K.HALL_H * (1 - e)), w = HX1 - HX0, [sx, sy] = tillSkarm(HX0, r.y);
  // det som inte är byggt än är fortfarande byggplatsen
  if (tak > 0) g.drawImage(byggplats(r.id), 0, 0, w, tak, sx, sy, w, tak);
  // byggställningen vid kanten: en planka och stolpar uppåt
  const ky = sy + tak;
  if (tak > 2) {
    for (let x = 6; x < w - 2; x += 20) { rect(sx + x, Math.max(sy, ky - 16), 2, Math.min(16, tak), PAL.tra2); rect(sx + x, Math.max(sy, ky - 16), 1, Math.min(16, tak), PAL.tra1); }
    rect(sx + 2, ky - 3, w - 4, 3, PAL.tra1); rect(sx + 2, ky - 3, w - 4, 1, PAL.tra0); rect(sx + 2, ky, w - 4, 1, PAL.tra3);
  }
  if (Math.random() < 0.6) partikel('damm', HX0 + 6 + Math.random() * (w - 12), r.y + tak, 2);
}

// flaskhalsen och köpen syns på hallarna, tomterna säger vad de är och kostar
function lappar(synlig) {
  const fl = S.tvattade > 0 ? flaskhals() : null;
  for (const r of L.rader) {
    if (!r.byggd || !synlig(r.y, r.y + K.HALL_H)) continue;
    let [sx, sy] = tillSkarm(HX1 - 3, r.y + VAGG + 2);
    if (r.id === fl) { lapp(sx, sy, T(['Bottleneck · {0} s', 'Flaskhals · {0} s'], (Math.round(hallSek(r.id) * 10) / 10).toFixed(1)), PAL.rod2, true); sy += 13; }
    const fk = folkKost(r.id), mk = maskinKost(r.id);
    const kop = [fk != null && S.mynt >= fk ? [fk, T(['Hire · {0}', 'Anställ · {0}'], tal(fk))] : null, mk != null && S.mynt >= mk ? [mk, T(['Machine · {0}', 'Maskin · {0}'], tal(mk))] : null].filter(Boolean).sort((a, b) => a[0] - b[0])[0];
    if (kop) lapp(sx, sy, kop[1], PAL.filt2, true);
  }
  for (const [k, [x, y]] of Object.entries(OMR_PLATS())) {
    if (omr(k) || !synlig(y, y + 44)) continue;
    const c = omrKost(k), [sx, sy] = tillSkarm(x, y);
    const s = T(OMR[k].kort), w = Math.max(textW(s), textW(tal(c)) + 15) + 6, lx = Math.round(sx + 22 - w / 2);
    rect(lx, sy + 8, w, 22, PAL.kontur); rect(lx + 1, sy + 9, w - 2, 20, PAL.pap0); rect(lx + 1, sy + 27, w - 2, 1, PAL.pap2);
    skriv(s, sx + 22, sy + 10, { align: 'c', color: PAL.ink });
    bild(ikon('mynt'), lx + 2, sy + 18);
    skriv(tal(c), lx + w - 3, sy + 20, { align: 'r', color: S.mynt >= c ? PAL.filt3 : PAL.ink2 });
  }
}
// kassaremsan: när kassan är utanför bild syns vad senaste bilen betalade, och ett tryck åker dit
const KASSA = { summa: 0, stj: 0, t: -9 };
export function kassaBetalt(summa, stj) { KASSA.summa = summa; KASSA.stj = stj; KASSA.t = performance.now() / 1000; }
export function kassaSyns() { const [, sy] = tillSkarm(0, L.kassa + 10); return sy > KAM.top + 6 && sy < KAM.bot - 6; }
function ritaKassaremsa(t) {
  if (!S.tvattade || kassaSyns()) { remsa.id = null; return; }
  const [, ky] = tillSkarm(0, L.kassa + 10), ner = ky >= KAM.bot - 6, h = 13, y = ner ? KAM.bot - h : KAM.top;
  const nu = performance.now() / 1000, blink = nu - KASSA.t < 0.7;
  const s = KASSA.summa ? `${T(['Cash desk', 'Kassan'])} · +${tal(KASSA.summa)}` : T(['Cash desk', 'Kassan']);
  // rusningen är redo: en orange lapp till höger om remsan, så att den syns var kameran än är
  const rus = rusningOppen() && rusningOm() <= 0 ? T(['Rush!', 'Rusning!']) : '', rw = rus ? textW(rus) + 8 : 0;
  const w = textW(s) + 22 + (KASSA.stj ? 20 : 0), x = Math.round((V.W - w - (rw ? rw + 2 : 0)) / 2);
  if (rus) { const rx = x + w + 2, hopp = Math.round(Math.abs(Math.sin(t * 4)) * (ner ? -1 : 1)); rect(rx, y + hopp, rw, h, PAL.kontur); rect(rx + 1, (ner ? y + 1 : y) + hopp, rw - 2, h - 1, PAL.ora2); skriv(rus, rx + 4, y + 3 + hopp, { color: PAL.vit }); }
  rect(x, y, w, h, PAL.kontur); rect(x + 1, ner ? y + 1 : y, w - 2, h - 1, blink ? PAL.gul0 : PAL.pap0);
  // pilen ner (eller upp)
  for (let i = 0; i < 4; i++) rect(x + 5 + i, y + (ner ? 4 + i : 8 - i), 7 - i * 2, 1, PAL.tra3);
  skriv(s, x + 15, y + 3, { color: PAL.ink });
  if (KASSA.stj) { bild(ikon('stjarna'), x + w - 21, y); skriv(String(KASSA.stj), x + w - 7, y + 3, { color: PAL.ink }); }
  remsa.id = 'kassa_remsa'; remsa.x = x; remsa.y = y; remsa.w = w + (rw ? rw + 2 : 0); remsa.h = h;
}
const remsa = { id: null };
export function kassaremsaPunkt() { return remsa.id ? [remsa.x + remsa.w / 2, remsa.y + 6] : null; }
// tryckytorna på kartan (inom fönstret): bilen i en hall = hjälp till, resten av hallen = hallens ruta
function zoner(o) {
  const inne = (y, h) => y + h > KAM.top && y < KAM.bot;
  const klipp = (id, x, y, w, h, f) => { const y0 = Math.max(KAM.top, y), y1 = Math.min(KAM.bot, y + h); if (y1 - y0 > 4) zon(id, x, y0, w, y1 - y0, f, { nyp: 1 }); };
  for (const [k, [x, y]] of Object.entries(OMR_PLATS())) { const [sx, sy] = tillSkarm(x, y); if (inne(sy, 44)) klipp('omr_' + k, sx, sy, 44, 44, () => H.omrade && H.omrade(k)); }
  for (const r of L.rader) {
    const [sx, sy] = tillSkarm(HX0, r.y);
    if (!inne(sy, K.HALL_H)) continue;
    if (!r.byggd) { klipp('bygg_' + r.id, sx, sy, HX1 - HX0, K.HALL_H, () => H.hall && H.hall(r.id)); continue; }
    klipp('hall_' + r.id, sx, sy, HX1 - HX0, K.HALL_H, () => H.hall && H.hall(r.id));
    for (let b = 0; b < banor(); b++) {
      const bana = F.banor[b], s = bana && bana.st.find((x) => x.typ === 'hall' && x.hall === r.id);
      const bil = s && s.bil && s.bil.fas === 'jobb' ? s.bil : null;
      if (!bil) continue;
      const sp = bilOvan(bil.modell, 'ner'), [bx, by] = tillSkarm(K.BANA[b] - 15, bil.y - sp.h / 2 - 4);
      klipp(`hjalp_${r.id}_${b}`, bx, by, 30, sp.h + 8, () => { if (hjalp(bil)) { H.hjalp && H.hjalp(bil, r.id); for (let i = 0; i < 4; i++) partikel(PARTIKEL[r.id] || 'bubbla', K.BANA[b] - 8 + Math.random() * 16, bil.y - 6 + Math.random() * 12); } });
    }
  }
  if (remsa.id) zon('kassa_remsa', remsa.x - 4, remsa.y - 2, remsa.w + 8, remsa.h + 4, () => visaRad(L.kassa + 10), { nyp: 1 });
  // kassans kiosk: ett tryck startar rusningen
  if (rusningOppen()) { const [kx, ky] = tillSkarm(K.BANA[0] - 16 - 33, L.kassa - 6); if (inne(ky, 50)) klipp('rusning', kx, ky, 36, 50, () => H.rusning && H.rusning()); }
}
// ---------- rusningen (rapporten s8): en skylt över kassan och en röd banderoll överst medan den pågår ----------
function ritaRusning(t) {
  if (!rusningOppen()) return;
  const kvar = rusningKvar(), om = rusningOm(), [kx, ky] = tillSkarm(K.BANA[0] - 16 - 31 + 15, L.kassa + 2);
  let s, farg;
  if (kvar > 0) { s = `${Math.floor(kvar / 60)}:${String(Math.ceil(kvar) % 60).padStart(2, '0')}`; farg = PAL.rod2; }
  else if (om <= 0) { s = T(['Rush!', 'Rusning!']); farg = PAL.ora2; }
  else { s = T(['{0} min', '{0} min'], Math.ceil(om / 60)); farg = PAL.gr4; }
  const w = textW(s) + 8, hopp = om <= 0 && kvar <= 0 ? Math.round(Math.abs(Math.sin(t * 4)) * -2) : 0, x = Math.round(kx - w / 2), y = ky - 4 + hopp;
  rect(x, y, w, 11, PAL.kontur); rect(x + 1, y + 1, w - 2, 9, farg); rect(x + 1, y + 1, w - 2, 1, kvar > 0 ? PAL.rod1 : om <= 0 ? PAL.ora1 : PAL.gr3);
  skriv(s, x + 4, y + 2, { color: PAL.vit });
  rect(kx, y + 11, 1, 3, PAL.kontur);
  // banderollen överst: syns var kameran än är
  if (kvar > 0) {
    const b = T(['RUSH HOUR · double customers · {0} s', 'RUSNING · dubbla kunder · {0} s'], Math.ceil(kvar)), bw = textW(b) + 12, bx = Math.round(V.W / 2 - bw / 2), by = KAM.top + 3;
    rect(bx, by, bw, 13, PAL.kontur); rect(bx + 1, by + 1, bw - 2, 11, Math.floor(t * 3) % 2 ? PAL.rod2 : PAL.rod1); rect(bx + 1, by + 1, bw - 2, 1, PAL.rod0 || PAL.rod1);
    skriv(b, bx + 6, by + 3, { color: PAL.vit });
  }
}
