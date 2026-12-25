// Marken i den fria parken (Drömgården-stilen, se GRAFIK.md): gräs, plattsatt gångväg med kantsten, skogen runt kartan,
// mark som inte är köpt, staket, «Till salu»-skylten, parkens entré och byggmenyns ikoner.
// Marken har ingen kontur. Det som står (staket, skylt, entré) har sel-out-kontur och markskugga.
import { R, HUD, A, bildAv, lagg, markskugga, punkt, ruta } from './hjalp.js';

const mix = (a, b, t) => A().mix(a, b, t);
const hash = (x, y, s = 0) => A().hash(x, y, s);
const kl = (v) => (v < 0 ? 0 : v > 255 ? 255 : v | 0);
const add = (c, dr, dg, db) => (kl(((c >> 16) & 255) + dr) << 16) | (kl(((c >> 8) & 255) + dg) << 8) | kl((c & 255) + db);

// en bild med kontur där bara en del klipps ut (så att staket sitter ihop utan kontur i skarvarna)
const egna = new Map();
function klipp(nyckel, w, h, f, sx, sy, sw, sh) {
  let c = egna.get(nyckel);
  if (c) return c;
  const P = A().Pix(w, h); f(P); P.kontur();
  const k = P.canvas();
  c = document.createElement('canvas'); c.width = sw; c.height = sh;
  c.getContext('2d').drawImage(k, -sx, -sy);
  egna.set(nyckel, c);
  return c;
}

// ---------------------------------------------------------------- gräset
const G0 = R.gras[1];
const GL = add(G0, 8, 10, 6), GD = add(G0, -9, -10, -5);
const GM = mix(G0, R.gras[2], 0.5), GT = R.gras[0], GS = R.gras[2], GF = mix(G0, R.gras[2], 0.22),
  GY = mix(G0, R.gul[1], 0.22), GC = add(G0, -10, -4, 8);
const ANTAL_GRAS = 6;
// alla former ligger helt inne i sin ruta, så varje variant passar mot varje annan
function grasRuta(P, v, bas = G0, gles = false) {
  P.rect(0, 0, 16, 16, bas);
  const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < 16 && y < 16) P.px(x, y, c); };
  const h = (i, j, k) => hash(i + v * 31, j + v * 17, k);
  const ton = (c) => (bas === G0 ? c : mix(c, bas, 0.45));
  // små fläckar i annan ton
  for (let i = 0; i < (gles ? 2 : 4); i++) {
    const cx = 3 + ((h(i, 1, 41) * 10) | 0), cy = 2 + ((h(i, 2, 43) * 12) | 0), c = ton(i === 0 ? GY : i === 1 ? GC : GF);
    for (let y = -1; y <= 1; y++) for (let x = -2; x <= 2; x++) if (Math.abs(x) + Math.abs(y) * 1.6 < 2.2 + h(cx + x, cy + y, 45) * 0.9) set(cx + x, cy + y, c);
  }
  // strån: ett märke per 4 × 4-cell
  for (let cy = 0; cy < 4; cy++) for (let cx = 0; cx < 4; cx++) {
    if (gles && h(cx, cy, 9) < 0.55) continue;
    const x = cx * 4 + ((h(cx, cy, 1) * 3) | 0), y = 1 + cy * 4 + ((h(cx, cy, 2) * 3) | 0);
    switch ((h(cx, cy, 3) * 8) | 0) {
      case 0: set(x, y, ton(GL)); set(x, y + 1, ton(GM)); break;
      case 1: set(x, y, ton(GL)); set(x + 2, y, ton(GT)); set(x + 1, y + 1, ton(GM)); break;
      case 2: set(x, y, ton(GM)); set(x + 1, y - 1, ton(GL)); break;
      case 3: set(x, y - 1, ton(GT)); set(x, y, ton(GL)); set(x, y + 1, ton(GS)); break;
      case 4: set(x, y, ton(GD)); set(x + 1, y, ton(GD)); break;
      case 5: set(x, y, ton(GT)); break;
      case 6: set(x, y, ton(GL)); set(x + 1, y, ton(GL)); set(x + 1, y + 1, ton(GM)); break;
      default: set(x + 1, y, ton(GD)); set(x + 1, y - 1, ton(GL)); set(x, y - 1, ton(GT));
    }
  }
  if (gles) return;
  // en tuva
  if (v < 4) {
    const tx = 3 + ((h(7, 7, 51) * 9) | 0), ty = 4 + ((h(7, 8, 53) * 8) | 0);
    set(tx - 2, ty, GL); set(tx - 1, ty - 1, GT); set(tx - 1, ty, GS); set(tx, ty - 2, GT); set(tx, ty - 1, GL); set(tx, ty, GS);
    set(tx + 1, ty - 1, GL); set(tx + 1, ty, GS); set(tx + 2, ty, GM); set(tx - 1, ty + 1, GM); set(tx, ty + 1, R.gras[3]); set(tx + 1, ty + 1, GM);
  }
  const ex = 3 + ((h(9, 1, 55) * 9) | 0), ey = 3 + ((h(9, 2, 57) * 9) | 0);
  if (v === 1) { set(ex, ey, GS); set(ex + 1, ey, GT); set(ex - 1, ey, GS); set(ex, ey - 1, GS); set(ex, ey + 1, R.gras[3]); }           // klöver
  if (v === 2) { set(ex, ey, mix(R.sten[1], G0, 0.25)); set(ex + 1, ey, mix(R.sten[2], G0, 0.25)); set(ex, ey + 1, GS); set(ex + 1, ey + 1, GS); } // småsten
  if (v === 3) { set(ex, ey, R.gul[0]); set(ex, ey + 1, GS); }                                                                         // en knopp
  // blomprickar: vita prästkragar (4) och gula/rosa småblommor (5)
  if (v === 4) for (let i = 0; i < 3; i++) {
    const x = 2 + ((h(i, 3, 61) * 11) | 0), y = 2 + ((h(i, 4, 63) * 11) | 0);
    set(x, y, R.vitt[0]); set(x + 1, y, R.gul[1]); set(x, y + 1, GS);
    if (i === 0) { set(x + 1, y - 1, R.vitt[0]); set(x + 2, y, R.vitt[0]); set(x + 1, y + 1, R.vitt[1]); set(x, y, R.vitt[0]); }
  }
  if (v === 5) for (let i = 0; i < 4; i++) {
    const x = 2 + ((h(i, 5, 65) * 12) | 0), y = 2 + ((h(i, 6, 67) * 11) | 0);
    set(x, y, i % 2 ? R.gul[0] : R.rosa[1]); set(x, y + 1, GS);
    if (i === 1) set(x + 1, y, R.gul[1]);
  }
}
const grasBild = (v) => bildAv('gras' + v, 16, 16, (P) => grasRuta(P, v), { kontur: false });
function grasVariant(tx, ty) {
  const h = hash(tx, ty, 11);
  return h < 0.22 ? 0 : h < 0.44 ? 1 : h < 0.63 ? 2 : h < 0.81 ? 3 : h < 0.92 ? 4 : 5;
}

// ---------------------------------------------------------------- mark som inte är köpt
const EJ0 = mix(R.gras[2], 0x8a9a5c, 0.38);
const ejBild = (v) => bildAv('ej' + v, 16, 16, (P) => {
  grasRuta(P, v + 7, EJ0, true);
  // torra fläckar och en liten sten: marken ser orörd ut
  const h = (i, k) => hash(i + v * 13, k, 77);
  const x = 2 + ((h(1, 1) * 10) | 0), y = 3 + ((h(1, 2) * 9) | 0), torr = mix(EJ0, R.sand[2], 0.3);
  P.px(x, y, torr); P.px(x + 1, y, torr); P.px(x + 2, y, torr); P.px(x + 1, y + 1, torr); P.px(x + 2, y + 1, torr);
  if (v === 1) { const sx = 9 + ((h(2, 1) * 4) | 0), sy = 9 + ((h(2, 2) * 4) | 0); P.px(sx, sy, mix(R.sten[1], EJ0, 0.3)); P.px(sx + 1, sy, mix(R.sten[2], EJ0, 0.3)); P.px(sx, sy + 1, mix(R.gras[4], EJ0, 0.4)); P.px(sx + 1, sy + 1, mix(R.gras[4], EJ0, 0.4)); }
}, { kontur: false });

// ---------------------------------------------------------------- vägen
// Plattor i varm sandsten: skift om 4 punkter, plattor 8 breda, förskjutna 4 varannan rad (perioden är 16, så det är sömlöst).
const FOG = mix(R.sand[2], R.sand[3], 0.3);
const PLATTOR = [R.sand[1], mix(R.sand[1], R.sand[0], 0.45), mix(R.sand[1], R.sand[2], 0.4), mix(R.sand[1], R.ora[0], 0.22), R.sand[1], mix(R.sand[1], R.sand[2], 0.18)];
function platta(x, y, v) {
  const rad = y >> 2, xx = (x + (rad & 1 ? 4 : 0)) & 15, i = xx >> 3;
  if ((y & 3) === 3 || (xx & 7) === 7) return FOG;
  let c = PLATTOR[(hash(i, rad, 5) * PLATTOR.length) | 0];
  if (v === 1 && rad === 2 && i === 0) c = mix(R.sand[1], R.sand[2], 0.55);        // en mörkare platta
  if ((y & 3) === 0) c = mix(c, R.sand[0], 0.3);                                   // ljus överkant
  if (v === 2 && rad === 1 && i === 1 && (xx & 7) === 3 && (y & 3) > 0) c = FOG;   // en spricka
  return c;
}
// avstånd in från kanten mot gräset (t < 0 = gräs). Yttre hörn rundas.
function falt(m, x, y) {
  const Rr = 3;
  const tN = m & 1 ? 99 : y + 0.5, tE = m & 2 ? 99 : 15.5 - x, tS = m & 4 ? 99 : 15.5 - y, tW = m & 8 ? 99 : x + 0.5;
  const h = (a, b) => (a < Rr && b < Rr ? Rr - Math.hypot(Rr - a, Rr - b) : Math.min(a, b));
  return Math.min(h(tN, tW), h(tN, tE), h(tS, tW), h(tS, tE));
}
const yttreHorn = (m) => (!(m & 1) && !(m & 8)) || (!(m & 1) && !(m & 2)) || (!(m & 4) && !(m & 8)) || (!(m & 4) && !(m & 2));
function vagBild(mask, v) {
  return bildAv('vag' + mask + '_' + v, 16, 16, (P) => {
    const m = mask & 15;
    const KS = R.sten;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const t = falt(m, x, y);
      if (t < 0.35) continue;                                   // gräset syns i det rundade hörnet
      if (t < 2.3) {
        // kantstenen: närmaste öppna sida avgör ljuset
        const dN = m & 1 ? 99 : y, dS = m & 4 ? 99 : 15 - y, dW = m & 8 ? 99 : x, dE = m & 2 ? 99 : 15 - x, d = Math.min(dN, dS, dW, dE);
        const ytter = t < 1.3;
        let c;
        if (d === dN || d === dW) c = ytter ? KS[0] : KS[1]; else c = ytter ? KS[2] : KS[1];
        const langs = d === dN || d === dS ? x : y;
        if ((langs & 7) === 5 && !(dN < 3 && dW < 3) && !(dN < 3 && dE < 3) && !(dS < 3 && dW < 3) && !(dS < 3 && dE < 3)) c = mix(c, KS[3], 0.55);   // skarv
        P.px(x, y, c);
        continue;
      }
      let c = platta(x, y, v);
      // kantstenens skugga på plattorna (ljuset kommer uppifrån vänster)
      if ((!(m & 1) && y === 2) || (!(m & 8) && x === 2)) c = mix(c, R.sand[3], 0.32);
      P.px(x, y, c);
    }
    // inre hörn: en liten hörnsten där två vägar möts och rutan snett emot är gräs
    const horn = [[1, 2, 16, 14, 0], [4, 2, 32, 14, 14], [4, 8, 64, 0, 14], [1, 8, 128, 0, 0]];
    for (const [a, b, dg, hx, hy] of horn) {
      if (!(m & a) || !(m & b) || (mask & dg)) continue;
      P.px(hx, hy, KS[0]); P.px(hx + 1, hy, KS[1]); P.px(hx, hy + 1, KS[1]); P.px(hx + 1, hy + 1, KS[2]);
    }
  }, { kontur: false });
}

// ---------------------------------------------------------------- skogen
const SKOG = [R.gras[1], 0x5fa040, 0x448438, 0x2f6a30, 0x234f2c, 0x1b3c28];
function skogsmonster() {
  return bildAv('skog', 64, 64, (P) => {
    P.rect(0, 0, 64, 64, SKOG[5]);
    const px = (x, y, c) => P.px(((x % 64) + 64) % 64, ((y % 64) + 64) % 64, c);
    const kronor = [];
    for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) {
      kronor.push([i * 16 + (j & 1 ? 8 : 0) + Math.round((hash(i, j, 3) - 0.5) * 6), j * 8 + 4 + Math.round((hash(i, j, 4) - 0.5) * 3), 7 + (hash(i, j, 5) < 0.4 ? 1 : 0), (hash(i, j, 6) * 3) | 0]);
    }
    kronor.sort((a, b) => a[1] - b[1]);
    // två varv så att kronorna överst (som går runt kanten) hamnar rätt under de nedersta
    for (let varv = 0; varv < 2; varv++) for (const [cx, cy, r, ton] of kronor) {
      if (varv === 1 && cy > 14) continue;
      const C = ton === 1 ? SKOG.map((c) => mix(c, R.gul[2], 0.1)) : ton === 2 ? SKOG.map((c) => mix(c, 0x1e5a50, 0.22)) : SKOG;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy * 1.08);
        if (d > r + 0.3) continue;
        let s = (dx * 0.45 + dy * 0.8) / r + (hash(cx + dx, cy + dy, 9) - 0.5) * 0.3;
        let c = s < -0.62 ? C[1] : s < -0.2 ? C[2] : s < 0.45 ? C[3] : C[4];
        if (d > r - 0.9 && dy > 1) c = C[4];
        px(cx + dx, cy + dy, c);
      }
      // ett par ljusa blad uppe till vänster
      px(cx - 3, cy - 4, C[0]); px(cx - 2, cy - 5, C[1]); px(cx - 4, cy - 2, C[1]);
    }
  }, { kontur: false });
}
// en krona som sticker ut över parkens kant (skogKant)
const kantkrona = (ton) => bildAv('kantkrona' + ton, 17, 16, (P) => {
  const C = ton === 1 ? SKOG.map((c) => mix(c, R.gul[2], 0.1)) : ton === 2 ? SKOG.map((c) => mix(c, 0x1e5a50, 0.22)) : SKOG;
  const cx = 8, cy = 8, r = 7;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const d = Math.hypot(dx, dy * 1.08);
    if (d > r + 0.3) continue;
    const s = (dx * 0.45 + dy * 0.8) / r + (hash(dx + ton * 7, dy, 9) - 0.5) * 0.3;
    P.px(cx + dx, cy + dy, s < -0.62 ? C[1] : s < -0.2 ? C[2] : s < 0.45 ? C[3] : C[4]);
  }
  P.px(cx - 3, cy - 4, C[0]); P.px(cx - 2, cy - 5, C[1]); P.px(cx - 4, cy - 2, C[1]);
});

// ---------------------------------------------------------------- staket
const T = R.tra;
function staketVag() {   // längs en över- eller underkant: 16 × 10, stolpar var 8:e punkt
  return klipp('staketV', 48, 10, (P) => {
    P.rect(0, 3, 48, 1, T[1]); P.rect(0, 4, 48, 1, T[3]);
    P.rect(0, 6, 48, 1, T[1]); P.rect(0, 7, 48, 1, T[3]);
    for (let x = 3; x < 48; x += 8) { P.rect(x, 1, 2, 8, T[1]); P.rect(x, 1, 1, 8, T[0]); P.px(x, 1, R.papper[0]); P.px(x + 1, 1, T[0]); P.px(x + 1, 8, T[3]); P.px(x, 8, T[2]); }
  }, 16, 0, 16, 10);
}
function staketLod() {   // längs en sidokant: 5 × 16, sett från sidan
  return klipp('staketL', 5, 48, (P) => {
    P.rect(2, 0, 1, 48, T[3]);
    for (let y = 2; y < 48; y += 8) { P.rect(1, y, 2, 6, T[1]); P.rect(1, y, 1, 6, T[0]); P.px(1, y, R.papper[0]); P.px(2, y + 5, T[3]); P.px(1, y + 5, T[2]); P.px(3, y + 2, T[2]); P.px(3, y + 4, T[2]); }
  }, 0, 16, 5, 16);
}

// ---------------------------------------------------------------- vimplar (entrén)
const VIMPEL = [R.rod, R.gul, R.bla, R.mynta];
function vimpelBild(farg, f) {
  return bildAv('mvimpel' + farg + '_' + f, 11, 11, (P) => {
    const C = VIMPEL[farg], len = 8, hh = 2;
    for (let i = 0; i < len; i++) {
      const half = Math.round(hh * (1 - i / len) + 0.2), dy = Math.round(Math.sin(i * 0.9 - f * Math.PI / 2) * (i / len) * 1.7);
      for (let j = -half; j <= half; j++) P.px(1 + i, 5 + j + dy, j === -half && half > 0 ? C[0] : j === half && half > 0 ? C[2] : C[1]);
    }
  });
}

// ---------------------------------------------------------------- entrén
// Bilden är 88 × 68 och ritas på (x − 4, y − 34). Öppningen är rutan x = 2 (bildens x 36–51).
const EW = 88, EH = 68, EOX = 4, EOY = 34, MARKEN = 64;
const entreLampor = [];      // [x, y] i bildens punkter
const entreFonster = [];     // [x, y] biljettluckornas övre vänstra hörn (10 × 7)
const entreLyktor = [];      // [x, y] lyktorna på pelarna (2 × 3)
const bagTopp = (x) => { const u = (x - 44) / 20.5; return Math.round(16 - 11 * Math.sqrt(Math.max(0, 1 - u * u))); };
function kur(P, x0) {
  const cx = x0 + 11;
  // väggen
  P.rect(x0 + 1, 47, 20, 17, R.papper[1]); P.rect(x0 + 1, 47, 1, 17, R.papper[0]); P.rect(x0 + 19, 47, 2, 17, R.papper[2]);
  P.rect(x0 + 1, 47, 20, 2, R.papper[3]);                                       // takets skugga på väggen
  P.rect(x0 + 1, 59, 20, 5, T[2]); P.rect(x0 + 1, 59, 20, 1, T[1]); P.rect(x0 + 1, 63, 20, 1, T[3]);
  for (let x = x0 + 5; x < x0 + 20; x += 5) P.rect(x, 60, 1, 3, T[3]);
  // luckan med biljettförsäljaren
  P.rect(x0 + 5, 49, 12, 9, T[3]); P.rect(x0 + 6, 50, 10, 7, R.mork[2]);
  P.rect(cx - 2, 52, 4, 4, HUD[0][1]); P.rect(cx - 2, 52, 1, 3, HUD[0][0]); P.rect(cx - 2, 51, 4, 1, R.bla[1]); P.rect(cx - 3, 52, 6, 1, R.bla[2]);
  P.px(cx - 1, 54, R.mork[3]); P.px(cx + 1, 54, R.mork[3]);
  P.rect(cx - 3, 56, 6, 1, R.rod[1]);
  P.rect(x0 + 4, 57, 14, 2, T[0]); P.rect(x0 + 4, 58, 14, 1, T[2]);
  // en biljett på panelen
  P.rect(cx - 3, 60, 6, 3, R.gul[0]); P.rect(cx - 3, 62, 6, 1, R.gul[2]); P.px(cx - 1, 61, R.rod[1]); P.px(cx + 1, 61, R.rod[1]);
  entreFonster.push([x0 + 6, 50]);
  // tälttaket, randigt i rött och gräddvitt
  for (let y = 36; y <= 46; y++) {
    const hw = Math.round((y - 35) * 13 / 11);
    for (let x = cx - hw; x < cx + hw; x++) {
      const rand = Math.min(5, Math.floor((x - cx + hw) / (2 * hw) * 6)), sk = rand < 2 ? 0 : rand < 4 ? 1 : 2;
      P.px(x, y, rand % 2 ? R.vitt[sk] : R.rod[sk === 0 ? 1 : sk === 1 ? 1 : 2]);
      if (rand % 2 === 0 && sk === 0 && x === cx - hw) P.px(x, y, R.rod[0]);
    }
  }
  // kappan
  for (let x = cx - 13; x < cx + 13; x++) {
    const b = Math.floor((x - cx + 13) / 3), c = b % 2 ? R.vitt[1] : R.rod[2];
    P.px(x, 47, c); if ((x - cx + 13) % 3 === 1) P.px(x, 48, b % 2 ? R.vitt[2] : R.rod[3]);
  }
  for (let x = cx - 11; x <= cx + 10; x += 4) { P.px(x, 46, R.lampaAv[0]); entreLampor.push([x, 46]); }
  // knoppen
  P.rect(cx - 1, 33, 2, 3, R.gul[1]); P.px(cx - 1, 33, R.gul[0]); P.px(cx, 35, R.gul[2]);
}
function pelare(P, x0) {
  for (let y = 24; y <= 60; y++) for (let x = x0; x < x0 + 7; x++) {
    const rad = Math.floor((y - 24) / 3);
    let c = R.tak[1];
    if ((y - 24) % 3 === 2 || x === x0 + (rad % 2 ? 2 : 5)) c = mix(R.tak[2], R.tak[3], 0.5);
    else if (x === x0) c = R.tak[0]; else if (x >= x0 + 5) c = R.tak[2];
    else if ((y - 24) % 3 === 0) c = mix(R.tak[1], R.tak[0], 0.35);
    P.px(x, y, c);
  }
  P.rect(x0 - 1, 21, 9, 3, R.sten[1]); P.rect(x0 - 1, 21, 9, 1, R.sten[0]); P.rect(x0 - 1, 23, 9, 1, R.sten[2]);
  P.rect(x0 - 1, 60, 9, 4, R.sten[2]); P.rect(x0 - 1, 60, 9, 1, R.sten[0]); P.rect(x0 - 1, 63, 9, 1, R.sten[3]); P.rect(x0 - 1, 61, 1, 2, R.sten[1]);
  // en liten lykta på pelaren
  P.rect(x0 + 2, 30, 4, 1, R.mork[1]); P.rect(x0 + 3, 31, 2, 3, R.lampaAv[0]); P.px(x0 + 4, 33, R.lampaAv[1]); P.rect(x0 + 2, 34, 4, 1, R.mork[2]); P.px(x0 + 3, 29, R.mork[1]); P.px(x0 + 4, 29, R.mork[2]);
  entreLyktor.push([x0 + 3, 31]);
}
const STJARNA = ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'];
function entreBild() {
  return bildAv('entre', EW, EH, (P) => {
    entreLampor.length = 0; entreFonster.length = 0; entreLyktor.length = 0;
    // flaggstängerna bakom skylten
    for (const x of [28, 60]) { P.rect(x, 3, 1, 12, R.tra[3]); P.px(x, 2, R.gul[1]); }
    // den rundade skylten
    for (let x = 24; x <= 64; x++) {
      const topp = bagTopp(x);
      for (let y = topp; y <= 20; y++) {
        const kant = y <= topp + 1 || y >= 19 || x <= 25 || x >= 63 || bagTopp(x - 2) > y || bagTopp(x + 2) > y;
        let c;
        if (kant) c = y === topp ? T[0] : y === 20 ? T[3] : x >= 63 ? T[2] : T[1];
        else c = (y === topp + 2 || bagTopp(x - 3) > y - 1) ? R.rod[0] : y >= 17 ? R.rod[2] : R.rod[1];
        P.px(x, y, c);
      }
    }
    // en guldstjärna och två små prydnader (ingen text)
    STJARNA.forEach((rad, j) => [...rad].forEach((ch, i) => { if (ch === '#') P.px(41 + i, 8 + j, j < 2 ? R.gul[0] : j > 4 ? R.gul[2] : R.gul[1]); }));
    for (const x of [33, 55]) { P.px(x, 13, R.vitt[0]); P.px(x - 1, 14, R.vitt[0]); P.px(x, 14, R.gul[0]); P.px(x + 1, 14, R.vitt[1]); P.px(x, 15, R.vitt[1]); }
    for (const x of [29, 59]) P.px(x, 16, R.gul[1]);
    // glödlamporna längs bågen
    for (let x = 26; x <= 62; x += 3) { const y = bagTopp(x) + 1; P.px(x, y, R.lampaAv[0]); entreLampor.push([x, y]); }
    for (let x = 28; x <= 60; x += 4) { P.px(x, 20, R.lampaAv[0]); entreLampor.push([x, 20]); }
    // knoppen högst upp
    P.rect(43, 2, 3, 3, R.gul[1]); P.px(43, 2, R.gul[0]); P.px(45, 4, R.gul[2]); P.px(44, 1, R.gul[0]);
    pelare(P, 29); pelare(P, 52);
    kur(P, 6); kur(P, 60);
  });
}
const fonsterLjus = () => bildAv('entreFonster', 10, 7, (P) => {
  P.rect(0, 0, 10, 7, R.lampaPa[1]); P.rect(0, 0, 10, 1, R.lampaPa[2]); P.rect(0, 5, 10, 2, R.lampaPa[2]); P.rect(1, 1, 3, 2, R.lampaPa[0]);
  P.rect(3, 2, 4, 4, HUD[0][0]); P.rect(3, 1, 4, 1, R.bla[1]); P.rect(2, 2, 6, 1, R.bla[2]); P.px(4, 4, R.mork[2]); P.px(6, 4, R.mork[2]); P.rect(2, 6, 6, 1, R.rod[1]);
}, { kontur: false });

const entre = {
  fot: [5, 2],
  hojd: 34,
  rita(g, x, y, t) {
    markskugga(g, x + 13, y + 30, 14, 3); markskugga(g, x + 67, y + 30, 14, 3);
    markskugga(g, x + 29, y + 30, 6, 2); markskugga(g, x + 52, y + 30, 6, 2);
    lagg(g, entreBild(), x - EOX, y - EOY);
    const f = ruta(t, 4, 1.6);
    lagg(g, vimpelBild(0, f), x - EOX + 28, y - EOY - 1);
    lagg(g, vimpelBild(2, (f + 2) % 4), x - EOX + 60, y - EOY - 1);
  },
  lampor(g, x, y, t) {
    entreBild();
    const ox = x - EOX, oy = y - EOY, steg = Math.floor(t * 4);
    for (const [fx, fy] of entreFonster) lagg(g, fonsterLjus(), ox + fx, oy + fy);
    for (const [lx, ly] of entreLyktor) { punkt(g, ox + lx, oy + ly, R.lampaPa[1], 2, 3); punkt(g, ox + lx, oy + ly, R.lampaPa[0], 1, 2); }
    entreLampor.forEach(([lx, ly], i) => {
      const k = (i + steg) % 3;
      punkt(g, ox + lx, oy + ly, R.lampaPa[k === 0 ? 0 : k === 1 ? 1 : 2]);
      if (k === 0) { g.globalAlpha = 0.45; punkt(g, ox + lx - 1, oy + ly, R.lampaPa[2], 3, 1); punkt(g, ox + lx, oy + ly - 1, R.lampaPa[2], 1, 3); g.globalAlpha = 1; punkt(g, ox + lx, oy + ly, R.lampaPa[0]); }
    });
    punkt(g, ox + 43, oy + 2, R.lampaPa[1], 3, 3); punkt(g, ox + 43, oy + 2, R.lampaPa[0], 2, 2);
    // stjärnan på skylten lyser
    STJARNA.forEach((rad, j) => [...rad].forEach((ch, i) => { if (ch === '#') punkt(g, ox + 41 + i, oy + 8 + j, R.lampaPa[j < 4 ? 0 : 1]); }));
    for (const sx of [33, 55]) { punkt(g, ox + sx - 1, oy + 14, R.lampaPa[1], 3, 1); punkt(g, ox + sx, oy + 13, R.lampaPa[1], 1, 3); punkt(g, ox + sx, oy + 14, R.lampaPa[0]); }
  },
  ljus() {
    return [[40, 22, 30, 0xffd890, 1], [40, -21, 30, 0xffb060, 1], [40, -22, 16, 0xffe0a0, 0.8], [13, 26, 18, 0xffd890, 0.85], [67, 26, 18, 0xffd890, 0.85], [28, 2, 9, 0xffe0a0, 0.7], [51, 2, 9, 0xffe0a0, 0.7]];
  },
  ikon() {
    return bildAv('ikon-entre', 24, 24, (P) => {
      for (const x0 of [3, 17]) { P.rect(x0, 11, 4, 11, R.tak[1]); P.rect(x0, 11, 1, 11, R.tak[0]); P.rect(x0 + 3, 11, 1, 11, R.tak[2]); for (let y = 13; y < 22; y += 3) P.rect(x0, y, 4, 1, R.tak[2]); P.rect(x0 - 1, 20, 6, 2, R.sten[1]); P.rect(x0 - 1, 21, 6, 1, R.sten[2]); }
      for (let x = 2; x <= 21; x++) {
        const u = (x - 11.5) / 10, topp = Math.round(7 - 5 * Math.sqrt(Math.max(0, 1 - u * u)));
        for (let y = topp; y <= 10; y++) P.px(x, y, y === topp ? T[0] : y === 10 ? T[3] : y === topp + 1 || x < 4 || x > 19 ? T[1] : y === 9 ? R.rod[2] : R.rod[1]);
        if (x % 3 === 0) P.px(x, topp + 1, R.lampaAv[0]);
      }
      P.rect(11, 5, 2, 3, R.gul[1]); P.rect(10, 6, 4, 1, R.gul[0]);
      P.rect(11, 0, 1, 2, R.tra[3]); P.rect(12, 0, 3, 2, R.rod[1]);
    });
  },
};

// ---------------------------------------------------------------- menyikonerna (16 × 16)
const MI = (namn, f) => () => bildAv('meny-' + namn, 16, 16, f);
function hjul(P, cx, cy, r, f) { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const d = Math.hypot(dx, dy); if (d <= r + 0.3) { const c = f(dx, dy, d); if (c != null) P.px(cx + dx, cy + dy, c); } } }
export const MENY = {
  // en bit plattsatt gångväg med kantsten
  vag: MI('vag', (P) => {
    for (let y = 2; y < 14; y++) for (let x = 1; x < 15; x++) {
      if ((x === 1 || x === 14) && (y === 2 || y === 13)) continue;
      const kant = y === 2 || y === 13 || x === 1 || x === 14;
      P.px(x, y, kant ? ((y === 2 || x === 1) ? R.sten[0] : R.sten[2]) : platta(x - 2, y - 3, 0));
    }
  }),
  // attraktioner: ett litet pariserhjul
  ak: MI('ak', (P) => {
    P.linje(7, 7, 3, 14, R.metall[2]); P.linje(8, 7, 12, 14, R.metall[3]);
    hjul(P, 7, 7, 6, (dx, dy, d) => (d > 4.6 ? (dx + dy < 0 ? R.rod[0] : R.rod[1]) : null));
    P.linje(2, 7, 13, 7, R.metall[1]); P.linje(7, 2, 7, 12, R.metall[1]); P.linje(3, 3, 11, 11, R.metall[2]); P.linje(11, 3, 3, 11, R.metall[2]);
    P.rect(7, 6, 2, 2, R.gul[1]); P.px(7, 6, R.gul[0]);
    const kul = [R.gul[1], R.bla[1], R.mynta[1], R.rosa[1]];
    [[7, 1], [13, 7], [7, 13], [1, 7], [3, 3], [11, 3], [11, 11], [3, 11]].forEach(([x, y], i) => { P.rect(x, y, 2, 2, kul[i % 4]); });
    P.rect(2, 14, 12, 1, R.sten[2]);
  }),
  // stånd: en kiosk med randig markis
  stand: MI('stand', (P) => {
    P.rect(3, 7, 10, 8, R.papper[1]); P.rect(3, 7, 1, 8, R.papper[0]); P.rect(12, 7, 1, 8, R.papper[2]);
    P.rect(5, 8, 6, 3, R.mork[2]); P.rect(4, 11, 8, 1, T[0]); P.rect(3, 12, 10, 3, T[2]); P.rect(3, 12, 10, 1, T[1]);
    for (let x = 1; x < 15; x++) { const r = Math.floor((x - 1) / 2) % 2; P.rect(x, 3, 1, 4, r ? R.vitt[0] : R.rod[1]); P.px(x, 3, r ? R.vitt[0] : R.rod[0]); P.px(x, 6, r ? R.vitt[2] : R.rod[2]); if ((x - 1) % 2 === 0) P.px(x, 7, r ? R.vitt[1] : R.rod[2]); }
    P.rect(7, 1, 2, 2, R.rosa[1]); P.px(7, 1, R.rosa[0]);
  }),
  // spel: ett lyckohjul
  spel: MI('spel', (P) => {
    P.rect(7, 12, 2, 3, T[2]); P.rect(4, 14, 8, 1, T[3]);
    const F = [R.rod[1], R.gul[1], R.bla[1], R.vitt[0], R.mynta[1], R.rosa[1], R.gul[0], R.lila[1]];
    hjul(P, 7, 7, 6, (dx, dy, d) => {
      if (d > 5.2) return dx + dy < 0 ? T[0] : T[2];
      if (d < 1.2) return R.gul[0];
      return F[Math.floor((Math.atan2(dy + 0.01, dx + 0.01) + Math.PI) / (Math.PI * 2) * 8) % 8];
    });
    P.rect(7, 0, 2, 2, R.rod[2]); P.px(7, 2, R.rod[2]);
  }),
  // dekor: ett träd och en blomma
  dekor: MI('dekor', (P) => {
    P.rect(7, 10, 2, 5, T[2]); P.rect(7, 10, 1, 5, T[1]); P.px(6, 14, T[2]); P.px(9, 14, T[3]);
    hjul(P, 7, 6, 5, (dx, dy) => { const s = (dx * 0.5 + dy * 0.8) / 5; return s < -0.45 ? R.gras[0] : s < 0 ? R.gras[1] : s < 0.5 ? R.gras[2] : R.gras[3]; });
    P.px(12, 12, R.rosa[1]); P.px(13, 11, R.rosa[0]); P.px(13, 12, R.gul[1]); P.px(14, 12, R.rosa[1]); P.px(13, 13, R.rosa[2]); P.px(13, 14, R.gras[3]);
    P.px(2, 13, R.gul[0]); P.px(2, 14, R.gras[3]);
  }),
  // personal: en anställd i keps
  personal: MI('personal', (P) => {
    P.rect(3, 11, 10, 4, R.gras[2]); P.rect(3, 11, 2, 4, R.gras[1]); P.rect(11, 11, 2, 4, R.gras[3]); P.rect(4, 10, 8, 1, R.gras[2]);
    P.rect(7, 10, 2, 2, R.vitt[0]);
    P.rect(4, 4, 8, 6, HUD[0][1]); P.rect(4, 4, 2, 5, HUD[0][0]); P.rect(5, 9, 6, 1, HUD[0][2]);
    P.px(6, 7, R.mork[3]); P.px(9, 7, R.mork[3]); P.px(5, 8, R.rosa[1]); P.px(10, 8, R.rosa[1]);
    P.rect(4, 1, 8, 3, R.bla[1]); P.rect(4, 1, 3, 1, R.bla[0]); P.rect(10, 2, 2, 2, R.bla[2]); P.rect(3, 4, 11, 1, R.bla[2]); P.rect(7, 2, 2, 1, R.gul[1]);
  }),
  // riv: en slägga och lite grus
  riv: MI('riv', (P) => {
    P.linje(4, 13, 10, 7, T[1]); P.linje(5, 13, 11, 7, T[2]); P.px(4, 13, T[0]);
    for (let i = 0; i < 6; i++) { P.rect(8 + i, 1 + i, 3, 3, R.metall[2]); }
    for (let i = 0; i < 6; i++) { P.px(8 + i, 1 + i, R.metall[0]); P.px(9 + i, 1 + i, R.metall[1]); P.px(10 + i, 3 + i, R.metall[3]); }
    P.rect(1, 14, 2, 1, R.sten[2]); P.px(11, 14, R.sten[1]); P.rect(13, 13, 2, 2, R.tak[1]); P.px(13, 13, R.tak[0]); P.px(1, 10, R.gul[1]); P.px(2, 8, R.gul[0]);
  }),
  // flytta: pilar åt fyra håll
  flytta: MI('flytta', (P) => {
    const C = R.bla;
    P.rect(7, 3, 2, 10, C[1]); P.rect(3, 7, 10, 2, C[1]); P.rect(7, 3, 1, 10, C[0]); P.rect(3, 7, 10, 1, C[0]);
    for (let i = 0; i < 3; i++) {
      P.rect(7 - i, 1 + i, 2 + i * 2, 1, i ? C[1] : C[0]); P.rect(7 - i, 14 - i, 2 + i * 2, 1, C[2]);
      P.rect(1 + i, 7 - i, 1, 2 + i * 2, i ? C[1] : C[0]); P.rect(14 - i, 7 - i, 1, 2 + i * 2, C[2]);
    }
    P.rect(7, 7, 2, 2, R.vitt[0]);
  }),
};

// ---------------------------------------------------------------- köfållan
// Gatsten i varmgrå sten (4 × 4, förskjuten 2 varannan rad: sömlöst) så att kön skiljer sig från gångvägens sandstensplattor.
// På stängda sidor står svarvade stolpar med mässingsknopp och ett rött rep som hänger emellan.
const KO0 = mix(R.sten[1], R.mork[0], 0.2);
const KOFOG = mix(KO0, R.sten[3], 0.42);
const KOSTEN = [KO0, mix(KO0, R.sten[0], 0.35), mix(KO0, R.sten[2], 0.3), mix(KO0, R.rosa[2], 0.14), KO0, mix(KO0, R.sten[0], 0.15)];
function gatsten(x, y, v) {
  const rad = y >> 2, xx = (x + (rad & 1 ? 2 : 0)) & 15, i = xx >> 2;
  if ((y & 3) === 3 || (xx & 3) === 3) return KOFOG;
  let c = KOSTEN[(hash(i + v * 5, rad, 29) * KOSTEN.length) | 0];
  if ((y & 3) === 0) c = mix(c, R.sten[0], 0.28);                                   // ljus överkant
  return c;
}
// en stolpe, 5 hög, med foten på raden gy. del: 0 = hel (2 bred), 1 = bara den ljusa halvan, 2 = bara den mörka halvan
// (halvorna står i rutans kant och blir en hel stolpe ihop med grannrutans halva)
function koStolpe(P, x, gy, del = 0) {
  const y = gy - 4;
  if (del !== 2) { P.px(x, y, R.gul[0]); P.px(x, y + 1, R.gul[2]); P.rect(x, y + 2, 1, 3, T[3]); }
  if (del !== 1) { const xx = del === 0 ? x + 1 : x; P.px(xx, y, R.gul[1]); P.px(xx, y + 1, R.gul[3]); P.rect(xx, y + 2, 1, 3, T[4]); if (xx < 15) P.px(xx + 1, gy, mix(KO0, R.sten[4], 0.4)); }
}
// repet mellan två stolpar längs en över- eller underkant: fäst på raden y, hänger 1–2 punkter
function koRep(P, x0, x1, y) {
  const n = x1 - x0 + 1;
  for (let i = 0; i < n; i++) {
    const d = Math.min(i, n - 1 - i), dy = d === 0 ? 0 : d < 3 ? 1 : 2;
    P.px(x0 + i, y + dy, d === 0 ? R.rod[0] : dy === 2 ? R.rod[2] : R.rod[1]);
  }
}
function koBild(mask, v) {
  return bildAv('ko' + mask + '_' + v, 16, 16, (P) => {
    const m = mask & 15, N = !(m & 1), E = !(m & 2), S = !(m & 4), W = !(m & 8);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      let c = gatsten(x, y, v);
      // en smal kantsten på stängda sidor
      if ((N && y === 0) || (W && x === 0)) c = R.sten[0];
      else if ((S && y === 15) || (E && x === 15)) c = R.sten[3];
      else if ((N && y === 1) || (W && x === 1)) c = mix(c, R.sten[3], 0.25);
      P.px(x, y, c);
    }
    const vandrat = (gy) => {
      // stolpar: hörn (2 breda) där sidan också är stängd, annars en halv stolpe i rutans kant
      if (W) koStolpe(P, 1, gy); else koStolpe(P, 0, gy, 2);
      if (E) koStolpe(P, 13, gy); else koStolpe(P, 15, gy, 1);
      koRep(P, W ? 3 : 1, E ? 12 : 14, gy - 3);
    };
    const lodrat = (x, rx) => {
      // sedd från sidan: stolpar var 8:e punkt och repet som en röd linje mellan dem
      const nedre = S ? 15 : 13;
      if (!N) { koStolpe(P, x, 5); P.px(rx, 0, R.rod[1]); }
      if (!S) koStolpe(P, x, 13);
      for (let y = 6; y <= nedre - 5; y++) P.px(rx, y, y === 6 ? R.rod[0] : y === nedre - 5 ? R.rod[2] : R.rod[1]);
      if (!S) { P.px(rx, 14, R.rod[0]); P.px(rx, 15, R.rod[1]); }
    };
    if (N) vandrat(5);
    if (W) lodrat(1, 1);
    if (E) lodrat(13, 14);
    if (S) vandrat(15);
  }, { kontur: false });
}
// pilen in mot attraktionen (11 × 10 med kontur)
const PIL = ['....#....', '...###...', '..#####..', '.#######.', '#########', '..#####..', '..#####..', '..#####..'];
const pilBild = () => bildAv('koPil', 11, 10, (P) => {
  PIL.forEach((rad, j) => [...rad].forEach((ch, i) => {
    if (ch !== '#') return;
    const hoger = rad[i + 1] !== '#', nere = !PIL[j + 1] || PIL[j + 1][i] !== '#';
    P.px(1 + i, 1 + j, nere ? R.vitt[2] : hoger ? R.vitt[1] : R.vitt[0]);
  }));
});
// skylten «här kan ingen stå i kö» (17 × 17 med kontur): en liten kö i en röd ring med ett streck över
const ingenKoBild = () => bildAv('ingenKo', 17, 17, (P) => {
  const cx = 8, cy = 8;
  for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
    const d = Math.hypot(dx, dy);
    if (d > 7.4) continue;
    const s = dx + dy;
    P.px(cx + dx, cy + dy, d > 5.4 ? (s < -4 ? R.rod[0] : s > 5 ? R.rod[2] : R.rod[1]) : (s > 4 ? R.vitt[1] : R.vitt[0]));
  }
  // två små gäster i kö: en längre fram och en bakom
  // en liten gäst: runt huvud och kropp
  P.rect(7, 3, 3, 3, R.mork[1]); P.px(7, 3, R.mork[0]); P.px(9, 5, R.mork[2]);
  P.rect(7, 7, 3, 1, R.mork[1]); P.rect(6, 8, 5, 4, R.mork[1]); P.rect(6, 8, 1, 3, R.mork[0]); P.rect(10, 9, 1, 3, R.mork[2]); P.rect(7, 12, 3, 1, R.mork[2]);
  // strecket, uppifrån vänster och ner till höger
  for (let i = -4; i <= 4; i++) { P.px(cx + i, cy + i, R.rod[1]); P.px(cx + i + 1, cy + i, R.rod[1]); P.px(cx + i, cy + i + 1, R.rod[2]); }
});
const ingenKoRing = (r) => bildAv('ingenKoRing' + r, r * 2 + 1, r * 2 + 1, (P) => {
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const d = Math.hypot(dx, dy); if (d <= r + 0.4 && d > r - 0.6) P.px(r + dx, r + dy, R.rod[0]); }
}, { kontur: false });

// ---------------------------------------------------------------- MARK
const STAKET_O = { n: [0, -8], s: [0, 8], v: [-2, -6], o: [14, -6] };
export const MARK = {
  ANTAL_GRAS,
  gras(g, x, y, tx, ty) { g.drawImage(grasBild(grasVariant(tx, ty)), Math.round(x), Math.round(y)); },
  // mask: 1 upp, 2 höger, 4 ner, 8 vänster. Valfritt: 16 = uppe till höger, 32 = nere till höger, 64 = nere till vänster,
  // 128 = uppe till vänster är också väg (då ritas ingen hörnsten där, så att torg blir släta).
  vag(g, x, y, mask, tx = 0, ty = 0, gras = true) {
    mask &= 255;
    if (gras && yttreHorn(mask)) MARK.gras(g, x, y, tx, ty);
    const h = hash(tx, ty, 23), v = h < 0.72 ? 0 : h < 0.88 ? 1 : 2;
    g.drawImage(vagBild(mask, v), Math.round(x), Math.round(y));
  },
  skog(g, x, y, tx, ty) {
    g.drawImage(skogsmonster(), (((tx % 4) + 4) % 4) * 16, (((ty % 4) + 4) % 4) * 16, 16, 16, Math.round(x), Math.round(y), 16, 16);
  },
  // Utöver kontraktet: trädkronor som hänger ut över parkens kant. (x, y) = skogsrutan, sida = den sida som vetter mot parken.
  skogKant(g, x, y, sida, tx = 0, ty = 0) {
    for (let i = 0; i < 2; i++) {
      const a = 3 + i * 8 + Math.round((hash(tx * 2 + i, ty, 31) - 0.5) * 3), d = Math.round(hash(tx, ty * 2 + i, 33) * 3), ton = (hash(tx + i, ty, 35) * 3) | 0;
      let cx, cy;
      if (sida === 's') { cx = x + a; cy = y + 13 + d; } else if (sida === 'n') { cx = x + a; cy = y + 2 - d; } else if (sida === 'o') { cx = x + 13 + d; cy = y + a; } else { cx = x + 2 - d; cy = y + a; }
      if (sida !== 'n') markskugga(g, cx + 1, cy + 7, 7, 2, 0.22);
      lagg(g, kantkrona(ton), cx - 8, cy - 8);
    }
  },
  ejKopt(g, x, y, tx, ty) { g.drawImage(ejBild((hash(tx, ty, 17) * 3) | 0), Math.round(x), Math.round(y)); },
  staket(g, x, y, sida) {
    const [dx, dy] = STAKET_O[sida] || STAKET_O.n;
    if (sida === 'n' || sida === 's') { g.globalAlpha = 0.2; punkt(g, x, y + dy + 10, 0x1e1a14, 16, 1); g.globalAlpha = 1; lagg(g, staketVag(), x + dx, y + dy); }
    else { g.globalAlpha = 0.2; punkt(g, x + dx + 3, y, 0x1e1a14, 1, 16); g.globalAlpha = 1; lagg(g, staketLod(), x + dx, y + dy); }
  },
  // En ruta köfålla. mask som för vag(): 1 upp, 2 höger, 4 ner, 8 vänster = den sidan är öppen (nästa del av kön,
  // attraktionens ingång eller gångvägen som kön börjar vid). Alla andra sidor får stolpar och rött rep.
  ko(g, x, y, mask, tx = 0, ty = 0) {
    g.drawImage(koBild(mask & 15, hash(tx, ty, 37) < 0.5 ? 0 : 1), Math.round(x), Math.round(y));
  },
  // Pilen på den körutan som ligger mot attraktionen: pekar uppåt och guppar. (x, y) = rutans övre vänstra hörn.
  koPil(g, x, y, t = 0) {
    const d = Math.round(Math.sin(t * 5));
    markskugga(g, x + 8, y + 14, 4 - (d < 0 ? 1 : 0), 1, 0.22);
    lagg(g, pilBild(), x + 3, y + 3 + d);
  },
  // Varningen «här kan ingen stå i kö» (kön sitter inte ihop med en gångväg). (x, y) = skyltens mitt. Pulserar en gång i sekunden.
  ingenKo(g, x, y, t = 0) {
    const f = ((t % 1) + 1) % 1, upp = f < 0.16 ? 1 : 0;
    x = Math.round(x); y = Math.round(y) - upp;
    if (f < 0.4) { const r = f < 0.14 ? 9 : f < 0.27 ? 10 : 11; g.globalAlpha = f < 0.14 ? 0.85 : f < 0.27 ? 0.5 : 0.22; lagg(g, ingenKoRing(r), x - r, y - r); g.globalAlpha = 1; }
    lagg(g, ingenKoBild(), x - 8, y - 8);
  },
  saljskylt(g, x, y) {
    markskugga(g, x + 8, y + 13, 5, 2);
    lagg(g, bildAv('saljskylt', 16, 18, (P) => {
      P.rect(7, 10, 2, 7, T[2]); P.rect(7, 10, 1, 7, T[1]); P.px(8, 16, T[3]);
      P.rect(2, 1, 12, 10, R.papper[1]); P.rect(2, 1, 12, 1, R.papper[0]); P.rect(2, 1, 1, 10, R.papper[0]); P.rect(2, 10, 12, 1, R.papper[3]); P.rect(13, 2, 1, 9, R.papper[2]);
      P.ram(3, 2, 10, 8, T[2]);
      // myntet
      hjul(P, 8, 6, 2, (dx, dy) => (dx + dy < -1 ? R.gul[0] : dx + dy > 1 ? R.gul[2] : R.gul[1]));
      P.px(8, 5, R.gul[3]); P.px(8, 6, R.gul[3]); P.px(8, 7, R.gul[3]);
      P.px(3, 2, R.gul[1]); P.px(12, 2, R.gul[1]);
    }), x, y - 4);
  },
};

export const SPRITES = { entre };

// ---------------------------------------------------------------- galleriet: en liten park
const KARTA = [
  'SSSSSSSSSSS',
  'S.###.#.eeS',
  'S.#.###.eeS',
  'S#####..eeS',
  'S.#.##..eeS',
  'S....#..eeS',
  'S....#..eeS',
  'SSSSS#SSSSS',
];
function ritaPark(g, ox, oy, t) {
  const vid = (tx, ty) => (KARTA[ty] && KARTA[ty][tx]) || 'S', vag = (tx, ty) => vid(tx, ty) === '#';
  for (let ty = 0; ty < KARTA.length; ty++) for (let tx = 0; tx < KARTA[0].length; tx++) {
    const c = vid(tx, ty), x = ox + tx * 16, y = oy + ty * 16;
    if (c === 'S') MARK.skog(g, x, y, tx, ty);
    else if (c === 'e') MARK.ejKopt(g, x, y, tx, ty);
    else if (c === '#') {
      const m = (vag(tx, ty - 1) ? 1 : 0) | (vag(tx + 1, ty) ? 2 : 0) | (vag(tx, ty + 1) || ty === KARTA.length - 1 ? 4 : 0) | (vag(tx - 1, ty) ? 8 : 0)
        | (vag(tx + 1, ty - 1) ? 16 : 0) | (vag(tx + 1, ty + 1) ? 32 : 0) | (vag(tx - 1, ty + 1) ? 64 : 0) | (vag(tx - 1, ty - 1) ? 128 : 0);
      MARK.vag(g, x, y, m, tx, ty);
    } else MARK.gras(g, x, y, tx, ty);
  }
  // skogskanten, uppifrån och ner
  for (let ty = 0; ty < KARTA.length; ty++) {
    for (let tx = 0; tx < KARTA[0].length; tx++) {
      if (vid(tx, ty) !== 'S') continue;
      const x = ox + tx * 16, y = oy + ty * 16;
      if (ty + 1 < KARTA.length && vid(tx, ty + 1) !== 'S') MARK.skogKant(g, x, y, 's', tx, ty);
      if (tx + 1 < KARTA[0].length && vid(tx + 1, ty) !== 'S') MARK.skogKant(g, x, y, 'o', tx, ty);
      if (tx > 0 && vid(tx - 1, ty) !== 'S') MARK.skogKant(g, x, y, 'v', tx, ty);
    }
    // staketet mot marken som inte är köpt
    if (vid(8, ty) === 'e') MARK.staket(g, ox + 7 * 16, oy + ty * 16, 'o');
    if (ty === 3) MARK.saljskylt(g, ox + 8 * 16 + 8, oy + ty * 16);
    if (ty === 4) entre.rita(g, ox + 3 * 16, oy + 5 * 16, t, { natt: 0 });
  }
  for (let tx = 0; tx < KARTA[0].length; tx++) if (vid(tx, 7) === 'S' && vid(tx, 6) !== 'S' && !(tx >= 3 && tx <= 7)) MARK.skogKant(g, ox + tx * 16, oy + 7 * 16, 'n', tx, 7);
}
export function galleri(g, t, o) {
  const PW = KARTA[0].length * 16, PH = KARTA.length * 16;
  // dag och natt sida vid sida
  for (const natt of [0, 1]) {
    const ox = 2 + natt * (PW + 4), oy = 2;
    g.save(); g.beginPath(); g.rect(ox, oy, PW, PH); g.clip();
    ritaPark(g, ox, oy, t);
    if (natt) {
      const L = { natt: o.NATT.natt };
      o.nattTon(g, o.W, o.H, o.NATT.ton);
      const ex = ox + 3 * 16, ey = oy + 5 * 16;
      for (const l of entre.ljus(t, L)) o.glod(g, ex + l[0], ey + l[1], l[2], l[3], l[4] == null ? 1 : l[4]);
      entre.lampor(g, ex, ey, t, L);
    }
    g.restore();
  }
  // vägens 16 maskar
  let y = PH + 8;
  for (let m = 0; m < 16; m++) { const x = 2 + m * 22; o.grasYta(x - 2, y - 2, 20, 20); MARK.vag(g, x, y, m, m, 3); }
  // gräsets varianter, ej köpt mark, skog, staket och skylten
  y += 24;
  for (let v = 0; v < ANTAL_GRAS; v++) g.drawImage(grasBild(v), 2 + v * 17, y);
  for (let v = 0; v < 3; v++) g.drawImage(ejBild(v), 110 + v * 17, y);
  for (let i = 0; i < 4; i++) MARK.skog(g, 168 + i * 16, y, i, 0);
  o.grasYta(240, y - 8, 112, 32);
  MARK.staket(g, 244, y, 'n'); MARK.staket(g, 260, y, 'n'); MARK.staket(g, 244, y, 'v'); MARK.staket(g, 260, y, 'o'); MARK.staket(g, 244, y, 's'); MARK.staket(g, 260, y, 's');
  MARK.saljskylt(g, 290, y + 2);
  let ix = 310; for (const k of ['entre']) { g.drawImage(SPRITES[k].ikon(), ix, y - 6); ix += 26; }
  // menyikonerna
  y += 30;
  let x = 2;
  for (const k of Object.keys(MENY)) { g.fillStyle = '#f2e0b8'; g.fillRect(x, y, 20, 20); g.drawImage(MENY[k](), x + 2, y + 2); x += 24; }
  // entrén i fyra bildrutor på natten
  y += 26;
  for (let i = 0; i < 4; i++) {
    const cx = 2 + i * 89, tt = t + i * (o.dt || 0.2), natt = i >= 2;
    g.save(); g.beginPath(); g.rect(cx, y, 88, 72); g.clip();
    o.grasYta(cx, y, 88, 72);
    for (let k = 0; k < 3; k++) MARK.vag(g, cx + 36, y + 22 + k * 16, k === 0 ? 4 : 5, 2, k);
    entre.rita(g, cx + 4, y + 36, tt, {});
    if (natt) {
      o.nattTon(g, o.W, o.H, o.NATT.ton);
      for (const l of entre.ljus(tt, {})) o.glod(g, cx + 4 + l[0], y + 36 + l[1], l[2], l[3], l[4] == null ? 1 : l[4]);
      entre.lampor(g, cx + 4, y + 36, tt, { natt: 1 });
    }
    g.restore();
  }
}
