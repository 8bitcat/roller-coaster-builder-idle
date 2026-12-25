// Åkattraktioner C (Drömgården-stilen, se GRAFIK.md): hoppborg, svanbåtar, ballongkarusell, minitåg, spegellabyrint,
// lustiga huset och badringsbåtar.
// Motorns t går bara framåt medan åket kör. Därför beror alla vinklar och lägen ALLTID på t (inget hopp när turen börjar
// eller slutar). L.fas styr bara hur stor rörelsen är (fart(): 0 vid början och slutet) och var minitåget är på varvet.
import { R, HUD, bildAv, lagg, markskugga, punkt, A } from './hjalp.js';

const B = (k, w, h, f, o) => bildAv('akC:' + k, w, h, f, o);
const TAU = Math.PI * 2;
const mod = (a, n) => ((a % n) + n) % n;
const ton = (r, i) => r[Math.max(0, Math.min(r.length - 1, i))];
const MORKT = 0x1c1626;
const FARG = [0xff8ac8, 0xffe070, 0x7ae8ff, 0xb4ff8c];
const HAR = [0x7c4a2a, 0xf6d050, 0x34283f, 0xd9643a, 0xa46a3a, 0x52301e];
const TROJA = [R.rod, R.bla, R.gul, R.mynta, R.lila, R.ora, R.rosa, R.turkos];
const niva = (L) => L.niva || 1;

// ---------- hjälpare ----------
// en flyttad vy in i en Pix. sk = skevhet i höjd per punkt åt sidan från cx (trasigt, eller en vagn i en kurva)
function vy(P, ox = 0, oy = 0, sk = 0, cx = 0) {
  const px = (x, y, c, a) => P.px(Math.round(x) + ox, Math.round(y) + oy + Math.round((x - cx) * sk), c, a);
  return {
    px, get: (x, y) => P.get(Math.round(x) + ox, Math.round(y) + oy),
    rect(x, y, w, h, c, a) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, a); },
    linje(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); },
    ellips(ex, ey, rx, ry, c, a) { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + 0.5) + (y * y) / (ry * ry + 0.5) <= 1) px(ex + x, ey + y, c, a); },
  };
}
// hur stor rörelsen är just nu, 0–1: mjukt upp från 0 och ner till 0
function fart(L, a = 0.16) {
  if (!L.kor || L.trasig) return 0;
  const f = L.fas == null ? 0.5 : L.fas, u = Math.max(0, Math.min(1, f / a, (1 - f) / a));
  return u * u * (3 - 2 * u);
}
// en rund form med ljuset uppifrån vänster. farg(dx, dy, nx, ny) kan ge en egen ramp per punkt (ränder)
function kula(V, cx, cy, rx, ry, ramp, farg) {
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    const nx = x / (rx + 0.3), ny = y / (ry + 0.3), d = nx * nx + ny * ny;
    if (d > 1) continue;
    const l = -(nx * 0.62 + ny * 0.78), r = farg ? farg(x, y, nx, ny) : ramp;
    V.px(cx + x, cy + y, ton(r, l > 0.42 ? 0 : l > -0.3 ? 1 : l > -0.72 ? 2 : 3));
  }
}
// en liggande uppblåst rulle
function rulle(V, x, y, w, h, ramp) {
  for (let j = 0; j < h; j++) { const u = (j + 0.5) / h, k = j === 0 || j === h - 1 ? 1 : 0; V.rect(x + k, y + j, w - k * 2, 1, ton(ramp, u < 0.3 ? 0 : u < 0.62 ? 1 : u < 0.88 ? 2 : 3)); }
}
// en stående uppblåst rulle med sömmar; boj = hur många punkter toppen lutar åt höger
function pelare(V, x, y0, y1, w, ramp, som, boj = 0) {
  for (let y = y0; y <= y1; y++) {
    const u = (y1 - y) / (y1 - y0 || 1), ox = Math.round(boj * u * u), s = som && (y1 - y) % som === som - 1;
    for (let i = s ? 1 : 0; i < w - (s ? 1 : 0); i++) { const q = (i + 0.5) / w; V.px(x + i + ox, y, ton(ramp, (q < 0.28 ? 0 : q < 0.62 ? 1 : q < 0.86 ? 2 : 3) + (s ? 1 : 0))); }
  }
}
// en spets (torntak) med ljus vänstersida
function spets(V, cx, y0, y1, w0, w1, ramp) {
  for (let y = y0; y <= y1; y++) {
    const hw = Math.round(w0 + (w1 - w0) * (y - y0) / (y1 - y0 || 1));
    for (let d = -hw; d <= hw; d++) { const u = d / (hw + 0.5); V.px(cx + d, y, ton(ramp, (u < -0.4 ? 0 : u < 0.3 ? 1 : 2) + (y === y1 ? 1 : 0))); }
  }
}
function huvud(V, x, y, i) {
  const h = HUD[(i * 3 + 1) % 5];
  V.rect(x, y, 3, 1, HAR[(i * 5 + 2) % 6]); V.rect(x, y + 1, 3, 2, h[1]); V.px(x, y + 1, h[0]); V.px(x + 2, y + 2, h[2]);
}
// en tänd lampa: ljus punkt med ett svagt kors runt; släckt i blinket = mörkare punkt
function lampa(g, x, y, c, pa = true) {
  x = Math.round(x); y = Math.round(y);
  if (!pa) { punkt(g, x, y, A().mix(c, 0x7a4a2a, 0.45)); return; }
  g.globalAlpha = 0.45; punkt(g, x - 1, y, c, 3, 1); punkt(g, x, y - 1, c, 1, 3); g.globalAlpha = 1; punkt(g, x, y, 0xfffff0);
}
function slinga(g, x, y, lista, t, L, farger = [R.lampaPa[1]], fart2 = 5) {
  const s = Math.floor(t * fart2);
  lista.forEach(([lx, ly], i) => {
    if (!L.trasig) lampa(g, x + lx, y + ly, farger[mod(i + (s >> 2), farger.length)], mod(i - s, 3) !== 0);
    else if (i % 3 === 0) lampa(g, x + lx, y + ly, farger[0], false);
  });
}
const slackta = (V, lista) => { for (const [x, y] of lista) V.px(x, y, R.lampaAv[0]); };
function vimpel(g, x, y, t, f, h = 7) {
  const v = Math.floor(t * 6) % 2;
  x = Math.round(x); y = Math.round(y);
  punkt(g, x, y, R.tra[3], 1, h); punkt(g, x + 1, y, f[1], 3, 3); punkt(g, x + 1, y, f[0], 2, 1); punkt(g, x + 4, y + 1, f[2], 1 + v, 1); punkt(g, x + 3, y + (v ? 0 : 2), f[2]);
}
const lucka = () => B('lucka', 10, 7, (P) => {
  P.rect(0, 0, 6, 6, R.mork[2]); P.rect(1, 1, 2, 2, R.metall[2]); P.px(3, 3, R.gul[2]); P.px(2, 4, R.rod[2]);
  P.rect(6, 1, 3, 6, R.metall[1]); P.rect(6, 1, 1, 6, R.metall[0]); P.rect(8, 2, 1, 5, R.metall[2]);
});
// skenet från de egna lamporna: motivet en gång till, svagt, ovanpå mörkret
const dukar = new Map();
function sken(g, id, x, y, t, L, styrka) {
  const s = SPRITES[id], w = s.fot[0] * 16 + 16, h = s.hojd + s.fot[1] * 16 + 16;
  let c = dukar.get(id);
  if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; dukar.set(id, c); }
  const k = c.getContext('2d');
  k.imageSmoothingEnabled = false; k.globalAlpha = 1; k.clearRect(0, 0, w, h);
  s.rita(k, 8, s.hojd + 8, t, L);
  g.globalAlpha = styrka * (L.trasig ? 0.4 : 1) * Math.min(1, (L.natt == null ? 1 : L.natt) * 1.5);
  g.drawImage(c, Math.round(x) - 8, Math.round(y) - s.hojd - 8); g.globalAlpha = 1;
}

// =====================================================================================================================
// HOPPBORG 3 × 2, h24
// =====================================================================================================================
// sv = −1, 0, 1: hur borgen sviktar. tr = luften går ur
const HB_LAMP = []; for (let i = 0; i < 8; i++) HB_LAMP.push([10 + i * 4, 24]);
const hbBak = (sv, tr) => B(`hb:bak:${sv}:${tr ? 1 : 0}`, 60, 62, (P) => {
  const V = vy(P, 6, 26), sj = tr ? 7 : 0, b = tr ? 4 : sv * 2;
  // bakväggen: fem blå luftrullar med gula krenelerade kuddar ovanpå
  for (let i = 0; i < 5; i++) {
    const s = tr ? [4, 6, 8, 7, 4][i] : 0;
    pelare(V, 9 + i * 6, -3 + s, 14, 6, R.bla, 0, b * 0.5);
    if (i % 2 === 0) kula(V, 12 + i * 6 - (i > 2 ? 1 : 0) + Math.round(b * 0.5), -5 + s, 3, 3, R.gul);
  }
  // en sol på väggen
  if (!tr) {
    const o = Math.round(b * 0.25);
    for (const [a, c] of [[0, -5], [0, 5], [-5, 0], [5, 0], [-4, -3], [4, -3], [-4, 3], [4, 3]]) V.px(24 + o + a, 5 + c, R.gul[1]);
    kula(V, 24 + o, 5, 3, 3, R.gul); V.px(23 + o, 5, R.tra[4]); V.px(25 + o, 5, R.tra[4]); V.px(24 + o, 7, R.rod[2]);
  }
  // de bakre tornen
  for (const x of [2, 36]) {
    pelare(V, x, -9 + sj, 18, 10, R.ora, 8, b);
    const tx = x + 4 + Math.round(b);
    rulle(V, tx - 6, -11 + sj, 13, 4, R.gul);
    spets(V, tx + (tr ? 1 : 0), -20 + sj, -12 + sj, 0, 5, R.rod);
  }
  // sidorullarna ner mot de främre tornen
  pelare(V, 1, 12, 26, 6, R.bla, 0); pelare(V, 41, 12, 26, 6, R.bla, 0);
  // hoppmattan
  for (let y = 13; y < 26; y++) {
    const r = (Math.floor((y - 13) / 3) & 1) ? R.mynta : R.vitt, m = (y - 13) % 3;
    for (let x = 7; x < 41; x++) V.px(x, y, ton(r, (m === 0 ? 0 : m === 1 ? 1 : 2) + (y < 15 || x < 9 ? 1 : 0)));
  }
});
const hbFram = (tryck, tr, guld) => B(`hb:fram:${tryck}:${tr ? 1 : 0}:${guld ? 1 : 0}`, 60, 40, (P) => {
  const V = vy(P, 6, 6), b = tr ? 4 : 0, k = guld ? R.gul : R.rod;
  rulle(V, 7, 22 + tryck, 34, 8 - tryck, k);
  for (let x = 12; x < 40; x += 6) { V.px(x, 26, k[2]); V.px(x, 27, k[2]); V.px(x, 28, ton(k, 3)); }
  slackta(V, HB_LAMP);
  rulle(V, 16, 25, 16, 6, guld ? R.rod : R.gul); V.rect(18, 26, 5, 1, R.vitt[0]);               // insteget
  for (const [x, i] of [[-1, 0], [39, 1]]) {
    const bo = i ? -b : b;
    pelare(V, x, 4 + (tr ? 6 : 0), 30, 10, R.rosa, 8, bo);
    const tx = x + (i ? 4 : 5) + bo, y = tr ? 6 : 0;
    rulle(V, tx - 6, 2 + y, 13, 4, R.gul); kula(V, tx, y - 1, 4, 3, R.rod);
    if (!tr) { V.rect(tx - 1, 12, 3, 5, R.lila[2]); V.px(tx, 11, R.lila[2]); V.px(tx - 1, 12, R.lila[3]); }
  }
});
// ett barn 7 × 10: arm = 0 nere, 1 i luften
const hbBarn = (i, arm) => B(`hb:barn:${i}:${arm}`, 9, 13, (P) => {
  const V = vy(P, 1, 1), tr = TROJA[(i * 3 + 1) % 8], h = HUD[(i * 3 + 1) % 5];
  huvud(V, 2, 1, i); V.rect(2, 4, 3, 3, tr[1]); V.px(2, 4, tr[0]); V.px(4, 6, tr[2]);
  if (arm) { V.px(1, 4, tr[1]); V.px(0, 3, h[1]); V.px(0, 2, h[1]); V.px(5, 4, tr[2]); V.px(6, 3, h[1]); V.px(6, 2, h[1]); V.px(1, 8, R.bla[2]); V.rect(2, 7, 3, 1, R.bla[2]); V.px(5, 8, R.bla[2]); V.px(0, 9, R.vitt[0]); V.px(6, 9, R.vitt[0]); }
  else { V.px(1, 5, tr[1]); V.px(1, 6, h[1]); V.px(5, 5, tr[2]); V.px(5, 6, h[1]); V.rect(2, 7, 1, 2, R.bla[2]); V.rect(4, 7, 1, 2, R.bla[2]); V.px(2, 9, R.vitt[0]); V.px(4, 9, R.vitt[0]); }
});
const HB_PLATS = [[13, 23, 0], [35, 23, 1.3], [24, 24, 2.4], [18, 18, 0.7], [30, 18, 1.9], [24, 15, 3], [12, 16, 2.7], [36, 16, 0.2]];
const hoppborg = {
  fot: [3, 2], hojd: 24,
  rita(g, x, y, t, L) {
    const e = fart(L), tr = !!L.trasig, sv = tr ? 0 : Math.round(Math.sin(t * 5) * e);
    markskugga(g, x + 24, y + 29, 27, 4);
    lagg(g, hbBak(sv, tr), x - 6, y - 26);
    let tryck = 0;
    const barn = HB_PLATS.slice(0, tr ? 0 : Math.min(6, L.akare || 0)).map(([bx, by, f], i) => {
      const s = Math.abs(Math.sin(t * 4.2 + f)), h = Math.round(s * 9 * e);
      if (i < 3 && s < 0.25 && e > 0.5) tryck = 1;
      return { i, bx, by, h, sx: Math.round(Math.sin(t * 1.3 + f * 2)) };
    }).sort((a, b) => a.by - b.by);
    for (const b of barn) { markskugga(g, x + b.bx + b.sx, y + b.by, b.h > 4 ? 2 : 3, 1, 0.3); lagg(g, hbBarn(b.i, b.h > 2 ? 1 : 0), x + b.bx + b.sx - 4, y + b.by - 11 - b.h); }
    lagg(g, hbFram(tryck, tr, niva(L) >= 10), x - 6, y - 6);
    if (tr) lagg(g, lucka(), x + 20, y + 24);
    else {
      vimpel(g, x + 6 + sv * 2, y - 24, t, R.gul, 4); vimpel(g, x + 40 + sv * 2, y - 24, t + 0.1, R.gul, 4);
      if (niva(L) >= 5) vimpel(g, x + 24 + sv, y - 15, t, R.rosa, 7);
    }
  },
  lampor(g, x, y, t, L) {
    sken(g, 'hoppborg', x, y, t, L, 0.34);
    slinga(g, x, y, HB_LAMP, t, L, FARG);
    if (L.trasig) return;
    const sv = Math.round(Math.sin(t * 5) * fart(L)), s = Math.floor(t * 5);
    for (let i = 0; i < 4; i++) { lampa(g, x + 2 + sv * 2 + i * 3, y - 9, R.lampaPa[1], mod(i - s, 3) !== 0); lampa(g, x + 36 + sv * 2 + i * 3, y - 9, R.lampaPa[1], mod(i - s, 3) !== 0); }
    for (let i = 0; i < 3; i++) { lampa(g, x + i * 4, y + 4, FARG[mod(i + s, 4)]); lampa(g, x + 39 + i * 4, y + 4, FARG[mod(i + s + 2, 4)]); }
    if (niva(L) >= 5) for (let i = 0; i < 6; i++) lampa(g, x + 12 + i * 5, y - 2, FARG[mod(i + s, 4)], mod(i + s, 2) === 0);
  },
  ljus(t, L) { return L.trasig ? [[24, 20, 16, 0xffd890, 0.3]] : [[24, 18, 30, 0xffd890, 0.9], [7, -6, 15, 0xffb060, 0.7], [41, -6, 15, 0xffb060, 0.7], [24, 28, 20, 0xff9ad0, 0.6]]; },
  ikon() {
    return B('hb:ikon', 24, 24, (P) => {
      const V = vy(P);
      for (let i = 0; i < 3; i++) pelare(V, 6 + i * 4, 9, 16, 4, R.bla, 0);
      for (const x of [2, 17]) { pelare(V, x, 8, 21, 5, R.ora, 6); rulle(V, x - 1, 7, 7, 2, R.gul); spets(V, x + 2, 2, 6, 0, 3, R.rod); V.px(x + 2, 1, R.gul[1]); V.px(x + 3, 1, R.gul[1]); }
      V.rect(7, 16, 10, 2, R.mynta[1]); huvud(V, 10, 6, 1); V.rect(10, 9, 3, 3, R.rosa[1]); V.px(9, 9, R.rosa[1]); V.px(8, 8, HUD[4][0]); V.px(13, 9, R.rosa[2]); V.px(14, 8, HUD[4][1]); V.px(10, 12, R.lila[2]); V.px(12, 12, R.lila[2]); V.px(9, 13, R.vitt[0]); V.px(13, 13, R.vitt[0]);
      rulle(V, 6, 18, 12, 4, R.rod);
    });
  },
};

// =====================================================================================================================
// SVANBÅTAR 4 × 3, h10
// =====================================================================================================================
const SB_LAMP = []; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + 0.143; SB_LAMP.push([Math.round(32 + Math.sin(a) * 30), Math.round(26 + Math.cos(a) * 18)]); }
const sbDamm = (n, guld) => B(`sb:damm:${n}:${guld ? 1 : 0}`, 72, 56, (P) => {
  const V = vy(P, 4, 2), k = guld ? R.gul : R.sten;
  V.ellips(32, 28, 32, 20, ton(k, 3)); V.ellips(32, 26, 32, 20, k[1]);
  // stenarna i kanten: ljusare uppe till vänster, fogar mellan
  for (let i = 0; i < 88; i++) {
    const a = i / 88 * TAU, s = Math.sin(a), c = Math.cos(a);
    for (const r of [0, 1, 2, 3]) { if (i % 4 === 0) V.px(32 + s * (31.6 - r), 26 + c * (19.6 - r), k[2]); else if (r > 0 && s * 0.6 + c < 0.1) V.px(32 + s * (31.6 - r), 26 + c * (19.6 - r), k[0]); }
  }
  slackta(V, SB_LAMP);
  V.ellips(32, 26, 28, 16, R.vatten[4]); V.ellips(32, 27, 28, 15, R.vatten[3]);
  V.ellips(32, 28, 27, 14, R.vatten[2]);
  // vågor som flyttar sig lite per bildruta
  for (let i = 0; i < 26; i++) {
    const a = A().hash(i, 3) * TAU, r = 0.35 + A().hash(i, 7) * 0.6, wx = Math.round(32 + Math.sin(a) * 23 * r + ((n + i) % 4) - 1), wy = Math.round(28 + Math.cos(a) * 12 * r), l = 2 + (i + n) % 3;
    V.rect(wx, wy, l, 1, R.vatten[1]); if ((i + n) % 4 === 0) V.px(wx + 1, wy, R.vatten[0]);
    if ((i * 3 + n) % 11 === 0) { V.px(wx, wy, R.vitt[0]); V.px(wx, wy - 1, R.vatten[0]); V.px(wx - 1, wy, R.vatten[0]); V.px(wx + 1, wy, R.vatten[0]); V.px(wx, wy + 1, R.vatten[0]); }
  }
  // näckrosor
  for (const [nx, ny, f] of [[8, 23, 1], [13, 18, 0], [51, 17, 1], [56, 32, 0], [9, 32, 0]]) { V.ellips(nx, ny, 2, 1, R.gras[2]); V.rect(nx - 1, ny - 1, 2, 1, R.gras[1]); V.px(nx + 1, ny, R.vatten[3]); if (f) { V.px(nx, ny - 1, R.rosa[0]); V.px(nx - 1, ny, R.rosa[1]); V.px(nx, ny, R.gul[0]); } }
});
const sbO = () => B('sb:o', 28, 36, (P) => {
  const V = vy(P, -18, 10);
  V.ellips(32, 24, 9, 4, R.jord[3]); V.ellips(32, 23, 9, 4, R.sand[1]); V.ellips(32, 22, 8, 3, R.gras[1]); V.rect(26, 21, 5, 1, R.gras[0]); V.rect(33, 24, 5, 1, R.gras[2]);
  V.rect(31, 8, 3, 14, R.tra[2]); V.rect(31, 8, 1, 14, R.tra[1]); V.rect(33, 10, 1, 12, R.tra[3]); V.px(30, 22, R.tra[2]); V.px(34, 22, R.tra[3]);
  // körsbärsträdets krona av sex bollar
  for (const [a, b, r] of [[26, 5, 4], [38, 5, 4], [32, -2, 6], [28, 0, 5], [36, 1, 5], [32, 6, 5]]) kula(V, a, b, r, r - 1, R.rosa);
  for (const [a, b] of [[27, -3], [31, -6], [34, -1], [38, 3], [25, 4], [31, 3], [35, 6]]) { V.px(a, b, R.vitt[0]); V.px(a + 1, b + 1, R.rosa[2]); }
  V.px(27, 23, R.rod[1]); V.px(29, 24, R.gul[1]); V.px(37, 22, R.vitt[0]);
});
const sbBrygga = () => B('sb:brygga', 26, 14, (P) => {
  const V = vy(P, -19, -36);
  V.rect(24, 39, 16, 7, R.tra[1]); V.rect(24, 39, 16, 1, R.tra[0]); for (let y = 41; y < 46; y += 2) V.rect(24, y, 16, 1, R.tra[2]);
  V.rect(24, 46, 16, 2, R.tra[3]); V.rect(24, 46, 16, 1, R.tra[2]);
  for (const x of [22, 40]) { V.rect(x, 37, 2, 11, R.vitt[1]); V.rect(x, 37, 1, 11, R.vitt[0]); V.rect(x, 37, 2, 2, R.rod[1]); V.px(x, 37, R.rod[0]); }
});
// svanbåten: 'sida' (tittar åt höger), 'fram' eller 'bak'. n = antal åkare 0–2
const sbSvan = (vyn, f, n, tr) => B(`sb:svan:${vyn}:${f}:${n}:${tr ? 1 : 0}`, 22, 22, (P) => {
  const V = vy(P, 2, 3, tr ? 0.28 : 0, 9), r = [R.rosa, R.bla, R.gul, R.mynta][f], W = R.vitt, S = [0xd8c8ac, 0xb8a890];
  if (vyn === 'sida') {
    if (n > 0) { huvud(V, 3, 3, f * 2); V.rect(3, 6, 3, 2, TROJA[(f * 2 + 1) % 8][1]); }
    if (n > 1) { huvud(V, 7, 3, f * 2 + 1); V.rect(7, 6, 3, 2, TROJA[(f * 2 + 4) % 8][1]); }
    V.rect(1, 9, 13, 4, W[0]); V.rect(2, 13, 11, 1, W[1]); V.rect(3, 14, 9, 1, S[0]);
    V.rect(0, 8, 2, 3, W[0]); V.rect(-1, 6, 2, 3, W[0]); V.px(-1, 8, W[1]); V.px(1, 7, W[1]);             // stjärten
    V.rect(2, 8, 9, 1, r[1]); V.rect(2, 8, 3, 1, r[0]); V.rect(3, 9, 8, 1, r[2]);                         // sitsens kant
    V.rect(4, 10, 6, 1, W[1]); V.rect(5, 11, 5, 1, S[0]); V.rect(3, 12, 6, 1, W[1]); V.px(10, 11, S[1]);   // vingen
    V.rect(12, 7, 3, 4, W[0]); V.rect(12, 4, 2, 4, W[0]); V.rect(12, 1, 3, 3, W[0]); V.px(14, 8, W[1]); V.px(14, 10, S[0]); V.px(13, 6, W[1]); V.px(13, 5, W[1]);   // halsen
    V.rect(15, 2, 1, 2, R.ora[1]); V.px(16, 3, R.ora[2]); V.px(14, 2, R.mork[3]);                         // näbb och öga
    V.rect(12, 0, 3, 1, R.gul[1]); V.px(12, -1, R.gul[0]); V.px(14, -1, R.gul[1]);                        // en liten krona
  } else {
    const bak = vyn === 'bak';
    const hals = () => {
      V.rect(8, 3, 2, 7, W[0]); V.px(9, 6, W[1]); V.px(9, 7, W[1]); V.rect(7, 1, 4, 4, W[0]); V.px(10, 4, W[1]); V.rect(7, 0, 4, 1, R.gul[1]); V.px(7, -1, R.gul[0]); V.px(10, -1, R.gul[1]);
      if (!bak) { V.px(7, 2, R.mork[3]); V.px(10, 2, R.mork[3]); V.rect(8, 3, 2, 2, R.ora[1]); V.px(9, 4, R.ora[2]); }
    };
    if (bak) hals();
    if (n > 0) { huvud(V, 4, 4, f * 2); V.rect(4, 7, 3, 1, TROJA[(f * 2 + 1) % 8][1]); }
    if (n > 1) { huvud(V, 11, 4, f * 2 + 1); V.rect(11, 7, 3, 1, TROJA[(f * 2 + 4) % 8][1]); }
    V.rect(3, 9, 12, 4, W[0]); V.rect(4, 13, 10, 1, W[1]); V.rect(6, 14, 6, 1, S[0]); V.rect(4, 8, 10, 1, r[1]); V.rect(4, 8, 4, 1, r[0]); V.rect(13, 10, 2, 3, W[1]);
    V.rect(4, 10, 1, 3, S[0]); V.rect(13, 10, 1, 3, S[0]);
    if (!bak) hals(); else { V.rect(7, 7, 4, 4, W[0]); V.rect(8, 6, 2, 1, W[0]); V.px(10, 9, W[1]); V.px(8, 10, S[0]); V.px(9, 11, S[0]); }
  }
});
function sbLagen(t) {
  const ut = [], a = t * 0.38;
  for (let i = 0; i < 4; i++) {
    const v = a + i * TAU / 4 + 0.5, s = Math.sin(v), c = Math.cos(v);
    ut.push({ i, x: Math.round(32 + s * 19), y: Math.round(28 + c * 10), z: c, vyn: Math.abs(c) < 0.38 ? (s < 0 ? 'fram' : 'bak') : 'sida', sp: c < 0 });
  }
  return ut.sort((p, q) => p.z - q.z);
}
const svanbatar = {
  fot: [4, 3], hojd: 10,
  rita(g, x, y, t, L) {
    const ak = L.akare || 0, tr = !!L.trasig;
    lagg(g, sbDamm(Math.floor(t * 3) % 4, niva(L) >= 10), x - 4, y - 2);
    const lista = sbLagen(t), sist = lista[3].i;
    const bat = (b) => {
      const gu = Math.round(Math.sin(t * 2.4 + b.i * 1.7) * 0.6), n = (ak > b.i ? 1 : 0) + (ak > b.i + 4 ? 1 : 0), by = y + b.y, sida = b.vyn === 'sida';
      punkt(g, x + b.x - 6, by + 2, R.vatten[3], 13, 1); punkt(g, x + b.x - 4, by + 3, R.vatten[3], 9, 1);
      if (sida) { const d = b.sp ? 1 : -1; punkt(g, x + b.x + d * 9 - 1, by + 1, R.vatten[0], 3, 1); punkt(g, x + b.x + d * 11 - 1, by + 2, R.vatten[1], 3, 1); }
      lagg(g, sbSvan(b.vyn, b.i, n, tr && b.i === sist), x + b.x - 11, by - 16 + gu, sida && b.sp);
      punkt(g, x + b.x - 6, by + 1 + gu, R.vatten[0], 3, 1); punkt(g, x + b.x + 3, by + 1 + gu, R.vatten[0], 3, 1);
    };
    lista.filter((b) => b.z < 0).forEach(bat);
    lagg(g, sbO(), x + 18, y - 10);
    lista.filter((b) => b.z >= 0).forEach(bat);
    lagg(g, sbBrygga(), x + 19, y + 36);
    if (tr) lagg(g, lucka(), x + 28, y + 40);
    else if (niva(L) >= 5) { vimpel(g, x + 22, y + 31, t, R.rosa); vimpel(g, x + 41, y + 31, t, R.rosa); }
  },
  lampor(g, x, y, t, L) {
    sken(g, 'svanbatar', x, y, t, L, 0.32);
    slinga(g, x, y, SB_LAMP.filter(([a, b]) => b < 40 || a < 22 || a > 42), t, L, [R.lampaPa[1]], 3);
    if (L.trasig) return;
    const s = Math.floor(t * 3);
    [[25, 3], [28, -5], [33, -3], [38, 2], [31, 5], [36, 7], [26, 8]].forEach(([a, b], i) => lampa(g, x + a, y + b, FARG[mod(i + s, 4)], mod(i + s, 4) !== 0));
    lampa(g, x + 22, y + 37, R.lampaPa[2]); lampa(g, x + 41, y + 37, R.lampaPa[2]);
    // månglitter på vattnet
    for (let i = 0; i < 9; i++) if (A().hash(i, s, 4) < 0.5) { const a = A().hash(i, 1) * TAU, r = 0.5 + A().hash(i, 2) * 0.45; punkt(g, x + 32 + Math.sin(a) * 25 * r, y + 28 + Math.cos(a) * 12 * r, 0xdff6ff, 2, 1); }
    if (niva(L) >= 5) for (const b of sbLagen(t)) lampa(g, x + b.x, y + b.y - 6, FARG[b.i]);
  },
  ljus(t, L) { return L.trasig ? [[32, 44, 14, 0xffd890, 0.3]] : [[32, 28, 34, 0x80c8ff, 0.7], [32, 2, 18, 0xff9ad0, 0.8], [32, 44, 18, 0xffd890, 0.7], [8, 26, 14, 0xffd890, 0.45], [56, 26, 14, 0xffd890, 0.45]]; },
  ikon() {
    return B('sb:ikon', 24, 24, (P) => {
      const V = vy(P), W = R.vitt;
      V.ellips(12, 19, 11, 3, R.vatten[3]); V.ellips(12, 18, 11, 3, R.vatten[2]); V.rect(3, 19, 4, 1, R.vatten[0]); V.rect(15, 20, 4, 1, R.vatten[1]);
      huvud(V, 5, 6, 0); V.rect(5, 9, 3, 2, R.rod[1]); huvud(V, 9, 6, 3); V.rect(9, 9, 3, 2, R.bla[1]);
      kula(V, 9, 14, 7, 4, W); V.rect(1, 9, 3, 4, W[0]); V.rect(3, 11, 10, 1, R.rosa[1]); V.rect(6, 14, 6, 1, W[2]); V.rect(7, 15, 5, 1, W[2]);
      V.rect(15, 5, 3, 9, W[0]); V.rect(17, 7, 1, 7, W[1]); V.rect(14, 2, 5, 4, W[0]); V.px(18, 5, W[2]); V.rect(19, 4, 3, 1, R.ora[1]); V.rect(19, 5, 2, 1, R.ora[2]); V.px(17, 3, R.mork[3]);
      V.rect(14, 1, 5, 1, R.gul[1]); V.px(14, 0, R.gul[0]); V.px(16, 0, R.gul[0]); V.px(18, 0, R.gul[1]);
    });
  },
};

// =====================================================================================================================
// BALLONGKARUSELL 3 × 3, h34
// =====================================================================================================================
const BK_F = [[R.rod, R.vitt], [R.gul, R.ora], [R.bla, R.vitt], [R.mynta, R.gul], [R.rosa, R.lila], [R.ora, R.vitt]];
const BK_LAMP = []; for (let i = -5; i <= 5; i++) { const a = i * 0.27; BK_LAMP.push([Math.round(24 + Math.sin(a) * 22), Math.round(39 + Math.cos(a) * 7)]); }
// ränder på en ballong: ränderna följer klotets rundning, fas flyttar dem runt
const randig = (n, fas, ra, rb) => (x, y, nx, ny) => { const w = Math.sqrt(Math.max(0.02, 1 - ny * ny)), u = Math.asin(Math.max(-1, Math.min(1, nx / w))) / Math.PI + 0.5; return (Math.floor(u * n - fas + 100) & 1) ? ra : rb; };
const bkBas = (guld) => B('bk:bas:' + (guld ? 1 : 0), 56, 24, (P) => {
  const V = vy(P, 4, -27), k = guld ? R.gul : R.bla;
  V.ellips(24, 40, 23, 8, k[3]); V.ellips(24, 39, 23, 8, k[2]); V.ellips(24, 37, 23, 8, k[1]);
  slackta(V, BK_LAMP);
  V.ellips(24, 36, 23, 8, R.vitt[2]); V.ellips(24, 36, 22, 7, R.vitt[0]);
  // en himmel med små moln på golvet
  V.ellips(24, 36, 19, 6, R.vatten[0]); V.ellips(24, 37, 18, 5, R.vatten[1]);
  for (const [a, b] of [[10, 35], [34, 34], [16, 40], [30, 40], [38, 38]]) { V.rect(a, b, 6, 1, R.vitt[0]); V.rect(a + 1, b - 1, 3, 1, R.vitt[0]); }
  V.ellips(24, 35, 7, 3, R.gul[2]); V.ellips(24, 34, 7, 3, R.gul[1]); V.ellips(23, 33, 5, 2, R.gul[0]);
});
const bkMast = () => B('bk:mast', 14, 54, (P) => {
  const V = vy(P, -17, 18);
  for (let y = -14; y < 35; y++) for (let x = 0; x < 5; x++) { const r = mod(y + x, 10) < 4 ? R.bla : R.vitt; V.px(22 + x, y, ton(r, x < 1 ? 0 : x < 3 ? 1 : 2)); }
  V.rect(20, 32, 9, 3, R.gul[1]); V.rect(20, 34, 9, 1, R.gul[2]); V.rect(20, 32, 3, 1, R.gul[0]);
  V.rect(19, -9, 11, 4, R.gul[1]); V.rect(19, -9, 11, 1, R.gul[0]); V.rect(19, -6, 11, 1, R.gul[2]); V.rect(28, -8, 2, 3, R.gul[2]); V.px(24, -8, R.rod[1]); V.px(24, -7, R.rod[2]);
  V.rect(21, 12, 7, 2, R.gul[1]); V.rect(21, 13, 7, 1, R.gul[2]);
});
// den stora ballongen i toppen, f 0–7 flyttar ränderna
const bkTopp = (f, tr) => B(`bk:topp:${f}:${tr ? 1 : 0}`, 25, 26, (P) => {
  const V = vy(P, 12, 12, tr ? 0.2 : 0, 0);
  kula(V, 0, 0, 10, 9, R.rod, randig(6, f / 4, R.rod, R.vitt));
  for (let x = -9; x <= 9; x++) V.px(x, 1 + Math.round((1 - (x * x) / 90) * 2), ton(R.gul, x < -3 ? 0 : x < 5 ? 1 : 2));
  V.rect(-5, 8, 11, 1, R.rod[2]); V.rect(-3, 9, 7, 1, R.gul[2]); V.rect(-2, 10, 5, 2, R.gul[1]); V.px(2, 11, R.gul[2]);
});
// en gondol: en ballong och en korg under. (7, 23) i bilden = korgens botten
const bkGondol = (i, n, fas, tr) => B(`bk:gondol:${i}:${n}:${fas}:${tr ? 1 : 0}`, 16, 25, (P) => {
  const V = vy(P, 7, 1), [ra, rb] = BK_F[i];
  if (!tr) {
    kula(V, 0, 6, 6, 6, ra, randig(5, fas / 2, ra, rb)); V.rect(-2, 12, 5, 1, ra[2]);
    V.px(-3, 13, R.tra[3]); V.px(-3, 14, R.tra[3]); V.px(3, 13, R.tra[3]); V.px(3, 14, R.tra[3]);
  } else { V.rect(-4, 13, 9, 2, ra[1]); V.rect(-6, 15, 6, 3, ra[2]); V.rect(-6, 18, 3, 3, ra[1]); V.rect(-4, 13, 4, 1, ra[0]); V.px(3, 14, rb[1]); }
  if (n > 0) huvud(V, n > 1 ? -3 : -1, 15, i * 2); if (n > 1) huvud(V, 1, 15, i * 2 + 1);
  if (!tr && n < 1) { V.px(-3, 15, R.tra[3]); V.px(-3, 16, R.tra[3]); V.px(3, 15, R.tra[3]); V.px(3, 16, R.tra[3]); V.rect(-2, 17, 5, 1, R.mork[1]); }
  V.rect(-4, 18, 9, 1, R.tra[0]); V.rect(-3, 19, 7, 3, R.tra[1]); V.rect(-3, 19, 1, 3, R.tra[0]); V.rect(3, 19, 1, 3, R.tra[2]); V.rect(-2, 22, 5, 1, R.tra[3]);
  V.px(-1, 20, R.tra[3]); V.px(1, 20, R.tra[3]); V.px(0, 21, R.tra[3]); V.px(2, 21, R.tra[3]); V.px(-2, 21, R.tra[2]);
});
function bkLagen(t, L) {
  const e = fart(L, 0.22), ut = [], a = t * 0.8;
  for (let i = 0; i < 6; i++) {
    const v = a + i * TAU / 6 + 0.3, z = Math.cos(v), lyft = e * 13 + Math.sin(t * 1.9 + i * 2.1) * 2 * e;
    ut.push({ i, z, x: Math.round(24 + Math.sin(v) * (15 + 4 * e)), y: Math.round(37 + z * (4 + e) - lyft) });
  }
  return ut.sort((p, q) => p.z - q.z);
}
const ballongkarusell = {
  fot: [3, 3], hojd: 34,
  rita(g, x, y, t, L) {
    const ak = L.akare || 0, tr = !!L.trasig, a = t * 0.8;
    markskugga(g, x + 24, y + 45, 26, 5);
    lagg(g, bkBas(niva(L) >= 10), x - 4, y + 27);
    const lista = bkLagen(t, L);
    for (const s of lista) markskugga(g, x + s.x, y + 37 + s.z * 5, 4, 1, 0.22);
    const arm = (s) => {
      if (tr && s.i === 2) return;
      const x0 = x + 24 + Math.round(Math.max(-5, Math.min(5, (s.x - 24) / 3))), y0 = y - 7, x1 = x + s.x, y1 = y + s.y - 23, n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
      for (let k = 0; k <= n; k++) { const px = Math.round(x0 + (x1 - x0) * k / n), py = Math.round(y0 + (y1 - y0) * k / n); punkt(g, px, py, s.z < 0 ? R.gul[3] : R.gul[1]); punkt(g, px, py + 1, s.z < 0 ? R.tra[4] : R.gul[3]); }
    };
    const gondol = (s) => lagg(g, bkGondol(s.i, (ak > s.i ? 1 : 0) + (ak > s.i + 6 ? 1 : 0), Math.floor(mod(a / Math.PI * 5 / 2 + s.i, 2) * 2) % 4, tr && s.i === 2), x + s.x - 7, y + s.y - 23);
    for (const s of lista) if (s.z < 0) { arm(s); gondol(s); }
    lagg(g, bkMast(), x + 17, y - 18);
    for (const s of lista) if (s.z >= 0) arm(s);
    lagg(g, bkTopp(Math.floor(mod(a / Math.PI * 6, 2) * 4) % 8, tr), x + 12, y - 34);
    for (const s of lista) if (s.z >= 0) gondol(s);
    if (tr) lagg(g, lucka(), x + 19, y + 40);
    else if (niva(L) >= 5) { vimpel(g, x + 1, y + 27, t, R.rod, 9); vimpel(g, x + 46, y + 27, t, R.rod, 9); }
  },
  lampor(g, x, y, t, L) {
    sken(g, 'ballongkarusell', x, y, t, L, 0.36);
    slinga(g, x, y, BK_LAMP, t, L);
    if (L.trasig) return;
    const s = Math.floor(t * 5);
    for (let i = 0; i < 7; i++) lampa(g, x + 15 + i * 3, y - 21 + (i === 0 || i === 6 ? 0 : i === 1 || i === 5 ? 1 : 2), R.lampaPa[1], mod(i - s, 3) !== 0);
    for (let i = 0; i < 4; i++) lampa(g, x + 20 + i * 3, y - 7, FARG[mod(i + s, 4)]);
    // brännarens låga under varje ballong
    const lista = bkLagen(t, L);
    for (const b of lista) if ((b.z >= 0 || Math.abs(b.x - 24) > 4) && !lista.some((q) => q.z > b.z && Math.abs(q.x - b.x) < 8 && Math.abs(q.y - 9 - b.y) < 20)) { const st = (s + b.i) % 2; punkt(g, x + b.x - 1, y + b.y - 11, 0xffb040, 3, 2); punkt(g, x + b.x, y + b.y - 11 - st, 0xfffff0, 1, 2); }
    if (niva(L) >= 5) for (let i = 0; i < 6; i++) lampa(g, x + 24, y + i * 4 + 4, FARG[mod(i + s, 4)], mod(i + s, 2) === 0);
  },
  ljus(t, L) {
    if (L.trasig) return [[24, 40, 16, 0xffd890, 0.3]];
    const e = fart(L, 0.22);
    return [[24, 38, 30, 0xffd890, 0.9], [24, -24, 20, 0xff9a70, 0.8], [24, Math.round(20 - e * 12), 30, 0xffb870, 0.75], [24, 44, 24, 0x80b8ff, 0.5]];
  },
  ikon() {
    return B('bk:ikon', 24, 24, (P) => {
      const V = vy(P);
      V.ellips(12, 21, 9, 1, R.bla[2]); V.ellips(12, 20, 9, 1, R.vitt[0]);
      V.rect(11, 4, 2, 16, R.vitt[1]); V.rect(12, 6, 1, 14, R.vitt[2]);
      V.linje(12, 3, 4, 6, R.gul[2]); V.linje(12, 3, 19, 6, R.gul[2]); V.rect(10, 1, 4, 3, R.gul[1]); V.rect(10, 1, 3, 1, R.gul[0]);
      for (const [cx, a, b, h] of [[5, R.rod, R.vitt, 0], [18, R.bla, R.gul, 3]]) { kula(V, cx, 9, 4, 4, a, randig(4, 0.5, a, b)); V.px(cx - 2, 14, R.tra[3]); V.px(cx + 2, 14, R.tra[3]); huvud(V, cx - 1, 14, h); V.rect(cx - 2, 17, 5, 3, R.tra[1]); V.rect(cx - 2, 17, 5, 1, R.tra[0]); V.rect(cx - 2, 19, 5, 1, R.tra[3]); }
    });
  },
};

// =====================================================================================================================
// MINITÅG 5 × 3, h14
// =====================================================================================================================
// banan: en rektangel med runda hörn, stegad 0,5 punkt. s = 0 framför stationen, tåget åker åt höger
const MT_BANA = (() => {
  const x0 = 6, x1 = 69, y0 = 14, y1 = 41, r = 12, p = [];
  const rak = (ax, ay, bx, by) => { const n = Math.round(Math.hypot(bx - ax, by - ay) * 2); for (let i = 0; i < n; i++) p.push([ax + (bx - ax) * i / n, ay + (by - ay) * i / n]); };
  const hornet = (cx, cy, a0) => { const n = Math.round(r * Math.PI); for (let i = 0; i < n; i++) { const a = a0 - i / n * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  rak(52, y1, x1 - r, y1); hornet(x1 - r, y1 - r, Math.PI / 2); rak(x1, y1 - r, x1, y0 + r); hornet(x1 - r, y0 + r, 0);
  rak(x1 - r, y0, x0 + r, y0); hornet(x0 + r, y0 + r, -Math.PI / 2); rak(x0, y0 + r, x0, y1 - r); hornet(x0 + r, y1 - r, Math.PI); rak(x0 + r, y1, 52, y1);
  return p;
})();
const mtVid = (s) => { const n = MT_BANA.length, i = mod(Math.round(s * 2), n), a = MT_BANA[mod(i - 5, n)], b = MT_BANA[mod(i + 5, n)]; return { x: MT_BANA[i][0], y: MT_BANA[i][1], dx: (b[0] - a[0]) / 5, dy: (b[1] - a[1]) / 5 }; };
// fas → del av varvet, med mjuk start och inbromsning
function mtVarv(f) { const a = 0.14, v = 1 / (1 - a); return f < a ? v * f * f / (2 * a) : f > 1 - a ? 1 - v * (1 - f) * (1 - f) / (2 * a) : v * (f - a / 2); }
const mtBana = () => B('mt:bana', 88, 60, (P) => {
  const V = vy(P, 4, 4), n = MT_BANA.length;
  for (const [x, y] of MT_BANA) V.ellips(Math.round(x), Math.round(y) + 1, 5, 4, R.sand[3]);
  for (const [x, y] of MT_BANA) V.ellips(Math.round(x), Math.round(y), 5, 4, R.sand[2]);
  for (let i = 0; i < 150; i++) { const [x, y] = MT_BANA[Math.floor(A().hash(i, 1) * n)]; V.px(x + Math.floor(A().hash(i, 2) * 9) - 4, y + Math.floor(A().hash(i, 3) * 7) - 3, A().hash(i, 4) < 0.5 ? R.sand[1] : R.sand[3]); }
  // sliprar och räls
  for (let i = 0; i < n; i += 8) { const { x, y, dx, dy } = mtVid(i / 2), l = Math.hypot(dx, dy) || 1; for (let k = -4; k <= 4; k++) { const sx = x - dy / l * k, sy = y + dx / l * k * 0.8; V.px(sx, sy, R.tra[3]); V.px(sx + Math.round(Math.abs(dx / l)), sy + Math.round(Math.abs(dy / l)), R.tra[2]); } }
  for (const [k, c] of [[-2.6, R.metall[1]], [2.6, R.metall[0]]]) for (let i = 0; i < n; i++) { const { x, y, dx, dy } = mtVid(i / 2), l = Math.hypot(dx, dy) || 1, sx = x - dy / l * k, sy = y + dx / l * k * 0.8, u = V.get(sx, sy + 1); V.px(sx, sy, c); if (u !== R.metall[0] && u !== R.metall[1]) V.px(sx, sy + 1, R.metall[3]); }
}, { kontur: false });
const MT_LAMP = [[10, 13], [14, 13], [18, 13], [22, 13], [26, 13], [30, 13], [34, 13], [38, 13]];
const mtHus = (guld) => B('mt:hus:' + (guld ? 1 : 0), 46, 52, (P) => {
  const V = vy(P, -4, 15), k = guld ? R.gul : R.vitt;
  // perrongen
  V.rect(10, 31, 32, 4, R.sten[1]); V.rect(10, 31, 32, 1, R.sten[0]); V.rect(10, 34, 32, 1, R.sten[3]); for (let x = 14; x < 42; x += 5) V.px(x, 33, R.sten[2]);
  // väggen: gräddvit panel med tegelfot
  V.rect(13, 12, 23, 19, R.papper[1]); V.rect(13, 12, 23, 3, R.papper[3]); V.rect(13, 15, 1, 16, R.papper[0]); V.rect(34, 13, 2, 18, R.papper[2]);
  for (let x = 17; x < 34; x += 4) V.rect(x, 15, 1, 13, R.papper[2]);
  V.rect(13, 28, 23, 3, R.tak[2]); V.rect(13, 28, 23, 1, R.tak[1]);
  // fönster och dörr
  for (const x of [15, 29]) { V.rect(x, 17, 6, 8, R.tra[3]); V.rect(x + 1, 18, 4, 6, R.vatten[1]); V.rect(x + 1, 18, 2, 2, R.vatten[0]); V.rect(x + 3, 18, 1, 6, R.tra[3]); V.rect(x, 25, 6, 1, R.gras[2]); V.px(x + 1, 25, R.rod[1]); V.px(x + 4, 25, R.gul[1]); V.rect(x, 26, 6, 1, R.tra[3]); }
  V.rect(22, 17, 6, 14, R.gras[4]); V.rect(23, 18, 4, 13, R.gras[3]); V.rect(23, 18, 1, 13, R.gras[2]); V.rect(24, 19, 2, 4, R.gul[1]); V.px(26, 25, R.gul[0]);
  // taket
  for (let j = 0; j < 12; j++) {
    const y = 1 + j, a = Math.round(14 - j * 0.45), b = Math.round(35 + j * 0.45);
    for (let x = a; x <= b; x++) V.px(x, y, j % 4 === 0 ? R.tak[0] : j % 4 === 3 || (x + (j >> 2) * 3) % 6 === 0 ? R.tak[2] : R.tak[1]);
    V.px(b, y, R.tak[3]); V.px(b - 1, y, R.tak[2]);
  }
  V.rect(8, 13, 33, 2, k[1]); V.rect(8, 13, 33, 1, k[0]); V.rect(8, 14, 33, 1, k[2]);
  slackta(V, MT_LAMP);
  // klocktornet
  V.rect(20, -6, 10, 11, R.papper[1]); V.rect(20, -6, 1, 11, R.papper[0]); V.rect(28, -6, 2, 11, R.papper[2]);
  kula(V, 25, -1, 3, 3, R.vitt); V.rect(25, -3, 1, 3, R.mork[2]); V.rect(25, -1, 2, 1, R.mork[2]);
  spets(V, 25, -13, -7, 0, 7, R.tak);
  // en lykta på perrongen
  V.rect(39, 22, 1, 10, R.mork[1]); V.rect(38, 19, 3, 3, R.lampaAv[0]); V.rect(38, 18, 3, 1, R.mork[1]);
});
const mtBerg = () => B('mt:berg', 40, 54, (P) => {
  const V = vy(P, -44, 14);
  // kullen: gräsklädda klumpar, de bakre först, med ljuset uppifrån vänster
  const klump = (cx, cy, rx, ry) => {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
      const nx = x / (rx + 0.3), ny = y / (ry + 0.3), d = nx * nx + ny * ny + Math.sin((cx + x) * 1.7 + y) * 0.05;
      if (d > 1 || cy + y > 34) continue;
      const l = -(nx * 0.62 + ny * 0.78) + Math.sin(x * 1.1 + y * 0.6) * 0.07;
      V.px(cx + x, cy + y, ton(R.gras, l > 0.62 ? 0 : l > 0.18 ? 1 : l > -0.3 ? 2 : l > -0.7 ? 3 : 4));
    }
  };
  V.rect(52, 14, 27, 21, R.gras[3]);
  for (const k of [[65, 6, 12, 11], [57, 13, 8, 9], [73, 13, 7, 9], [55, 24, 6, 9], [62, 21, 8, 10], [76, 25, 4, 9], [54, 31, 5, 4]]) klump(...k);
  // stenar vid foten
  for (const [x, y] of [[52, 32], [58, 33]]) { V.rect(x, y - 1, 4, 3, R.sten[2]); V.rect(x, y - 2, 3, 2, R.sten[1]); V.rect(x, y - 2, 2, 1, R.sten[0]); V.rect(x, y + 1, 4, 1, R.sten[3]); }
  for (const [x, y, f] of [[55, 10, R.vitt], [66, 1, R.gul], [53, 21, R.rosa], [74, 9, R.vitt], [59, 15, R.gul], [57, 27, R.vitt]]) { V.px(x, y, f[0]); V.px(x + 1, y, f[1]); }
  // två granar på toppen
  for (const [x, y, h] of [[61, 1, 13], [70, 3, 12]]) { V.rect(x, y, 1, 3, R.tra[3]); for (let j = 0; j < h; j++) { const w = Math.floor((j % 4) * 0.7 + j * 0.3); for (let i = -w; i <= w; i++) V.px(x + i, y - h + j, i < -w / 3 ? R.gras[2] : i > w / 2 ? R.gras[4] : R.gras[3]); } }
  // tunnelns stenvalv, mynningen mot kameran
  for (let y = 14; y <= 35; y++) for (let x = 60; x <= 78; x++) {
    const dx = x - 69, in1 = y >= 24 ? Math.abs(dx) <= 6 : dx * dx + (y - 24) * (y - 24) <= 40, ut1 = y >= 24 ? Math.abs(dx) <= 8 : dx * dx + (y - 24) * (y - 24) <= 74;
    if (in1) V.px(x, y, MORKT); else if (ut1) { const f = y >= 24 ? (y - 24) % 4 === 3 : Math.floor(Math.atan2(y - 24, dx) * 4.5 + 30) % 2 === 0; V.px(x, y, f ? R.sten[3] : dx < -2 ? R.sten[0] : dx < 5 ? R.sten[1] : R.sten[2]); }
  }
  V.rect(68, 15, 3, 3, R.sten[0]); V.px(70, 17, R.sten[2]);
});
const MT_VAGN = [R.rod, R.gul, R.bla];
// loket (k = 0) och vagnarna sedda från sidan, tittar åt höger. sk = lutning i kurvan eller när en vagn har spårat ur
const mtSida = (k, sk, n) => B(`mt:sida:${k}:${sk}:${n}`, 22, 24, (P) => {
  const V = vy(P, 4, 7, sk, 7);
  if (k === 0) {
    const f = R.gras;
    V.rect(7, 4, 6, 4, f[2]); V.rect(7, 4, 6, 1, f[0]); V.rect(7, 7, 6, 1, f[4]); V.rect(12, 5, 1, 2, f[3]); V.rect(9, 4, 1, 4, R.gul[1]);   // pannan
    V.rect(10, 1, 2, 3, R.mork[1]); V.rect(9, 0, 4, 1, R.mork[0]); V.rect(9, -1, 4, 1, R.rod[1]);                              // skorstenen
    V.rect(7, 2, 2, 2, R.gul[1]); V.px(7, 2, R.gul[0]);
    V.rect(1, 0, 6, 8, f[3]); V.rect(1, 0, 1, 8, f[2]); V.rect(2, 1, 4, 3, R.mork[2]); V.rect(0, -2, 8, 2, R.rod[1]); V.rect(0, -2, 8, 1, R.rod[0]); V.rect(1, -1, 7, 1, R.rod[2]);   // hytten
    huvud(V, 3, 1, 7); V.rect(3, 1, 3, 1, R.bla[1]);
    V.rect(0, 8, 13, 1, R.rod[2]); V.px(13, 5, R.gul[0]); V.px(13, 8, R.rod[2]); V.rect(13, 9, 2, 1, R.rod[2]);
    for (const x of [1, 5, 9]) { V.rect(x, 9, 3, 2, R.mork[1]); V.px(x + 1, 9, R.gul[2]); V.px(x, 10, R.mork[2]); }
    V.rect(2, 9, 9, 1, R.metall[2]); V.px(6, 9, R.rod[1]);
  } else {
    const f = MT_VAGN[k - 1];
    if (n > 0) { huvud(V, 2, 0, k * 3); V.rect(2, 3, 3, 1, TROJA[(k * 3) % 8][1]); }
    if (n > 1) { huvud(V, 7, 0, k * 3 + 1); V.rect(7, 3, 3, 1, TROJA[(k * 3 + 2) % 8][1]); }
    V.rect(1, 4, 10, 4, f[1]); V.rect(1, 4, 10, 1, f[0]); V.rect(1, 7, 10, 1, f[2]); V.rect(10, 5, 1, 3, f[2]); V.rect(3, 5, 6, 1, R.vitt[0]); V.px(5, 6, R.vitt[1]);
    V.rect(0, 8, 13, 1, R.mork[1]); for (const x of [2, 7]) { V.rect(x, 9, 3, 2, R.mork[1]); V.px(x + 1, 9, R.metall[1]); V.px(x, 10, R.mork[2]); }
  }
});
const mtDjup = (k, bak, n) => B(`mt:djup:${k}:${bak ? 1 : 0}:${n}`, 13, 18, (P) => {
  const V = vy(P, 1, 3);
  if (k === 0) {
    const f = R.gras;
    V.rect(1, 1, 9, 10, f[3]); V.rect(1, 1, 1, 10, f[2]); V.rect(0, -1, 11, 2, R.rod[1]); V.rect(0, -1, 11, 1, R.rod[0]); V.rect(0, 0, 11, 1, R.rod[2]);
    if (bak) { V.rect(3, 2, 5, 4, R.mork[2]); huvud(V, 4, 3, 7); V.rect(4, 3, 3, 1, R.bla[1]); V.rect(3, 7, 5, 2, R.tra[4]); }
    else { V.rect(2, 2, 2, 2, R.vatten[0]); V.rect(7, 2, 2, 2, R.vatten[1]); kula(V, 5, 7, 3, 3, f); V.rect(4, 6, 3, 2, R.gul[0]); V.rect(4, 0, 3, 3, R.mork[1]); V.rect(4, -2, 3, 1, R.mork[0]); V.rect(4, -1, 3, 1, R.rod[2]); }
    V.rect(1, 11, 9, 1, R.rod[2]); V.rect(1, 12, 2, 1, R.mork[2]); V.rect(8, 12, 2, 1, R.mork[2]);
  } else {
    const f = MT_VAGN[k - 1];
    if (n > 0) huvud(V, 2, 2, k * 3); if (n > 1) huvud(V, 6, 2, k * 3 + 1);
    V.rect(1, 5, 9, 1, f[0]); V.rect(1, 6, 9, 4, f[1]); V.rect(1, 9, 9, 1, f[2]); V.rect(9, 6, 1, 4, f[2]); V.rect(3, 7, 5, 1, R.vitt[0]);
    V.rect(1, 10, 9, 1, R.mork[1]); V.rect(1, 11, 2, 1, R.mork[2]); V.rect(8, 11, 2, 1, R.mork[2]);
  }
});
function mtTag(L) {
  const s0 = L.kor && !L.trasig ? mtVarv(L.fas || 0) * MT_BANA.length / 2 : 0, ut = [];
  for (let k = 0; k < 4; k++) ut.push({ k, ...mtVid(s0 - (k ? 1 + k * 12.5 : 0)) });
  return ut;
}
const mtUppat = (v) => Math.abs(v.dx) < 0.9;
function mtRitaVagn(g, x, y, v, L) {
  const n = v.k ? Math.max(0, Math.min(2, (L.akare || 0) - (v.k - 1) * 2)) : 0, px = x + Math.round(v.x), py = y + Math.round(v.y);
  if (L.trasig && v.k === 2) { lagg(g, mtSida(2, 0.35, 0), px - 11, py - 13); return; }
  if (mtUppat(v)) { lagg(g, mtDjup(v.k, v.dy < 0, n), px - 6, py - 12); return; }
  const sp = v.dx < 0, lut = Math.max(-0.5, Math.min(0.5, Math.round(v.dy / Math.abs(v.dx) * 0.6 * 4) / 4));
  lagg(g, mtSida(v.k, lut, n), px - 11 + (sp ? 1 : 0), py - 15, sp);
}
const minitag = {
  fot: [5, 3], hojd: 14,
  rita(g, x, y, t, L) {
    lagg(g, mtBana(), x - 4, y - 4);
    const tag = mtTag(L).sort((a, b) => a.y - b.y);
    const iTunnel = (v) => v.x > 60 && v.y < 35 && v.y > 17;
    // ångan (bakom huset när loket är där)
    const lok = tag.find((v) => v.k === 0);
    const anga = () => {
    if (L.kor && !L.trasig && !(iTunnel(lok) || (lok.x > 50 && lok.y < 20))) {
      const upp = mtUppat(lok), bx = lok.x + (upp ? 0 : lok.dx > 0 ? 4 : -4), by = lok.y - (upp ? 14 : 17);
      for (let i = 0; i < 3; i++) {
        const u = mod(t * 1.4 + i / 3, 1), r = u < 0.3 ? 1 : 2, sx = Math.round(x + bx - lok.dx * u * 4 + Math.sin(i * 3 + u * 4)), sy = Math.round(y + by - u * 8);
        g.globalAlpha = (0.9 - u * 0.7) * fart(L, 0.05); punkt(g, sx - r, sy, R.vitt[0], r * 2 + 1, 1); punkt(g, sx - r + 1, sy - 1, R.vitt[0], r * 2 - 1, 1); punkt(g, sx - r + 1, sy + 1, R.vitt[1], r * 2 - 1, 1);
      }
      g.globalAlpha = 1;
    }
    };
    for (const v of tag) if (v.y < 27 && !iTunnel(v)) mtRitaVagn(g, x, y, v, L);
    if (lok.y < 27) anga();
    markskugga(g, x + 27, y + 33, 18, 3); lagg(g, mtHus(niva(L) >= 10), x + 4, y - 15);
    markskugga(g, x + 65, y + 33, 17, 3); lagg(g, mtBerg(), x + 44, y - 14);
    for (const v of tag) if (iTunnel(v) && v.y > 22) { g.save(); g.beginPath(); g.rect(x + 63, y + 18, 13, 30); g.clip(); mtRitaVagn(g, x, y, v, L); g.restore(); }
    for (const v of tag) if (v.y >= 27 && !iTunnel(v)) mtRitaVagn(g, x, y, v, L);
    if (lok.y >= 27) anga();
    if (L.trasig) lagg(g, lucka(), x + 66, y + 40);
    else if (niva(L) >= 5) { vimpel(g, x + 12, y - 5, t, R.gul); vimpel(g, x + 36, y - 5, t + 0.1, R.gul); }
  },
  lampor(g, x, y, t, L) {
    sken(g, 'minitag', x, y, t, L, 0.26);
    slinga(g, x, y, MT_LAMP, t, L);
    g.globalAlpha = L.trasig ? 0.6 : 1;
    for (const wx of [16, 30]) { punkt(g, x + wx, y + 18, 0xffe070, 2, 6); punkt(g, x + wx + 3, y + 18, 0xf0b040, 1, 6); punkt(g, x + wx, y + 18, 0xfff4b0, 2, 2); }
    punkt(g, x + 24, y + 19, 0xffe070, 2, 4); punkt(g, x + 23, y - 3, 0xfff4c0, 5, 5); punkt(g, x + 25, y - 3, R.mork[2], 1, 3); punkt(g, x + 25, y - 1, R.mork[2], 2, 1);
    g.globalAlpha = 1;
    if (L.trasig) return;
    punkt(g, x + 38, y + 19, 0xfff0a0, 3, 3); lampa(g, x + 39, y + 20, R.lampaPa[1]); lampa(g, x + 61, y + 20, R.lampaPa[1]); lampa(g, x + 77, y + 20, R.lampaPa[1]);
    const lok = mtTag(L)[0];
    if (lok.y > 34 || lok.x < 52) { const d = !mtUppat(lok) ? [lok.dx > 0 ? 6 : -6, -4] : lok.dy > 0 ? [0, -3] : null; if (d) lampa(g, x + lok.x + d[0], y + lok.y + d[1], 0xffe070); }
    if (niva(L) >= 5) { const s = Math.floor(t * 4); [[62, -9], [60, -4], [64, -3], [71, -4], [69, 0], [73, 1]].forEach(([a, b], i) => lampa(g, x + a, y + b, FARG[mod(i + s, 4)], mod(i + s, 3) !== 0)); }
  },
  ljus(t, L) {
    if (L.trasig) return [[26, 26, 16, 0xffd890, 0.35]];
    const ut = [[26, 24, 28, 0xffd890, 0.9], [25, -1, 14, 0xffe0a0, 0.7], [69, 28, 16, 0xffb870, 0.6]], lok = mtTag(L)[0];
    if (lok.y > 34 || lok.x < 52) ut.push([Math.round(lok.x + lok.dx * 6), Math.round(lok.y + lok.dy * 5), 14, 0xffe8b0, 0.7]);
    return ut;
  },
  ikon() {
    return B('mt:ikon', 24, 24, (P) => {
      const V = vy(P), f = R.gras;
      V.rect(1, 20, 22, 1, R.metall[1]); for (let x = 2; x < 23; x += 4) V.rect(x, 21, 2, 1, R.tra[3]);
      V.rect(10, 9, 10, 7, f[2]); V.rect(10, 9, 10, 1, f[0]); V.rect(10, 10, 9, 1, f[1]); V.rect(10, 15, 10, 1, f[4]); V.rect(13, 9, 1, 7, R.gul[1]); V.rect(17, 9, 1, 7, R.gul[1]); V.rect(19, 10, 1, 5, f[3]);
      V.rect(15, 5, 3, 4, R.mork[1]); V.rect(14, 3, 5, 2, R.rod[1]); V.rect(14, 3, 5, 1, R.rod[0]);
      V.rect(3, 6, 7, 10, f[3]); V.rect(3, 6, 1, 10, f[1]); V.rect(5, 8, 4, 4, R.vatten[0]); V.rect(2, 4, 9, 2, R.rod[1]); V.rect(2, 4, 9, 1, R.rod[0]);
      V.rect(2, 16, 19, 1, R.rod[2]); V.rect(20, 11, 2, 2, R.gul[0]); V.rect(20, 17, 2, 2, R.rod[2]); V.px(22, 18, R.rod[2]);
      for (const x of [3, 9, 15]) { V.rect(x, 16, 4, 4, R.mork[1]); V.rect(x + 1, 17, 2, 2, R.gul[1]); }
      V.rect(17, 0, 3, 2, R.vitt[0]); V.rect(20, 0, 2, 1, R.vitt[1]);
    });
  },
};

// =====================================================================================================================
// SPEGELLABYRINT 3 × 3, h20
// =====================================================================================================================
// speglarna: [x, y, bredd, höjd, lutning per punkt åt höger]
const LB_SPEGEL = [[3, 19, 7, 17, 0.5], [13, 23, 4, 17, 0], [32, 23, 4, 17, 0], [39, 22, 7, 17, -0.5]];
const lbTopp = (x) => (x < 11 ? 14 + Math.round(Math.max(0, x) * 0.45) : x > 37 ? 14 + Math.round(Math.max(0, 48 - x) * 0.45) : 19);
const lbBotten = (x) => (x < 11 ? 38 + Math.round(x * 0.5) : x > 37 ? 38 + Math.round((48 - x) * 0.5) : 44);
const LB_LAMP = []; for (let i = 0; i <= 12; i++) LB_LAMP.push([i * 4, lbTopp(i * 4)]);
const LB_DORR = [[19, 29], [19, 33], [19, 37], [19, 41], [29, 29], [29, 33], [29, 37], [29, 41], [21, 25], [27, 25], [24, 23]];
const LB_HIMMEL = [[23, -3], [29, 4], [20, 9], [9, 6], [38, 3], [42, 10], [26, 13], [5, 12], [13, 1]];
const lbHus = (guld, tr) => B(`lb:hus:${guld ? 1 : 0}:${tr ? 1 : 0}`, 60, 72, (P) => {
  const V = vy(P, 6, 20), kant = guld ? R.gul : R.lila;
  // av de åtta sidorna syns tre. Vänster är ljus, mitten bas, höger i skugga
  for (let x = 1; x <= 47; x++) {
    const r = R.rosa, l = x < 11 ? 0 : x < 38 ? 1 : 2, b = lbBotten(x), o = lbTopp(x);
    for (let y = o; y <= b; y++) V.px(x, y, y > b - 3 ? ton(kant, l + 1) : r[l]);
    V.px(x, b - 3, ton(kant, l)); V.px(x, b + 1, ton(kant, 3)); V.px(x, o + 3, ton(r, l + 1)); V.px(x, o + 2, ton(r, l + 1));
  }
  for (const x of [1, 11, 37, 47]) for (let y = lbTopp(x); y <= lbBotten(x); y++) { V.px(x, y, R.gul[1]); if (x < 47) V.px(x + 1, y, R.gul[2]); }
  // speglarna: guldram och ljusblått glas i tre fält
  for (const [sx, sy, w, h, k] of LB_SPEGEL) for (let i = -1; i <= w; i++) for (let j = -1; j <= h; j++) {
    const y = sy + j + Math.round(i * k), ram = i < 0 || j < 0 || i === w || j === h;
    V.px(sx + i, y, ram ? (i < 0 || j < 0 ? R.gul[0] : R.gul[2]) : i + j < 6 ? 0xe4f6fa : i + j < 13 ? R.vatten[0] : i + j < 19 ? 0x8cd2e8 : R.vatten[1]);
  }
  if (tr) { V.linje(40, 26, 43, 31, R.bla[3]); V.linje(43, 31, 40, 35, R.bla[3]); V.linje(43, 30, 45, 26, R.bla[2]); }   // en spricka
  // dörren: ett valv med draperi, och speglar i gången innanför
  for (let y = 21; y <= 44; y++) for (let x = 18; x <= 30; x++) {
    const d = x - 24, i1 = y >= 28 ? Math.abs(d) <= 4 : d * d + (y - 28) * (y - 28) <= 18, u1 = y >= 28 ? Math.abs(d) <= 6 : d * d + (y - 28) * (y - 28) <= 40;
    if (i1) V.px(x, y, MORKT); else if (u1) V.px(x, y, d > 5 ? R.gul[2] : d < -5 ? R.gul[0] : R.gul[1]);
  }
  V.linje(20, 43, 23, 37, R.bla[3]); V.linje(28, 43, 25, 37, R.bla[3]); V.rect(23, 30, 3, 8, R.bla[2]); V.rect(24, 31, 1, 6, R.bla[1]); V.rect(21, 28, 1, 14, R.bla[3]); V.rect(27, 28, 1, 14, R.bla[3]);
  if (tr) { V.rect(20, 25, 9, 3, R.rod[2]); V.rect(27, 28, 3, 12, R.rod[1]); V.rect(28, 40, 3, 3, R.rod[2]); }
  else for (let y = 25; y < 40; y++) { const w = y < 29 ? 3 : y < 35 ? 2 : 1; V.rect(20, y, w, 1, R.rod[1]); V.px(20 + w - 1, y, R.rod[2]); V.rect(29 - w, y, w, 1, R.rod[2]); V.px(29 - w, y, R.rod[1]); }
  slackta(V, LB_DORR);
  // trappan
  V.rect(17, 45, 15, 2, R.sten[1]); V.rect(17, 45, 15, 1, R.sten[0]); V.rect(15, 47, 19, 1, R.sten[3]);
  // takfoten
  for (let x = -1; x <= 49; x++) { const y = lbTopp(x); V.px(x, y - 1, R.gul[0]); V.px(x, y, R.gul[1]); V.px(x, y + 1, R.gul[2]); }
  slackta(V, LB_LAMP);
  // kupolen: en natthimmel med guldspröt och stjärnor
  for (let y = -10; y <= 18; y++) for (let x = -1; x <= 49; x++) {
    const v = (y - 15) / 23.4, w = Math.sqrt(Math.max(0, 1 - v * v)) * 24.5, u = (x - 24) / (w || 1);
    if (Math.abs(u) > 1 || y > lbTopp(x) - 2) continue;
    const l = -(u * 0.7 + v * 0.75), sp = [-0.92, -0.42, 0.42, 0.92].some((q) => Math.abs(x - 24 - q * w) < 0.5);
    V.px(x, y, sp ? (u < 0 ? R.gul[1] : R.gul[2]) : ton(R.bla, l > 0.85 ? 0 : l > 0.32 ? 1 : l > -0.1 ? 2 : 3));
  }
  for (const [x, y] of LB_HIMMEL) { V.px(x, y, R.gul[0]); if ((x + y) % 2 === 0) { V.px(x - 1, y, R.gul[1]); V.px(x + 1, y, R.gul[1]); V.px(x, y - 1, R.gul[1]); V.px(x, y + 1, R.gul[1]); } }
  V.rect(20, -9, 9, 2, R.gul[2]); V.rect(20, -9, 9, 1, R.gul[1]); V.rect(21, -10, 7, 1, R.gul[0]);
});
// stjärnan på taket snurrar: n = 0–5, bredden ändras
const LB_ST = [6, 5, 3, 1, 3, 5];
const lbStjarna = (n, tr) => B(`lb:stjarna:${n}:${tr ? 1 : 0}`, 17, 16, (P) => {
  const b = LB_ST[n] / 6, V = vy(P, 8, 6, tr ? 0.5 : 0, 0);
  [0, 0, 1, 5, 4, 3, 3, 4, 4].forEach((c, j) => { for (let x = -c; x <= c; x++) { if (j > 6 && Math.abs(x) < (j - 6) * 1.5) continue; V.px(Math.round(x * b), j - 5, x + j < 3 ? R.gul[0] : x > 2 || j > 6 ? R.gul[2] : R.gul[1]); } });
});
// en spegelbild av en gäst: utdragen eller hopklämd
const LB_FORM = [[5, 6, 4, 5], [2, 4, 7, 4], [4, 4, 3, 3], [3, 3, 6, 6]];
const lbSpegelbild = (i, k) => B(`lb:sb:${i}:${k}`, 7, 18, (P) => {
  const [w, hh, kh, bh] = LB_FORM[i], h = HUD[(i * 3 + 2 + k) % 5], tr = TROJA[(i * 3 + k) % 8], x = (7 - w) >> 1, y0 = 17 - hh - kh - bh;
  P.rect(x, y0, w, hh, h[1]); P.rect(x, y0, w, Math.max(1, hh >> 2), HAR[(i + k * 2) % 6]); P.px(x + (w > 3 ? 1 : 0), y0 + (hh >> 1), R.mork[2]); P.px(x + w - (w > 3 ? 2 : 1), y0 + (hh >> 1), R.mork[2]);
  if (hh > 4) P.px(3, y0 + hh - 2, R.rod[2]);
  P.rect(x, y0 + hh, w, kh, tr[1]); P.rect(x, y0 + hh, 1, kh, tr[0]); P.rect(x + w - 1, y0 + hh, 1, kh, tr[2]); P.rect(x, y0 + hh + kh, w, bh, R.bla[2]); if (w > 3) P.rect(3, y0 + hh + kh + 1, 1, bh, 0x8cd2e8);
}, { kontur: false });
const labyrint = {
  fot: [3, 3], hojd: 20,
  rita(g, x, y, t, L) {
    const tr = !!L.trasig, ak = tr ? 0 : L.akare || 0;
    markskugga(g, x + 24, y + 44, 27, 4);
    lagg(g, lbHus(niva(L) >= 10, tr), x - 6, y - 20);
    LB_SPEGEL.forEach(([sx, sy, w, h, k], i) => {
      // gästernas spegelbilder guppar när de går förbi
      if (i < ak && mod(t * 0.32 + i * 0.25, 1) < 0.8) {
        const dy = Math.round(sy + 3 * k), gu = Math.floor(t * 2 + i * 0.7) % 2;
        g.save(); g.beginPath(); g.rect(x + sx, y + dy, w, h - 1); g.clip();
        lagg(g, lbSpegelbild(i, Math.floor(t * 0.32 + i * 0.25) % 3), x + sx + ((w - 7) >> 1), y + dy + h - 17 + gu); g.restore();
      }
      // blänket som sveper över glaset
      const p = Math.floor(mod(t * 0.55 + i * 0.16, 1) * 60) - 4;
      for (let j = 0; j < h; j++) for (const d of [0, 1, 4]) { const a = p + d - j; if (a >= 0 && a < w) punkt(g, x + sx + a, y + sy + j + Math.round(a * k), 0xffffff); }
    });
    lagg(g, lbStjarna(tr ? 0 : Math.floor(mod(t * 0.7, 1) * 6), tr), x + 16, y - 20 + (tr ? 1 : 0));
    if (tr) lagg(g, lucka(), x + 34, y + 39);
    else if (niva(L) >= 5) { vimpel(g, x + 1, y + 5, t, R.rosa); vimpel(g, x + 46, y + 5, t, R.rosa); }
  },
  lampor(g, x, y, t, L) {
    sken(g, 'labyrint', x, y, t, L, 0.34);
    slinga(g, x, y, LB_LAMP, t, L);
    if (L.trasig) return;
    const s = Math.floor(t * 5);
    slinga(g, x, y, LB_DORR, t, L, FARG);
    // stjärnorna på kupolen tindrar
    LB_HIMMEL.forEach(([a, b], i) => lampa(g, x + a, y + b, R.lampaPa[1], A().hash(i, s >> 1, 2) < 0.65));
    lagg(g, lbStjarna(Math.floor(mod(t * 0.7, 1) * 6), false), x + 16, y - 20); lampa(g, x + 24, y - 16, 0xfff0a0);
    if (niva(L) >= 5) for (let i = 0; i < 4; i++) for (const a of [12, 37]) lampa(g, x + a, y + 23 + i * 5, FARG[mod(i + s, 4)], mod(i + s, 2) === 0);
  },
  ljus(t, L) { return L.trasig ? [[24, 36, 14, 0xffd890, 0.3]] : [[24, 36, 24, 0xffd890, 0.85], [24, -13, 16, 0xffe070, 0.9], [8, 28, 15, 0x9ce0ff, 0.7], [40, 28, 15, 0x9ce0ff, 0.7], [24, 6, 24, 0x7890ff, 0.4]]; },
  ikon() {
    return B('lb:ikon', 24, 24, (P) => {
      const V = vy(P);
      for (let y = 5; y < 13; y++) { const w = Math.round(Math.sqrt(1 - ((y - 13) / 9) ** 2) * 10.5); for (let d = -w; d < w; d++) V.px(12 + d, y, ton(R.bla, d < -w / 2 ? 0 : d < w / 3 ? 1 : 2)); }
      V.px(7, 9, R.gul[0]); V.px(16, 8, R.gul[0]); V.px(12, 11, R.gul[0]);
      V.rect(2, 13, 20, 8, R.rosa[1]); V.rect(20, 13, 2, 8, R.rosa[2]); V.rect(1, 12, 22, 1, R.gul[1]); V.rect(1, 13, 22, 1, R.gul[2]); V.rect(2, 21, 20, 1, R.lila[2]);
      for (const x of [3, 17]) { V.rect(x, 15, 4, 5, R.vatten[0]); V.px(x, 17, 0xffffff); V.px(x + 1, 16, 0xffffff); V.px(x + 2, 15, 0xffffff); V.px(x + 3, 19, R.vatten[1]); }
      V.rect(9, 15, 6, 6, R.gul[1]); V.rect(10, 16, 4, 5, MORKT); V.px(10, 16, R.rod[1]); V.px(10, 17, R.rod[1]); V.px(13, 16, R.rod[2]); V.px(13, 17, R.rod[2]);
      V.rect(11, 0, 2, 5, R.gul[1]); V.rect(9, 1, 6, 2, R.gul[1]); V.rect(9, 1, 3, 1, R.gul[0]); V.px(10, 4, R.gul[2]); V.px(13, 4, R.gul[2]);
    });
  },
};

// =====================================================================================================================
// LUSTIGA HUSET 3 × 3, h30
// =====================================================================================================================
const LH_V = (y) => Math.round(1 + 2.2 * Math.sin(y * 0.13 + 0.4)), LH_H = (y) => Math.round(46 + 2.2 * Math.sin(y * 0.13 + 1.3));
const LH_LAMP = []; for (let i = 0; i <= 12; i++) LH_LAMP.push([i * 4, Math.round(1 + Math.sin(i * 0.8) * 1.6)]);
const LH_HUD = [0xfff4e0, 0xffe2c4, 0xf0c49c, 0xd09a74];
const lhHus = (guld, tr) => B(`lh:hus:${guld ? 1 : 0}:${tr ? 1 : 0}`, 62, 82, (P) => {
  const V = vy(P, 7, 32, tr ? 0.07 : 0, 24);
  // väggen: böljande ränder i gult och orange
  for (let y = 0; y <= 42; y++) {
    const a = LH_V(y), b = LH_H(y);
    for (let x = a; x <= b; x++) {
      const u = (x - a) / (b - a), r = (Math.floor(u * 9.99) & 1) ? R.gul : R.ora;
      V.px(x, y, ton(r, (u < 0.12 ? 0 : u < 0.78 ? 1 : 2) + (y < 5 ? 1 : 0)));
    }
  }
  // foten
  for (let x = 0; x <= 48; x++) { const r = (x >> 2) & 1 ? R.bla : R.lila; V.px(x, 41, r[0]); V.px(x, 42, r[1]); V.px(x, 43, r[2]); V.px(x, 44, r[3]); }
  // taket: skevt och svängt, med en krökt tipp åt höger
  for (let y = -20; y <= 0; y++) {
    const u = (y + 20) / 20, hw = 2 + Math.pow(u, 1.25) * 23, cx = 24 + Math.pow(1 - u, 2) * 9;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const q = (x - cx) / hw, yy = y + 40 + Math.sin(x * 0.25) * 1.5, rad = Math.floor(yy / 4), s = mod(yy, 4) < 1;
      V.px(x, y, ton(R.turkos, (q < -0.45 ? 0 : q < 0.35 ? 1 : 2) + (s || mod(x + rad * 3, 7) === 0 ? 1 : 0)));
    }
  }
  // takfoten vågar sig
  const k = guld ? R.gul : R.rosa;
  for (let x = -1; x <= 49; x++) { const y = Math.round(1 + Math.sin(x * 0.2) * 1.6); V.px(x, y - 1, k[0]); V.px(x, y, k[1]); V.px(x, y + 1, k[1]); V.px(x, y + 2, k[2]); }
  slackta(V, LH_LAMP);
  // ett skevt vindsfönster
  for (let x = 12; x <= 20; x++) for (let y = -12; y <= -3; y++) {
    const o = -9 - Math.round((x - 12) / 4), n = -3 - Math.round((x - 12) / 8);
    if (y < o || y > n) continue;
    V.px(x, y, x === 12 || y === o ? R.vitt[0] : x === 20 || y === n ? R.vitt[2] : R.mork[1]);
  }
  // hårtofsar och ansikte
  for (const [a, b, r] of [[7, 12, 5], [5, 18, 4], [8, 6, 4], [41, 12, 5], [43, 18, 4], [40, 6, 4]]) kula(V, a, b, r, r, R.mynta);
  kula(V, 24, 22, 16, 17, LH_HUD);
  // munnen = ingången, med röda läppar och tänder
  for (let y = 22; y <= 44; y++) for (let x = 11; x <= 37; x++) {
    const d = Math.abs(x - 24), v = Math.max(0, y - 27), topp = 27 - Math.round((d * d) / 40);
    if (y < topp - 2) continue;
    const ut1 = d * d / 144 + v * v / 280 <= 1, in1 = d * d / 90 + v * v / 240 <= 1 && y > topp;
    if (in1) V.px(x, y, y < topp + 3 && d < 8 ? (d % 3 === 2 ? R.vitt[2] : R.vitt[0]) : MORKT); else if (ut1) V.px(x, y, x < 18 ? R.rod[0] : x < 32 ? R.rod[1] : R.rod[2]);
  }
  // kinder, ögonvitor och ögonbryn
  V.ellips(12, 21, 2, 2, R.rosa[1]); V.ellips(36, 21, 2, 2, R.rosa[1]); V.px(11, 20, R.rosa[0]); V.px(35, 20, R.rosa[0]);
  for (const ex of [17, 31]) { V.ellips(ex, 13, 4, 5, ex < 24 ? R.bla[1] : R.lila[1]); V.ellips(ex, 13, 3, 4, R.vitt[0]); V.rect(ex + 1, 15, 2, 2, R.vitt[1]); }
  V.linje(12, 7, 18, 5, R.mynta[3]); V.linje(30, 5, 36, 8, R.mynta[3]); V.linje(12, 6, 18, 4, R.mynta[2]); V.linje(30, 4, 36, 7, R.mynta[2]);
  // näsan
  kula(V, 24, 19, 4, 4, R.rod); V.rect(22, 16, 2, 1, R.vitt[0]); V.px(21, 17, R.vitt[0]);
  // masten till snurran
  V.rect(33, -25, 2, 6, R.metall[1]); V.rect(34, -25, 1, 6, R.metall[2]);
});
// snurran: en spiral i två färger
const lhSnurra = (n) => B('lh:snurra:' + n, 17, 17, (P) => {
  for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) {
    const d = Math.hypot(x, y); if (d > 7.3) continue;
    const s = mod(Math.atan2(y, x) / TAU * 2 + d / 7 * 1.3 - n / 4, 1) < 0.5, l = x + y < -4 ? 0 : x + y < 5 ? 1 : 2;
    P.px(8 + x, 8 + y, d > 6.3 ? R.gul[l] : (s ? R.rod : R.vitt)[l]);
  }
  P.rect(7, 7, 3, 3, R.gul[1]); P.px(7, 7, R.gul[0]);
});
// den rullande trappan = clownens tunga. n = 0–3 flyttar stegen
const lhTrappa = (n, tr) => B(`lh:trappa:${n}:${tr ? 1 : 0}`, 20, 17, (P) => {
  for (let y = 0; y < 14; y++) {
    const w = 5 + Math.round(y * 0.2), m = mod(y + n, 4), r = [R.rosa[0], R.rod[0], R.rod[1], R.rod[2]], ox = tr && y > 7 ? 1 : 0;
    P.rect(10 - w + ox, 1 + y, w * 2, 1, r[m]); P.px(10 - w + ox, 1 + y, R.gul[1]); P.px(9 + w + ox, 1 + y, R.gul[2]);
  }
  P.rect(3, 15, 14, 1, R.rod[3]);
});
// en gäst sedd bakifrån på väg in
const lhGast = (i) => B('lh:gast:' + i, 7, 12, (P) => {
  const V = vy(P, 1, 1), tr = TROJA[(i * 3 + 2) % 8];
  V.rect(1, 0, 3, 2, HAR[(i * 5 + 2) % 6]); V.rect(1, 2, 3, 1, HUD[(i * 3 + 1) % 5][1]); V.rect(1, 3, 3, 3, tr[1]); V.px(1, 3, tr[0]); V.px(0, 4, tr[1]); V.px(4, 4, tr[2]); V.rect(1, 6, 1, 3, R.bla[2]); V.rect(3, 6, 1, 3, R.bla[2]);
});
const lhTitt = (i) => B('lh:titt:' + i, 5, 5, (P) => huvud(vy(P), 1, 1, i), { kontur: false });
const lustigahuset = {
  fot: [3, 3], hojd: 30,
  rita(g, x, y, t, L) {
    const tr = !!L.trasig, ak = tr ? 0 : L.akare || 0;
    markskugga(g, x + 24, y + 44, 27, 4);
    lagg(g, lhHus(niva(L) >= 10, tr), x - 7, y - 32);
    lagg(g, lhSnurra(Math.floor(mod(t * 0.5, 1) * 8) % 4), x + 26, y - 30 + (tr ? 3 : 0));
    // ögonen tittar sig omkring och blinkar
    const bl = !tr && mod(t, 3.1) < 0.14, dx = tr ? 0 : Math.round(Math.sin(t * 1.4) * 1.4), dy = tr ? 1 : Math.round(Math.cos(t * 0.9));
    for (const ex of [17, 31]) {
      const ey = y + 13;
      if (bl) { punkt(g, x + ex - 3, ey - 3, LH_HUD[1], 7, 7); punkt(g, x + ex - 3, ey + 1, R.tra[4], 7, 1); }
      else if (tr && ex === 31) for (let i = -2; i <= 2; i++) { punkt(g, x + ex + i, ey + i, R.mork[2]); punkt(g, x + ex + i, ey - i, R.mork[2]); }
      else { punkt(g, x + ex - 1 + dx, ey - 1 + dy, R.mork[3], 3, 3); punkt(g, x + ex - 1 + dx, ey - 1 + dy, 0xffffff); }
    }
    lagg(g, lhTrappa(Math.floor(mod(t * 1.6, 1) * 4), tr), x + 14, y + 33);
    // gäster som rullar in i munnen, och en som tittar ut på vinden
    for (let i = 0; i < Math.min(2, ak); i++) {
      const q = t * 0.4 + i / 2, gy = Math.round(y + 36 - mod(q, 1) * 12);
      if (mod(q, 1) > 0.9) continue;
      lagg(g, lhGast(mod(Math.floor(q) * 2 + i, 8)), x + 17 + i * 7, gy);
    }
    if (ak > 2) lagg(g, lhTitt(ak % 5), x + 13, y - 9 + (Math.floor(t * 3) % 2));
    if (tr) lagg(g, lucka(), x + 36, y + 38);
    else if (niva(L) >= 5) { vimpel(g, x + 4, y - 7, t, R.rod); vimpel(g, x + 45, y - 7, t, R.rod); }
  },
  lampor(g, x, y, t, L) {
    sken(g, 'lustigahuset', x, y, t, L, 0.34);
    slinga(g, x, y, LH_LAMP, t, L, FARG);
    if (L.trasig) return;
    const s = Math.floor(t * 6);
    // näsan lyser
    const c = s % 6 < 4 ? 0xff5a48 : 0xff8a60;
    punkt(g, x + 21, y + 17, c, 7, 5); punkt(g, x + 22, y + 16, c, 5, 7); punkt(g, x + 22, y + 17, 0xffd0b0, 3, 2); punkt(g, x + 22, y + 17, 0xfffff0, 2, 1);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 2; lampa(g, x + 34 + Math.cos(a) * 7, y - 22 + Math.sin(a) * 7, FARG[i % 4]); }
    for (let i = 0; i < 4; i++) { lampa(g, x + 17 - (i >> 1), y + 35 + i * 3, R.lampaPa[1], mod(i + s, 4) !== 0); lampa(g, x + 30 + (i >> 1), y + 35 + i * 3, R.lampaPa[1], mod(i + s, 4) !== 0); }
    punkt(g, x + 17, y - 9, 0xffe070, 2, 5); if ((L.akare || 0) < 3) punkt(g, x + 14, y - 8, 0xffe070, 2, 4);
    if (niva(L) >= 5) for (let i = 0; i < 6; i++) { lampa(g, x + LH_V(8 + i * 6), y + 8 + i * 6, FARG[mod(i + s, 4)], mod(i + s, 2) === 0); lampa(g, x + LH_H(8 + i * 6), y + 8 + i * 6, FARG[mod(i + s, 4)], mod(i + s, 2) === 1); }
  },
  ljus(t, L) { return L.trasig ? [[24, 34, 14, 0xffd890, 0.3]] : [[24, 20, 28, 0xffd890, 0.75], [24, 19, 11, 0xff7050, 0.6], [34, -22, 15, 0xff9ad0, 0.8], [24, 40, 20, 0xffb070, 0.8]]; },
  ikon() {
    return B('lh:ikon', 24, 24, (P) => {
      const V = vy(P);
      for (let y = 0; y < 7; y++) { const w = 1 + y * 1.3, cx = 13 + (6 - y) * 0.5; for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) V.px(x, y, ton(R.turkos, x < cx - w / 3 ? 0 : x < cx + w / 2 ? 1 : 2)); }
      for (const [a, b] of [[4, 10], [4, 14], [20, 10], [20, 14]]) kula(V, a, b, 3, 3, R.mynta);
      kula(V, 12, 13, 8, 8, LH_HUD);
      for (const ex of [8, 14]) { V.rect(ex, 8, 3, 4, R.vitt[0]); V.rect(ex + 1, 9, 2, 2, R.mork[3]); }
      V.rect(6, 15, 12, 1, R.rod[1]); V.rect(7, 16, 10, 4, MORKT); V.rect(8, 16, 8, 1, R.vitt[0]); V.rect(6, 16, 1, 3, R.rod[1]); V.rect(17, 16, 1, 3, R.rod[2]); V.rect(9, 18, 6, 5, R.rod[1]); V.rect(9, 18, 6, 1, R.rosa[0]); V.rect(9, 20, 6, 1, R.rosa[0]); V.rect(9, 22, 6, 1, R.rosa[0]);
      kula(V, 12, 13, 2, 2, R.rod);
    });
  },
};

// =====================================================================================================================
// BADRINGSBÅTAR 4 × 3, h8
// =====================================================================================================================
const RT_LAMP = []; for (let i = 0; i <= 11; i++) RT_LAMP.push([10 + i * 4, 43]);
const RT_HANG = []; for (let i = 0; i <= 14; i++) { const x = 4 + i * 4, u = ((x - 4) % 28) / 28; RT_HANG.push([x, Math.round(-5 + Math.sin(u * Math.PI) * 4)]); }
const RT_F = [[R.rod, R.vitt], [R.gul, R.ora], [R.rosa, R.vitt], [R.mynta, R.vitt], [R.lila, R.gul], [R.ora, R.vitt]];
const rtBassang = (n, guld) => B(`rt:bas:${n}:${guld ? 1 : 0}`, 72, 60, (P) => {
  const V = vy(P, 4, 9), kant = guld ? R.gul : R.bla;
  const rund = (x0, y0, w, h, r, c) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = Math.max(r - x, x - (w - 1 - r), 0), dy = Math.max(r - y, y - (h - 1 - r), 0); if (dx * dx + dy * dy <= r * r + 1) V.px(x0 + x, y0 + y, typeof c === 'function' ? c(x0 + x, y0 + y) : c); } };
  const falt = (x, y) => ((x > 7 && x < 56 ? Math.floor((x + 4) / 8) & 1 : !((y >= 16 && y < 23) || (y >= 30 && y < 37))) ? kant : R.vitt);
  // kanten: en tjock uppblåst rulle i två färger
  rund(0, 5, 64, 43, 11, (x, y) => ton(falt(x, y), 3));
  rund(0, 3, 64, 43, 11, (x, y) => ton(falt(x, y), y > 43 || x > 61 ? 2 : 1));
  rund(1, 4, 60, 38, 10, (x, y) => ton(falt(x, y), y < 6 || (x < 3 && y < 36) ? 0 : 1));
  for (let x = 9; x < 55; x++) V.px(x, 41, ton(falt(x, 41), 0));
  rund(5, 8, 54, 33, 7, R.vatten[4]); rund(5, 10, 54, 31, 7, R.vatten[2]); rund(8, 14, 48, 24, 6, R.vatten[1]);
  // solnät på botten: ljusa bågar som rör sig
  for (let y = 11; y < 40; y++) for (let x = 7; x < 57; x++) {
    const c = V.get(x, y);
    if (c !== R.vatten[1] && c !== R.vatten[2]) continue;
    const a = Math.sin(x * 0.42 + n * TAU / 4 + Math.sin(y * 0.5) * 1.3) + Math.sin(y * 0.75 + x * 0.12 - n * TAU / 4);
    if (Math.abs(a) < 0.13) V.px(x, y, c === R.vatten[1] ? R.vatten[0] : R.vatten[1]);
  }
  slackta(V, RT_LAMP);
  // stolparna bak med vimplar emellan
  for (const x of [3, 31, 59]) { V.rect(x, -6, 2, 13, R.vitt[1]); V.rect(x, -6, 1, 13, R.vitt[0]); V.rect(x, -7, 2, 2, R.gul[1]); V.px(x, -7, R.gul[0]); }
  RT_HANG.forEach(([x, y], i) => { if (i % 7 === 0) return; const f = [R.rod, R.gul, R.mynta, R.rosa][i % 4]; V.rect(x - 1, y - 1, 5, 1, R.tra[3]); V.rect(x, y, 3, 1, f[1]); V.rect(x, y + 1, 2, 1, f[1]); V.px(x + 1, y + 2, f[2]); });
});
// en badring med åkare. v = 0–3 vrider ränderna, tr = luften har gått ur
const rtBat = (i, v, ak, tr) => B(`rt:bat:${i}:${v}:${ak ? 1 : 0}:${tr ? 1 : 0}`, 17, 18, (P) => {
  const V = vy(P, 8, 11), [ra, rb] = RT_F[i], ry = tr ? 3 : 5;
  for (let y = -ry; y <= ry; y++) for (let x = -7; x <= 7; x++) {
    if ((x * x) / 52 + (y * y) / (ry * ry + 1) > 1) continue;
    if ((x * x) / 12 + ((y + 1) * (y + 1)) / (tr ? 1.5 : 4) <= 1) { V.px(x, y, y < -1 ? R.vatten[4] : R.vatten[3]); continue; }
    const s = Math.floor(mod(Math.atan2(y * 1.4, x) / TAU * 8 + v / 2, 2)), l = -(x * 0.09 + y * 0.17);
    V.px(x, y, ton(s ? ra : rb, l > 0.42 ? 0 : l > -0.42 ? 1 : 2));
  }
  if (ak) {
    const t2 = TROJA[(i * 3 + 1) % 8], h = HUD[(i * 3 + 1) % 5];
    V.rect(-2, -4, 5, 4, t2[1]); V.rect(-2, -4, 1, 4, t2[0]); V.rect(2, -3, 1, 3, t2[2]); V.px(-3, -2, h[1]); V.px(3, -2, h[1]); V.px(-4, -1, h[1]); V.px(4, -1, h[1]);
    V.rect(-1, -9, 3, 1, HAR[(i * 5 + 2) % 6]); V.rect(-2, -8, 5, 1, HAR[(i * 5 + 2) % 6]); V.rect(-2, -7, 5, 3, h[1]); V.rect(-2, -7, 1, 2, h[0]); V.rect(-1, -4, 3, 1, h[2]); V.px(-1, -6, R.mork[3]); V.px(1, -6, R.mork[3]);
  }
});
const RT_B = [[12, 9, 0.62, 0.5, 0, 1.2], [20, 9, 0.5, 0.74, 2.1, 0.3], [18, 8, 0.72, 0.43, 4, 2.6], [20, 8, 0.45, 0.62, 5.2, 4.4], [15, 9, 0.8, 0.55, 1.1, 5.5], [20, 7, 0.55, 0.8, 3.3, 3.6]];
// ringarnas lägen beror bara på t. Krockar knuffar isär dem
function rtLagen(t) {
  const p = RT_B.map(([ax, ay, wx, wy, px, py], i) => ({ i, x: 32 + ax * Math.sin(wx * t + px), y: 26 + ay * Math.sin(wy * t + py) })), krock = [];
  for (let v = 0; v < 4; v++) for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) {
    const dx = p[b].x - p[a].x, dy = (p[b].y - p[a].y) * 1.45, d = Math.hypot(dx, dy) || 0.01;
    if (d >= 14.5) continue;
    if (v === 0 && d < 11.5) krock.push({ x: (p[a].x + p[b].x) / 2, y: (p[a].y + p[b].y) / 2 });
    const k = (14.5 - d) / 2 / d; p[a].x -= dx * k; p[b].x += dx * k; p[a].y -= dy * k / 1.45; p[b].y += dy * k / 1.45;
    for (const q of [p[a], p[b]]) { q.x = Math.max(13, Math.min(51, q.x)); q.y = Math.max(17, Math.min(34, q.y)); }
  }
  return { p: p.sort((a, b) => a.y - b.y), krock };
}
const radiobatar = {
  fot: [4, 3], hojd: 8,
  rita(g, x, y, t, L) {
    const tr = !!L.trasig, ak = tr ? 0 : L.akare || 0;
    markskugga(g, x + 32, y + 45, 33, 4);
    lagg(g, rtBassang(Math.floor(t * 4) % 4, niva(L) >= 10), x - 4, y - 9);
    const { p, krock } = rtLagen(t);
    for (const b of p) {
      const bx = x + Math.round(b.x), by = y + Math.round(b.y), slak = tr && b.i === 2, gu = tr ? 0 : Math.round(Math.sin(t * 3 + b.i * 2) * 0.6);
      punkt(g, bx - 6, by + 5, R.vatten[3], 13, 2); punkt(g, bx - 4, by + 7, R.vatten[3], 9, 1);
      punkt(g, bx - 9, by + 3, R.vitt[0], 2, 1); punkt(g, bx + 8, by + 3, R.vatten[0], 2, 1);
      lagg(g, rtBat(b.i, Math.floor(mod(t * (b.i % 2 ? 0.5 : -0.4) + b.i * 0.3, 1) * 4), b.i < ak, slak), bx - 8, by - 11 + gu + (slak ? 3 : 0));
    }
    // stänket när två ringar krockar
    if (fart(L) > 0.3) for (const k of krock) for (let i = 0; i < 7; i++) {
      const u = mod(t * 2.2 + i * 0.13, 1), a = -Math.PI * (0.12 + i / 7 * 0.8), st = i % 3 === 0 ? 2 : 1;
      punkt(g, x + k.x + Math.cos(a) * (3 + u * 6), y + k.y + Math.sin(a) * (3 + 7 * Math.sin(u * Math.PI)), i % 2 ? R.vitt[0] : R.vatten[0], st, st);
    }
    if (tr) lagg(g, lucka(), x + 28, y + 40);
    else if (niva(L) >= 5) { vimpel(g, x + 4, y - 8, t, R.rosa, 3); vimpel(g, x + 60, y - 8, t, R.rosa, 3); }
  },
  lampor(g, x, y, t, L) {
    sken(g, 'radiobatar', x, y, t, L, 0.34);
    slinga(g, x, y, RT_LAMP, t, L);
    if (L.trasig) return;
    const s = Math.floor(t * 4);
    RT_HANG.forEach(([a, b], i) => lampa(g, x + a, y + b - 1, FARG[i % 4], mod(i - s, 4) !== 0));
    // glitter där vattnet är fritt
    const { p } = rtLagen(t);
    for (let i = 0; i < 16; i++) { const a = 9 + A().hash(i, 1) * 44, b = 13 + A().hash(i, 2) * 24; if (A().hash(i, s, 6) < 0.5 && !p.some((q) => Math.abs(q.x - a) < 10 && b > q.y - 12 && b < q.y + 7)) punkt(g, x + a, y + b, 0xe0f8ff, 2, 1); }
    if (niva(L) >= 5) for (let i = 0; i < 8; i++) { lampa(g, x + 1, y + 14 + i * 3, FARG[mod(i + s, 4)], i % 2 === mod(s, 2)); lampa(g, x + 61, y + 14 + i * 3, FARG[mod(i + s, 4)], i % 2 !== mod(s, 2)); }
  },
  ljus(t, L) { return L.trasig ? [[32, 40, 16, 0x80c8ff, 0.3]] : [[20, 26, 24, 0x70d8ff, 0.8], [44, 26, 24, 0x70d8ff, 0.8], [32, 2, 26, 0xffb0c0, 0.6], [32, 44, 24, 0xffd890, 0.55]]; },
  ikon() {
    return B('rt:ikon', 24, 24, (P) => {
      const V = vy(P, 12, 15);
      V.ellips(0, 4, 11, 3, R.vatten[2]); V.rect(-10, 5, 5, 1, R.vatten[0]); V.rect(5, 6, 4, 1, R.vatten[0]);
      for (let y = -6; y <= 6; y++) for (let x = -10; x <= 10; x++) {
        if (x * x / 104 + y * y / 38 > 1) continue;
        if (x * x / 24 + (y + 1) * (y + 1) / 6 <= 1) { V.px(x, y, R.mork[1]); continue; }
        const s = Math.floor(mod(Math.atan2(y * 1.6, x) / TAU * 8 + 0.5, 2)), l = -(x * 0.07 + y * 0.13); V.px(x, y, ton(s ? R.rod : R.vitt, l > 0.4 ? 0 : l > -0.4 ? 1 : 2));
      }
      V.rect(-3, -5, 7, 5, R.bla[1]); V.rect(-3, -5, 1, 5, R.bla[0]); V.rect(3, -4, 1, 4, R.bla[2]); V.rect(-3, -12, 7, 3, R.tra[3]); V.rect(-3, -9, 7, 4, HUD[0][0]); V.rect(3, -9, 1, 4, HUD[0][2]); V.px(-1, -8, R.mork[3]); V.px(1, -8, R.mork[3]); V.rect(-1, -6, 3, 1, R.rod[2]);
      V.px(-10, -7, R.vatten[0]); V.px(-8, -10, R.vatten[0]); V.px(9, -8, R.vatten[0]); V.px(7, -11, R.vatten[0]);
    });
  },
};

export const SPRITES = { hoppborg, svanbatar, ballongkarusell, minitag, labyrint, lustigahuset, radiobatar };
