// Dag och natt: himlens ton över parken och ljuset från lampor, stånd och attraktioner.
// Ordning per bildruta (motorn och galleriet gör likadant):
//   1. allt ritas som på dagen (rita)
//   2. nattTon(g, W, H, ton): hela duken multipliceras med himlens färg (skymning = varmt, natt = blått)
//   3. glod(g, x, y, r, farg, styrka): ljuspölar läggs på med 'lighter' (pixliga ringar med Bayer-mönster, ingen utjämning)
//   4. lampor(): det som självt lyser (glödlampor, fönster, neon) ritas sist, ovanpå mörkret
const A = () => window.ARK;

// himlens färg vid dygnets fas f (0–1; 0 = gryning, 0.5 = skymning). natt = 0 (dag) … 1 (mitt i natten)
// Returnerar { ton: 0xRRGGBB (multiply), natt }
export function himmel(f) {
  f = ((f % 1) + 1) % 1;
  // dag 0.05–0.55, skymning 0.55–0.65, natt 0.65–0.95, gryning 0.95–0.05
  const stopp = [
    [0.00, 0xd8c8e8, 0.35], [0.05, 0xffffff, 0], [0.55, 0xffffff, 0], [0.60, 0xffc8a0, 0.25],
    [0.65, 0x9a8ac0, 0.7], [0.72, 0x6c6eb4, 1], [0.90, 0x6c6eb4, 1], [0.96, 0x9a8ac0, 0.7], [1.00, 0xd8c8e8, 0.35],
  ];
  for (let i = 1; i < stopp.length; i++) {
    const [f1, c1, n1] = stopp[i];
    if (f <= f1) {
      const [f0, c0, n0] = stopp[i - 1], t = (f - f0) / (f1 - f0 || 1);
      return { ton: A().mix(c0, c1, t), natt: n0 + (n1 - n0) * t };
    }
  }
  return { ton: 0xffffff, natt: 0 };
}

export function nattTon(g, W, H, ton) {
  if (ton === 0xffffff) return;
  g.save();
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = A().css(ton);
  g.fillRect(0, 0, W, H);
  g.restore();
}

// en ljuspöl: r = radie i bildpunkter, farg = 0xRRGGBB, styrka 0–1. Tre ringar med Bayer-övergång.
const glodar = new Map();
function glodBild(r, farg) {
  const k = r * 16777216 + farg;
  let c = glodar.get(k);
  if (c) return c;
  const n = r * 2 + 1;
  c = document.createElement('canvas'); c.width = n; c.height = n;
  const x = c.getContext('2d'), im = x.createImageData(n, n), d = im.data;
  const fr = (farg >> 16) & 255, fg = (farg >> 8) & 255, fb = farg & 255;
  for (let y = 0; y < n; y++) for (let xx = 0; xx < n; xx++) {
    const dx = xx - r, dy = (y - r) * 1.35;               // lite tillplattad: ljuset faller på marken
    const dd = Math.sqrt(dx * dx + dy * dy) / r;
    if (dd >= 1) continue;
    const v = Math.pow(1 - dd, 1.3) * 3, steg = Math.floor(v + A().bayer(xx, y) - 0.25);
    if (steg <= 0) continue;
    const s = Math.min(3, steg) / 3 * 0.5, i = (y * n + xx) * 4;
    d[i] = fr * s; d[i + 1] = fg * s; d[i + 2] = fb * s; d[i + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  glodar.set(k, c);
  return c;
}
export function glod(g, x, y, r, farg = 0xffd890, styrka = 1) {
  if (styrka <= 0.02) return;
  const c = glodBild(Math.max(2, Math.round(r)), farg);
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = Math.min(1, styrka);
  g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2));
  g.restore();
}
