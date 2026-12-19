// Roller Coaster Builder: Idle – figurerna i Drömgården-stilen: besökarna (8 × 12 bildpunkter), personalen (sopare,
// mekaniker, maskot) och parkkatten Pip med blå keps. Ritas i kod med window.ARK.Pix och sel-out-kontur (P.kontur()).
// Ljuset kommer uppifrån vänster. Riktning: 0 framifrån, 1 bakifrån, 2 från sidan (höger; vänster = spegelvänd).
// Bild: 0 står, 1 och 2 går. Varje bild har en kant på en bildpunkt för konturen: duken är 10 × 14.
const ark = () => window.ARK;
const r3 = (a, b, c) => [a, b, c];
const HUD = [r3(0xffe0c0, 0xf4c098, 0xd8986e), r3(0xffe8d8, 0xf6d2c0, 0xdaa898), r3(0xf0b880, 0xd8945c, 0xb0703c), r3(0xc88a5c, 0xa86a40, 0x804c2c), r3(0x8c5a3c, 0x6c4028, 0x4c2c1c)];
const GRON = r3(0xd8eaa0, 0xb6d47a, 0x8aae5a);
const HAR = [r3(0xffba60, 0xea8430, 0xb6561e), r3(0xfff0a8, 0xf4ca62, 0xca963a), r3(0xba865a, 0x8c5c36, 0x603c22), r3(0x6c667a, 0x48425c, 0x2e2a42),
  r3(0xffa090, 0xea5e5e, 0xb2323e), r3(0x7c5242, 0x54362a, 0x36221e)];
const TROJA = [r3(0xffb4a2, 0xee6c5a, 0xc2423e), r3(0xaae6ba, 0x64c286, 0x3c9664), r3(0xffeca2, 0xf8ce5e, 0xdaa03a), r3(0xbadaff, 0x7aaaee, 0x4c7aca),
  r3(0xe2baf2, 0xba86da, 0x8c5ab2), r3(0xffd2a2, 0xf8a24c, 0xd2762a), r3(0xa8e4f0, 0x6cc4e4, 0x3e9ad0), r3(0xfff8ec, 0xf0e4cc, 0xd8c8ac)];
const BYXOR = [r3(0x90bef4, 0x5c92de, 0x3e6eba), r3(0xaab6ca, 0x76849e, 0x505c76), r3(0xdab28a, 0xb6885a, 0x8c623c), r3(0x7c6c7a, 0x504454, 0x362c3c), r3(0x90daa2, 0x54ae72, 0x368054)];
const SKO = r3(0x8a5634, 0x6c4028, 0x4a2a1a);
const OGA = 0x2a1a26, KIND = 0xf2a090;
const sparat = new Map();
const minns = (k, f) => { if (!sparat.has(k)) sparat.set(k, f()); return sparat.get(k); };

// ett fast utseende ur ett frö
export function utseende(fro) {
  let x = Math.imul(fro | 0, 2654435761) >>> 0;
  const s = (n) => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) % n; };
  return { hud: s(HUD.length), har: s(HAR.length), harTyp: s(4), troja: s(TROJA.length), byxor: s(BYXOR.length), barn: s(4) === 0, keps: s(6) === 0 };
}

// en människa 8 × 12 (barn 8 × 10). o.klader = [tröja, byxor] som ramper (personalen), o.gron = efter Tekopparna
function manniska(L, dir, bild, o = {}) {
  const P = ark().Pix(10, 14), ox = 1;
  const hy = o.gron ? GRON : HUD[L.hud], har = HAR[L.har], tr = o.troja || TROJA[L.troja], by = o.byxor || BYXOR[L.byxor];
  const kort = L.barn ? 2 : 0, top = 1 + kort;
  const steg = [0, 1, -1][bild] || 0, gung = bild ? 1 : 0;
  const fram = dir === 0, bak = dir === 1, sida = dir === 2;
  const y0 = top - gung * 0 + (bild ? 0 : 0);
  // benen och skorna
  const by0 = y0 + 8;
  if (sida) {
    P.rect(ox + 2 - steg, by0, 2, 2, by[2]); P.rect(ox + 2 - steg, by0 + 2, 3, 1, SKO[2]);
    P.rect(ox + 4 + steg, by0, 2, 2, by[1]); P.rect(ox + 4 + steg, by0 + 2, 3, 1, SKO[1]);
  } else {
    const v = steg > 0 ? -1 : 0, h = steg < 0 ? -1 : 0;
    P.rect(ox + 2, by0 + v, 2, 2 - v, by[1]); P.rect(ox + 2, by0 + 2, 2, 1, SKO[1]);
    P.rect(ox + 4, by0 + h, 2, 2 - h, by[2]); P.rect(ox + 4, by0 + 2, 2, 1, SKO[2]);
  }
  // kroppen
  const ky = y0 + 5;
  P.rect(ox + 1, ky, 6, 3, tr[1]); P.rect(ox + 1, ky, 5, 1, tr[0]); P.rect(ox + 6, ky + 1, 1, 2, tr[2]);
  if (!sida) { P.px(ox + 0, ky + 1, tr[1]); P.px(ox + 7, ky + 1, tr[2]); P.px(ox + 0, ky + 2, hy[1]); P.px(ox + 7, ky + 2, hy[2]); }
  else { P.px(ox + 4 + steg, ky + 1, tr[2]); P.px(ox + 4 + steg, ky + 2, hy[1]); }
  if (o.vast) { P.rect(ox + 2, ky, 4, 3, o.vast); if (fram) P.px(ox + 3, ky + 1, 0xfff8ec); }
  // huvudet 6 × 5, rundat
  const hx = ox + 1;
  P.rect(hx + 1, y0, 4, 5, hy[1]); P.rect(hx, y0 + 1, 6, 3, hy[1]);
  P.px(hx + 1, y0 + 1, hy[0]); P.rect(hx + 5, y0 + 2, 1, 2, hy[2]);
  // håret
  if (bak) { P.rect(hx, y0, 6, 4, har[1]); P.rect(hx + 1, y0, 3, 1, har[0]); if (L.harTyp >= 2) P.rect(hx + 1, y0 + 4, 4, 1, har[2]); }
  else if (sida) { P.rect(hx + 1, y0, 4, 1, har[0]); P.rect(hx, y0 + 1, 3, 2, har[1]); if (L.harTyp === 3) P.rect(hx, y0 + 3, 1, 3, har[2]); }
  else {
    P.rect(hx + 1, y0, 4, 1, har[0]); P.rect(hx, y0 + 1, 6, 1, har[1]); P.px(hx, y0 + 2, har[1]); P.px(hx + 5, y0 + 2, har[2]);
    if (L.harTyp === 2) { P.px(hx - 1, y0 + 2, har[1]); P.px(hx + 6, y0 + 2, har[2]); P.px(hx - 1, y0 + 3, har[2]); P.px(hx + 6, y0 + 3, har[2]); }
    if (L.harTyp === 3) { P.rect(hx - 1, y0 + 1, 1, 4, har[1]); P.rect(hx + 6, y0 + 1, 1, 4, har[2]); }
  }
  if (o.keps || L.keps) { const k = o.keps || TROJA[0]; P.rect(hx, y0 - 1, 6, 2, k[1]); P.rect(hx + 1, y0 - 1, 3, 1, k[0]); if (fram) P.rect(hx, y0 + 1, 6, 1, k[2]); else if (sida) P.rect(hx + 4, y0 + 1, 3, 1, k[2]); }
  // ansiktet: två prickögon och en kind
  if (fram) { P.px(hx + 1, y0 + 2, OGA); P.px(hx + 4, y0 + 2, OGA); P.px(hx + 1, y0 + 3, o.gron ? 0x8aae5a : KIND); P.px(hx + 4, y0 + 3, o.gron ? 0x8aae5a : KIND); }
  else if (sida) { P.px(hx + 4, y0 + 2, OGA); P.px(hx + 3, y0 + 3, o.gron ? 0x8aae5a : KIND); }
  // verktyg i handen
  if (o.verktyg === 'kvast') { P.rect(ox + 7, ky - 3, 1, 7, 0xa46a3a); P.rect(ox + 6, ky + 4, 3, 2, 0xf6d050); P.px(ox + 6, ky + 5, 0xd8a030); }
  if (o.verktyg === 'nyckel') { P.rect(ox + 7, ky + 1, 1, 3, 0xb0a898); P.rect(ox + 7, ky, 2, 1, 0xd8d0c0); }
  P.kontur();
  return P.canvas();
}
export function besokare(look, dir = 0, bild = 0, gron = false) {
  return minns(`b${look}|${dir}|${bild}|${gron ? 1 : 0}`, () => manniska(utseende(look), dir, bild, { gron }));
}
// personalen: soparen i orange väst med kvast, mekanikern i blå overall med skiftnyckel
const VAST = r3(0xffbc8c, 0xf08a50, 0xd9643a), OVERALL = r3(0xb8d8ff, 0x5a90dc, 0x3d6cb8), GULD = r3(0xfff0a0, 0xf6d050, 0xd8a030);
export function personal(typ, nr = 0, dir = 0, bild = 0, guld = false) {
  return minns(`p${typ}|${nr}|${dir}|${bild}|${guld ? 1 : 0}`, () => {
    const L = utseende(nr * 7919 + (typ === 'sopare' ? 3 : 11)); L.barn = false; L.keps = false;
    if (typ === 'sopare') return manniska(L, dir, bild, { troja: guld ? GULD : VAST, byxor: BYXOR[1], verktyg: 'kvast', keps: guld ? GULD : VAST });
    return manniska(L, dir, bild, { troja: guld ? GULD : OVERALL, byxor: guld ? GULD : OVERALL, verktyg: 'nyckel', keps: OVERALL });
  });
}

// ---------- parkkatten Pip: rödbrun katt med blå keps, 16 × 16 ----------
const PIP = { pals: r3(0xf6b878, 0xe0904a, 0xb0642e), mage: 0xfff1d6, keps: r3(0x8cc8ff, 0x3fa7d0, 0x2a70b0) };
export function pip(bild = 0, vinkar = false) {
  return minns(`pip${bild}|${vinkar ? 1 : 0}`, () => {
    const P = ark().Pix(18, 18), p = PIP.pals, ox = 1, oy = 1 + (bild === 1 ? 1 : 0);
    // svansen som viftar
    const sv = bild === 1 ? 1 : 0;
    P.rect(ox + 12, oy + 9 - sv, 2, 3, p[2]); P.rect(ox + 13, oy + 6 - sv, 2, 4, p[1]); P.px(ox + 14, oy + 5 - sv, p[0]);
    // kroppen som sitter
    P.ellips(ox + 7, oy + 12, 5, 3, p[1]); P.rect(ox + 5, oy + 10, 5, 4, PIP.mage);
    P.rect(ox + 3, oy + 14, 3, 1, p[2]); P.rect(ox + 9, oy + 14, 3, 1, p[2]);
    // tassen som vinkar
    if (vinkar) { P.rect(ox + 1, oy + 5 + (bild === 1 ? -1 : 0), 2, 4, p[1]); P.px(ox + 1, oy + 5 + (bild === 1 ? -1 : 0), p[0]); }
    else P.rect(ox + 3, oy + 11, 2, 3, p[1]);
    // huvudet
    P.ellips(ox + 7, oy + 6, 5, 4, p[1]); P.rect(ox + 3, oy + 4, 3, 1, p[0]);
    // öronen
    P.px(ox + 3, oy + 1, p[1]); P.rect(ox + 3, oy + 2, 2, 1, p[1]); P.px(ox + 11, oy + 1, p[2]); P.rect(ox + 10, oy + 2, 2, 1, p[2]);
    // kepsen, blå med skärm åt vänster
    P.rect(ox + 4, oy + 1, 7, 2, PIP.keps[1]); P.rect(ox + 5, oy + 1, 3, 1, PIP.keps[0]); P.rect(ox + 1, oy + 3, 6, 1, PIP.keps[2]); P.px(ox + 7, oy + 0, PIP.keps[0]);
    // ansiktet: ögon med glimt, nos, morrhår
    P.rect(ox + 5, oy + 5, 1, 2, OGA); P.rect(ox + 9, oy + 5, 1, 2, OGA); P.px(ox + 5, oy + 5, 0xfff8ec);
    P.px(ox + 7, oy + 7, 0xe8604c); P.px(ox + 4, oy + 8, KIND); P.px(ox + 10, oy + 8, KIND);
    P.rect(ox + 6, oy + 8, 3, 1, PIP.mage);
    P.kontur();
    return P.canvas();
  });
}
// maskoten: en stor gul björn i dräkt (10 × 14)
export function maskot(bild = 0) {
  return minns(`m${bild}`, () => {
    const P = ark().Pix(14, 18), g = GULD, ox = 2, oy = 2 + (bild === 1 ? -1 : 0);
    P.rect(ox + 2, oy + 12, 3, 3, g[2]); P.rect(ox + 6, oy + 12, 3, 3, g[2]);
    P.ellips(ox + 5, oy + 9, 4, 4, g[1]); P.rect(ox + 3, oy + 8, 5, 4, 0xfff1d6);
    P.rect(ox - 1, oy + 6 + (bild === 1 ? -2 : 0), 2, 4, g[1]); P.rect(ox + 10, oy + 7, 2, 4, g[2]);
    P.ellips(ox + 5, oy + 3, 4, 3, g[1]); P.px(ox + 2, oy, g[1]); P.px(ox + 8, oy, g[2]);
    P.px(ox + 3, oy + 3, OGA); P.px(ox + 7, oy + 3, OGA); P.px(ox + 5, oy + 4, 0x7c4a2a); P.px(ox + 3, oy + 2, g[0]);
    P.rect(ox + 3, oy + 6, 5, 1, 0xe8604c);
    P.kontur();
    return P.canvas();
  });
}
