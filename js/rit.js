// Roller Coaster Builder: Idle – ritverktygen till omritningen (Opus 5.6, 2026-12-22). Allt i bildpunkter med window.ARK:
// ljus uppifrån vänster, 3–5 toner per material, sel-out-kontur (P.kontur) och varm markskugga. Inga bildfiler.
export const A = () => window.ARK;
const cache = new Map();
export const minns = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const rensa = () => cache.clear();
export const css = (c) => '#' + (c & 0xffffff).toString(16).padStart(6, '0');

// ramper, ljus → mörk
export const R = {
  rod: [0xff9a84, 0xe8604c, 0xc23e3a, 0x8c2636], gul: [0xfff0a0, 0xf6d050, 0xd8a030, 0xa87020], gradde: [0xfff8ec, 0xf6ead2, 0xe4d2b0, 0xbca482],
  tra: [0xe8b878, 0xc98e52, 0xa46a3a, 0x7c4a2a, 0x56321e], bla: [0xb8d8ff, 0x5a90dc, 0x3d6cb8, 0x284a88], turk: [0xb0ecec, 0x5cc8c4, 0x3a9c9c, 0x2a706c],
  rosa: [0xffd0e0, 0xf6a0c0, 0xd8709a, 0xa84a74], lila: [0xe0b8f0, 0xa874d0, 0x7a4ca8, 0x52307c], gron: [0xa8d65a, 0x74b448, 0x4c8a36, 0x386c2e],
  sten: [0xd8d0c0, 0xb0a898, 0x8a8278, 0x645e58, 0x443e3c], vatten: [0xa8e4f0, 0x6cc4e4, 0x3e9ad0, 0x2a70b0, 0x1e4c84], ora: [0xffbc8c, 0xf08a50, 0xd9643a, 0xa8442c],
  mork: [0x7a6a8c, 0x54466a, 0x3c3050, 0x281e36], metall: [0xf0f0ea, 0xc0c8c8, 0x909ca4, 0x5c6874], mynta: [0xc8f0d8, 0x8ad8b0, 0x58b088, 0x3a8064],
  jord: [0xd8a868, 0xb98450, 0x96643c, 0x74482c, 0x52301e], sand: [0xf2dca0, 0xe2c27e, 0xc8a062, 0xa07c48], kristall: [0xe8fcff, 0xa0ecf4, 0x5cc4e0, 0x3a88b8],
};
export const INNE = 0x34283f, LAMPA = 0xfff0a0, OGA = 0x2a1a26;
export const HUD = [[0xffe0c0, 0xf4c098, 0xd8986e], [0xffe8d8, 0xf6d2c0, 0xdaa898], [0xf0b880, 0xd8945c, 0xb0703c], [0xc88a5c, 0xa86a40, 0x804c2c], [0x8c5a3c, 0x6c4028, 0x4c2c1c]];
export const HAR = [[0xf0a050, 0xc87030, 0x964a1e], [0xfff0a8, 0xf0c45a, 0xc08e36], [0xb0805a, 0x86583a, 0x5c3a26], [0x645e78, 0x443e58, 0x2c283e], [0xf08a70, 0xd0544a, 0x9a3036], [0x7c5242, 0x54362a, 0x36221e]];

// en pixelbuffert med förskjutet origo: allt ritas i motivets egna koordinater
export function yta(w, h, ox = 0, oy = 0) {
  const P = A().Pix(w, h);
  const q = {
    P, w, h,
    px: (x, y, c, a) => P.px(Math.round(x) + ox, Math.round(y) + oy, c, a),
    get: (x, y) => P.get(Math.round(x) + ox, Math.round(y) + oy),
    rect: (x, y, bw, bh, c, a) => P.rect(Math.round(x) + ox, Math.round(y) + oy, bw, bh, c, a),
    ellips: (x, y, rx, ry, c, a) => P.ellips(Math.round(x) + ox, Math.round(y) + oy, rx, ry, c, a),
    linje: (x0, y0, x1, y1, c) => P.linje(Math.round(x0) + ox, Math.round(y0) + oy, Math.round(x1) + ox, Math.round(y1) + oy, c),
    skugga: (x, y, rx, ry, a = 0.28) => P.skugga(Math.round(x) + ox, Math.round(y) + oy, rx, ry, a),
    // rader av tecken → färger
    rita: (rader, x, y, f, spegel) => rader.forEach((rad, j) => { for (let i = 0; i < rad.length; i++) { const c = f[rad[i]]; if (c != null) q.px(x + (spegel ? rad.length - 1 - i : i), y + j, c); } }),
    // en låda: ljus överkant och vänsterkant, skugga till höger och nertill
    lada: (x, y, bw, bh, r) => { q.rect(x, y, bw, bh, r[1]); q.rect(x, y, 1, bh, r[0]); q.rect(x, y, bw, 1, r[0]); q.rect(x + bw - 1, y + 1, 1, bh - 1, r[2]); q.rect(x + 1, y + bh - 1, bw - 1, 1, r[2]); },
    // en rund stolpe
    cyl: (x, y, bw, bh, r) => { for (let i = 0; i < bw; i++) { const u = (i + 0.5) / bw; q.rect(x + i, y, 1, bh, u < 0.3 ? r[0] : u < 0.65 ? r[1] : r[2]); } },
    // en tjock linje med ljus kant
    stang: (x0, y0, x1, y1, r) => { q.linje(x0 + 1, y0, x1 + 1, y1, r[2]); q.linje(x0, y0, x1, y1, r[0]); },
    // en rund plattform: ovansida och kant med höjden bh
    platta: (cx, cy, rx, ry, bh, topp, kant) => {
      for (let k = bh; k >= 1; k--) for (let x = -rx; x <= rx; x++) { const s = 1 - (x * x) / (rx * rx + 0.5); if (s < 0) continue; const y = Math.floor(Math.sqrt(s * (ry * ry + 0.5))); const u = x / rx; const f = k === 1 ? kant[0] : u < -0.45 ? kant[1] : u < 0.5 ? kant[1] : kant[2]; q.px(cx + x, cy + y + k, k === bh ? kant[2] : f); q.px(cx + x, cy + y + k - 1, f); }
      q.ellips(cx, cy, rx, ry, topp[1]);
      for (let x = -rx; x <= rx; x++) { const s = 1 - (x * x) / (rx * rx + 0.5); if (s < 0) continue; const y = Math.floor(Math.sqrt(s * (ry * ry + 0.5))); q.px(cx + x, cy - y, topp[2]); q.px(cx + x, cy + y, topp[0]); }
    },
    // ett randigt tälttak sett snett framifrån. fas vrider ränderna (0–1 = ett fält)
    talt: (cx, y, halv, bh, a, b, n, fas = 0, topp = 2) => {
      for (let j = 0; j < bh; j++) {
        const v = j / (bh - 1), w = topp + (halv - topp) * (v * 0.75 + v * v * 0.25);
        for (let x = -Math.round(w); x <= Math.round(w); x++) {
          const u = Math.max(-1, Math.min(1, x / (w + 0.5))), t = Math.asin(u) / Math.PI + 0.5, i = Math.floor(t * n + fas + 100);
          const r = i % 2 ? a : b; q.px(cx + x, y + j, u < -0.55 ? r[0] : u > 0.62 ? r[2] : j < 2 ? r[0] : r[1]);
        }
      }
    },
    // kanten under taket: vimplar i två färger
    volang: (cx, y, halv, a, b, steg = 4, fas = 0) => {
      for (let x = -halv; x <= halv; x++) { const i = Math.floor((x + halv + fas) / steg), k = (((x + halv + fas) % steg) + steg) % steg, r = i % 2 ? a : b; q.px(cx + x, y, r[1]); q.px(cx + x, y + 1, r[2]); if (k > 0 && k < steg - 1) q.px(cx + x, y + 2, r[2]); }
    },
    // en markis rakt framifrån
    markis: (x, y, bw, bh, a, b, steg = 5) => {
      for (let i = 0; i < bw; i++) { const r = Math.floor(i / steg) % 2 ? b : a, k = i % steg; for (let j = 0; j < bh; j++) q.px(x + i, y + j, j === 0 ? r[0] : j >= bh - 2 ? r[2] : k === 0 ? r[0] : r[1]); if (k > 0 && k < steg - 1) q.px(x + i, y + bh, r[2]); }
    },
    kontur: () => P.kontur(), canvas: () => P.canvas(),
  };
  return q;
}
// en färdig bild som sparas: { c, ox, oy }
export function motiv(nyckel, w, h, ox, oy, f, kontur = true) {
  return minns(nyckel, () => { const q = yta(w, h, ox, oy); f(q); if (kontur) q.kontur(); return { c: q.canvas(), ox, oy }; });
}
// en bild vriden i ett av 24 lägen, utan utjämning och med konturen lagd efteråt
export function vriden(nyckel, w, h, f, ang, spegel = false) {
  const n = 24, i = ((Math.round(ang / (Math.PI * 2) * n) % n) + n) % n;
  return minns(`${nyckel}@${i}${spegel ? 's' : ''}`, () => {
    const q = yta(w, h); f(q);
    const d = Math.ceil(Math.hypot(w, h)) + 3, P = A().Pix(d, d), v = i / n * Math.PI * 2, co = Math.cos(v), si = Math.sin(v);
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) {
      const dx = x - (d - 1) / 2, dy = y - (d - 1) / 2; let sx = dx * co + dy * si; const sy = -dx * si + dy * co; if (spegel) sx = -sx;
      const c = q.P.get(Math.floor(sx + w / 2), Math.floor(sy + h / 2)); if (c >= 0) P.px(x, y, c);
    }
    P.kontur(); return P.canvas();
  });
}
// en sluten bana genom punkterna [x, y, markY?] som N jämnt fördelade punkter { x, y, a, m }
export function bana(nyckel, pkt, N = 480) {
  return minns('bana:' + nyckel, () => {
    const n = pkt.length, fin = [];
    const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((k) => pkt[(i + k + n) % n]); for (let s = 0; s < 40; s++) fin.push({ x: cr(a[0], b[0], c[0], d[0], s / 40), y: cr(a[1], b[1], c[1], d[1], s / 40), m: b[2] != null && c[2] != null ? b[2] + (c[2] - b[2]) * s / 40 : null }); }
    let L = 0; const l = [0]; for (let i = 1; i <= fin.length; i++) { const p = fin[i - 1], r = fin[i % fin.length]; L += Math.hypot(r.x - p.x, r.y - p.y); l.push(L); }
    const ut = []; let j = 0;
    for (let i = 0; i < N; i++) { const mal = L * i / N; while (l[j + 1] < mal) j++; const p = fin[j], r = fin[(j + 1) % fin.length], t = (mal - l[j]) / (l[j + 1] - l[j] || 1); ut.push({ x: p.x + (r.x - p.x) * t, y: p.y + (r.y - p.y) * t, m: p.m }); }
    ut.forEach((p, i) => { const a = ut[(i - 3 + N) % N], b = ut[(i + 3) % N]; p.a = Math.atan2(b.y - a.y, b.x - a.x); });
    return ut;
  });
}
export const vidBana = (b, s) => b[(((Math.floor(s * b.length)) % b.length) + b.length) % b.length];

// en åkare: huvud med hår och en bit tröja, 6 × 7 bildpunkter
const TR = [R.rod, R.gul, R.bla, R.mynta, R.rosa, R.lila, R.ora, R.turk];
export function akare(i, armar = false) {
  i = ((i % 24) + 24) % 24;
  return minns(`akare${i}${armar ? 'a' : ''}`, () => {
    const q = yta(10, 12, 2, 3), h = HUD[(i * 3 + 1) % 5], ha = HAR[(i * 5 + 2) % 6], t = TR[(i * 3) % 8];
    q.rect(0, 6, 6, 2, t[1]); q.rect(0, 6, 2, 1, t[0]); q.px(5, 7, t[2]);
    q.rect(0, 1, 6, 5, h[1]); q.rect(5, 3, 1, 3, h[2]); q.px(1, 5, h[2]); q.rect(2, 5, 2, 1, h[2]); q.px(0, 5, t[1]); q.px(5, 5, t[1]);
    q.rect(1, 0, 4, 1, ha[0]); q.rect(0, 1, 6, 1, ha[1]); q.px(0, 2, ha[1]); q.px(5, 2, ha[2]); if (i % 2) q.rect(1, 2, 2, 1, ha[1]);
    if (i % 3 === 0) { q.rect(0, 3, 1, 2, ha[2]); q.rect(5, 3, 1, 2, ha[2]); }
    q.px(1, 3, OGA); q.px(4, 3, OGA); q.px(1, 4, 0xf2a090); q.px(4, 4, 0xf2a090);
    if (armar) { q.rect(-1, 0, 1, 5, h[1]); q.rect(6, 0, 1, 5, h[2]); }
    q.kontur(); return q.canvas();
  });
}
