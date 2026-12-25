// Parkens dekor, del 2 (Drömgården-stilen, se GRAFIK.md): häck, solrosor, pumpor, fågelbad, rosenbåge, ballongbåge,
// karusellhäst, parkklocka, lekplats och speldosa, och temaområdenas dekor: piratflagga, skattkista, spökgravsten,
// kvistlykta, rymdkupol, antenn, julgran och snögubbe.
// Samma mått som i dekor.js: bilden är fotytan + 4 punkter på var sida och läggs på (x − 4, y − hojd). by = markens rad.
import { R, A, HUD, bildAv, lagg, markskugga, punkt, ruta } from './hjalp.js';

const mix = (a, b, t) => A().mix(a, b, t);
const hash = (x, y, s = 0) => A().hash(x, y, s);
const T = R.tra, S = R.sten, M = R.mork, G = R.gras;
const GULD = [0xfff0a0, 0xf4cc58, 0xcf9630, 0x94601e];
const BL = 0xffd890;
const varv = (n, m) => (((n | 0) % m) + m) % m;
const brak = (n) => ((n % 1) + 1) % 1;

// ---------------------------------------------------------------- hjälpare
const ikoner = new Map();
function ikonAv(nyckel, f) {                                    // motivet ritas i 40 × 44 med foten på (20, 38) och beskärs till 24 × 24
  let c = ikoner.get(nyckel);
  if (c) return c;
  const w = 40, h = 44, P = A().Pix(w, h); f(P, 20, 38); P.kontur();
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (P.get(x, y) >= 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  c = document.createElement('canvas'); c.width = 24; c.height = 24;
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  c.getContext('2d').drawImage(P.canvas(), x0, y0, bw, bh, (24 - bw) >> 1, (24 - bh) >> 1, bw, bh);
  ikoner.set(nyckel, c);
  return c;
}
const suddaUnder = (P, y0) => { for (let y = y0; y < P.h; y++) for (let x = 0; x < P.w; x++) P.d[y * P.w + x] = -1; };
// en bild ur textrader: varje tecken slås upp i pal ('.' = tomt)
function karta(P, x, y, rader, pal) {
  rader.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (pal[r[i]] != null) P.px(x + i, y + j, pal[r[i]]); });
}
// textrader i ett material: ljus kant upptill, skugga nertill och till höger
function relief(P, x, y, rader, tecken, C) {
  const pa = (i, j) => rader[j] && rader[j][i] && rader[j][i] !== '.';
  rader.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === tecken) P.px(x + i, y + j, !pa(i, j - 1) ? C[0] : !pa(i, j + 1) ? C[3] : !pa(i, j + 2) || !pa(i + 1, j) ? C[2] : C[1]); });
}
// en kula: C = ramp med minst 3 toner
function klot(P, cx, cy, rx, ry, C) {
  for (let dy = -Math.ceil(ry); dy <= ry; dy++) for (let dx = -Math.ceil(rx); dx <= rx; dx++) {
    const u = dx / (rx + 0.35), v = dy / (ry + 0.35);
    if (u * u + v * v > 1) continue;
    const s = u * 0.55 + v * 0.83;
    P.px(cx + dx, cy + dy, s < -0.55 ? C[0] : s < 0.3 ? C[1] : s < 0.72 || C.length < 4 ? C[2] : C[3]);
  }
}
// en stående cylinder: x0 … x0 + w − 1
function pelare(P, x0, y0, w, h, C) {
  for (let i = 0; i < w; i++) { const u = (i + 0.5) / w; P.rect(x0 + i, y0, 1, h, u < 0.2 ? C[0] : u < 0.55 ? C[1] : u < 0.82 ? C[2] : C[3]); }
}
// stensockel med list upptill och nertill. sy = överkant, by = marken, b = halva bredden
function sockelP(P, cx, sy, by, b) {
  pelare(P, cx - b + 1, sy + 2, b * 2 - 2, by - sy - 2, S);
  P.rect(cx - b, sy, b * 2, 2, S[1]); P.rect(cx - b, sy, b * 2, 1, S[0]); P.rect(cx + b - 2, sy + 1, 2, 1, S[2]);
  P.rect(cx - b + 1, sy + 2, b * 2 - 2, 1, S[3]);
  P.rect(cx - b, by - 1, b * 2, 2, S[2]); P.rect(cx - b, by - 1, b * 2 - 2, 1, S[1]); P.rect(cx + b - 3, by, 3, 1, S[3]);
}
function glimt(g, x, y, c, al = 0.5) {                          // en liten lampa med ett svagt kors runt
  g.globalAlpha = al; punkt(g, x - 1, y, c, 3, 1); punkt(g, x, y - 1, c, 1, 3); g.globalAlpha = 1; punkt(g, x, y, mix(c, 0xffffff, 0.65));
}
function stjarnglitter(g, x, y, p) {                            // p 0–1: ett glitter som växer och försvinner
  if (p > 0.5) return;
  if (p > 0.12 && p < 0.38) { punkt(g, x - 1, y, 0xfff8d0, 3, 1); punkt(g, x, y - 1, 0xfff8d0, 1, 3); }
  punkt(g, x, y, 0xffffff);
}

// ---------------------------------------------------------------- häcken
// Fyller rutans hela bredd, så att nästa häckruta fortsätter utan skarv.
function hackP(P, x0, by, h, fro) {
  const C = [0xb4dc66, 0x78b44a, 0x539640, 0x387638, 0x285c34, 0x1e4630], topp = by - h, vik = topp + 6;   // vik = ovansidans framkant
  for (let y = topp; y <= by; y++) for (let i = 0; i < 16; i++) {
    const v = (i & 7) < 4 ? [1, 0, 0, 1][i & 3] : [1, 1, 0, 0][i & 3];                              // klippta löv: kanterna buktar i mönster om 8
    if (y < topp + v) continue;
    const kant = vik + 1 - v, rad = (y - kant) >> 1, k = (i + (rad & 1) * 2 + ((rad >> 1) & 1)) & 3, o = hash(i >> 1, y >> 1, fro);
    let s;
    if (y < kant) s = y === topp + v ? 1 : o < 0.22 ? 0 : o > 0.72 ? 2 : 1;                         // ovansidan i solen
    else if (y === kant) s = i % 5 === 4 ? 1 : 0;                                                   // den ljusa framkanten
    else if (y === kant + 1) s = 5;                                                                 // skuggan under den
    else { s = y > by - 3 ? 4 : 3; if ((y - kant) % 2 === 0 && k === 1) s -= y > by - 3 ? 1 : 2; else if ((y - kant) % 2 === 0 && k === 2) s--; else if ((y - kant) % 2 && k === 2) s++; if (y === by) s = 5; }   // framsidan: små löv
    P.px(x0 + i, y, C[s]);
  }
  const n = varv(fro, 4);                                                                           // några rutor blommar lite
  for (let i = 0; i < n; i++) {
    const x = x0 + 2 + ((hash(i, fro, 21) * 12) | 0), y = topp + 2 + ((hash(i, fro, 22) * (h - 6)) | 0);
    P.px(x, y, R.vitt[0]); P.px(x + 1, y, R.vitt[1]); P.px(x, y + 1, R.rosa[0]);
  }
}

// ---------------------------------------------------------------- solrosorna
function solrosP(P, x, y, topp, sv) {                            // (x, y) = roten, blomman på (x + sv, topp)
  for (let j = topp + 3; j <= y; j++) { const xx = x + Math.round(sv * (y - j) / (y - topp)); P.px(xx, j, G[2]); P.px(xx + 1, j, G[4]); }
  const hx = x + sv, m = Math.round((topp + 4 + y) / 2);
  const blad = (bx, by2, d) => { P.px(bx, by2 + 1, G[3]); P.rect(d < 0 ? bx - 2 : bx + 1, by2, 2, 2, G[2]); P.rect(d < 0 ? bx - 2 : bx + 1, by2, 2, 1, G[1]); P.px(bx + d * 3, by2, G[1]); };
  if (y - topp > 9) { blad(x, m, -1); blad(x + 1, m + 2, 1); } else blad(x + 1, m + 1, 1);
  karta(P, hx - 4, topp - 4, [
    '..a.a.a..',
    '.aabababc',
    'aabbdbbbc',
    '.abdeddb.',
    'aadeeedbc',
    '.bdeeefb.',
    'abbdffbcc',
    '.bcbcbcc.',
    '..c.c.c..'], { a: R.gul[0], b: R.gul[1], c: R.gul[2], d: T[2], e: T[3], f: T[4] });
}
function solrosorP(P, cx, by, fro, f, liten) {
  // låga blad vid foten
  for (let i = -7; i < 7; i++) { const h = [1, 2, 4, 3, 2, 3, 5][(i + 7) % 7]; for (let j = 0; j < h; j++) P.px(cx + i, by - j, j === h - 1 ? G[1] : i % 3 ? G[2] : G[3]); }
  const k = liten ? 0.62 : 1;
  const sort = [[[4, 22], [-5, 17], [1, 11]], [[-4, 23], [5, 17], [-1, 11]], [[0, 24], [-5, 14], [5, 16]]][varv(fro, 3)];
  sort.forEach(([dx, h], i) => solrosP(P, cx + dx - 1, by - (i === 2 ? 0 : 1), by - Math.round(h * k) - (liten ? 1 : 0), (i + f) % 2 ? 0 : (dx > 0 ? 1 : -1)));
}

// ---------------------------------------------------------------- pumporna
const PUMPA = [0xffc070, 0xf09440, 0xd87030, 0xa44a26, 0x74301e], PUMPA2 = [0xffd890, 0xf0b050, 0xd08838, 0x9c5c28, 0x74401e];
function pumpaP(P, cx, by, rx, ry, C = PUMPA) {                  // by = undersidan
  const cy = by - ry;
  for (let dy = -ry; dy <= ry; dy++) for (let dx = -rx; dx <= rx; dx++) {
    const u = dx / (rx + 0.4), v = dy / (ry + 0.4);
    if (Math.pow(Math.abs(u), 2.3) + Math.pow(Math.abs(v), 2.3) > 1) continue;
    let s = u * 0.6 + v * 0.75; s = s < -0.5 ? 0 : s < 0.2 ? 1 : s < 0.68 ? 2 : 3;
    // klyftorna: bågar som buktar utåt
    const q = u / Math.max(0.1, Math.sqrt(Math.max(0, 1 - v * v)));
    if (Math.abs(Math.abs(q) - 0.42) < 0.55 / rx && Math.abs(v) < 0.9) s++;
    P.px(cx + dx, cy + dy, C[Math.min(4, s)]);
  }
  P.rect(cx - 1, by - ry * 2 - 2, 2, 3, G[3]); P.px(cx - 1, by - ry * 2 - 2, G[1]); P.px(cx - 1, by - ry * 2 - 1, G[2]); P.px(cx + 1, by - ry * 2 - 3, G[2]);
}
const PUMPANSIKTE = [[-3, -1], [-2, -2], [-2, -1], [2, -2], [2, -1], [3, -1], [-3, 1], [-2, 2], [-1, 2], [-1, 3], [0, 2], [1, 2], [1, 3], [2, 2], [3, 1]];
function pumporP(P, cx, by, fro) {
  const v = varv(fro, 2);
  pumpaP(P, cx + (v ? -1 : 1), by - 7, 5, 4);
  pumpaP(P, cx + 5, by - 1, 4, 4, v ? PUMPA : PUMPA2);
  pumpaP(P, cx - 3, by, 6, 5);
  P.rect(cx + 6, by - 11, 3, 2, G[2]); P.rect(cx + 6, by - 11, 2, 1, G[1]); P.px(cx + 8, by - 10, G[3]);   // ett blad
  PUMPANSIKTE.forEach(([dx, dy]) => P.px(cx - 3 + dx, by - 5 + dy, PUMPA[4]));
}

// ---------------------------------------------------------------- fågelbadet
function badP(P, cx, by, h, f) {                                 // h = skålens höjd över marken
  const V = R.vatten, cy = by - h;
  sockelP(P, cx, by - 3, by, 5);
  pelare(P, cx - 2, cy + 4, 4, h - 7, S); P.rect(cx - 3, by - 5, 6, 2, S[1]); P.rect(cx - 3, by - 5, 3, 1, S[0]); P.rect(cx + 1, by - 5, 2, 2, S[2]);
  P.rect(cx - 3, cy + 7, 6, 1, S[0]); P.px(cx + 2, cy + 7, S[2]);
  // skålens undersida
  for (let j = 0; j < 5; j++) { const hw = [9, 8, 7, 5, 3][j]; for (let x = -hw; x < hw; x++) { const u = x / hw; P.px(cx + x, cy + j, u < -0.5 ? S[1] : u < 0.35 ? S[2] : S[3]); } }
  // kanten och vattnet
  for (let dy = -3; dy <= 2; dy++) for (let dx = -9; dx < 9; dx++) {
    const u = (dx + 0.5) / 9, v = (dy + 0.5) / 3; if (u * u + v * v > 1.02) continue;
    const iu = (dx + 0.5) / 7.4, iv = (dy + 0.5) / 2;
    if (iu * iu + iv * iv > 1) P.px(cx + dx, cy + dy, dx < 4 ? S[0] : S[1]);
    else P.px(cx + dx, cy + dy, dy === -2 ? V[3] : (dx + f * 2 + dy * 3 + 40) % 7 < 2 ? V[0] : dx < -1 ? V[1] : V[2]);
  }
}
const FAGLAR = [[R.bla, R.gul], [R.rod, R.vitt], [R.gul, R.vitt], [R.mynta, R.gul]];
const fagelBild = (fro, lage) => bildAv('dekorB-fagel' + fro + lage, 13, 12, (P) => {
  const [K, B] = FAGLAR[fro], d = lage === 1 ? 2 : 0;            // tittar åt vänster. lage 0 sitter, 1 dricker, 2 vingarna uppe
  P.rect(4, 5, 5, 3, K[1]); P.rect(5, 5, 4, 1, K[0]); P.rect(4, 7, 4, 2, B[1]); P.px(8, 7, K[2]); P.px(8, 8, B[2]);
  P.rect(9, 5, 2, 1, K[2]); P.px(10, 4, K[2]); P.px(9, 6, K[2]);                         // stjärten
  P.rect(3, 2 + d, 4, 3, K[1]); P.rect(3, 2 + d, 3, 1, K[0]); P.px(3, 4 + d, B[1]); P.px(4, 4 + d, B[0]);
  P.px(4, 3 + d, M[3]); P.px(2, 3 + d, R.ora[1]);
  if (lage === 2) { P.rect(6, 2, 2, 3, K[2]); P.px(7, 1, K[2]); P.px(8, 2, K[2]); P.px(8, 1, K[1]); } else P.rect(6, 6, 3, 1, K[2]);
  P.px(5, 9, R.ora[2]); P.px(7, 9, R.ora[2]);
});

// ---------------------------------------------------------------- rosenbågen
const ROSOR = [R.rosa, R.rod, R.gul, [0xffffff, 0xfff0e8, 0xf0ccc0, 0xc89c98]];
function rosbageP(P, cx, by, h, fro) {                           // h = från marken till bågens topp
  const V = [R.vitt[0], R.vitt[1], R.vitt[2], 0xb0a088], r = 7, my = by - h + r;
  const bage = (oy, C) => {
    for (let y = my + oy; y <= by + oy; y++) for (const sx of [-8, 6]) { P.px(cx + sx, y, C[0]); P.px(cx + sx + 1, y, C[1]); }
    for (let dy = -r - 1; dy < 0; dy++) for (let dx = -r - 1; dx <= r; dx++) { const d = Math.hypot(dx + 0.5, dy + 0.5); if (d <= r + 1 && d > r - 1) P.px(cx + dx, my + dy + oy, d > r ? C[0] : C[1]); }
  };
  // den bakre bågen och tvärslåarna ger djup
  bage(-3, [V[2], V[3]]);
  for (let y = my + 1; y < by - 1; y += 4) for (const sx of [-6, 5]) { P.px(cx + sx, y - 1, V[2]); P.px(cx + sx, y, V[3]); }
  bage(0, [V[0], V[2]]);
  // bladverket längs bågen, sedan rosorna
  const vag = []; for (let y = by - 2; y > my; y -= 2) vag.push([-7, y]);
  for (let i = 0; i <= 9; i++) { const a = Math.PI * (1 - i / 9); vag.push([Math.cos(a) * r, my - Math.sin(a) * r]); }
  for (let y = my + 2; y <= by - 2; y += 2) vag.push([6.6, y]);
  vag.forEach(([dx, y], i) => {
    const o = hash(i, fro, 31); if (o < 0.14) return;
    const ut = dx < -2 ? -0.7 : dx > 2 ? 0.7 : 0;
    klot(P, Math.round(cx + dx + ut + (o - 0.5) * 1.6), Math.round(y - (Math.abs(dx) < 5 ? 0.6 : 0)), o > 0.6 ? 2 : 1.5, o > 0.6 ? 2 : 1.5, G.slice(1));
  });
  const C = ROSOR[varv(fro, 4)];
  let sist = -2;
  vag.forEach(([dx, y], i) => {
    const o = hash(i, fro, 37); if (i - sist < 2 || (o > 0.5 && i - sist < 4)) return;
    sist = i;
    const x = Math.round(cx + dx + (hash(i, fro, 38) - 0.5) * 3), yy = Math.round(y);
    if (o < 0.3) { P.rect(x, yy, 2, 2, C[1]); P.px(x, yy, C[0]); P.px(x + 1, yy + 1, C[2]); return; }
    P.rect(x - 1, yy - 1, 3, 3, C[1]); P.rect(x - 1, yy - 1, 2, 1, C[0]); P.px(x - 1, yy, C[0]); P.px(x, yy, C[2]); P.px(x + 1, yy + 1, C[3]); P.px(x, yy + 1, C[2]);
  });
}

// ---------------------------------------------------------------- ballongbågen
const BALL = [R.rod, R.ora, R.gul, R.mynta, R.turkos, R.bla, R.lila, R.rosa];
const BALLJUS = [0xff8070, 0xffd070, 0x90f0b8, 0x80c0ff, 0xf0a0e0];
const bagLagen = (n, rx, ry) => Array.from({ length: n }, (_, i) => { const a = Math.PI * (1 - i / (n - 1)); return [Math.cos(a) * rx, -Math.sin(a) * ry]; });
function ballongP(P, x, y, r, C) {
  klot(P, x, y, r, r, C);
  P.px(x - (r > 2 ? 1 : 0), y - r + 1, 0xffffff); if (r > 2) P.px(x - 2, y - r + 2, 0xffffff);
}
function ballongbageP(P, cx, by, rx, ry, fot, f, fro, liten) {
  const my = by - fot, n = liten ? 7 : 9;
  for (const s of [-1, 1]) {
    const x = cx + s * rx;                                       // stolpen: vit med röda ränder, tung fot
    for (let y = my; y < by; y++) { const c = ((y - my) >> 1) % 2 ? R.vitt : R.rod; P.px(x - 1, y, c[0]); P.px(x, y, c[1]); P.px(x + 1, y, c[2]); }
    P.rect(x - 3, by - 2, 7, 3, S[1]); P.rect(x - 3, by - 2, 7, 1, S[0]); P.rect(x - 3, by, 5, 1, S[2]); P.rect(x + 2, by - 1, 2, 2, S[3]);
  }
  bagLagen(n * 2 - 1, rx, ry).forEach(([dx, dy], i) => { if (i % 2) ballongP(P, Math.round(cx + dx * 0.82), Math.round(my + dy * 0.82 + 1), 2, R.vitt); });   // små gräddvita bakom
  bagLagen(n, rx, ry).forEach(([dx, dy], i) => { const gupp = !liten && (i + f) % 4 === 0 ? 1 : 0; ballongP(P, Math.round(cx + dx), Math.round(my + dy - gupp), 3, BALL[varv(i + fro, 8)]); });
}

// ---------------------------------------------------------------- karusellhästen
const HAST = [
  '....B...............',
  '...BBBm.............',
  '..BBBBmm............',
  '.BBKBBBmm...........',
  'BBBBBBBBmm..........',
  'BBB.BBBBBm..........',
  '....BBBBBmsssss.....',
  '....BBBBBBSSSSBBBt..',
  '...rBBBBBBSSSSBBBBt.',
  '...rrBBBBBSgSSBBBBtt',
  '...BrrrBBBSSSBBBBBtt',
  '.BBBBBrrrrrrrrBBBB.t',
  'BBBBBBBBBBBBBBBBBB.t',
  'BB.BBBB......BBBBBB.',
  'BB.BB..........BBBB.',
  '...BBB..........BBB.',
  '....BB........BBBB..',
  '..............BB....'];
function hastP(P, x, y, sadel) {
  relief(P, x, y, HAST, 'B', GULD);
  karta(P, x, y, HAST, { K: T[4], m: T[2], t: T[2], s: R.gul[0], S: sadel[1], g: R.gul[0], r: sadel[2] });
  [[6, 1], [7, 2], [8, 3], [9, 4], [17, 7], [18, 8]].forEach(([a, b]) => P.px(x + a, y + b, T[1]));   // manens och svansens ljusa slingor
}
function hastskulpturP(P, cx, by, sockel, fro) {
  const sy = by - sockel, sad = [R.rod, R.bla, R.lila, R.mynta][varv(fro, 4)];
  sockelP(P, cx, sy, by, 7);
  P.rect(cx - 3, sy + 5, 6, 3, GULD[1]); P.rect(cx - 3, sy + 5, 6, 1, GULD[0]); P.rect(cx - 2, sy + 7, 5, 1, GULD[2]);
  // den vridna mässingsstången
  for (let y = sy - 25; y < sy; y++) { P.px(cx, y, y % 3 ? GULD[1] : GULD[0]); P.px(cx + 1, y, y % 3 === 1 ? GULD[3] : GULD[2]); }
  P.rect(cx - 1, sy - 27, 4, 3, GULD[1]); P.rect(cx - 1, sy - 27, 2, 1, GULD[0]); P.px(cx + 2, sy - 25, GULD[3]);
  hastP(P, cx - 10, sy - 20, sad);
}

// ---------------------------------------------------------------- parkklockan
const TEGEL = [0xe08a68, 0xc8684c, 0xa84e3e, 0x7c3432];
// visarna: vis 0–47 (en kvart per steg i 12 timmar)
function visareP(px, cx, cy, r, vis) {
  const l = (a, n) => { for (let i = 0; i <= n; i++) px(Math.round(cx - 0.5 + Math.sin(a) * i), Math.round(cy - 0.5 - Math.cos(a) * i)); };
  l((vis % 4) * Math.PI / 2, r - 2); l(vis / 48 * Math.PI * 2, r - 3);
}
function urtavlaP(P, cx, cy, r, vis) {
  for (let dy = -r - 1; dy <= r; dy++) for (let dx = -r - 1; dx <= r; dx++) {
    const d = Math.hypot(dx + 0.5, dy + 0.5);
    if (d <= r - 0.6) P.px(cx + dx, cy + dy, dx + dy > r * 0.7 ? R.vitt[1] : R.vitt[0]); else if (d <= r + 0.5) P.px(cx + dx, cy + dy, dx + dy < 0 ? GULD[1] : GULD[2]);
  }
  visareP((x, y) => P.px(x, y, M[2]), cx, cy, r, vis);
}
function klocktornP(P, cx, by, h, vis, liten) {                  // h = hela höjden
  const topp = by - h, tak = liten ? 5 : 9, hus = topp + 3 + tak, hh = 13, y0 = hus + hh;
  sockelP(P, cx, by - 5, by, 7);
  for (let y = y0; y < by - 5; y++) for (let i = -5; i < 5; i++) {                              // skaftet i tegel
    let c = TEGEL[i < -3 ? 0 : i < 1 ? 1 : i < 4 ? 2 : 3];
    if (y % 3 === 0) c = mix(c, TEGEL[3], 0.45); else if ((i + 40 + (Math.floor(y / 3) % 2) * 2) % 4 === 0) c = mix(c, TEGEL[3], 0.35);
    if (y < y0 + 2) c = mix(c, R.kontur, 0.4);
    P.px(cx + i, y, c);
  }
  if (!liten) { const wy = y0 + 6; P.rect(cx - 2, wy, 4, 8, S[1]); P.rect(cx - 2, wy, 4, 1, S[0]); P.rect(cx - 1, wy + 1, 2, 6, M[1]); P.rect(cx - 1, wy + 1, 1, 3, R.skiffer[1]); P.rect(cx - 3, wy + 8, 6, 1, S[0]); }
  // klockhuset
  P.rect(cx - 7, hus, 14, hh, T[2]); P.rect(cx - 7, hus, 2, hh, T[1]); P.rect(cx + 5, hus, 2, hh, T[3]);
  P.rect(cx - 8, hus + hh - 2, 16, 2, T[1]); P.rect(cx - 8, hus + hh - 2, 16, 1, T[0]); P.rect(cx + 5, hus + hh - 1, 3, 1, T[3]);
  urtavlaP(P, cx, hus + 6, 5, vis);
  // taket: skifferspira med takfot
  for (let j = 0; j < tak; j++) { const hw = Math.max(1, Math.round(1 + 7.5 * Math.pow((j + 1) / tak, 1.25))); for (let x = -hw; x < hw; x++) { const u = x / hw; let c = u < -0.4 ? 0 : u < 0.25 ? 1 : 2; if (j % 3 === 2) c++; P.px(cx + x, topp + 3 + j, R.skiffer[Math.min(3, c)]); } }
  P.rect(cx - 9, hus, 18, 1, R.skiffer[3]); P.rect(cx - 9, hus, 7, 1, R.skiffer[2]);
  P.rect(cx - 1, topp, 2, 3, GULD[1]); P.px(cx - 1, topp, GULD[0]); P.px(cx, topp + 2, GULD[3]);
}

// ---------------------------------------------------------------- lekplatsen
function barnP(P, x, y, hud, har, troja) {                       // ett sittande barn, (x, y) = stjärten
  const H = HUD[hud];
  P.rect(x - 2, y - 3, 4, 3, troja[1]); P.rect(x - 2, y - 3, 2, 1, troja[0]); P.px(x + 1, y - 1, troja[2]);
  P.rect(x - 3, y, 5, 1, R.bla[2]); P.px(x - 4, y, T[3]);
  P.rect(x - 2, y - 7, 5, 4, H[1]); P.px(x - 2, y - 5, H[0]); P.px(x + 2, y - 4, H[2]);
  P.rect(x - 2, y - 8, 5, 2, har); P.px(x + 2, y - 6, har); P.px(x - 1, y - 5, R.kontur); P.px(x + 1, y - 5, R.kontur);
}
function sandladaP(P, x, y, w, h) {
  P.rect(x, y, w, h, R.sand[1]);
  for (let j = 1; j < h - 2; j++) for (let i = 1; i < w - 1; i++) { const o = hash(i, j, 41); if (o < 0.1) P.px(x + i, y + j, R.sand[0]); else if (o > 0.9) P.px(x + i, y + j, R.sand[2]); }
  P.rect(x + 1, y + 2, w - 2, 1, R.sand[2]);
  P.rect(x, y, w, 2, T[1]); P.rect(x, y, w, 1, T[0]); P.rect(x, y, 2, h, T[1]); P.rect(x, y, 1, h, T[0]); P.rect(x + w - 2, y + 1, 2, h - 1, T[2]);
  P.rect(x, y + h - 3, w, 1, T[0]); P.rect(x, y + h - 2, w, 2, T[2]); P.px(x + 1, y + h - 1, T[3]); P.px(x + w - 2, y + h - 1, T[4]);
}
function gungP(P, x, y, w, h) {                                  // ställningen: (x, y) = vänstra fotens mark
  for (const [bx, d] of [[x, 1], [x + w - 1, -1]]) { P.linje(bx + d * 2, y - h, bx - d, y, R.bla[2]); P.linje(bx + d * 2 + 1, y - h, bx - d + 1, y, d > 0 ? R.bla[1] : R.bla[3]); }
  P.rect(x + 1, y - h - 1, w - 1, 2, R.bla[1]); P.rect(x + 1, y - h - 1, w - 1, 1, R.bla[0]); P.px(x + w - 1, y - h, R.bla[3]);
}
// rutschkanan: tornet till höger med tak, stege och en röd ränna ner åt vänster. (x, y) = tornets vänstra hörn på marken
const RANNA = (i) => { const u = i / 20; return [-Math.round(u * 12), Math.round(-14 + 13 * Math.pow(u, 0.85))]; };
function kanaP(P, x, y) {
  for (const sx of [0, 8]) { P.rect(x + sx, y - 27, 2, 28, T[1]); P.rect(x + sx, y - 27, 1, 28, T[0]); P.rect(x + sx + 1, y - 26, 1, 27, T[3]); }
  for (let yy = y - 11; yy < y; yy += 3) { P.rect(x + 2, yy, 6, 1, T[1]); P.rect(x + 2, yy + 1, 6, 1, T[3]); }                 // stegen
  P.rect(x - 1, y - 15, 12, 3, T[1]); P.rect(x - 1, y - 15, 12, 1, T[0]); P.rect(x - 1, y - 13, 12, 1, T[3]);                // plattformen
  P.rect(x + 2, y - 20, 6, 1, R.gul[1]); P.rect(x + 2, y - 19, 6, 1, R.gul[2]);                                             // räcket
  for (let j = 0; j < 7; j++) { const hw = 1 + j; for (let i = -hw; i < hw; i++) P.px(x + 5 + i, y - 33 + j, i < -hw * 0.4 ? R.mynta[0] : i < hw * 0.3 ? R.mynta[1] : R.mynta[2]); }
  P.rect(x - 2, y - 26, 14, 1, R.mynta[2]); P.rect(x - 2, y - 26, 5, 1, R.mynta[1]); P.px(x + 4, y - 34, R.gul[1]); P.px(x + 5, y - 34, R.gul[2]);
  for (let i = 0; i <= 20; i++) { const [dx, dy] = RANNA(i); P.px(x + dx, y + dy - 2, R.rod[0]); P.rect(x + dx, y + dy - 1, 1, 2, R.gul[1]); P.px(x + dx, y + dy + 1, R.rod[1]); P.px(x + dx, y + dy + 2, R.rod[2]); }
  P.rect(x - 7, y - 4, 2, 5, T[2]); P.px(x - 7, y - 4, T[3]);
}
function lekmarkP(P, x0, y0) {                                   // sanden under, (x0, y0) = fotytans övre vänstra hörn
  P.ellips(x0 + 16, y0 + 18, 15, 12, R.sand[1]);
  for (let y = 5; y < 31; y++) for (let x = 0; x < 32; x++) if (P.get(x0 + x, y0 + y) >= 0) { const o = hash(x, y, 43); if (o < 0.06) P.px(x0 + x, y0 + y, R.sand[0]); else if (o > 0.93) P.px(x0 + x, y0 + y, R.sand[2]); }
}

// ---------------------------------------------------------------- speldosan
const MINI = ['B.....', 'BB....', '.BBBBt', '.BBBB.', '.B..B.', 'B....B'];
function speldosaP(P, cx, by, sockel, f) {
  const sy = by - sockel, golv = sy - 3, tak = golv - 13;
  sockelP(P, cx, sy, by, 6);
  if (sockel > 6) klot(P, cx, sy + 6, 2, 2, GULD);
  for (let j = 0; j < 4; j++) { const hw = [7, 8, 8, 7][j]; for (let i = -hw; i < hw; i++) P.px(cx + i, golv + j - 1, j < 2 ? (i < 2 ? GULD[0] : GULD[1]) : i < -3 ? GULD[1] : i < 4 ? GULD[2] : GULD[3]); }   // guldskivan
  // tre små hästar som går runt, de bakre först
  const FA = [R.vitt, R.rosa, R.turkos];
  const h = [0, 1, 2].map((i) => { const a = (i + f / 6) * Math.PI * 2 / 3; return { x: Math.cos(a) * 5, z: Math.sin(a), i }; }).sort((a, b) => a.z - b.z);
  const mitt = () => { P.rect(cx - 1, tak + 2, 1, golv - tak - 2, R.vitt[0]); P.rect(cx, tak + 2, 1, golv - tak - 2, R.rod[1]); };
  let klar = false;
  for (const q of h) {
    if (!klar && q.z > 0) { mitt(); klar = true; }
    const x = Math.round(cx + q.x), y = golv - 7 - (q.i + (f >> 1)) % 2 + (q.z > 0.3 ? 1 : 0), C = FA[q.i], k = q.z < -0.2 ? 0.35 : 0;
    P.rect(x, tak + 2, 1, golv - tak - 2, mix(GULD[1], GULD[3], k));
    relief(P, x - 3, y, MINI, 'B', C.map((c) => mix(c, GULD[3], k)).concat(C[2])); P.px(x + 2, y + 2, GULD[2]);
  }
  // taket: randig kon med guldkant och lampor
  for (let j = 0; j < 7; j++) { const hw = 1 + Math.round(j * 1.15); for (let i = -hw; i < hw; i++) { const u = (i + 0.5) / hw, st = Math.floor(Math.asin(u) * 2.2 + f / 3 + 20) % 2, C = st ? R.rod : R.vitt; P.px(cx + i, tak - 5 + j, u < -0.5 ? C[0] : u < 0.5 ? C[st] : C[2]); } }
  P.rect(cx - 9, tak + 2, 18, 2, GULD[1]); P.rect(cx - 9, tak + 2, 18, 1, GULD[0]); P.rect(cx + 5, tak + 3, 4, 1, GULD[2]);
  for (let i = -8; i < 9; i += 3) { P.px(cx + i, tak + 4, GULD[2]); P.px(cx + i, tak + 3, R.lampaAv[0]); }
  P.rect(cx - 1, tak - 8, 2, 3, GULD[1]); P.px(cx - 1, tak - 8, GULD[0]); P.px(cx, tak - 6, GULD[3]);
}

// ---------------------------------------------------------------- piratflaggan
const ANKARE = ['...a...', '..a.a..', '...a...', '.aaaaa.', '...a...', 'a..a..a', '.aaaaa.'];
function tunnaP(P, x, by, w, h) {
  for (let j = 0; j <= h; j++) for (let i = 0; i < w; i++) {
    if ((j === 0 || j === h) && (i === 0 || i === w - 1)) continue;
    const u = (i + 0.5) / w, band = j === 3 || j === h - 2, k = u < 0.22 ? 0 : u < 0.55 ? 1 : u < 0.85 ? 2 : 3;
    P.px(x + i, by - h + j, j < 2 ? (j === 0 ? T[1] : T[3]) : band ? R.metall[k] : i % 3 === 2 ? T[Math.min(4, k + 1)] : T[k]);
  }
}
function piratP(P, cx, by, h, f, fro, liten) {
  const mx = cx - 5, topp = by - h, C = [[0x6a5a7a, 0x3e3050, 0x2c2238], [R.rod[0], R.rod[2], R.rod[3]], [R.bla[1], R.bla[2], R.bla[3]]][varv(fro, 3)];
  P.rect(mx - 1, topp + 3, 3, h - 3, T[1]); P.rect(mx - 1, topp + 3, 1, h - 3, T[0]); P.rect(mx + 1, topp + 3, 1, h - 3, T[3]);
  P.rect(mx - 2, topp + 1, 5, 2, GULD[1]); P.rect(mx - 2, topp + 1, 4, 1, GULD[0]); P.rect(mx - 1, topp - 1, 3, 2, GULD[1]); P.px(mx + 1, topp, GULD[3]);
  // flaggan med ett ankare, svallar i vinden
  const w = 15, hh = 11, dy = (i) => Math.round(Math.sin(i * 0.55 - f * Math.PI / 2) * Math.min(1.2, i * 0.14));
  for (let i = 0; i < w; i++) for (let j = 0; j < hh; j++) {
    if (i > w - 4 && Math.abs(j - 5) < i - (w - 4)) continue;                                                     // svalstjärt
    P.px(mx + 2 + i, topp + 4 + j + dy(i), j === 0 ? C[0] : j === hh - 1 || Math.cos(i * 0.55 - f * Math.PI / 2) < -0.6 ? C[2] : C[1]);
  }
  ANKARE.forEach((r, j) => { for (let i = 0; i < 7; i++) if (r[i] === 'a') P.px(mx + 4 + i, topp + 6 + j + dy(i + 2), R.vitt[i > 4 ? 1 : 0]); });
  P.rect(mx - 3, by - 2, 7, 3, S[1]); P.rect(mx - 3, by - 2, 7, 1, S[0]); P.rect(mx + 2, by - 1, 2, 2, S[3]);
  tunnaP(P, cx, by, liten ? 7 : 8, liten ? 6 : 10);
  if (!liten) smaLykta(P, cx + 4, by - 18);                      // lyktan på tunnan
}

// ---------------------------------------------------------------- skattkistan
function kistaP(P, cx, by, fro) {
  const B = GULD, x = cx - 8, w = 16, lad = by - 8;              // lad = lådans överkant
  // locket, uppfällt bakåt: insidan syns, välvd överkant
  for (let j = 0; j < 9; j++) { const ind = j === 0 ? 3 : j === 1 ? 1 : 0, k = j < 3 ? 3 : 2; for (let i = ind; i < w - ind; i++) { const kant = j < 2 || i < k || i >= w - k; P.px(x + i, lad - 10 + j, kant ? (j === 0 || i < 2 ? T[0] : i > w - 3 ? T[3] : T[1]) : j < 4 ? R.rod[3] : R.rod[2]); } }
  for (const i of [3, 11]) { P.rect(x + i, lad - 10, 2, 2, B[1]); P.px(x + i, lad - 10, B[0]); }
  // guldhögen med ädelstenar
  for (let i = 1; i < w - 1; i++) { const h = Math.round(4.2 * Math.sin((i + 0.5) / w * Math.PI) + hash(i, fro, 51) * 1.4); for (let j = 0; j <= h; j++) { const o = hash(i, j, fro + 52); P.px(x + i, lad - j, j === h || o < 0.3 ? B[0] : o < 0.7 ? B[1] : B[2]); } }
  const J = [R.rod, R.turkos, R.lila, R.bla];
  for (const [i, dy, k] of [[4, 3, 0], [9, 4, 1], [12, 2, 2]]) { const c = J[varv(k + fro, 4)]; P.rect(x + i - 1, lad - dy, 3, 2, c[1]); P.px(x + i - 1, lad - dy, c[0]); P.px(x + i, lad - dy, 0xffffff); P.px(x + i + 1, lad - dy + 1, c[2]); P.px(x + i, lad - dy + 2, c[2]); }
  // lådan: brädor, beslag och lås
  P.rect(x, lad + 1, w, 8, T[2]); P.rect(x, lad + 1, w, 1, T[0]); P.rect(x, lad + 2, w, 2, T[1]); P.rect(x, lad + 4, w, 1, T[3]); P.rect(x, lad + 8, w, 1, T[4]);
  P.rect(x, lad + 2, 1, 7, T[1]); P.rect(x + w - 1, lad + 2, 1, 7, T[3]);
  for (const i of [2, 12]) { P.rect(x + i, lad + 1, 2, 8, B[2]); P.rect(x + i, lad + 1, 1, 7, B[1]); P.px(x + i, lad + 1, B[0]); P.px(x + i + 1, lad + 8, B[3]); P.px(x + i, lad + 5, B[0]); }
  P.rect(x + 6, lad + 1, 4, 4, B[1]); P.rect(x + 6, lad + 1, 4, 1, B[0]); P.rect(x + 9, lad + 2, 1, 3, B[2]); P.rect(x + 7, lad + 3, 2, 1, T[4]); P.px(x + 7, lad + 4, T[4]);
}
function kistGlitter(g, x, y, t) { [[4, 2, 0], [9, 0, 0.37], [13, 3, 0.7], [8, 9, 0.55]].forEach(([a, b, o]) => stjarnglitter(g, x + a, y + b, brak(t * 0.55 + o))); }

// ---------------------------------------------------------------- spökgravstenen
const SKEN = [0xe8fff0, 0xc0f4d4, 0x8adcb4, 0x58b08c];
function gravP(P, cx, by, fro) {
  const topp = by - 17;
  for (let y = topp; y < by - 1; y++) {
    const j = y - topp, hw = j < 6 ? Math.round(Math.sqrt(36 - (6 - j) * (6 - j)) + 0.4) : 6;
    for (let i = -hw; i <= hw; i++) P.px(cx + i, y, i >= hw - 1 ? S[3] : (j < 6 && Math.hypot(i, j - 6) > 5 && i < 3) || i === -hw ? S[0] : i / 6.5 + j / 40 > 0.45 ? S[2] : S[1]);
  }
  // en snäll sovande min, uthuggen i stenen
  P.px(cx - 4, topp + 6, S[4]); P.rect(cx - 3, topp + 7, 2, 1, S[4]); P.px(cx - 1, topp + 6, S[4]); P.px(cx + 1, topp + 6, S[4]); P.rect(cx + 2, topp + 7, 2, 1, S[4]); P.px(cx + 4, topp + 6, S[4]);
  P.px(cx - 1, topp + 9, S[4]); P.px(cx, topp + 10, S[4]); P.px(cx + 1, topp + 9, S[4]); P.px(cx - 4, topp + 9, R.rosa[1]); P.px(cx + 4, topp + 9, R.rosa[2]);
  // sprickan och mossan
  P.px(cx + 3, topp + 1, S[3]); P.px(cx + 3, topp + 2, S[4]); P.px(cx + 2, topp + 3, S[3]); P.px(cx + 3, topp + 4, S[3]);
  for (const [a, b] of [[-6, 11], [-6, 12], [-5, 12], [-6, 13], [-5, 13], [-4, 13], [5, 13], [6, 12], [6, 13], [-5, 2], [-4, 1], [-4, 2]]) if (P.get(cx + a, topp + b) >= 0) P.px(cx + a, topp + b, (a + b) % 2 ? G[2] : G[3]);
  // jordhögen med gräs och en liten blomma
  for (let j = 0; j < 4; j++) { const hw = [6, 8, 8, 7][j]; for (let i = -hw; i < hw; i++) P.px(cx + i, by - 2 + j, j === 0 ? R.jord[1] : i > 3 || j === 3 ? R.jord[3] : R.jord[2]); }
  for (const i of [-8, -5, 3, 6]) { P.px(cx + i, by - 2, G[1]); P.px(cx + i + 1, by - 1, G[3]); P.px(cx + i, by - 1, G[2]); }
  const b = varv(fro, 2) ? -3 : 1; P.px(cx + b, by - 4, R.lila[0]); P.px(cx + b - 1, by - 3, R.lila[1]); P.px(cx + b, by - 3, R.gul[1]); P.px(cx + b + 1, by - 3, R.lila[1]); P.px(cx + b, by - 2, G[2]);
}
const gravBild = (fro) => bildAv('dekorB-grav' + fro, 24, 30, (P) => gravP(P, 12, 26, fro));
function spokeP(P, x, y, blink) {
  karta(P, x, y, [
    '...aaaa...',
    '..aaaabb..',
    '.aaaabbbb.',
    '.aakabkbc.',
    '.aakabkbc.',
    '.araaabrc.',
    'aaaakkbbcc',
    'aabaabbbcc',
    '.abaabbcc.',
    '.aaabbbcc.',
    '.aabbbbcc.',
    '.aa.bb.cc.'], { a: SKEN[0], b: SKEN[1], c: SKEN[2], k: M[1], r: R.rosa[1] });
  if (blink) { P.px(x + 3, y + 3, SKEN[0]); P.px(x + 6, y + 3, SKEN[1]); }
}
// spöket utan den del som göms av stenen. upp = 1–9 punkter
const spokBilder = new Map();
function spokBild(upp, blink) {
  const k = upp * 2 + blink; let c = spokBilder.get(k); if (c) return c;
  const P = A().Pix(24, 30); spokeP(P, 12, 10 - upp, blink); P.kontur(); c = P.canvas();
  const x = c.getContext('2d'); x.globalCompositeOperation = 'destination-out'; x.drawImage(gravBild(0), 0, 0);
  spokBilder.set(k, c); return c;
}
// spökets läge: kikar upp, tittar en stund och dyker igen
function spokLage(t, fro) {
  const p = brak(t * 0.16 + fro * 0.29);
  const u = p < 0.35 ? 0 : p < 0.47 ? (p - 0.35) / 0.12 : p < 0.82 ? 1 : p < 0.92 ? 1 - (p - 0.82) / 0.1 : 0;
  return { upp: Math.round(u * 8) + (u === 1 ? ruta(t, 2, 0.8) : 0), blink: p > 0.6 && p < 0.63 ? 1 : 0 };
}

// ---------------------------------------------------------------- kvistlyktan
const BARK = [0xb89880, 0x8c6c5c, 0x6a4c48, 0x4a3438];
function gren(P, pts, b0, b1) {                                  // en gren genom punkterna, b0 → b1 punkter bred
  const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = L.reduce((a, b) => a + b, 0);
  let n = 0;
  for (let k = 1; k < pts.length; k++) {
    const st = Math.ceil(L[k - 1] * 2);
    for (let i = 0; i <= st; i++) {
      const u = i / st, x = pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * u, y = pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * u, w = Math.max(1, Math.round(b0 + (b1 - b0) * (n + L[k - 1] * u) / tot));
      for (let q = 0; q < w; q++) P.px(Math.round(x - w / 2) + q, Math.round(y), w === 1 ? BARK[1] : q === 0 ? BARK[0] : q === w - 1 ? BARK[3] : q < w / 2 ? BARK[1] : BARK[2]);
    }
    n += L[k - 1];
  }
}
function smaLykta(P, x, y) {                                     // 5 bred, hänger i (x, y)
  P.px(x, y, M[0]); P.rect(x - 1, y + 1, 3, 1, M[0]); P.rect(x - 2, y + 2, 5, 1, M[1]); P.rect(x - 1, y + 3, 3, 4, R.lampaAv[0]); P.rect(x + 1, y + 3, 1, 4, R.lampaAv[1]); P.rect(x - 2, y + 3, 1, 4, M[1]); P.rect(x + 2, y + 3, 1, 4, M[2]);
  P.rect(x, y + 4, 1, 3, R.ora[1]); P.px(x, y + 4, R.gul[1]); P.rect(x - 2, y + 7, 5, 1, M[2]); P.px(x - 2, y + 7, M[1]);
}
function lyktsken(g, lx, ly, t) {                                // smaLykta tänd, samma (x, y)
  const s = Math.sin(t * 6) + Math.sin(t * 9.7);
  punkt(g, lx - 1, ly + 3, R.lampaPa[1], 3, 4); punkt(g, lx, ly + 3 + (s > 0.5 ? 0 : 1), R.lampaPa[0], 1, 3); punkt(g, lx - 1, ly + 6, R.lampaPa[2], 3, 1);
  g.globalAlpha = 0.45; punkt(g, lx - 4, ly + 4, R.lampaPa[2], 1, 2); punkt(g, lx + 4, ly + 4, R.lampaPa[2], 1, 2); punkt(g, lx, ly + 9, R.lampaPa[2]); g.globalAlpha = 1;
}
function kvistP(P, cx, by, k, sv) {                              // k = skala, sv = lyktans pendling
  const p = (x, y) => [cx + x * k, by - y * k];
  gren(P, [p(-2, 0), p(-3, 7), p(0, 13), p(-2, 20), p(1, 26)], 5 * Math.max(0.7, k), 2);
  gren(P, [p(1, 26), p(0, 30), p(2, 33)], 2, 1);
  gren(P, [p(-1, 18), p(-6, 22), p(-6, 27), p(-9, 30)], 2, 1); gren(P, [p(-6, 25), p(-3, 29)], 1, 1); gren(P, [p(-5, 22), p(-9, 22)], 1, 1);
  gren(P, [p(0, 23), p(4, 27), p(7, 27), p(8, 24)], 2.4, 1); gren(P, [p(5, 27), p(6, 31)], 1, 1);
  gren(P, [p(0, 13), p(4, 16), p(5, 19)], 1.6, 1);
  P.linje(cx - 5, by, cx - 3, by - 2, BARK[1]); P.rect(cx - 7, by, 3, 1, BARK[1]); P.linje(cx + 1, by - 2, cx + 3, by, BARK[3]); P.px(cx + 4, by, BARK[2]);   // rötterna
  const hx = Math.round(cx - 2 * k) - 1, hy = Math.round(by - 9 * k); P.rect(hx, hy, 2, 3, BARK[3]); P.rect(hx, hy + 1, 1, 1, M[3]);                              // kvisthålet
  smaLykta(P, Math.round(cx + 7 * k) + sv, Math.round(by - 23 * k));
}

// ---------------------------------------------------------------- rymdkupolen
function rymdkupolP(P, cx, by, f, fro) {
  const gy = by - 5, r = 9, C = R.metall, X = varv(fro, 2) ? [R.rosa, R.lila] : [R.lila, R.turkos], sv = f ? 1 : 0;
  for (let y = gy - 15; y < gy; y++) for (let i = -r; i < r; i++) {                              // glaset: mörkt blågrönt inne, ljus kant
    const dx = i + 0.5, dy = y < gy - 6 ? y - (gy - 6) : 0, d = Math.hypot(dx, dy); if (d > r) continue;
    P.px(cx + i, y, d > r - 1.1 ? (dx * 0.6 + dy * 0.8 < -2 ? 0xd8f4f4 : 0x8cc0cc) : y > gy - 4 ? 0x2e5a64 : 0x3e7884);
  }
  // växten: böjda stjälkar med lysande knoppar
  P.linje(cx - 1, gy - 1, cx - 1 + sv, gy - 10, G[1]); P.linje(cx - 2, gy - 1, cx - 5, gy - 6, G[1]); P.linje(cx + 1, gy - 1, cx + 5, gy - 7, G[2]);
  P.rect(cx - 5, gy - 2, 10, 2, R.jord[3]); P.rect(cx - 4, gy - 2, 5, 1, R.jord[2]);
  P.rect(cx - 4, gy - 3, 3, 1, G[1]); P.rect(cx + 1, gy - 4, 3, 1, G[1]); P.px(cx + 3, gy - 3, G[2]); P.px(cx - 4, gy - 4, G[0]);
  klot(P, cx - 1 + sv, gy - 11, 2, 2, X[0]); klot(P, cx - 5, gy - 7, 1, 1, X[1]); klot(P, cx + 5, gy - 8, 1, 1, X[1]);
  P.px(cx - 2 + sv, gy - 12, 0xffffff); P.px(cx - 5, gy - 8, 0xffffff); P.px(cx + 5, gy - 9, 0xffffff);
  P.linje(cx - 7, gy - 9, cx - 5, gy - 12, 0xe8ffff); P.px(cx + 6, gy - 5, 0x78b0bc); P.px(cx + 6, gy - 4, 0x78b0bc);     // reflexerna
  // sockeln i metall
  P.rect(cx - 10, gy, 20, 2, C[1]); P.rect(cx - 10, gy, 20, 1, C[0]); P.rect(cx + 6, gy + 1, 4, 1, C[2]);
  for (let i = -9; i < 9; i++) P.rect(cx + i, gy + 2, 1, 3, i < -5 ? C[1] : i < 4 ? C[2] : C[3]);
  P.rect(cx - 8, gy + 5, 3, 1, C[3]); P.rect(cx + 5, gy + 5, 3, 1, C[3]); P.rect(cx - 9, gy + 2, 18, 1, C[3]);
  for (let i = -7; i < 8; i += 4) P.px(cx + i, gy + 3, R.lampaAv[0]);
}

// ---------------------------------------------------------------- antennen
function antennP(P, cx, by, h) {                                 // h = höjden till parabolens nav
  const C = R.metall, ny = by - h;
  for (let y = ny + 4; y <= by; y++) {                           // fackverksbenen
    const u = (y - ny - 4) / (h - 4), hw = 1 + u * 5, a = Math.round(cx - hw), b = Math.round(cx + hw - 1);
    if ((by - y) % 6 === 4) P.rect(a, y, b - a + 1, 1, C[1]);
    P.px(a, y, C[0]); P.px(a + 1, y, C[2]); P.px(b - 1, y, C[1]); P.px(b, y, C[3]);
  }
  P.rect(cx - 7, by, 4, 1, S[2]); P.rect(cx + 3, by, 4, 1, S[3]);
  P.rect(cx - 2, ny + 1, 5, 4, C[2]); P.rect(cx - 2, ny + 1, 3, 1, C[0]); P.px(cx + 2, ny + 4, C[3]);                       // navet
  // parabolen: en skål vänd uppåt vänster (en lutande ellips med tjock kant)
  const a = -0.72, ca = Math.cos(a), sa = Math.sin(a), px = cx - 1, py = ny - 5;
  for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) {
    const mot = (o) => { const x = dx - o, y = dy - o; return [(x * ca + y * sa) / 9.4, (-x * sa + y * ca) / 5.4]; };
    const [u, v] = mot(0), d = u * u + v * v, [u2, v2] = mot(1.6), [u3, v3] = mot(3);
    if (d <= 1) P.px(px + dx, py + dy, d > 0.74 ? R.vitt[0] : v < -0.25 ? C[2] : u + v * 1.5 < 0.35 ? C[1] : C[0]);
    else if (u2 * u2 + v2 * v2 <= 1) P.px(px + dx, py + dy, dx > dy ? R.ora[1] : R.ora[2]);
    else if (u3 * u3 / 0.72 + v3 * v3 / 0.8 <= 1) P.px(px + dx, py + dy, C[3]);
  }
  P.linje(px, py, px - 5, py - 5, C[3]); P.linje(px + 3, py - 4, px - 5, py - 6, C[2]);                                    // mottagaren på sin arm
  P.rect(px - 7, py - 8, 3, 3, R.rod[1]); P.px(px - 7, py - 8, R.rod[0]); P.px(px - 5, py - 6, R.rod[2]);
}

// ---------------------------------------------------------------- julgranen
const GRAN = [0x7cb86a, 0x4f9a56, 0x357a4a, 0x245a40, 0x1a4034];
const KULFARG = [0xff6a5a, 0xffe070, 0x70b8ff, 0xff90c8, 0x7af0b0], KULRAMP = [R.rod, R.gul, R.bla, R.rosa, R.turkos];
const JULV = [[0, 9, 5], [6, 17, 7], [13, 25, 9], [21, 34, 10]], JULV2 = [[0, 6, 4], [4, 11, 6], [8, 16, 8]];
const JULK = [[-1, 6], [2, 10], [-4, 14], [3, 17], [-1, 20], [6, 22], [-6, 23], [1, 26], [-3, 30], [6, 30], [-8, 32], [2, 33]], JULK2 = [[-1, 5], [2, 8], [-3, 10], [4, 14], [-1, 14], [-6, 15]];
function julgranP(P, cx, by, fro, liten) {
  const V = liten ? JULV2 : JULV, topp = by - (liten ? 17 : 37);
  P.rect(cx - 2, by - 4, 4, 4, T[2]); P.rect(cx - 2, by - 4, 1, 4, T[1]); P.rect(cx + 1, by - 4, 1, 4, T[4]);
  for (let v = V.length - 1; v >= 0; v--) {
    const [a, b, W] = V[v];
    for (let y = a; y <= b; y++) {
      const hw = Math.max(1, Math.round((y - a + 1) / (b - a + 1) * W));
      for (let x = -hw; x < hw; x++) {
        if (y === b && (x + hw) % 3 === 0) continue;
        const u = (x + 0.5) / hw; let c = u < -0.45 ? GRAN[1] : u < 0.35 ? GRAN[2] : GRAN[3];
        if (y >= b - 1) c = u < 0.2 ? GRAN[3] : GRAN[4]; else if (u < -0.55 && (y + x) % 3 === 0) c = GRAN[0];
        P.px(cx + x, topp + y, c);
      }
    }
  }
  // girlangen: guldband som hänger i bågar
  for (const [a, b, W] of V) { const y = b - 3, hw = Math.round((y - a) / (b - a + 1) * W); for (let x = -hw; x < hw; x++) { const u = (x + 0.5) / hw; P.px(cx + x, topp + y + Math.round((1 - u * u) * 2) - 1, x % 2 ? GULD[1] : GULD[0]); } }
  (liten ? JULK2 : JULK).forEach(([x, y], i) => { const C = KULRAMP[varv(i + fro, 5)]; P.rect(cx + x - 1, topp + y, 2, 2, C[1]); P.px(cx + x - 1, topp + y, C[0]); P.px(cx + x, topp + y + 1, C[2]); });
  karta(P, cx - 4, topp - 6, ['...ab...', '...ab...', 'aaaabbbb', '.aaabbb.', '..aabb..', '.aa..bb.'], { a: R.gul[0], b: R.gul[1] });   // stjärnan
  // paketen
  const pak = (x, w, h, C, D) => { P.rect(x, by - h + 1, w, h, C[1]); P.rect(x, by - h + 1, w, 1, C[0]); P.rect(x + w - 1, by - h + 2, 1, h - 1, C[2]); P.rect(x + (w >> 1), by - h + 1, 1, h, D[0]); P.px(x + (w >> 1) - 1, by - h, D[0]); P.px(x + (w >> 1) + 1, by - h, D[1]); };
  pak(cx + 3, 5, 5, KULRAMP[varv(fro, 5)], R.vitt); if (!liten) pak(cx - 8, 6, 4, KULRAMP[varv(fro + 2, 5)], R.gul);
}

// ---------------------------------------------------------------- snögubben
const SNO = [0xffffff, 0xf4f0f0, 0xd4dcec, 0xa8b4d4];
function snogubbeP(P, cx, by, fro, vink) {
  const H = [R.rod, R.bla, R.mynta, R.gul, R.lila][varv(fro, 5)];
  for (let j = 0; j < 3; j++) { const hw = [6, 9, 8][j]; P.rect(cx - hw, by - 1 + j, hw * 2, 1, j === 2 ? SNO[2] : SNO[1]); }
  // kvistarmarna bakom kroppen
  P.linje(cx - 5, by - 11, cx - 9, by - 14, T[3]); P.px(cx - 8, by - 15, T[3]);
  if (vink) { P.linje(cx + 4, by - 11, cx + 8, by - 16, T[3]); P.px(cx + 9, by - 16, T[3]); P.px(cx + 7, by - 17, T[3]); } else { P.linje(cx + 4, by - 11, cx + 9, by - 14, T[3]); P.px(cx + 8, by - 15, T[3]); }
  klot(P, cx, by - 5, 7, 5, SNO); klot(P, cx, by - 11, 5, 4, SNO); klot(P, cx, by - 18, 5, 4, SNO);
  // halsduken
  P.rect(cx - 5, by - 15, 10, 2, H[1]); P.rect(cx - 5, by - 15, 5, 1, H[0]); P.rect(cx + 3, by - 14, 2, 1, H[2]); P.rect(cx + 1, by - 13, 3, 5, H[1]); P.rect(cx + 1, by - 13, 1, 5, H[0]); P.rect(cx + 1, by - 11, 3, 1, R.vitt[0]); P.px(cx + 1, by - 8, H[2]); P.px(cx + 3, by - 8, H[2]);
  // hatten
  P.rect(cx - 6, by - 22, 13, 2, M[1]); P.rect(cx - 6, by - 22, 8, 1, M[0]); P.rect(cx - 4, by - 28, 8, 6, M[1]); P.rect(cx - 4, by - 28, 8, 1, M[0]); P.rect(cx - 4, by - 28, 2, 6, M[0]); P.rect(cx + 2, by - 27, 2, 5, M[2]);
  P.rect(cx - 4, by - 24, 8, 2, H[1]); P.rect(cx - 4, by - 24, 2, 2, H[0]); P.rect(cx + 2, by - 24, 2, 2, H[2]);
  // ansiktet och knapparna
  P.rect(cx - 3, by - 19, 1, 2, M[3]); P.rect(cx + 2, by - 19, 1, 2, M[3]); P.rect(cx - 2, by - 17, 3, 1, R.ora[1]); P.px(cx - 3, by - 17, R.ora[0]); P.px(cx, by - 17, R.ora[2]); P.px(cx + 3, by - 17, R.rosa[1]);
  P.px(cx - 2, by - 11, M[2]); P.px(cx - 2, by - 8, M[2]); P.px(cx - 2, by - 5, M[2]);
}

// ---------------------------------------------------------------- SPRITES
// rita: bilden ur f(P, cx, by, fro, r), cachad per variant och bildruta. hojd + 14 = markens rad. o.fro = antal varianter.
function gor(id, hojd, skugga, o, f, ikonF) {
  const bred = (o.bred || 1) * 16;
  return {
    fot: [o.bred || 1, 1], hojd,
    rita(g, x, y, t, L = {}) {
      if (skugga) markskugga(g, x + bred / 2, y + 14, skugga[0], skugga[1]);
      const fro = varv(L.fro, o.fro || 1), r = o.ruta ? o.ruta(t) : 0;
      lagg(g, bildAv(`dekorB-${id}${fro}_${r}`, bred + 8, hojd + 18, (P) => f(P, bred / 2 + 4, hojd + 14, fro, r)), x - 4, y - hojd);
    },
    ikon: () => ikonAv(id, ikonF || ((P, cx, by) => f(P, cx, by, 0, 0))),
  };
}
// en båge: skugga bara under fötterna
const medFotter = (fotter, s) => ({ ...s, rita(g, x, y, t, L) { fotter.forEach((dx) => markskugga(g, x + dx, y + 14, 4, 1)); s.rita(g, x, y, t, L); } });
const tick = (n, fart) => (t) => ruta(t, n, fart);
const VIS = (t) => varv(Math.floor(t / 4) + 40, 48);            // klockan går en kvart var fjärde sekund
const PENDEL = [0, 1, 0, -1];

export const SPRITES = {
  hack: {
    fot: [1, 1], hojd: 2,
    rita(g, x, y, t, L = {}) {
      const fro = varv(L.fro, 8);
      punkt(g, x, y + 15, 'rgba(30,26,20,.26)', 16, 2);
      // Konturen till höger täcks av nästa häckruta. Till vänster ligger kanten inne i rutan i mörkt löv, så att skarven ser ut som en skugga.
      g.drawImage(bildAv('dekorB-hack' + fro, 18, 21, (P) => { hackP(P, 1, 18, 15, fro); for (let j = 0; j < 21; j++) if (P.get(1, j) >= 0) P.px(1, j, j < 7 ? 0x468a3c : 0x24523a); }), 1, 0, 17, 21, x, y - 4, 17, 21);
    },
    ikon: () => ikonAv('hack', (P, cx, by) => hackP(P, cx - 8, by, 15, 5)),
  },
  solrosor: gor('solrosor', 15, [8, 2], { fro: 3, ruta: tick(2, 0.5) }, solrosorP, (P, cx, by) => solrosorP(P, cx, by, 0, 0, true)),
  pumpor: {
    ...gor('pumpor', 6, [8, 3], { fro: 2 }, pumporP),
    lampor(g, x, y, t) {
      const s = Math.sin(t * 7) + Math.sin(t * 11.3);
      g.globalAlpha = 0.3; punkt(g, x + 1, y + 7, 0xff9030, 9, 6); g.globalAlpha = 1;
      PUMPANSIKTE.forEach(([dx, dy]) => punkt(g, x + 5 + dx, y + 9 + dy, s > 0.9 ? R.lampaPa[0] : R.lampaPa[1]));
    },
    ljus(t) { const s = 0.85 + 0.08 * Math.sin(t * 7) + 0.07 * Math.sin(t * 11.3); return [[5, 12, 17, 0xffa040, s], [5, 8, 8, 0xffb850, 0.7 * s]]; },
  },
  fagelbad: {
    fot: [1, 1], hojd: 13,
    rita(g, x, y, t, L = {}) {
      markskugga(g, x + 8, y + 14, 7, 2);
      const f = ruta(t, 3, 0.8), fro = varv(L.fro, 4), p = brak(t * 0.2 + fro * 0.23);
      lagg(g, bildAv('dekorB-bad' + f, 24, 24, (P) => badP(P, 12, 20, 14, f)), x - 4, y - 6);
      // fågeln: sitter på kanten, dricker, hoppar i vattnet och plaskar, hoppar tillbaka
      let fx = 5, fy = 0, lage = 0, plask = false;
      if (p < 0.4) lage = ruta(t, 4, 0.7) === 1 ? 1 : 0;
      else if (p < 0.48) { const u = (p - 0.4) / 0.08; fx = 5 - u * 6; fy = -Math.sin(u * Math.PI) * 4; lage = 2; }
      else if (p < 0.88) { plask = p < 0.8; fx = -1; fy = 1; lage = plask && ruta(t, 2, 4) ? 2 : 0; }
      else { const u = Math.min(1, (p - 0.88) / 0.08); fx = -1 + u * 6; fy = -Math.sin(u * Math.PI) * 4; lage = 2; }
      const bx = Math.round(x + 1 + fx), fyy = Math.round(y - 9 + fy);
      lagg(g, fagelBild(fro, lage), bx, fyy, p >= 0.88);
      if (plask) { const k = ruta(t, 2, 4); punkt(g, bx + 1, fyy + 6 - k * 2, R.vatten[0]); punkt(g, bx + 11, fyy + 5 - k, 0xffffff); punkt(g, bx + (k ? 0 : 12), fyy + 3, R.vatten[0]); punkt(g, bx + 3, fyy + 9, 0xffffff, 6, 1); }
    },
    ikon() {
      let c = ikoner.get('fagelbad');
      if (!c) { c = document.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d'); g.drawImage(bildAv('dekorB-badI', 24, 24, (P) => badP(P, 12, 21, 13, 0)), 0, 1); g.drawImage(fagelBild(0, 0), 8, 0); ikoner.set('fagelbad', c); }
      return c;
    },
  },
  blomsterbage: medFotter([1, 15], gor('rosbage', 18, null, { fro: 12 }, (P, cx, by, fro) => rosbageP(P, cx, by, 28, fro), (P, cx, by) => rosbageP(P, cx, by, 18, 0))),
  ballongbage: {
    ...medFotter([3, 29], gor('ballongbage', 18, null, { bred: 2, fro: 8, ruta: tick(4, 0.8) }, (P, cx, by, fro, f) => ballongbageP(P, cx, by, 13, 14, 12, f, fro), (P, cx, by) => ballongbageP(P, cx, by, 8, 9, 7, 0, 0, true))),
    lampor(g, x, y, t) { const st = Math.floor(t * 3); bagLagen(9, 13, 14).forEach(([dx, dy], i) => { if ((i + st) % 3) glimt(g, Math.round(x + 16 + dx), Math.round(y + 2 + dy), BALLJUS[i % 5], 0.35); }); },
    ljus() { return [[16, 12, 20, 0xffc8a0, 0.5], [3, -2, 9, 0xff90a0, 0.6], [16, -12, 11, 0xffe0a0, 0.6], [29, -2, 9, 0xa0b8ff, 0.6]]; },
  },
  hastskulptur: {
    ...gor('hast', 27, [8, 2], { fro: 4 }, (P, cx, by, fro) => hastskulpturP(P, cx, by, 13, fro), (P, cx) => hastP(P, cx - 10, 10, R.rod)),
    lampor(g, x, y, t) { [[1, -13, 0], [9, -25, 0.4], [16, -9, 0.7]].forEach(([a, b, o]) => stjarnglitter(g, x + a, y + b, brak(t * 0.6 + o))); },
    ljus() { return [[8, -10, 15, 0xffd880, 0.6]]; },
  },
  klocktorn: {
    ...gor('klocktorn', 40, [8, 2], { ruta: VIS }, (P, cx, by, fro, r) => klocktornP(P, cx, by, 53, r), (P, cx, by) => { klocktornP(P, cx, by, 37, 40, true); suddaUnder(P, by - 14); }),
    lampor(g, x, y, t) {
      const cx = x + 8, cy = y - 21;                             // urtavlans mitt
      for (let j = -5; j < 5; j++) { const hw = Math.round(Math.sqrt(Math.max(0, 20 - (j + 0.5) * (j + 0.5)))); if (hw) punkt(g, cx - hw, cy + j, j < 1 ? R.lampaPa[0] : R.lampaPa[1], hw * 2, 1); }
      visareP((a, b) => punkt(g, a, b, M[2]), cx, cy, 5, VIS(t));
      punkt(g, x + 7, y - 7, R.lampaPa[2], 2, 6); punkt(g, x + 7, y - 7, R.lampaPa[1], 1, 4);
    },
    ljus(t) { return [[8, -21, 17, 0xffe6a8, 0.95 + 0.05 * Math.sin(t * 2)], [8, 13, 22, BL, 0.7], [8, -5, 8, BL, 0.6]]; },
  },
  lekplats: {
    fot: [2, 2], hojd: 15,
    rita(g, x, y, t, L = {}) {
      const fro = varv(L.fro, 4), TR = [R.rod, R.gul, R.lila, R.ora], HA = [T[3], 0xe8b850, 0x3c2a2c, 0xb85a30];
      const barn = (i) => bildAv('dekorB-barn' + i, 12, 14, (P) => barnP(P, 6, 11, [0, 2, 4, 1][i], HA[i], TR[i]));
      lagg(g, bildAv('dekorB-lekmark', 40, 36, (P) => lekmarkP(P, 4, 2), { kontur: false }), x - 4, y - 2);
      // gungan längst bak till vänster
      markskugga(g, x + 9, y + 10, 8, 2);
      lagg(g, bildAv('dekorB-gung', 24, 32, (P) => gungP(P, 4, 28, 16, 22)), x - 3, y - 18);
      const v = Math.sin(t * 2.4), sx = x + 9 + Math.round(v * 3), sy = y + 5 - Math.round(Math.abs(v) * 2), n = sy - (y - 11);
      for (const o of [-3, 3]) for (let j = 0; j <= n; j++) punkt(g, x + 9 + o + v * 3 * j / n, y - 11 + j, R.papper[4]);
      lagg(g, bildAv('dekorB-sits', 9, 4, (P) => { P.rect(1, 1, 7, 1, T[0]); }), sx - 4, sy);
      lagg(g, barn(fro), sx - 6, sy - 11);
      // sandlådan framme till vänster med en hink och ett barn som gräver
      markskugga(g, x + 9, y + 29, 9, 2);
      lagg(g, bildAv('dekorB-sand', 24, 18, (P) => { sandladaP(P, 2, 2, 18, 13); P.rect(15, 9, 3, 3, R.bla[1]); P.rect(15, 9, 3, 1, R.bla[0]); P.px(17, 11, R.bla[2]); }), x - 2, y + 16);
      const gr = ruta(t, 2, 1.4);
      lagg(g, barn(varv(fro + 1, 4)), x, y + 14);
      punkt(g, x + 9, y + 24 + gr, T[2], 1, 2); punkt(g, x + 9, y + 26 + gr, R.rod[1]);
      // rutschkanan till höger
      markskugga(g, x + 24, y + 27, 8, 2);
      lagg(g, bildAv('dekorB-kana', 34, 42, (P) => kanaP(P, 20, 38)), x, y - 12);
      const p = brak(t * 0.35 + fro * 0.2), b3 = barn(varv(fro + 2, 4));
      if (p > 0.55 && p < 0.97) { const [dx, dy] = RANNA(Math.min(17, Math.round((p - 0.55) / 0.35 * 17))); lagg(g, b3, x + 14 + dx, y + 15 + dy); } else if (p > 0.15 && p <= 0.55) lagg(g, b3, x + 19, y);
    },
    ikon: () => ikonAv('lekplats', (P, cx, by) => {
      const x = cx + 2, y = by;
      sandladaP(P, cx - 11, by - 7, 13, 9); P.rect(cx - 8, by - 4, 3, 2, R.sand[0]);
      for (const sx of [0, 7]) { P.rect(x + sx, y - 18, 2, 19, T[1]); P.rect(x + sx, y - 18, 1, 19, T[0]); }
      for (let yy = y - 6; yy < y; yy += 3) P.rect(x + 2, yy, 5, 1, T[2]);
      P.rect(x - 1, y - 10, 11, 2, T[1]); P.rect(x - 1, y - 10, 11, 1, T[0]);
      for (let j = 0; j < 4; j++) { const hw = 2 + j; P.rect(x + 4 - hw, y - 21 + j, hw, 1, R.mynta[0]); P.rect(x + 4, y - 21 + j, hw, 1, R.mynta[1]); } P.rect(x - 2, y - 17, 12, 1, R.mynta[2]);
      for (let i = 0; i <= 10; i++) { const yy = y - 10 + Math.round(i * 0.8); P.px(x - i, yy - 1, R.rod[0]); P.px(x - i, yy, R.gul[1]); P.px(x - i, yy + 1, R.rod[1]); P.px(x - i, yy + 2, R.rod[2]); }
    }),
  },
  karusellstaty: {
    ...gor('speldosa', 21, [7, 2], { ruta: tick(6, 0.6) }, (P, cx, by, fro, f) => speldosaP(P, cx, by, 10, f), (P, cx, by) => { speldosaP(P, cx, by, 4, 0); suddaUnder(P, by - 3); }),
    lampor(g, x, y, t) {
      const st = Math.floor(t * 4), py = y + 14 - 26 + 3;        // takkantens lampor
      for (let i = 0; i < 6; i++) { const px = x + i * 3, k = (i + st) % 3; if (k === 1) { g.globalAlpha = 0.45; punkt(g, px - 1, py, R.lampaPa[1], 3, 1); punkt(g, px, py - 1, R.lampaPa[1], 1, 3); g.globalAlpha = 1; } punkt(g, px, py, k ? R.lampaPa[0] : R.lampaPa[2]); }
      punkt(g, x + 7, y - 20, R.lampaPa[1], 2, 2);
    },
    ljus() { return [[8, -5, 15, 0xffdc90, 0.9], [8, 12, 16, BL, 0.55]]; },
  },
  piratflagga: {
    ...gor('pirat', 30, [8, 2], { fro: 3, ruta: tick(4, 1.2) }, (P, cx, by, fro, f) => piratP(P, cx, by, 42, f, fro), (P, cx, by) => piratP(P, cx, by, 21, 1, 0, true)),
    lampor(g, x, y, t) { lyktsken(g, x + 12, y - 4, t); },
    ljus(t) { const s = 0.93 + 0.07 * Math.sin(t * 6); return [[12, 2, 12, 0xffc060, s], [11, 13, 20, 0xffb860, 0.7 * s], [10, -20, 13, 0xffd8a0, 0.35]]; },
  },
  skattkista: {
    fot: [1, 1], hojd: 5,
    rita(g, x, y, t, L = {}) {
      const fro = varv(L.fro, 4);
      markskugga(g, x + 8, y + 14, 9, 3);
      lagg(g, bildAv('dekorB-kista' + fro, 24, 23, (P) => kistaP(P, 12, 19, fro)), x - 4, y - 5);
      kistGlitter(g, x, y, t);
    },
    lampor(g, x, y, t) {                                         // guldet glöder svagt
      for (let i = 0; i < 9; i++) { const a = 3 + i + (i > 4 ? 1 : 0), b = 6 - Math.round(3.6 * Math.sin((a + 0.5) / 16 * Math.PI)) + (i % 3); g.globalAlpha = 0.55 + 0.35 * Math.sin(t * 2 + i * 1.9); punkt(g, x + a, y + b, i % 2 ? 0xffe070 : 0xffc848); }
      g.globalAlpha = 1; kistGlitter(g, x, y, t);
    },
    ljus(t) { return [[8, 3, 14, 0xffd060, 0.75 + 0.1 * Math.sin(t * 2.5)]]; },
    ikon: () => ikonAv('kista', (P, cx, by) => kistaP(P, cx, by, 0)),
  },
  spokgravsten: {
    fot: [1, 1], hojd: 12,
    rita(g, x, y, t, L = {}) {
      const fro = varv(L.fro, 4), s = spokLage(t, fro);
      markskugga(g, x + 8, y + 14, 8, 2);
      if (s.upp) { g.globalAlpha = 0.92; g.drawImage(spokBild(s.upp, s.blink), x - 4, y - 12); g.globalAlpha = 1; }
      lagg(g, gravBild(fro % 2), x - 4, y - 12);
    },
    lampor(g, x, y, t, L = {}) {
      const s = spokLage(t, varv(L.fro, 4));
      if (s.upp) { g.globalAlpha = 0.85; g.drawImage(spokBild(s.upp, s.blink), x - 4, y - 12); }
      for (let i = 0; i < 3; i++) { const p = brak(t * 0.25 + i / 3); g.globalAlpha = (1 - p) * 0.9; punkt(g, x + 1 + i * 6 + Math.round(Math.sin(p * 7 + i * 2)), y + 12 - Math.round(p * 14), SKEN[1]); }
      g.globalAlpha = 1;
    },
    ljus(t, L = {}) { const s = spokLage(t, varv(L.fro, 4)), u = [[8, 11, 18, 0x60e0a0, 0.7 + 0.1 * Math.sin(t * 2)]]; if (s.upp > 3) u.push([12, -4, 12, 0x90f0c0, 0.6]); return u; },
    ikon: () => ikonAv('grav', (P, cx, by) => { spokeP(P, cx, by - 21, 0); gravP(P, cx, by - 1, 0); }),
  },
  kvistlykta: {
    ...gor('kvist', 22, [6, 2], { ruta: tick(4, 0.35) }, (P, cx, by, fro, r) => kvistP(P, cx, by, 1, PENDEL[r]), (P, cx, by) => kvistP(P, cx, by, 0.64, 0)),
    lampor(g, x, y, t) {
      lyktsken(g, x + 15 + PENDEL[ruta(t, 4, 0.35)], y + 14 - 23, t);
    },
    ljus(t) { const s = 0.93 + 0.07 * Math.sin(t * 6); return [[15, -4, 13, 0xffc060, s], [14, 13, 24, 0xffb860, 0.8 * s]]; },
  },
  rymdkupol: {
    ...gor('kupol', 7, [10, 2], { fro: 2, ruta: tick(2, 0.4) }, (P, cx, by, fro, f) => rymdkupolP(P, cx, by, f, fro)),
    lampor(g, x, y, t, L = {}) {
      const c = varv(L.fro, 2) ? [0xff90c8, 0xc890ff] : [0xc890ff, 0x70f0e8], sv = ruta(t, 2, 0.4), gy = y + 9, cx = x + 8, s = 0.6 + 0.25 * Math.sin(t * 2.2);
      const knopp = (a, b, r, k) => {
        g.globalAlpha = s * 0.5; punkt(g, a - r - 1, b - r + 1, k, r * 2 + 3, r * 2 - 1); punkt(g, a - r + 1, b - r - 1, k, r * 2 - 1, r * 2 + 3); g.globalAlpha = 1;
        punkt(g, a - r + 1, b - r, k, r * 2 - 1, r * 2 + 1); punkt(g, a - r, b - r + 1, k, r * 2 + 1, r * 2 - 1); punkt(g, a - r + 1, b - r + 1, 0xffffff, r, r);
      };
      knopp(cx - 1 + sv, gy - 11, 2, c[0]); knopp(cx - 5, gy - 7, 1, c[1]); knopp(cx + 5, gy - 8, 1, c[1]);
      const st = Math.floor(t * 3); for (let i = 0; i < 4; i++) punkt(g, cx - 7 + i * 4, gy + 3, (i + st) % 4 ? 0x58a8b0 : 0xc8ffff);
    },
    ljus(t, L = {}) { const c = varv(L.fro, 2) ? 0xf080d0 : 0x70b8f0, s = 0.85 + 0.12 * Math.sin(t * 2.2); return [[8, 0, 14, c, s], [8, 13, 17, c, 0.6 * s]]; },
  },
  antenn: {
    ...gor('antenn', 25, [8, 2], {}, (P, cx, by) => antennP(P, cx, by, 24), (P, cx, by) => antennP(P, cx, by, 9)),
    lampor(g, x, y, t) {
      const lx = x, ly = y + 14 - 24 - 13, pa = ruta(t, 2, 0.9) === 0;                       // mottagarens röda lampa, 3 × 3
      punkt(g, lx, ly, pa ? 0xff5040 : 0x8c2636, 3, 3);
      if (pa) { g.globalAlpha = 0.5; punkt(g, lx - 1, ly + 1, 0xff6050, 5, 1); punkt(g, lx + 1, ly - 1, 0xff6050, 1, 5); g.globalAlpha = 1; punkt(g, lx, ly, 0xffd8c8, 2, 2); }
    },
    ljus(t) { return ruta(t, 2, 0.9) === 0 ? [[2, -22, 14, 0xff6048, 0.9]] : [[2, -22, 8, 0xff6048, 0.3]]; },
  },
  julgran: {
    ...gor('julgran', 30, [10, 3], { fro: 5 }, (P, cx, by, fro) => julgranP(P, cx, by, fro), (P, cx, by) => julgranP(P, cx, by, 0, true)),
    lampor(g, x, y, t, L = {}) {
      const st = Math.floor(t * 2.5), topp = y + 14 - 37, fro = varv(L.fro, 5);
      JULK.forEach(([dx, dy], i) => {
        const c = KULFARG[varv(i + fro, 5)], px = x + 7 + dx, py = topp + dy, stark = (i + st) % 3;
        g.globalAlpha = stark ? 0.5 : 0.2; punkt(g, px - 1, py, c, 4, 2); punkt(g, px, py - 1, c, 2, 4); g.globalAlpha = 1; punkt(g, px, py, c, 2, 2); if (stark) punkt(g, px, py, 0xffffff);
      });
      g.globalAlpha = 0.4 + 0.2 * Math.sin(t * 3); punkt(g, x + 2, topp - 4, R.lampaPa[2], 12, 1); punkt(g, x + 7, topp - 8, R.lampaPa[2], 2, 9); g.globalAlpha = 1;
      punkt(g, x + 7, topp - 6, R.lampaPa[1], 2, 5); punkt(g, x + 4, topp - 4, R.lampaPa[1], 8, 1); punkt(g, x + 5, topp - 3, R.lampaPa[1], 6, 1); punkt(g, x + 7, topp - 4, 0xffffff, 2, 2);
    },
    ljus(t) { return [[8, -26, 13, 0xffe6a0, 0.95], [8, -4, 20, 0xffc890, 0.6 + 0.08 * Math.sin(t * 2)], [8, 13, 22, BL, 0.7]]; },
  },
  snogubbe: gor('snogubbe', 15, [9, 2], { fro: 5, ruta: (t) => (ruta(t, 8, 0.25) > 5 ? ruta(t, 2, 2) : 0) }, snogubbeP, (P, cx, by) => { snogubbeP(P, cx, by, 0, 0); suddaUnder(P, by - 5); }),
};
