// Gemensamma hjälpare för all grafik i js/gfx/ (Drömgården-stilen, se GRAFIK.md).
// Allt ritas i bildpunkter (1 bildpunkt = 1 punkt på duken; motorn skalar hela duken med heltal och utan utjämning).
// En ruta = 16 bildpunkter.
export const RUTA = 16;
export const A = () => window.ARK;

// ramper ljus → mörk (heltal 0xRRGGBB). Kit-paletten (ARK.PAL) plus parkens egna material.
export const R = {
  kontur: 0x2a1c1e,
  gras: [0xa8d65a, 0x86c04a, 0x67a63e, 0x4c8a36, 0x386c2e],
  jord: [0xd8a868, 0xb98450, 0x96643c, 0x74482c, 0x52301e],
  sand: [0xf2dca0, 0xe2c27e, 0xc8a062, 0xa07c48],
  tra: [0xe8b878, 0xc98e52, 0xa46a3a, 0x7c4a2a, 0x56321e],
  tak: [0xe8705a, 0xc8503e, 0xa03a32, 0x762a2a],
  skiffer: [0x8cb0c0, 0x6a8ea4, 0x4e6e86, 0x364e68],
  sten: [0xd8d0c0, 0xb0a898, 0x8a8278, 0x645e58, 0x443e3c],
  vatten: [0xa8e4f0, 0x6cc4e4, 0x3e9ad0, 0x2a70b0, 0x1e4c84],
  vitt: [0xfff8ec, 0xf0e4cc, 0xd8c8ac],
  gul: [0xfff0a0, 0xf6d050, 0xd8a030, 0xa87020],
  rod: [0xff9a84, 0xe8604c, 0xc23e3a, 0x8c2636],
  bla: [0xb8d8ff, 0x5a90dc, 0x3d6cb8, 0x284a88],
  lila: [0xe0b8f0, 0xa874d0, 0x7a4ca8, 0x52307c],
  papper: [0xfff4dc, 0xf2e0b8, 0xe0c890, 0xc8a468, 0x9c7a48],
  // parkens extra material
  rosa: [0xffd0e0, 0xf6a0c0, 0xd8709a, 0xa84a74],
  turkos: [0xa8e4f0, 0x6cc4e4, 0x3fa7a0, 0x2a706c],
  ora: [0xffbc8c, 0xf08a50, 0xd9643a, 0xa8442c],
  mynta: [0xc8f0d8, 0x8ad8b0, 0x58b088, 0x3a8064],
  metall: [0xe8eef0, 0xb8c4cc, 0x8894a0, 0x5c6874],
  mork: [0x6a5a7a, 0x4a3c5c, 0x34283f, 0x221a2c],
  // glödlampor: släckt (dag) och tänd (natt, ritas i lampor())
  lampaAv: [0xfff0c8, 0xe8d0a0, 0xc0a070],
  lampaPa: [0xffffe0, 0xfff0a0, 0xffd860],
};
export const HUD = [[0xffe0c0, 0xf4c098, 0xd8986e], [0xffe8d8, 0xf6d2c0, 0xdaa898], [0xf0b880, 0xd8945c, 0xb0703c], [0xc88a5c, 0xa86a40, 0x804c2c], [0x8c5a3c, 0x6c4028, 0x4c2c1c]];

// En bild som ritas en gång och sparas: f(P) ritar i en ARK.Pix(w, h). Med kontur (sel-out) som standard.
const cache = new Map();
export function bildAv(nyckel, w, h, f, o = {}) {
  let c = cache.get(nyckel);
  if (c) return c;
  const P = A().Pix(w, h);
  f(P);
  if (o.kontur !== false) P.kontur();
  c = P.canvas();
  cache.set(nyckel, c);
  return c;
}
export const rensaCache = () => cache.clear();

// rita en sparad bild på heltalspunkter, ev. spegelvänd
export function lagg(g, c, x, y, spegel = false) {
  if (!c) return;
  x = Math.round(x); y = Math.round(y);
  if (!spegel) { g.drawImage(c, x, y); return; }
  g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore();
}
// bildruta i en animation: n rutor per varv, fart = varv per sekund
export const ruta = (t, n, fart = 1) => Math.floor(((t * fart) % 1 + 1) % 1 * n) % n;
// en «låda» med ljus överkant/vänsterkant och skugga nere/höger
export function lada(P, x, y, w, h, r) {
  P.rect(x, y, w, h, r[1]); P.rect(x, y, w, 1, r[0]); P.rect(x, y, 1, h, r[0]);
  P.rect(x + w - 1, y + 1, 1, h - 1, r[2]); P.rect(x + 1, y + h - 1, w - 1, 1, r[2]);
}
// en markskugga direkt på duken (ritas före föremålet)
const skuggor = new Map();
export function markskugga(g, cx, cy, rx, ry = Math.max(1, Math.round(rx * 0.4)), al = 0.26) {
  const k = rx * 1000 + ry;
  let c = skuggor.get(k);
  if (!c) { const P = A().Pix(rx * 2 + 1, ry * 2 + 1); P.ellips(rx, ry, rx, ry, 0x1e1a14); c = P.canvas(); skuggor.set(k, c); }
  g.globalAlpha = al; g.drawImage(c, Math.round(cx - rx), Math.round(cy - ry)); g.globalAlpha = 1;
}
export const css = (c) => '#' + (c & 0xffffff).toString(16).padStart(6, '0');
export function punkt(g, x, y, c, w = 1, h = 1) { g.fillStyle = typeof c === 'number' ? css(c) : c; g.fillRect(Math.round(x), Math.round(y), w, h); }
