// folk.js – allt som lever och rör sig i parken, i Drömgården-stilen (se GRAFIK.md, avsnittet «folk.js»):
// besökarna (vuxen ca 10 × 18, barn ca 10 × 14), städare, mekaniker, maskotar i dräkt, parkkatten Pip,
// skräp, pratbubblor, rök, verktygsskylt, ballonger, byggställning och stjärnor.
// Varje bildruta ritas en gång i en ARK.Pix och sparas (bildAv). Motorn ritar 100+ figurer per bildruta,
// så det enda som ritas direkt på duken är markskuggan, ballongsnöret och några få punkter.
// Ljuset kommer uppifrån vänster. En vänstervänd figur ritas spegelvänd i bufferten men ljussätts i skärmens
// riktning, så ljuset stämmer i alla fyra riktningar.
import { R, HUD, A, bildAv, lagg, ruta, markskugga, punkt } from './hjalp.js';

const mix = (a, b, t) => A().mix(a, b, t), mul = (c, f) => A().mul(c, f);
const OGA = 0x2a1a26, GLIMT = 0xfff8ec, MUN = 0xa8323c, SNORE = 0xf0e4cc;
const VIT = [0xfff8ec, 0xf0e4cc, 0xd8c8ac], SKO = [0x94603a, 0x74482c, 0x52301e], STRA = [0xfff0a0, 0xf2cc5c, 0xcc9838];
const GRONHUD = [0xd8eaa0, 0xb6d47a, 0x8aae5a];
const HAR = [[0xffb85c, 0xe8822e, 0xb4541e], [0xffe9a0, 0xf2c860, 0xc89438], [0xb88458, 0x8a5a34, 0x5e3a20], [0x6a6478, 0x46405a, 0x2c2840],
  [0x8a5c48, 0x603c2c, 0x40261e], [0xf2f0ec, 0xcfccd4, 0xa09cac], [0xff9a8c, 0xe85a5c, 0xb0303e], [0xd8a878, 0xb07c4c, 0x845630]];
const TROJA = [[0xffb0a0, 0xec6a58, 0xc0403c], [0xa8e4b8, 0x62c084, 0x3a9462], [0xffe9a0, 0xf6cc5c, 0xd89e38], [0xb8d8ff, 0x78a8ec, 0x4a78c8],
  [0xe0b8f0, 0xb884d8, 0x8a58b0], [0xffd0a0, 0xf6a04a, 0xd07428], [0xb0f4ec, 0x40c8c0, 0x24948e], [0xfff8ec, 0xf0e4cc, 0xd4c4a8],
  [0xffd0e0, 0xf592b8, 0xd0648e], [0x8a9ad8, 0x4e5ca8, 0x343e7c]];
const BYXOR = [[0x8fbcf2, 0x5a90dc, 0x3d6cb8], [0xa8b4c8, 0x74829c, 0x4e5a74], [0xd8b088, 0xb48658, 0x8a603a], [0x7a6a78, 0x4e4252, 0x342a3a],
  [0x8ed8a0, 0x52ac70, 0x347e52], [0xf0dcb8, 0xd8bc8c, 0xb09060], [0xff9c84, 0xe05a4a, 0xb03a3a]];
const HATT = [[0xff9c84, 0xe8604c, 0xc23e3a], [0xb8d8ff, 0x5a90dc, 0x3d6cb8], [0xfff3ac, 0xf6d365, 0xdba640], [0xa8e4b8, 0x52ac70, 0x347e52],
  [0xe0b8f0, 0xa874d0, 0x7a4ca8], [0xfff8ec, 0xf0e4cc, 0xd4c4a8]];
const BALL = [[0xff9a84, 0xe8604c, 0xc23e3a], [0xb8d8ff, 0x5a90dc, 0x3d6cb8], [0xfff0a0, 0xf6d050, 0xd8a030], [0xb4ec84, 0x67b44a, 0x3e8a3a],
  [0xffd0e0, 0xf6a0c0, 0xd8709a], [0xe0b8f0, 0xa874d0, 0x7a4ca8]];
const OVERALL = { stadare: [0xa8e4b8, 0x52ac70, 0x347e52], mekaniker: [0x9cc4f8, 0x5a90dc, 0x3d6cb8], jonglor: [0xf8a8c4, 0xe0588c, 0xb03468], guld: [0xfff0a0, 0xf0c040, 0xb8802c] };

// färgerna i små «bildkartor» (ikoner, saker i handen, skräp)
const K = { k: 0x56321e, w: 0xfff8ec, v: 0xf0e4cc, e: 0xd8c8ac, r: 0xe8604c, R: 0xc23e3a, q: 0xff9a84, y: 0xf6d050, Y: 0xd8a030, l: 0xfff0a0,
  b: 0x5a90dc, B: 0x3d6cb8, c: 0xb8d8ff, g: 0x86c04a, G: 0x4c8a36, o: 0xe2c27e, O: 0xc8a062, n: 0xa46a3a, N: 0x7c4a2a, t: 0xc98e52, T: 0xe8b878,
  p: 0xf6a0c0, P: 0xd8709a, i: 0xffd0e0, s: 0xb8c4cc, S: 0x8894a0, m: 0xe8eef0, u: 0xa874d0, U: 0x7a4ca8, d: 0x443e3c };
function karta(P, x0, y0, rader) {
  rader.forEach((rad, j) => { for (let i = 0; i < rad.length; i++) { const c = K[rad[i]]; if (c !== undefined) P.px(x0 + i, y0 + j, c); } });
}
const kartBild = (nyckel, rader, o) => bildAv(nyckel, Math.max(...rader.map((r) => r.length)) + 2, rader.length + 2, (P) => karta(P, 1, 1, rader), o);

// en ritare som kan spegelvända (flip) men alltid ljussätter i skärmens riktning: ljus vänsterkant, skugga högerkant
function ritare(P, flip) {
  const fx = (x, w = 1) => (flip ? P.w - x - w : x);
  return {
    p(x, y, c) { P.px(fx(x), y, c); },
    r(x, y, w, h, c) { P.rect(fx(x, w), y, w, h, c); },
    m(x, y, w, h, r) { const X = fx(x, w); P.rect(X, y, w, h, r[1]); if (w >= 3) P.rect(X, y, 1, h, r[0]); if (w >= 2) P.rect(X + w - 1, y, 1, h, r[2]); },
    e(cx, cy, rx, ry, c) { P.ellips(fx(cx), cy, rx, ry, c); },
    b(cx, cy, rx, ry, r) { boll(P, fx(cx), cy, rx, ry, r); },
  };
}
// en rund form med ljus kant uppe till vänster och skuggkant nere till höger
function boll(P, cx, cy, rx, ry, r) {
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    if ((x * x) / (rx * rx + 0.5) + (y * y) / (ry * ry + 0.5) > 1) continue;
    const d = x / rx + y / ry;
    P.px(cx + x, cy + y, d > 0.72 ? r[2] : d < -0.95 ? r[0] : r[1]);
  }
}

// ---------- utseendet ur ett frö (256 olika besökare) ----------
const UT = [];
function utseende(i) {
  if (UT[i]) return UT[i];
  const r = A().rng(i * 7919 + 101), n = (k) => Math.floor(r() * k);
  r(); r();
  const u = { i, barn: r() < 0.3, hud: n(5), har: n(8), frisyr: n(8), troja: n(10), trojTyp: n(5), byxor: n(7),
    botten: [0, 0, 0, 0, 1, 1, 2][n(7)], hatt: [0, 0, 0, 0, 0, 0, 1, 1, 1, 2, 3, 4, 5][n(13)], hattFarg: n(6) };
  if (u.hatt === 5 && !u.barn) u.hatt = 0;                // partyhattar bara på barn
  if (u.barn && u.har === 5) u.har = 1;                 // inga gråhåriga barn
  if (u.barn && u.botten === 0 && r() < 0.5) u.botten = 1;
  if (u.frisyr === 7 && (u.barn || u.botten === 2)) u.frisyr = 0;
  return (UT[i] = u);
}
const lookNr = (fro) => (((fro | 0) % 256) + 256) % 256;

// ---------- människan ----------
// Bufferten är 24 × 32. Huvudet ligger på kolumn 8–15, skorna på rad 29. Fötternas mitt = (12, 30).
const BW = 24, BH = 32, BAS = 29;
function geom(barn, ram) {
  const ll = barn ? 2 : 4, tl = barn ? 3 : 5, bob = ram === 0 || ram === 2 || ram === 5 ? 1 : 0;
  const ly0 = ram === 4 ? BAS - 1 : BAS - ll + bob;
  return { ll, tl, ly0, tt: ly0 - tl, h0: ly0 - tl - 8 };
}
const HANDKOL = [16, 7, 8, 15];   // kolumnen för handen som håller något, per riktning
// vy 0 fram · 1 bak · 2 vänster · 3 höger. ram 0–3 gång (1 = står), 4 sitter, 5 böjd (arbetar).
// o: { hall, gron (0–2), overall (ramp), keps (ramp) }
function manniska(P, u, vy, ram, o) {
  const D = ritare(P, vy === 2), sida = vy >= 2, bak = vy === 1, fram = vy === 0;
  const { tl, ly0, tt, h0 } = geom(u.barn, ram), sit = ram === 4, steg = ram === 0 ? 1 : ram === 2 ? -1 : 0;
  let hud = HUD[u.hud];
  if (o.gron) hud = hud.map((c, k) => mix(c, GRONHUD[k], o.gron === 2 ? 0.85 : 0.5));
  const kind = o.gron ? mix(hud[1], 0x6a9a4a, 0.45) : mix(hud[1], 0xf07868, 0.55);
  const hr = HAR[u.har], tr = o.overall || TROJA[u.troja], by = o.overall || BYXOR[u.byxor];
  const botten = o.overall ? 0 : u.botten, typ = o.overall ? 9 : u.trojTyp;
  const tyg = botten === 1 ? (u.barn ? 1 : 2) : botten === 2 ? 0 : 99;   // så många rader av benet som har byxtyg
  const ben = (i) => (i < tyg ? by : hud);
  const kjolRader = u.barn ? 1 : 2;

  // ----- ben och skor -----
  if (!sida) {
    if (sit) {
      D.m(9, BAS - 1, 3, 1, ben(0)); D.m(12, BAS - 1, 3, 1, ben(0));
      if (botten === 2) D.m(8, BAS - 1, 8, 1, by);
      D.m(9, BAS, 2, 1, SKO); D.m(13, BAS, 2, 1, SKO);
    } else {
      const lyft = [steg > 0 ? 1 : 0, steg < 0 ? 1 : 0];
      [9, 12].forEach((x, k) => {
        const slut = BAS - 1 - lyft[k];
        for (let y = ly0, i = 0; y <= slut; y++, i++) D.m(x, y, 3, 1, ben(i));
        D.m(x, slut + 1, 3, 1, SKO);
      });
      if (botten === 2) D.m(8, ly0, 8, Math.min(kjolRader, BAS - ly0), by);
    }
  } else if (sit) {
    D.m(11, BAS - 1, 5, 1, botten === 2 ? by : ben(0)); D.r(14, BAS, 3, 1, SKO[1]); D.p(16, BAS, SKO[2]);
  } else {
    const n = BAS - ly0;
    const ettBen = (riktn, bortre) => {
      for (let i = 0; i < n; i++) {
        const off = Math.round((riktn * 2 * (i + 1)) / n), m = ben(i);
        D.r(11 + off, ly0 + i, 2, 1, bortre ? m[2] : m[1]); if (!bortre) D.p(11 + off, ly0 + i, m[0]);
      }
      D.r(11 + riktn * 2, BAS, 3, 1, bortre ? SKO[2] : SKO[1]);
    };
    if (steg) { ettBen(-steg, true); ettBen(steg, false); }
    else { for (let i = 0; i < n; i++) D.p(10, ly0 + i, ben(i)[2]); D.p(10, BAS, SKO[2]); ettBen(0, false); }
    if (botten === 2) D.m(10, ly0, 5, Math.min(kjolRader, n), by);
  }

  // ----- bål och armar -----
  const rand = u.troja === 7 || u.troja === 2 ? 0x5a90dc : 0xfff8ec;
  const al = tl - 1, arm = typ === 4 ? 1 : al - 1;   // armens längd och hur många rader som är ärm
  if (!sida) {
    D.m(9, tt, 6, tl, tr);
    if (typ === 1) for (let y = tt + 1; y < tt + tl; y += 2) D.r(9, y, 6, 1, rand);
    if (fram) {
      if (typ === 0 || typ === 4 || typ === 9) D.r(11, tt, 2, 1, hud[1]);
      if (typ === 2) { D.r(10, tt + 1, 4, tl - 1, by[1]); D.p(10, tt, by[1]); D.p(13, tt, by[1]); D.p(10, tt + 1, 0xf6d050); D.p(13, tt + 1, 0xf6d050); }
      if (typ === 3) { D.r(11, tt, 1, tl, VIT[0]); D.r(12, tt, 1, tl, VIT[1]); }
      if (typ === 4 && tl > 3) D.r(11, tt + 2, 2, 2, rand);
      if (typ === 9) { D.r(12, tt + 1, 1, tl - 1, tr[2]); D.p(10, tt + 2, tr[0]); D.p(13, tt + 1, 0xf6d050); }
    } else if (typ === 2) { D.r(10, tt, 1, tl, by[1]); D.r(13, tt, 1, tl, by[1]); D.r(10, tt + tl - 1, 4, 1, by[1]); }
    const hallV = o.hall && bak, hallH = o.hall && fram;
    const enArm = (kol, ton, langd, hall, ut) => {
      if (hall) { D.p(kol, tt, tr[ton]); D.p(kol, tt + 1, tr[ton]); D.p(kol + ut, tt + 1, hud[1]); return; }
      for (let i = 0; i < langd; i++) D.p(kol, tt + i, i < Math.min(arm, langd - 1) ? tr[ton] : hud[ton === 0 ? 1 : 2]);
    };
    enArm(8, 0, al - (steg > 0 ? 1 : 0), hallV, -1);
    enArm(15, 2, al - (steg < 0 ? 1 : 0), hallH, 1);
  } else {
    D.m(10, tt, 4, tl, tr);
    if (typ === 1) for (let y = tt + 1; y < tt + tl; y += 2) D.r(10, y, 4, 1, rand);
    if (typ === 2) D.r(12, tt + 1, 2, tl - 1, by[1]);
    if (typ === 3) D.r(13, tt, 1, tl, VIT[1]);
    if (o.hall) { D.p(11, tt, tr[2]); D.r(11, tt + 1, 4, 1, tr[2]); D.p(15, tt + 1, hud[1]); }
    else for (let i = 0; i < al; i++) { const off = steg && i >= (al > 2 ? 2 : 1) ? -steg : 0; D.p(11 + off, tt + i, i < Math.min(arm, al - 1) ? tr[2] : hud[2]); }
  }

  // ----- huvud -----
  D.m(9, h0, 6, 1, hud); D.m(8, h0 + 1, 8, 6, hud); D.m(9, h0 + 7, 6, 1, hud);
  if (fram) {
    D.r(9, h0 + 4, 2, 2, OGA); D.r(13, h0 + 4, 2, 2, OGA); D.p(9, h0 + 4, GLIMT); D.p(13, h0 + 4, GLIMT);
    D.p(9, h0 + 6, kind); D.p(14, h0 + 6, kind); D.r(11, h0 + 6, 2, 1, MUN);
  } else if (sida) {
    D.r(13, h0 + 4, 2, 2, OGA); D.p(13, h0 + 4, GLIMT); D.p(12, h0 + 6, kind); D.p(14, h0 + 6, MUN); D.p(16, h0 + 5, hud[1]); D.p(11, h0 + 5, hud[2]);
  }
  // håret: 0 kort · 1 lugg · 2 långt · 3 tofsar · 4 hästsvans · 5 lockigt/afro · 6 knut · 7 snaggat
  const f = u.frisyr, BAND = 0xe8604c;
  if (fram) {
    if (f === 7) { D.r(9, h0, 6, 1, hr[1]); D.r(8, h0 + 1, 8, 1, hr[2]); D.p(8, h0 + 2, hr[2]); D.p(15, h0 + 2, hr[2]); }
    else {
      D.m(9, h0, 6, 1, hr); D.m(8, h0 + 1, 8, 2, hr); D.p(8, h0 + 3, hr[1]); D.p(15, h0 + 3, hr[2]); D.r(10, h0 + 1, 2, 1, hr[0]);
      if (f === 0 || f === 4 || f === 6) D.r(12, h0 + 2, 2, 1, hud[1]);
      if (f === 1) D.r(9, h0 + 3, 2, 1, hr[1]);
      if (f === 2) { D.r(7, h0 + 2, 1, 8, hr[1]); D.r(16, h0 + 2, 1, 8, hr[2]); D.r(8, h0 + 3, 1, 5, hr[1]); D.r(15, h0 + 3, 1, 5, hr[2]); D.p(11, h0 + 2, hud[1]); }
      if (f === 3) { D.r(6, h0 + 3, 2, 3, hr[1]); D.p(6, h0 + 3, hr[0]); D.r(16, h0 + 3, 2, 3, hr[2]); D.p(7, h0 + 2, BAND); D.p(16, h0 + 2, BAND); D.r(11, h0 + 2, 2, 1, hud[1]); }
      if (f === 4) D.r(16, h0 + 2, 1, 3, hr[2]);
      if (f === 5) { D.m(9, h0 - 1, 6, 1, hr); D.m(7, h0, 10, 3, hr); D.r(7, h0 + 3, 2, 2, hr[1]); D.r(15, h0 + 3, 2, 2, hr[2]); D.p(10, h0, hr[0]); D.p(13, h0 + 1, hr[2]); }
      if (f === 6) { D.m(10, h0 - 2, 4, 2, hr); D.p(11, h0 - 2, hr[0]); }
    }
  } else if (bak) {
    if (f === 7) { D.m(9, h0, 6, 1, hr); D.r(8, h0 + 1, 8, 3, hr[2]); D.r(9, h0 + 1, 5, 2, hr[1]); }
    else {
      D.m(9, h0, 6, 1, hr); D.m(8, h0 + 1, 8, 6, hr); D.r(10, h0 + 7, 4, 1, hud[2]); D.r(10, h0 + 1, 2, 1, hr[0]); D.p(12, h0 + 4, hr[2]); D.p(10, h0 + 5, hr[2]);
      if (f === 2) { D.m(8, h0 + 7, 8, 2, hr); D.m(9, h0 + 9, 6, 1, hr); D.r(7, h0 + 2, 1, 7, hr[0]); D.r(16, h0 + 2, 1, 7, hr[2]); D.r(10, h0 + 3, 1, 5, hr[0]); D.r(13, h0 + 4, 1, 5, hr[2]); D.r(11, h0 + 9, 1, 1, hr[2]); }
      if (f === 3) { D.r(6, h0 + 3, 2, 3, hr[1]); D.p(6, h0 + 3, hr[0]); D.r(16, h0 + 3, 2, 3, hr[2]); D.p(7, h0 + 2, BAND); D.p(16, h0 + 2, BAND); }
      if (f === 4) { D.r(11, h0 + 3, 2, 7, hr[2]); D.p(11, h0 + 4, hr[1]); D.r(11, h0 + 3, 2, 1, BAND); }
      if (f === 5) { D.m(9, h0 - 1, 6, 1, hr); D.m(7, h0, 10, 6, hr); D.p(10, h0 + 1, hr[0]); D.p(13, h0 + 3, hr[2]); }
      if (f === 6) { D.m(10, h0 - 2, 4, 2, hr); D.p(11, h0 - 2, hr[0]); }
    }
  } else {
    if (f === 7) { D.r(9, h0, 6, 1, hr[1]); D.r(8, h0 + 1, 7, 1, hr[2]); D.r(8, h0 + 2, 2, 2, hr[2]); }
    else {
      D.m(9, h0, 6, 1, hr); D.m(8, h0 + 1, 8, 1, hr); D.r(8, h0 + 2, 7, 1, hr[1]); D.r(8, h0 + 3, 3, 3, hr[1]); D.r(8, h0 + 6, 2, 1, hr[1]); D.r(10, h0 + 1, 2, 1, hr[0]);
      if (f === 1) D.r(14, h0 + 3, 1, 1, hr[1]);
      if (f === 2) { D.m(7, h0 + 2, 4, 8, hr); D.p(9, h0 + 6, hr[2]); }
      if (f === 3) { D.r(9, h0 + 5, 2, 4, hr[2]); D.r(9, h0 + 5, 2, 1, BAND); }
      if (f === 4) { D.r(6, h0 + 2, 2, 2, hr[1]); D.r(5, h0 + 3, 2, 4, hr[2]); D.p(7, h0 + 2, BAND); }
      if (f === 5) { D.m(9, h0 - 1, 6, 1, hr); D.m(7, h0, 10, 3, hr); D.r(7, h0 + 3, 4, 3, hr[1]); D.p(10, h0, hr[0]); }
      if (f === 6) { D.m(8, h0 - 2, 3, 2, hr); }
    }
  }
  // hattar: 1 keps · 2 solhatt · 3 mössa · 4 rosett · 5 partyhatt
  const hatt = o.keps ? 1 : u.hatt, ht = o.keps || HATT[u.hattFarg];
  if (hatt === 1) {
    D.m(9, h0 - 1, 6, 1, ht); D.m(8, h0, 8, 2, ht); D.p(10, h0 - 1, ht[0]);
    if (fram) { D.r(8, h0 + 2, 8, 1, ht[2]); D.r(11, h0, 2, 1, VIT[0]); }
    else if (bak) D.r(11, h0 + 1, 2, 1, ht[2]);
    else { D.r(13, h0 + 2, 5, 1, ht[2]); D.r(8, h0 + 2, 5, 1, hr[1]); }
  }
  if (hatt === 2) { D.m(10, h0 - 2, 4, 1, STRA); D.m(9, h0 - 1, 6, 1, STRA); D.r(9, h0, 6, 1, ht[1]); D.m(5, h0 + 1, 14, 1, STRA); D.r(6, h0 + 2, 12, 1, STRA[2]); D.r(5, h0 + 1, 6, 1, STRA[0]); }
  if (hatt === 3) { D.m(9, h0 - 1, 6, 1, ht); D.m(8, h0, 8, 2, ht); D.m(8, h0 + 2, 8, 1, VIT); D.m(11, h0 - 3, 2, 2, VIT); D.p(10, h0 - 1, ht[0]); }
  if (hatt === 4) { const x = fram ? 13 : bak ? 8 : 9; D.p(x, h0 - 1, ht[0]); D.p(x + 2, h0 - 1, ht[1]); D.r(x, h0, 3, 1, ht[1]); D.p(x + 1, h0, ht[2]); }
  if (hatt === 5) {
    [[11, 2], [11, 2], [10, 4], [10, 4], [9, 6]].forEach(([x, w], k) => D.m(x, h0 - 5 + k, w, 1, k % 2 ? VIT : ht));
    D.r(11, h0 - 6, 2, 1, 0xf6d050);
  }
}
function gastBild(nr, vy, ram, hall, gron) {
  return bildAv(`g|${nr}|${vy}|${ram}|${hall}|${gron}`, BW, BH, (P) => manniska(P, utseende(nr), vy, ram, { hall, gron }));
}
function personalBild(typ, nr, vy, ram, hall) {
  return bildAv(`p|${typ}|${nr}|${vy}|${ram}|${hall}`, BW, BH, (P) => {
    const u = { ...utseende(nr * 37 + (typ === 'stadare' ? 5 : 11)), barn: false, hatt: 1 };
    if (u.frisyr === 5 || u.frisyr === 6) u.frisyr = 0;
    manniska(P, u, vy, ram, { hall, overall: OVERALL[typ] || OVERALL.stadare, keps: OVERALL[typ] || OVERALL.stadare });
  });
}

// ---------- saker i handen ----------
const SAK = {
  glass: ['.iip.', 'ipppP', 'ipppP', 'TooOn', '.ooO.', '.oOO.', '..O..'],
  popcorn: ['.wlw.', 'wlwlw', 'rwrwr', 'rwrwR', 'rwrwR', '.wrR.'],
  sockervadd: ['.iip.', 'ipppp', 'ipppP', 'pppPP', '.pPP.', '..e..', '..e..'],
  korv: ['.qrrR.', 'oyoyoO', 'ToooOO', '.oOO..'],
  dricka: ['...w.', '..w..', 'cbbbB', 'cbbbB', 'wwwwe', 'cbbbB', '.bbB.'],
  kaffe: ['.w.w.', '..w..', 'wwwwe', 'tttNe', 'wwwwe', '.wwe.'],
  pommes: ['y.y.Y', 'yYyYy', 'rrrrR', 'rwwrR', 'rrrrR', '.rrR.'],
  munk: ['.ipP.', 'ipppP', 'p.k.P', 'oppPO', '.oOO.'],
  pizza: ['ToooO', 'yryYy', '.yYr.', '.yyY.', '..Y..'],
  souvenir: ['T.rrr', 'TrrrR', 'Trr..', 'T....', 'n....', 'n....'],
  nalle: ['T...n', 'TtttN', 'tktkN', 'ttvtN', '.ttN.', 'TttNN', '.t.N.'],
};
const sakBild = (namn) => kartBild('sak|' + namn, SAK[namn]);
function ballongBild(farg) {
  return bildAv('ballong|' + farg, 9, 12, (P) => { const r = BALL[farg]; boll(P, 4, 5, 3, 4, r); P.px(3, 3, 0xfff8ec); P.px(2, 4, r[0]); P.px(4, 10, r[2]); });
}
// saken i handen, eller ballongen på sitt snöre. (hx, hy) = handen på duken.
function ritaSak(g, hx, hy, t, L, vy, nr) {
  const item = L.item;
  if (item === 'ballong') {
    const lut = L.gar ? (vy === 3 ? -1 : vy === 2 ? 1 : 0) : 0, s = Math.round(Math.sin(t * 1.8 + nr) * 1.4);
    g.fillStyle = '#f0e4cc';
    g.fillRect(hx, hy - 4, 1, 4); g.fillRect(hx + lut, hy - 8, 1, 4); g.fillRect(hx + lut + (s > 0 ? 1 : s < 0 ? -1 : 0), hy - 12, 1, 4);
    lagg(g, ballongBild(((L.ballong | 0) % 6 + 6) % 6), hx + lut * 2 + s - 4, hy - 23);
    return;
  }
  if (!SAK[item]) return;
  const c = sakBild(item);
  if (item === 'nalle') lagg(g, c, hx - 3 + (vy === 0 || vy === 3 ? -1 : 1), hy - 4, vy === 1 || vy === 2);
  else lagg(g, c, hx - (c.width >> 1) + (vy === 1 || vy === 2 ? -1 : 1), hy + 1 - c.height, vy === 1 || vy === 2);
}

// ---------- verktyg ----------
function kvastBild(lut) {
  return bildAv('kvast|' + lut, 13, 17, (P) => {
    const bx = 6 + lut * 3; P.linje(6, 1, bx, 11, 0xc98e52); P.px(6, 1, 0xe8b878);
    P.rect(bx - 1, 12, 3, 1, 0xa46a3a); P.rect(bx - 2, 13, 5, 2, 0xf6d050); P.rect(bx - 2, 13, 1, 2, 0xfff0a0); P.rect(bx + 2, 13, 1, 2, 0xd8a030); P.px(bx, 14, 0xd8a030);
  });
}
const NYCKEL = [['m.m', 'mmm', '.s.', '.s.', '.S.'], ['...m.', '..smm', '.s...', 'S....'], ['...mm', 'Sssm.', '...mm']];
const nyckelBild = (v) => kartBild('nyckel|' + v, NYCKEL[v]);
const sackBild = () => kartBild('sack', ['..dd..', '.dUUd.', 'uUUUUd', 'uUUUUd', 'uUUUUd', '.UUUd.']);

// ---------- maskotarna och Pip: runda, gosiga figurer ----------
// Bufferten är 34 × 44, mitten på kolumn 16, fötterna på rad 40. Fötternas mitt = (16, 41).
const DW = 34, DH = 44, DCX = 16, DBAS = 40;
const DJUR = {
  bjorn: { r: [0xdca870, 0xb47c48, 0x845430], ljus: 0xfff1d6, inre: 0xf0c8a0, oron: 'rund', svans: 'nubb', nos: 0x56321e, fluga: [0xff9a84, 0xe8604c, 0xc23e3a], hr: [6, 5], kr: [6, 6] },
  kanin: { r: [0xfffdf6, 0xf4e8d4, 0xd4c0a4], ljus: 0xffe4ec, inre: 0xf6a0c0, oron: 'lang', svans: 'boll', nos: 0xe8709a, fluga: [0xb8d8ff, 0x5a90dc, 0x3d6cb8], hr: [6, 5], kr: [6, 6] },
  katt: { r: [0xe4c0f4, 0xb88ad8, 0x8a5cb0], ljus: 0xfff1d6, inre: 0xf6a0c0, oron: 'spets', svans: 'lang', nos: 0xe8709a, fluga: [0xfff0a0, 0xf6d050, 0xd8a030], hr: [6, 5], kr: [6, 6] },
  pip: { r: [0xffc078, 0xee9448, 0xc06a2c], ljus: 0xfff1d6, inre: 0xf6a0c0, oron: 'spets', svans: 'lang', nos: 0xe8604c, keps: [0x9cc8ff, 0x5a90dc, 0x3d6cb8], hr: [6, 4], kr: [4, 5], rander: true },
};
function djurGeom(cfg, ram) {
  const bob = ram === 0 || ram === 2 ? 1 : 0, bcy = DBAS - 1 - cfg.kr[1] + bob;
  return { bcy, hcy: bcy - cfg.kr[1] - cfg.hr[1] + 2 };
}
// pose: 0 ingen · 1 och 2 vinkar · 3 räcker fram
function djur(P, cfg, vy, ram, pose) {
  const D = ritare(P, vy === 2), sida = vy >= 2, bak = vy === 1, fram = vy === 0, r = cfg.r, lj = cfg.ljus;
  const [hrx, hry] = cfg.hr, [krx, kry] = cfg.kr, steg = ram === 0 ? 1 : ram === 2 ? -1 : 0;
  const cx = DCX, { bcy, hcy } = djurGeom(cfg, ram), hx = sida ? cx + 1 : cx, topp = hcy - hry;
  const fot = [r[1], r[2], mul(r[2], 0.82)], fw = krx >= 6 ? 4 : 3;
  // svansen bakom kroppen
  if (cfg.svans === 'lang') {
    const pts = sida ? [[cx - krx - 1, bcy + 3], [cx - krx - 2, bcy + 2], [cx - krx - 3, bcy], [cx - krx - 3, bcy - 2], [cx - krx - 2, bcy - 4]]
      : fram ? [[cx + krx - 1, bcy + 3], [cx + krx, bcy + 2], [cx + krx + 1, bcy], [cx + krx + 1, bcy - 2]]
        : [[cx - krx - 1, bcy + 3], [cx - krx - 2, bcy + 2], [cx - krx - 3, bcy], [cx - krx - 3, bcy - 2]];
    pts.forEach(([x, y], k) => { D.r(x, y, 2, 2, r[1]); if (cfg.rander && k % 2 === 0) D.r(x, y, 2, 1, r[2]); });
    const [tx, ty] = pts[pts.length - 1]; D.r(tx, ty, 2, 1, cfg.rander ? lj : r[0]);
  }
  if (cfg.svans === 'nubb' && sida) D.r(cx - krx - 1, bcy + 2, 2, 2, r[2]);
  if (cfg.svans === 'boll' && sida) D.e(cx - krx, bcy + 3, 1, 1, 0xfff8ec);
  // fötterna
  if (!sida) {
    D.m(cx - fw, DBAS - 1 - (steg > 0 ? 1 : 0), fw, 2, fot); D.m(cx + 1, DBAS - 1 - (steg < 0 ? 1 : 0), fw, 2, fot);
  } else {
    D.r(cx - 1 - steg * 2, DBAS - 1, fw + 1, 2, fot[2]); D.m(cx - 1 + steg * 2, DBAS - 1, fw + 1, 2, fot);
  }
  // kroppen och magen
  D.b(cx, bcy, krx, kry, r);
  if (fram) D.e(cx, bcy + 1, Math.max(1, krx - 3), kry - 2, lj);
  if (sida) D.e(cx + krx - 2, bcy + 1, 1, kry - 3, lj);
  if (bak && cfg.svans === 'nubb') D.r(cx - 1, bcy + 3, 3, 2, r[2]);
  if (bak && cfg.svans === 'boll') D.e(cx, bcy + 3, 1, 1, 0xfff8ec);
  if (cfg.rander && bak) { D.r(cx - 2, bcy - 2, 4, 1, r[2]); D.r(cx - 2, bcy, 4, 1, r[2]); }
  // armarna
  if (!sida) {
    const s = bak ? -1 : 1, ax = (off, w) => (s > 0 ? cx + off : cx - off - w + 1);
    // armen som håller ballongknippet (figurens högra)
    D.r(ax(-krx - 1, 2), bcy - 3, 2, 5, s > 0 ? r[1] : r[2]); D.r(ax(-krx - 1, 1), bcy - 3, 1, 4, s > 0 ? r[0] : r[1]);
    // den andra armen: hänger, vinkar eller räcker fram
    const ton = s > 0 ? r[2] : r[1], ton2 = s > 0 ? r[1] : r[0];
    if (pose === 1) { D.r(ax(krx, 2), bcy - 8, 2, 6, ton); D.r(ax(krx, 1), bcy - 8, 1, 5, ton2); }
    else if (pose === 2) { D.r(ax(krx, 2), bcy - 4, 2, 2, ton); D.r(ax(krx + 1, 2), bcy - 9, 2, 6, ton); D.r(ax(krx + 1, 1), bcy - 9, 1, 5, ton2); }
    else if (pose === 3) { D.r(ax(krx, 5), bcy - 3, 5, 2, ton); D.r(ax(krx, 5), bcy - 3, 5, 1, ton2); }
    else { D.r(ax(krx, 2), bcy - 3, 2, 5, ton); D.r(ax(krx, 1), bcy - 3, 1, 4, ton2); }
  } else if (pose === 1) { D.r(cx + krx - 2, bcy - 8, 2, 6, r[0]); D.r(cx + krx - 1, bcy - 8, 1, 6, r[2]); }
  else if (pose === 2) { D.r(cx + krx - 2, bcy - 4, 2, 2, r[0]); D.r(cx + krx - 1, bcy - 9, 2, 6, r[0]); D.r(cx + krx, bcy - 9, 1, 6, r[2]); }
  else if (pose === 3) { D.r(cx + krx - 3, bcy - 3, 7, 2, r[0]); D.r(cx + krx - 3, bcy - 2, 7, 1, r[2]); }
  else { D.r(cx, bcy - 3, 2, 5, r[0]); D.r(cx + 1, bcy - 3, 1, 5, r[2]); D.r(cx, bcy + 1, 2, 1, r[2]); }
  // öronen (före huvudet, så att huvudet täcker roten)
  const ora = (xc, bortre) => {
    const a = bortre ? r[2] : r[1];
    if (cfg.oron === 'rund') { D.r(xc - 1, topp - 1, 3, 3, a); if (!bortre) D.p(xc - 1, topp - 1, r[0]); if (!bak && !bortre) D.p(xc, topp, cfg.inre); }
    if (cfg.oron === 'lang') { D.r(xc - 1, topp - 7, 3, 9, a); D.p(xc - 1, topp - 7, -1); if (!bortre) { D.r(xc - 1, topp - 6, 1, 7, r[0]); D.r(xc + 1, topp - 6, 1, 7, r[2]); } if (!bak && !bortre) D.r(xc, topp - 5, 1, 5, cfg.inre); }
    if (cfg.oron === 'spets') { D.p(xc, topp - 2, a); D.r(xc - 1, topp - 1, 3, 3, a); if (!bak && !bortre) D.p(xc, topp - 1, cfg.inre); }
  };
  const od = cfg.oron === 'lang' ? 3 : cfg.keps ? 5 : 4;
  if (sida) { ora(hx + 2, true); ora(hx - 2, false); } else { ora(hx - od, false); ora(hx + od, false); }
  // huvudet och ansiktet
  D.b(hx, hcy, hrx, hry, r);
  if (fram) {
    D.e(hx, hcy + 2, 2, 1, lj);
    D.r(hx - 4, hcy - 1, 2, 2, OGA); D.r(hx + 3, hcy - 1, 2, 2, OGA); D.p(hx - 4, hcy - 1, GLIMT); D.p(hx + 3, hcy - 1, GLIMT);
    D.p(hx, hcy + 1, cfg.nos); D.p(hx, hcy + 3, MUN); D.p(hx - 5, hcy + 2, 0xf6a0b0); D.p(hx + 5, hcy + 2, 0xf6a0b0);
    if (cfg.rander) { D.r(hx - 6, hcy, 2, 1, r[2]); D.r(hx + 5, hcy, 2, 1, r[2]); }
  } else if (sida) {
    D.e(hx + hrx - 1, hcy + 2, 2, 1, lj);
    D.r(hx + 2, hcy - 1, 2, 2, OGA); D.p(hx + 2, hcy - 1, GLIMT); D.p(hx + hrx + 1, hcy + 2, cfg.nos); D.p(hx + 1, hcy + 2, 0xf6a0b0);
    if (cfg.rander) D.r(hx - 4, hcy, 2, 1, r[2]);
  } else if (cfg.rander) { D.r(hx - 2, hcy, 4, 1, r[2]); D.r(hx - 1, hcy + 2, 2, 1, r[2]); }
  // flugan
  if (cfg.fluga && !bak) {
    const f = cfg.fluga, ny = hcy + hry;
    if (fram) { D.r(hx - 2, ny - 1, 2, 3, f[1]); D.r(hx + 1, ny - 1, 2, 3, f[1]); D.p(hx - 2, ny - 1, f[0]); D.p(hx + 2, ny + 1, f[2]); D.r(hx, ny, 1, 1, f[2]); }
    else { D.r(hx + 2, ny - 1, 2, 3, f[1]); D.p(hx + 2, ny - 1, f[0]); D.p(hx + 4, ny, f[2]); }
  }
  // kepsen (Pip)
  if (cfg.keps) {
    const k = cfg.keps;
    if (sida) { D.m(hx - 3, topp - 1, 6, 1, k); D.m(hx - 4, topp, 8, 2, k); D.r(hx + 2, topp + 2, 6, 1, k[2]); D.p(hx - 1, topp - 1, k[0]); }
    else { D.m(hx - 2, topp - 1, 5, 1, k); D.m(hx - 3, topp, 7, 2, k); D.p(hx - 1, topp - 1, k[0]); if (fram) { D.r(hx - 4, topp + 2, 9, 1, k[2]); D.r(hx - 1, topp, 3, 1, 0xfff8ec); D.p(hx, topp + 1, 0xfff8ec); } else D.r(hx - 1, topp + 1, 3, 1, k[2]); }
  }
}
const djurBild = (namn, vy, ram, pose) => bildAv(`dj|${namn}|${vy}|${ram}|${pose}`, DW, DH, (P) => djur(P, DJUR[namn], vy, ram, pose));
// ballongknippet: tre ballonger på snören som möts i handen (22, 29)
function knippe(s) {
  return bildAv('knippe|' + s, 24, 31, (P) => {
    const b = [[5 + s, 9, 1], [11 + s, 5, 0], [16 + s, 11, 2]];
    b.forEach(([x, y, f]) => { const r = BALL[f]; boll(P, x, y, 3, 4, r); P.px(x - 1, y - 2, 0xfff8ec); P.px(x - 2, y - 1, r[0]); P.px(x, y + 5, r[2]); });
    P.kontur();
    b.forEach(([x, y]) => P.linje(x, y + 6, 22, 29, SNORE));
  }, { kontur: false });
}

// ---------- skräp, bubblor, effekter ----------
const SKRAP = {
  papper: ['.wv..', 'wwwve', 'vwvee', '.ve..'],
  burk: ['mqrrR', 'srrrR', '.RRR.'],
  glass: ['.ip..o', 'ippPoO', 'pppPO.', '.PP...'],
  strut: ['rw...l', 'rwrw..', '.wrwrR', 'l..wR.'],
};
const IKON = {
  hunger: ['.ooooo.', 'oTooooO', 'ggggggG', 'nnnnnnN', 'yyyyyyY', 'oooooOO', '.OOOOO.'],
  torst: ['....rr.', '...r...', 'cbbbbbB', '.cbbbB.', '.wwwwe.', '.cbbbB.', '..bbB..'],
  wc: ['.b...p.', '.b...p.', 'bbb.ppp', 'bbb.ppp', '.b..ppp', '.b...p.', '.b...p.'],
  glad: ['.yyyyy.', 'ylyyyyy', 'ykyyyky', 'yyyyyyY', 'ykyyykY', 'yykkkYY', '.yYYY..'],
  arg: ['.rrrrr.', 'rkrrrkr', 'rrkrkrR', 'rrrrrrR', 'rrkkkrR', 'rkrrrkR', '.rRRR..'],
  trott: ['.BBBB..', '...B...', '..B....', '.BBBB..', '....bbb', '.....b.', '....bbb'],
  yr: ['.GGGGG.', 'G.....G', 'G.ggg.G', 'G.g.g.G', 'G.g...G', 'G.gggg.', '.G.....'],
  hjarta: ['.rr.rr.', 'rqrrrrr', 'rrrrrrR', 'rrrrrrR', '.rrrrR.', '..rrR..', '...R...'],
  pengar: ['.yyyyy.', 'ylyyyyY', 'yyYYyyY', 'yyYyyyY', 'yyYYyyY', 'yyyyyYY', '.YYYYY.'],
  ballong: ['..rrr..', '.rqrrr.', '.rrrrR.', '.rrrrR.', '..rrR..', '...k...', '..k....'],
  ledsen: ['.bbbbb.', 'bcbbbbb', 'bkbbbkB', 'bbbbbcB', 'bbkkkcB', 'bkbbbkB', '.bBBB..'],
  dyrt: ['.yyyyy.', 'yykyyyY', 'ykkkyyY', 'yyyyyrr', 'YyyyrrR', 'yYYr.R.', '.YY.r..'],
  fynd: ['.yyyyy.', 'ylyyyyY', 'yyyyyyY', 'yyyyGYY', 'YyyyGgY', 'gGyGgY.', '.gGg...'],
  fart: ['....ooo', '...oOo.', '..oOo..', '.oOOOo.', '...oO..', '..oO...', '.oO....'],
  lugnt: ['...r...', '.rrrrr.', 'rlrlrlr', '...k...', '.o.k.o.', '.b.k.p.', 'kkkkkkk'],
  spel: ['.rrrrr.', 'rlllllr', 'rlrrrlr', 'rlrkrlr', 'rlrrrlr', 'rlllllr', '.rrrrr.'],
  regn: ['..bbb..', '.bcbbB.', 'bbbbbbB', 'BBBBBBB', '.n..n..', '...n..n', '.n..n..'],
  kart: ['oo.ooo.', 'ooOoooO', 'obOogoO', 'oobbooO', 'ooObrOr', 'ooOoorO', '.oOorOr'],
};
function bubbelBild(ikon) {
  return bildAv('bubbla|' + ikon, 13, 16, (P) => {
    P.rect(2, 1, 9, 11, 0xfff8ec); P.rect(1, 2, 11, 9, 0xfff8ec); P.rect(2, 11, 9, 1, 0xf0e4cc); P.rect(11, 3, 1, 8, 0xf0e4cc);
    P.rect(5, 12, 3, 1, 0xfff8ec); P.px(6, 13, 0xf0e4cc);
    karta(P, 3, 3, IKON[ikon] || IKON.glad);
  });
}
const ROK = [0xb0a898, 0x8a8278, 0x645e58];
const rokBild = (s) => bildAv('rok|' + s, 11, 11, (P) => { boll(P, 5, 5, 2 + s, 2 + s, ROK); if (s) P.px(5 - s, 5 - s, 0xd8d0c0); });
function skyltBild(pa) {
  return bildAv('skylt|' + pa, 15, 18, (P) => {
    const r = pa ? [0xfff0a0, 0xf6d050, 0xd8a030] : [0xff9a84, 0xe8604c, 0xc23e3a];
    P.rect(2, 1, 11, 13, r[1]); P.rect(1, 2, 13, 11, r[1]); P.rect(2, 1, 11, 1, r[0]); P.rect(1, 2, 1, 10, r[0]); P.rect(13, 3, 1, 10, r[2]); P.rect(2, 13, 11, 1, r[2]);
    P.rect(6, 14, 3, 1, r[2]); P.px(7, 15, r[2]);
    const m = pa ? 0x56321e : 0xfff8ec;
    ['.k.k...', '.k.k...', '.kkk...', '..kkk..', '...kkk.', '....kkk', '.....kk'].forEach((rad, j) => { for (let i = 0; i < 7; i++) if (rad[i] === 'k') P.px(4 + i, 4 + j, m); });
  });
}
const STJARNA = [['y'], ['.l.', 'lwl', '.l.'], ['..y..', '..l..', 'ylwly', '..l..', '..y..']];
const stjarnBild = (s) => kartBild('stjarna|' + s, STJARNA[s], { kontur: s > 0 });

// ---------- byggställningen ----------
function byggMark(w, h) {
  return bildAv(`byggmark|${w}|${h}`, w * 16, h * 16, (P) => {
    const j = R.jord, W = w * 16, H = h * 16;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const horn = (x < 3 || x > W - 4) && (y < 3 || y > H - 4) && (Math.min(x, W - 1 - x) + Math.min(y, H - 1 - y) < 4);
      if (horn) continue;
      const v = A().hash(x, y, w * 7 + h);
      P.px(x, y, v < 0.08 ? j[0] : v > 0.9 ? j[3] : (x + y * 3) % 7 === 0 ? j[2] : j[1]);
    }
    for (let x = 2; x < W - 2; x++) P.px(x, H - 2, j[2]);
  }, { kontur: false });
}
const NIVA = 10;
function stallningBild(w, h, n, visa) {
  const W = w * 16 + 2, H = n * NIVA + 4;
  return bildAv(`stallning|${w}|${h}|${visa}`, W, H, (P) => {
    const t = R.tra, bot = H - 2;
    for (let k = 0; k < visa; k++) {
      const y1 = bot - k * NIVA, y0 = y1 - NIVA;
      // stöttor
      for (let i = 0; i <= w; i++) { const x = Math.min(1 + i * 16, W - 3); P.rect(x, y0, 2, NIVA + 1, t[2]); P.rect(x, y0, 1, NIVA + 1, t[1]); }
      // kryss-stag
      for (let i = 0; i < w; i++) { const xa = 3 + i * 16, xb = Math.min(16 + i * 16, W - 4); if ((i + k) % 2) P.linje(xa, y1 - 1, xb, y0 + 3, t[3]); else P.linje(xa, y0 + 3, xb, y1 - 1, t[3]); }
      // plankan
      P.rect(1, y0, W - 2, 2, t[1]); P.rect(1, y0, W - 2, 1, t[0]); P.rect(1, y0 + 2, W - 2, 1, t[3]);
      for (let x = 9; x < W - 2; x += 12) P.px(x, y0 + 1, t[3]);
    }
    // avspärrningsband nertill
    for (let x = 3; x < W - 3; x++) { P.px(x, bot - 4, (x >> 1) % 2 ? 0xe8604c : 0xfff8ec); P.px(x, bot - 3, (x >> 1) % 2 ? 0xc23e3a : 0xf0e4cc); }
  });
}
const kranBild = () => bildAv('kran', 22, 16, (P) => {
  const y = R.gul;
  P.rect(15, 3, 2, 12, y[2]); P.rect(15, 3, 1, 12, y[1]); for (let k = 5; k < 14; k += 3) P.px(16, k, y[3]);
  P.rect(2, 3, 19, 2, y[1]); P.rect(2, 3, 19, 1, y[0]); P.rect(18, 5, 3, 3, R.sten[3]); P.px(18, 5, R.sten[2]);
  P.linje(16, 1, 6, 3, y[3]); P.linje(16, 1, 19, 3, y[3]); P.rect(15, 1, 2, 2, 0xe8604c);
});

// ---------- det motorn anropar ----------
function ritaGast(g, x, y, nr, vy, ram, hall, gron) {
  const u = utseende(nr);
  markskugga(g, x, y - 1, u.barn ? 4 : 5, 2);
  lagg(g, gastBild(nr, vy, ram, hall ? 1 : 0, gron), x - 12, y - 30);
  const G = geom(u.barn, ram);
  return [Math.round(x) - 12 + HANDKOL[vy], Math.round(y) - 30 + G.tt + 1];
}

export const FOLK = {
  // sorten ur utseendet: 'barn', 'gra' (gråhårig) eller 'vuxen'
  sort(fro) { const u = utseende(lookNr(fro)); return u.barn ? 'barn' : u.har === 5 ? 'gra' : 'vuxen'; },
  HOJD: 18,

  gast(g, x, y, t, L = {}) {
    const nr = lookNr(L.fro), u = utseende(nr), vy = (L.dir | 0) & 3;
    const ram = L.sitter ? 4 : L.gar ? ruta(t + (nr % 8) / 8, 4, u.barn ? 2.4 : 2) : 1;
    const gron = L.gron > 0.6 ? 2 : L.gron > 0.2 ? 1 : 0;
    const [hx, hy] = ritaGast(g, x, y, nr, vy, ram, !!L.item, gron);
    if (L.item) ritaSak(g, hx, hy, t, L, vy, nr);
  },

  personal(g, x, y, t, typ, L = {}) {
    const nr = lookNr(L.fro) % 8, vy = (L.dir | 0) & 3, h = L.handling, arb = h === 'sopar' || h === 'tommer' || h === 'lagar';
    const f = arb ? ruta(t, 4, h === 'lagar' ? 2 : 1.4) : 0;
    const ram = L.sitter ? 4 : arb ? (f % 2 ? 5 : 1) : L.gar ? ruta(t + nr / 8, 4, 2) : 1;
    x = Math.round(x); y = Math.round(y);
    markskugga(g, x, y - 1, 5, 2);
    const G = geom(false, ram), hx = x - 12 + HANDKOL[vy], hy = y - 30 + G.tt + 1, v = vy === 1 || vy === 2, s = v ? -1 : 1;
    const kropp = () => lagg(g, personalBild(L.guld ? 'guld' : typ, nr, vy, ram, 1), x - 12, y - 30);
    if (typ === 'jonglor') {   // tre bollar i en båge över händerna, eller en boll i handen när hen går
      kropp();
      const boll3 = (bx, by, f) => { g.fillStyle = '#2a1c1e'; g.fillRect(bx - 1, by - 2, 3, 5); g.fillRect(bx - 2, by - 1, 5, 3); g.fillStyle = f; g.fillRect(bx - 1, by - 1, 3, 3); g.fillStyle = '#fff8ec'; g.fillRect(bx - 1, by - 1, 1, 1); };
      const F3 = ['#f6d050', '#5a90dc', '#86c04a', '#e8604c'];
      if (h === 'jonglerar') for (let i = 0; i < 4; i++) { const p = (((t * 0.9 + i / 4) % 1) + 1) % 1, u = p < 0.7 ? p / 0.7 : 1 - (p - 0.7) / 0.3; boll3(Math.round(x - 8 + u * 16), Math.round(p < 0.7 ? y - 13 - Math.sin(u * Math.PI) * 24 : y - 11 + Math.sin((1 - u) * Math.PI) * 2), F3[i]); }
      else boll3(hx + s * 2, hy, F3[nr % 4]);
      return;
    }
    if (typ === 'mekaniker') {
      kropp();
      const vinkel = h === 'lagar' ? [0, 1, 2, 1][f] : 0, c = nyckelBild(vinkel);
      if (vinkel === 0) lagg(g, c, hx - 2, hy - 5); else lagg(g, c, v ? hx - 5 : hx - 1, hy - (vinkel === 1 ? 4 : 2), v);
      if (h === 'lagar' && f === 2) { punkt(g, hx + s * 7, hy - 3, 0xfff0a0); punkt(g, hx + s * 8, hy + 2, 0xf6d050); punkt(g, hx + s * 6, hy + 3, 0xfff8ec); }
      return;
    }
    if (h === 'tommer') {
      kropp();
      const lyft = [0, 1, 2, 1][f], c = sackBild();
      lagg(g, c, hx - 3, hy + 1 - lyft, v);
      if (f === 1 || f === 2) { punkt(g, hx + s * 2, hy + 9 - lyft, 0xfff8ec); punkt(g, hx - s, hy + 10, 0xe8604c); }
      return;
    }
    const lut = h === 'sopar' ? [-1, 0, 1, 0][f] : 0, c = kvastBild(lut * s);
    const kx = hx - 6 + (vy >= 2 ? s : 0), ky = y - 15 + (vy === 1 ? -1 : 1);
    if (vy === 1) { lagg(g, c, kx, ky); kropp(); } else { kropp(); lagg(g, c, kx, ky); }
    if (h === 'sopar' && lut) { const bx = kx + 6 + lut * s * 3; punkt(g, bx + lut * s * 3, ky + 14, 0xe0c890); punkt(g, bx + lut * s * 4, ky + 12, 0xf2e0b8); }
  },

  maskot(g, x, y, t, typ, L = {}) {
    const namn = DJUR[typ] && typ !== 'pip' ? typ : 'bjorn', cfg = DJUR[namn], vy = (L.dir | 0) & 3, h = L.handling;
    const ram = L.gar && !h ? ruta(t, 4, 1.6) : 1, pose = h === 'vinkar' ? 1 + ruta(t, 2, 2.5) : h === 'ger' ? 3 : 0;
    x = Math.round(x); y = Math.round(y);
    markskugga(g, x, y - 1, 7, 3);
    const { bcy } = djurGeom(cfg, ram), krx = cfg.kr[0], oy = y - 41;
    // ballongknippet i figurens högra hand
    const s = Math.round(Math.sin(t * 1.5 + 1) * 1.2), k = knippe(s);
    if (vy === 0) lagg(g, k, x - krx - 1 - 22, oy + bcy + 1 - 29);
    else if (vy === 1) lagg(g, k, x + krx + 1 - 1, oy + bcy + 1 - 29, true);
    else if (vy === 3) lagg(g, k, x - 1 - 22, oy + bcy - 1 - 29);
    else lagg(g, k, x + 1 - 1, oy + bcy - 1 - 29, true);
    lagg(g, djurBild(namn, vy, ram, pose), x - DCX, oy);
    if (pose === 3) {
      // ballongen som räcks fram
      const d = vy === 1 || vy === 2 ? -1 : 1, hx = x + d * (krx + (vy >= 2 ? 4 : 5)), hy = oy + bcy - 4;
      g.fillStyle = '#f0e4cc'; g.fillRect(hx, hy - 6, 1, 7);
      lagg(g, ballongBild(((L.ballong | 0) % 6 + 6) % 6), hx - 4, hy - 17);
    }
  },

  pip(g, x, y, t, L = {}) {
    const vy = (L.dir | 0) & 3, h = L.handling;
    const ram = L.gar && !h ? ruta(t, 4, 2.2) : 1, pose = h === 'vinkar' ? 1 + ruta(t, 2, 2.5) : h === 'ger' ? 3 : 0;
    markskugga(g, x, y - 1, 5, 2);
    lagg(g, djurBild('pip', vy, ram, pose), x - DCX, y - 41);
  },

  pipPortratt() {
    return bildAv('pipPortratt', 32, 32, (P) => {
      const c = DJUR.pip, r = c.r, k = c.keps, sp = (f) => { f((x) => x); f((x) => 31 - x); };
      // öronen
      sp((X) => { for (let i = 0; i < 9; i++) for (let x = 3 + Math.floor((8 - i) * 0.45); x <= 5 + i; x++) P.px(X(x), 6 + i, X(0) === 0 ? r[1] : r[2]); for (let i = 0; i < 5; i++) for (let x = 6; x <= 6 + i; x++) P.px(X(x), 9 + i, c.inre); });
      // huvudet
      boll(P, 16, 20, 13, 10, r);
      sp((X) => { P.rect(Math.min(X(3), X(5)), 19, 3, 1, r[2]); P.rect(Math.min(X(3), X(6)), 22, 4, 1, r[2]); });
      // nosen
      P.ellips(16, 25, 6, 3, c.ljus); P.rect(15, 22, 3, 2, c.nos); P.px(16, 24, c.nos); P.px(15, 22, 0xff9a84);
      P.px(16, 25, MUN); P.px(15, 26, MUN); P.px(17, 26, MUN); P.px(14, 25, MUN); P.px(18, 25, MUN);
      // ögonen med glimt och kinderna
      sp((X) => { P.rect(Math.min(X(9), X(11)), 17, 3, 4, OGA); P.rect(Math.min(X(4), X(6)), 24, 3, 2, 0xf6a0b0); });
      P.rect(9, 17, 2, 2, GLIMT); P.rect(20, 17, 2, 2, GLIMT); P.px(11, 20, 0x6a5a7a); P.px(22, 20, 0x6a5a7a);
      // kepsen
      boll(P, 16, 9, 10, 6, k); P.rect(4, 14, 24, 2, k[2]); P.rect(5, 13, 22, 1, k[1]); P.rect(4, 14, 20, 1, mix(k[1], k[2], 0.5));
      P.rect(15, 2, 3, 1, k[0]); P.ellips(16, 8, 3, 3, 0xfff8ec); P.rect(15, 7, 3, 3, 0xf6d050); P.px(16, 6, 0xf6d050); P.px(14, 8, 0xf6d050); P.px(18, 8, 0xf6d050);
    });
  },

  skrap(g, x, y, typ) { const c = kartBild('skrap|' + typ, SKRAP[typ] || SKRAP.papper); lagg(g, c, x - (c.width >> 1), y - (c.height >> 1)); },

  bubbla(g, x, y, ikon) { lagg(g, bubbelBild(ikon), x - 6, y - 15); },

  rok(g, x, y, t) {
    for (let i = 0; i < 3; i++) {
      const p = (((t * 0.55 + i / 3) % 1) + 1) % 1, s = p < 0.3 ? 0 : p < 0.65 ? 1 : 2;
      g.globalAlpha = p > 0.75 ? 0.5 : 1;
      lagg(g, rokBild(s), x - 5 + Math.round(Math.sin(p * 5 + i * 2) * 2 + p * 3), y - 5 - Math.round(p * 16));
    }
    g.globalAlpha = 1;
  },

  verktyg(g, x, y, t) { const pa = ruta(t, 2, 1.6); lagg(g, skyltBild(pa), x - 7, y - 17 - pa); },

  ballongFlyg(g, x, y, t, farg) {
    const s = Math.round(Math.sin(t * 2.4) * 2), f = ((farg | 0) % 6 + 6) % 6;
    x = Math.round(x) + s; y = Math.round(y);
    lagg(g, ballongBild(f), x - 4, y - 11);
    g.fillStyle = '#f0e4cc'; g.fillRect(x, y, 1, 3); g.fillRect(x - (s > 0 ? 1 : s < 0 ? -1 : 0), y + 3, 1, 3); g.fillRect(x - s, y + 6, 1, 2);
  },

  bygge(g, x, y, w, h, t, del) {
    x = Math.round(x); y = Math.round(y); del = Math.max(0, Math.min(1, del || 0));
    const fh = h * 16, n = Math.max(2, Math.floor((fh + 14) / NIVA)), visa = Math.max(1, Math.min(n, Math.ceil(del * n + 0.001)));
    lagg(g, byggMark(w, h), x, y);
    const c = stallningBild(w, h, n, visa), topp = y + fh - visa * NIVA;
    lagg(g, c, x - 1, y + fh + 2 - c.height);
    if (del > 0.12) {
      // kranen på översta plankan, med en planka i kroken som gungar
      const kx = x + w * 16 - 20, ky = topp - 15;
      lagg(g, kranBild(), kx, ky);
      const lina = 5 + Math.round((Math.sin(t * 0.9) * 0.5 + 0.5) * 5), sv = Math.round(Math.sin(t * 2.2)), lx = kx + 5;
      g.fillStyle = '#56321e'; g.fillRect(lx, ky + 5, 1, lina);
      punkt(g, lx - 2 + sv, ky + 5 + lina, 0x7c4a2a, 5, 1); punkt(g, lx - 2 + sv, ky + 6 + lina, 0xc98e52, 5, 1); punkt(g, lx - 2 + sv, ky + 7 + lina, 0x7c4a2a, 5, 1);
    }
  },

  stjarnor(g, x, y, t) {
    const pos = [[-9, -6], [7, -9], [0, -14], [10, 1], [-7, 4], [3, -3]];
    pos.forEach(([dx, dy], i) => {
      const p = (((t * 1.3 + i * 0.37) % 1) + 1) % 1; if (p > 0.8) return;
      const s = p < 0.2 ? 0 : p < 0.4 ? 1 : p < 0.6 ? 2 : 1, c = stjarnBild(s);
      lagg(g, c, x + dx - (c.width >> 1), y + dy - (c.height >> 1) - Math.round(p * 3));
    });
  },
};

// ---------- galleriet ----------
// o.ramar 1–3 visar bara en sida (1 besökare · 2 personal, maskotar, Pip · 3 effekter). Annars visas allt under vartannat.
export function galleri(g, t, o) {
  const W = o.W, H = o.H, sida = o.ramar >= 1 && o.ramar <= 3 ? o.ramar : 0, et = o.etikett;
  o.grasYta(0, 0, W, H);
  let y = 0;
  const rad = (text, hojd) => { y += hojd; et(text, 3, y - hojd + 7); return y - 3; };
  const barn = [], vuxna = [];
  for (let i = 0; i < 256 && (barn.length < 4 || vuxna.length < 4); i++) { const u = utseende(i); if (!u.hatt && u.har !== 5) (u.barn ? barn : vuxna).push(i); }
  if (!sida || sida === 1) {
    let by = rad('besökare: fro 0–47, framifrån', 34);
    for (let k = 0; k < 3; k++) { for (let i = 0; i < 16; i++) FOLK.gast(g, 16 + i * 26, by, t, { fro: k * 16 + i, dir: 0 }); by = k < 2 ? rad('', 26) : by; }
    by = rad('gång: ner, höger, upp, vänster × 4 bildrutor (vuxen, barn)', 36);
    for (let d = 0; d < 4; d++) for (let f = 0; f < 4; f++) ritaGast(g, 16 + (d * 4 + f) * 26, by, vuxna[1], [0, 3, 1, 2][d], f, 0, 0);
    by = rad('', 26);
    for (let d = 0; d < 4; d++) for (let f = 0; f < 4; f++) ritaGast(g, 16 + (d * 4 + f) * 26, by, barn[0], [0, 3, 1, 2][d], f, 0, 0);
    by = rad('i handen: glass, popcorn, sockervadd, korv, dricka, nalle, ballong (0–5) i fyra riktningar', 54);
    const saker = ['glass', 'popcorn', 'sockervadd', 'korv', 'dricka', 'nalle', 'ballong', 'ballong', 'glass', 'dricka', 'ballong', 'sockervadd', 'nalle', 'ballong', 'popcorn', 'ballong'];
    saker.forEach((item, i) => FOLK.gast(g, 16 + i * 26, by, t + i * 0.3, { fro: 50 + i * 3, dir: i < 7 ? 0 : [0, 3, 3, 3, 2, 2, 2, 1, 1][i - 7], item, ballong: i, gar: i > 7 }));
    by = rad('grön i ansiktet 0 · 0,5 · 1     sitter: ner, höger, vänster, upp (vuxen, barn)', 34);
    [0, 0.5, 1].forEach((gron, i) => FOLK.gast(g, 16 + i * 26, by, t, { fro: vuxna[2], gron }));
    [0, 3, 2, 1].forEach((dir, i) => { FOLK.gast(g, 120 + i * 26, by, t, { fro: vuxna[3], dir, sitter: true }); FOLK.gast(g, 250 + i * 26, by, t, { fro: barn[1], dir, sitter: true, item: i === 0 ? 'glass' : null }); });
  }
  if (!sida || sida === 2) {
    let by = rad('städare: 4 riktningar · går · sopar (4 bildrutor) · tömmer (4 bildrutor)', 36);
    [0, 3, 1, 2].forEach((dir, i) => FOLK.personal(g, 16 + i * 26, by, t, 'stadare', { fro: i, dir }));
    for (let f = 0; f < 4; f++) {
      FOLK.personal(g, 124 + f * 26, by, f / 5.6 + 0.01, 'stadare', { fro: 5, dir: 3, handling: 'sopar' });
      FOLK.personal(g, 232 + f * 26, by, f / 5.6 + 0.01, 'stadare', { fro: 6, dir: 0, handling: 'sopar' });
      FOLK.personal(g, 336 + f * 22, by, f / 5.6 + 0.01, 'stadare', { fro: 2, dir: f < 2 ? 3 : 2, handling: 'tommer' });
    }
    by = rad('mekaniker: 4 riktningar · lagar (4 bildrutor) höger, ner, vänster', 36);
    [0, 3, 1, 2].forEach((dir, i) => FOLK.personal(g, 16 + i * 26, by, t, 'mekaniker', { fro: i + 3, dir }));
    for (let f = 0; f < 4; f++) {
      FOLK.personal(g, 124 + f * 26, by, f / 8 + 0.01, 'mekaniker', { fro: 1, dir: 3, handling: 'lagar' });
      FOLK.personal(g, 232 + f * 26, by, f / 8 + 0.01, 'mekaniker', { fro: 2, dir: 0, handling: 'lagar' });
      FOLK.personal(g, 336 + f * 22, by, f / 8 + 0.01, 'mekaniker', { fro: 4, dir: f < 2 ? 2 : 1, handling: 'lagar' });
    }
    ['bjorn', 'kanin', 'katt'].forEach((typ) => {
      by = rad('maskot ' + typ + ': ner, höger, upp, vänster · går · vinkar · ger', 60);
      [0, 3, 1, 2].forEach((dir, i) => FOLK.maskot(g, 30 + i * 44, by, t, typ, { dir }));
      FOLK.maskot(g, 206, by, 0.01, typ, { dir: 0, gar: true }); FOLK.maskot(g, 250, by, 0.01, typ, { dir: 3, gar: true });
      FOLK.maskot(g, 294, by, 0.01, typ, { dir: 0, handling: 'vinkar' }); FOLK.maskot(g, 338, by, 0.25, typ, { dir: 3, handling: 'vinkar' });
      FOLK.maskot(g, 376, by, t, typ, { dir: 0, handling: 'ger', ballong: 4 });
    });
    by = rad('Pip: ner, höger, upp, vänster · går (4 bildrutor) · vinkar · porträtt 32 × 32', 40);
    [0, 3, 1, 2].forEach((dir, i) => FOLK.pip(g, 16 + i * 24, by, t, { dir }));
    for (let f = 0; f < 4; f++) { FOLK.pip(g, 120 + f * 24, by, f / 8.8 + 0.01, { dir: 0, gar: true }); FOLK.pip(g, 216 + f * 24, by, f / 8.8 + 0.01, { dir: 3, gar: true }); }
    FOLK.pip(g, 316, by, 0.01, { dir: 0, handling: 'vinkar' }); FOLK.pip(g, 340, by, 0.25, { dir: 0, handling: 'vinkar' });
    g.drawImage(FOLK.pipPortratt(), 370, by - 30);
  }
  if (!sida || sida === 3) {
    let by = rad('skräp · bubblor (12 ikoner)', 44);
    ['papper', 'burk', 'glass', 'strut'].forEach((typ, i) => FOLK.skrap(g, 12 + i * 14, by - 4, typ));
    Object.keys(IKON).forEach((ikon, i) => { FOLK.gast(g, 80 + i * 28, by, t, { fro: 90 + i }); FOLK.bubbla(g, 80 + i * 28, by - (utseende(lookNr(90 + i)).barn ? 16 : 20), ikon); });
    by = rad('rök · verktygsskylt · ballong som flyger · stjärnor', 44);
    for (let i = 0; i < 4; i++) FOLK.rok(g, 14 + i * 22, by - 4, t + i * 0.4);
    FOLK.verktyg(g, 110, by, 0.01); FOLK.verktyg(g, 130, by, 0.4);
    for (let i = 0; i < 6; i++) FOLK.ballongFlyg(g, 160 + i * 18, by - 14 - (i % 3) * 4, t + i * 0.5, i);
    for (let i = 0; i < 4; i++) FOLK.stjarnor(g, 290 + i * 32, by - 8, t + i * 0.21);
    by = rad('bygge: 1 × 1, 2 × 1 och 3 × 2 rutor, del 0–1', 76);
    FOLK.bygge(g, 6, by - 18, 1, 1, t, 0.5); FOLK.bygge(g, 30, by - 18, 1, 1, t + 1, 1);
    [0.05, 0.5, 1].forEach((del, i) => FOLK.bygge(g, 56 + i * 40, by - 18, 2, 1, t + i, del));
    [0.3, 0.7, 1].forEach((del, i) => FOLK.bygge(g, 180 + i * 56, by - 34, 3, 2, t + i * 0.7, del));
    by = rad('på natten (motorns mörker ovanpå)', 40);
    for (let i = 0; i < 9; i++) FOLK.gast(g, 16 + i * 26, by, t, { fro: 200 + i, dir: i % 4, gar: true, item: i % 3 === 0 ? 'ballong' : i % 3 === 1 ? 'glass' : null, ballong: i, natt: 1 });
    FOLK.personal(g, 256, by, t, 'stadare', { dir: 0, natt: 1 }); FOLK.personal(g, 282, by, t, 'mekaniker', { dir: 3, natt: 1 });
    FOLK.maskot(g, 330, by, t, 'kanin', { dir: 0, natt: 1 }); FOLK.pip(g, 370, by, t, { dir: 0, natt: 1 });
    FOLK.bubbla(g, 370, by - 20, 'hjarta');
    if (o.nattTon && o.NATT) { g.save(); g.beginPath(); g.rect(0, by - 34, W, 40); g.clip(); o.nattTon(g, W, H, o.NATT.ton); g.restore(); }
  }
}
