// Åkattraktioner A (Drömgården-stilen, se GRAFIK.md): karusell, tekoppar, pariserhjul, kedjekarusell och falltorn.
// Allt som står still ritas en gång (bildAv). Det som snurrar har 8–12 sparade bildrutor (tak, platta, hjul), och det som
// flyttar sig (hästar, koppar, gondoler, säten, ringen) är små sparade bilder som läggs ut på hela punkter.
// Vinkeln följer t när L.kor = 1. Farten (hästarnas gupp, sätenas utsving) mjukas in och ut med L.fas.
import { R, HUD, bildAv, lagg, markskugga, punkt } from './hjalp.js';

const B = (k, w, h, f, o) => bildAv('akA:' + k, w, h, f, o);
const TAU = Math.PI * 2;
const mod = (a, n) => ((a % n) + n) % n;
const FARG = [0xff8ac8, 0xffe070, 0x7ae8ff, 0xb4ff8c];      // färgade lampor på natten
const HAR = [0x7c4a2a, 0xf6d050, 0x34283f, 0xd9643a, 0xa46a3a, 0x52301e];
const TROJA = [R.rod, R.bla, R.gul, R.mynta, R.lila, R.ora, R.rosa, R.turkos];

// En vy in i en Pix: flyttad (ox, oy) och ev. skev (k punkter i höjd per punkt åt sidan från cx), för det som är trasigt.
function vy(P, ox = 0, oy = 0, k = 0, cx = 0) {
  const px = (x, y, c, a) => P.px(Math.round(x) + ox, Math.round(y) + oy + Math.round((x - cx) * k), c, a);
  return {
    px,
    rect(x, y, w, h, c, a) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c, a); },
    linje(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); },
    ellips(ex, ey, rx, ry, c, a) { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + 0.5) + (y * y) / (ry * ry + 0.5) <= 1) px(ex + x, ey + y, c, a); },
  };
}
const ton = (r, i) => r[Math.min(r.length - 1, i)];
// farten 0–1 under turen: mjukt upp i början och ner i slutet
function fart(L) {
  if (!L || !L.kor || L.trasig) return 0;
  const f = L.fas == null ? 0.5 : L.fas;
  return Math.max(0.15, Math.min(1, f / 0.14, (1 - f) / 0.14));
}
// ett litet huvud (3 × 3): hår överst, ansikte under
function huvud(V, x, y, i) {
  const h = HUD[(i * 3 + 1) % 5];
  V.rect(x, y, 3, 1, HAR[(i * 5 + 2) % HAR.length]); V.rect(x, y + 1, 3, 2, h[1]); V.px(x, y + 1, h[0]);
}
// ett randigt, runt tak (kon) sett snett framifrån. n ränder syns över halva varvet, fas 0–2 flyttar ränderna åt höger.
function kon(V, cx, y0, y1, w0, w1, n, fas, ra, rb) {
  for (let y = y0; y <= y1; y++) {
    const k = (y - y0) / (y1 - y0 || 1), hw = Math.round(w0 + (w1 - w0) * Math.pow(k, 0.85));
    for (let dx = -hw; dx <= hw; dx++) {
      const u = dx / (hw + 0.5), ang = Math.asin(u) / Math.PI + 0.5;
      const r = (Math.floor(ang * n - fas + 100) & 1) ? ra : rb;
      V.px(cx + dx, y, ton(r, (u < -0.45 ? 0 : u < 0.4 ? 1 : 2) + (y === y1 ? 1 : 0)));
    }
  }
}
// takets kappa: ett guldband med släckta glödlampor och en uddig kant i två färger
function kappa(V, x0, x1, y, ra, rb) {
  for (let x = x0; x <= x1; x++) {
    const i = x - x0, r = (Math.floor(i / 4) & 1) ? ra : rb;
    V.px(x, y, R.gul[1]); V.px(x, y + 1, R.gul[2]);
    V.px(x, y + 2, r[1]); if (i % 4 === 1 || i % 4 === 2) V.px(x, y + 3, ton(r, 2));
    if (i % 4 === 1) V.px(x, y, R.lampaAv[0]);
  }
  V.px(x0, y, R.gul[0]);
}
// en ring med ljus uppe till vänster och skugga nere till höger
function ring(V, cx, cy, r, ramp) {
  const n = Math.ceil(r * 8);
  for (let i = 0; i < n; i++) {
    const th = i / n * TAU, dx = Math.sin(th), dy = -Math.cos(th), l = -(dx + dy) * 0.707;
    V.px(cx + dx * r, cy + dy * r, ton(ramp, l > 0.35 ? 0 : l < -0.35 ? 2 : 1));
  }
}
// tänd lampa: en ljus punkt och en svagare under. Svag = bara en mörkare punkt.
function lampa(g, x, y, c, stark = true) {
  if (stark) { punkt(g, x, y, 0xfffff0); punkt(g, x, y + 1, c); } else punkt(g, x, y, window.ARK.mix(c, 0x7a4a2a, 0.45));
}
// öppen motorlucka (trasig)
const lucka = () => B('lucka', 10, 7, (P) => {
  P.rect(0, 0, 6, 6, R.mork[2]); P.rect(1, 1, 2, 2, R.metall[2]); P.px(3, 3, R.gul[2]); P.px(2, 4, R.rod[2]);
  P.rect(6, 1, 3, 6, R.metall[1]); P.rect(6, 1, 1, 6, R.metall[0]); P.rect(8, 2, 1, 5, R.metall[2]);
});
const stjarna = () => B('stjarna', 5, 5, (P) => { P.rect(1, 1, 3, 3, R.gul[1]); P.px(2, 0, R.gul[0]); P.px(0, 2, R.gul[0]); P.px(4, 2, R.gul[2]); P.px(2, 4, R.gul[2]); P.px(2, 2, R.gul[0]); });

// =====================================================================================================================
// KARUSELL 3 × 3, h22
// =====================================================================================================================
const karGolv = () => B('kar:golv', 56, 24, (P) => {
  const V = vy(P, 4, -26);
  V.ellips(24, 40, 23, 8, R.rod[3]); V.ellips(24, 39, 23, 8, R.rod[2]); V.ellips(24, 37, 23, 8, R.rod[1]);
  for (let i = -5; i <= 5; i++) { const a = i * 0.27, bx = 24 + Math.sin(a) * 22, by = 39 + Math.cos(a) * 7.5; V.px(bx, by, R.gul[1]); V.px(bx, by + 1, R.gul[2]); }
  V.ellips(24, 36, 23, 8, R.tra[2]); V.ellips(24, 36, 22, 7, R.tra[0]); V.ellips(24, 36, 17, 5, R.tra[1]); V.ellips(24, 36, 9, 3, R.tra[0]);
});
const karPelare = () => B('kar:pelare', 12, 34, (P) => {
  const V = vy(P, -18, -5);
  V.rect(20, 6, 8, 29, R.vitt[1]); V.rect(20, 6, 2, 29, R.vitt[0]); V.rect(26, 6, 2, 29, R.vitt[2]);
  for (let y = 6; y < 35; y++) for (let x = 20; x < 28; x++) if (mod(y + x, 8) < 2) V.px(x, y, x > 25 ? R.rod[2] : R.rod[1]);
  V.rect(19, 13, 10, 2, R.gul[1]); V.rect(19, 14, 10, 1, R.gul[2]);
  V.rect(22, 18, 4, 8, R.vatten[1]); V.rect(22, 18, 4, 1, R.gul[1]); V.rect(22, 26, 4, 1, R.gul[2]); V.px(23, 20, R.vatten[0]); V.px(23, 21, R.vatten[0]);
  V.rect(19, 33, 10, 3, R.gul[1]); V.rect(19, 35, 10, 1, R.gul[2]); V.px(19, 33, R.gul[0]);
});
const KAR_HAST = [R.vitt, R.tra, R.sten, R.papper, R.vitt, R.jord];
const KAR_SADEL = [R.rod, R.bla, R.lila, R.turkos, R.rosa, R.mynta];
// häst som tittar åt höger, 12 × 11, med eller utan ryttare
const karHast = (i, ryttare) => B(`kar:hast:${i}:${ryttare ? 1 : 0}`, 14, 13, (P) => {
  const V = vy(P, 1, 3), h = KAR_HAST[i % 6], s = KAR_SADEL[i % 6], man = i % 2 ? R.gul : R.ora;
  V.rect(1, 4, 8, 3, h[1]); V.rect(1, 4, 8, 1, h[0]); V.rect(2, 6, 6, 1, ton(h, 2));          // kroppen
  V.rect(7, 2, 2, 3, h[1]); V.rect(8, 0, 3, 3, h[1]); V.rect(8, 0, 3, 1, h[0]); V.px(11, 1, h[1]); V.px(11, 2, ton(h, 2));   // hals och huvud
  V.px(8, -1, h[0]); V.px(10, 1, R.mork[2]);                                                    // öra och öga
  V.px(7, 1, man[1]); V.px(6, 2, man[1]); V.px(6, 3, man[2]); V.px(0, 4, man[1]); V.px(0, 5, man[2]); V.px(-1, 6, man[2]);   // man och svans
  V.rect(1, 7, 1, 2, ton(h, 2)); V.px(3, 7, ton(h, 2)); V.px(6, 7, ton(h, 2)); V.rect(8, 7, 1, 2, ton(h, 2)); V.px(9, 8, h[1]);   // benen i galopp
  V.rect(3, 4, 3, 2, s[1]); V.rect(3, 4, 3, 1, s[0]); V.px(4, 6, s[2]);                          // sadeln
  if (ryttare) { const tr = TROJA[(i * 3 + 1) % 8]; V.rect(3, 1, 3, 3, tr[1]); V.px(3, 1, tr[0]); V.px(5, 3, tr[2]); huvud(V, 3, -2, i); V.px(4, 6, tr[2]); V.px(4, 7, R.bla[3]); }
});
const karTak = (i, sned) => B(`kar:tak:${i}:${sned ? 1 : 0}`, 60, 36, (P) => {
  const V = vy(P, 6, 24, sned ? 0.06 : 0, 24);
  kon(V, 24, -17, 3, 2, 25, 5, i / 4, R.rod, R.vitt);
  kappa(V, -1, 49, 4, R.rod, R.vitt);
  V.rect(23, -20, 3, 3, R.gul[1]); V.px(23, -20, R.gul[0]); V.px(25, -18, R.gul[2]);              // knoppen
  if (!sned) { V.rect(24, -23, 1, 3, R.tra[3]); V.rect(25, -23, 3, 2, R.rod[1]); V.px(25, -23, R.rod[0]); }
});
function karLage(t, L) { const a = L.kor && !L.trasig ? t * 0.9 : 0; return { a, e: fart(L) }; }
const karusell = {
  fot: [3, 3], hojd: 22,
  rita(g, x, y, t, L) {
    const { a, e } = karLage(t, L);
    markskugga(g, x + 24, y + 45, 26, 5);
    lagg(g, karGolv(), x - 4, y + 26);
    const hastar = [];
    for (let i = 0; i < 6; i++) {
      const v = a + i * TAU / 6, z = Math.cos(v);
      hastar.push({ i, z, hx: Math.round(x + 24 + Math.sin(v) * 17), gy: Math.round(y + 36 + z * 5), gupp: Math.round(Math.sin(v * 3 + i * 2.1) * 2 * e) });
    }
    const hast = (h) => {
      if (L.trasig && h.i === 2) return;                        // en häst är borttagen för lagning
      punkt(g, h.hx, y + 6, R.gul[2], 1, h.gy - y - 6); punkt(g, h.hx, y + 6, R.gul[1], 1, 6);
      lagg(g, karHast(h.i, h.i < (L.akare || 0)), h.hx - 7, h.gy - 14 + h.gupp, h.z < 0);
    };
    hastar.filter((h) => h.z < 0).sort((p, q) => p.z - q.z).forEach(hast);
    lagg(g, karPelare(), x + 18, y + 5);
    hastar.filter((h) => h.z >= 0).sort((p, q) => p.z - q.z).forEach(hast);
    lagg(g, karTak(Math.floor(mod(a / Math.PI * 5, 2) * 4) % 8, L.trasig), x - 6, y - 24);
    if (L.trasig) lagg(g, lucka(), x + 19, y + 41);
    else if ((L.niva || 1) >= 5) lagg(g, stjarna(), x + 22, y - 22);
  },
  lampor(g, x, y, t, L) {
    if (L.trasig) { for (let i = 0; i < 13; i += 3) lampa(g, x + i * 4, y + 4 + Math.round((i * 4 - 24) * 0.06), R.lampaPa[2], false); return; }
    const s = Math.floor(t * 6);
    punkt(g, x - 1, y + 4, 0xf0b040, 51, 1); punkt(g, x - 1, y + 5, 0xc88028, 51, 1);                 // guldbandet lyser
    punkt(g, x + 22, y + 18, 0xc8f0ff, 4, 8); punkt(g, x + 23, y + 19, 0xffffff, 1, 3);                // spegeln i pelaren
    for (let i = 0; i < 13; i++) lampa(g, x + i * 4, y + 4, R.lampaPa[1], mod(i - s, 3) !== 0);
    for (let i = 0; i < 4; i++) lampa(g, x + 20 + (i % 2) * 7, y + 13 + (i >> 1) * 20, FARG[mod(i + s, 4)], true);
    punkt(g, x + 23, y - 20, 0xfffff0, 3, 2); punkt(g, x + 23, y - 18, R.lampaPa[2], 3, 1);
    if ((L.niva || 1) >= 5) for (let i = 0; i < 5; i++) lampa(g, x + 6 + i * 9, y - 6 + Math.abs(i - 2) * 3, FARG[mod(i + s, 4)], true);
  },
  ljus(t, L) { return L.trasig ? [[24, 38, 20, 0xffd890, 0.3]] : [[24, 38, 38, 0xffd890, 1], [24, 24, 26, 0xffc070, 1], [24, 22, 16, 0xffe0a0, 0.9], [24, 2, 28, 0xff9a70, 0.55]]; },
  ikon() {
    return B('kar:ikon', 24, 24, (P) => {
      const V = vy(P);
      V.ellips(12, 20, 10, 2, R.rod[2]); V.ellips(12, 19, 10, 2, R.tra[0]);
      V.rect(11, 9, 2, 10, R.vitt[1]); V.rect(4, 9, 1, 10, R.gul[2]); V.rect(19, 9, 1, 10, R.gul[2]);
      V.rect(3, 13, 4, 2, R.vitt[0]); V.rect(6, 11, 2, 2, R.vitt[0]); V.px(3, 15, R.vitt[2]); V.px(6, 15, R.vitt[2]); V.rect(4, 13, 2, 1, R.rod[1]);
      V.rect(16, 14, 4, 2, R.tra[1]); V.rect(19, 12, 2, 2, R.tra[1]); V.px(16, 16, R.tra[3]); V.px(19, 16, R.tra[3]); V.rect(17, 14, 2, 1, R.bla[1]);
      kon(V, 12, 2, 7, 1, 11, 5, 0, R.rod, R.vitt); V.rect(1, 8, 22, 1, R.gul[1]);
      for (let i = 2; i < 23; i += 3) V.px(i, 8, R.lampaAv[0]);
      V.rect(11, 0, 2, 2, R.gul[1]);
    });
  },
};

// =====================================================================================================================
// TEKOPPAR 3 × 3, h8
// =====================================================================================================================
const TE_FARG = [R.rosa, R.turkos, R.gul, R.lila, R.mynta];
const teKant = () => B('te:kant', 56, 40, (P) => {
  const V = vy(P, 4, -10);
  V.ellips(24, 31, 23, 15, R.lila[3]); V.ellips(24, 30, 23, 15, R.lila[2]); V.ellips(24, 28, 23, 15, R.lila[1]);
  for (let i = -5; i <= 5; i++) { const a = i * 0.27; V.px(24 + Math.sin(a) * 22, 30 + Math.cos(a) * 14.5, R.lampaAv[0]); }
});
const tePlatta = (i) => B('te:platta:' + i, 48, 32, (P) => {
  const V = vy(P, 0, -12);
  for (let dy = -15; dy <= 15; dy++) for (let dx = -23; dx <= 23; dx++) {
    const d = (dx * dx) / (22.5 * 22.5) + (dy * dy) / (14.5 * 14.5);
    if (d > 1) continue;
    const ang = Math.atan2(dy / 14.5, dx / 22.5), s = Math.floor((ang / TAU) * 8 + i / 4 + 16) & 1;
    let c = s ? R.vitt[1] : R.rosa[1];
    if (d > 0.86) c = dx + dy * 1.5 < 0 ? R.gul[0] : R.gul[2];
    else if (d < 0.1) c = R.gul[1];
    else if (d > 0.74 && dx + dy * 1.5 < -6) c = s ? R.vitt[0] : R.rosa[0];
    V.px(24 + dx, 28 + dy, c);
  }
}, { kontur: false });
// en kopp 13 × 12: snurr 0–3 flyttar handtaget runt, n = antal huvuden (0–2)
const teKopp = (f, snurr, n) => B(`te:kopp:${f}:${snurr}:${n}`, 15, 14, (P) => {
  const V = vy(P, 1, 1), r = TE_FARG[f];
  V.rect(2, 5, 9, 4, r[1]); V.rect(3, 9, 7, 1, r[2]); V.rect(4, 10, 5, 1, r[3]);
  V.rect(2, 5, 2, 4, r[0]); V.rect(9, 6, 2, 3, r[2]);
  V.rect(3, 3, 7, 1, r[0]); V.rect(2, 4, 9, 1, R.mork[1]); V.px(2, 4, r[0]); V.px(10, 4, r[1]); V.rect(2, 5, 9, 1, r[0]);
  V.rect(2, 7, 9, 1, R.vitt[0]); V.px(10, 7, R.vitt[2]);
  if (snurr === 0) { V.px(11, 6, r[1]); V.px(12, 6, r[1]); V.px(12, 7, r[2]); V.px(12, 8, r[2]); V.px(11, 8, r[2]); }
  else if (snurr === 2) { V.px(1, 6, r[0]); V.px(0, 6, r[0]); V.px(0, 7, r[1]); V.px(0, 8, r[1]); V.px(1, 8, r[1]); }
  else if (snurr === 1) { V.rect(6, 6, 2, 3, r[2]); V.px(6, 6, r[3]); V.px(7, 8, r[3]); }
  const hj = [3, 6, 8][snurr === 3 ? 1 : snurr]; V.px(hj, 6, R.rod[1]); V.px(hj + 1, 6, R.rod[1]); V.px(hj, 8, R.rod[1]);
  if (n >= 1) { const x0 = n > 1 ? 3 : 5; huvud(V, x0, 1, f * 2); V.rect(x0, 4, 3, 1, TROJA[(f * 2 + 1) % 8][1]); }
  if (n >= 2) { huvud(V, 7, 1, f * 2 + 1); V.rect(7, 4, 3, 1, TROJA[(f * 2 + 4) % 8][1]); }
});
const teKanna = (sned) => B('te:kanna:' + (sned ? 1 : 0), 22, 22, (P) => {
  const V = vy(P, 2, 2, sned ? 0.2 : 0, 9);
  V.ellips(9, 11, 6, 6, R.vitt[1]); V.ellips(8, 10, 5, 5, R.vitt[0]); V.rect(11, 13, 3, 3, R.vitt[2]); V.rect(6, 16, 7, 1, R.vitt[2]);
  V.rect(4, 10, 11, 2, R.rosa[1]); V.rect(4, 10, 4, 1, R.rosa[0]); V.px(14, 11, R.rosa[2]);
  V.px(7, 13, R.rod[1]); V.px(10, 13, R.rod[1]); V.px(9, 8, R.rod[1]);
  V.rect(15, 8, 2, 1, R.vitt[1]); V.rect(17, 9, 1, 4, R.vitt[2]); V.rect(15, 13, 2, 1, R.vitt[2]);        // handtaget
  V.px(2, 11, R.vitt[1]); V.px(1, 10, R.vitt[1]); V.px(0, 9, R.vitt[0]); V.px(1, 9, R.vitt[0]); V.px(2, 10, R.vitt[0]); V.px(2, 12, R.vitt[2]);   // pipen
  V.rect(6, 4, 7, 2, R.rosa[1]); V.rect(6, 4, 7, 1, R.rosa[0]); V.rect(8, 2, 3, 2, R.gul[1]); V.px(8, 2, R.gul[0]);   // locket
  V.rect(5, 17, 9, 2, R.gul[2]); V.rect(5, 17, 9, 1, R.gul[1]);
});
const tekoppar = {
  fot: [3, 3], hojd: 8,
  rita(g, x, y, t, L) {
    const kor = L.kor && !L.trasig, a = kor ? t * 1.1 : 0, ak = L.akare || 0;
    markskugga(g, x + 24, y + 44, 26, 6);
    lagg(g, teKant(), x - 4, y + 10);
    lagg(g, tePlatta(Math.floor(mod(a * 8 / TAU, 2) * 4) % 8), x, y + 12);
    const k = [];
    for (let i = 0; i < 5; i++) {
      const v = a + i * TAU / 5, z = Math.cos(v);
      const snurr = kor ? Math.floor(mod(t * (1.6 + i * 0.35) * (i % 2 ? -1 : 1) + i * 0.3, 1) * 4) : i % 3 === 1 ? 2 : 0;
      k.push({ z, bild: teKopp(i, snurr, (ak > i ? 1 : 0) + (ak > i + 5 ? 1 : 0)), kx: Math.round(x + 24 + Math.sin(v) * 15), ky: Math.round(y + 27 + z * 9) });
    }
    k.sort((p, q) => p.z - q.z);
    for (const c of k) if (c.z < 0) lagg(g, c.bild, c.kx - 7, c.ky - 10);
    lagg(g, teKanna(L.trasig), x + 13, y + 9);
    for (const c of k) if (c.z >= 0) lagg(g, c.bild, c.kx - 7, c.ky - 10);
    if (L.trasig) lagg(g, lucka(), x + 19, y + 40);
  },
  lampor(g, x, y, t, L) {
    if (L.trasig) return;
    const s = Math.floor(t * 5);
    for (let i = -5; i <= 5; i++) { const a = i * 0.27; lampa(g, x + Math.round(24 + Math.sin(a) * 22), y + Math.round(30 + Math.cos(a) * 14.5), FARG[mod(i + s, 4)], mod(i - s, 3) !== 0); }
    punkt(g, x + 21, y + 13, 0xfffff0, 3, 1); punkt(g, x + 21, y + 14, FARG[mod(s >> 1, 4)], 3, 1);      // kannans knopp
    if ((L.niva || 1) >= 5) for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.4; lampa(g, x + Math.round(24 + Math.sin(a) * 9), y + Math.round(28 + Math.cos(a) * 6), FARG[mod(i - s, 4)], true); }
  },
  ljus(t, L) { return L.trasig ? [] : [[24, 30, 36, 0xff9ad0, 1], [24, 28, 24, 0xffc0a0, 0.9], [24, 20, 14, 0xffe0a0, 0.9]]; },
  ikon() {
    return B('te:ikon', 24, 24, (P) => {
      const V = vy(P), r = R.rosa;
      V.ellips(11, 19, 10, 2, R.vitt[2]); V.ellips(11, 18, 10, 2, R.vitt[0]);
      V.rect(3, 8, 15, 8, r[1]); V.rect(4, 16, 13, 1, r[2]); V.rect(6, 17, 9, 1, r[3]); V.rect(3, 8, 3, 8, r[0]); V.rect(15, 9, 3, 7, r[2]);
      V.rect(4, 6, 13, 1, r[0]); V.rect(3, 7, 15, 1, R.mork[1]); V.rect(3, 11, 15, 2, R.vitt[0]);
      V.rect(18, 9, 3, 1, r[1]); V.rect(20, 10, 1, 4, r[2]); V.rect(18, 14, 3, 1, r[2]);
      huvud(V, 6, 4, 0); huvud(V, 12, 4, 3);
      V.px(9, 14, R.rod[1]); V.px(11, 14, R.rod[1]); V.px(10, 15, R.rod[1]);
    });
  },
};

// =====================================================================================================================
// PARISERHJUL 3 × 2, h56. L.guld = true ger guldhjulet (köpet Invigningspaketet): ram, ben och gondoler i guld,
// gräddvita lampor. Guldbilderna sparas för sig (nyckeln slutar på :g).
// =====================================================================================================================
const HJ_STEG = Math.PI / 4 / 12, HJ_CY = -31;
const HJ_GOND = [R.rod, R.gul, R.bla, R.mynta, R.rosa, R.ora, R.turkos, R.lila];
const GULD_M = [0xd8a030, 0xa87020, 0x7c5018];                 // guldets mörka sida (ekrarna)
const hjHjul = (i, guld) => B(`hj:hjul:${i}${guld ? ':g' : ''}`, 51, 51, (P) => {
  const V = vy(P, 1, 1), a0 = i * HJ_STEG;
  for (let s = 0; s < 8; s++) {
    const v = a0 + s * Math.PI / 4, sx = Math.sin(v), sy = -Math.cos(v);
    V.linje(24, 24, 24 + sx * 21, 24 + sy * 21, guld ? (s % 2 ? GULD_M[0] : GULD_M[1]) : s % 2 ? R.rod[1] : R.rod[2]);
  }
  ring(V, 24, 24, 15, guld ? R.vitt : R.gul); ring(V, 24, 24, 22, guld ? R.gul : R.vitt);
  for (let s = 0; s < 8; s++) {
    const v = a0 + s * Math.PI / 4, sx = Math.sin(v), sy = -Math.cos(v);
    for (const r of [7, 11, 18]) V.px(24 + sx * r, 24 + sy * r, guld ? R.vitt[0] : R.lampaAv[0]);
    const m = v + Math.PI / 8; V.px(24 + Math.sin(m) * 22, 24 - Math.cos(m) * 22, guld ? R.vitt[0] : R.lampaAv[1]);
  }
});
const hjGondol = (f, akare, guld) => B(`hj:gondol:${f}:${akare ? 1 : 0}${guld ? ':g' : ''}`, 9, 11, (P) => {
  const V = vy(P, 1, 1), r = guld ? R.gul : HJ_GOND[f];
  V.rect(3, 0, 1, 2, guld ? R.gul[2] : R.metall[2]);
  V.rect(1, 2, 5, 1, r[0]); V.rect(0, 3, 7, 1, r[1]); V.px(6, 3, r[2]);
  V.rect(0, 4, 7, 2, R.mork[1]); V.px(0, 4, r[1]); V.px(0, 5, r[1]); V.px(6, 4, r[2]); V.px(6, 5, r[2]);
  if (akare) { const h = HUD[(f * 2 + 1) % 5]; V.rect(2, 4, 3, 1, HAR[(f + 1) % 6]); V.rect(2, 5, 3, 1, h[1]); } else V.px(3, 5, R.mork[0]);
  V.rect(0, 6, 7, 3, r[1]); V.rect(0, 6, 7, 1, r[0]); V.rect(1, 8, 6, 1, r[2]); V.px(6, 7, r[2]);
  V.rect(2, 7, 3, 1, guld ? (f % 2 ? R.rod[1] : R.vitt[0]) : R.vitt[0]);
});
const hjStativ = (trasig, guld) => B(`hj:stativ:${trasig ? 1 : 0}${guld ? ':g' : ''}`, 56, 74, (P) => {
  const V = vy(P, 4, 41), ben = guld ? R.gul : R.bla, front = guld ? R.lila : R.rod;
  // däcket och sockeln
  V.rect(4, 12, 40, 8, R.tra[1]); V.rect(4, 12, 40, 1, R.tra[0]); for (let xx = 9; xx < 44; xx += 6) V.rect(xx, 13, 1, 7, R.tra[2]);
  V.rect(4, 20, 40, 8, front[1]); V.rect(4, 20, 40, 1, R.gul[1]); V.rect(4, 27, 40, 1, front[3]); V.rect(42, 21, 2, 6, front[2]);
  for (let xx = 6; xx < 44; xx += 4) V.px(xx, 20, R.lampaAv[0]);
  for (let xx = 7; xx < 42; xx += 7) { const p = guld ? R.gul : R.vitt; V.rect(xx, 22, 4, 4, p[1]); V.rect(xx, 22, 4, 1, p[0]); }
  V.rect(18, 22, 12, 6, front[1]);
  V.rect(19, 26, 10, 2, R.sten[0]); V.rect(18, 28, 12, 2, R.sten[1]); V.rect(17, 30, 14, 2, R.sten[2]); V.rect(18, 28, 12, 1, R.sten[0]); V.rect(17, 30, 14, 1, R.sten[1]);
  // räcket
  for (const xx of [4, 12, 35, 43]) { V.rect(xx, 6, 1, 7, R.vitt[1]); V.px(xx, 6, R.vitt[0]); }
  V.rect(4, 7, 9, 1, R.vitt[1]); V.rect(35, 7, 9, 1, R.vitt[1]); V.rect(4, 10, 9, 1, R.vitt[2]); V.rect(35, 10, 9, 1, R.vitt[2]);
  // A-benen
  V.linje(23, HJ_CY, 7, 18, ben[0]); V.linje(24, HJ_CY, 8, 18, ben[1]); V.linje(25, HJ_CY, 9, 18, ben[2]);
  V.linje(24, HJ_CY, 39, 18, ben[1]); V.linje(25, HJ_CY, 40, 18, ben[2]); V.linje(26, HJ_CY, 41, 18, ben[3]);
  V.rect(5, 18, 6, 2, R.sten[2]); V.rect(5, 18, 6, 1, R.sten[1]); V.rect(37, 18, 6, 2, R.sten[2]); V.rect(37, 18, 6, 1, R.sten[1]);
  // navet
  V.ellips(24, HJ_CY, 4, 4, R.gul[2]); V.ellips(24, HJ_CY, 3, 3, R.gul[1]); V.rect(22, HJ_CY - 2, 2, 2, R.gul[0]);
  if (guld) { V.rect(23, HJ_CY - 1, 3, 3, R.vitt[0]); V.px(25, HJ_CY + 1, R.vitt[2]); } else { V.rect(23, HJ_CY - 1, 3, 3, R.rod[1]); V.px(23, HJ_CY - 1, R.rod[0]); }
  if (trasig) { V.rect(33, 22, 6, 5, R.mork[2]); V.rect(34, 23, 2, 2, R.metall[2]); V.px(37, 25, R.gul[2]); V.rect(39, 23, 3, 5, R.metall[1]); V.rect(39, 23, 1, 5, R.metall[0]); }
});
const hjSteg = (t, L) => (L.trasig ? 5 : L.kor ? Math.floor(t * 0.4 / HJ_STEG) : 0);
const hjIkon = (guld) => B('hj:ikon' + (guld ? ':g' : ''), 24, 24, (P) => {
  const V = vy(P), ben = guld ? R.gul : R.bla;
  V.linje(11, 10, 5, 22, ben[1]); V.linje(12, 10, 18, 22, ben[2]); V.rect(3, 22, 18, 1, guld ? R.lila[1] : R.rod[1]);
  for (let s = 0; s < 4; s++) { const v = s * Math.PI / 4; V.linje(11.5 - Math.sin(v) * 8, 10 + Math.cos(v) * 8, 11.5 + Math.sin(v) * 8, 10 - Math.cos(v) * 8, guld ? GULD_M[0] : R.rod[1]); }
  ring(V, 11.5, 10, 8.5, guld ? R.gul : R.vitt);
  for (let s = 0; s < 8; s++) {
    const v = s * Math.PI / 4, r = guld ? R.gul : HJ_GOND[s], gx = Math.round(11.5 + Math.sin(v) * 8.5) - 1, gy = Math.round(10 - Math.cos(v) * 8.5);
    V.rect(gx, gy, 3, 3, r[1]); V.px(gx, gy, r[0]); if (guld) { V.px(gx + 1, gy + 1, R.vitt[0]); V.px(gx + 2, gy + 2, r[2]); }
  }
  V.rect(11, 9, 2, 2, guld ? R.vitt[0] : R.gul[1]);
});
const hjul = {
  fot: [3, 2], hojd: 56,
  rita(g, x, y, t, L) {
    const n = hjSteg(t, L), ak = L.akare || 0, guld = L.guld === true;
    markskugga(g, x + 24, y + 28, 25, 5);
    lagg(g, hjHjul(mod(n, 12), guld), x - 1, y + HJ_CY - 25);
    for (let i = 0; i < 8; i++) {
      const v = n * HJ_STEG + i * Math.PI / 4;
      const gx = Math.round(x + 24 + Math.sin(v) * 22), gy = Math.round(y + HJ_CY - Math.cos(v) * 22);
      lagg(g, hjGondol(i, i < ak, guld), gx - 4, gy - 1);
    }
    lagg(g, hjStativ(L.trasig, guld), x - 4, y - 41);
    if ((L.niva || 1) >= 5 && !L.trasig) lagg(g, stjarna(), x + 22, y + HJ_CY - 2);
  },
  lampor(g, x, y, t, L) {
    const n = hjSteg(t, L), s = Math.floor(t * 5), cy = y + HJ_CY, guld = L.guld === true, GV = 0xfff8ec;
    if (L.trasig) { for (let i = 0; i < 8; i += 3) { const v = n * HJ_STEG + i * Math.PI / 4; lampa(g, x + Math.round(24 + Math.sin(v) * 11), cy + Math.round(-Math.cos(v) * 11), R.lampaPa[2], false); } return; }
    const svag = guld ? 0xe8d8b8 : R.lampaPa[2], varm = guld ? GV : R.lampaPa[1];
    for (let i = 0; i < 8; i++) {
      const v = n * HJ_STEG + i * Math.PI / 4, sx = Math.sin(v), sy = -Math.cos(v);
      [7, 11, 18].forEach((r, k) => {
        const px = x + Math.round(24 + sx * r), py = cy + Math.round(sy * r), pa = mod(k - s, 3) === 0;
        punkt(g, px, py, pa ? 0xfffff0 : svag); if (pa) punkt(g, px + (sx > 0 ? -1 : 1) * (Math.abs(sx) > 0.7 ? 0 : 1), py + (Math.abs(sx) > 0.7 ? 1 : 0), varm);
      });
      const m = v + Math.PI / 8, c = guld ? (mod(i + (s >> 1), 2) ? GV : 0xffe8b0) : FARG[mod(i + (s >> 1), 4)];
      punkt(g, x + Math.round(24 + Math.sin(m) * 22), cy + Math.round(-Math.cos(m) * 22), c);
      punkt(g, x + Math.round(24 + Math.sin(m) * 21), cy + Math.round(-Math.cos(m) * 21), 0xfffff0);
      // lyktan under gondolens tak
      const gx = x + Math.round(24 + sx * 22), gy = cy + Math.round(sy * 22);
      punkt(g, gx - 2, gy + 4, 0xffd860, 5, 2); punkt(g, gx - 2, gy + 4, 0xfff0a0, 5, 1);
      if (i < (L.akare || 0)) punkt(g, gx - 1, gy + 4, 0x6a4a3a, 3, 2);
    }
    const nav = guld ? GV : FARG[mod(s, 4)];
    punkt(g, x + 23, cy - 1, 0xfffff0, 3, 3); punkt(g, x + 24, cy - 2, nav, 1, 5); punkt(g, x + 22, cy, nav, 5, 1);
    for (let xx = 6; xx < 44; xx += 4) lampa(g, x + xx, y + 20, varm, mod((xx >> 2) - s, 3) !== 0);
  },
  ljus(t, L) {
    if (L.trasig) return [[24, 22, 16, 0xffd890, 0.3]];
    return L.guld === true ? [[24, HJ_CY, 40, 0xfff0c8, 0.9], [24, HJ_CY, 20, 0xfff0c8, 0.8], [24, 24, 28, 0xfff0c8, 1]] : [[24, HJ_CY, 40, 0xffd890, 0.85], [24, HJ_CY, 18, 0xff9ad0, 0.8], [24, 24, 28, 0xffd890, 1]];
  },
  ikon(guld) { return hjIkon(guld === true); },
};

// =====================================================================================================================
// KEDJEKARUSELL 3 × 3, h30
// =====================================================================================================================
const KF_TOPP = -9, KF_LANGD = 25;
const kfBas = () => B('kf:bas', 40, 18, (P) => {
  const V = vy(P, -4, -30);
  V.ellips(24, 42, 15, 5, R.turkos[3]); V.ellips(24, 41, 15, 5, R.turkos[2]); V.ellips(24, 39, 15, 5, R.vitt[1]); V.ellips(24, 39, 13, 4, R.vitt[0]);
  for (let i = -4; i <= 4; i++) { const a = i * 0.32; V.px(24 + Math.sin(a) * 14, 42 + Math.cos(a) * 4, R.lampaAv[0]); }
  V.ellips(24, 37, 8, 3, R.rod[2]); V.ellips(24, 36, 8, 3, R.rod[1]); V.ellips(23, 35, 6, 2, R.rod[0]);
});
const kfPelare = () => B('kf:pelare', 10, 50, (P) => {
  const V = vy(P, -19, 13);
  V.rect(21, -12, 6, 47, R.vitt[1]); V.rect(21, -12, 2, 47, R.vitt[0]); V.rect(26, -12, 1, 47, R.vitt[2]);
  for (let yy = -12; yy < 35; yy++) for (let xx = 21; xx < 27; xx++) if (mod(yy - xx, 9) < 3) V.px(xx, yy, xx > 25 ? R.turkos[3] : xx < 23 ? R.turkos[1] : R.turkos[2]);
  V.rect(20, 4, 8, 2, R.gul[1]); V.rect(20, 5, 8, 1, R.gul[2]); V.rect(20, 22, 8, 2, R.gul[1]); V.rect(20, 23, 8, 1, R.gul[2]);
  V.rect(20, 33, 8, 2, R.gul[2]);
});
const kfHatt = (i, sned) => B(`kf:hatt:${i}:${sned ? 1 : 0}`, 44, 28, (P) => {
  const V = vy(P, -2, 30, sned ? 0.08 : 0, 24);
  kon(V, 24, -25, -14, 2, 17, 6, i / 4, R.turkos, R.vitt);
  kappa(V, 6, 42, -13, R.rosa, R.vitt);
  V.rect(8, -9, 33, 1, R.mork[1]);                                   // undersidan, där kedjorna sitter
  V.rect(23, -28, 3, 3, R.gul[1]); V.px(23, -28, R.gul[0]); V.px(25, -26, R.gul[2]); V.px(24, -29, R.gul[0]);
});
const kfSate = (f, akare) => B(`kf:sate:${f}:${akare ? 1 : 0}`, 7, 10, (P) => {
  const V = vy(P, 1, 1), r = HJ_GOND[f];
  if (akare) { huvud(V, 1, 0, f + 2); const tr = TROJA[(f * 3 + 2) % 8]; V.rect(1, 3, 3, 2, tr[1]); V.px(1, 3, tr[0]); }
  V.rect(0, 3, 1, 3, r[2]); V.rect(4, 3, 1, 3, r[2]); if (!akare) V.rect(1, 3, 3, 2, r[1]);
  V.rect(0, 5, 5, 1, r[0]); V.rect(0, 6, 5, 1, r[2]);
  if (akare) { V.px(1, 7, R.bla[2]); V.px(3, 7, R.bla[2]); }
});
// en kedja från (0, 0) till (dx, dy), sparad per lutning
const kfKedja = (dx, dy) => B(`kf:kedja:${dx}:${dy}`, Math.abs(dx) + 1, dy + 1, (P) => {
  const x0 = dx < 0 ? -dx : 0;
  for (let i = 0; i <= dy; i++) P.px(x0 + Math.round(dx * i / dy), i, i % 3 === 0 ? R.metall[1] : R.metall[3]);
}, { kontur: false });
function kfSaten(x, y, t, L) {
  const e = fart(L), a = L.kor && !L.trasig ? t * 1.9 : 0, ut = [];
  for (let i = 0; i < 8; i++) {
    const v = a + i * TAU / 8 + 0.2, vs = v - 0.3 * e, z = Math.cos(v);
    const ax = Math.round(x + 24 + Math.sin(v) * 15), ay = Math.round(y + KF_TOPP + z * 2);
    const sx = Math.round(x + 24 + Math.sin(vs) * (15 + 8 * e)), sy = Math.round(y + KF_TOPP + KF_LANGD - 6 * e + Math.cos(vs) * (2 + 3 * e));
    ut.push({ i, z, ax, ay, sx, sy });
  }
  return ut.sort((p, q) => p.z - q.z);
}
const kedjeflyg = {
  fot: [3, 3], hojd: 30,
  rita(g, x, y, t, L) {
    const a = L.kor && !L.trasig ? t * 1.9 : 0, sat = kfSaten(x, y, t, L), ak = L.akare || 0;
    markskugga(g, x + 24, y + 43, 20, 5);
    lagg(g, kfBas(), x + 4, y + 30);
    const ett = (s) => {
      if (L.trasig && s.i === 3) return;                           // ett säte är nerplockat
      const dx = s.sx - s.ax, dy = Math.max(1, s.sy - s.ay);
      g.drawImage(kfKedja(dx, dy), Math.min(s.ax, s.sx), s.ay);
      lagg(g, kfSate(s.i, s.i < ak), s.sx - 3, s.sy - 5);
    };
    sat.filter((s) => s.z < 0).forEach(ett);
    lagg(g, kfPelare(), x + 19, y - 13);
    sat.filter((s) => s.z >= 0).forEach(ett);
    lagg(g, kfHatt(Math.floor(mod(a / Math.PI * 6, 2) * 4) % 8, L.trasig), x + 2, y - 30);
    if (L.trasig) { lagg(g, kfSate(3, false), x + 37, y + 38); lagg(g, lucka(), x + 20, y + 39); }
    else if ((L.niva || 1) >= 5) lagg(g, stjarna(), x + 22, y - 30);
  },
  lampor(g, x, y, t, L) {
    if (L.trasig) { for (let i = 0; i < 10; i += 4) lampa(g, x + 7 + i * 4, y - 13 + Math.round((i * 4 - 17) * 0.08), FARG[0], false); return; }
    const s = Math.floor(t * 6);
    for (let i = 0; i < 10; i++) lampa(g, x + 7 + i * 4, y - 13, FARG[mod(i + s, 3)], mod(i - s, 4) !== 0);
    for (let yy = -6; yy < 32; yy += 3) punkt(g, x + 23, y + yy, mod(Math.floor(yy / 3) - s, 4) < 2 ? FARG[0] : FARG[2], 2, 1);   // neon uppför pelaren
    punkt(g, x + 23, y - 28, 0xfffff0, 3, 2); punkt(g, x + 23, y - 26, FARG[mod(s >> 1, 4)], 3, 1);
    for (let i = -4; i <= 4; i++) { const a = i * 0.32; lampa(g, x + Math.round(24 + Math.sin(a) * 14), y + Math.round(42 + Math.cos(a) * 4), R.lampaPa[1], mod(i + s, 3) !== 0); }
    for (const st of kfSaten(x, y, t, L)) punkt(g, st.sx - 2, st.sy + 2, FARG[st.i % 4], 5, 1);            // en lysande list under varje säte
  },
  ljus(t, L) { return L.trasig ? [[24, 40, 14, 0x70e0ff, 0.3]] : [[24, -12, 32, 0xff80c8, 1], [24, 18, 32, 0x70e0ff, 0.7], [24, 40, 26, 0xffd890, 0.95]]; },
  ikon() {
    return B('kf:ikon', 24, 24, (P) => {
      const V = vy(P);
      V.rect(11, 6, 2, 15, R.vitt[1]); V.px(11, 10, R.turkos[2]); V.px(12, 11, R.turkos[2]); V.px(11, 15, R.turkos[2]); V.px(12, 16, R.turkos[2]);
      V.ellips(12, 21, 6, 1, R.rod[1]);
      for (const [ax, sx, sy, f] of [[4, 1, 15, 0], [8, 6, 17, 2], [15, 17, 17, 1], [19, 22, 15, 4]]) {
        V.linje(ax, 8, sx, sy, R.metall[3]); V.rect(sx - 1, sy, 3, 2, HJ_GOND[f][1]); V.rect(sx - 1, sy - 2, 3, 2, HUD[f % 5][1]); V.rect(sx - 1, sy - 3, 3, 1, HAR[f]);
      }
      kon(V, 12, 2, 6, 1, 9, 6, 0, R.turkos, R.vitt); V.rect(3, 7, 19, 1, R.gul[1]);
      for (let i = 4; i < 22; i += 3) V.px(i, 7, R.lampaAv[0]);
      V.rect(11, 0, 2, 2, R.gul[1]);
    });
  },
};

// =====================================================================================================================
// FALLTORN 2 × 2, h80
// =====================================================================================================================
const FT_NER = 6, FT_UPP = -66;
const ftTorn = () => B('ft:torn', 40, 116, (P) => {
  const V = vy(P, 4, 81);
  // sockeln
  V.ellips(16, 27, 16, 5, R.lila[3]); V.ellips(16, 26, 16, 5, R.lila[2]); V.ellips(16, 23, 16, 5, R.sten[1]); V.ellips(15, 23, 14, 4, R.sten[0]);
  for (let i = -4; i <= 4; i++) { const a = i * 0.33; V.px(16 + Math.sin(a) * 15, 27 + Math.cos(a) * 4, R.lampaAv[0]); }
  V.rect(10, 18, 12, 6, R.lila[1]); V.rect(10, 18, 12, 1, R.lila[0]); V.rect(20, 19, 2, 5, R.lila[2]);
  // tornet: två skenor med fackverk emellan
  V.rect(13, -72, 6, 91, R.mork[1]);
  for (let yy = -72; yy < 18; yy += 6) { V.linje(13, yy, 18, yy + 5, R.bla[1]); V.linje(18, yy, 13, yy + 5, R.bla[2]); V.rect(13, yy, 6, 1, R.bla[0]); }
  V.rect(11, -72, 2, 92, R.bla[0]); V.rect(12, -72, 1, 92, R.bla[1]); V.rect(19, -72, 2, 92, R.bla[2]); V.rect(20, -72, 1, 92, R.bla[3]);
  for (let yy = -68; yy < 16; yy += 6) { V.px(11, yy, R.lampaAv[0]); V.px(20, yy + 3, R.lampaAv[1]); }
  // toppen
  V.rect(8, -76, 16, 5, R.rod[1]); V.rect(8, -76, 16, 1, R.rod[0]); V.rect(8, -72, 16, 1, R.rod[3]); V.rect(22, -75, 2, 3, R.rod[2]);
  for (let xx = 10; xx < 23; xx += 3) V.px(xx, -74, R.gul[1]);
  V.rect(14, -79, 4, 3, R.gul[1]); V.rect(14, -79, 2, 1, R.gul[0]); V.rect(17, -78, 1, 2, R.gul[2]); V.rect(15, -80, 2, 1, R.gul[0]);
});
// ringen med fyra säten framåt: 30 × 13, n = antal åkare (0–4)
const ftRing = (n, sned) => B(`ft:ring:${n}:${sned ? 1 : 0}`, 34, 20, (P) => {
  const V = vy(P, 2, 4, sned ? 0.16 : 0, 15);
  V.rect(0, 7, 30, 3, R.gul[1]); V.rect(0, 7, 30, 1, R.gul[0]); V.rect(0, 9, 30, 1, R.gul[3]); V.rect(28, 7, 2, 2, R.gul[2]);
  for (let i = 0; i < 4; i++) {
    const sx = 1 + i * 7 + (i > 1 ? 1 : 0), r = i % 2 ? R.rod : R.ora;
    V.rect(sx, 1, 6, 6, r[1]); V.rect(sx, 1, 6, 1, r[0]); V.rect(sx + 5, 2, 1, 5, r[2]);
    if (i < n) {
      const tr = TROJA[(i * 3 + 5) % 8];
      huvud(V, sx + 1, 0, i + 4); V.rect(sx + 1, 3, 4, 4, tr[1]); V.px(sx + 1, 3, tr[0]);
      V.rect(sx + 1, 4, 4, 1, R.metall[1]);                              // bygeln
      V.rect(sx + 1, 10, 1, 2, R.bla[2]); V.rect(sx + 4, 10, 1, 2, R.bla[2]); V.px(sx + 1, 12, R.tra[3]); V.px(sx + 4, 12, R.tra[3]);
    } else V.rect(sx + 1, 3, 4, 4, R.vitt[1]);
  }
});
function ftY(L) {
  if (L.trasig) return -24;
  if (!L.kor) return FT_NER;
  const f = L.fas == null ? 0 : L.fas, d = FT_UPP - FT_NER;
  if (f < 0.5) { const u = f / 0.5, s = u * u * (3 - 2 * u); return Math.round(FT_NER + d * s); }
  if (f < 0.62) return FT_UPP;
  if (f < 0.74) { const u = (f - 0.62) / 0.12; return Math.round(FT_UPP - d * u * u); }
  if (f < 0.9) { const u = (f - 0.74) / 0.16; return Math.round(FT_NER - 9 * Math.sin(u * Math.PI) * (1 - u)); }
  return FT_NER;
}
const ftFaller = (L) => L.kor && !L.trasig && L.fas >= 0.62 && L.fas < 0.74;
const falltorn = {
  fot: [2, 2], hojd: 80,
  rita(g, x, y, t, L) {
    markskugga(g, x + 16, y + 29, 17, 4);
    lagg(g, ftTorn(), x - 4, y - 81);
    const ry = ftY(L), darr = L.kor && !L.trasig && L.fas >= 0.5 && L.fas < 0.62 && Math.floor(t * 12) % 2 ? 1 : 0;
    if (ftFaller(L)) for (let i = 0; i < 4; i++) punkt(g, x + 3 + i * 8, y + ry - 6 - (i % 2) * 3, R.vitt[0], 1, 4);   // fartstreck
    lagg(g, ftRing(Math.min(4, L.akare || 0), L.trasig), x - 1, y + ry - 4 + darr);
    if (L.trasig) lagg(g, lucka(), x + 12, y + 20);
    else if ((L.niva || 1) >= 5) lagg(g, stjarna(), x + 14, y - 80);
  },
  lampor(g, x, y, t, L) {
    const ry = ftY(L);
    if (L.trasig) { for (let yy = -68; yy < 16; yy += 18) lampa(g, x + 11, y + yy, FARG[0], false); punkt(g, x + 15, y - 79, R.rod[1], 2, 2); return; }
    const s = Math.floor(t * 8), alla = ftFaller(L);
    let k = 0;
    for (let yy = 10; yy >= -68; yy -= 6, k++) {
      const pa = alla ? s % 2 === 0 : mod(k - s, 4) < 2;
      if (Math.abs(yy - ry - 4) > 7) { punkt(g, x + 11, y + yy, pa ? 0xfffff0 : R.lampaPa[2]); if (pa) punkt(g, x + 10, y + yy, FARG[0]); }
      if (Math.abs(yy - ry - 1) > 7) { punkt(g, x + 20, y + yy + 3, pa ? 0xfffff0 : R.lampaPa[2]); if (pa) punkt(g, x + 21, y + yy + 3, FARG[2]); }
    }
    // toppen: en fyr som byter färg, och lampor på kransen
    const c = FARG[mod(s >> 2, 4)];
    punkt(g, x + 14, y - 79, c, 4, 3); punkt(g, x + 15, y - 80, 0xfffff0, 2, 3); punkt(g, x + 13, y - 78, c, 6, 1);
    for (let xx = 10; xx < 23; xx += 3) lampa(g, x + xx, y - 74, R.lampaPa[1], mod(xx / 3 + s, 2) < 1);
    // ringens neonlist och sockelns lampor
    for (let xx = 0; xx < 30; xx += 2) punkt(g, x + 1 + xx, y + ry + 4, mod((xx >> 1) + s, 4) < 2 ? FARG[2] : FARG[0], 1, 1);
    for (let i = -4; i <= 4; i++) { const a = i * 0.33; lampa(g, x + Math.round(16 + Math.sin(a) * 15), y + Math.round(27 + Math.cos(a) * 4), R.lampaPa[1], mod(i + s, 3) !== 0); }
  },
  ljus(t, L) {
    if (L.trasig) return [[16, 26, 12, 0xff80c8, 0.3]];
    const ry = ftY(L);
    return [[16, 26, 26, 0xff80c8, 1], [16, -74, 20, 0x70e0ff, 0.95], [16, ry + 6, 20, 0xffd890, 0.9], [16, -48, 16, 0x70e0ff, 0.4], [16, -14, 16, 0xff80c8, 0.4]];
  },
  ikon() {
    return B('ft:ikon', 24, 24, (P) => {
      const V = vy(P);
      V.ellips(12, 21, 8, 2, R.lila[2]); V.ellips(12, 20, 8, 2, R.sten[0]);
      V.rect(10, 3, 4, 17, R.mork[1]); V.rect(10, 3, 1, 17, R.bla[0]); V.rect(13, 3, 1, 17, R.bla[2]);
      for (let yy = 5; yy < 20; yy += 4) V.rect(11, yy, 2, 1, R.bla[1]);
      V.rect(8, 2, 8, 2, R.rod[1]); V.rect(8, 2, 8, 1, R.rod[0]); V.rect(11, 0, 2, 2, R.gul[1]);
      V.rect(4, 11, 16, 2, R.gul[1]); V.rect(4, 11, 16, 1, R.gul[0]);
      for (let i = 0; i < 3; i++) { const sx = 5 + i * 5 + (i > 1 ? 1 : 0); V.rect(sx, 8, 3, 3, TROJA[i * 2][1]); V.rect(sx, 6, 3, 2, HUD[i][1]); V.rect(sx, 5, 3, 1, HAR[i]); V.px(sx, 13, R.bla[2]); V.px(sx + 2, 13, R.bla[2]); }
    });
  },
};

export const SPRITES = { karusell, tekoppar, hjul, kedjeflyg, falltorn };
