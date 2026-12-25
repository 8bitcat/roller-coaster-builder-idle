// Åkattraktioner D (Drömgården-stilen, se GRAFIK.md): gokart, bläckfisk, flygande matta, raketer, vattenrutschbana,
// forsränning och vilda musen. Det som står still ritas en gång (bas). Fordonen (kartar, raketer, möss, båtar) är små
// former i tre led som ritas i 16 riktningar och sparas (form). Vinklar följer alltid t, som motorn fryser när åket står
// still. L.fas styr bara mjuk höjd och utslag (0 i början och slutet) och varven som börjar och slutar vid stationen.
import { R, HUD, bildAv, lagg, punkt, A } from './hjalp.js';

const TAU = Math.PI * 2;
const SKUGGA = 0x1e1a14;
const klamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mod = (a, n) => ((a % n) + n) % n;
const ton = (r, i) => r[klamp(i, 0, r.length - 1)];
const FARG = [0xff8ac8, 0xffe070, 0x7ae8ff, 0xb4ff8c];
const HAR = [R.tra, R.gul, R.mork, R.ora, R.jord, R.tak];
const TROJA = [R.rod, R.bla, R.gul, R.mynta, R.lila, R.ora, R.rosa, R.turkos];
const SPRITES = {};

// ---------- gemensamma hjälpare ----------
const KANT = 4;
function flytt(P, ox, oy) {
  return {
    px: (x, y, c, a) => P.px(Math.round(x) + ox, Math.round(y) + oy, c, a),
    rect: (x, y, w, h, c, a) => P.rect(x + ox, y + oy, w, h, c, a),
    linje: (a, b, c, d, e) => P.linje(a + ox, b + oy, c + ox, d + oy, e),
    ellips: (cx, cy, rx, ry, c, a) => P.ellips(cx + ox, cy + oy, rx, ry, c, a),
    skugga: (cx, cy, rx, ry, a) => P.skugga(cx + ox, cy + oy, rx, ry, a),
    get: (x, y) => P.get(x + ox, y + oy),
  };
}
function bas(nyckel, fot, hojd, f) {
  return bildAv('akD:' + nyckel, fot[0] * 16 + KANT * 2, hojd + fot[1] * 16 + 3, (P) => f(flytt(P, KANT, hojd)));
}
const laggBas = (g, c, x, y, hojd) => lagg(g, c, x - KANT, y - hojd);
const B = (k, w, h, f, o) => bildAv('akD:' + k, w, h, f, o);
// «på sned»: bilden sjunker en punkt i taget åt höger (trasigt)
function sned(g, c, x, y, n = 3) {
  x = Math.round(x); y = Math.round(y);
  for (let k = 0; k < n; k++) {
    const a = Math.floor(k * c.width / n), b = Math.floor((k + 1) * c.width / n);
    g.drawImage(c, a, 0, b - a, c.height, x + a, y + k, b - a, c.height);
  }
}
const niva = (L) => L.niva || 1;
const arGuld = (L) => niva(L) >= 10;
// mjuk styrka 0–1 under turen: 0 när den börjar och slutar
function mjuk(L, del = 0.16) {
  if (!L.kor || L.trasig) return 0;
  const f = L.fas == null ? 0.5 : L.fas, u = klamp(Math.min(f, 1 - f) / del, 0, 1);
  return u * u * (3 - 2 * u);
}
function slackta(Q, lista) { for (const [x, y] of lista) Q.px(x, y, R.lampaAv[0]); }
function tanda(g, x, y, lista, t, o = {}) {
  const st = Math.floor(t * (o.fart || 4)), farger = o.farger;
  for (let i = 0; i < lista.length; i++) {
    const lx = Math.round(x + lista[i][0]), ly = Math.round(y + lista[i][1]);
    const pa = (i + st) % 3 !== 0, f = farger ? farger[i % farger.length] : 0xffd860;
    if (pa) {
      g.globalAlpha = 0.5; punkt(g, lx - 1, ly, f, 3, 1); punkt(g, lx, ly - 1, f, 1, 3); g.globalAlpha = 1;
      punkt(g, lx, ly, farger ? A().mix(f, 0xffffff, 0.55) : R.lampaPa[0]);
    } else punkt(g, lx, ly, farger ? A().mul(f, 0.7) : 0xd8a030);
  }
}
function buske(Q, cx, cy, blom) {
  Q.skugga(cx, cy + 3, 5, 1, 0.22);
  Q.ellips(cx, cy, 4, 3, R.gras[4]); Q.ellips(cx - 1, cy - 1, 3, 2, R.gras[3]); Q.px(cx - 2, cy - 2, R.gras[2]); Q.px(cx - 1, cy - 2, R.gras[2]); Q.px(cx + 1, cy - 1, R.gras[2]);
  if (blom) { Q.px(cx - 2, cy, blom); Q.px(cx + 2, cy - 1, blom); Q.px(cx, cy + 1, blom); }
}
function vimpel(g, x, y, t, f) {
  const v = Math.floor(t * 6) % 2;
  punkt(g, x, y, R.tra[3], 1, 6); punkt(g, x + 1, y + v, f[1], 2, 2); punkt(g, x + 3, y + 1 - v, f[2], 2, 1); punkt(g, x + 1, y + v, f[0], 1, 1);
}
const lucka = () => B('lucka', 12, 9, (P) => {
  P.rect(1, 1, 6, 6, R.mork[2]); P.rect(2, 2, 2, 2, R.metall[2]); P.px(4, 4, R.gul[2]); P.px(3, 5, R.rod[2]); P.px(5, 2, R.bla[1]);
  P.rect(7, 2, 3, 6, R.metall[1]); P.rect(7, 2, 1, 6, R.metall[0]); P.rect(9, 3, 1, 5, R.metall[2]);
});
// skenet från de egna lamporna: motivet en gång till, svagt, ovanpå mörkret
const skendukar = new Map();
function sken(g, id, x, y, t, L, styrka = 1) {
  const s = SPRITES[id], w = s.fot[0] * 16 + 16, h = s.hojd + s.fot[1] * 16 + 12;
  let c = skendukar.get(id);
  if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; skendukar.set(id, c); }
  const k = c.getContext('2d');
  k.imageSmoothingEnabled = false; k.globalAlpha = 1; k.clearRect(0, 0, w, h);
  s.rita(k, 8, s.hojd + 8, t, L);
  g.globalAlpha = 0.34 * styrka * (L.trasig ? 0.4 : 1) * Math.min(1, (L.natt == null ? 1 : L.natt) * 1.5);
  g.drawImage(c, Math.round(x) - 8, Math.round(y) - s.hojd - 8); g.globalAlpha = 1;
}
// ett klot (eller en oval) med ljus uppe till vänster
function klot(Q, cx, cy, rx, ry, r) {
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    if ((x * x) / (rx * rx + 0.5) + (y * y) / (ry * ry + 0.5) > 1) continue;
    const l = -0.6 * x / rx - 0.75 * y / ry;
    Q.px(cx + x, cy + y, ton(r, l > 0.5 ? 0 : l > -0.22 ? 1 : l > -0.72 ? 2 : 3));
  }
}
// en rund, låg platta med kant: ovansida r, sida s
function platta(Q, cx, cy, rx, ry, h, r, s) {
  for (let k = h; k > 0; k--) for (let x = -rx; x <= rx; x++) {
    const yy = Math.round(Math.sqrt(Math.max(0, 1 - (x * x) / (rx * rx + 0.5))) * ry);
    Q.px(cx + x, cy + yy + k, ton(s, (x < -rx * 0.5 ? 0 : x < rx * 0.45 ? 1 : 2) + (k === h ? 1 : 0)));
  }
  Q.ellips(cx, cy, rx, ry, r[0]); Q.ellips(cx, cy, rx - 1, ry - 1, r[1]);
}
const ringLampor = (cx, cy, rx, ry, n, brett = 1.35) => Array.from({ length: n }, (_, i) => { const a = (i / (n - 1) - 0.5) * 2 * brett; return [Math.round(cx + Math.sin(a) * rx), Math.round(cy + Math.cos(a) * ry)]; });

// ---------- former i tre led ----------
// delar: ['b', u0, v0, h0, u1, v1, h1, ramp] (låda) eller ['e', u, v, h, ru, rv, rh, ramp] (klot). u = framåt, v = åt höger, h = upp.
// yaw = riktning på duken (0 = höger, 90° = neråt), pitch = nosen upp. Bildens mitt är formens (0, 0, 0).
const DJUP = 0.8;
function form(nyckel, delar, yaw, pitch = 0, N = 27) {
  const yi = mod(Math.round(yaw / TAU * 16), 16), pi = Math.round(pitch / (Math.PI / 12));
  return B(`form:${nyckel}:${yi}:${pi}`, N, N, (P) => {
    const ya = yi / 16 * TAU, pa = pi * Math.PI / 12, cy = Math.cos(ya), sy = Math.sin(ya), cp = Math.cos(pa), sp = Math.sin(pa);
    const zb = new Float32Array(N * N).fill(-1e9), m = (N - 1) / 2;
    const satt = (u, v, h, nu, nv, nh, ramp) => {
      const pu = u * cp - h * sp, ph = u * sp + h * cp, x = pu * cy - v * sy, y = pu * sy + v * cy;
      const X = Math.round(m + x), Y = Math.round(m + y * DJUP - ph), d = y + ph * 0.7;
      if (X < 1 || Y < 1 || X >= N - 1 || Y >= N - 1 || d <= zb[Y * N + X]) return;
      zb[Y * N + X] = d;
      const mu = nu * cp - nh * sp, mh = nu * sp + nh * cp, nx = mu * cy - nv * sy, ny = mu * sy + nv * cy;
      const l = -0.5 * nx + 0.25 * ny + 0.8 * mh;
      P.px(X, Y, ton(ramp, l > 0.84 ? 0 : l > 0.3 ? 1 : l > -0.4 ? 2 : 3));
    };
    for (const [typ, a, b, c, d, e, f, ramp] of delar) {
      if (typ === 'b') {
        const q = 0.4, nu = Math.max(1, Math.ceil((d - a) / q)), nv = Math.max(1, Math.ceil((e - b) / q)), nh = Math.max(1, Math.ceil((f - c) / q));
        for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) satt(a + (d - a) * i / nu, b + (e - b) * j / nv, f, 0, 0, 1, ramp);
        for (let k = 0; k <= nh; k++) {
          const h = c + (f - c) * k / nh - 0.05;
          for (let i = 0; i <= nu; i++) { const u = a + (d - a) * i / nu; satt(u, b, h, 0, -1, 0, ramp); satt(u, e, h, 0, 1, 0, ramp); }
          for (let j = 0; j <= nv; j++) { const v = b + (e - b) * j / nv; satt(a, v, h, -1, 0, 0, ramp); satt(d, v, h, 1, 0, 0, ramp); }
        }
      } else {
        const n = Math.ceil(Math.max(d, e, f) * 5) + 6;
        for (let i = 0; i <= n; i++) for (let j = 0; j < n * 2; j++) {
          const th = i / n * Math.PI, ph = j / n * Math.PI, nu = Math.cos(th), nv = Math.sin(th) * Math.cos(ph), nh = Math.sin(th) * Math.sin(ph);
          satt(a + nu * d, b + nv * e, c + nh * f, nu, nv, nh, ramp);
        }
      }
    }
  });
}
const laggForm = (g, c, x, y) => lagg(g, c, Math.round(x) - (c.width >> 1), Math.round(y) - (c.height >> 1));
// ett huvud i en form: ansikte och hår
const formHuvud = (u, v, h, i, r = 1.6) => [['e', u, v, h, r, r, r, HUD[(i * 3 + 1) % 5]], ['e', u - 0.8, v, h + 1, r * 0.8, r * 0.9, r * 0.6, HAR[(i * 5 + 2) % 6].slice(1)]];

// ---------- banor ----------
// pts = [[X, Z, H], …]: X åt höger, Z djup, H höjd. På duken: sx = X, sy = Z − H. o.rak = kantig, o.oppen = inte sluten
function bana(pts, o = {}) {
  const n = pts.length, raa = [], pt = (i) => (o.oppen ? pts[klamp(i, 0, n - 1)] : pts[mod(i, n)]);
  const cr = (a, b, c, d, u) => (o.rak ? b + (c - b) * u : 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u));
  for (let i = 0; i < (o.oppen ? n - 1 : n); i++) for (let k = 0; k < 40; k++) raa.push([0, 1, 2].map((j) => cr(pt(i - 1)[j], pt(i)[j], pt(i + 1)[j], pt(i + 2)[j], k / 40)));
  raa.push(o.oppen ? pts[n - 1] : raa[0]);
  const ds = 0.5, X = [], Z = [], H = [];
  let rest = 0;
  for (let i = 0; i + 1 < raa.length; i++) {
    const a = raa[i], b = raa[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    let d = rest;
    while (d < len) { const u = d / len; X.push(a[0] + (b[0] - a[0]) * u); Z.push(a[1] + (b[1] - a[1]) * u); H.push(a[2] + (b[2] - a[2]) * u); d += ds; }
    rest = d - len;
  }
  const N = X.length;
  return { n: N, ds, L: N * ds, X, Z, H, oppen: !!o.oppen, sx: (i) => Math.round(X[i]), sy: (i) => Math.round(Z[i] - H[i]) };
}
function vid(b, s) {
  const j = Math.round(s / b.ds), om = (k) => (b.oppen ? klamp(k, 0, b.n - 1) : mod(k, b.n)), i = om(j), a = om(i - 4), c = om(i + 4);
  const dx = b.X[c] - b.X[a], dz = b.Z[c] - b.Z[a], dh = b.H[c] - b.H[a];
  return { i, sx: b.X[i], sy: b.Z[i] - b.H[i], z: b.Z[i], h: b.H[i], yaw: Math.atan2(dz, dx), pitch: Math.atan2(dh, Math.hypot(dx, dz) + 0.001), dx, dz };
}
// fas 0–1 → sträcka, med farten fart(i) och mjuk start och inbromsning
function tidkarta(b, fart) {
  const T = new Float32Array(b.n + 1);
  let acc = 0;
  for (let i = 0; i < b.n; i++) { const d = Math.min(i, b.n - i) * b.ds; acc += b.ds / (Math.max(0.15, fart(i)) * Math.min(1, 0.22 + d / 14)); T[i + 1] = acc; }
  return (f) => {
    if (f <= 0) return 0;
    if (f >= 1) return b.L;
    const m = f * acc;
    let lo = 0, hi = b.n;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (T[mid] <= m) lo = mid; else hi = mid; }
    return (lo + (m - T[lo]) / (T[lo + 1] - T[lo] || 1)) * b.ds;
  };
}
// n vagnar som står i kö vid stationen, åker iväg en i taget och kommer tillbaka till sin plats
function vagnar(sAv, L, n, avst, del = 0.1) {
  const f = L.kor && !L.trasig ? L.fas || 0 : 0;
  return Array.from({ length: n }, (_, k) => sAv(klamp(f * (1 + (n - 1) * del) - k * del, 0, 1)) - k * avst);
}
// allt inom r punkter från banan på duken: f(x, y, avstånd, i, ljus) där ljus > 0 = sidan uppåt vänster
function stig(b, r, f) {
  const M = new Map(), rr = Math.ceil(r);
  for (let i = 0; i < b.n; i++) {
    const cx = b.X[i], cy = b.Z[i] - b.H[i], ix = Math.round(cx), iy = Math.round(cy);
    for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) {
      const d = Math.hypot(ix + x - cx, iy + y - cy); if (d > r) continue;
      const k = (iy + y + 200) * 512 + ix + x + 100, v = M.get(k);
      if (!v || v[0] > d) M.set(k, [d, i, -(ix + x - cx) - (iy + y - cy)]);
    }
  }
  for (const [k, [d, i, l]] of M) f((k % 512) - 100, Math.floor(k / 512) - 200, d, i, l);
}
const plask = (n) => B('plask' + n, 19, 13, (P) => {
  const v = R.vitt[0], l = R.vatten[0], m = R.vatten[1];
  if (n === 0) { P.rect(6, 9, 7, 2, v); P.px(5, 8, l); P.px(13, 8, l); P.px(9, 7, v); }
  else if (n === 1) { P.rect(4, 8, 11, 3, v); P.rect(5, 5, 2, 3, v); P.rect(12, 5, 2, 3, v); P.px(3, 5, l); P.px(15, 5, l); P.rect(9, 3, 1, 3, v); P.px(7, 3, l); P.px(12, 3, l); P.rect(6, 10, 7, 1, l); }
  else if (n === 2) { P.rect(3, 9, 13, 2, v); P.rect(3, 5, 2, 3, v); P.rect(14, 5, 2, 3, v); P.rect(8, 2, 3, 3, v); P.px(1, 3, l); P.px(17, 3, l); P.px(6, 1, l); P.px(12, 1, l); P.px(1, 7, m); P.px(17, 7, m); P.rect(5, 10, 9, 1, l); }
  else { P.rect(2, 10, 15, 1, l); P.px(3, 7, l); P.px(15, 7, l); P.px(1, 5, m); P.px(17, 5, m); P.px(7, 3, l); P.px(11, 3, l); P.rect(6, 9, 2, 1, v); P.rect(11, 9, 2, 1, v); }
}, { kontur: false });

// =====================================================================================================================
// GOKART 5 × 4, h10
// =====================================================================================================================
const GK = { fot: [5, 4], hojd: 10 };
GK.farg = [R.rod, R.bla, R.gul, R.mynta];
GK.lampor = [[25, 28], [29, 28], [33, 28], [37, 28], [41, 28], [45, 28], [49, 28], [53, 28]];
function gkInit() {
  if (GK.b) return GK;
  GK.b = bana([[44, 53, 0], [30, 53.5, 0], [16, 52, 0], [8, 43, 0], [7.5, 29, 0], [9, 15, 0], [20, 9, 0], [30, 14, 0], [40, 18, 0], [50, 14, 0], [60, 9, 0], [71, 15, 0], [72.5, 29, 0], [72, 43, 0], [64, 52, 0]]);
  return GK;
}
const ASF = [0x8c8480, 0x746c6a, 0x625a5a, 0x504848];
function dack(Q, x, y, f) {          // en däckstapel, 5 × 7
  Q.skugga(x + 2, y + 7, 4, 1, 0.24);
  for (let k = 0; k < 3; k++) { const c = k === 1 ? f : R.mork, yy = y + 1 + k * 2; Q.rect(x, yy, 5, 2, c[1]); Q.px(x, yy, c[0]); Q.rect(x, yy + 1, 5, 1, c[2]); }
  Q.rect(x + 1, y, 3, 1, R.mork[0]); Q.px(x + 2, y, R.mork[3]);
}
function gkBas(guld) {
  const { b } = gkInit();
  return bas('gk:bas' + (guld ? ':g' : ''), GK.fot, GK.hojd, (Q) => {
    const kant = guld ? [R.gul, R.vitt] : [R.rod, R.vitt];
    // banan: kantsten, asfalt, bromsspår och mittlinje
    stig(b, 7.4, (x, y, d, i, l) => {
      if (d > 5.4) { const f = kant[Math.floor(i / 8) % 2]; Q.px(x, y, l > 0 ? f[0] : l < -5 ? f[2] : f[1]); }
      else Q.px(x, y, d > 4.4 ? (l > 0 ? ASF[3] : ASF[2]) : ASF[1]);
    });
    for (let i = 0; i < b.n; i++) {
      const v = vid(b, i * b.ds), q = Math.hypot(v.dx, v.dz) || 1, nx = -v.dz / q, ny = v.dx / q;
      if (i % 16 < 6) Q.px(v.sx, v.sy, R.vitt[2]);
      if (i % 60 > 20) { Q.px(v.sx + nx * 2.6, v.sy + ny * 2.6, ASF[2]); if (i % 60 > 34) Q.px(v.sx - nx * 2.4, v.sy - ny * 2.4, ASF[2]); }
    }
    // startlinjen
    for (let yy = 48; yy < 59; yy++) for (let xx = 0; xx < 4; xx++) Q.px(50 + xx, yy, (yy + xx) & 1 ? R.vitt[0] : R.mork[3]);
    // depån: garage med tre portar under en randig markis
    Q.skugga(40, 45, 18, 2, 0.26);
    Q.rect(24, 21, 32, 8, R.skiffer[1]); Q.rect(24, 21, 32, 1, R.skiffer[0]);
    for (let xx = 27; xx < 56; xx += 5) Q.rect(xx, 22, 1, 7, R.skiffer[2]);
    Q.rect(55, 22, 1, 7, R.skiffer[3]);
    Q.rect(25, 32, 30, 12, R.vitt[1]); Q.rect(25, 32, 1, 12, R.vitt[0]); Q.rect(54, 32, 1, 12, R.vitt[2]); Q.rect(25, 43, 30, 1, R.sten[1]);
    for (const [px, f] of [[27, R.rod], [36, R.bla], [45, R.gul]]) {
      Q.rect(px, 34, 8, 10, R.mork[2]); Q.rect(px, 34, 8, 1, R.mork[3]); Q.rect(px, 34, 1, 10, R.mork[3]);
      Q.rect(px + 1, 35, 7, 2, f[1]); Q.rect(px + 1, 35, 7, 1, f[0]); Q.rect(px + 1, 42, 7, 1, R.mork[1]);
    }
    Q.rect(29, 39, 5, 2, R.rod[2]); Q.px(29, 41, R.mork[3]); Q.px(33, 41, R.mork[3]); Q.rect(30, 38, 2, 1, R.rod[1]);          // en kart på lagning
    Q.rect(38, 37, 5, 1, R.metall[2]); Q.px(39, 38, R.metall[1]); Q.px(41, 38, R.metall[1]); Q.rect(39, 40, 3, 3, R.mork[0]); Q.px(40, 41, R.metall[1]);   // verktyg och däck
    Q.rect(47, 39, 3, 4, R.rod[1]); Q.rect(47, 39, 3, 1, R.rod[0]); Q.px(51, 42, R.metall[1]);                                 // bensindunk
    for (let i = 0; i < 34; i++) { const f = Math.floor(i / 4) % 2 ? R.vitt : guld ? R.gul : R.rod, m = i % 4; Q.rect(23 + i, 28, 1, 4, f[1]); Q.px(23 + i, 28, f[0]); if (m === 1 || m === 2) Q.px(23 + i, 32, f[2]); else Q.px(23 + i, 31, f[2]); }
    if (guld) Q.rect(23, 28, 34, 1, R.gul[0]);
    // en stor hjälm som skylt på taket
    klot(Q, 40, 20, 5, 5, guld ? R.gul : R.rod); Q.rect(40, 19, 6, 3, R.mork[2]); Q.rect(41, 19, 3, 1, R.vatten[0]); Q.rect(35, 24, 10, 2, R.vitt[0]); Q.rect(35, 25, 10, 1, R.vitt[2]); Q.rect(38, 15, 2, 4, R.vitt[0]);
    // buskar och däck
    buske(Q, 19, 23, R.gul[0]); buske(Q, 61, 23, R.rosa[1]); buske(Q, 20, 40); buske(Q, 60, 40, R.vitt[0]);
    dack(Q, 38, 1, R.rod); dack(Q, 33, -1, R.vitt); dack(Q, 43, -1, R.vitt);
    dack(Q, 17, 29, R.gul); dack(Q, 58, 29, R.gul);
    // strålkastarmaster
    for (const mx of [3, 75]) {
      Q.rect(mx, -5, 2, 13, R.metall[1]); Q.rect(mx + 1, -5, 1, 13, R.metall[3]); Q.rect(mx - 2, -9, 6, 4, R.mork[1]); Q.rect(mx - 2, -9, 6, 1, R.mork[0]);
      Q.rect(mx - 1, -8, 2, 2, R.lampaAv[0]); Q.rect(mx + 2, -8, 1, 2, R.lampaAv[0]);
    }
    slackta(Q, GK.lampor);
  });
}
const gkKart = (i, forare, yaw) => {
  const f = GK.farg[i], hj = R.mork.slice(1), d = [
    ['b', -3.6, -1.8, 0.8, 3, 1.8, 1.8, f], ['b', 3, -1.4, 0.8, 5, 1.4, 1.6, [f[0], f[0], f[1]]], ['b', -1.4, -2.6, 0.6, 1.4, 2.6, 1.6, f],
    ['b', -4.4, -3.4, 0, -2.4, -2, 1.8, hj], ['b', -4.4, 2, 0, -2.4, 3.4, 1.8, hj], ['b', 2, -3.2, 0, 3.8, -2, 1.6, hj], ['b', 2, 2, 0, 3.8, 3.2, 1.6, hj],
    ['b', -3.4, -1.2, 1.6, -2.6, 1.2, 3, R.mork],
  ];
  if (forare) d.push(['e', -1, 0, 2.4, 1.1, 1.5, 1.2, TROJA[(i * 3 + 2) % 8]], ['e', -0.9, 0, 4.4, 1.8, 1.8, 1.7, GK.farg[(i + 1) % 4]], ['e', 0.3, 0, 4.2, 1, 1.4, 0.6, [R.mork[2]]]);
  return form(`kart${i}${forare ? 'f' : ''}`, d, yaw);
};
function gkLagen(L) {
  const { b } = gkInit(), f = L.kor && !L.trasig ? L.fas || 0 : 0, e = f - Math.sin(f * TAU) / TAU * 0.85, sprid = Math.sin(Math.PI * f) ** 2;
  return [0, 1, 2, 3].map((k) => {
    const s = 3 - k * 11 + e * b.L * 3 - sprid * (k * 24 - Math.sin(f * 19 + k * 2) * 7);
    const v = vid(b, s), q = Math.hypot(v.dx, v.dz) || 1, sida = (k & 1 ? 2.2 : -2.2);
    return { k, x: v.sx - v.dz / q * sida, y: v.sy + v.dx / q * sida, yaw: v.yaw };
  });
}
function rutigFlagga(g, x, y, t, w = 8) {
  const v = Math.floor(t * 7) % 4;
  lagg(g, B(`rutflagga:${v}:${w}`, w + 4, 15, (P) => {
    P.rect(1, 1, 1, 13, R.tra[2]); P.px(1, 1, R.gul[1]);
    for (let i = 0; i < w; i++) { const d = Math.round(Math.sin(i * 0.9 - v * Math.PI / 2) * 0.8); for (let j = 0; j < 6; j++) P.px(2 + i, 3 + j + d, ((i >> 1) + (j >> 1)) & 1 ? R.mork[2] : R.vitt[i > w - 3 ? 1 : 0]); }
  }), x - 1, y - 1);
}
SPRITES.gokart = {
  fot: GK.fot, hojd: GK.hojd,
  rita(g, x, y, t, L) {
    laggBas(g, gkBas(arGuld(L)), x, y, GK.hojd);
    rutigFlagga(g, x + 51, y + 9, t);
    if (niva(L) >= 5) rutigFlagga(g, x + 27, y + 9, t + 0.3, 6);
    const ak = L.akare || 0;
    for (const p of gkLagen(L).sort((a, c) => a.y - c.y)) {
      const trasig = L.trasig && p.k === 1, px = Math.round(x + p.x) + (trasig ? 2 : 0), py = Math.round(y + p.y);
      g.globalAlpha = 0.28; punkt(g, px - 4, py + 1, SKUGGA, 10, 3); g.globalAlpha = 1;
      laggForm(g, gkKart(p.k, !L.trasig && ak > p.k, p.yaw + (trasig ? 0.8 : 0)), px, py + 2);
      if (mjuk(L) > 0.4 && (Math.floor(t * 12) + p.k) % 3 === 0) { g.globalAlpha = 0.6; punkt(g, px - Math.cos(p.yaw) * 8, py - Math.sin(p.yaw) * 6, R.sten[0], 2, 1); g.globalAlpha = 1; }
    }
    if (L.trasig) { lagg(g, lucka(), x + 35, y + 36); lagg(g, B('hjulet', 7, 7, (P) => { P.ellips(3, 3, 2, 2, R.mork[1]); P.px(3, 3, R.metall[1]); }), x + 24, y + 45); }
    const df = B('gk:dackfram', 13, 11, (P) => { const Q = flytt(P, 1, 1); dack(Q, 0, 0, R.rod); dack(Q, 5, 0, R.vitt); });
    lagg(g, df, x - 3, y + 53); lagg(g, df, x + 71, y + 53);
  },
  lampor(g, x, y, t, L) {
    sken(g, 'gokart', x, y, t, L);
    for (const mx of [3, 75]) { punkt(g, x + mx - 1, y - 8, 0xfffff0, 2, 2); punkt(g, x + mx + 2, y - 8, 0xfffff0, 1, 2); }
    if (L.trasig) return;
    tanda(g, x, y, GK.lampor, t, { fart: 5 });
    if (niva(L) >= 5) { const { b } = gkInit(), l = []; for (let i = 0; i < b.n; i += 34) l.push([b.sx(i), b.sy(i)]); tanda(g, x, y, l, t, { fart: 6, farger: [0xff6a5a, 0xffe070] }); }
    for (const p of gkLagen(L)) { const c = Math.cos(p.yaw), s = Math.sin(p.yaw) * 0.8; punkt(g, x + p.x + c * 6, y + p.y + s * 6 + 1, 0xffffd0, 2, 1); punkt(g, x + p.x - c * 5, y + p.y - s * 5 + 1, 0xff5040, 1, 1); }
  },
  ljus(t, L) { const s = L.trasig ? 0.4 : 0.85; return [[12, 18, 24, 0xfff0c0, s], [68, 18, 24, 0xfff0c0, s], [40, 40, 26, 0xffd890, s], [22, 54, 18, 0xffc878, s * 0.6], [58, 54, 18, 0xffc878, s * 0.6]]; },
  ikon() {
    return B('gk:ikon', 24, 24, (P) => {
      P.rect(2, 14, 19, 4, R.rod[1]); P.rect(2, 14, 19, 1, R.rod[0]); P.rect(3, 17, 18, 1, R.rod[3]); P.rect(18, 13, 4, 3, R.rod[1]); P.rect(20, 16, 3, 2, R.vitt[0]); P.rect(9, 15, 5, 2, R.vitt[0]);
      P.rect(2, 9, 2, 5, R.mork[1]); P.rect(5, 10, 6, 4, R.bla[1]); P.rect(5, 10, 2, 4, R.bla[0]); P.rect(11, 12, 3, 1, HUD[0][1]); P.linje(14, 13, 15, 10, R.mork[1]);
      P.ellips(8, 6, 3, 3, R.gul[1]); P.rect(6, 4, 2, 2, R.gul[0]); P.rect(9, 6, 3, 2, R.mork[2]); P.px(9, 6, R.vatten[0]);
      for (const x of [5, 18]) { P.ellips(x, 18, 3, 3, R.mork[2]); P.ellips(x, 18, 1, 1, R.metall[1]); P.px(x - 1, 16, R.mork[0]); }
      P.rect(16, 1, 1, 8, R.tra[2]); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) P.px(17 + i, 1 + j, ((i >> 1) + (j >> 1)) & 1 ? R.mork[2] : R.vitt[0]);
    });
  },
};

// =====================================================================================================================
// BLÄCKFISKEN 3 × 3, h34
// =====================================================================================================================
const BF = { fot: [3, 3], hojd: 34, n: 8 };
BF.korg = [R.rod, R.gul, R.bla, R.ora, R.mynta, R.rosa, R.turkos, R.vitt];
BF.kant = ringLampor(24, 38, 23, 8, 11);
const BL = [0xf0c8ff, 0xb884dc, 0x8854b4, 0x5e3888];
function bfBas(guld) {
  return bas('bf:bas' + (guld ? ':g' : ''), BF.fot, BF.hojd, (Q) => {
    Q.skugga(24, 42, 26, 5, 0.26);
    platta(Q, 24, 34, 23, 9, 4, guld ? R.gul : R.turkos, guld ? R.gul.slice(1) : R.bla.slice(1));
    // sand, snäckor och en sjöstjärna på plattan
    Q.ellips(24, 34, 18, 6, R.sand[1]); Q.ellips(23, 33, 16, 5, R.sand[0]);
    for (const [xx, yy] of [[10, 35], [15, 38], [33, 38], [37, 33], [28, 39]]) { Q.px(xx, yy, R.sand[2]); Q.px(xx + 1, yy, R.sand[2]); }
    Q.rect(11, 32, 2, 1, R.rosa[1]); Q.px(12, 31, R.rosa[0]); Q.rect(35, 36, 2, 1, R.ora[1]); Q.px(35, 35, R.ora[0]);
    slackta(Q, BF.kant);
    Q.rect(19, 44, 10, 2, R.tra[1]); Q.rect(19, 44, 10, 1, R.tra[0]); Q.rect(18, 46, 12, 1, R.tra[2]);
  });
}
function bfKropp(guld, lage) {        // lage: 0 öppna ögon, 1 blinkar, 2 trasig
  return B(`bf:kropp:${guld ? 1 : 0}:${lage}`, 40, 76, (P) => {
    const Q = flytt(P, -4, BF.hojd);
    // halsen
    for (let y = 4; y < 34; y++) { const hw = Math.round(6 + Math.max(0, y - 24) * 0.45); for (let x = -hw; x <= hw; x++) { const u = x / hw; Q.px(24 + x, y, ton(BL, u < -0.5 ? 1 : u < 0.45 ? 2 : 3)); } }
    for (const yy of [12, 19]) { Q.rect(18, yy, 13, 2, R.gul[1]); Q.rect(18, yy, 5, 1, R.gul[0]); Q.rect(18, yy + 1, 13, 1, R.gul[2]); }
    // huvudet: en stor kupa som blir smalare över ögonen
    for (let y = -27; y <= 6; y++) {
      const k = (y + 27) / 33;
      const hw = Math.round(k < 0.42 ? 14 * Math.sqrt(1 - ((0.42 - k) / 0.42) ** 2) : k < 0.66 ? 14 - (k - 0.42) * 12 : 11.1 + (k - 0.66) * 9);
      for (let x = -hw; x <= hw; x++) { const l = -0.62 * x / (hw + 0.5) - 0.8 * (k * 2 - 0.85); Q.px(24 + x, y, ton(BL, l > 0.62 ? 0 : l > -0.42 ? 1 : l > -1.05 ? 2 : 3)); }
    }
    // fläckar och glans
    for (const [xx, yy, r] of [[27, -21, 2], [33, -15, 1], [19, -19, 1]]) { Q.ellips(xx, yy, r, r, BL[0]); Q.px(xx + r, yy + r, BL[1]); }
    Q.rect(14, -20, 2, 4, 0xfff0ff); Q.px(16, -22, 0xfff0ff);
    // ansiktet
    const F = flytt(P, -4, BF.hojd - 3);
    for (const ex of [15, 27]) {
      if (lage === 1) { F.rect(ex, -6, 6, 1, BL[3]); F.px(ex - 1, -7, BL[3]); F.px(ex + 6, -7, BL[3]); continue; }
      F.ellips(ex + 3, -7, 3, 4, R.vitt[0]); F.rect(ex + 1, -3, 5, 1, R.vitt[2]);
      if (lage === 2) { F.linje(ex + 1, -9, ex + 5, -5, R.mork[2]); F.linje(ex + 5, -9, ex + 1, -5, R.mork[2]); continue; }
      F.rect(ex + 2, -9, 3, 5, R.mork[3]); F.rect(ex + 2, -9, 2, 2, 0xffffff); F.px(ex + 4, -5, BL[1]);
    }
    F.rect(12, -2, 3, 2, R.rosa[1]); F.rect(33, -2, 3, 2, R.rosa[1]);
    if (lage === 2) { F.rect(22, 1, 5, 1, BL[3]); F.px(21, 2, BL[3]); F.px(27, 2, BL[3]); }
    else { F.rect(21, 0, 7, 1, R.mork[2]); F.rect(22, 1, 5, 2, R.mork[2]); F.rect(23, 2, 3, 1, R.rod[0]); F.px(20, -1, BL[3]); F.px(28, -1, BL[3]); }
    // krona från nivå 10, annars en sjöstjärna
    if (guld) { Q.rect(18, -29, 13, 4, R.gul[1]); Q.rect(18, -26, 13, 1, R.gul[2]); for (const xx of [18, 24, 30]) { Q.rect(xx, -32, 1, 3, R.gul[1]); Q.px(xx, -33, R.gul[0]); } Q.rect(20, -30, 2, 1, R.gul[1]); Q.rect(27, -30, 2, 1, R.gul[1]); Q.px(24, -28, R.rod[1]); Q.px(20, -28, R.bla[1]); Q.px(28, -28, R.bla[1]); Q.rect(18, -29, 1, 3, R.gul[0]); }
    else { Q.rect(23, -31, 3, 6, R.ora[1]); Q.rect(20, -29, 9, 2, R.ora[1]); Q.rect(21, -26, 2, 2, R.ora[2]); Q.rect(26, -26, 2, 2, R.ora[2]); Q.px(24, -32, R.ora[0]); Q.rect(23, -30, 1, 3, R.ora[0]); Q.px(20, -29, R.ora[0]); Q.px(24, -28, R.gul[0]); }
  });
}
function bfArm(ex, ey, bak) {           // från roten (0, 0) i en båge till korgen (ex, ey)
  const W = Math.abs(ex) + 14, topp = 20, H = topp + Math.max(0, ey) + 8, ox = ex < 0 ? W - 7 : 7, oy = topp + Math.max(0, -ey);
  return { ox, oy, c: B(`bf:arm:${ex}:${ey}:${bak ? 1 : 0}`, W, H + Math.max(0, -ey), (P) => {
    const n = 40, kx = ex * 0.78, ky = Math.min(0, ey) - 8, r = bak ? [BL[1], BL[2], BL[3]] : [BL[0], BL[1], BL[2]];
    const pt = (u) => [ox + 2 * (1 - u) * u * kx + u * u * ex, oy + 2 * (1 - u) * u * ky + u * u * ey];
    for (let i = 0; i <= n; i++) { const [px, py] = pt(i / n), k = i < n * 0.45 ? 2 : 1; P.rect(Math.round(px) - 1, Math.round(py) - 1, 3, k + 2, r[2]); }
    for (let i = 0; i <= n; i++) { const [px, py] = pt(i / n); P.rect(Math.round(px) - 1, Math.round(py) - 1, 2, 2, r[1]); }
    for (let i = 0; i <= n; i++) { const [px, py] = pt(i / n); P.px(Math.round(px) - 1, Math.round(py) - 1, r[0]); if (i % 7 === 3) P.px(Math.round(px), Math.round(py) + (i < n * 0.45 ? 2 : 1), R.rosa[0]); }
  }) };
}
const bfKorg = (i, n) => B(`bf:korg:${i}:${n}`, 15, 15, (P) => {
  const r = BF.korg[i], k = i;
  P.rect(2, 7, 11, 4, r[1]); P.rect(3, 11, 9, 1, ton(r, 2)); P.rect(4, 12, 7, 1, ton(r, 3)); P.rect(2, 7, 2, 4, r[0]); P.rect(11, 8, 2, 3, ton(r, 2));
  P.rect(3, 6, 9, 1, R.mork[1]); P.rect(2, 7, 11, 1, r[0]); P.rect(5, 9, 5, 1, i === 7 ? R.rod[1] : R.vitt[0]);
  if (n) { P.rect(6, 5, 3, 2, TROJA[(k * 3 + 1) % 8][1]); P.rect(6, 2, 3, 3, HUD[(k * 3 + 1) % 5][1]); P.px(6, 3, HUD[(k * 3 + 1) % 5][0]); P.rect(6, 2, 3, 1, HAR[(k * 5 + 2) % 6][2]); }
});
function bfLagen(t, L) {
  const e = mjuk(L), a = t * 1.05;
  return Array.from({ length: BF.n }, (_, i) => {
    const v = a + i * TAU / BF.n, s = Math.sin(v), z = Math.cos(v);
    const h = L.trasig ? (i % 3 === 0 ? 0 : 3) : 3 + e * (11 + 8 * Math.sin(v * 2 + i * Math.PI));
    return { i, z, rx: Math.round(24 + s * 6), ry: Math.round(8 + z * 2), kx: Math.round(24 + s * 20), ky: Math.round(30 + z * 8 - h), mark: Math.round(34 + z * 8) };
  });
}
SPRITES.blackfisk = {
  fot: BF.fot, hojd: BF.hojd,
  rita(g, x, y, t, L) {
    laggBas(g, bfBas(arGuld(L)), x, y, BF.hojd);
    const arm = bfLagen(t, L).sort((p, q) => p.z - q.z), ak = L.akare || 0;
    for (const p of arm) { g.globalAlpha = 0.22; punkt(g, x + p.kx - 4, y + p.mark, SKUGGA, 9, 2); g.globalAlpha = 1; }
    const en = (p) => {
      const b = bfArm(p.kx - p.rx, p.ky - 3 - p.ry, p.z < -0.2);
      lagg(g, b.c, x + p.rx - b.ox, y + p.ry - b.oy);
      lagg(g, bfKorg(p.i, !L.trasig && p.i < ak ? 1 : 0), x + p.kx - 7, y + p.ky - 7);
    };
    arm.filter((p) => p.z < 0).forEach(en);
    const k = bfKropp(arGuld(L), L.trasig ? 2 : L.kor && t % 3.2 < 0.16 ? 1 : 0);
    if (L.trasig) sned(g, k, x + 4, y - BF.hojd, 4); else lagg(g, k, x + 4, y - BF.hojd);
    arm.filter((p) => p.z >= 0).forEach(en);
    if (niva(L) >= 5) { vimpel(g, x + 1, y + 26, t, R.gul); vimpel(g, x + 45, y + 26, t + 0.3, R.rosa); }
    if (L.trasig) lagg(g, lucka(), x + 18, y + 36);
  },
  lampor(g, x, y, t, L) {
    sken(g, 'blackfisk', x, y, t, L, 1.15);
    if (L.trasig) return;
    tanda(g, x, y, BF.kant, t, { fart: 5 });
    const s = Math.floor(t * 5);
    for (const p of bfLagen(t, L)) {
      if (p.z > -0.3) punkt(g, x + p.kx - 3, y + p.ky + 5, FARG[p.i % 4], 7, 1);
      if (niva(L) >= 5 && p.z > -0.2) { const mx = p.rx + (p.kx - p.rx) * 0.6, my = Math.min(p.ry, p.ky) - 1; punkt(g, x + mx, y + my, FARG[mod(p.i + s, 4)]); }
    }
    for (const [lx, ly] of [[27, -21], [33, -15], [19, -19]]) punkt(g, x + lx, y + ly, 0xffd0ff, 2, 2);
    punkt(g, x + 23, y - 29, 0xfff0a0, 3, 2);
  },
  ljus(t, L) { return L.trasig ? [[24, 38, 20, 0xc890ff, 0.3]] : [[24, 38, 36, 0xffc890, 0.9], [24, -10, 30, 0xd080ff, 0.9], [24, 16, 26, 0xff80c8, 0.7], [24, 38, 16, 0x70e0ff, 0.5]]; },
  ikon() {
    return B('bf:ikon', 24, 24, (P) => {
      const arm = (x0, x1, y1, f) => { for (let i = 0; i <= 20; i++) { const u = i / 20, x = x0 + (x1 - x0) * u, y = 13 + (y1 - 13) * u - Math.sin(u * Math.PI) * 4; P.rect(Math.round(x), Math.round(y), 2, 2, BL[2]); P.px(Math.round(x), Math.round(y), BL[1]); } P.rect(x1 - 2, y1, 5, 3, f[1]); P.rect(x1 - 2, y1, 5, 1, f[0]); P.rect(x1 - 1, y1 + 3, 3, 1, f[2]); };
      arm(8, 3, 12, R.rod); arm(14, 20, 12, R.gul); arm(9, 7, 18, R.bla); arm(13, 16, 18, R.mynta);
      klot(P, 12, 8, 7, 7, BL); P.rect(8, 7, 3, 4, R.vitt[0]); P.rect(13, 7, 3, 4, R.vitt[0]); P.rect(9, 8, 2, 2, R.mork[3]); P.rect(14, 8, 2, 2, R.mork[3]); P.rect(10, 12, 4, 1, R.mork[2]); P.px(7, 11, R.rosa[1]); P.px(17, 11, R.rosa[1]);
    });
  },
};

// =====================================================================================================================
// FLYGANDE MATTAN 4 × 2, h38
// =====================================================================================================================
const FM = { fot: [4, 2], hojd: 38, py: 0, arm: 14, px: [22, 42] };
FM.taklampor = Array.from({ length: 10 }, (_, i) => [14 + i * 4, -9]);
FM.fonster = [[4, -13], [58, -13], [4, -2], [58, -2]];
function lokkupol(Q, cx, y0, r, h, ra) {
  for (let j = 0; j < h; j++) {
    const k = j / (h - 1), hw = Math.round(r * (k < 0.3 ? 0.45 * Math.pow(k / 0.3, 1.5) : k < 0.72 ? 0.45 + 0.55 * Math.sin((k - 0.3) / 0.42 * Math.PI / 2) : 1 - (k - 0.72) * 0.75));
    for (let x = -hw; x <= hw; x++) { const u = x / (hw + 0.5), l = -u * 0.8 + (0.62 - k) * 0.5; Q.px(cx + x, y0 + j, ton(ra, l > 0.4 ? 0 : l > -0.18 ? 1 : l > -0.62 ? 2 : 3)); }
  }
}
function fmBak(guld) {
  return bas('fm:bak' + (guld ? ':g' : ''), FM.fot, FM.hojd, (Q) => {
    const v = R.sand, lj = 0xfff0c8;
    Q.skugga(32, 29, 33, 4, 0.27);
    // borgmuren
    Q.rect(8, -8, 48, 28, v[1]); Q.rect(8, -8, 48, 1, lj);
    for (let xx = 9; xx < 55; xx += 5) { Q.rect(xx, -11, 3, 3, v[0]); Q.px(xx, -11, lj); Q.rect(xx + 2, -11, 1, 3, v[2]); }
    for (const [xx, yy] of [[12, 0], [16, 8], [48, 0], [50, 9], [13, 14], [46, 15]]) { Q.rect(xx, yy, 4, 1, v[2]); Q.px(xx + 4, yy - 1, v[2]); }
    // kakelband
    for (let xx = 8; xx < 56; xx++) { Q.px(xx, -6, R.bla[2]); Q.px(xx, -5, xx % 4 === 0 ? R.gul[1] : xx % 4 === 2 ? R.vatten[0] : R.bla[1]); Q.px(xx, -4, R.bla[3]); }
    // porten i mitten med hästskobåge
    Q.rect(20, -14, 24, 34, v[0]); Q.rect(20, -14, 24, 1, lj); Q.rect(43, -13, 1, 33, v[2]); Q.rect(20, -14, 1, 34, lj);
    for (let xx = 21; xx < 43; xx++) { Q.px(xx, -12, R.turkos[xx % 3 ? 1 : 2]); Q.px(xx, -11, guld ? R.gul[1] : R.turkos[2]); }
    for (let j = 0; j < 27; j++) {
      const hw = j < 9 ? Math.round(9 * Math.sqrt(1 - ((9 - j) / 9.5) ** 2)) : j < 12 ? 9 : 8;
      Q.rect(32 - hw - 1, -8 + j, hw * 2 + 2, 1, R.gul[2]); Q.rect(32 - hw, -8 + j, hw * 2, 1, j < 3 ? R.lila[3] : 0x3c2458);
    }
    for (const [sx, sy] of [[28, -3], [36, -4], [32, 1], [26, 4], [38, 5], [30, 8], [35, 11]]) Q.px(sx, sy, 0xffe8a0);        // stjärnhimmel i porten
    Q.rect(32, -5, 2, 1, R.gul[0]); Q.rect(31, -4, 1, 2, R.gul[0]); Q.rect(32, -2, 2, 1, R.gul[0]);                               // månen
    // stora kupolen
    Q.rect(22, -17, 20, 3, v[1]); Q.rect(22, -17, 20, 1, R.gul[1]); Q.rect(41, -16, 1, 2, v[2]);
    lokkupol(Q, 32, -34, 11, 18, guld ? R.gul : R.turkos);
    Q.rect(32, -37, 1, 5, R.gul[1]); Q.rect(31, -35, 3, 1, R.gul[0]);
    // två torn med små kupoler
    for (const cx of [5, 59]) {
      for (let x = -4; x <= 4; x++) Q.rect(cx + x, -16, 1, 42, x < -2 ? v[0] : x < 2 ? v[1] : v[2]);
      Q.rect(cx - 4, -16, 1, 42, lj);
      Q.rect(cx - 5, -17, 11, 2, R.gul[1]); Q.rect(cx - 5, -16, 11, 1, R.gul[2]);
      Q.rect(cx - 5, 5, 11, 2, v[0]); Q.rect(cx - 5, 6, 11, 1, v[3]); Q.rect(cx - 5, 24, 11, 3, v[2]); Q.rect(cx - 5, 24, 11, 1, v[0]);
      lokkupol(Q, cx, -28, 5, 11, guld ? R.gul : R.lila); Q.rect(cx, -31, 1, 3, R.gul[1]);
      for (const yy of [-13, -2]) { Q.rect(cx - 1, yy, 3, 6, R.mork[1]); Q.px(cx, yy - 1, R.mork[1]); Q.rect(cx - 1, yy + 6, 3, 1, R.gul[2]); }
      Q.rect(cx - 1, 12, 3, 8, R.rod[1]); Q.rect(cx - 1, 12, 1, 8, R.rod[0]); Q.px(cx, 14, R.gul[1]); Q.px(cx, 17, R.gul[1]); Q.px(cx, 20, R.rod[2]);          // röda tygvepor
    }
    // scenen
    Q.rect(8, 20, 48, 6, R.tra[1]); Q.rect(8, 20, 48, 1, R.tra[0]); for (let xx = 12; xx < 56; xx += 6) Q.rect(xx, 21, 1, 5, R.tra[2]);
    Q.rect(8, 26, 48, 4, R.lila[2]); Q.rect(8, 26, 48, 1, R.gul[1]); Q.rect(8, 29, 48, 1, R.lila[3]);
    for (let xx = 11; xx < 55; xx += 5) { Q.px(xx, 28, R.gul[1]); Q.px(xx - 1, 27, R.lila[1]); Q.px(xx + 1, 27, R.lila[1]); }
    Q.rect(26, 27, 12, 2, R.sten[0]); Q.rect(25, 29, 14, 2, R.sten[1]); Q.rect(25, 30, 14, 1, R.sten[3]);
    // pelarna som svängarmarna sitter i
    for (const px of FM.px) { Q.rect(px - 2, 1, 4, 20, R.bla[1]); Q.rect(px - 2, 1, 1, 20, R.bla[0]); Q.rect(px + 1, 1, 1, 20, R.bla[3]); Q.rect(px - 3, 20, 6, 2, R.gul[1]); Q.rect(px - 3, 21, 6, 1, R.gul[2]); for (const yy of [8, 14]) Q.rect(px - 2, yy, 4, 1, R.gul[1]); }
    slackta(Q, FM.taklampor);
  });
}
const fmArm = (dx, dy) => {
  const m = FM.arm + 7;
  return B(`fm:arm:${dx}:${dy}`, m * 2 + 1, m * 2 + 1, (P) => {
    const bx = Math.round(-dx * 0.32), by = Math.round(-dy * 0.32);
    for (const [ox, oy, c] of [[1, 1, R.gul[3]], [1, 0, R.gul[2]], [0, 1, R.gul[2]], [0, 0, R.gul[1]]]) P.linje(m + bx + ox, m + by + oy, m + dx + ox, m + dy + oy, c);
    P.linje(m + bx, m + by, m + dx, m + dy, R.gul[0]);
    P.ellips(m + bx, m + by, 2, 2, R.rod[2]); P.px(m + bx - 1, m + by - 1, R.rod[0]); P.px(m + bx, m + by, R.rod[1]);
    P.ellips(m, m, 2, 2, R.gul[1]); P.px(m, m, R.rod[1]); P.px(m - 1, m - 1, R.gul[0]);
  });
};
const fmMatta = (i, guld) => B(`fm:matta:${i}:${guld ? 1 : 0}`, 46, 20, (P) => {
  const W = 38;
  for (let x = 0; x < W; x++) {
    const kant = Math.min(x, W - 1 - x), d = Math.round(Math.sin(x * 0.38 - i * Math.PI / 2) * 0.9 - (kant < 4 ? (4 - kant) * 0.7 : 0)), yy = 6 + d;
    for (let j = 0; j < 9; j++) {
      const m = mod(x - 1, 12) - 6, rut = Math.abs(m) + Math.abs(j - 4) * 1.4;
      let c = x < 2 || x >= W - 2 || j === 0 || j === 8 ? R.gul[j === 8 ? 2 : x < 2 || j === 0 ? 0 : 1] : j === 1 || j === 7 || x === 2 || x === W - 3 ? R.bla[2] : rut < 1.6 ? R.gul[1] : rut < 3 ? R.vatten[0] : rut < 4.4 ? R.bla[1] : R.rod[1];
      if (c === R.rod[1] && d > 0) c = R.rod[2];
      P.px(4 + x, yy + j, c);
    }
    P.px(4 + x, yy + 9, guld ? R.gul[2] : R.rod[3]); P.px(4 + x, yy + 10, guld ? R.gul[3] : 0x641a28);
    if (x % 4 === 2) { P.px(4 + x, yy + 11, R.gul[1]); P.px(4 + x, yy + 12, R.gul[2]); }
  }
  for (let j = 0; j < 9; j += 2) for (const x of [2, 42]) P.rect(x, 3 + j + (i & 1 && j % 4 ? 1 : 0), 2, 1, R.gul[j % 4 ? 1 : 0]);
});
const fmAkare = (k) => B('fm:akare' + k, 7, 9, (P) => {
  const h = HUD[(k * 3 + 1) % 5], r = TROJA[(k * 3 + 1) % 8];
  P.rect(1, 5, 5, 3, r[1]); P.rect(1, 5, 1, 3, r[0]); P.rect(5, 6, 1, 2, ton(r, 2)); P.rect(2, 1, 3, 1, HAR[(k * 5 + 2) % 6][2]); P.rect(2, 2, 3, 3, h[1]); P.px(2, 2, h[0]); P.px(4, 4, h[2]);
});
const fmVinkel = (t, L) => (L.trasig ? 0 : mjuk(L, 0.2) * 1.95 * Math.sin(t * 1.9));
const fmLage = (t, L) => { const v = fmVinkel(t, L); return [Math.round(Math.sin(v) * FM.arm), Math.round(Math.cos(v) * FM.arm)]; };
SPRITES.flygmatta = {
  fot: FM.fot, hojd: FM.hojd,
  rita(g, x, y, t, L) {
    laggBas(g, fmBak(arGuld(L)), x, y, FM.hojd);
    const [dx, dy] = fmLage(t, L), m = FM.arm + 7, mx = x + 32 + dx, my = y + FM.py + dy;
    g.globalAlpha = 0.24; punkt(g, klamp(mx - 16, x + 2, x + 30), y + 23, SKUGGA, 32, 2); g.globalAlpha = 1;
    for (const px of FM.px) lagg(g, fmArm(dx, dy), x + px - m, y + FM.py - m);
    const matta = fmMatta(L.trasig ? 0 : Math.floor(t * 6) % 4, arGuld(L)), ak = L.trasig ? 0 : Math.min(8, L.akare || 0);
    if (L.trasig) sned(g, matta, mx - 23, my - 10, 5); else lagg(g, matta, mx - 23, my - 10);
    for (let k = 0; k < ak; k++) lagg(g, fmAkare(k), mx - 15 + (k % 4) * 7 + (k > 3 ? 2 : 0), my - 13 + (k > 3 ? 4 : 0));
    if (niva(L) >= 5) { vimpel(g, x + 14, y - 17, t, R.rod); vimpel(g, x + 48, y - 17, t + 0.3, R.rod); }
    if (L.trasig) lagg(g, lucka(), x + 40, y + 21);
  },
  lampor(g, x, y, t, L) {
    sken(g, 'flygmatta', x, y, t, L, 1.1);
    const [ox, oy] = fmLage(t, L), skyms = (px, py) => px > 32 + ox - 22 && px < 32 + ox + 20 && py > oy - 15 && py < oy + 8;
    for (const [fx, fy] of FM.fonster) if (!skyms(fx, fy + 3)) { punkt(g, x + fx, y + fy, 0xffd860, 3, 6); punkt(g, x + fx, y + fy, 0xfff8c0, 1, 4); }
    if (L.trasig) return;
    tanda(g, x, y, FM.taklampor.filter(([a, b]) => !skyms(a, b)), t, { fart: 5 });
    const [dx, dy] = fmLage(t, L), s = Math.floor(t * 6);
    for (let i = 0; i < 9; i++) punkt(g, x + 32 + dx - 16 + i * 4, y + dy + 4, FARG[mod(i + s, 4)]);
    for (const px of FM.px) if (!skyms(px, 0)) punkt(g, x + px, y, 0xfffff0);
    for (const cx of [5, 59]) punkt(g, x + cx, y - 31, 0xfffff0);
    punkt(g, x + 31, y - 35, 0xfffff0, 3, 1);
    const l = [[10, 27], [16, 27], [22, 27], [42, 27], [48, 27], [54, 27]];
    tanda(g, x, y, niva(L) >= 5 ? [...l, [23, -20], [28, -25], [36, -25], [41, -20]] : l, t, { fart: 3, farger: [0xffd860, 0xff8ac8] });
  },
  ljus(t, L) {
    if (L.trasig) return [[32, 20, 20, 0xffd890, 0.35]];
    const [dx, dy] = fmLage(t, L);
    return [[32, 24, 36, 0xffc880, 0.9], [32, -22, 24, 0x70e0e0, 0.75], [32 + dx, dy, 24, 0xff90c0, 0.7], [5, -8, 14, 0xffd890, 0.7], [59, -8, 14, 0xffd890, 0.7]];
  },
  ikon() {
    return B('fm:ikon', 24, 24, (P) => {
      lokkupol(P, 12, 1, 6, 9, R.turkos); P.rect(12, 0, 1, 2, R.gul[1]); P.rect(6, 10, 13, 4, R.sand[1]); P.rect(6, 10, 13, 1, R.gul[1]);
      for (let x = 0; x < 22; x++) {
        const d = Math.round(Math.sin(x * 0.5) * 1.2 - (x < 3 ? 2 : 0) - (x > 18 ? 2 : 0));
        for (let j = 0; j < 6; j++) { const rut = Math.abs(mod(x, 7) - 3) + Math.abs(j - 2.5); P.px(1 + x, 14 + d + j, j === 0 || j === 5 || x < 1 || x > 20 ? R.gul[j === 5 ? 2 : 0] : rut < 1.6 ? R.gul[1] : rut < 2.8 ? R.bla[1] : R.rod[1]); }
        P.px(1 + x, 20 + d, R.rod[3]); if (x % 3 === 1) P.px(1 + x, 21 + d, R.gul[1]);
      }
      for (const [x, k] of [[6, 0], [14, 3]]) { P.rect(x, 9, 4, 1, HAR[k % 6][2]); P.rect(x, 10, 4, 3, HUD[k][1]); P.rect(x, 13, 4, 2, TROJA[k + 1][1]); }
    });
  },
};

// =====================================================================================================================
// RAKETERNA 3 × 3, h36
// =====================================================================================================================
const RK = { fot: [3, 3], hojd: 36, n: 6 };
RK.farg = [R.rod, R.bla, R.gul, R.mynta, R.ora, R.lila];
RK.kant = ringLampor(24, 38, 23, 8, 11);
function rkBas(guld) {
  return bas('rk:bas' + (guld ? ':g' : ''), RK.fot, RK.hojd, (Q) => {
    Q.skugga(24, 42, 26, 5, 0.26);
    platta(Q, 24, 34, 23, 9, 4, guld ? R.gul : R.metall, guld ? R.gul.slice(1) : R.rod.slice(1));
    Q.ellips(24, 34, 21, 7, R.bla[3]); Q.ellips(23, 33, 18, 6, 0x34549c);
    for (const [sx, sy, c] of [[8, 33, 0], [12, 37, 1], [17, 39, 0], [31, 39, 0], [38, 36, 1], [41, 32, 0], [10, 29, 1], [35, 29, 0]]) { Q.px(sx, sy, c ? R.gul[0] : R.vitt[0]); if (c) { Q.px(sx - 1, sy, R.gul[2]); Q.px(sx + 1, sy, R.gul[2]); Q.px(sx, sy - 1, R.gul[2]); Q.px(sx, sy + 1, R.gul[2]); } }
    slackta(Q, RK.kant);
    Q.rect(19, 44, 10, 2, R.tra[1]); Q.rect(19, 44, 10, 1, R.tra[0]); Q.rect(18, 46, 12, 1, R.tra[2]);
  });
}
function rkTorn(guld) {
  return B('rk:torn' + (guld ? ':g' : ''), 40, 76, (P) => {
    const Q = flytt(P, -4, RK.hojd), pl = guld ? R.gul : R.ora;
    // foten och pelaren
    for (let y = -16; y < 38; y++) {
      const hw = y > 28 ? 6 + Math.round((y - 28) * 0.35) : y > 12 ? 6 : Math.round(4 + (y + 16) / 28 * 2);
      for (let x = -hw; x <= hw; x++) { const u = x / hw; Q.px(24 + x, y, y > 28 ? ton(R.bla, u < -0.4 ? 0 : u < 0.45 ? 1 : 2) : u < -0.35 ? R.vitt[0] : u < 0.4 ? R.vitt[1] : u < 0.85 ? R.vitt[2] : R.sten[2]); }
    }
    // röda fenor nertill
    for (let j = 0; j < 10; j++) { const w = Math.min(5, 1 + (j >> 1)); Q.rect(18 - w, 21 + j, w, 1, j < 3 ? R.rod[0] : R.rod[1]); Q.rect(31, 21 + j, w, 1, R.rod[2]); }
    for (const [yy, hw] of [[-9, 5], [3, 6], [27, 7]]) { Q.rect(24 - hw, yy, hw * 2 + 1, 2, guld ? R.gul[1] : R.rod[1]); Q.rect(24 - hw, yy, hw, 1, guld ? R.gul[0] : R.rod[0]); Q.rect(24 - hw, yy + 1, hw * 2 + 1, 1, guld ? R.gul[2] : R.rod[2]); }
    for (const yy of [-3, 21]) { Q.rect(22, yy - 3, 5, 7, R.gul[2]); Q.rect(21, yy - 2, 7, 5, R.gul[2]); Q.rect(22, yy - 2, 5, 5, R.vatten[2]); Q.rect(22, yy - 2, 3, 3, R.vatten[1]); Q.rect(22, yy - 2, 2, 1, R.vatten[0]); }
    // navet för armarna
    Q.rect(16, 9, 17, 6, R.metall[2]); Q.rect(16, 9, 17, 1, R.metall[0]); Q.rect(16, 10, 6, 4, R.metall[1]); Q.rect(16, 14, 17, 1, R.metall[3]); for (let xx = 18; xx < 32; xx += 4) Q.px(xx, 12, R.gul[1]);
    // ringplaneten: bakre ringen, klotet, främre ringen
    const ring = (bak) => { for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, s = Math.sin(a); if ((s < 0) !== bak) continue; for (const [r, c] of [[14, 1], [13, 0], [12, 2]]) { const px = Math.cos(a) * r, py = s * r * 0.26 - px * 0.2; Q.px(24 + px, -24 + py, bak ? R.gul[c === 0 ? 1 : 2] : R.gul[c]); } } };
    ring(true);
    klot(Q, 24, -25, 8, 8, pl);
    for (let x = -7; x <= 7; x++) { Q.px(24 + x, -28 - Math.round(x * 0.2), x < 0 ? pl[0] : pl[2]); if (Math.abs(x) < 7) Q.px(24 + x, -21 - Math.round(x * 0.2), pl[2]); }
    Q.rect(19, -30, 2, 2, 0xfff0d8); Q.rect(27, -26, 2, 2, pl[2]);
    ring(false);
    Q.rect(24, -35, 1, 3, R.gul[1]); Q.px(23, -34, R.gul[0]); Q.px(25, -34, R.gul[1]);
  });
}
const rkRaket = (i, akare, lagar, yaw, pitch) => {
  const f = RK.farg[i], v = R.vitt.concat([R.sten[2]]), d = [
    ['e', -0.4, 0, 0, 5.8, 2.6, 2.6, v], ['e', 5, 0, 0, 3, 1.9, 1.9, f], ['b', -1.6, -2.7, -1, -0.4, 2.7, 1.4, f], ['b', -6.2, -1.7, -1.5, -5, 1.7, 1.5, R.metall.slice(1)],
    ['b', -6.8, -4.4, -0.5, -3.6, -2, 0.5, f], ['b', -6.8, 2, -0.5, -3.6, 4.4, 0.5, f], ['b', -6.8, -0.5, 1.6, -3.8, 0.5, 4.6, f],
    ['e', 1.4, 0, 2, 1.8, 1.5, 1.1, [R.mork[1], R.mork[2]]],
  ];
  if (akare) d.push(...formHuvud(1, 0, 3.6, i, 1.35));
  if (lagar) d.push(['e', -7.2 - lagar * 0.5, 0, 0, 1.4 + lagar * 0.5, 1, 1, [0xfff8c0, 0xf6d050, 0xf08a50]]);
  return form(`raket${i}${akare ? 'a' : ''}${lagar}`, d, yaw, pitch, 29);
};
const rkArm = (dx, dy) => {
  const W = Math.abs(dx) + 8, H = Math.abs(dy) + 8, x0 = dx < 0 ? W - 5 : 3, y0 = dy < 0 ? H - 5 : 3;
  return { x0, y0, c: B(`rk:arm:${dx}:${dy}`, W, H, (P) => {
    P.linje(x0, y0 + 1, x0 + dx, y0 + dy + 1, R.metall[3]); P.linje(x0 + 1, y0, x0 + dx + 1, y0 + dy, R.metall[2]); P.linje(x0, y0, x0 + dx, y0 + dy, R.metall[0]);
  }) };
};
function rkLagen(t, L) {
  const e = mjuk(L, 0.2), a = t * 1.25;
  return Array.from({ length: RK.n }, (_, i) => {
    const v = a + i * TAU / RK.n, s = Math.sin(v), z = Math.cos(v), h = L.trasig ? (i === 0 ? 1 : 4) : 5 + e * (15 + 4 * Math.sin(t * 1.7 + i * 2.1));
    return { i, z, e, nx: Math.round(24 + s * 7), ny: Math.round(12 + z * 2), x: Math.round(24 + s * 18), y: Math.round(35 + z * 7 - h), mark: Math.round(34 + z * 7), yaw: Math.atan2(-s, z), pitch: e * 0.28 + (L.trasig && i === 0 ? -0.5 : 0) };
  });
}
SPRITES.raketer = {
  fot: RK.fot, hojd: RK.hojd,
  rita(g, x, y, t, L) {
    laggBas(g, rkBas(arGuld(L)), x, y, RK.hojd);
    const alla = rkLagen(t, L).sort((p, q) => p.z - q.z), ak = L.akare || 0;
    for (const p of alla) { g.globalAlpha = 0.25; punkt(g, x + p.x - 4, y + p.mark, SKUGGA, 9, 2); g.globalAlpha = 1; }
    const en = (p) => {
      const a = rkArm(p.x - p.nx, p.y + 1 - p.ny);
      lagg(g, a.c, x + p.nx - a.x0, y + p.ny - a.y0);
      laggForm(g, rkRaket(p.i, !L.trasig && p.i < ak, p.e > 0.1 ? 1 + Math.floor(t * 9 + p.i) % 2 : 0, p.yaw, p.pitch), x + p.x, y + p.y);
    };
    alla.filter((p) => p.z < 0).forEach(en);
    const k = rkTorn(arGuld(L));
    if (L.trasig) sned(g, k, x + 4, y - RK.hojd, 4); else lagg(g, k, x + 4, y - RK.hojd);
    alla.filter((p) => p.z >= 0).forEach(en);
    if (niva(L) >= 5) { vimpel(g, x + 1, y + 26, t, R.rod); vimpel(g, x + 45, y + 26, t + 0.3, R.gul); }
    if (L.trasig) lagg(g, lucka(), x + 18, y + 36);
  },
  lampor(g, x, y, t, L) {
    sken(g, 'raketer', x, y, t, L, 1.1);
    if (L.trasig) return;
    tanda(g, x, y, RK.kant, t, { fart: 5, farger: [0x8ae8ff, 0xffd860] });
    const s = Math.floor(t * 6);
    for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI, px = Math.cos(a) * 13, py = Math.sin(a) * 13 * 0.26 - px * 0.2; punkt(g, x + 24 + px, y - 24 + py, (i + s) % 3 ? 0xfffff0 : 0xffd860); }
    for (let i = 0; i < 4; i++) punkt(g, x + 20 + i * 3 - (i > 1 ? 0 : 1), y - 9, FARG[mod(i + s, 4)]);
    punkt(g, x + 22, y - 5, 0x8ae0ff, 5, 5); punkt(g, x + 22, y - 5, 0xe0fcff, 3, 2);
    punkt(g, x + 24, y - 35, 0xfffff0, 1, 2);
    for (const p of rkLagen(t, L)) { if (p.z < -0.3) continue; const c = Math.cos(p.yaw), q = Math.sin(p.yaw) * 0.8; if (p.e > 0.1) punkt(g, x + p.x - c * 9, y + p.y - q * 9, 0xffe890, 2, 2); punkt(g, x + p.x + c * 7, y + p.y + q * 7, FARG[p.i % 4]); }
    if (niva(L) >= 5) tanda(g, x, y, [[9, 32], [14, 36], [34, 36], [39, 32], [24, 40]], t, { fart: 3, farger: FARG });
  },
  ljus(t, L) { return L.trasig ? [[24, 38, 20, 0x90b0ff, 0.3]] : [[24, 38, 36, 0x90b8ff, 0.9], [24, -24, 26, 0xffb060, 0.95], [24, 12, 28, 0xc8a0ff, 0.6], [24, 40, 18, 0xffd890, 0.6]]; },
  ikon() {
    return B('rk:ikon', 24, 24, (P) => {
      // en raket på väg snett uppåt
      const f = form('ikonraket', [['e', 0, 0, 0, 9, 3.8, 3.8, R.vitt.concat([R.sten[2]])], ['e', 6.5, 0, 0, 4.4, 2.8, 2.8, R.rod], ['b', -9, -7, -0.7, -4.6, -2, 0.7, R.rod], ['b', -9, 2, -0.7, -4.6, 7, 0.7, R.rod], ['b', -9, -0.7, 2, -5, 0.7, 6, R.rod], ['e', 2, 1.6, 2.4, 1.8, 1.8, 1.8, R.vatten], ['e', -10.5, 0, 0, 3.4, 2, 2, [0xfff8c0, 0xf6d050, 0xf08a50]]], -TAU / 8, 0, 33);
      const c = f.getContext('2d').getImageData(0, 0, 33, 33).data;
      for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const i = ((y + 5) * 33 + x + 5) * 4; if (c[i + 3] > 200) P.px(x, y, (c[i] << 16) | (c[i + 1] << 8) | c[i + 2]); }
      for (const [sx, sy] of [[3, 4], [20, 18]]) { P.px(sx, sy, R.gul[0]); P.px(sx - 1, sy, R.gul[1]); P.px(sx + 1, sy, R.gul[1]); P.px(sx, sy - 1, R.gul[1]); P.px(sx, sy + 1, R.gul[1]); }
    });
  },
};

// =====================================================================================================================
// VATTENRUTSCHBANAN 3 × 4, h40
// =====================================================================================================================
const VR = { fot: [3, 4], hojd: 40 };
VR.poollampor = ringLampor(24, 51, 22, 9, 9);
VR.taklampor = [[2, -27], [6, -27], [10, -27], [14, -27], [18, -27], [22, -27]];
function vrInit() {
  if (VR.b) return VR;
  const b = VR.b = bana([[14, 18, 37], [24, 18, 36], [36, 19, 33], [43, 23, 28], [39, 28, 23], [28, 29, 20], [18, 31, 17], [13, 36, 13], [18, 41, 9], [28, 42, 7], [36, 44, 5], [37, 49, 2], [31, 53, 1]], { oppen: true });
  VR.lampor = []; for (let i = 14; i < b.n; i += 15) VR.lampor.push([b.sx(i), b.sy(i) + 4]);
  VR.sAv = (f) => b.L * (0.25 * f + 0.75 * f * f);
  return VR;
}
function vrBas(guld) {
  const { b } = vrInit();
  return bas('vr:bas' + (guld ? ':g' : ''), VR.fot, VR.hojd, (Q) => {
    // skuggan och bassängen
    Q.skugga(24, 54, 26, 9, 0.24); Q.skugga(12, 25, 13, 3, 0.26);
    platta(Q, 24, 51, 23, 10, 2, R.sten, R.sten.slice(1));
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; Q.px(24 + Math.cos(a) * 22, 51 + Math.sin(a) * 9.4, i % 2 ? R.sten[2] : R.vitt[0]); }
    Q.ellips(24, 51, 20, 8, R.vatten[3]); Q.ellips(24, 52, 20, 7, R.vatten[2]); Q.ellips(23, 52, 17, 5, R.vatten[1]);
    for (const [xx, yy, w] of [[10, 50, 4], [15, 55, 5], [24, 57, 4], [32, 55, 3]]) Q.rect(xx, yy, w, 1, R.vatten[0]);
    // tornet: fyra stolpar, golv och kryss
    const T = R.tra;
    for (const sx of [4, 19]) { Q.rect(sx - 1, -26, 2, 49, T[2]); Q.rect(sx, -26, 1, 49, T[3]); }
    for (let k = 0; k < 3; k++) { const y0 = 20 - k * 13; Q.linje(4, y0, 19, y0 - 11, T[3]); Q.linje(19, y0, 4, y0 - 11, T[3]); }
    // trappan i sicksack
    for (let k = 0; k < 4; k++) {
      const y0 = 22 - k * 10, hoger = k % 2 === 0;
      for (let i = 0; i < 12; i++) { const xx = hoger ? 6 + i : 17 - i, yy = y0 - Math.round(i * 0.85); Q.rect(xx, yy, 2, 1, T[0]); Q.rect(xx, yy + 1, 2, 1, T[3]); if (k % 2) Q.px(xx, yy - 4, R.vitt[1]); }
    }
    // stolpar framme
    for (const sx of [2, 20]) { Q.rect(sx, -26, 2, 51, T[1]); Q.rect(sx, -26, 1, 51, T[0]); Q.rect(sx - 1, 24, 4, 2, R.sten[1]); Q.rect(sx - 1, 25, 4, 1, R.sten[3]); }
    // plattformen högst upp
    Q.rect(0, -18, 24, 4, T[1]); Q.rect(0, -18, 24, 1, T[0]); Q.rect(0, -15, 24, 1, T[3]); for (let xx = 4; xx < 24; xx += 5) Q.px(xx, -16, T[2]);
    // stöd under rännan
    for (const s of [0.24, 0.33, 0.45, 0.55, 0.68, 0.78]) {
      const i = Math.floor(s * b.n), sx = b.sx(i), sy = b.sy(i), gy = Math.min(47, Math.round(b.Z[i]) + 3);
      if (sx < 23 && sy < 14) continue;
      Q.rect(sx, sy, 2, gy - sy, R.metall[1]); Q.rect(sx + 1, sy, 1, gy - sy, R.metall[3]);
      if (gy < 42) Q.rect(sx - 1, gy, 4, 1, R.sten[2]);
    }
    // rännan: undersida, gul kant och blått vatten
    const kant = guld ? [0xfff8d0, R.gul[0], R.gul[1]] : R.gul;
    stig(b, 4.2, (x, y, d, i) => { if (y > b.sy(i)) { Q.px(x, y + 1, R.ora[2]); Q.px(x, y + 2, R.ora[3]); } });
    stig(b, 4.2, (x, y, d, i, l) => {
      if (d > 2.5) Q.px(x, y, l > 1.4 ? kant[0] : l > -1.5 ? kant[1] : kant[2]);
      else Q.px(x, y, d > 1.5 && l > 0 ? R.vatten[3] : i % 14 < 3 && d < 1.4 ? R.vitt[0] : d < 1.2 ? R.vatten[0] : R.vatten[1]);
    });
    slackta(Q, VR.lampor); slackta(Q, VR.poollampor);
    // skum där rännan mynnar
    for (const [xx, yy, w] of [[27, 54, 7], [28, 55, 5], [26, 52, 2]]) Q.rect(xx, yy, w, 1, R.vitt[0]);
  });
}
function vrTak(guld) {
  return B('vr:tak' + (guld ? ':g' : ''), 36, 30, (P) => {
    const Q = flytt(P, 5, 41);
    for (const sx of [2, 20]) { Q.rect(sx, -27, 2, 9, R.tra[1]); Q.rect(sx, -27, 1, 9, R.tra[0]); }
    for (let xx = 4; xx < 12; xx += 3) Q.rect(xx, -22, 1, 4, R.vitt[1]);
    Q.rect(4, -22, 8, 1, R.vitt[0]);
    // ett randigt tak som ett parasoll
    for (let j = 0; j < 11; j++) { const hw = 1 + Math.round(j * 1.25); for (let x = -hw; x <= hw; x++) { const f = Math.floor((x / (hw + 0.5) + 1) * 2.5) % 2 ? R.vitt : guld ? R.gul : R.bla; Q.px(12 + x, -38 + j, ton(f, x < -hw * 0.4 ? 0 : x < hw * 0.5 ? 1 : 2)); } }
    for (let x = -14; x <= 14; x++) Q.px(12 + x, -27, Math.abs(x) % 4 < 2 ? R.gul[1] : R.gul[2]);
    Q.rect(11, -39, 3, 2, R.gul[1]); Q.px(11, -39, R.gul[0]);
    slackta(Q, VR.taklampor);
  });
}
const VR_RING = [R.rod, R.rosa, R.mynta, R.ora, R.lila];
const vrRing = (i, akare) => B(`vr:ring:${i}:${akare ? 1 : 0}`, 13, 13, (P) => {
  const r = VR_RING[i % 5];
  P.ellips(6, 8, 5, 3, r[1]); P.rect(3, 6, 4, 1, r[0]); P.px(2, 7, r[0]); P.rect(3, 11, 7, 1, r[2]); P.px(10, 9, r[2]); P.px(10, 10, r[2]); P.rect(5, 8, 3, 1, akare ? HUD[(i * 3 + 1) % 5][1] : R.vatten[2]); P.px(4, 10, R.vitt[0]); P.px(8, 10, R.vitt[0]); P.px(9, 6, R.vitt[0]);
  if (akare) { const h = HUD[(i * 3 + 1) % 5]; P.rect(5, 5, 4, 3, TROJA[(i * 3 + 1) % 8][1]); P.rect(5, 1, 3, 1, HAR[(i * 5 + 2) % 6][2]); P.rect(5, 2, 3, 3, h[1]); P.px(5, 2, h[0]); P.rect(3, 4, 1, 2, h[1]); P.rect(10, 4, 1, 2, h[1]); }
});
// åkarna: en i taget nerför rännan, sedan guppar de i bassängen tills turen är slut
function vrAkare(t, L) {
  const o = vrInit(), n = L.kor && !L.trasig ? Math.min(5, L.akare || 0) : 0, f = L.fas || 0, ut = [];
  for (let k = 0; k < n; k++) {
    const u = (f - 0.02 - k * 0.13) / 0.27;
    if (u < 0) continue;
    if (u < 1) { const p = vid(o.b, o.sAv(u)); ut.push({ k, x: p.sx, y: p.sy, pool: 0 }); continue; }
    const w = Math.min(1, (u - 1) * 0.9), mal = [[10, 50], [18, 55], [24, 49], [32, 56], [38, 51]][k], q = 1 - (1 - w) * (1 - w);
    ut.push({ k, x: 31 + (mal[0] - 31) * q, y: 53 + (mal[1] - 53) * q + (Math.floor(t * 3 + k) % 2 ? 0 : 1), pool: u - 1 + 0.0001 });
  }
  return ut;
}
const vrGlitter = (t) => { const { b } = vrInit(); return Array.from({ length: 11 }, (_, k) => { const i = Math.floor(mod(k / 11 + t * 0.16, 1) * (b.n - 1)); return [b.sx(i) + (k % 3) - 1, b.sy(i)]; }); };
SPRITES.vattenrutschbana = {
  fot: VR.fot, hojd: VR.hojd,
  rita(g, x, y, t, L) {
    laggBas(g, vrBas(arGuld(L)), x, y, VR.hojd);
    if (!L.trasig) for (const [gx, gy] of vrGlitter(t)) punkt(g, x + gx, y + gy, R.vitt[0]);
    for (let k = 0; k < 4; k++) punkt(g, x + 24 + 15 * Math.cos(t * 0.8 + k * 1.6), y + 52 + 5 * Math.sin(t + k * 1.9), R.vatten[0], 2, 1);
    // tomma ringar vid kanten
    lagg(g, vrRing(1, false), x + 37, y + 28); lagg(g, vrRing(3, false), x + 37, y + 25);
    const ak = vrAkare(t, L);
    for (const p of ak) if (!p.pool) lagg(g, vrRing(p.k, true), x + p.x - 6, y + p.y - 9);
    const tak = vrTak(arGuld(L));
    if (L.trasig) sned(g, tak, x - 5, y - 41, 4); else lagg(g, tak, x - 5, y - 41);
    for (const p of ak.filter((q) => q.pool).sort((a, c) => a.y - c.y)) {
      lagg(g, vrRing(p.k, true), x + p.x - 6, y + p.y - 9);
      if (p.pool < 0.4) lagg(g, plask(Math.floor(p.pool * 10)), x + 31 - 9, y + 53 - 10);
    }
    if (niva(L) >= 5) { vimpel(g, x + 2, y + 38, t, R.gul); vimpel(g, x + 45, y + 40, t + 0.3, R.rod); }
    if (L.trasig) { lagg(g, lucka(), x + 6, y + 15); lagg(g, vrRing(0, false), x + 14, y + 44); }
  },
  lampor(g, x, y, t, L) {
    sken(g, 'vattenrutschbana', x, y, t, L, 1.1);
    if (L.trasig) return;
    const o = vrInit();
    tanda(g, x, y, VR.taklampor, t, { fart: 5 });
    tanda(g, x, y, o.lampor, t, { fart: 7, farger: [0x8ae8ff, 0xffd860, 0xff8ac8] });
    tanda(g, x, y, VR.poollampor, t, { fart: 3, farger: [0x8ae8ff, 0xc8ffff] });
    g.globalAlpha = 0.85; for (const [gx, gy] of vrGlitter(t)) punkt(g, x + gx, y + gy, 0xd8f8ff); g.globalAlpha = 1;
    punkt(g, x + 11, y - 39, 0xfffff0, 3, 2);
    if (niva(L) >= 5) tanda(g, x, y, [[2, 20], [2, 10], [2, 0], [2, -10], [21, 20], [21, -10]], t, { fart: 4 });
  },
  ljus(t, L) { return L.trasig ? [[24, 52, 20, 0x60d0f0, 0.35]] : [[24, 52, 32, 0x60d8ff, 1], [12, -24, 24, 0xffd080, 0.9], [36, -4, 20, 0x80e0ff, 0.5], [26, 26, 22, 0xffc878, 0.5]]; },
  ikon() {
    return B('vr:ikon', 24, 24, (P) => {
      P.ellips(11, 19, 10, 3, R.sten[1]); P.ellips(11, 19, 9, 2, R.vatten[2]); P.rect(4, 19, 5, 1, R.vatten[0]);
      P.rect(2, 5, 2, 13, R.tra[1]); P.rect(8, 5, 2, 13, R.tra[2]); P.rect(3, 9, 6, 1, R.tra[0]); P.rect(3, 13, 6, 1, R.tra[0]);
      for (let j = 0; j < 4; j++) P.rect(5 - j, 1 + j, 3 + j * 2, 1, j % 2 ? R.vitt[0] : R.bla[1]);
      const b = bana([[8, 7, 0], [16, 7, 0], [20, 10, 0], [15, 13, 0], [12, 15, 0], [17, 18, 0]], { oppen: true });
      stig(b, 2.6, (x, y, d, i, l) => P.px(x, y, d > 1.4 ? (l > 0 ? R.gul[0] : R.gul[2]) : i % 9 < 3 ? R.vitt[0] : R.vatten[1]));
      P.rect(14, 4, 5, 2, R.rod[1]); P.rect(15, 1, 3, 3, HUD[0][1]); P.rect(15, 1, 3, 1, R.tra[3]);
      P.px(13, 16, R.vitt[0]); P.px(20, 15, R.vitt[0]); P.px(21, 17, R.vatten[0]); P.rect(15, 19, 5, 1, R.vitt[0]);
    });
  },
};

// =====================================================================================================================
// FORSRÄNNINGEN 5 × 4, h20
// =====================================================================================================================
const FR = { fot: [5, 4], hojd: 20 };
const KL = [0xdcc8a8, 0xb89c7c, 0x907460, 0x685048];      // varm klippa
FR.lampor = Array.from({ length: 7 }, (_, i) => [28 + Math.round(i * 4.6), 38]);
function frInit() {
  if (FR.b) return FR;
  const b = FR.b = bana([[36, 50, 1], [50, 51, 1], [64, 49, 1], [72, 41, 1], [71, 31, 3], [64, 23, 9], [54, 20, 14], [43, 20, 14], [34, 22, 9], [26, 21, 6], [16, 17, 5], [8, 22, 3], [10, 31, 2], [18, 36, 1.5], [15, 42, 1], [10, 47, 1], [18, 52, 1]]);
  FR.lyft = (i) => b.X[i] > 57 && b.H[i] > 2.2 && b.Z[i] < 36;
  FR.fors = (i) => { const c = Math.min(b.n - 1, i + 8); return b.Z[i] < 40 && b.X[i] < 46 && (b.H[i] - b.H[c]) > 0.55; };
  FR.sAv = tidkarta(b, (i) => (FR.lyft(i) ? 0.55 : FR.fors(i) ? 1.5 : 0.95));
  for (let i = 0; i < b.n; i++) if (b.X[i] < 30 && b.X[i] > 20 && b.Z[i] < 24) { FR.sTrasig = i * b.ds; break; }
  FR.stenlampor = [];
  for (let i = 6; i < b.n; i += 24) { const v = vid(b, i * b.ds), q = Math.hypot(v.dx, v.dz) || 1, px = Math.round(v.sx + v.dz / q * 6), py = Math.round(v.sy - v.dx / q * 6); if (py < 58 && px > 1 && px < 78) FR.stenlampor.push([px, py]); }
  return FR;
}
function gran(Q, cx, y, h) {           // y = marken
  if (Q.skugga) Q.skugga(cx, y, 4, 1, 0.24);
  Q.rect(cx, y - 3, 1, 3, R.tra[3]);
  for (let k = 0; k < 3; k++) {
    const y0 = y - h + Math.round(k * (h - 3) / 3 * 0.86), hh = Math.round((h - 3) / 3) + 2;
    for (let j = 0; j < hh; j++) { const hw = Math.min(5, Math.round(j * 0.62 + k * 0.9)); for (let x = -hw; x <= hw; x++) Q.px(cx + x, y0 + j, j === hh - 1 ? R.gras[4] : x < -hw * 0.2 ? R.gras[2] : x < hw * 0.6 ? R.gras[3] : R.gras[4]); if (j < 3) Q.px(cx - hw, y0 + j, R.gras[1]); }
  }
}
function klippa(Q, cx, topp, hw, bot, fro) {   // ett klippblock: ljus vänstersida, mörk högersida, avsatser
  for (let y = topp; y <= bot; y++) {
    const k = (y - topp) / (bot - topp), hack = A().hash(fro, y >> 2, 3) * 3 - 1, w = hw * (0.45 + 0.55 * Math.pow(k, 0.7)) + hack, rygg = cx - 1 + Math.round(k * 3) + (A().hash(fro, y >> 1, 9) > 0.5 ? 1 : 0);
    for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
      const avs = mod(y + Math.floor((x + fro * 5) / 7) * 3 + fro, 8);
      let c = x < rygg ? 1 : 2; if (avs === 0) c--; if (avs === 1 && x >= rygg) c++; if (x > cx + w - 2) c = 3;
      Q.px(x, y, KL[klamp(c, 0, 3)]);
    }
  }
  const tw = Math.round(hw * 0.42); Q.rect(cx - tw, topp - 1, tw * 2, 3, R.gras[1]); Q.rect(cx, topp + 1, tw, 1, R.gras[2]); for (let x = -tw; x < tw; x += 3) Q.px(cx + x, topp + 2, R.gras[2]); Q.rect(cx - tw, topp - 1, tw, 1, R.gras[0]); Q.px(cx - tw + 1, topp + 1, R.gras[2]); Q.px(cx + 1, topp + 1, R.gras[2]); Q.px(cx + tw - 2, topp + 1, R.gras[3]);
}
function rund(Q, cx, cy, r) { Q.skugga(cx + 1, cy + r, r + 1, 1, 0.22); klot(Q, cx, cy, r, Math.max(1, r - 1), KL); }
function frBas(guld) {
  const { b } = frInit();
  return bas('fr:bas' + (guld ? ':g' : ''), FR.fot, FR.hojd, (Q) => {
    Q.skugga(48, 28, 24, 6, 0.22);
    // berget i bakgrunden
    klippa(Q, 67, -3, 9, 20, 2); klippa(Q, 34, -4, 9, 18, 4); klippa(Q, 50, -13, 14, 14, 1);
    gran(Q, 61, 2, 15); gran(Q, 42, -2, 14); gran(Q, 71, 0, 13); gran(Q, 33, -2, 13);
    // klipphyllan under ån
    for (let i = 0; i < b.n; i++) if (b.H[i] > 2) { const sx = b.sx(i), sy = b.sy(i), gy = Math.round(b.Z[i]) + 6; for (let x = -5; x <= 5; x++) for (let y = sy; y <= gy - (Math.abs(x) > 3 ? 1 : 0); y++) { const a = mod(y + Math.floor((sx + x) / 6) * 3, 7); Q.px(sx + x, y, KL[a === 0 ? 1 : a === 1 ? 3 : 2]); } }
    // ån: stenkant, vatten, mittström
    stig(b, 7, (x, y, d, i, l) => {
      if (d > 5) { const blk = Math.floor(i / 9), h = A().hash(blk, 7, 2); Q.px(x, y, i % 9 === 0 ? KL[3] : guld && blk % 3 === 0 ? R.gul[l > 0 ? 0 : 2] : KL[klamp((l > 1 ? 0 : l > -4 ? 1 : 2) + (h > 0.7 ? 1 : 0), 0, 3)]); return; }
      if (FR.lyft(i)) { Q.px(x, y, d > 4 ? R.tra[3] : i % 8 < 2 ? R.tra[0] : i % 8 < 4 ? R.tra[3] : R.tra[2]); return; }
      Q.px(x, y, d > 4 ? (l > 0 ? R.vatten[3] : R.vatten[2]) : d > 2.6 ? R.vatten[2] : R.vatten[1]);
      if (FR.fors(i)) { const s = A().hash(x, y, 4); if (s > 0.72) Q.px(x, y, R.vitt[0]); else if (s > 0.42) Q.px(x, y, R.vatten[0]); }
      else if (d < 3.4 && A().hash(x >> 2, y, 11) > 0.86) Q.px(x, y, R.vatten[0]);
    });
    // vattenfallet från berget
    for (let y = -10; y < 3; y++) { const hw = 2 + (y > -4 ? 1 : 0); for (let x = -hw; x <= hw; x++) Q.px(49 + x, y, Math.abs(x) === hw ? R.vatten[2] : (x + 9) % 3 === 0 ? R.vitt[0] : R.vatten[x % 2 ? 0 : 1]); }
    Q.rect(45, 2, 9, 2, R.vitt[0]);
    // ön i mitten och stränderna
    gran(Q, 34, 39, 18); gran(Q, 43, 37, 14); gran(Q, 56, 38, 16); gran(Q, 26, 41, 11);
    rund(Q, 49, 38, 4); rund(Q, 39, 40, 2); rund(Q, 62, 40, 2); buske(Q, 51, 42, R.rosa[1]); buske(Q, 31, 42, R.gul[0]);
    gran(Q, 3, 10, 14); gran(Q, 25, 9, 12); rund(Q, 12, 7, 3); rund(Q, 2, 38, 2); rund(Q, 77, 53, 3); rund(Q, 76, 23, 2); rund(Q, 4, 56, 3); buske(Q, 72, 57, R.rosa[1]);
    // stenar i forsen
    for (const s of [0.505, 0.6, 0.7]) { const i = Math.floor(s * b.n), sx = b.sx(i), sy = b.sy(i) + 3; Q.ellips(sx, sy, 2, 1, KL[2]); Q.px(sx - 1, sy - 1, KL[0]); Q.px(sx, sy - 1, KL[0]); Q.rect(sx - 3, sy + 1, 6, 1, R.vitt[0]); }
  });
}
function frBrygga(guld) {
  return bas('fr:brygga' + (guld ? ':g' : ''), FR.fot, FR.hojd, (Q) => {
    const T = R.tra;
    Q.rect(26, 57, 31, 4, T[1]); Q.rect(26, 57, 31, 1, T[0]); for (let xx = 30; xx < 57; xx += 5) Q.rect(xx, 58, 1, 3, T[2]);
    Q.rect(26, 61, 31, 2, T[3]); Q.rect(26, 62, 31, 1, T[4]);
    Q.rect(36, 60, 11, 2, T[0]); Q.rect(35, 62, 13, 2, T[1]); Q.rect(35, 63, 13, 1, T[3]);
    // porten: två stockar och en skylt med en båt
    for (const sx of [25, 56]) { Q.rect(sx, 38, 3, 23, T[1]); Q.rect(sx, 38, 1, 23, T[0]); Q.rect(sx + 2, 38, 1, 23, T[3]); }
    Q.rect(24, 35, 36, 3, T[2]); Q.rect(24, 35, 36, 1, T[0]); Q.rect(24, 37, 36, 1, T[4]);
    Q.rect(33, 29, 18, 11, guld ? R.gul[1] : T[1]); Q.rect(33, 29, 18, 1, guld ? R.gul[0] : T[0]); Q.rect(33, 39, 18, 1, T[3]); Q.rect(50, 30, 1, 9, T[3]);
    Q.rect(35, 31, 14, 7, R.vatten[1]); Q.rect(35, 36, 14, 2, R.vatten[2]); Q.ellips(42, 35, 5, 2, R.ora[1]); Q.rect(38, 33, 6, 1, R.ora[0]); Q.rect(39, 35, 7, 1, R.mork[1]); Q.px(37, 37, R.vitt[0]); Q.px(46, 37, R.vitt[0]); Q.px(36, 36, R.vitt[0]);
    Q.rect(40, 32, 2, 2, HUD[0][1]); Q.rect(43, 32, 2, 2, HUD[3][1]);
    slackta(Q, FR.lampor);
  });
}
const FR_FARG = [R.ora, R.rosa, R.gul];
const frBat = (i, n, yaw) => {
  const f = FR_FARG[i], d = [['e', 0, 0, 0.6, 4.6, 4.6, 0.6, R.mork]];
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; d.push(['e', Math.cos(a) * 4.7, Math.sin(a) * 4.7, 1.2, 1.6, 1.6, 1.6, k % 3 === 0 ? R.vitt : f]); }
  for (let k = 0; k < n; k++) { const a = k / n * TAU + 0.4, u = Math.cos(a) * 2.7, v = Math.sin(a) * 2.7; d.push(['e', u, v, 2.6, 1.5, 1.5, 1.6, TROJA[(i * 4 + k * 3) % 8]], ...formHuvud(u, v, 5, i * 4 + k, 1.6)); }
  return form(`bat${i}:${n}`, d, yaw, 0, 25);
};
function frLagen(L) {
  const o = frInit();
  if (L.trasig) return [{ k: 0, ...vid(o.b, o.sTrasig) }, { k: 1, ...vid(o.b, 8) }, { k: 2, ...vid(o.b, -9) }];
  return vagnar(o.sAv, L, 3, 16, 0.14).map((s, k) => ({ k, ...vid(o.b, s + 16) }));
}
SPRITES.forsranning = {
  fot: FR.fot, hojd: FR.hojd,
  rita(g, x, y, t, L) {
    const o = frInit(), b = o.b, ak = L.trasig ? 0 : L.akare || 0;
    laggBas(g, frBas(arGuld(L)), x, y, FR.hojd);
    // strömmen: streck som följer vattnet, skum i forsen
    if (!L.trasig) {
      for (let k = 0; k < 34; k++) {
        const i = Math.floor(mod(k / 34 + t * 0.055, 1) * b.n); if (o.lyft(i)) continue;
        const v = vid(b, i * b.ds), q = Math.hypot(v.dx, v.dz) || 1, s = (k % 5 - 2) * 1.5, fors = o.fors(i);
        punkt(g, x + v.sx - v.dz / q * s, y + v.sy + v.dx / q * s, fors ? R.vitt[0] : R.vatten[0], fors || Math.abs(v.dx) > Math.abs(v.dz) ? 2 : 1, 1);
      }
      for (let k = 0; k < 7; k++) { const u = mod(k * 0.37 + t * 1.6, 1); punkt(g, x + 47 + (k * 2) % 5, y - 10 + u * 12, k % 2 ? R.vitt[0] : R.vatten[0], 1, 2); }
      punkt(g, x + 45 + Math.floor(t * 6) % 3, y + 3, R.vitt[0], 6, 1);
    }
    for (const p of frLagen(L).sort((a, c) => a.sy - c.sy)) {
      const kor = L.kor && !L.trasig, fors = o.fors(p.i), gupp = L.trasig ? 0 : kor && fors ? Math.round(Math.sin(t * 16 + p.k)) : Math.floor(t * 3 + p.k) % 2, bx = Math.round(x + p.sx), by = Math.round(y + p.sy);
      laggForm(g, frBat(p.k, klamp(Math.floor((ak + 2 - p.k) / 3), 0, 3), p.i * b.ds * TAU * 2 / b.L + p.k), bx, by + gupp);
      if (kor && fors) { const c = Math.floor(t * 11 + p.k) % 2; punkt(g, bx - 8, by + 1 - c, R.vitt[0], 2, 2); punkt(g, bx + 7, by - 1 + c, R.vitt[0], 2, 2); punkt(g, bx - 5, by + 5, R.vitt[0], 10, 1); punkt(g, bx - 9, by - 3 - c, R.vatten[0]); punkt(g, bx + 9, by - 4 + c, R.vatten[0]); }
    }
    const br = frBrygga(arGuld(L));
    if (L.trasig) sned(g, br, x - KANT, y - FR.hojd, 4); else laggBas(g, br, x, y, FR.hojd);
    if (niva(L) >= 5) { vimpel(g, x + 26, y + 32, t, R.rod); vimpel(g, x + 57, y + 32, t + 0.3, R.rod); vimpel(g, x + 50, y - 19, t + 0.1, R.gul); }
    if (L.trasig) lagg(g, lucka(), x + 48, y + 54);
  },
  lampor(g, x, y, t, L) {
    sken(g, 'forsranning', x, y, t, L);
    const o = frInit();
    if (L.trasig) return;
    tanda(g, x, y, FR.lampor, t, { fart: 5 });
    tanda(g, x, y, niva(L) >= 5 ? o.stenlampor : o.stenlampor.filter((_, i) => i % 2 === 0), t, { fart: 3, farger: [0x8ae8ff, 0xffd860] });
    for (let k = 0; k < 5; k++) { const u = mod(k * 0.37 + t * 1.6, 1); punkt(g, x + 47 + (k * 2) % 5, y - 10 + u * 12, 0xc8f4ff, 1, 2); }
  },
  ljus(t, L) { return L.trasig ? [[42, 54, 18, 0xffd890, 0.4]] : [[42, 52, 26, 0xffd890, 0.85], [49, 2, 22, 0x70d8ff, 0.85], [18, 24, 22, 0x60d0f0, 0.6], [68, 42, 18, 0x60d0f0, 0.5], [40, 34, 14, 0xffc878, 0.4]]; },
  ikon() {
    return B('fr:ikon', 24, 24, (P) => {
      P.rect(1, 17, 22, 5, R.vatten[2]); P.rect(1, 17, 22, 1, R.vatten[1]); P.rect(3, 20, 5, 1, R.vatten[0]); P.rect(15, 20, 5, 1, R.vatten[0]);
      const Q = flytt(P, 0, 0); Q.skugga = null; gran(Q, 4, 15, 13); gran(Q, 20, 14, 11);
      klot(P, 12, 14, 9, 4, R.ora); P.ellips(12, 13, 6, 2, R.mork[1]); for (const x of [4, 11, 18]) P.rect(x, 15, 2, 3, R.vitt[0]);
      for (const [x, k] of [[7, 0], [11, 3], [15, 1]]) { P.rect(x, 11, 3, 3, TROJA[k * 2 + 1][1]); P.rect(x, 7, 3, 4, HUD[k][1]); P.rect(x, 7, 3, 1, HAR[k][2]); }
      P.rect(2, 18, 5, 1, R.vitt[0]); P.rect(17, 18, 5, 1, R.vitt[0]); P.px(1, 15, R.vitt[0]); P.px(22, 15, R.vitt[0]); P.px(2, 16, R.vitt[0]); P.px(21, 16, R.vitt[0]);
    });
  },
};

// =====================================================================================================================
// VILDA MUSEN 5 × 3, h40
// =====================================================================================================================
const VM = { fot: [5, 3], hojd: 40 };
VM.perronglampor = [[13, 46], [19, 46], [25, 46], [43, 46], [49, 46], [55, 46]];
function vmInit() {
  if (VM.b) return VM;
  const b = VM.b = bana([[44, 43, 4], [10, 43, 4], [5, 40, 4], [4, 12, 5], [7, 8, 6], [13, 8, 8], [58, 8, 36], [70, 8, 36], [74, 10, 36], [74, 14, 35], [70, 16, 35], [32, 16, 32], [28, 18, 32], [28, 21, 31], [32, 23, 30], [42, 23, 21], [50, 23, 24], [70, 23, 21], [74, 25, 21], [74, 29, 20], [70, 31, 19], [56, 31, 11], [46, 31, 15], [20, 31, 13], [16, 33, 13], [16, 35, 12], [20, 37, 11], [68, 37, 7], [73, 39, 6], [73, 42, 4], [69, 43, 4]], { rak: true });
  VM.lyft = (i) => b.Z[i] < 9 && b.X[i] > 11 && b.X[i] < 59;
  VM.sAv = tidkarta(b, (i) => { const kurva = Math.abs(b.Z[Math.min(b.n - 1, i + 5)] - b.Z[Math.max(0, i - 5)]) > 1.2; return VM.lyft(i) ? 0.75 : kurva ? 0.85 : 0.9 + (38 - b.H[i]) * 0.035; });
  for (let i = 0; i < b.n; i++) if (b.Z[i] > 15.5 && b.X[i] < 56 && b.H[i] > 30) { VM.sTrasig = i * b.ds; break; }
  VM.lampor = []; for (let i = 90; i < b.n - 80; i += 17) VM.lampor.push([b.sx(i), b.sy(i) + 3]);
  return VM;
}
const VM_RAL = [0xffc890, 0xf08a50, 0xd0583a, 0x96382c];
function vmBas(guld) {
  const { b } = vmInit(), ral = guld ? R.gul : VM_RAL, S = R.vitt;
  return bas('vm:bas' + (guld ? ':g' : ''), VM.fot, VM.hojd, (Q) => {
    for (const z of [9, 17, 24, 32, 38]) for (let x = 6; x < 76; x++) Q.px(x, z + 1, SKUGGA, 0.16);
    // varje sträcka för sig, bakifrån och fram, så att rälsen framför täcker stolparna bakom
    const ord = [...Array(b.n).keys()].sort((i, k) => b.Z[i] - b.Z[k]);
    const rader = [[0, 11.5], [11.5, 19.5], [19.5, 27.5], [27.5, 34.5], [34.5, 41], [41, 99]];
    for (let r = 0; r < rader.length; r++) {
      const mina = ord.filter((i) => b.Z[i] >= rader[r][0] && b.Z[i] < rader[r][1]), kol = new Map();
      for (const i of mina) { const sx = b.sx(i); if (!kol.has(sx) || kol.get(sx)[0] > b.sy(i)) kol.set(sx, [b.sy(i), Math.round(b.Z[i]) + 1]); }
      if (r < 5) {
        for (let sx = 14; sx < 75; sx += 10) {
          const k = kol.get(sx); if (!k || k[1] - k[0] < 5) continue;
          if (r === 0) { const n = kol.get(sx + 10); if (n) { for (let yy = k[1] - 10; yy > k[0] + 4; yy -= 10) Q.rect(sx + 1, yy, 10, 1, S[1]); } }
          Q.rect(sx, k[0] + 2, 1, k[1] - k[0], S[0]); Q.rect(sx + 1, k[0] + 2, 1, k[1] - k[0], S[2]); Q.rect(sx - 1, k[1] + 1, 4, 2, R.sten[2]); Q.rect(sx - 1, k[1] + 1, 3, 1, R.sten[0]);
        }
      }
      for (const i of mina) {
        const sx = b.sx(i), sy = b.sy(i), a = Math.max(0, i - 3), c = Math.min(b.n - 1, i + 3), djup = Math.abs(b.Z[c] - b.Z[a]) > Math.abs(b.X[c] - b.X[a]);
        if (djup) { Q.px(sx - 2, sy, ral[0]); Q.px(sx - 1, sy, ral[2]); Q.px(sx, sy, i % 5 < 2 ? S[1] : ral[3]); Q.px(sx + 1, sy, ral[2]); Q.px(sx + 2, sy, ral[1]); }
        else { Q.px(sx, sy - 1, ral[0]); Q.px(sx, sy, ral[1]); Q.px(sx, sy + 1, i % 6 < 2 ? S[1] : ral[3]); Q.px(sx, sy + 2, ral[2]); if (VM.lyft(i) && i % 6 < 3) Q.px(sx, sy, R.mork[1]); }
      }
    }
    // perrongen framför spåret med trappa
    Q.rect(12, 43, 44, 3, R.tra[1]); Q.rect(12, 43, 44, 1, R.tra[0]); for (let xx = 16; xx < 56; xx += 5) Q.rect(xx, 44, 1, 2, R.tra[2]);
    Q.rect(12, 46, 44, 2, R.tra[3]);
    Q.rect(29, 45, 11, 2, R.tra[0]); Q.rect(28, 47, 13, 1, R.tra[1]);
    slackta(Q, VM.lampor); slackta(Q, VM.perronglampor);
  });
}
// skylten: en stor ostbit på två stolpar
const vmOst = (guld) => B('vm:ost' + (guld ? ':g' : ''), 26, 27, (P) => {
  P.rect(5, 14, 2, 12, R.tra[1]); P.rect(5, 14, 1, 12, R.tra[0]); P.rect(18, 14, 2, 12, R.tra[2]);
  for (let x = 0; x < 22; x++) { const y0 = 9 - Math.round(x * 0.36); P.rect(2 + x, y0, 1, 10 - y0, R.gul[0]); P.rect(2 + x, 10, 1, 7, R.gul[1]); P.px(2 + x, 16, R.gul[2]); }
  P.rect(23, 2, 1, 15, R.gul[2]); P.rect(2, 9, 22, 1, guld ? R.vitt[0] : R.gul[1]);
  for (const [x, y, r] of [[6, 13, 1], [12, 12, 1], [18, 13, 2], [17, 5, 1], [11, 8, 0]]) { P.ellips(x, y, r, r, R.gul[2]); P.rect(x - r, y - r, r + 1, 1, R.gul[3]); }
  P.rect(8, 15, 2, 1, R.gul[2]);
});
const VM_MUS = [R.sten, [0xfff8ec, 0xf0e4cc, 0xd8c8ac, 0xb09a84], [0xe8c8a0, 0xc09468, 0x966a48, 0x6c4a34]];
const vmMus = (i, n, yaw, pitch) => {
  const f = VM_MUS[i], ro = [R.rosa[1], R.rosa[1], R.rosa[2]], d = [
    ['e', -0.6, 0, 2.8, 6, 3.2, 2.5, f], ['e', 5, 0, 3, 2.8, 2.2, 2.2, f], ['e', 8, 0, 2.6, 0.9, 0.9, 0.9, ro],
    ['e', 3, -2.6, 6.6, 1.9, 1.3, 2.1, f], ['e', 3, 2.6, 6.6, 1.9, 1.3, 2.1, f], ['e', 3.4, -3.3, 6.6, 1.2, 1, 1.3, ro], ['e', 3.4, 3.3, 6.6, 1.2, 1, 1.3, ro],
    ['e', 6.2, -1.7, 4, 0.7, 0.7, 0.8, [R.mork[3]]], ['e', 6.2, 1.7, 4, 0.7, 0.7, 0.8, [R.mork[3]]],
    ['b', -5, -3.2, 0, 4, 3.2, 1, [R.rod[1], R.rod[2], R.rod[3]]],
    ['e', -2.8, 0, 4.8, 2.4, 1.6, 0.8, [R.rod[2], R.rod[3]]],
    ['b', -8, -0.5, 2.4, -6, 0.5, 3.4, ro], ['b', -9, -0.5, 3.4, -8, 0.5, 5.6, ro],
  ];
  if (n > 0) d.push(['e', -1.4, 0, 5.4, 1.3, 1.6, 1.4, TROJA[(i * 3 + 1) % 8]], ...formHuvud(-1.4, 0, 8, i, 1.6));
  if (n > 1) d.push(['e', -4.6, 0, 5.2, 1.3, 1.6, 1.4, TROJA[(i * 3 + 4) % 8]], ...formHuvud(-4.6, 0, 7.6, i + 3, 1.6));
  return form(`mus${i}:${n}`, d.map(([typ, ...v]) => [typ, ...v.slice(0, 6).map((q) => q * 0.88), v[6]]), yaw, pitch, 29);
};
// musen från sidan (nosen åt höger), vriden efter backen. Den syns mest, så den är ritad punkt för punkt.
const MUS_RAD = [
  '..........lmm.......', '.........lmmmm......', '.........mPPpd......', '.........mPPpd......', 'p.llllmmmmPpdmm.....', 'p.lmmmmmmmddmmEm....',
  'pplmmmmmmmmmmmEmmm..', '..mmmmmmmmmmmmmmmN..', '..dmmmmmmmmmmmdddd..', '..drrrrrrrrrrrr.....', '...qqqqqqqqqqq......', '....k......k........',
];
const vmMusSida = (i, n, pitch) => {
  const pi = klamp(Math.round(pitch / (Math.PI / 12)), -4, 4), N = 29, m = 14;
  return B(`mus:sida:${i}:${n}:${pi}`, N, N, (P) => {
    const f = VM_MUS[i], K = A().Pix(20, 14), T = { l: f[0], m: f[1], d: f[2], P: R.rosa[1], p: R.rosa[2], N: R.rosa[2], E: R.mork[3], r: R.rod[1], q: R.rod[3], k: R.mork[2] };
    MUS_RAD.forEach((rad, y) => [...rad].forEach((c, x) => { if (T[c] != null) K.px(x, y + 2, T[c]); }));
    for (let k = 0; k < n; k++) {
      const x = 6 - k * 4, h = HUD[((i + k * 3) * 3 + 1) % 5], tr = TROJA[(i * 3 + 1 + k * 3) % 8];
      K.rect(x, 5, 3, 2, tr[1]); K.px(x, 5, tr[0]); K.rect(x, 2, 3, 3, h[1]); K.px(x + 2, 3, h[0]); K.rect(x, 1, 3, 1, HAR[((i + k * 3) * 5 + 2) % 6][2]); K.px(x, 2, HAR[((i + k * 3) * 5 + 2) % 6][2]);
    }
    const a = -pi * Math.PI / 12, c = Math.cos(a), q = Math.sin(a);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x - m, v = y - m, col = K.get(Math.floor(9.5 + u * c + v * q), Math.floor(12.5 - u * q + v * c)); if (col >= 0) P.px(x, y, col); }
  });
};
function vmLagen(L) {
  const o = vmInit();
  if (L.trasig) return [{ k: 0, ...vid(o.b, o.sTrasig) }, { k: 1, ...vid(o.b, 10) }, { k: 2, ...vid(o.b, -8) }];
  return vagnar(o.sAv, L, 3, 14, 0.15).map((s, k) => ({ k, ...vid(o.b, s + 26) }));
}
SPRITES.vildamusen = {
  fot: VM.fot, hojd: VM.hojd,
  rita(g, x, y, t, L) {
    vmInit();
    laggBas(g, vmBas(arGuld(L)), x, y, VM.hojd);
    const ost = vmOst(arGuld(L)), ak = L.trasig ? 0 : L.akare || 0;
    for (const p of vmLagen(L).sort((a, c) => a.z - c.z)) {
      const trasig = L.trasig && p.k === 0;
      const n = klamp(Math.floor((ak + 2 - p.k) / 3), 0, 2), mx = Math.round(x + p.sx), my = Math.round(y + p.sy), lut = p.pitch + (trasig ? -0.35 : 0);
      if (Math.abs(p.dz) < Math.abs(p.dx)) lagg(g, vmMusSida(p.k, n, lut), mx - 14, my - 14, p.dx < 0);
      else laggForm(g, vmMus(p.k, n, p.yaw, lut), mx, my - 1);
    }
    if (L.trasig) sned(g, ost, x + 55, y + 22, 4); else lagg(g, ost, x + 55, y + 22);
    vimpel(g, x + 66, y - 34, t, R.gul);
    if (niva(L) >= 5) { vimpel(g, x + 14, y + 36, t, R.rod); vimpel(g, x + 53, y + 36, t + 0.2, R.rod); vimpel(g, x + 29, y - 22, t + 0.4, R.rosa); }
    if (L.trasig) lagg(g, lucka(), x + 14, y + 38);
  },
  lampor(g, x, y, t, L) {
    sken(g, 'vildamusen', x, y, t, L);
    if (L.trasig) return;
    const o = vmInit();
    tanda(g, x, y, niva(L) >= 5 ? o.lampor : o.lampor.filter((_, i) => i % 3 !== 2), t, { fart: 7, farger: [0xffd860, 0xff9a60, 0xffd860] });
    tanda(g, x, y, [[58, 37], [62, 37], [66, 37], [70, 37], [74, 37], [78, 37]], t, { fart: 4 });
    tanda(g, x, y, VM.perronglampor, t, { fart: 3 });
  },
  ljus(t, L) {
    if (L.trasig) return [[36, 42, 18, 0xffd890, 0.4]];
    const p = vmLagen(L)[0];
    return [[34, 42, 26, 0xffd890, 0.8], [66, 32, 20, 0xffe070, 0.8], [62, -18, 24, 0xffa860, 0.7], [34, 4, 24, 0xffa860, 0.55], [p.sx, p.sy, 11, 0xfff0b0, 0.6]];
  },
  ikon() {
    return B('vm:ikon', 24, 24, (P) => {
      const f = R.sten;
      P.rect(1, 18, 22, 1, VM_RAL[1]); P.rect(1, 19, 22, 1, VM_RAL[3]); P.rect(4, 20, 2, 3, R.vitt[1]); P.rect(17, 20, 2, 3, R.vitt[1]);
      klot(P, 10, 13, 8, 4, f); klot(P, 18, 14, 4, 3, f); P.rect(22, 14, 1, 2, R.rosa[1]); P.rect(19, 12, 2, 2, R.mork[3]); P.px(19, 12, R.vitt[0]);
      P.ellips(14, 7, 3, 3, f[1]); P.ellips(14, 7, 2, 2, R.rosa[1]); P.rect(12, 4, 3, 1, f[0]);
      P.rect(4, 16, 14, 2, R.rod[1]); P.rect(4, 17, 14, 1, R.rod[3]); P.linje(1, 12, 1, 8, R.rosa[2]); P.px(2, 13, R.rosa[2]);
      P.rect(6, 6, 4, 4, HUD[0][1]); P.rect(6, 5, 4, 2, R.gul[2]); P.rect(5, 10, 6, 2, R.bla[1]); P.px(9, 8, R.mork[2]);
    });
  },
};

export { SPRITES };
