// Vatten och kartornas mark (Drömgården-stilen, se GRAFIK.md): sjö på gräs, hav med sandstrand, glitter, brygga,
// strandsand, den gamla parkens höstäng, och dekoren palm, parasoll, badboll och vrak.
// Strandlinjen räknas ut som avståndet till närmaste landruta bland de åtta grannarna. Allt som når rutans kant beror
// bara på det avståndet och på mönster med perioden 16, så två rutor bredvid varandra passar alltid ihop.
import { R, A, bildAv, lagg, markskugga, ruta, css } from './hjalp.js';

const mix = (a, b, t) => A().mix(a, b, t);
const hash = (x, y, s = 0) => A().hash(x, y, s);
const V = R.vatten, G = R.gras, J = R.jord, T = R.tra, S = R.sten;
const varv = (n, m) => (((n | 0) % m) + m) % m;
const TAU = Math.PI * 2;

// ---------------------------------------------------------------- strandlinjen
// mjuk krusning med perioden 16 åt båda hållen (−1 … 1)
const per = (x, y) => (Math.sin((x + 2 * y) * TAU / 16) * 0.55 + Math.sin((2 * x - y) * TAU / 16 + 1.3) * 0.45);
// en bukt mitt på rutans kant. Den är noll nära hörnen, så grannrutan märker inget (brinken läser 5 punkter upp i rutan ovanför)
const bukt = (v, s) => (s <= 1 || s >= 11 ? 0 : [0.8, 1.7, 2.4, -0.8][v] * Math.sin((s - 1) / 10 * Math.PI));
const RUND = 7;
// grannrutorna som rektanglar: [bit, x0, y0]
const GR = [[1, 0, -16], [2, 16, 0], [4, 0, 16], [8, -16, 0], [16, 16, -16], [32, 16, 16], [64, -16, 16], [128, -16, -16]];
// avståndet från punkten (x, y) till land. mask = vattengrannar. x och y får gå några punkter utanför rutan.
function avstand(mask, v, x, y) {
  const cx = x + 0.5, cy = y + 0.5;
  let d = 99;
  for (const [bit, x0, y0] of GR) {
    if (mask & bit) continue;
    const dx = Math.max(x0 - cx, 0, cx - x0 - 16), dy = Math.max(y0 - cy, 0, cy - y0 - 16);
    d = Math.min(d, Math.hypot(dx, dy));
  }
  if (x >= 0 && y >= 0 && x < 16 && y < 16) {
    const n = mask & 1 ? 99 : cy - bukt(v, x), s = mask & 4 ? 99 : 16 - cy - bukt((v + 1) & 3, x),
      w = mask & 8 ? 99 : cx - bukt((v + 2) & 3, y), e = mask & 2 ? 99 : 16 - cx - bukt((v + 3) & 3, y);
    const h = (a, b) => (a < RUND && b < RUND ? RUND - Math.hypot(RUND - a, RUND - b) : Math.min(a, b));
    d = Math.min(d, h(n, w), h(n, e), h(s, w), h(s, e));
  }
  return d + per(x, y) * 0.45;
}

// små vågor inne på fritt vatten. djup(x, y) = avståndet till land
function krusning(P, djup, v, ljus, mork) {
  for (let i = 0; i < 4; i++) {
    const l = 2 + ((hash(i, v, 21) * 3) | 0), x = 1 + ((hash(i, v, 22) * (14 - l)) | 0), y = 1 + i * 4 + ((hash(i, v, 23) * 3) | 0);
    if (hash(i, v, 24) < 0.25 || djup(x, y) < 7 || djup(x + l, y) < 7) continue;
    P.rect(x, y, l, 1, i % 2 ? mork : ljus);
    if (i === 0) P.rect(x + 1, y + 1, Math.max(1, l - 2), 1, mork);
  }
}
// en tuva vass med rötterna i vattnet på raden y
function vass(P, x, y, n, fro) {
  P.rect(x - 1, y + 1, n * 2 + 1, 1, V[3]);
  for (let i = 0; i < n; i++) {
    const h = 5 + ((hash(i, fro, 31) * 4) | 0), xx = x + i * 2, lut = hash(i, fro, 32) < 0.4 ? 1 : 0;
    for (let j = 0; j <= h; j++) P.px(xx + (j > h - 2 ? lut : 0), y - j, j < 2 ? G[4] : j > h - 2 ? G[1] : G[3]);
    P.px(xx + 1, y - 1 - (i & 1), G[2]); P.px(xx + 1, y, G[4]);
    if (i % 2 === 0) { P.rect(xx + lut, y - h - 1, 1, 3, T[3]); P.px(xx + lut, y - h - 1, T[1]); }
  }
}
function sten(P, x, y, w, h) {
  P.rect(x, y + h, w, 1, V[3]);
  P.rect(x + 1, y, w - 2, h, S[1]); P.rect(x, y + 1, w, h - 1, S[1]);
  P.rect(x + 1, y, w - 2, 1, S[0]); P.px(x, y + 1, S[0]); P.rect(x, y + h - 1, w, 1, S[3]); P.px(x + w - 1, y + h - 2, S[2]);
}
function nackros(P, x, y, blom) {
  P.rect(x, y + 2, 5, 1, V[3]); P.rect(x, y, 5, 2, G[2]); P.rect(x + 1, y - 1, 3, 1, G[1]); P.rect(x + 1, y, 2, 1, G[1]); P.px(x + 4, y, V[3]); P.px(x + 3, y, G[3]);
  if (blom) { P.rect(x + 1, y - 1, 2, 2, R.rosa[0]); P.px(x + 1, y - 2, R.vitt[0]); P.px(x + 2, y, R.rosa[1]); P.px(x + 1, y - 1, R.gul[1]); }
}

// ---------------------------------------------------------------- sjön
const L0 = 2;                                                    // så brett syns gräset inne i vattenrutan
const SJO = V[2], SJO_LJUS = mix(V[1], V[2], 0.45), SJO_GRUND = V[1], SJO_DJUP = mix(V[2], V[3], 0.3);
function sjoBild(mask, v) {
  return bildAv('sjo' + mask + '_' + v, 16, 16, (P) => {
    const D = (x, y) => avstand(mask, v, x, y), land = (x, y) => D(x, y) < L0;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const d = D(x, y);
      if (d < L0) {                                              // gräset syns, med en kant närmast vattnet
        if (y < 15 && !land(x, y + 1)) P.px(x, y, G[2]);
        else if (x < 15 && !land(x + 1, y)) P.px(x, y, G[2]);
        else if ((y > 0 && !land(x, y - 1)) || (x > 0 && !land(x - 1, y))) P.px(x, y, G[0]);
        continue;
      }
      let k = 1; while (k < 6 && !land(x, y - k)) k++;
      if (k < 6 && D(x, y - k + 2) - D(x, y - k) < Math.max(0.8, Math.abs(D(x + 1, y - k + 1) - D(x - 1, y - k + 1)))) k = 6;   // bara där stranden vetter nedåt, inte i en sidokants trappsteg
      const e = d - L0, vf = per(x + 5, y + 3) * 0.7;
      if (k === 1) { P.px(x, y, J[2]); continue; }               // jordbrinken under den övre kanten
      if (k === 2) { P.px(x, y, hash(x, 3, 7) < 0.25 ? S[2] : J[3]); continue; }
      if (k === 3) { P.px(x, y, V[4]); continue; }               // vattnet i skuggan av brinken
      if (k < 6) { P.px(x, y, k === 4 || (x & 3) !== 1 ? V[3] : SJO); continue; }
      if (e < 1.1) P.px(x, y, R.sand[1]);                        // smal sandrand
      else if (e < 2) P.px(x, y, R.sand[2]);
      else if (e < 3 + vf * 0.4) P.px(x, y, V[0]);
      else if (e < 4.4 + vf) P.px(x, y, SJO_GRUND);
      else if (e < 6.4 + vf) P.px(x, y, SJO_LJUS);
      else P.px(x, y, e < 11.5 + vf ? SJO : SJO_DJUP);
    }
    krusning(P, (x, y) => D(x, y) - (mask & 1 ? 0 : 3), v + ((mask * 7) & 3) * 10, SJO_LJUS, V[3]);
    // det som växer och ligger vid stranden
    const n = !(mask & 1), o = !(mask & 2), s = !(mask & 4), w = !(mask & 8);
    if (s && v === 1) vass(P, w ? 6 : 3, 12, 3, mask);
    if (s && v === 3) { sten(P, w ? 6 : o ? 5 : 3, 9, 5, 4); if (!w && !o) sten(P, 9, 11, 3, 2); }
    if (n && !s && v === 2) vass(P, o ? 4 : 7, 14, 2, mask + 1);
    if (w && !s && !n && v === 0) sten(P, 4, 6, 4, 3);
    if (w && !s && !n && v === 1) vass(P, 4, 11, 2, mask + 3);
    if (o && !s && !n && v === 2) vass(P, 9, 11, 2, mask + 2);
    if (v === 3 && !s && (n || w || o)) nackros(P, w ? 8 : 4, 10, n);
  }, { kontur: false });
}

// ---------------------------------------------------------------- havet
const H0 = 2.2, HAV = mix(V[1], V[2], 0.72), VAT = mix(R.sand[1], R.sand[2], 0.35), VAT2 = mix(R.sand[2], R.sand[3], 0.15),
  HGRUND = mix(V[0], 0x8ce0d4, 0.45), HLJUS = mix(V[1], 0x58d0c4, 0.35), HDJUP = V[2];
function havBild(mask, v) {
  return bildAv('hav' + mask + '_' + v, 16, 16, (P) => {
    const D = (x, y) => avstand(mask, v, x, y);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const e = D(x, y) - H0, vf = per(x + 5, y + 3) * 0.8;
      if (e < 0) continue;                                       // sanden syns
      const skugg = D(x, y - 1) < H0;                            // en låg kant upptill
      if (e < 1.7) P.px(x, y, skugg ? VAT2 : VAT);
      else if (e < 2.8) P.px(x, y, R.vitt[0]);                   // skummet
      else if (e < 4.8 + vf) P.px(x, y, HGRUND);
      else if (e < 5.6 + vf && ((x + y) & 7) < 5) P.px(x, y, V[0]);   // en andra, bruten våg
      else if (e < 8 + vf) P.px(x, y, HLJUS);
      else P.px(x, y, e < 11.8 + vf ? HAV : HDJUP);
    }
    krusning(P, (x, y) => D(x, y) - 2, v + ((mask * 7) & 3) * 10, HLJUS, mix(HAV, V[3], 0.35));
  }, { kontur: false });
}

// ---------------------------------------------------------------- bryggan
// Däcket är 11 brett, med balkar, stolpar och ett rep på de stängda sidorna. Skuggan faller på vattnet.
function bryggaBild(mask, v) {
  return bildAv('brygga' + mask + '_' + v, 16, 16, (P) => {
    const n = mask & 1, o = mask & 2, s = mask & 4, w = mask & 8, A0 = 2, B0 = 12;   // däcket går från rad/kolumn 2 till och med 12
    const inne = (x, y) => {
      const vx = x < A0, ox = x > B0, ny = y < A0, sy = y > B0;
      if ((vx && !w) || (ox && !o) || (ny && !n) || (sy && !s)) return false;
      if (vx && ny) return !!(mask & 128);                       // hörnen är vatten om inte rutan snett emot också är brygga
      if (ox && ny) return !!(mask & 16);
      if (ox && sy) return !!(mask & 32);
      if (vx && sy) return !!(mask & 64);
      return true;
    };
    const lodratt = (n || s) && !(o || w);                       // gångens riktning; plankorna ligger tvärs över
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (!inne(x, y)) continue;
      const a = lodratt ? y : x, b = lodratt ? x : y, i = a >> 2;
      let c = a % 4 === 3 ? mix(T[2], T[3], 0.6) : [T[1], mix(T[1], T[0], 0.4), mix(T[1], T[2], 0.4), T[1]][(hash(i, v, 5) * 4) | 0];
      if (a % 4 === 0) c = mix(c, T[0], 0.45);
      if (a % 4 === 1 && (b === 4 || b === 10)) c = T[2];        // spikar
      if (a % 4 === 2 && hash(i, b, 40 + v) < 0.12) c = T[2];
      P.px(x, y, c);
    }
    // framkanten och skuggan på vattnet
    if (!s) for (let x = 0; x < 16; x++) if (inne(x, B0)) { P.px(x, 13, T[3]); P.px(x, 14, T[4]); P.px(x, 15, 0x1e1a14, 0.32); }
    if (!o) for (let y = 0; y < 16; y++) if (inne(B0, y)) { P.px(13, y, T[3]); P.px(14, y, 0x1e1a14, 0.32); P.px(15, y, 0x1e1a14, 0.18); }
    if (!w) for (let y = 0; y < 16; y++) if (inne(A0, y)) P.px(1, y, T[4]);
    if (!n) for (let x = 0; x < 16; x++) if (inne(x, A0)) P.px(x, 1, T[4]);
    // räcket: en ljus list längs kanten och stolpar med ljus topp, en på 8 så att de fortsätter i nästa ruta
    const list = (x, y, i) => { P.px(x, y, i & 7 ? T[0] : T[1]); };
    for (let i = 0; i < 16; i++) {
      if (!n && inne(i, A0)) { list(i, 1, i); P.px(i, 2, T[3]); }
      if (!s && inne(i, B0)) { P.px(i, 11, T[2]); list(i, 12, i); }
      if (!w && inne(A0, i)) { list(1, i, i); P.px(2, i, T[3]); }
      if (!o && inne(B0, i)) { P.px(12, i, T[2]); list(13, i, i); }
    }
    const stolpe = (x, y, h) => { P.rect(x, y, 2, h, T[3]); P.rect(x, y, 1, h, T[2]); P.rect(x, y, 2, 1, R.papper[0]); P.px(x + 1, y, R.papper[2]); P.rect(x, y + h - 1, 2, 1, T[4]); };
    if (!n) for (const x of [3, 11]) stolpe(x, 0, 4);
    if (!w) for (const y of [2, 10]) stolpe(1, y, 4);
    if (!o) for (const y of [2, 10]) stolpe(13, y, 4);
    if (!s) for (const x of [3, 11]) stolpe(x, 10, 6);
  }, { kontur: false });
}

// ---------------------------------------------------------------- glittret
const GL = { vit: css(R.vitt[0]), ljus: css(V[0]), natt: '#dcecff' };
function glitterRita(g, x, y, tx, ty, t, natt, mask) {
  const h = hash(tx, ty, 71);
  if (h < 0.4) return;                                           // sex av tio rutor glittrar
  const f = t * (0.16 + h * 0.08) + h * 17, n = Math.floor(f), u = f - n;
  if (u > 0.62) return;                                          // vila mellan två glimtar
  const p = u / 0.62, l = p < 0.18 || p > 0.82 ? 1 : p < 0.36 || p > 0.64 ? 2 : 4;
  // håll undan från stränderna: utan mask bara mitt i rutan
  const x0 = mask & 8 ? 1 : 6, x1 = mask & 2 ? 14 : 10, y0 = mask & 1 ? 1 : 8, y1 = mask & 4 ? 14 : 10;
  const gx = Math.round(x + x0 + hash(tx + n, ty, 72) * (x1 - x0) + p * 2 - 1 - l / 2), gy = Math.round(y + y0 + hash(tx, ty + n, 73) * (y1 - y0));
  g.fillStyle = natt > 0.4 ? GL.natt : GL.ljus; g.fillRect(gx, gy, l, 1);
  if (l === 4 && h > 0.7) { g.fillStyle = GL.vit; g.fillRect(gx + 1, gy, 2, 1); if (h > 0.88) g.fillRect(gx + 1, gy - 1, 1, 3); }
}

const hel = Math.round;
// fyra strandvarianter, och tio för öppet vatten där bara vågorna skiljer
const variant = (tx, ty, mask) => { const h = hash(tx, ty, 61); return (mask & 255) === 255 ? (h * 10) | 0 : h < 0.31 ? 0 : h < 0.56 ? 1 : h < 0.78 ? 2 : 3; };
export const VATTEN = {
  // motorn ritar gräset under först, precis som för vag()
  ruta(g, x, y, mask, tx, ty) { g.drawImage(sjoBild(mask & 255, variant(tx, ty, mask)), hel(x), hel(y)); },
  // ritar själv sanden under
  havRuta(g, x, y, mask, tx, ty) {
    if ((mask & 255) !== 255) SAND.ruta(g, x, y, tx, ty);
    g.drawImage(havBild(mask & 255, variant(tx, ty, mask)), hel(x), hel(y));
  },
  // mask är valfri: utan den håller sig glittret mitt i rutan
  glitter(g, x, y, tx, ty, t, natt, mask = 0) { glitterRita(g, x, y, tx, ty, t, natt || 0, mask); },
  // ritas ovanpå vattenrutan
  brygga(g, x, y, mask, tx, ty) { g.drawImage(bryggaBild(mask & 255, (hash(tx, ty, 62) * 3) | 0), hel(x), hel(y)); },
};

// ---------------------------------------------------------------- strandsanden
const SA = 0xf3dfa8, SAD = 0xead294, SAM = 0xdfc383, SAL = 0xfbecc2;
function sandRuta(P, v, matt) {
  const EJ = mix(SAM, 0xb8a878, 0.45), bas = matt ? EJ : SA, ton = (c) => (matt ? mix(c, bas, 0.55) : c);
  P.rect(0, 0, 16, 16, bas);
  const h = (i, k) => hash(i + v * 23, k, 81);
  // vindens ränder: korta, svagt böjda streck
  for (let i = 0; i < 3; i++) {
    if (h(i, 1) < 0.42) continue;
    const l = 4 + ((h(i, 2) * 4) | 0), x = 1 + ((h(i, 3) * (14 - l)) | 0), y = 2 + ((i * 5 + h(9, 4) * 12 + h(i, 4) * 2) % 13 | 0);
    for (let j = 0; j < l; j++) { const yy = y + (j < 1 || j > l - 2 ? 1 : 0); P.px(x + j, yy, ton(SAD)); if (j > 0 && j < l - 1) P.px(x + j, yy - 1, ton(SAL)); }
  }
  for (let i = 0; i < (matt ? 4 : 5); i++) P.px(1 + ((h(i, 5) * 14) | 0), 1 + ((h(i, 6) * 14) | 0), ton(i % 2 ? SAM : SAL));
  const x = 3 + ((h(7, 7) * 8) | 0), y = 4 + ((h(7, 8) * 7) | 0);
  if (matt) {                                                    // torrt strandgräs på den orörda marken
    if (v === 4) { const c = mix(G[3], EJ, 0.35), l = mix(G[1], EJ, 0.45); P.px(x, y - 2, l); P.px(x, y - 1, c); P.px(x + 1, y, c); P.px(x + 2, y - 1, c); P.px(x + 3, y - 2, l); P.px(x + 2, y, c); P.px(x + 1, y - 2, l); P.px(x + 1, y - 1, l); }
    return;
  }
  if (v === 6) { P.px(x, y, R.rosa[1]); P.px(x + 1, y, R.rosa[0]); P.px(x + 1, y - 1, R.vitt[0]); P.px(x, y - 1, R.rosa[0]); P.px(x, y + 1, SAM); P.px(x + 1, y + 1, SAM); }   // mussla
  if (v === 7) { P.px(x, y, R.vitt[0]); P.px(x + 1, y, R.vitt[2]); P.px(x + 1, y + 1, SAM); P.px(x > 8 ? x - 4 : x + 5, y + 3, S[1]); }                                          // snäcka och sten
  if (v === 8) { const o = R.ora; P.px(x + 1, y - 1, o[1]); P.rect(x, y, 3, 1, o[1]); P.px(x + 1, y, o[2]); P.px(x, y + 1, o[2]); P.px(x + 2, y + 1, o[2]); P.px(x + 1, y + 1, SAM); }   // sjöstjärna
}
const sandBild = (v, matt) => bildAv((matt ? 'sandEj' : 'sand') + v, 16, 16, (P) => sandRuta(P, v, matt), { kontur: false });
export const SAND = {
  ruta(g, x, y, tx, ty) { const h = hash(tx, ty, 91), v = h < 0.9 ? (h / 0.15) | 0 : h < 0.94 ? 6 : h < 0.98 ? 7 : 8; g.drawImage(sandBild(v, false), hel(x), hel(y)); },
  ejKopt(g, x, y, tx, ty) { g.drawImage(sandBild((hash(tx, ty, 92) * 8) | 0, true), hel(x), hel(y)); },
};

// ---------------------------------------------------------------- den gamla parkens ängsmark
const TO = 0xa9a552, TOL = 0xbdb762, TOT = 0xd2c878, TOD = 0x969448, TOS = 0x7e8040, TOM = 0x66693a;
function torrRuta(P, v, matt) {
  const EJ = 0x87874c, bas = matt ? EJ : TO, ton = (c) => (matt ? mix(c, bas, 0.5) : c);
  P.rect(0, 0, 16, 16, bas);
  const h = (i, k) => hash(i + v * 29, k, 83), set = (x, y, c) => { if (x >= 0 && y >= 0 && x < 16 && y < 16) P.px(x, y, ton(c)); };
  for (let i = v % 3; i < 3; i++) {                              // fläckar: torrt gult och lite kvar av det gröna
    const cx = 3 + ((h(i, 1) * 10) | 0), cy = 2 + ((h(i, 2) * 12) | 0), c = i === 0 ? mix(TO, R.sand[2], 0.35) : i === 1 ? mix(TO, G[2], 0.28) : TOD;
    for (let y = -1; y <= 1; y++) for (let x = -2; x <= 2; x++) if (Math.abs(x) + Math.abs(y) * 1.6 < 2.3 + h(x + 9, y + i * 5 + 9) * 0.8) set(cx + x, cy + y, c);
  }
  for (let cy = 0; cy < 4; cy++) for (let cx = 0; cx < 4; cx++) {   // strån
    const o = hash(cx + v * 7, cy, 84);
    if (o < (matt ? 0.6 : 0.3)) continue;
    const x = cx * 4 + ((h(cx, cy + 20) * 3) | 0), y = 1 + cy * 4 + ((h(cx + 5, cy + 20) * 3) | 0);
    if (o < 0.5) { set(x, y, TOL); set(x, y + 1, TOD); } else if (o < 0.7) { set(x, y, TOL); set(x + 1, y + 1, TOD); set(x + 2, y, TOT); } else if (o < 0.85) set(x, y, TOT); else { set(x, y, TOD); set(x + 1, y, TOD); }
  }
  const tuva = (x, y) => {
    [[-3, -2, TOL], [-2, -3, TOT], [-2, -2, TOL], [-1, -4, TOT], [-1, -3, TOL], [0, -3, TOL], [1, -4, TOT], [1, -3, TOL], [2, -2, TOL], [3, -3, TOT]].forEach(([a, b, c]) => set(x + a, y + b, c));
    for (let i = -2; i <= 2; i++) { set(x + i, y - 1, i % 2 ? TOS : TOD); set(x + i, y, TOS); }
    set(x - 1, y - 2, TOS); set(x + 1, y - 2, TOS); set(x, y - 2, TOD);
    for (let i = -1; i <= 2; i++) set(x + i, y + 1, TOM);
  };
  if (matt ? v % 4 === 1 : v % 2) tuva(4 + ((h(8, 1) * 8) | 0), 6 + ((h(8, 2) * 7) | 0));
  const lov = [R.ora[1], R.tak[1], R.gul[2], T[2], R.ora[2]];
  for (let i = 0; i < (matt ? (v % 4 === 2 ? 2 : 0) : [0, 1, 2, 0, 1, 0, 3, 1, 0, 4][v]); i++) {   // löv
    const x = 1 + ((h(i, 11) * 12) | 0), y = 1 + ((h(i, 12) * 12) | 0), c = lov[(h(i, 13) * 5) | 0];
    set(x, y, c); set(x + 1, y, mix(c, R.gul[0], 0.3)); set(x + 1, y + 1, TOS); if (i % 2) set(x + 1, y - 1, c); else set(x + 2, y, mix(c, TO, 0.4));
  }
}
const torrBild = (v, matt) => bildAv((matt ? 'torrEj' : 'torr') + v, 16, 16, (P) => torrRuta(P, v, matt), { kontur: false });
export const TORR = {
  ruta(g, x, y, tx, ty) { const v = (hash(tx, ty, 93) * 10) | 0; g.drawImage(torrBild(v, false), hel(x), hel(y)); },
  ejKopt(g, x, y, tx, ty) { g.drawImage(torrBild((hash(tx, ty, 94) * 10) | 0, true), hel(x), hel(y)); },
};

// ---------------------------------------------------------------- dekoren (samma mått som i dekorB.js)
const ikoner = new Map();
function ikonAv(nyckel, f) {
  let c = ikoner.get(nyckel);
  if (c) return c;
  const w = 40, h = 48, P = A().Pix(w, h); f(P, 20, 40); P.kontur();
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (P.get(x, y) >= 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  c = document.createElement('canvas'); c.width = 24; c.height = 24;
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  c.getContext('2d').drawImage(P.canvas(), x0, y0, bw, bh, (24 - bw) >> 1, (24 - bh) >> 1, bw, bh);
  ikoner.set(nyckel, c);
  return c;
}
function gor(id, hojd, skugga, fron, takt, f, ikonF) {
  return {
    fot: [1, 1], hojd,
    rita(g, x, y, t, L = {}) {
      markskugga(g, x + 8 + (skugga[2] || 0), y + 14, skugga[0], skugga[1]);
      const fro = varv(L.fro, fron), r = takt ? takt(t, fro) : 0;
      lagg(g, bildAv(`vatten-${id}${fro}_${r}`, 24, hojd + 18, (P) => f(P, 12, hojd + 14, fro, r)), x - 4, y - hojd);
    },
    ikon: () => ikonAv(id, ikonF || ((P, cx, by) => f(P, cx, by, 0, 0))),
  };
}
function klot(P, cx, cy, rx, ry, C) {
  for (let dy = -ry; dy <= ry; dy++) for (let dx = -rx; dx <= rx; dx++) {
    const u = dx / (rx + 0.35), w = dy / (ry + 0.35);
    if (u * u + w * w > 1) continue;
    const s = u * 0.55 + w * 0.83; P.px(cx + dx, cy + dy, s < -0.55 ? C[0] : s < 0.3 ? C[1] : C[2]);
  }
}

// palmen: böjd stam med ringar, blad som svajar, kokosnötter
const PB = [0xb4dc62, 0x78b848, 0x4c9640, 0x34743a, 0x245434];
function palmP(P, cx, by, h, fro, r) {
  const sv = [0, 1, 0, -1][r], sida = fro % 2 ? -1 : 1, topp = by - h + 9;
  const sx = (y) => { const u = (by - y) / (by - topp); return cx - sida * 3 + Math.round(sida * 3.4 * u * u + sv * 0.6 * u * u); };
  for (let y = by; y >= topp; y--) {
    const x = sx(y), b = y > by - 3 ? 4 : 3, k = (by - y) % 3;
    P.rect(x - 1, y, b, 1, k === 2 ? T[3] : T[1]); P.px(x - 1, y, k === 2 ? T[2] : T[0]); P.px(x + b - 2, y, k === 2 ? T[4] : T[2]);
  }
  const kx = sx(topp), ky = topp - 1;
  const blad = (dx, lyft, fall, bak) => {                       // ett blad: en båge ut från kronan med flikar som hänger
    const n = Math.abs(dx), d = Math.sign(dx);
    let py = null;
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = kx + d * i, svaj = u > 0.55 ? sv * 0.8 * d : 0, y = Math.round(ky - lyft * Math.sin(u * Math.PI * 0.62) + fall * u * u + svaj);
      const l = i === n ? 0 : i % 2 ? 3 : 2, C = bak ? [PB[2], PB[3], PB[4]] : [PB[0], PB[1], PB[2]];
      for (let j = 0; j <= l; j++) P.px(x, y + j, j === 0 ? C[0] : j === l ? C[2] : C[1]);
      if (py != null && Math.abs(y - py) > 1) P.px(x, y > py ? y - 1 : y + 1, C[1]);
      py = y;
    }
  };
  blad(-7, 6, 2, true); blad(8, 6, 2, true);
  P.rect(kx - 1, ky - 6, 3, 6, PB[2]); P.rect(kx, ky - 7, 1, 7, PB[1]); P.px(kx - 2, ky - 4, PB[2]); P.px(kx + 2, ky - 5, PB[3]);
  blad(-9, 3, 6, false); blad(9, 3, 6, false);
  blad(-5, 1, 8, false); blad(5, 1, 8, false);
  klot(P, kx - 1, ky + 3, 1, 1, [T[1], T[2], T[3]]); klot(P, kx + 2, ky + 3, 1, 1, [T[2], T[3], T[4]]);
  P.rect(kx - 1, ky - 1, 3, 2, PB[1]); P.px(kx - 1, ky - 1, PB[0]);
}

// parasollen: rundad duk i våder, stolpe, solstol med handduk
function parasollP(P, cx, by, fro) {
  const F = [R.rod, R.bla, R.gul, R.mynta][fro], W = R.vitt, px = cx + 1, ty = by - 23;
  P.rect(px, ty + 8, 1, by - ty - 9, T[1]); P.rect(px + 1, ty + 8, 1, by - ty - 9, T[3]);
  // solstolen: ryggen till höger, sitsen mot vänster
  for (let i = 0; i < 5; i++) { const y = Math.round(by - 5 - i * 1.4); P.rect(cx + 4 + i, y, 2, 2, i % 2 ? W[0] : F[1]); P.px(cx + 5 + i, y + 2, T[3]); }
  P.rect(cx - 9, by - 5, 14, 2, T[1]); P.rect(cx - 9, by - 5, 14, 1, T[0]); P.rect(cx - 9, by - 3, 14, 1, T[3]);
  for (let i = 0; i < 12; i++) { P.px(cx - 8 + i, by - 5, (i >> 1) % 2 ? W[0] : F[1]); P.px(cx - 8 + i, by - 4, (i >> 1) % 2 ? W[2] : F[2]); }
  P.rect(cx - 8, by - 2, 1, 3, T[2]); P.rect(cx + 3, by - 2, 1, 3, T[2]); P.rect(cx - 5, by - 2, 1, 2, T[4]); P.rect(cx + 6, by - 2, 1, 2, T[4]);
  // duken
  for (let j = 0; j < 9; j++) {
    const hw = [2, 5, 7, 8, 9, 9, 10, 10, 10][j];
    for (let i = -hw; i <= hw; i++) {
      const u = i / (hw + 0.5), v = Math.floor((Math.asin(u) / Math.PI + 0.5) * 6.99), C = v % 2 ? W : F;
      if (j === 8 && (i + 30) % 4 === 3) continue;
      P.px(px + i, ty + 1 + j, u < -0.55 || j < 2 ? C[0] : u > 0.62 || j > 6 ? C[2] : C[v % 2 ? 0 : 1]);
    }
  }
  P.rect(px, ty - 1, 1, 2, R.gul[1]); P.px(px, ty - 1, R.gul[0]);
}

// badbollen, hinken och sandslottet
function badbollP(P, cx, by, fro) {
  const F = [[R.rod, R.bla], [R.gul, R.lila], [R.ora, R.turkos], [R.rosa, R.mynta]][fro], K = [SAL, SAM, 0xc8a062, 0xa07c48], MORK = 0x7c5a38;
  // slottet: två torn och en port
  const torn = (x, y, w, h) => { P.rect(x, y, w, h, K[1]); P.rect(x, y, 1, h, K[0]); P.rect(x + w - 1, y, 1, h, K[2]); for (let i = 0; i < w; i += 2) P.px(x + i, y - 1, K[0]); P.rect(x, y + 1, w, 1, K[2]); };
  torn(cx - 4, by - 9, 9, 8); torn(cx - 6, by - 13, 5, 12); torn(cx + 2, by - 11, 5, 10);
  P.rect(cx, by - 6, 2, 5, MORK); P.rect(cx - 4, by - 10, 1, 2, MORK); P.rect(cx + 4, by - 8, 1, 2, MORK);
  P.rect(cx - 4, by - 19, 1, 5, T[2]); P.rect(cx - 3, by - 19, 4, 2, F[0][1]); P.rect(cx - 3, by - 19, 2, 1, F[0][0]); P.rect(cx - 3, by - 17, 2, 1, F[0][2]);
  P.rect(cx - 7, by - 1, 15, 1, K[2]);
  // hinken
  P.rect(cx + 4, by - 4, 5, 5, F[1][1]); P.rect(cx + 4, by - 4, 1, 4, F[1][0]); P.rect(cx + 8, by - 4, 1, 5, F[1][2]); P.rect(cx + 3, by - 5, 7, 1, F[1][0]); P.rect(cx + 5, by - 6, 3, 1, K[1]); P.px(cx + 4, by, F[1][2]); P.rect(cx + 5, by - 2, 3, 1, R.vitt[0]);
  // bollen
  const bx = cx - 5, y0 = by - 2, rr = 3;
  for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
    if (Math.hypot(dx, dy) > rr + 0.5) continue;
    const a = varv(Math.floor((Math.atan2(dy + 1.2, dx + 0.8) / TAU + 1.05) * 6), 6), C = a % 2 ? R.vitt : F[(a >> 1) % 2], s = dx * 0.5 + dy * 0.85;
    P.px(bx + dx, y0 + dy, s < -1.6 ? C[0] : s > 1.6 ? C[2] : C[a % 2 ? 0 : 1]);
  }
  P.px(bx - 1, y0 - 2, 0xffffff);
}

// vraket: karusellhästen (samma form som i dekorB.js) i rost, på sned, med murgröna och en knäckt stång
const HAST = ['....B...............', '...BBBm.............', '..BBBBmm............', '.BBKBBBmm...........', 'BBBBBBBBmm..........', 'BBB.BBBBBm..........', '....BBBBBmsssss.....',
  '....BBBBBBSSSSBBBt..', '...rBBBBBBSSSSBBBBt.', '...rrBBBBBSgSSBBBBtt', '...BrrrBBBSSSBBBBBtt', '.BBBBBrrrrrrrrBBBB.t', 'BBBBBBBBBBBBBBBBBB.t', 'BB.BBBB......BBBBBB.', 'BB.BB..........BBBB.',
  '...BBB..........BBB.', '....BB........BBBB..', '..............BB....'];
function vrakP(P, cx, by, fro) {
  const B = [[0xd8c8b4, 0xb8a48c, 0x8e7a68, 0x665450], [0xb8c0b0, 0x909c90, 0x6c786e, 0x4c5650], [0xe0b48c, 0xb98a68, 0x8c6450, 0x624440]][fro], RO = [0xd0803c, 0xa85a30, 0x7c3e28];
  const x0 = cx - 10, y0 = by - 19, lut = (i) => Math.round((9 - i) * 0.26);
  // stången: rostig, sned och avbruten
  for (let j = 0; j < 25; j++) { const x = cx + 3 - Math.round(j * 0.26), y = by - j; P.px(x, y, j % 4 === 0 ? RO[2] : j % 4 === 1 ? RO[0] : RO[1]); P.px(x + 1, y, RO[2]); }
  P.px(cx - 4, by - 25, RO[1]);
  const pa = (i, j) => HAST[j] && HAST[j][i] && HAST[j][i] !== '.';
  HAST.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) {
      const c = r[i];
      if (c === '.') continue;
      let f = !pa(i, j - 1) ? B[0] : !pa(i, j + 1) ? B[3] : !pa(i + 1, j) || !pa(i, j + 2) ? B[2] : B[1];
      if (c === 'K') f = R.kontur;
      else if (c === 'm' || c === 't') f = (i + j) % 3 ? T[3] : T[2];
      else if (c === 's' || c === 'g') f = R.gul[3];
      else if (c === 'S' || c === 'r') f = c === 'S' && j < 8 ? 0xb06a5c : 0x8c4a48;
      else { const h = hash(i >> 1, j >> 1, 55 + fro); if (h > 0.88 && f === B[1]) f = RO[0]; else if (h > 0.84 && f !== B[0]) f = RO[1]; }
      P.px(x0 + i, y0 + j + lut(i), f);
    }
  });
  // murgrönan: en ranka över ryggen, blad vid marken
  const blad = (x, y, k) => { P.rect(x, y, 2, 2, G[2]); P.px(x, y, G[1]); P.px(x + 1, y + 1, G[3]); if (k) P.px(x + 2, y + 1, G[3]); };
  for (const [a, b, k] of [[15, 13, 0], [14, 11, 1], [15, 8, 0], [13, 6, 1], [5, 13, 0], [4, 11, 0]]) blad(x0 + a, y0 + b + lut(a), k);
  for (let i = -8; i <= 8; i++) { const h = 1 + ((hash(i, fro, 57) * 2) | 0); for (let j = 0; j < h; j++) P.px(cx + i, by - j, j === h - 1 ? G[2] : j ? G[3] : G[4]); }
  blad(cx - 7, by - 2, 1); blad(cx + 5, by - 3, 1);
}

const palm = gor('palm', 21, [7, 2, 1], 4, (t, fro) => ruta(t + fro * 0.7, 4, 0.3), (P, cx, by, fro, r) => palmP(P, cx, by, fro > 1 ? 29 : 33, fro, r), (P, cx, by) => palmP(P, cx, by, 24, 0, 0));
const parasoll = gor('parasoll', 11, [9, 2], 4, null, parasollP);
const badboll = gor('badboll', 7, [8, 2], 4, null, badbollP);
const vrak = gor('vrak', 13, [8, 2], 3, null, vrakP);
export const SPRITES = { palm, parasoll, badboll, vrak };
