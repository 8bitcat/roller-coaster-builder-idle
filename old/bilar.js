// Roller Coaster Builder – bilarna, ritade i kod i Drömgården-stilen (Skiss: material per pixel, ljus uppifrån vänster,
// sel-out-kontur). Sedda från sidan med fronten åt höger. Samma ritfunktion ger både den stora bilen i tvättboxen och
// de små bilarna i kön och på gatorna: formen är beskriven i andelar av längden, så varje storlek ritas för sig i hela
// bildpunkter (ingen skalning av pixlar).
//   bil(modell, L)  → { c, w, h, mask }   mask: 0 luft, 1 kaross, 2 glas, 3 hjul, 4 detalj
import { Skiss, minns } from './grafik.js';
import { BILAR } from './data.js';

export const RAMP = {
  rod: ['#ff9a84', '#e8604c', '#c23e3a', '#8c2636'], gron: ['#b8e08a', '#7cc05a', '#4f9a44', '#336e34'],
  bla: ['#9cc8f4', '#5a90dc', '#3d6cb8', '#284a88'], gul: ['#fff0a0', '#f6d050', '#d8a030', '#a87020'],
  ora: ['#ffc890', '#f6a04a', '#d07428', '#9a4e1e'], vit: ['#fff8ec', '#f0e4cc', '#d8c8ac', '#b0a088'],
  turkos: ['#a8ece0', '#5cc8b8', '#3a9a90', '#26706c'], svart: ['#8a8298', '#5a5268', '#3e384a', '#2a2434'],
  lila: ['#e0b8f0', '#b884d8', '#8a58b0', '#5c3a80'], ljusbla: ['#d8f2ff', '#a8dcf4', '#78b8e0', '#4e8ab8'],
  gradde: ['#fff4dc', '#f2e0b8', '#d8c090', '#a8905c'],
  // guldbilarna: varmare och mörkare i skuggan än taxins gula, så att de syns som metall
  guld: ['#fffbe0', '#f2b42c', '#b87414', '#6a3a10'],
};
const GLAS = ['#e0f6ff', '#a8dcf4', '#6cb4dc', '#4a86b4'], MORKT_GLAS = ['#8a8aa8', '#5a5878', '#3e3c58', '#2a2840'];
const DACK = ['#5e5658', '#443e3c', '#2e2a2a', '#1e1a1a'], FALG = ['#e8e4dc', '#b0a898', '#8a8278'];
const KROM = ['#fff8ec', '#d8d0c0', '#a8a090', '#7a7268'];

// formerna: hR = höjd/längd, kropp = polygoner i andelar (x 0 bak → 1 fram, y 0 tak → 1 mark), glas, hjul [x, r]
const FORM = {
  pickup: { hR: 0.42, kropp: [[[0.02, 0.42], [0.37, 0.42], [0.37, 0.46], [0.73, 0.46], [0.95, 0.5], [0.99, 0.62], [0.99, 0.8], [0.02, 0.8]], [[0.39, 0.46], [0.43, 0.1], [0.62, 0.1], [0.72, 0.46]]],
    glas: [[[0.45, 0.17], [0.6, 0.17], [0.67, 0.43], [0.44, 0.43]]], hjul: [[0.19, 0.17], [0.8, 0.17]], ram: [[0.02, 0.42, 0.37, 0.46]] },
  kombi: { hR: 0.4, kropp: [[[0.01, 0.46], [0.06, 0.42], [0.74, 0.45], [0.95, 0.5], [0.99, 0.62], [0.99, 0.8], [0.01, 0.8]], [[0.05, 0.45], [0.1, 0.12], [0.58, 0.12], [0.74, 0.45]]],
    glas: [[[0.11, 0.18], [0.35, 0.18], [0.35, 0.42], [0.08, 0.42]], [[0.38, 0.18], [0.56, 0.18], [0.68, 0.42], [0.38, 0.42]]], hjul: [[0.18, 0.16], [0.8, 0.16]] },
  mini: { hR: 0.5, kropp: [[[0.02, 0.46], [0.78, 0.48], [0.96, 0.55], [0.98, 0.82], [0.02, 0.82]], [[0.03, 0.48], [0.14, 0.1], [0.6, 0.1], [0.8, 0.48]]],
    glas: [[[0.16, 0.17], [0.36, 0.17], [0.36, 0.44], [0.1, 0.44]], [[0.39, 0.17], [0.58, 0.17], [0.72, 0.44], [0.39, 0.44]]], hjul: [[0.2, 0.17], [0.78, 0.17]] },
  taxi: { hR: 0.42, kropp: [[[0.01, 0.52], [0.2, 0.46], [0.75, 0.46], [0.96, 0.52], [0.99, 0.64], [0.99, 0.8], [0.01, 0.8]], [[0.22, 0.47], [0.32, 0.15], [0.62, 0.15], [0.74, 0.47]]],
    glas: [[[0.33, 0.21], [0.46, 0.21], [0.46, 0.44], [0.27, 0.44]], [[0.49, 0.21], [0.6, 0.21], [0.68, 0.44], [0.49, 0.44]]], hjul: [[0.2, 0.16], [0.8, 0.16]], tak: 'taxi' },
  buss: { hR: 0.55, kropp: [[[0.02, 0.08], [0.8, 0.08], [0.96, 0.34], [0.99, 0.84], [0.01, 0.84]]],
    glas: [[[0.06, 0.16], [0.24, 0.16], [0.24, 0.42], [0.06, 0.42]], [[0.27, 0.16], [0.48, 0.16], [0.48, 0.42], [0.27, 0.42]], [[0.51, 0.16], [0.71, 0.16], [0.71, 0.42], [0.51, 0.42]], [[0.75, 0.16], [0.82, 0.16], [0.91, 0.42], [0.75, 0.42]]],
    hjul: [[0.18, 0.15], [0.8, 0.15]], rand: [0.56, 0.64] },
  skap: { hR: 0.56, kropp: [[[0.02, 0.05], [0.7, 0.05], [0.7, 0.86], [0.02, 0.86]], [[0.69, 0.26], [0.86, 0.26], [0.97, 0.5], [0.99, 0.86], [0.69, 0.86]]],
    glas: [[[0.73, 0.31], [0.85, 0.31], [0.92, 0.5], [0.73, 0.5]]], hjul: [[0.18, 0.15], [0.82, 0.15]], logo: true },
  last: { hR: 0.56, kropp: [[[0.02, 0.04], [0.68, 0.04], [0.68, 0.78], [0.02, 0.78]], [[0.69, 0.2], [0.89, 0.2], [0.97, 0.4], [0.99, 0.86], [0.69, 0.86]], [[0.02, 0.78], [0.99, 0.78], [0.99, 0.87], [0.02, 0.87]]],
    glas: [[[0.72, 0.26], [0.87, 0.26], [0.93, 0.44], [0.72, 0.44]]], hjul: [[0.14, 0.14], [0.31, 0.14], [0.84, 0.14]], planka: true },
  rally: { hR: 0.4, kropp: [[[0.01, 0.48], [0.25, 0.46], [0.76, 0.46], [0.97, 0.53], [0.99, 0.8], [0.01, 0.8]], [[0.25, 0.47], [0.35, 0.16], [0.62, 0.16], [0.76, 0.47]], [[0.0, 0.3], [0.13, 0.3], [0.13, 0.36], [0.06, 0.36], [0.06, 0.47], [0.03, 0.47], [0.03, 0.36], [0.0, 0.36]]],
    glas: [[[0.37, 0.22], [0.6, 0.22], [0.69, 0.44], [0.32, 0.44]]], hjul: [[0.2, 0.17], [0.8, 0.17]], nummer: true },
  buggy: { hR: 0.5, kropp: [[[0.06, 0.52], [0.94, 0.52], [0.99, 0.66], [0.02, 0.66]], [[0.32, 0.52], [0.36, 0.38], [0.5, 0.38], [0.5, 0.52]]],
    glas: [], hjul: [[0.2, 0.22], [0.8, 0.22]], bage: true },
  limo: { hR: 0.3, kropp: [[[0.01, 0.46], [0.84, 0.46], [0.97, 0.53], [0.99, 0.82], [0.01, 0.82]], [[0.14, 0.47], [0.21, 0.12], [0.74, 0.12], [0.84, 0.47]]],
    glas: [[[0.23, 0.2], [0.4, 0.2], [0.4, 0.43], [0.18, 0.43]], [[0.43, 0.2], [0.58, 0.2], [0.58, 0.43], [0.43, 0.43]], [[0.61, 0.2], [0.72, 0.2], [0.79, 0.43], [0.61, 0.43]]], hjul: [[0.15, 0.2], [0.85, 0.2]], tonat: true },
  sport: { hR: 0.32, kropp: [[[0.01, 0.46], [0.3, 0.4], [0.44, 0.1], [0.66, 0.12], [0.99, 0.55], [0.99, 0.82], [0.01, 0.82]]],
    glas: [[[0.46, 0.18], [0.64, 0.19], [0.79, 0.43], [0.4, 0.43]]], hjul: [[0.2, 0.21], [0.8, 0.21]], rand: [0.6, 0.66] },
  glass: { hR: 0.56, kropp: [[[0.02, 0.12], [0.08, 0.06], [0.7, 0.06], [0.7, 0.86], [0.02, 0.86]], [[0.69, 0.28], [0.86, 0.28], [0.97, 0.5], [0.99, 0.86], [0.69, 0.86]]],
    glas: [[[0.73, 0.33], [0.85, 0.33], [0.92, 0.5], [0.73, 0.5]], [[0.2, 0.22], [0.58, 0.22], [0.58, 0.48], [0.2, 0.48]]], hjul: [[0.18, 0.15], [0.82, 0.15]], strut: true, rand: [0.62, 0.68] },
  veteran: { hR: 0.5, kropp: [[[0.06, 0.46], [0.68, 0.46], [0.68, 0.72], [0.06, 0.72]], [[0.28, 0.48], [0.3, 0.1], [0.66, 0.1], [0.68, 0.48]], [[0.66, 0.42], [0.94, 0.44], [0.96, 0.66], [0.66, 0.66]]],
    glas: [[[0.33, 0.17], [0.47, 0.17], [0.47, 0.42], [0.33, 0.42]], [[0.5, 0.17], [0.63, 0.17], [0.63, 0.42], [0.5, 0.42]]], hjul: [[0.2, 0.19], [0.8, 0.19]], skarm: true },
  brand: { hR: 0.5, kropp: [[[0.02, 0.24], [0.73, 0.24], [0.73, 0.86], [0.02, 0.86]], [[0.72, 0.16], [0.9, 0.16], [0.98, 0.38], [0.99, 0.86], [0.72, 0.86]]],
    glas: [[[0.75, 0.22], [0.88, 0.22], [0.93, 0.4], [0.75, 0.4]]], hjul: [[0.16, 0.14], [0.36, 0.14], [0.84, 0.14]], stege: true, rand: [0.56, 0.62] },
};

// bil(modell, L): ritar bilen L bildpunkter lång. Cachas per (modell, L).
export function bil(modell, L, farg = null) {
  return minns(`bil${modell}_${L}${farg ? '_' + farg : ''}`, () => {
    const B = BILAR[modell], F = FORM[B.typ], ramp = RAMP[farg || B.farg] || RAMP.rod;
    const H = Math.round(L * F.hR) + 3, w = L + 2, h = H + 2;
    const S = Skiss(w, h), X = (x) => 1 + x * L, Y = (y) => 1 + y * H;
    const poly = (pts, m) => S.poly(pts.map(([x, y]) => [X(x), Y(y)]), m);
    const liten = L < 56;
    const KAR = S.M(ramp, { z: 1 }), GL = S.M(F.tonat ? MORKT_GLAS : GLAS, { z: 2 }), DK = S.M(DACK, { z: 4 }), FG = S.M(FALG, { z: 5 });
    const VITM = S.M(['#fff8ec', '#f0e4cc', '#d8c8ac'], { z: 2 }), LJUS = S.M(['#fff8b0'], { flat: true }), BAKL = S.M(['#ff6a5a'], { flat: true });
    const MORK = S.M([ramp[3]], { flat: true }), KR = S.M(KROM, { z: 3 });
    for (const p of F.kropp) poly(p, KAR);
    // ränder och detaljer
    if (F.rand) { const [a, b] = F.rand; S.rect(Math.round(X(0.02)), Math.round(Y(a)), Math.round(L * 0.96), Math.max(1, Math.round((b - a) * H)), VITM); }
    if (F.tak === 'taxi') { S.rect(Math.round(X(0.4)), Math.round(Y(0.04)), Math.max(3, Math.round(L * 0.14)), Math.max(2, Math.round(H * 0.1)), S.M(['#fff8ec', '#f6d050', '#d8a030'], { z: 2 })); if (!liten) for (let i = 0; i < 8; i++) if (i % 2 === 0) S.rect(Math.round(X(0.05 + i * 0.11)), Math.round(Y(0.6)), Math.max(1, Math.round(L * 0.055)), 2, S.M(['#2a2434'], { flat: true })); }
    if (F.ram) for (const [x0, y0, x1, y1] of F.ram) S.rect(Math.round(X(x0)), Math.round(Y(y0)), Math.round((x1 - x0) * L), Math.max(1, Math.round((y1 - y0) * H)), MORK);
    if (F.planka && !liten) { for (let i = 1; i < 6; i++) S.rect(Math.round(X(0.02 + i * 0.11)), Math.round(Y(0.08)), 1, Math.round(H * 0.66), MORK); }
    if (F.stege) { S.rect(Math.round(X(0.05)), Math.round(Y(0.13)), Math.round(L * 0.62), 2, KR); if (!liten) for (let i = 0; i < 12; i++) S.rect(Math.round(X(0.06 + i * 0.05)), Math.round(Y(0.13)) - 2, 1, 4, KR); S.rect(Math.round(X(0.79)), Math.round(Y(0.08)), Math.max(2, Math.round(L * 0.05)), 2, S.M(['#9cc8f4', '#5a90dc'], { z: 3 })); if (!liten) for (let i = 0; i < 3; i++) S.rect(Math.round(X(0.08 + i * 0.22)), Math.round(Y(0.32)), Math.round(L * 0.18), Math.round(H * 0.2), MORK); }
    if (F.strut) { const sx = Math.round(X(0.38)), sy = Math.round(Y(0.06)); const KO = S.M(['#ffe0a8', '#e8b878', '#c98e52'], { z: 3 }), GL2 = S.M(['#ffd0e0', '#f6a0c0', '#d070a0'], { z: 3 }); S.poly([[sx - 3, sy - 1], [sx + 3, sy - 1], [sx, sy + (liten ? 0 : 1)]].map(([x, y]) => [x, y]), KO); S.ell(sx, sy - 3, liten ? 2 : 3, liten ? 2 : 3, GL2); }
    if (F.logo && !liten) { const cx = X(0.36), cy = Y(0.42), r = Math.round(H * 0.18); S.ell(cx, cy, r, r, VITM); S.ell(cx, cy, r - 2, r - 2, S.M([B.farg === 'turkos' ? '#5a90dc' : '#e8b878', B.farg === 'turkos' ? '#3d6cb8' : '#c98e52'], { z: 3 })); }
    if (F.nummer && !liten) { const cx = X(0.52), cy = Y(0.62), r = Math.round(H * 0.12); S.ell(cx, cy, r, r, VITM); S.rect(Math.round(cx) - 1, Math.round(cy - r / 2), 2, Math.max(2, r), S.M(['#2a2434'], { flat: true })); S.rect(Math.round(X(0.02)), Math.round(Y(0.5)), Math.round(L * 0.96), 2, S.M(['#fff8ec', '#f0e4cc'], { z: 2 })); }
    if (F.bage) { const BA = S.M(['#5e5658', '#443e3c', '#2e2a2a'], { z: 3 }); S.line(X(0.3), Y(0.52), X(0.38), Y(0.12), BA, liten ? 1 : 2); S.line(X(0.38), Y(0.12), X(0.62), Y(0.14), BA, liten ? 1 : 2); S.line(X(0.62), Y(0.14), X(0.72), Y(0.52), BA, liten ? 1 : 2); }
    if (F.skarm) { for (const [hx] of F.hjul) S.ell(X(hx), Y(0.74), L * 0.16, H * 0.16, KAR); S.rect(Math.round(X(0.2)), Math.round(Y(0.74)), Math.round(L * 0.6), 2, MORK); }
    for (const g of F.glas) poly(g, GL);
    // lampor
    S.rect(Math.round(X(0.97)), Math.round(Y(F.typ === 'buss' || F.kropp[0][0][1] < 0.2 ? 0.6 : 0.56)), Math.max(1, Math.round(L * 0.02)), Math.max(1, Math.round(H * 0.08)), LJUS);
    S.rect(Math.round(X(0.01)), Math.round(Y(0.56)), 1, Math.max(1, Math.round(H * 0.08)), BAKL);
    if (!liten) { S.rect(Math.round(X(0.9)), Math.round(Y(0.78)), Math.round(L * 0.1), 2, KR); S.rect(Math.round(X(0.01)), Math.round(Y(0.78)), Math.round(L * 0.06), 2, KR); }
    // hjul
    for (const [hx, hr] of F.hjul) {
      const cx = X(hx), cy = Y(1) - hr * H + 0.5, r = Math.max(2.2, hr * H);
      S.ell(cx, cy, r, r, DK); S.ell(cx, cy, Math.max(1, r * 0.5), Math.max(1, r * 0.5), FG);
    }
    const P = S.render();
    // masken: vilken sorts yta varje bildpunkt är (för leran, skummet och vattnet)
    const mask = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const x = i % w, y = (i / w) | 0, m = S.get(x, y);
      if (!m) { mask[i] = P.get(x, y) >= 0 ? 4 : 0; continue; }
      mask[i] = m === GL ? 2 : m === DK || m === FG ? 3 : 1;
    }
    return { c: P.canvas(), w, h, mask };
  });
}
// bilens längd i tvättboxen och i kön
export const langdStor = (modell, maxW) => Math.min(maxW, Math.round(Math.min(150, maxW * 0.62) * Math.sqrt(BILAR[modell].f)));
export const langdLiten = (modell) => Math.round(34 * Math.sqrt(BILAR[modell].f));

// ---------- bilarna sedda uppifrån (fabriken) ----------
// bilOvan(modell, rikt): rikt 'ner' = fronten nedåt (genom hallarna), 'hoger' = fronten åt höger (på gatan).
// Formen beskrivs med u längs bilen (0 bak → 1 fram) och v tvärs över (0 vänster → 1 höger), så samma ritning ger
// båda riktningarna och ljuset kommer ändå uppifrån vänster. Taket är en egen, ljusare del som kastar skugga på
// motorhuven och bagaget. mask: 1 kaross/tak, 2 glas, 3 hjul (leran, skummet och glansen läggs bara på 1).
const ljusare = (r) => [r[0], r[0], r[1], r[2]];
// 45° i svängarna (snett ner åt höger): bilen åt höger vriden ett åttondels varv, punkt för punkt utan utjämning
function vrid45(src) {
  const { w, h } = src, ut = Math.ceil((w + h) / Math.SQRT2) + 2, c = Math.SQRT1_2;
  const sd = src.c.getContext('2d').getImageData(0, 0, w, h).data;
  const can = document.createElement('canvas'); can.width = ut; can.height = ut;
  const g2 = can.getContext('2d'), img = g2.createImageData(ut, ut), mask = new Uint8Array(ut * ut);
  const mx = ut / 2, my = ut / 2, sx0 = w / 2, sy0 = h / 2;
  for (let y = 0; y < ut; y++) for (let x = 0; x < ut; x++) {
    const dx = x + 0.5 - mx, dy = y + 0.5 - my;
    const u = Math.floor(c * dx + c * dy + sx0), v = Math.floor(-c * dx + c * dy + sy0);
    if (u < 0 || v < 0 || u >= w || v >= h) continue;
    const i = v * w + u, j = y * ut + x;
    if (sd[i * 4 + 3] < 128) continue;
    img.data.set(sd.subarray(i * 4, i * 4 + 4), j * 4); img.data[j * 4 + 3] = 255; mask[j] = src.mask[i];
  }
  g2.putImageData(img, 0, 0);
  return { c: can, w: ut, h: ut, mask, L: src.L, B: src.B };
}
export function bilOvan(modell, rikt = 'ner', farg = null) {
  const fk = farg ? '_' + farg : '';
  if (rikt === 'diag') return minns(`ovan${modell}_diag${fk}`, () => vrid45(bilOvan(modell, 'hoger', farg)));
  return minns(`ovan${modell}_${rikt}${fk}`, () => {
    const B = BILAR[modell], typ = B.typ, ramp = RAMP[farg || B.farg] || RAMP.rod;
    const stor = ['buss', 'last', 'brand'].includes(typ), Lg = Math.round(36 * Math.sqrt(B.f)) + (typ === 'limo' ? 6 : 0);
    const Br = stor ? 22 : typ === 'mini' || typ === 'sport' ? 18 : typ === 'veteran' ? 18 : 20;
    const ner = rikt === 'ner', SID = ner ? 3 : 4;          // sidan/fronten som syns mot betraktaren (3/4-vy)
    const w = (ner ? Br : Lg) + 2, h = (ner ? Lg : Br) + 2 + SID;
    const S = Skiss(w, h);
    // u,v → bildpunkt
    const P = (u, v) => (ner ? [1 + v * Br, 1 + u * Lg] : [1 + u * Lg, 1 + v * Br]);
    const R = (u0, u1, v0, v1, m) => {
      const [x0, y0] = P(u0, v0), [x1, y1] = P(u1, v1);
      const ax = Math.round(Math.min(x0, x1)), ay = Math.round(Math.min(y0, y1)), bx = Math.round(Math.max(x0, x1)), by = Math.round(Math.max(y0, y1));
      S.rect(ax, ay, Math.max(1, bx - ax), Math.max(1, by - ay), m);
    };
    const E = (u, v, ru, rv, m) => { const [x, y] = P(u, v); S.ell(x, y, ner ? rv * Br : ru * Lg, ner ? ru * Lg : rv * Br, m); };
    const KAR = S.M(ramp, { z: 1 }), TAK = S.M(ljusare(ramp), { z: 3 }), GL = S.M(typ === 'limo' ? MORKT_GLAS : GLAS, { z: 2 });
    const SIDA = S.M([ramp[2], ramp[2], ramp[3], ramp[3]], { z: 1 }), SGL = S.M([typ === 'limo' ? MORKT_GLAS[2] : GLAS[2]], { flat: true });
    const DK = S.M(DACK, { z: 0 }), FG = S.M([FALG[1]], { flat: true }), KR = S.M(KROM, { z: 4 }), MORK = S.M([ramp[3]], { flat: true });
    const VITM = S.M(['#fff8ec', '#f0e4cc', '#d8c8ac'], { z: 4 }), LJUS = S.M(['#fff8b0'], { flat: true }), BAKL = S.M(['#ff6a5a'], { flat: true });
    const SVART = S.M(['#3e384a'], { flat: true });
    const hjul = typ === 'last' || typ === 'brand' ? [0.12, 0.3, 0.82] : typ === 'buggy' ? [0.16, 0.8] : [0.18, 0.8];
    const hl = typ === 'buggy' ? 0.17 : 0.13, kv = typ === 'buggy' ? 0.16 : 0.07;   // hjulens längd och hur långt in karossen börjar
    // hjulen ovanifrån: syns utanför karossen på båda sidor
    for (const hu of hjul) { R(hu - hl / 2, hu + hl / 2, 0, 0.2, DK); R(hu - hl / 2, hu + hl / 2, 0.8, 1, DK); }
    const kropp = (u0, u1, v0, v1, m) => { R(u0 + 0.03, u1 - 0.03, v0, v1, m); R(u0, u1, v0 + 0.08, v1 - 0.08, m); };
    if (typ === 'veteran') { for (const hu of hjul) { E(hu, 0.13, 0.09, 0.12, KAR); E(hu, 0.87, 0.09, 0.12, KAR); } kropp(0.06, 0.97, 0.2, 0.8, KAR); }
    else kropp(0, 1, kv, 1 - kv, KAR);
    // tak, rutor och lastytor per typ; kabinen minns för sidans fönster
    let k0 = 1, k1 = 0;
    const glas = (u0, u1, v0 = 0.2, v1 = 0.8) => { R(u0, u1, v0, v1, GL); k0 = Math.min(k0, u0); k1 = Math.max(k1, u1); };
    const tak = (u0, u1, v0 = 0.17, v1 = 0.83) => { R(u0, u1, v0, v1, TAK); k0 = Math.min(k0, u0); k1 = Math.max(k1, u1); };
    switch (typ) {
      case 'pickup': glas(0.64, 0.74); tak(0.44, 0.64); glas(0.41, 0.44); R(0.04, 0.38, 0.17, 0.83, MORK);
        for (const u of [0.12, 0.22, 0.31]) R(u, u + 0.02, 0.19, 0.81, SVART); break;
      case 'kombi': glas(0.62, 0.72); tak(0.12, 0.62); glas(0.07, 0.12); break;
      case 'mini': glas(0.6, 0.72); tak(0.24, 0.6); glas(0.16, 0.24); break;
      case 'taxi': glas(0.62, 0.72); tak(0.3, 0.62); glas(0.2, 0.3); R(0.42, 0.5, 0.36, 0.64, VITM); break;
      case 'buss': glas(0.88, 0.95, 0.12, 0.88); tak(0.04, 0.88, 0.1, 0.9); R(0.24, 0.32, 0.36, 0.64, KR); R(0.58, 0.66, 0.36, 0.64, KR); break;
      case 'skap': case 'glass': glas(0.74, 0.82, 0.14, 0.86); tak(0.03, 0.72, 0.1, 0.9);
        if (typ === 'glass') { E(0.36, 0.5, 0.11, 0.22, S.M(['#ffd0e0', '#f6a0c0', '#d070a0'], { z: 5 })); E(0.36, 0.5, 0.05, 0.09, VITM); }
        else E(0.38, 0.5, 0.12, 0.24, VITM); break;
      case 'last': R(0.02, 0.66, 0.06, 0.94, S.M(['#e8e4dc', '#d8d0c0', '#b0a898', '#8a8278'], { z: 3 })); k0 = 0.02;
        for (const u of [0.13, 0.26, 0.39, 0.52]) R(u, u + 0.015, 0.1, 0.9, S.M(['#8a8278'], { flat: true }));
        glas(0.84, 0.92, 0.12, 0.88); tak(0.7, 0.84, 0.12, 0.88); break;
      case 'rally': glas(0.62, 0.72); tak(0.3, 0.62); glas(0.2, 0.3); R(0, 1, 0.42, 0.47, VITM); R(0, 1, 0.53, 0.58, VITM);
        E(0.46, 0.5, 0.07, 0.15, VITM); R(0.01, 0.05, 0.08, 0.92, S.M(['#5e5658', '#443e3c'], { z: 5 })); break;
      case 'buggy': R(0.3, 0.66, 0.26, 0.74, SVART); R(0.36, 0.48, 0.3, 0.46, S.M(['#5e5658'], { flat: true })); R(0.36, 0.48, 0.54, 0.7, S.M(['#5e5658'], { flat: true }));
        R(0.5, 0.54, 0.18, 0.82, S.M(['#5e5658', '#443e3c', '#2e2a2a'], { z: 5 })); R(0.27, 0.3, 0.18, 0.82, S.M(['#5e5658', '#443e3c', '#2e2a2a'], { z: 5 })); k0 = 0.3; k1 = 0.54; break;
      case 'limo': glas(0.68, 0.76); tak(0.2, 0.68); glas(0.14, 0.2); R(0.42, 0.44, 0.2, 0.8, MORK); break;
      case 'sport': glas(0.56, 0.68, 0.22, 0.78); tak(0.38, 0.56, 0.22, 0.78); glas(0.32, 0.38, 0.24, 0.76); R(0, 1, 0.46, 0.54, VITM); break;
      case 'veteran': glas(0.62, 0.7, 0.26, 0.74); tak(0.3, 0.62, 0.24, 0.76); R(0.72, 0.94, 0.48, 0.52, KR); break;
      case 'brand': glas(0.84, 0.92, 0.12, 0.88); tak(0.03, 0.82, 0.1, 0.9); R(0.08, 0.76, 0.32, 0.36, KR); R(0.08, 0.76, 0.64, 0.68, KR);
        for (let u = 0.1; u < 0.76; u += 0.07) R(u, u + 0.02, 0.36, 0.64, KR); R(0.92, 0.95, 0.3, 0.7, S.M(['#9cc8f4', '#5a90dc'], { z: 5 })); break;
      default: glas(0.62, 0.72); tak(0.3, 0.62); glas(0.2, 0.3);
    }
    if (!['buggy', 'last', 'buss', 'brand'].includes(typ)) { R(0.6, 0.64, 0, kv + 0.03, KAR); R(0.6, 0.64, 1 - kv - 0.03, 1, KAR); }
    R(0, 0.025, kv + 0.04, kv + 0.17, BAKL); R(0, 0.025, 0.83 - kv, 0.96 - kv, BAKL);
    // sidan mot betraktaren: fronten (ner) eller högersidan (höger), med fönster, hjul och lyktor
    if (ner) {
      const [xa] = P(0, kv), [xb] = P(0, 1 - kv), y0 = 1 + Lg;
      S.rect(Math.round(xa) + 1, y0, Math.round(xb - xa) - 2, SID, SIDA);
      S.rect(Math.round(xa) + 2, y0, 3, 1, LJUS); S.rect(Math.round(xb) - 5, y0, 3, 1, LJUS);
      S.rect(Math.round(xa + (xb - xa) / 2) - 3, y0 + 1, 6, 1, MORK);
      S.rect(Math.round(xa) - 1, y0 + 1, 3, SID - 1, DK); S.rect(Math.round(xb) - 2, y0 + 1, 3, SID - 1, DK);
    } else {
      const y0 = 1 + Br - Math.round(kv * Br);
      S.rect(2, y0, Lg - 2, SID, SIDA);
      if (k1 > k0 && typ !== 'buggy') S.rect(Math.round(1 + k0 * Lg) + 1, y0, Math.max(2, Math.round((k1 - k0) * Lg) - 2), 1, SGL);
      for (const hu of hjul) { const hx = Math.round(1 + (hu - hl / 2) * Lg); S.rect(hx, y0 + 1, Math.round(hl * Lg), SID, DK); S.rect(hx + 1, y0 + 2, Math.max(1, Math.round(hl * Lg) - 2), 1, FG); }
      S.rect(Lg - 1, y0, 2, 1, LJUS); S.rect(1, y0, 1, 1, BAKL);
    }
    const Pix = S.render();
    const mask = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const m = S.get(i % w, (i / w) | 0);
      mask[i] = !m ? 0 : m === GL ? 2 : m === DK ? 3 : m === KAR || m === TAK ? 1 : 4;
    }
    return { c: Pix.canvas(), w, h, mask, L: Lg, B: Br };
  });
}
