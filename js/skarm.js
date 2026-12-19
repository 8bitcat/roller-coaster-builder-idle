// Roller Coaster Builder – ytan vi ritar på, färgerna, skyltarna, tangenterna och fingret.
// En bildpunkt är alltid V.S × V.S skärmpixlar (Drömgården-stilen). Spelet står upp och är 200–250 bildpunkter brett.
// Formspråket kommer från en biltvätt vid vägen:
//  - rutorna är prisskyltar: vit plåt med en blå list överst och avrundade hörn
//  - rubrikerna är gula registreringsskyltar med två skruvar
//  - knapparna är tjocka tangenter som en kortläsare vid tvätthallen, med en mörk fot som trycks ner
import { text, textW, wrap, LINE } from './font.js';

// ---------- färgerna: varje material är en ramp från ljust till mörkt (ljuset kommer uppifrån vänster) ----------
const RAMPER = {
  plo: ['#b08a72', '#7a4f3a', '#5a3a2c', '#40281f', '#2a1c1e'],        // asfalt och garagebrunt
  gr: ['#fff8ec', '#f6e6cf', '#e8d2b0', '#d2b48a', '#a68660'],         // grädde och papp
  gul: ['#fff0a0', '#f6d050', '#f2b33d', '#c8862a', '#8a5a20'],
  ora: ['#ffbc8c', '#f08a50', '#d9643a', '#a8442c', '#702a22'],
  filt: ['#9ad67e', '#62ac5e', '#448a4c', '#2e6a3c', '#1f4a2e'],       // gräs och gröna knappar
  tra: ['#e8b878', '#c98e52', '#a46a3a', '#7c4a2a', '#56321e'],
  sten: ['#d8d0c0', '#b0a898', '#8a8278', '#645e58', '#443e3c'],
  bla: ['#c4ecf8', '#7ccbe6', '#4fb3d9', '#2f80b0', '#1e4c78'],         // emalj och vatten
  rod: ['#ff9a84', '#e8604c', '#c23e3a', '#8c2636'],
  pap: ['#fff4dc', '#f2e0b8', '#e0c890', '#c8a468', '#9c7a48'],     // pergament (Drömgårdens rutor)
};
export const PAL = { kontur: '#2a1c1e', ink: '#3a2622', ink2: '#6e5248', ink3: '#9a8478', vit: '#fff8ec', vit1: '#f0e4cc', vit2: '#d8c8ac', skugga: 'rgba(30,26,20,0.30)' };
for (const [namn, ramp] of Object.entries(RAMPER)) ramp.forEach((f, i) => { PAL[namn + i] = f; });

export const cv = document.getElementById('spel');
export const g = cv.getContext('2d');
export const V = { W: 216, H: 440, S: 4, top: 0, bot: 0, kw: 216, kx: 0 };

// ---------- skalan och telefonens kanter (notch och hemlinje) ----------
const kantMatare = (() => {
  let el = null;
  return () => {
    if (!el) {
      el = document.createElement('div');
      Object.assign(el.style, { position: 'fixed', left: '0', top: '0', width: '0', height: '0', visibility: 'hidden', paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' });
      document.body.appendChild(el);
    }
    const st = getComputedStyle(el);
    return [parseFloat(st.paddingTop) || 0, parseFloat(st.paddingBottom) || 0];
  };
})();
function valjSkala(bredd, hojd) {
  // så stor bildpunkt som möjligt med minst 206 i bredd och 400 i höjd; iPad får fler bildpunkter, inte större
  let s = Math.max(1, Math.floor(bredd / 206));
  for (; s > 1 && hojd / s < 400; s--);
  for (; bredd / s > 340 && hojd / (s + 1) >= 400; s++);
  return s;
}
export function anpassa() {
  const dpr = window.devicePixelRatio || 1;
  const fysW = Math.round(innerWidth * dpr), fysH = Math.round(innerHeight * dpr), s = valjSkala(fysW, fysH);
  Object.assign(V, { S: s, W: Math.ceil(fysW / s), H: Math.ceil(fysH / s) });
  cv.width = V.W; cv.height = V.H;
  Object.assign(cv.style, { width: `${V.W * s / dpr}px`, height: `${V.H * s / dpr}px` });
  g.imageSmoothingEnabled = false;
  let [uppe, nere] = kantMatare();
  if (window.Capacitor?.isNativePlatform?.() && !uppe && innerHeight / innerWidth > 2) [uppe, nere] = [50, 30];
  if (/[?&]notch/.test(location.search)) [uppe, nere] = [59, 34];
  V.top = Math.ceil(uppe * dpr / s); V.bot = Math.ceil(nere * dpr / s);
  V.kw = Math.min(V.W, 250); V.kx = (V.W - V.kw) >> 1;
}

// ---------- grundverktyg ----------
export function rect(x, y, w, h, f) {
  if (w > 0 && h > 0) { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
}
export function px(x, y, f) { rect(x, y, 1, 1, f); }
export function bild(c, x, y, spegel = false) {
  if (!c) return;
  const bx = Math.round(x), by = Math.round(y);
  if (spegel) { g.save(); g.translate(bx + c.width, by); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); } else g.drawImage(c, bx, by);
}
// rundad rektangel med hörn som är r bildpunkter avfasade (bara heltal, inga halvtoner)
function rund(x, y, w, h, r, f) {
  for (let i = 0; i < r; i++) rect(x + r - i, y + i, w - 2 * (r - i), 1, f), rect(x + r - i, y + h - 1 - i, w - 2 * (r - i), 1, f);
  rect(x, y + r, w, h - 2 * r, f);
}
const markSkuggor = {};
export function skugga(cx, cy, rx, ry = Math.max(1, Math.round(rx * 0.4))) {
  const nyckel = `${rx}/${ry}`;
  const c = markSkuggor[nyckel] || (markSkuggor[nyckel] = (() => { const P = window.ARK.Pix(rx * 2 + 1, ry * 2 + 1); P.ellips(rx, ry, rx, ry, 0x1e1a14); return P.canvas(); })());
  g.globalAlpha = 0.3; g.drawImage(c, Math.round(cx - rx), Math.round(cy - ry)); g.globalAlpha = 1;
}

// ---------- rutornas plåt: Drömgårdens pergament (brun kant, ljust papper, tunn inre ram med hörnprydnader) ----------
// 'papp' pergament · 'plo' träskylt · 'mork' halvgenomskinlig remsa för korta meddelanden
const KANT = '#6b4226';
export function panel(x, y, w, h, typ = 'papp') {
  [x, y, w, h] = [x, y, w, h].map(Math.round);
  if (typ === 'mork') {
    g.globalAlpha = 0.9; rund(x, y, w, h, 2, PAL.tra4); g.globalAlpha = 1;
    rect(x + 2, y, w - 4, 1, PAL.tra2);
    return;
  }
  const P = typ === 'plo' ? [PAL.tra0, PAL.tra1, PAL.tra2, PAL.tra3, PAL.tra4] : [PAL.pap0, PAL.pap1, PAL.pap2, PAL.pap3, PAL.pap4];
  rund(x, y + 2, w, h, 3, PAL.skugga);                        // markskugga under skylten
  rund(x, y, w, h, 2, typ === 'plo' ? PAL.kontur : KANT);
  rund(x + 1, y + 1, w - 2, h - 2, 1, P[1]);
  rect(x + 2, y + 1, w - 4, 1, P[0]);                          // ljus överkant
  rect(x + 1, y + 2, 1, h - 4, P[0]); rect(x + w - 2, y + 2, 1, h - 4, P[2]);
  rect(x + 2, y + h - 3, w - 4, 1, P[2]); rect(x + 2, y + h - 2, w - 4, 1, P[3]);
  if (typ === 'plo') { for (let yy = y + 7; yy < y + h - 4; yy += 7) rect(x + 2, yy, w - 4, 1, P[2]); return; }
  if (h < 30 || w < 30) return;
  const c = P[3], i = 4;
  rect(x + i + 3, y + i, w - 2 * i - 6, 1, c); rect(x + i + 3, y + h - 2 - i, w - 2 * i - 6, 1, c);
  rect(x + i, y + i + 3, 1, h - 2 * i - 7, c); rect(x + w - 1 - i, y + i + 3, 1, h - 2 * i - 7, c);
  for (const [cx, cy, sx, sy] of [[x + i, y + i, 1, 1], [x + w - 1 - i, y + i, -1, 1], [x + i, y + h - 2 - i, 1, -1], [x + w - 1 - i, y + h - 2 - i, -1, -1]]) {
    px(cx, cy, P[4]); px(cx + sx, cy, P[4]); px(cx, cy + sy, P[4]); px(cx + sx, cy + sy, P[4]);
    px(cx + 3 * sx, cy + 2 * sy, c); px(cx + 2 * sx, cy + 3 * sy, c);
  }
}
// rubriken: en träskylt med grädde text (Drömgårdens «Vattenkanna»-skylt). Annan färg f ger en målad skylt.
export function band(cx, y, s, f) {
  const w = textW(s) + 20, x = Math.round(cx - w / 2), h = 15;
  const tra = !f || f === PAL.gul1;
  rund(x, y + 2, w, h, 2, PAL.skugga);
  rund(x, y, w, h, 2, PAL.kontur);
  rund(x + 1, y + 1, w - 2, h - 2, 1, tra ? PAL.tra3 : f);
  rect(x + 2, y + 1, w - 4, 1, tra ? PAL.tra2 : 'rgba(255,248,236,0.4)');
  rect(x + 2, y + h - 3, w - 4, 1, tra ? PAL.tra4 : 'rgba(30,26,20,0.26)');
  for (const sx of [x + 3, x + w - 5]) { px(sx, y + 7, PAL.tra4); px(sx, y + 6, PAL.tra1); }
  text(g, s, cx, y + 4, { align: 'c', color: PAL.vit, shadow: PAL.tra4 });
}

// ---------- tangenterna ----------
// varje färg: [ljus kant, yta, fot, textfärg]
const TANGENT = {
  gul: ['gul0', 'gul1', 'gul3', 'ink'], ora: ['ora0', 'ora2', 'ora4', 'vit'], gron: ['filt0', 'filt2', 'filt4', 'vit'],
  plo: ['plo0', 'plo1', 'plo3', 'vit'], bla: ['bla1', 'bla3', 'bla4', 'vit'], gra: ['sten1', 'sten2', 'sten4', 'vit2'],
  papp: ['vit', 'gr1', 'gr4', 'ink'], rod: ['rod0', 'rod2', 'rod3', 'vit'],
};
const tangentFarg = (namn) => (TANGENT[namn] || TANGENT.gul).map((k) => PAL[k]);
export function platta(x, y, w, h, farg = 'gul', nere = false) {
  const [kant, yta, fot] = tangentFarg(farg);
  const fotH = nere ? 1 : 3, ty = Math.round(y) + (nere ? 2 : 0), tx = Math.round(x), th = h - 3;
  rund(tx, ty, w, th + fotH, 2, PAL.kontur);
  rund(tx + 1, ty + 1, w - 2, th + fotH - 2, 1, fot);
  rund(tx + 1, ty + 1, w - 2, th - 2, 1, yta);
  rect(tx + 2, ty + 1, w - 4, 1, kant);
  if (w > 14) rect(tx + w - 5, ty + 2, 2, 1, kant);
  return ty;
}
export function knappRita(x, y, w, h, s, o = {}) {
  const farg = o.av ? 'gra' : o.farg || 'gul', tf = tangentFarg(farg)[3];
  const ty = platta(x, y, w, h, farg, !!o.nere), mitt = ty + Math.round((h - 3 - 7) / 2) - 1;
  const skugg = o.av ? null : 'rgba(30,26,20,0.26)';
  if (!o.ikon) { if (s) text(g, s, x + w / 2, mitt, { align: 'c', color: o.av ? PAL.sten3 : tf, shadow: skugg }); return; }
  const tw = s ? textW(s) + 3 : 0, ix = Math.round(x + (w - o.ikon.width - tw) / 2);
  g.drawImage(o.ikon, ix, Math.round(ty + (h - 3 - o.ikon.height) / 2));
  if (s) text(g, s, ix + o.ikon.width + 3, mitt, { color: tf, shadow: skugg });
}
// mätare: en tank som fylls, med en glansrand
export function stapel(x, y, w, h, del, f = PAL.gul2, bak = PAL.plo4) {
  rect(x, y, w, h, PAL.kontur);
  rect(x + 1, y + 1, w - 2, h - 2, bak);
  const fyll = Math.round((w - 2) * Math.min(1, Math.max(0, del)));
  if (fyll > 0) { rect(x + 1, y + 1, fyll, h - 2, f); rect(x + 1, y + 1, fyll, 1, 'rgba(255,248,236,0.35)'); }
}
// en liten varningslampa: något väntar
export function prick(x, y) {
  rund(x - 2, y - 2, 6, 6, 1, PAL.kontur);
  rect(x - 1, y - 1, 4, 4, PAL.rod1); px(x - 1, y - 1, PAL.rod0); px(x, y - 1, PAL.rod0);
}
export function stycke(s, x, y, maxW, o = {}) {
  const rader = wrap(s, maxW), lh = o.lh || LINE, cx = o.align === 'c' ? x + maxW / 2 : x;
  for (let i = 0; i < rader.length; i++) text(g, rader[i], cx, y + i * lh, o);
  return rader.length * lh;
}
export { text, textW, wrap, LINE };
export function skriv(s, x, y, o) { return text(g, s, x, y, o); }

// ---------- fingret ----------
// Ritkoden lämnar varje bildruta en lista med tryckytor. Ett tryck går till den yta som ritades sist under fingret,
// och bara om fingret släpps på samma yta som det sattes ner på.
const ytor = { aktiva: [], ritas: [] };
export const pek = { ner: false, x: 0, y: 0, x0: 0, y0: 0, t0: 0, zon: null, drag: false, blockerad: false, rullar: false };
export function zon(id, x, y, w, h, gor, o = {}) { ytor.ritas.push({ id, x, y, w, h, gor, nyp: o.nyp ?? 4, ljud: o.ljud === undefined ? 'tap' : o.ljud }); }
export function zonerKlara() { ytor.aktiva = ytor.ritas; ytor.ritas = []; }
export function zonAntal() { return ytor.ritas.length; }
// rullande listor: ytor från `fran` och framåt klipps mot fönstret [y0, y1)
export function klippZoner(fran, y0, y1) {
  const fore = ytor.ritas.slice(0, fran), klippta = [];
  for (const z of ytor.ritas.slice(fran)) {
    const top = Math.max(z.y, y0), bot = Math.min(z.y + z.h, y1);
    if (bot - top > 3) klippta.push(Object.assign({}, z, { y: top, h: bot - top, nyp: Math.min(z.nyp, 2) }));
  }
  ytor.ritas = fore.concat(klippta);
}
export function nyaZonerMed(pre) { return ytor.ritas.filter((z) => z.gor && z.id.startsWith(pre)); }
// en yta som ritats i den här bildrutan, med eller utan handling (guiden letar efter arkets ram)
export function ritadZon(id) { return ytor.ritas.find((z) => z.id === id) || null; }
// guiden spärrar allt utom de utpekade ytorna
export function baraZon(lista, ovrigt) {
  ytor.ritas.push({ id: 'guide_block', x: -99, y: -99, w: 9999, h: 9999, gor: ovrigt, nyp: 0, ljud: null });
  if (lista) ytor.ritas.push(...lista);
}
export function harZon(id) { return ytor.aktiva.some((z) => z.id === id); }
export function zonAv(id) {
  const exakt = ytor.aktiva.find((z) => z.id === id);
  if (exakt || !id.endsWith('*')) return exakt || null;
  const pre = id.slice(0, -1);
  return ytor.aktiva.find((z) => z.id.startsWith(pre)) || null;
}
function ytaVid(x, y) {
  for (let i = ytor.aktiva.length - 1; i >= 0; i--) {
    const z = ytor.aktiva[i];
    if (x >= z.x - z.nyp && y >= z.y - z.nyp && x < z.x + z.w + z.nyp && y < z.y + z.h + z.nyp) return z;
  }
  return null;
}
let senaste = null;
export function senastTryckt() { return senaste; }
export function pekskarm({ tryck, ljud, sparning }) {
  const iSpel = (e) => { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) * V.W / b.width, y: (e.clientY - b.top) * V.H / b.height }; };
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const p = iSpel(e);
    Object.assign(pek, { ner: true, id: e.pointerId, x: p.x, y: p.y, x0: p.x, y0: p.y, t0: performance.now(), drag: false, rullar: false, zon: ytaVid(p.x, p.y) });
    try { cv.setPointerCapture(e.pointerId); } catch { /* äldre webbvy */ }
    if (sparning) sparning('ner', p);
  }, { passive: false });
  cv.addEventListener('pointermove', (e) => {
    if (!pek.ner || pek.id !== e.pointerId) return;
    const p = iSpel(e);
    pek.x = p.x; pek.y = p.y;
    if (!pek.drag && Math.hypot(p.x - pek.x0, p.y - pek.y0) > 6) pek.drag = true;
    if (sparning) sparning('drag', p);
  });
  cv.addEventListener('pointerup', (e) => {
    if (!pek.ner || pek.id !== e.pointerId) return;
    const p = iSpel(e), start = pek.zon;
    pek.ner = false; pek.zon = null; pek.drag = false;
    if (sparning) sparning('upp', p);
    const z = ytaVid(p.x, p.y);
    if (!z || !start || z.id !== start.id || pek.blockerad || pek.rullar) return;
    senaste = z.id;
    if (z.ljud && ljud) ljud(z.ljud);
    if (z.gor) z.gor();
    if (tryck) tryck(z.id);
  });
  cv.addEventListener('pointercancel', (e) => { pek.ner = false; pek.zon = null; if (sparning) sparning('upp', iSpel(e)); });
}

// ---------- en tangent som ritas och blir en tryckyta; den skakar och blinkar rött när mynten inte räcker ----------
let skakning = { id: null, t: 0 };
export function skaka(id) { if (id) skakning = { id, t: performance.now() }; }
const rodaIkoner = new WeakMap();
function rodIkon(c) {
  let r = rodaIkoner.get(c);
  if (!r) {
    r = document.createElement('canvas'); r.width = c.width; r.height = c.height;
    const k = r.getContext('2d');
    k.drawImage(c, 0, 0); k.globalCompositeOperation = 'source-atop'; k.globalAlpha = 0.7; k.fillStyle = PAL.rod2; k.fillRect(0, 0, c.width, c.height);
    rodaIkoner.set(c, r);
  }
  return r;
}
const SKAK = [0, -2, 2, -2, 2, -1, 1, 0];
export function knapp(id, x, y, w, h, s, gor, o = {}) {
  const nere = pek.ner && pek.zon && pek.zon.id === id;
  const a = skakning.id === id ? (performance.now() - skakning.t) / 400 : 1;
  const opt = Object.assign({}, o, { nere });
  let dx = 0;
  if (a < 1) { dx = SKAK[Math.floor(a * 8)] || 0; if (o.ikon && Math.floor(a * 6) % 2 === 0) opt.ikon = rodIkon(o.ikon); }
  knappRita(x + dx, y, w, h, s, opt);
  if (o.av && !o.tryckAv) return;
  zon(id, x, y, w, h, gor, o);
}
