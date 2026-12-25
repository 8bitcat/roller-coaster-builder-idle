// Säsongens motiv (Drömgården-stilen, se GRAFIK.md): jul (glöggstånd, isbana), regn (paraplystånd), påsk (påskägg, påskris,
// hönshus), midsommar (midsommarstång, jordgubbsstånd), halloween (häxkittel, spökträd, godisbod) och sagan (svamphus).
// Samma upplägg som standB.js: grundbilden ritas en gång per läge och sparas. Det som rör sig läggs på i liv().
// Bilden är fotytan + 4 punkter på var sida och läggs på (x − 4, y − hojd). Alla rörelser följer t.
import { R, HUD, A, bildAv, lagg, ruta, markskugga, punkt } from './hjalp.js';

const INNE = 0x5c3a30, INNE2 = 0x48282a, GLIMT = 0x4a2430, OGA = 0x3a2420;     // INNE, INNE2 och GLIMT lyser på natten
const SNO = [0xfffcf4, 0xe6eef4, 0xc2d2e4, 0x94aac8];
const KOPPAR = [0xffcc94, 0xe29458, 0xb8663c, 0x7e3e2c];
const PEPPAR = [0xe0a060, 0xb87038, 0x8a4c28, 0x66341e];
const GRAN = [0x8cc070, 0x549a50, 0x347444, 0x24543a, 0x1c4030];
const PUMPA = [0xffc070, 0xf6943c, 0xd86c28, 0xa84a20];
const JARN = [0x8a84a0, 0x5c5674, 0x403a56, 0x2c263c];
const BARK = [0x9c8494, 0x74606e, 0x544250, 0x3a2c38];
const SLEM = [0xe0ff90, 0xa0e850, 0x60b838, 0x3a8034];
const VIT = [R.vitt[0], R.vitt[0], R.vitt[1], R.vitt[2]];
const KRUKA = [0xf4a878, 0xd47c50, 0xac5838, 0x7c3c2c];
const KUL = [0xff7a68, 0xffd850, 0x78d8ff, 0x90f088, 0xff98d8];                 // färgade lampor
const TAU = Math.PI * 2;
const hash = (...a) => A().hash(...a);
const varv = (n, m) => (((n | 0) % m) + m) % m;
const brak = (n) => ((n % 1) + 1) % 1;
const mix = (a, b, t) => A().mix(a, b, t);

// ---------- hjälpare ----------
function pa(g, x, y, c, al, w = 1, h = 1) { const a0 = g.globalAlpha; g.globalAlpha = a0 * Math.max(0, al); punkt(g, x, y, c, w, h); g.globalAlpha = a0; }
function lampa(P, x, y, lp, c) { P.px(x, y, R.lampaAv[0]); lp.push([x, y, lp.length, c]); }
function rund(P, x, y, w, r) { for (let i = 0; i < w; i++) { const u = (i + 0.5) / w; P.px(x + i, y, u < 0.22 ? r[0] : u < 0.62 ? r[1] : u < 0.87 ? r[2] : r[3]); } }
function klot(P, cx, cy, rx, ry, r) {
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    if ((x * x) / (rx * rx + 0.5) + (y * y) / (ry * ry + 0.5) > 1) continue;
    const v = -0.62 * x / (rx || 1) - 0.72 * y / (ry || 1);
    P.px(cx + x, cy + y, v > 0.42 ? r[0] : v > -0.38 ? r[1] : v > -0.8 || r[3] === undefined ? r[2] : r[3]);
  }
}
// en sak med egen kontur ovanpå det som redan är ritat (sned > 0 = trasig, lutar åt höger)
function sak(P, x, y, w, h, f, sned = 0) {
  const S = A().Pix(w, h); f(S); S.kontur();
  const cx = w / 2 - 0.5, co = Math.cos(sned), si = Math.sin(sned), m = sned ? 3 : 0;
  for (let j = -m; j < h + m; j++) for (let i = -m; i < w + m; i++) {
    const dx = i - cx, dy = j - (h - 1), c = S.get(Math.round(cx + dx * co + dy * si), Math.round(h - 1 - dx * si + dy * co));
    if (c >= 0) P.px(x + i, y + j, c);
  }
}
function rader(P, x, y, rad, pal) { rad.forEach((s, j) => { for (let i = 0; i < s.length; i++) { const c = pal[s[i]]; if (c !== undefined) P.px(x + i, y + j, c); } }); }
function flikar(P, x0, y, n, farger, lp) {
  for (let k = 0; k < n; k++) { const r = farger[k % farger.length], x = x0 + k * 4; P.rect(x, y, 4, 1, r[2]); P.rect(x + 1, y + 1, 3, 1, r[2]); P.px(x + 2, y + 2, r[2]); }
  for (let k = 0; k <= n; k++) lampa(P, x0 + k * 4, y + 1, lp);
}
const kant = (gu) => (gu ? R.gul : R.tra);                       // från nivå 10 är diskens kant av guld
function skiva(P, x, y, w, K) { P.rect(x, y, w, 1, K[0]); P.rect(x, y + 1, w, 1, K[2]); P.px(x, y, R.papper[0]); P.px(x + w - 1, y + 1, K[3]); }
function luckaP(P, x, y, w, h) { P.rect(x, y, w, h, INNE); P.rect(x, y, w, 2, INNE2); }
function stolpar(P, x, y, w, h, r) { P.rect(x, y, 2, h, r[1]); P.rect(x, y, 1, h, r[0]); P.rect(x + w - 2, y, 2, h, r[2]); P.rect(x + w - 1, y, 1, h, r[3]); }
function jalusi(P, x, y, w, h, r = R.metall, lut = 0.16) {       // trasig: jalusin hänger på sned med en lapp på
  P.rect(x, y, w, h, INNE2);
  for (let i = 0; i < w; i++) {
    const n = Math.round(h - 4 + i * lut);
    for (let j = 0; j < Math.min(h, n); j++) P.px(x + i, y + j, (j - Math.round(i * lut) + 60) % 4 === 3 ? r[2] : r[1]);
    P.px(x + i, y + Math.max(0, Math.round(i * lut) - 1), r[0]); if (n < h) { P.px(x + i, y + n - 1, r[0]); P.px(x + i, y + n, r[3]); }
  }
  const lx = x + (w >> 1) - 2, ly = y + (h >> 1) - 2;
  P.rect(lx, ly, 5, 4, R.papper[0]); P.px(lx + 4, ly + 3, R.papper[2]); P.px(lx + 1, ly + 1, R.rod[1]); P.px(lx + 3, ly + 1, R.rod[1]); P.px(lx + 2, ly + 2, R.rod[1]);
}
function anga(g, x, y, t, n, h, fart = 0.5, c = R.vitt[0], al = 0.85) {
  for (let i = 0; i < n; i++) {
    const p = brak(t * fart + i / n), dx = Math.round(Math.sin(p * 5 + i * 2.3) * 1.6);
    pa(g, x + dx, y - Math.round(p * h), c, al * (1 - p * p), p < 0.25 ? 1 : 2, p < 0.5 ? 2 : 1);
  }
}
function glimt(g, x, y, c, al = 0.45) { pa(g, x - 1, y, c, al, 3, 1); pa(g, x, y - 1, c, al, 1, 3); punkt(g, x, y, mix(c, 0xffffff, 0.65)); }

// en liten figur 11 × 16, fötterna på rad 13. dir 0 ner, 1 upp, 3 höger (vänster = spegelvänd), steg 0/1
// f = { hatt | krans, har, hud, topp, ner, halsduk, skridsko, kjol, vante }
function figurP(P, dir, steg, f) {
  const h = f.hud, T = f.topp, N = f.ner, sko = f.skridsko ? R.metall : R.tra.slice(2);
  // ben
  if (dir === 3) {
    if (f.kjol) { P.rect(3, 9, 5, 2, N[1]); P.px(3, 9, N[0]); P.rect(2, 11, 7, 1, N[2]); P.px(steg ? 3 : 4, 12, h[1]); P.px(steg ? 7 : 6, 12, h[2]); P.rect(steg ? 2 : 4, 13, 2, 1, sko[1]); P.rect(steg ? 7 : 6, 13, 2, 1, sko[1]); }
    else if (steg) { P.rect(5, 10, 2, 3, N[1]); P.px(6, 11, N[2]); P.px(3, 10, N[1]); P.px(4, 10, N[1]); P.px(2, 11, N[2]); P.px(3, 11, N[1]); P.rect(5, 13, 3, 1, sko[1]); P.px(1, 12, sko[1]); P.px(1, 11, sko[0]); }
    else { P.rect(3, 10, 2, 3, N[1]); P.rect(6, 10, 2, 3, N[2]); P.rect(2, 13, 3, 1, sko[1]); P.rect(6, 13, 3, 1, sko[1]); }
  } else if (f.kjol) { P.rect(3, 9, 5, 1, N[1]); P.rect(2, 10, 7, 1, N[1]); P.px(2, 10, N[0]); P.rect(2, 11, 7, 1, N[2]); P.px(4, 12, h[1]); P.px(6, 12, h[2]); P.px(steg ? 3 : 4, 13, sko[1]); P.px(steg ? 6 : 7, 13, sko[1]); }
  else { P.rect(3, 10, 2, steg ? 2 : 3, N[1]); P.rect(6, 10, 2, steg ? 3 : 2, N[2]); P.rect(3, steg ? 12 : 13, 2, 1, sko[1]); P.rect(6, steg ? 13 : 12, 2, 1, sko[1]); }
  // kropp och armar
  P.rect(3, 7, 5, f.kjol ? 2 : 3, T[1]); P.rect(3, 7, 1, 2, T[0]); P.rect(7, 7, 1, f.kjol ? 2 : 3, T[2]);
  if (dir === 3) { P.rect(4, 8, 2, 1, T[2]); P.px(8, 7 + steg, T[1]); P.px(9, 7 + steg, f.vante || h[1]); P.px(2, 8, T[1]); P.px(1, 8 + steg, f.vante || h[1]); }
  else { P.px(2, 8 - steg, T[1]); P.px(1, 8 - steg * 2, f.vante || h[1]); P.px(8, 7 + steg, T[2]); P.px(9, 6 + steg * 2, f.vante || h[1]); }
  // huvud
  P.rect(3, 3, 5, 4, dir === 1 ? f.har : h[1]);
  if (dir === 0) { P.px(4, 4, OGA); P.px(6, 4, OGA); P.px(3, 5, h[0]); P.px(7, 6, h[2]); P.px(3, 3, f.har); P.px(7, 3, f.har); }
  if (dir === 3) { P.rect(3, 3, 2, 3, f.har); P.px(6, 4, OGA); P.px(7, 6, h[2]); P.px(8, 5, h[1]); }
  if (f.hatt) { P.rect(3, 1, 5, 2, f.hatt[1]); P.rect(3, 1, 2, 1, f.hatt[0]); P.rect(3, 3, 5, 1, f.hatt[2]); P.px(5, 0, R.vitt[0]); }
  if (f.krans) { P.rect(3, 1, 5, 1, f.har); P.rect(3, 2, 5, 1, R.gras[2]); P.px(3, 2, R.vitt[0]); P.px(5, 2, R.gul[1]); P.px(7, 2, R.rosa[1]); P.px(4, 1, R.gras[1]); P.px(6, 1, R.vitt[0]); }
  if (f.halsduk) { P.rect(3, 7, 5, 1, f.halsduk[1]); if (dir === 3) { P.px(2, 7, f.halsduk[1]); P.px(1, 6 + steg, f.halsduk[2]); } else P.px(6, 8, f.halsduk[2]); }
}
// en gran. by = marken. lamporna läggs i lp
function granP(P, cx, by, h, w, sno, lp) {
  P.rect(cx - 1, by - 3, 2, 4, R.tra[3]); P.px(cx - 1, by - 2, R.tra[2]);
  const n = 3, d = (h - 3) / n;
  for (let v = n - 1; v >= 0; v--) {
    const y0 = Math.round(by - h + v * d * 0.92), y1 = Math.round(by - h + (v + 1) * d + 1), W = w * (0.5 + 0.25 * v), bred = (y) => Math.max(1, Math.round((y - y0 + 1) / (y1 - y0 + 1) * W));
    for (let y = y0; y <= y1; y++) {
      const hw = bred(y);
      for (let x = -hw; x < hw; x++) {
        if (y === y1 && (x + hw) % 3 === 0) continue;
        const u = (x + 0.5) / hw; let c = u < -0.4 ? GRAN[1] : u < 0.35 ? GRAN[2] : GRAN[3];
        if (y >= y1 - 1) c = u < 0.1 ? GRAN[3] : GRAN[4];
        P.px(cx + x, y, c);
      }
    }
    if (sno) for (let y = y0; y < y1 - 1; y++) { const hw = bred(y), k = (y - y0) % 2; P.rect(cx - hw, y, y === y0 ? 2 : k + 2, 1, y === y0 ? SNO[0] : SNO[k]); if (k) P.px(cx + hw - 1, y, SNO[1]); }
    if (lp) for (const q of [-0.55, 0.1, 0.65]) { const hw = (y1 - y0 - 1) / (y1 - y0 + 1) * W; lp.push([Math.round(cx - 0.5 + q * hw), y1 - 2 + (Math.abs(q) < 0.3 ? 1 : 0), lp.length, KUL[lp.length % 5]]); }
  }
}

// ---------- de stora sakerna (används också i ikonerna) ----------
const JORDG = [4, 6, 7, 7, 7, 7, 7, 6, 6, 5, 5, 4, 3, 2, 1];
const STOR = {
  kittel(P) {                                                    // 21 × 17: kopparkitteln
    for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI; P.px(10 - Math.cos(a) * 8, 6 - Math.sin(a) * 5, i < 9 ? R.metall[1] : R.metall[2]); }
    [9, 9, 9, 9, 9, 8, 8, 7, 5].forEach((b, j) => rund(P, 10 - b, 7 + j, b * 2 + 1, KOPPAR));
    P.ellips(10, 6, 9, 2, KOPPAR[1]); P.rect(5, 4, 9, 1, KOPPAR[0]); P.ellips(10, 6, 7, 1, R.rod[3]); P.rect(5, 6, 6, 1, R.rod[2]); P.px(7, 6, R.rod[0]); P.px(12, 6, R.ora[1]); P.px(13, 7, R.ora[1]);
    P.rect(2, 9, 17, 1, KOPPAR[2]); P.rect(3, 9, 3, 1, KOPPAR[0]); for (const x of [3, 7, 11, 15]) P.px(x + 1, 11, KOPPAR[3]);
    P.rect(4, 11, 1, 3, 0xffe8c4);
    P.linje(13, 5, 17, 1, R.tra[1]); P.linje(14, 5, 18, 1, R.tra[3]);
  },
  jordgubbe(P) {                                                 // 17 × 20
    JORDG.forEach((b, j) => { for (let x = -b; x <= b; x++) { const u = x / (b + 0.5), v = -0.6 * u - 0.7 * (j / 7 - 1); P.px(8 + x, 4 + j, v > 0.62 ? R.rod[0] : v > -0.35 ? 0xe84848 : v > -0.85 ? R.rod[2] : R.rod[3]); } });
    for (const [x, y] of [[4, 8], [8, 7], [12, 8], [2, 11], [6, 11], [10, 11], [14, 11], [8, 14], [4, 14], [12, 14], [7, 17]]) { P.px(x, y, R.gul[0]); P.px(x, y + 1, R.rod[2]); }
    for (const [x, y, w] of [[3, 4, 11], [2, 5, 3], [6, 5, 5], [12, 5, 3], [1, 6, 2], [7, 6, 3], [14, 6, 2]]) P.rect(x, y, w, 1, y === 4 ? R.gras[1] : R.gras[2]);
    P.rect(4, 3, 9, 1, R.gras[1]); P.rect(4, 3, 5, 1, R.gras[0]); P.rect(8, 1, 2, 3, R.gras[3]); P.px(8, 1, R.gras[1]);
  },
  // ett uppfällt paraply: halva bredden b, höjden n. farger = ramper, vad = antal våder
  paraply(P, cx, y, b, n, farger, vad = 8, flik = 2) {
    for (let j = 0; j < n + flik; j++) {
      const q = Math.min(1, (j + 0.6) / n), hw = b * Math.sqrt(1 - (1 - q) * (1 - q));
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const u = Math.max(-1, Math.min(1, (x - cx) / (hw + 0.4))), f = (Math.asin(u) / Math.PI + 0.5) * vad, k = Math.min(vad - 1, Math.floor(f)), r = farger[k % farger.length], m = f - k;
        if (j >= n && Math.abs(m - 0.5) > (j === n ? 0.42 : 0.22)) continue;     // bågarna i kanten
        let s = u < 0.45 ? 1 : 2;
        if (q < 0.62 && u > -0.72 && u < -0.1) s = 0; if (j >= n - 1) s = Math.min(3, s + 1); if (u > 0.86) s = 3;
        if (m > 0.86 && b > 9) s = Math.min(3, s + 1);
        P.px(x, y + j, r[s]);
      }
    }
  },
  pumpa(P, cx, cy, rx, ry, vad = 7) {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
      const ny = y / (ry + 0.3), hw = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(ny), 2.5))) * (rx + 0.3); if (Math.abs(x) > hw) continue;
      const u = x / (hw + 0.4), f = (Math.asin(u) / Math.PI + 0.5) * vad, m = f - Math.floor(f);
      let s = m < 0.3 ? 0 : m < 0.72 ? 1 : 2; if (ny > 0.55 || u > 0.7) s++; if (ny > -0.2 && s === 0 && u > 0) s = 1; if (m > 0.86) s = 3;
      P.px(cx + x, cy + y, PUMPA[Math.min(3, s)]);
    }
  },
};
function klubba(P, x, y, h, r, i) {                              // godisklubba: skivan 7 × 7 med en virvel
  P.rect(x, y + 3, 1, h, R.vitt[1]);
  for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) {
    const d = Math.sqrt(a * a + b * b); if (d > 3.3) continue;
    const v = varv(Math.floor((Math.atan2(b, a) / TAU + d * 0.14 + i * 0.2) * 6), 2); P.px(x + a, y + b, v ? (a + b > 2 ? R.vitt[1] : R.vitt[0]) : a + b < -1 ? r[0] : r[1]);
  }
}
function pepparkaka(P, x, y) {                                   // en gubbe 7 × 8
  rader(P, x, y, ['..aab..', '..eae..', '..abb..', 'aawwabb', '..aab..', '..awb..', '.aa.bb.', '.a...b.'], { a: PEPPAR[1], b: PEPPAR[2], e: OGA, w: R.vitt[0] });
}

// =====================================================================================================================
// STÅNDEN. x räknas i bilden (4 punkter marginal), y från motivets topp
// =====================================================================================================================
const DEF = {
  // ---------------------------------------------------------------- glöggståndet
  glogg: {
    fot: [2, 1], hojd: 38, upp: 5, sk: [[16, 15, 19, 4]], fl: [[33, 11], [6, 11]], bottenlampor: true,
    ljus: [[16, 16, 24, 0xffd890, 0.9], [16, -28, 12, 0xffb070, 0.5], [16, 4, 17, 0xffc070, 0.5], [35, -6, 9, 0xffc060, 0.8]],
    bygg(P, s) {
      const { tr, K, lp } = s;
      luckaP(P, 6, 26, 28, 14);
      if (tr) jalusi(P, 8, 26, 24, 14, R.rod, 0.24); else {
        // hyllan med muggar och ljusstake
        P.rect(8, 31, 24, 1, R.tra[1]);
        [R.rod, R.vitt, R.rod, R.vitt].forEach((c, i) => { const x = 9 + i * 4; P.rect(x, 28, 3, 3, c[1]); P.px(x, 28, c[0]); P.rect(x + 2, 29, 1, 2, c[2]); });
        P.rect(26, 30, 6, 1, R.gul[2]); for (const x of [26, 28, 30]) { P.rect(x, 28, 1, 2, R.vitt[0]); P.px(x, 27, R.gul[1]); }
        // disken: pepparkaksgubbar och ett fat med hjärtan
        pepparkaka(P, 8, 32); pepparkaka(P, 16, 32);
        P.rect(24, 38, 8, 2, R.vitt[1]); P.rect(24, 38, 8, 1, R.vitt[0]);
        for (const [x, y] of [[24, 36], [28, 36], [26, 33]]) { P.px(x, y, PEPPAR[0]); P.px(x + 2, y, PEPPAR[1]); P.rect(x, y + 1, 3, 1, PEPPAR[1]); P.px(x + 1, y + 2, PEPPAR[2]); P.px(x + 1, y + 1, R.vitt[0]); }
      }
      stolpar(P, 5, 25, 30, 16, VIT);
      // timmerväggen: liggande stockar och vita knutar
      for (let j = 0; j < 4; j++) { const y = 42 + j * 3; P.rect(5, y, 30, 1, R.rod[1]); P.rect(5, y + 1, 30, 1, R.rod[2]); P.rect(5, y + 2, 30, 1, R.rod[3]); P.rect(7 + j * 5, y, 5, 1, R.rod[0]); }
      for (const x of [5, 32]) for (let j = 0; j < 4; j++) { const y = 42 + j * 3; P.rect(x, y, 3, 2, x > 9 ? R.vitt[1] : R.vitt[0]); P.rect(x, y + 2, 3, 1, R.vitt[2]); }
      // ett vitt hjärta och en girlang av granris
      rader(P, 16, 46, ['.ww.ww.', 'wwwwwwv', 'wwwwwvv', '.wwwvv.', '..wvv..', '...v...'], { w: R.vitt[0], v: R.vitt[2] });
      for (let i = 0; i < 24; i++) { const x = 8 + i, y = 42 + Math.round(Math.abs(Math.sin(i / 24 * TAU)) * 2); P.px(x, y, GRAN[1 + (i % 2)]); P.px(x, y + 1, GRAN[2 + (i % 2)]); if (i % 6 === 3) P.px(x, y + 1, R.gul[1]); }
      for (let i = 0; i < 9; i++) P.rect(4 + i * 4 - (i % 2), 52, 4, 1, SNO[i % 3 ? 1 : 0]); P.rect(3, 53, 34, 1, SNO[1]); P.rect(28, 53, 9, 1, SNO[2]);
      skiva(P, 4, 40, 32, K);
      // taket: snötäcke med vågig kant, bruna spån under
      for (let j = 0; j < 13; j++) {
        const hw = 12 + Math.min(5.5, j * 0.62);
        for (let x = Math.ceil(19.5 - hw); x <= Math.floor(19.5 + hw); x++) {
          const u = (x - 19.5) / hw, bryt = 7 + Math.round(Math.sin(x * 0.75) * 1.3 + Math.sin(x * 0.31 + 1));
          if (j <= bryt) P.px(x, 13 + j, j === bryt || u > 0.78 ? SNO[2] : j < 4 || u < -0.3 ? SNO[0] : SNO[1]);
          else P.px(x, 13 + j, j === 12 ? (s.gu ? R.gul[1] : R.tra[3]) : (x + (j >> 1) * 2) % 4 === 0 ? R.tra[3] : u < 0 ? R.tra[1] : R.tra[2]);
        }
      }
      // ljusslingan med istappar emellan
      for (let k = 0; k <= 8; k++) { lampa(P, 4 + 4 * k, 26, lp, k % 2 ? KUL[0] : undefined); if (k < 8) { P.px(6 + 4 * k, 26, SNO[1]); if (k % 2) P.px(6 + 4 * k, 27, SNO[2]); } }
      // lyktan på sin krok till höger
      sak(P, 33, 27, 7, 9, (S) => { S.rect(3, 1, 1, 1, JARN[1]); S.rect(1, 2, 5, 1, JARN[1]); S.rect(1, 3, 5, 4, R.gul[1]); S.rect(2, 3, 2, 3, R.gul[0]); S.rect(1, 7, 5, 1, JARN[2]); });
      sak(P, 9, 0, 21, 17, STOR.kittel, tr ? 0.18 : 0);
      if (!tr) { P.rect(9, 15, 5, 1, SNO[0]); P.rect(26, 15, 4, 1, SNO[1]); P.rect(12, 16, 16, 1, SNO[0]); }
      s.lys.push([6, 26, 28, 16], [9, 0, 21, 16], [33, 29, 7, 6]); s.sken.push([2, 13, 36, 14], [5, 42, 30, 6]);
    },
    liv(g, bx, by, t, L) {
      anga(g, bx + 15, by + 3, t, 4, 8, 0.45); anga(g, bx + 20, by + 3, t + 0.8, 4, 8, 0.45);
      const b = Math.floor(t * 4) % 4; punkt(g, bx + 14 + b * 3, by + 6, R.rod[0]);
      if (L.kor) anga(g, bx + 18, by + 28, t, 3, 4, 0.9, R.vitt[0], 0.6);
      const f = Math.floor(t * 7); [26, 28, 30].forEach((x, i) => { if ((f + i) % 3) punkt(g, bx + x, by + 27, R.gul[0]); });
    },
    ikon(P) { miniBod(P, VIT, R.rod, R.rod); P.rect(3, 14, 18, 2, SNO[0]); P.rect(2, 16, 20, 1, SNO[1]); sak(P, 1, -1, 21, 17, STOR.kittel); },
  },
  // ---------------------------------------------------------------- paraplyståndet
  paraply: {
    fot: [2, 1], hojd: 38, sk: [[16, 15, 18, 4]], fl: [[34, 9], [5, 9]], bottenlampor: true,
    ljus: [[16, 16, 24, 0xffd890, 0.9], [16, -20, 18, 0xffc0d0, 0.6], [16, 2, 17, 0xffd890, 0.5]],
    bygg(P, s) {
      const { tr, K, lp } = s, SP = [R.rod, R.gul, R.mynta, R.lila, R.ora, R.bla];
      luckaP(P, 7, 21, 26, 21);
      if (tr) jalusi(P, 9, 26, 22, 16, R.turkos, 0.24); else {
        // hopfällda paraplyer som hänger på en stång
        P.rect(8, 25, 24, 1, R.metall[1]);
        SP.forEach((c, i) => { const x = 8 + i * 4 + (i > 2 ? 1 : 0); P.rect(x + 1, 25, 1, 3, R.tra[1]); P.px(x, 27, R.tra[1]); P.rect(x, 28, 3, 5, c[1]); P.rect(x, 28, 1, 5, c[0]); P.rect(x + 2, 29, 1, 4, c[2]); P.rect(x, 30, 3, 1, c[2]); P.rect(x + 1, 33, 1, 3, c[1]); P.px(x + 1, 36, R.metall[1]); });
      }
      // stången i mitten
      P.rect(19, 21, 2, 21, R.tra[1]); P.rect(19, 21, 1, 21, R.tra[0]); P.rect(20, 22, 1, 20, R.tra[3]);
      stolpar(P, 6, 21, 28, 21, R.turkos);
      // fronten med regndroppar
      P.rect(5, 44, 30, 10, R.turkos[1]); P.rect(5, 44, 30, 1, R.turkos[3]); P.rect(5, 45, 1, 8, R.turkos[0]); P.rect(33, 45, 2, 8, R.turkos[2]); P.rect(5, 52, 30, 1, R.turkos[2]); P.rect(5, 53, 30, 1, R.turkos[3]);
      for (const [x, y] of [[8, 46], [31, 46], [11, 48], [28, 48]]) { P.rect(x, y - 1, 1, 2, R.vitt[0]); P.rect(x - 1, y + 1, 3, 2, R.vitt[0]); P.px(x + 1, y + 2, R.bla[0]); P.px(x, y + 3, R.vitt[1]); }
      skiva(P, 4, 42, 32, K);
      // korgen framför disken, full av paraplyer med krokar
      sak(P, 13, 37, 15, 18, (S) => {
        [[2, 3, 0], [5, 2, 5], [8, 3, 1], [11, 2, 3]].forEach(([x, y, i]) => { const c = SP[i]; S.rect(x + 1, y - 1, 1, 4, R.tra[1]); S.px(x, y - 1, R.tra[1]); S.px(x, y, R.tra[1]); S.rect(x, y + 3, 3, 8, c[1]); S.rect(x, y + 3, 1, 8, c[0]); S.rect(x + 2, y + 3, 1, 8, c[2]); });
        for (let j = 0; j < 7; j++) for (let x = 1; x < 14; x++) S.px(x, 10 + j, j === 0 ? R.tra[0] : j === 6 ? R.tra[3] : (x + (j >> 1) * 2) % 4 < 2 ? R.tra[1] : R.tra[2]);
      });
      // jätteparaplyet är taket
      sak(P, -1, 0, 42, 25, (S) => {
        S.rect(20, 1, 2, 4, R.gul[1]); S.rect(20, 1, 1, 3, R.gul[0]); STOR.paraply(S, 20.5, 4, 18.4, 17, [R.rod, VIT], 8, 2);
        if (s.gu) for (let x = 1; x < 41; x++) for (let y = 18; y < 24; y++) if (S.get(x, y) >= 0 && S.get(x, y + 1) < 0) { S.px(x, y, R.gul[1]); break; }
      }, tr ? 0.1 : 0);
      if (!tr) for (const x of [2, 7, 13, 20, 26, 32, 37]) lampa(P, x, 19, lp);
      s.lys.push([7, 26, 26, 17], [13, 37, 15, 17]); s.sken.push([0, 0, 40, 25]);
    },
    liv(g, bx, by, t) {                                          // droppar rinner längs paraplyets kant
      for (let i = 0; i < 2; i++) { const p = brak(t * 0.35 + i * 0.5); if (p < 0.6) { const x = 19.5 + (i ? 1 : -1) * (4 + p / 0.6 * 13), q = (x - 19.5) / 18.4; pa(g, bx + x, by + 21 - Math.sqrt(Math.max(0, 1 - q * q)) * 16, 0xffffff, 0.9); } }
    },
    ikon(P) { P.rect(11, 9, 2, 12, R.tra[1]); P.rect(12, 9, 1, 12, R.tra[3]); P.rect(13, 21, 3, 1, R.tra[1]); P.px(16, 20, R.tra[1]); P.px(12, 21, R.tra[2]); P.rect(11, 1, 2, 2, R.gul[1]); STOR.paraply(P, 11.5, 3, 10.4, 9, [R.rod, VIT], 6, 2); },
  },
  // ---------------------------------------------------------------- jordgubbsståndet
  jordgubbar: {
    fot: [2, 1], hojd: 37, sk: [[16, 15, 18, 4]], fl: [[33, 9], [6, 9]], bottenlampor: true,
    ljus: [[16, 16, 24, 0xffd890, 0.9], [16, -26, 13, 0xff9080, 0.6], [16, 4, 17, 0xffc890, 0.5]],
    bygg(P, s) {
      const { tr, K, lp } = s, r = R.gras;
      luckaP(P, 5, 25, 30, 14);
      if (tr) jalusi(P, 7, 25, 26, 14, R.mynta, 0.2); else {
        // jordgubbstårtan på fat: två bottnar med grädde
        P.rect(11, 38, 17, 1, R.metall[0]);
        for (const [x, y, w] of [[12, 35, 15], [14, 32, 11]]) { P.rect(x, y, w, 3, R.papper[0]); P.rect(x, y + 1, w, 1, R.rosa[1]); P.rect(x + w - 2, y, 2, 3, R.papper[2]); P.px(x + w - 2, y + 1, R.rosa[2]); P.rect(x, y + 2, w - 2, 1, R.gul[0]); }
        for (let i = 0; i < 5; i++) P.px(12 + i * 3 + (i > 2 ? 1 : 0), 35, 0xffffff);
        for (const x of [15, 18, 22]) { P.rect(x, 30, 2, 2, R.rod[1]); P.px(x, 30, R.rod[0]); P.px(x + 1, 31, R.rod[2]); P.px(x, 29, r[1]); }
        // askar med jordgubbar på var sida och ett glas saft
        for (const x of [7, 28]) for (const y of [32, 37]) { P.rect(x, y, 5, 2, R.tra[0]); P.rect(x, y + 1, 5, 1, R.tra[1]); for (let i = 0; i < 5; i++) P.px(x + i, y - 1, i % 2 ? R.rod[2] : R.rod[1]); P.px(x + 1, y - 2, R.rod[1]); P.px(x + 3, y - 2, R.rod[1]); P.px(x + 2, y - 2, r[1]); }
        P.rect(7, 34, 5, 1, R.tra[2]); P.rect(28, 34, 5, 1, R.tra[2]);
      }
      stolpar(P, 5, 25, 30, 14, VIT);
      // fronten: ett vitt trästaket med jordgubbsplantor
      P.rect(5, 41, 30, 12, r[3]); P.rect(5, 41, 30, 1, r[4]);
      for (let k = 0; k < 6; k++) { const x = 5 + k * 5; P.rect(x, 43, 4, 10, R.vitt[0]); P.rect(x + 3, 43, 1, 10, R.vitt[2]); P.rect(x + 1, 42, 2, 1, R.vitt[0]); }
      P.rect(5, 45, 30, 1, R.vitt[1]); P.rect(5, 52, 30, 1, R.vitt[2]); P.rect(34, 44, 1, 9, R.vitt[2]);
      for (const [x, y] of [[7, 48], [15, 47], [23, 48], [30, 47]]) { P.rect(x - 1, y - 1, 5, 1, r[2]); P.px(x, y - 2, r[1]); P.px(x + 2, y - 2, r[2]); P.rect(x, y, 3, 2, R.rod[1]); P.px(x, y, R.rod[0]); P.px(x + 2, y + 1, R.rod[2]); P.px(x + 1, y + 2, R.rod[2]); P.px(x + 1, y, R.gul[0]); }
      for (const x of [11, 19, 27]) { P.px(x, 50, R.rosa[0]); P.rect(x - 1, 51, 3, 1, R.rosa[0]); P.px(x, 51, R.gul[1]); P.px(x - 1, 52, r[2]); P.px(x + 1, 52, r[2]); }
      skiva(P, 4, 39, 32, K);
      // markisen
      const F = [r, VIT];
      for (let j = 0; j < 9; j++) { const hw = 14 + Math.min(3.4, j * 0.5); for (let x = Math.ceil(19.5 - hw); x <= Math.floor(19.5 + hw); x++) { const u = (x - 19.5) / (hw + 0.5), k = Math.floor((u + 1) / 2 * 9), c = F[k % 2]; P.px(x, 15 + j, c[j === 0 ? 0 : j < 6 ? 1 : 2]); } }
      if (s.gu) P.rect(3, 23, 34, 1, R.gul[1]);
      flikar(P, 4, 24, 8, [VIT, r], lp);
      sak(P, 11, 0, 17, 20, STOR.jordgubbe, tr ? 0.2 : 0);
      s.lys.push([5, 27, 30, 13], [10, 0, 20, 20]); s.sken.push([3, 14, 34, 13], [5, 41, 30, 12]);
    },
    liv(g, bx, by, t, L) {
      if (L.kor) { const k = Math.floor(t * 3) % 3; punkt(g, bx + [15, 18, 22][k], by + 28, 0xffffff); }
      // en fjäril runt jordgubben
      const a = t * 0.8, x = Math.round(bx + 19 + Math.cos(a) * 14), y = Math.round(by + 8 + Math.sin(a * 2) * 5), v = Math.floor(t * 8) % 2;
      punkt(g, x, y, R.bla[2], 1, 2); punkt(g, x - (v ? 1 : 2), y - 1, R.bla[0], v ? 1 : 2, 2); punkt(g, x + 1, y - 1, R.bla[1], v ? 1 : 2, 2);
    },
    ikon(P) { miniBod(P, R.gras, VIT, VIT); sak(P, 4, -1, 17, 20, STOR.jordgubbe); },
  },
  // ---------------------------------------------------------------- godisboden: en jättepumpa
  godisbod: {
    fot: [2, 1], hojd: 37, sk: [[16, 15, 20, 4]], fl: [[33, 9], [6, 9]],
    ljus: [[16, 16, 25, 0xffb060, 1], [16, -12, 18, 0xffa040, 0.8], [16, 2, 18, 0xffb860, 0.7]],
    bygg(P, s) {
      const { tr, K, lp } = s;
      STOR.pumpa(P, 19, 33, 18, 20, 7);
      // bladen, rankan och stjälken
      for (const [x, y, m] of [[4, 12, 0], [26, 12, 1]]) sak(P, x, y, 10, 7, (S) => { S.ellips(4, 3, 3, 2, R.gras[m ? 2 : 1]); S.px(m ? 8 : 1, 2, R.gras[2]); S.linje(2, 4, 6, 2, R.gras[3]); S.px(3, 1, R.gras[0]); S.px(4, 5, R.gras[3]); });
      sak(P, 11, 3, 17, 14, (S) => {
        for (let j = 0; j < 9; j++) { const x = 6 + Math.round(Math.pow((8 - j) / 8, 2) * 4), w = j > 6 ? 5 : 3; S.rect(x, 2 + j, w, 1, R.gras[2]); S.px(x, 2 + j, R.gras[0]); S.px(x + w - 1, 2 + j, R.gras[4]); }
        S.rect(4, 11, 9, 1, R.gras[3]); S.px(4, 12, R.gras[3]); S.px(8, 12, R.gras[3]); S.px(12, 12, R.gras[4]);
      }, tr ? 0.3 : 0);
      // ögonen
      if (tr) for (const x of [10, 24]) { P.linje(x, 20, x + 4, 24, OGA); P.linje(x + 4, 20, x, 24, OGA); }
      else for (const x of [9, 24]) for (let j = 0; j < 5; j++) { const b = Math.round(j * 0.7); P.rect(x + 3 - b, 20 + j, 1 + b * 2, 1, GLIMT); P.px(x + 2 - b, 20 + j, PUMPA[3]); }
      // munnen är luckan
      for (let y = 27; y < 42; y++) { const m = y < 30 ? 30 - y : 0; P.rect(7 + m, y, 26 - m * 2, 1, y < 30 ? INNE2 : INNE); P.px(6 + m, y, PUMPA[3]); P.px(33 - m, y, PUMPA[0]); }
      if (tr) jalusi(P, 9, 29, 22, 13, R.lila, 0.24); else {
        for (const x of [12, 19, 26]) { P.rect(x - 1, 27, 4, 2, PUMPA[1]); P.rect(x, 29, 2, 1, PUMPA[2]); }       // tänderna
        // glasburkar med godis
        [[8, R.rosa], [14, R.mynta], [27, R.lila]].forEach(([x, c], i) => { P.rect(x, 35, 5, 6, R.vatten[0]); P.rect(x, 34, 5, 1, R.gul[2]); P.rect(x + 1, 33, 3, 1, R.gul[1]); for (let j = 0; j < 4; j++) for (let k = 0; k < 5; k++) P.px(x + k, 37 + j, (k + j + i) % 3 === 0 ? c[0] : (k + j) % 3 === 1 ? c[2] : c[1]); P.px(x, 35, 0xffffff); P.px(x, 36, 0xffffff); });
        // skålen med karameller och två polkagriskäppar
        P.rect(20, 38, 6, 3, JARN[1]); P.rect(20, 38, 6, 1, JARN[0]); P.px(25, 40, JARN[3]); [R.rod, R.gul, R.mynta, R.ora, R.rosa].forEach((c, i) => { P.px(20 + i, 37, c[1]); if (i < 4) P.px(21 + i, 36, c[i % 2]); }); P.px(25, 37, R.gul[1]);
        for (const [x, c] of [[21, R.rod], [24, R.gras]]) { P.rect(x, 32, 1, 4, R.vitt[0]); P.px(x, 33, c[1]); P.px(x, 35, c[1]); P.px(x + 1, 31, c[1]); P.px(x + 1, 32, R.vitt[1]); P.px(x, 31, R.vitt[0]); }
      }
      skiva(P, 3, 41, 34, s.gu ? K : R.lila);
      // godisslinga under disken
      for (let k = 0; k < 8; k++) { const x = 5 + k * 4, y = 44 + [0, 1, 2, 2, 2, 2, 1, 0][k], c = [R.lila, R.gras, R.rosa, R.gul][k % 4]; P.rect(x, y, 2, 2, c[1]); P.px(x, y, c[0]); if (k < 7) lampa(P, x + 3, 44 + [1, 2, 2, 2, 2, 2, 1][k], lp); }
      if (s.n5) for (let k = 0; k < 6; k++) lampa(P, 9 + k * 4, 50, lp, k % 2 ? 0xc890ff : undefined);
      for (const [x, i] of [[4, 0], [35, 1]]) sak(P, x - 4, 36, 9, 19, (S) => klubba(S, 4, 4, 13, i ? R.lila : R.rosa, i));
      s.lys.push([6, 26, 28, 16], [8, 19, 9, 7], [23, 19, 9, 7], [0, 36, 9, 9], [31, 36, 9, 9]); s.sken.push([0, 12, 40, 41]);
    },
    liv(g, bx, by, t) {                                          // en fladdermus runt stjälken
      const a = t * 0.9, x = Math.round(bx + 18 + Math.cos(a) * 12), y = Math.round(by + 6 + Math.sin(a * 2) * 3), v = Math.floor(t * 7) % 2, c = R.mork;
      punkt(g, x, y, c[2], 2, 3); punkt(g, x - 1, y - 1, c[2]); punkt(g, x + 2, y - 1, c[2]); punkt(g, x - 3, y + (v ? 0 : 1), c[1], 3, 1); punkt(g, x + 2, y + (v ? 0 : 1), c[1], 3, 1); punkt(g, x - 4, y + (v ? -1 : 2), c[1]); punkt(g, x + 5, y + (v ? -1 : 2), c[1]);
    },
    ikon(P) {
      STOR.pumpa(P, 11, 13, 10, 9, 5); P.rect(10, 1, 3, 4, R.gras[2]); P.px(10, 1, R.gras[0]); P.px(12, 2, R.gras[4]); P.px(13, 1, R.gras[2]); P.rect(8, 4, 7, 1, R.gras[3]);
      for (const x of [6, 14]) { P.px(x + 1, 8, GLIMT); P.rect(x, 9, 3, 1, GLIMT); P.rect(x, 10, 3, 1, R.gul[1]); }
      P.rect(5, 13, 13, 5, INNE); P.rect(8, 13, 2, 1, PUMPA[1]); P.rect(13, 13, 2, 1, PUMPA[1]); [R.rosa, R.mynta, R.lila, R.gul].forEach((c, i) => { P.rect(6 + i * 3, 15, 2, 3, c[1]); P.px(6 + i * 3, 15, c[0]); }); P.rect(3, 18, 17, 1, R.lila[0]); P.rect(3, 19, 17, 1, R.lila[2]);
    },
  },

  // ===================================================================================================================
  // DEKOREN
  // ===================================================================================================================
  paskagg: {
    fot: [1, 1], hojd: 13, sk: [[8, 14, 9, 2]], fro: 6,
    bygg(P, s) {
      aggP(P, 11, 13, 7, 10, s.fro); sak(P, 1, 17, 9, 10, (S) => aggP(S, 4, 5, 2, 3, s.fro + 2)); sak(P, 14, 18, 9, 9, (S) => aggP(S, 4, 4, 2, 3, s.fro + 4));
    },
    bak(g, bx, by) { lagg(g, bildAv('sasong:badd', 24, 31, (P) => grasbadd(P, 12, 28), { kontur: false }), bx, by); },
    liv(g, bx, by) { for (const x of [2, 6, 10, 13, 17, 21]) { const y = by + 26 + (x % 3 ? 1 : 0); punkt(g, bx + x, y - 1, R.gras[0], 1, 3); punkt(g, bx + x + 1, y, R.gras[1], 1, 2); punkt(g, bx + x - 1, y, R.gras[2], 1, 2); } },
    ikon(P) { grasbadd(P, 12, 21); aggP(P, 11, 10, 7, 9, 0); sak(P, 0, 13, 9, 10, (S) => aggP(S, 4, 5, 2, 3, 2)); sak(P, 15, 14, 9, 9, (S) => aggP(S, 4, 4, 2, 3, 4)); },
  },
  paskris: {
    fot: [1, 1], hojd: 21, sk: [[8, 14, 7, 2]], fro: 3, ram: (t) => ruta(t, 4, 0.4),
    bygg(P, s) { risP(P, 12, 34, s.fro, [0, 1, 0, -1][s.r], 1); },
    ikon(P) { risP(P, 11, 22, 1, 0, 0.62); },
  },
  honshus: {
    fot: [2, 2], hojd: 16, sk: [[13, 19, 14, 4]], fro: 3,
    ljus: [[17, 2, 12, 0xffc870, 0.6], [12, 20, 15, 0xffd890, 0.35]],
    bygg(P, s) {
      const O = 4, Y = 16;                                       // fotytans hörn i bilden
      honshusP(P, O + 1, Y - 13, s.fro);
      sak(P, O + 20, Y + 9, 13, 9, (S) => { S.ellips(6, 5, 5, 2, R.gul[2]); S.rect(2, 4, 8, 1, R.gul[1]); for (const x of [3, 6, 8]) { S.rect(x, 2, 2, 3, R.vitt[0]); S.px(x + 1, 4, R.vitt[2]); } S.rect(1, 5, 10, 1, R.gul[1]); S.px(3, 6, R.gul[3]); S.px(7, 6, R.gul[0]); S.px(9, 5, R.gul[3]); });   // redet
      s.lys.push([O + 15, Y - 3, 8, 8]);
    },
    bak(g, bx, by) {                                             // halmen på marken
      for (let i = 0; i < 22; i++) punkt(g, bx + 5 + Math.floor(hash(i, 1) * 27), by + 34 + Math.floor(hash(i, 2) * 13), i % 3 ? R.gul[1] : R.gul[2], 2 + (i % 2), 1);
    },
    liv(g, bx, by, t, L) {                                       // tre kycklingar som pickar, tittar upp och trippar lite
      const fr = varv(L.fro, 3);
      for (let i = 0; i < 3; i++) {
        const p = brak(t * 0.22 + i * 0.37 + fr * 0.2), pick = p < 0.45 && ruta(t + i * 0.13, 2, 2.6) === 1, ga = p > 0.55 && p < 0.95, u = p < 0.55 ? 0 : p < 0.75 ? (p - 0.55) / 0.2 : p < 0.95 ? 1 - (p - 0.75) / 0.2 : 0;
        const x = bx + 4 + [3, 13, 25][i] + Math.round(u * 4), y = by + 16 + [25, 31, 29][i];
        markskugga(g, x, y, 4, 1);
        lagg(g, kyckling(pick ? 1 : ga && ruta(t, 2, 6) ? 2 : 0), x - 5, y - 9, i === 2 ? p <= 0.75 : p > 0.75);
      }
    },
    ikon(P) { honshusP(P, 1, 1, 0, true); sak(P, 12, 12, 11, 11, (S) => kycklingP(S, 0)); },
  },
  majstang: {
    fot: [2, 2], hojd: 34, sk: [[16, 21, 8, 3]], fro: 2,
    bygg(P, s) { stangP(P, 20, 56, 52, 12, s.fro); },
    bak(g, bx, by, t) { ring(g, bx, by, t, 0); },
    liv(g, bx, by, t) {
      const v = Math.floor(t * 5);                               // vimpeln i toppen fladdrar
      for (let i = 0; i < 10; i++) { const d = Math.round(Math.sin(v * 1.2 - i * 0.8) * i / 9), h = i > 7 ? 2 : 4; punkt(g, bx + 21 + i, by + 3 + d, i === 3 ? R.gul[1] : R.bla[2], 1, h); punkt(g, bx + 21 + i, by + 4 + d, R.gul[1], 1, i > 7 ? 1 : 1); }
      ring(g, bx, by, t, 1);
    },
    ikon(P) { stangP(P, 11, 23, 21, 7, 0, true); },
  },
  haxkittel: {
    fot: [1, 1], hojd: 9, upp: 8, sk: [[8, 14, 9, 2]], livNatt: true,
    ljus: (t) => { const f = 0.85 + 0.08 * Math.sin(t * 7) + 0.07 * Math.sin(t * 11.3); return [[8, 13, 20, 0xffa040, 0.9 * f], [8, -5, 15, 0x90f050, 0.95]]; },
    bygg(P) { haxP(P, 12, 23); },
    liv(g, bx, by, t, L, natt) {
      const f = Math.floor(t * 9);
      for (let i = 0; i < 8; i++) { const h = 2 + varv(f * 3 + i * 5, 4) - (i === 0 || i === 7 ? 1 : 0), x = bx + 8 + i; punkt(g, x, by + 23 - h, R.ora[1], 1, h); punkt(g, x, by + 23 - Math.max(1, h - 2), R.gul[1], 1, Math.max(1, h - 2)); }   // elden
      if (natt) pa(g, bx + 5, by + 7, SLEM[0], 0.6, 14, 2);
      // bubblorna i ytan och ångan
      for (let i = 0; i < 4; i++) { const p = brak(t * 0.8 + i * 0.27), x = bx + 6 + i * 3; if (p < 0.75) { const h = Math.round(p * 4); punkt(g, x, by + 8 - h, SLEM[1], 3, 1 + h); punkt(g, x, by + 8 - h, SLEM[0]); } else pa(g, x + 1, by + 4, SLEM[0], 0.8); }
      for (let i = 0; i < 4; i++) { const p = brak(t * 0.4 + i / 4), x = bx + 11 + Math.round(Math.sin(p * 6 + i * 2) * 4); pa(g, x, by + 4 - Math.round(p * 10), SLEM[i % 2], 0.85 * (1 - p), p < 0.5 ? 2 : 1, p < 0.5 ? 2 : 1); }
    },
    ikon(P) { haxP(P, 11, 22, true); },
  },
  spoktrad: {
    fot: [1, 1], hojd: 26, sk: [[8, 14, 8, 2]], livNatt: true,
    ljus: (t) => [[8, 0, 12, 0xffd060, 0.45 + 0.08 * Math.sin(t * 2)], [5, 12, 17, 0xb080f0, 0.6], [15, -15, 9, 0xffe080, 0.4]],
    bygg(P) { spoktradP(P); },
    liv(g, bx, by, t, L, natt) {
      const p = brak(t * 0.31), q = brak(t * 0.23 + 0.5), blink = p < 0.06 || (p > 0.12 && p < 0.16), titt = q < 0.5 ? 0 : 1;
      for (const x of [8, 13]) {                                 // ögonen i trädets hål
        if (blink) { punkt(g, bx + x, by + 26, BARK[0], 3, 1); continue; }
        punkt(g, bx + x, by + 25, natt ? 0xffe860 : R.gul[1], 3, 2); punkt(g, bx + x, by + 25, natt ? 0xfffcc0 : R.gul[0], 2, 1); punkt(g, bx + x + (titt ? 2 : 0), by + 25, 0x3a1c28, 1, 2);
      }
      if (natt) pa(g, bx + 9, by + 31, 0xffb040, 0.7, 6, 1);
      if (q > 0.3 && q < 0.8) for (const x of [4, 6]) punkt(g, bx + x, by + 9, natt ? 0xd0a8ff : R.lila[2]);     // ett par ögon till inne i grenverket
      lagg(g, uggla(brak(t * 0.27 + 0.4) < 0.07 ? 2 : titt), bx + 14, by + 4);
    },
    ikon(P) {
      gren(P, [[10, 22, 8], [10, 18, 6], [10, 10, 6]]); gren(P, [[8, 21, 3], [5, 22, 2]]); gren(P, [[13, 21, 3], [17, 22, 2]]); gren(P, [[9, 11, 3], [5, 7, 2], [3, 3, 1]]); gren(P, [[5, 7, 1], [1, 7, 1]]); gren(P, [[10, 10, 2], [9, 3, 1]]); gren(P, [[12, 12, 2], [20, 11, 2]]);
      for (const x of [8, 11]) { P.rect(x, 13, 2, 2, R.gul[1]); P.px(x + (x < 10 ? 1 : 0), 14, OGA); } P.rect(9, 17, 3, 1, 0x2a1824); sak(P, 13, 0, 10, 12, (S) => ugglaP(S, 0));
    },
  },
  svamphus: {
    fot: [1, 1], hojd: 14, upp: 4, sk: [[8, 14, 9, 2]],
    ljus: [[8, 13, 20, 0xffd080, 0.8], [10, 6, 11, 0xffc860, 0.7]],
    bygg(P, s) { svampP(P, 11, 28); s.lys.push([12, 20, 6, 6]); s.sken.push([0, 0, 24, 29]); },
    liv(g, bx, by, t) { anga(g, bx + 17, by + 0, t, 3, 4, 0.35, R.vitt[0], 0.7); },
    ikon(P) { svampP(P, 11, 22, true); },
  },
};

function miniBod(P, a, b, kr) {                                  // ikonens lilla kiosk
  P.rect(3, 19, 18, 4, kr[1]); P.rect(3, 19, 1, 4, kr[0]); P.rect(19, 19, 2, 4, kr[2]); P.rect(3, 22, 18, 1, kr[3]);
  for (let j = 0; j < 5; j++) for (let i = j ? 2 : 3; i <= (j ? 21 : 20); i++) P.px(i, 14 + j, (((i - 2) >> 2) % 2 ? b : a)[j === 0 ? 0 : j < 3 ? 1 : 2]);
  for (let k = 0; k < 5; k++) P.rect(3 + k * 4, 19, 2, 1, (k % 2 ? b : a)[2]);
}

// ---------- påskägg. i = färg och mönster
const AGGF = [[R.rosa, R.gul, VIT], [R.turkos, VIT, R.gul], [R.gul, R.rod, R.bla], [R.lila, R.gul, VIT], [R.mynta, R.rosa, VIT], [R.ora, VIT, R.turkos]];
function aggP(P, cx, cy, rx, ry, i) {
  const [a, b, c] = AGGF[varv(i, 6)], m = varv(i, 6), stor = rx > 4;
  for (let y = -ry; y <= ry; y++) {
    const v = y / (ry + 0.4), hw = Math.sqrt(1 - v * v) * (rx + 0.4) * (v < 0 ? 1 + v * 0.16 : 1);
    for (let x = -Math.floor(hw); x <= Math.floor(hw); x++) {
      const u = x / (hw + 0.3), l = -0.62 * u - 0.6 * v, s = l > 0.5 ? 0 : l > -0.35 ? 1 : l > -0.75 ? 2 : 3;
      let r = a; const k = y + (stor ? Math.round(u * u * -1.6) : 0);            // mönstret buktar runt ägget
      if (!stor) { if (m % 2 ? k === 0 : Math.abs(k) === 1 && varv(x + k, 2)) r = b; }
      else if (m === 0) { const z = Math.abs(varv(x + 8, 4) - 2); if (Math.abs(k) === 4) r = b; else if (k === z - 1 || k === z - 2) r = c; else if (Math.abs(k) > 6 && varv(x + k, 2) === 0) r = b; }   // sicksack mellan två band
      else if (m === 1) { if (varv(k, 5) === 0) r = b; else if (varv(k, 5) === 3 && varv(x, 3) === 0) r = c; }     // ränder och prickar
      else if (m === 2) { const q = varv(k + 12, 6), w = varv(x + (Math.floor((k + 12) / 6) % 2) * 3 + 12, 6); if (q < 2 && w < 2) r = b; else if (q > 2 && q < 5 && w > 2 && w < 5) r = c; }   // prickar i två färger
      else if (m === 3) { if (Math.abs(k) === 3) r = b; else if (Math.abs(k) < 3) { const w = varv(x + 12, 5) - 2; if (!w && !k) r = b; else if (Math.abs(w) + Math.abs(k) < 2) r = c; } else if (Math.abs(k) === 6) r = c; }   // blommor i ett band
      else if (m === 4) { const q = varv(k + x + 20, 6); if (q < 2) r = b; else if (q === 3 && varv(x, 2)) r = c; }   // sneda band
      else if (varv(Math.round(k + Math.sin(x * 0.9) * 1.2) + 12, 4) === 0) r = b; else if (varv(k + 12, 8) === 6 && varv(x, 4) === 0) r = c;                                                      // vågor
      P.px(cx + x, cy + y, r[Math.min(s, r.length - 1)]);
    }
  }
  if (stor) { P.rect(cx - 4, cy - 5, 1, 3, 0xffffff); P.px(cx - 3, cy - 6, 0xffffff); }
}
function grasbadd(P, cx, by) {
  P.ellips(cx, by - 1, 10, 3, R.gras[3]); P.ellips(cx - 1, by - 2, 9, 2, R.gras[2]);
  for (let i = 0; i < 9; i++) { const x = cx - 10 + i * 2 + (i % 2), y = by - 3 - (i % 3); P.px(x, y, R.gras[1]); P.px(x, y + 1, R.gras[1]); P.px(x + 1, y + 1, R.gras[2]); }
  P.px(cx - 8, by, R.vitt[0]); P.px(cx + 9, by - 2, R.gul[1]);
}

// ---------- påskris: björkris med fjädrar i en kruka. sv = hur riset vajar
const FJADER = [R.rosa, R.gul, R.mynta, R.lila, R.ora, R.turkos];
const RIS = [[-8, -22, 0], [-5, -28, 1], [0, -31, 2], [5, -28, 3], [8, -22, 4], [-8, -14, 5], [8, -14, 0], [3, -21, 1], [-3, -17, 4]];
const FJ = ['.a..', 'aab.', 'aqbb', 'aqbc', '.qcc', '.q..'];
function risP(P, cx, by, fro, sv, k) {
  const liten = k < 1, ky = by - (liten ? 7 : 9), b = liten ? 4 : 5;
  const topp = RIS.map(([x, y, f]) => [cx + Math.round(x * k + sv * (y / -24)), ky + 9 + Math.round(y * k) - (liten ? 1 : 0), f]).slice(0, liten ? 7 : 9);
  for (const [x, y] of topp) { const mx = Math.round(cx + (x - cx) * 0.4), my = Math.round(ky + (y - ky) * 0.55); P.linje(cx, ky, mx, my, R.tra[2]); P.linje(mx, my, x, y, R.tra[3]); }
  for (const [x, y] of topp) { const mx = Math.round(cx + (x - cx) * 0.55), my = Math.round(ky + (y - ky) * 0.68); P.px(mx + 1, my, R.gras[0]); P.px(mx - 1, my + 1, R.gras[1]); if (!liten) { P.px(mx + 1, my + 3, R.gras[1]); P.px(mx - 1, my - 2, R.gras[0]); } }
  for (const [x, y, f] of topp) {                                // fjädrarna
    const r = FJADER[varv(f + fro * 2, 6)];
    rader(P, x - 1, y - 3, x < cx ? FJ : FJ.map((q) => q.split('').reverse().join('')), { a: r[0], b: r[1], c: r[2], q: R.vitt[0] });
  }
  if (!liten) for (const [x, y, r] of [[cx - 5 + sv, ky - 5, R.rod], [cx + 5 + sv, ky - 4, R.bla]]) { P.px(x, y - 1, R.gul[2]); P.rect(x - 1, y, 3, 3, r[1]); P.px(x - 1, y, r[0]); P.rect(x - 1, y + 1, 3, 1, R.gul[0]); P.px(x + 1, y + 2, r[2]); }   // hängande ägg
  const r = [R.bla, KRUKA, R.turkos][fro];
  for (let j = 0; j < by - ky; j++) { const h = j < 3 ? b : b - 1 - (j > 6 ? 1 : 0); rund(P, cx - h, ky + 1 + j, h * 2 + 1, r); }
  P.rect(cx - b, ky + 3, b * 2 + 1, 1, r[3]); P.rect(cx - b + 1, ky + 1, b * 2 - 1, 1, R.jord[3]); P.rect(cx - b + 2, ky, 3, 1, R.gras[1]); P.rect(cx + 1, ky, 2, 1, R.gras[2]);
  for (let x = -b + 2; x < b - 1; x += 2) P.px(cx + x, ky + 6 - (liten ? 1 : 0), R.vitt[0]);
}

// ---------- hönshus
function honshusP(P, x, y, fro, liten) {
  const r = [R.rod, R.turkos, R.gul][fro], w = liten ? 15 : 22, h = liten ? 8 : 12, ty = y + (liten ? 7 : 10), by = ty + h + (liten ? 5 : 6);
  for (const a of [x + 2, x + w - 1]) { P.rect(a, by - 7, 2, 8, R.tra[2]); P.rect(a, by - 7, 1, 8, R.tra[1]); }
  P.rect(x + 4, by - 6, w - 5, 3, 0x4a3428);                                       // mörkt under huset
  // väggen av stående brädor
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) P.px(x + 1 + i, ty + j, i % 4 === 3 ? r[2] : i % 4 === 0 ? r[0] : j > h - 2 ? r[2] : r[1]);
  P.rect(x + 1, ty, w, 2, r[3]); P.rect(x + 1, ty + h - 1, w, 1, R.vitt[1]); P.rect(x + 1, ty, 1, h, R.vitt[0]); P.rect(x + w, ty, 1, h, R.vitt[2]);
  // öppningen med en höna som tittar ut
  const ox = x + (liten ? 4 : 5), ow = liten ? 6 : 7;
  P.rect(ox - 1, ty + 2, ow + 2, h - 2, R.vitt[1]); P.rect(ox, ty + 3, ow, h - 3, INNE); P.px(ox - 1, ty + 2, r[1]); P.px(ox + ow, ty + 2, r[1]);
  const hx = ox + 1, hy = ty + 5; P.rect(hx, hy, 5, h - 5, R.vitt[0]); P.rect(hx + 4, hy + 2, 1, h - 7, R.vitt[2]); P.rect(hx + 1, hy - 1, 3, 1, R.rod[1]); P.px(hx + 2, hy - 2, R.rod[1]); P.px(hx + 1, hy + 1, OGA); P.px(hx + 3, hy + 1, OGA); P.px(hx + 2, hy + 1, R.ora[1]); P.px(hx + 2, hy + 2, R.rod[1]);
  if (!liten) {
    // fönstret med blomlåda
    P.rect(x + 14, ty + 3, 7, 6, R.vitt[0]); P.rect(x + 15, ty + 4, 5, 4, INNE); P.rect(x + 17, ty + 4, 1, 4, R.vitt[1]); P.rect(x + 14, ty + 9, 7, 1, R.tra[1]); for (let i = 0; i < 7; i++) P.px(x + 14 + i, ty + 8, [R.gras[2], R.rosa[1], R.gras[1], R.gul[1], R.gras[2], R.rosa[1], R.gras[2]][i]);
    // rampen
    for (let j = 0; j < 9; j++) { P.rect(x + 5 - (j >> 1), ty + h + j, 7, 1, j % 3 === 2 ? R.tra[3] : j % 3 ? R.tra[1] : R.tra[0]); P.px(x + 11 - (j >> 1), ty + h + j, R.tra[3]); }
  }
  // taket av spån med utskjutande kant
  const th = liten ? 7 : 11, cx = x + w / 2 + 0.5;
  for (let j = 0; j < th; j++) { const hw = w / 2 - 4 + Math.min(6, j * 0.8), q = Math.floor(j / 3), z = j % 3; for (let a = Math.ceil(cx - hw); a <= Math.floor(cx + hw); a++) P.px(a, ty - th + 1 + j, j === 0 ? R.tra[0] : z === 2 || (a + q * 2) % 5 === 0 || a > cx + hw - 2 ? R.tra[3] : z ? R.tra[2] : R.tra[1]); }
}
const KYCK = [
  ['....aa...', '...aabb..', '...abeb..', 'a..abbbor', 'abaabbb..', 'abbccbb..', '.bbbbbc..', '..cbbc...', '..o..o...'],
  ['.........', '.........', 'aa.......', 'abaa.....', 'abbbaab..', '.bccbbbb.', '.bbbbbeb.', '..cbb.bb.', '..o..o.o.'],
  ['....aa...', '...aabb..', '...abeb..', 'a..abbbor', 'abaabbb..', 'abbccbb..', '.bbbbbc..', '..cbbc...', '.o....o..'],
];
// 11 × 11: 0 står, 1 pickar, 2 går
const kycklingP = (P, f) => rader(P, 1, 1, KYCK[f], { a: 0xfff2a0, b: 0xffd84c, c: 0xe0a430, e: OGA, o: R.ora[1], r: R.ora[2] });
const kyckling = (f) => bildAv('sasong:kyck' + f, 11, 11, (P) => kycklingP(P, f));

// ---------- midsommarstången
function blomma(P, x, y, r) { P.px(x, y - 1, r[0]); P.px(x - 1, y, r[1]); P.px(x + 1, y, r[1]); P.px(x, y + 1, r[2]); P.px(x, y, R.gul[1]); }
const LOV = [0x74b044, 0x4a8c38, 0x34702f, 0x245426];
const BLOM = [VIT, R.rosa, R.bla, R.gul, R.rod];
function kransP(P, cx, cy, r, n) {
  for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) { const d = Math.sqrt(x * x + y * y); if (d < r - 1.6 || d > r + 0.8) continue; P.px(cx + x, cy + y, x + y < -2 ? LOV[0] : x + y > 3 ? LOV[2] : LOV[1]); }
  for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.4, x = Math.round(cx + Math.cos(a) * (r - 0.2)), y = Math.round(cy + Math.sin(a) * (r - 0.2)), c = BLOM[i % 5]; P.px(x, y, c[1]); P.px(x + 1, y, c[0]); if (r > 4) P.px(x, y + 1, c[2]); }
}
function stangP(P, cx, by, h, arm, fro, liten) {
  const topp = by - h, ay = topp + (liten ? 6 : 13);
  if (!liten) {                                                  // blomsterbädden runt foten
    P.ellips(cx, by - 1, 7, 2, LOV[3]); P.ellips(cx, by - 2, 6, 2, LOV[2]); for (let i = 0; i < 7; i++) { const c = BLOM[varv(i + fro, 5)]; P.px(cx - 6 + i * 2, by - 1 - (i % 2), c[0]); P.px(cx - 5 + i * 2, by - (i % 2), c[1]); }
  }
  // stången, lindad med löv och blommor
  for (let y = topp + (liten ? 4 : 6); y <= by - 2; y++) {
    const k = varv(y, 4), o = liten ? 0 : k === 1 ? 1 : 0;
    P.px(cx - 1, y, k < 2 ? LOV[0] : LOV[1]); P.px(cx, y, k === 0 ? LOV[1] : LOV[2]); P.px(cx + 1, y, LOV[3]); if (o) P.px(cx - 2, y, LOV[1]); if (!liten && k === 3) P.px(cx + 2, y, LOV[3]);
    if (varv(y, 6) === 0) P.px(cx - 1, y, R.vitt[0]); if (varv(y, 6) === 3) P.px(cx + 1, y, BLOM[1 + varv(y / 6, 4)][1]);
  }
  // tvärarmen
  for (let x = -arm; x <= arm; x++) { P.px(cx + x, ay, varv(x, 3) ? LOV[1] : LOV[0]); P.px(cx + x, ay + 1, varv(x, 3) ? LOV[2] : LOV[3]); if (varv(x, 4) === 0) P.px(cx + x, ay, BLOM[varv(x / 4 + 5, 5)][0]); }
  // kransarna med band
  const r = liten ? 3 : 6, ky = ay + r + (liten ? 2 : 4);
  for (const m of [-1, 1]) {
    const kx = cx + m * (arm - 2); P.rect(kx, ay + 2, 1, ky - r - ay - 2, m < 0 ? R.rod[1] : R.gul[1]);
    if (!liten) { P.rect(kx - 1, ky + r + 1, 1, 5, R.bla[1]); P.rect(kx + 1, ky + r + 1, 1, 6, R.gul[1]); P.rect(kx, ky + r + 1, 1, 3, R.bla[2]); }
    kransP(P, kx, ky, r, liten ? 5 : 9);
  }
  if (liten) { P.rect(cx, topp, 1, 4, R.tra[2]); P.rect(cx + 1, topp, 6, 3, R.bla[2]); P.rect(cx + 1, topp + 1, 6, 1, R.gul[1]); P.rect(cx + 3, topp, 1, 3, R.gul[1]); }
  else { P.rect(cx, topp - 2, 1, 8, R.tra[1]); P.px(cx, topp - 3, R.gul[1]); blomma(P, cx, topp + 7, VIT); blomma(P, cx, ay + 1, R.rosa); }
}
const DANS = [{ krans: 1, har: 0xf6d050, hud: HUD[1], topp: VIT, ner: R.bla, kjol: 1 }, { krans: 1, har: 0x7c4a2a, hud: HUD[3], topp: R.rosa, ner: VIT, kjol: 1 }];
const dansare = (i, dir, steg) => bildAv(`sasong:dans${i}:${dir}:${steg}`, 11, 16, (P) => figurP(P, dir, steg, DANS[i]));
function ring(g, bx, by, t, fram) {                              // två figurer dansar runt stången
  for (let i = 0; i < 2; i++) {
    const a = t * 0.9 + i * Math.PI, s = Math.sin(a), c = Math.cos(a); if ((s >= 0 ? 1 : 0) !== fram) continue;
    const hopp = Math.round(Math.abs(Math.sin(t * 5 + i)) * 2), x = Math.round(bx + 20 + c * 12), y = Math.round(by + 55 + s * 7), sida = Math.abs(s) > 0.45;
    markskugga(g, x, y + 1, 4, 1);
    lagg(g, dansare(i, sida ? 3 : c > 0 ? 0 : 1, hopp > 0 ? 1 : 0), x - 5, y - 13 - hopp, sida && s > 0);                       // framme går dansen åt vänster
  }
}

// ---------- häxkitteln. by = marken
function haxP(P, cx, by, ikon) {
  for (const [a, c] of [[-8, 1], [1, 2]]) { P.rect(cx + a, by - 1, 8, 2, R.tra[c + 1]); P.rect(cx + a, by - 1, 8, 1, R.tra[c]); P.rect(cx + a + (a < 0 ? 0 : 7), by - 1, 1, 2, R.tra[0]); }
  if (ikon) for (let i = 0; i < 7; i++) { const h = [2, 4, 3, 5, 3, 4, 2][i]; P.rect(cx - 3 + i, by - h, 1, h, R.ora[1]); P.rect(cx - 3 + i, by - (h >> 1), 1, h >> 1, R.gul[1]); }
  P.linje(cx - 8, by, cx - 6, by - 6, JARN[2]); P.linje(cx + 8, by, cx + 6, by - 6, JARN[3]); P.px(cx - 7, by - 5, JARN[1]);
  const ty = by - 17;
  [8, 8, 9, 9, 9, 9, 9, 8, 7, 5].forEach((b, j) => rund(P, cx - b, ty + 3 + j, b * 2 + 1, JARN));
  P.rect(cx - 6, ty + 5, 1, 4, 0xb0a8c8); P.px(cx - 5, ty + 4, 0xb0a8c8);
  for (const m of [-1, 1]) P.rect(cx + m * 9, ty + 6, 1, 3, R.gul[2]);                 // ringarna
  rader(P, cx - 2, ty + 6, ['..g..', 'ggggd', '.ggd.', '.g.d.'], { g: R.gul[1], d: R.gul[2] });
  P.ellips(cx, ty + 2, 9, 2, JARN[1]); P.rect(cx - 6, ty, 8, 1, JARN[0]); P.ellips(cx, ty + 2, 7, 1, SLEM[2]); P.rect(cx - 5, ty + 2, 8, 1, SLEM[1]); P.rect(cx - 4, ty + 1, 3, 1, SLEM[0]);
  P.rect(cx + 4, ty + 4, 2, 3, SLEM[1]); P.px(cx + 4, ty + 7, SLEM[1]); P.px(cx + 5, ty + 6, SLEM[2]); P.rect(cx - 3, ty + 4, 1, 2, SLEM[1]); P.rect(cx + 7, ty + 3, 1, 2, SLEM[2]);   // slem över kanten
  if (ikon) for (const [x, y] of [[-4, -1], [1, -2], [5, 0]]) { P.ellips(cx + x, ty + y, 1, 1, SLEM[1]); P.px(cx + x, ty + y - 1, SLEM[0]); P.px(cx + x + 1, ty + y, SLEM[2]); }
}

// ---------- spökträdet: 24 brett, marken på rad 40. gren = punkter [x, y, tjocklek]
function gren(P, p) {
  for (let i = 0; i + 1 < p.length; i++) {
    const [x0, y0, w0] = p[i], [x1, y1, w1] = p[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1, ligg = Math.abs(x1 - x0) > Math.abs(y1 - y0);
    for (let k = 0; k <= n; k++) {
      const u = k / n, w = Math.max(1, Math.round(w0 + (w1 - w0) * u)), x = Math.round(x0 + (x1 - x0) * u), y = Math.round(y0 + (y1 - y0) * u), h = w >> 1;
      for (let j = 0; j < w; j++) { const v = (j + 0.5) / w; P.px(ligg ? x : x - h + j, ligg ? y - h + j : y, w === 1 ? BARK[1] : v < 0.25 ? BARK[0] : v < 0.6 ? BARK[1] : v < 0.85 ? BARK[2] : BARK[3]); }
    }
  }
}
function spoktradP(P) {
  gren(P, [[9, 17, 4], [6, 13, 3], [3, 11, 2], [2, 6, 1]]); gren(P, [[4, 12, 2], [3, 15, 1], [2, 17, 1]]); gren(P, [[6, 13, 2], [7, 8, 2], [5, 3, 1]]); gren(P, [[7, 8, 1], [10, 5, 1], [10, 2, 1]]);
  gren(P, [[13, 18, 4], [17, 16, 3], [21, 16, 2], [22, 13, 1]]); gren(P, [[19, 16, 1], [21, 19, 1], [22, 21, 1]]); gren(P, [[11, 17, 3], [12, 12, 2], [13, 8, 1]]);
  gren(P, [[11, 39, 9], [11, 34, 9], [12, 29, 9], [12, 24, 9], [11, 19, 7], [11, 16, 6]]);
  gren(P, [[8, 36, 4], [4, 39, 2], [2, 40, 1]]); gren(P, [[15, 36, 4], [19, 39, 2], [22, 40, 1]]); gren(P, [[11, 38, 3], [10, 40, 1]]);
  for (const [x, y, h] of [[10, 18, 3], [14, 34, 4], [9, 34, 4], [12, 35, 4], [13, 19, 3]]) P.rect(x, y, 1, h, BARK[3]);       // barkens veck
  for (const x of [8, 13]) { P.rect(x, 24, 3, 4, 0x2a1824); P.rect(x, 23, x < 10 ? 4 : 3, 1, BARK[0]); }   // ögonhålen
  P.rect(8, 30, 8, 2, 0x2a1824); P.px(8, 29, 0x2a1824); P.px(15, 29, 0x2a1824); P.px(10, 30, BARK[0]); P.px(13, 31, BARK[1]);   // munnen
  for (const [x, y] of [[2, 5], [5, 2], [2, 17], [21, 21], [10, 1]]) { P.px(x, y, R.ora[1]); P.px(x + 1, y, R.ora[2]); P.px(x, y + 1, R.ora[2]); }   // de sista löven
  P.px(3, 39, R.gras[2]); P.px(20, 40, R.gras[2]); P.px(5, 40, R.gras[1]);
}
function ugglaP(P, f) {                                          // 10 × 12: 0 rakt fram, 1 åt sidan, 2 blundar
  const U = [0xf0cc9c, 0xc09060, 0x926440, 0x603c2c];
  P.rect(2, 1, 1, 2, U[1]); P.rect(7, 1, 1, 2, U[2]); P.rect(2, 2, 6, 7, U[1]); P.rect(1, 4, 1, 4, U[2]); P.rect(8, 4, 1, 4, U[3]); P.rect(3, 9, 4, 1, U[2]); P.rect(7, 7, 1, 2, U[2]);
  P.rect(3, 7, 4, 2, U[0]); P.px(4, 7, U[2]); P.px(6, 8, U[2]); P.px(3, 10, R.gul[2]); P.px(6, 10, R.gul[2]);
  for (const x of [2, 5]) { if (f === 2) { P.rect(x, 4, 3, 1, U[3]); continue; } P.rect(x, 3, 3, 3, R.vitt[0]); P.rect(x + (f ? 1 : x > 3 ? 0 : 1), 4, 2, 2, 0x2a1824); P.px(x + (f ? 2 : 1), 4, R.gul[0]); }
  P.px(4, 6, R.ora[1]); P.px(5, 6, R.ora[2]);
}
const uggla = (f) => bildAv('sasong:uggla' + f, 10, 12, (P) => ugglaP(P, f));

// ---------- svamphuset
function svampP(P, cx, by, liten) {
  const h = liten ? 10 : 12, r = [0xff9080, 0xe85044, 0xc03038, 0x882034];
  for (let j = 0; j < h; j++) { const b = 6 + (j > h - 4 ? 1 : 0); rund(P, cx - b, by - h + 1 + j, b * 2 + 1, R.papper); }      // foten
  P.rect(cx - 6, by - h + 1, 13, 3, R.papper[3]);
  // dörren och fönstret
  const dy = by - 8; P.rect(cx - 5, dy + 1, 5, 8, R.tra[3]); P.rect(cx - 4, dy, 3, 1, R.tra[3]); P.rect(cx - 4, dy + 1, 3, 8, R.gras[2]); P.rect(cx - 4, dy + 1, 1, 8, R.gras[1]); P.px(cx - 2, dy + 5, R.gul[1]);
  P.rect(cx + 1, dy, 5, 6, R.tra[2]); P.rect(cx + 2, dy + 1, 3, 4, INNE); P.rect(cx + 1, dy + 6, 5, 1, R.tra[0]); P.px(cx + 2, dy + 5, R.rosa[1]); P.px(cx + 4, dy + 5, R.rosa[1]); P.px(cx + 3, dy + 5, R.gras[2]);
  P.rect(cx - 5, by + 1, 5, 1, R.sten[1]);
  if (!liten) { P.rect(cx + 5, by - 26, 3, 8, R.sten[1]); P.rect(cx + 5, by - 26, 1, 8, R.sten[0]); P.rect(cx + 7, by - 25, 1, 7, R.sten[2]); P.rect(cx + 4, by - 27, 5, 1, R.sten[2]); }   // skorstenen
  // hatten
  const n = liten ? 12 : 14, ty = by - h - n + 4;
  for (let j = 0; j < n; j++) {
    const q = (j + 0.6) / n, b = Math.floor(q > 0.92 ? 9.6 : 10.6 * Math.sqrt(1 - Math.pow(1 - Math.min(1, q * 1.15), 2)));
    for (let x = -b; x <= b; x++) { const l = -0.6 * x / (b + 0.5) - 0.75 * (j / n * 2 - 1); P.px(cx + x, ty + j, j === n - 1 ? r[3] : l > 0.72 ? r[0] : l > -0.45 ? r[1] : l > -1 ? r[2] : r[3]); }
  }
  P.rect(cx - 7, ty + n, 15, 1, R.papper[2]);
  for (const [x, y, a, b] of liten ? [[-5, 6, 2, 1], [1, 3, 2, 1], [6, 7, 1, 1], [0, 9, 1, 0]] : [[-6, 7, 2, 2], [0, 3, 2, 1], [6, 8, 2, 1], [0, 10, 1, 1], [-9, 11, 0, 0], [4, 5, 0, 0]]) { P.ellips(cx + x, ty + y, a, b, R.vitt[0]); if (a) P.rect(cx + x, ty + y + b, a, 1, R.vitt[2]); }
  if (!liten) {                                                  // en liten svamp och gräs vid foten
    P.rect(cx + 8, by - 2, 2, 3, R.papper[1]); P.rect(cx + 7, by - 4, 4, 2, r[1]); P.px(cx + 7, by - 4, r[0]); P.px(cx + 9, by - 4, R.vitt[0]); P.px(cx - 9, by, R.gras[1]); P.px(cx - 8, by - 1, R.gras[0]); P.px(cx - 8, by, R.gras[2]); P.px(cx - 10, by - 1, R.gras[1]); P.px(cx - 10, by, R.gras[2]);
  }
}

// =====================================================================================================================
// MOTORN FÖR MOTIVEN OVAN
// =====================================================================================================================
const KLAR = new Map();
function bygg(id, L, r = 0) {
  const o = DEF[id], stand = !!o.fl, tr = stand && !!L.trasig, niva = stand ? L.niva || 1 : 1, n5 = niva >= 5, gu = niva >= 10, fro = varv(L.fro, o.fro || 1);
  const key = `sasong:${id}:${tr ? 't' : ''}${gu ? 'g' : n5 ? '5' : ''}:${fro}:${r}`;
  let k = KLAR.get(key);
  if (k) return k;
  const W = o.fot[0] * 16 + 8, H = o.hojd + o.fot[1] * 16 + 2;
  k = { lp: [], lys: [], sken: [] }; KLAR.set(key, k);
  let PP;
  k.c = bildAv(key, W, H, (P) => {
    PP = P; o.bygg(P, { tr, n5, gu, fro, r, K: kant(gu), lp: k.lp, lys: k.lys, sken: k.sken });
    if (n5 && o.bottenlampor) for (let x = 7; x < W - 6; x += 4) lampa(P, x, H - 5, k.lp);      // från nivå 5: en slinga längs foten
  });
  k.lysC = k.lys.length ? lysAv(key, PP, W, H, k.lys) : null; k.lysM = k.sken.length ? lysAv(key + ':m', PP, W, H, k.sken) : null;
  return k;
}
function lysAv(key, PP, w, h, rects) {                           // det som lyser inifrån på natten
  return bildAv(key + ':lys', w, h, (Q) => {
    for (const [x0, y0, rw, rh] of rects) for (let y = y0; y < y0 + rh; y++) for (let x = x0; x < x0 + rw; x++) {
      const c = PP.get(x, y); if (c < 0) continue;
      Q.px(x, y, c === INNE ? 0xe0a048 : c === INNE2 ? 0xb87a3c : c === GLIMT ? 0xffe068 : mix(c, 0xffe8a0, 0.14));
    }
  }, { kontur: false });
}
function tand(g, bx, by, lp, t, a, fart = 5, av = 3) {
  const s = Math.floor(t * fart);
  for (const [lx, ly, i, f] of lp) {
    const x = bx + lx, y = by + ly, c = f || R.lampaPa[2];
    if (varv(i - s, av) === 0) { pa(g, x, y, f ? mix(f, 0x5a3a2a, 0.4) : 0xc89040, a); continue; }
    pa(g, x - 1, y, c, 0.4 * a, 3, 1); pa(g, x, y - 1, c, 0.4 * a, 1, 3); pa(g, x, y, f ? mix(f, 0xffffff, 0.55) : R.lampaPa[0], a);
  }
}
const nattA = (L) => Math.min(1, ((L && L.natt) || 0) * 1.5);
function flagga(g, x, y, t, i, gu) {                             // vimpel från nivå 5. (x, y) = stångens topp
  const v = ruta(t + i * 0.3, 2, 1.6), c = i ? R.gul : R.rod, px = (n, w) => (i ? x - n - w + 1 : x + n);
  punkt(g, x, y, gu ? R.gul[2] : R.tra[3], 1, 10); punkt(g, x, y, R.gul[1]);
  punkt(g, px(1, 2), y + 1, c[1], 2, 3); punkt(g, px(1, 2), y + 1, c[0], 2, 1); punkt(g, px(3, 1), y + 1 + v, c[1], 1, 2); punkt(g, px(3, 1), y + 2 + v, c[2]);
}
function motiv(id) {
  const o = DEF[id], stand = !!o.fl;
  const s = {
    fot: o.fot, hojd: o.hojd + (o.upp || 0),
    rita(g, x, y, t, L) {
      L = L || {}; x = Math.round(x); y = Math.round(y);
      const tr = stand && !!L.trasig, bx = x - 4, by = y - o.hojd;
      for (const [a, b, c, d] of o.sk) markskugga(g, x + a, y + b, c, d);
      if (o.bak) o.bak(g, bx, by, t);
      if (stand && (L.niva || 1) >= 5) o.fl.forEach(([fx, fy], i) => flagga(g, bx + fx, by + fy - 5, t, i, L.niva >= 10));
      lagg(g, bygg(id, L, o.ram ? o.ram(t) : 0).c, bx, by);
      if (!tr && o.liv) o.liv(g, bx, by, t, L, false);
    },
    ikon: () => bildAv('sasong:ikon:' + id, 24, 24, (P) => o.ikon(P)),
  };
  if (o.ljus) {
    s.ljus = (t, L) => { const l = typeof o.ljus === 'function' ? o.ljus(t) : o.ljus; return stand && L && L.trasig ? [[l[0][0], 14, 16, 0xffd890, 0.4]] : l; };
    s.lampor = (g, x, y, t, L) => {
      L = L || {}; x = Math.round(x); y = Math.round(y);
      const a = nattA(L); if (a <= 0) return;
      const tr = stand && !!L.trasig, k = bygg(id, L), bx = x - 4, by = y - o.hojd;
      if (k.lysM) { g.globalAlpha = a * (tr ? 0.2 : 0.42); lagg(g, k.lysM, bx, by); }
      if (k.lysC) { g.globalAlpha = a * (tr ? 0.4 : 1); lagg(g, k.lysC, bx, by); }
      g.globalAlpha = a; if (!tr && (stand || o.livNatt)) o.liv(g, bx, by, t, L, true);
      g.globalAlpha = 1;
      tand(g, bx, by, k.lp, t, a, tr ? 1.5 : 5, tr ? 2 : 3);
    };
  }
  return s;
}

// =====================================================================================================================
// ISBANAN 4 × 3
// =====================================================================================================================
const IS = [0xf0fcff, 0xc4ecf8, 0x9cd8f0, 0x78bce0], IX = 32, IY = 28, IBW = 72, IBH = 74;
const ibLp = { bak: [], fram: [] };                              // lampornas platser i fotytans koordinater
// en flyttad vy in i bilden, så att allt räknas i fotytans koordinater (bildens (0, 0) = fotytans (−4, −22))
const flytt = (P) => ({ px: (x, y, c, a) => P.px(x + 4, y + 22, c, a), rect: (x, y, w, h, c, a) => P.rect(x + 4, y + 22, w, h, c, a), ellips: (x, y, a, b, c, d) => P.ellips(x + 4, y + 22, a, b, c, d), linje: (a, b, c, d, e) => P.linje(a + 4, b + 22, c + 4, d + 22, e) });
function vall(V, guld) {                                   // snövallen av mjuka högar
  const n = 34, lista = [];
  for (let i = 0; i < n; i++) { const a = i / n * TAU, s = Math.sin(a), c = Math.cos(a); if (s > 0 && Math.abs(c) < 0.24) continue; lista.push([Math.round(IX + c * 29), Math.round(IY + s * 17), 3 + (i % 3 === 0 ? 1 : 0), 2 + (i % 2)]); }
  lista.sort((a, b) => a[1] - b[1]);
  for (const [x, y, a, b] of lista) { V.ellips(x, y + 1, a, b, SNO[3]); klot(V, x, y, a, b, SNO); if (guld) V.rect(x - 1, y + b, 3, 1, R.gul[1]); }
}
const ibBak = (tr, n5, gu) => bildAv(`sasong:is:bak:${tr}:${n5}:${gu}`, IBW, IBH, (P) => {
  const V = flytt(P), lp = ibLp.bak; lp.length = 0;
  granP(V, 16, 9, 21, 5, true, lp); granP(V, 48, 9, 21, 5, true, lp);
  granP(V, 5, 14, 30, 7, true, lp); granP(V, 59, 14, 30, 7, true, lp);
  V.ellips(IX, IY, 31, 19, SNO[2]); V.ellips(IX, IY - 1, 30, 18, SNO[1]);
  // isen: vallens skugga upptill, blanka stråk och skridskospår
  V.ellips(IX, IY, 27, 15, IS[3]); V.ellips(IX, IY + 1, 26, 14, IS[1]);
  for (let y = -14; y <= 14; y++) for (let x = -26; x <= 26; x++) { if ((x * x) / 676.5 + (y * y) / 196.5 > 1) continue; const d = varv(x + y * 2 + 60, 34); if (d < 4 || (d > 6 && d < 8)) V.px(IX + x, IY + 1 + y, IS[0]); }
  for (const [a0, a1, rx, ry] of [[0.2, 2.6, 21, 10], [3, 5.4, 19, 8], [1, 2.2, 13, 6], [4, 6, 11, 5], [5.7, 6.8, 23, 11]]) for (let a = a0; a < a1; a += 0.05) V.px(Math.round(IX + Math.cos(a) * rx), Math.round(IY + 1 + Math.sin(a) * ry), IS[2]);
  vall(V, gu);
  // omklädningshuset mitt på bortre sidan
  const hx = 21;
  V.rect(hx + 1, -4, 21, 15, R.tra[1]); for (let y = -3; y < 11; y += 3) { V.rect(hx + 1, y, 21, 1, R.tra[2]); V.rect(hx + 1, y - 1, 21, 1, R.tra[0]); }
  V.rect(hx + 1, -4, 21, 2, R.tra[3]); V.rect(hx + 1, -4, 2, 15, R.tra[2]); V.rect(hx + 1, -4, 1, 15, R.tra[1]); V.rect(hx + 20, -4, 2, 15, R.tra[3]); V.rect(hx + 1, 10, 21, 1, R.tra[3]);
  V.rect(hx + 8, 0, 7, 11, R.vitt[1]); V.rect(hx + 9, 1, 5, 10, R.rod[2]); V.rect(hx + 9, 1, 1, 10, R.rod[1]); V.rect(hx + 10, 2, 3, 3, INNE); V.px(hx + 13, 6, R.gul[1]);
  for (const x of [hx + 4, hx + 16]) { V.rect(x - 1, 1, 5, 6, R.vitt[0]); V.rect(x, 2, 3, 4, INNE); V.rect(x + 1, 2, 1, 4, R.vitt[1]); V.rect(x - 1, 7, 5, 1, SNO[0]); }
  for (let j = 0; j < 12; j++) { const hw = 7 + Math.min(6, j * 0.62); for (let x = Math.ceil(IX - 0.5 - hw); x <= Math.floor(IX - 0.5 + hw); x++) { const u = (x - IX) / hw, br = 7 + Math.round(Math.sin(x * 0.9) * 1.2); V.px(x, -14 + j, j <= br ? (j === br || u > 0.8 ? SNO[2] : u < 0 || j < 3 ? SNO[0] : SNO[1]) : j === 11 ? (gu ? R.gul[1] : R.tra[4]) : (x + j) % 3 ? R.rod[2] : R.rod[3]); } }
  V.rect(hx + 16, -18, 3, 7, R.sten[2]); V.rect(hx + 16, -18, 1, 7, R.sten[1]); V.rect(hx + 15, -19, 5, 1, SNO[0]);
  for (let k = 0; k < 7; k++) lp.push([hx + 1 + Math.round(k * 3.4), -2, lp.length]);
  // skylten: en skridsko
  sak(P, 28, 9, 13, 10, (S) => { S.rect(1, 1, 11, 8, R.bla[2]); S.rect(1, 1, 11, 1, R.bla[1]); S.rect(4, 2, 3, 3, R.vitt[0]); S.rect(4, 5, 5, 1, R.vitt[0]); S.px(8, 4, R.vitt[1]); S.rect(3, 7, 7, 1, R.metall[1]); S.px(4, 6, R.metall[1]); S.px(8, 6, R.metall[1]); S.px(10, 6, R.metall[1]); });
  for (const [x, y, , f] of lp) V.px(x, y, f || R.lampaAv[0]);
  if (tr) {                                                      // vaken med sprickor
    for (const p of [[[25, 29], [20, 32], [16, 31], [12, 34]], [[43, 27], [48, 24], [53, 26]], [[32, 20], [31, 17], [33, 15]], [[40, 31], [45, 34], [49, 33]], [[20, 32], [22, 37]]]) for (let i = 0; i + 1 < p.length; i++) V.linje(...p[i], ...p[i + 1], 0x4a8cbc);
    V.ellips(33, 25, 12, 7, IS[0]); V.ellips(33, 25, 11, 6, IS[3]); V.ellips(33, 26, 10, 5, R.vatten[4]); V.ellips(33, 27, 9, 4, R.vatten[3]); V.rect(27, 25, 5, 1, R.vatten[1]); V.rect(35, 28, 4, 1, R.vatten[2]); V.rect(29, 29, 3, 1, R.vatten[2]);
    V.rect(36, 23, 4, 2, IS[0]); V.rect(36, 25, 4, 1, IS[2]); V.rect(25, 28, 3, 1, IS[0]); V.rect(25, 29, 3, 1, IS[2]);
  }
});
const ibFram = (tr, n5, gu) => bildAv(`sasong:is:fram:${tr}:${n5}:${gu}`, IBW, IBH, (P) => {
  const V = flytt(P), lp = ibLp.fram; lp.length = 0;
  granP(V, 5, 46, 18, 5, true, lp); granP(V, 58, 46, 18, 5, true, lp);
  // insteget: en trämatta mellan två polkagrisstolpar
  V.rect(26, 42, 13, 5, R.tra[1]); V.rect(26, 42, 13, 1, R.tra[0]); V.rect(26, 44, 13, 1, R.tra[2]); V.rect(26, 46, 13, 1, R.tra[3]);
  for (const x of [23, 39]) { for (let y = 34; y < 47; y++) for (let i = 0; i < 3; i++) V.px(x + i, y, varv(y - i, 4) < 2 ? (i === 2 ? R.rod[2] : R.rod[1]) : i === 2 ? R.vitt[2] : R.vitt[0]); V.ellips(x + 1, 33, 2, 1, gu ? R.gul[1] : SNO[0]); lp.push([x + 1, 32, lp.length]); }
  for (const [x, y, , f] of lp) V.px(x, y, f || R.lampaAv[0]);
  if (tr) sak(P, 24, 54, 25, 13, (S) => {                        // bommen framför vaken
    for (const x of [3, 20]) { S.rect(x, 1, 2, 11, R.tra[1]); S.rect(x + 1, 2, 1, 10, R.tra[3]); }
    for (let i = 0; i < 23; i++) for (let j = 0; j < 4; j++) S.px(1 + i, 3 + j, varv(i - j, 6) < 3 ? R.rod[j < 1 ? 0 : j < 3 ? 1 : 2] : j < 3 ? R.vitt[0] : R.vitt[2]); });
});
const AKF = [[R.rod, R.vitt, R.bla], [R.gul, R.rod, R.lila], [R.mynta, R.gul, R.bla], [R.lila, R.turkos, R.tra], [R.bla, R.ora, R.bla], [R.rosa, R.mynta, R.lila], [R.ora, R.bla, R.tra], [R.turkos, R.rosa, R.bla]];
const HARF = [0x7c4a2a, 0xf6d050, 0x34283f, 0xd9643a, 0xa46a3a, 0x52301e];
const akare = (i, dir, steg) => bildAv(`sasong:ak${i}:${dir}:${steg}`, 11, 16, (P) => { const [a, b, c] = AKF[i]; figurP(P, dir, steg, { hatt: b, har: HARF[i % 6], hud: HUD[(i * 3 + 1) % 5], topp: a, ner: i % 3 === 1 ? c : c.slice(1), halsduk: b, skridsko: 1, kjol: i % 3 === 1, vante: b[2] }); });
let ibDuk = null;
const isbana = {
  fot: [4, 3], hojd: 22,
  rita(g, x, y, t, L) {
    L = L || {}; x = Math.round(x); y = Math.round(y);
    const tr = !!L.trasig, n = L.niva || 1;
    markskugga(g, x + 32, y + 31, 33, 16);
    lagg(g, ibBak(tr, n >= 5, n >= 10), x - 4, y - 22);
    if (n >= 5) for (const m of [-1, 1]) for (let i = 0; i <= 15; i++) {      // vimplar från husets tak ut till granarna
      const px = x + 32 + m * (12 + i), py = y - 5 + Math.round(Math.sin(i / 15 * Math.PI) * 3); punkt(g, px, py, R.vitt[1]);
      if (i % 4 === 1) { const c = [R.rod, R.gul, R.mynta, R.bla][(i >> 2) % 4]; punkt(g, px, py + 1, c[1], 3, 2); punkt(g, px + 1, py + 3, c[2]); }
    }
    if (!tr) {
      const s = Math.floor(t * 3); for (let i = 0; i < 3; i++) if ((s + i * 2) % 6 < 2) punkt(g, x + [16, 44, 30][i], y + [27, 24, 39][i], 0xffffff);
      const lista = [];
      for (let i = 0; i < Math.min(8, L.akare || 0); i++) {      // platsen beror bara på i och t, så ingen hoppar när antalet ändras
        const a = -t * 0.85 + (i % 6) * TAU / 6 + (i > 5 ? 0.5 : 0), k = i > 5 ? 0.4 : i % 2 ? 0.74 : 1; lista.push([i, a, Math.round(x + 32 + Math.cos(a) * 21 * k), Math.round(y + 30 + Math.sin(a) * 9.5 * k)]);
      }
      lista.sort((a, b) => a[3] - b[3]);
      for (const [i, a, px, py] of lista) {                      // framme glider de åt höger
        const s2 = Math.sin(a), sida = Math.abs(s2) > 0.42, steg = Math.sin(t * 4 + i * 1.7) > 0 ? 1 : 0;
        punkt(g, px - 3, py + 1, IS[3], 7, 1);
        lagg(g, akare(i, sida ? 3 : Math.cos(a) > 0 ? 1 : 0, steg), px - 5, py - 13, sida && s2 < 0);
      }
    }
    lagg(g, ibFram(tr, n >= 5, n >= 10), x - 4, y - 22);
    if (!tr) anga(g, x + 38, y - 20, t, 2, 2, 0.35, R.vitt[0], 0.6);
  },
  lampor(g, x, y, t, L) {
    L = L || {}; x = Math.round(x); y = Math.round(y);
    const a = nattA(L), tr = !!L.trasig, n = L.niva || 1; if (a <= 0) return;
    // isen skimrar: motivet en gång till, svagt, ovanpå mörkret
    if (!ibDuk) { ibDuk = document.createElement('canvas'); ibDuk.width = 84; ibDuk.height = 84; }
    const k = ibDuk.getContext('2d'); k.clearRect(0, 0, 84, 84); isbana.rita(k, 10, 28, t, L);
    g.globalAlpha = a * (tr ? 0.14 : 0.4); g.drawImage(ibDuk, x - 10, y - 28);
    g.globalAlpha = a * (tr ? 0.4 : 1);
    for (const wx of [25, 37]) { punkt(g, x + wx, y + 2, 0xffd060, 1, 4); punkt(g, x + wx + 2, y + 2, 0xffc040, 1, 4); punkt(g, x + wx, y + 2, 0xfff0a0); }
    g.globalAlpha = 1;
    for (const l of [ibLp.bak, ibLp.fram]) tand(g, x, y, l, t, a, tr ? 1.5 : 4, tr ? 2 : 3);
    if (n >= 5 && !tr) { const s = Math.floor(t * 4); for (let i = 0; i < 18; i++) { const u = i / 18 * TAU + 0.17; if (Math.abs(Math.cos(u)) < 0.3 || (i + s) % 3 === 0) continue; g.globalAlpha = a; glimt(g, Math.round(x + 32 + Math.cos(u) * 29), Math.round(y + 27 + Math.sin(u) * 17), KUL[i % 5]); } g.globalAlpha = 1; }
  },
  ljus(t, L) { return L && L.trasig ? [[32, 6, 18, 0xffd890, 0.4]] : [[32, 28, 32, 0xc8e8ff, 0.8], [32, 6, 18, 0xffd080, 0.8], [5, -2, 14, 0xffc890, 0.6], [59, -2, 14, 0xffc890, 0.6], [5, 38, 12, 0xffc890, 0.5], [59, 38, 12, 0xffc890, 0.5]]; },
  ikon: () => bildAv('sasong:ikon:isbana', 24, 24, (P) => {
    P.ellips(12, 17, 10, 5, SNO[2]); P.ellips(12, 16, 10, 5, SNO[0]); P.ellips(12, 16, 8, 3, IS[2]); P.ellips(12, 17, 8, 2, IS[1]); P.linje(6, 18, 9, 16, IS[0]); P.linje(15, 19, 18, 16, IS[0]);
    granP(P, 4, 12, 11, 4, true); granP(P, 20, 12, 11, 4, true); sak(P, 6, 3, 11, 16, (S) => figurP(S, 3, 1, { hatt: R.gul, har: HARF[0], hud: HUD[1], topp: R.rod, ner: R.bla, halsduk: R.gul, skridsko: 1, vante: R.gul[2] }));
  }),
};

export const SPRITES = {
  glogg: motiv('glogg'),
  isbana,
  paraply: motiv('paraply'),
  paskagg: motiv('paskagg'),
  paskris: motiv('paskris'),
  honshus: motiv('honshus'),
  majstang: motiv('majstang'),
  jordgubbar: motiv('jordgubbar'),
  haxkittel: motiv('haxkittel'),
  spoktrad: motiv('spoktrad'),
  godisbod: motiv('godisbod'),
  svamphus: motiv('svamphus'),
};
