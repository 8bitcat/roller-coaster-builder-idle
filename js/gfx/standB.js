// Fler stånd och tivolispel i den fria parken (Drömgården-stilen, se GRAFIK.md). Syskon till stand.js.
// Varje motiv har egen form: vagn på hjul, pommeslåda, glasyrtak, tegelugn, bod med nalle, tält, automat, ballongtavla,
// skjutbana och vattenrace. Grundbilden ritas en gång per läge (hel/trasig, nivå 1/5/10) och sparas. Det som rör sig
// läggs på i liv(), som också ritas om ovanpå mörkret på natten.
import { R, A, bildAv, lagg, ruta, lada, markskugga, punkt } from './hjalp.js';

const INNE = 0x5c3a30, INNE2 = 0x48282a, OGA = 0x3a2420;
const KAFFE = [0xb88660, 0x8a5a3c, 0x66402c, 0x452a20];
const SKOG = [0x86c4a0, 0x4f9474, 0x38705a, 0x264c40];
const NATTBLA = [0x6c88c8, 0x46609c, 0x324678, 0x232f58];
const DEG = [0xf8d8a0, 0xe8b878, 0xc98e52, 0x9a6438];
const POTATIS = [0xfff0a0, 0xf8d860, 0xe0a838, 0xb07828];
const NALLE = [[0xe8b878, 0xc98e52, 0xa46a3a], [0xffd0e0, 0xf6a0c0, 0xd8709a], [0xfff4dc, 0xe0c890, 0xc8a468], [0xc8f0d8, 0x8ad8b0, 0x58b088]];
const VIT = [R.vitt[0], R.vitt[0], R.vitt[1], R.vitt[2]];
const CHOK = [KAFFE[1], KAFFE[2], KAFFE[3]];
const LAN = [R.rod, R.gul, R.mynta, R.lila, R.ora];               // vattenracets fem banor
const hash = (...a) => A().hash(...a);

// ---------- hjälpare ----------
function pa(g, x, y, c, al, w = 1, h = 1) { const a0 = g.globalAlpha; g.globalAlpha = a0 * Math.max(0, al); punkt(g, x, y, c, w, h); g.globalAlpha = a0; }
function lampa(P, x, y, lp) { P.px(x, y, R.lampaAv[0]); lp.push([x, y, lp.length]); }
// en liggande rad av något runt (cylinder): ljus till vänster, skugga till höger
function rund(P, x, y, w, r) { for (let i = 0; i < w; i++) { const u = (i + 0.5) / w; P.px(x + i, y, u < 0.22 ? r[0] : u < 0.7 ? r[1] : u < 0.9 ? r[2] : r[3] === undefined ? r[2] : r[3]); } }
// ett klot: ljuset uppifrån vänster
function klot(P, cx, cy, rx, ry, r) {
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    if ((x * x) / (rx * rx + 0.5) + (y * y) / (ry * ry + 0.5) > 1) continue;
    const v = -0.62 * x / rx - 0.72 * y / ry;
    P.px(cx + x, cy + y, v > 0.42 ? r[0] : v > -0.38 ? r[1] : v > -0.8 || r[3] === undefined ? r[2] : r[3]);
  }
}
// en sak med egen kontur som läggs ovanpå det som redan är ritat (sned > 0 = trasig: lutar åt höger)
function sak(P, x, y, w, h, f, sned = 0) {
  const S = A().Pix(w, h); f(S); S.kontur();
  // lutningen läses baklänges (varje punkt på taket hämtar sin punkt i saken), så att det inte blir hål
  const cx = w / 2 - 0.5, co = Math.cos(sned), si = Math.sin(sned), m = sned ? 3 : 0;
  for (let j = -m; j < h + m; j++) for (let i = -m; i < w + m; i++) {
    const dx = i - cx, dy = j - (h - 1), c = S.get(Math.round(cx + dx * co + dy * si), Math.round(h - 1 - dx * si + dy * co));
    if (c >= 0) P.px(x + i, y + j, c);
  }
}
function rader(P, x, y, rad, pal) { rad.forEach((s, j) => { for (let i = 0; i < s.length; i++) { const c = pal[s[i]]; if (c !== undefined) P.px(x + i, y + j, c); } }); }
// ett buktigt tak med ränder som följer formen. hw(j) = halva bredden på rad j
function kupol(P, cx, y, n, hw, rand, farger) {
  for (let j = 0; j < n; j++) {
    const b = hw(j);
    for (let x = Math.ceil(cx - b); x <= Math.floor(cx + b); x++) {
      const u = (x - cx) / (b + 0.5), k = Math.min(rand - 1, Math.floor((u + 1) / 2 * rand)), r = farger[k % farger.length];
      let s = j < 1 ? 0 : j < n * 0.62 ? 1 : 2;
      if (j < n * 0.45 && u < -0.35 && u > -0.75) s = 0;
      if (u > 0.82) s = Math.min(3, s + 1);
      P.px(x, y + j, r[s] === undefined ? r[2] : r[s]);
    }
  }
}
// kappan: rundade flikar under takkanten med en lampa mellan varje
function flikar(P, x0, y, n, farger, lp) {
  for (let k = 0; k < n; k++) { const r = farger[k % farger.length], x = x0 + k * 4; P.rect(x, y, 4, 1, r[2]); P.rect(x + 1, y + 1, 3, 1, r[2]); P.px(x + 2, y + 2, r[2]); }
  for (let k = 0; k <= n; k++) lampa(P, x0 + k * 4, y + 1, lp);
}
const kant = (gu) => (gu ? R.gul : R.tra);                       // från nivå 10 är diskens kant av guld
function skiva(P, x, y, w, K) { P.rect(x, y, w, 1, K[0]); P.rect(x, y + 1, w, 1, K[2]); P.px(x, y, R.papper[0]); P.px(x + w - 1, y + 1, K[3]); }
function lucka(P, x, y, w, h) { P.rect(x, y, w, h, INNE); P.rect(x, y, w, 2, INNE2); }
function stolpar(P, x, y, w, h, r) { P.rect(x, y, 2, h, r[1]); P.rect(x, y, 1, h, r[0]); P.rect(x + w - 2, y, 2, h, r[2]); P.rect(x + w - 1, y, 1, h, r[3]); }
// trasig: jalusin har släppt i ena hörnet och hänger på sned, med en lapp på
function jalusi(P, x, y, w, h, r = R.metall, lut = 0.16) {
  P.rect(x, y, w, h, INNE2);
  for (let i = 0; i < w; i++) {
    const n = Math.round(h - 4 + i * lut);
    for (let j = 0; j < Math.min(h, n); j++) { P.px(x + i, y + j, (j - Math.round(i * lut) + 60) % 4 === 3 ? r[2] : r[1]); }
    P.px(x + i, y + Math.max(0, Math.round(i * lut) - 1), r[0]); if (n < h) { P.px(x + i, y + n - 1, r[0]); P.px(x + i, y + n, r[3]); }
  }
  const lx = x + (w >> 1) - 2, ly = y + (h >> 1) - 2;
  P.rect(lx, ly, 5, 4, R.papper[0]); P.px(lx + 4, ly + 3, R.papper[2]); P.px(lx + 1, ly + 1, R.rod[1]); P.px(lx + 3, ly + 1, R.rod[1]); P.px(lx + 2, ly + 2, R.rod[1]);
}
function nalle(P, x, y, r) {
  P.px(x, y, r[1]); P.px(x + 4, y, r[2]);
  P.rect(x, y + 1, 5, 2, r[1]); P.rect(x, y + 1, 2, 1, r[0]); P.px(x + 1, y + 2, OGA); P.px(x + 3, y + 2, OGA); P.px(x + 2, y + 2, r[0]);
  P.rect(x, y + 3, 5, 2, r[1]); P.rect(x + 2, y + 3, 1, 2, r[0]); P.rect(x + 4, y + 3, 1, 2, r[2]);
  P.rect(x, y + 5, 2, 1, r[2]); P.rect(x + 3, y + 5, 2, 1, r[2]);
}
// ånga och rök: små puffar som stiger och tunnas ut
function anga(g, x, y, t, n, h, fart = 0.5, c = R.vitt[0], al = 0.85) {
  for (let i = 0; i < n; i++) {
    const p = (t * fart + i / n) % 1, dx = Math.round(Math.sin(p * 5 + i * 2.3) * 1.6);
    pa(g, x + dx, y - Math.round(p * h), c, al * (1 - p * p), p < 0.25 ? 1 : 2, p < 0.5 ? 2 : 1);
  }
}
// en liten måltavla: röd ring, vit ring och röd mitt
function prick(P, cx, cy) {
  for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
    const d = Math.sqrt(x * x + y * y); if (d > 3.3) continue;
    P.px(cx + x, cy + y, d > 2.3 ? (x + y < -2 ? R.rod[0] : x + y > 2 ? R.rod[2] : R.rod[1]) : d > 1.5 ? R.vitt[0] : x + y > 1 ? R.rod[2] : R.rod[1]);
  }
}
const STJARNA = ['..l..', 'lgggd', '.ggd.', '.g.d.'], STJ = { l: R.gul[0], g: R.gul[1], d: R.gul[2] };

// ---------- de stora sakerna på taken (används också i menyikonerna) ----------
const TIGER = ['.ooo.....', 'oppoo....', 'oppoo.ook', '.oooooook', '.okkoooko', '.ooookooo', 'kkowwwooo', '.oowEEwoo', 'kkowEEwoo', '.oowwwwoo', '.owwwwwrr', '.owwkwwwr', '..owwwwwk', '..okwwkkw', '...owwwRR', '....oowww'];
const STOR = {
  kopp(P) {                                                       // 21 × 15
    P.ellips(9, 12, 8, 1, R.vitt[1]); P.rect(3, 12, 8, 1, R.vitt[0]); P.rect(5, 13, 9, 1, R.vitt[2]);
    P.rect(15, 4, 3, 1, R.vitt[0]); P.rect(17, 5, 2, 3, R.vitt[1]); P.rect(15, 8, 3, 1, R.vitt[2]); P.px(14, 9, R.vitt[2]);
    [0, 0, 0, 0, 1, 1, 2, 3].forEach((s, j) => rund(P, 3 + s, 4 + j, 13 - s * 2, VIT));
    P.ellips(9, 3, 6, 2, R.vitt[0]); P.ellips(9, 3, 5, 1, KAFFE[2]); P.rect(5, 3, 6, 1, KAFFE[1]); P.rect(7, 2, 3, 1, KAFFE[0]); P.px(11, 3, KAFFE[0]);
    P.rect(3, 6, 13, 2, R.ora[1]); P.rect(3, 6, 3, 2, R.ora[0]); P.rect(13, 6, 3, 2, R.ora[2]);
    P.px(5, 7, KAFFE[2]); P.px(9, 7, KAFFE[2]); P.px(13, 7, KAFFE[2]); P.px(7, 6, KAFFE[2]); P.px(11, 6, KAFFE[2]);
  },
  pommes(P) {                                                     // 19 × 20
    [[2, 5], [4, 2], [6, 4], [8, 1], [10, 3], [12, 1], [14, 4], [15, 6]].forEach(([x, y], i) => {
      P.rect(x, y, 2, 13 - y, POTATIS[1]); P.rect(x, y, 1, 13 - y, POTATIS[0]); P.rect(x + 1, y + 1, 1, 12 - y, POTATIS[i % 2 ? 2 : 1]); P.px(x + 1, y, POTATIS[0]); P.rect(x + 1, 9, 1, 3, POTATIS[2]);
    });
    for (let j = 0; j < 11; j++) {
      const s = Math.round(j * 0.28);
      for (let x = 1 + s; x <= 17 - s; x++) {
        if (j < 3 && Math.abs(x - 9) < 7 - j * 2.2) continue;      // lådans urringade framkant
        const u = (x - 9) / (9 - s), k = Math.abs(u) < 0.16 || Math.abs(Math.abs(u) - 0.62) < 0.13;
        P.px(x, 8 + j, k ? (u > 0.5 ? R.vitt[1] : R.vitt[0]) : u < -0.78 ? R.rod[0] : u > 0.7 ? R.rod[2] : R.rod[1]);
      }
    }
    P.rect(4, 18, 11, 1, R.rod[2]);
  },
  munk(P, rad = 10.6) {                                          // 2 · m + 3 i fyrkant
    const m = Math.floor(rad), c = m + 1, hal = rad * 0.3;
    for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) {
      const d = Math.sqrt(x * x + y * y); if (d > rad || d < hal) continue;
      const a = Math.atan2(y, x), v = (-0.62 * x - 0.72 * y) / rad, gl = d < rad * 0.84 + Math.sin(a * 7 + 1) * rad * 0.07 && d > hal + 0.7;
      const mitt = Math.abs(d / rad - 0.62) < 0.13;
      if (gl) P.px(c + x, c + y, v > 0.4 && mitt ? R.rosa[0] : v < -0.42 && !mitt ? R.rosa[2] : R.rosa[1]);
      else P.px(c + x, c + y, d < rad * 0.5 ? (v > 0.1 ? DEG[3] : DEG[1]) : v > 0.35 ? DEG[0] : v > -0.4 ? DEG[1] : DEG[2]);
    }
    const S = [R.gul[1], R.vitt[0], R.mynta[2], R.bla[1], R.rod[2]], stor = rad > 9;
    for (let k = 0; k < (stor ? 13 : 9); k++) {
      const a = k * 2.4 + 0.5, d = rad * (k % 2 ? 0.52 : 0.72), x = c + Math.round(Math.cos(a) * d), y = c + Math.round(Math.sin(a) * d);
      P.px(x, y, S[k % 5]); if (stor) P.px(x + (k % 3 === 0 ? 0 : 1), y + (k % 3 === 0 ? 1 : 0), S[k % 5]);
    }
  },
  slice(P) {                                                      // 17 × 18
    for (let j = 0; j < 12; j++) {
      const b = 6.4 - j * 0.56;
      for (let x = Math.ceil(8 - b); x <= Math.floor(8 + b); x++) P.px(x, 4 + j, x <= 8 - b + 1 ? R.gul[0] : x >= 8 + b - 1.2 ? R.gul[2] : R.gul[1]);
    }
    P.px(6, 14, R.gul[1]); P.px(6, 15, R.gul[2]);
    P.rect(1, 2, 15, 3, DEG[2]); P.rect(2, 1, 13, 2, DEG[1]); P.rect(3, 1, 7, 1, DEG[0]); P.px(1, 2, DEG[1]); P.rect(3, 4, 11, 1, R.rod[2]); P.px(6, 2, DEG[2]); P.px(11, 2, DEG[2]); P.px(15, 3, DEG[3]);
    for (const [x, y] of [[4, 6], [9, 6], [7, 10]]) { P.rect(x, y, 3, 3, R.rod[2]); P.rect(x, y, 2, 2, R.rod[1]); P.px(x, y, R.rod[0]); }
    P.px(8, 9, R.gras[3]); P.px(12, 5, R.gras[3]); P.px(11, 9, R.gras[2]); P.px(4, 5, R.gras[2]); P.px(8, 14, R.gras[3]);
  },
  nalle(P) {                                                      // 19 × 19
    const r = [0xf0c890, 0xd09a5c, 0xa87040, 0x7c4a2a];
    klot(P, 3, 12, 2, 2, r); klot(P, 15, 12, 2, 2, r);
    klot(P, 9, 13, 5, 4, r); P.ellips(9, 13, 2, 2, R.papper[1]); P.rect(8, 11, 2, 1, R.papper[0]);
    klot(P, 4, 16, 2, 1, r); klot(P, 14, 16, 2, 1, r); P.px(4, 16, R.papper[1]); P.px(14, 16, R.papper[1]);
    klot(P, 3, 3, 2, 2, r); klot(P, 15, 3, 2, 2, r); P.rect(2, 3, 2, 1, R.rosa[1]); P.rect(15, 3, 2, 1, R.rosa[2]);
    klot(P, 9, 6, 6, 4, r); P.rect(5, 10, 9, 1, r[3]);
    P.rect(7, 7, 5, 3, R.papper[0]); P.px(11, 9, R.papper[2]); P.rect(8, 7, 3, 1, OGA); P.px(9, 8, OGA);
    P.rect(5, 5, 2, 2, OGA); P.rect(12, 5, 2, 2, OGA); P.px(5, 5, R.vitt[0]); P.px(12, 5, R.vitt[0]);
    P.rect(6, 1, 7, 2, R.rod[1]); P.rect(6, 1, 3, 1, R.rod[0]); P.rect(5, 3, 9, 1, R.rod[2]); P.rect(11, 3, 5, 1, R.rod[2]); P.px(12, 2, R.rod[2]); P.px(9, 1, R.gul[1]);
    P.rect(6, 10, 7, 1, R.bla[1]); P.px(9, 11, R.bla[2]); P.px(8, 11, R.bla[1]);
  },
  tiger(P) {                                                      // 19 × 18
    const pal = { o: R.ora[1], p: R.rosa[1], k: 0x5a3028, w: R.vitt[0], E: OGA, r: R.rosa[2], R: R.rod[1] };
    TIGER.forEach((s, j) => { for (let i = 0; i < 9; i++) for (const m of [0, 1]) {
      let c = pal[s[i]]; if (c === undefined) continue;
      if (s[i] === 'o') c = !m && (i < 3 || j < 3) ? R.ora[0] : m && i < 4 ? R.ora[2] : c;
      if (s[i] === 'w' && ((m && i < 4) || j > 13)) c = R.vitt[1];
      P.px(m ? 17 - i : 1 + i, 1 + j, c);
    } });
    P.px(5, 8, R.vitt[0]); P.px(12, 8, R.vitt[0]);
  },
  tavla(P) {                                                      // 18 × 18
    for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) {
      const d = Math.sqrt(x * x + y * y); if (d > 7.5) continue;
      const r = d > 6 ? NATTBLA : d > 4.2 ? VIT : d > 2.5 ? R.rod : d > 1 ? VIT : R.gul;
      P.px(8 + x, 9 + y, x + y < -3 ? r[0] : x + y > 5 ? r[2] : r[1]);
    }
  },
  pil(P) {                                                        // 14 × 12: spetsen nere till vänster
    P.linje(1, 10, 3, 8, R.metall[0]); P.linje(4, 7, 6, 5, R.gul[1]); P.linje(4, 8, 7, 5, R.gul[3]);
    P.linje(7, 4, 9, 2, R.tra[1]);
    P.rect(8, 1, 4, 2, R.rod[1]); P.rect(10, 3, 3, 3, R.rod[2]); P.rect(9, 2, 3, 3, R.rod[1]); P.px(8, 1, R.rod[0]); P.px(9, 1, R.rod[0]); P.linje(8, 4, 11, 1, R.vitt[0]);
  },
  anka(P) {                                                       // 22 × 17
    const r = [0xfff6b8, 0xf8d850, 0xdca434, 0xa87020];
    P.rect(1, 7, 3, 2, r[1]); P.px(1, 6, r[0]); P.rect(2, 9, 3, 2, r[1]);
    klot(P, 9, 11, 7, 4, r); klot(P, 14, 5, 4, 4, r); P.rect(12, 8, 4, 2, r[1]);
    P.rect(18, 5, 3, 1, R.ora[0]); P.rect(18, 6, 3, 1, R.ora[1]); P.rect(17, 7, 3, 1, R.ora[2]);
    P.rect(15, 3, 2, 2, OGA); P.px(15, 3, R.vitt[0]); P.px(16, 7, R.ora[0]);
    prick(P, 8, 11);
  },
  pistol(P) {                                                     // 25 × 15
    klot(P, 9, 3, 5, 2, R.vatten); P.rect(6, 2, 3, 1, R.vitt[0]); P.rect(7, 5, 4, 1, R.ora[3]);
    P.rect(3, 6, 16, 4, R.ora[1]); P.rect(3, 6, 16, 1, R.ora[0]); P.rect(3, 9, 16, 1, R.ora[2]); P.px(2, 7, R.ora[1]); P.px(2, 8, R.ora[2]);
    P.rect(19, 6, 2, 4, R.gul[1]); P.rect(19, 6, 2, 1, R.gul[0]); P.rect(19, 9, 2, 1, R.gul[2]); P.rect(21, 7, 2, 2, R.gul[2]); P.px(21, 7, R.gul[1]);
    for (let j = 0; j < 4; j++) { P.rect(4 - (j >> 1), 10 + j, 4, 1, R.ora[2]); P.px(4 - (j >> 1), 10 + j, R.ora[1]); }
    P.rect(9, 10, 1, 3, R.gul[2]); P.rect(9, 12, 3, 1, R.ora[2]); P.rect(12, 10, 1, 2, R.ora[2]);
    P.rect(12, 7, 5, 1, R.gul[1]); P.rect(13, 8, 3, 1, R.gul[2]);
  },
};

// ---------- rörliga småbilder ----------
function snurra(f, i) {                                           // vindsnurra med fyra blad, 8 bildrutor per halvt varv
  return bildAv('standB:snurra' + i + ':' + f, 13, 13, (P) => {
    const C = i ? [R.bla, R.gul] : [R.rod, R.vitt];
    for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) {
      const d = Math.sqrt(x * x + y * y); if (d > 5.4) continue;
      const v = (((Math.atan2(y, x) - f * Math.PI / 8) / (Math.PI / 2)) % 4 + 4) % 4, a = v % 1;
      if (a > 0.7 && d > 1.5) continue;
      const r = C[Math.floor(v) % 2]; P.px(6 + x, 6 + y, a < 0.28 ? r[0] : a < 0.52 ? r[1] : r[2]);
    }
    P.px(6, 6, R.gul[2]); P.px(5, 6, R.gul[1]); P.px(6, 5, R.gul[1]);
  });
}
const litenAnka = () => bildAv('standB:anka', 9, 8, (P) => {
  P.rect(5, 1, 2, 3, R.gul[1]); P.px(5, 1, R.gul[0]); P.px(6, 2, OGA); P.px(7, 2, R.ora[1]);
  P.rect(1, 4, 6, 2, R.gul[1]); P.rect(1, 4, 3, 1, R.gul[0]); P.px(1, 3, R.gul[1]); P.rect(2, 6, 4, 1, R.gul[2]); P.px(6, 5, R.gul[2]); P.rect(3, 5, 2, 1, R.gul[2]);
});
const litenTavla = () => bildAv('standB:tavla', 9, 9, (P) => prick(P, 4, 4));
const raceAnka = () => bildAv('standB:race', 9, 8, (P) => {
  P.rect(4, 1, 3, 3, R.gul[1]); P.rect(4, 1, 2, 1, R.gul[0]); P.px(5, 2, OGA); P.rect(7, 2, 1, 1, R.ora[1]);
  P.rect(1, 4, 6, 2, R.gul[1]); P.rect(1, 4, 3, 1, R.gul[0]); P.px(1, 3, R.gul[1]); P.rect(3, 5, 2, 1, R.gul[2]); P.rect(2, 6, 4, 1, R.gul[2]); P.px(6, 5, R.gul[2]);
});
const gevar = () => bildAv('standB:gevar', 9, 13, (P) => {
  P.rect(4, 1, 2, 2, R.ora[1]); P.px(4, 1, R.ora[0]); P.rect(4, 3, 2, 4, R.gul[1]); P.rect(5, 3, 1, 4, R.gul[2]);
  P.rect(3, 7, 3, 2, R.rod[1]); P.px(3, 7, R.rod[0]); P.rect(2, 9, 3, 3, R.tra[1]); P.px(2, 9, R.tra[0]); P.rect(4, 10, 1, 2, R.tra[3]);
});
function litenMunk(P, x, y, r) { P.rect(x + 1, y, 3, 1, r[0]); P.rect(x, y + 1, 5, 1, r[1]); P.px(x + 2, y + 1, INNE2); P.rect(x, y + 2, 5, 1, DEG[1]); P.rect(x + 1, y + 3, 3, 1, DEG[2]); P.px(x + 4, y + 1, r[2]); }
function ballong(g, x, y, r) { punkt(g, x + 1, y, r[1], 2, 1); punkt(g, x, y + 1, r[1], 4, 3); punkt(g, x + 1, y + 4, r[2], 2, 1); punkt(g, x + 3, y + 2, r[2], 1, 2); punkt(g, x + 1, y + 1, r[0]); punkt(g, x, y + 1, r[0], 1, 2); }
const BALLONGER = [R.rod, R.gul, R.mynta, R.bla, R.rosa, R.ora];
const ballongFarg = (i) => BALLONGER[(i * 2 + Math.floor(i / 3)) % 6];

// ---------- motiven. x räknas i bilden (4 punkter marginal), y från motivets topp ----------
// bygg(P, s): s = { tr, n5, gu, K, lp, lys, sken }. liv(g, bx, by, t, L). topp = var skyltens ljuspöl sitter.
// upp = luft ovanför motivet för ånga och rök. ikon = [sak, x, y, markisfärg, markisfärg 2, frontens färg, storlek]
const DEF = {
  // ---------------------------------------------------------------- kaffevagnen
  kaffe: {
    fot: [2, 1], hojd: 37, upp: 4, glod: 0xffc888, ikon: ['kopp', 2, 1, KAFFE, VIT, SKOG], topp: [16, -26], fl: [[34, 11]],
    bygg(P, s) {
      const { tr, K, lp } = s;
      lucka(P, 5, 24, 30, 12);
      if (tr) jalusi(P, 7, 24, 26, 12); else {
        // espressomaskinen
        P.rect(8, 26, 14, 9, R.metall[1]); P.rect(8, 26, 14, 1, R.metall[0]); P.rect(8, 27, 1, 8, R.metall[0]); P.rect(21, 27, 1, 8, R.metall[2]);
        P.rect(9, 24, 12, 2, R.ora[2]); P.rect(9, 24, 6, 1, R.ora[0]);
        P.rect(9, 30, 12, 4, INNE2); P.rect(9, 34, 12, 1, R.metall[2]);
        for (const x of [11, 17]) { P.rect(x, 29, 3, 1, R.metall[3]); P.px(x + 1, 30, R.metall[2]); P.rect(x, 32, 3, 2, R.vitt[0]); P.px(x + 2, 33, R.vitt[2]); }
        P.px(10, 28, R.rod[1]); P.px(12, 28, R.gras[1]); P.rect(15, 27, 2, 2, R.vitt[0]); P.px(16, 27, R.rod[2]);
        // hyllan med muggar, och en croissant under glaskupa
        P.rect(24, 28, 9, 1, R.tra[1]);
        for (const [x, c] of [[24, R.vitt], [27, SKOG], [30, R.vitt]]) { P.rect(x, 25, 2, 3, c[1]); P.px(x, 25, c[0]); P.px(x + 1, 27, c[2]); }
        P.rect(24, 31, 8, 4, R.vatten[0]); P.rect(25, 30, 6, 1, R.vatten[0]); P.px(25, 31, R.vitt[0]); P.px(24, 32, R.vitt[0]);
        P.rect(25, 33, 6, 1, DEG[2]); P.rect(26, 32, 4, 1, DEG[1]); P.px(27, 32, DEG[0]); P.rect(24, 34, 8, 1, R.tra[2]);
      }
      stolpar(P, 5, 24, 30, 12, SKOG);
      // vagnskorgen med drag och hjul
      P.linje(4, 45, 2, 47, R.tra[2]); P.rect(1, 47, 2, 1, R.tra[1]);
      P.rect(5, 38, 30, 9, SKOG[1]); P.rect(5, 38, 30, 1, SKOG[3]); P.rect(5, 39, 1, 7, SKOG[0]); P.rect(33, 39, 2, 7, SKOG[2]); P.rect(5, 45, 30, 1, SKOG[2]); P.rect(5, 46, 30, 1, SKOG[3]);
      P.rect(7, 40, 26, 1, K[1]); P.rect(16, 39, 8, 6, SKOG[2]);
      P.ellips(19, 41, 3, 2, KAFFE[0]); P.linje(17, 42, 21, 40, KAFFE[2]); P.px(17, 40, R.papper[1]); P.px(21, 43, KAFFE[1]);
      skiva(P, 4, 36, 32, K);
      for (const cx of [9, 30]) sak(P, cx - 6, 41, 13, 13, (S) => {
        S.ellips(6, 6, 5, 5, KAFFE[2]); S.ellips(6, 6, 3, 3, SKOG[3]);
        for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const d = Math.sqrt(x * x + y * y); if (d > 3.6 && d < 5.4 && x + y < -2) S.px(6 + x, 6 + y, R.tra[1]); }
        S.rect(6, 3, 1, 7, R.tra[0]); S.rect(3, 6, 7, 1, R.tra[1]); S.rect(5, 5, 3, 3, K[1]); S.px(5, 5, R.papper[0]); S.px(7, 7, K[3]);
      });
      // tunntaket
      const f = [KAFFE, VIT];
      kupol(P, 19.5, 14, 8, (j) => 16.5 - [6, 3, 1.5, 1, 0, 0, 0, 0][j], 9, f);
      P.rect(3, 21, 34, 1, s.gu ? R.gul[1] : KAFFE[3]);
      for (let k = 0; k < 9; k++) { const x = 3 + Math.round(k * 34 / 9), r = f[k % 2]; P.rect(x, 22, 4, 1, r[2]); P.rect(x + 1, 23, 2, 1, r[2]); }
      for (let k = 0; k <= 8; k++) lampa(P, 4 + 4 * k, 23, lp);
      sak(P, 11, 1, 21, 15, STOR.kopp, tr ? 0.2 : 0);
      s.lys.push([5, 24, 30, 14], [10, 0, 23, 15]); s.sken.push([3, 14, 34, 9]);
    },
    liv(g, bx, by, t, L) {
      anga(g, bx + 17, by + 1, t, 4, 5, 0.5); anga(g, bx + 22, by + 1, t + 0.7, 4, 5, 0.5);
      if (L.kor) { const d = Math.floor(t * 8) % 2; punkt(g, bx + 12, by + 30 + d, KAFFE[1]); punkt(g, bx + 12, by + 31, KAFFE[0]); anga(g, bx + 20, by + 31, t, 3, 6, 1.1, R.vitt[0], 0.7); }
    },
  },
  // ---------------------------------------------------------------- pommeslådan
  pommes: {
    fot: [2, 1], hojd: 37, glod: 0xffd060, ikon: ['pommes', 3, -1, R.rod, R.gul, R.rod], topp: [16, -26], fl: [[34, 9], [5, 9]],
    bygg(P, s) {
      const { tr, K, lp } = s;
      lucka(P, 5, 25, 30, 12);
      if (tr) jalusi(P, 7, 25, 26, 12); else {
        // fritösen med två korgar
        P.rect(8, 30, 15, 7, R.metall[1]); P.rect(8, 30, 15, 1, R.metall[0]); P.rect(22, 31, 1, 6, R.metall[2]); P.rect(9, 31, 13, 2, POTATIS[2]); P.rect(9, 31, 13, 1, POTATIS[3]);
        for (const x of [9, 16]) { P.rect(x, 29, 5, 3, R.metall[2]); for (let i = 0; i < 5; i++) P.rect(x + i, 27 + (i * 3) % 2, 1, 2, POTATIS[i % 2]); P.px(x + 1, 30, R.metall[0]); P.px(x + 3, 30, R.metall[0]); P.linje(x + 5, 29, x + 6, 27, R.metall[1]); }
        P.px(10, 35, R.rod[1]); P.px(13, 35, R.gras[1]); P.px(16, 35, R.gul[1]);
        // ketchup, senap och en färdig bägare
        for (const [x, c] of [[25, R.rod], [28, R.gul]]) { P.rect(x, 32, 2, 5, c[1]); P.rect(x, 32, 1, 3, c[0]); P.px(x + 1, 36, c[2]); P.px(x, 31, R.vitt[0]); }
        P.rect(30, 34, 3, 3, R.rod[1]); P.rect(31, 34, 1, 3, R.vitt[0]); P.rect(30, 32, 1, 2, POTATIS[0]); P.rect(31, 31, 1, 3, POTATIS[1]); P.rect(32, 32, 1, 2, POTATIS[2]);
        for (const x of [25, 29]) { P.rect(x, 27, 3, 2, R.papper[1]); P.rect(x, 27, 3, 1, R.papper[0]); } P.rect(24, 29, 9, 1, R.tra[1]);
      }
      stolpar(P, 5, 25, 30, 12, R.gul);
      // fronten är en stor pommeslåda som smalnar av nertill
      for (let j = 0; j < 14; j++) {
        const h = 15.5 - Math.floor(j / 4);
        for (let x = Math.ceil(19.5 - h); x <= 19.5 + h; x++) {
          const u = (x - 19.5) / (h + 0.5), k = Math.floor((u + 1) / 2 * 7) % 2, r = k ? R.gul : R.rod;
          P.px(x, 39 + j, j === 0 || j === 13 ? r[3] : j === 12 || u > 0.86 ? r[2] : u < -0.9 || (j === 1 && !k) ? r[0] : r[1]);
        }
      }
      sak(P, 14, 41, 12, 10, (S) => { S.ellips(5, 4, 4, 3, R.vitt[0]); S.rect(3, 7, 5, 1, R.vitt[2]); S.rect(3, 5, 5, 2, R.rod[1]); S.rect(3, 6, 5, 1, R.rod[2]); for (let i = 0; i < 5; i++) S.rect(3 + i, 2 + (i % 2), 1, 3 - (i % 2), POTATIS[i % 2 ? 2 : 1]); });
      skiva(P, 4, 37, 32, K);
      // skylttaket: en gul list, ett rött band med gult sicksack och lampor
      P.rect(6, 15, 28, 2, R.gul[1]); P.rect(6, 15, 28, 1, R.gul[0]); P.rect(32, 16, 2, 1, R.gul[2]);
      P.rect(3, 17, 34, 7, R.rod[1]); P.rect(3, 17, 34, 1, R.rod[0]); P.rect(3, 18, 1, 5, R.rod[0]); P.rect(35, 18, 2, 6, R.rod[2]); P.rect(3, 23, 34, 1, s.gu ? R.gul[1] : R.rod[3]);
      for (let x = 4; x < 36; x++) { const z = Math.abs(((x - 4) % 8) - 4); P.px(x, 19 + (z >> 1), R.gul[1]); P.px(x, 20 + (z >> 1), R.gul[2]); }
      flikar(P, 4, 24, 8, [R.gul, VIT], lp);
      for (const x of [6, 9, 30, 33]) lampa(P, x, 16, lp);
      sak(P, 10, 0, 19, 20, STOR.pommes, tr ? 0.16 : 0);
      s.lys.push([5, 25, 30, 14], [9, 0, 24, 20]); s.sken.push([3, 15, 34, 12]);
    },
    liv(g, bx, by, t, L) {
      const s = Math.floor(t * (L.kor ? 9 : 4));
      for (let i = 0; i < 3; i++) punkt(g, bx + 9 + (s * 5 + i * 5) % 13, by + 31 + (s + i) % 2, POTATIS[0]);
      if (L.kor) anga(g, bx + 15, by + 29, t, 3, 4, 0.8, R.vitt[0], 0.65);
      const b = Math.floor(t * 2) % 6; if (b < 3) punkt(g, bx + 14 + b * 4, by + [6, 3, 5][b], R.vitt[0]);
    },
  },
  // ---------------------------------------------------------------- munkkiosken
  munkar: {
    fot: [2, 1], hojd: 37, glod: 0xffa8d0, ikon: ['munk', 3, 0, R.rosa, VIT, KAFFE, 8.6], topp: [16, -24], fl: [[34, 13]],
    bygg(P, s) {
      const { tr, K, lp } = s;
      lucka(P, 5, 25, 30, 13);
      if (tr) jalusi(P, 7, 26, 26, 12, R.rosa); else {
        P.rect(7, 32, 26, 1, R.tra[1]);
        [R.rosa, CHOK, R.vitt, R.mynta].forEach((c, i) => litenMunk(P, 8 + i * 6 + (i > 1 ? 1 : 0), 28, c));
        for (const [x, c] of [[8, R.rosa], [15, R.mynta]]) { P.rect(x, 34, 6, 4, c[1]); P.rect(x, 34, 6, 1, c[0]); P.rect(x + 5, 35, 1, 3, c[2]); P.rect(x + 2, 34, 2, 1, R.vitt[0]); }
        P.rect(24, 33, 1, 5, R.metall[2]); P.rect(22, 37, 5, 1, R.metall[1]); for (let i = 0; i < 2; i++) { P.rect(23, 33 + i * 2, 3, 1, DEG[1]); P.px(23, 33 + i * 2, DEG[0]); }
        P.rect(29, 35, 3, 3, R.vitt[0]); P.rect(29, 35, 3, 1, KAFFE[2]); P.px(31, 37, R.vitt[2]);
      }
      stolpar(P, 5, 25, 30, 13, R.rosa);
      // fronten: en glasmonter med munkar i chokladbrun ram
      lada(P, 5, 40, 30, 13, KAFFE); P.rect(5, 40, 30, 1, KAFFE[3]); P.rect(5, 52, 30, 1, KAFFE[3]);
      P.rect(7, 42, 26, 8, 0xe8d4c8); P.rect(7, 42, 26, 1, KAFFE[3]); P.rect(7, 42, 1, 8, KAFFE[3]); P.rect(8, 48, 25, 1, R.vitt[0]); P.rect(8, 49, 25, 1, R.vitt[2]);
      if (!tr) [R.mynta, R.rosa, CHOK, R.gul].forEach((c, i) => litenMunk(P, 9 + i * 6, 44, c));
      P.linje(29, 46, 32, 43, R.vitt[0]); P.linje(26, 43, 25, 44, R.vitt[0]);
      skiva(P, 4, 38, 32, s.gu ? K : R.rosa);
      // taket är glasyr som rinner över kanten
      const dr = [3, 5, 4, 1, 2, 5, 6, 3, 1, 2, 4, 3, 1, 1, 3, 5, 4, 2, 1, 3, 6, 5, 2, 1, 2, 4, 3, 1, 2, 5, 5, 3, 2, 1];
      for (let x = 3; x <= 36; x++) {
        const d = Math.abs(x - 19.5), top = d > 15 ? 19 : d > 13 ? 18 : 17, bot = 24 + (dr[x - 3] >> 1);
        for (let y = top; y <= bot; y++) P.px(x, y, y === top ? R.rosa[0] : y >= bot ? R.rosa[3] : y > 22 || x > 34 ? R.rosa[2] : x < 6 || (y < 20 && x < 14) ? R.rosa[0] : R.rosa[1]);
      }
      const S = [R.gul[1], R.vitt[0], R.mynta[1], R.bla[1], R.vitt[0]];
      [[5, 21], [8, 19], [33, 20], [30, 22], [35, 23], [31, 18], [7, 23]].forEach(([x, y], i) => P.rect(x, y, i % 2 ? 1 : 2, i % 2 ? 2 : 1, S[i % 5]));
      if (s.gu) P.rect(5, 17, 30, 1, R.gul[1]);
      for (let k = 0; k <= 8; k++) lampa(P, 4 + 4 * k, 23 + (k % 2), lp);
      sak(P, 7, 0, 25, 25, (Q) => STOR.munk(Q, 10.6), tr ? 0.12 : 0);
      s.lys.push([5, 27, 30, 13], [7, 0, 27, 25], [7, 42, 26, 8]); s.sken.push([3, 16, 34, 12]);
    },
    liv(g, bx, by, t, L) {                                       // glasyren glimmar, och en munk doppas i chokladen
      const i = Math.floor(t * 4) % 8, p = [[11, 6], [14, 4], [18, 3], [24, 5], [26, 9], [27, 13], [12, 17], [9, 12]][i];
      punkt(g, bx + p[0], by + p[1], R.vitt[0]); if (i % 2) { pa(g, bx + p[0] - 1, by + p[1], R.vitt[0], 0.6, 3, 1); pa(g, bx + p[0], by + p[1] - 1, R.vitt[0], 0.6, 1, 3); }
      if (L.kor) { const y = Math.round(Math.sin(t * 4)); punkt(g, bx + 29, by + 33 + y, DEG[1], 3, 1); punkt(g, bx + 29, by + 34 + y, KAFFE[2], 3, 1); }
    },
  },
  // ---------------------------------------------------------------- vedugnen
  pizza: {
    fot: [2, 1], hojd: 35, upp: 3, glod: 0xff9040, ikon: ['slice', 3, 0, R.gras, VIT, R.tak], topp: [25, -22], fl: [[34, 21]],
    bygg(P, s) {
      const { tr, K, lp } = s;
      // boden till höger: kartonger och basilika
      lucka(P, 23, 31, 13, 9);
      if (tr) jalusi(P, 24, 31, 11, 9, R.metall, 0.3); else {
        for (let i = 0; i < 3; i++) { P.rect(26, 38 - i * 2, 6, 2, R.papper[i % 2 ? 1 : 0]); P.rect(26, 39 - i * 2, 6, 1, R.papper[2]); }
        P.rect(28, 34, 2, 1, R.rod[1]);
        P.rect(33, 38, 2, 2, R.ora[2]); P.rect(33, 36, 2, 2, R.gras[2]); P.px(33, 35, R.gras[1]);
      }
      P.rect(35, 31, 1, 9, R.gras[3]);
      P.rect(23, 42, 13, 9, R.gras[3]); P.rect(23, 42, 13, 1, R.gras[4]); P.rect(35, 43, 1, 8, R.gras[4]); for (const x of [27, 31]) { P.rect(x, 43, 1, 7, R.gras[4]); P.rect(x + 1, 43, 1, 7, R.gras[2]); } P.rect(23, 50, 13, 1, R.gras[4]);
      skiva(P, 23, 40, 14, K);
      const f = [R.gras.slice(1), VIT, R.rod, VIT], ff = (x) => f[Math.floor((x - 22) / 3) % 4];
      for (let j = 0; j < 7; j++) for (let x = 23; x <= 36 - (j < 1 ? 1 : 0); x++) P.px(x, 23 + j, ff(x)[j < 1 ? 0 : j < 4 ? 1 : 2]);
      if (s.gu) P.rect(23, 28, 14, 1, R.gul[1]);
      for (const x of [25, 28, 31, 34]) P.rect(x, 30, 2, 1, ff(x)[2]); for (const x of [27, 30, 33, 36]) lampa(P, x, 30, lp);
      // skyltens stolpe
      P.rect(29, 17, 2, 6, R.tra[2]); P.rect(29, 17, 1, 6, R.tra[1]);
      // skorstenen
      P.rect(5, 8, 6, 18, R.tak[1]); P.rect(5, 8, 1, 18, R.tak[0]); P.rect(9, 8, 2, 18, R.tak[2]);
      for (let y = 11; y < 24; y += 3) P.rect(5, y, 6, 1, R.tak[3]); for (let y = 9; y < 22; y += 6) { P.rect(8, y, 1, 2, R.tak[3]); P.rect(6, y + 3, 1, 2, R.tak[3]); }
      P.rect(4, 6, 8, 2, R.sten[1]); P.rect(4, 6, 8, 1, R.sten[0]); P.rect(10, 7, 2, 1, R.sten[2]); P.rect(6, 6, 4, 1, R.sten[4]);
      // ugnen: ett tegelvalv
      sak(P, 1, 15, 25, 37, (S) => {
        for (let y = 1; y < 36; y++) {
          const h = y < 12 ? Math.sqrt(Math.max(0, 130 - (11.6 - y) * (11.6 - y))) : 11;
          for (let x = Math.ceil(12 - h); x <= 12 + h; x++) {
            const rad = Math.floor(y / 3), xx = x + (rad % 2) * 3, v = -0.6 * (x - 12) / 11 + (y < 12 ? 0.7 * (12 - y) / 11 : 0);
            let k = v > 0.55 ? 0 : v > -0.3 ? 1 : 2;
            if (y % 3 === 2 || xx % 6 === 0) k = Math.min(3, k + (k > 1 ? 1 : 2)); else if (hash(Math.floor(xx / 6), rad, 4) > 0.72) k = Math.max(0, k - 1);
            S.px(x, y, R.tak[k]);
          }
        }
        S.rect(1, 33, 23, 3, R.sten[2]); S.rect(1, 33, 23, 1, R.sten[0]); S.rect(1, 35, 23, 1, R.sten[3]); for (const x of [6, 12, 18]) S.px(x, 34, R.sten[3]);
        // valvet runt öppningen
        for (let y = -8; y <= 5; y++) for (let x = -8; x <= 8; x++) {
          const yy = Math.min(0, y), d = Math.sqrt(x * x + yy * yy); if (d > 7.6) continue;
          const fog = Math.floor(Math.atan2(yy, x) * 3.2) + (y > 0 ? y >> 1 : 0);
          S.px(12 + x, 16 + y, d > 5.6 ? (x + y < -7 ? R.sand[0] : fog % 2 ? R.sand[1] : R.sand[2]) : y > 3 ? 0x6a2c1c : 0x3a1a18);
        }
        S.rect(3, 22, 19, 2, R.sten[1]); S.rect(3, 22, 19, 1, R.sten[0]); S.rect(3, 24, 19, 1, R.sten[3]);
        // vedstapeln under
        S.rect(5, 25, 15, 8, 0x4a2420);
        for (const [x, y] of [[5, 29], [9, 29], [13, 29], [17, 29], [7, 26], [11, 26], [15, 26]]) { S.rect(x, y, 3, 3, R.tra[1]); S.rect(x, y, 2, 1, R.tra[0]); S.px(x + 1, y + 1, R.tra[3]); S.px(x + 2, y + 2, R.tra[3]); }
      });
      if (tr) { P.linje(6, 25, 20, 33, R.tra[1]); P.linje(6, 26, 20, 34, R.tra[3]); P.linje(20, 26, 7, 34, R.tra[0]); P.linje(20, 27, 7, 35, R.tra[2]); }
      for (let k = 0; k < 7; k++) { const a = Math.PI * (1 + k / 6); lampa(P, 13 + Math.round(Math.cos(a) * 9.4), 28 + Math.round(Math.sin(a) * 9.6), lp); }
      sak(P, 21, 1, 17, 18, STOR.slice, tr ? 0.1 : 0);
      s.lys.push([24, 31, 11, 11], [20, 0, 19, 18]); s.sken.push([23, 23, 14, 8], [3, 16, 21, 22]);
    },
    liv(g, bx, by, t, L) {                                       // elden, en pizza på spaden och rök ur skorstenen
      const s = Math.floor(t * 8), gx = bx + 13, gy = by + 35;
      punkt(g, gx - 5, gy, R.ora[3], 11, 1);
      for (let i = -4; i <= 4; i++) {
        const h = 1 + Math.floor(hash(i, s, 3) * (L.kor ? 4 : 3) + (4 - Math.abs(i)) * 0.7);
        punkt(g, gx + i, gy - h, R.ora[2], 1, h); if (h > 2) punkt(g, gx + i, gy - h + 1, R.ora[1], 1, h - 1); if (h > 3) punkt(g, gx + i, gy - h + 3, R.gul[1], 1, h - 3);
      }
      for (let i = 0; i < 4; i++) punkt(g, gx - 4 + i * 3 - (i > 2 ? 1 : 0), gy, i === s % 4 ? R.gul[0] : R.ora[1]);
      const inne = L.kor ? Math.max(0, Math.sin(t * 1.6)) : 0, py = Math.round(gy + 2 - inne * 3);
      punkt(g, gx - 3, py, R.gul[1], 7, 1); punkt(g, gx - 2, py, R.rod[1]); punkt(g, gx + 1, py, R.rod[1]); punkt(g, gx - 3, py + 1, DEG[2], 7, 1); punkt(g, gx, py + 2, R.tra[1], 1, 3);
      anga(g, bx + 7, by + 5, t, 5, 8, 0.45, R.vitt[1], 0.8);
    },
    natt: [9, 1, 13, 0xff9040, 0.8],
  },
  // ---------------------------------------------------------------- souvenirboden
  souvenir: {
    fot: [2, 1], hojd: 37, glod: 0xffe090, ikon: ['nalle', 3, -1, R.gul, R.bla, R.bla], topp: [16, -26], fl: [[29, 4]],
    bygg(P, s) {
      const { tr, K, lp } = s, b = R.bla;
      lucka(P, 5, 25, 30, 16);
      if (tr) jalusi(P, 7, 25, 26, 16, R.tra, 0.2); else {
        // kepsar på krokar, nallar på hyllan, mugg och flaggor på disken
        [R.rod, R.mynta, R.gul, R.lila].forEach((c, i) => { const x = 8 + i * 6; P.rect(x + 1, 27, 3, 1, c[0]); P.rect(x, 28, 4, 1, c[1]); P.rect(x, 29, 6, 1, c[2]); P.px(x + 3, 28, c[2]); });
        P.rect(7, 31, 26, 1, INNE2);
        nalle(P, 8, 35, NALLE[1]); nalle(P, 14, 35, NALLE[0]); nalle(P, 20, 35, NALLE[3]);
        P.rect(27, 37, 4, 4, R.vitt[0]); P.rect(30, 38, 1, 3, R.vitt[2]); P.rect(27, 39, 4, 1, R.rod[1]);
        for (const [x, y, c] of [[27, 32, R.rod], [30, 33, R.gul]]) { P.rect(x, y, 1, 37 - y, R.tra[0]); P.rect(x + 1, y, 2, 2, c[1]); P.px(x + 1, y, c[0]); P.px(x + 2, y + 1, c[2]); }
      }
      stolpar(P, 5, 25, 30, 16, b);
      P.rect(5, 43, 30, 10, b[1]); P.rect(5, 43, 30, 1, b[3]); for (let x = 5; x < 35; x += 5) { P.rect(x, 44, 1, 8, b[0]); P.rect(x + 4, 44, 1, 8, b[2]); } P.rect(5, 51, 30, 1, b[2]); P.rect(5, 52, 30, 1, b[3]);
      skiva(P, 4, 41, 32, K);
      // en vimpelrad på fronten
      for (let k = 0; k < 7; k++) { const c = [R.rod, R.gul, VIT][k % 3], x = 6 + k * 4, y = 44 + [0, 1, 2, 2, 2, 1, 0][k]; P.rect(x, y, 3, 2, c[1]); P.px(x, y, c[0]); P.px(x + 1, y + 2, c[2]); P.px(x + 3, y, R.vitt[0]); }
      // taket: gula spån i rader
      for (let j = 0; j < 9; j++) {
        const ins = Math.round((8 - j) * 0.45), rad = Math.floor(j / 3);
        for (let x = 2 + ins; x <= 37 - ins; x++) { let k = j % 3 === 0 ? 0 : j % 3 === 1 ? 1 : 2; if (j % 3 && (x + rad * 2) % 5 === 0) k = 3; if (x >= 36 - ins) k = 3; P.px(x, 15 + j, R.gul[k]); }
      }
      P.rect(2, 24, 36, 1, s.gu ? R.gul[0] : R.gul[3]);
      for (let k = 0; k <= 8; k++) lampa(P, 4 + 4 * k, 25, lp);
      for (const x of [6, 33]) P.rect(x, 10, 1, 8, R.tra[2]);
      if (tr) for (const x of [2, 29]) sak(P, x, 11, 9, 7, (S) => { S.rect(1, 2, 7, 2, R.rod[1]); S.rect(1, 2, 3, 1, R.rod[0]); S.rect(3, 1, 2, 5, R.vitt[1]); S.px(4, 3, R.gul[1]); });
      sak(P, 10, 0, 19, 19, STOR.nalle, tr ? 0.16 : 0);
      s.lys.push([5, 26, 30, 17], [10, 0, 21, 18]); s.sken.push([2, 15, 36, 10], [5, 43, 30, 5]);
    },
    liv(g, bx, by, t, L) {
      const f = Math.floor(t * (L.kor ? 14 : 6)) % 8;
      lagg(g, snurra(f, 0), bx, by + 4); lagg(g, snurra((f + 2) % 8, 1), bx + 27, by + 4);
    },
  },
  // ---------------------------------------------------------------- ansiktsmålningen
  ansikte: {
    fot: [2, 1], hojd: 39, glod: 0xe0a0ff, ikon: ['tiger', 3, 0, R.lila, VIT, R.rosa], topp: [16, -28], fl: [[34, 20], [5, 20]],
    bygg(P, s) {
      const { tr, K, lp } = s;
      lucka(P, 5, 30, 30, 14);
      if (tr) jalusi(P, 9, 30, 22, 14, R.rosa, 0.24); else {
        // spegeln med lampor runt
        P.rect(14, 31, 12, 12, K[2]); P.rect(14, 31, 12, 1, K[0]); P.rect(14, 31, 1, 12, K[1]); P.rect(16, 33, 8, 8, R.vatten[0]); P.rect(16, 33, 8, 1, R.vatten[1]);
        P.linje(17, 38, 21, 34, R.vitt[0]); P.linje(18, 39, 22, 35, R.vitt[0]); P.px(23, 40, R.vatten[1]);
        for (const [x, y] of [[14, 33], [14, 37], [14, 41], [25, 33], [25, 37], [25, 41], [18, 32], [21, 32]]) lampa(P, x, y, lp);
        // färgburkar och penslar på bordet
        [R.rod, R.gul, R.bla].forEach((c, i) => { P.rect(15 + i * 3, 42, 2, 2, c[1]); P.px(15 + i * 3, 42, c[0]); });
        P.rect(27, 40, 3, 4, R.metall[1]); P.px(27, 40, R.metall[0]); P.rect(29, 41, 1, 3, R.metall[2]); P.rect(27, 37, 1, 3, R.tra[0]); P.px(27, 36, R.rod[1]); P.rect(29, 38, 1, 2, R.tra[1]); P.px(29, 37, R.bla[1]); P.px(28, 38, R.mynta[1]); P.px(28, 39, R.tra[0]);
      }
      // draperierna: uppknutna åt sidorna
      for (let j = 0; j < 14; j++) {
        const w = j < 8 ? 7 - Math.floor(j * 0.6) : 3 + Math.floor((j - 8) * 0.4);
        for (let i = 0; i < w; i++) { const k = (i + (j < 8 ? j >> 2 : 0)) % 3; P.px(5 + i, 30 + j, R.rosa[k]); P.px(34 - i, 30 + j, R.rosa[Math.min(3, k + 1)]); }
      }
      P.rect(5, 38, 3, 1, R.gul[1]); P.rect(32, 38, 3, 1, R.gul[2]);
      // bordet med målad duk
      for (let x = 4; x <= 35; x++) { const v = (x - 4) % 5, n = v === 4 ? 9 : 10; for (let j = 0; j < n; j++) P.px(x, 45 + j, j === 0 || v === 4 || x > 33 ? R.vitt[2] : j > 7 ? R.vitt[1] : R.vitt[0]); }
      for (const [x, y, c] of [[7, 48, R.rod], [10, 51, R.gul], [28, 51, R.bla], [30, 47, R.mynta]]) { P.rect(x, y, 3, 2, c[1]); P.px(x + 1, y - 1, c[1]); P.px(x, y, c[0]); P.px(x + 2, y + 2, c[2]); P.px(x + 3, y, c[1]); }
      sak(P, 13, 45, 14, 10, (S) => {                              // paletten
        S.ellips(6, 4, 5, 3, R.tra[1]); S.rect(3, 1, 6, 1, R.tra[0]); S.px(1, 4, R.tra[0]); S.rect(5, 7, 4, 1, R.tra[2]); S.rect(8, 5, 2, 1, INNE);
        S.rect(3, 3, 2, 2, R.rod[1]); S.rect(6, 2, 2, 2, R.gul[1]); S.rect(9, 3, 2, 1, R.bla[1]); S.rect(4, 6, 2, 1, R.mynta[2]);
      });
      skiva(P, 3, 43, 34, K);
      // tältet: ett svängt spetstak
      kupol(P, 19.5, 14, 15, (j) => 2.5 + 14.5 * Math.pow(j / 14, 1.5), 9, [R.lila, VIT]);
      if (s.gu) P.rect(3, 28, 34, 1, R.gul[1]);
      flikar(P, 4, 29, 8, [VIT, R.lila], lp);
      sak(P, 10, 0, 19, 18, STOR.tiger, tr ? 0.2 : 0);
      s.lys.push([5, 32, 30, 13], [10, 0, 21, 18]); s.sken.push([3, 14, 34, 18], [4, 45, 32, 10]);
    },
    liv(g, bx, by, t, L) {                                       // ett barn målas i spegeln, och tigern blinkar
      if (L.kor) {
        const i = Math.floor(t * 5) % 4;
        punkt(g, bx + 17, by + 35, 0xf4c098, 5, 5); punkt(g, bx + 17, by + 34, 0x7c4a2a, 5, 2); punkt(g, bx + 18, by + 37, OGA); punkt(g, bx + 20, by + 37, OGA);
        punkt(g, bx + 17, by + 38, R.ora[1]); punkt(g, bx + 21, by + 38, R.ora[1]); punkt(g, bx + 19, by + 39, R.rod[2]); punkt(g, bx + 17, by + 40, R.bla[1], 5, 1);
        punkt(g, bx + 20 + (i % 2), by + 38 + (i >> 1), R.gul[1]); punkt(g, bx + 21 + (i % 2), by + 39 + (i >> 1), R.tra[1]); punkt(g, bx + 22 + (i % 2), by + 40 + (i >> 1), R.tra[2]);
      }
      if (t % 3.1 < 0.15) { punkt(g, bx + 15, by + 8, R.ora[1], 2, 2); punkt(g, bx + 22, by + 8, R.ora[1], 2, 2); }
    },
  },
  // ---------------------------------------------------------------- kulspelet (1 × 1)
  kulspel: {
    fot: [1, 1], hojd: 22, glod: 0x90b0ff, topp: [8, -14], fart: 7, fl: [[19, 4]],
    bygg(P, s) {
      const { tr, lp } = s, K = s.gu ? R.gul : R.tra;
      // benen
      for (const x of [5, 16]) { P.rect(x, 33, 3, 5, R.tra[2]); P.rect(x, 33, 1, 5, R.tra[1]); P.rect(x + 2, 33, 1, 5, R.tra[3]); } P.rect(8, 33, 8, 2, R.tra[4]);
      // skåpet med mörk sida till höger
      P.rect(4, 10, 14, 24, R.rod[1]); P.rect(4, 10, 1, 24, R.rod[0]); P.rect(17, 10, 1, 24, R.rod[2]); P.rect(18, 10, 2, 23, R.rod[3]); P.rect(4, 33, 14, 1, R.rod[3]);
      // glaset med pinnar och tre fack
      P.rect(6, 11, 11, 16, K[2]); P.rect(6, 11, 11, 1, K[0]); P.rect(6, 11, 1, 16, K[1]);
      P.rect(7, 12, 9, 14, NATTBLA[3]); P.rect(7, 12, 9, 3, NATTBLA[2]);
      for (let r = 0; r < 4; r++) for (let x = 8 + (r % 2) * 2; x <= 14; x += 3) P.px(x, 14 + r * 2, r % 2 ? R.gul[1] : R.vatten[0]);
      [R.rod, R.gul, R.mynta].forEach((c, i) => { P.rect(7 + i * 3, 23, 3, 3, c[1]); P.rect(7 + i * 3, 25, 3, 1, c[2]); P.rect(7 + i * 3, 22, 1, 4, R.vitt[0]); });
      P.px(8, 12, R.vitt[0], 0.8); P.px(9, 12, R.vitt[0], 0.5); P.px(8, 13, R.vitt[0], 0.5);
      if (tr) { P.linje(8, 13, 11, 17, R.vitt[0]); P.linje(11, 17, 9, 20, R.vitt[0]); P.linje(11, 17, 14, 19, R.vatten[0]); P.linje(11, 17, 13, 14, R.vitt[1]); }
      // hyllan, myntluckan och knapparna
      P.rect(3, 27, 17, 1, K[0]); P.rect(3, 28, 17, 1, K[2]); P.px(3, 27, R.papper[0]);
      if (tr) { P.rect(7, 30, 7, 4, INNE2); sak(P, 7, 30, 11, 8, (S) => { for (let i = 0; i < 7; i++) S.rect(1 + i, 1 + (i >> 1), 1, 3, i ? R.metall[1] : R.metall[0]); }); }
      else { P.rect(9, 30, 5, 3, R.metall[1]); P.rect(9, 30, 5, 1, R.metall[0]); P.rect(11, 31, 1, 2, INNE2); P.px(6, 30, R.gul[1]); P.px(6, 31, R.gul[2]); P.px(15, 30, R.mynta[1]); P.px(15, 31, R.mynta[2]); }
      P.rect(20, 25, 1, 3, R.metall[1]); P.rect(20, 24, 2, 1, R.gul[1]);
      // toppskylten: en båge med en stjärna
      sak(P, 1, 0, 21, 12, (S) => {
        for (let y = 0; y < 10; y++) {
          const h = y < 7 ? Math.sqrt(Math.max(0, 81 - (7.6 - y) * (7.6 - y) * 1.35)) : 8.6;
          for (let x = Math.ceil(10 - h); x <= 10 + h; x++) { const u = (x - 10) / h, e = Math.abs(u) > 0.84 || y < 2 || y > 8; S.px(x, 1 + y, e ? (u > 0.5 || y > 8 ? K[2] : x + y < 9 ? K[0] : K[1]) : x > 14 ? NATTBLA[2] : NATTBLA[1]); }
        }
        rader(S, 7, 3, ['...l...', '..lg...', 'lgggggd', '.lgggd.', '.gg.gd.', '.g...d.'], STJ);
      }, tr ? 0.2 : 0);
      if (!tr) for (const [x, y] of [[3, 9], [3, 6], [5, 4], [8, 2], [11, 1], [14, 2], [17, 4], [19, 6], [19, 9]]) lampa(P, x, y, lp);
      for (let k = 0; k < 4; k++) lampa(P, 5, 13 + k * 4, lp); for (let k = 3; k >= 0; k--) lampa(P, 17, 13 + k * 4, lp);
      if (s.n5) for (let k = 0; k < 5; k++) lampa(P, 5 + k * 3, 29, lp);
      s.lys.push([6, 11, 11, 17], [2, 0, 19, 11]); s.sken.push([4, 27, 15, 7]);
    },
    liv(g, bx, by, t, L) {
      if (!L.kor) { punkt(g, bx + 14, by + 20, R.vitt[0], 2, 2); punkt(g, bx + 15, by + 21, R.metall[1]); return; }
      const T = 2.4, k = Math.floor(t / T), u = (t % T) / T;
      if (u < 0.2) { const y = by + 20 - Math.round(u * 40); punkt(g, bx + 14, y, R.vitt[0], 2, 2); pa(g, bx + 14, y + 2, R.vatten[0], 0.7, 2, 2); return; }
      // kulan studsar från pinne till pinne och ner i ett fack
      const steg = (i, x) => Math.max(7, Math.min(14, x + (hash(i, k, 5) < 0.62 ? -2 : 1)));
      const p = Math.min(0.999, (u - 0.2) / 0.62) * 5, n = Math.floor(p), f = p - n;
      let x = 14; for (let i = 0; i < n; i++) x = steg(i, x);
      const px = Math.round(x + (steg(n, x) - x) * f), y = Math.round(12 + (n + f) * 2.2 - Math.sin(f * Math.PI));
      punkt(g, bx + px, by + y, R.vitt[0], 2, 2); punkt(g, bx + px + 1, by + y + 1, R.metall[1]);
      if (u > 0.82 && Math.floor(t * 10) % 2) { const i = Math.max(0, Math.min(2, Math.floor((px - 6.5) / 3))); punkt(g, bx + 7 + i * 3, by + 21, R.gul[0]); punkt(g, bx + 10 + i * 3, by + 20, R.gul[0]); punkt(g, bx + 8 + i * 3, by + 25, R.vitt[0], 2, 1); }
    },
  },
  // ---------------------------------------------------------------- pilkastet
  pilkast: {
    fot: [2, 1], hojd: 38, glod: 0xffb0a0, ikon: ['tavla', 2, 0, NATTBLA, R.gul, NATTBLA], topp: [14, -26], fl: [[34, 13], [5, 13]],
    bygg(P, s) {
      const { tr, K, lp } = s;
      lucka(P, 4, 20, 32, 20);
      // tavlan
      P.rect(12, 21, 17, 19, 0xe8c890); P.rect(12, 21, 17, 1, R.papper[4]); P.rect(12, 22, 1, 18, 0xf6e0b0); P.rect(28, 22, 1, 18, R.papper[3]);
      for (const y of [28, 34]) P.rect(13, y, 15, 1, R.papper[2]);
      // priser hänger på sidorna
      if (!tr) for (const [x, y, i] of [[7, 25, 0], [7, 33, 1], [29, 25, 3], [29, 33, 2]]) { P.px(x + 2, y - 2, R.papper[0]); P.px(x + 2, y - 1, R.papper[0]); nalle(P, x, y, NALLE[i]); }
      stolpar(P, 4, 20, 32, 20, NATTBLA);
      if (tr) {                                                    // spruckna ballonger och en bräda på sned
        [[14, 25], [22, 25], [24, 36]].forEach(([x, y], i) => { const r = ballongFarg(i); P.rect(x, y, 2, 2, r[2]); P.px(x + 1, y - 1, r[1]); });
        P.linje(6, 26, 33, 33, K[0]); P.linje(6, 27, 33, 34, K[1]); P.linje(6, 28, 33, 35, K[1]); P.linje(6, 29, 33, 36, K[3]);
        P.rect(17, 28, 5, 4, R.papper[0]); P.px(18, 29, R.rod[1]); P.px(20, 29, R.rod[1]); P.px(19, 30, R.rod[1]);
      }
      // fronten med stjärnor
      P.rect(5, 42, 30, 12, NATTBLA[1]); P.rect(5, 42, 30, 1, NATTBLA[3]); P.rect(5, 43, 1, 10, NATTBLA[0]); P.rect(33, 43, 2, 10, NATTBLA[2]); P.rect(5, 52, 30, 1, NATTBLA[2]); P.rect(5, 53, 30, 1, NATTBLA[3]);
      for (const x of [9, 18, 27]) rader(P, x, 45, STJARNA, STJ);
      P.rect(7, 50, 26, 1, R.gul[2]);
      skiva(P, 3, 40, 34, K);
      if (!tr) for (const [x, c] of [[8, R.rod], [33, R.gul]]) { P.rect(x, 39, 1, 1, c[1]); P.px(x - 1, 39, c[0]); P.px(x, 40, R.metall[0]); }
      // taket: ett smalt segel i blått och gult
      kupol(P, 19.5, 14, 6, (j) => 16.5 - [3, 1, 0, 0, 0, 0][j], 8, [R.gul, NATTBLA]);
      if (s.gu) P.rect(3, 19, 34, 1, R.gul[0]);
      flikar(P, 4, 20, 8, [R.gul, NATTBLA], lp);
      sak(P, 9, 0, 18, 18, STOR.tavla, tr ? 0.16 : 0);
      if (!tr) for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; lampa(P, 17 + Math.round(Math.cos(a) * 6.8), 9 + Math.round(Math.sin(a) * 6.8), lp); }
      sak(P, 17, tr ? 10 : 0, 14, 12, STOR.pil);
      s.lys.push([5, 22, 30, 19], [8, 0, 24, 18]); s.sken.push([3, 14, 34, 9], [8, 44, 25, 7]);
    },
    liv(g, bx, by, t, L) {
      const T = 1.5, k = Math.floor(t / T), u = t % T, mal = Math.floor(hash(k, 3, 8) * 9) % 9;
      for (let i = 0; i < 9; i++) {
        const x = bx + 13 + (i % 3) * 5, y = by + 23 + Math.floor(i / 3) * 6, r = ballongFarg(i);
        if (!L.kor || i !== mal || u <= 0.45) { ballong(g, x, y, r); continue; }
        if (u < 0.6) { punkt(g, x + 1, y + 2, R.vitt[0], 2, 1); for (const [a, b] of [[-1, 0], [4, 0], [-1, 4], [4, 4], [1, -1], [2, 5]]) punkt(g, x + a, y + b, R.rod[2]); }
        else if (u < 1.25) { punkt(g, x + 1, y + 1, R.metall[2]); punkt(g, x + 1, y + 2, R.rod[1], 2, 2); punkt(g, x + 2, y + 1, R.vitt[0]); }
        else punkt(g, x + 1, y + 2, r[1], 2, 2);
      }
      if (L.kor && u < 0.45) {                                    // pilen flyger in från disken
        const p = u / 0.45, ex = 14 + (mal % 3) * 5, ey = 25 + Math.floor(mal / 3) * 6, sx = 20 + (hash(k, 1, 1) - 0.5) * 20;
        const x = bx + Math.round(sx + (ex - sx) * p), y = by + Math.round(44 + (ey - 44) * p - 6 * p * (1 - p));
        punkt(g, x, y - 1, R.metall[0]); punkt(g, x, y, R.tra[0], 1, 2); punkt(g, x - 1, y + 2, R.rod[1], 3, 1); punkt(g, x, y + 3, R.rod[2]);
      }
    },
  },
  // ---------------------------------------------------------------- skjutbanan
  skjutbana: {
    fot: [2, 1], hojd: 37, glod: 0xffc070, ikon: ['anka', 1, 0, R.rod, R.vitt, R.tra], topp: [16, -26], fl: [[34, 13], [5, 13]],
    bygg(P, s) {
      const { tr, K, lp } = s;
      // kulissen: himmel, moln och kullar
      P.rect(5, 24, 30, 17, R.vatten[0]); P.rect(5, 24, 30, 2, R.vatten[1]);
      P.rect(9, 27, 5, 1, R.vitt[0]); P.rect(10, 26, 3, 1, R.vitt[0]); P.rect(26, 27, 5, 1, R.vitt[0]); P.rect(28, 26, 2, 1, R.vitt[0]);
      for (let x = 5; x < 35; x++) { const h = Math.round(2 + Math.sin(x * 0.35) * 1.6); P.rect(x, 32 - h, 1, h + 9, R.gras[1]); P.px(x, 32 - h, R.gras[0]); }
      if (tr) jalusi(P, 6, 24, 28, 17, R.tra, 0.22);
      stolpar(P, 4, 22, 32, 19, R.tra);
      // fronten: röda plankor med en måltavla
      for (const y of [43, 47, 50]) { const n = y === 43 ? 4 : 3; P.rect(5, y, 30, n, R.rod[1]); P.rect(5, y, 30, 1, R.rod[0]); P.rect(33, y, 2, n, R.rod[2]); P.rect(5, y + n - 1, 30, 1, R.rod[2]); } P.rect(5, 43, 30, 1, R.rod[3]); P.rect(5, 52, 30, 1, R.rod[3]);
      for (const x of [8, 31]) { P.px(x, 45, R.gul[1]); P.px(x, 48, R.gul[1]); P.px(x, 51, R.gul[2]); }
      sak(P, 15, 43, 10, 10, (S) => { S.ellips(4, 4, 3, 3, R.vitt[0]); prick(S, 4, 4); });
      skiva(P, 3, 41, 34, K);
      // fasaden: brädor i trappsteg och röd kappa
      for (let x = 3; x <= 36; x++) { const top = x < 7 || x > 32 ? 18 : x < 11 || x > 28 ? 16 : 14; for (let y = top; y <= 22; y++) P.px(x, y, y === top ? K[0] : (y - 14) % 3 === 0 || x > 34 ? R.tra[2] : R.tra[1]); }
      for (const [x, y] of [[13, 18], [24, 21], [8, 21], [32, 21], [17, 21]]) P.px(x, y, R.tra[3]);
      P.rect(3, 22, 34, 1, s.gu ? R.gul[1] : R.tra[3]);
      flikar(P, 4, 23, 8, [R.rod, R.vitt], lp);
      for (const [x, y] of [[5, 20], [9, 18], [30, 18], [34, 20]]) lampa(P, x, y, lp);
      sak(P, 9, 0, 22, 17, STOR.anka, tr ? 0.18 : 0);
      s.lys.push([5, 26, 30, 17], [9, 0, 23, 16]); s.sken.push([3, 14, 34, 11], [14, 43, 11, 10]);
    },
    liv(g, bx, by, t, L) {
      const T = 1.6, k = Math.floor(t / T), u = t % T, skott = L.kor && u > 0.35 && u < 1.1, s = L.kor ? t * 9 : 0;
      g.save(); g.beginPath(); g.rect(bx + 6, by + 26, 28, 15); g.clip();
      // ankorna åker åt höger på övre banan, tavlorna åt vänster på den nedre
      const v0 = Math.floor(s * 0.6);
      for (let i = 0; i < 4; i++) {
        const x = Math.floor((i * 11 + s) % 44) - 9;
        if (skott && i === (k * 3) % 4 && x > 0 && x < 24) { punkt(g, bx + 7 + x, by + 32, R.gul[2], 6, 1); if (u < 0.6) { punkt(g, bx + 8 + x, by + 29, R.vitt[0], 5, 1); punkt(g, bx + 10 + x, by + 27, R.gul[0], 1, 5); } }
        else lagg(g, litenAnka(), bx + 6 + x, by + 26 + (L.kor && Math.floor(t * 4 + i) % 3 === 0 ? 1 : 0));
      }
      for (let x = 0; x < 28; x++) { const v = (x + v0) % 6 < 3 ? 32 : 33; punkt(g, bx + 6 + x, by + v, R.vatten[1]); punkt(g, bx + 6 + x, by + v + 1, R.vatten[2], 1, 8); }
      for (let i = 0; i < 4; i++) { const x = 31 - Math.floor((i * 10 + s * 0.8) % 40); punkt(g, bx + 9 + x, by + 39, R.tra[0], 1, 2); lagg(g, litenTavla(), bx + 5 + x, by + 32); }
      for (let x = 0; x < 28; x++) { const v = (x + 600000 - v0) % 6 < 3 ? 39 : 40; punkt(g, bx + 6 + x, by + v, R.vatten[1]); punkt(g, bx + 6 + x, by + v + 1, R.vatten[3]); }
      g.restore();
      // korkgevären på disken, i kedja
      for (const d of [0, 1]) {
        const x = d ? 25 : 6, min = L.kor && k % 2 === d, r = min && u > 0.12 && u < 0.35 ? 1 : 0;
        lagg(g, gevar(), bx + x, by + 34 + r, d === 1);
        for (let i = 0; i < 4; i++) punkt(g, bx + (d ? x + 3 - i : x + 5 + i), by + 44 + (i === 1 || i === 2 ? 1 : 0), i % 2 ? R.metall[0] : R.metall[2]);
        if (r) punkt(g, bx + x + (d ? 3 : 4), by + 34 - Math.round((u - 0.12) * 20), R.tra[0], 2, 2);
      }
    },
  },
  // ---------------------------------------------------------------- vattenracet (3 × 1)
  vattenrace: {
    fot: [3, 1], hojd: 42, glod: 0x90e0ff, ikon: ['pistol', 0, 2, R.vatten, VIT, R.vatten], topp: [24, -32], fl: [[50, 12], [5, 12]],
    bygg(P, s) {
      const { tr, K, lp } = s;
      P.rect(4, 24, 48, 24, R.vatten[4]);
      LAN.forEach((r, i) => {                                      // fem banor: ett vitt spår, en måltavla och en ränna
        const x = 7 + i * 9;
        P.rect(x - 1, 25, 9, 18, r[1]); P.rect(x - 1, 25, 1, 18, r[0]); P.rect(x + 7, 25, 1, 18, r[2]); P.rect(x - 1, 25, 9, 1, r[0]);
        P.rect(x, 27, 7, 13, NATTBLA[3]); P.rect(x, 27, 7, 1, 0x1c2444); for (let y = 30; y < 39; y += 3) P.px(x + 6, y, r[0]);
        P.rect(x, 39, 7, 4, R.vitt[0]); P.rect(x + 1, 40, 5, 3, R.rod[1]); P.rect(x + 2, 40, 3, 3, R.vitt[0]); P.rect(x + 3, 41, 1, 1, R.rod[2]); P.rect(x, 42, 7, 1, r[2]);
        P.rect(x, 44, 7, 3, R.vatten[3]); P.rect(x + 1, 44, 3, 1, R.vatten[1]);
      });
      if (tr) jalusi(P, 6, 24, 44, 23, R.metall, 0.18);
      stolpar(P, 4, 24, 48, 24, R.vatten);
      // fronten: vågor med skum
      P.rect(5, 49, 46, 9, R.vatten[2]); P.rect(5, 49, 46, 1, R.vatten[4]); P.rect(5, 50, 1, 7, R.vatten[1]); P.rect(49, 50, 2, 7, R.vatten[3]);
      for (let x = 5; x < 51; x++) { const v = (x - 5) % 8, y = 53 + [1, 0, 0, 0, 1, 2, 2, 2][v]; P.px(x, y - 1, R.vitt[0]); P.rect(x, y, 1, 57 - y, x > 48 ? R.vatten[2] : R.vatten[1]); if (v < 4) P.px(x, 55, R.vatten[0]); } P.rect(5, 57, 46, 1, R.vatten[4]);
      skiva(P, 3, 47, 50, K);
      if (!tr) LAN.forEach((r, i) => sak(P, 5 + i * 9, 42, 11, 9, (S) => {   // vattenpistolerna på disken
        S.rect(4, 1, 3, 4, r[1]); S.rect(4, 1, 1, 4, r[0]); S.rect(6, 2, 1, 3, r[2]); S.px(5, 1, R.gul[1]); S.rect(3, 4, 5, 2, r[1]); S.px(3, 4, r[0]); S.px(7, 5, r[2]); S.rect(4, 6, 3, 1, R.metall[2]); S.rect(3, 7, 5, 1, R.metall[1]);
      }));
      // segeltaket i blått och vitt
      const f = [R.vatten, VIT];
      kupol(P, 27.5, 15, 8, (j) => 24.5 - [5, 3, 1, 0, 0, 0, 0, 0][j], 13, f);
      if (s.gu) P.rect(3, 22, 50, 1, R.gul[1]);
      flikar(P, 4, 23, 12, [VIT, R.vatten], lp);
      for (const x of [9, 13, 42, 46]) lampa(P, x, 16, lp);
      sak(P, 15, 2, 25, 15, STOR.pistol, tr ? 0.2 : 0);
      s.lys.push([4, 25, 48, 23], [15, 0, 27, 17]); s.sken.push([3, 15, 50, 11], [5, 50, 46, 7]);
    },
    liv(g, bx, by, t, L) {
      const f = L.kor ? (((L.fas || 0) % 1) + 1) % 1 : 0, s = Math.floor(t * 10), fro = Math.floor(L.fro || 0);
      const vinn = fro % 5, lopp = Math.min(1, f / 0.82);
      LAN.forEach((r, i) => {
        const x = bx + 7 + i * 9, m = i === vinn ? 1 : 0.5 + 0.42 * hash(i, fro, 6), gung = lopp > 0.05 && lopp < 1 ? Math.sin(lopp * 9 + i * 1.7) * 0.05 : 0;
        const y = by + 32 - Math.round(Math.max(0, Math.min(1, lopp * m + gung)) * 6);
        punkt(g, x, y + 6, R.vatten[1], 7, by + 39 - y - 6); punkt(g, x, y + 6, R.vatten[0], 7, 1); punkt(g, x + 5, y + 7, R.vatten[2], 2, by + 39 - y - 7);
        if (L.kor) punkt(g, x + 2, y + 7 + s % Math.max(1, by + 39 - y - 7), R.vitt[0]);
        lagg(g, raceAnka(), x - 1, y);
        if (L.kor && f < 0.84) {                                  // strålen upp till måltavlan, med stänk
          const a = (s + i) % 3;
          punkt(g, x + 3, by + 41, R.vatten[0], 1, 2); punkt(g, x + 3, by + 41 + (s + i) % 2, R.vitt[0]);
          punkt(g, x + 1 - (a & 1), by + 40 - a, R.vatten[0]); punkt(g, x + 5 + (a & 1), by + 39 + a, R.vatten[0]); punkt(g, x + 2 + a, by + 40, R.vitt[0]);
        }
        if (L.kor && f >= 0.82 && i === vinn && Math.floor(t * 8) % 2) { punkt(g, x - 1, by + 25, R.vitt[0], 9, 1); punkt(g, x - 1, by + 29, R.vitt[0]); punkt(g, x + 7, by + 31, R.vitt[0]); }
      });
      // den stora pistolen på taket sprutar en båge
      for (let i = 0; i < (L.kor ? 10 : 2); i++) {
        const p = (t * (L.kor ? 1.4 : 0.7) + i / (L.kor ? 10 : 2)) % 1, x = L.kor ? 38 + p * 11 : 38, y = L.kor ? 9 - p * 9 + p * p * 15 : 10 + p * 5;
        punkt(g, bx + x, by + y, i % 3 ? R.vatten[1] : R.vitt[0], L.kor ? 2 : 1, i % 2 && L.kor ? 2 : 1);
      }
    },
    ljusExtra: [[6, -8, 13, 0x90d8ff, 0.5], [42, -8, 13, 0x90d8ff, 0.5]],
  },
};

// ---------- bygg, spara och tänd ----------
const KLAR = new Map();
function bygg(id, tr, niva) {
  const n5 = niva >= 5, gu = niva >= 10, key = 'standB:' + id + (tr ? ':t' : '') + (gu ? ':g' : n5 ? ':5' : '');
  let k = KLAR.get(key);
  if (k) return k;
  const o = DEF[id], W = o.fot[0] * 16 + 8, H = o.hojd + 17;
  k = { lp: [], lys: [], sken: [] }; KLAR.set(key, k);
  let PP;
  k.c = bildAv(key, W, H, (P) => {
    PP = P; o.bygg(P, { tr, n5, gu, K: kant(gu), lp: k.lp, lys: k.lys, sken: k.sken });
    if (n5 && o.fot[0] > 1) for (let x = 7; x < W - 6; x += 4) lampa(P, x, id === 'kaffe' ? 38 : H - 4, k.lp);   // från nivå 5: en slinga längs foten (vagnen: under disken)
  });
  k.lysC = lysAv(key, PP, W, H, k.lys); k.lysM = lysAv(key + ':m', PP, W, H, k.sken);
  return k;
}
// det som lyser inifrån på natten: samma punkter som på dagen, lite varmare, och luckans insida blir bärnstensgul
function lysAv(key, PP, w, h, rects) {
  return bildAv(key + ':lys', w, h, (Q) => {
    for (const [x0, y0, rw, rh] of rects) for (let y = y0; y < y0 + rh; y++) for (let x = x0; x < x0 + rw; x++) {
      const c = PP.get(x, y); if (c < 0) continue;
      Q.px(x, y, c === INNE ? 0xb87a3c : c === INNE2 ? 0x96602f : A().mix(c, 0xffe8a0, 0.14));
    }
  }, { kontur: false });
}
function tand(g, bx, by, lp, t, a, fart = 5, av = 3) {
  const s = Math.floor(t * fart);
  for (const [lx, ly, i] of lp) {
    const x = bx + lx, y = by + ly;
    if ((((i - s) % av) + av) % av === 0) { punkt(g, x, y, 0xc89040); continue; }
    g.globalAlpha = 0.4 * a; punkt(g, x - 1, y, R.lampaPa[2], 3, 1); punkt(g, x, y - 1, R.lampaPa[2], 1, 3); g.globalAlpha = 1;
    punkt(g, x, y, R.lampaPa[0]);
  }
}
const nattA = (L) => Math.min(1, ((L && L.natt) || 0) * 1.5);

function flagga(g, x, y, t, i, gu) {                              // vimpel från nivå 5. (x, y) = stångens topp
  const v = ruta(t + i * 0.3, 2, 1.6), c = i ? R.gul : R.rod, px = (n, w) => (i ? x - n - w + 1 : x + n);
  punkt(g, x, y, gu ? R.gul[2] : R.tra[3], 1, 8); punkt(g, x, y, R.gul[1]);
  punkt(g, px(1, 2), y + 1, c[1], 2, 3); punkt(g, px(1, 2), y + 1, c[0], 2, 1); punkt(g, px(3, 1), y + 1 + v, c[1], 1, 2); punkt(g, px(3, 1), y + 2 + v, c[2]);
}

function ikon(id) {
  if (id === 'kulspel') return bildAv('standB:ikon:kulspel', 24, 24, (P) => {
    for (const x of [6, 15]) { P.rect(x, 20, 3, 3, R.tra[2]); P.rect(x, 20, 1, 3, R.tra[1]); }
    P.rect(5, 7, 14, 14, R.rod[1]); P.rect(5, 7, 1, 14, R.rod[0]); P.rect(17, 7, 2, 14, R.rod[2]); P.rect(5, 20, 14, 1, R.rod[3]);
    P.ellips(12, 5, 6, 4, R.gul[1]); P.rect(9, 1, 5, 1, R.gul[0]); P.ellips(12, 5, 4, 2, NATTBLA[1]); rader(P, 10, 3, STJARNA, STJ);
    P.rect(7, 9, 10, 9, R.tra[1]); P.rect(8, 10, 8, 7, NATTBLA[3]); for (const [x, y] of [[9, 11], [12, 11], [15, 11], [10, 13], [14, 13]]) P.px(x, y, R.gul[1]);
    P.rect(11, 12, 2, 2, R.vitt[0]); [R.rod, R.gul, R.mynta].forEach((c, i) => P.rect(8 + i * 3, 15, i > 1 ? 2 : 3, 2, c[1])); P.rect(4, 18, 16, 1, R.tra[0]); P.rect(4, 19, 16, 1, R.tra[2]);
  });
  const [namn, x, y, a, b, kr, arg] = DEF[id].ikon;
  return bildAv('standB:ikon:' + id, 24, 24, (P) => {             // en liten kiosk nertill och den stora saken ovanför
    P.rect(3, 19, 18, 4, kr[1]); P.rect(3, 19, 1, 4, kr[0]); P.rect(19, 19, 2, 4, kr[2]); P.rect(3, 22, 18, 1, kr[3]);
    for (let j = 0; j < 5; j++) for (let i = j ? 2 : 3; i <= (j ? 21 : 20); i++) P.px(i, 14 + j, (((i - 2) >> 2) % 2 ? b : a)[j === 0 ? 0 : j < 3 ? 1 : 2]);
    for (let k = 0; k < 5; k++) P.rect(3 + k * 4, 19, 2, 1, (k % 2 ? b : a)[2]);
    sak(P, x, y, 25, 21, (S) => STOR[namn](S, arg));
    if (id === 'pilkast') sak(P, 10, 0, 14, 12, STOR.pil);
  });
}

function motiv(id) {
  const o = DEF[id], b = o.fot[0] * 16, m = b / 2, niv = (L) => (L && L.niva) || 1;
  return {
    fot: o.fot, hojd: o.hojd + (o.upp || 0),
    rita(g, x, y, t, L) {
      L = L || {}; x = Math.round(x); y = Math.round(y);
      const tr = !!L.trasig, n = niv(L), bx = x - 4, by = y - o.hojd;
      markskugga(g, x + m, y + 15, m + (b > 16 ? 3 : 1), b > 16 ? 4 : 3);
      if (n >= 5) o.fl.forEach(([fx, fy], i) => flagga(g, bx + fx, by + fy - 4, t, i, n >= 10));
      lagg(g, bygg(id, tr, n).c, bx, by);
      if (!tr) o.liv(g, bx, by, t, L);
    },
    lampor(g, x, y, t, L) {
      L = L || {}; x = Math.round(x); y = Math.round(y);
      const a = nattA(L); if (a <= 0) return;
      const tr = !!L.trasig, k = bygg(id, tr, niv(L)), bx = x - 4, by = y - o.hojd;
      g.globalAlpha = a * (tr ? 0.2 : 0.45); lagg(g, k.lysM, bx, by);
      g.globalAlpha = a * (tr ? 0.45 : 1); lagg(g, k.lysC, bx, by);
      if (!tr) { g.globalAlpha = a; o.liv(g, bx, by, t, L); }
      g.globalAlpha = 1;
      tand(g, bx, by, k.lp, t, a, tr ? 1.5 : o.fart || 5, tr ? 2 : 3);
    },
    ljus(t, L) {
      if (L && L.trasig) return [[m, 14, Math.min(16, m + 2), 0xffd890, 0.4]];
      const ut = [[m, 16, m + 8, 0xffd890, 0.9], [o.topp[0], o.topp[1], 12, o.glod, 0.5], o.natt || [m, 6, Math.min(18, m + 2), o.glod, 0.4]];
      return o.ljusExtra ? ut.concat(o.ljusExtra) : ut;
    },
    ikon: () => ikon(id),
  };
}

export const SPRITES = {
  kaffe: motiv('kaffe'),
  pommes: motiv('pommes'),
  munkar: motiv('munkar'),
  pizza: motiv('pizza'),
  souvenir: motiv('souvenir'),
  ansikte: motiv('ansikte'),
  kulspel: motiv('kulspel'),
  pilkast: motiv('pilkast'),
  skjutbana: motiv('skjutbana'),
  vattenrace: motiv('vattenrace'),
};
