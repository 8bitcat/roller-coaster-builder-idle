// Roller Coaster Builder: Idle – stånden, toaletten och veckans temastånd, omritade 2026-12-22 (Opus 5.6).
// Varje stånd har egen form, en stor sak på taket som syns på håll, en försäljare bakom disken och rekvisita bredvid.
// Tomtens koordinater: 92 × 64, ståndet står på y 0–50 mitt på tomten.
import { rect, px, bild } from './skarm.js';
import { R, INNE, LAMPA, OGA, css, motiv, akare } from './rit.js';

const p = (x, y, c) => px(x, y, css(c));
const r = (x, y, w, h, c) => rect(x, y, w, h, css(c));
const lagg = (m, x, y) => bild(m.c, x - m.ox, y - m.oy);
const lampor = (x, y, n, steg, t) => { for (let k = 0; k < n; k++) p(x + k * steg, y, (Math.floor(t * 3) + k) % 2 ? 0xffffe8 : 0xf6d050); };

// ---------- sakerna på taken ----------
const TOPP = {
  glass(q) { // en stor strut med tre kulor
    q.ellips(-4, -10, 4, 4, R.rosa[1]); q.ellips(-5, -11, 2, 2, R.rosa[0]); q.ellips(4, -10, 4, 4, R.mynta[1]); q.ellips(3, -11, 2, 2, R.mynta[0]); q.ellips(0, -15, 5, 4, R.gradde[1]); q.ellips(-1, -16, 3, 2, R.gradde[0]);
    for (let j = 0; j < 9; j++) { const w = 6 - Math.round(j * 0.65); q.rect(-w, -7 + j, w * 2 + 1, 1, R.tra[1]); for (let k = -w; k <= w; k++) if ((k + j) % 3 === 0 || (k - j + 30) % 3 === 0) q.px(k, -7 + j, R.tra[k < 0 ? 0 : 2]); }
    q.ellips(1, -20, 1, 1, R.rod[1]); q.px(0, -21, R.rod[0]); q.px(-2, -14, R.rod[1]); q.px(2, -16, R.bla[1]); q.px(-5, -8, R.gul[1]);
  },
  popcorn(q) { // en randig strut som svämmar över
    for (let j = 0; j < 11; j++) { const w = 7 - Math.round(j * 0.25); for (let k = -w; k <= w; k++) q.px(k, -9 + j, (Math.floor((k + 20) / 3) % 2 ? R.gradde : R.rod)[k < -3 ? 0 : k > 3 ? 2 : 1]); }
    for (const [a, b] of [[-6, -11], [-2, -11], [2, -11], [6, -11], [-4, -14], [0, -15], [4, -14], [-1, -18], [3, -17]]) { q.ellips(a, b, 2, 2, 0xfff1c8); q.px(a - 1, b - 1, 0xfffdf4); q.px(a + 1, b + 1, R.gul[1]); }
  },
  sockervadd(q) { q.rect(0, -6, 2, 9, R.gradde[1]); q.rect(1, -6, 1, 9, R.gradde[3]); for (const [a, b, s] of [[-4, -9, 5], [5, -9, 5], [0, -14, 6], [-3, -17, 3]]) { q.ellips(a, b, s, s - 1, R.rosa[1]); } for (const [a, b, s] of [[-5, -10, 3], [-1, -15, 4], [4, -11, 2]]) q.ellips(a, b, s, s - 1, R.rosa[0]); q.rect(-5, -6, 11, 1, R.rosa[2]); q.px(3, -13, 0xfff8ec); q.px(-6, -8, R.rosa[2]); q.px(7, -8, R.rosa[2]); },
  tombola() {},
  pumpa(q) { q.ellips(0, -7, 11, 8, R.ora[2]); q.ellips(-1, -8, 9, 7, R.ora[1]); q.ellips(-4, -9, 3, 6, R.ora[0]); q.ellips(-3, -8, 3, 6, R.ora[1]); q.rect(4, -14, 1, 13, R.ora[2]); q.rect(-1, -18, 3, 4, R.gron[2]); q.rect(1, -19, 3, 1, R.gron[1]); q.rita(['l...l', 'll.ll', 'lll.l'].map((s) => s), -5, -11, {}); for (const s of [-6, 2]) { q.rect(s, -9, 4, 1, LAMPA); q.rect(s + 1, -10, 2, 1, LAMPA); q.rect(s, -8, 4, 1, R.gul[1]); } q.rect(-6, -4, 13, 2, LAMPA); q.rect(-4, -2, 9, 1, R.gul[1]); q.px(-3, -4, R.ora[2]); q.px(2, -3, R.ora[2]); },
  lemonad(q) { // ett glas med citron och sugrör
    q.linje(4, -8, 8, -20, R.rod[1]); q.linje(5, -8, 9, -20, R.gradde[0]);
    for (let j = 0; j < 15; j++) { const w = 6 - Math.round(j * 0.12); q.rect(-w, -13 + j, w * 2 + 1, 1, j < 2 ? 0xe8fcff : j < 4 ? 0xfff8c0 : R.gul[1]); q.px(-w, -13 + j, 0xe8fcff); q.px(-w + 1, -13 + j, R.gul[0]); q.px(w, -13 + j, R.gul[2]); }
    q.rect(-3, -9, 3, 3, 0xe8fcff); q.rect(1, -6, 3, 3, 0xe8fcff); q.ellips(-7, -13, 4, 4, R.gul[2]); q.ellips(-7, -13, 3, 3, R.gul[0]); q.px(-7, -13, R.gul[1]); q.px(-7, -15, R.gul[1]); q.px(-7, -11, R.gul[1]); q.px(-9, -13, R.gul[1]); q.px(-5, -13, R.gul[1]);
  },
  kakao(q) { q.lada(-8, -10, 15, 12, R.rod); q.rect(-7, -6, 13, 2, R.gradde[0]); q.rect(7, -8, 3, 1, R.rod[1]); q.rect(9, -7, 1, 5, R.rod[2]); q.rect(7, -2, 3, 1, R.rod[2]); q.rect(-7, -11, 13, 2, R.tra[3]); q.rect(-5, -13, 4, 3, R.gradde[0]); q.rect(1, -13, 4, 3, R.gradde[1]); q.px(-2, -11, R.gradde[2]); },
  ballong() {},
};
const STAND = {
  glass: { markis: [R.rosa, R.gradde], kropp: R.turk }, popcorn: { markis: [R.rod, R.gradde], kropp: R.rod }, sockervadd: { markis: [R.lila, R.rosa], kropp: R.lila },
  tombola: { markis: [R.gul, R.rod], kropp: R.bla }, pumpa: { markis: [R.ora, R.mork], kropp: R.mork }, lemonad: { markis: [R.gul, R.gradde], kropp: R.gron },
  kakao: { markis: null, kropp: R.tra }, ballong: { markis: [R.bla, R.gradde], kropp: R.gul },
};
const VARA = {
  glass: (q) => { for (let k = 0; k < 6; k++) { const c = [R.rosa, R.gradde, R.mynta, R.tra, R.gul, R.lila][k]; q.rect(-17 + k * 6, 26, 5, 3, R.metall[2]); q.ellips(-15 + k * 6, 26, 2, 1, c[1]); q.px(-16 + k * 6, 25, c[0]); } },
  popcorn: (q) => { q.rect(-18, 18, 14, 11, 0xffe9a8); q.rect(-18, 18, 14, 1, R.gul[1]); for (let k = 0; k < 22; k++) q.px(-17 + (k * 7) % 12, 23 + (k * 5) % 6, k % 3 ? 0xfff8e0 : R.gul[1]); q.rect(-18, 18, 1, 11, R.gul[2]); q.rect(-5, 18, 1, 11, R.gul[2]); for (let k = 0; k < 3; k++) { q.rect(8 + k * 4, 25, 3, 4, R.rod[1]); q.rect(8 + k * 4, 24, 3, 1, 0xfff8e0); } },
  sockervadd: (q) => { for (let k = 0; k < 4; k++) { const c = k % 2 ? R.vatten : R.rosa, a = [-17, -11, 10, 16][k]; q.rect(a, 25, 1, 4, R.gradde[1]); q.ellips(a, 23, 2, 2, c[k % 2 ? 1 : 1]); q.px(a - 1, 22, c[0]); } },
  tombola: (q) => { for (let k = 0; k < 2; k++) { const a = -17 + k * 28; q.rect(a, 23, 6, 6, R.tra[1]); q.rect(a, 21, 2, 2, R.tra[1]); q.rect(a + 4, 21, 2, 2, R.tra[1]); q.rect(a + 1, 26, 4, 2, R.gradde[1]); q.px(a + 1, 24, OGA); q.px(a + 4, 24, OGA); } },
  pumpa: (q) => { for (let k = 0; k < 4; k++) { const a = [-16, -10, 11, 17][k]; q.ellips(a, 27, 2, 1, R.tra[0]); q.rect(a - 2, 28, 5, 1, R.tra[2]); q.px(a, 25, R.ora[1]); } },
  lemonad: (q) => { for (let k = 0; k < 4; k++) { const a = [-18, -13, 10, 15][k]; q.rect(a, 23, 4, 6, 0xe8fcff); q.rect(a, 25, 4, 4, R.gul[1]); q.rect(a + 3, 25, 1, 4, R.gul[2]); } },
  kakao: (q) => { for (let k = 0; k < 4; k++) { const a = [-17, -12, 10, 15][k]; q.rect(a, 25, 4, 4, k % 2 ? R.gron[1] : R.rod[1]); q.rect(a, 25, 4, 1, R.gradde[0]); q.px(a + 4, 26, R.gradde[2]); } },
  ballong: (q) => { for (let k = 0; k < 4; k++) { const a = [-17, -11, 10, 16][k]; q.ellips(a, 26, 2, 2, [R.rod, R.gul, R.lila, R.mynta][k][1]); q.px(a - 1, 25, 0xfff8ec); } },
};
const PRYL = {
  glass(q) { // parasollbord och en skylt med strut
    q.skugga(-36, 48, 9, 2); q.rect(-36, 24, 1, 22, R.gradde[2]); q.rect(-41, 38, 11, 2, R.gradde[0]); q.rect(-41, 40, 11, 1, R.gradde[2]); q.rect(-39, 46, 7, 1, R.metall[2]); q.talt(-36, 17, 9, 7, R.rosa, R.gradde, 7, 0, 1); q.volang(-36, 24, 9, R.rosa, R.gradde, 3); q.rect(-44, 43, 4, 1, R.tra[1]); q.rect(-44, 44, 1, 3, R.tra[3]); q.rect(-41, 44, 1, 3, R.tra[3]);
    q.lada(31, 34, 9, 13, R.tra); q.rect(32, 35, 7, 9, 0x3a5a4c); q.rect(34, 37, 3, 2, R.rosa[1]); q.rect(34, 39, 3, 1, R.tra[0]); q.px(35, 40, R.tra[0]);
  },
  popcorn(q) { hjul(q, -31, 44); hjul(q, 31, 44); tunna(q, 38, 38, R.rod); },
  sockervadd(q) { tuva(q, -36, 47); tunna(q, 37, 38, R.lila); q.ellips(37, 35, 4, 3, R.rosa[1]); q.ellips(36, 34, 2, 2, R.rosa[0]); },
  tombola(q) { // hyllan med vinster bredvid
    q.lada(29, 22, 13, 25, R.tra); q.rect(30, 23, 11, 23, INNE); for (const yy of [30, 38]) q.rect(30, yy, 11, 1, R.tra[1]); for (const [a, b, c] of [[31, 26, R.rosa], [36, 26, R.tra], [31, 34, R.bla], [36, 34, R.gul], [31, 42, R.mynta], [36, 42, R.rod]]) { q.rect(a, b, 4, 4, c[1]); q.px(a, b - 1, c[1]); q.px(a + 3, b - 1, c[1]); q.px(a + 1, b + 1, OGA); q.px(a + 3, b + 1, OGA); }
    tuva(q, -36, 47);
  },
  pumpa(q) { for (const [a, b, s] of [[-37, 44, 5], [-30, 46, 3], [37, 45, 4], [32, 47, 2]]) { q.ellips(a, b, s, s - 1, R.ora[2]); q.ellips(a - 1, b - 1, s - 1, s - 2, R.ora[1]); q.px(a, b - s, R.gron[2]); q.px(a - 2, b - 1, LAMPA); q.px(a + 1, b - 1, LAMPA); } q.lada(-41, 30, 9, 9, R.gul); for (let k = 0; k < 9; k += 2) q.rect(-41 + k, 31, 1, 7, R.gul[2]); },
  lemonad(q) { q.lada(-41, 38, 12, 9, R.tra); q.rect(-41, 42, 12, 1, R.tra[3]); for (const [a, b] of [[-39, 37], [-35, 36], [-31, 37]]) { q.ellips(a, b, 2, 1, R.gul[1]); q.px(a - 1, b - 1, R.gul[0]); } q.lada(31, 37, 10, 10, R.vatten); q.rect(32, 36, 8, 2, 0xe8fcff); q.px(34, 41, 0xfff8ec); },
  kakao(q) { gran(q, -36, 46); gran(q, 37, 46); },
  ballong(q) { tuva(q, 37, 47); tunna(q, -37, 38, R.bla); },
};
function hjul(q, x, y) { q.ellips(x, y, 5, 5, R.gul[2]); q.ellips(x, y, 3, 3, R.rod[2]); q.rect(x - 4, y, 9, 1, R.gul[1]); q.rect(x, y - 4, 1, 9, R.gul[1]); q.px(x, y, R.gul[0]); }
function tunna(q, x, y, c) { q.cyl(x - 4, y, 9, 9, c); q.rect(x - 4, y + 2, 9, 1, R.gul[2]); q.rect(x - 4, y + 6, 9, 1, R.gul[2]); q.ellips(x, y, 4, 1, c[0]); }
function tuva(q, x, y) { q.lada(x - 5, y - 6, 11, 6, R.tra); q.rect(x - 5, y - 3, 11, 1, R.tra[2]); q.ellips(x, y - 8, 5, 3, R.gron[2]); q.ellips(x - 1, y - 9, 3, 2, R.gron[1]); for (const [a, b, c] of [[-3, -9, R.rosa], [1, -10, R.gul], [4, -8, R.rod], [-1, -7, R.gradde]]) { q.rect(x + a, y + b, 2, 2, c[1]); q.px(x + a, y + b, c[0]); } }
function gran(q, x, y) { q.rect(x - 1, y - 2, 3, 3, R.tra[3]); for (let j = 0; j < 22; j++) { const w = Math.floor((j % 6) * 0.8 + j / 4); q.rect(x - w, y - 24 + j, w * 2 + 1, 1, j % 6 === 5 ? R.gron[3] : R.gron[2]); if (w) q.rect(x - w, y - 24 + j, w, 1, j % 6 < 2 ? 0xfff8ec : R.gron[1]); } for (const [a, b, c] of [[-3, -8, R.rod], [2, -5, R.gul], [1, -14, R.bla], [-2, -16, R.gul], [4, -9, R.rosa]]) q.rect(x + a, y + b, 1, 1, c[1]); q.rect(x - 1, y - 26, 3, 2, R.gul[1]); }

function kiosk(att) {
  return motiv('st:' + att, 104, 80, 52, 26, (q) => {
    const s = STAND[att], k = s.kropp;
    q.skugga(2, 47, 40, 4, 0.3);
    // bakväggen, stolparna och hyllan innanför luckan
    q.lada(-25, 14, 51, 32, k); q.rect(-22, 16, 45, 14, INNE); q.rect(-22, 16, 45, 1, 0x221a2c); q.rect(-22, 21, 45, 1, 0x54466a);
    for (let i = 0; i < 9; i++) { const c = [R.rod, R.gul, R.mynta, R.bla, R.rosa][i % 5]; if (Math.abs(-20 + i * 5) > 6) { q.rect(-20 + i * 5, 18, 2, 3, c[1]); q.px(-20 + i * 5, 18, c[0]); } }
    q.rect(-25, 14, 3, 32, k[0]); q.rect(23, 14, 3, 32, k[2]);
    // panelen under disken: speglar med ram
    for (let i = 0; i < 3; i++) { const a = -21 + i * 15; q.rect(a, 36, 13, 8, k[2]); q.rect(a + 1, 37, 12, 7, k[1]); q.rect(a + 1, 37, 11, 1, k[0]); q.rect(a + 5, 39, 3, 3, i === 1 ? R.gul[1] : k[0]); }
    if (att === 'kakao') for (let yy = 34; yy < 46; yy += 4) q.rect(-24, yy, 49, 1, R.tra[3]);
    q.rect(-25, 45, 51, 1, k[3] || k[2]);
    VARA[att](q);
    // disken
    q.rect(-29, 29, 59, 2, R.tra[0]); q.rect(-29, 31, 59, 3, R.tra[1]); q.rect(-29, 34, 59, 1, R.tra[3]); for (let i = -22; i < 30; i += 12) q.px(i, 32, R.tra[2]);
    // taket
    if (att === 'kakao') { for (let j = 0; j < 12; j++) { const w = 22 + j; q.rect(-w, 4 + j, w * 2 + 1, 1, j < 5 ? 0xfff8ec : j % 3 === 2 ? R.tra[3] : R.tra[2]); if (j >= 5) q.rect(-w, 4 + j, 6, 1, R.tra[1]); } for (let i = -32; i < 33; i += 5) q.rect(i, 9, 3, 2 + ((i + 40) % 3), 0xfff8ec); q.rect(-33, 15, 67, 2, 0xe8ecf4); for (let i = -30; i < 33; i += 6) q.rect(i, 17, 1, 2 + ((i + 60) % 4), 0xe8fcff); }
    else { q.rect(-29, 3, 59, 2, R.tra[3]); q.rect(-29, 3, 59, 1, R.tra[1]); q.markis(-31, 5, 63, 11, s.markis[0], s.markis[1], 7); }
    PRYL[att](q);
  });
}
const topp = (att) => motiv('topp:' + att, 36, 36, 18, 28, (q) => TOPP[att](q));
const SALJARE = { glass: 1, popcorn: 4, sockervadd: 7, tombola: 10, pumpa: 13, lemonad: 16, kakao: 19, ballong: 22 };
function wc(x, y, o) {
  lagg(motiv('st:wc', 104, 76, 52, 22, (q) => {
    q.skugga(2, 47, 40, 4, 0.3);
    const S = [0x8cb0c0, 0x6a8ea4, 0x4e6e86, 0x364e68];
    q.lada(-28, 12, 57, 35, R.gradde); for (let yy = 16; yy < 46; yy += 4) q.rect(-27, yy, 55, 1, R.gradde[2]);
    q.rect(-28, 42, 57, 5, R.sten[1]); for (let k = -26; k < 28; k += 7) q.rect(k, 42, 1, 5, R.sten[2]);
    for (let j = 0; j < 16; j++) { const w = 20 + Math.round(j * 0.85); q.rect(-w, -2 + j, w * 2 + 1, 1, j % 4 === 3 ? S[3] : S[1]); for (let k = -w + ((j >> 2) % 2) * 3; k < w; k += 6) q.px(k, -2 + j, S[2]); q.rect(-w, -2 + j, 4, 1, S[0]); } q.rect(-33, 14, 67, 2, R.tra[1]); q.rect(-33, 16, 67, 1, R.tra[3]);
    q.rect(-20, -3, 41, 2, S[0]); q.rect(14, -10, 5, 9, R.sten[2]); q.rect(13, -11, 7, 2, R.sten[1]);
    for (const [a, c] of [[-20, R.bla], [6, R.rosa]]) { q.rect(a - 1, 22, 16, 25, R.tra[3]); q.lada(a, 23, 14, 24, c); q.rect(a + 2, 38, 10, 6, c[2]); q.rect(a + 2, 38, 10, 1, c[3]); q.rect(a + 3, 26, 8, 10, R.gradde[0]); q.rect(a + 2, 27, 10, 8, R.gradde[0]); q.px(a + 11, 37, R.gul[1]); q.rita(c === R.bla ? ['.cc.', '.cc.', 'cccc', 'cccc', '.cc.', '.cc.', 'c..c'].map((v) => v) : ['.cc.', '.cc.', '.cc.', 'cccc', 'cccc', '.cc.', '.cc.'], a + 5, 27, { c: c[3] }); }
    q.rect(-3, 24, 7, 8, R.tra[3]); q.rect(-2, 25, 5, 6, R.vatten[1]); q.px(-2, 25, R.vatten[0]); q.px(-1, 26, 0xfff8ec); q.rect(-4, 33, 9, 3, R.tra[1]); q.ellips(0, 32, 4, 1, R.gron[1]); q.px(-2, 31, R.rod[1]); q.px(1, 31, R.gul[1]); q.px(3, 32, R.rosa[1]);
    tuva(q, -38, 47); q.rect(35, 24, 2, 23, R.mork[2]); q.rect(33, 46, 6, 1, R.mork[2]); q.rect(33, 18, 6, 6, R.gul[1]); q.rect(33, 18, 2, 6, R.gul[0]); q.rect(32, 17, 8, 1, R.mork[2]); q.rect(34, 15, 4, 2, R.mork[2]);
  }), x + 46, y);
  void o;
}
export function ritaStand(att, x, y, o) {
  if (att === 'wc') { wc(x, y, o); return; }
  const cx = x + 46, t = o.t;
  // ballongerna bakom taket gungar i var sin takt
  if (att === 'ballong') for (let k = 0; k < 9; k++) { const c = [R.rod, R.bla, R.gul, R.lila, R.mynta, R.rosa][k % 6], a = (k - 4) * 5, h = 12 - Math.abs(k - 4) * 2 + (k % 2) * 4, bx = cx + a + Math.round(Math.sin(t * 1.5 + k) * 1.2), by = y - h + 6; r(cx + Math.round(a * 0.5), by + 5, 1, 6 + h - 8 + 3, 0x8a8278); lagg(motiv('bal' + k % 6, 12, 14, 5, 6, (q) => { q.ellips(0, 0, 4, 5, c[1]); q.ellips(-1, -1, 2, 3, c[0]); q.ellips(0, 0, 2, 3, c[1]); q.px(-2, -3, 0xfff8ec); q.px(-2, -2, 0xfff8ec); q.px(0, 6, c[2]); q.rect(3, -1, 1, 4, c[2]); }), bx, by); }
  lagg(kiosk(att), cx, y);
  // försäljaren
  const b = o.kor ? Math.floor(t * 4) % 2 : Math.floor(t * 0.8) % 2 && 0; bild(akare(SALJARE[att]), cx - 5, y + 18 - b);
  r(cx - 3, y + 26, 6, 3, 0xfff8ec); r(cx - 3, y + 26, 6, 1, 0xe4d2b0);
  if (att === 'tombola') { // lyckohjulet snurrar
    const f = Math.floor(((t * (o.kor ? 2.2 : 0.25)) % 1) * 8);
    lagg(motiv('tomb' + f, 38, 38, 18, 18, (q) => { q.ellips(0, 0, 14, 14, R.gul[2]); const C = [R.rod, R.gradde, R.bla, R.gul, R.mynta, R.gradde, R.lila, R.ora]; for (let yy = -12; yy <= 12; yy++) for (let xx = -12; xx <= 12; xx++) { const d = Math.hypot(xx, yy); if (d > 12.4) continue; const i = Math.floor(((Math.atan2(yy, xx) / 6.2832 + 1 - f / 64) % 1) * 8), c = C[i]; q.px(xx, yy, xx + yy < -6 ? c[0] : xx + yy > 9 ? c[2] : c[1]); } for (let k = 0; k < 8; k++) { const a = (k + f / 8) * Math.PI / 4; q.px(Math.cos(a) * 13, Math.sin(a) * 13, LAMPA); } q.ellips(0, 0, 3, 3, R.gul[1]); q.px(-1, -1, R.gul[0]); }), cx, y - 1);
    r(cx - 1, y - 16, 3, 4, 0xc23e3a); r(cx, y - 12, 1, 2, 0xc23e3a);
  } else if (att !== 'ballong') lagg(topp(att), cx, y + 5);
  if (att !== 'kakao') lampor(cx - 29, y + 4, 12, 5, t); else for (let k = 0; k < 11; k++) p(cx - 31 + k * 6, y + 16, (Math.floor(t * 2) + k) % 2 ? [0xff9a84, 0xfff0a0, 0xb8d8ff][k % 3] : 0xe8ecf4);
  // liv: popcorn som poppar, ånga ur koppen, glöd i pumpan
  if (att === 'popcorn') for (let k = 0; k < 3; k++) { const a = (t * 1.4 + k / 3) % 1; p(cx - 14 + k * 4, y + 24 - Math.round(Math.sin(a * Math.PI) * 4), 0xfffdf4); p(cx - 5 + k * 5 + Math.round((a - 0.5) * 6), y - 12 - Math.round(Math.sin(a * Math.PI) * 7), 0xfff1c8); }
  if (att === 'kakao') for (let k = 0; k < 3; k++) { const a = (t * 0.6 + k / 3) % 1; if (a < 0.85) r(cx - 5 + k * 4 + Math.round(Math.sin(t * 3 + k)), y - 9 - Math.round(a * 10), a < 0.5 ? 2 : 1, 2, 0xfff8ec); }
}
