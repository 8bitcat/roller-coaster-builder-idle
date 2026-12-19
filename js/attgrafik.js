// Roller Coaster Builder: Idle – attraktionerna, ritade i kod i Drömgården-stilen (pixelstil.md): en bildpunkt överallt,
// ljus uppifrån vänster, 3–5 toner per material, sel-out-kontur på det som står på marken och en markskugga under.
// Det som står still ritas en gång till en egen bild (cache med ARK.Pix + kontur). Det som rör sig (hästar, koppar,
// vagnar, gondoler) ritas varje bildruta av små cachade bilder eller enstaka punkter.
// Allt ritas i tomtens koordinater: tomten är 92 × 64, attraktionen står i de övre 50 (hjulet får sticka upp lite).
import { g, rect, px, bild, skriv } from './skarm.js';

const A = () => window.ARK;
const cache = new Map();
const minns = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const rensaAttCache = () => cache.clear();
const css = (c) => '#' + (c & 0xffffff).toString(16).padStart(6, '0');
// ramper (ljus → mörk)
const R = {
  rod: [0xff9a84, 0xe8604c, 0xc23e3a, 0x8c2636], gul: [0xfff0a0, 0xf6d050, 0xd8a030, 0xa87020], gradde: [0xfff8ec, 0xfff1d6, 0xf0e4cc, 0xd8c8ac],
  tra: [0xe8b878, 0xc98e52, 0xa46a3a, 0x7c4a2a, 0x56321e], bla: [0xb8d8ff, 0x5a90dc, 0x3d6cb8, 0x284a88], turk: [0xa8e4f0, 0x6cc4e4, 0x3fa7a0, 0x2a706c],
  rosa: [0xffd0e0, 0xf6a0c0, 0xd8709a, 0xa84a74], lila: [0xe0b8f0, 0xa874d0, 0x7a4ca8, 0x52307c], gron: [0xa8d65a, 0x86c04a, 0x67a63e, 0x4c8a36],
  sten: [0xd8d0c0, 0xb0a898, 0x8a8278, 0x645e58, 0x443e3c], vatten: [0xa8e4f0, 0x6cc4e4, 0x3e9ad0, 0x2a70b0], ora: [0xffbc8c, 0xf08a50, 0xd9643a, 0xa8442c],
  mork: [0x6a5a7a, 0x4a3c5c, 0x34283f, 0x221a2c], metall: [0xe8eef0, 0xb8c4cc, 0x8894a0, 0x5c6874],
};
const p = (x, y, c) => px(x, y, css(c));
const r = (x, y, w, h, c) => rect(x, y, w, h, css(c));
// en bild som ritas en gång: f(P) i en Pix-buffert w × h, med kontur och skugga
function statisk(nyckel, w, h, f, kontur = true) {
  return minns(nyckel, () => { const P = A().Pix(w, h); f(P); if (kontur) P.kontur(); return P.canvas(); });
}
// en rundad «låda» med ljus överkant och skuggkant (fasad, tak, disk)
function lada(P, x, y, w, h, ramp) {
  P.rect(x, y, w, h, ramp[1]); P.rect(x, y, w, 1, ramp[0]); P.rect(x, y, 1, h, ramp[0]);
  P.rect(x + w - 1, y + 1, 1, h - 1, ramp[2]); P.rect(x + 1, y + h - 1, w - 1, 1, ramp[2]);
}
function randigMarkis(P, x, y, w, h, a, b) {
  for (let i = 0; i < w; i++) { const f = Math.floor(i / 4) % 2 ? a : b; P.rect(x + i, y, 1, h, f[1]); P.px(x + i, y, f[0]); P.px(x + i, y + h - 1, f[2]); }
  for (let i = 0; i < w; i += 4) P.px(x + i + 1, y + h, (Math.floor(i / 4) % 2 ? a : b)[2]);
}

// ---------- stånden: en kiosk med randig markis och en skylt på taket ----------
const STAND = {
  glass: { markis: [R.rosa, R.gradde], kropp: R.turk, skylt: 'glass' },
  popcorn: { markis: [R.rod, R.gradde], kropp: R.rod, skylt: 'popcorn' },
  sockervadd: { markis: [R.rosa, R.lila], kropp: R.lila, skylt: 'vadd' },
  tombola: { markis: [R.gul, R.rod], kropp: R.tra, skylt: 'hjul' },
  wc: { markis: null, kropp: R.tra, skylt: 'wc' },
  pumpa: { markis: [R.ora, R.mork], kropp: R.mork, skylt: 'pumpa' },
  lemonad: { markis: [R.gul, R.gradde], kropp: R.gul, skylt: 'citron' },
  kakao: { markis: [R.rod, R.gradde], kropp: R.tra, skylt: 'kopp' },
  ballong: { markis: [R.bla, R.gradde], kropp: R.bla, skylt: 'ballong' },
};
function skyltBild(P, typ, cx, y) {
  switch (typ) {
    case 'glass': P.rect(cx - 2, y, 5, 4, R.rosa[1]); P.rect(cx - 2, y, 3, 1, R.rosa[0]); P.rect(cx - 1, y + 4, 3, 2, R.tra[0]); P.px(cx, y + 6, R.tra[1]); P.px(cx, y - 1, R.rod[1]); break;
    case 'popcorn': P.rect(cx - 2, y + 2, 5, 5, R.rod[1]); P.rect(cx - 1, y + 2, 1, 5, R.gradde[0]); P.rect(cx + 1, y + 2, 1, 5, R.gradde[0]); P.rect(cx - 3, y, 7, 2, R.gradde[1]); P.px(cx - 1, y - 1, R.gradde[0]); P.px(cx + 1, y - 1, R.gul[0]); break;
    case 'vadd': P.ellips(cx, y + 2, 3, 2, R.rosa[1]); P.px(cx - 1, y + 1, R.rosa[0]); P.rect(cx, y + 4, 1, 3, R.gradde[2]); break;
    case 'hjul': P.ellips(cx, y + 3, 3, 3, R.gul[1]); P.px(cx, y + 3, R.rod[1]); P.px(cx - 2, y + 1, R.rod[1]); P.px(cx + 2, y + 5, R.rod[1]); break;
    case 'wc': P.rect(cx - 4, y, 9, 6, R.bla[1]); P.rect(cx - 4, y, 9, 1, R.bla[0]); P.rect(cx - 2, y + 2, 1, 3, R.gradde[0]); P.px(cx - 2, y + 1, R.gradde[0]); P.rect(cx + 2, y + 2, 1, 3, R.gradde[0]); P.px(cx + 2, y + 1, R.gradde[0]); P.px(cx + 1, y + 3, R.gradde[0]); P.px(cx + 3, y + 3, R.gradde[0]); break;
    case 'pumpa': P.ellips(cx, y + 3, 3, 3, R.ora[1]); P.px(cx - 1, y + 2, R.gul[0]); P.px(cx + 1, y + 2, R.gul[0]); P.rect(cx - 1, y + 4, 3, 1, R.gul[0]); P.px(cx, y - 1, R.gron[2]); break;
    case 'citron': P.ellips(cx, y + 3, 3, 2, R.gul[1]); P.px(cx - 1, y + 2, R.gul[0]); P.px(cx + 3, y + 3, R.gul[2]); break;
    case 'kopp': P.rect(cx - 2, y + 2, 5, 4, R.gradde[1]); P.px(cx + 3, y + 3, R.gradde[2]); P.rect(cx - 2, y + 2, 5, 1, R.tra[3]); P.px(cx - 1, y, R.gradde[0]); P.px(cx, y - 1, R.gradde[0]); break;
    case 'ballong': P.ellips(cx - 2, y + 2, 2, 2, R.rod[1]); P.ellips(cx + 2, y + 1, 2, 2, R.bla[1]); P.px(cx - 2, y + 5, R.sten[3]); P.px(cx + 2, y + 4, R.sten[3]); break;
  }
}
function kioskBild(att) {
  return statisk('kiosk:' + att, 50, 44, (P) => {
    const s = STAND[att], k = s.kropp;
    P.skugga(25, 40, 22, 4, 0.3);
    if (att === 'wc') {
      // ett litet trähus med två dörrar
      lada(P, 7, 14, 36, 26, R.tra);
      for (let yy = 16; yy < 38; yy += 4) P.rect(8, yy, 34, 1, R.tra[2]);
      P.rect(5, 10, 40, 5, R.tak ? R.tak[1] : R.rod[2]); P.rect(5, 10, 40, 1, R.rod[1]); P.rect(6, 14, 38, 1, R.rod[3]);
      lada(P, 11, 24, 10, 16, R.bla); lada(P, 29, 24, 10, 16, R.rosa); P.px(19, 32, R.gul[1]); P.px(31, 32, R.gul[1]);
      skyltBild(P, 'wc', 25, 2); P.rect(24, 8, 2, 2, R.tra[3]);
      return;
    }
    // disken och kroppen
    lada(P, 8, 20, 34, 20, k);
    P.rect(9, 26, 32, 1, k[2]);
    lada(P, 6, 26, 38, 5, R.tra);                        // disken
    P.rect(11, 21, 28, 5, 0x34283f);                     // luckan (mörkt inne)
    P.rect(11, 21, 28, 1, 0x4a3c5c);
    // markisen
    randigMarkis(P, 5, 14, 40, 6, s.markis[0], s.markis[1]);
    // skylten på taket: en pergamentskylt med bild
    P.rect(17, 2, 16, 11, R.tra[3]); P.rect(18, 3, 14, 9, R.gradde[1]); P.rect(18, 3, 14, 1, R.gradde[0]);
    skyltBild(P, s.skylt, 25, 4);
    P.rect(19, 13, 1, 1, R.tra[3]); P.rect(30, 13, 1, 1, R.tra[3]);
    // varor på disken
    if (att === 'glass') { P.rect(13, 24, 2, 2, R.rosa[1]); P.rect(17, 24, 2, 2, R.gradde[0]); P.rect(21, 24, 2, 2, R.gron[0]); }
    if (att === 'popcorn') for (let i = 0; i < 5; i++) P.px(14 + i * 4, 25, R.gradde[0]);
    if (att === 'tombola') { P.rect(13, 22, 4, 4, R.tra[0]); P.px(14, 22, R.tra[2]); P.px(16, 22, R.tra[2]); P.rect(33, 22, 4, 4, R.rosa[1]); }
    if (att === 'ballong') { for (const [bx, c] of [[12, R.rod], [16, R.gul], [36, R.bla], [40, R.gron]]) { P.ellips(bx, 4 + (bx % 3), 2, 3, c[1]); P.px(bx - 1, 3 + (bx % 3), c[0]); P.rect(bx, 7 + (bx % 3), 1, 8, R.sten[2]); } }
    if (att === 'pumpa') { P.ellips(8, 37, 3, 2, R.ora[1]); P.ellips(43, 37, 3, 2, R.ora[1]); P.px(7, 36, R.gul[0]); P.px(42, 36, R.gul[0]); }
  });
}
function standRita(att, x, y, o) {
  const c = kioskBild(att);
  bild(c, x + 21, y + 6);
  // liv: ånga, popcorn som poppar, tombolahjulet som snurrar
  const t = o.t;
  if (att === 'popcorn' && Math.floor(t * 6) % 3 === 0) { p(x + 40 + Math.floor(t * 7) % 6, y + 26 - Math.floor(t * 9) % 4, 0xfff8ec); }
  if (att === 'kakao') { const f = Math.floor(t * 3) % 3; p(x + 46 + (f === 1 ? 1 : 0), y + 4 - f, 0xfff8ec); }
  if (att === 'tombola') { const a = t * 3; for (let k = 0; k < 4; k++) p(x + 46 + Math.round(Math.cos(a + k * 1.57) * 2), y + 11 + Math.round(Math.sin(a + k * 1.57) * 2), k % 2 ? 0xc23e3a : 0xfff8ec); }
  if (att === 'glass') {
    // ett parasollbord bredvid
    bild(minns('parasoll', () => { const P = A().Pix(16, 20); P.skugga(8, 18, 7, 2, 0.3); P.rect(7, 6, 1, 12, R.sten[2]); P.ellips(8, 4, 7, 3, R.rosa[1]); for (let i = 1; i < 15; i += 3) P.px(i, 4, R.gradde[0]); P.rect(4, 14, 8, 2, R.gradde[1]); P.kontur(); return P.canvas(); }), x + 4, y + 26);
  }
}

// ---------- karusellen ----------
function hast(farg) {
  return minns('hast' + farg, () => {
    const P = A().Pix(10, 9), c = [R.gradde, R.tra, R.gul][farg];
    P.rect(1, 3, 6, 3, c[1]); P.rect(1, 3, 5, 1, c[0]); P.rect(6, 1, 2, 3, c[1]); P.px(7, 1, c[0]); P.px(8, 2, c[2]);
    P.px(1, 6, c[2]); P.px(5, 6, c[2]); P.px(0, 3, R.rod[1]); P.px(6, 0, R.rod[2]);
    P.kontur(); return P.canvas();
  });
}
function karusell(x, y, o) {
  const cx = x + 46, bas = statisk('kar:bas', 74, 26, (P) => {
    P.skugga(37, 18, 35, 7, 0.32);
    P.ellips(37, 14, 34, 10, R.tra[2]); P.ellips(37, 13, 34, 10, R.tra[1]); P.ellips(37, 12, 32, 8, R.gradde[2]);
    for (let i = 0; i < 64; i += 8) P.px(5 + i, 13, R.tra[0]);
  });
  bild(bas, cx - 37, y + 24);
  const vink = o.vinkel || 0, n = 6, hastar = [];
  for (let k = 0; k < n; k++) {
    const a = vink + (k * Math.PI * 2) / n, hx = cx + Math.cos(a) * 24, hy = y + 34 + Math.sin(a) * 6, bob = o.kor ? Math.round(Math.sin(o.t * 6 + k) * 1) : 0;
    hastar.push({ a, hx, hy, bob, k });
  }
  const ritaHast = (h) => {
    r(Math.round(h.hx), Math.round(h.hy) - 14, 1, 14, 0xd8a030);
    bild(hast(h.k % 3), Math.round(h.hx) - 5, Math.round(h.hy) - 7 + h.bob, Math.sin(h.a) > 0 ? Math.cos(h.a) > 0 : Math.cos(h.a) < 0);
    if (h.k < (o.aker || 0)) { r(Math.round(h.hx) - 1, Math.round(h.hy) - 11 + h.bob, 3, 3, 0xf4c098); p(Math.round(h.hx) - 1, Math.round(h.hy) - 12 + h.bob, 0x8c5c36); }
  };
  hastar.filter((h) => Math.sin(h.a) <= 0).forEach(ritaHast);
  r(cx - 2, y + 12, 4, 24, 0xd8a030); r(cx - 2, y + 12, 1, 24, 0xf6d050);
  hastar.filter((h) => Math.sin(h.a) > 0).forEach(ritaHast);
  // taket: ett randigt tält med flagga
  bild(statisk('kar:tak' + (o.guld ? 'g' : ''), 72, 22, (P) => {
    const a = o.guld ? R.gul : R.rod, b = R.gradde;
    for (let yy = 0; yy < 14; yy++) {
      const w = Math.round(6 + yy * 2.4);
      for (let xx = -w; xx <= w; xx++) { const seg = Math.floor(Math.atan2(yy + 2, xx) * 6) % 2; P.px(36 + xx, 4 + yy, (seg ? a : b)[yy < 3 ? 0 : yy > 11 ? 2 : 1]); }
    }
    for (let xx = -34; xx <= 34; xx += 4) { P.rect(36 + xx, 18, 3, 2, a[2]); }
    P.rect(36, 0, 1, 4, R.tra[3]); P.rect(37, 0, 4, 2, R.gul[1]);
  }), cx - 36, y + 2);
  // glödlampor runt kanten som blinkar
  for (let k = 0; k < 9; k++) { const lx = cx - 32 + k * 8; p(lx, y + 21, (Math.floor(o.t * 3) + k) % 2 ? 0xfff0a0 : 0xd8a030); }
}

// ---------- tekopparna ----------
const KOPPAR = [R.rosa, R.turk, R.gul, R.lila];
function kopp(i) {
  return minns('kopp' + i, () => {
    const P = A().Pix(14, 10), c = KOPPAR[i % 4];
    P.ellips(6, 5, 6, 4, c[1]); P.ellips(6, 4, 5, 2, c[2]); P.rect(2, 4, 9, 1, 0x34283f); P.px(1, 4, c[0]); P.px(2, 3, c[0]);
    P.rect(12, 4, 1, 3, c[2]); P.px(11, 3, c[2]); P.rect(2, 7, 9, 1, c[2]);
    for (let k = 1; k < 11; k += 3) P.px(k, 6, R.gradde[0]);
    P.kontur(); return P.canvas();
  });
}
function tekopp(x, y, o) {
  const cx = x + 46;
  bild(statisk('tk:bas', 78, 30, (P) => {
    P.skugga(39, 20, 37, 8, 0.32);
    P.ellips(39, 16, 36, 11, R.lila[3]); P.ellips(39, 15, 36, 11, R.lila[2]); P.ellips(39, 14, 33, 9, R.gradde[2]);
    for (let a = 0; a < 6.28; a += 0.5) P.px(39 + Math.round(Math.cos(a) * 30), 14 + Math.round(Math.sin(a) * 8), R.gradde[0]);
    // tekannan i mitten
    P.ellips(39, 10, 6, 5, R.turk[1]); P.ellips(37, 8, 3, 2, R.turk[0]); P.rect(45, 9, 4, 1, R.turk[2]); P.px(49, 8, R.turk[2]); P.rect(38, 4, 3, 1, R.turk[2]);
  }), cx - 39, y + 18);
  const v = o.vinkel || 0, cups = [];
  for (let k = 0; k < 4; k++) { const a = v + k * Math.PI / 2; cups.push({ k, a, cx: cx + Math.cos(a) * 24, cy: y + 33 + Math.sin(a) * 7 }); }
  cups.sort((a, b) => a.cy - b.cy).forEach((c) => {
    bild(kopp(c.k), Math.round(c.cx) - 7, Math.round(c.cy) - 5, Math.floor(o.t * (o.kor ? 4 : 0) + c.k) % 2 === 1);
    const n = Math.max(0, Math.min(2, (o.aker || 0) - c.k * 2));
    for (let h = 0; h < n; h++) { r(Math.round(c.cx) - 3 + h * 4, Math.round(c.cy) - 6, 3, 3, 0xf4c098); p(Math.round(c.cx) - 3 + h * 4, Math.round(c.cy) - 7, 0x8c5c36); }
  });
}

// ---------- pariserhjulet ----------
const GOND = [R.rod, R.bla, R.gul, R.turk, R.rosa, R.gron, R.ora, R.lila];
function gondol(i, guld) {
  return minns('gond' + i + (guld ? 'g' : ''), () => {
    const P = A().Pix(8, 8), c = guld ? R.gul : GOND[i % 8];
    P.rect(3, 0, 1, 2, R.sten[3]); P.rect(1, 2, 6, 2, c[1]); P.rect(1, 2, 6, 1, c[0]); P.rect(1, 4, 6, 2, 0x34283f); P.rect(1, 6, 6, 1, c[2]);
    P.kontur(); return P.canvas();
  });
}
function hjul(x, y, o) {
  const cx = x + 46, cy = y + 18, rad = 20, guld = !!o.guld, ram = guld ? R.gul : R.gradde;
  bild(statisk('hj:ben', 60, 38, (P) => {
    P.skugga(30, 34, 26, 3, 0.3);
    P.linje(30, 2, 12, 33, R.tra[2]); P.linje(31, 2, 13, 33, R.tra[1]); P.linje(30, 2, 48, 33, R.tra[2]); P.linje(31, 2, 49, 33, R.tra[3]);
    lada(P, 18, 30, 24, 4, R.tra);
  }), cx - 30, cy - 2);
  // ringen och ekrarna
  bild(statisk('hj:ring' + (guld ? 'g' : ''), 46, 46, (P) => {
    for (let a = 0; a < 6.283; a += 0.02) { P.px(23 + Math.round(Math.cos(a) * 20), 23 + Math.round(Math.sin(a) * 20), ram[1]); P.px(23 + Math.round(Math.cos(a) * 18), 23 + Math.round(Math.sin(a) * 18), ram[2]); }
  }, false), cx - 23, cy - 23);
  const v = o.vinkel || 0;
  for (let k = 0; k < 8; k++) {
    const a = v + k * Math.PI / 4;
    for (let s = 3; s < rad; s += 2) p(cx + Math.round(Math.cos(a) * s), cy + Math.round(Math.sin(a) * s), guld ? 0xd8a030 : 0xd8c8ac);
  }
  r(cx - 2, cy - 2, 4, 4, guld ? 0xf6d050 : 0xa46a3a);
  for (let k = 0; k < 8; k++) {
    const a = v + k * Math.PI / 4, gx = cx + Math.round(Math.cos(a) * rad), gy = cy + Math.round(Math.sin(a) * rad);
    bild(gondol(k, guld), gx - 4, gy - 1);
    if (k < (o.aker || 0)) { r(gx - 1, gy + 1, 2, 2, 0xf4c098); }
  }
  // lampor på ringen
  for (let k = 0; k < 16; k++) { const a = v + k * Math.PI / 8; if ((Math.floor(o.t * 4) + k) % 3 === 0) p(cx + Math.round(Math.cos(a) * 19), cy + Math.round(Math.sin(a) * 19), 0xfff0a0); }
}

// ---------- bergbanan (och drakbanan): ett spår med backar och ett tåg som åker runt ----------
function banPunkt(s, w, h, drake) {
  const a = s * Math.PI * 2, rx = w / 2 - 6, ry = drake ? 12 : 9;
  const x = w / 2 + Math.cos(a) * rx, mark = h - 14 + Math.sin(a) * ry;
  const hojd = (drake ? 22 : 16) * Math.max(0, Math.sin(a * 2 + 0.6)) ** 2 + (drake ? 14 : 8) * Math.max(0, Math.sin(a * 3 - 1)) + 3;
  return { x, y: mark - hojd, mark };
}
function banSpar(w, h, drake) {
  return statisk('bana:' + w + (drake ? 'd' : ''), w, h, (P) => {
    const rails = drake ? R.rod : R.bla, stod = drake ? R.mork : R.sten;
    P.skugga(w / 2, h - 12, w / 2 - 4, 10, 0.25);
    const N = 220, pts = [];
    for (let i = 0; i < N; i++) pts.push(banPunkt(i / N, w, h, drake));
    // stöttorna: från marken upp till spåret
    pts.forEach((q, i) => { if (i % 9 === 0) { P.rect(Math.round(q.x), Math.round(q.y) + 2, 1, Math.max(0, Math.round(q.mark - q.y) - 1), stod[2]); P.px(Math.round(q.x), Math.round(q.mark), stod[3]); } });
    // spåret: två räls och sliprar
    pts.forEach((q, i) => {
      const x = Math.round(q.x), y = Math.round(q.y);
      P.px(x, y, rails[1]); P.px(x, y + 1, rails[2]); P.px(x, y - 1, rails[0]);
      if (i % 4 === 0) P.px(x, y + 2, R.tra[3]);
    });
    // stationen vid grinden
    lada(P, 4, h - 16, 18, 12, drake ? R.mork : R.tra); P.rect(4, h - 19, 18, 3, drake ? R.lila[2] : R.rod[2]); P.rect(4, h - 19, 18, 1, drake ? R.lila[1] : R.rod[1]);
  });
}
function vagn(i, drake, rikt) {
  return minns('vagn' + i + (drake ? 'd' : '') + rikt, () => {
    const P = A().Pix(9, 7), c = drake ? (i === 0 ? R.gron : R.gron) : [R.rod, R.gul, R.turk][i % 3];
    P.rect(1, 2, 7, 3, c[1]); P.rect(1, 2, 7, 1, c[0]); P.rect(1, 4, 7, 1, c[2]); P.px(2, 5, 0x34283f); P.px(6, 5, 0x34283f);
    if (drake && i === 0) { P.rect(6, 0, 3, 3, R.gron[1]); P.px(8, 0, R.gul[1]); P.px(7, 1, 0x2a1a26); P.px(8, 2, R.rod[1]); }
    P.kontur(); return P.canvas();
  });
}
function bergbana(x, y, o, drake = false) {
  const w = drake ? 210 : 92, h = drake ? 68 : 52, oy = drake ? 0 : -2;
  bild(banSpar(w, h, drake), x, y + oy);
  const s0 = (o.vinkel || 0) / (Math.PI * 2);
  const n = drake ? 4 : 3;
  for (let k = n - 1; k >= 0; k--) {
    const s = ((s0 - k * (drake ? 0.022 : 0.04)) % 1 + 1) % 1, q = banPunkt(s, w, h, drake), q2 = banPunkt(s + 0.003, w, h, drake);
    const rikt = q2.x >= q.x ? 0 : 1;
    bild(vagn(k, drake, 0), Math.round(x + q.x) - 4, Math.round(y + oy + q.y) - 5, rikt === 1);
    if (k * 3 < (o.aker || 0)) for (let hh = 0; hh < 2; hh++) r(Math.round(x + q.x) - 3 + hh * 3, Math.round(y + oy + q.y) - 7, 2, 2, 0xf4c098);
  }
  if (drake) {
    // drakhuvudet vid stationen och en eldpust när tåget går
    bild(statisk('drakhuvud', 26, 24, (P) => {
      P.skugga(13, 21, 11, 2, 0.3);
      P.ellips(12, 12, 9, 8, R.gron[1]); P.ellips(10, 9, 5, 4, R.gron[0]); P.rect(16, 13, 9, 5, R.gron[1]); P.rect(16, 17, 9, 1, R.gron[3]);
      P.px(8, 2, R.gul[1]); P.px(9, 3, R.gul[1]); P.px(14, 2, R.gul[1]); P.px(15, 3, R.gul[1]);
      P.rect(11, 9, 2, 2, 0xfff8ec); P.px(12, 10, 0x2a1a26); P.px(23, 14, 0x2a1a26);
      for (let i = 2; i < 20; i += 4) P.px(i, 14 + (i % 3), R.gron[2]);
    }), x + 184, y + 38);
    if (o.kor && Math.floor(o.t * 5) % 4 === 0) for (let i = 0; i < 6; i++) p(x + 208 + i, y + 52 - (i % 2), i < 3 ? 0xf6d050 : 0xe8604c);
  }
}

// ---------- radiobilarna ----------
function radiobil(x, y, o) {
  bild(statisk('rb:arena', 88, 46, (P) => {
    P.skugga(44, 42, 42, 4, 0.3);
    P.rect(2, 8, 84, 34, R.mork[2]); for (let yy = 10; yy < 42; yy += 6) P.rect(2, yy, 84, 1, R.mork[1]);
    for (let xx = 2; xx < 86; xx += 4) { P.rect(xx, 6, 2, 3, (xx / 4) % 2 ? R.gul[1] : R.rod[1]); P.rect(xx, 40, 2, 3, (xx / 4) % 2 ? R.rod[1] : R.gul[1]); }
    P.rect(0, 8, 2, 34, R.gul[2]); P.rect(86, 8, 2, 34, R.gul[2]);
    // nätet i taket: stolpar i hörnen
    P.rect(2, 0, 1, 8, R.sten[2]); P.rect(85, 0, 1, 8, R.sten[2]); P.rect(2, 0, 84, 1, R.sten[1]);
  }), x + 2, y + 4);
  const t = o.t * (o.kor ? 1 : 0.15);
  for (let k = 0; k < 5; k++) {
    const bx = x + 46 + Math.sin(t * (0.9 + k * 0.23) + k * 2) * 32, by = y + 30 + Math.cos(t * (1.1 + k * 0.17) + k) * 10;
    const c = [R.rod, R.bla, R.gul, R.gron, R.rosa][k];
    const bc = minns('rbil' + k, () => { const P = A().Pix(10, 8); P.rect(1, 2, 8, 5, c[1]); P.rect(1, 2, 8, 1, c[0]); P.rect(1, 6, 8, 1, c[2]); P.rect(4, 0, 1, 3, R.sten[2]); P.rect(0, 5, 10, 1, 0x34283f); P.kontur(); return P.canvas(); });
    bild(bc, Math.round(bx) - 5, Math.round(by) - 4);
    if (k < (o.aker || 0)) r(Math.round(bx) - 1, Math.round(by) - 4, 3, 3, 0xf4c098);
    if (o.kor && Math.floor(o.t * 8 + k) % 7 === 0) p(Math.round(bx), Math.round(by) - 9, 0xfff0a0);
  }
}

// ---------- stockrännan ----------
function stock(x, y, o) {
  bild(statisk('st:ranna', 90, 52, (P) => {
    P.skugga(45, 46, 42, 5, 0.3);
    // rännan: en ovala ränna med en ramp på vänster sida
    for (let a = 0; a < 6.283; a += 0.01) {
      const rx = 38, ry = 12, cx = 45, cy = 34;
      const xx = Math.round(cx + Math.cos(a) * rx), yy = Math.round(cy + Math.sin(a) * ry);
      const lyft = a > 2.4 && a < 3.9 ? Math.round(Math.sin((a - 2.4) / 1.5 * Math.PI) * 16) : 0;
      P.rect(xx - 1, yy - lyft, 4, 3, R.vatten[1]); P.px(xx, yy - lyft, R.vatten[0]); P.px(xx - 2, yy - lyft + 1, R.tra[2]); P.px(xx + 3, yy - lyft + 1, R.tra[3]);
      if (lyft && Math.round(a * 100) % 30 === 0) P.rect(xx, yy - lyft + 3, 1, lyft, R.tra[3]);
    }
    // ett berg med granar i mitten
    P.ellips(45, 30, 20, 8, R.gron[2]); P.ellips(43, 28, 16, 6, R.gron[1]);
    for (const [gx, gy] of [[34, 22], [46, 19], [56, 24]]) { P.rect(gx - 3, gy + 2, 7, 3, R.gron[3]); P.rect(gx - 2, gy, 5, 2, R.gron[2]); P.px(gx, gy - 1, R.gron[1]); P.px(gx, gy + 5, R.tra[3]); }
  }), x + 1, y - 2);
  const a = (o.vinkel || 0) % (Math.PI * 2), rx = 38, ry = 12, cx = x + 46, cy = y + 32;
  const lyft = a > 2.4 && a < 3.9 ? Math.round(Math.sin((a - 2.4) / 1.5 * Math.PI) * 16) : 0;
  const bx = Math.round(cx + Math.cos(a) * rx), by = Math.round(cy + Math.sin(a) * ry - lyft);
  bild(minns('stockbat', () => { const P = A().Pix(12, 7); P.rect(1, 2, 10, 4, R.tra[1]); P.rect(1, 2, 10, 1, R.tra[0]); P.rect(2, 3, 8, 2, R.tra[3]); P.px(0, 3, R.tra[2]); P.px(11, 3, R.tra[2]); P.kontur(); return P.canvas(); }), bx - 6, by - 4);
  if (o.aker) for (let h = 0; h < Math.min(3, o.aker); h++) r(bx - 4 + h * 3, by - 5, 2, 2, 0xf4c098);
  // plasket nedanför rampen
  if (o.kor && a > 3.9 && a < 4.4) for (let i = 0; i < 8; i++) p(bx - 6 + ((i * 5) % 14), by - 3 - ((i * 3) % 6), i % 2 ? 0xfff8ec : 0xa8e4f0);
}

// ---------- spökhuset ----------
function spokhus(x, y, o) {
  bild(statisk('sp:hus', 70, 52, (P) => {
    P.skugga(35, 48, 32, 4, 0.32);
    lada(P, 10, 20, 50, 28, R.lila);
    for (let yy = 22; yy < 46; yy += 4) P.rect(11, yy, 48, 1, R.lila[2]);
    // spetsiga tak och ett torn
    for (let i = 0; i < 14; i++) P.rect(8 + i * 2, 20 - i, 54 - i * 4 > 0 ? 54 - i * 4 : 1, 1, i < 2 ? R.mork[0] : R.mork[1]);
    lada(P, 46, 4, 10, 18, R.lila); for (let i = 0; i < 6; i++) P.rect(45 + i, 4 - i, 12 - i * 2, 1, R.mork[1]);
    // dörren och fönstren som lyser
    P.rect(28, 34, 14, 14, 0x221a2c); P.ellips(35, 34, 7, 3, 0x221a2c);
    for (const [fx, fy] of [[15, 26], [49, 10], [52, 28]]) { P.rect(fx, fy, 5, 5, R.gul[1]); P.px(fx + 2, fy, R.tra[3]); P.rect(fx, fy + 2, 5, 1, R.tra[3]); P.px(fx, fy, R.gul[0]); }
    // ett dött träd
    P.rect(3, 26, 2, 22, R.mork[2]); P.linje(4, 30, 0, 24, R.mork[2]); P.linje(4, 34, 8, 28, R.mork[2]);
  }), x + 11, y);
  // spöket som svävar runt huset
  const a = o.t * (o.kor ? 1.6 : 0.6), sx = Math.round(x + 46 + Math.cos(a) * 30), sy = Math.round(y + 12 + Math.sin(a * 2) * 4);
  bild(minns('spoke', () => { const P = A().Pix(10, 11); P.ellips(5, 4, 4, 4, 0xfff8ec); P.rect(1, 4, 9, 4, 0xfff8ec); P.px(1, 8, 0xfff8ec); P.px(4, 8, 0xfff8ec); P.px(7, 8, 0xfff8ec); P.px(3, 3, 0x2a1a26); P.px(6, 3, 0x2a1a26); P.rect(4, 5, 2, 2, 0x52307c); P.kontur(); return P.canvas(); }), sx - 5, sy - 5);
  if (o.kor) { const f = Math.floor(o.t * 4) % 2; p(x + 45 + f, y + 40, 0xf6d050); }
}

// ---------- rymdraketen ----------
function raket(x, y, o) {
  const cx = x + 46;
  bild(statisk('rk:bas', 60, 22, (P) => { P.skugga(30, 15, 28, 5, 0.3); P.ellips(30, 12, 26, 7, R.metall[2]); P.ellips(30, 11, 24, 6, R.metall[1]); }), cx - 30, y + 30);
  const v = o.vinkel || 0, hojd = o.kor ? 6 + Math.round(Math.sin(o.t * 2) * 3) : 0, lista = [];
  for (let k = 0; k < 6; k++) { const a = v + k * Math.PI / 3; lista.push({ k, a, rx: cx + Math.cos(a) * 26, ry: y + 32 + Math.sin(a) * 6 - hojd }); }
  const ritaR = (q) => {
    p(Math.round((q.rx + cx) / 2), Math.round((q.ry + y + 14) / 2), 0x8894a0);
    const rb = minns('raket' + (q.k % 3), () => { const P = A().Pix(11, 7), c = [R.rod, R.bla, R.gul][q.k % 3]; P.rect(1, 2, 7, 3, R.metall[1]); P.rect(1, 2, 7, 1, R.metall[0]); P.rect(8, 2, 2, 3, c[1]); P.px(10, 3, c[2]); P.px(0, 1, c[2]); P.px(0, 5, c[2]); P.px(4, 3, R.bla[1]); P.kontur(); return P.canvas(); });
    bild(rb, Math.round(q.rx) - 5, Math.round(q.ry) - 4, Math.sin(q.a) > 0);
    if (o.kor && Math.floor(o.t * 8 + q.k) % 2) p(Math.round(q.rx) + (Math.sin(q.a) > 0 ? 6 : -6), Math.round(q.ry), 0xf6d050);
    if (q.k < (o.aker || 0)) r(Math.round(q.rx) - 1, Math.round(q.ry) - 5, 2, 2, 0xf4c098);
  };
  lista.filter((q) => Math.sin(q.a) <= 0).forEach(ritaR);
  bild(statisk('rk:torn', 12, 36, (P) => { lada(P, 3, 6, 6, 30, R.metall); P.ellips(6, 4, 4, 4, R.rod[1]); P.px(5, 2, R.rod[0]); for (let yy = 10; yy < 34; yy += 5) P.px(6, yy, R.bla[1]); }), cx - 6, y + 2);
  lista.filter((q) => Math.sin(q.a) > 0).forEach(ritaR);
  for (let k = 0; k < 4; k++) if ((Math.floor(o.t * 2) + k) % 4 === 0) p(x + 6 + k * 24, y + 4 + (k % 2) * 3, 0xfff8ec);
}

// ---------- kristallgungorna ----------
function kristall(x, y, o) {
  const cx = x + 46;
  bild(statisk('kr:bas', 62, 16, (P) => { P.skugga(31, 10, 29, 4, 0.3); P.ellips(31, 8, 26, 6, R.turk[3]); P.ellips(31, 7, 24, 5, R.turk[1]); }), cx - 31, y + 36);
  const v = o.vinkel || 0, ut = o.kor ? 1 : 0.35, rad = 12 + 16 * ut, lista = [];
  for (let k = 0; k < 8; k++) { const a = v + k * Math.PI / 4; lista.push({ k, a, sx: cx + Math.cos(a) * rad, sy: y + 30 + Math.sin(a) * rad * 0.28 - ut * 4 }); }
  const ritaG = (q) => {
    const tx = cx + Math.cos(q.a) * 10, ty = y + 10 + Math.sin(q.a) * 3;
    for (let i = 1; i < 6; i++) p(Math.round(tx + (q.sx - tx) * i / 6), Math.round(ty + (q.sy - ty) * i / 6), 0xb0a898);
    const gc = minns('gunga' + (q.k % 2), () => { const P = A().Pix(6, 5), c = q.k % 2 ? R.lila : R.turk; P.rect(1, 1, 4, 3, c[1]); P.rect(1, 1, 4, 1, c[0]); P.kontur(); return P.canvas(); });
    bild(gc, Math.round(q.sx) - 3, Math.round(q.sy) - 2);
    if (q.k < (o.aker || 0)) r(Math.round(q.sx) - 1, Math.round(q.sy) - 3, 2, 2, 0xf4c098);
  };
  lista.filter((q) => Math.sin(q.a) <= 0).forEach(ritaG);
  bild(statisk('kr:stang', 30, 40, (P) => {
    P.rect(13, 8, 4, 32, R.metall[1]); P.rect(13, 8, 1, 32, R.metall[0]);
    P.ellips(15, 8, 13, 4, R.turk[2]); P.ellips(15, 7, 12, 3, R.turk[1]);
    // kristallen på toppen
    P.rect(13, 0, 4, 6, R.turk[0]); P.px(12, 2, R.turk[1]); P.px(17, 2, R.turk[1]); P.px(14, 1, 0xfff8ec);
  }), cx - 15, y - 2);
  lista.filter((q) => Math.sin(q.a) > 0).forEach(ritaG);
  if (Math.floor(o.t * 3) % 2) p(cx - 1, y, 0xfff8ec);
}

// ---------- byggplatsen och den tomma tomten ----------
export function byggplats(x, y, del, t, w = 92) {
  // byggställning av plankor som växer med bygget, och en hammare som slår
  const h = 14 + Math.round(30 * del), cx = x + w / 2;
  r(cx - 30, y + 46 - h, 2, h, 0xa46a3a); r(cx + 28, y + 46 - h, 2, h, 0xa46a3a); r(cx - 2, y + 46 - h, 2, h, 0xa46a3a);
  for (let yy = y + 46 - h; yy < y + 46; yy += 8) r(cx - 30, yy, 60, 2, 0xc98e52);
  const f = Math.floor(t * 4) % 2;
  r(cx + 6, y + 40 - f * 2, 6, 2, 0x8a8278); r(cx + 8, y + 42 - f * 2, 1, 4, 0x7c4a2a);
  if (f) p(cx + 4, y + 39, 0xfff0a0);
}

// ---------- en attraktion ----------
export function ritaAtt(att, x, y, o) {
  switch (att) {
    case 'karusell': return karusell(x, y, o);
    case 'tekopp': return tekopp(x, y, o);
    case 'hjul': return hjul(x, y, o);
    case 'bergbana': return bergbana(x, y, o);
    case 'drake': return bergbana(x, y, o, true);
    case 'radiobil': return radiobil(x, y, o);
    case 'stock': return stock(x, y, o);
    case 'spokhus': return spokhus(x, y, o);
    case 'raket': return raket(x, y, o);
    case 'kristall': return kristall(x, y, o);
    default: return standRita(att, x, y, o);
  }
}
// hur fort en attraktion snurrar (radianer per sekund) när den går
export const SNURR = { karusell: 1.6, tekopp: 2.2, hjul: 0.45, bergbana: 0.75, drake: 0.6, radiobil: 1, stock: 0.6, spokhus: 1, raket: 1.8, kristall: 2 };

// en liten bild av attraktionen till byggmenyn (40 × 30): ritas en gång ur den stora
export function miniatyr(att) {
  return minns('mini:' + att, () => {
    const c = document.createElement('canvas'); c.width = 92; c.height = 56;
    const k = c.getContext('2d'); k.imageSmoothingEnabled = false;
    // rita på en egen duk genom att låna ritfunktionerna: byt kontextens metoder tillfälligt
    const namn = ['drawImage', 'save', 'restore', 'translate', 'scale'], orig = {};
    for (const n of namn) { orig[n] = g[n]; g[n] = (...a) => k[n](...a); }
    const origFill = g.fillRect, stil = g.fillStyle;
    g.fillRect = (...a) => { k.fillStyle = g.fillStyle; k.fillRect(...a); };
    try { ritaAtt(att, 0, 6, { t: 0.4, vinkel: 0.5, aker: 0, kor: false }); } finally { for (const n of namn) g[n] = orig[n]; g.fillRect = origFill; g.fillStyle = stil; }
    void skriv;
    return c;
  });
}
