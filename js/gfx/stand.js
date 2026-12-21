// Stånd, spel och toaletter i den fria parken (Drömgården-stilen, se GRAFIK.md).
// Alla är 2×1 rutor utom slå-på-klockan (1×1). Kiosken ses snett framifrån: taket uppifrån, markisen, luckan och
// disken mot vägen nedanför. Grundbilden ritas en gång och sparas (bildAv); det som rör sig läggs på med små sparade
// bilder och några punkter. På natten ritas luckan och skylten om i varmt ljus (lampor) och glödlamporna blinkar i följd.
import { R, A, bildAv, lagg, ruta, lada, markskugga, punkt } from './hjalp.js';

const W = 40;                                   // kioskens bild: fotytan 32 + 4 punkter marginal på var sida
const INNE = 0x5c3a30, INNE2 = 0x48282a;        // luckans mörka insida (varm brun)
const KORV = [0xf0946a, 0xc85a3a, 0x8c3a2a];
const NALLE = [[0xe8b878, 0xc98e52, 0xa46a3a], [0xffd0e0, 0xf6a0c0, 0xd8709a], [0xfff4dc, 0xe0c890, 0xc8a468], [0xc8f0d8, 0x8ad8b0, 0x58b088]];
const OGA = 0x3a2420;

// måtten uppifrån och ner: topp (skylt) · tak 3 · markis 8 · lucka oh · diskskiva 2 · diskfront ch
function matt(ch, oh, th) {
  const hojd = ch + 2 + oh + 8 + 3 + th - 16, fb = hojd + 15, cf = fb - ch + 1, ct = cf - 2, oy = ct - oh, ay = oy - 8, ry = ay - 3;
  return { ch, oh, th, hojd, fb, cf, ct, oy, ay, ry, sy: ry - th, H: hojd + 17, b: ct - 1 };
}
const ton = (r) => (r === R.vitt ? [r[0], r[0], r[1]] : [r[0], r[1], r[2]]);
function lampa(P, x, y, lp) { P.px(x, y, R.lampaAv[0]); lp.push([x, y, lp.length]); }
function pa(g, x, y, c, al, w = 1, h = 1) { const a0 = g.globalAlpha; g.globalAlpha = a0 * al; punkt(g, x, y, c, w, h); g.globalAlpha = a0; }

// ---------- små saker som återkommer ----------
function nalle(P, x, y, r) {
  P.px(x, y, r[1]); P.px(x + 4, y, r[2]);
  P.rect(x, y + 1, 5, 2, r[1]); P.rect(x, y + 1, 2, 1, r[0]); P.px(x + 1, y + 2, OGA); P.px(x + 3, y + 2, OGA); P.px(x + 2, y + 2, r[0]);
  P.rect(x, y + 3, 5, 2, r[1]); P.rect(x + 2, y + 3, 1, 2, r[0]); P.rect(x + 4, y + 3, 1, 2, r[2]);
  P.rect(x, y + 5, 2, 1, r[2]); P.rect(x + 3, y + 5, 2, 1, r[2]);
}
function paket(P, x, y, c, band) {
  P.rect(x, y, 4, 4, c[1]); P.rect(x, y, 4, 1, c[0]); P.rect(x + 3, y + 1, 1, 3, c[2]);
  P.rect(x + 1, y, 1, 4, band); P.px(x, y - 1, band); P.px(x + 2, y - 1, band);
}
function prishylla(P, m, xs, start = 0) {
  P.rect(7, m.oy + 7, 26, 1, R.tra[1]); P.rect(7, m.oy + 8, 26, 1, INNE2);
  xs.forEach((x, i) => nalle(P, x, m.oy + 1, NALLE[(i + start) % NALLE.length]));
}

// ---------- skyltbilderna (ca 9 × 9 runt cx, cy; används också i menyikonerna) ----------
const BILD = {
  glass(P, cx, cy) {
    P.rect(cx - 1, cy - 4, 3, 1, R.mynta[1]); P.rect(cx - 2, cy - 3, 5, 1, R.mynta[1]); P.px(cx - 1, cy - 4, R.mynta[0]); P.px(cx + 2, cy - 3, R.mynta[2]);
    P.rect(cx - 2, cy - 2, 5, 1, R.rosa[1]); P.rect(cx - 3, cy - 1, 7, 1, R.rosa[1]); P.px(cx - 2, cy - 2, R.rosa[0]); P.px(cx - 3, cy - 1, R.rosa[0]); P.px(cx + 3, cy - 1, R.rosa[2]);
    P.rect(cx - 2, cy, 5, 2, R.tra[0]); P.rect(cx - 1, cy + 2, 3, 2, R.tra[0]); P.px(cx, cy + 4, R.tra[1]);
    P.px(cx + 2, cy, R.tra[1]); P.px(cx + 2, cy + 1, R.tra[1]); P.px(cx + 1, cy + 2, R.tra[1]); P.px(cx + 1, cy + 3, R.tra[1]);
    P.px(cx - 1, cy + 1, R.tra[2]); P.px(cx, cy + 2, R.tra[2]); P.px(cx + 1, cy, R.tra[2]);
  },
  popcorn(P, cx, cy) {
    P.rect(cx - 3, cy - 3, 7, 2, R.gul[1]); P.rect(cx - 2, cy - 4, 2, 1, R.gul[1]); P.rect(cx + 1, cy - 4, 2, 1, R.gul[1]);
    P.px(cx - 2, cy - 4, R.gul[0]); P.px(cx - 3, cy - 3, R.gul[0]); P.px(cx + 1, cy - 3, R.gul[0]); P.px(cx - 1, cy - 2, R.gul[2]); P.px(cx + 3, cy - 2, R.gul[2]);
    P.rect(cx - 3, cy - 1, 7, 3, R.rod[1]); P.rect(cx - 2, cy + 2, 5, 3, R.rod[1]);
    P.rect(cx - 1, cy - 1, 1, 6, R.vitt[0]); P.rect(cx + 1, cy - 1, 1, 6, R.vitt[0]); P.px(cx + 3, cy, R.rod[2]); P.px(cx + 3, cy + 1, R.rod[2]); P.rect(cx + 2, cy + 2, 1, 3, R.rod[2]);
  },
  sockervadd(P, cx, cy) {
    P.ellips(cx, cy - 1, 4, 3, R.rosa[1]); P.rect(cx - 2, cy - 4, 3, 1, R.rosa[0]); P.px(cx - 3, cy - 3, R.rosa[0]); P.px(cx - 3, cy - 2, R.rosa[0]);
    P.px(cx + 3, cy, R.rosa[2]); P.px(cx + 2, cy + 1, R.rosa[2]); P.px(cx + 1, cy + 2, R.rosa[2]); P.px(cx, cy - 1, R.rosa[2]); P.px(cx - 1, cy, R.rosa[2]); P.px(cx + 1, cy - 2, R.rosa[0]);
    P.rect(cx, cy + 3, 1, 2, R.tra[1]);
  },
  korv(P, cx, cy) {
    P.rect(cx - 3, cy - 3, 7, 1, R.tra[0]);
    P.rect(cx - 4, cy - 2, 9, 2, KORV[1]); P.rect(cx - 3, cy - 2, 6, 1, KORV[0]); P.px(cx + 4, cy - 1, KORV[2]);
    for (let i = 0; i < 7; i++) P.px(cx - 3 + i, cy - 1 - (i % 2), R.gul[1]);
    P.rect(cx - 4, cy, 9, 2, R.tra[0]); P.rect(cx - 4, cy + 2, 9, 1, R.tra[1]); P.rect(cx - 3, cy + 3, 7, 1, R.tra[2]); P.px(cx - 3, cy, R.papper[0]);
  },
  dricka(P, cx, cy) {
    P.rect(cx - 3, cy - 2, 7, 7, R.vatten[1]); P.rect(cx - 2, cy - 2, 5, 6, R.gul[1]); P.rect(cx - 2, cy - 2, 5, 1, R.vatten[0]);
    P.rect(cx - 2, cy - 1, 1, 5, R.gul[0]); P.rect(cx + 2, cy - 1, 1, 5, R.gul[2]); P.px(cx, cy + 1, R.vitt[0]); P.px(cx + 1, cy + 2, R.vitt[0]);
    P.px(cx + 1, cy - 3, R.rod[1]); P.px(cx + 2, cy - 4, R.rod[1]); P.px(cx + 1, cy - 2, R.rod[1]);
    P.rect(cx - 4, cy - 4, 3, 2, R.gul[1]); P.px(cx - 4, cy - 4, R.gul[0]); P.px(cx - 3, cy - 3, R.vitt[0]);
  },
  ballongstand(P, cx, cy) {
    P.linje(cx - 2, cy, cx, cy + 4, R.tra[3]); P.linje(cx + 3, cy, cx, cy + 4, R.tra[3]); P.linje(cx, cy - 1, cx, cy + 4, R.tra[3]);
    const b = (x, y, c) => { P.rect(x, y, 3, 3, c[1]); P.px(x + 1, y - 1, c[1]); P.px(x, y, c[0]); P.px(x + 2, y + 2, c[2]); P.px(x + 1, y + 3, c[2]); };
    b(cx - 1, cy - 3, R.gul); b(cx - 4, cy - 2, R.rod); b(cx + 2, cy - 2, R.bla);
  },
  lyckohjul(P, cx, cy) {
    const C = [R.rod[1], R.gul[1], R.bla[1], R.mynta[1]];
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = dx * dx + dy * dy; if (d > 18) continue;
      const s = Math.floor(((Math.atan2(dy, dx) / (Math.PI * 2) + 1.0625) % 1) * 8);
      P.px(cx + dx, cy + dy, d > 11 ? (dx + dy > 2 ? R.gul[3] : R.gul[2]) : C[s % 4]);
    }
    P.px(cx, cy, R.vitt[0]); P.px(cx, cy - 4, R.rod[2]); P.px(cx, cy - 3, R.rod[2]);
  },
  ringkast(P, cx, cy) {
    P.rect(cx - 2, cy, 4, 5, R.gras[2]); P.rect(cx - 1, cy - 4, 2, 4, R.gras[2]); P.rect(cx - 2, cy, 1, 5, R.gras[0]); P.px(cx - 1, cy - 4, R.gras[0]); P.rect(cx + 1, cy + 1, 1, 4, R.gras[4]);
    P.rect(cx - 3, cy - 3, 6, 1, R.rod[2]); P.px(cx - 4, cy - 2, R.rod[1]); P.px(cx + 3, cy - 2, R.rod[1]); P.rect(cx - 3, cy - 1, 6, 1, R.rod[1]); P.px(cx - 2, cy - 1, R.rod[0]);
  },
  ankdamm(P, cx, cy) {
    P.rect(cx, cy - 3, 3, 3, R.gul[1]); P.px(cx, cy - 3, R.gul[0]); P.px(cx + 1, cy - 2, OGA); P.rect(cx + 3, cy - 2, 2, 1, R.ora[1]);
    P.rect(cx - 3, cy, 6, 3, R.gul[1]); P.rect(cx - 3, cy, 3, 1, R.gul[0]); P.px(cx - 4, cy, R.gul[1]); P.rect(cx - 2, cy + 1, 2, 1, R.gul[2]); P.rect(cx - 2, cy + 2, 5, 1, R.gul[2]);
    P.rect(cx - 4, cy + 3, 9, 1, R.vatten[1]); P.rect(cx - 4, cy + 4, 9, 1, R.vatten[2]); P.px(cx - 3, cy + 3, R.vatten[0]); P.px(cx + 2, cy + 4, R.vatten[0]); P.px(cx + 4, cy + 3, R.vatten[0]);
  },
  burkkast(P, cx, cy) {
    const b = (x, y, c) => { P.rect(x, y, 3, 3, c[1]); P.rect(x, y, 3, 1, R.metall[1]); P.px(x, y + 1, c[0]); P.px(x + 2, y + 2, c[2]); };
    b(cx - 3, cy + 1, R.rod); b(cx + 1, cy + 1, R.bla); b(cx - 1, cy - 2, R.rod);
    P.rect(cx - 4, cy + 4, 9, 1, R.tra[2]);
    P.rect(cx + 2, cy - 4, 2, 2, R.ora[1]); P.px(cx + 2, cy - 4, R.ora[0]); P.px(cx, cy - 4, R.ora[2]);
  },
};

// ---------- kioskens delar ----------
function markis(P, m, a, b, lp) {
  a = ton(a); b = ton(b);
  const rr = (x) => (Math.floor((Math.min(35, Math.max(4, x)) - 4) / 4) % 2 ? b : a);
  for (let j = 0; j < 8; j++) {
    const ins = j < 2 ? 2 - j : 0;
    for (let x = 3 + ins; x <= 36 - ins; x++) { const r = rr(x); P.px(x, m.ay + j, j === 0 ? r[0] : j < 5 ? r[1] : r[2]); }
  }
  P.rect(3, m.ay + 5, 34, 1, A().mul(a[2], 0.86));           // vecket där kappan börjar
  for (let k = 0; k < 8; k++) { const s = 4 + 4 * k, r = rr(s); P.rect(s + 1, m.ay + 8, 3, 1, r[2]); P.px(s + 2, m.ay + 9, r[2]); }
  for (let k = 0; k <= 8; k++) lampa(P, 4 + 4 * k, m.ay + 8, lp);
}
function skylt(P, m, bild, lp, sned) {
  const S = A().Pix(13, 11);
  S.rect(0, 0, 13, 11, R.tra[2]); S.rect(0, 0, 13, 1, R.tra[1]); S.rect(0, 0, 1, 11, R.tra[1]); S.rect(12, 1, 1, 10, R.tra[3]);
  S.rect(1, 1, 11, 9, R.papper[0]); S.rect(1, 9, 11, 1, R.papper[2]);
  bild(S, 6, 5);
  const off = (x) => (sned ? Math.round(x * 0.3) : 0);
  for (let x = 0; x < 13; x++) for (let y = 0; y < 11; y++) P.px(13 + x, m.sy + y + off(x), S.get(x, y));
  for (const [x, y] of [[0, 0], [3, 0], [6, 0], [9, 0], [12, 0], [12, 5], [12, 10], [9, 10], [6, 10], [3, 10], [0, 10], [0, 5]]) lampa(P, 13 + x, m.sy + y + off(x), lp);
}
function taklampor(P, m, lp) { for (let x = 8; x <= 32; x += 4) lampa(P, x, m.ry + 1, lp); }

// ---------- stånden ----------
const DEF = {
  glass: {
    m: matt(9, 11, 14), a: R.rosa, b: R.vitt, kropp: R.turkos, glod: 0xffb0d0,
    inne(P, m) {
      const b = m.b;
      lada(P, 9, m.oy + 3, 9, 4, R.papper); P.rect(11, m.oy + 4, 1, 2, R.rosa[1]); P.rect(13, m.oy + 4, 1, 2, R.mynta[2]); P.rect(15, m.oy + 4, 1, 2, R.tra[3]);
      P.rect(8, b - 4, 18, 5, R.metall[1]); P.rect(8, b - 4, 18, 1, R.metall[0]); P.rect(8, b, 18, 1, R.metall[2]); P.rect(9, b - 3, 16, 3, R.skiffer[3]);
      [R.rosa, R.vitt, R.mynta, [R.tra[2], R.tra[3], R.tra[4]], R.gul].forEach((c, i) => { const x = 9 + i * 3 + (i > 2 ? 1 : 0); P.rect(x, b - 3, 3, 2, c[1]); P.px(x, b - 3, c[0]); P.px(x + 1, b - 3, c[0]); P.rect(x, b - 1, 3, 1, c[2]); });
      for (const [x, c] of [[27, R.rosa], [30, R.mynta]]) {
        P.rect(x, b - 2, 3, 2, R.tra[0]); P.px(x + 2, b - 2, R.tra[1]); P.px(x + 2, b - 1, R.tra[2]); P.px(x + 1, b, R.tra[1]);
        P.rect(x, b - 4, 3, 2, c[1]); P.px(x, b - 4, c[0]); P.px(x + 1, b - 5, c[1]); P.px(x + 2, b - 3, c[2]);
      }
    },
    topp(P, m, lp, tr) {
      const y = m.sy, dx = tr ? 2 : 0;
      taklampor(P, m, lp);
      for (let j = 0; j < 6; j++) {                              // våffelstruten
        const w = [8, 6, 6, 4, 4, 2][j], x0 = 20 - w / 2 + (tr ? Math.round((5 - j) * 0.4) : 0);
        for (let i = 0; i < w; i++) P.px(x0 + i, y + 8 + j, (i + j) % 3 === 0 ? R.tra[2] : i >= w - 2 ? R.tra[1] : R.tra[0]);
      }
      for (const [x, w, yy, c] of [[16, 8, y + 6, R.vitt], [17, 6, y + 4, R.rosa], [18, 4, y + 2, R.vitt]]) {
        P.rect(x + dx, yy, w, 2, c[1]); P.rect(x + dx, yy, w - 1, 1, c[0]); P.px(x + dx + w - 1, yy + 1, c[2]);
      }
      P.rect(19 + dx, y, 2, 2, R.rod[1]); P.px(19 + dx, y, R.rod[0]); P.px(20 + dx, y + 1, R.rod[2]);
    },
    lysTopp: (m) => [14, m.sy, 12, 14],
    liv(g, bx, by, t, L, m) {                                    // glitter på glassdisken
      const i = Math.floor(t * 3) % 6;
      if (i < 5) pa(g, bx + 10 + i * 3, by + m.b - 3, R.vitt[0], 0.9);
    },
  },
  popcorn: {
    m: matt(9, 11, 9), a: R.rod, b: R.vitt, kropp: R.rod, glod: 0xffc060,
    inne(P, m) {
      const b = m.b, y0 = m.oy + 2, h = A().hash;
      P.rect(8, y0, 15, b - y0 + 1, 0x7e5a48); P.ram(8, y0, 15, b - y0 + 1, R.gul[2]); P.rect(8, y0, 15, 1, R.gul[1]); P.rect(8, y0, 1, b - y0 + 1, R.gul[1]);
      for (let x = 9; x <= 21; x++) { const n = 3 + Math.floor(h(x, 1, 5) * 2.4); for (let j = 0; j < n; j++) P.px(x, b - 1 - j, h(x, j, 9) < 0.25 ? R.gul[1] : h(x, j, 3) < 0.5 ? R.vitt[0] : R.gul[0]); }
      P.rect(13, y0 + 1, 5, 2, R.metall[1]); P.rect(13, y0 + 1, 5, 1, R.metall[0]); P.px(15, y0 + 3, R.metall[2]); P.px(17, y0 + 2, R.metall[2]);
      P.px(10, y0 + 2, R.vitt[0], 0.5); P.px(10, y0 + 3, R.vitt[0], 0.35);
      for (const x of [25, 29]) {
        P.rect(x, b - 3, 3, 4, R.rod[1]); P.rect(x + 1, b - 3, 1, 4, R.vitt[0]); P.px(x + 2, b, R.rod[2]);
        P.rect(x, b - 4, 3, 1, R.gul[0]); P.px(x + 1, b - 5, R.vitt[0]); P.px(x, b - 5, R.gul[0]);
      }
    },
    liv(g, bx, by, t, L, m) {                                    // popcorn som poppar i glaslådan
      for (let i = 0; i < 3; i++) {
        const tt = t * 1.7 + i / 3, p = tt % 1, x = 10 + Math.floor(A().hash(i, Math.floor(tt), 7) * 11);
        punkt(g, bx + x, by + m.b - 5 - Math.round(Math.sin(p * Math.PI) * 2.4), i === 1 ? R.gul[0] : R.vitt[0]);
      }
    },
  },
  sockervadd: {
    m: matt(9, 11, 9), a: R.lila, b: R.vitt, kropp: R.rosa, glod: 0xffa8d8,
    inne(P, m) {
      const b = m.b;
      P.rect(8, b - 3, 12, 4, R.metall[1]); P.rect(8, b - 3, 12, 1, R.metall[0]); P.rect(9, b, 10, 1, R.metall[2]); P.px(8, b, INNE); P.px(19, b, INNE); P.rect(19, b - 2, 1, 2, R.metall[2]);
      P.rect(10, b - 5, 8, 2, R.rosa[1]); P.rect(11, b - 6, 6, 1, R.rosa[0]); P.px(10, b - 5, R.rosa[0]); P.px(17, b - 4, R.rosa[2]);
      for (const [cx, cy, r] of [[26, m.oy + 3, R.vatten], [22, m.oy + 5, R.rosa], [30, m.oy + 5, R.lila]]) {
        P.rect(cx, cy + 3, 1, b - cy - 2, R.papper[1]);
        P.ellips(cx, cy, 2, 2, r[1]); P.px(cx - 1, cy - 1, r[0]); P.px(cx, cy - 2, r[0]); P.px(cx - 2, cy, r[0]); P.px(cx + 1, cy + 1, r[2]); P.px(cx + 2, cy, r[2]);
      }
    },
    liv(g, bx, by, t, L, m) {                                    // vadden snurrar i skålen
      const s = Math.floor(t * 9);
      for (let i = 0; i < 3; i++) punkt(g, bx + 10 + (s + i * 3) % 8, by + m.b - 5 + (i % 2), i === 1 ? R.vitt[0] : R.rosa[0]);
      const p = (t * 0.6) % 1; pa(g, bx + 14 + Math.round(Math.sin(t * 3) * 2), by + m.b - 7 - Math.round(p * 2), R.rosa[0], 0.8 * (1 - p));
    },
  },
  korv: {
    m: matt(9, 11, 9), a: R.rod, b: R.gul, kropp: R.tra, glod: 0xffb060,
    inne(P, m) {
      const b = m.b;
      for (let x = 9; x <= 30; x++) {                            // korvslingan i taket
        const yy = m.oy + 2 + Math.round(Math.sin((x - 9) / 21 * Math.PI) * 2), knut = (x - 9) % 5 === 4;
        P.px(x, yy, knut ? R.tra[3] : KORV[1]); if (!knut) P.px(x, yy + 1, KORV[2]); if ((x - 9) % 5 === 1) P.px(x, yy, KORV[0]);
      }
      P.rect(8, b - 2, 14, 3, R.metall[2]); P.rect(8, b - 2, 14, 1, R.metall[1]); P.rect(9, b, 12, 1, R.metall[3]); P.rect(10, b - 1, 10, 1, R.ora[1]); P.px(12, b - 1, R.gul[1]); P.px(17, b - 1, R.gul[1]);
      for (const [x, y] of [[11, b - 6], [17, b - 6], [9, b - 4], [15, b - 4]]) { P.rect(x, y, 5, 1, KORV[1]); P.rect(x, y + 1, 5, 1, KORV[2]); P.rect(x + 1, y, 2, 1, KORV[0]); }
      for (const [x, c] of [[24, R.rod], [27, R.gul]]) { P.rect(x, b - 4, 2, 5, c[1]); P.px(x, b - 4, c[0]); P.px(x, b - 3, c[0]); P.px(x + 1, b, c[2]); P.px(x, b - 5, R.vitt[0]); }
      P.rect(29, b - 1, 4, 2, R.tra[0]); P.rect(29, b - 2, 4, 1, KORV[1]); P.px(30, b - 2, R.gul[1]); P.px(32, b - 2, R.gul[1]); P.rect(29, b, 4, 1, R.tra[1]);
    },
    liv(g, bx, by, t, L, m) {                                    // ånga från grillen
      for (let i = 0; i < 3; i++) {
        const p = (t * 0.7 + i / 3) % 1;
        pa(g, bx + 11 + i * 4 + Math.round(Math.sin(t * 2 + i * 2)), by + m.b - 7 - Math.round(p * 3), R.vitt[0], 0.7 * (1 - p));
      }
      if (Math.floor(t * 4) % 2) punkt(g, bx + 14, by + m.b - 1, R.gul[0]);
    },
  },
  dricka: {
    m: matt(9, 11, 9), a: R.gul, b: R.vitt, kropp: R.mynta, glod: 0xfff0a0,
    inne(P, m) {
      const b = m.b, y0 = m.oy + 3;
      P.rect(9, y0, 7, b - y0, R.vatten[0]); P.rect(10, y0 + 2, 5, b - y0 - 3, R.gul[1]); P.rect(10, y0 + 2, 1, b - y0 - 3, R.gul[0]); P.rect(14, y0 + 2, 1, b - y0 - 3, R.gul[2]);
      P.rect(9, y0, 7, 1, R.metall[1]); P.px(9, y0, R.metall[0]); P.px(12, y0 - 1, R.metall[1]); P.rect(9, b, 7, 1, R.tra[2]); P.px(16, b - 1, R.metall[1]);
      P.px(12, y0 + 3, R.gul[0]); P.px(13, y0 + 3, R.vitt[0]); P.px(11, y0 + 5, R.vitt[0]); P.px(12, y0 + 5, R.gul[0]);
      const cit = (x, y) => { P.rect(x, y, 3, 2, R.gul[1]); P.px(x, y, R.gul[0]); P.px(x + 2, y + 1, R.gul[2]); };
      cit(18, b - 1); cit(22, b - 1); cit(20, b - 3); P.px(22, b - 4, R.gras[2]);
      P.rect(18, m.oy + 5, 7, 1, R.tra[1]);
      [[19, R.gras], [22, R.rod]].forEach(([x, c]) => { P.rect(x, m.oy + 2, 2, 3, c[2] === undefined ? c[1] : c[1]); P.px(x, m.oy + 2, c[0]); P.px(x, m.oy + 1, c[2]); });
      for (const [x, c] of [[26, R.ora], [30, R.rosa]]) { P.rect(x, b - 3, 3, 4, c[1]); P.rect(x, b - 3, 1, 4, c[0]); P.px(x + 2, b, c[2]); P.rect(x, b - 4, 3, 1, R.vitt[0]); P.px(x + 2, b - 5, R.rod[1]); P.px(x + 2, b - 6, R.rod[1]); }
    },
    liv(g, bx, by, t, L, m) {                                    // bubblor i lemonaden
      for (let i = 0; i < 2; i++) { const p = (t * 0.8 + i * 0.45) % 1; pa(g, bx + 11 + i * 2, by + m.b - 2 - Math.floor(p * 4), R.vitt[0], 0.8); }
    },
  },
  ballongstand: {
    m: matt(9, 11, 20), a: R.bla, b: R.vitt, kropp: R.bla, glod: 0xa8d0ff,
    inne(P, m) {
      const b = m.b, oy = m.oy;
      P.rect(9, oy + 4, 4, b - oy - 3, R.rod[1]); P.rect(9, oy + 4, 1, b - oy - 3, R.rod[0]); P.rect(12, oy + 5, 1, b - oy - 4, R.rod[2]); P.rect(10, oy + 3, 2, 1, R.metall[1]); P.px(10, oy + 2, R.metall[0]); P.rect(9, b - 2, 4, 1, R.vitt[0]);
      [[16, R.gul], [21, R.rod], [26, R.mynta]].forEach(([x, c], i) => {
        const y = oy + 2 + (i % 2);
        for (let j = y + 6; j <= b; j++) P.px(x + 1 + (j % 3 === 0 ? 1 : 0), j, R.papper[2]);
        P.rect(x + 1, y, 2, 1, c[1]); P.rect(x, y + 1, 4, 3, c[1]); P.rect(x + 1, y + 4, 2, 1, c[1]); P.px(x + 1, y + 5, c[2]);
        P.px(x + 1, y + 1, c[0]); P.px(x, y + 1, c[0]); P.rect(x + 3, y + 2, 1, 2, c[2]);
      });
      P.rect(30, b - 2, 3, 3, R.papper[1]); P.rect(30, b - 2, 3, 1, R.papper[0]); P.px(31, b - 3, R.rod[1]);
    },
    topp(P, m, lp) { taklampor(P, m, lp); P.rect(18, m.ry - 2, 4, 2, R.tra[2]); P.rect(18, m.ry - 2, 4, 1, R.tra[1]); },
    dyn(g, bx, by, t, L, m) { knippe(g, bx + 5, by + m.sy, L.trasig ? 0 : ruta(t, 8, 0.45)); },
    nattDyn(g, bx, by, t, L, m, a) { g.globalAlpha = 0.3 * a; lagg(g, knippeBild(ruta(t, 8, 0.45))[1], bx + 5, by + m.sy); g.globalAlpha = 1; },
  },
  lyckohjul: {
    m: matt(7, 14, 15), a: R.lila, b: R.gul, kropp: R.lila, glod: 0xffd070, spel: 1,
    inne(P, m) {
      const b = m.b;
      prishylla(P, m, [9, 15, 21, 27]);
      paket(P, 8, b - 3, R.rod, R.gul[1]); paket(P, 19, b - 3, R.mynta, R.rosa[1]); paket(P, 28, b - 3, R.bla, R.vitt[0]);
      P.ellips(15, b - 2, 2, 2, R.vitt[0]); P.px(14, b - 3, R.rod[1]); P.px(15, b - 2, R.rod[1]); P.px(16, b - 1, R.rod[1]); P.px(16, b, R.vitt[2]);
      P.rect(24, b - 2, 3, 3, R.gul[1]); P.rect(24, b - 4, 2, 2, R.gul[1]); P.px(24, b - 4, R.gul[0]); P.px(26, b - 3, R.ora[1]); P.px(26, b, R.gul[2]);
    },
    topp() {},
    dyn(g, bx, by, t, L, m) {
      const tr = !!L.trasig, f = tr ? 5 : L.kor ? Math.floor(t * 0.4 * 32) % 16 : 0;
      lagg(g, hjulBild(f), bx + 8 + (tr ? 1 : 0), by + m.sy + (tr ? 2 : 0));
    },
    nattDyn(g, bx, by, t, L, m, a) {
      const tr = !!L.trasig, f = tr ? 5 : L.kor ? Math.floor(t * 0.4 * 32) % 16 : 0, ox = bx + 8 + (tr ? 1 : 0), oy = by + m.sy + (tr ? 2 : 0);
      g.globalAlpha = (tr ? 0.3 : 0.7) * a; lagg(g, hjulBild(f), ox, oy); g.globalAlpha = 1;
      if (!tr) tand(g, ox, oy, HJULLAMPOR, t, a, 9, 2);
    },
    ljusExtra: (m) => [[16, m.sy + 12 - m.hojd, 15, 0xffd070, 0.6]],
  },
  ringkast: {
    m: matt(7, 14, 9), a: R.mynta, b: R.vitt, kropp: R.tra, glod: 0xb0ffd0, spel: 1,
    inne(P, m) {
      const oy = m.oy;
      prishylla(P, m, [8, 15, 27], 1);
      paket(P, 21, oy + 3, R.lila, R.gul[1]);
      [R.gras, R.bla, R.ora, R.gras, R.rod, R.bla].forEach((c, i) => {
        const x = 8 + i * 4;
        P.rect(x + 1, oy + 8, 1, 2, c[2]); P.px(x + 1, oy + 8, R.vitt[0]); P.rect(x, oy + 10, 3, 4, c[2]); P.rect(x, oy + 10, 1, 4, c[1]); P.px(x, oy + 10, c[0]); P.px(x + 2, oy + 13, c[3]);
      });
      for (const x of [12, 24]) { P.px(x, oy + 9, R.gul[1]); P.px(x + 2, oy + 9, R.gul[1]); }
    },
    liv(g, bx, by, t, L, m) {                                    // en ring flyger mot en flaska och blir hängande en stund
      const T = 1.7, k = Math.floor(t / T), u = (t % T) / 0.55, h = A().hash;
      if (u > 2.2) return;
      const mal = Math.floor(h(k, 3, 1) * 6) % 6, ex = 8 + mal * 4, ey = m.oy + 8, sx = ex + (h(k, 7, 2) - 0.5) * 16, sy = m.ct + 6;
      const c = [R.rod[1], R.gul[1], R.bla[0]][k % 3];
      if (u >= 1) { punkt(g, bx + ex, by + ey + 1, c); punkt(g, bx + ex + 2, by + ey + 1, c); punkt(g, bx + ex, by + ey + 2, c, 3, 1); return; }
      const x = Math.round(bx + sx + (ex - sx) * u) - 1, y = Math.round(by + sy + (ey - sy) * u - 16 * u * (1 - u));
      punkt(g, x + 1, y, c, 2, 1); punkt(g, x, y + 1, c); punkt(g, x + 3, y + 1, c); punkt(g, x + 1, y + 2, c, 2, 1);
    },
  },
  ankdamm: {
    m: matt(6, 14, 9), a: R.turkos, b: R.vitt, kropp: R.bla, glod: 0x90e0ff, spel: 1,
    inne(P, m) {
      const oy = m.oy;
      P.rect(7, oy + 1, 26, 1, R.tra[2]);
      nalle(P, 8, oy + 2, NALLE[0]); nalle(P, 15, oy + 2, NALLE[1]); nalle(P, 22, oy + 2, NALLE[3]);
      P.linje(31, oy + 7, 28, oy + 2, R.tra[1]); P.rect(28, oy + 3, 1, 3, R.vitt[2]); P.px(28, oy + 6, R.metall[1]);
    },
    disk(P, m) {
      const c = m.ct;
      P.rect(4, c - 6, 32, 1, R.tra[2]); P.rect(4, c - 5, 1, 5, R.tra[1]); P.rect(35, c - 5, 1, 5, R.tra[2]);
      P.rect(5, c - 5, 30, 5, R.vatten[1]); P.rect(5, c - 5, 30, 1, R.vatten[2]);
      for (const [x, y] of [[8, c - 3], [14, c - 1], [21, c - 4], [27, c - 2], [31, c - 4]]) P.rect(x, y, 2, 1, R.vatten[0]);
    },
    lysNer: 0,
    liv(g, bx, by, t, L, m) {                                    // fyra ankor flyter runt i bassängen
      const s = Math.floor(t * 2), ar = [];
      for (let i = 0; i < 3; i++) pa(g, bx + 7 + ((s * 5 + i * 9) % 26), by + m.ct - 4 + (i * 2 + s) % 4, R.vatten[0], 0.8, 2, 1);
      for (let i = 0; i < 4; i++) { const a = t * 0.55 + i * Math.PI / 2; ar.push([19 + Math.cos(a) * 11.5, m.ct - 2.6 + Math.sin(a) * 1.6, Math.sin(a) < 0, i]); }
      ar.sort((p, q) => p[1] - q[1]);
      for (const [x, y, hoger, i] of ar) {
        const gx = bx + Math.round(x) - 2, gy = by + Math.round(y) - 3 + (Math.floor(t * 2.5 + i) % 4 === 0 ? 1 : 0);
        lagg(g, ankBild(), gx, gy, !hoger); pa(g, hoger ? gx - 2 : gx + 5, by + Math.round(y), R.vatten[0], 0.9, 2, 1);
      }
    },
  },
  burkkast: {
    m: matt(7, 14, 9), a: R.ora, b: R.vitt, kropp: R.tak, glod: 0xffb080, spel: 1,
    inne(P, m) { prishylla(P, m, [8, 14, 21, 27], 2); P.rect(19, m.oy + 9, 2, 5, INNE2); },
    liv(g, bx, by, t, L, m) {                                    // en boll välter den ena pyramiden, sedan reses den igen
      const T = 2.8, k = Math.floor(t / T), u = t % T, mal = k % 2, h = A().hash, golv = m.b - 1;
      const BURK = [[0, 4], [4, 4], [8, 4], [2, 2], [6, 2], [4, 0]];
      for (let p = 0; p < 2; p++) {
        const x0 = p ? 21 : 8, fall = p === mal && u >= 0.3 && u < 1.9, s = Math.min(0.7, u - 0.3);
        BURK.forEach(([dx, dy], i) => {
          let x = x0 + dx, y = m.oy + 8 + dy;
          if (fall) {
            x += ((h(i, k, 4) - 0.5) * 22 + (dx - 4) * 3) * s; y += (-22 * h(i, k, 9) - 6) * s + 70 * s * s;
            x = Math.max(7, Math.min(30, x)); y = Math.max(m.oy + 1, Math.min(golv, y));
          }
          const c = (dy === 2) === !p ? R.bla : R.rod;
          punkt(g, bx + x, by + y, R.metall[0], 3, 1); punkt(g, bx + x, by + y + 1, c[1], 3, 1); punkt(g, bx + Math.round(x) + 2, by + y + 1, c[2]); punkt(g, bx + x, by + y + 1, c[0]);
        });
      }
      if (u < 0.3) {
        const p = u / 0.3, ex = (mal ? 21 : 8) + 5, sx = mal ? 15 : 25;
        const x = bx + Math.round(sx + (ex - sx) * p), y = by + Math.round(m.ct + 6 + (m.oy + 10 - m.ct - 6) * p - 10 * p * (1 - p));
        punkt(g, x, y, R.vitt[0], 2, 2); punkt(g, x + 1, y + 1, R.vitt[2]);
      } else if (u < 0.45) { const x = bx + (mal ? 21 : 8) + 5, y = by + m.oy + 10; punkt(g, x - 2, y, R.gul[0]); punkt(g, x + 2, y - 1, R.gul[0]); punkt(g, x, y - 3, R.vitt[0]); punkt(g, x + 1, y + 2, R.gul[0]); }
    },
  },
};

// ---------- sparade småbilder ----------
function ankBild() {
  return bildAv('stand:anka', 5, 4, (P) => {
    P.px(2, 0, R.gul[0]); P.px(3, 0, R.gul[1]); P.px(2, 1, R.gul[1]); P.px(3, 1, OGA); P.px(4, 1, R.ora[1]);
    P.px(0, 2, R.gul[1]); P.px(1, 2, R.gul[0]); P.rect(2, 2, 2, 1, R.gul[1]); P.rect(1, 3, 3, 1, R.gul[2]);
  }, { kontur: false });
}
const KNIPPE = [[-4, 3, R.rod], [3, 4, R.bla], [-9, 7, R.gul], [-1, 8, R.mynta], [8, 8, R.lila], [-5, 12, R.ora], [4, 12, R.rosa]];
function knippeBild(f) {
  const pos = KNIPPE.map(([x, y, c], i) => [15 + x + Math.round(Math.sin(f / 8 * Math.PI * 2 + i * 0.9) * (1.7 - y / 12)), y, c]);
  const snore = bildAv('stand:knippe:s' + f, 30, 21, (P) => { for (const [x, y] of pos) P.linje(x, y + 4, 15, 19, 0x9c7a48); }, { kontur: false });
  const ball = bildAv('stand:knippe:b' + f, 30, 21, (P) => {
    for (const [x, y, c] of pos) {
      P.rect(x - 2, y - 2, 5, 4, c[1]); P.rect(x - 1, y - 3, 3, 1, c[1]); P.rect(x - 1, y + 2, 3, 1, c[1]); P.px(x - 2, y - 1, c[0]); P.px(x - 1, y - 2, c[0]); P.px(x - 1, y - 1, c[0]); P.px(x, y - 3, c[0]);
      P.px(x + 2, y + 1, c[2]); P.px(x + 1, y + 2, c[2]); P.px(x, y + 3, c[2]); P.px(x, y + 4, c[2]);
    }
  });
  return [snore, ball];
}
function knippe(g, x, y, f) { const [s, b] = knippeBild(f); lagg(g, s, x, y); lagg(g, b, x, y); }

const HJULLAMPOR = [];
for (let k = 0; k < 12; k++) { const a = (k * 30 + 15) * Math.PI / 180; HJULLAMPOR.push([12 + Math.round(Math.cos(a) * 9.6), 12 + Math.round(Math.sin(a) * 9.6), k]); }
function hjulBild(f) {
  return bildAv('stand:hjul:' + f, 25, 25, (P) => {
    const rot = f / 16 * Math.PI, C = [R.rod, R.gul, R.bla, R.mynta];
    for (let j = 0; j < 25; j++) for (let i = 0; i < 25; i++) {
      const dx = i - 12, dy = j - 12, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 10.6) continue;
      if (d > 8.5) { P.px(i, j, dx + dy < -5 ? R.gul[1] : dx + dy > 6 ? R.gul[3] : R.gul[2]); continue; }
      const s = Math.floor((((Math.atan2(dy, dx) - rot) / (Math.PI * 2)) % 1 + 1) % 1 * 8), r = C[s % 4];
      P.px(i, j, d > 7.4 ? r[2] : dx + dy < -7 ? r[0] : r[1]);
    }
    for (let k = 0; k < 8; k++) { const a = rot + k * Math.PI / 4; P.px(12 + Math.round(Math.cos(a) * 7), 12 + Math.round(Math.sin(a) * 7), R.vitt[0]); }
    P.rect(11, 11, 3, 3, R.gul[1]); P.px(11, 11, R.gul[0]); P.px(12, 11, R.gul[0]); P.px(13, 13, R.gul[3]); P.px(12, 12, R.gul[3]);
    for (const [x, y] of HJULLAMPOR) P.px(x, y, R.lampaAv[0]);
    P.rect(11, 0, 3, 2, R.rod[1]); P.px(11, 0, R.rod[0]); P.rect(12, 2, 1, 3, R.rod[2]);
  });
}

// ---------- kiosken byggs och sparas ----------
const KIOSK = new Map();
function kiosk(id, tr) {
  const key = 'stand:' + id + (tr ? ':t' : '');
  let k = KIOSK.get(key);
  if (k) return k;
  const o = DEF[id], m = o.m, kr = o.kropp;
  k = { lp: [], lys: [] }; KIOSK.set(key, k);
  let PP;
  k.c = bildAv(key, W, m.H, (P) => {
    PP = P;
    // taket (uppifrån)
    P.rect(6, m.ry, 28, 3, kr[2]); P.rect(6, m.ry, 28, 1, kr[1]); P.rect(6, m.ry + 2, 28, 1, kr[3]); P.px(6, m.ry, kr[0]);
    // luckan
    P.rect(5, m.oy, 30, m.oh, INNE); P.rect(7, m.oy, 26, 2, INNE2);
    if (!tr) o.inne(P, m);
    else {                                                       // stängt: jalusin är nerdragen och en lapp sitter på den
      for (let j = 1; j < m.oh; j++) P.rect(7, m.oy + j, 26, 1, j % 2 ? R.metall[2] : R.metall[1]);
      P.rect(7, m.oy + 1, 26, 1, R.metall[3]); P.rect(18, m.b - 1, 4, 1, R.metall[3]);
      P.rect(22, m.oy + 4, 5, 4, R.papper[0]); P.px(26, m.oy + 7, R.papper[2]); P.px(23, m.oy + 5, R.rod[1]); P.px(25, m.oy + 5, R.rod[1]); P.px(24, m.oy + 6, R.rod[1]); P.px(22, m.oy + 4, R.papper[2]);
    }
    P.rect(5, m.oy, 2, m.oh, kr[1]); P.rect(5, m.oy, 1, m.oh, kr[0]); P.rect(33, m.oy, 2, m.oh, kr[2]); P.rect(34, m.oy, 1, m.oh, kr[3]);
    // disken
    P.rect(4, m.ct, 32, 1, R.tra[0]); P.rect(4, m.ct + 1, 32, 1, R.tra[2]); P.px(4, m.ct, R.papper[0]);
    P.rect(5, m.cf, 30, m.ch, kr[1]); P.rect(5, m.cf, 30, 1, kr[3]); P.rect(5, m.cf + 1, 1, m.ch - 1, kr[0]); P.rect(34, m.cf + 1, 1, m.ch - 1, kr[2]);
    P.rect(5, m.fb - 1, 30, 2, kr[2]); P.rect(5, m.fb, 30, 1, kr[3]);
    for (const x of [8, 22]) { P.ram(x, m.cf + 2, 10, m.ch - 4, kr[2]); P.rect(x + 1, m.cf + 3, 8, 1, kr[0]); P.rect(x + 1, m.cf + 3, 1, m.ch - 6, kr[0]); }
    const e = ton(o.a === R.vitt ? o.b : o.a), ey = m.cf + Math.floor(m.ch / 2) - 1;
    P.px(20, ey - 1, e[0]); P.rect(19, ey, 3, 1, e[1]); P.px(20, ey + 1, e[2]); P.px(19, ey, e[0]);
    if (o.disk && !tr) o.disk(P, m);
    markis(P, m, o.a, o.b, k.lp);
    if (o.topp) o.topp(P, m, k.lp, tr); else skylt(P, m, BILD[id], k.lp, tr);
  });
  if (!tr) k.lys.push([5, m.oy, 30, m.oh + 2]);
  if (o.lysTopp) k.lys.push(o.lysTopp(m)); else if (!o.topp) k.lys.push([13, m.sy, 13, tr ? 15 : 11]);
  k.lysC = lysAv(key, PP, W, m.H, k.lys);
  k.lysM = lysAv(key + ':m', PP, W, m.H, [[2, m.ay, 36, 10]]);   // markisen får ett svagt sken av sina lampor
  return k;
}
// det som lyser inifrån på natten: samma punkter som på dagen, lite varmare, och luckans insida blir bärnstensgul
function lysAv(key, PP, w, h, rects) {
  return bildAv(key + ':lys', w, h, (Q) => {
    for (const [x0, y0, rw, rh] of rects) for (let y = y0; y < y0 + rh; y++) for (let x = x0; x < x0 + rw; x++) {
      const c = PP.get(x, y); if (c < 0) continue;
      Q.px(x, y, c === INNE ? 0xb87a3c : c === INNE2 ? 0x96602f : A().mix(c, 0xffe8a0, 0.14));
    }
  }, { kontur: false });
}
// tända glödlampor som blinkar i följd: två av tre lyser, och den släckta vandrar
function tand(g, bx, by, lp, t, a, fart = 5, av = 3) {
  const s = Math.floor(t * fart);
  for (const [lx, ly, i] of lp) {
    const x = bx + lx, y = by + ly;
    if ((((i - s) % av) + av) % av === 0) { punkt(g, x, y, 0xc89040); continue; }
    g.globalAlpha = 0.4 * a; punkt(g, x - 1, y, R.lampaPa[2], 3, 1); punkt(g, x, y - 1, R.lampaPa[2], 1, 3); g.globalAlpha = 1;
    punkt(g, x, y, R.lampaPa[0]);
  }
}
const nattA = (L) => Math.min(1, ((L && L.natt) || 0) * 1.5);

function ikonStand(id) {
  return bildAv('stand:ikon:' + id, 24, 24, (P) => {
    const o = DEF[id], a = ton(o.a), b = ton(o.b), kr = o.kropp;
    P.rect(3, 8, 18, 11, R.papper[0]); P.rect(3, 8, 18, 1, R.papper[2]); P.rect(3, 8, 1, 11, kr[1]); P.rect(20, 8, 1, 11, kr[2]);
    BILD[id](P, 11, 13);
    for (let j = 0; j < 6; j++) for (let x = 2 + (j < 1 ? 1 : 0); x <= 21 - (j < 1 ? 1 : 0); x++) { const r = ((x - 2) >> 2) % 2 ? b : a; P.px(x, 2 + j, j === 0 ? r[0] : j < 4 ? r[1] : r[2]); }
    for (let k = 0; k < 5; k++) { const r = k % 2 ? b : a; P.rect(3 + 4 * k, 8, 2, 1, r[2]); }
    P.rect(2, 18, 20, 1, R.tra[0]); P.rect(2, 19, 20, 1, R.tra[2]); P.rect(3, 20, 18, 3, kr[1]); P.rect(3, 22, 18, 1, kr[3]); P.rect(3, 20, 1, 2, kr[0]);
  });
}

function stand(id) {
  const o = DEF[id], m = o.m;
  return {
    fot: [2, 1], hojd: m.hojd,
    rita(g, x, y, t, L) {
      L = L || {}; x = Math.round(x); y = Math.round(y);
      const tr = !!L.trasig, k = kiosk(id, tr), bx = x - 4, by = y - m.hojd;
      markskugga(g, x + 16, y + 15, 19, 4);
      lagg(g, k.c, bx, by);
      if ((L.niva || 1) >= 5) {                                  // en vimpel från nivå 5
        const v = ruta(t, 2, 1.6), fx = bx + 33, fy = by + m.ry - 8, c = ton(o.a === R.vitt ? o.b : o.a);
        punkt(g, fx, fy, R.tra[3], 1, 8); punkt(g, fx + 1, fy, c[1], 2, 3); punkt(g, fx + 3, fy + v, c[1], 2, 2); punkt(g, fx + 1, fy, c[0], 2, 1); punkt(g, fx + 3, fy + v + 2, c[2], 1, 1);
      }
      if (o.dyn) o.dyn(g, bx, by, t, L, m);
      if (!tr && o.liv) o.liv(g, bx, by, t, L, m);
    },
    lampor(g, x, y, t, L) {
      L = L || {}; x = Math.round(x); y = Math.round(y);
      const tr = !!L.trasig, k = kiosk(id, tr), bx = x - 4, by = y - m.hojd, a = nattA(L);
      if (a <= 0) return;
      g.globalAlpha = a * (tr ? 0.2 : 0.42); lagg(g, k.lysM, bx, by);
      g.globalAlpha = a * (tr ? 0.45 : 1); lagg(g, k.lysC, bx, by);
      if (!tr && o.liv) o.liv(g, bx, by, t, L, m);
      g.globalAlpha = 1;
      if (o.nattDyn) o.nattDyn(g, bx, by, t, L, m, a);
      tand(g, bx, by, k.lp, t, a, tr ? 1.5 : 5, tr ? 2 : 3);
    },
    ljus(t, L) {
      const tr = !!(L && L.trasig), h = m.hojd;
      if (tr) return [[16, 14, 16, 0xffd890, 0.4]];
      const ut = [[16, 16, 24, 0xffd890, 0.9], [16, m.oy + 6 - h, 16, 0xffc870, 0.55], [16, m.sy + 5 - h, 10, o.glod, 0.5], [16, 12, 14, o.glod, 0.35]];
      return o.ljusExtra ? ut.concat(o.ljusExtra(m)) : ut;
    },
    ikon: () => ikonStand(id),
  };
}

// ---------- slå-på-klockan (1 × 1, 40 hög) ----------
const KL = { hojd: 40, W: 24, H: 57 };
function klockBild(tr) {
  const key = 'stand:klocka' + (tr ? ':t' : '');
  let k = KIOSK.get(key);
  if (k) return k;
  k = { lp: [] }; KIOSK.set(key, k);
  let PP;
  k.c = bildAv(key, KL.W, KL.H, (P) => {
    PP = P;
    // podiet
    P.rect(5, 51, 15, 5, R.tra[1]); P.rect(5, 51, 15, 1, R.tra[0]); P.rect(5, 55, 15, 1, R.tra[3]); P.rect(19, 52, 1, 3, R.tra[2]);
    for (const x of [9, 14]) P.rect(x, 52, 1, 3, R.tra[2]);
    // slagdynan till vänster
    P.rect(5, 48, 5, 3, R.rod[1]); P.rect(5, 48, 5, 1, R.rod[0]); P.rect(5, 50, 5, 1, R.rod[2]); P.px(7, 49, R.gul[1]);
    // tornet: en bräda med skala
    P.rect(10, 11, 7, 40, R.papper[0]); P.rect(10, 11, 1, 40, R.bla[1]); P.rect(16, 11, 1, 40, R.bla[2]); P.rect(13, 12, 1, 38, R.papper[3]);
    for (let i = 0; i < 9; i++) {
      const y = 47 - i * 4, c = i < 3 ? R.mynta[2] : i < 6 ? R.gul[2] : R.rod[1];
      P.rect(11, y, 2, 1, c); P.rect(14, y, 2, 1, c); if (i % 3 === 2) { P.rect(11, y - 1, 1, 1, c); P.rect(15, y - 1, 1, 1, c); }
    }
    for (let i = 0; i < 8; i++) { lampa(P, 10, 48 - i * 5, k.lp); lampa(P, 16, 48 - i * 5, k.lp); }
    // klockan i toppen
    const dx = tr ? 2 : 0, dy = tr ? 2 : 0;
    P.rect(11, 9, 5, 2, R.bla[2]); P.rect(11, 9, 5, 1, R.bla[1]);
    P.ellips(13 + dx, 5 + dy, 4, 3, R.gul[1]); P.rect(10 + dx, 3 + dy, 3, 1, R.gul[0]); P.rect(10 + dx, 4 + dy, 1, 2, R.gul[0]); P.px(11 + dx, 4 + dy, R.vitt[0]);
    P.rect(15 + dx, 6 + dy, 2, 2, R.gul[2]); P.rect(11 + dx, 8 + dy, 5, 1, R.gul[2]); P.px(13 + dx, 9 + dy, R.gul[3]);
    P.rect(12 + dx, 1 + dy, 3, 1, R.rod[1]); P.px(13 + dx, dy, R.rod[1]); P.px(12 + dx, 1 + dy, R.rod[0]);
    // klubban
    if (tr) { P.rect(17, 53, 6, 1, R.tra[2]); P.rect(20, 51, 3, 4, R.tra[3]); P.rect(20, 51, 3, 1, R.metall[1]); }
    else { P.linje(18, 50, 20, 43, R.tra[2]); P.rect(18, 40, 5, 3, R.tra[3]); P.rect(18, 40, 5, 1, R.tra[1]); P.px(18, 41, R.metall[1]); P.px(22, 41, R.metall[2]); }
  });
  k.lysC = lysAv(key, PP, KL.W, KL.H, [[9, 0, 10, 51]]);
  return k;
}
// puckens höjd 0–1 ur turens fas: slag, upp, pling i toppen, ner
function puckH(L) {
  if (!L || !L.kor || L.trasig) return L && L.trasig ? 0.45 : 0;
  const f = ((L.fas || 0) % 1 + 1) % 1;
  if (f < 0.08) return 0;
  if (f < 0.42) { const u = (f - 0.08) / 0.34; return 1 - (1 - u) * (1 - u); }
  if (f < 0.55) return 1;
  if (f < 0.9) { const u = (f - 0.55) / 0.35; return 1 - u * u; }
  return 0;
}
const pling = (L) => !!(L && L.kor && !L.trasig && (L.fas || 0) % 1 > 0.4 && (L.fas || 0) % 1 < 0.6);
function puck(g, bx, by, L) {
  const y = by + 48 - Math.round(puckH(L) * 36);
  punkt(g, bx + 12, y, R.rod[1], 3, 2); punkt(g, bx + 12, y, R.rod[0], 2, 1); punkt(g, bx + 14, y + 1, R.rod[2]);
}
function stralar(g, bx, by, t, c) {
  const v = Math.floor(t * 10) % 2;
  for (const [x, y] of v ? [[7, 2], [19, 2], [6, 6], [20, 6], [13, -2]] : [[8, 0], [18, 0], [7, 8], [19, 8], [5, 4], [21, 4]]) punkt(g, bx + x, by + y, c);
}
const klocka = {
  fot: [1, 1], hojd: KL.hojd,
  rita(g, x, y, t, L) {
    L = L || {}; x = Math.round(x); y = Math.round(y);
    const k = klockBild(!!L.trasig), bx = x - 4, by = y - KL.hojd;
    markskugga(g, x + 8, y + 15, 9, 3);
    lagg(g, k.c, bx, by);
    puck(g, bx, by, L);
    if (pling(L)) stralar(g, bx, by, t, R.gul[0]);
  },
  lampor(g, x, y, t, L) {
    L = L || {}; x = Math.round(x); y = Math.round(y);
    const k = klockBild(!!L.trasig), bx = x - 4, by = y - KL.hojd, a = nattA(L), pl = pling(L);
    if (a <= 0) return;
    g.globalAlpha = a * (L.trasig ? 0.4 : pl ? 1 : 0.8); lagg(g, k.lysC, bx, by); puck(g, bx, by, L); g.globalAlpha = 1;
    // lamporna tänds upp till pucken; i vila vandrar ljuset uppåt, och vid pling blinkar alla
    const h = puckH(L) * 36, vila = !L.kor || h <= 0;
    const lp = k.lp.filter(([, ly, i]) => (L.trasig ? i % 4 === 0 : pl ? Math.floor(t * 8) % 2 === 0 : vila ? true : 48 - ly <= h + 1));
    tand(g, bx, by, lp.map(([lx, ly, i]) => [lx, ly, i >> 1]), t, a, 6, vila && !L.trasig ? 4 : 99);
    for (const l of k.lp) if (!lp.includes(l)) punkt(g, bx + l[0], by + l[1], 0xc89040);
    if (pl) stralar(g, bx, by, t, R.lampaPa[0]);
  },
  ljus(t, L) {
    if (L && L.trasig) return [[8, 12, 10, 0xffd890, 0.4]];
    return [[8, 14, 16, 0xffd890, 0.85], [8, -10, 12, 0xffd890, 0.4], [8, -34, pling(L) ? 14 : 9, 0xffe090, pling(L) ? 0.95 : 0.5]];
  },
  ikon: () => bildAv('stand:ikon:klocka', 24, 24, (P) => {
    P.rect(5, 19, 14, 3, R.tra[1]); P.rect(5, 19, 14, 1, R.tra[0]); P.rect(5, 21, 14, 1, R.tra[3]);
    P.rect(5, 17, 4, 2, R.rod[1]); P.rect(5, 17, 4, 1, R.rod[0]);
    P.rect(10, 7, 5, 12, R.papper[0]); P.rect(10, 7, 1, 12, R.bla[1]); P.rect(14, 7, 1, 12, R.bla[2]); P.rect(12, 8, 1, 11, R.papper[3]);
    P.rect(11, 16, 3, 1, R.mynta[2]); P.rect(11, 13, 3, 1, R.gul[2]); P.rect(11, 10, 3, 1, R.rod[1]); P.rect(11, 11, 3, 2, R.rod[1]); P.rect(11, 11, 2, 1, R.rod[0]);
    P.ellips(12, 4, 3, 2, R.gul[1]); P.rect(10, 3, 2, 1, R.gul[0]); P.rect(13, 5, 2, 1, R.gul[2]); P.rect(10, 6, 5, 1, R.gul[2]); P.px(12, 1, R.rod[1]);
    P.linje(17, 18, 19, 12, R.tra[2]); P.rect(17, 10, 4, 2, R.tra[3]); P.rect(17, 10, 4, 1, R.tra[1]);
  }),
};

// ---------- toaletten (2 × 1): ett litet hus med två dörrar ----------
const TO = { hojd: 22, H: 39 };
const HERRE = ['..XX..', '..XX..', '.XXXX.', '.XXXX.', '.XXXX.', '.X..X.', '.X..X.'];
const DAM = ['..XX..', '..XX..', '..XX..', '.XXXX.', 'XXXXXX', 'XXXXXX', '.X..X.'];
function gubbe(P, x, y, rader, c) { rader.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === 'X') P.px(x + i, y + j, c); }); }
function toaBild(tr) {
  const key = 'stand:toalett' + (tr ? ':t' : '');
  let k = KIOSK.get(key);
  if (k) return k;
  k = { lp: [] }; KIOSK.set(key, k);
  let PP;
  k.c = bildAv(key, W, TO.H, (P) => {
    PP = P;
    // väggen (puts) och sockeln
    P.rect(5, 15, 30, 21, R.vitt[0]); P.rect(33, 15, 2, 21, R.vitt[1]); P.rect(5, 15, 30, 2, R.vitt[2]);
    for (const [x, y] of [[18, 30], [21, 33], [6, 25], [33, 28], [19, 19]]) P.px(x, y, R.vitt[1]);
    P.rect(4, 36, 32, 2, R.sten[2]); P.rect(4, 36, 32, 1, R.sten[1]); for (let x = 9; x < 36; x += 6) P.px(x, 36, R.sten[3]); for (let x = 6; x < 36; x += 6) P.px(x, 37, R.sten[3]);
    // ventilationsröret
    P.rect(28, 0, 3, 5, R.metall[2]); P.rect(28, 0, 1, 5, R.metall[1]); P.rect(27, 0, 5, 1, R.metall[1]); P.px(27, 0, R.metall[0]);
    // taket: skiffer i rader
    for (let j = 0; j < 13; j++) {
      const ins = Math.round((12 - j) * 0.5), rad = Math.floor(j / 3);
      for (let x = 2 + ins; x <= 37 - ins; x++) {
        let c = j % 3 === 0 ? R.skiffer[0] : j % 3 === 2 ? R.skiffer[2] : R.skiffer[1];
        if (j % 3 !== 0 && (x + rad * 3) % 6 === 0) c = R.skiffer[2];
        if (x >= 36 - ins) c = R.skiffer[3];
        P.px(x, 2 + j, c);
      }
    }
    P.rect(2, 14, 36, 1, R.skiffer[3]);
    // dörrarna: herrar till vänster, damer till höger
    [[8, R.turkos, HERRE], [24, R.rosa, DAM]].forEach(([x, c, fig], d) => {
      P.rect(x - 1, 21, 10, 15, R.tra[3]); P.rect(x - 1, 21, 10, 1, R.tra[2]);
      P.rect(x, 22, 8, 14, c[2]); P.rect(x, 22, 1, 14, c[1]); P.rect(x, 22, 8, 1, c[1]); P.rect(x + 7, 23, 1, 13, c[3]);
      P.ram(x + 1, 32, 6, 3, c[3]); P.rect(x + 2, 33, 4, 1, c[1]);
      gubbe(P, x + 1, 24, fig, R.vitt[0]);
      P.px(d ? x + 1 : x + 6, 31, R.gul[1]);
      // en lykta över dörren
      P.rect(x + 3, 17, 2, 1, R.metall[3]); P.rect(x + 3, 18, 2, 2, R.gul[0]); lampa(P, x + 3, 18, k.lp); lampa(P, x + 4, 18, k.lp);
    });
    // fönster och blomlåda mellan dörrarna
    P.rect(18, 20, 4, 5, R.tra[2]); P.rect(19, 21, 2, 3, R.gul[0]); P.px(19, 21, R.vitt[0]); P.px(20, 23, R.gul[1]);
    P.rect(18, 27, 4, 2, R.tra[1]); P.rect(18, 28, 4, 1, R.tra[3]); P.rect(18, 26, 4, 1, R.gras[2]); P.px(18, 25, R.rod[1]); P.px(20, 25, R.rosa[1]); P.px(21, 26, R.gul[1]); P.px(19, 26, R.gras[0]);
    // en buske vid knuten
    P.ellips(35, 35, 2, 2, R.gras[2]); P.px(34, 34, R.gras[0]); P.px(36, 36, R.gras[4]); P.px(35, 33, R.gras[1]);
    if (tr) {                                                    // avstängt: brädor i kors över damernas dörr
      P.linje(24, 23, 31, 34, R.tra[1]); P.linje(24, 24, 31, 35, R.tra[3]); P.linje(31, 23, 24, 34, R.tra[0]); P.linje(31, 24, 24, 35, R.tra[2]);
      P.rect(10, 26, 5, 4, R.papper[0]); P.px(11, 27, R.rod[1]); P.px(13, 27, R.rod[1]); P.px(12, 28, R.rod[1]); P.px(14, 29, R.papper[2]);
    }
    // ljusslingan under takfoten
    for (let x = 6; x <= 34; x += 4) { if (x === 10 || x === 26) continue; lampa(P, x, 15, k.lp); }
  });
  k.lysC = lysAv(key, PP, W, TO.H, tr ? [[18, 20, 4, 5]] : [[18, 20, 4, 5], [9, 24, 6, 7], [25, 24, 6, 7], [11, 17, 2, 3], [27, 17, 2, 3]]);
  return k;
}
const toalett = {
  fot: [2, 1], hojd: TO.hojd,
  rita(g, x, y, t, L) {
    L = L || {}; x = Math.round(x); y = Math.round(y);
    markskugga(g, x + 16, y + 15, 19, 4);
    lagg(g, toaBild(!!L.trasig).c, x - 4, y - TO.hojd);
  },
  lampor(g, x, y, t, L) {
    L = L || {}; x = Math.round(x); y = Math.round(y);
    const k = toaBild(!!L.trasig), a = nattA(L);
    if (a <= 0) return;
    g.globalAlpha = a; lagg(g, k.lysC, x - 4, y - TO.hojd); g.globalAlpha = 1;
    tand(g, x - 4, y - TO.hojd, k.lp.slice(0, 4), t, a, 1, 99);
    tand(g, x - 4, y - TO.hojd, k.lp.slice(4), t, a, 3, 3);
  },
  ljus(t, L) {
    const s = L && L.trasig ? 0.5 : 1;
    return [[8, -2, 13, 0xffd890, 0.8 * s], [24, -2, 13, 0xffd890, 0.8 * s], [16, 16, 22, 0xffd890, 0.7 * s], [16, 1, 8, 0xffe8a0, 0.5]];
  },
  ikon: () => bildAv('stand:ikon:toalett', 24, 24, (P) => {
    P.rect(3, 10, 18, 11, R.vitt[0]); P.rect(19, 10, 2, 11, R.vitt[1]); P.rect(3, 10, 18, 1, R.vitt[2]); P.rect(2, 21, 20, 1, R.sten[2]);
    for (let j = 0; j < 7; j++) { const ins = Math.round((6 - j) * 0.5); for (let x = 1 + ins; x <= 22 - ins; x++) P.px(x, 3 + j, j % 3 === 0 ? R.skiffer[0] : j === 6 ? R.skiffer[3] : (x + j) % 5 === 0 ? R.skiffer[2] : R.skiffer[1]); }
    [[5, R.turkos], [14, R.rosa]].forEach(([x, c], d) => {
      P.rect(x, 12, 5, 9, c[2]); P.rect(x, 12, 1, 9, c[1]); P.rect(x, 12, 5, 1, c[1]);
      P.px(x + 2, 13, R.vitt[0]);
      if (d) { P.px(x + 2, 14, R.vitt[0]); P.rect(x + 1, 15, 3, 1, R.vitt[0]); P.rect(x, 16, 5, 1, R.vitt[0]); }
      else P.rect(x + 1, 14, 3, 3, R.vitt[0]);
      P.px(x + 1, 17, R.vitt[0]); P.px(x + 3, 17, R.vitt[0]); P.px(x + 1, 18, R.vitt[0]); P.px(x + 3, 18, R.vitt[0]);
    });
  }),
};

export const SPRITES = {
  glass: stand('glass'),
  popcorn: stand('popcorn'),
  sockervadd: stand('sockervadd'),
  korv: stand('korv'),
  dricka: stand('dricka'),
  ballongstand: stand('ballongstand'),
  lyckohjul: stand('lyckohjul'),
  ringkast: stand('ringkast'),
  ankdamm: stand('ankdamm'),
  burkkast: stand('burkkast'),
  klocka,
  toalett,
};
