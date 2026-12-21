// Parkens dekor (Drömgården-stilen, se GRAFIK.md): bänk, papperskorg, lyktstolpe, träd, buskar, rabatt, fontän, damm,
// flaggstång, ljusslinga och statyn av Pip. Lyktan, fontänen, slingan och flaggstångens topplampa lyser på natten.
// Varje motiv ritas i en bild som är fotytan + 4 punkter på var sida och läggs på (x − 4, y − hojd).
import { R, A, bildAv, lagg, markskugga, punkt, ruta } from './hjalp.js';

const mix = (a, b, t) => A().mix(a, b, t);
const hash = (x, y, s = 0) => A().hash(x, y, s);
const T = R.tra;

// ikonen: motivet (ritat litet där det behövs) mitt i en 24 × 24-bild
const ikoner = new Map();
function ikonAv(nyckel, w, h, f) {
  let c = ikoner.get(nyckel);
  if (c) return c;
  const P = A().Pix(w, h); f(P); P.kontur();
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (P.get(x, y) >= 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  c = document.createElement('canvas'); c.width = 24; c.height = 24;
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  c.getContext('2d').drawImage(P.canvas(), x0, y0, bw, bh, Math.max(0, (24 - bw) >> 1), Math.max(0, (24 - bh) >> 1), bw, bh);
  ikoner.set(nyckel, c);
  return c;
}

// ---------------------------------------------------------------- lövverk och stammar
const LOV = [
  R.gras,
  R.gras.map((c) => mix(c, R.gul[1], 0.16)),
  [0x9ccc58, 0x74b048, 0x54963e, 0x3c7a36, 0x2c5e2e],
];
const ROSA = [0xfff0f4, R.rosa[0], R.rosa[1], R.rosa[2], R.rosa[3]];
// en krona av klumpar [[cx, cy, r], …]: ljus uppe till vänster, skugga nere till höger, några lösa blad
function krona(P, kl, C, fro) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const [cx, cy, r] of kl) { x0 = Math.min(x0, cx - r); x1 = Math.max(x1, cx + r); y0 = Math.min(y0, cy - r); y1 = Math.max(y1, cy + r); }
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, rx = (x1 - x0) / 2, ry = (y1 - y0) / 2;
  for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
    let k = null;
    for (const c of kl) if (Math.hypot(x - c[0], (y - c[1]) * 1.06) <= c[2] + 0.25) k = c;
    if (!k) continue;
    const gl = (x - mx) / rx * 0.38 + (y - my) / ry * 0.6, lo = ((x - k[0]) * 0.5 + (y - k[1]) * 0.78) / k[2];
    const s = gl * 0.62 + lo * 0.5 + (hash(x, y, fro) - 0.5) * 0.2;
    P.px(x, y, s < -0.5 ? C[0] : s < -0.14 ? C[1] : s < 0.3 ? C[2] : s < 0.62 ? C[3] : C[4]);
  }
}
function stam(P, cx, y0, y1, bred = 3) {
  for (let y = y0; y <= y1; y++) for (let i = 0; i < bred; i++) {
    let c = i === 0 ? T[1] : i === bred - 1 ? T[3] : T[2];
    if (y < y0 + 2) c = mix(c, T[4], 0.5);                       // kronans skugga
    P.px(cx - (bred >> 1) + i, y, c);
  }
  P.px(cx - (bred >> 1) - 1, y1, T[2]); P.px(cx + bred - (bred >> 1), y1, T[4]);   // rötterna
  if (y1 - y0 > 5) P.px(cx, y0 + 4, T[3]);
}
const skala = (kl, s, cx, by) => kl.map(([x, y, r]) => [Math.round(cx + (x - 12) * s), Math.round(by + (y - 35) * s), Math.max(2, Math.round(r * s))]);
const TRAD = [
  [[12, 13, 9], [7, 17, 6], [17, 17, 6], [12, 9, 7]],
  [[12, 17, 8], [8, 19, 5], [16, 19, 5], [12, 10, 7]],
  [[8, 15, 7], [16, 15, 7], [12, 17, 7], [12, 10, 7]],
];
// lövträd: (cx, by) = stammens fot. liten = ikonens storlek
function tradP(P, cx, by, fro, liten) {
  const s = liten ? 0.62 : 1, form = fro % 3, C = LOV[(hash(fro, 3, 1) * 3) | 0];
  stam(P, cx, by - (liten ? 6 : 12), by, 3);
  krona(P, skala(TRAD[form], s, cx, by + (liten ? 4 : 0)), C, fro);
  if (!liten && form === 2) { P.px(cx - 5, by - 16, R.rod[1]); P.px(cx + 4, by - 20, R.rod[1]); P.px(cx + 1, by - 13, R.rod[0]); P.px(cx - 2, by - 24, R.rod[1]); }   // äpplen
}
function korsbarP(P, cx, by, fro, liten) {
  const s = liten ? 0.62 : 1;
  stam(P, cx, by - (liten ? 6 : 12), by, 3);
  if (!liten) { P.px(cx - 2, by - 12, T[2]); P.px(cx - 3, by - 13, T[2]); P.px(cx + 2, by - 13, T[3]); }
  const kl = skala(fro % 2 ? [[12, 14, 8], [6, 17, 5], [18, 17, 5], [10, 9, 6], [15, 10, 6]] : [[12, 13, 9], [7, 17, 5], [17, 18, 6], [13, 8, 6]], s, cx, by + (liten ? 4 : 0));
  krona(P, kl, ROSA, fro + 40);
  // gröna blad som skymtar fram
  if (!liten) for (let i = 0; i < 5; i++) { const x = cx - 7 + ((hash(i, fro, 5) * 14) | 0), y = by - 26 + ((hash(i, fro, 6) * 10) | 0); if (P.get(x, y) >= 0) P.px(x, y, R.gras[2]); }
}
const GRAN = [0x7cb86a, 0x4f9a56, 0x357a4a, 0x245a40, 0x1a4034];
function granP(P, cx, by, fro, liten) {
  const hh = liten ? 21 : 35;                        // hela höjden
  P.rect(cx - 1, by - 3, 2, 4, T[2]); P.rect(cx - 1, by - 3, 1, 4, T[1]); P.px(cx, by, T[3]);
  const topp = by - hh, vaningar = liten ? [[0, 9, 5], [5, 15, 7], [11, 19, 8]] : [[0, 12, 5], [8, 22, 8], [17, 31, 10]];
  for (let v = vaningar.length - 1; v >= 0; v--) {
    const [a, b, W] = vaningar[v];
    for (let y = a; y <= b; y++) {
      const hw = Math.max(1, Math.round((y - a + 1) / (b - a + 1) * W));
      for (let x = -hw; x < hw; x++) {
        if (y === b && ((x + hw + fro) % 3 === 0)) continue;                     // flikig underkant
        const u = (x + 0.5) / hw;
        let c = u < -0.45 ? GRAN[1] : u < 0.35 ? GRAN[2] : GRAN[3];
        if (y >= b - 1) c = u < 0.2 ? GRAN[3] : GRAN[4];
        if (u < -0.55 && (y + x) % 3 === 0 && y < b - 1) c = GRAN[0];
        P.px(cx + x, topp + y, c);
      }
    }
  }
  P.px(cx - 1, topp, GRAN[1]); P.px(cx, topp, GRAN[2]);
}
function buskeP(P, cx, by, fro) {
  const C = LOV[(hash(fro, 7, 1) * 3) | 0];
  krona(P, [[cx - 3, by - 4, 4], [cx + 3, by - 4, 4], [cx, by - 6, 5]], C, fro + 9);
  const sort = fro % 3;
  if (sort) for (let i = 0; i < 5; i++) {
    const x = cx - 5 + ((hash(i, fro, 11) * 11) | 0), y = by - 9 + ((hash(i, fro, 12) * 7) | 0);
    if (P.get(x, y) >= 0) P.px(x, y, sort === 1 ? R.rod[1] : R.vitt[0]);
  }
}

// ---------------------------------------------------------------- bänk, korg, lykta
function bankP(P, x0, by) {            // 16 bred, sedd framifrån
  P.rect(x0 + 1, by - 11, 1, 8, R.mork[1]); P.rect(x0 + 14, by - 11, 1, 8, R.mork[2]);               // ryggstödets stolpar
  for (const y of [by - 11, by - 8]) { P.rect(x0, y, 16, 2, T[1]); P.rect(x0, y, 16, 1, T[0]); P.rect(x0 + 15, y, 1, 2, T[2]); P.px(x0 + 1, y + 1, T[3]); P.px(x0 + 14, y + 1, T[3]); }
  P.rect(x0, by - 5, 16, 2, T[0]); P.rect(x0, by - 5, 16, 1, R.papper[1]); P.rect(x0, by - 3, 16, 1, T[2]);   // sitsen
  P.rect(x0 + 5, by - 5, 1, 2, T[1]); P.rect(x0 + 10, by - 5, 1, 2, T[1]);
  for (const x of [x0 + 1, x0 + 13]) { P.rect(x, by - 2, 2, 3, R.mork[1]); P.px(x + 1, by, R.mork[2]); P.px(x, by - 2, R.mork[0]); }
  P.rect(x0, by - 6, 1, 2, R.mork[0]); P.rect(x0 + 15, by - 6, 1, 2, R.mork[1]);                       // armstöden
}
const KORG = [0x7cc070, R.gras[2], R.gras[3], R.gras[4]];
function korgP(P, cx, by, full) {
  for (let y = by - 9; y <= by; y++) {
    const hw = y > by - 3 ? 3 : 4;
    for (let x = -hw; x < hw; x++) P.px(cx + x, y, x === -hw ? KORG[0] : x >= hw - 2 ? KORG[3] : (x + hw) % 2 ? KORG[1] : KORG[2]);
  }
  P.rect(cx - 5, by - 10, 10, 2, R.metall[1]); P.rect(cx - 5, by - 10, 10, 1, R.metall[0]); P.rect(cx + 3, by - 9, 2, 1, R.metall[2]);
  P.rect(cx - 4, by - 5, 8, 1, R.gul[1]); P.px(cx - 4, by - 5, R.gul[0]); P.rect(cx + 2, by - 5, 2, 1, R.gul[2]);
  if (full) {
    P.rect(cx - 3, by - 13, 3, 3, R.vitt[0]); P.px(cx - 3, by - 11, R.vitt[2]); P.px(cx - 2, by - 14, R.vitt[1]);     // skrynkligt papper
    P.rect(cx, by - 14, 2, 4, R.rod[1]); P.rect(cx, by - 14, 2, 1, R.vitt[0]); P.px(cx + 1, by - 12, R.rod[2]);       // en mugg
    P.rect(cx + 2, by - 12, 2, 2, R.gul[1]); P.px(cx + 3, by - 11, R.gul[2]);
    P.px(cx + 5, by, R.vitt[0]); P.px(cx + 6, by, R.vitt[1]);                                                       // något har hamnat bredvid
  } else P.rect(cx - 4, by - 10, 8, 1, R.mork[2]);
}
// lyktstolpen: (cx, by) = foten, h = stolpens höjd. Lyktans glas ligger på (cx − 3, by − h − 9), 6 × 6.
function lyktaP(P, cx, by, h) {
  const M = R.mork;
  P.rect(cx - 1, by - h, 2, h, M[1]); P.rect(cx - 1, by - h, 1, h, M[0]);
  P.rect(cx - 3, by - 2, 6, 3, M[1]); P.rect(cx - 3, by - 2, 6, 1, M[0]); P.rect(cx + 1, by - 1, 2, 2, M[2]);
  P.rect(cx - 2, by - 4, 4, 2, M[1]); P.px(cx - 2, by - 4, M[0]); P.px(cx + 1, by - 3, M[2]);
  if (h > 14) { P.rect(cx - 2, by - h + 5, 4, 1, M[0]); P.rect(cx - 2, by - h + 6, 4, 1, M[2]); }
  const y = by - h - 10;
  P.rect(cx - 2, by - h - 2, 4, 2, M[1]); P.px(cx - 2, by - h - 2, M[0]);                    // hållaren
  P.rect(cx - 4, y, 8, 8, M[2]);                                                              // ramen
  P.rect(cx - 3, y + 1, 6, 6, R.lampaAv[0]); P.rect(cx - 3, y + 5, 6, 2, R.lampaAv[1]); P.rect(cx + 1, y + 1, 2, 4, R.lampaAv[1]);
  P.rect(cx - 1, y + 3, 2, 3, R.gul[1]); P.px(cx - 1, y + 2, R.gul[0]);                      // lågan
  P.rect(cx - 5, y - 1, 10, 1, M[1]); P.rect(cx - 5, y - 1, 4, 1, M[0]);                      // taket
  P.rect(cx - 3, y - 2, 6, 1, M[1]); P.px(cx - 3, y - 2, M[0]); P.rect(cx - 1, y - 3, 2, 1, M[1]); P.px(cx - 1, y - 4, R.gul[1]);
}

// ---------------------------------------------------------------- rabatten
const BLOM = [R.rod, R.gul, R.rosa, R.lila, R.bla, R.vitt];
function blommorP(P, cx, cy, fro, f) {
  // jorden med en kant av småsten
  for (let dy = -5; dy <= 5; dy++) for (let dx = -8; dx <= 7; dx++) {
    const d = (dx + 0.5) * (dx + 0.5) / 64 + dy * dy / 27;
    if (d > 1) continue;
    if (d > 0.68) { const i = Math.floor((Math.atan2(dy, dx + 0.5) + Math.PI) * 4.2); P.px(cx + dx, cy + dy, i % 2 ? (dx + dy < 0 ? R.sten[0] : R.sten[1]) : (dx + dy < 0 ? R.sten[1] : R.sten[2])); }
    else P.px(cx + dx, cy + dy, hash(dx, dy, 3) < 0.2 ? R.jord[3] : R.jord[2]);
  }
  const C = BLOM[fro % 6], C2 = BLOM[(fro + 1 + ((fro / 6) | 0)) % 6];
  [[-5, 0], [-2, -2], [1, 1], [4, -1], [-3, 2], [2, -3], [5, 2]].forEach(([dx, dy], i) => {
    const sv = (i + f) % 2 ? 0 : (i % 3 === 0 ? 1 : 0), c = i % 3 === 2 ? C2 : C, x = cx + dx, y = cy + dy;
    P.px(x, y, R.gras[3]); P.px(x, y - 1, R.gras[2]);
    const bx = x + sv, byy = y - 3;
    P.px(bx, byy - 1, c[0]); P.px(bx - 1, byy, c[0]); P.px(bx + 1, byy, c[1]); P.px(bx, byy + 1, c[c.length > 2 ? 2 : 1]); P.px(bx, byy, c === R.gul ? R.ora[1] : R.gul[0]);
  });
}

// ---------------------------------------------------------------- fontänen
// (cx, cy) = bassängens mitt, rx/ry = kantens radier. f = bildruta 0–3.
function fontanP(P, cx, cy, rx, ry, f) {
  const S = R.sten, V = R.vatten, vagg = rx > 11 ? 4 : 3, ped = Math.round(rx * 0.85);
  const ell = (x, y, a, b) => (x * x) / (a * a) + (y * y) / (b * b);
  // murens framsida
  for (let dy = 0; dy <= ry + vagg; dy++) for (let dx = -rx; dx <= rx; dx++) {
    if (ell(dx, Math.max(0, dy - vagg), rx + 0.4, ry + 0.4) > 1 || ell(dx, dy, rx + 0.4, ry + 0.4) <= 1) continue;
    const u = dx / rx; let c = u < -0.45 ? S[1] : u < 0.4 ? S[2] : S[3];
    if (((dx + rx) % 5) === 2 && dy > 1) c = mix(c, S[4], 0.5);
    P.px(cx + dx, cy + dy, c);
  }
  // kanten och vattnet
  for (let dy = -ry; dy <= ry; dy++) for (let dx = -rx; dx <= rx; dx++) {
    const e = ell(dx, dy, rx + 0.4, ry + 0.4);
    if (e > 1) continue;
    const inre = ell(dx, dy, rx - 1.6, ry - 1.6);
    if (inre > 1) { P.px(cx + dx, cy + dy, dy > ry * 0.3 ? S[1] : (dx + dy < -rx * 0.2 ? S[0] : S[1])); if (dy < 0 && ell(dx, dy + 1, rx - 1.6, ry - 1.6) <= 1) P.px(cx + dx, cy + dy, S[2]); continue; }
    let c = V[2];
    if (dy < -ry * 0.25 && ell(dx, dy - 1, rx - 1.6, ry - 1.6) > 1) c = V[3];        // kantens skugga i vattnet
    else if (dx + dy * 1.5 < -rx * 0.35) c = V[1];
    // ringar som vandrar utåt
    const rr = Math.sqrt(ell(dx, dy, rx - 2, ry - 2)), fas = (rr * 3 - f / 4 + 4) % 1;
    if (rr > 0.25 && fas < 0.16 && (dx + 99) % 3 !== 0) c = V[0];
    P.px(cx + dx, cy + dy, c);
  }
  // pelaren och skålen
  P.rect(cx - 2, cy - ped + 2, 4, ped - 1, S[1]); P.rect(cx - 2, cy - ped + 2, 1, ped - 1, S[0]); P.rect(cx + 1, cy - ped + 2, 1, ped - 1, S[3]);
  P.rect(cx - 3, cy - 1, 6, 2, S[2]); P.rect(cx - 3, cy - 1, 2, 1, S[0]);
  const bw = rx > 11 ? 6 : 4;
  P.rect(cx - bw, cy - ped, bw * 2, 2, S[1]); P.rect(cx - bw, cy - ped, bw * 2, 1, S[0]); P.rect(cx - bw + 1, cy - ped + 2, bw * 2 - 2, 1, S[2]); P.rect(cx + bw - 2, cy - ped + 1, 2, 1, S[3]);
  P.rect(cx - bw + 1, cy - ped - 1, bw * 2 - 2, 1, V[1]); P.px(cx - bw + 2, cy - ped - 1, V[0]);
  // strålen
  const jh = 4 + (f % 2);
  P.rect(cx - 1, cy - ped - jh, 2, jh - 1, V[0]); P.px(cx, cy - ped - jh + 1, R.vitt[0]);
  P.px(cx - 2, cy - ped - jh + (f % 2), V[0]); P.px(cx + 1 + (f % 2), cy - ped - jh - 1 + (f & 1), R.vitt[0]); P.px(cx - 1, cy - ped - jh - 1, R.vitt[0]);
  // vattnet som rinner över skålens kant
  for (const sx of [-bw, bw - 1, -Math.round(bw / 3), Math.round(bw / 3)]) for (let y = cy - ped + 2; y < cy + (Math.abs(sx) < bw - 1 ? 3 : 1); y++) {
    if (((y + f + sx + 40) % 4) < 2) P.px(cx + sx, y, ((y + f) % 4) === 0 ? R.vitt[0] : V[0]);
  }
  for (const sx of [-bw, bw - 1]) { P.px(cx + sx + (f % 2 ? -1 : 1), cy + 1, R.vitt[0]); P.px(cx + sx, cy + 2 - (f % 2), V[0]); }
}

// ---------------------------------------------------------------- dammen
const STRAND = mix(R.jord[2], R.gras[3], 0.5), STRAND2 = mix(R.jord[1], R.gras[2], 0.45);
function dammP(P, cx, cy, rx, ry, f) {
  const V = R.vatten;
  const kant = (dx, dy) => { const a = Math.atan2(dy, dx); return 1 + Math.sin(a * 3 + 0.6) * 0.07 + Math.sin(a * 5 + 2) * 0.05; };
  const e = (dx, dy, a, b) => Math.sqrt((dx * dx) / (a * a) + (dy * dy) / (b * b)) / kant(dx, dy);
  for (let dy = -ry - 2; dy <= ry + 2; dy++) for (let dx = -rx - 2; dx <= rx + 2; dx++) {
    const d = e(dx, dy, rx, ry);
    if (d > 1) continue;
    const dIn = e(dx, dy, rx - 1.6, ry - 1.6);
    if (dIn > 1) { P.px(cx + dx, cy + dy, dy < 0 ? STRAND : STRAND2); continue; }
    let c = V[2];
    if (e(dx, dy - 1.4, rx - 1.6, ry - 1.6) > 1) c = V[3];                        // strandbrinkens skugga
    else if (e(dx, dy + 1.2, rx - 1.6, ry - 1.6) > 1) c = V[1];                   // ljusare mot den nedre kanten
    else if (dx * 0.6 + dy < -ry * 0.45) c = mix(V[2], V[1], 0.5);
    // korta vågstreck
    const h = hash((dx + 40) >> 2, dy + 40, 5);
    if (h < 0.13 && ((dx + 40 + f * 2) & 3) < 3 && dIn < 0.8) c = ((dx + 40 + f * 2) & 3) === 0 ? V[0] : V[1];
    P.px(cx + dx, cy + dy, c);
  }
}
function nackros(P, x, y, blomma) {
  P.rect(x, y, 4, 2, R.gras[1]); P.rect(x + 1, y - 1, 2, 1, R.gras[0]); P.rect(x + 1, y + 2, 2, 1, R.gras[3]); P.px(x + 3, y + 1, R.gras[3]); P.px(x + 2, y, R.gras[3]);
  if (blomma) { P.px(x + 1, y, R.rosa[0]); P.px(x + 1, y - 1, R.vitt[0]); P.px(x, y, R.rosa[1]); P.px(x + 1, y + 1, R.gul[1]); }
}
const ankBild = (f) => bildAv('dekor-anka' + f, 11, 10, (P) => {
  // en liten gul anka som simmar åt höger
  P.rect(2, 5, 6, 3, R.gul[1]); P.rect(1, 6, 1, 1, R.gul[1]); P.rect(2, 5, 4, 1, R.gul[0]); P.rect(3, 8 - 0, 5, 1, R.gul[2]); P.px(1, 5 - (f % 2), R.gul[0]);
  P.rect(6, 2, 3, 3, R.gul[1]); P.rect(6, 2, 2, 1, R.gul[0]); P.px(7, 3, R.mork[3]); P.rect(9, 3, 1, 1, R.ora[1]); P.px(9, 4, R.ora[2]);
  P.px(4, 6, R.gul[2]); P.px(5, 7, R.gul[2]);
});
function vassP(P, x, y) {
  P.rect(x, y - 7, 1, 8, R.gras[3]); P.rect(x + 2, y - 5, 1, 6, R.gras[2]); P.rect(x - 2, y - 4, 1, 5, R.gras[3]);
  P.rect(x, y - 9, 1, 3, T[3]); P.px(x, y - 9, T[2]); P.rect(x + 2, y - 7, 1, 2, T[3]);
}

// ---------------------------------------------------------------- flaggstången
const VIMPEL = [R.rod, R.bla, R.gul, R.mynta, R.lila, R.ora];
function flaggaP(P, cx, by, h, fro, f) {
  const C = VIMPEL[fro % VIMPEL.length], topp = by - h;
  P.rect(cx - 3, by - 1, 6, 2, R.sten[1]); P.rect(cx - 3, by - 1, 6, 1, R.sten[0]); P.rect(cx + 1, by, 2, 1, R.sten[3]);
  P.rect(cx - 1, topp + 3, 2, h - 4, R.vitt[1]); P.rect(cx - 1, topp + 3, 1, h - 4, R.vitt[0]); P.px(cx, by - 2, R.vitt[2]);
  // vimpeln
  const len = h > 20 ? 10 : 8, hh = 3;
  for (let i = 0; i < len; i++) {
    const half = Math.round(hh * (1 - i / len) + 0.3), dy = Math.round(Math.sin(i * 0.8 - f * Math.PI / 2) * (0.4 + i / len) * 1.2);
    for (let j = -half; j <= half; j++) {
      let c = j === -half && half > 0 ? C[0] : j === half && half > 0 ? C[2] : C[1];
      if (j === 0 && half > 0 && i > 0 && i < len - 2) c = R.vitt[0];          // en gräddvit rand
      P.px(cx + 1 + i, topp + 4 + hh + j + dy, c);
    }
  }
  // knoppen (topplampan)
  P.rect(cx - 1, topp, 3, 3, R.gul[1]); P.px(cx - 1, topp, R.gul[0]); P.px(cx, topp, R.gul[0]); P.px(cx + 1, topp + 2, R.gul[2]);
}

// ---------------------------------------------------------------- ljusslingan
const SLINGA = [R.rod, R.gul, R.mynta, R.bla, R.rosa];
// lampornas lägen relativt bildens övre vänstra hörn. h = stolparnas höjd, by = marken
function slingLagen(h, by) {
  const ut = [], y0 = by - h + 1;
  for (let i = 0; i < 5; i++) { const u = (i + 1) / 6; ut.push([Math.round(5 + 13 * u), Math.round(y0 + 1 + 7 * 4 * u * (1 - u))]); }
  return ut;
}
function slingaP(P, by, h) {
  for (const x of [4, 18]) {
    P.rect(x, by - h, 2, h + 1, T[1]); P.rect(x, by - h, 1, h + 1, T[0]); P.rect(x + 1, by - h + 2, 1, h - 1, T[2]); P.px(x + 1, by, T[3]);
    P.rect(x - 1, by, 4, 1, T[2]); P.px(x, by - h - 1, R.gul[1]); P.px(x + 1, by - h - 1, R.gul[2]);
  }
  const y0 = by - h + 1;
  for (let x = 6; x < 18; x++) { const u = (x - 5) / 13; P.px(x, Math.round(y0 + 7 * 4 * u * (1 - u)), R.mork[1]); }
  slingLagen(h, by).forEach(([x, y], i) => { const c = SLINGA[i % 5]; P.px(x, y, mix(c[1], R.lampaAv[1], 0.35)); P.px(x, y + 1, mix(c[2], R.lampaAv[2], 0.35)); });
}

// ---------------------------------------------------------------- statyn av Pip
const BRONS = [0xf8dc78, 0xe0b040, 0xb48428, 0x80581c];
function statyP(P, cx, by, sockel) {
  const S = R.sten, B = BRONS, sy = by - sockel;         // sy = sockelns överkant
  // sockeln
  P.rect(cx - 5, sy, 10, sockel + 1, S[1]); P.rect(cx - 5, sy, 1, sockel + 1, S[0]); P.rect(cx + 3, sy, 2, sockel + 1, S[3]);
  P.rect(cx - 6, sy, 12, 2, S[1]); P.rect(cx - 6, sy, 12, 1, S[0]); P.rect(cx + 4, sy + 1, 2, 1, S[2]);
  P.rect(cx - 6, by - 1, 12, 2, S[2]); P.rect(cx - 6, by - 1, 12, 1, S[1]); P.rect(cx + 3, by, 3, 1, S[3]);
  if (sockel > 6) { P.rect(cx - 2, sy + 4, 4, 2, B[1]); P.rect(cx - 2, sy + 4, 4, 1, B[0]); }
  // kroppen (katten sitter, sedd framifrån)
  const k = sy - 1;
  for (let y = k - 8; y <= k; y++) { const hw = y > k - 2 ? 5 : y < k - 6 ? 3 : 4; for (let x = -hw; x < hw; x++) P.px(cx + x, y, x < -hw + 2 ? B[0] : x >= hw - 2 ? B[2] : B[1]); }
  P.rect(cx - 1, k - 6, 2, 5, B[0]);                                              // den ljusa magen
  P.rect(cx - 4, k - 1, 3, 2, B[0]); P.rect(cx + 1, k - 1, 3, 2, B[1]); P.px(cx - 1, k, B[3]); P.px(cx, k, B[3]);   // tassarna
  P.px(cx + 5, k - 1, B[2]); P.px(cx + 6, k - 2, B[2]); P.px(cx + 6, k - 3, B[1]); P.px(cx + 6, k - 4, B[1]); P.px(cx + 5, k - 5, B[1]);   // svansen
  // huvudet
  const hy = k - 15;
  for (let y = 0; y < 8; y++) { const hw = y === 0 || y === 7 ? 4 : 6 - (y === 1 || y === 6 ? 1 : 0); for (let x = -hw; x < hw; x++) P.px(cx + x, hy + y, x < -hw + 2 || y === 0 ? B[0] : x >= hw - 2 || y === 7 ? B[2] : B[1]); }
  // öronen
  P.px(cx - 5, hy - 3, B[0]); P.rect(cx - 5, hy - 2, 2, 1, B[0]); P.rect(cx - 5, hy - 1, 3, 1, B[0]);
  P.px(cx + 4, hy - 3, B[1]); P.rect(cx + 3, hy - 2, 2, 1, B[1]); P.rect(cx + 2, hy - 1, 3, 1, B[2]);
  // kepsen
  P.rect(cx - 3, hy - 2, 6, 2, B[1]); P.rect(cx - 3, hy - 2, 4, 1, B[0]); P.rect(cx - 5, hy, 10, 1, B[2]); P.rect(cx - 6, hy + 1, 7, 1, B[3]);
  // ansiktet
  P.px(cx - 3, hy + 3, B[3]); P.px(cx + 2, hy + 3, B[3]); P.px(cx - 3, hy + 2, B[3]); P.px(cx + 2, hy + 2, B[3]);
  P.px(cx - 1, hy + 5, B[3]); P.px(cx, hy + 5, B[3]); P.px(cx - 2, hy + 6, B[2]); P.px(cx + 1, hy + 6, B[3]);
  P.px(cx - 4, hy + 2, 0xfff0b0);                                                 // en blänk
}

// ---------------------------------------------------------------- SPRITES
// gemensamt: bilden läggs på (x − 4, y − hojd). by = markens rad i bilden (hojd + 13 för en ruta).
const enkel = (id, hojd, skugga, f, ikonF) => ({
  fot: [1, 1], hojd,
  rita(g, x, y, t, L = {}) {
    if (skugga) markskugga(g, x + 8, y + 14, skugga[0], skugga[1]);
    const v = f.variant ? f.variant(L, t) : '';
    lagg(g, bildAv('dekor-' + id + v, 24, hojd + 18, (P) => f(P, 12, hojd + 14, L, t)), x - 4, y - hojd);
  },
  ikon() { return ikonAv(id, 24, 40, (P) => (ikonF || f)(P, 12, 36, { fro: 0 }, 0)); },
});
const medVariant = (f, variant) => Object.assign(f, { variant });
const BL = 0xffd890;
const LAMPFARG = [0xff6a5a, 0xffe070, 0x7af0b0, 0x70b8ff, 0xff90c8];

export const SPRITES = {
  bank: enkel('bank', 0, [8, 2], (P, cx, by) => bankP(P, cx - 8, by)),
  korg: enkel('korg', 2, [5, 2], medVariant((P, cx, by, L) => korgP(P, cx, by, L.full), (L) => (L.full ? 'f' : 't'))),
  lykta: {
    ...enkel('lykta', 28, [4, 2], (P, cx, by) => lyktaP(P, cx, by, 30), (P, cx, by) => lyktaP(P, cx, by, 11)),
    lampor(g, x, y, t) {
      const gx = x + 5, gy = y - 28 + 3;                        // glasets övre vänstra hörn
      punkt(g, gx, gy, R.lampaPa[2], 6, 6); punkt(g, gx, gy, R.lampaPa[1], 6, 4); punkt(g, gx + 1, gy + 1, R.lampaPa[0], 4, 3);
      g.globalAlpha = 0.5 + 0.12 * Math.sin(t * 5);
      punkt(g, gx - 2, gy + 2, R.lampaPa[2], 1, 2); punkt(g, gx + 7, gy + 2, R.lampaPa[2], 1, 2); punkt(g, gx + 2, gy + 7, R.lampaPa[2], 2, 1);
      g.globalAlpha = 1;
    },
    ljus(t) { const s = 0.94 + 0.06 * Math.sin(t * 5); return [[8, 13, 30, BL, s], [8, 12, 15, BL, 0.7 * s], [8, -22, 11, 0xffe6a8, 0.9]]; },
  },
  trad: {
    ...enkel('trad', 22, [8, 3], medVariant((P, cx, by, L) => tradP(P, cx, by - 1, L.fro | 0, false), (L) => (((L.fro | 0) % 9) + 9) % 9), (P, cx, by) => tradP(P, cx, by, 0, true)),
  },
  gran: enkel('gran', 24, [7, 2], medVariant((P, cx, by, L) => granP(P, cx, by - 1, L.fro | 0, false), (L) => (((L.fro | 0) % 3) + 3) % 3), (P, cx, by) => granP(P, cx, by, 0, true)),
  korsbar: {
    ...enkel('korsbar', 22, [8, 3], medVariant((P, cx, by, L) => korsbarP(P, cx, by - 1, L.fro | 0, false), (L) => (((L.fro | 0) % 4) + 4) % 4), (P, cx, by) => korsbarP(P, cx, by, 0, true)),
    rita(g, x, y, t, L = {}) {
      markskugga(g, x + 8, y + 14, 8, 3);
      const fro = (((L.fro | 0) % 4) + 4) % 4;
      // blomblad som har fallit och två som singlar ner
      punkt(g, x + 2, y + 13, R.rosa[0]); punkt(g, x + 13, y + 15, R.rosa[1]); punkt(g, x + 5, y + 15, R.rosa[1]);
      lagg(g, bildAv('dekor-korsbar' + fro, 24, 40, (P) => korsbarP(P, 12, 35, fro, false)), x - 4, y - 22);
      for (let i = 0; i < 2; i++) {
        const p = ((t * 0.22 + i * 0.5 + fro * 0.13) % 1 + 1) % 1;
        punkt(g, x + 3 + i * 9 + Math.round(Math.sin(p * 9 + i) * 2), y - 6 + Math.round(p * 20), i ? R.rosa[1] : R.rosa[0]);
      }
    },
  },
  buske: enkel('buske', 0, [7, 2], medVariant((P, cx, by, L) => buskeP(P, cx, by, L.fro | 0), (L) => (((L.fro | 0) % 9) + 9) % 9)),
  blommor: enkel('blommor', 0, null, medVariant((P, cx, by, L, t) => blommorP(P, cx, by - 6, L.fro | 0, ruta(t, 2, 0.6)), (L, t) => ((((L.fro | 0) % 12) + 12) % 12) + '_' + ruta(t, 2, 0.6)), (P, cx, by) => blommorP(P, cx, by - 6, 0, 0)),
  fontan: {
    fot: [2, 2], hojd: 12,
    rita(g, x, y, t) {
      markskugga(g, x + 17, y + 28, 15, 4);
      const f = ruta(t, 4, 1.5);
      lagg(g, bildAv('dekor-fontan' + f, 40, 46, (P) => fontanP(P, 20, 29, 14, 8, f)), x - 4, y - 12);
    },
    lampor(g, x, y, t) {
      // lamporna under vattnet och glittret i strålen
      const cx = x + 16, cy = y + 17, f = ruta(t, 4, 1.5);
      [[-9, 2], [-4, 5], [4, 5], [9, 2], [-7, -3], [7, -3]].forEach(([dx, dy], i) => {
        punkt(g, cx + dx, cy + dy, (i + f) % 3 ? 0xa8f0ff : 0xffffff, 2, 1);
        g.globalAlpha = 0.5; punkt(g, cx + dx - 1, cy + dy, 0x7ad8ff, 4, 1); punkt(g, cx + dx, cy + dy - 1, 0x7ad8ff, 2, 3); g.globalAlpha = 1;
        punkt(g, cx + dx, cy + dy, (i + f) % 3 ? 0xc8f8ff : 0xffffff, 2, 1);
      });
      punkt(g, cx - 1, cy - 17 - (f % 2), 0xe8fcff, 2, 3); punkt(g, cx - 2 + (f % 2) * 3, cy - 19, 0xffffff);
      punkt(g, cx - 5, cy - 13, 0xc8f8ff, 10, 1);
    },
    ljus(t) { const s = 0.9 + 0.1 * Math.sin(t * 3); return [[16, 19, 24, 0x3c98e0, 0.6 * s], [16, 3, 9, 0xbfeaff, 0.5]]; },
    ikon() { return ikonAv('fontan', 24, 30, (P) => fontanP(P, 12, 18, 10, 5, 0)); },
  },
  damm: {
    fot: [2, 2], hojd: 2,
    rita(g, x, y, t) {
      const f = ruta(t, 2, 0.5);
      lagg(g, bildAv('dekor-damm' + f, 40, 36, (P) => { dammP(P, 20, 19, 15, 11, f); nackros(P, 9, 21, true); nackros(P, 25, 24, false); nackros(P, 14, 11, false); nackros(P, 28, 14, true); }, { kontur: false }), x - 4, y - 2);
      lagg(g, bildAv('dekor-vass', 9, 12, (P) => vassP(P, 4, 10)), x + 25, y);
      lagg(g, bildAv('dekor-vass', 9, 12, (P) => vassP(P, 4, 10)), x - 2, y + 15, true);
      // ankan simmar runt
      const a = t * 0.45, ax = x + 16 + Math.cos(a) * 7, ay = y + 16 + Math.sin(a) * 4, gupp = ruta(t, 2, 1.2);
      g.globalAlpha = 0.35; punkt(g, ax - 4, ay + 1, R.vatten[0], 8, 1); g.globalAlpha = 1;
      lagg(g, ankBild(gupp), ax - 5, ay - 8, Math.sin(a) > 0);
    },
    lampor(g, x, y, t) {
      // eldflugor över vattnet
      for (let i = 0; i < 4; i++) {
        const p = t * 0.5 + i * 1.7, fx = x + 16 + Math.sin(p * 0.9 + i) * 11, fy = y + 9 + Math.cos(p * 1.3 + i * 2) * 6;
        if (Math.sin(p * 3) < -0.3) continue;
        g.globalAlpha = 0.4; punkt(g, fx - 1, fy, 0xe8ff80, 3, 1); punkt(g, fx, fy - 1, 0xe8ff80, 1, 3); g.globalAlpha = 1;
        punkt(g, fx, fy, 0xf8ffc0);
      }
    },
    ljus() { return [[16, 14, 16, 0xa8d070, 0.3]]; },
    ikon() { return ikonAv('damm', 24, 24, (P) => { dammP(P, 12, 12, 10, 7, 0); nackros(P, 5, 12, true); nackros(P, 14, 14, false); }); },
  },
  flagga: {
    fot: [1, 1], hojd: 30,
    rita(g, x, y, t, L = {}) {
      markskugga(g, x + 8, y + 14, 4, 2);
      const f = ruta(t, 4, 1.4), fro = (((L.fro | 0) % 6) + 6) % 6;
      lagg(g, bildAv('dekor-flagga' + fro + '_' + f, 28, 48, (P) => flaggaP(P, 12, 44, 43, fro, f)), x - 4, y - 30);
    },
    lampor(g, x, y, t) {
      const gx = x + 7, gy = y - 29;
      punkt(g, gx, gy, R.lampaPa[1], 3, 3); punkt(g, gx, gy, R.lampaPa[0], 2, 2);
      g.globalAlpha = 0.45 + 0.25 * Math.sin(t * 4);
      punkt(g, gx - 1, gy + 1, R.lampaPa[2], 5, 1); punkt(g, gx + 1, gy - 1, R.lampaPa[2], 1, 5);
      g.globalAlpha = 1;
    },
    ljus() { return [[8, -27, 12, 0xffe6a8, 1], [8, -20, 16, 0xffe6a8, 0.5], [8, 13, 14, BL, 0.4]]; },
    ikon() { return ikonAv('flagga', 24, 30, (P) => flaggaP(P, 8, 26, 21, 0, 1)); },
  },
  slinga: {
    fot: [1, 1], hojd: 18,
    rita(g, x, y) {
      markskugga(g, x + 1, y + 15, 3, 1); markskugga(g, x + 15, y + 15, 3, 1);
      lagg(g, bildAv('dekor-slinga', 24, 36, (P) => slingaP(P, 32, 24)), x - 4, y - 18);
    },
    lampor(g, x, y, t) {
      const steg = Math.floor(t * 3);
      slingLagen(24, 32).forEach(([lx, ly], i) => {
        const px = x - 4 + lx, py = y - 18 + ly, c = LAMPFARG[i % 5], stark = (i + steg) % 3 !== 0;
        g.globalAlpha = stark ? 0.55 : 0.3; punkt(g, px - 1, py, c, 3, 2); punkt(g, px, py - 1, c, 1, 4); g.globalAlpha = 1;
        punkt(g, px, py, stark ? mix(c, 0xffffff, 0.6) : c); punkt(g, px, py + 1, c);
      });
    },
    ljus(t) {
      const steg = Math.floor(t * 3);
      return [[8, 12, 20, 0xffc890, 0.75], ...slingLagen(24, 32).map(([lx, ly], i) => [lx - 4, ly - 18, 6, LAMPFARG[i % 5], (i + steg) % 3 !== 0 ? 0.9 : 0.5])];
    },
    ikon() { return ikonAv('slinga', 24, 24, (P) => slingaP(P, 21, 18)); },
  },
  staty: enkel('staty', 20, [7, 2], (P, cx, by) => statyP(P, cx, by, 9), (P, cx, by) => statyP(P, cx, by, 3)),
};
