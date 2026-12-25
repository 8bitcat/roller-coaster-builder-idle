// Roller Coaster Builder: Idle – figurerna, omritade 2026-12-22 (Opus 5.6) i Drömgården-stilen: stora huvuden, ögon med
// glimt, rosa kinder och tydliga siluetter. Besökare 10 × 17 bildpunkter (barn 13), personalen, björnmaskoten och Pip.
// Riktning: 0 framifrån, 1 bakifrån, 2 från sidan (höger; vänster = spegelvänd). Bild: 0 står, 1 och 2 går.
// Duken är 16 × 22 och fötterna står på rad 20 mitt i (FOT).
import { yta, minns, R, HUD, HAR, OGA } from './rit.js';

export const FOT = { x: 8, y: 20 };
const GRON = [0xd8eaa0, 0xb6d47a, 0x8aae5a];
const TROJA = [R.rod, R.mynta, R.gul, R.bla, R.lila, R.ora, R.turk, R.gradde, R.rosa];
const BYXOR = [[0x7aa8e8, 0x4a78c0, 0x34589a], [0x9aa6ba, 0x68768e, 0x485468], [0xd0a880, 0xa87c50, 0x7c5836], [0x74647a, 0x4c4054, 0x342a3c], [0xe8d8b8, 0xc8b088, 0x98805c]];
const SKO = [[0xfff8ec, 0xd8c8ac], [0x8a5634, 0x5c3622], [0xe8604c, 0xa03034]];
const KIND = 0xf2a090;

// ett fast utseende ur ett frö
export function utseende(fro) {
  let x = Math.imul((fro | 0) + 7, 2654435761) >>> 0;
  const s = (n) => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) % n; };
  return { hud: s(HUD.length), har: s(HAR.length), harTyp: s(6), troja: s(TROJA.length), byxor: s(BYXOR.length), barn: s(4) === 0, hatt: s(5), sko: s(3), kjol: s(4) === 0, monster: s(4), vaska: s(5) === 0 };
}

function manniska(L, dir, bildnr, o = {}) {
  const q = yta(16, 22, 3, 3), hy = o.gron ? GRON : HUD[L.hud], ha = HAR[L.har], tr = o.troja || TROJA[L.troja], by = o.byxor || BYXOR[L.byxor], sk = SKO[o.sko ?? L.sko];
  const barn = L.barn ? 3 : 0, st = [0, 1, -1][bildnr] || 0, gung = bildnr ? 1 : 0, y0 = barn + 1 - gung, fram = dir === 0, bak = dir === 1, sida = dir === 2;
  const ky = y0 + 8, kh = L.barn ? 4 : 5, fy = 16, by0 = ky + kh;
  // benen
  const ben = (x, lyft, mork) => { const h = fy - by0 - lyft; q.rect(x, by0, 2, h, by[mork ? 2 : 1]); if (L.kjol && !o.troja) q.rect(x, by0, 2, h, hy[mork ? 2 : 1]); q.rect(x, fy - lyft, sida ? 3 : 2, 1, sk[mork ? 1 : 0]); };
  if (sida) { ben(4 - st * 2, st ? 0 : 0, true); ben(4 + st * 2, st > 0 ? 0 : st < 0 ? 1 : 0, false); } else { ben(2, st > 0 ? 1 : 0, false); ben(6, st < 0 ? 1 : 0, true); }
  // ryggsäcken syns från sidan och bakifrån
  if (L.vaska && !o.troja && sida) { q.rect(0, ky, 2, 4, R.rod[1]); q.px(0, ky, R.rod[0]); q.rect(0, ky + 3, 2, 1, R.rod[2]); }
  // kroppen
  q.rect(2, ky, 6, kh, tr[1]); q.rect(2, ky, 4, 1, tr[0]); q.rect(2, ky, 1, kh, tr[0]); q.rect(7, ky + 1, 1, kh - 1, tr[2]);
  if (L.kjol && !o.troja) { q.rect(1, ky + kh - 2, 8, 2, tr[1]); q.rect(1, ky + kh - 1, 8, 1, tr[2]); }
  if (!o.troja) { if (L.monster === 1) { q.rect(2, ky + 1, 6, 1, R.gradde[0]); q.rect(2, ky + 3, 6, 1, R.gradde[0]); } else if (L.monster === 2 && fram) { q.rect(4, ky + 1, 2, 2, R.gul[0]); } else if (L.monster === 3) { q.rect(2, ky + kh - 2, 6, 1, tr[2]); } }
  if (L.vaska && !o.troja && bak) { q.rect(3, ky, 4, 4, R.rod[1]); q.rect(3, ky, 4, 1, R.rod[0]); q.rect(4, ky + 2, 2, 1, R.gul[1]); }
  // armarna
  if (!sida) { const v = st > 0 ? 1 : 0, h = st < 0 ? 1 : 0; q.rect(1, ky + 1, 1, 3 - v, tr[1]); q.px(1, ky + 4 - v, hy[1]); q.rect(8, ky + 1, 1, 3 - h, tr[2]); q.px(8, ky + 4 - h, hy[2]); } else { q.rect(4 + st, ky + 1, 2, 2, tr[2]); q.rect(4 + st * 2, ky + 3, 2, 1, hy[1]); }
  if (o.vast) { q.rect(3, ky, 1, kh, o.vast); q.rect(6, ky, 1, kh, o.vast); if (fram) q.px(4, ky + 2, 0xfff8ec); }
  // huvudet 8 × 8 med rundade hörn
  q.rect(1, y0 + 1, 8, 6, hy[1]); q.rect(2, y0, 6, 8, hy[1]); q.rect(8, y0 + 3, 1, 4, hy[2]); q.rect(3, y0 + 7, 4, 1, hy[2]);
  const T = L.harTyp;
  if (bak) { q.rect(1, y0, 8, 6, ha[1]); q.rect(2, y0 - 1, 6, 1, ha[0]); q.rect(1, y0, 3, 2, ha[0]); q.rect(8, y0 + 1, 1, 5, ha[2]); if (T === 2 || T === 3) { q.rect(1, y0 + 6, 8, 3, ha[1]); q.rect(2, y0 + 8, 6, 1, ha[2]); } if (T === 4) { q.rect(4, y0 + 5, 2, 5, ha[2]); q.px(4, y0 + 5, R.rod[1]); q.px(5, y0 + 5, R.rod[1]); } }
  else if (sida) { q.rect(2, y0 - 1, 6, 1, ha[0]); q.rect(1, y0, 7, 2, ha[1]); q.rect(1, y0, 4, 1, ha[0]); q.rect(1, y0 + 2, 3, 3, ha[1]); q.px(1, y0 + 5, ha[2]); if (T === 2 || T === 3) q.rect(1, y0 + 5, 2, 4, ha[2]); if (T === 4) { q.rect(-1, y0 + 3, 2, 4, ha[1]); q.px(0, y0 + 2, R.rod[1]); } }
  else {
    q.rect(2, y0 - 1, 6, 1, ha[0]); q.rect(1, y0, 8, 2, ha[1]); q.rect(2, y0, 4, 1, ha[0]); q.px(1, y0 + 2, ha[1]); q.px(8, y0 + 2, ha[2]);
    if (T === 0) q.rect(2, y0 + 2, 3, 1, ha[1]); if (T === 1) { q.px(2, y0 + 2, ha[1]); q.px(5, y0 + 2, ha[1]); q.px(4, y0 - 2, ha[0]); q.px(6, y0 - 2, ha[1]); }
    if (T === 2) { q.rect(0, y0 + 1, 1, 7, ha[1]); q.rect(9, y0 + 1, 1, 7, ha[2]); q.rect(1, y0 + 2, 1, 3, ha[1]); } if (T === 3) { q.rect(0, y0 + 1, 1, 4, ha[1]); q.rect(9, y0 + 1, 1, 4, ha[2]); q.rect(6, y0 + 2, 2, 1, ha[1]); }
    if (T === 4) { q.rect(-1, y0 + 2, 2, 4, ha[1]); q.rect(9, y0 + 2, 2, 4, ha[2]); q.px(0, y0 + 1, R.rod[1]); q.px(9, y0 + 1, R.rod[1]); } if (T === 5) { q.ellips(4, y0 - 1, 3, 2, ha[1]); q.rect(3, y0 - 3, 3, 1, ha[0]); }
  }
  // kepsar, solhattar och mössor
  const H = o.keps ? 1 : L.hatt;
  if (H === 1) { const k = o.keps || TROJA[(L.troja + 3) % 8]; q.rect(1, y0 - 1, 8, 3, k[1]); q.rect(2, y0 - 2, 6, 1, k[0]); q.rect(1, y0 - 1, 3, 1, k[0]); if (fram) { q.rect(1, y0 + 1, 8, 1, k[2]); q.rect(4, y0 - 1, 2, 1, 0xfff8ec); } else if (sida) q.rect(6, y0 + 1, 5, 1, k[2]); }
  else if (H === 2 && !L.barn) { q.rect(-1, y0 + 1, 12, 1, R.sand[2]); q.rect(0, y0, 10, 1, R.sand[1]); q.rect(2, y0 - 2, 6, 3, R.sand[1]); q.rect(2, y0 - 2, 5, 1, R.sand[0]); q.rect(2, y0, 6, 1, TROJA[(L.troja + 1) % 8][1]); }
  // ansiktet
  const kind = o.gron ? GRON[2] : KIND;
  if (fram) { q.rect(2, y0 + 3, 1, 2, OGA); q.rect(6, y0 + 3, 1, 2, OGA); q.px(2, y0 + 3, o.gron ? OGA : 0x5a4650); q.px(6, y0 + 3, o.gron ? OGA : 0x5a4650); q.px(1, y0 + 5, kind); q.px(7, y0 + 5, kind); q.rect(4, y0 + 5 + (o.gron ? 1 : 0), 1, 1, hy[2]); q.px(3, y0 + 6, o.gron ? hy[1] : 0xc05a50); q.px(4, y0 + 6, o.gron ? hy[2] : 0xc05a50); }
  else if (sida) { q.rect(6, y0 + 3, 1, 2, OGA); q.px(5, y0 + 5, kind); q.px(9, y0 + 4, hy[1]); q.px(7, y0 + 6, 0xc05a50); }
  // verktyg i handen
  if (o.verktyg === 'kvast') { q.rect(10, ky - 5, 1, 11, R.tra[1]); q.px(10, ky - 5, R.tra[0]); q.rect(9, ky + 5, 3, 1, R.rod[1]); q.rect(8, ky + 6, 5, 2, R.gul[1]); q.rect(8, ky + 6, 2, 1, R.gul[0]); q.px(10, ky + 7, R.gul[3]); }
  if (o.verktyg === 'nyckel') { q.rect(10, ky, 1, 5, R.metall[1]); q.rect(9, ky - 2, 1, 2, R.metall[0]); q.rect(11, ky - 2, 1, 2, R.metall[1]); q.px(10, ky - 1, R.metall[2]); }
  q.kontur(); return q.canvas();
}
export const besokare = (look, dir = 0, nr = 0, gron = false) => minns(`b${look}|${dir}|${nr}|${gron ? 1 : 0}`, () => manniska(utseende(look), dir, nr, { gron }));
// personalen: soparen i grön väst med kvast, mekanikern i blå overall med skiftnyckel. Guld = Parkmogulen.
export function personal(typ, nr = 0, dir = 0, n = 0, guld = false) {
  return minns(`p${typ}|${nr}|${dir}|${n}|${guld ? 1 : 0}`, () => {
    const L = { ...utseende(nr * 7919 + (typ === 'sopare' ? 3 : 11)), barn: false, kjol: false, vaska: false };
    if (typ === 'sopare') return manniska(L, dir, n, { troja: guld ? R.gul : R.gron, byxor: BYXOR[4], sko: 1, vast: R.gul[0], verktyg: 'kvast', keps: guld ? R.gul : R.gron });
    return manniska(L, dir, n, { troja: guld ? R.gul : R.bla, byxor: guld ? R.gul : [R.bla[1], R.bla[2], R.bla[3]], sko: 1, vast: R.bla[3], verktyg: 'nyckel', keps: guld ? R.gul : R.ora });
  });
}

// ---------- parkkatten Pip: orange katt med blå keps, 20 × 20 ----------
export function pip(n = 0, vinkar = false) {
  return minns(`pip${n}|${vinkar ? 1 : 0}`, () => {
    const q = yta(20, 20, 1, 1), P = [0xffc488, 0xf0984e, 0xc06a30], V = [0xfff8ec, 0xf6e4c8], K = [0x9ad4ff, 0x3fa0dc, 0x2a6cb0], g = n === 1 ? 1 : 0;
    // svansen
    q.rita(g ? ['..vv', '..oo', '.oom', '.om.', 'oom.', 'om..'] : ['.vv.', '.oo.', '.oom', '..om', '.oom', 'oom.'], 14, 8, { v: V[0], o: P[1], m: P[2] });
    // kroppen och tassarna
    q.ellips(8, 14, 5, 3, P[1]); q.rect(5, 12, 7, 5, P[1]); q.rect(12, 13, 1, 4, P[2]); q.rect(6, 12, 5, 5, V[0]); q.rect(6, 16, 5, 1, V[1]);
    q.rect(3, 16, 4, 2, P[0]); q.rect(10, 16, 4, 2, P[1]); q.px(4, 17, P[2]); q.px(11, 17, P[2]); q.rect(3, 13, 2, 3, P[1]);
    q.rect(5, 12, 7, 1, R.rod[1]); q.px(8, 13, R.gul[1]);
    if (vinkar) { q.rect(0, 7 - g, 3, 5 + g, P[1]); q.rect(0, 7 - g, 1, 4, P[0]); q.rect(0, 6 - g, 3, 2, V[0]); }
    // huvudet och öronen
    const y = g ? 1 : 0; q.rect(3, 4 + y, 11, 7, P[1]); q.rect(4, 3 + y, 9, 9, P[1]); q.rect(3, 5 + y, 1, 4, P[0]); q.rect(13, 5 + y, 1, 5, P[2]);
    for (const [x, s] of [[3, 0], [11, 1]]) { q.rect(x, 1 + y, 3, 3, P[s + 0 ? 1 : 1]); q.px(x + (s ? 2 : 0), y, P[1]); q.px(x + 1, 2 + y, R.rosa[1]); }
    q.px(2, 8 + y, P[2]); q.px(14, 8 + y, P[2]); q.px(3, 7 + y, P[2]); q.px(13, 7 + y, P[2]);
    // kepsen med skärm
    q.rect(5, 1 + y, 7, 3, K[1]); q.rect(6, y, 5, 1, K[0]); q.rect(5, 1 + y, 3, 1, K[0]); q.rect(2, 4 + y, 9, 1, K[2]); q.rect(2, 3 + y, 4, 1, K[1]); q.rect(8, 1 + y, 2, 2, R.gul[1]);
    // ansiktet
    q.rect(5, 6 + y, 2, 3, OGA); q.rect(10, 6 + y, 2, 3, OGA); q.px(5, 6 + y, 0xfff8ec); q.px(10, 6 + y, 0xfff8ec); q.rect(6, 9 + y, 5, 2, V[0]); q.rect(8, 9 + y, 1, 1, R.rosa[2]); q.px(7, 10 + y, P[2]); q.px(9, 10 + y, P[2]); q.px(4, 9 + y, KIND); q.px(12, 9 + y, KIND);
    q.kontur(); return q.canvas();
  });
}
// maskoten: en björn i dräkt med fluga som vinkar, 20 × 26 (fötterna på rad 24)
export function maskot(n = 0) {
  return minns(`m${n}`, () => {
    const q = yta(20, 26, 2, 2), G = [0xffd890, 0xe8a850, 0xb87830], y = n ? 1 : 0;
    q.rect(3, 19, 4, 4, G[1]); q.rect(9, 19, 4, 4, G[2]); q.rect(2, 22, 5, 1, G[0]); q.rect(9, 22, 5, 1, G[1]);
    q.ellips(8, 16, 6, 5, G[1]); q.rect(2, 14, 1, 5, G[0]); q.ellips(8, 17, 3, 3, 0xfff1d6); q.rect(13, 14, 2, 5, G[2]);
    if (n) { q.rect(-1, 7, 3, 7, G[1]); q.rect(-1, 7, 1, 6, G[0]); q.rect(-1, 6, 3, 2, 0xfff1d6); } else { q.rect(0, 12, 3, 6, G[1]); q.rect(0, 12, 1, 5, G[0]); }
    q.ellips(3, 2 + y, 2, 2, G[1]); q.ellips(13, 2 + y, 2, 2, G[2]); q.px(3, 2 + y, R.rosa[1]); q.px(13, 2 + y, R.rosa[1]);
    q.ellips(8, 6 + y, 7, 6, G[1]); q.ellips(6, 4 + y, 4, 3, G[0]); q.rect(4, 3 + y, 8, 4, G[1]); q.px(3, 3 + y, G[0]); q.px(4, 2 + y, G[0]);
    q.ellips(8, 9 + y, 3, 2, 0xfff1d6); q.rect(7, 8 + y, 3, 1, OGA); q.px(8, 9 + y, OGA); q.rect(7, 10 + y, 3, 1, 0xc05a50);
    q.rect(4, 5 + y, 2, 3, OGA); q.rect(11, 5 + y, 2, 3, OGA); q.px(4, 5 + y, 0xfff8ec); q.px(11, 5 + y, 0xfff8ec); q.px(3, 9 + y, KIND); q.px(13, 9 + y, KIND);
    q.rita(['r...r', 'rrdrr', 'r...r'], 6, 12 + y, { r: R.rod[1], d: R.rod[3] });
    q.kontur(); return q.canvas();
  });
}
