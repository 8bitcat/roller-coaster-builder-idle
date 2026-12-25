// Spelarens egen berg- och dalbana: spår ruta för ruta (BANA) och stationen (SPRITES.egenbana). Se GRAFIK.md.
// Drömgården-stilen: ljus uppifrån vänster, 3–5 toner per material, sel-out-kontur, varma färger.
//
// Marken i en ruta är (X, Z) = 0–16, höjden H lyfter bilden rakt upp: skärm = (X, Z − H). Spårets mitt går genom
// kanternas mittpunkter (8), rälsen ligger 3 punkter från mitten. Varje sorts ruta ritas en gång och sparas.
// Skarvarna: bilden ritas lite utanför rutan, konturen läggs på, och sedan sparas bara det som hör till rutan.
// Stöttorna står i skarvarna. Rutan till höger om (nedanför) en skarv ritar stöttan i den, så att den bara finns en gång.
import { R, HUD, bildAv, lagg, punkt, A } from './hjalp.js';

export const NIVA = 10;
const SKUGGA = 0x1e1a14, MORKT = 0x1c1626;
const GRON = [0xb4f0b0, 0x4cc47c, 0x2a905e, 0x1c5e48];
const GULD = [0xfff0a0, 0xf6c840, 0xcc8c28, 0x8c5820];
const FARG = [R.rod, R.bla, GRON, GULD];            // rälsen och stöttorna
const VAGN = [R.bla, R.ora, R.rod, R.lila];         // vagnarna får en färg som syns mot rälsen
const TAK = [R.rod, R.bla, GRON, R.gul];
const farg = (n) => ((n | 0) % 4 + 4) % 4;
const HALV = Math.PI / 2;

// ---------- spårets form ----------
const KX = [8, 16, 8, 0], KZ = [0, 8, 16, 8];
// höjden i bildpunkter vid u. s0/s1 = lutningen (nivåer per ruta) i kanterna; utan dem är backen rak.
function hojdAv(h0, h1, s0, s1, u) {
  const k = h1 - h0;
  if (s0 == null) s0 = k;
  if (s1 == null) s1 = k;
  const u2 = u * u, u3 = u2 * u;
  return NIVA * ((2 * u3 - 3 * u2 + 1) * h0 + (u3 - 2 * u2 + u) * s0 + (3 * u2 - 2 * u3) * h1 + (u3 - u2) * s1);
}
function markPunkt(inn, ut, u) {
  if ((inn + ut) % 2 === 0) return [KX[inn] + (KX[ut] - KX[inn]) * u, KZ[inn] + (KZ[ut] - KZ[inn]) * u];
  const cx = inn === 1 || ut === 1 ? 16 : 0, cz = inn === 2 || ut === 2 ? 16 : 0;
  const c = Math.cos(u * HALV), s = Math.sin(u * HALV);
  return [cx + (KX[inn] - cx) * c + (KX[ut] - cx) * s, cz + (KZ[inn] - cz) * c + (KZ[ut] - cz) * s];
}

// ---------- en ruta spår ----------
const OX = 4, OY = 62, BB = 25, BH = 84;
const rutor = new Map();
function sparBild(d) {
  let { in: i, ut, h0, h1 } = d, s0 = d.s0, s1 = d.s1;
  if (s0 == null) s0 = h1 - h0;
  if (s1 == null) s1 = h1 - h0;
  if (i > ut) { [i, ut, h0, h1, s0, s1] = [ut, i, h1, h0, -s1, -s0]; }
  const f = farg(d.farg), ked = d.kedja ? 1 : 0;
  // s0 och s1 är steg om 0,5 mellan −4 och 4
  const k = ((((((i * 4 + ut) * 8 + h0) * 8 + h1) * 20 + Math.round(s0 * 2) + 10) * 20 + Math.round(s1 * 2) + 10) * 4 + f) * 2 + ked;
  let c = rutor.get(k);
  if (!c) { c = ritaRuta(i, ut, h0, h1, s0, s1, FARG[f], ked); rutor.set(k, c); }
  return c;
}
function ritaRuta(i, ut, h0, h1, s0, s1, r, kedja) {
  const sida = i === 1 && ut === 3, djup = i === 0 && ut === 2;
  const H = (u) => hojdAv(h0, h1, s0, s1, u);
  const HX = (X) => H(1 - X / 16);                    // vågrät ruta: in = 1 (höger) efter sorteringen
  const cx = i === 1 || ut === 1 ? 16 : 0, cz = i === 2 || ut === 2 ? 16 : 0;
  const uKurva = (X, Z) => { const a = Math.atan2(Math.abs(Z - cz), Math.abs(X - cx)) / HALV; return i % 2 === 1 ? 1 - a : a; };
  // (längs spåret, tvärs spåret) för en markpunkt
  const lage = (X, Z) => {
    if (sida) return [X, Z - 8];
    if (djup) return [Z, X - 8];
    return [uKurva(X, Z) * 12, Math.hypot(X - cx, Z - cz) - 8];
  };
  const arRals = (X, Z) => { const v = Math.abs(lage(X, Z)[1]); return v >= 2.5 && v < 3.5; };
  const hogt = Math.max(h0, h1) >= 1;
  // färg och vikt (högst vikt syns) för en punkt på spåret
  const yta = (X, Z) => {
    const [s, v] = lage(X, Z);
    if (Math.abs(v) >= 4.5) return null;
    if (arRals(X, Z)) return [r[0], 5];
    if (arRals(X, Z - 1) || arRals(X - 1, Z)) return [r[2], 4];
    if (kedja && Math.abs(v) < 0.5) return [((Math.floor(s) % 3) + 3) % 3 ? R.metall[0] : R.metall[3], 3];
    if (kedja && Math.abs(v) < 1.5) return [R.mork[2], 3];
    const m = ((Math.floor(s) % 4) + 4) % 4;
    if (m === 1) return [R.tra[0], 2];
    if (m === 2) return [R.tra[1], 2];
    if (Math.abs(v) >= 3.5 && !hogt) return null;
    return [hogt ? R.tra[4] : R.tra[3], 1];
  };

  // 1. skuggan på marken
  const S = A().Pix(BB, BH);
  for (let Z = 0; Z < 16; Z++) for (let X = 0; X < 16; X++) {
    if (Math.abs(lage(X, Z - 1)[1]) >= (hogt ? 3.6 : 4.5)) continue;
    const h = H(sida ? 1 - X / 16 : djup ? Z / 16 : uKurva(X, Z));
    if (!hogt || h > 2) S.px(X + OX, Z + OY, SKUGGA, h > 25 ? 0.16 : 0.21);
  }

  // 2. stöttorna
  const T = A().Pix(BB, BH);
  const stolpe = (x, topp, fot) => {
    if (fot - topp < 3) return;
    T.rect(x + OX, topp + OY, 1, fot - topp, r[1]); T.rect(x + 1 + OX, topp + OY, 1, fot - topp, r[2]);
    T.rect(x - 1 + OX, fot - 1 + OY, 4, 2, R.sten[2]); T.rect(x - 1 + OX, fot - 1 + OY, 3, 1, R.sten[0]);
  };
  if (sida) {
    const under = (X) => 13 - Math.round(HX(X)) + OY;      // första raden under spåret
    const BALK = 24;
    // balk och kryss högt upp; under balken är det fritt för folket
    for (let X = 0; X < 18; X++) if (HX(X) > BALK + 5) { T.px(X + OX, 12 - BALK + OY, R.vitt[0]); T.px(X + OX, 13 - BALK + OY, R.vitt[2]); }
    if (HX(0) >= 35 && HX(16) >= 35) {
      T.linje(1 + OX, 12 - BALK + OY, 17 + OX, under(16), R.vitt[2]); T.linje(1 + OX, under(1), 17 + OX, 12 - BALK + OY, R.vitt[1]);
    }
    // snedsträvor uppe vid spåret
    for (let n = 1; n <= 5; n++) {
      if (HX(0) >= 10 && HX(0) < 35) T.px(1 + n + OX, under(1 + n) + 5 - n, R.vitt[1]);
      if (HX(16) >= 10 && HX(16) < 35) T.px(16 - n + OX, under(16 - n) + 5 - n, R.vitt[2]);
    }
  }
  if (i === 3 || ut === 3) stolpe(0, 13 - Math.round(H(i === 3 ? 0 : 1)), 12);
  if (i === 0) {
    const h = Math.round(H(0));
    stolpe(5, 2 - h, 1); stolpe(10, 2 - h, 1);
    if (h > 29) for (let X = 4; X < 13; X++) { T.px(X + OX, 1 - 24 + OY, R.vitt[0]); T.px(X + OX, 2 - 24 + OY, R.vitt[2]); }
  }
  T.kontur();

  // 3. spåret. col = färg, vikt = vad som ligger överst, eget = hör till den här rutan, hog = höjden där
  const n = BB * BH, col = new Int32Array(n).fill(-1), vikt = new Int8Array(n), eget = new Uint8Array(n), hog = new Float32Array(n);
  const satt = (X, y, c, w, e, h) => {
    if (X + OX < 0 || X + OX >= BB || y + OY < 0 || y + OY >= BH) return;
    const j = (y + OY) * BB + X + OX; col[j] = c; vikt[j] = w; eget[j] = e ? 1 : 0; hog[j] = h;
  };
  const E = 3;
  if (djup) {
    for (let q = -E * 8; q < (16 + E) * 8; q++) {
      const Zf = q / 8, Z = Math.floor(Zf), h = H(Zf / 16), y = Math.floor(Zf - h + 0.001);
      const bort = 1 - (H((Zf + 0.5) / 16) - H((Zf - 0.5) / 16)) <= 0.05;   // backen lutar bort: undersidan syns
      for (let X = 3; X <= 13; X++) { const p = yta(X, Z); if (p) satt(X, y, bort ? (p[1] === 5 ? r[2] : r[3]) : p[0], p[1], Z >= 0 && Z < 16, h); }
    }
  } else if (sida) {
    for (let q = -E * 4; q < (16 + E) * 4; q++) {
      const Xf = q / 4, X = Math.floor(Xf), h = HX(Xf), hy = Math.round(h);
      for (let Z = 3; Z <= 13; Z++) {
        const p = yta(X, Z); if (!p) continue;
        const y = Z - hy, j = (y + OY) * BB + X + OX;
        if (col[j] < 0 || p[1] > vikt[j]) satt(X, y, p[0], p[1], X >= 0 && X < 16, h);
      }
    }
  } else {
    // kurvan fortsätter rakt ut genom båda öppna kanterna
    for (let Z = -E; Z < 16 + E; Z++) for (let X = -E; X < 16 + E; X++) {
      const utX = X < 0 || X > 15, utZ = Z < 0 || Z > 15;
      if (utX && utZ) continue;
      let p, h;
      if (utX || utZ) {
        const k = utX ? (X < 0 ? 3 : 1) : (Z < 0 ? 0 : 2);
        if ((k !== i && k !== ut) || Math.abs((utX ? Z : X) - 8) > 4) continue;
        p = [r[2], 1]; h = H(k === i ? 0 : 1);
      } else { p = yta(X, Z); h = H(uKurva(X, Z)); }
      if (p) satt(X, Z - Math.round(h), p[0], p[1], !utX && !utZ, h);
    }
  }
  // kanten under spåret (tjockleken) när det är högt
  for (let j = n - BB - 1; j >= 0; j--) if (col[j] >= 0 && vikt[j] > 0 && col[j + BB] < 0 && hog[j] > 3) { col[j + BB] = r[3]; vikt[j + BB] = 0; eget[j + BB] = eget[j]; hog[j + BB] = hog[j]; }
  const D = A().Pix(BB, BH);
  for (let j = 0; j < n; j++) if (col[j] >= 0) D.px(j % BB, Math.floor(j / BB), col[j]);
  if (hogt) D.kontur();
  // 4. lägg ihop, bara det som hör till rutan
  const U = A().Pix(BB, BH);
  const min = (j) => j >= 0 && j < n && col[j] >= 0 && eget[j];
  for (let j = 0; j < n; j++) {
    const x = j % BB;
    let p = D.d[j];
    if (p >= 0 && !(col[j] >= 0 ? eget[j] : min(j + BB) || min(j - BB) || (x > 0 && min(j - 1)) || (x < BB - 1 && min(j + 1)))) p = -1;
    if (p < 0 && x < OX + 16) p = T.d[j];
    if (p >= 0) U.px(x, Math.floor(j / BB), p);
  }
  const c = S.canvas();
  c.getContext('2d').drawImage(U.canvas(), 0, 0);
  return c;
}

// ---------- vagnarna ----------
// Vagnen är en liten modell (l = framåt, w = åt sidan, h = uppåt) som vrids i 8 riktningar, lutas och projiceras
// på samma sätt som spåret. Åkarna är små färdigritade figurer som sitter i den: väggarna framför dem ritas efter.
const VB = 31, VC = 15, VY = 20, vagnar = new Map(), SATE = [2.6, -3.2];
function vagnBild(rikt, lut, forst, f) {
  const k = ((rikt * 32 + lut * 2 + 8) * 2 + (forst ? 1 : 0)) * 4 + f;
  let b = vagnar.get(k);
  if (b) return b;
  const r = VAGN[f], a = rikt * Math.PI / 4, ca = Math.cos(a), sa = Math.sin(a), p = Math.atan(lut * NIVA / 16), cp = Math.cos(p), sp = Math.sin(p);
  const proj = (l, w, h) => { const fr = l * cp - h * sp, up = l * sp + h * cp; return [fr * ca - w * sa, fr * sa + w * ca, up]; };
  const djup = new Float32Array(VB * VB).fill(-1e9), P = A().Pix(VB, VB);
  const satt = (l, w, h, c, extra = 0) => {
    const [X, Z, U] = proj(l, w, h), x = Math.round(X) + VC, y = Math.round(Z - U) + VY, j = y * VB + x, dj = Z + U + extra;
    if (x < 0 || y < 0 || x >= VB || y >= VB || dj <= djup[j]) return;
    djup[j] = dj; P.px(x, y, c);
  };
  // ytans ton efter vart den vetter: uppåt ljusast, vänster ljus, mot oss mellan, höger mörk
  const ton = (nl, nw, nh) => { const [X, Z, U] = proj(nl, nw, nh), v = U * 0.9 - X * 0.45 + Z * 0.12; return v > 0.62 ? 0 : v > -0.08 ? 1 : 2; };
  const BAK = -6, FRAM = forst ? 5 : 6, W = 3, HO = 5;
  const vagg = (l, w, h, nl, nw) => { const t = ton(nl, nw, 0); satt(l, w, h, h < 1.2 ? r[3] : h > 2.4 && h < 3.5 ? R.gul[Math.min(2, t)] : r[t]); };
  for (let h = 0.5; h <= HO; h += 0.25) {
    for (let l = BAK; l <= FRAM; l += 0.25) for (const w of [-W, W]) vagg(l, w, h, 0, Math.sign(w));
    for (let w = -W; w <= W; w += 0.25) { vagg(BAK, w, h, -1, 0); vagg(FRAM, w, h, 1, 0); }
  }
  for (let l = BAK; l <= FRAM; l += 0.25) for (let w = -W; w <= W; w += 0.25) {
    const kant = Math.abs(w) > W - 0.8 || l < BAK + 0.9 || l > FRAM - 0.9 || Math.abs(l + 0.3) < 0.5;
    if (kant) satt(l, w, HO, r[0]); else satt(l, w, 2.5, R.mork[2]);
  }
  if (forst) for (let l = FRAM; l <= FRAM + 3.5; l += 0.25) {       // nosen: rundad och lägre, med en gul lampa
    const q = (l - FRAM) / 3.5, w1 = W * Math.sqrt(1 - q * q * 0.75), top = HO - 0.6 - q * q * 2.4;
    for (let w = -w1; w <= w1; w += 0.25) for (let h = 0.5; h <= top; h += 0.25) {
      const upp = h > top - 0.3, sid = Math.abs(w) > w1 - 0.3;
      satt(l, w, h, l > FRAM + 3 && Math.abs(w) < 1.1 && h > 1 ? R.gul[0] : h < 1.2 ? r[3] : upp ? r[0] : r[sid ? ton(0.4, Math.sign(w), 0) : ton(1, 0, 0)]);
    }
  }
  for (const l of [BAK + 2, FRAM - 2]) for (const w of [-W, W]) for (let e = -1; e <= 1; e += 0.5) satt(l + e, w, 0, R.mork[3], 0.2);   // hjulen
  P.kontur();
  // väggarna som ligger framför var och en av åkarna
  const saten = SATE.map((l) => {
    const [X, Z, U] = proj(l, 0, 2.5), F = A().Pix(VB, VB), dj = Z + U;
    for (let j = 0; j < VB * VB; j++) {
      const x = j % VB, y = Math.floor(j / VB);
      if (djup[j] > dj + 1.2 && y >= Math.round(Z - U) + VY - 2) F.px(x, y, P.d[j]);
    }
    return { x: Math.round(X), y: Math.round(Z - U), z: dj, c: F.canvas() };
  });
  b = { c: P.canvas(), saten, ordning: saten[0].z < saten[1].z ? [0, 1] : [1, 0] };
  vagnar.set(k, b);
  return b;
}
const HAR = [R.tra[3], R.gul[1], R.mork[2], R.ora[2], R.tra[4], R.rod[2], R.tra[1], R.mork[1]];
const TROJA = [R.gul, R.mynta, R.rosa, R.vitt, R.ora, R.lila, R.turkos, R.rod];
// en åkare, 4 punkter bred. syn: 0 framifrån, 1 från sidan (åt höger), 2 bakifrån
function akare(n, syn, armar) {
  return bildAv('bana:akare' + n + ',' + syn + (armar ? 'a' : ''), 12, 12, (Q) => {
    const P = { px: (x, y, c) => Q.px(x + 2, y, c), rect: (x, y, w, hh, c) => Q.rect(x + 2, y, w, hh, c) };
    const h = HUD[(n * 3 + 1) % 5], f = HAR[(n * 5 + 2) % 8], t = TROJA[(n * 3 + 4) % 8], langt = n % 3 === 1;
    // armarna uppåt utåt, med luft mot huvudet (annars ser de ut som öron)
    if (armar) for (const [ax, ut] of syn === 1 ? [[6, 1]] : [[1, -1], [6, 1]]) { P.rect(ax, 7, 1, 2, t[1]); P.rect(ax + ut, 4, 1, 4, ut < 0 ? t[0] : t[1]); P.rect(ax + ut, 2, 1, 2, h[0]); }
    P.rect(2, 7, 4, 4, t[1]); P.rect(2, 7, 1, 4, t[0]); P.rect(5, 7, 1, 4, t[2]);
    P.rect(2, 3, 4, 4, h[0]); P.rect(5, 4, 1, 3, h[1]); P.rect(2, 3, 4, 1, f);
    if (syn === 2) P.rect(2, 3, 4, 3, f);
    if (syn === 0) { P.px(2, 4, f); P.px(3, 5, MORKT); P.px(5, 5, MORKT); if (langt) { P.rect(1, 4, 1, 4, f); P.rect(6, 4, 1, 4, f); } if (armar) P.px(4, 6, R.rod[3]); }
    if (syn === 1) { P.rect(2, 4, 1, langt ? 4 : 2, f); P.px(3, 4, f); P.px(5, 5, MORKT); }
  });
}

// ---------- lamporna ----------
function lampa(g, x, y, pa) {
  if (pa) { g.globalAlpha = 0.5; punkt(g, x - 1, y, 0xffd860, 3, 1); punkt(g, x, y - 1, 0xffd860, 1, 3); g.globalAlpha = 1; punkt(g, x, y, R.lampaPa[0]); } else punkt(g, x, y, 0xd8a030);
}

export const BANA = {
  spar(g, x, y, d) { g.drawImage(sparBild(d), Math.round(x) - OX, Math.round(y) - OY); },
  delPunkt(d, u) {
    const p = markPunkt(d.in, d.ut, u);
    return [p[0], p[1] - hojdAv(d.h0, d.h1, d.s0, d.s1, u)];
  },
  // d.fro väljer utseende, d.lut får också vara -2 (det branta fallet)
  vagn(g, x, y, d) {
    const rikt = ((Math.round((d.v || 0) / (Math.PI / 4)) % 8) + 8) % 8, b = vagnBild(rikt, Math.max(-4, Math.min(4, Math.round((d.lut || 0) * 2))) / 2, d.forst, farg(d.farg));
    x = Math.round(x); y = Math.round(y);
    g.drawImage(b.c, x - VC, y - VY);
    const syn = rikt >= 1 && rikt <= 3 ? 0 : rikt >= 5 ? 2 : 1;
    for (const s of b.ordning) {
      if (s >= (d.akare || 0)) continue;
      const q = b.saten[s], n = (((d.fro || 0) * 2 + s * 5) % 40 + 40) % 40;
      lagg(g, akare(n, syn, d.armar), x + q.x - 6 + (rikt >= 3 && rikt <= 5 ? 1 : 0), y + q.y - 11, rikt === 4 || rikt === 3 || rikt === 5);
      g.drawImage(q.c, x - VC, y - VY);
    }
  },
  lampor(g, x, y, d, t) {
    const fas = (Math.floor(t * 3) + (d.nr | 0)) % 2, djup = d.in % 2 === 0 && d.ut % 2 === 0;
    for (let k = 0; k < 2; k++) {
      const u = k ? 0.75 : 0.25, p = BANA.delPunkt(d, u);      // i djupled sitter lampan på den högra rälsen, annars på den främre
      lampa(g, Math.round(x + p[0] + (djup ? 4 : 0)), Math.round(y + p[1] + (djup ? 0 : 4)), k === fas);
    }
  },
  // Mjuka krön och dalar (valfritt): sätter s0/s1 på alla rutor i en slinga, i körordning.
  mjuk(rutorna, sluten = true) {
    const n = rutorna.length, k = (i) => (i < 0 || i >= n) && !sluten ? 0 : rutorna[(i + n) % n].h1 - rutorna[(i + n) % n].h0;
    const kant = (a, b) => (a * b <= 0 ? 0 : (a + b) / 2);
    for (let i = 0; i < n; i++) { rutorna[i].s0 = kant(k(i - 1), k(i)); rutorna[i].s1 = kant(k(i), k(i + 1)); }
    return rutorna;
  },
};

// ====================================================================================================
// STATIONEN  3 × 2, höjd 36: rad 0 är spåret, rad 1 perrongen. Taket bärs av stolpar bakom spåret och hänger ovanför
// åkarnas huvuden, så att tåget kan ritas efter stationen utan att något hamnar fel.
// ====================================================================================================
const ST_H = 36, ST_X = 5;
const ST_LAMPOR = []; for (let i = 0; i <= 11; i++) ST_LAMPOR.push([2 + i * 4, -8]);
const ST_SKYLT = [[17, -30], [24, -34], [30, -30], [30, -23], [17, -23]];
const ST_RALS = { in: 3, ut: 1, h0: 0, h1: 0 };
const LOOP = [[-1, -4], [0, -4], [1, -4], [-2, -3], [2, -3], [-3, -2], [3, -2], [-3, -1], [3, -1], [-3, 0], [3, 0], [-2, 1], [2, 1], [-1, 2], [1, 2], [0, 2]];
function loop(P, x, y, c, m) { P.rect(x - 5, y + 4, 11, 1, m); P.rect(x - 5, y + 3, 11, 1, c); for (const [a, b] of LOOP) P.px(x + a, y + b, c); }
function stationBak(f, guld) {
  return bildAv('bana:stbak' + f + (guld ? 'g' : ''), 58, 46, (P) => {
    const r = TAK[f], px = (x) => x + ST_X, py = (y) => y + ST_H;
    // en smal bakre perrong som stolparna står på
    P.rect(px(0), py(-1), 48, 3, R.tra[1]); P.rect(px(0), py(-1), 48, 1, R.tra[0]); P.rect(px(0), py(2), 48, 1, R.tra[3]);
    for (let i = 5; i < 48; i += 6) P.rect(px(i), py(0), 1, 2, R.tra[2]);
    // stolparna
    for (const x of [3, 23, 42]) {
      P.rect(px(x), py(-8), 1, 10, R.vitt[0]); P.rect(px(x + 1), py(-8), 1, 10, R.vitt[1]); P.rect(px(x + 2), py(-8), 1, 10, R.vitt[2]);
      P.rect(px(x - 1), py(0), 5, 2, R.sten[2]); P.rect(px(x - 1), py(0), 4, 1, R.sten[0]);
      P.px(px(x - 1), py(-6), R.vitt[1]); P.px(px(x + 3), py(-6), R.vitt[2]);
    }
    // taket: ovansidan med ränder, en ljus nock och en kappa med uddar
    for (let i = 0; i < 50; i++) {
      const rand = Math.floor((i + 1) / 4) % 2 === 0, b = rand ? r : R.vitt, m = (i + 1) % 4, x = px(i - 1), in2 = i < 2 || i > 47 ? 1 : 0;
      P.rect(x, py(-20 + in2), 1, 8 - in2, b[1]); P.rect(x, py(-20 + in2), 1, 2, b[0]);
      P.px(x, py(-12), rand ? r[3] : b[2]);
      P.rect(x, py(-11), 1, 3, rand ? r[2] : b[1]); if (m === 1 || m === 2) P.px(x, py(-8), rand ? r[2] : b[2]);
    }
    if (guld) { P.rect(px(-1), py(-12), 50, 1, R.gul[1]); P.rect(px(1), py(-21), 46, 1, R.gul[0]); for (const x of [0, 46]) { P.rect(px(x), py(-23), 2, 2, R.gul[1]); P.px(px(x), py(-23), R.gul[0]); } }
    // skylten med loopen
    P.rect(px(17), py(-33), 14, 13, R.gul[1]); P.rect(px(18), py(-34), 12, 1, R.gul[0]); P.rect(px(17), py(-33), 1, 12, R.gul[0]); P.rect(px(30), py(-33), 1, 13, R.gul[2]); P.rect(px(18), py(-21), 13, 1, R.gul[2]);
    P.rect(px(18), py(-32), 12, 10, R.vitt[0]); P.rect(px(18), py(-22), 12, 1, R.vitt[2]);
    loop(P, px(24), py(-27), f === 3 ? R.ora[2] : r[2], R.tra[2]);
    for (const [x, y] of ST_SKYLT) P.px(px(x), py(y), R.lampaAv[0]);
    for (const [x, y] of ST_LAMPOR) P.px(px(x), py(y), R.lampaAv[0]);
  });
}
function stationPerrong(f, guld) {
  return bildAv('bana:stperr' + f + (guld ? 'g' : ''), 58, 24, (P) => {
    const r = TAK[f], px = (x) => x + ST_X, py = (y) => y - 11;       // rad 0 i bilden = y 11
    // golvet av plank, med en gul linje mot spåret
    P.rect(px(0), py(15), 48, 11, R.tra[1]); P.rect(px(0), py(15), 48, 1, R.vitt[0]); P.rect(px(0), py(16), 48, 1, guld ? R.gul[1] : R.gul[2]);
    P.rect(px(0), py(17), 48, 1, R.tra[0]);
    for (let i = 5; i < 48; i += 6) P.rect(px(i), py(17), 1, 9, R.tra[2]);
    P.rect(px(0), py(26), 48, 4, R.tra[3]); P.rect(px(0), py(26), 48, 1, guld ? R.gul[1] : R.tra[0]); P.rect(px(0), py(29), 48, 1, R.tra[4]);
    for (let i = 3; i < 48; i += 6) P.rect(px(i), py(27), 1, 2, R.tra[4]);
    // trappan
    P.rect(px(18), py(25), 12, 2, R.tra[0]); P.rect(px(18), py(27), 12, 1, R.tra[2]); P.rect(px(17), py(28), 14, 2, R.tra[0]); P.rect(px(17), py(30), 14, 2, R.tra[1]); P.rect(px(17), py(31), 14, 1, R.tra[3]);
    // räcket
    for (const [a, b] of [[0, 17], [31, 48]]) {
      for (let i = a + 3; i < b - 2; i += 3) P.rect(px(i), py(23), 1, 4, R.vitt[2]);
      P.rect(px(a), py(21), b - a, 1, R.vitt[0]); P.rect(px(a), py(22), b - a, 1, R.vitt[2]);
      for (const x of [a, b - 2]) { P.rect(px(x), py(20), 2, 8, r[1]); P.rect(px(x + 1), py(20), 1, 8, r[2]); P.rect(px(x), py(19), 2, 1, R.gul[1]); }
    }
    // spelledarens manöverpulpet
    P.rect(px(38), py(15), 6, 6, r[2]); P.rect(px(38), py(15), 6, 2, R.metall[1]); P.rect(px(38), py(15), 6, 1, R.metall[0]); P.px(px(39), py(16), R.rod[2]); P.px(px(41), py(16), GRON[2]); P.px(px(43), py(16), R.gul[2]); P.rect(px(38), py(17), 1, 4, r[1]);
  });
}
function sparr() {
  return bildAv('bana:sparr', 24, 15, (P) => {
    for (const x of [3, 18]) { P.rect(x, 3, 2, 10, R.tra[2]); P.rect(x, 3, 1, 10, R.tra[0]); P.rect(x - 1, 12, 4, 1, R.tra[3]); }
    for (const y of [4, 8]) for (let i = 0; i < 20; i++) { const a = Math.floor((i + (y === 4 ? 0 : 3)) / 3) % 2 ? R.vitt : R.rod; P.px(2 + i, y, a[0]); P.px(2 + i, y + 1, a[1]); P.px(2 + i, y + 2, a[2]); }
    P.rect(3, 1, 2, 2, R.gul[1]); P.rect(18, 1, 2, 2, R.gul[1]);
  });
}
const VIMPLAR = [R.gul, R.mynta, R.rosa, R.bla];
function vimpel(g, x, y, t, f) {
  const v = Math.floor(t * 6) % 2;
  punkt(g, x, y, R.tra[3], 1, 7); punkt(g, x + 1, y + v, f[1], 2, 3); punkt(g, x + 3, y + 1, f[2], 2, 1); punkt(g, x + 1, y + v, f[0], 2, 1);
}
export const SPRITES = {
  egenbana: {
    fot: [3, 2], hojd: ST_H,
    rita(g, x, y, t, L) {
      const f = farg(L.farg), guld = (L.niva || 1) >= 10;
      x = Math.round(x); y = Math.round(y);
      g.globalAlpha = 0.22; punkt(g, x - 1, y + 31, SKUGGA, 52, 1); punkt(g, x + 48, y + 17, SKUGGA, 2, 14); g.globalAlpha = 1;
      ST_RALS.farg = f;
      for (let i = 0; i < 3; i++) BANA.spar(g, x + i * 16, y, ST_RALS);
      if (L.niva >= 5) { vimpel(g, x + 5, y - 27, t, R.gul); vimpel(g, x + 40, y - 27, t + 0.3, R.gul); }
      g.drawImage(stationBak(f, guld), x - ST_X, y - ST_H);
      g.drawImage(stationPerrong(f, guld), x - ST_X, y + 11);
      if (L.niva >= 5) for (let i = 0; i < 4; i++) for (const s of [3, 34]) { const c = VIMPLAR[(i + (s > 9 ? 2 : 0)) % 4]; punkt(g, x + s + i * 3, y + 23, c[1], 2, 1); punkt(g, x + s + i * 3, y + 24, c[2]); }
      if (L.trasig) lagg(g, sparr(), x + 12, y + 15);
    },
    lampor(g, x, y, t, L) {
      const steg = Math.floor(t * 4);
      ST_LAMPOR.forEach(([a, b], i) => lampa(g, x + a, y + b, (i + steg) % 3 !== 0));
      ST_SKYLT.forEach(([a, b], i) => lampa(g, x + a, y + b, (i + steg) % 2 === 0));
      if (L.niva >= 5) for (let i = 0; i < 12; i++) if (i < 4 || i > 7) punkt(g, x + 2 + i * 4, y - 20, (i + steg) % 2 ? R.lampaPa[1] : R.lampaPa[2]);
      for (const a of [0, 15, 31, 46]) punkt(g, x + a, y + 19, R.lampaPa[1], 2, 1);
    },
    ljus() { return [[24, 14, 30, 0xffd890, 0.75], [24, -26, 14, 0xffd870, 0.6], [24, 30, 12, 0xffc878, 0.4]]; },
    ikon() {
      return bildAv('ikon:egenbana', 24, 24, (P) => {
        const Y = [15, 14, 13, 11, 9, 7, 6, 5, 5, 6, 8, 11, 14, 16, 17, 17, 16, 14, 13, 13, 14, 16];
        for (let i = 0; i < 22; i++) if (i % 4 === 1) { P.rect(i + 1, Y[i] + 2, 1, 20 - Y[i], R.vitt[0]); P.rect(i + 2, Y[i] + 3, 1, 19 - Y[i], R.vitt[2]); }
        P.rect(3, 15, 8, 1, R.vitt[2]);
        for (let i = 0; i < 22; i++) { const a = Y[i], b = Math.max(a, Math.min(Y[i - 1] || a, a + 3), Math.min(Y[i + 1] || a, a + 3) - 1); P.rect(i + 1, a, 1, b - a + 1, R.rod[1]); P.px(i + 1, a, R.rod[0]); P.px(i + 1, b + 1, R.rod[3]); }
        P.rect(1, 21, 22, 2, R.tra[2]); P.rect(1, 21, 22, 1, R.tra[0]);
        P.rect(4, 3, 7, 3, R.bla[1]); P.rect(4, 3, 7, 1, R.bla[0]); P.rect(5, 5, 6, 1, R.bla[2]); P.px(11, 4, R.gul[0]); P.px(11, 5, R.gul[1]);
        P.rect(5, 1, 2, 2, HUD[0][0]); P.rect(5, 1, 2, 1, R.tra[3]); P.rect(8, 1, 2, 2, HUD[3][0]); P.rect(8, 1, 2, 1, R.mork[2]);
      });
    },
  },
};
