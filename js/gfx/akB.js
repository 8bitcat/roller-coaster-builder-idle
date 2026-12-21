// De stora attraktionerna i den fria parken (GRAFIK.md): radiobilar, piratskepp, spökhus, berg- och dalbana,
// stockränna och drakbergbana. Drömgården-stilen: ljus uppifrån vänster, 3–5 toner per material, sel-out-kontur,
// markskugga, varma färger. Det som står still ritas en gång (bildAv). Det som rör sig ritas av cachade delar
// (vridna bildrutor av skeppet, vagnarna och stocken) och enstaka punkter.
import { R, HUD, bildAv, lagg, lada, punkt, A } from './hjalp.js';

const MORKT = 0x1c1626;          // mörkret i dörrar och tunnlar
const SKUGGA = 0x1e1a14;
const klamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- gemensamma hjälpare ----------
// en förskjuten pixelbuffert: rita i motivets egna koordinater ((0, 0) = fotytans övre vänstra hörn)
function flytt(P, ox, oy) {
  return {
    px: (x, y, c, a) => P.px(x + ox, y + oy, c, a),
    rect: (x, y, w, h, c, a) => P.rect(x + ox, y + oy, w, h, c, a),
    linje: (a, b, c, d, e) => P.linje(a + ox, b + oy, c + ox, d + oy, e),
    ellips: (cx, cy, rx, ry, c, a) => P.ellips(cx + ox, cy + oy, rx, ry, c, a),
    skugga: (cx, cy, rx, ry, a) => P.skugga(cx + ox, cy + oy, rx, ry, a),
    get: (x, y) => P.get(x + ox, y + oy),
    flytt: (dx, dy) => flytt(P, ox + dx, oy + dy),
    P, ox, oy,
  };
}
const KANT = 4;                  // luft runt fotytan för kontur och skugga
// en stillastående bild över hela fotytan. f(Q) ritar i fotytans koordinater.
function bas(nyckel, fot, hojd, f) {
  return bildAv(nyckel, fot[0] * 16 + KANT * 2, hojd + fot[1] * 16 + 3, (P) => f(flytt(P, KANT, hojd)));
}
const laggBas = (g, c, x, y, hojd) => lagg(g, c, x - KANT, y - hojd);
// «på sned»: bilden ritas i remsor som sjunker en punkt i taget åt höger (trasigt)
function sned(g, c, x, y, n = 3) {
  x = Math.round(x); y = Math.round(y);
  for (let k = 0; k < n; k++) {
    const a = Math.floor(k * c.width / n), b = Math.floor((k + 1) * c.width / n);
    g.drawImage(c, a, 0, b - a, c.height, x + a, y + k, b - a, c.height);
  }
}
// en vriden bildruta av en liten bild (närmaste granne, konturen läggs efter vridningen)
const kallor = new Map(), vridna = new Map();
function vrid(nyckel, w, h, f, grader, pvx, pvy) {
  const k = nyckel + '@' + grader;
  let r = vridna.get(k);
  if (r) return r;
  let src = kallor.get(nyckel);
  if (!src) { src = A().Pix(w, h); f(src); kallor.set(nyckel, src); }
  let rad = 0;
  for (const [cx, cy] of [[0, 0], [w, 0], [0, h], [w, h]]) rad = Math.max(rad, Math.hypot(cx - pvx, cy - pvy));
  const Rr = Math.ceil(rad) + 2, N = Rr * 2 + 1, D = A().Pix(N, N);
  const a = grader * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = i - Rr, v = j - Rr, col = src.get(Math.floor(pvx + u * c + v * s), Math.floor(pvy - u * s + v * c));
    if (col >= 0) D.px(i, j, col);
  }
  D.kontur();
  r = { c: D.canvas(), R: Rr, cos: c, sin: s };
  vridna.set(k, r);
  return r;
}
// åkarnas huvuden: 3 × 3 punkter, hår överst
const HAR = [R.tra[3], R.gul[1], R.mork[2], R.ora[2], R.tra[4], R.rod[2], R.tra[2], R.mork[1]];
function huvud(g, x, y, i) {
  const h = HUD[(i * 3 + 1) % 5], f = HAR[(i * 5 + 2) % 8];
  x = Math.round(x); y = Math.round(y);
  punkt(g, x, y, f, 3, 1); punkt(g, x, y + 1, h[0], 3, 2); punkt(g, x + 2, y + 2, h[2]); punkt(g, x, y + 1, f);
}
// glödlampor: släckta i dagsbilden, tända (löpande blink) i lampor()
function slackta(Q, lista) { for (const [x, y] of lista) { Q.px(x, y, R.lampaAv[0]); } }
function tanda(g, x, y, lista, t, o = {}) {
  const steg = Math.floor(t * (o.fart || 4)), farger = o.farger;
  for (let i = 0; i < lista.length; i++) {
    const lx = Math.round(x + lista[i][0]), ly = Math.round(y + lista[i][1]);
    const pa = (i + steg) % 3 !== 0, f = farger ? farger[i % farger.length] : 0xffd860;
    if (pa) {
      g.globalAlpha = 0.5; punkt(g, lx - 1, ly, f, 3, 1); punkt(g, lx, ly - 1, f, 1, 3); g.globalAlpha = 1;
      punkt(g, lx, ly, farger ? A().mix(f, 0xffffff, 0.55) : R.lampaPa[0]);
    } else punkt(g, lx, ly, farger ? A().mul(f, 0.7) : 0xd8a030);
  }
}
// randig markis med uddar i nederkanten
function markis(Q, x, y, w, h, a, b, bredd = 4) {
  for (let i = 0; i < w; i++) {
    const f = Math.floor(i / bredd) % 2 ? a : b, m = i % bredd;
    Q.rect(x + i, y, 1, h, f[1]); Q.px(x + i, y, f[0]); Q.px(x + i, y + h - 1, f[2]);
    if (m > 0 && m < bredd - 1) Q.px(x + i, y + h, f[2]);
  }
}
function buske(Q, cx, cy, blom) {
  Q.skugga(cx, cy + 3, 5, 1, 0.22);
  Q.ellips(cx, cy, 4, 3, R.gras[4]); Q.ellips(cx - 1, cy - 1, 3, 2, R.gras[3]); Q.px(cx - 2, cy - 2, R.gras[2]); Q.px(cx - 1, cy - 2, R.gras[2]); Q.px(cx + 1, cy - 1, R.gras[2]);
  if (blom) { Q.px(cx - 2, cy, blom); Q.px(cx + 2, cy - 1, blom); Q.px(cx, cy + 1, blom); }
}
function sten(Q, cx, cy) { Q.skugga(cx, cy + 2, 4, 1, 0.22); Q.ellips(cx, cy, 3, 2, R.sten[2]); Q.rect(cx - 2, cy - 2, 3, 1, R.sten[0]); Q.px(cx - 3, cy - 1, R.sten[1]); Q.px(cx + 2, cy + 1, R.sten[3]); }
// en liten vimpel som fladdrar (ritas med punkter)
function vimpel(g, x, y, t, f) {
  const v = Math.floor(t * 6) % 2;
  punkt(g, x, y, R.tra[3], 1, 6); punkt(g, x + 1, y + v, f[1], 2, 2); punkt(g, x + 3, y + 1 - v, f[2], 2, 1); punkt(g, x + 1, y + v, f[0], 1, 1);
}
// skenet från de egna lamporna: hela motivet ritas en gång till, svagt, ovanpå mörkret (en duk per motiv, återanvänds)
const SKEN = 0.3, skendukar = new Map();
function sken(g, id, x, y, t, L, styrka = 1) {
  const s = SPRITES[id], w = s.fot[0] * 16 + 16, h = s.hojd + s.fot[1] * 16 + 12;
  let c = skendukar.get(id);
  if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; skendukar.set(id, c); }
  const k = c.getContext('2d');
  k.imageSmoothingEnabled = false; k.globalAlpha = 1; k.clearRect(0, 0, w, h);
  s.rita(k, 8, s.hojd + 8, t, L);
  g.globalAlpha = SKEN * styrka * Math.min(1, (L.natt == null ? 1 : L.natt) * 1.5); g.drawImage(c, Math.round(x) - 8, Math.round(y) - s.hojd - 8); g.globalAlpha = 1;
}
function ikonAv(nyckel, f) { return bildAv('ikon:' + nyckel, 24, 24, f); }

// ---------- banor (berg- och dalbana, stockränna, drake) ----------
// pts = [[X, Z, H], …] en sluten bana. X = åt höger, Z = djup (0 = längst bak), H = höjd över marken.
// På duken: sx = X, sy = Z − H. Banan stegas jämnt (ds = 0,5 punkt på duken).
function bana(pts) {
  const n = pts.length, rå = [];
  const cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let k = 0; k < 40; k++) { const u = k / 40; rå.push([0, 1, 2].map((j) => cr(p0[j], p1[j], p2[j], p3[j], u))); }
  }
  rå.push(rå[0]);
  const ds = 0.5, X = [], Z = [], H = [];
  let rest = 0;
  for (let i = 0; i + 1 < rå.length; i++) {
    const a = rå[i], b = rå[i + 1], len = Math.hypot(b[0] - a[0], (b[1] - b[2]) - (a[1] - a[2]));
    let d = rest;
    while (d < len) { const u = d / len; X.push(a[0] + (b[0] - a[0]) * u); Z.push(a[1] + (b[1] - a[1]) * u); H.push(a[2] + (b[2] - a[2]) * u); d += ds; }
    rest = d - len;
  }
  const N = X.length, b = { n: N, ds, L: N * ds, X, Z, H };
  // djupandel per steg: 0 = rör sig i sidled/höjdled (ses från sidan), 1 = rör sig i djupled (ses uppifrån)
  b.W = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a = (i + N - 6) % N, c = (i + 6) % N, dx = Math.abs(X[c] - X[a]), dz = Math.abs(Z[c] - Z[a]);
    b.W[i] = dz / (dx + dz + 0.001);
  }
  return b;
}
const steg = (b, s) => ((Math.round(s / b.ds) % b.n) + b.n) % b.n;
function vid(b, s) {
  const i = steg(b, s), a = (i + b.n - 4) % b.n, c = (i + 4) % b.n;
  return { i, x: b.X[i], z: b.Z[i], h: b.H[i], sx: b.X[i], sy: b.Z[i] - b.H[i], dx: b.X[c] - b.X[a], dh: b.H[c] - b.H[a], dz: b.Z[c] - b.Z[a], w: b.W[i] };
}
// fas (0–1) → sträcka, med farten fart(i) per steg och mjuk start och inbromsning vid stationen (s = 0)
function tidkarta(b, fart) {
  const T = new Float32Array(b.n + 1);
  let acc = 0;
  for (let i = 0; i < b.n; i++) {
    const d = Math.min(i, b.n - i) * b.ds, mjuk = Math.min(1, 0.22 + d / 14);
    acc += b.ds / (Math.max(0.15, fart(i)) * mjuk); T[i + 1] = acc;
  }
  return (f) => {
    f = ((f % 1) + 1) % 1;
    const m = f * acc;
    let lo = 0, hi = b.n;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (T[mid] <= m) lo = mid; else hi = mid; }
    return (lo + (m - T[lo]) / (T[lo + 1] - T[lo] || 1)) * b.ds;
  };
}
// ett tåg (eller en stock) på banan. o: { n, avst, sida(k, grader) → vriden bild, djup(k) → bild, akare, platser: [[fram, upp], …], snedK }
function tag(g, x, y, b, s, o) {
  const delar = [];
  for (let k = 0; k < o.n; k++) delar.push({ k, p: vid(b, s - k * o.avst) });
  delar.sort((a, c) => a.p.z - c.p.z);
  for (const { k, p } of delar) {
    const px = Math.round(x + p.sx), py = Math.round(y + p.sy) - 1;
    const per = o.platser.length;
    if (p.w > 0.55) {
      // sedd framifrån eller bakifrån i kurvan
      const c = o.djup(k);
      lagg(g, c, px - (c.width >> 1), py - c.height + 2);
      const hy = py - c.height + (o.djupHuvud || 0);
      if (o.staplade) { for (let j = 0; j < per; j++) if (k * per + j < o.akare) huvud(g, px - 1, hy + 2 + j * 4, k * per + j); }
      else for (let j = 0; j < Math.min(2, per); j++) if (k * per + j < o.akare) huvud(g, px - 3 + j * 3, hy, k * per + j);
      continue;
    }
    const spegel = p.dx < 0;
    let gr = Math.atan2(-p.dh, Math.abs(p.dx) + 0.001) * 180 / Math.PI;
    if (o.snedK === k) gr += 20;
    gr = klamp(Math.round(gr / 15) * 15, -75, 75);
    const r = o.sida(k, gr);
    lagg(g, r.c, px - r.R, py - r.R, spegel);
    for (let j = 0; j < per; j++) {
      if (k * per + j >= o.akare) continue;
      const [fx, fy] = o.platser[j];
      const gx = (fx * r.cos + fy * r.sin) * (spegel ? -1 : 1), gy = fx * r.sin - fy * r.cos;
      huvud(g, px + gx - 1, py + gy - 1, k * per + j);
    }
  }
}
// en vagn sedd från sidan (nos åt höger) och framifrån
function vagnSida(namn, f, forst, grader) {
  return vrid('vagn:' + namn + (forst ? 'f' : ''), 10, 6, (P) => {
    P.rect(2, 1, 6, 1, f[0]); P.rect(1, 2, 8, 1, f[1]); P.rect(1, 3, 8, 1, f[2]); P.rect(2, 4, 6, 1, f[3]);
    P.px(2, 4, R.mork[3]); P.px(7, 4, R.mork[3]); P.rect(3, 2, 4, 1, R.gul[1]);
    if (forst) { P.px(9, 2, R.gul[1]); P.px(9, 3, R.gul[2]); P.px(8, 1, f[1]); } else P.px(0, 3, R.mork[2]);
  }, grader, 5.5, 4.5);
}
function vagnDjup(namn, f) {
  return bildAv('vagnD:' + namn, 9, 7, (P) => {
    P.rect(2, 1, 5, 1, f[0]); P.rect(1, 2, 7, 2, f[1]); P.rect(1, 4, 7, 1, f[2]); P.rect(2, 3, 5, 1, R.gul[1]);
    P.px(1, 5, R.mork[3]); P.px(7, 5, R.mork[3]); P.rect(2, 5, 5, 1, f[3]);
  });
}

// ====================================================================================================
// RADIOBILARNA  4 × 3, höjd 14
// ====================================================================================================
const RB = { fot: [4, 3], hojd: 14 };
RB.taklampor = []; for (let i = 0; i <= 16; i++) RB.taklampor.push([i * 4, -3]);
RB.taklampor.push([26, -12], [37, -12]);
RB.bilar = [
  { f: R.rod, cx: 31, cy: 28, ax: 21, ay: 11, wx: 1.15, wy: 0.9, px: 0.0, py: 1.2 },
  { f: R.bla, cx: 31, cy: 28, ax: 20, ay: 10, wx: 0.95, wy: 1.3, px: 2.1, py: 0.3 },
  { f: R.gul, cx: 30, cy: 29, ax: 18, ay: 11, wx: 1.35, wy: 0.75, px: 4.0, py: 2.6 },
  { f: R.mynta, cx: 32, cy: 27, ax: 21, ay: 9, wx: 0.8, wy: 1.1, px: 5.2, py: 4.4 },
  { f: R.rosa, cx: 31, cy: 29, ax: 15, ay: 11, wx: 1.5, wy: 1.0, px: 1.1, py: 5.5 },
  { f: R.ora, cx: 31, cy: 27, ax: 22, ay: 8, wx: 1.05, wy: 1.45, px: 3.3, py: 3.6 },
];
function rbGolv() {
  return bas('rb:golv', RB.fot, RB.hojd, (Q) => {
    Q.skugga(32, 46, 34, 4, 0.28);
    // sargen runt golvet
    lada(Q, 0, 5, 64, 40, R.rod);
    Q.rect(0, 45, 64, 2, R.rod[3]); Q.rect(0, 45, 64, 1, R.rod[2]);
    for (let i = 2; i < 64; i += 8) { Q.rect(i, 5, 4, 2, R.vitt[0]); Q.rect(i, 43, 4, 2, R.vitt[1]); }
    for (let j = 9; j < 42; j += 8) { Q.rect(0, j, 2, 4, R.vitt[0]); Q.rect(62, j, 2, 4, R.vitt[2]); }
    // det blanka golvet
    Q.rect(3, 8, 58, 35, R.metall[2]);
    Q.rect(3, 8, 58, 3, R.metall[3]);                    // skuggan under taket
    Q.rect(3, 11, 58, 1, 0x7a8692);
    for (const [a, b, n] of [[10, 40, 16], [14, 40, 16], [34, 38, 14], [50, 30, 9]]) for (let k = 0; k < n; k++) Q.px(a + k, b - k * 2, R.metall[1]);
    for (let k = 0; k < 10; k++) Q.px(38 + k, 38 - k * 2 - 1, R.metall[1]);
    Q.rect(3, 42, 58, 1, R.metall[3]);
    // bakre stolpar
    Q.rect(3, -2, 2, 9, R.bla[2]); Q.rect(59, -2, 2, 9, R.bla[2]); Q.px(3, -2, R.bla[1]); Q.px(59, -2, R.bla[1]);
  });
}
function rbTak() {
  return bas('rb:tak', RB.fot, RB.hojd, (Q) => {
    // strömnätet under taket
    Q.rect(1, -2, 62, 6, R.mork[1]);
    for (let j = -2; j < 4; j++) for (let i = 1; i < 63; i++) if ((i + j) % 3 === 0) Q.px(i, j, R.mork[0]);
    Q.rect(1, 3, 62, 1, R.mork[2]);
    // främre stolpar
    for (const sx of [0, 62]) { Q.rect(sx, -2, 2, 47, R.bla[1]); Q.rect(sx, -2, 1, 47, R.bla[0]); Q.rect(sx, 44, 2, 2, R.bla[3]); }
    // markisen
    Q.rect(0, -12, 64, 1, R.rod[2]);
    markis(Q, -2, -11, 68, 8, R.rod, R.vitt);
    // skylten: en gul platta med en liten bil
    Q.rect(25, -13, 14, 7, R.gul[1]); Q.rect(26, -14, 12, 1, R.gul[1]); Q.rect(26, -14, 12, 1, R.gul[0]); Q.rect(25, -7, 14, 1, R.gul[2]); Q.rect(38, -12, 1, 5, R.gul[2]);
    Q.rect(29, -11, 6, 2, R.rod[1]); Q.rect(28, -9, 8, 1, R.mork[2]); Q.px(30, -12, R.rod[1]); Q.px(31, -12, R.rod[1]); Q.px(34, -10, R.vitt[0]);
    slackta(Q, RB.taklampor);
  });
}
function rbBil(i) {
  const f = RB.bilar[i].f;
  return bildAv('rb:bil' + i, 11, 7, (P) => {
    P.rect(3, 1, 5, 1, f[0]); P.rect(2, 2, 8, 2, f[1]); P.rect(2, 2, 7, 1, f[0]); P.rect(2, 3, 8, 1, f[2]);
    P.px(9, 3, R.gul[0]); P.px(5, 2, R.vitt[0]); P.px(6, 2, R.vitt[0]);
    P.rect(1, 4, 9, 1, R.mork[1]); P.rect(2, 5, 7, 1, R.mork[2]); P.px(1, 4, R.mork[0]); P.px(2, 4, R.mork[0]);
  });
}
function rbStjarna() {
  return bildAv('rb:krock', 7, 7, (P) => {
    P.rect(3, 1, 1, 5, R.gul[0]); P.rect(1, 3, 5, 1, R.gul[0]); P.px(2, 2, R.gul[1]); P.px(4, 2, R.gul[1]); P.px(2, 4, R.gul[1]); P.px(4, 4, R.gul[1]); P.px(3, 3, R.vitt[0]);
  });
}
// bilarnas lägen just nu: [{ x, y, hoger, kor }]
function rbLagen(t, L) {
  const ut = [], kor = L.kor && !L.trasig;
  const antal = Math.min(6, L.akare == null ? 6 : L.akare);
  for (let i = 0; i < 6; i++) {
    const b = RB.bilar[i];
    if (!kor || i >= antal) { ut.push({ i, x: 9 + i * 9, y: 16 + (i % 2) * 3 + (L.trasig && i === 2 ? 9 : 0), hoger: i % 2 === 0, kor: false }); continue; }
    const x = b.cx + b.ax * Math.sin(b.wx * t + b.px), y = b.cy + b.ay * Math.sin(b.wy * t + b.py);
    ut.push({ i, x: Math.round(x), y: Math.round(y), hoger: Math.cos(b.wx * t + b.px) >= 0, kor: true });
  }
  return ut;
}
function rbKrockar(lagen) {
  const k = [];
  for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) {
    const p = lagen[a], q = lagen[b];
    if (!p.kor || !q.kor) continue;
    if (Math.abs(p.x - q.x) < 9 && Math.abs(p.y - q.y) < 4) { k.push([(p.x + q.x) >> 1, ((p.y + q.y) >> 1) - 2]); p.x += p.x < q.x ? -1 : 1; q.x += p.x < q.x ? 1 : -1; }
  }
  return k;
}
const rbGnista = (i, t) => A().hash(i, Math.floor(t * 11), 5) < 0.4;
const SPRITES = {};
SPRITES.radiobil = {
  fot: RB.fot, hojd: RB.hojd,
  rita(g, x, y, t, L) {
    laggBas(g, rbGolv(), x, y, RB.hojd);
    const lagen = rbLagen(t, L), krockar = rbKrockar(lagen);
    for (const p of [...lagen].sort((a, b) => a.y - b.y)) {
      const stang = p.hoger ? p.x - 3 : p.x + 3;
      punkt(g, x + stang, y + p.y - 12, R.metall[3], 1, 8);
      lagg(g, rbBil(p.i), x + p.x - 5, y + p.y - 5, !p.hoger);
      if (p.kor) huvud(g, x + p.x - 1, y + p.y - 7, p.i);
      if (p.kor && rbGnista(p.i, t)) { punkt(g, x + stang, y + p.y - 13, R.gul[0]); punkt(g, x + stang - 1, y + p.y - 12, R.vitt[0]); punkt(g, x + stang + 1, y + p.y - 14, R.bla[0]); }
    }
    for (const [kx, ky] of krockar) lagg(g, rbStjarna(), x + kx - 3, y + ky - 3);
    if (L.trasig) sned(g, rbTak(), x - KANT, y - RB.hojd, 2); else laggBas(g, rbTak(), x, y, RB.hojd);
    // gnistor i strömnätet
    if (L.kor && !L.trasig) for (let k = 0; k < 3; k++) {
      const h = A().hash(k, Math.floor(t * 9), 9);
      if (h < 0.5) { const gx = 4 + Math.floor(A().hash(k, Math.floor(t * 9), 3) * 56); punkt(g, x + gx, y + 2, R.gul[0]); punkt(g, x + gx + 1, y + 1, R.vitt[0]); }
    }
    if (L.niva >= 5) { vimpel(g, x + 8, y - 14, t, R.gul); vimpel(g, x + 54, y - 14, t + 0.3, R.gul); }
  },
  lampor(g, x, y, t, L) {
    sken(g, 'radiobil', x, y, t, L, 1.3);
    tanda(g, x, y, RB.taklampor, t, { fart: 5 });
    const lagen = rbLagen(t, L);
    rbKrockar(lagen);
    for (const p of lagen) {
      punkt(g, x + p.x + (p.hoger ? 4 : -4), y + p.y - 2, R.lampaPa[0]);
      if (p.kor && rbGnista(p.i, t)) {
        const sx = x + (p.hoger ? p.x - 3 : p.x + 3), sy = y + p.y - 13;
        g.globalAlpha = 0.45; punkt(g, sx - 1, sy, 0x9cd0ff, 3, 1); punkt(g, sx, sy - 1, 0x9cd0ff, 1, 3); g.globalAlpha = 1; punkt(g, sx, sy, 0xffffff);
      }
    }
    if (L.kor && !L.trasig) for (let k = 0; k < 3; k++) {
      const h = A().hash(k, Math.floor(t * 9), 9);
      if (h < 0.5) { const gx = 4 + Math.floor(A().hash(k, Math.floor(t * 9), 3) * 56); punkt(g, x + gx, y + 2, 0xffffff); punkt(g, x + gx + 1, y + 1, 0x9cd0ff); punkt(g, x + gx - 1, y + 3, 0x9cd0ff); }
    }
  },
  ljus(t, L) {
    const ut = [[32, 22, 36, 0xffd890, 0.85], [10, 8, 14, 0xffc070, 0.5], [54, 8, 14, 0xffc070, 0.5]];
    if (L.kor && !L.trasig) for (const p of rbLagen(t, L)) if (p.kor && rbGnista(p.i, t)) ut.push([p.x, p.y - 12, 9, 0x80b8ff, 0.7]);
    return ut;
  },
  ikon() {
    return ikonAv('radiobil', (P) => {
      P.rect(6, 2, 1, 12, R.metall[2]); P.px(6, 1, R.gul[0]); P.px(5, 2, R.gul[1]); P.px(7, 0, R.gul[1]);
      P.rect(7, 10, 10, 2, R.rod[0]); P.rect(4, 12, 17, 5, R.rod[1]); P.rect(4, 12, 15, 1, R.rod[0]); P.rect(4, 16, 17, 1, R.rod[2]);
      P.rect(19, 14, 2, 2, R.gul[0]); P.rect(11, 13, 5, 1, R.vitt[0]);
      P.rect(2, 17, 21, 2, R.mork[1]); P.rect(3, 19, 19, 2, R.mork[2]); P.rect(2, 17, 6, 1, R.mork[0]);
      P.rect(10, 6, 5, 2, R.tra[3]); P.rect(10, 8, 5, 3, HUD[0][0]); P.px(14, 10, HUD[0][2]);
    });
  },
};

// ====================================================================================================
// PIRATSKEPPET  4 × 2, höjd 36
// ====================================================================================================
const PS = { fot: [4, 2], hojd: 36, px: 32, py: -31, max: 26 };
PS.benlampor = [];
for (let k = 1; k <= 9; k++) { const u = k / 10; PS.benlampor.push([Math.round(32 - 28 * u), Math.round(-31 + 60 * u)], [Math.round(32 + 28 * u), Math.round(-31 + 60 * u)]); }
PS.skeppslampor = [[2, 35], [38, 36], [20, 12]];
for (let k = 2; k <= 6; k++) { const u = k / 7; PS.skeppslampor.push([Math.round(20 - 12 * u), Math.round(2 + 39 * u)], [Math.round(20 + 12 * u), Math.round(2 + 39 * u)]); }
function psKalla(P) {
  // armarna och masten
  P.linje(20, 2, 8, 41, R.tra[3]); P.linje(21, 2, 9, 41, R.tra[1]);
  P.linje(20, 2, 32, 41, R.tra[3]); P.linje(19, 2, 31, 41, R.tra[1]);
  P.rect(19, 3, 2, 39, R.tra[2]); P.rect(19, 3, 1, 39, R.tra[1]);
  // seglet
  for (let j = 0; j < 20; j++) {
    const hw = j < 2 || j > 17 ? 7 : 8, yy = 14 + j;
    P.rect(20 - hw, yy, hw * 2 + 1, 1, j < 3 || j > 16 ? R.rod[1] : R.vitt[0]);
    P.px(20 + hw, yy, j < 3 || j > 16 ? R.rod[2] : R.vitt[2]); P.px(20 + hw - 1, yy, j < 3 || j > 16 ? R.rod[2] : R.vitt[1]);
  }
  P.rect(12, 14, 15, 1, R.rod[0]); P.rect(13, 33, 15, 1, R.rod[3]);
  P.rect(18, 20, 5, 3, R.mork[2]); P.rect(19, 19, 3, 1, R.mork[2]); P.px(19, 23, R.mork[2]); P.px(21, 23, R.mork[2]); P.px(19, 21, R.vitt[0]); P.px(21, 21, R.vitt[0]);
  P.linje(15, 26, 25, 29, R.mork[1]); P.linje(15, 29, 25, 26, R.mork[1]);
  // skrovet
  P.rect(4, 42, 33, 1, R.gul[1]); P.rect(4, 42, 14, 1, R.gul[0]);
  P.rect(4, 43, 33, 1, R.rod[1]); P.rect(4, 44, 33, 1, R.rod[2]);
  P.rect(5, 45, 31, 2, R.tra[1]); P.rect(5, 45, 13, 1, R.tra[0]); P.rect(6, 47, 29, 1, R.tra[2]); P.rect(7, 48, 27, 1, R.tra[1]);
  P.rect(9, 49, 23, 1, R.tra[2]); P.rect(11, 50, 19, 1, R.tra[3]); P.rect(14, 51, 13, 1, R.tra[4]);
  for (const hx of [12, 20, 28]) { P.px(hx, 46, R.mork[2]); P.px(hx - 1, 46, R.gul[2]); }
  // aktern (vänster) och fören med en gyllene snäcka (höger)
  P.rect(2, 38, 6, 5, R.tra[1]); P.rect(2, 38, 6, 1, R.tra[0]); P.rect(1, 37, 8, 1, R.gul[1]); P.px(4, 40, R.gul[0]); P.px(5, 40, R.gul[0]); P.rect(2, 36, 1, 1, R.tra[3]);
  P.rect(36, 40, 2, 4, R.tra[2]); P.rect(37, 38, 2, 3, R.tra[2]); P.rect(36, 36, 2, 2, R.gul[1]); P.px(38, 37, R.gul[2]); P.px(36, 36, R.gul[0]); P.px(35, 37, R.gul[1]);
  for (const [lx, ly] of PS.skeppslampor) P.px(lx, ly, R.lampaAv[0]);
}
const psSkepp = (grader) => vrid('ps:skepp', 40, 54, psKalla, grader, 20.5, 2.5);
function psBak() {
  return bas('ps:bak', PS.fot, PS.hojd, (Q) => {
    Q.skugga(32, 29, 32, 4, 0.28);
    // bakre A-ramen
    for (const d of [-1, 1]) { Q.linje(32, -30, 32 + d * 22, 21, R.tra[4]); Q.linje(33, -30, 33 + d * 22, 21, R.tra[3]); }
    // plattformen med en våg-sarg
    Q.rect(9, 20, 46, 7, R.tra[1]); Q.rect(9, 20, 46, 1, R.tra[0]);
    for (let i = 13; i < 55; i += 6) Q.rect(i, 21, 1, 6, R.tra[2]);
    Q.rect(9, 27, 46, 4, R.vatten[2]); Q.rect(9, 30, 46, 1, R.vatten[3]);
    for (let i = 9; i < 55; i++) { const m = (i - 9) % 6; Q.px(i, 27 + (m < 2 ? 0 : m < 4 ? 1 : 0), R.vatten[0]); if (m === 4) Q.px(i, 29, R.vatten[1]); }
    // trappa
    Q.rect(27, 28, 10, 2, R.tra[0]); Q.rect(26, 30, 12, 2, R.tra[1]); Q.rect(26, 31, 12, 1, R.tra[3]);
  });
}
function psFram() {
  return bas('ps:fram', PS.fot, PS.hojd, (Q) => {
    for (const d of [-1, 1]) {
      Q.linje(32, -31, 32 + d * 28, 29, R.tra[0]); Q.linje(33, -31, 33 + d * 28, 29, R.tra[2]);
      Q.rect(30 + d * 28, 28, 5, 3, R.sten[1]); Q.rect(30 + d * 28, 28, 5, 1, R.sten[0]); Q.rect(30 + d * 28, 30, 5, 1, R.sten[3]);
    }
    // navet och sjörövarflaggan
    Q.rect(30, -33, 5, 5, R.gul[1]); Q.rect(30, -33, 4, 1, R.gul[0]); Q.rect(34, -32, 1, 4, R.gul[2]); Q.px(32, -31, R.rod[2]);
    Q.rect(32, -35, 1, 2, R.tra[3]); Q.rect(33, -35, 4, 3, R.mork[2]); Q.px(34, -34, R.vitt[0]); Q.px(35, -34, R.vitt[0]);
    slackta(Q, PS.benlampor);
  });
}
function psVinkel(t, L) {
  if (L.trasig) return 10;
  if (!L.kor) return 0;
  const f = L.fas == null ? 0.5 : L.fas, amp = PS.max * klamp(Math.min(f, 1 - f) * 5, 0.12, 1);
  return Math.round(amp * Math.sin(t * 2.4) / 2) * 2;
}
// en punkt på skeppet (i skeppsbildens koordinater) → fotytans koordinater
function psPunkt(r, lx, ly) {
  const dx = lx - 20, dy = ly - 2;
  return [PS.px + dx * r.cos - dy * r.sin, PS.py + dx * r.sin + dy * r.cos];
}
SPRITES.piratskepp = {
  fot: PS.fot, hojd: PS.hojd,
  rita(g, x, y, t, L) {
    laggBas(g, psBak(), x, y, PS.hojd);
    const r = psSkepp(psVinkel(t, L));
    lagg(g, r.c, x + PS.px - r.R, y + PS.py - r.R);
    const n = Math.min(7, L.akare || 0);
    for (let k = 0; k < n; k++) { const [hx, hy] = psPunkt(r, 9 + k * 3.7, 39.5); huvud(g, x + hx - 1, y + hy - 1, k); }
    laggBas(g, psFram(), x, y, PS.hojd);
    if (L.niva >= 5) { vimpel(g, x + 11, y + 14, t, R.rod); vimpel(g, x + 51, y + 14, t + 0.3, R.rod); }
  },
  lampor(g, x, y, t, L) {
    sken(g, 'piratskepp', x, y, t, L);
    tanda(g, x, y, PS.benlampor, t, { fart: 5 });
    const r = psSkepp(psVinkel(t, L));
    tanda(g, x, y, PS.skeppslampor.map(([lx, ly]) => psPunkt(r, lx, ly)), t, { fart: 3, farger: [0xffd860, 0xff9a60, 0xffd860] });
    punkt(g, x + 32, y - 31, R.lampaPa[0]);
  },
  ljus(t, L) {
    const r = psSkepp(psVinkel(t, L)), [sx, sy] = psPunkt(r, 20, 44);
    return [[32, 22, 34, 0xffd890, 0.7], [sx, sy, 20, 0xffb060, 0.6], [32, -24, 16, 0xffd890, 0.45]];
  },
  ikon() {
    return ikonAv('piratskepp', (P) => {
      P.linje(11, 1, 3, 21, R.tra[1]); P.linje(12, 1, 20, 21, R.tra[2]);
      P.rect(11, 4, 1, 11, R.tra[3]);
      P.rect(7, 5, 9, 7, R.vitt[0]); P.rect(15, 5, 1, 7, R.vitt[2]); P.rect(7, 5, 9, 1, R.rod[1]); P.rect(10, 7, 3, 2, R.mork[2]); P.px(11, 9, R.mork[2]);
      P.rect(4, 14, 16, 1, R.gul[1]); P.rect(4, 15, 16, 1, R.rod[1]); P.rect(5, 16, 14, 2, R.tra[1]); P.rect(7, 18, 10, 1, R.tra[2]); P.rect(9, 19, 6, 1, R.tra[3]);
      P.rect(2, 12, 3, 3, R.tra[1]); P.rect(19, 12, 2, 3, R.tra[2]); P.px(20, 11, R.gul[1]); P.px(8, 16, R.mork[2]); P.px(12, 16, R.mork[2]); P.px(16, 16, R.mork[2]);
      P.rect(10, 0, 3, 2, R.gul[1]);
    });
  },
};

// ====================================================================================================
// SPÖKHUSET  3 × 3, höjd 30
// ====================================================================================================
const SH = { fot: [3, 3], hojd: 30 };
const SH_GLAS = 0x30284a;
function shFonster(Q, x, y, w, h, kors) {
  Q.rect(x - 1, y - 1, w + 2, h + 2, R.tra[3]); Q.rect(x - 1, y - 1, w + 2, 1, R.tra[2]);
  Q.rect(x, y, w, h, SH_GLAS); Q.px(x, y, R.lila[1]); Q.px(x + 1, y, R.lila[2]);
  if (kors) { Q.rect(x + (w >> 1), y, 1, h, R.tra[3]); Q.rect(x, y + (h >> 1), w, 1, R.tra[3]); }
  Q.rect(x - 2, y + h + 1, w + 4, 1, R.tra[1]);
}
function shHus() {
  return bas('sh:hus', SH.fot, SH.hojd, (Q) => {
    Q.skugga(24, 38, 26, 5, 0.3);
    // skorstenen (lite sned)
    Q.rect(9, -24, 4, 9, R.sten[2]); Q.rect(9, -24, 1, 9, R.sten[1]); Q.rect(8, -25, 6, 2, R.sten[1]); Q.rect(8, -25, 6, 1, R.sten[0]); Q.px(12, -20, R.sten[3]); Q.px(10, -18, R.sten[3]);
    // taket
    for (let j = 0; j < 13; j++) {
      const yy = -19 + j, a = Math.round(9 - j * 0.85), b = Math.round(39 + j * 0.7);
      Q.rect(a, yy, b - a + 1, 1, j % 4 === 0 ? R.lila[1] : j % 4 === 3 ? R.lila[3] : R.lila[2]);
      if (j % 4 !== 0) for (let i = a + ((j >> 2) % 2) * 3; i <= b; i += 6) Q.px(i, yy, R.lila[3]);
      Q.px(a, yy, R.lila[1]); Q.px(b, yy, R.lila[3]);
    }
    Q.rect(-2, -7, 51, 2, R.lila[3]); Q.rect(-2, -7, 51, 1, R.lila[2]); Q.rect(-2, -7, 20, 1, R.lila[1]);
    // övervåningen
    Q.rect(3, -5, 41, 17, R.mork[1]); Q.rect(3, -5, 41, 1, R.mork[3]); Q.rect(3, -4, 1, 16, R.mork[0]); Q.rect(43, -4, 1, 16, R.mork[2]);
    for (let i = 7; i < 43; i += 4) Q.rect(i, -4, 1, 16, R.mork[2]);
    // bjälken mellan våningarna
    Q.rect(1, 11, 46, 2, R.tra[3]); Q.rect(1, 11, 46, 1, R.tra[2]); Q.rect(1, 11, 16, 1, R.tra[1]);
    // bottenvåningen
    Q.rect(2, 13, 44, 19, R.mork[1]); Q.rect(2, 13, 44, 1, R.mork[3]); Q.rect(2, 14, 1, 18, R.mork[0]); Q.rect(45, 14, 1, 18, R.mork[2]);
    for (let i = 6; i < 45; i += 4) Q.rect(i, 14, 1, 18, R.mork[2]);
    // stenfoten
    Q.rect(1, 32, 46, 5, R.sten[2]); Q.rect(1, 32, 46, 1, R.sten[1]); Q.rect(1, 36, 46, 1, R.sten[4]);
    for (let i = 1; i < 47; i += 6) { Q.px(i, 33, R.sten[3]); Q.px(i + 3, 35, R.sten[3]); Q.px(i + 1, 32, R.sten[0]); }
    // tunnlarna (ut till vänster, in till höger)
    for (const ax of [5, 33]) {
      Q.rect(ax, 22, 10, 15, R.sten[1]); Q.rect(ax + 1, 21, 8, 1, R.sten[1]); Q.rect(ax, 22, 1, 15, R.sten[0]); Q.rect(ax + 9, 22, 1, 15, R.sten[3]); Q.px(ax + 4, 21, R.sten[0]); Q.px(ax + 5, 21, R.sten[3]);
      Q.rect(ax + 1, 24, 8, 13, MORKT); Q.rect(ax + 2, 23, 6, 1, MORKT);
    }
    // fönstren
    shFonster(Q, 7, -2, 5, 7, true); shFonster(Q, 36, -2, 5, 7, true);
    Q.linje(6, 4, 12, 0, R.tra[1]);                                           // en bräda på snedden
    Q.rect(17, -4, 14, 14, R.tra[3]); Q.rect(17, -4, 14, 1, R.tra[2]); Q.rect(18, -5, 12, 1, R.tra[3]); Q.rect(19, -3, 10, 11, SH_GLAS); Q.rect(16, 10, 16, 1, R.tra[1]);
    Q.px(19, -3, R.lila[1]); Q.px(20, -3, R.lila[2]); Q.px(19, -2, R.lila[2]);
    // skylten över dörren: ett litet spöke
    Q.rect(18, 13, 12, 4, R.tra[1]); Q.rect(18, 13, 12, 1, R.tra[0]); Q.rect(18, 16, 12, 1, R.tra[3]);
    Q.rect(23, 14, 3, 2, R.vitt[0]); Q.px(23, 14, MORKT); Q.px(25, 14, MORKT);
    // tornet med häxhatt
    Q.rect(31, -22, 10, 16, R.mork[1]); Q.rect(31, -22, 1, 16, R.mork[0]); Q.rect(40, -22, 1, 16, R.mork[2]); Q.rect(35, -22, 1, 16, R.mork[2]);
    Q.rect(34, -17, 4, 5, R.tra[3]); Q.rect(35, -16, 2, 3, SH_GLAS);
    for (let j = 0; j < 8; j++) { const hw = Math.round(8 - j * 1.05), cx = 36 - (j > 5 ? 1 : 0); Q.rect(cx - hw, -23 - j, hw * 2, 1, j === 0 ? R.lila[3] : R.lila[2]); Q.px(cx - hw, -23 - j, R.lila[1]); if (hw > 1) Q.px(cx + hw - 1, -23 - j, R.lila[3]); }
    Q.px(34, -31 + 1, R.lila[1]);
    // lyktan vid dörren
    Q.rect(30, 20, 2, 1, R.mork[3]); Q.rect(30, 21, 2, 3, R.lampaAv[1]); Q.px(30, 21, R.lampaAv[0]); Q.rect(30, 24, 2, 1, R.mork[3]);
    // gården: spåret i ett U framför huset
    for (let j = 37; j < 43; j += 2) { Q.rect(7, j, 6, 1, R.tra[3]); Q.rect(35, j, 6, 1, R.tra[3]); }
    for (let i = 9; i < 40; i += 3) Q.rect(i, 42, 1, 4, R.tra[3]);
    Q.rect(8, 37, 1, 6, R.metall[2]); Q.rect(11, 37, 1, 5, R.metall[2]); Q.rect(36, 37, 1, 5, R.metall[2]); Q.rect(39, 37, 1, 6, R.metall[2]);
    Q.rect(11, 42, 26, 1, R.metall[2]); Q.rect(8, 45, 32, 1, R.metall[3]); Q.px(8, 43, R.metall[2]); Q.px(8, 44, R.metall[2]); Q.px(39, 43, R.metall[2]); Q.px(39, 44, R.metall[2]);
    // pumpan och gravstenen
    Q.ellips(16, 38, 2, 2, R.ora[1]); Q.px(15, 37, R.ora[0]); Q.px(16, 35, R.gras[3]); Q.px(15, 38, R.gul[0]); Q.px(17, 38, R.gul[0]); Q.px(18, 39, R.ora[3]);
    Q.rect(30, 37, 4, 4, R.sten[1]); Q.rect(31, 36, 2, 1, R.sten[1]); Q.rect(30, 37, 1, 4, R.sten[0]); Q.rect(33, 37, 1, 4, R.sten[3]); Q.px(31, 38, R.sten[3]); Q.px(32, 38, R.sten[3]); Q.px(31, 39, R.sten[3]);
    // staketstolpar i hörnen
    for (const fx of [0, 45]) { Q.rect(fx, 40, 2, 7, R.mork[2]); Q.px(fx, 39, R.mork[1]); Q.px(fx, 40, R.mork[0]); }
  });
}
// dörren i tre lägen: stängd, på glänt, öppen
function shDorr(lage) {
  return bildAv('sh:dorr' + lage, 12, 19, (P) => {
    P.rect(0, 0, 12, 19, R.tra[4]); P.rect(1, 0, 10, 1, R.tra[3]);
    P.rect(1, 1, 10, 18, MORKT);
    const blad = (x, w, ljus) => { P.rect(x, 1, w, 18, ljus ? R.tra[1] : R.tra[2]); P.rect(x, 1, 1, 18, ljus ? R.tra[0] : R.tra[1]); if (w > 2) { P.rect(x + w - 1, 1, 1, 18, R.tra[3]); P.rect(x + 1, 6, w - 2, 1, R.mork[2]); P.rect(x + 1, 14, w - 2, 1, R.mork[2]); } };
    if (lage === 0) { blad(1, 5); blad(6, 5); P.px(5, 10, R.gul[1]); P.px(6, 10, R.gul[1]); }
    else if (lage === 1) { blad(1, 3, true); blad(6, 5); P.px(6, 10, R.gul[1]); P.px(4, 7, R.gul[0]); }
    else { blad(1, 2, true); blad(9, 2); P.px(4, 7, R.gul[0]); P.px(6, 7, R.gul[0]); P.px(5, 9, R.rod[1]); }
  }, { kontur: false });
}
function shSpoke() {
  return bildAv('sh:spoke', 11, 12, (P) => {
    P.rect(3, 1, 5, 1, R.vitt[0]); P.rect(2, 2, 7, 1, R.vitt[0]); P.rect(1, 3, 9, 7, R.vitt[0]);
    P.rect(9, 4, 1, 6, R.vitt[1]); P.rect(8, 2, 1, 1, R.vitt[1]);
    P.rect(1, 10, 1, 1, R.vitt[0]); P.rect(3, 10, 2, 1, R.vitt[0]); P.rect(6, 10, 2, 1, R.vitt[1]); P.rect(9, 10, 1, 1, R.vitt[2]);
    P.rect(3, 4, 2, 2, MORKT); P.rect(6, 4, 2, 2, MORKT); P.px(3, 4, R.lila[2]); P.px(6, 4, R.lila[2]); P.px(5, 7, R.mork[1]); P.px(2, 6, R.rosa[1]); P.px(8, 6, R.rosa[1]);
  });
}
function shVagn() {
  return bildAv('sh:vagn', 10, 6, (P) => {
    P.rect(1, 1, 8, 1, R.lila[0]); P.rect(1, 2, 8, 2, R.lila[1]); P.rect(2, 4, 6, 1, R.lila[3]); P.rect(1, 3, 8, 1, R.lila[2]);
    P.rect(1, 2, 8, 1, R.gul[1]); P.px(2, 4, R.mork[3]); P.px(7, 4, R.mork[3]);
  });
}
// spökets läge i det stora fönstret: { dy (11 = gömt), dx } eller null
function shSpokLage(t, L) {
  if (!L.kor || L.trasig) return null;
  const c = (t * 0.3) % 1;
  if (c < 0.12) return { dy: Math.round(11 - 10 * (c / 0.12)), dx: 0 };
  if (c < 0.62) return { dy: 1 + (Math.floor(t * 3) % 2), dx: Math.round(Math.sin(t * 2.2)) };
  if (c < 0.74) return { dy: Math.round(1 + 10 * ((c - 0.62) / 0.12)), dx: 0 };
  return null;
}
function shDorrLage(t, L) { if (L.trasig) return 2; if (!L.kor) return 0; return [0, 0, 1, 2, 2, 1, 0, 1][Math.floor(t * 3) % 8]; }
// vagnen: väntar framför huset, kör in i den högra tunneln och kommer ut ur den vänstra
function shVagnLage(L) {
  if (!L.kor || L.trasig) return { x: 24, y: 45, i: false };
  const f = L.fas || 0;
  if (f < 0.07) return { x: 24 + (f / 0.07) * 14, y: 45 };
  if (f < 0.13) return { x: 38, y: 45 - ((f - 0.07) / 0.06) * 22, klipp: 33 };
  if (f < 0.87) return null;
  if (f < 0.93) return { x: 10, y: 23 + ((f - 0.87) / 0.06) * 22, klipp: 5 };
  return { x: 10 + ((f - 0.93) / 0.07) * 14, y: 45 };
}
function shSpokRita(g, x, y, t, L, alfa) {
  g.save(); g.beginPath(); g.rect(x + 19, y - 3, 10, 11); g.clip();
  const s = shSpokLage(t, L);
  if (s) { g.globalAlpha = alfa; lagg(g, shSpoke(), x + 19 + s.dx, y - 4 + s.dy); g.globalAlpha = 1; }
  else if (!L.trasig && Math.floor(t * 1.5) % 5 !== 0) { punkt(g, x + 22, y + 3, R.gul[0]); punkt(g, x + 25, y + 3, R.gul[0]); }
  g.restore();
}
SPRITES.spokhus = {
  fot: SH.fot, hojd: SH.hojd,
  rita(g, x, y, t, L) {
    laggBas(g, shHus(), x, y, SH.hojd);
    const d = shDorrLage(t, L);
    if (L.trasig) sned(g, shDorr(2), x + 18, y + 17, 3); else lagg(g, shDorr(d), x + 18, y + 17);
    shSpokRita(g, x, y, t, L, 1);
    const v = shVagnLage(L);
    if (v) {
      g.save();
      if (v.klipp != null) { g.beginPath(); g.rect(x + v.klipp, y + 23, 10, 40); g.clip(); }
      const vx = Math.round(x + v.x) - 5, vy = Math.round(y + v.y) - 5;
      if (L.trasig) sned(g, shVagn(), vx, vy - 1, 3); else lagg(g, shVagn(), vx, vy);
      for (let k = 0; k < Math.min(2, L.akare || 0); k++) if (L.kor) huvud(g, vx + 1 + k * 4, vy - 2, k);
      g.restore();
    }
    // fladdermusen runt tornet
    if (L.kor && !L.trasig) {
      const bx = Math.round(x + 34 + 10 * Math.cos(t * 1.7)), by = Math.round(y - 20 + 5 * Math.sin(t * 2.3)), v2 = Math.floor(t * 8) % 2;
      punkt(g, bx, by, R.mork[3]); punkt(g, bx - 2, by - v2, R.mork[3], 2, 1); punkt(g, bx + 1, by - v2, R.mork[3], 2, 1);
    }
    if (L.niva >= 5) vimpel(g, x + 2, y - 12, t, R.lila);
  },
  lampor(g, x, y, t, L) {
    sken(g, 'spokhus', x, y, t, L, 0.6);
    const fl = (k) => (A().hash(k, Math.floor(t * 7), 11) < 0.12 ? 0.55 : 1);
    // små fönster: grönt till vänster, gult till höger och i tornet
    const rutor = (fx, fy, f, f2, a) => { g.globalAlpha = a; punkt(g, x + fx, y + fy, f, 2, 3); punkt(g, x + fx + 3, y + fy, f, 2, 3); punkt(g, x + fx, y + fy + 4, f2, 2, 3); punkt(g, x + fx + 3, y + fy + 4, f2, 2, 3); g.globalAlpha = 1; };
    rutor(7, -2, 0x9cf07c, 0x6cc85a, fl(1)); rutor(36, -2, 0xffe070, 0xf0b040, fl(2));
    g.globalAlpha = fl(3); punkt(g, x + 35, y - 16, 0xffe070, 2, 3); g.globalAlpha = 1;
    // det stora fönstret: ett grönblekt sken, och spöket lyser
    g.globalAlpha = 0.55; punkt(g, x + 19, y - 3, 0x7cd890, 10, 11); g.globalAlpha = 1;
    punkt(g, x + 19, y + 7, 0x58a868, 10, 1);
    shSpokRita(g, x, y, t, L, 1);
    // lyktan, pumpan och ögonen i dörren
    punkt(g, x + 30, y + 21, R.lampaPa[0], 2, 3); punkt(g, x + 30, y + 23, R.lampaPa[2], 2, 1);
    punkt(g, x + 15, y + 38, 0xffe070); punkt(g, x + 17, y + 38, 0xffe070); punkt(g, x + 16, y + 39, 0xffb040);
    const d = shDorrLage(t, L);
    if (d === 1) punkt(g, x + 22, y + 24, 0xfff0a0);
    if (d === 2 && !L.trasig) { punkt(g, x + 22, y + 24, 0xfff0a0); punkt(g, x + 24, y + 24, 0xfff0a0); }
    // tunnlarna glöder svagt grönt och lila
    g.globalAlpha = 0.35; punkt(g, x + 6, y + 30, 0x80f090, 8, 7); punkt(g, x + 34, y + 30, 0xc080ff, 8, 7); g.globalAlpha = 1;
  },
  ljus() {
    return [[31, 26, 13, 0xffc878, 0.8], [9, 6, 11, 0x80f080, 0.55], [38, 6, 11, 0xffd870, 0.55], [24, 4, 13, 0x90e8a0, 0.5], [16, 40, 8, 0xff9a40, 0.7], [36, -14, 8, 0xffd870, 0.45], [10, 38, 9, 0x70e080, 0.4], [38, 38, 9, 0xb070f0, 0.4]];
  },
  ikon() {
    return ikonAv('spokhus', (P) => {
      for (let j = 0; j < 6; j++) P.rect(8 - j, 3 + j, 9 + j * 2, 1, j % 3 === 0 ? R.lila[1] : R.lila[2]);
      P.rect(2, 9, 20, 1, R.lila[3]);
      P.rect(4, 10, 16, 12, R.mork[1]); P.rect(4, 10, 1, 12, R.mork[0]); P.rect(19, 10, 1, 12, R.mork[2]); P.rect(3, 21, 18, 1, R.sten[2]);
      P.rect(6, 12, 3, 4, R.gul[1]); P.rect(15, 12, 3, 4, 0x9cf07c);
      P.rect(10, 15, 5, 7, R.tra[3]); P.rect(11, 16, 3, 6, MORKT);
      P.rect(9, 8, 6, 6, R.vitt[0]); P.rect(10, 7, 4, 1, R.vitt[0]); P.px(10, 10, MORKT); P.px(13, 10, MORKT); P.px(9, 14, R.vitt[0]); P.px(11, 14, R.vitt[0]); P.px(14, 14, R.vitt[1]);
      P.rect(16, 1, 2, 4, R.sten[2]);
    });
  },
};

// ====================================================================================================
// BERG- OCH DALBANAN  6 × 4, höjd 30
// ====================================================================================================
const BB = { fot: [6, 4], hojd: 30 };
BB.pts = [[48, 54, 3], [66, 54, 3], [82, 52, 3], [91, 42, 4], [91, 29, 7], [85, 20, 13], [75, 18, 29], [64, 18, 38], [55, 18, 28], [47, 18, 9],
  [38, 18, 14], [30, 18, 24], [21, 18, 13], [12, 20, 6], [5, 29, 4], [5, 43, 3], [14, 52, 3], [30, 54, 3]];
function bbInit() {
  if (BB.b) return BB;
  const b = BB.b = bana(BB.pts);
  const lyft = (i) => b.Z[i] < 24 && b.X[i] > 65 && b.X[i] < 88;
  BB.sAv = tidkarta(b, (i) => (lyft(i) ? 0.8 : 0.6 + 0.055 * (40 - b.H[i])));
  for (let i = 0; i < b.n; i++) if (lyft(i) && b.H[i] > 22) { BB.sTrasig = i * b.ds; break; }
  // lampor längs backarna (under rälsen) och i stationens tak
  BB.lampor = [];
  for (let i = 0; i < b.n; i += 12) if (b.Z[i] < 24 && b.H[i] > 5) BB.lampor.push([Math.round(b.X[i]), Math.round(b.Z[i] - b.H[i]) + 3]);
  BB.taklampor = []; for (let i = 0; i <= 11; i++) BB.taklampor.push([27 + i * 4, 37]);
  BB.taklampor.push([45, 25], [51, 25]);
  return BB;
}
function ralsStod(Q, b, o) {
  // skuggan på marken under banan
  const sett = new Set();
  for (let i = 0; i < b.n; i++) {
    if (b.H[i] < 4) continue;
    const sx = Math.round(b.X[i]), sy = Math.round(b.Z[i]) + 1, k = sx * 512 + sy;
    if (!sett.has(k)) { sett.add(k); Q.px(sx, sy, SKUGGA, 0.2); Q.px(sx + 1, sy, SKUGGA, 0.2); }
  }
  // högsta punkten per kolumn på den bakre sträckan
  const topp = new Map();
  for (let i = 0; i < b.n; i++) if (b.Z[i] < 24 && b.W[i] < 0.6) { const sx = Math.round(b.X[i]), sy = Math.round(b.Z[i] - b.H[i]); if (!topp.has(sx) || topp.get(sx) > sy) topp.set(sx, sy); }
  const mark = 19, r = o.stod;
  const tp = (xx) => (topp.has(xx) ? topp.get(xx) : 99);
  // strävor på snedden
  for (let x0 = 4; x0 < 92; x0 += 8) for (let yb = mark; yb > -30; yb -= 8) {
    const upp = ((x0 >> 3) + Math.round((mark - yb) / 8)) % 2 === 0;
    let ok = true;
    for (let k = 0; k <= 8; k++) { const yy = upp ? yb - k : yb - 8 + k; if (tp(x0 + k) + 3 > yy) ok = false; }
    if (ok) for (let k = 1; k < 8; k++) Q.px(x0 + k, upp ? yb - k : yb - 8 + k, r[2]);
  }
  // reglar
  for (let yb = mark - 8; yb > -30; yb -= 8) for (let xx = 4; xx <= 92; xx++) if (tp(xx) + 3 < yb) Q.px(xx, yb, r[1]);
  // stolpar
  for (let x0 = 4; x0 <= 92; x0 += 8) {
    const t0 = tp(x0);
    if (t0 > mark - 3) continue;
    Q.rect(x0, t0 + 2, 1, mark - t0 - 1, r[0]); Q.rect(x0 + 1, t0 + 2, 1, mark - t0 - 1, r[2]);
    Q.rect(x0 - 1, mark, 4, 2, R.sten[2]); Q.rect(x0 - 1, mark, 3, 1, R.sten[0]);
  }
  // korta stolpar under kurvorna och raksträckan framme
  for (let i = 0; i < b.n; i += 18) {
    if (b.Z[i] < 24 && b.W[i] < 0.6) continue;
    const sx = Math.round(b.X[i]), sy = Math.round(b.Z[i] - b.H[i]), gy = Math.round(b.Z[i]) + 1;
    Q.rect(sx, sy + 1, 1, gy - sy, r[1]); Q.px(sx, gy, r[2]);
  }
}
function rals(Q, b, f, fran = 0, till = 1e9) {
  for (let i = 0; i < b.n; i++) {
    if (i < fran || i > till) continue;
    const sx = Math.round(b.X[i]), sy = Math.round(b.Z[i] - b.H[i]);
    if (b.W[i] > 0.6) { Q.px(sx + 1, sy, f[3]); Q.px(sx, sy, f[1]); Q.px(sx - 1, sy, f[0]); }
    else { Q.px(sx, sy + 1, f[3]); Q.px(sx, sy, i % 6 < 2 ? f[0] : f[1]); }
  }
}
function station(Q, x0, x1, o) {
  // plattformen
  Q.rect(x0, 48, x1 - x0, 11, R.tra[1]); Q.rect(x0, 48, x1 - x0, 1, R.tra[0]);
  for (let i = x0 + 3; i < x1; i += 5) Q.rect(i, 49, 1, 10, R.tra[2]);
  Q.rect(x0, 59, x1 - x0, 3, R.tra[3]); Q.rect(x0, 59, x1 - x0, 1, R.tra[2]); Q.rect(x0, 61, x1 - x0, 1, R.tra[4]);
  // trappan mot vägen
  const m = (x0 + x1) >> 1;
  Q.rect(m - 5, 59, 10, 2, R.tra[0]); Q.rect(m - 6, 61, 12, 2, R.tra[1]); Q.rect(m - 6, 62, 12, 1, R.tra[3]);
  // bakre stolpar
  Q.rect(x0 + 2, 38, 2, 11, o.stolpe[2]); Q.rect(x1 - 4, 38, 2, 11, o.stolpe[2]);
}
function stationTak(Q, x0, x1, o) {
  // främre stolpar och räcke
  for (const sx of [x0, x1 - 2]) { Q.rect(sx, 38, 2, 21, o.stolpe[1]); Q.rect(sx, 38, 1, 21, o.stolpe[0]); }
  const m = (x0 + x1) >> 1;
  Q.rect(x0 + 2, 55, m - 7 - x0 - 2, 1, o.stolpe[1]); Q.rect(m + 7, 55, x1 - 2 - m - 7, 1, o.stolpe[1]);
  for (let i = x0 + 5; i < x1 - 3; i += 4) if (i < m - 7 || i > m + 6) Q.rect(i, 56, 1, 3, o.stolpe[2]);
  // taket
  Q.rect(x0, 28, x1 - x0, 1, o.tak[2]);
  markis(Q, x0 - 2, 29, x1 - x0 + 4, 8, o.tak, o.tak2);
  // skylten
  Q.rect(m - 6, 23, 12, 6, R.gul[1]); Q.rect(m - 5, 22, 10, 1, R.gul[0]); Q.rect(m - 6, 28, 12, 1, R.gul[2]); Q.rect(m + 5, 24, 1, 4, R.gul[2]);
  o.marke(Q, m, 25);
}
function bbBas() {
  const { b } = bbInit();
  return bas('bb:bas', BB.fot, BB.hojd, (Q) => {
    Q.skugga(48, 60, 24, 3, 0.26);
    buske(Q, 22, 36, R.rosa[1]); buske(Q, 76, 37, R.gul[0]); buske(Q, 60, 34); sten(Q, 36, 40);
    ralsStod(Q, b, { stod: R.vitt });
    station(Q, 28, 68, { stolpe: R.vitt });
    rals(Q, b, R.rod);
  });
}
function bbFram() {
  bbInit();
  return bas('bb:fram', BB.fot, BB.hojd, (Q) => {
    stationTak(Q, 28, 68, { stolpe: R.vitt, tak: R.rod, tak2: R.vitt, marke: (q, m, yy) => { q.rect(m - 3, yy, 5, 2, R.rod[1]); q.px(m - 3, yy + 2, R.mork[2]); q.px(m + 1, yy + 2, R.mork[2]); q.px(m + 2, yy + 1, R.rod[2]); q.rect(m - 2, yy - 1, 3, 1, R.rod[0]); } });
    slackta(Q, BB.taklampor);
    slackta(Q, BB.lampor);
  });
}
function banS(o, L) { if (L.trasig) return o.sTrasig; if (!L.kor) return 0; return o.sAv(L.fas || 0); }
const bbTag = (namn, f) => ({
  n: 3, avst: 9.5, platser: [[-2, 5.5], [2, 5.5]], djupHuvud: -2,
  sida: (k, gr) => vagnSida(namn, f, k === 0, gr), djup: () => vagnDjup(namn, f),
});
SPRITES.bergbana = {
  fot: BB.fot, hojd: BB.hojd,
  rita(g, x, y, t, L) {
    const o = bbInit();
    laggBas(g, bbBas(), x, y, BB.hojd);
    tag(g, x, y, o.b, banS(o, L), { ...bbTag('bb', R.bla), akare: L.kor ? Math.min(6, L.akare || 0) : 0, snedK: L.trasig ? 1 : -1 });
    if (L.trasig) sned(g, bbFram(), x - KANT, y - BB.hojd, 3); else laggBas(g, bbFram(), x, y, BB.hojd);
    vimpel(g, x + 64, y - 27, t, R.gul);
    if (L.niva >= 5) { vimpel(g, x + 30, y - 12, t + 0.4, R.rod); vimpel(g, x + 33, y + 22, t, R.gul); vimpel(g, x + 62, y + 22, t + 0.2, R.gul); }
  },
  lampor(g, x, y, t, L) {
    sken(g, 'bergbana', x, y, t, L);
    const o = bbInit();
    tanda(g, x, y, o.lampor, t, { fart: 6 });
    tanda(g, x, y, o.taklampor, t, { fart: 4 });
    const p = vid(o.b, banS(o, L));
    punkt(g, x + p.sx + (p.dx < 0 ? -4 : 4), y + p.sy - 3, R.lampaPa[0]);
  },
  ljus(t, L) {
    const o = bbInit(), p = vid(o.b, banS(o, L));
    return [[48, 50, 28, 0xffd890, 0.85], [66, 2, 24, 0xffc878, 0.55], [30, 8, 20, 0xffc878, 0.5], [p.sx, p.sy, 10, 0xfff0b0, 0.6], [90, 36, 10, 0xffc878, 0.3], [6, 36, 10, 0xffc878, 0.3]];
  },
  ikon() {
    return ikonAv('bergbana', (P) => {
      const yy = (i) => Math.round(13 - 9 * Math.sin((i - 1) / 21 * Math.PI) * (i < 12 ? 1 : 0.55) - (i >= 12 ? 0 : 0));
      for (let i = 1; i < 23; i++) { const y0 = yy(i); P.px(i, y0, R.rod[1]); P.px(i, y0 + 1, R.rod[3]); if (i % 4 === 2) { P.rect(i, y0 + 2, 1, 20 - y0, R.vitt[1]); } }
      for (let i = 2; i < 22; i++) if (yy(i) + 3 < 14) P.px(i, 14, R.vitt[2]);
      P.rect(1, 20, 22, 2, R.tra[2]); P.rect(1, 20, 22, 1, R.tra[1]);
      P.rect(7, 2, 6, 3, R.bla[1]); P.rect(7, 2, 6, 1, R.bla[0]); P.px(13, 3, R.gul[1]); P.rect(8, 0, 2, 2, HUD[0][0]); P.rect(11, 0, 2, 2, HUD[3][0]);
    });
  },
};

// ====================================================================================================
// STOCKRÄNNAN  5 × 4, höjd 26
// ====================================================================================================
const SR = { fot: [5, 4], hojd: 26 };
SR.pts = [[58, 54, 2], [68, 53, 2], [75, 45, 2], [75, 32, 3], [70, 22, 7], [61, 19, 16], [52, 19, 25], [44, 19, 25], [35, 20, 14], [26, 22, 4],
  [16, 25, 1], [8, 32, 1], [7, 44, 1], [14, 52, 1], [26, 54, 1.5], [42, 54, 2]];
function srInit() {
  if (SR.b) return SR;
  const b = SR.b = bana(SR.pts);
  SR.lyft = (i) => b.Z[i] < 26 && b.X[i] > 51 && b.X[i] < 73;
  SR.fall = (i) => b.Z[i] < 26 && b.X[i] > 22 && b.X[i] <= 44;
  SR.sAv = tidkarta(b, (i) => (SR.lyft(i) ? 0.5 : SR.fall(i) ? 1.1 + 0.09 * (26 - b.H[i]) : b.X[i] < 22 && b.Z[i] < 36 ? 0.75 : 0.95));
  for (let i = 0; i < b.n; i++) { if (SR.lyft(i) && b.H[i] > 14 && SR.sTrasig == null) SR.sTrasig = i * b.ds; if (SR.fall(i)) SR.iPlask = i; }
  SR.lampor = [];
  for (let i = 0; i < b.n; i += 14) if ((SR.lyft(i) || SR.fall(i)) && b.H[i] > 5) SR.lampor.push([Math.round(b.X[i]), Math.round(b.Z[i] - b.H[i]) + 4]);
  SR.taklampor = []; for (let i = 0; i <= 8; i++) SR.taklampor.push([43 + i * 4, 37]);
  SR.taklampor.push([42, -10], [53, -10]);
  return SR;
}
function srBas() {
  const { b } = srInit();
  return bas('sr:bas', SR.fot, SR.hojd, (Q) => {
    Q.skugga(58, 60, 18, 3, 0.26);
    // skugga under den höga delen
    const sett = new Set();
    for (let i = 0; i < b.n; i++) if (b.H[i] > 5) { const sx = Math.round(b.X[i]), sy = Math.round(b.Z[i]) + 2, k = sx * 512 + sy; if (!sett.has(k)) { sett.add(k); Q.px(sx, sy, SKUGGA, 0.22); Q.px(sx, sy + 1, SKUGGA, 0.22); } }
    buske(Q, 40, 38, R.vitt[0]); buske(Q, 30, 44, R.rosa[1]); sten(Q, 64, 38); buske(Q, 56, 34);
    // vass vid dammen
    for (const [vx, vy] of [[25, 27], [27, 29], [1, 36]]) { Q.rect(vx, vy - 5, 1, 6, R.gras[3]); Q.px(vx, vy - 6, R.tra[3]); Q.px(vx, vy - 5, R.tra[3]); Q.px(vx + 1, vy - 2, R.gras[2]); }
    // stöden under backen
    const topp = new Map();
    for (let i = 0; i < b.n; i++) if (b.Z[i] < 26 && b.H[i] > 4) { const sx = Math.round(b.X[i]), sy = Math.round(b.Z[i] - b.H[i]); if (!topp.has(sx) || topp.get(sx) < sy) topp.set(sx, sy); }
    const tp = (xx) => (topp.has(xx) ? topp.get(xx) : 99), mark = 21;
    for (let yb = mark - 7; yb > -20; yb -= 8) for (let xx = 24; xx <= 72; xx++) if (tp(xx) + 4 < yb) Q.px(xx, yb, R.tra[2]);
    for (let x0 = 28; x0 <= 70; x0 += 7) {
      const t0 = tp(x0);
      if (t0 > mark - 5) continue;
      Q.rect(x0, t0 + 3, 1, mark - t0 - 2, R.tra[1]); Q.rect(x0 + 1, t0 + 3, 1, mark - t0 - 2, R.tra[3]);
      Q.rect(x0 - 1, mark, 4, 2, R.sten[2]); Q.rect(x0 - 1, mark, 3, 1, R.sten[0]);
    }
    station(Q, 44, 76, { stolpe: R.tra });
    // rännan: först träkanten, sedan vattnet
    for (let i = 0; i < b.n; i++) {
      const sx = Math.round(b.X[i]), sy = Math.round(b.Z[i] - b.H[i]);
      Q.rect(sx - 2, sy - 1, 5, 3, R.tra[2]); Q.rect(sx - 1, sy - 2, 3, 5, R.tra[2]);
    }
    for (let i = 0; i < b.n; i++) {
      const sx = Math.round(b.X[i]), sy = Math.round(b.Z[i] - b.H[i]);
      if (b.W[i] > 0.6) { Q.px(sx - 2, sy, R.tra[0]); Q.px(sx + 2, sy, R.tra[3]); } else { Q.px(sx, sy - 2, R.tra[0]); Q.px(sx, sy + 2, R.tra[4]); }
    }
    for (let i = 0; i < b.n; i++) {
      const sx = Math.round(b.X[i]), sy = Math.round(b.Z[i] - b.H[i]);
      if (SR.lyft(i)) { Q.rect(sx - 1, sy - 1, 3, 3, R.sten[3]); if (i % 6 < 2) Q.rect(sx - 1, sy - 1, 3, 3, R.sten[2]); continue; }   // lyftbandet
      const f = SR.fall(i);
      Q.rect(sx - 1, sy, 3, 1, R.vatten[2]); Q.rect(sx, sy - 1, 1, 3, R.vatten[2]); Q.px(sx, sy, f ? R.vatten[0] : R.vatten[1]);
      if (b.W[i] > 0.6) Q.px(sx - 1, sy, R.vatten[1]); else Q.px(sx, sy - 1, f && i % 8 < 4 ? R.vitt[0] : R.vatten[1]);
    }
    // plaskdammen (ovanpå rännans ändar)
    Q.ellips(13, 30, 14, 10, R.sten[3]); Q.ellips(13, 29, 14, 9, R.sten[1]); Q.ellips(13, 30, 12, 8, R.vatten[2]); Q.ellips(12, 29, 10, 6, R.vatten[1]);
    Q.rect(5, 21, 9, 1, R.sten[0]); Q.rect(6, 27, 4, 1, R.vatten[0]); Q.rect(14, 33, 5, 1, R.vatten[0]); Q.rect(16, 28, 3, 1, R.vatten[0]);
    // rännans mynningar i dammen
    Q.rect(23, 21, 3, 3, R.vatten[1]); Q.rect(6, 37, 4, 3, R.vatten[2]);
  });
}
function srFram() {
  srInit();
  return bas('sr:fram', SR.fot, SR.hojd, (Q) => {
    stationTak(Q, 44, 76, { stolpe: R.tra, tak: R.mynta, tak2: R.vitt, marke: (q, m, yy) => { q.rect(m - 3, yy, 7, 2, R.tra[2]); q.rect(m - 3, yy, 7, 1, R.tra[0]); q.px(m + 3, yy, R.tra[0]); q.px(m + 3, yy + 1, R.tra[1]); q.rect(m - 4, yy + 2, 9, 1, R.vatten[2]); } });
    // kojan på toppen
    Q.rect(41, -11, 1, 8, R.tra[2]); Q.rect(54, -11, 1, 8, R.tra[3]);
    for (let j = 0; j < 7; j++) { const hw = 3 + j; Q.rect(48 - hw, -18 + j, hw * 2, 1, j % 3 === 0 ? R.tak[0] : j % 3 === 1 ? R.tak[1] : R.tak[2]); Q.px(48 - hw, -18 + j, R.tak[0]); Q.px(47 + hw, -18 + j, R.tak[3]); }
    Q.rect(38, -11, 20, 1, R.tak[3]);
    slackta(Q, SR.taklampor); slackta(Q, SR.lampor);
  });
}
function stockSida(grader) {
  return vrid('sr:stock', 12, 6, (P) => {
    P.rect(2, 1, 8, 1, R.tra[0]); P.rect(1, 2, 10, 2, R.tra[2]); P.rect(1, 2, 10, 1, R.tra[1]); P.rect(2, 4, 8, 1, R.tra[4]);
    P.px(11, 2, R.tra[0]); P.px(11, 3, R.sand[0]); P.px(0, 3, R.tra[3]); P.px(4, 3, R.tra[3]); P.px(7, 3, R.tra[3]); P.rect(3, 1, 6, 1, R.tra[4]);
  }, grader, 6.5, 4.5);
}
function stockDjup() {
  return bildAv('sr:stockD', 7, 12, (P) => {
    P.rect(2, 1, 3, 10, R.tra[2]); P.rect(1, 2, 5, 8, R.tra[2]); P.rect(1, 2, 1, 8, R.tra[0]); P.rect(5, 2, 1, 8, R.tra[3]); P.rect(2, 3, 3, 6, R.tra[4]); P.rect(2, 1, 3, 1, R.tra[1]); P.rect(2, 10, 3, 1, R.sand[0]);
  });
}
function plask(n) {
  return bildAv('sr:plask' + n, 19, 13, (P) => {
    const v = R.vitt[0], l = R.vatten[0], m = R.vatten[1];
    if (n === 0) { P.rect(7, 9, 5, 2, v); P.px(6, 8, l); P.px(12, 8, l); P.px(9, 7, v); }
    else if (n === 1) { P.rect(5, 8, 9, 3, v); P.rect(6, 6, 2, 2, v); P.rect(11, 6, 2, 2, v); P.px(4, 6, l); P.px(14, 6, l); P.px(9, 4, v); P.px(7, 4, l); P.px(12, 4, l); P.rect(6, 10, 7, 1, l); }
    else if (n === 2) { P.rect(3, 9, 13, 2, v); P.rect(4, 6, 2, 3, v); P.rect(13, 6, 2, 3, v); P.rect(8, 3, 3, 3, v); P.px(2, 4, l); P.px(16, 4, l); P.px(6, 2, l); P.px(12, 2, l); P.px(9, 1, v); P.px(1, 7, m); P.px(17, 7, m); P.rect(5, 10, 9, 1, l); }
    else { P.rect(2, 10, 15, 1, l); P.px(3, 7, l); P.px(15, 7, l); P.px(1, 5, m); P.px(17, 5, m); P.px(7, 3, l); P.px(11, 3, l); P.px(9, 5, v); P.rect(6, 9, 2, 1, v); P.rect(11, 9, 2, 1, v); }
  }, { kontur: false });
}
// glittret som rinner i rännan: [x, y] för punkter som följer vattnet
function srGlitter(t) {
  const { b } = srInit(), ut = [];
  for (let k = 0; k < 20; k++) {
    const i = steg(b, k * b.L / 20 + t * 9);
    if (SR.lyft(i) || (b.X[i] < 22 && b.Z[i] > 23 && b.Z[i] < 38)) continue;
    ut.push([Math.round(b.X[i]) + (b.W[i] > 0.6 ? (k % 2) : 0), Math.round(b.Z[i] - b.H[i]) + (b.W[i] > 0.6 ? 0 : (k % 2))]);
  }
  for (let k = 0; k < 4; k++) { const a = t * 0.7 + k * 1.6; ut.push([Math.round(13 + 8 * Math.cos(a)), Math.round(30 + 5 * Math.sin(a * 1.3))]); }
  return ut;
}
const srTag = () => ({ n: 1, avst: 0, platser: [[-3, 5.5], [1, 5.5]], staplade: true, djupHuvud: -1, sida: (k, gr) => stockSida(gr), djup: stockDjup });
SPRITES.stockranna = {
  fot: SR.fot, hojd: SR.hojd,
  rita(g, x, y, t, L) {
    const o = srInit(), b = o.b;
    laggBas(g, srBas(), x, y, SR.hojd);
    if (!L.trasig) for (const [gx, gy] of srGlitter(L.kor ? t : t * 0.4)) punkt(g, x + gx, y + gy, R.vatten[0]);
    const s = banS(o, L), p = vid(b, s);
    // stocken guppar lite i vattnet
    const gupp = L.kor && !L.trasig && !SR.lyft(p.i) && !SR.fall(p.i) ? Math.floor(t * 4) % 2 : 0;
    tag(g, x, y + 1 + gupp, b, s, { ...srTag(), akare: L.kor ? Math.min(2, L.akare || 0) : 0, snedK: L.trasig ? 0 : -1 });
    // plasket när stocken landar i dammen
    const d = (p.i - o.iPlask) * b.ds;
    if (L.kor && !L.trasig && d > -3 && d < 17) lagg(g, plask(Math.floor((d + 3) / 5)), x + p.sx - 9, y + p.sy - 9);
    if (L.kor && !L.trasig && SR.fall(p.i)) { punkt(g, x + p.sx + 5, y + p.sy - 3, R.vitt[0]); punkt(g, x + p.sx + 7, y + p.sy - 5 + (Math.floor(t * 10) % 2), R.vatten[0]); }
    if (L.trasig) sned(g, srFram(), x - KANT, y - SR.hojd, 3); else laggBas(g, srFram(), x, y, SR.hojd);
    if (L.niva >= 5) { vimpel(g, x + 48, y - 24, t, R.gul); vimpel(g, x + 72, y + 22, t + 0.3, R.mynta); }
  },
  lampor(g, x, y, t, L) {
    sken(g, 'stockranna', x, y, t, L);
    const o = srInit();
    tanda(g, x, y, o.taklampor, t, { fart: 4 });
    tanda(g, x, y, o.lampor, t, { fart: 5, farger: [0x8ae8ff, 0xffd860] });
    if (!L.trasig) { g.globalAlpha = 0.8; for (const [gx, gy] of srGlitter(L.kor ? t : t * 0.4)) punkt(g, x + gx, y + gy, 0xc8f4ff); g.globalAlpha = 1; }
  },
  ljus() {
    return [[60, 50, 24, 0xffd890, 0.85], [13, 30, 18, 0x60d0f0, 0.7], [48, -4, 16, 0xffc878, 0.6], [32, 12, 14, 0x60d0f0, 0.35], [74, 36, 10, 0x60d0f0, 0.3], [10, 48, 10, 0x60d0f0, 0.3]];
  },
  ikon() {
    return ikonAv('stockranna', (P) => {
      for (let i = 0; i < 16; i++) { const yy = 3 + i; P.rect(20 - i, yy, 3, 1, R.vatten[1]); P.px(19 - i, yy, R.tra[1]); P.px(23 - i, yy, R.tra[3]); P.px(21 - i, yy, i % 3 ? R.vatten[1] : R.vitt[0]); }
      P.rect(1, 19, 22, 3, R.vatten[2]); P.rect(1, 19, 22, 1, R.vatten[1]); P.rect(3, 20, 4, 1, R.vatten[0]); P.rect(15, 21, 4, 1, R.vatten[0]);
      P.rect(8, 9, 8, 3, R.tra[2]); P.rect(8, 9, 8, 1, R.tra[0]); P.rect(9, 12, 6, 1, R.tra[4]); P.rect(10, 6, 2, 3, HUD[0][0]); P.rect(10, 6, 2, 1, R.tra[3]); P.rect(13, 6, 2, 3, HUD[3][0]); P.rect(13, 6, 2, 1, R.gul[1]);
      P.px(4, 17, R.vitt[0]); P.px(7, 16, R.vitt[0]); P.px(2, 15, R.vatten[0]); P.rect(4, 18, 5, 1, R.vitt[0]);
    });
  },
};

// ====================================================================================================
// DRAKBERGBANAN  6 × 4, höjd 36
// ====================================================================================================
const DB = { fot: [6, 4], hojd: 36, hx: 60, hy: 33 };
DB.pts = [[36, 54, 3], [22, 54, 3], [10, 51, 3], [4, 42, 4], [4, 30, 6], [9, 20, 14], [18, 18, 29], [29, 18, 40], [40, 18, 28], [48, 18, 11],
  [56, 18, 19], [64, 18, 26], [73, 18, 14], [83, 19, 8], [90, 27, 5], [92, 40, 5], [88, 50, 4], [76, 54, 3], [60, 54, 3], [48, 54, 3]];
function dbInit() {
  if (DB.b) return DB;
  const b = DB.b = bana(DB.pts);
  const lyft = (i) => b.Z[i] < 24 && b.X[i] > 8 && b.X[i] < 29;
  DB.sAv = tidkarta(b, (i) => (lyft(i) ? 0.8 : 0.6 + 0.052 * (44 - b.H[i])));
  // kroppen börjar vid svansspetsen (efter stationen) och slutar vid huvudet
  for (let i = 0; i < b.n; i++) {
    if (DB.iSvans == null && b.X[i] < 21) DB.iSvans = i;
    if (lyft(i) && b.H[i] > 24 && DB.sTrasig == null) DB.sTrasig = i * b.ds;
    if (i > b.n / 2 && DB.iHuvud == null && b.Z[i] > 47 && b.X[i] < 88) DB.iHuvud = i;
  }
  DB.lampor = [];
  for (let i = DB.iSvans + 20; i < DB.iHuvud - 40; i += 14) {
    const sida = b.W[i] < 0.6;
    DB.lampor.push([Math.round(b.X[i]) + (sida ? 0 : 2), Math.round(b.Z[i] - b.H[i]) + (sida ? 4 : 0)]);
  }
  DB.taklampor = []; for (let i = 0; i <= 8; i++) DB.taklampor.push([21 + i * 4, 37]);
  return DB;
}
const DB_GAP = 0x5a1a26;
// drakens huvud (30 × 27, nos åt vänster). bak = gapets insida (bakom tåget), annars det som ligger framför tåget
function dbHuvud(Q, bak) {
  if (bak) { Q.rect(3, 13, 16, 9, DB_GAP); Q.rect(3, 20, 12, 1, R.rod[2]); Q.rect(4, 19, 8, 1, R.rod[1]); return; }
  const G = R.gras;
  // hornen
  Q.rect(21, 2, 2, 2, R.vitt[1]); Q.rect(23, 1, 2, 2, R.vitt[0]); Q.rect(25, 0, 2, 2, R.vitt[0]); Q.px(26, 1, R.vitt[2]); Q.px(24, 2, R.vitt[2]);
  Q.rect(25, 4, 2, 2, R.vitt[1]); Q.rect(27, 3, 2, 2, R.vitt[0]); Q.px(28, 4, R.vitt[2]);
  // kragen
  Q.rect(25, 7, 4, 2, R.ora[1]); Q.rect(26, 9, 4, 2, R.ora[1]); Q.rect(25, 11, 4, 2, R.ora[2]); Q.px(25, 7, R.ora[0]); Q.px(26, 9, R.ora[0]); Q.px(29, 10, R.ora[3]);
  // skallen, nosen och nacken
  Q.ellips(19, 9, 8, 6, G[2]); Q.rect(2, 7, 16, 7, G[2]); Q.rect(1, 9, 1, 4, G[2]); Q.ellips(3, 6, 2, 1, G[2]);
  Q.rect(17, 10, 12, 14, G[2]);
  // ljus uppifrån vänster
  Q.rect(14, 3, 8, 1, G[0]); Q.rect(12, 4, 12, 1, G[1]); Q.rect(11, 5, 6, 1, G[1]); Q.rect(2, 7, 9, 1, G[0]); Q.rect(1, 5, 5, 1, G[0]); Q.rect(2, 8, 14, 1, G[1]); Q.rect(1, 9, 1, 2, G[1]);
  Q.rect(2, 13, 15, 1, G[3]); Q.rect(27, 11, 2, 13, G[3]); Q.rect(18, 22, 10, 2, G[3]); Q.rect(24, 13, 3, 9, G[2]);
  Q.px(20, 13, G[3]); Q.px(23, 16, G[3]); Q.px(21, 19, G[3]); Q.px(8, 10, G[3]); Q.px(12, 11, G[3]);
  // näsborren
  Q.px(3, 8, G[4]); Q.px(2, 8, G[4]);
  // ögat: gult med en smal pupill, och ett bistert (men snällt) ögonbryn
  Q.rect(11, 6, 4, 4, R.gul[0]); Q.rect(12, 6, 1, 4, R.mork[3]); Q.px(14, 6, R.vitt[0]); Q.rect(11, 10, 4, 1, G[3]);
  Q.linje(10, 4, 15, 5, G[4]); Q.px(16, 6, G[4]);
  // tänderna i överkäken
  for (const tx of [3, 7, 11, 15]) { Q.rect(tx, 14, 1, 2, R.vitt[0]); }
  // underkäken
  Q.rect(3, 22, 15, 3, G[2]); Q.rect(3, 22, 15, 1, G[1]); Q.rect(4, 24, 14, 1, R.sand[1]); Q.px(2, 23, G[2]); Q.rect(4, 25, 13, 1, R.sand[2]);
  for (const tx of [5, 9, 13]) Q.rect(tx, 20, 1, 2, R.vitt[0]);
}
function dbKropp(Q, b) {
  const G = R.gras;
  // skuggan på marken
  const sett = new Set();
  for (let i = DB.iSvans; i < DB.iHuvud; i++) {
    if (b.H[i] < 9) continue;
    const sx = Math.round(b.X[i]), sy = Math.round(b.Z[i]) + 1, k = sx * 512 + sy;
    if (!sett.has(k)) { sett.add(k); Q.px(sx, sy, SKUGGA, 0.22); Q.px(sx, sy + 1, SKUGGA, 0.22); }
  }
  // benen i dalarna
  for (const [bx, by] of [[46, 14], [80, 17], [10, 14]]) {
    Q.rect(bx, by, 5, 6, G[2]); Q.rect(bx, by, 1, 6, G[1]); Q.rect(bx + 4, by, 1, 6, G[3]); Q.rect(bx - 1, by + 5, 7, 2, G[2]); Q.rect(bx - 1, by + 6, 7, 1, G[3]);
    Q.px(bx - 1, by + 6, R.vitt[0]); Q.px(bx + 2, by + 6, R.vitt[0]); Q.px(bx + 5, by + 6, R.vitt[1]);
  }
  for (let i = DB.iSvans; i < DB.iHuvud; i++) {
    const sx = Math.round(b.X[i]), sy = Math.round(b.Z[i] - b.H[i]), th = Math.round(Math.min(10, 2 + (i - DB.iSvans) * b.ds / 3));
    if (b.W[i] < 0.6) {
      // från sidan: kroppen hänger under rälsen, med gul buk
      const botten = Math.round(b.Z[i]) + 2, a = (i + b.n - 4) % b.n, c2 = (i + 4) % b.n;
      const ddx = Math.abs(b.X[c2] - b.X[a]) + 0.01, ddy = (b.Z[c2] - b.H[c2]) - (b.Z[a] - b.H[a]);
      const tv = Math.round(th * Math.min(2.3, Math.hypot(ddx, ddy) / ddx));      // lodrät tjocklek: lika tjock i backarna
      for (let k = 1; k <= tv; k++) {
        if (sy + k > botten) break;
        const u = k / tv;
        let c = k === 1 ? G[1] : u < 0.45 ? G[2] : u < 0.7 ? G[3] : u < 0.8 ? R.sand[0] : u < 0.93 ? (sx % 3 === 0 ? R.sand[2] : R.sand[1]) : R.sand[3];
        if (th < 6) c = u < 0.5 ? G[2] : G[3];
        else if (u > 0.15 && u < 0.68 && A().hash(sx, sy + k, 3) < 0.09) c = G[4];
        Q.px(sx, sy + k, c);
      }
    } else {
      // uppifrån: kroppen ligger runt rälsen
      const hw = Math.min(4, th >> 1);
      for (let k = -hw; k <= hw; k++) Q.px(sx + k, sy, k === -hw ? G[1] : k < 0 ? G[2] : k === hw ? G[4] : G[3]);
      if (sy % 4 === 0 && hw > 1) Q.px(sx + 1, sy, G[3]);
    }
  }
  // taggarna längs ryggen (bakom rälsen)
  for (let i = DB.iSvans + 16; i < DB.iHuvud - 10; i += 14) {
    const sx = Math.round(b.X[i]), sy = Math.round(b.Z[i] - b.H[i]);
    if (b.W[i] < 0.6) { Q.px(sx, sy - 1, R.ora[1]); Q.px(sx + 1, sy - 1, R.ora[2]); Q.px(sx, sy - 2, R.ora[0]); }
    else { Q.px(sx + 4, sy, R.ora[1]); Q.px(sx + 4, sy + 1, R.ora[2]); Q.px(sx - 4, sy, R.ora[0]); }
  }
  // svansspetsen
  const s = DB.iSvans, tx = Math.round(b.X[s]), ty = Math.round(b.Z[s] - b.H[s]);
  Q.rect(tx + 1, ty + 1, 3, 3, R.ora[1]); Q.rect(tx + 4, ty + 2, 2, 1, R.ora[2]); Q.px(tx + 1, ty + 1, R.ora[0]); Q.px(tx + 2, ty, R.ora[1]); Q.px(tx + 2, ty + 4, R.ora[2]);
}
function dbBas() {
  const { b } = dbInit();
  return bas('db:bas', DB.fot, DB.hojd, (Q) => {
    Q.skugga(38, 60, 20, 3, 0.26); Q.skugga(76, 59, 15, 3, 0.26);
    buske(Q, 26, 38, R.rod[0]); buske(Q, 70, 36, R.gul[0]); sten(Q, 56, 40); sten(Q, 18, 32); buske(Q, 40, 34);
    dbKropp(Q, b);
    station(Q, 22, 54, { stolpe: R.rod });
    dbHuvud(Q.flytt(DB.hx, DB.hy), true);
    // korta stolpar under rälsen där det inte finns någon kropp
    for (let i = 0; i < b.n; i += 18) if (i < DB.iSvans || i > DB.iHuvud) { const sx = Math.round(b.X[i]), sy = Math.round(b.Z[i] - b.H[i]); if (sx < 60) Q.rect(sx, sy + 1, 1, 3, R.tra[3]); }
    rals(Q, b, R.rod);
  });
}
function dbFram() {
  dbInit();
  return bas('db:fram', DB.fot, DB.hojd, (Q) => {
    stationTak(Q, 22, 54, { stolpe: R.rod, tak: R.gras, tak2: R.gul, marke: (q, m, yy) => { q.rect(m - 3, yy, 6, 3, R.gras[2]); q.rect(m - 3, yy, 6, 1, R.gras[0]); q.px(m - 1, yy + 1, R.gul[0]); q.px(m + 3, yy - 1, R.vitt[0]); q.px(m - 4, yy + 2, R.vitt[0]); } });
    slackta(Q, DB.taklampor);
    dbHuvud(Q.flytt(DB.hx, DB.hy), false);
  });
}
function dbRok(n) {
  return bildAv('db:rok' + n, 9, 9, (P) => {
    const r = n + 1;
    P.ellips(4, 4, r, r, R.vitt[1]); P.ellips(4 - (r > 1 ? 1 : 0), 4 - (r > 1 ? 1 : 0), Math.max(1, r - 1), Math.max(1, r - 1), R.vitt[0]); if (r > 1) P.px(4 + r - 1, 4 + r - 1, R.vitt[2]);
  }, { kontur: false });
}
function dbRokRita(g, x, y, t, L, natt) {
  if (L.trasig) return;
  const fart = L.kor ? 0.8 : 0.35;
  for (let k = 0; k < 3; k++) {
    const u = (t * fart + k / 3) % 1;
    if (!L.kor && k > 0) continue;
    const rx = x + DB.hx + 1 - Math.round(u * 5 + Math.sin((u + k) * 6) * 1.5), ry = y + DB.hy + 5 - Math.round(u * 14);
    g.globalAlpha = (u > 0.7 ? 0.5 : 0.9) * (natt ? 0.5 : 1);
    lagg(g, dbRok(Math.min(2, Math.floor(u * 3))), rx - 4, ry - 4);
  }
  g.globalAlpha = 1;
}
SPRITES.drakbergbana = {
  fot: DB.fot, hojd: DB.hojd,
  rita(g, x, y, t, L) {
    const o = dbInit();
    laggBas(g, dbBas(), x, y, DB.hojd);
    tag(g, x, y, o.b, banS(o, L), { ...bbTag('db', R.ora), akare: L.kor ? Math.min(6, L.akare || 0) : 0, snedK: L.trasig ? 1 : -1 });
    laggBas(g, dbFram(), x, y, DB.hojd);
    if (L.trasig) { punkt(g, x + DB.hx + 11, y + DB.hy + 6, R.gras[2], 4, 3); punkt(g, x + DB.hx + 11, y + DB.hy + 8, R.gras[4], 4, 1); }   // ögat hopknipet
    else if (Math.floor(t * 0.7) % 4 === 3 && (t * 0.7) % 1 < 0.12) punkt(g, x + DB.hx + 11, y + DB.hy + 6, R.gras[2], 4, 3);            // blink
    dbRokRita(g, x, y, t, L, false);
    if (L.niva >= 5) { vimpel(g, x + 26, y + 22, t, R.gul); vimpel(g, x + 49, y + 22, t + 0.2, R.gul); }
  },
  lampor(g, x, y, t, L) {
    sken(g, 'drakbergbana', x, y, t, L);
    const o = dbInit();
    tanda(g, x, y, o.lampor, t, { fart: 5, farger: [0xffd860, 0xff9a50, 0xb8ff70] });
    tanda(g, x, y, o.taklampor, t, { fart: 4 });
    if (!L.trasig) {
      // ögat glöder, och det glimmar i näsborren och gapet
      const ex = x + DB.hx + 11, ey = y + DB.hy + 6, p = 0.75 + 0.25 * Math.sin(t * 5);
      g.globalAlpha = 0.4 * p; punkt(g, ex - 1, ey - 1, 0xffb030, 6, 6); g.globalAlpha = 1;
      punkt(g, ex, ey, 0xfff0a0, 4, 4); punkt(g, ex + 1, ey, 0xa03010, 1, 4); punkt(g, ex + 3, ey, 0xffffff);
      punkt(g, x + DB.hx + 2, y + DB.hy + 8, 0xff8030, 2, 1);
      g.globalAlpha = 0.5 * p; punkt(g, x + DB.hx + 4, y + DB.hy + 16, 0xff7030, 10, 4); g.globalAlpha = 1;
      for (const tx of [3, 7, 11, 15]) punkt(g, x + DB.hx + tx, y + DB.hy + 14, 0xfff8ec, 1, 2);
      for (const tx of [5, 9, 13]) punkt(g, x + DB.hx + tx, y + DB.hy + 20, 0xfff8ec, 1, 2);
      dbRokRita(g, x, y, t, L, true);
    }
    const p2 = vid(o.b, banS(o, L));
    if (!(p2.z > 47 && p2.x > 62)) punkt(g, x + p2.sx + (p2.dx < 0 ? -4 : 4), y + p2.sy - 3, R.lampaPa[0]);
  },
  ljus(t, L) {
    const o = dbInit(), p = vid(o.b, banS(o, L));
    const ut = [[38, 50, 24, 0xffd890, 0.8], [30, 0, 24, 0xb8f070, 0.45], [64, 6, 18, 0xffc060, 0.45], [p.sx, p.sy, 10, 0xfff0b0, 0.5], [92, 36, 10, 0xb8f070, 0.3], [5, 36, 10, 0xb8f070, 0.3]];
    if (!L.trasig) ut.push([DB.hx + 8, DB.hy + 16, 15, 0xff7830, 0.65 + 0.2 * Math.sin(t * 5)], [DB.hx + 13, DB.hy + 7, 9, 0xffc040, 0.6]);
    return ut;
  },
  ikon() {
    return ikonAv('drakbergbana', (P) => {
      const G = R.gras;
      P.rect(15, 1, 2, 2, R.vitt[0]); P.rect(17, 0, 2, 2, R.vitt[0]); P.rect(19, 4, 3, 5, R.ora[1]);
      P.ellips(14, 7, 6, 5, G[2]); P.rect(2, 6, 12, 6, G[2]); P.rect(2, 6, 9, 1, G[0]); P.rect(9, 3, 7, 1, G[0]); P.rect(3, 7, 12, 1, G[1]); P.rect(2, 11, 12, 1, G[3]);
      P.px(3, 7, G[4]); P.rect(9, 5, 3, 3, R.gul[0]); P.px(10, 5, R.mork[3]); P.px(10, 6, R.mork[3]); P.px(10, 7, R.mork[3]); P.linje(8, 3, 12, 4, G[4]);
      P.rect(3, 12, 12, 5, DB_GAP); P.rect(3, 12, 1, 2, R.vitt[0]); P.rect(6, 12, 1, 2, R.vitt[0]); P.rect(9, 12, 1, 2, R.vitt[0]); P.rect(12, 12, 1, 2, R.vitt[0]);
      P.rect(15, 10, 6, 10, G[2]); P.rect(20, 10, 1, 10, G[3]);
      P.rect(3, 17, 13, 3, G[2]); P.rect(3, 17, 13, 1, G[1]); P.rect(4, 19, 12, 1, R.sand[1]); P.rect(5, 15, 1, 2, R.vitt[0]); P.rect(9, 15, 1, 2, R.vitt[0]);
      P.rect(1, 21, 22, 1, R.gul[1]); P.rect(1, 22, 22, 1, R.gul[3]);
    });
  },
};

export { SPRITES };
