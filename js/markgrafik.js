// Roller Coaster Builder: Idle – marken, omritad 2026-12-22 (Opus 5.6): havet, piren i zonens eget material, stigen,
// tomterna med kö-fil och rep, lyktorna med girlander, entrén, biljettkuren, bubblorna, skräpet och det besökarna bär.
import { rect, px, bild, skriv, textW, PAL } from './skarm.js';
import { R, INNE, LAMPA, OGA, css, minns, yta, motiv, akare } from './rit.js';
import { K, ruta } from './park.js';
import { TOMTER } from './data.js';

const A = () => window.ARK, V = R.vatten;
const lagg = (m, x, y) => bild(m.c, Math.round(x) - m.ox, Math.round(y) - m.oy);

// ---------- havet ----------
export function havRuta(P, w, h, y0 = 0) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) P.px(x, y, V[2]);
  // mörkare fält och korta vågkammar med ljus topp
  for (let y = 0; y < h; y += 8) for (let k = 0; k < Math.ceil(w / 32); k++) {
    const s = A().hash(k % 2, ((y + y0) / 8) % 8, 5), x = Math.floor(k * 32 + s * 24);
    P.rect(x, y + 5, 9, 1, V[3]); P.rect(x + 2, y + 6, 5, 1, V[3]);
    P.rect(x + 9, y + 2, 5, 1, V[1]); P.px(x + 8, y + 3, V[1]); P.px(x + 14, y + 3, V[1]); if (s > 0.5) P.rect(x + 10, y + 1, 3, 1, V[0]);
  }
}
// skummet längs pirens kanter rör sig
export function skum(x0, y0, t, topp, bott) {
  for (let y = Math.max(y0 + K.HAV, topp - 8); y < bott; y += 6) { const k = Math.floor((y - y0) / 6), a = (k + Math.floor(t * 2)) % 4; if (a < 3) { rect(x0 - 2 - (a === 1 ? 1 : 0), y0 + k * 6, 2, 3, a ? '#a8e4f0' : '#fff8ec'); rect(x0 + K.W + (a === 1 ? 1 : 0), y0 + k * 6 + 2, 2, 3, a ? '#a8e4f0' : '#fff8ec'); } }
  for (let k = 0; k < 7; k++) { const f = (k * 37 + Math.floor(t * 5)) % (K.W - 8), wy = y0 + 4 + (k % 3) * 6; if ((Math.floor(t * 2) + k) % 3) { rect(x0 + f, wy, 4, 1, '#fff8ec'); rect(x0 + f + 1, wy - 1, 2, 1, '#a8e4f0'); } }
}
// en fiskmås som flyger förbi då och då
export function mas(x0, topp, w, t) {
  const f = (t / 14) % 1; if (f > 0.55) return;
  const x = Math.round(x0 - 20 + f / 0.55 * (w + 40)), y = Math.round(topp + 40 + Math.sin(t * 1.2) * 8), v = Math.floor(t * 5) % 4;
  const c = motiv('mas' + (v % 2 ? 1 : v), 20, 14, 10, 7, (q) => { q.rect(-3, 0, 6, 2, 0xfff8ec); q.rect(3, -1, 2, 2, 0xfff8ec); q.px(5, 0, R.ora[1]); q.px(4, -1, OGA); q.rect(-5, 0, 2, 1, R.metall[2]); const l = v % 2 ? 0 : v ? 2 : -3; q.rect(-3, l > 0 ? 1 : -1, 4, 1, R.metall[1]); q.rect(-5, l > 0 ? 2 : l < 0 ? -3 : -1, 4, 1, R.metall[1]); q.rect(-7, l > 0 ? 3 : l < 0 ? -4 : -1, 3, 1, R.metall[3]); });
  lagg(c, x, y);
}

// ---------- zonernas mark ----------
// golv = piren mellan tomterna, tomt = tomtens yta, stig = huvudstigen
const ZON = [
  { golv: 'plank', g: [0xd8a064, 0xb87c46, 0x98602f, 0x6e4226], tomt: 'parkett', m: [0xf0cc90, 0xdcae6c, 0xc8965a, 0xa07040], stig: 'brador', s: [0xfff1d0, 0xf0dcaa, 0xdcc084, 0xb8945c] },
  { golv: 'gras', g: [0x8cc850, 0x68a83e, 0x4e8c34, 0x386c2e], tomt: 'gras', m: [0xb4e068, 0x92cc52, 0x76b444, 0x549438], stig: 'grus', s: [0xecc890, 0xd8a868, 0xb98450, 0x96643c] },
  { golv: 'gras', g: [0x7c6c94, 0x5e5078, 0x4a3e62, 0x362c4a], tomt: 'gras', m: [0x9c8cb4, 0x7e6e98, 0x6a5a84, 0x4e4066], stig: 'gatsten', s: [0xb8b0c4, 0x968ea8, 0x787088, 0x544c66] },
  { golv: 'platar', g: [0x8c98a8, 0x6c7888, 0x566272, 0x3e4858], tomt: 'platar', m: [0xd4dce4, 0xb4c0cc, 0x98a6b4, 0x748292], stig: 'ljus', s: [0xf0f4f4, 0xd4dce4, 0xb4c0cc, 0x7c8a9c] },
  { golv: 'sand', g: [0xe8cc8c, 0xd8b470, 0xc09a58, 0x987440], tomt: 'sand', m: [0xfcecc0, 0xf2dca0, 0xe2c27e, 0xc8a062], stig: 'kakel', s: [0xe0f8f4, 0xb8e8e4, 0x8cd0d0, 0x5ca4ac] },
];
function material(P, typ, c, x0, y0, w, h, fro) {
  const hash = A().hash;
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const xx = x - x0, yy = y - y0; let f = c[1];
    if (typ === 'plank' || typ === 'parkett') { const b = typ === 'plank' ? 7 : 6, rad = Math.floor(yy / b), i = yy % b, bit = Math.floor((xx + rad * 29) / 41), sk = (xx + rad * 29) % 41, n = hash(rad, bit, fro); f = i === 0 ? c[0] : i === b - 1 ? c[3] : sk === 0 ? c[3] : n > 0.72 ? c[2] : c[1]; if (i > 0 && i < b - 1) { if ((sk === 2 || sk === 39) && i === 2) f = c[3]; else if (i === 3 && sk > 8 && sk < 14 + n * 12) f = n > 0.72 ? c[1] : c[2]; } }
    else if (typ === 'gras') { const n = hash(x >> 1, y >> 1, fro), n2 = hash(x, y, fro + 9), n3 = hash(x >> 3, y >> 3, fro + 2); f = n3 > 0.7 ? A().mix(c[1], c[2], 0.35) : c[1]; if (n > 0.93) f = c[2]; else if (n < 0.06) f = c[0]; if (n2 > 0.985) f = c[3]; }
    else if (typ === 'platar') { const i = xx % 20, j = yy % 16; f = i === 0 || j === 0 ? c[0] : i === 19 || j === 15 ? c[3] : ((Math.floor(xx / 20) + Math.floor(yy / 16)) % 2 ? c[1] : A().mix(c[1], c[2], 0.4)); if ((i === 3 || i === 16) && (j === 3 || j === 12)) f = c[3]; if (i > 6 && i < 13 && j === 8 && hash(Math.floor(xx / 20), Math.floor(yy / 16), fro) > 0.6) f = c[2]; }
    else if (typ === 'sand') { const n = hash(x, y, fro), v = Math.sin(x * 0.22 + Math.sin(y * 0.3) * 1.5) * 1.5; f = ((y + Math.round(v) + 400) % 11 === 0 && hash(x >> 3, y >> 2, fro) > 0.35) ? c[2] : n > 0.975 ? c[0] : n < 0.012 ? c[3] : c[1]; }
    P.px(x, y, f);
  }
}
function stigen(P, z, d0, H) {
  const Z = ZON[z], c = Z.s, x0 = K.STIG0, x1 = K.STIG1, hash = A().hash;
  for (let y = d0; y < H; y++) for (let x = x0; x < x1; x++) {
    const i = x - x0, w = x1 - x0; let f = c[1];
    if (Z.stig === 'brador') { const b = (y - d0) % 5; f = b === 4 ? c[3] : b === 0 ? c[0] : hash(Math.floor((y - d0) / 5), 0, 3) > 0.65 ? c[2] : c[1]; if (b === 2 && (i === 2 || i === w - 3)) f = c[3]; }
    else if (Z.stig === 'grus') { const n = hash(x >> 1, y >> 1, 7); f = n > 0.9 ? c[0] : n < 0.1 ? c[2] : c[1]; if (hash(x, y, 3) > 0.985) f = c[3]; }
    else if (Z.stig === 'gatsten') { const r = Math.floor((y - d0) / 5), a = (i + (r % 2) * 3) % 7, b = (y - d0) % 5; f = a === 6 || b === 4 ? c[3] : b === 0 || a === 0 ? c[0] : hash(Math.floor((i + (r % 2) * 3) / 7), r, 2) > 0.6 ? c[2] : c[1]; }
    else if (Z.stig === 'ljus') { const b = (y - d0) % 20; f = b === 0 ? c[0] : b === 19 ? c[3] : c[1]; if ((i === 3 || i === w - 4)) f = b > 4 && b < 15 ? V[1] : c[2]; if (Math.abs(i - w / 2 + 0.5) < 4 - Math.abs(b - 9) && b > 5 && b < 13) f = c[2]; }
    else { const a = i % 7, b = (y - d0) % 7; f = a === 6 || b === 6 ? c[3] : a === 0 || b === 0 ? c[0] : (Math.floor(i / 7) + Math.floor((y - d0) / 7)) % 2 ? c[1] : c[2]; }
    P.px(x, y, f);
  }
  // kantstenen mot marken
  const kant = z === 0 ? R.tra : z === 3 ? R.metall : z === 4 ? R.gradde : R.sten;
  for (const [x, f] of [[x0 - 2, 0], [x1, 1]]) { P.rect(x, d0, 2, H - d0, kant[f ? 1 : 2]); P.rect(x + f, d0, 1, H - d0, kant[f ? 3 : 0]); for (let y = d0 + 3; y < H; y += 9) P.rect(x, y, 2, 1, kant[3]); }
}
// pynt i mellanrummen: 12 bildpunkter högt, zonens egna saker
const blomlada = (q, x, y) => { q.lada(x - 9, y - 5, 19, 5, R.tra); q.rect(x - 9, y - 3, 19, 1, R.tra[2]); for (let k = 0; k < 6; k++) { q.rect(x - 8 + k * 3, y - 8 - (k % 2), 3, 4, R.gron[1 + (k % 2)]); q.rect(x - 8 + k * 3, y - 9 - (k % 2), 2, 2, [R.rod, R.gul, R.rosa, R.gradde][k % 4][1]); q.px(x - 8 + k * 3, y - 9 - (k % 2), [R.rod, R.gul, R.rosa, R.gradde][k % 4][0]); } };
const bank = (q, x, y) => { q.rect(x - 10, y - 9, 21, 2, R.tra[1]); q.rect(x - 10, y - 9, 21, 1, R.tra[0]); q.rect(x - 10, y - 6, 21, 3, R.tra[1]); q.rect(x - 10, y - 6, 21, 1, R.tra[0]); q.rect(x - 8, y - 3, 2, 3, R.mork[2]); q.rect(x + 7, y - 3, 2, 3, R.mork[2]); };
const buske = (q, x, y, c = R.gron) => { q.ellips(x - 4, y - 4, 4, 3, c[2]); q.ellips(x + 4, y - 4, 4, 3, c[2]); q.ellips(x, y - 5, 5, 4, c[2]); q.ellips(x - 1, y - 6, 4, 2, c[1]); q.rect(x - 4, y - 8, 3, 1, c[0]); q.px(x + 3, y - 5, c[0]); };
const PYNT = [
  [blomlada, bank, (q, x, y) => { q.ellips(x, y - 5, 5, 5, R.gradde[0]); for (const [a, b] of [[-5, -7], [3, -7], [-5, -4], [3, -4]]) q.rect(x + a, y + b, 3, 2, R.rod[1]); q.rect(x - 1, y - 6, 3, 3, R.tra[2]); }, (q, x, y) => { for (const k of [-6, 3]) { q.cyl(x + k, y - 8, 6, 8, R.tra); q.rect(x + k, y - 6, 6, 1, R.metall[2]); q.rect(x + k, y - 2, 6, 1, R.metall[2]); } }],
  [buske, (q, x, y) => { for (const [a, h, w] of [[-6, 5, 3], [0, 8, 4], [6, 4, 2]]) { q.rect(x + a, y - h + 2, 2, h - 2, R.gradde[0]); q.rect(x + a - w + 1, y - h, w * 2, 3, R.rod[1]); q.rect(x + a - w + 2, y - h - 1, w * 2 - 2, 1, R.rod[0]); q.px(x + a - 1, y - h + 1, 0xfff8ec); q.px(x + a + 2, y - h, 0xfff8ec); } }, (q, x, y) => { q.cyl(x - 8, y - 6, 17, 6, R.tra); q.rect(x - 8, y - 6, 17, 1, R.tra[0]); q.ellips(x + 8, y - 3, 1, 2, R.sand[0]); buske(q, x - 10, y); }, bank],
  [(q, x, y) => { for (const [a, w] of [[-7, 4], [2, 5]]) { q.rect(x + a, y - 9, w + 3, 9, R.sten[1]); q.rect(x + a + 1, y - 10, w + 1, 1, R.sten[0]); q.rect(x + a + w + 2, y - 9, 1, 9, R.sten[3]); q.rect(x + a + 2, y - 7, w - 1, 1, R.sten[3]); q.rect(x + a + 2, y - 5, w - 2, 1, R.sten[3]); } }, (q, x, y) => { q.ellips(x, y - 4, 6, 4, R.ora[2]); q.ellips(x - 1, y - 5, 4, 3, R.ora[1]); q.rect(x, y - 10, 2, 2, R.gron[2]); q.rect(x - 4, y - 6, 2, 2, LAMPA); q.rect(x + 1, y - 6, 2, 2, LAMPA); q.rect(x - 3, y - 3, 6, 1, LAMPA); }, (q, x, y) => { for (const [a, h] of [[-5, 7], [0, 9], [5, 5]]) { q.rect(x + a - 1, y - h, 3, h, R.gradde[1]); q.rect(x + a + 1, y - h, 1, h, R.gradde[3]); q.rect(x + a, y - h - 2, 1, 2, LAMPA); } }, (q, x, y) => buske(q, x, y, [0x8c7cb0, 0x6a5a90, 0x4a3e6a])],
  [(q, x, y) => { q.lada(x - 9, y - 8, 9, 8, R.metall); q.rect(x - 7, y - 6, 5, 3, V[2]); q.lada(x + 1, y - 6, 8, 6, R.ora); q.rect(x + 3, y - 4, 4, 1, R.gradde[0]); }, (q, x, y) => { q.rect(x, y - 5, 2, 5, R.metall[2]); q.ellips(x, y - 7, 6, 3, R.metall[2]); q.ellips(x, y - 8, 5, 2, R.metall[0]); q.rect(x, y - 12, 1, 4, R.rod[1]); }, (q, x, y) => { q.ellips(x, y - 5, 5, 5, V[2]); q.ellips(x - 1, y - 6, 3, 3, V[1]); q.rect(x - 9, y - 5, 19, 1, R.gul[1]); q.rect(x - 8, y - 4, 17, 1, R.gul[2]); }, bank],
  [(q, x, y) => { for (const [a, h, c] of [[-6, 7, R.lila], [0, 11, R.kristall], [5, 6, R.rosa]]) for (let j = 0; j < h; j++) { const w = Math.min(2, j >> 1); q.rect(x + a - w, y - h + j, w + 1, 1, c[0]); q.rect(x + a + 1, y - h + j, w, 1, c[2]); } }, (q, x, y) => { q.rita(['...o...', '...o...', 'ooohooo', '.ohhho.', '..ohho.', '.oo.oo.', '.o...o.'], x - 4, y - 7, { o: R.ora[1], h: R.ora[0] }); }, (q, x, y) => { q.ellips(x, y - 3, 6, 4, R.rosa[1]); q.rect(x - 6, y - 1, 13, 1, R.rosa[2]); for (const k of [-4, -2, 0, 2, 4]) q.linje(x, y - 1, x + k, y - 6, R.rosa[0]); q.rect(x - 1, y - 2, 3, 2, 0xfff8ec); }, (q, x, y) => { q.linje(x - 1, y - 1, x + 2, y - 7, R.tra[2]); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) q.rect(x + 2 + s * k, y - 9 + (k >> 1), 2, 2, R.gron[k % 2 + 1]); q.rect(x + 1, y - 11, 3, 3, R.gron[1]); }],
];
export function mark(z) {
  return minns('mark' + z, () => {
    const W = K.W, H = K.H, P = A().Pix(W, H), Z = ZON[z], d0 = K.HAV;
    havRuta(P, W, d0 + 1, 0);
    material(P, Z.golv, Z.g, 2, d0, W - 4, H - d0, z + 1);
    // pirens kant: balken, räcket och stolparna
    P.rect(0, d0 - 5, W, 5, R.tra[3]); P.rect(0, d0 - 5, W, 1, R.tra[1]); P.rect(0, d0 - 2, W, 1, R.tra[4]);
    for (let x = 4; x < W; x += 24) { P.rect(x, d0 - 9, 5, 12, R.tra[4]); P.rect(x + 1, d0 - 8, 3, 10, R.tra[2]); P.rect(x + 1, d0 - 8, 1, 10, R.tra[0]); P.rect(x, d0 - 10, 5, 1, R.tra[0]); }
    for (const x of [0, W - 4]) { P.rect(x, d0, 4, H - d0, R.tra[3]); P.rect(x, d0, 1, H - d0, x ? R.tra[2] : R.tra[1]); P.rect(x + 3, d0, 1, H - d0, R.tra[4]); for (let y = d0 + 8; y < H; y += 24) { P.rect(x, y, 4, 6, R.tra[1]); P.rect(x, y, 4, 1, R.tra[0]); P.rect(x, y + 5, 4, 1, R.tra[4]); } }
    stigen(P, z, d0 + 75, H);
    // tomterna: en upphöjd yta med ram, och kö-filen nederst med mässingsstolpar och rött rep
    const tomt = (r, fil, n) => {
      P.rect(r.x - 1, r.y - 1, r.w + 2, r.h + 2, Z.g[3]);
      material(P, Z.tomt, Z.m, r.x, r.y, r.w, r.h, n + 11);
      P.rect(r.x, r.y, r.w, 1, Z.m[0]); P.rect(r.x, r.y, 1, r.h, Z.m[0]); P.rect(r.x + r.w - 1, r.y, 1, r.h, Z.m[3]);
      if (!fil) return;
      const y = r.y + r.h - 12, G = z === 2 ? [0xa8a0b4, 0x8a8298, 0x6c647c] : z === 3 ? [0xe8f0f4, 0xc8d4dc, 0x9cacb8] : [0xf0e8d8, 0xdcd0ba, 0xb8a88c];
      for (let j = 0; j < 12; j++) for (let i = 0; i < r.w; i++) { const rad = j >> 2, a = (i + (rad % 2) * 5) % 10; P.px(r.x + i, y + j, j % 4 === 3 || a === 9 ? G[2] : j % 4 === 0 ? G[0] : G[1]); }
      P.rect(r.x, y + 11, r.w, 1, G[2]);
      for (let i = 0; i < r.w - 3; i++) { const b = i % 15, s = b < 3 || b > 12 ? 0 : b < 5 || b > 10 ? 1 : 2; P.px(r.x + 2 + i, y - 4 + s, R.rod[1]); P.px(r.x + 2 + i, y - 3 + s, R.rod[3]); }
      for (let i = 0; i < r.w - 1; i += 15) { P.rect(r.x + 1 + i, y - 7, 3, 9, R.gul[2]); P.rect(r.x + 1 + i, y - 7, 1, 9, R.gul[1]); P.rect(r.x + 3 + i, y - 7, 1, 9, R.gul[3]); P.rect(r.x + 1 + i, y - 8, 3, 2, R.gul[0]); P.rect(r.x + i, y + 1, 5, 1, R.gul[3]); }
    };
    for (let i = 0; i < TOMTER; i++) tomt(ruta(i), true, i);
    tomt(ruta('tema'), true, 40); tomt(ruta('drake'), false, 41);
    const dr = ruta('drake'), dy = dr.y + dr.h;
    for (let j = 0; j < 10; j++) for (let i = 0; i < 52; i++) P.px(K.STIG0 - 42 + i, dy - 10 + j, j % 4 === 3 || (i + (j >> 2) % 2 * 5) % 10 === 9 ? 0xb8a88c : j % 4 === 0 ? 0xf0e8d8 : 0xdcd0ba);
    // pyntet i mellanrummen
    const q = yta(W, H), ps = PYNT[z];
    for (let r = 0; r < 5; r++) for (const s of [0, 1]) { const y = 104 + r * 76 + K.TH + 11, x = s ? 126 : 6; ps[(r + s) % ps.length](q, x + 34 + ((r * 13) % 12), y); ps[(r + s * 2 + 1) % ps.length](q, x + 66 - ((r * 7) % 8), y); }
    q.kontur(); for (let i = 0; i < q.P.d.length; i++) if (q.P.d[i] >= 0) P.px(i % W, Math.floor(i / W), q.P.d[i]);
    // entréplatsen: rutmönstrat torg med en kompassros
    const T = z === 2 ? [0xb0a8bc, 0x988ea8, 0x6c647c] : [0xfcecc8, 0xe8cc98, 0xb8945c];
    for (let y = K.ENTRE - 2; y < H; y++) for (let x = 24; x < W - 24; x++) { const a = (x - 24) % 10, b = (y - K.ENTRE + 2) % 10; P.px(x, y, a === 9 || b === 9 ? T[2] : a === 0 || b === 0 ? 0xfff8ec : (Math.floor((x - 24) / 10) + Math.floor((y - K.ENTRE + 2) / 10)) % 2 ? T[0] : T[1]); }
    P.rect(23, K.ENTRE - 3, W - 46, 1, T[2]); P.rect(23, K.ENTRE - 3, 1, H, T[2]); P.rect(W - 24, K.ENTRE - 3, 1, H, T[2]);
    return P.canvas();
  });
}

// ---------- lyktorna och girlanderna ----------
export const lykta = (z) => minns('lykta' + z, () => { const q = yta(11, 36, 5, 34), c = z === 3 ? R.metall : R.mork; q.skugga(1, 0, 4, 1); q.rect(-1, -26, 2, 26, c[2]); q.rect(-1, -26, 1, 26, c[1]); q.rect(-2, -2, 4, 2, c[2]); q.rect(-2, -12, 4, 1, c[1]); q.rect(-3, -31, 6, 5, R.gul[1]); q.rect(-3, -31, 2, 5, R.gul[0]); q.rect(-2, -30, 1, 2, 0xffffe8); q.rect(-4, -32, 8, 1, c[2]); q.rect(-2, -33, 4, 1, c[1]); q.kontur(); return q.canvas(); });
const FF = ['#e8604c', '#f6d050', '#5cc8c4', '#f6a0c0', '#fff8ec'];
export function girland(x0, x1, y, t, n) { const w = x1 - x0; for (let i = 1; i < w; i++) { const u = i / w, s = Math.round(4 * 5 * u * (1 - u)); px(x0 + i, y + s, '#54466a'); if (i % 4 === 2) { const pa = (Math.floor(t * 2) + i + n) % 3; rect(x0 + i, y + s + 1, 2, 2, pa ? FF[(i >> 2) % 5] : '#ffffe8'); } } }

// ---------- entrén ----------
export function entre(cx, bas, namn, z, t) {
  const sw = Math.max(74, textW(namn) + 16), h = sw >> 1, tx = h + 9;
  // tornen med tak och flagga på var sida
  const torn = motiv('entretorn' + (z === 2 ? 's' : ''), 32, 70, 15, 62, (q) => {
    const T = z === 2 ? R.lila : R.rod, M = z === 2 ? R.mork : R.gradde;
    q.skugga(2, 0, 12, 3, 0.3); q.cyl(-8, -36, 16, 36, M); for (let j = -34; j < -4; j += 8) { q.rect(-8, j, 16, 3, T[1]); q.rect(-8, j, 5, 3, T[0]); q.rect(3, j, 5, 3, T[2]); }
    q.rect(-10, -4, 20, 4, R.sten[1]); q.rect(-10, -4, 20, 1, R.sten[0]); q.rect(-10, -1, 20, 1, R.sten[3]);
    q.rect(-3, -22, 7, 9, R.tra[3]); q.rect(-2, -21, 5, 8, LAMPA); q.rect(0, -21, 1, 8, R.tra[3]);
    q.rect(-10, -39, 20, 3, R.gul[2]); q.rect(-10, -39, 20, 1, R.gul[0]); q.talt(0, -53, 10, 14, T, M === R.mork ? R.gul : R.gradde, 7, 0, 1); q.rect(0, -59, 1, 7, R.tra[3]); q.ellips(0, -60, 1, 1, R.gul[1]);
  });
  // bågen bakom skylten
  for (let x = -tx + 7; x <= tx - 7; x++) { const y = Math.round(bas - 41 - 9 * (1 - (x / tx) ** 2)); rect(cx + x, y, 1, 14, PAL.kontur); rect(cx + x, y + 1, 1, 12, PAL.tra2); rect(cx + x, y + 1, 1, 1, PAL.tra0); rect(cx + x, y + 12, 1, 1, PAL.tra4); }
  const sy = bas - 48; rect(cx - h - 1, sy - 1, sw + 2, 19, PAL.kontur); rect(cx - h, sy, sw, 17, PAL.gul2); rect(cx - h, sy, sw, 1, PAL.gul0); rect(cx - h + 2, sy + 2, sw - 4, 13, z === 2 ? '#54466a' : PAL.rod2); rect(cx - h + 2, sy + 2, sw - 4, 1, z === 2 ? '#7a6a8c' : PAL.rod1);
  skriv(namn, cx, sy + 5, { align: 'c', color: PAL.vit, shadow: z === 2 ? '#281e36' : PAL.rod3 });
  for (let k = 0; k * 5 < sw - 1; k++) { const p = (Math.floor(t * 4) + k) % 3; px(cx - h + 1 + k * 5, sy, p ? '#fff0a0' : '#ffffff'); px(cx - h + 1 + k * 5, sy + 16, p === 1 ? '#ffffff' : '#fff0a0'); }
  lagg(motiv('entrestj', 20, 18, 9, 9, (q) => { q.rita(['.....y.....', '....yyy....', '....yYo....', 'yyyyYYYoooo', '.yYYYYYYYo.', '..yYYYYYo..', '..yYYYYYo..', '.yYYYoYYYo.', '.yYo...oYo.', '.oo.....oo.'], -5, -5, { y: R.gul[0], Y: R.gul[1], o: R.gul[2] }); }), cx, sy - 6);
  for (const s of [-1, 1]) { lagg(torn, cx + s * tx, bas); const w = Math.floor(t * 5 + s) % 2; rect(cx + s * tx + 1, bas - 59 + w, 5, 3, PAL.bla3); rect(cx + s * tx + 6, bas - 58 - w + 1, 3, 2, PAL.bla2); }
}

// ---------- biljettkuren ----------
export function kur(cx, bas, namn, t) {
  lagg(motiv('kur', 80, 74, 40, 66, (q) => {
    const T = R.turk; q.skugga(2, 0, 34, 4, 0.3);
    q.lada(-24, -34, 49, 34, T); q.rect(-24, -34, 3, 34, T[0]); q.rect(22, -34, 3, 34, T[2]); q.rect(-24, -3, 49, 3, T[3]);
    // luckan med gardiner och disk
    q.rect(-17, -33, 35, 17, R.tra[3]); q.rect(-15, -31, 31, 14, INNE); for (const s of [0, 1]) for (let j = 0; j < 13; j++) { const w = 7 - Math.round(j * 0.35); q.rect(s ? 16 - w : -15, -31 + j, w, 1, R.rod[1]); q.px(s ? 16 - w : -15 + w - 1, -31 + j, R.rod[2]); q.px(s ? 14 : -13, -31 + j, R.rod[0]); }
    q.rect(-21, -16, 43, 3, R.tra[1]); q.rect(-21, -16, 43, 1, R.tra[0]); q.rect(-21, -13, 43, 1, R.tra[3]);
    for (const x of [-20, -5, 10]) { q.rect(x, -11, 11, 7, T[2]); q.rect(x + 1, -10, 10, 6, T[1]); q.rect(x + 4, -9, 3, 3, R.gul[1]); q.px(x + 4, -9, R.gul[0]); }
    q.markis(-30, -44, 61, 11, R.rod, R.gradde, 7); q.rect(-30, -45, 61, 1, R.rod[0]); q.rect(-28, -46, 57, 1, R.tra[2]);
    q.lada(26, -7, 9, 7, R.tra); q.ellips(30, -9, 4, 3, R.gron[2]); q.ellips(29, -10, 3, 2, R.gron[1]); q.rect(28, -11, 2, 2, R.rod[1]); q.rect(31, -9, 2, 2, R.gul[1]);
  }), cx, bas);
  bild(akare(6), cx - 5, bas - 29 - (Math.floor(t) % 4 === 0 ? 1 : 0)); rect(cx - 5, bas - 19, 10, 3, '#c98e52');
  const w = Math.max(48, textW(namn) + 12), x = Math.round(cx - w / 2), y = bas - 59;
  rect(x - 1, y - 1, w + 2, 17, PAL.kontur); rect(x, y, w, 15, PAL.gul2); rect(x + 1, y + 1, w - 2, 13, PAL.gul1); rect(x + 1, y + 1, w - 2, 1, PAL.gul0); rect(x + 1, y + 13, w - 2, 1, PAL.gul3);
  skriv(namn, cx, y + 4, { align: 'c', color: PAL.ink });
  for (const k of [-1, 1]) for (let j = 0; j < 3; j++) px(cx + k * (w / 2 - 3), y + 3 + j * 4, (Math.floor(t * 3) + j) % 2 ? '#ffffff' : '#c8862a');
}

// ---------- bubblorna, sakerna och skräpet ----------
const BUB = {
  glad: ['..ooooo..', '.oyyyyyo.', 'oyyyyyyyo', 'oykyyykyo', 'oyyyyyyyo', 'oykyyykyo', 'oyykkkyyo', '.oyyyyyo.', '..ooooo..'],
  ledsen: ['..BBBBB..', '.BbbbbbB.', 'BbbbbbbbB', 'BbkbbbkbB', 'BbbbbbbbB', 'BbbkkkbbB', 'BbkbbbkbB', '.BbbbbbB.', '..BBBBB..'],
  arg: ['..ddddd..', '.dRRRRRd.', 'dkRRRRRkd', 'dRkRRRkRd', 'dRkRRRkRd', 'dRRkkkRRd', 'dRkRRRkRd', '.dRRRRRd.', '..ddddd..'],
  yr: ['..ggggg..', '.g.....g.', 'g..ggg..g', 'g.g...g.g', 'g.g.g.g.g', 'g.g.gg..g', 'g..g...g.', '.g..ggg..', '..g......'],
  hjarta: ['.........', '.RR...RR.', 'RrrR.RRRd', 'RrRRRRRRd', 'RRRRRRRRd', '.RRRRRRd.', '..RRRRd..', '...RRd...', '....d....'],
  wc: ['.........', '.BB...RR.', '.BB...RR.', 'BBBB.RRRR', 'BBBB.RRRR', '.BB..RRRR', '.BB...RR.', '.BB...RR.', '.........'],
  nyckel: ['.....ss..', '....s..s.', '....s.ss.', '....sssS.', '...sSS...', '..sSS....', '.sSS.....', 'sSS......', '.S.......'],
};
const BF = { o: 0xd8a030, y: 0xf6d050, k: 0x3a2622, b: 0xb8d8ff, B: 0x3d6cb8, R: 0xe8604c, r: 0xffb4a2, d: 0x8c2636, g: 0x4c8a36, s: 0xb0a898, S: 0x645e58 };
export const bubblaBild = (ik) => minns('bub' + ik, () => { const q = yta(15, 17, 1, 1); q.rect(1, 0, 11, 12, 0xfff8ec); q.rect(0, 1, 13, 10, 0xfff8ec); q.rect(1, 11, 11, 1, 0xe4d2b0); q.rect(5, 12, 4, 1, 0xfff8ec); q.rect(6, 13, 2, 1, 0xfff8ec); q.rita(BUB[ik] || BUB.glad, 2, 1, BF); q.kontur(); return q.canvas(); });
const SAK = {
  glass: (q) => { q.ellips(3, 2, 2, 2, R.rosa[1]); q.px(2, 1, R.rosa[0]); q.rect(1, 4, 5, 1, R.tra[0]); q.rect(2, 5, 3, 2, R.tra[1]); q.px(3, 7, R.tra[2]); },
  popcorn: (q) => { q.rect(1, 1, 5, 2, 0xfff1c8); q.px(2, 0, 0xfffdf4); q.px(4, 0, 0xfffdf4); for (let k = 0; k < 5; k++) q.rect(1 + k, 3, 1, 5, (k % 2 ? R.gradde : R.rod)[1]); },
  sockervadd: (q) => { q.ellips(3, 2, 3, 2, R.rosa[1]); q.rect(1, 1, 3, 1, R.rosa[0]); q.rect(3, 5, 1, 4, R.gradde[1]); },
  nalle: (q) => { q.rect(1, 1, 5, 4, R.tra[1]); q.px(1, 0, R.tra[1]); q.px(5, 0, R.tra[1]); q.rect(1, 5, 5, 3, R.tra[1]); q.rect(2, 5, 3, 2, R.gradde[1]); q.px(2, 2, OGA); q.px(4, 2, OGA); q.px(3, 3, OGA); },
  ballong: (q) => { q.ellips(3, 4, 3, 4, R.rod[1]); q.rect(1, 2, 2, 2, R.rod[0]); q.px(5, 6, R.rod[2]); for (let j = 9; j < 18; j++) q.px(3 + (j % 4 < 2 ? 0 : 1), j, 0x8a8278); },
  lemonad: (q) => { q.rect(1, 2, 5, 6, R.gul[1]); q.rect(1, 2, 5, 1, 0xe8fcff); q.rect(1, 3, 1, 5, R.gul[0]); q.linje(4, 2, 5, 0, R.rod[1]); },
  kakao: (q) => { q.rect(1, 2, 4, 5, R.rod[1]); q.rect(1, 1, 4, 1, 0xfff8ec); q.rect(5, 3, 1, 2, R.rod[2]); },
  pumpa: (q) => { q.rect(0, 3, 7, 3, R.ora[1]); q.rect(0, 6, 7, 2, R.tra[1]); q.rect(1, 2, 4, 1, 0xfff8ec); },
};
export const sakBild = (sak) => minns('sak' + sak, () => { const q = yta(9, sak === 'ballong' ? 20 : 11, 1, 1); (SAK[sak] || SAK.glass)(q); q.kontur(); return q.canvas(); });
export const skrapBild = (typ) => minns('skrap' + typ, () => {
  const q = yta(12, 9, 1, 1); q.skugga(5, 6, 5, 1);
  if (typ === 'glass') { q.ellips(4, 4, 4, 2, R.rosa[1]); q.rect(2, 3, 3, 1, R.rosa[0]); q.rita(['tt..', 'ttt.', '.tto', '..to'], 6, 1, { t: R.tra[0], o: R.tra[2] }); }
  else if (typ === 'papper') { q.rita(['..ww...', '.wwwcw.', 'wwcwwwc', '.wwwwc.', '..ccc..'], 1, 1, { w: 0xfff8ec, c: 0xc8b8a0 }); }
  else { q.rect(1, 2, 7, 4, R.rod[1]); q.rect(1, 2, 7, 1, R.rod[0]); q.rect(1, 5, 7, 1, R.rod[2]); q.rect(8, 2, 1, 4, R.metall[1]); q.rect(3, 3, 3, 1, 0xfff8ec); }
  q.kontur(); return q.canvas();
});
// skylten på en tom tomt: grön när något går att bygga, annars blek
export const tomSkylt = (kan) => minns('tomskylt' + kan, () => {
  const q = yta(30, 32, 15, 29); q.skugga(1, 0, 11, 2, 0.28); q.cyl(-2, -10, 4, 10, R.tra);
  q.lada(-12, -28, 24, 19, R.tra); q.rect(-10, -26, 20, 15, kan ? R.gron[2] : R.gradde[2]); q.rect(-10, -26, 20, 1, kan ? R.gron[1] : R.gradde[1]); q.rect(-10, -12, 20, 1, kan ? R.gron[3] : R.gradde[3]);
  q.rect(-2, -24, 4, 11, kan ? 0xfff8ec : R.gradde[3]); q.rect(-6, -20, 12, 3, kan ? 0xfff8ec : R.gradde[3]); for (const [x, y] of [[-12, -28], [11, -28], [-12, -10], [11, -10]]) q.px(x, y, R.gul[1]);
  q.ellips(-9, -2, 3, 1, R.gron[2]); q.rect(-10, -4, 2, 2, R.gron[1]); q.ellips(8, -1, 2, 1, R.gron[2]); q.px(8, -3, R.rosa[1]);
  q.kontur(); return q.canvas();
});
