// Roller Coaster Builder: Idle – åkattraktionerna, omritade 2026-12-22 (Opus 5.6) i Drömgården-stilen.
// Det som står still ritas en gång (motiv). Det som rör sig ritas av små sparade bilder: hästar, koppar, gondoler, tåg.
// Allt ritas i tomtens koordinater: tomten är 92 × 64, åket står på y 0–50 och får sticka upp till −12.
// o = { t, kor, vinkel, fas (0–1, hur långt turen kommit), aker, niva, guld }
import { rect, px, bild, malaPa } from './skarm.js';
import { R, INNE, LAMPA, OGA, css, minns, rensa, motiv, vriden, yta, bana, vidBana, akare } from './rit.js';
import { ritaStand } from './standgrafik.js';

export const rensaAttCache = rensa;
const p = (x, y, c) => px(x, y, css(c));
const r = (x, y, w, h, c) => rect(x, y, w, h, css(c));
const lagg = (m, x, y) => bild(m.c, x - m.ox, y - m.oy);
const PI2 = Math.PI * 2;
const blink = (t, k, n = 3) => (Math.floor(t * 4) + k) % n === 0;
const lampa = (x, y, t, k) => p(x, y, blink(t, k) ? 0xffffe8 : 0xf6d050);

// ---------- karusellen ----------
const HAST = ['..........MM..', '.........MHHn.', '........MHHkHH', '........MHHHHH', 'M...SS.MHHH.hh', 'MHHHSSbHHHh...', 'MHHHSSbHHHh...', '.HHHHHHHHh....', '.HHh..hHHh....', '.H.h...H.Hh...', '.h..k..h..h...', '.k.....k..k...'];
const HF = [
  { H: 0xfff8ec, h: 0xd8c8ac, n: 0xd8c8ac, M: 0xf6a0c0, S: 0xc23e3a, b: 0xf6d050, k: OGA }, { H: 0xc98e52, h: 0x8c5c36, n: 0xa46a3a, M: 0x56321e, S: 0x5a90dc, b: 0xf6d050, k: OGA },
  { H: 0xb8d8ff, h: 0x7aa0d8, n: 0x7aa0d8, M: 0xfff8ec, S: 0x7a4ca8, b: 0xf6d050, k: OGA }, { H: 0x6c5a54, h: 0x443834, n: 0x443834, M: 0xf6d050, S: 0x3a9c9c, b: 0xfff0a0, k: 0xfff8ec }];
const hast = (i) => minns('hast' + (i % 4), () => { const q = yta(16, 14, 1, 1); q.rita(HAST, 0, 0, HF[i % 4]); q.kontur(); return q.canvas(); });
function karusell(x, y, o) {
  const cx = x + 46, cy = y + 34, g = o.guld;
  lagg(motiv('kar:bas' + (g ? 'g' : ''), 96, 40, 48, 14, (q) => {
    q.skugga(2, 6, 42, 11, 0.3);
    q.platta(0, 0, 39, 9, 5, R.tra, g ? R.gul : R.rod);
    for (let k = 0; k < 16; k++) { const a = k * PI2 / 16; q.linje(Math.cos(a) * 9, Math.sin(a) * 2, Math.cos(a) * 37, Math.sin(a) * 8, R.tra[2]); }
    q.ellips(0, -1, 9, 3, R.gradde[2]); q.ellips(0, -2, 9, 3, R.gradde[0]);
    for (let k = -4; k <= 4; k++) { const yy = Math.round(Math.sqrt(1 - (k / 4.6) ** 2) * 9) + 3; q.px(k * 8, yy, LAMPA); q.px(k * 8 + 1, yy, R.gul[2]); }
  }), cx, cy);
  const v = o.vinkel || 0, hs = [];
  for (let k = 0; k < 7; k++) { const a = v + k * PI2 / 7; hs.push({ a, k, hx: Math.round(cx + Math.cos(a) * 29), hy: Math.round(cy - 1 + Math.sin(a) * 6), b: Math.round(Math.sin(v * 3 + k * 2) * 2) }); }
  hs.sort((a, b) => a.hy - b.hy);
  const en = (h) => {
    r(h.hx, y + 8, 1, h.hy - y - 10, 0xd8a030); r(h.hx, h.hy - 4, 1, 5, 0xf6d050);
    if (h.k < (o.aker || 0)) bild(akare(h.k * 5 + 2), h.hx - 5 + (Math.sin(h.a) > 0 ? 1 : -1), h.hy - 18 + h.b);
    bild(hast(h.k), h.hx - 8, h.hy - 12 + h.b, Math.sin(h.a) > 0);
  };
  hs.filter((h) => Math.sin(h.a) <= 0).forEach(en);
  // mittpelaren med speglar
  lagg(motiv('kar:mitt', 24, 34, 12, 30, (q) => { q.cyl(-7, -26, 14, 27, R.gradde); for (const k of [-5, 0, 4]) { q.rect(k, -20, 3, 12, R.vatten[1]); q.px(k, -20, R.vatten[0]); q.linje(k, -14, k + 2, -17, 0xfff8ec); } q.rect(-7, -5, 14, 2, R.rod[1]); q.rect(-7, -23, 14, 1, R.gul[1]); q.rect(-7, -7, 14, 1, R.gul[1]); }), cx, cy);
  hs.filter((h) => Math.sin(h.a) > 0).forEach(en);
  // taket snurrar med
  const f = Math.floor(((v * 16 / PI2) % 2 + 2) % 2 * 4);
  lagg(motiv(`kar:tak${f}${g ? 'g' : ''}`, 92, 34, 46, 14, (q) => {
    const a = g ? R.gul : R.rod;
    q.talt(0, -6, 41, 15, a, R.gradde, 9, f / 4, 2); q.volang(0, 9, 41, a, R.gradde, 5);
    q.rect(-41, 9, 83, 1, R.gul[1]); q.rect(-1, -12, 2, 6, R.gul[2]); q.ellips(0, -12, 1, 1, R.gul[1]); q.px(-1, -13, R.gul[0]);
  }), cx, y);
  for (let k = 0; k < 11; k++) lampa(cx - 40 + k * 8, y + 9, o.t, k);
  // vimpeln i toppen
  const w = Math.floor(o.t * 5) % 2; r(cx + 1, y - 13 + w, 4, 2, 0x5a90dc); r(cx + 5, y - 13 + (1 - w), 2, 2, 0x3d6cb8);
}

// ---------- tekopparna ----------
const KOPP = [R.rosa, R.turk, R.gul, R.lila, R.mynta];
const koppBak = (i) => motiv('koppb' + i, 24, 12, 11, 6, (q) => { q.ellips(0, 0, 8, 3, KOPP[i][2]); q.ellips(0, 1, 7, 2, INNE); });
const koppFram = (i, v) => motiv(`koppf${i}${v}`, 30, 20, 15, 5, (q) => {
  const c = KOPP[i]; q.ellips(0, 10, 9, 2, R.gradde[1]); q.rect(-7, 10, 14, 1, R.gradde[0]); q.ellips(1, 11, 7, 1, R.gradde[2]);
  if (v !== 1) { const s = v === 2 ? -1 : 1; q.rect(s > 0 ? 8 : -11, 2, 4, 1, c[1]); q.rect(s > 0 ? 8 : -10, 6, 3, 1, c[2]); q.rect(s > 0 ? 11 : -11, 3, 1, 3, c[s > 0 ? 2 : 0]); }
  for (let j = 0; j < 9; j++) { const w = Math.round(8 - (j * j) / 16); for (let k = -w; k <= w; k++) { const topp = j < 3 && Math.abs(k) < 8 - (3 - j) * 0; if (topp && j < Math.round(Math.sqrt(1 - (k / 8.6) ** 2) * 3)) continue; const u = k / w; q.px(k, j, u < -0.55 ? c[0] : u > 0.5 ? c[2] : c[1]); } }
  for (let k = -6; k <= 6; k++) { q.px(k, 5 - Math.round(Math.abs(k) / 5), R.gradde[k < 3 ? 0 : 2]); }
  q.px(-2, 7, R.rod[1]); q.px(2, 7, R.rod[1]);
});
function tekopp(x, y, o) {
  const cx = x + 46, cy = y + 31, v = o.vinkel || 0, f = Math.floor(((v * 16 / PI2) % 2 + 2) % 2 * 4);
  lagg(motiv('tk:bas' + f, 98, 40, 49, 16, (q) => {
    q.skugga(2, 7, 43, 13, 0.3); q.platta(0, 0, 41, 13, 4, R.gradde, R.lila);
    for (let yy = -12; yy <= 12; yy++) for (let xx = -39; xx <= 39; xx++) { if ((xx * xx) / 1521 + (yy * yy) / 144 > 1) continue; const s = Math.floor((Math.atan2(yy * 3.1, xx) / PI2 + 1) * 16 - f / 4 + 32), in2 = (xx * xx) / 500 + (yy * yy) / 48 < 1; if (s % 2) q.px(xx, yy, in2 ? R.gul[0] : R.rosa[0]); else if (in2) q.px(xx, yy, R.gradde[0]); }
    for (let k = -5; k <= 5; k++) q.px(k * 7.4, Math.round(Math.sqrt(1 - (k / 5.7) ** 2) * 13) + 3, LAMPA);
  }), cx, cy);
  const k5 = [0, 1, 2, 3, 4].map((k) => { const a = v + k * PI2 / 5; return { k, x: Math.round(cx + Math.cos(a) * 29), y: Math.round(cy + Math.sin(a) * 8) - 6, z: Math.sin(a) }; });
  const en = (c) => {
    const guppa = o.kor ? Math.floor(o.t * 6 + c.k) % 2 : 0, yy = c.y - guppa; lagg(koppBak(c.k), c.x, yy);
    const n = Math.max(0, Math.min(2, Math.ceil(((o.aker || 0) - c.k) / 5)));
    for (let h = 0; h < n; h++) bild(akare(c.k * 4 + h * 3 + 1, o.kor && h === 0), c.x - 5 + h * 5 - (n > 1 ? 2 : 0), yy - 8);
    lagg(koppFram(c.k, Math.floor((v * 1.7 + c.k) % 3 + 3) % 3), c.x, yy);
  };
  k5.sort((a, b) => a.z - b.z); k5.filter((c) => c.z < 0.1).forEach(en);
  lagg(motiv('tk:kanna', 40, 36, 19, 30, (q) => {
    const c = R.turk; q.ellips(0, 0, 11, 3, R.gradde[2]); q.ellips(0, -8, 10, 8, c[1]); q.ellips(-2, -10, 7, 5, c[0]); q.ellips(0, -8, 7, 5, c[1]);
    for (let j = -8; j < 0; j++) q.rect(6 + (j > -5 ? 0 : 1), j, 3, 1, c[2]); q.rect(-8, -3, 16, 1, c[2]);
    for (let k = -8; k <= 8; k++) q.px(k, -8 + (k & 1), R.gradde[0]);
    q.rect(9, -11, 3, 2, c[1]); q.rect(11, -14, 2, 4, c[1]); q.rect(12, -15, 3, 1, c[0]); // pipen
    q.rect(-13, -13, 4, 1, c[1]); q.rect(-14, -12, 1, 6, c[0]); q.rect(-13, -6, 4, 1, c[2]); // handtaget
    q.ellips(0, -16, 6, 1, R.rosa[1]); q.rect(-4, -17, 6, 1, R.rosa[0]); q.ellips(0, -19, 1, 1, R.gul[1]); q.px(-5, -12, 0xfff8ec); q.px(-6, -11, 0xfff8ec);
  }), cx, cy - 1);
  for (let k = 0; k < 3; k++) { const a = (o.t * 0.7 + k / 3) % 1; if (a < 0.8) r(cx + 14 + Math.round(Math.sin(o.t * 2 + k * 2)), Math.round(cy - 18 - a * 12), a < 0.4 ? 2 : 1, 1, 0xfff8ec); }
  k5.filter((c) => c.z >= 0.1).forEach(en);
}

// ---------- pariserhjulet ----------
const GOND = [R.rod, R.gul, R.turk, R.lila, R.ora, R.bla, R.rosa, R.mynta];
const gondol = (i, guld, n) => motiv(`gond${i}${guld ? 'g' : ''}${n}`, 15, 15, 7, 2, (q) => {
  const c = guld ? R.gul : GOND[i]; q.rect(0, 0, 1, 2, R.sten[3]); q.rect(-3, 2, 7, 1, c[0]); q.rect(-4, 3, 9, 2, c[1]); q.rect(3, 3, 2, 2, c[2]); q.rect(-3, 5, 7, 3, INNE); q.px(-3, 5, R.vatten[0]);
  if (n) { q.rect(-1, 5, 3, 3, 0xf4c098); q.rect(-1, 5, 3, 1, i % 2 ? 0x54362a : 0xc87030); }
  q.rect(-4, 8, 9, 3, c[1]); q.rect(-4, 8, 9, 1, c[0]); q.rect(-3, 10, 7, 1, c[2]); q.rect(-1, 9, 3, 1, R.gradde[0]);
});
function hjul(x, y, o) {
  const cx = x + 46, cy = y + 16, G = o.guld, v = o.vinkel || 0, rad = 24;
  lagg(motiv('hj:bas', 96, 36, 48, 4, (q) => {
    q.skugga(2, 28, 38, 4, 0.3);
    q.lada(-30, 24, 60, 7, R.tra); for (let k = -26; k < 30; k += 6) q.rect(k, 25, 1, 5, R.tra[2]); q.rect(-30, 23, 60, 2, R.tra[0]);
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) q.rect(s * 27 + k * 3 - 5, 16, 1, 7, R.gradde[1]); q.rect(-32, 16, 11, 1, R.gradde[0]); q.rect(22, 16, 11, 1, R.gradde[0]);
    q.lada(-8, 27, 16, 5, R.sten); q.rect(-7, 29, 14, 1, R.sten[2]);
  }), cx, cy);
  const ben = (bak) => lagg(motiv('hj:ben' + bak, 60, 34, 30, 3, (q) => { const c = bak ? [R.bla[2], R.bla[2], R.bla[3]] : R.bla; for (const s of [-1, 1]) { const b = s * (bak ? 14 : 20); q.linje(s * 2, 0, b, 25, c[1]); q.linje(s * 2 - 1, 0, b - 1, 25, c[0]); q.linje(s * 2 + 1, 0, b + 1, 25, c[2]); } if (!bak) { q.rect(-13, 16, 27, 2, R.bla[1]); q.rect(-13, 16, 27, 1, R.bla[0]); q.rect(-22, 24, 5, 3, R.sten[1]); q.rect(18, 24, 5, 3, R.sten[1]); } }), cx, cy);
  ben(1);
  const f = Math.floor(((v / (Math.PI / 4)) % 1 + 1) % 1 * 10), a0 = f / 10 * Math.PI / 4;
  lagg(motiv(`hj:ring${f}${G ? 'g' : ''}`, 64, 64, 32, 32, (q) => {
    const c = G ? R.gul : R.gradde, e = G ? R.gul : R.rod;
    for (let k = 0; k < 8; k++) { const a = a0 + k * Math.PI / 4; q.linje(0, 0, Math.cos(a) * 23, Math.sin(a) * 23, k % 2 ? e[1] : c[2]); const b = a + Math.PI / 8; q.linje(Math.cos(a) * 11, Math.sin(a) * 11, Math.cos(b) * 19, Math.sin(b) * 19, c[3]); q.linje(Math.cos(a + Math.PI / 4) * 11, Math.sin(a + Math.PI / 4) * 11, Math.cos(b) * 19, Math.sin(b) * 19, c[3]); }
    for (let s = 0; s < 320; s++) { const a = s / 320 * PI2, l = Math.cos(a) + Math.sin(a); q.px(Math.cos(a) * 24, Math.sin(a) * 24, l < 0 ? c[0] : c[1]); q.px(Math.cos(a) * 23, Math.sin(a) * 23, l < 0 ? c[1] : c[2]); q.px(Math.cos(a) * 19, Math.sin(a) * 19, l < 0 ? c[1] : c[2]); q.px(Math.cos(a) * 11, Math.sin(a) * 11, e[1]); }
  }), cx, cy);
  for (let k = 0; k < 16; k++) { const a = a0 + k * Math.PI / 8; lampa(cx + Math.round(Math.cos(a) * 21), cy + Math.round(Math.sin(a) * 21), o.t, k); }
  ben(0);
  lagg(motiv('hj:nav', 16, 16, 7, 7, (q) => { q.ellips(0, 0, 5, 5, R.gul[1]); q.ellips(-1, -1, 3, 3, R.gul[0]); q.ellips(0, 0, 2, 2, R.rod[1]); q.px(-1, -1, R.rod[0]); }), cx, cy);
  for (let k = 0; k < 8; k++) { const a = v + k * Math.PI / 4; lagg(gondol(k, G, k < (o.aker || 0) ? 1 : 0), cx + Math.round(Math.cos(a) * rad), cy + Math.round(Math.sin(a) * rad) - 1); }
}

// ---------- spår med tåg: bergbanan, drakbergbanan ----------
function raler(q, b, ral, slip) {
  b.forEach((s, i) => { const nx = -Math.sin(s.a), ny = Math.cos(s.a); if (i % 7 === 0) for (let k = -2; k <= 2; k++) q.px(s.x + nx * k, s.y + ny * k, slip); });
  b.forEach((s) => { const nx = -Math.sin(s.a), ny = Math.cos(s.a), u = ny > 0 ? 1 : -1; q.px(s.x - nx * u, s.y - ny * u, ral[0]); q.px(s.x + nx * u, s.y + ny * u, ral[2]); q.px(s.x, s.y, ral[1]); });
}
const vagn = (typ, i) => (q) => {
  if (typ === 'd') { const c = R.gul; q.rect(1, 3, 10, 4, c[1]); q.rect(1, 3, 10, 1, c[0]); q.rect(1, 6, 10, 1, c[2]); q.rect(3, 5, 6, 1, R.rod[1]); q.rect(2, 7, 2, 1, INNE); q.rect(8, 7, 2, 1, INNE); if (!i) { q.rect(11, 4, 2, 3, R.ora[1]); q.px(12, 4, R.ora[0]); } return; }
  const c = [R.bla, R.gul, R.turk][i % 3]; q.rect(1, 3, 9, 4, c[1]); q.rect(1, 3, 9, 1, c[0]); q.rect(1, 6, 9, 1, c[2]); q.rect(1, 5, 9, 1, R.gradde[0]); q.rect(2, 7, 2, 1, INNE); q.rect(7, 7, 2, 1, INNE); if (!i) { q.rect(10, 4, 2, 3, c[2]); q.px(11, 5, LAMPA); }
};
function tag(x, y, b, s, typ, n, steg, o) {
  for (let k = n - 1; k >= 0; k--) {
    const u = vidBana(b, s - k * steg), over = Math.cos(u.a) >= -0.15, a = u.a, nx = Math.sin(a), ny = -Math.cos(a), h = over ? 1 : -1;
    const w = 13, c = vriden('vagn' + typ + k % 3 + (k ? '' : 'f'), w, 9, vagn(typ, k), over ? a : a + Math.PI, !over);
    const vx = x + u.x + nx * 3 * h, vy = y + u.y + ny * 3 * h;
    if (k * 2 < (o.aker || 0)) bild(akare(k * 5 + 3, o.kor), Math.round(vx + nx * 4 * h) - 5, Math.round(vy + ny * 4 * h) - 7);
    bild(c, Math.round(vx - c.width / 2), Math.round(vy - c.height / 2));
  }
}
const varv = (o, n) => { const f = o.kor ? o.fas || 0 : 0; return (f * f * (3 - 2 * f)) * n; };
const BERG = [[24, 42], [40, 42], [52, 42], [63, 39], [69, 30], [63, 21], [54, 23], [52, 32], [59, 40], [72, 42], [84, 39], [87, 28, 36], [80, 10, 36], [70, -7, 36], [60, 0, 35], [50, 18, 35], [42, 21, 35], [34, 7, 35], [27, 2, 35], [19, 12, 35], [11, 22, 36], [5, 31, 38], [8, 40]];
function bergbana(x, y, o) {
  const b = bana('berg', BERG);
  lagg(motiv('berg:spar', 100, 72, 4, 14, (q) => {
    q.skugga(47, 42, 45, 8, 0.24);
    const g = R.gradde;
    // träverket under backarna
    b.forEach((s, i) => { if (s.m == null || i % 8) return; const x0 = Math.round(s.x), y0 = Math.round(s.y) + 2; if (s.m - y0 < 3) return; q.rect(x0, y0, 1, s.m - y0 + 1, g[1]); q.rect(x0 + 1, y0, 1, s.m - y0 + 1, g[3]); });
    for (const yy of [6, 15, 24, 32]) { let i0 = null; for (let xx = 6; xx < 90; xx++) { const s = b.filter((k) => k.m != null && Math.abs(k.x - xx) < 0.8)[0]; if (s && s.y + 2 < yy) { q.px(xx, yy, g[2]); if ((xx + yy) % 9 < 1 && yy < 32) q.linje(xx, yy, xx + 7, Math.min(yy + 8, 35), g[3]); i0 = xx; } } void i0; }
    // buskar innanför
    for (const [bx, by] of [[20, 35], [78, 36], [42, 34]]) { q.ellips(bx, by, 5, 3, R.gron[2]); q.ellips(bx - 1, by - 1, 3, 2, R.gron[1]); q.px(bx - 2, by - 2, R.gron[0]); }
    raler(q, b, R.rod, R.tra[3]);
  }), x, y);
  const s = varv(o, 2) + 0.055;
  tag(x, y, b, s, 'b', 3, 0.036, o);
  // stationen framför
  lagg(motiv('berg:stn', 48, 34, 4, 4, (q) => {
    q.rect(2, 12, 2, 14, R.gradde[1]); q.rect(33, 12, 2, 14, R.gradde[2]); q.lada(0, 24, 38, 5, R.tra); q.rect(0, 26, 38, 1, R.tra[2]);
    for (let k = 1; k < 38; k += 5) q.rect(k, 24, 1, 5, R.tra[2]);
    q.markis(-2, 5, 41, 7, R.rod, R.gradde, 5); q.lada(9, -1, 19, 7, R.gul); q.linje(12, 3, 16, 1, R.rod[2]); q.linje(16, 1, 20, 4, R.rod[2]); q.linje(20, 4, 24, 1, R.rod[2]);
  }), x + 3, y + 21);
  if (o.kor === false) lampa(x + 5, y + 33, o.t, 0);
  // flaggan på högsta toppen
  const w = Math.floor(o.t * 5) % 2; r(x + 70, y - 13, 1, 5, 0x7c4a2a); r(x + 71, y - 13 + w, 4, 2, 0xf6d050);
}
const DRAK = [[92, 60], [112, 60], [134, 60], [154, 58], [168, 50], [172, 36, 56], [164, 14, 54], [152, 0, 53], [140, 8, 53], [130, 28, 53], [120, 34, 53], [110, 24, 53], [100, 12, 53], [90, 16, 53], [80, 32, 53], [70, 33, 53], [60, 14, 53], [48, -4, 53], [36, 2, 53], [26, 22, 54], [16, 38, 56], [8, 50], [16, 59], [40, 60], [66, 60]];
function drake(x, y, o) {
  const b = bana('drake', DRAK, 900), G = R.gron, lila = R.lila;
  lagg(motiv('drake:kropp', 224, 90, 6, 16, (q) => {
    q.skugga(104, 58, 100, 9, 0.26);
    // stöden: klor av sten under ryggen
    b.forEach((s, i) => { if (s.m == null || i % 24) return; const x0 = Math.round(s.x); q.rect(x0 - 1, s.y + 6, 3, s.m - s.y - 5, R.mork[2]); q.rect(x0 - 1, s.y + 6, 1, s.m - s.y - 5, R.mork[0]); q.rect(x0 - 3, s.m, 7, 2, R.mork[1]); });
    // ryggen: buken, fjällen och taggarna
    const rygg = b.filter((s) => s.m != null);
    rygg.forEach((s, i) => { const nx = -Math.sin(s.a), ny = Math.cos(s.a), u = ny < 0 ? 1 : -1; for (let k = -2; k <= 7; k++) q.px(s.x - nx * k * u, s.y - ny * k * u, k > 5 ? 0xf6e0a0 : k > 4 ? 0xd8b060 : k > 3 ? G[3] : (Math.floor(i / 5) + k) % 3 === 0 ? G[0] : G[1]); });
    rygg.forEach((s, i) => { if (i % 5) return; const nx = -Math.sin(s.a), ny = Math.cos(s.a), u = ny < 0 ? 1 : -1; q.px(s.x - nx * 6 * u, s.y - ny * 6 * u, 0xc89a50); q.px(s.x - nx * 3 * u, s.y - ny * 3 * u, G[2]); });
    rygg.forEach((s, i) => { if (i % 22 !== 6) return; const nx = -Math.sin(s.a), ny = Math.cos(s.a), u = ny < 0 ? -1 : 1; const bx = s.x - nx * 3 * u, by = s.y - ny * 3 * u; for (let k = 0; k < 5; k++) { const w = 2 - k / 2; for (let j = -w; j <= w; j++) q.px(bx - nx * k * u + Math.cos(s.a) * j, by - ny * k * u + Math.sin(s.a) * j, k < 3 ? R.ora[1] : R.gul[1]); } });
    // svansen längst till vänster
    q.linje(9, 48, 1, 38, G[2]); q.linje(9, 47, 1, 37, G[1]); q.linje(10, 47, 2, 37, G[0]); q.rita(['..r..', '.rrr.', 'rrrro', '.rro.', '..o..'], -2, 32, { r: R.ora[1], o: R.ora[2] });
    raler(q, b, R.rod, R.gul[2]);
  }), x, y);
  tag(x, y, b, varv(o, 2) + 0.03, 'd', 5, 0.0185, o);
  // stationen
  lagg(motiv('drake:stn', 60, 40, 6, 6, (q) => {
    q.rect(3, 12, 2, 16, lila[1]); q.rect(42, 12, 2, 16, lila[2]); q.lada(0, 27, 48, 5, R.tra); for (let k = 2; k < 48; k += 5) q.rect(k, 27, 1, 5, R.tra[2]);
    q.markis(-3, 4, 54, 8, lila, R.gul, 6); q.rect(-3, 3, 54, 1, R.gul[1]);
    for (const s of [0, 1]) q.rita(s ? ['..o', '.oo', 'oo.'] : ['o..', 'oo.', '.oo'], s ? 49 : -4, 0, { o: R.gul[2] });
  }), x + 82, y + 35);
  // huvudet: horn, öga med glöd, käke med tänder
  const gap = o.kor ? Math.floor(o.t * 2) % 2 : 0;
  lagg(motiv('drake:huvud' + gap, 60, 56, 30, 30, (q) => {
    q.skugga(4, 21, 20, 3, 0.3);
    // halsen
    for (let k = 0; k < 20; k++) { const hx = -14 + k * 0.5, w = 8; q.rect(hx - w / 2, k, w + 4, 2, k % 4 < 2 ? G[1] : G[2]); q.rect(hx + 6, k, 3, 2, k % 3 ? 0xf6e0a0 : 0xd8b060); }
    // underkäken
    q.rect(-6, 9 + gap * 2, 26, 4, G[2]); q.rect(-6, 12 + gap * 2, 24, 1, G[3]); q.rect(-2, 7 + gap * 2, 20, 2, R.rod[2]); for (let k = 0; k < 5; k++) { q.px(2 + k * 4, 7 + gap * 2, 0xfff8ec); q.px(2 + k * 4, 8 + gap * 2, 0xfff8ec); }
    // överkäken och pannan
    q.ellips(-4, -2, 12, 9, G[1]); q.rect(0, -3, 23, 9, G[1]); q.rect(2, -4, 18, 1, G[0]); q.ellips(-6, -6, 7, 4, G[0]); q.rect(0, 5, 23, 1, G[2]); q.ellips(18, -4, 4, 2, G[1]); q.rect(15, -6, 4, 1, G[0]);
    q.rect(0, 5 + (gap ? 1 : 0), 22, 1, G[3]); for (let k = 0; k < 5; k++) { q.px(3 + k * 4, 6, 0xfff8ec); q.px(4 + k * 4, 6, 0xf0e4cc); q.px(3 + k * 4, 7, 0xfff8ec); }
    q.rect(20, -3, 2, 1, INNE); q.px(16, -3, G[3]);
    // ögat
    q.rect(-1, -7, 7, 1, G[3]); q.rect(0, -6, 6, 4, LAMPA); q.rect(3, -6, 2, 4, OGA); q.px(3, -6, 0xfff8ec); q.rect(0, -3, 6, 1, R.gul[2]);
    // hornen och nackkammen
    for (const [hx, hy] of [[-8, -9], [-2, -10]]) { q.linje(hx, hy, hx - 7, hy - 7, R.gul[1]); q.linje(hx + 1, hy, hx - 6, hy - 7, R.gul[2]); q.linje(hx + 2, hy, hx - 5, hy - 6, R.gul[3]); }
    for (let k = 0; k < 4; k++) { q.rect(-19 - (k % 2), -4 + k * 5, 4, 3, R.ora[1]); q.px(-20 - (k % 2), -5 + k * 5, R.ora[0]); }
    q.px(-10, 0, G[0]); q.px(-7, 2, G[2]); q.px(-12, 3, G[2]); q.px(-3, 3, G[2]);
  }), x + 188, y + 38);
  if (o.kor) { const e = (o.t * 1.2) % 2; if (e < 1) for (let i = 0; i < 9; i++) { const f = (i / 9 + o.t * 3) % 1; r(x + 206 + f * 14, y + 42 + Math.round(Math.sin(i * 5) * (1 + f * 3)), 2, 2, f < 0.35 ? 0xfff0a0 : f < 0.7 ? 0xf08a50 : 0xc23e3a); } }
  else for (let k = 0; k < 3; k++) { const f = (o.t * 0.5 + k / 3) % 1; r(x + 208 + Math.round(Math.sin(f * 6) * 2), y + 33 - f * 14, f < 0.5 ? 2 : 1, f < 0.5 ? 2 : 1, 0xe4d2b0); }
}

// ---------- radiobilarna ----------
const RB = [R.rod, R.bla, R.gul, R.mynta, R.rosa, R.lila];
const rbil = (i, v) => motiv(`rb${i}${v}`, 18, 14, 9, 7, (q) => {
  const c = RB[i]; q.rect(-6, 0, 12, 5, c[1]); q.rect(-5, -1, 10, 1, c[0]); q.rect(-7, 1, 14, 3, c[1]); q.rect(-7, 4, 14, 1, INNE); q.rect(-6, 5, 12, 1, INNE);
  if (v === 0) { q.rect(2, -1, 4, 3, c[0]); q.rect(6, 2, 1, 1, LAMPA); q.rect(-3, -1, 4, 2, INNE); } else { q.rect(-3, -2, 6, 2, INNE); q.rect(-3, 1, 6, 1, R.gradde[0]); q.px(-5, 2, LAMPA); q.px(4, 2, LAMPA); }
  q.rect(5, 3, 1, 1, c[2]);
});
function radiobil(x, y, o) {
  lagg(motiv('rb:golv', 96, 60, 2, 4, (q) => {
    q.skugga(47, 46, 45, 5, 0.3);
    q.rect(1, 4, 90, 42, R.metall[3]); for (let yy = 5; yy < 45; yy++) for (let xx = 2; xx < 90; xx++) q.px(xx, yy, ((xx >> 3) + (yy >> 2) * 0 + ((yy / 6) | 0)) % 2 ? 0x74808c : 0x6a7682);
    for (let k = 0; k < 5; k++) q.linje(12 + k * 17, 14, 4 + k * 17, 40, 0x8c98a4);
    q.rect(1, 13, 90, 3, R.rod[1]); for (let k = 0; k < 90; k += 10) q.rect(1 + k, 13, 5, 3, R.gradde[0]); q.rect(1, 16, 90, 1, 0x4c5660);
    q.rect(1, 4, 90, 9, R.mork[2]); for (let k = 3; k < 90; k += 6) q.linje(k, 4, k + 6, 12, R.mork[1]);
  }), x, y);
  const t = (o.kor ? o.t : 0.7), bs = [];
  for (let k = 0; k < 6; k++) bs.push({ k, bx: x + 46 + Math.sin(t * (0.9 + k * 0.17) + k * 2.1) * 33, by: y + 30 + Math.cos(t * (1.1 + k * 0.13) + k * 1.3) * 9, v: Math.floor(t * (0.8 + k * 0.1) + k) % 3 });
  bs.sort((a, b) => a.by - b.by);
  for (const c of bs) {
    const bx = Math.round(c.bx), by = Math.round(c.by); r(bx - 6, by + 5, 13, 2, 0x4c5660);
    if (c.k < (o.aker || 0)) bild(akare(c.k * 7 + 4), bx - (c.v ? 5 : 6), by - 9);
    lagg(rbil(c.k, c.v ? 1 : 0), bx, by);
    const px0 = bx + (c.v === 2 ? 6 : -6); r(px0, y + 12, 1, by - y - 12, 0x909ca4);
    if (o.kor && blink(o.t * 2, c.k * 5, 7)) { r(px0 - 1, y + 11, 3, 1, 0xffffe8); r(px0, y + 10, 1, 4, 0xfff0a0); }
  }
  lagg(motiv('rb:tak', 100, 64, 4, 16, (q) => {
    for (const bx of [0, 89]) q.cyl(bx, 4, 3, 43, R.bla);
    q.markis(-3, -4, 98, 9, R.bla, R.gradde, 7); q.rect(-3, -5, 98, 1, R.gul[1]);
    q.lada(30, -12, 32, 12, R.rod); q.rect(31, -11, 30, 1, R.rod[0]);
    q.rita(['......s.....', '...hh.s.....', '..hkkhs.....', '.gggggggggg.', 'ggggggggggoo', 'gwggggggggoo', 'kkkkkkkkkkkk', '.kkkkkkkkkk.'], 40, -10, { g: R.gul[1], h: R.gradde[0], w: 0xfff8ec, o: R.gul[2], k: INNE, s: R.metall[1] });
    q.rect(1, 44, 90, 4, R.rod[2]); q.rect(1, 44, 90, 1, R.rod[0]); for (let k = 0; k < 90; k += 10) q.rect(1 + k, 45, 5, 2, R.gradde[1]);
  }), x, y);
  for (let k = 0; k < 8; k++) lampa(x + 31 + k * 4, y - 11 + (k % 2) * 10, o.t, k);
}

// ---------- stockrännan ----------
const STOCK = [[58, 43], [72, 43], [84, 40], [88, 30, 36], [82, 14, 36], [72, 0, 36], [62, -5, 36], [54, 1, 36], [42, 14, 36], [30, 26, 36], [20, 33], [9, 35], [5, 39], [12, 44], [28, 44], [44, 43]];
function stock(x, y, o) {
  const b = bana('stock', STOCK, 420);
  lagg(motiv('stock:ranna', 104, 72, 6, 16, (q) => {
    q.skugga(47, 43, 45, 7, 0.26);
    // klippan
    for (let j = 0; j < 40; j++) { const w = 8 + j * 0.62 + (j % 7 < 3 ? 1 : 0); for (let k = -w; k < w; k++) { const u = k / w, h = window.ARK.hash((k + 90) >> 2, j >> 2, 3); q.px(64 + k + j * 0.06, -2 + j, u < -0.4 ? (h > 0.5 ? R.sten[0] : R.sten[1]) : u < 0.35 ? (h > 0.55 ? R.sten[1] : R.sten[2]) : h > 0.5 ? R.sten[2] : R.sten[3]); } }
    for (const [mx, my, w] of [[50, 24, 5], [74, 12, 6], [70, 28, 7], [60, 8, 4]]) { q.ellips(mx, my, w, 1, R.gron[1]); q.rect(mx - w + 1, my - 1, w, 1, R.gron[0]); }
    // timret under rännan
    b.forEach((s, i) => { if (s.m == null || i % 9) return; const x0 = Math.round(s.x), y0 = Math.round(s.y) + 3; if (s.m - y0 < 2) return; q.rect(x0, y0, 2, s.m - y0 + 1, R.tra[2]); q.rect(x0, y0, 1, s.m - y0 + 1, R.tra[1]); });
    // rännan med vatten
    b.forEach((s) => { const nx = -Math.sin(s.a), ny = Math.cos(s.a); for (let k = -4; k <= 4; k++) { const kant = Math.abs(k) >= 3; q.px(s.x + nx * k, s.y + ny * k, kant ? (k * ny < 0 || (Math.abs(ny) < 0.3 && k * nx < 0) ? R.tra[0] : R.tra[2]) : R.vatten[1]); q.px(s.x + nx * k + 0.5, s.y + ny * k + 0.5, kant ? R.tra[2] : R.vatten[1]); } });
    b.forEach((s, i) => { if (i % 9 < 4) q.px(s.x, s.y, R.vatten[0]); });
    // dammen där båten plaskar
    q.ellips(14, 35, 15, 7, R.sten[2]); q.ellips(14, 34, 15, 7, R.sten[1]); q.ellips(14, 35, 12, 5, R.vatten[2]); q.ellips(13, 34, 10, 4, R.vatten[1]); q.rect(8, 33, 5, 1, R.vatten[0]); q.rect(15, 36, 4, 1, R.vatten[0]);
    // granarna
    for (const [gx, gy] of [[36, 37], [46, 40], [78, 38], [30, 8 + 28]]) { q.rect(gx, gy, 2, 3, R.tra[3]); for (let j = 0; j < 12; j++) { const w = Math.floor((j % 4) + j / 3); q.rect(gx - w, gy - 12 + j, w * 2 + 2, 1, j % 4 === 3 ? R.gron[3] : R.gron[2]); q.rect(gx - w, gy - 12 + j, Math.max(1, w), 1, R.gron[1]); } }
  }), x, y);
  // vattnet rinner
  for (let i = 0; i < b.length; i += 28) { const s = vidBana(b, (i / b.length + o.t * 0.06) % 1); p(Math.round(x + s.x), Math.round(y + s.y), 0xfff8ec); }
  const s = varv(o, 2) + 0.0, u = vidBana(b, s), h = Math.cos(u.a) >= 0;
  const bat = vriden('stockbat', 18, 10, (q) => { q.rect(1, 3, 15, 5, R.tra[1]); q.rect(2, 2, 13, 1, R.tra[0]); q.rect(2, 7, 13, 1, R.tra[3]); q.rect(4, 5, 5, 1, R.tra[2]); q.rect(11, 6, 4, 1, R.tra[2]); q.rect(15, 3, 2, 5, 0xf2dca0); q.px(16, 5, R.tra[2]); }, h ? u.a : u.a + Math.PI, !h);
  for (let k = 0; k < Math.min(3, Math.ceil((o.aker || 0) / 2)); k++) bild(akare(k * 5 + 7, o.kor && u.a > 1), Math.round(x + u.x - 9 + k * 5), Math.round(y + u.y - 12 + (h ? 1 : -1) * Math.sin(u.a) * (k - 1) * 4));
  bild(bat, Math.round(x + u.x - bat.width / 2), Math.round(y + u.y - 2 - bat.height / 2));
  const f = ((s % 1) + 1) % 1;
  if (o.kor && f > 0.6 && f < 0.75) for (let i = 0; i < 14; i++) { const a = (f - 0.6) / 0.15, d = i - 6.5; r(x + 15 + d * (1 + a * 1.4), y + 32 - Math.sin(a * Math.PI) * (12 - Math.abs(d)), 2, 2, i % 2 ? 0xfff8ec : 0xa8e4f0); }
  lagg(motiv('stock:stn', 44, 34, 4, 4, (q) => { q.rect(2, 10, 2, 16, R.tra[1]); q.rect(29, 10, 2, 16, R.tra[2]); q.lada(0, 24, 34, 5, R.tra); for (let k = 3; k < 34; k += 5) q.rect(k, 24, 1, 5, R.tra[2]); q.markis(-2, 4, 38, 7, R.gron, R.gradde, 5); q.lada(9, -2, 16, 7, R.tra); q.rect(12, 1, 10, 1, R.vatten[0]); q.rect(13, 2, 8, 1, R.vatten[1]); }), x + 42, y + 20);
}

// ---------- spökhuset ----------
function spokhus(x, y, o) {
  lagg(motiv('sp:hus', 100, 72, 4, 16, (q) => {
    const L = R.lila, M = R.mork;
    q.skugga(46, 46, 42, 5, 0.34);
    // tornet
    q.lada(60, 0, 17, 47, M); for (let yy = 3; yy < 46; yy += 4) q.rect(61, yy, 15, 1, M[2]);
    for (let j = 0; j < 14; j++) { const w = Math.round(j * 0.8); q.rect(68 - w, -14 + j, w * 2 + 1, 1, j % 4 === 3 ? L[3] : L[2]); q.rect(68 - w, -14 + j, Math.max(1, w >> 1), 1, j % 4 === 3 ? L[2] : L[1]); } q.rect(57, 0, 23, 2, L[3]); q.rect(68, -16, 1, 3, R.gul[2]);
    // huvudbyggnaden
    q.lada(18, 14, 44, 33, M); for (let xx = 22; xx < 61; xx += 4) q.rect(xx, 15, 1, 31, M[2]);
    for (let j = 0; j < 16; j++) { const a = 14 + Math.max(0, 14 - j), w = 52 - Math.max(0, 14 - j) * 1.4; q.rect(a, j, w, 1, j % 4 === 3 ? L[3] : L[2]); for (let k = (j >> 2) % 2 * 3; k < w; k += 6) q.px(a + k, j, j % 4 === 3 ? L[3] : L[1]); } q.rect(13, 15, 54, 2, M[3]); q.rect(13, 15, 54, 1, L[1]);
    // gaveln med det runda fönstret
    for (let j = 0; j < 14; j++) q.rect(39 - j, -3 + j, j * 2 + 1, 1, M[1]); for (let j = 0; j < 15; j++) { q.rect(38 - j, -4 + j, 2, 1, L[1]); q.rect(39 + j, -4 + j, 2, 1, L[3]); }
    q.lada(20, -6, 5, 10, R.sten); q.rect(19, -7, 7, 2, R.sten[2]);
    // verandan
    q.rect(24, 29, 31, 2, L[1]); q.rect(24, 31, 31, 1, L[3]); q.rect(25, 32, 2, 14, L[0]); q.rect(52, 32, 2, 14, L[1]);
    // porten
    q.rect(34, 33, 11, 14, 0x1a1224); q.rect(35, 32, 9, 1, 0x1a1224); q.rect(33, 33, 1, 14, R.tra[2]); q.rect(45, 33, 1, 14, R.tra[3]); q.rect(33, 46, 13, 2, R.sten[2]);
    // fönstren
    for (const [fx, fy, w, h] of [[22, 19, 7, 8], [51, 19, 7, 8], [27, 34, 5, 6], [65, 9, 7, 9], [65, 27, 7, 8]]) { q.rect(fx - 1, fy - 1, w + 2, h + 2, R.tra[3]); q.rect(fx, fy, w, h, R.gul[1]); q.rect(fx, fy, 2, 2, R.gul[0]); q.rect(fx + (w >> 1), fy, 1, h, R.tra[3]); q.rect(fx, fy + (h >> 1), w, 1, R.tra[3]); }
    q.ellips(39, 6, 3, 3, R.gul[1]); q.rect(39, 3, 1, 7, R.tra[3]); q.rect(36, 6, 7, 1, R.tra[3]);
    q.linje(20, 24, 31, 30, R.tra[2]); // en lös bräda
    // det döda trädet, gravstenar, pumpor och staket
    const T = R.tra[4]; q.rect(6, 18, 3, 29, T); q.rect(6, 18, 1, 29, R.tra[3]); q.linje(7, 26, 0, 16, T); q.linje(8, 22, 14, 12, T); q.linje(3, 21, 1, 24, T); q.linje(11, 17, 15, 18, T); q.linje(7, 18, 5, 10, T);
    for (const [gx, gy] of [[80, 38], [86, 41]]) { q.rect(gx, gy, 5, 7, R.sten[1]); q.rect(gx + 1, gy - 1, 3, 1, R.sten[0]); q.rect(gx + 4, gy, 1, 7, R.sten[2]); q.rect(gx + 1, gy + 2, 3, 1, R.sten[3]); }
    for (const [bx, by] of [[15, 45], [57, 46]]) { q.ellips(bx, by, 4, 3, R.ora[2]); q.ellips(bx - 1, by - 1, 2, 2, R.ora[1]); q.px(bx, by - 4, R.gron[2]); q.px(bx - 2, by - 1, LAMPA); q.px(bx + 1, by - 1, LAMPA); q.rect(bx - 2, by + 1, 4, 1, LAMPA); }
  }), x, y);
  // ljuset i fönstren flackar
  if (blink(o.t, 1, 7)) r(x + 66, y + 10, 6, 7, 0xa87020);
  // vagnen som åker in och ut ur porten
  if (o.kor) { const f = (o.fas * 4) % 1, vx = f < 0.5 ? 82 - f * 86 : 39, inne = f > 0.45 && f < 0.6; if (!inne && f < 0.5) { bild(akare(3), Math.round(x + vx) - 5, y + 34); lagg(motiv('sp:vagn', 18, 12, 9, 3, (q) => { q.rect(-6, 0, 12, 5, R.rod[1]); q.rect(-6, 0, 12, 1, R.rod[0]); q.rect(-6, 4, 12, 1, R.rod[2]); q.rect(-4, 5, 2, 2, INNE); q.rect(3, 5, 2, 2, INNE); }), Math.round(x + vx), y + 42); } }
  // spöket svävar, ögonen lyser i porten, fladdermössen
  const a = o.t * (o.kor ? 1.5 : 0.6), sx = Math.round(x + 40 + Math.cos(a) * 34), sy = Math.round(y + 4 + Math.sin(a * 2) * 5);
  lagg(motiv('sp:spoke', 18, 20, 8, 8, (q) => { q.ellips(0, 0, 5, 6, 0xfff8ec); q.rect(-5, 0, 11, 7, 0xfff8ec); for (const k of [-5, -1, 3]) q.rect(k, 7, 2, 2, 0xfff8ec); q.rect(4, -1, 2, 8, 0xe0dce8); q.rect(-3, 3, 8, 1, 0xf0ece8); q.rect(-3, -2, 2, 3, OGA); q.rect(1, -2, 2, 3, OGA); q.px(-3, -2, 0xfff8ec); q.px(1, -2, 0xfff8ec); q.rect(-1, 2, 2, 2, 0x52307c); q.px(-4, 1, 0xf6a0c0); q.px(4, 1, 0xf6a0c0); q.rect(-7, 1, 2, 2, 0xfff8ec); q.rect(6, 1, 2, 2, 0xe0dce8); }), sx, sy);
  if (!blink(o.t, 0, 9)) { p(x + 37, y + 38, 0xa8d65a); p(x + 41, y + 38, 0xa8d65a); }
  for (let k = 0; k < 2; k++) { const bx = Math.round(x + 20 + k * 46 + Math.sin(o.t * 1.3 + k * 2) * 12), by = Math.round(y - 8 + Math.cos(o.t * 1.9 + k) * 4), v = Math.floor(o.t * 7 + k) % 2; r(bx - 1, by, 3, 2, 0x281e36); r(bx - 4, by - v, 3, 1, 0x281e36); r(bx + 2, by - v, 3, 1, 0x281e36); }
}

// ---------- rymdraketen ----------
const RK = [R.rod, R.gul, R.bla, R.mynta, R.lila, R.ora];
const raketBat = (i) => motiv('rk:bat' + i, 22, 14, 10, 7, (q) => { const c = RK[i]; q.rect(-6, -2, 12, 5, R.metall[1]); q.rect(-6, -2, 12, 1, R.metall[0]); q.rect(-6, 2, 12, 1, R.metall[2]); q.rect(6, -1, 2, 3, c[1]); q.px(8, 0, c[2]); q.rect(-6, 0, 12, 1, c[1]); q.rita(['cc..', '.cc.', '..cc'], -8, -5, { c: c[1] }); q.rita(['..cc', '.cc.', 'cc..'], -8, 3, { c: c[2] }); q.rect(-1, -3, 5, 1, R.vatten[0]); });
function raket(x, y, o) {
  const cx = x + 46, cy = y + 36;
  lagg(motiv('rk:bas', 98, 34, 49, 14, (q) => { q.skugga(2, 5, 42, 9, 0.3); q.platta(0, 0, 38, 8, 5, R.metall, R.bla); q.ellips(0, 0, 28, 5, R.metall[2]); q.ellips(0, 0, 26, 4, R.metall[1]); for (let k = -5; k <= 5; k++) q.px(k * 7, Math.round(Math.sqrt(1 - (k / 5.6) ** 2) * 8) + 3, LAMPA); q.ellips(0, -1, 10, 3, R.gul[2]); q.ellips(0, -2, 10, 3, R.gul[1]); }), cx, cy);
  const v = o.vinkel || 0, lyft = o.kor ? 7 + Math.sin(o.t * 2) * 3 : 0;
  const l = [0, 1, 2, 3, 4, 5].map((k) => { const a = v + k * PI2 / 6; return { k, z: Math.sin(a), h: Math.cos(a), x: Math.round(cx + Math.cos(a) * 32), y: Math.round(cy - 6 + Math.sin(a) * 7 - lyft - (o.kor ? Math.sin(o.t * 3 + k * 2) * 2 : 0)) }; }).sort((a, b) => a.z - b.z);
  const en = (q) => {
    for (let i = 0; i <= 12; i++) { const xx = Math.round(cx + (q.x - cx) * i / 12), yy = Math.round(cy - 14 + (q.y - cy + 14) * i / 12); r(xx, yy, 2, 1, 0xc0c8c8); r(xx, yy + 1, 2, 1, 0x5c6874); }
    if (q.k < (o.aker || 0)) bild(akare(q.k * 5 + 1), q.x - 4, q.y - 10);
    const m = raketBat(q.k), sp = q.z > 0; bild(m.c, q.x - (sp ? 12 : 10), q.y - 7, sp);
    if (o.kor) { const e = Math.floor(o.t * 10 + q.k) % 3; r(q.x + (sp ? 7 : -9 - e), q.y - 1, 2 + e, 3, e ? 0xf6d050 : 0xf08a50); }
  };
  l.filter((q) => q.z <= 0).forEach(en);
  // den stora raketen i mitten
  lagg(motiv('rk:stor', 34, 62, 16, 54, (q) => {
    q.rita(['r....', 'rr...', 'rrr..', 'rrrr.', 'rrrrd', 'rrrdd', 'rr..d'], -13, -10, { r: R.rod[1], d: R.rod[2] }); q.rita(['....d', '...dd', '..rdd', '.rrdd', 'rrrdd', 'rr.dd', 'r...d'], 7, -10, { r: R.rod[2], d: R.rod[3] });
    for (let j = 0; j < 44; j++) { const w = j < 12 ? Math.round(Math.sqrt(j / 12) * 7) : j > 36 ? 7 - ((j - 36) >> 2) : 7; for (let k = -w; k <= w; k++) { const u = k / (w + 0.5), c = j < 11 ? R.rod : R.gradde; q.px(k, -46 + j, u < -0.4 ? c[0] : u < 0.45 ? c[1] : c[2]); } }
    q.rect(-7, -35, 15, 1, R.gul[1]); q.rect(-7, -12, 15, 3, R.rod[1]); q.rect(3, -12, 5, 3, R.rod[2]);
    q.ellips(0, -28, 4, 4, R.gul[2]); q.ellips(0, -28, 3, 3, R.vatten[2]); q.ellips(-1, -29, 1, 1, R.vatten[0]); q.ellips(0, -18, 2, 2, R.gul[2]); q.ellips(0, -18, 1, 1, R.vatten[1]);
    q.rect(-4, -2, 9, 3, R.metall[3]); q.rect(-4, -2, 9, 1, R.metall[1]); q.rect(0, -50, 1, 4, R.metall[2]); q.px(0, -51, LAMPA);
  }), cx, cy - 1);
  l.filter((q) => q.z > 0).forEach(en);
  for (let k = 0; k < 5; k++) if (blink(o.t * 0.6, k, 4)) { const sx = x + 5 + k * 20, sy = y - 6 + (k % 2) * 8; if (Math.abs(sx - cx) > 9) { p(sx, sy, 0xfff8ec); p(sx - 1, sy, LAMPA); p(sx + 1, sy, LAMPA); p(sx, sy - 1, LAMPA); p(sx, sy + 1, LAMPA); } }
}

// ---------- kristallgungorna ----------
const gunga = (i) => motiv('kr:gunga' + i, 14, 10, 6, 2, (q) => { const c = [R.lila, R.turk, R.rosa, R.gul][i % 4]; q.rect(-4, 0, 9, 4, c[1]); q.rect(-4, 0, 9, 1, c[0]); q.rect(-3, 4, 7, 1, c[2]); });
function kristallSprut(q, x, y, h, w, c = R.kristall) { for (let j = 0; j < h; j++) { const b = j < w ? j : w; const k0 = Math.floor(b / 2); q.rect(x - k0, y - h + j, 1 + k0, 1, c[j < 2 ? 0 : 1]); q.rect(x, y - h + j, 1, 1, c[0]); q.rect(x + 1, y - h + j, Math.max(0, k0), 1, c[2]); if (k0 > 1) q.px(x + k0, y - h + j, c[3]); } }
function kristall(x, y, o) {
  const cx = x + 46, cy = y + 39, v = o.vinkel || 0, ut = o.kor ? 1 : 0.25;
  lagg(motiv('kr:bas', 90, 40, 45, 26, (q) => { q.skugga(2, 5, 34, 7, 0.3); q.platta(0, 0, 28, 7, 4, R.turk, R.lila); q.ellips(0, 0, 21, 4, R.turk[0]); for (let k = -3; k <= 3; k++) q.px(k * 8, Math.round(Math.sqrt(1 - (k / 3.6) ** 2) * 7) + 2, LAMPA); for (const [kx, ky, h, w] of [[-34, 6, 15, 5], [-39, 7, 9, 4], [34, 6, 13, 5], [39, 7, 8, 4]]) kristallSprut(q, kx, ky, h, w); kristallSprut(q, -29, 7, 7, 4, R.lila); kristallSprut(q, 29, 7, 9, 4, R.rosa); }), cx, cy);
  const l = [...Array(8).keys()].map((k) => { const a = v + k * PI2 / 8; return { k, z: Math.sin(a), tx: cx + Math.cos(a) * 22, ty: y + 9 + Math.sin(a) * 4, sx: Math.round(cx + Math.cos(a) * (22 + ut * 16)), sy: Math.round(y + 29 - ut * 5 + Math.sin(a) * (5 + ut * 4)) }; });
  const en = (q) => { for (const d of [-3, 3]) for (let i = 0; i <= 14; i++) p(Math.round(q.tx + d * 0.4 + (q.sx + d - q.tx - d * 0.4) * i / 14), Math.round(q.ty + (q.sy - q.ty) * i / 14), i % 2 ? 0xe4d2b0 : 0x909ca4); if (q.k < (o.aker || 0)) bild(akare(q.k * 7 + 5, o.kor), q.sx - 5, q.sy - 8); lagg(gunga(q.k), q.sx, q.sy); };
  l.filter((q) => q.z <= 0).forEach(en);
  lagg(motiv('kr:stam', 18, 46, 9, 42, (q) => { q.cyl(-4, -36, 9, 37, R.gradde); for (let j = -36; j < 0; j++) { const k = ((j + 60) % 9) - 1; if (k >= 0) q.px(-4 + k, j, R.turk[k < 5 ? 1 : 2]); if (k + 1 < 9) q.px(-3 + k, j, R.turk[k < 4 ? 1 : 2]); } q.rect(-5, -4, 11, 3, R.gul[1]); q.rect(-5, -4, 11, 1, R.gul[0]); q.rect(-5, -2, 11, 1, R.gul[2]); }), cx, cy);
  const f = Math.floor(((v * 16 / PI2) % 2 + 2) % 2 * 4);
  lagg(motiv('kr:tak' + f, 68, 36, 34, 18, (q) => { q.talt(0, -4, 28, 11, R.turk, R.gradde, 9, f / 4, 3); q.volang(0, 7, 28, R.lila, R.gul, 4); q.rect(-28, 7, 57, 1, R.gul[1]); kristallSprut(q, -4, -3, 8, 4, R.lila); kristallSprut(q, 4, -3, 7, 4, R.rosa); kristallSprut(q, 0, -3, 13, 6); }), cx, y);
  for (let k = 0; k < 8; k++) lampa(cx - 28 + k * 8, y + 7, o.t, k);
  l.filter((q) => q.z > 0).forEach(en);
  const g = Math.floor(o.t * 3) % 6; if (g < 3) { const [gx, gy] = [[0, -13], [-35, 34], [35, 36]][g]; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) p(cx + gx + a, y + gy + b, 0xfff8ec); }
}

// ---------- byggplatsen ----------
export function byggplats(x, y, del, t, w = 92) {
  const cx = x + (w >> 1), n = Math.max(1, Math.min(4, Math.ceil(del * 4)));
  lagg(motiv(`bygg${n}`, 84, 66, 42, 60, (q) => {
    q.skugga(1, 0, 38, 4, 0.28);
    // sockeln av sten och ställningen som växer våning för våning
    q.lada(-30, -6, 60, 6, R.sten); for (let k = -26; k < 30; k += 8) q.rect(k, -5, 1, 4, R.sten[2]);
    const h = 8 + n * 9;
    // rören är av metall och landgångarna ljusa, så att ställningen syns mot pirens plankor
    q.rect(-30, -h, 60, h - 6, R.gradde[2]); q.rect(-30, -h, 60, 1, R.gradde[0]); for (let yy = -h + 4; yy < -6; yy += 5) { q.rect(-30, yy, 60, 1, R.gradde[3]); for (let xx = -28 + ((yy & 1) ? 4 : 0); xx < 30; xx += 9) q.rect(xx, yy - 4, 1, 4, R.gradde[3]); }
    for (const k of [-32, -11, 10, 30]) { q.rect(k, -h - 6, 2, h + 6, R.metall[2]); q.rect(k, -h - 6, 1, h + 6, R.metall[0]); }
    for (let i = 0; i < n; i++) { const yy = -14 - i * 9; q.rect(-34, yy, 69, 3, R.gul[2]); q.rect(-34, yy, 69, 1, R.gul[0]); q.rect(-34, yy + 2, 69, 1, R.tra[3]); if (i < n - 1) { q.linje(-31, yy - 1, -11, yy - 8, R.metall[3]); q.linje(11, yy - 8, 30, yy - 1, R.metall[3]); } }
    // presenningen, säckar, plankhög och betongblandaren
    q.markis(-31, -h + 3, 20, Math.min(h - 10, 14), R.bla, R.gradde, 5);
    q.ellips(20, -9, 5, 2, R.sand[2]); q.ellips(19, -10, 4, 2, R.sand[1]); for (let j = 0; j < 3; j++) q.rect(-24 + j, -9 + j - 2, 14, 1, R.tra[j]);
  }), cx, y + 48);
  // byggaren som hamrar, med gnistor
  const f = Math.floor(t * 4) % 2;
  lagg(motiv('byggare' + f, 24, 24, 10, 18, (q) => { q.rect(-3, -3, 3, 3, R.bla[2]); q.rect(1, -3, 3, 3, R.bla[3]); q.rect(-3, 0, 3, 1, R.tra[4]); q.rect(1, 0, 3, 1, R.tra[4]); q.rect(-4, -8, 8, 5, R.ora[1]); q.rect(-4, -8, 6, 1, R.ora[0]); q.rect(-4, -6, 8, 1, R.gul[0]); q.rect(-4, -14, 8, 6, 0xf4c098); q.rect(3, -12, 1, 4, 0xd8986e); q.px(-1, -11, OGA); q.px(2, -11, OGA); q.rect(-5, -15, 10, 2, R.gul[1]); q.rect(-4, -17, 8, 2, R.gul[1]); q.rect(-3, -17, 3, 1, R.gul[0]); if (f) { q.rect(4, -6, 4, 2, 0xf4c098); q.rect(8, -7, 1, 5, R.tra[3]); q.rect(7, -3, 4, 3, R.metall[2]); } else { q.rect(4, -10, 2, 4, 0xf4c098); q.rect(6, -14, 1, 5, R.tra[3]); q.rect(5, -16, 4, 3, R.metall[2]); } }), cx + 14, y + 41);
  if (f) for (const [a, b] of [[24, 39], [27, 37], [26, 42]]) p(cx + a, y + b, LAMPA);
}

// ---------- en attraktion ----------
const AK = { karusell, tekopp, hjul, bergbana, drake, radiobil, stock, spokhus, raket, kristall };
export function ritaAtt(att, x, y, o) { (AK[att] || ((a, b, c) => ritaStand(att, a, b, c)))(Math.round(x), Math.round(y), o); }
// hur fort en attraktion snurrar (radianer per sekund) när den går
export const SNURR = { karusell: 0.9, tekopp: 1.3, hjul: 0.45, bergbana: 0.75, drake: 0.6, radiobil: 1, stock: 0.6, spokhus: 1, raket: 1.2, kristall: 1.5 };
// attraktionen i menyerna, i samma bildpunkter som på kartan: 92 × 66 (draken 226 × 86), åket börjar på y 14
export function miniatyr(att, guld = false) {
  return minns(`mini:${att}${guld ? 'g' : ''}`, () => {
    const c = document.createElement('canvas'); c.width = att === 'drake' ? 226 : 92; c.height = att === 'drake' ? 86 : 66;
    malaPa(c, () => ritaAtt(att, att === 'drake' ? 4 : 0, 14, { t: 0.4, vinkel: 0.5, fas: 0, aker: 5, kor: false, niva: 1, guld }));
    return c;
  });
}
