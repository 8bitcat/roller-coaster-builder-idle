// Roller Coaster Builder: Idle – duken, paletten, skyltarna, knapparna och fingret.
// En bildpunkt är alltid V.S × V.S skärmpixlar (Drömgården-stilen); spelet står upp och är cirka 206–340 bildpunkter brett.
// Formspråket är nöjesparkens:
//  - arken är pergament i en träram, och de stora har en röd och vit markis längs överkanten som ett stånd
//  - rubrikerna är röda biljetter med hack i ändarna och en perforerad rad
//  - knapparna är biljettluckans knappar med en mörk fot som trycks ner och två nitar
//  - mätarna är indelade i fack som en slå-på-klockan-stolpe, och «något väntar» är en tänd glödlampa
import { text, textW, wrap, LINE } from './font.js';

// ---------- paletten: varje material är fem toner från ljust till mörkt ----------
const MATERIAL = {
  plo: [0xb08a72, 0x7a4f3a, 0x5a3a2c, 0x40281f, 0x2a1c1e],   // pirens mörka trä
  gr: [0xfff8ec, 0xf6e6cf, 0xe8d2b0, 0xd2b48a, 0xa68660],    // grädde
  gul: [0xfff0a0, 0xf6d050, 0xf2b33d, 0xc8862a, 0x8a5a20],
  ora: [0xffbc8c, 0xf08a50, 0xd9643a, 0xa8442c, 0x702a22],
  filt: [0x9ad67e, 0x62ac5e, 0x448a4c, 0x2e6a3c, 0x1f4a2e],  // grönt
  tra: [0xe8b878, 0xc98e52, 0xa46a3a, 0x7c4a2a, 0x56321e],
  sten: [0xd8d0c0, 0xb0a898, 0x8a8278, 0x645e58, 0x443e3c],
  bla: [0xc4ecf8, 0x7ccbe6, 0x4fb3d9, 0x2f80b0, 0x1e4c78],   // havet
  rod: [0xff9a84, 0xe8604c, 0xc23e3a, 0x8c2636],
  pap: [0xfff4dc, 0xf2e0b8, 0xe0c890, 0xc8a468, 0x9c7a48],   // pergament
};
const hexa = (n) => '#' + n.toString(16).padStart(6, '0');
export const PAL = { kontur: '#2a1c1e', ink: '#3a2622', ink2: '#6e5248', ink3: '#9a8478', vit: '#fff8ec', vit1: '#f0e4cc', vit2: '#d8c8ac', skugga: 'rgba(30,26,20,0.30)' };
Object.keys(MATERIAL).forEach((m) => MATERIAL[m].forEach((ton, i) => { PAL[m + i] = hexa(ton); }));

export const cv = document.getElementById('spel');
const huvudduk = cv.getContext('2d');
export let g = huvudduk;
// ritar f på en egen duk c med samma ritfunktioner (menyernas små bilder)
export function malaPa(c, f) { const fore = g; g = c.getContext('2d'); g.imageSmoothingEnabled = false; try { f(); } finally { g = fore; } }
export const V = { W: 216, H: 440, S: 4, top: 0, bot: 0, kw: 216, kx: 0 };

// ---------- skalan och skärmens säkra kanter ----------
let matare = null;
function sakraKanter() {
  if (!matare) {
    matare = document.createElement('div');
    matare.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
    document.body.appendChild(matare);
  }
  const cs = getComputedStyle(matare);
  return { uppe: parseFloat(cs.paddingTop) || 0, nere: parseFloat(cs.paddingBottom) || 0 };
}
// den största heltalsskalan som ger minst 206 bildpunkter i bredd och 400 i höjd (iPad får fler bildpunkter, inte större)
function skalaFor(bredd, hojd) {
  let s = Math.max(1, Math.floor(bredd / 206));
  while (s > 1 && hojd / s < 400) s--;
  while (bredd / s > 340 && hojd / (s + 1) >= 400) s++;
  return s;
}
export function anpassa() {
  const dpr = window.devicePixelRatio || 1, bredd = Math.round(innerWidth * dpr), hojd = Math.round(innerHeight * dpr);
  V.S = skalaFor(bredd, hojd); V.W = Math.ceil(bredd / V.S); V.H = Math.ceil(hojd / V.S);
  cv.width = V.W; cv.height = V.H;
  cv.style.width = `${(V.W * V.S) / dpr}px`; cv.style.height = `${(V.H * V.S) / dpr}px`;
  g.imageSmoothingEnabled = false;
  let { uppe, nere } = sakraKanter();
  const app = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
  if (app && !uppe && innerHeight / innerWidth > 2) { uppe = 50; nere = 30; }
  if (/[?&]notch/.test(location.search)) { uppe = 59; nere = 34; }
  V.top = Math.ceil((uppe * dpr) / V.S); V.bot = Math.ceil((nere * dpr) / V.S);
  V.kw = Math.min(V.W, 250); V.kx = (V.W - V.kw) >> 1;
}

// så många bildpunkter som n punkter (pt) på telefonen, till exempel pt(44) för en knapp som går att träffa med tummen
export const pt = (n) => Math.ceil((n * (window.devicePixelRatio || 1)) / V.S);
// knapparnas höjd: 44 pt på telefonen, men aldrig lägre än 22 bildpunkter
export const knappH = () => Math.max(22, pt(44));

// ---------- att rita ----------
export function rect(x, y, w, h, f) {
  if (w <= 0 || h <= 0) return;
  g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
export function px(x, y, f) { rect(x, y, 1, 1, f); }
export function bild(c, x, y, spegel = false) {
  if (!c) return;
  x = Math.round(x) - (c.kant || 0); y = Math.round(y) - (c.kant || 0);
  if (!spegel) { g.drawImage(c, x, y); return; }
  g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore();
}
// en platta med avfasade hörn: varje hörn tar bort en trappa med r steg
export function fasad(x, y, w, h, r, f) {
  rect(x, y + r, w, h - 2 * r, f);
  for (let k = 1; k <= r; k++) { rect(x + k, y + r - k, w - 2 * k, 1, f); rect(x + k, y + h - r + k - 1, w - 2 * k, 1, f); }
}
const skuggBilder = new Map();
export function skugga(cx, cy, rx, ry = Math.max(1, Math.round(rx * 0.4))) {
  const k = rx * 100 + ry;
  let c = skuggBilder.get(k);
  if (!c) { const P = window.ARK.Pix(rx * 2 + 1, ry * 2 + 1); P.ellips(rx, ry, rx, ry, 0x1e1a14); c = P.canvas(); skuggBilder.set(k, c); }
  g.globalAlpha = 0.3; g.drawImage(c, Math.round(cx - rx), Math.round(cy - ry)); g.globalAlpha = 1;
}

// ---------- arken: 'papp' pergament i träram · 'plo' träskylt · 'mork' remsa för korta meddelanden ----------
export function panel(x, y, w, h, typ = 'papp') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  if (typ === 'mork') {
    g.globalAlpha = 0.92; fasad(x, y, w, h, 2, PAL.tra4); g.globalAlpha = 1;
    rect(x + 2, y, w - 4, 1, PAL.tra2); rect(x + 2, y + h - 1, w - 4, 1, PAL.kontur);
    return;
  }
  const tra = typ === 'plo';
  const yta = tra ? PAL.tra1 : PAL.pap1, ljus = tra ? PAL.tra0 : PAL.pap0, mork = tra ? PAL.tra3 : PAL.pap3;
  fasad(x - 1, y + 2, w + 2, h, 3, PAL.skugga);
  fasad(x, y, w, h, 2, PAL.kontur);
  // träramen
  fasad(x + 1, y + 1, w - 2, h - 2, 1, tra ? PAL.tra2 : PAL.tra3);
  rect(x + 2, y + 1, w - 4, 1, PAL.tra1);
  // ytan
  rect(x + 3, y + 3, w - 6, h - 6, yta);
  rect(x + 3, y + 3, w - 6, 1, ljus); rect(x + 3, y + 3, 1, h - 6, ljus);
  rect(x + 3, y + h - 4, w - 6, 1, mork); rect(x + w - 4, y + 4, 1, h - 7, mork);
  if (tra) { for (let ry = y + 9; ry < y + h - 5; ry += 7) rect(x + 4, ry, w - 8, 1, PAL.tra2); return; }
  // markisen längs överkanten på de stora arken: röda och vita fält med rundade flikar
  if (typ !== 'skylt' && w >= 60 && h >= 60) {
    const my = y + 3;
    // fälten är 8 breda och börjar i mitten, så att båda sidorna slutar lika
    const mitt = Math.round(x + w / 2), n0 = Math.ceil((w / 2 - 3) / 8);
    rect(x + 3, my + 6, w - 6, 1, PAL.pap2);
    for (let n = -n0; n < n0; n++) {
      const a = Math.max(x + 3, mitt + n * 8), b = Math.min(x + w - 3, mitt + n * 8 + 8), bw = b - a, vit = (n + 100) % 2;
      if (bw <= 0) continue;
      rect(a, my, bw, 5, vit ? PAL.vit : PAL.rod1); rect(a, my, bw, 1, vit ? PAL.vit : PAL.rod0);
      if (!vit) rect(b - 1, my + 1, 1, 4, PAL.rod2); else rect(b - 1, my + 1, 1, 4, PAL.vit1);
      rect(a, my + 4, bw, 1, vit ? PAL.vit1 : PAL.rod2);
      if (bw > 3) { rect(a + 1, my + 5, bw - 2, 1, vit ? PAL.vit1 : PAL.rod2); rect(a + 2, my + 6, bw - 4, 1, vit ? PAL.vit2 : PAL.rod3); }
    }
  }
  // nitar i hörnen
  if (w >= 30 && h >= 30) for (const [nx, ny] of [[x + 2, y + 2], [x + w - 3, y + 2], [x + 2, y + h - 3], [x + w - 3, y + h - 3]]) { px(nx, ny, PAL.gul1); }
}
// rubriken: en röd biljett med hack i ändarna och en perforerad rad. Färgen f målar biljetten i en annan färg.
export function band(cx, y, s, f) {
  const w = textW(s) + 22, x = Math.round(cx - w / 2), h = 15;
  const yta = !f || f === PAL.gul1 ? PAL.rod2 : f;
  fasad(x, y + 2, w, h, 1, PAL.skugga);
  rect(x, y, w, h, PAL.kontur);
  rect(x + 1, y + 1, w - 2, h - 2, yta);
  rect(x + 1, y + 1, w - 2, 1, 'rgba(255,248,236,0.35)');
  rect(x + 1, y + h - 2, w - 2, 1, 'rgba(42,28,30,0.30)');
  // hacken: mörka halvcirklar i ändarna
  rect(x, y + 5, 2, 5, PAL.kontur); px(x + 2, y + 6, PAL.kontur); px(x + 2, y + 7, PAL.kontur); px(x + 2, y + 8, PAL.kontur);
  rect(x + w - 2, y + 5, 2, 5, PAL.kontur); px(x + w - 3, y + 6, PAL.kontur); px(x + w - 3, y + 7, PAL.kontur); px(x + w - 3, y + 8, PAL.kontur);
  // perforeringen innanför hacken
  for (let py = y + 2; py < y + h - 2; py += 2) { px(x + 6, py, 'rgba(255,248,236,0.45)'); px(x + w - 7, py, 'rgba(255,248,236,0.45)'); }
  text(g, s, cx, y + 4, { align: 'c', color: PAL.vit, shadow: 'rgba(42,28,30,0.55)' });
}

// ---------- knapparna ----------
// [glans, yta, fot, text] för varje färg
const KNAPPFARG = {
  gul: ['gul0', 'gul1', 'gul3', 'ink'], ora: ['ora0', 'ora2', 'ora4', 'vit'], gron: ['filt0', 'filt2', 'filt4', 'vit'],
  plo: ['plo0', 'plo1', 'plo3', 'vit'], bla: ['bla1', 'bla3', 'bla4', 'vit'], gra: ['sten1', 'sten2', 'sten4', 'vit2'],
  papp: ['vit', 'gr1', 'gr4', 'ink'], rod: ['rod0', 'rod2', 'rod3', 'vit'],
};
function farger(namn) { const k = KNAPPFARG[namn] || KNAPPFARG.gul; return { glans: PAL[k[0]], yta: PAL[k[1]], fot: PAL[k[2]], text: PAL[k[3]] }; }
// knappens kropp; nedtryckt sjunker den två bildpunkter och foten blir tunnare. Returnerar ytans överkant.
export function platta(x, y, w, h, farg = 'gul', nere = false) {
  const F = farger(farg), x0 = Math.round(x), y0 = Math.round(y) + (nere ? 2 : 0), kropp = h - 3, fot = nere ? 1 : 3;
  fasad(x0, y0, w, kropp + fot, 2, PAL.kontur);
  fasad(x0 + 1, y0 + 1, w - 2, kropp + fot - 2, 1, F.fot);
  fasad(x0 + 1, y0 + 1, w - 2, kropp - 2, 1, F.yta);
  rect(x0 + 2, y0 + 1, w - 4, 1, F.glans); rect(x0 + 1, y0 + 2, 1, kropp - 5, F.glans);
  g.globalAlpha = 0.35; rect(x0 + 2, y0 + kropp - 2, w - 4, 1, F.fot); g.globalAlpha = 1;
  if (w > 18 && kropp > 9) { px(x0 + 3, y0 + 3, F.glans); px(x0 + w - 4, y0 + 3, F.fot); }
  return y0;
}
export function knappRita(x, y, w, h, s, o = {}) {
  const F = farger(o.av ? 'gra' : o.farg || 'gul');
  const top = platta(x, y, w, h, o.av ? 'gra' : o.farg || 'gul', !!o.nere);
  const ty = top + Math.round((h - 10) / 2) - 1, skugg = o.av ? null : 'rgba(30,26,20,0.26)', tf = o.av ? PAL.vit2 : F.text;
  if (!o.ikon) { if (s) text(g, s, x + w / 2, ty, { align: 'c', color: tf, shadow: skugg }); return; }
  const bredd = s ? textW(s) + 3 : 0, ix = Math.round(x + (w - o.ikon.width - bredd) / 2);
  g.drawImage(o.ikon, ix, Math.round(top + (h - 3 - o.ikon.height) / 2));
  if (s) text(g, s, ix + o.ikon.width + 3, ty, { color: tf, shadow: skugg });
}
// en mätare i fack: fyllningen syns fack för fack med en ljus rand överst
export function stapel(x, y, w, h, del, f = PAL.gul2, bak = PAL.plo4) {
  x = Math.round(x); y = Math.round(y);
  rect(x, y, w, h, PAL.kontur);
  rect(x + 1, y + 1, w - 2, h - 2, bak);
  const fyll = Math.round((w - 2) * Math.max(0, Math.min(1, del)));
  if (fyll <= 0) return;
  rect(x + 1, y + 1, fyll, h - 2, f);
  rect(x + 1, y + 1, fyll, 1, 'rgba(255,248,236,0.4)');
  if (w > 40 && h > 3) for (let k = x + 8; k < x + 1 + fyll; k += 8) rect(k, y + 1, 1, h - 2, 'rgba(42,28,30,0.18)');
}
// glödlampan som säger att något väntar
export function prick(x, y) {
  rect(x - 1, y - 2, 4, 1, PAL.kontur); rect(x - 2, y - 1, 6, 4, PAL.kontur); rect(x - 1, y + 3, 4, 1, PAL.kontur);
  rect(x - 1, y - 1, 4, 4, PAL.rod1); rect(x, y - 1, 2, 1, PAL.rod0); px(x - 1, y, PAL.rod0);
  px(x + 2, y + 2, PAL.rod2);
}
export function stycke(s, x, y, maxW, o = {}) {
  const rader = wrap(s, maxW), radH = o.lh || LINE, mitt = o.align === 'c' ? x + maxW / 2 : x;
  rader.forEach((r, i) => text(g, r, mitt, y + i * radH, o));
  return rader.length * radH;
}
export { text, textW, wrap, LINE };
export function skriv(s, x, y, o) { return text(g, s, x, y, o); }

// ---------- fingret ----------
// Varje bildruta lämnar ritkoden en lista med tryckytor. Ett tryck räknas på den yta som ritades sist under fingret,
// och bara om fingret lyfts på samma yta som det sattes ner på (och inte drogs för att rulla).
let ritas = [], aktiva = [];
// tva = två fingrar på skärmen: då flyttar de kartan (panX/panY = hur långt mittpunkten rört sig sedan förra bildrutan)
// och zoomar den: nyp = avståndet mellan fingrarna delat med avståndet när nypet började (nypBas), mx/my = mittpunkten
export const pek = { ner: false, x: 0, y: 0, x0: 0, y0: 0, t0: 0, zon: null, drag: false, blockerad: false, rullar: false, tva: false, panX: 0, panY: 0, nyp: 1, mx: 0, my: 0 };
const fingrar = new Map();
let mittFore = null, nypD0 = 0;
function mittpunkt() { let x = 0, y = 0; for (const p of fingrar.values()) { x += p.x; y += p.y; } return [x / fingrar.size, y / fingrar.size, fingrar.size]; }
function avstand() { const v = [...fingrar.values()]; return v.length < 2 ? 0 : Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y); }
// nypet börjar om från fingrarnas läge nu (efter ett zoomsteg, så att samma nyp inte zoomar fram och tillbaka)
export function nypBas() { nypD0 = avstand(); pek.nyp = 1; }
export function zon(id, x, y, w, h, gor, o = {}) {
  ritas.push({ id, x, y, w, h, gor, nyp: o.nyp == null ? 4 : o.nyp, ljud: o.ljud === undefined ? 'tap' : o.ljud });
}
export function zonerKlara() { aktiva = ritas; ritas = []; }
export const zonAntal = () => ritas.length;
// ytorna från plats `fran` och framåt klipps mot det synliga fönstret [y0, y1) i en rullande lista
export function klippZoner(fran, y0, y1) {
  const kvar = ritas.slice(0, fran);
  for (const z of ritas.slice(fran)) {
    const a = Math.max(z.y, y0), b = Math.min(z.y + z.h, y1);
    if (b - a > 3) kvar.push({ ...z, y: a, h: b - a, nyp: Math.min(z.nyp, 2), klippt: b - a < z.h });
  }
  ritas = kvar;
}
export const nyaZonerMed = (pre) => ritas.filter((z) => z.gor && z.id.startsWith(pre));
export const ritadZon = (id) => ritas.find((z) => z.id === id) || null;
// guiden: en yta över allt som fångar trycken, och sedan bara de utpekade ytorna ovanpå
export function baraZon(lista, ovrigt) {
  ritas.push({ id: 'guide_block', x: -99, y: -99, w: 9999, h: 9999, gor: ovrigt, nyp: 0, ljud: null });
  if (lista) ritas.push(...lista);
}
export const harZon = (id) => aktiva.some((z) => z.id === id);
export const allaZoner = () => aktiva;
export function zonAv(id) {
  if (!id.endsWith('*')) return aktiva.find((z) => z.id === id) || null;
  const pre = id.slice(0, -1);
  return aktiva.find((z) => z.id === pre) || aktiva.find((z) => z.id.startsWith(pre)) || null;
}
function traff(x, y) {
  for (let i = aktiva.length - 1; i >= 0; i--) {
    const z = aktiva[i], n = z.nyp;
    if (x >= z.x - n && x < z.x + z.w + n && y >= z.y - n && y < z.y + z.h + n) return z;
  }
  return null;
}
let sistTryckt = null;
export const senastTryckt = () => sistTryckt;
export function pekskarm({ tryck, ljud, sparning }) {
  const punkt = (e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) * V.W) / r.width, y: ((e.clientY - r.top) * V.H) / r.height }; };
  const meddela = (vad, p) => { if (sparning) sparning(vad, p); };
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const p = punkt(e);
    if (!pek.ner) fingrar.clear();
    fingrar.set(e.pointerId, p);
    // ett finger till medan ett redan är nere: två fingrar flyttar kartan, och inget tryck räknas
    if (pek.ner && fingrar.size >= 2) {
      pek.tva = true; pek.rullar = true; mittFore = mittpunkt(); nypBas(); [pek.mx, pek.my] = mittFore;
      try { cv.setPointerCapture(e.pointerId); } catch { /* äldre webbvy */ }
      return;
    }
    pek.tva = false; pek.panX = 0; pek.panY = 0; pek.nyp = 1;
    pek.ner = true; pek.id = e.pointerId; pek.x = pek.x0 = p.x; pek.y = pek.y0 = p.y; pek.t0 = performance.now();
    pek.drag = false; pek.rullar = false; pek.zon = traff(p.x, p.y);
    try { cv.setPointerCapture(e.pointerId); } catch { /* äldre webbvy */ }
    meddela('ner', p);
  }, { passive: false });
  cv.addEventListener('pointermove', (e) => {
    if (fingrar.has(e.pointerId)) fingrar.set(e.pointerId, punkt(e));
    if (pek.tva) {
      const m = mittpunkt();
      if (mittFore && mittFore[2] === m[2]) { pek.panX += m[0] - mittFore[0]; pek.panY += m[1] - mittFore[1]; }
      mittFore = m; pek.mx = m[0]; pek.my = m[1];
      if (m[2] >= 2 && nypD0 > 4) pek.nyp = avstand() / nypD0;
      return;
    }
    if (!pek.ner || e.pointerId !== pek.id) return;
    const p = punkt(e);
    pek.x = p.x; pek.y = p.y;
    if (!pek.drag && Math.hypot(p.x - pek.x0, p.y - pek.y0) > 6) pek.drag = true;
    meddela('drag', p);
  });
  cv.addEventListener('pointerup', (e) => {
    fingrar.delete(e.pointerId);
    if (pek.tva) {
      // två fingrar: släpps först när alla fingrar är uppe, och blir aldrig ett tryck
      mittFore = fingrar.size ? mittpunkt() : null; if (fingrar.size >= 2) nypBas(); else pek.nyp = 1;
      if (!fingrar.size) { pek.ner = false; pek.zon = null; pek.drag = false; pek.tva = false; meddela('upp', punkt(e)); }
      return;
    }
    if (!pek.ner || e.pointerId !== pek.id) return;
    const p = punkt(e), start = pek.zon;
    pek.ner = false; pek.zon = null; pek.drag = false;
    meddela('upp', p);
    const z = traff(p.x, p.y);
    if (!z || !start || z.id !== start.id || pek.blockerad || pek.rullar) return;
    sistTryckt = z.id;
    if (z.ljud && ljud) ljud(z.ljud);
    if (z.gor) z.gor();
    if (tryck) tryck(z.id);
  });
  cv.addEventListener('pointercancel', (e) => { fingrar.delete(e.pointerId); if (fingrar.size) { mittFore = mittpunkt(); return; } pek.ner = false; pek.zon = null; pek.tva = false; mittFore = null; meddela('upp', punkt(e)); });
}

// ---------- knapp = ritad knapp + tryckyta; den skakar och ikonen blinkar röd när mynten inte räcker ----------
let skak = { id: null, t: 0 };
export function skaka(id) { if (id) skak = { id, t: performance.now() }; }
const rodTonade = new WeakMap();
function rodTonad(c) {
  if (rodTonade.has(c)) return rodTonade.get(c);
  const r = document.createElement('canvas');
  r.width = c.width; r.height = c.height;
  r.kant = c.kant;
  const k = r.getContext('2d');
  k.drawImage(c, 0, 0); k.globalCompositeOperation = 'source-atop'; k.globalAlpha = 0.7; k.fillStyle = PAL.rod2; k.fillRect(0, 0, r.width, r.height);
  rodTonade.set(c, r);
  return r;
}
const SKAKSTEG = [0, -2, 2, -2, 2, -1, 1, 0];
export function knapp(id, x, y, w, h, s, gor, o = {}) {
  const val = { ...o, nere: !!(pek.ner && pek.zon && pek.zon.id === id) };
  const a = skak.id === id ? (performance.now() - skak.t) / 400 : 1;
  let dx = 0;
  if (a < 1) { dx = SKAKSTEG[Math.floor(a * 8)] || 0; if (o.ikon && Math.floor(a * 6) % 2 === 0) val.ikon = rodTonad(o.ikon); }
  knappRita(x + dx, y, w, h, s, val);
  if (!o.av || o.tryckAv) zon(id, x, y, w, h, gor, o);
}
