// Roller Coaster Builder: Idle – piren uppifrån i Drömgården-stilen: havet, plankorna, huvudstigen, tomterna med
// kö-filer och rep, attraktionerna, besökarna, personalen, skräpet, pratbubblorna, entrén med biljettkuren och Pip,
// och fyrverkeriet. Det som står still (havet och piren) ritas en gång per zon till en egen bild.
import { g, V, PAL, rect, px, bild, skriv, textW, zon, pek, stapel } from './skarm.js';
import { besokare, personal, pip, maskot } from './figurer.js';
import { ritaAtt, SNURR, byggplats } from './attgrafik.js';
import { ATT, ZONER, TOMTER, listaFor } from './data.js';
import { S, park, klar, tomt, ager, uppgrKost, byggKost, stjLas, finns, temaNu, folk, fyrKvar, skyndaKost } from './lager.js';
import { K, P, ruta, laga, plocka, pigga } from './park.js';
import { ikon } from './grafik.js';
import { T, tal } from './sprak.js';

const A = () => window.ARK;
const cache = new Map();
const minns = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export function rensaCache() { cache.clear(); }

// ---------- kameran ----------
export const KAM = { y: 9999, y0: null, top: 0, bot: 0, ox: 0, mal: null };
export function vy(top, bot) { KAM.top = top; KAM.bot = bot; KAM.ox = Math.floor((V.W - K.W) / 2); }
const maxKam = () => Math.max(0, K.H - (KAM.bot - KAM.top));
export const tillSkarm = (x, y) => [KAM.ox + x, KAM.top + y - Math.round(KAM.y)];
export function visaRad(y) { KAM.mal = Math.max(0, Math.min(maxKam(), y - (KAM.bot - KAM.top) * 0.4)); }
export const visaTomt = (i) => { const r = ruta(i); visaRad(r.y + 20); };
function styrKamera(dt, las) {
  const inne = pek.y0 >= KAM.top && pek.y0 < KAM.bot;
  if (!las && pek.ner && pek.drag && inne) {
    if (KAM.y0 == null) KAM.y0 = KAM.y;
    KAM.y = KAM.y0 + (pek.y0 - pek.y); KAM.mal = null; pek.rullar = true;
  } else if (!pek.ner) KAM.y0 = null;
  if (KAM.mal != null) { KAM.y += (KAM.mal - KAM.y) * Math.min(1, dt * 6); if (Math.abs(KAM.mal - KAM.y) < 0.5) KAM.mal = null; }
  KAM.y = Math.max(0, Math.min(maxKam(), KAM.y));
}

// ---------- marken: havet, piren och tomterna ----------
const HAV = [0xa8e4f0, 0x6cc4e4, 0x3e9ad0, 0x2a70b0, 0x1e4c84];
const TRA = [0xe8b878, 0xc98e52, 0xa46a3a, 0x7c4a2a, 0x56321e];
const MARK = {
  plank: [0xd8a868, 0xb98450, 0x96643c, 0x74482c],
  gras: [0xa8d65a, 0x86c04a, 0x67a63e, 0x4c8a36],
  spok: [0x9a8aa8, 0x7a6a8c, 0x5e4e72, 0x443858],
  rymd: [0xc8d0d8, 0xa8b2bc, 0x8894a0, 0x5c6874],
  sand: [0xf2dca0, 0xe2c27e, 0xc8a062, 0xa07c48],
};
function havRuta(P2, w, h) {
  P2.rect(0, 0, w, h, HAV[2]);
  for (let y = 0; y < h; y += 6) for (let x = (y * 7) % 23; x < w; x += 23) { P2.rect(x, y, 4, 1, HAV[1]); P2.px(x + 1, y - 1, HAV[0]); }
}
function marken(z) {
  return minns('mark' + z, () => {
    const W = K.W, H = K.H, P2 = A().Pix(W, H), m = MARK[ZONER[z].mark], hash = A().hash;
    havRuta(P2, W, H);
    // pirens däck: plankor tvärs över, mörka fogar och spikar
    const d0 = K.HAV;
    for (let y = d0; y < H; y++) {
      const rad = Math.floor((y - d0) / 6), i = (y - d0) % 6;
      const c = i === 0 ? TRA[0] : i === 5 ? TRA[3] : TRA[1 + (rad % 2)];
      P2.rect(2, y, W - 4, 1, c);
      if (i === 2) for (let x = 6 + ((rad * 37) % 60); x < W - 6; x += 60) { P2.px(x, y, TRA[4]); P2.px(x, y + 1, TRA[4]); }
    }
    // räcket längs kanterna och stolparna ner i vattnet
    for (const x of [0, W - 3]) { P2.rect(x, d0, 3, H - d0, TRA[3]); P2.rect(x, d0, 1, H - d0, TRA[2]); for (let y = d0 + 4; y < H; y += 24) { P2.rect(x - (x ? -1 : 1), y, 4, 3, TRA[4]); P2.px(x, y, TRA[1]); } }
    P2.rect(0, d0 - 2, W, 2, TRA[3]); P2.rect(0, d0 - 2, W, 1, TRA[2]);
    // huvudstigen: en ljus strandpromenad på längden
    for (let y = d0; y < H; y++) for (let x = K.STIG0; x < K.STIG1; x++) {
      const kol = Math.floor((x - K.STIG0) / 5), i = (x - K.STIG0) % 5;
      P2.px(x, y, i === 0 ? 0xc8a062 : i === 4 ? 0xb98450 : (kol + Math.floor(y / 40)) % 2 ? 0xf2dca0 : 0xe2c27e);
    }
    for (let y = d0; y < H; y += 13) P2.px(K.STIG0 + 2 + ((y * 3) % 16), y, 0xc8a062);
    // tomterna: zonens mark med en ram, och kö-filen längst ner med rep och stolpar
    const tomtMark = (r, fil = true) => {
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
        let c = m[1];
        if (ZONER[z].mark === 'plank') c = ((y - r.y) % 5 === 4) ? m[2] : ((x + (Math.floor((y - r.y) / 5) * 13)) % 31 === 0 ? m[3] : m[1]);
        else { const h2 = hash(x, y, z); c = h2 < 0.06 ? m[0] : h2 > 0.94 ? m[2] : m[1]; if (ZONER[z].mark === 'rymd' && ((x - r.x) % 16 === 0 || (y - r.y) % 16 === 0)) c = m[2]; }
        P2.px(x, y, c);
      }
      P2.rect(r.x, r.y, r.w, 1, m[0]); P2.rect(r.x, r.y, 1, r.h, m[0]); P2.rect(r.x + r.w - 1, r.y, 1, r.h, m[3]); P2.rect(r.x, r.y + r.h - 1, r.w, 1, m[3]);
      if (!fil) return;
      const fy = r.y + r.h - 12;
      P2.rect(r.x + 1, fy, r.w - 2, 11, 0xd8d0c0); P2.rect(r.x + 1, fy, r.w - 2, 1, 0xb0a898);
      for (let x = r.x + 3; x < r.x + r.w - 2; x += 7) P2.px(x, fy + 5, 0xb0a898);
      // repet med stolpar (rött) längs kö-filens överkant
      for (let x = r.x + 2; x < r.x + r.w - 2; x++) P2.px(x, fy - 1 + (Math.floor((x - r.x) / 6) % 2 ? 1 : 0) * 0, 0xc23e3a);
      for (let x = r.x + 2; x < r.x + r.w - 1; x += 12) { P2.rect(x, fy - 4, 2, 5, 0xd8a030); P2.px(x, fy - 4, 0xfff0a0); }
      // öppningen mot stigen
      const ox = r.sida ? r.x : r.x + r.w - 1;
      P2.rect(ox, fy, 1, 11, 0xd8d0c0);
    };
    for (let i = 0; i < TOMTER; i++) tomtMark(ruta(i));
    tomtMark(ruta('tema'));
    tomtMark(ruta('drake'), false);
    // drakplatsens kö-fil går till stigen under den
    const dr = ruta('drake');
    P2.rect(K.STIG0 - 40, dr.y + dr.h - 10, 40, 10, 0xd8d0c0);
    // entréplatsen
    for (let y = K.ENTRE; y < H; y++) for (let x = 30; x < W - 30; x++) P2.px(x, y, ((x >> 3) + (y >> 3)) % 2 ? 0xe0c890 : 0xf2e0b8);
    return P2.canvas();
  });
}

// ---------- entrén: en båge med glödlampor, biljettkuren och Pip ----------
function entreBild(z) {
  return minns('entre' + z, () => {
    const P2 = A().Pix(96, 40);
    // stolparna
    for (const x of [4, 86]) { P2.rect(x, 6, 6, 32, 0xc23e3a); P2.rect(x, 6, 2, 32, 0xe8604c); P2.rect(x + 5, 6, 1, 32, 0x8c2636); }
    // bågen
    P2.rect(0, 0, 96, 10, 0x7c4a2a); P2.rect(1, 1, 94, 8, 0xf2e0b8); P2.rect(1, 1, 94, 1, 0xfff4dc); P2.rect(1, 8, 94, 1, 0xc8a468);
    P2.kontur();
    return P2.canvas();
  });
}
function kurBild() {
  return minns('kur', () => {
    const P2 = A().Pix(64, 50);
    P2.skugga(32, 46, 30, 4, 0.3);
    P2.rect(6, 18, 52, 28, 0x3fa7a0); P2.rect(6, 18, 52, 1, 0x6cc4e4); P2.rect(6, 18, 1, 28, 0x6cc4e4); P2.rect(57, 18, 1, 28, 0x2a706c);
    for (let x = 4; x < 60; x++) { const s = Math.floor((x - 4) / 5) % 2; P2.rect(x, 10, 1, 8, s ? 0xc23e3a : 0xfff8ec); P2.px(x, 10, s ? 0xe8604c : 0xfff8ec); }
    for (let x = 4; x < 60; x += 5) P2.rect(x, 18, 3, 2, Math.floor((x - 4) / 5) % 2 ? 0x8c2636 : 0xd8c8ac);
    P2.rect(14, 24, 36, 12, 0x34283f); P2.rect(14, 24, 36, 1, 0x4a3c5c); P2.rect(12, 36, 40, 4, 0xc98e52); P2.rect(12, 36, 40, 1, 0xe8b878);
    P2.rect(22, 0, 20, 10, 0xf6d050); P2.rect(23, 1, 18, 1, 0xfff0a0);
    P2.kontur();
    return P2.canvas();
  });
}

// ---------- pratbubblor över besökarna (7 × 7) ----------
const BUBBLOR = {
  glad: ['.......', '.......', '.o...o.', '.......', '.o...o.', '..ooo..', '.......'],
  ledsen: ['.......', '.......', '.o...o.', '.......', '..ooo..', '.o...o.', '.......'],
  arg: ['.......', '.o...o.', '..o.o..', '.......', '..ooo..', '.o...o.', '.......'],
  yr: ['.......', '..ggg..', '.g...g.', '.g.g.g.', '.g..g..', '..gg...', '.......'],
  hjarta: ['.......', '.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
  wc: ['.......', 'b.b.bbb', 'b.b.b..', 'bbb.b..', 'b.b.bbb', '.......', '.......'],
  nyckel: ['....ss.', '...s..s', '...s.s.', '..s.s..', '.s.s...', 's.s....', '.s.....'],
};
const BF = { o: 0x3a2622, g: 0x67a63e, r: 0xe8604c, b: 0x3d6cb8, s: 0x645e58 };
function bubblaBild(ik) {
  return minns('bub' + ik, () => {
    const P2 = A().Pix(11, 12);
    P2.rect(1, 1, 9, 8, 0xfff8ec); P2.rect(0, 2, 11, 6, 0xfff8ec); P2.rect(4, 9, 3, 1, 0xfff8ec); P2.px(5, 10, 0xfff8ec);
    (BUBBLOR[ik] || BUBBLOR.glad).forEach((rad, y) => { for (let x = 0; x < 7; x++) { const c = BF[rad[x]]; if (c != null) P2.px(2 + x, 1 + y, c); } });
    P2.kontur();
    return P2.canvas();
  });
}
// det besökarna har i handen
function sakBild(sak) {
  return minns('sak' + sak, () => {
    const P2 = A().Pix(5, 7);
    if (sak === 'glass') { P2.rect(1, 0, 3, 2, 0xf6a0c0); P2.px(1, 0, 0xffd0e0); P2.rect(1, 2, 3, 2, 0xe8b878); P2.px(2, 4, 0xc98e52); }
    else if (sak === 'popcorn') { P2.rect(1, 1, 3, 3, 0xe8604c); P2.px(2, 1, 0xfff8ec); P2.rect(1, 0, 3, 1, 0xfff1d6); }
    else if (sak === 'sockervadd') { P2.ellips(2, 1, 2, 1, 0xf6a0c0); P2.rect(2, 2, 1, 3, 0xd8c8ac); }
    else if (sak === 'nalle') { P2.rect(1, 1, 3, 3, 0xc98e52); P2.px(1, 0, 0xc98e52); P2.px(3, 0, 0xc98e52); P2.px(2, 2, 0x3a2622); }
    else if (sak === 'ballong') { P2.ellips(2, 1, 2, 1, 0xe8604c); P2.rect(2, 3, 1, 3, 0x8a8278); }
    else { P2.rect(1, 1, 3, 3, 0xf6d050); P2.px(1, 1, 0xfff0a0); }
    P2.kontur();
    return P2.canvas();
  });
}
function skrapBild(typ) {
  return minns('skrap' + typ, () => {
    const P2 = A().Pix(7, 5);
    if (typ === 'glass') { P2.ellips(3, 2, 3, 1, 0xf6a0c0); P2.px(2, 2, 0xffd0e0); P2.rect(4, 2, 2, 1, 0xe8b878); }
    else if (typ === 'papper') { P2.rect(1, 1, 4, 3, 0xfff8ec); P2.px(2, 2, 0xb0a898); P2.px(4, 1, 0xd8c8ac); }
    else { P2.rect(1, 1, 3, 2, 0xe8604c); P2.px(1, 1, 0xff9a84); P2.px(4, 2, 0xb0a898); }
    P2.kontur();
    return P2.canvas();
  });
}

// ---------- fyrverkeriet: raketer som slår ut i varma färger över parken ----------
const SMALL = [];
export function fyrverkeri(n = 6) { for (let i = 0; i < n; i++) SMALL.push({ x: 30 + Math.random() * (K.W - 60), y: 80 + Math.random() * 120, t: -i * 0.35 - Math.random() * 0.3, f: ['#fff0a0', '#e8604c', '#6cc4e4', '#f6a0c0', '#a8d65a'][(Math.random() * 5) | 0] }); }
function ritaFyr(dt) {
  for (const s of SMALL) s.t += dt;
  for (let i = SMALL.length - 1; i >= 0; i--) {
    const s = SMALL[i];
    if (s.t < 0) continue;
    if (s.t > 1.8) { SMALL.splice(i, 1); continue; }
    const [sx, sy] = tillSkarm(s.x, s.y);
    if (s.t < 0.5) { const y = sy + (1 - s.t / 0.5) * 80; rect(sx, y, 1, 3, '#fff8ec'); continue; }
    const a = (s.t - 0.5) / 1.3, rad = 4 + a * 22;
    g.globalAlpha = 1 - a * 0.8;
    for (let k = 0; k < 12; k++) { const v = k * Math.PI / 6; rect(Math.round(sx + Math.cos(v) * rad), Math.round(sy + Math.sin(v) * rad + a * a * 8), 2, 2, s.f); }
    g.globalAlpha = 1;
  }
}
// konfetti när en stjärna nås
let FEST = -9;
export function fest() { FEST = performance.now() / 1000; fyrverkeri(4); }

// ---------- handlingarna (main.js) ----------
let H = {};
export const kartHandelser = (h) => { H = h; };

// ---------- ritningen ----------
const VINKEL = {};
export function rita(t, dt, o = {}) {
  styrKamera(dt, o.las);
  const z = S.zon, nu = Date.now();
  g.save(); g.beginPath(); g.rect(0, KAM.top, V.W, KAM.bot - KAM.top); g.clip();
  // havet utanför piren (iPad och breda skärmar) och piren själv
  const [x0, y0] = tillSkarm(0, 0);
  const hav = minns('havbred', () => { const P2 = A().Pix(64, 64); havRuta(P2, 64, 64); return P2.canvas(); });
  for (let y = KAM.top - ((y0 % 64) + 64) % 64; y < KAM.bot; y += 64) for (let x = 0; x < V.W; x += 64) if (x + 64 > 0 && (x < x0 || x + 64 > x0 + K.W || y < y0 + K.HAV)) bild(hav, x, y);
  bild(marken(z), x0, y0);
  // vågor som glittrar
  for (let k = 0; k < 6; k++) { const wx = x0 + ((k * 41 + Math.floor(t * 6)) % K.W), wy = y0 + 6 + (k % 3) * 6; if ((Math.floor(t * 2) + k) % 3) rect(wx, wy, 3, 1, '#fff8ec'); }
  const syns = (y, h = 80) => { const [, sy] = tillSkarm(0, y); return sy + h > KAM.top && sy - 20 < KAM.bot; };
  const lista = [];
  // tomterna
  const p = park(z);
  const alla = [...Array(TOMTER).keys(), 'tema', 'drake'];
  for (const i of alla) {
    const r = ruta(i);
    if (!syns(r.y, r.h + 20)) continue;
    const x = tomt(i), [sx, sy] = tillSkarm(r.x, r.y), a = P.att[i];
    if (i === 'drake' && !x) { lista.push({ y: r.y + 40, f: () => drakLas(sx, sy, r, t) }); zon('tomt_drake', sx, sy, r.w, r.h, () => H.drakeLas?.()); continue; }
    if (!x) { lista.push({ y: r.y, f: () => tomTomt(i, sx, sy, r, t) }); zon('tomt_' + i, sx, sy, r.w, r.h, () => H.tomt?.(i)); continue; }
    if (!klar(x, nu)) {
      const tot = Math.max(1, ATT[x.att].tid * 1000 * (1 + 0.4 * z)), del = 1 - Math.max(0, x.klar - nu) / tot;
      lista.push({ y: r.y + 50, f: () => bygge(i, x, sx, sy, r, del, t, nu) });
      zon('tomt_' + i, sx, sy, r.w, r.h, () => H.bygge?.(i));
      continue;
    }
    const kor = a && a.fas === 'kor' && !a.trasig;
    VINKEL[i] = (VINKEL[i] || Math.random() * 6) + (kor ? (SNURR[x.att] || 1) * dt * (0.9 + 0.08 * x.niva) : 0);
    const oA = { t, kor, vinkel: VINKEL[i], aker: a ? a.aker.length : 0, niva: x.niva, guld: (x.att === 'hjul' && ager('startpaket')) || (ager('mogul') && x.att === 'karusell') };
    lista.push({ y: r.y + (i === 'drake' ? 62 : 48), f: () => {
      ritaAtt(x.att, sx, sy, oA);
      if (a && a.trasig) trasig(i, sx, sy, r, a, t);
      nivaMarke(sx, sy, r, x, i, t);
    } });
    zon('tomt_' + i, sx, sy, r.w, r.h - 12, () => (a && a.trasig ? H.laga?.(i) : H.tomt?.(i)));
    if (a && a.trasig) zon('laga_' + i, sx + r.w / 2 - 16, sy + 4, 32, 32, () => H.laga?.(i));
  }
  // entrén, kuren och Pip
  if (syns(K.ENTRE - 60, 120)) {
    const [kx, ky] = tillSkarm(130, 486);
    lista.push({ y: 536, f: () => {
      bild(kurBild(), kx + 10, ky + 6);
      const skylt = T(['TICKETS', 'BILJETTER']), sw = textW(skylt) + 8;
      rect(kx + 42 - sw / 2 - 1, ky + 5, sw + 2, 13, PAL.kontur); rect(kx + 42 - sw / 2, ky + 6, sw, 11, PAL.gul1); rect(kx + 42 - sw / 2, ky + 6, sw, 1, PAL.gul0);
      skriv(skylt, kx + 42, ky + 8, { align: 'c', color: PAL.ink });
      bild(pip(Math.floor(t * 2) % 2, Math.floor(t / 3) % 3 === 0), kx + 2, ky + 40);
    } });
    zon('pip', kx, ky + 36, 24, 22, () => H.pip?.());
    const [ex, ey] = tillSkarm(K.MITT - 48, K.ENTRE - 2);
    lista.push({ y: K.H, f: () => {
      bild(entreBild(z), ex, ey);
      const namn = T(ZONER[z].namn).toUpperCase();
      skriv(namn, ex + 48, ey + 2, { align: 'c', color: PAL.rod2 });
      for (let k = 0; k < 12; k++) rect(ex + 3 + k * 8, ey - 1, 1, 1, (Math.floor(t * 3) + k) % 2 ? '#fff0a0' : '#d8a030');
    } });
  }
  // besökarna
  for (const b of P.besok) {
    if (b.dold || !syns(b.y - 20, 30)) continue;
    lista.push({ y: b.y, f: () => ritaBesok(b, t) });
  }
  // personalen
  P.sopare.forEach((s, k) => lista.push({ y: s.y, f: () => { const [sx, sy] = tillSkarm(s.x, s.y); bild(personal('sopare', k, 2, s.gar ? 1 + (Math.floor(t * 6) % 2) : 0, ager('mogul')), Math.round(sx) - 5, Math.round(sy) - 13, s.rikt < 0); } }));
  for (let k = 0; k < folk('maskot', z); k++) {
    const my = 150 + k * 140, mx = K.MITT + (k % 2 ? 12 : -12);
    lista.push({ y: my, f: () => { const [sx, sy] = tillSkarm(mx, my); bild(maskot(Math.floor(t * 2 + k) % 2), sx - 7, sy - 17); } });
  }
  lista.sort((a, b) => a.y - b.y).forEach((d) => d.f());
  // skräpet (ovanpå marken, under bubblorna)
  for (const k of P.skrap) {
    const [sx, sy] = tillSkarm(k.x, k.y);
    bild(skrapBild(k.typ), sx - 3, sy - 2);
    zon('skrap', sx - 7, sy - 7, 14, 13, () => H.plocka?.(k), { ljud: null });
  }
  // besökarnas bubblor och tryckytor (en besökare kan piggas upp)
  for (const b of P.besok) {
    if (b.dold) continue;
    const [sx, sy] = tillSkarm(b.x, b.y);
    if (sy < KAM.top - 20 || sy > KAM.bot + 10) continue;
    if (b.bubbla) bild(bubblaBild(b.bubbla.ik), Math.round(sx) - 5, Math.round(sy) - 27 - Math.round(Math.max(0, b.bubbla.t - 2) * 4));
    if (b.fas !== 'hem') zon('besok', Math.round(sx) - 6, Math.round(sy) - 15, 12, 16, () => H.besok?.(b), { ljud: null, nyp: 1 });
  }
  ritaFyr(dt);
  if (fyrKvar() > 0 && Math.random() < dt * 0.35) fyrverkeri(2);
  // festen: konfetti över hela vyn
  const fa = t - FEST;
  if (fa >= 0 && fa < 2) for (let k = 0; k < 40; k++) { const kx = (k * 53 + 7) % V.W, ky = KAM.top + ((k * 31) % 60) + fa * 90 + Math.sin(fa * 5 + k) * 6; rect(kx, ky, 2, 2, ['#e8604c', '#f6d050', '#6cc4e4', '#a8d65a', '#f6a0c0'][k % 5]); }
  g.restore();
}
function ritaBesok(b, t) {
  const [sx, sy] = tillSkarm(b.x, b.y);
  const dir = b.gar !== false && b.vag && b.vag.length ? (b.upp ? 1 : 2) : 0;
  const steg = b.vag && b.vag.length ? 1 + (Math.floor(b.t * 7) % 2) : 0;
  const c = besokare(b.look, dir, steg, b.gron > 0);
  bild(c, Math.round(sx) - 5, Math.round(sy) - 13, dir === 2 && b.rikt < 0);
  if (b.item) bild(sakBild(b.item), Math.round(sx) + (b.rikt < 0 ? -7 : 3), Math.round(sy) - 9);
}
function tomTomt(i, sx, sy, r, t) {
  // en tom tomt: streckad ram, ett plustecken och priset på det billigaste som går att bygga
  const kan = i === 'tema' ? S.mynt >= byggKost(temaNu().att) : listaFor(S.zon).some((a) => !finns(a) && !stjLas(a) && S.mynt >= byggKost(a));
  const f = kan && Math.floor(t * 2) % 2 ? PAL.gul1 : PAL.pap2;
  for (let x = sx + 4; x < sx + r.w - 4; x += 6) { rect(x, sy + 4, 3, 1, f); rect(x, sy + 44, 3, 1, f); }
  for (let y = sy + 4; y < sy + 45; y += 6) { rect(sx + 4, y, 1, 3, f); rect(sx + r.w - 5, y, 1, 3, f); }
  const cx = sx + r.w / 2;
  rect(cx - 7, sy + 14, 14, 14, PAL.kontur); rect(cx - 6, sy + 15, 12, 12, kan ? PAL.filt1 : PAL.pap1);
  rect(cx - 1, sy + 17, 2, 8, kan ? PAL.vit : PAL.pap3); rect(cx - 4, sy + 20, 8, 2, kan ? PAL.vit : PAL.pap3);
  const s = i === 'tema' ? T(temaNu().namn) : T(['Build here', 'Bygg här']);
  skriv(s, cx, sy + 32, { align: 'c', color: PAL.vit, shadow: PAL.tra4 });
}
function bygge(i, x, sx, sy, r, del, t, nu) {
  byggplats(sx, sy, del, t, r.w);
  const cx = sx + r.w / 2, kvar = Math.max(0, Math.ceil((x.klar - nu) / 1000));
  stapel(cx - 24, sy + 4, 48, 6, del, PAL.filt1, PAL.pap3);
  const s = kvar >= 60 ? `${Math.floor(kvar / 60)}:${String(kvar % 60).padStart(2, '0')}` : `${kvar} s`;
  skriv(s, cx, sy + 12, { align: 'c', color: PAL.vit, shadow: PAL.tra4 });
  if (skyndaKost(x, nu)) { bild(ikon('gem'), cx - 12, sy + 22); skriv(String(skyndaKost(x, nu)), cx + 2, sy + 24, { color: PAL.vit, shadow: PAL.tra4 }); }
}
function trasig(i, sx, sy, r, a, t) {
  // rök som stiger och en nyckel-bubbla som pulserar; lagas den, snurrar en skiftnyckel
  for (let k = 0; k < 4; k++) { const f = (t * 0.8 + k * 0.25) % 1; g.globalAlpha = 1 - f; rect(sx + r.w / 2 - 6 + k * 4, sy + 20 - f * 18, 3, 3, '#b0a898'); g.globalAlpha = 1; }
  const hopp = Math.floor(t * 3) % 2;
  bild(bubblaBild('nyckel'), sx + r.w / 2 - 5, sy + 2 - hopp);
  if (a.laga > 0 || (a.mek > 0 && folk('mekaniker') > 0)) bild(personal('mekaniker', 0, 0, Math.floor(t * 6) % 2 + 1, ager('mogul')), sx + r.w / 2 + 8, sy + 26);
}
function nivaMarke(sx, sy, r, x, i, t) {
  // nivån i hörnet, och en grön pil när uppgraderingen går att köpa
  const n = i === 'drake' ? 1 + (park().drakNiva || 0) : x.niva, mx = r.sida ? sx + 2 : sx + r.w - 15, my = sy + 2;
  rect(mx, my, 13, 10, PAL.kontur); rect(mx + 1, my + 1, 11, 8, n >= 10 ? PAL.gul1 : PAL.pap1); rect(mx + 1, my + 1, 11, 1, PAL.vit);
  skriv(String(n), mx + 7, my + 2, { align: 'c', color: PAL.ink });
  const c = uppgrKost(i === 'drake' ? 'drake' : x.att, n);
  if (c != null && S.mynt >= c) { const hopp = Math.floor(t * 3) % 2; bild(ikon('uppgr'), mx + (r.sida ? 13 : -12), my - hopp); }
}
function drakLas(sx, sy, r, t) {
  // drakplatsen innan köpet: ett staket, en presenning och skylten «Drakbergbanan»
  for (let x = sx + 4; x < sx + r.w - 4; x += 8) { rect(x, sy + 30, 2, 22, '#7c4a2a'); }
  rect(sx + 4, sy + 34, r.w - 8, 2, '#a46a3a'); rect(sx + 4, sy + 46, r.w - 8, 2, '#a46a3a');
  const cx = sx + r.w / 2;
  // skylten blir så bred som texten kräver
  const rad1 = T(ATT.drake.namn), rad2 = T(['Tap to see it', 'Tryck och se den']);
  const sw = Math.min(r.w - 8, Math.max(textW(rad1), textW(rad2)) + 26);
  rect(cx - sw / 2 - 1, sy + 6, sw + 2, 22, PAL.kontur); rect(cx - sw / 2, sy + 7, sw, 20, PAL.gr1); rect(cx - sw / 2, sy + 7, sw, 1, PAL.vit);
  bild(ikon('drake'), cx - sw / 2 + 3, sy + 11);
  skriv(rad1, cx + 8, sy + 9, { align: 'c', color: PAL.ink });
  skriv(rad2, cx + 8, sy + 18, { align: 'c', color: PAL.ink2 });
  if (Math.floor(t * 2) % 2) bild(ikon('las'), cx + 30, sy + 30);
}
export const tomtSyns = (i) => { const r = ruta(i), [, sy] = tillSkarm(r.x, r.y); return sy > KAM.top - 10 && sy + r.h < KAM.bot + 10; };
export { TOMTER };
void textW; void px; void plocka; void laga; void pigga;
