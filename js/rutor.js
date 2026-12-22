// Roller Coaster Builder: Idle – rutorna: varje meny är ett pergamentark som glider upp nerifrån, med en träskylt som
// rubrik och en röd knapp i hörnet. Ett ark i taget; nästa i kön visas när det förra har glidit ner. main.js ger
// handlingarna (H), så att modulerna inte importerar varandra i cirkel.
import { g, V, PAL, rect, px, panel, band, knapp, zon, skriv, stycke, textW, wrap, LINE, stapel, fasad, malaPa, pek, zonAntal, klippZoner, bild } from './skarm.js';
import * as GR from './grafik.js';
import { S, ager, park, tomt, klar, pris, turSek, kap, byggKost, byggTid, uppgrKost, stjLas, finns, stjarnor, kravLage, nastaKrav, folk, folkKost,
  skyndaKost, zonOppen, zonKrav, gavaKlar, gavaMynt, gavaGem, uppdragGem, uppdragAllaGem, svitNu, uppdragIdag, temaNu, temaGem, parkTakt, zonKost, zf, fyrKvar, fyrOm, boostKvar, gladF } from './lager.js';
import { ATT, ZONER, KOP, GAVOR, PERSONAL, PERSONAL_ORDNING, listaFor, stjarnKrav, ZON_STJ, TEMA, NIVA_MAX, KOPORDNING, FYR_GEM, TEMA_GEM } from './data.js';
import { miniatyr } from './attgrafik.js';
import { pip, personal, maskot, besokare } from './figurer.js';
import { mark } from './markgrafik.js';
import { K, P } from './park.js';
import { T, tal, SPRAKLISTA, SPRAK, sprakNamn, bytSprak } from './sprak.js';

// ---------- arkens kö ----------
export const R = { namn: null, data: null, ko: [], t0: 0, ner: null };
let H = {};
export function handlingar(h) { H = h; }
const ljud = (n) => H.ljud && H.ljud(n);
export function visa(namn, data = {}) {
  if (R.namn) { R.ko.push({ namn, data }); return; }
  Object.assign(R, { namn, data, t0: performance.now() });
  ljud('open');
  if (H.visad) H.visad(namn, data);
}
function ovanpa(namn, data = {}) {
  if (R.namn) R.ko.unshift({ namn: R.namn, data: R.data });
  R.namn = null;
  visa(namn, data);
}
export { ovanpa };
export function stang() {
  const gammal = { namn: R.namn, data: R.data };
  R.ner = gammal.namn ? { ...gammal, t0: performance.now() } : null;
  R.namn = null; R.data = null;
  if (H.stangd) H.stangd(gammal.namn, gammal.data);
  const nasta = R.ko.shift();
  if (nasta) visa(nasta.namn, nasta.data);
}
export function oppen() { return R.namn != null; }
export function timmar(ms) { const min = Math.max(0, Math.floor(ms / 60000)); return `${Math.floor(min / 60)} h ${min % 60} min`; }
export const tidText = (sek) => { sek = Math.max(0, Math.round(sek)); if (sek < 60) return `${sek} s`; if (sek < 3600) return `${Math.floor(sek / 60)} min${sek % 60 ? ' ' + (sek % 60) + ' s' : ''}`; return `${Math.floor(sek / 3600)} h ${Math.floor(sek / 60) % 60} min`; };

// ---------- arkets ram ----------
const GLID = 170;
const mjuk = (a) => 1 - Math.pow(1 - Math.min(1, Math.max(0, a)), 3);
let glid = 0, morker = 0.55;
const ink = PAL.ink, ink2 = PAL.ink2;
function ark(w, h, titel, o = {}) {
  g.globalAlpha = morker; rect(0, 0, V.W, V.H, PAL.plo4); g.globalAlpha = 1;
  zon('dimma', 0, 0, V.W, V.H, null, { ljud: null });
  const bw = Math.min(w + 12, V.W - 6, 300), bh = Math.min(h, V.H - V.top - V.bot - 26);
  const x = Math.round((V.W - bw) / 2), y = V.H - V.bot - bh - 4 + glid;
  zon('ram', x, y, bw, bh, null, { ljud: null, nyp: 0 });
  panel(x, y, bw, bh, o.typ || 'papp');
  if (titel) band(V.W / 2, y - 7, titel, o.skylt);
  if (o.stang !== false) {
    knapp('stang', x + bw - 21, y - 5, 19, 17, '', stang, { farg: 'rod', ljud: 'close', nyp: 8 });
    const cx = x + bw - 12, cy = y + 1 + (pek.ner && pek.zon?.id === 'stang' ? 2 : 0);
    for (let i = -2; i <= 2; i++) { px(cx + i, cy + i, PAL.vit); px(cx + i, cy - i, PAL.vit); }
  }
  return { x, y, w: bw, h: bh, ix: x + 10, iy: y + 16, iw: bw - 20 };
}
function rulla(x, y, w, h, total) {
  const d = R.data || {}, max = Math.max(0, total - h);
  d.sy = Math.min(max, Math.max(0, d.sy || 0));
  const inne = pek.x0 >= x && pek.x0 < x + w && pek.y0 >= y && pek.y0 < y + h;
  if (max && pek.ner && pek.drag && inne) {
    if (d.sy0 == null) d.sy0 = d.sy;
    d.sy = Math.min(max, Math.max(0, d.sy0 + pek.y0 - pek.y));
    pek.rullar = true;
  } else if (!pek.ner) d.sy0 = null;
  g.save(); g.beginPath(); g.rect(x - 4, y, w + 8, h); g.clip();
  return { dy: -Math.round(d.sy), fran: zonAntal(), x, y, w, h, max, d };
}
function rullaKlar(rr) {
  g.restore();
  klippZoner(rr.fran, rr.y, rr.y + rr.h);
  if (!rr.max) return;
  const lang = Math.max(12, Math.round(rr.h * rr.h / (rr.h + rr.max))), top = rr.y + Math.round((rr.h - lang) * rr.d.sy / rr.max);
  rect(rr.x + rr.w + 3, rr.y, 2, rr.h, PAL.gr2);
  rect(rr.x + rr.w + 3, top, 2, lang, PAL.tra3);
}
function bricka(x, y, w, h, markerad = false, list = PAL.tra2) {
  // ett kort med rundade hörn, en mörk kant nertill och en färgad list till vänster
  fasad(x, y, w, h - 1, 2, PAL.pap4);
  fasad(x + 1, y + 1, w - 2, h - 4, 1, markerad ? PAL.gul0 : PAL.vit);
  rect(x + 2, y + h - 3, w - 4, 1, PAL.pap3);
  rect(x + 1, y + 2, 2, h - 6, markerad ? PAL.gul2 : list);
}
// en liten inramad bild av parken: havet, räcket och zonens mark, med det f ritar ovanpå. Sparas per nyckel.
const VYER = new Map();
function vy(nyckel, x, y, w, h, z, f, hav = 16) {
  const k = `${nyckel}|${w}|${h}|${z}`;
  let c = VYER.get(k);
  if (!c) {
    if (VYER.size > 60) VYER.clear();
    c = document.createElement('canvas'); c.width = w; c.height = h;
    malaPa(c, () => { g.drawImage(mark(z), 8, K.HAV - hav, w, h, 0, 0, w, h); if (f) f(); });
    VYER.set(k, c);
  }
  rect(x - 1, y - 1, w + 2, h + 2, PAL.kontur); bild(c, x, y);
  return c;
}
const attVy = (att, x, y, w, h, z = S.zon) => vy('att' + att, x, y, w, h, z, () => { const m = miniatyr(att); bild(m, Math.round((w - m.width) / 2), Math.min(0, h - m.height) + (h > m.height ? h - m.height : 0)); });
const SARSK = ['karusell', 'stock', 'spokhus', 'raket', 'kristall'];
// ikonen på en liten bricka
function ikonPlatta(ik, x, y, f = PAL.pap1) { fasad(x, y, 18, 18, 2, PAL.pap4); fasad(x + 1, y + 1, 16, 16, 1, f); bild(GR.ikon(ik), x + 3, y + 3); }
// konfetti i arken för belöningar och stjärnor
function konfetti(r, t) {
  const F = [PAL.rod1, PAL.gul1, PAL.bla1, PAL.filt1, PAL.ora1];
  for (let i = 0; i < 18; i++) {
    const a = (t * 0.4 + i * 0.137) % 1, bx = Math.round(r.x + 8 + ((i * 53) % (r.w - 16)) + Math.sin(t * 2 + i) * 4), by = Math.round(r.y - 4 - a * 64);
    g.globalAlpha = 1 - a; rect(bx, by, 2, 2, F[i % 5]); g.globalAlpha = 1;
  }
}
// en rad som inte får plats kortas med en punkt på slutet
const kort = (s, w) => { if (textW(s) <= w) return s; while (s.length > 3 && textW(s + '.') > w) s = s.slice(0, -1); return s.trimEnd() + '.'; };
// 500 000 → «500 k» och 3 000 000 → «3 M», där knappen bredvid annars täcker talet
const kortTal = (n) => (n >= 1e6 ? tal(n / 1e6) + ' M' : n >= 1e4 ? tal(n / 1e3) + ' k' : tal(n));
// vad ädelstenarna motsvarar i pengar: Ädelstensfickans riktiga pris, t.ex. «80 = 9,00 kr»
function gemPris(y, vx) { const s = `${KOP.ficka.gem} = ${pris$('ficka')}`, x = vx ?? Math.round((V.W - textW(s) - 15) / 2); bild(GR.ikon('gem'), x, y - 2); skriv(s, x + 15, y, { color: ink2 }); }
const pris$ = (k) => (H.pris && H.pris(k)) || KOP[k].usd;
const KOPIKON = { startpaket: 'gava', ficka: 'gem', drake: 'drake', guldkassa: 'mynt', valv: 'gem', mogul: 'stjarna' };
const stor = (s, x, y, f) => skriv(s, x, y, { color: f, scale: 2 });
function storSumma(summa, y, ik = 'mynt') {
  const s = '+' + tal(summa), bredd = textW(s, 2) + 16, x = Math.round(V.W / 2 - bredd / 2);
  bild(GR.ikon(ik), x, y + 1); stor(s, x + 16, y, ik === 'gem' ? PAL.bla4 : PAL.gul4);
  return 20;
}
const okKnapp = (id, r, s, f, farg = 'gul') => knapp(id, r.ix + 26, r.y + r.h - 31, r.iw - 52, 22, s, f, { farg });
function chip(x, y, ik, s) {
  const c = GR.ikon(ik), w = 12 + textW(s) + 9;
  fasad(x, y, w, 16, 1, PAL.tra2); rect(x + 1, y + 1, w - 2, 14, PAL.pap0);
  bild(c, x + 3, y + 2);
  skriv(s, x + 18, y + 4, { color: ink });
  return w;
}
const CHIPS = { startpaket: () => [['gem', '150'], ['glad', T(['Gold wheel', 'Guldhjul'])], ['mynt', T(['×2 24 h', '×2 24 h'])]] };
// en krav-rad: ikon, text, mätare
export const KRAVIKON = { har: 'bygg', bygg: 'bygg', besok: 'biljett', glada: 'glad', niva: 'uppgr', nivor: 'uppgr' };
export function kravText(k) {
  switch (k.typ) {
    case 'har': return T(['Build {0}', 'Bygg {0}'], T(ATT[k.att].namn));
    case 'bygg': return T(['{0} attractions', '{0} attraktioner'], k.n);
    case 'besok': return T(['{0} rides and treats', '{0} turer och godsaker'], k.n);
    case 'glada': return T(['{0} happy visitors at once', '{0} glada besökare samtidigt'], k.n);
    case 'niva': return T(['An attraction at level {0}', 'En attraktion på nivå {0}'], k.n);
    case 'nivor': return T(['{0} levels in total', '{0} nivåer totalt'], k.n);
    default: return '';
  }
}
function kravRad(x, y, w, k, z) {
  const l = kravLage(k, z, P.glada), ok = l.har >= l.mal;
  bild(GR.ikon(ok ? 'bock' : KRAVIKON[k.typ]), x, y);
  const s = k.typ === 'har' ? (ok ? '✓' : '') : `${tal(Math.min(l.har, l.mal))}/${tal(l.mal)}`;
  skriv(kort(kravText(k), w - 21 - textW(s)), x + 16, y + 1, { color: ok ? PAL.filt3 : ink });
  if (s) skriv(s, x + w, y + 1, { align: 'r', color: ok ? PAL.filt3 : ink2 });
  if (k.typ !== 'har') stapel(x + 16, y + 10, w - 16, 4, l.har / l.mal, ok ? PAL.filt1 : PAL.gul2, PAL.pap3);
  return 17;
}
function stjarnRad(x, y, n, max = 5) { for (let i = 0; i < max; i++) { const c = GR.ikon(i < n ? 'stjarna' : 'las'); if (i < n) bild(c, x + i * 13, y); else { g.globalAlpha = 0.35; bild(GR.ikon('stjarna'), x + i * 13, y); g.globalAlpha = 1; } } }

// kvällshimlen i fyrverkeriets ruta: stjärnor, pirens siluett och raketer som slår ut
function himmel(x, y, w, h, tand) {
  const t = performance.now() / 1000, F = [PAL.gul1, PAL.rod1, PAL.bla1, '#f6a0c0', PAL.filt0];
  rect(x - 1, y - 1, w + 2, h + 2, PAL.kontur);
  ['#281e36', '#3c3050', '#54466a', '#7a5a78', '#a8706c'].forEach((f, i) => rect(x, y + Math.round(i * h / 5), w, Math.ceil(h / 5), f));
  for (let i = 0; i < 22; i++) px(x + (i * 47) % w, y + (i * 13) % (h - 22), i % 3 ? '#a890b8' : PAL.vit);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  if (tand) for (let i = 0; i < 4; i++) {
    const a = (t * 0.55 + i * 0.27) % 1, n = Math.floor(t * 0.55 + i * 0.27), cx = x + 24 + ((i * 53 + n * 37) % (w - 48)), cy = y + 13 + ((i * 7 + n * 5) % 12), f = F[(i + n) % 5];
    if (a < 0.3) { rect(cx, y + h - (h - (cy - y)) * (a / 0.3), 1, 4, PAL.gul0); continue; }
    const b = (a - 0.3) / 0.7, ra = 3 + 14 * (1 - (1 - b) * (1 - b));
    g.globalAlpha = Math.min(1, (1 - b) * 2.2);
    for (let k = 0; k < 14; k++) { const v = k / 14 * Math.PI * 2; for (let s = 0; s < 3; s++) px(cx + Math.cos(v) * (ra - s * 2), cy + Math.sin(v) * (ra - s * 2) + b * 4, s ? f : PAL.vit); }
    g.globalAlpha = 1;
  }
  // pirens siluett med lyktor
  rect(x, y + h - 8, w, 8, '#1e4c84'); rect(x, y + h - 8, w, 1, '#3e9ad0'); rect(x + 8, y + h - 12, w - 16, 4, '#2a1c1e'); for (let k = 14; k < w - 14; k += 12) rect(x + k, y + h - 8, 2, 8, '#2a1c1e');
  for (let k = 20; k < w - 20; k += 24) { rect(x + k, y + h - 20, 1, 8, '#2a1c1e'); rect(x + k - 1, y + h - 22, 3, 3, PAL.gul0); }
  for (let k = 0; k < 7; k++) rect(x + (w >> 1) - 1 - k * 2, y + h - 26 + k, 3 + k * 4, 1, '#2a1c1e'); rect(x + (w >> 1) - 10, y + h - 19, 21, 7, '#3c2830'); rect(x + (w >> 1) - 6, y + h - 17, 4, 5, PAL.gul1); rect(x + (w >> 1) + 3, y + h - 17, 4, 5, PAL.gul1);
  g.restore();
}

// ---------- ritningen ----------
export function ritaRuta(t) {
  const nu = performance.now();
  if (R.namn) {
    R.ner = null;
    const a = mjuk((nu - R.t0) / GLID);
    glid = Math.round((1 - a) * 0.6 * V.H); morker = 0.55 * a;
    try { RUTA[R.namn] && RUTA[R.namn](R.data || {}, t); } finally { glid = 0; morker = 0.55; }
    return;
  }
  const n = R.ner;
  if (!n) return;
  const a = (nu - n.t0) / GLID;
  if (a >= 1 || !RUTA[n.namn]) { R.ner = null; return; }
  const fran = zonAntal(), sparad = R.data;
  R.data = n.data;
  glid = Math.round(mjuk(a) * 0.6 * V.H); morker = 0.55 * (1 - mjuk(a));
  try { RUTA[n.namn](n.data || {}, t); } finally { glid = 0; morker = 0.55; R.data = sparad; klippZoner(fran, 0, 0); }
}

// ---------- arken ----------
const RUTA = {
  // en byggd attraktion: vad den ger och uppgraderingen
  tomt(d, t) {
    const i = d.i, x = tomt(i);
    if (!x) { stang(); return; }
    const att = x.att, def = ATT[att], niva = i === 'drake' ? 1 + (park().drakNiva || 0) : x.niva;
    const r = ark(232, d._h || 220, T(def.namn));
    let y = r.iy;
    if (i === 'drake') vy('drakhuvud', r.ix - 1, y - 1, 94, 68, S.zon, () => bild(miniatyr('drake'), -128, -14));
    else attVy(att, r.ix - 1, y - 1, 94, 68);
    // nivån och de viktigaste siffrorna bredvid bilden
    const sx = r.ix + 100;
    skriv(T(['Level {0}', 'Nivå {0}'], niva) + (niva >= NIVA_MAX ? ' · ' + T(['max', 'max']) : ''), sx, y, { color: ink });
    y += 12;
    const rader = [
      ['biljett', T(['Ticket {0}', 'Biljett {0}'], tal(pris(att, niva)))],
      def.typ === 'ak' ? ['glad', T(['{0} riders', '{0} åkare'], kap(att, niva))] : ['glad', T(['+{0} joy', '+{0} glädje'], Math.round(def.glad * gladF()))],
      ['klocka', tidText(turSek(att, niva))],
    ];
    for (const [ik, s] of rader) { bild(GR.ikon(ik), sx, y); skriv(s, sx + 15, y + 2, { color: ink2 }); y += 14; }
    y = r.iy + 73;
    y += stycke(T(def.text), r.ix, y, r.iw, { color: ink2 }) + 4;
    const a = P.att[i];
    if (a) { skriv(T(['In the queue: {0}', 'I kön: {0}'], a.ko.length), r.ix, y, { color: ink2 }); y += 12; }
    if (a && a.trasig) {
      knapp('t_laga', r.ix, y, r.iw, 22, T(['Fix it', 'Laga den']), () => { stang(); H.laga && H.laga(i); }, { farg: 'ora', ikon: GR.ikon('nyckel') });
      y += 26;
    }
    const c = uppgrKost(att, niva);
    if (c != null) {
      // vad nästa nivå ger
      const fore = pris(att, niva), efter = pris(att, niva + 1);
      let s = T(['Next level: ticket {0} → {1}', 'Nästa nivå: biljett {0} → {1}'], tal(fore), tal(efter));
      if (def.typ === 'ak' && kap(att, niva + 1) > kap(att, niva)) s += T([', one more seat', ', en plats till']);
      y += stycke(s, r.ix, y, r.iw, { color: PAL.filt3 }) + 2;
      const kan = S.mynt >= c;
      knapp('uppgr', r.ix, y, r.iw, 24, T(['Upgrade · {0}', 'Uppgradera · {0}'], tal(c)), () => { if (kan) H.uppgr && H.uppgr(i); else H.saknas && H.saknas(c); }, { farg: kan ? 'gron' : 'gra', ikon: GR.ikon('mynt'), tryckAv: true, av: !kan, ljud: null });
      if (!kan) { y += 26; skriv(T(['You need {0} more coins', 'Du saknar {0} mynt'], tal(c - S.mynt)), V.W / 2, y + 2, { align: 'c', color: PAL.ora3 }); y += 10; }
      y += 28;
    } else { skriv(T(['Fully upgraded!', 'Fullt uppgraderad!']), V.W / 2, y + 2, { align: 'c', color: PAL.filt3 }); y += 16; }
    d._h = y - r.y + 8;
  },

  // en tom tomt: allt som går att bygga i zonen
  bygg(d) {
    const i = d.i, tema = i === 'tema';
    const lista = tema ? [temaNu().att, ...TEMA.map((te) => te.att).filter(temaGem)] : listaFor(S.zon);
    const radH = 76;
    const r = ark(236, Math.min(V.H - V.top - V.bot - 40, lista.length * (radH + 4) + 40), tema ? T(['This week: {0}', 'Veckans tema: {0}'], T(temaNu().namn)) : T(['Build', 'Bygg']));
    const rr = rulla(r.ix - 2, r.iy, r.iw + 4, r.h - 24, lista.length * (radH + 4));
    let y = r.iy + rr.dy;
    for (const att of lista) {
      const def = ATT[att], c = byggKost(att), har = !tema && finns(att), las = !tema && stjLas(att), gem = tema && temaGem(att), kan = !har && !las && (gem ? S.gem >= TEMA_GEM : S.mynt >= c);
      const markera = d.markera === att;
      bricka(r.ix - 2, y, r.iw + 4, radH, markera, kan ? PAL.filt2 : PAL.tra2);
      attVy(att, r.ix + 3, y + 4, 92, 66);
      if (las) { g.globalAlpha = 0.55; rect(r.ix + 3, y + 4, 92, 66, PAL.pap2); g.globalAlpha = 1; ikonPlatta('las', r.ix + 40, y + 28); }
      const tx = r.ix + 100, tb = r.ix + r.iw - tx;
      let ty = y + 4;
      wrap(T(def.namn), tb).slice(0, 2).forEach((s) => { skriv(s, tx, ty, { color: ink }); ty += 10; });
      ty += 2;
      bild(GR.ikon('biljett'), tx, ty); const ps = tal(pris(att, 1)); skriv(ps, tx + 15, ty + 2, { color: ink2 });
      if (def.typ === 'ak') { const gx = tx + 15 + textW(ps) + 6; bild(GR.ikon('glad'), gx, ty); skriv(String(kap(att, 1)), gx + 15, ty + 2, { color: ink2 }); }
      // byggtiden som en lapp i bildens hörn
      if (byggTid(att)) { const s = tidText(byggTid(att)), lw = textW(s) + 19; fasad(r.ix + 3, y + 56, lw, 15, 1, PAL.kontur); rect(r.ix + 4, y + 57, lw - 2, 13, PAL.pap0); bild(GR.ikon('klocka'), r.ix + 5, y + 58); skriv(s, r.ix + 19, y + 60, { color: ink }); }
      const bw = 66, bx = r.ix + r.iw - bw;
      if (har) skriv(T(['Built', 'Byggd']), bx + bw / 2, y + 56, { align: 'c', color: PAL.filt3 });
      else if (las) skriv(def.stj === 1 ? T(['1 star', '1 stjärna']) : T(['{0} stars', '{0} stjärnor'], def.stj), bx + bw / 2, y + 56, { align: 'c', color: PAL.ora3 });
      else if (gem) { gemPris(y + 36, tx); knapp('bygg_' + att, bx, y + 48, bw, 22, String(TEMA_GEM), () => { if (kan) H.bygg && H.bygg(i, att); else { H.valutaSlut && H.valutaSlut(); stang(); H.kop && H.kop('ficka', 'tema'); } }, { farg: kan ? 'bla' : 'gra', ikon: GR.ikon('gem'), ljud: null }); }
      else knapp('bygg_' + att, bx, y + 48, bw, 22, tal(c), () => { if (kan) H.bygg && H.bygg(i, att); else H.saknas && H.saknas(c); }, { farg: kan ? 'gron' : 'gra', ikon: GR.ikon('mynt'), av: !kan, tryckAv: true, ljud: null });
      y += radH + 4;
    }
    rullaKlar(rr);
  },

  // ett bygge som pågår: tiden kvar och ädelstenar som gör det klart
  bygge(d) {
    const x = tomt(d.i);
    if (!x || klar(x)) { stang(); return; }
    const kvar = (x.klar - Date.now()) / 1000, c = skyndaKost(x), kan = S.gem >= c;
    const r = ark(214, 162, T(ATT[x.att].namn));
    let y = r.iy + 2;
    y += stycke(T(['The builders are at work. Ready in {0}.', 'Byggarna jobbar. Klart om {0}.'], tidText(kvar)), r.ix, y, r.iw, { color: ink, align: 'c' }) + 6;
    skriv(T(['You have {0} gems', 'Du har {0} ädelstenar'], tal(S.gem)), V.W / 2, y, { align: 'c', color: PAL.bla4 });
    gemPris(y + 13);
    knapp('skynda', r.ix, r.y + r.h - 58, r.iw, 24, T(['Finish now · {0}', 'Gör klart nu · {0}'], c), () => { if (kan) H.skynda && H.skynda(d.i); else { H.valutaSlut && H.valutaSlut(); stang(); H.kop && H.kop('ficka', 'bygge'); } }, { farg: kan ? 'bla' : 'gra', ikon: GR.ikon('gem'), ljud: null });
    if (!kan) knapp('bygge_ficka', r.ix, r.y + r.h - 30, r.iw, 20, T(['Gem Pouch · {0}', 'Ädelstensficka · {0}'], pris$('ficka')), () => { stang(); H.kop && H.kop('ficka', 'bygge'); }, { farg: 'gron', ljud: null });
    else knapp('bygge_ok', r.ix, r.y + r.h - 30, r.iw, 20, T(['Wait', 'Vänta']), stang, { farg: 'papp' });
  },

  // personalen i zonen
  personal() {
    const rh = (k) => Math.max(66, wrap(T(PERSONAL[k].text), Math.min(232, V.W - 18) - 48).length * LINE + 44);
    const r = ark(232, PERSONAL_ORDNING.reduce((s, k) => s + rh(k) + 4, 0) + 40, T(['Staff', 'Personal']));
    let y = r.iy;
    for (const k of PERSONAL_ORDNING) {
      const def = PERSONAL[k], n = folk(k), c = folkKost(k), max = def.kost.length, kan = c != null && S.mynt >= c;
      const h = rh(k), fig = k === 'maskot' ? maskot(0) : personal(k, 0, 0, Math.floor(performance.now() / 260) % 4 === 0 ? 1 : 0);
      bricka(r.ix - 2, y, r.iw + 4, h, false, PAL.tra2);
      vy('folk', r.ix + 4, y + 5, 34, h - 14, S.zon, null, 12);
      g.globalAlpha = 0.25; rect(r.ix + 15, y + h - 16, 14, 3, '#1e1a14'); g.globalAlpha = 1;
      bild(fig, r.ix + 21 - (fig.width >> 1), y + h - 14 - (k === 'maskot' ? 24 : 21));
      skriv(`${T(def.namn)} · ${n}/${max}`, r.ix + 44, y + 5, { color: ink });
      stycke(T(def.text), r.ix + 44, y + 17, r.iw - 48, { color: ink2 });
      if (c == null) skriv(T(['All hired', 'Alla anställda']), r.ix + r.iw - 4, y + h - 20, { align: 'r', color: PAL.filt3 });
      else knapp('anst_' + k, r.ix + r.iw - 94, y + h - 27, 94, 22, T(['Hire · {0}', 'Anställ · {0}'], tal(c)), () => { if (kan) H.anstall && H.anstall(k); else H.saknas && H.saknas(c); }, { farg: kan ? 'gron' : 'gra', av: !kan, tryckAv: true, ljud: null });
      y += h + 4;
    }
    skriv(T(['Litter on the paths: {0}', 'Skräp på stigarna: {0}'], P.skrap.length), r.ix, y + 2, { color: P.skrap.length > 5 ? PAL.ora3 : ink2 });
  },

  // pirkartan: zonerna längs kusten, de låsta i dimma
  pirkarta() {
    const r = ark(236, Math.min(V.H - V.top - V.bot - 40, 360), T(['Pier map', 'Pirkartan']));
    const radH = 64, total = ZONER.length * (radH + 4) + 78, vx = r.ix + 66;
    const rr = rulla(r.ix - 2, r.iy, r.iw + 4, r.h - 24, total);
    let y = r.iy + rr.dy;
    ZONER.forEach((z, i) => {
      const oppen = zonOppen(i), har = i === S.zon, nasta = !oppen && zonOppen(i - 1), k = zonKrav(i);
      bricka(r.ix - 2, y, r.iw + 4, radH, har, oppen ? PAL.filt2 : PAL.sten2);
      vy('zon', r.ix + 3, y + 4, 56, 54, i, () => { const m = miniatyr(SARSK[i]); bild(m, -18, -5); });
      if (!oppen) { g.globalAlpha = nasta ? 0.35 : 0.75; rect(r.ix + 3, y + 4, 56, 54, PAL.gr2); g.globalAlpha = 1; ikonPlatta('las', r.ix + 22, y + 22); }
      skriv(T(z.namn), vx, y + 5, { color: oppen || nasta ? ink : PAL.gr4 });
      if (oppen) {
        stjarnRad(vx, y + 17, stjarnor(i));
        skriv(T(['{0}/s', '{0}/s'], tal(parkTakt(i))), vx, y + 43, { color: ink2 });
        if (har) skriv(T(['You are here', 'Du är här']), r.ix + r.iw - 4, y + 43, { align: 'r', color: PAL.filt3 });
        else knapp('zon_' + i, r.ix + r.iw - 64, y + 36, 64, 22, T(['Go', 'Åk dit']), () => H.bytZon && H.bytZon(i), { farg: 'bla' });
      } else if (nasta) {
        const okS = k.stj, okM = k.mynt;
        stycke((okS ? '✓ ' : '') + T(['{0} stars in {1}', '{0} stjärnor i {1}'], ZON_STJ, T(ZONER[i - 1].namn)), vx, y + 16, r.ix + r.iw - vx, { lh: 10, color: okS ? PAL.filt3 : PAL.ora3 });
        bild(GR.ikon('mynt'), vx, y + 41); skriv(kortTal(zonKost(i)), vx + 15, y + 43, { color: okM ? PAL.filt3 : PAL.ora3 });
        const kan = okS && okM;
        knapp('oppna_' + i, r.ix + r.iw - 64, y + 36, 64, 22, T(['Open', 'Öppna']), () => { if (kan) H.oppnaZon && H.oppnaZon(i); else if (!okS) H.toast && H.toast(T(['Reach {0} stars in {1} first.', 'Nå {0} stjärnor i {1} först.'], ZON_STJ, T(ZONER[i - 1].namn))); else H.saknas && H.saknas(zonKost(i)); }, { farg: kan ? 'gron' : 'gra', av: !kan, tryckAv: true });
      } else {
        // dimman: zonen syns men går inte att nå än
        skriv(T(['In the fog…', 'I dimman …']), vx, y + 24, { color: PAL.gr4 });
      }
      y += radH + 4;
    });
    // samlingen: veckans temaattraktioner
    skriv(T(['Collection: weekly themes', 'Samlingen: veckans teman']), r.ix, y + 4, { color: ink });
    y += 16;
    TEMA.forEach((te, k) => {
      const har = !!S.samling[te.att], x0 = r.ix + k * ((r.iw) / 4);
      const cw = Math.floor(r.iw / 4) - 6, x1 = Math.round(x0) + 1;
      vy('sam' + te.att, x1, y + 1, cw, 52, 0, () => bild(miniatyr(te.att), Math.round((cw - 92) / 2), -12));
      if (!har) { g.globalAlpha = 0.7; rect(x1, y + 1, cw, 52, PAL.pap2); g.globalAlpha = 1; skriv('?', x1 + cw / 2, y + 20, { align: 'c', color: ink2, scale: 2 }); }
      else bild(GR.ikon('bock'), x1 + cw - 13, y + 40);
    });
    rullaKlar(rr);
  },

  // Pips uppdrag: nästa stjärna, dagens tre uppdrag och gåvan
  uppdrag(d, t) {
    const z = S.zon, krav = nastaKrav(z), upp = uppdragIdag();
    const kravH = krav ? krav.length * 17 + 30 : 26, uB = Math.min(236, V.W - 18) - 8;
    const uRad = (u) => wrap(T(u.text, tal(u.mal)), uB - (u.tagen || u.har < u.mal ? 50 : 86)).slice(0, 3), uH = (u) => 26 + uRad(u).length * 10;
    const r = ark(236, Math.min(V.H - V.top - V.bot - 40, kravH + upp.reduce((a, u) => a + uH(u) + 4, 0) + 120), T(['Pip\'s tasks', 'Pips uppdrag']));
    let y = r.iy;
    bild(pip(Math.floor(t * 2) % 2, true), r.ix - 2, y - 7);
    stjarnRad(r.ix + 24, y, stjarnor(z));
    skriv(T(ZONER[z].namn), r.ix + r.iw, y + 2, { align: 'r', color: ink2 });
    y += 16;
    if (krav) {
      skriv(T(['Next star needs:', 'Nästa stjärna kräver:']), r.ix, y, { color: ink });
      y += 12;
      for (const k of krav) y += kravRad(r.ix, y, r.iw, k, z);
    } else { skriv(T(['Five stars! The best park on the coast.', 'Fem stjärnor! Kustens finaste park.']), r.ix, y, { color: PAL.filt3 }); y += 14; }
    y += 6;
    rect(r.ix, y, r.iw, 1, PAL.pap3); y += 6;
    skriv(T(['Today\'s tasks', 'Dagens uppdrag']), r.ix, y, { color: ink }); y += 12;
    for (const u of upp) {
      const ur = uRad(u), uh = uH(u), e = uh - 36;
      bricka(r.ix - 2, y, r.iw + 4, uh, false, u.tagen ? PAL.sten2 : u.har >= u.mal ? PAL.filt2 : PAL.tra2);
      ur.forEach((s, i) => skriv(s, r.ix + 4, y + 4 + i * 10, { color: u.tagen ? PAL.gr4 : ink }));
      stapel(r.ix + 4, y + 16 + e, r.iw - 86, 5, u.har / u.mal, PAL.filt1, PAL.pap3);
      skriv(`${tal(u.har)}/${tal(u.mal)}`, r.ix + 4, y + 23 + e, { color: ink2 });
      if (u.tagen) skriv('✓', r.ix + r.iw - 30, y + 12, { align: 'c', color: PAL.filt3 });
      else if (u.har >= u.mal) knapp('upp_' + u.k, r.ix + r.iw - 76, y + 7 + (e >> 1), 74, 20, T(['Collect', 'Hämta']), () => H.taUppdrag && H.taUppdrag(u.k), { farg: 'gron', ikon: GR.ikon('gem'), ljud: null });
      else { bild(GR.ikon('gem'), r.ix + r.iw - 40, y + 10); skriv('+' + uppdragGem(), r.ix + r.iw - 24, y + 12, { color: PAL.bla4 }); }
      y += uh + 4;
    }
    y += stycke(T(['All three: +10 gems extra.', 'Alla tre: +10 ädelstenar extra.']).replace('10', uppdragAllaGem()), r.ix, y, r.iw, { color: ink2, align: 'c' });
    const kan = gavaKlar();
    knapp('upp_gava', r.ix, r.y + r.h - 32, r.iw, 22, kan ? T(['Daily gift is waiting!', 'Dagens gåva väntar!']) : T(['Daily gift: tomorrow', 'Dagens gåva: i morgon']), () => ovanpa('gava'), { farg: kan ? 'ora' : 'papp', ikon: GR.ikon('gava') });
  },

  butik(d) {
    const bredd = Math.min(236, V.W - 18), inre = bredd - 8, textB = inre - 98;
    const kopText = (k) => T(KOP[k].text);
    // får inte lapparna plats bredvid knappen hamnar knappen på raden under
    const chipB = (k) => CHIPS[k]().reduce((a, [, s]) => a + textW(s) + 23, 4);
    const radH = (k) => (CHIPS[k] ? (chipB(k) > inre - 70 ? 68 : 48) : Math.max(48, wrap(kopText(k), textB).length * LINE + 24));
    const ordning = KOPORDNING.filter((k) => KOP[k]).sort((a, b) => Number(ager(a)) - Number(ager(b)));
    const fot = T(['No subscriptions and no ads. Every zone and almost every attraction can be reached with coins and time; purchases only make it faster and prettier.', 'Inga prenumerationer och ingen reklam. Varje zon och nästan varje attraktion går att nå med mynt och tid; köpen gör det bara snabbare och vackrare.']);
    const innehall = ordning.reduce((s, k) => s + radH(k) + 4, 0) + 30 + wrap(fot, inre).length * LINE + 16;
    const r = ark(bredd, Math.min(V.H - V.top - V.bot - 36, innehall + 34), T(['Shop', 'Butik']));
    const rr = rulla(r.ix - 2, r.iy + 4, r.iw + 4, r.h - 28, innehall);
    let y = r.iy + 4 + rr.dy;
    skriv(T(['You have {0} gems', 'Du har {0} ädelstenar'], tal(S.gem)), r.ix, y, { color: PAL.bla4 }); y += 14;
    for (const k of ordning) {
      const p = KOP[k], ag = ager(k), h = radH(k);
      const lyft = !ag && (d.markera === k || p.basta);
      bricka(r.ix - 2, y, r.iw + 4, h, lyft);
      ikonPlatta(KOPIKON[k] || 'mynt', r.ix + 3, y + 3, lyft ? PAL.gul1 : PAL.pap1);
      skriv(T(p.namn), r.ix + 25, y + 5, { color: ink });
      let lapp = null;
      if (p.basta) lapp = T(['Best value', 'Bäst värde']);
      if (lapp && !ag) { const lw = textW(lapp) + 6, lx = r.ix + r.iw - lw; fasad(lx - 1, y + 3, lw + 1, 13, 1, PAL.rod3); rect(lx, y + 4, lw - 1, 11, PAL.rod2); skriv(lapp, lx + lw / 2, y + 5, { align: 'c', color: PAL.vit }); }
      if (CHIPS[k]) CHIPS[k]().reduce((cx, [ik, s]) => cx + chip(cx, y + 23, ik, s) + 2, r.ix + 4);
      else stycke(kopText(k), r.ix + 25, y + 17, textB, { color: ink2 });
      knapp('kop_' + k, r.ix + r.iw - 66, y + h - 26, 66, 22, ag ? T(['Owned', 'Köpt']) : pris$(k), () => H.kop && H.kop(k, 'butik'), { farg: ag ? 'gra' : 'gron', av: ag, ljud: null });
      y += h + 4;
    }
    knapp('aterstall', r.ix, y + 2, r.iw, 22, T(['Restore purchases', 'Återställ köp']), () => H.aterstall && H.aterstall(), { farg: 'papp' });
    stycke(fot, r.ix, y + 30, r.iw, { color: PAL.gr4, align: 'c' });
    rullaKlar(rr);
  },

  // dagens gåva: sju biljetter i rad
  gava(d, t) {
    const gt = T(['A new gift waits every day you open the park. One missed day a week is forgiven.', 'En ny gåva väntar varje dag du öppnar parken. En missad dag i veckan förlåts.']);
    const r = ark(226, 210 + wrap(gt, Math.min(226, V.W - 18) - 8).length * LINE, T(['Daily gift', 'Dagens gåva']));
    const idag = S.gava.i % 7, kan = gavaKlar(), rw = Math.floor((r.iw - 6) / 4), rh = 56;
    for (let i = 0; i < GAVOR.length; i++) {
      const gv = GAVOR[i], rad2 = i >= 4, gx = r.ix + (i % 4) * (rw + 2) + (rad2 ? rw >> 1 : 0), gy = r.iy + (rad2 ? rh + 4 : 0);
      const denna = i === idag, tagen = i < idag;
      fasad(gx, gy, rw, rh, 2, PAL.kontur);
      fasad(gx + 1, gy + 1, rw - 2, rh - 2, 1, denna && kan ? PAL.gul0 : tagen ? PAL.gr2 : PAL.vit);
      rect(gx + 2, gy + rh - 3, rw - 4, 1, denna && kan ? PAL.gul2 : PAL.gr3);
      rect(gx + 1, gy + 2, rw - 2, 10, tagen ? PAL.sten1 : PAL.rod2); rect(gx + 2, gy + 1, rw - 4, 1, tagen ? PAL.sten0 : PAL.rod0); rect(gx + 1, gy + 12, rw - 2, 1, tagen ? PAL.sten2 : PAL.rod3);
      skriv(T(['Day {0}', 'Dag {0}'], i + 1), gx + rw / 2, gy + 3, { align: 'c', color: PAL.vit });
      const ik = GR.ikon(gv.stor ? 'gava' : 'mynt');
      bild(ik, gx + ((rw - 12) >> 1), gy + 15);
      skriv(tal(gavaMynt(gv)), gx + rw / 2, gy + 30, { align: 'c', color: ink });
      if (gv.gem) skriv(`+${gavaGem(gv)}`, gx + rw / 2 + 8, gy + 43, { align: 'c', color: PAL.bla4 }), bild(GR.ikon('gem'), gx + rw / 2 - 15, gy + 41);
      if (tagen) bild(GR.ikon('bock'), gx + rw - 13, gy + 12);
      if (denna && kan && Math.floor(t * 3) % 2) { rect(gx, gy, rw, 2, PAL.ora2); rect(gx, gy + rh - 2, rw, 2, PAL.ora2); rect(gx, gy, 2, rh, PAL.ora2); rect(gx + rw - 2, gy, 2, rh, PAL.ora2); }
    }
    const sv = svitNu();
    let y = r.iy + 2 * (rh + 4) + 4;
    skriv(T(['Streak: {0} days · +{1}% coins', 'Svit: {0} dagar · +{1} % mynt'], sv, Math.min(100, Math.max(0, sv - 1) * 10)), r.ix, y, { color: ink });
    y += 12;
    stycke(gt, r.ix, y, r.iw, { color: ink2 });
    const ta = () => { if (!kan) return; stang(); if (H.gava) H.gava(); };
    knapp('ta_gava', r.ix, r.y + r.h - 36, r.iw, 26, kan ? T(['Take it', 'Ta den']) : T(['Come back tomorrow', 'Kom tillbaka i morgon']), ta, { farg: kan ? 'ora' : 'gra', av: !kan, ljud: null });
  },

  // kassan: biljetterna medan spelaren var borta
  bort(d) {
    const res = d.res, h = Math.floor(res.sek / 3600), m = Math.floor(res.sek / 60) % 60;
    const forst = T(['You were away for {0} h {1} min. The till kept selling tickets.', 'Du var borta i {0} h {1} min. Kassan sålde biljetter hela tiden.'], h, m);
    const kedja = res.kedja ? T(['Your other zones earned {0}.', 'Dina andra zoner tjänade {0}.'], tal(res.kedja)) : '';
    const visaGuld = res.summa > 0 && H.farGuld && H.farGuld() && !ager('guldkassa') && S.erbj.guldDag !== new Date().toDateString() && S.guide.klar;
    if (d.guld == null) { d.guld = visaGuld; if (visaGuld) { S.erbj.guldDag = new Date().toDateString(); if (H.mat) H.mat('kassa_guld_visad'); H.guldVisad(); } }
    const textH = wrap(forst, 196).length * LINE + (kedja ? wrap(kedja, 196).length * LINE + 4 : 0);
    const gH = d.guld ? 40 : 0;
    const r = ark(212, 100 + textH + gH, res.full ? T(['The till is full!', 'Kassan är full!']) : T(['The till', 'Kassan']), { stang: false });
    let y = r.iy + 2;
    y += stycke(forst, r.ix, y, r.iw, { color: ink, align: 'c' }) + 4;
    if (res.summa) y += storSumma(res.summa, y);
    if (kedja) stycke(kedja, r.ix, y, r.iw, { color: PAL.filt3, align: 'c' });
    const by = r.y + r.h - 31 - gH;
    knapp('bort_ok', r.ix + 26, by, r.iw - 52, 22, T(['Collect', 'Ta emot']), stang, { farg: 'gul' });
    if (d.guld) {
      const s = T(['With the Golden Till: +{0}', 'Med Guldkassan: +{0}'], tal(res.summa * 2));
      const kw = 54, sy = by + 30, rad = wrap(s, r.iw - kw - 6);
      rad.forEach((t2, i) => skriv(t2, r.ix, sy + (rad.length > 1 ? -2 : 4) + i * 10, { color: PAL.ora3 }));
      knapp('bort_guld', r.ix + r.iw - kw, sy, kw, 20, pris$('guldkassa'), () => { if (H.mat) H.mat('kassa_guld_tryck'); stang(); if (H.kop) H.kop('guldkassa', 'kassa'); }, { farg: 'gron', ljud: null });
    }
  },

  // en ny stjärna i parkbetyget
  stjarna(d, t) {
    const r = ark(214, 70 + wrap(d.text, 194).length * LINE + 64, T(['A new star!', 'En ny stjärna!']), { stang: false });
    konfetti(r, t);
    let y = r.iy + 2;
    stjarnRad(Math.round(V.W / 2 - 32), y, d.n);
    y += 18;
    y += stycke(d.text, r.ix, y, r.iw, { color: ink, align: 'c' }) + 4;
    y += storSumma(d.mynt, y);
    storSumma(d.gem, y, 'gem');
    okKnapp('stj_ok', r, T(['Wonderful!', 'Underbart!']), () => { stang(); if (d.sedan) d.sedan(); });
  },

  // kompisarna och koden
  vanner(d) {
    const r = ark(230, 294, T(['Friends', 'Kompisar']));
    const kod = String((H.minKod && H.minKod()) || '······');
    skriv(T(['Your friend code', 'Din kompiskod']), V.W / 2, r.iy, { align: 'c', color: ink2 });
    fasad(r.ix + 30, r.iy + 9, r.iw - 60, 21, 2, PAL.gul4); fasad(r.ix + 31, r.iy + 10, r.iw - 62, 19, 1, PAL.gul1); rect(r.ix + 32, r.iy + 10, r.iw - 64, 1, PAL.gul0);
    skriv(kod.replace(/(\d{3})(\d{3})/, '$1 $2'), V.W / 2, r.iy + 12, { align: 'c', color: PAL.kontur, scale: 2 });
    const halv = (r.iw >> 1) - 2;
    knapp('bjud', r.ix, r.iy + 33, halv, 22, T(['Invite', 'Bjud in']), () => H.bjudIn && H.bjudIn(), { farg: 'gron', ikon: GR.ikon('dela') });
    knapp('laggtill', r.ix + halv + 4, r.iy + 33, halv, 22, T(['Add code', 'Lägg till']), () => ovanpa('kod', { s: '' }), { farg: 'papp' });
    let y = r.iy + 62;
    const lista = (H.vanLista && H.vanLista()) || [];
    if (!lista.length) stycke(T(['No friends yet. Share your code and see whose park gives the most rides this week.', 'Inga kompisar än. Dela din kod, så ser du vems park som ger flest turer den här veckan.']), r.ix, y, r.iw, { color: ink2, align: 'c' });
    if (!lista.length) vy('kompisar', r.ix + ((r.iw - 150) >> 1), y + 48, 150, 66, S.zon, () => { bild(miniatyr('karusell'), 29, -8); [[1, 14], [4, 32], [7, 104], [10, 122]].forEach(([n, fx]) => bild(besokare(n, 0, 0), fx, 38)); bild(pip(0, true), 65, 44); });
    lista.slice(0, 7).forEach((v) => {
      bricka(r.ix - 2, y, r.iw + 4, 20, false, v.inne ? PAL.filt2 : PAL.gr3);
      skriv(v.namn, r.ix + 6, y + 6, { color: ink });
      const zn = ZONER[Math.max(0, Math.min(ZONER.length - 1, (v.rang || 1) - 1))];
      skriv(T(zn.namn), r.ix + r.iw - 2, y + 6, { align: 'r', color: v.idag ? PAL.filt3 : PAL.gr4 });
      y += 22;
    });
    const nollstall = () => { if (d.bek) { d.bek = false; if (H.nollstall) H.nollstall(); } else d.bek = true; };
    knapp('topp_v', r.ix, r.y + r.h - 54, halv, 18, T(['Top list', 'Topplista']), () => ovanpa('topp'), { farg: 'gul', ikon: GR.ikon('topp') });
    knapp('nollstall', r.ix + halv + 4, r.y + r.h - 54, halv, 18, d.bek ? T(['Tap again', 'Tryck igen']) : T(['New code', 'Ny kod']), nollstall, { farg: d.bek ? 'ora' : 'gra' });
    knapp('fler_v', r.ix, r.y + r.h - 32, r.iw, 22, T(['More games from 8bitcat', 'Fler spel från 8bitcat']), () => ovanpa('fler'), { farg: 'bla', ikon: GR.ikon('fler') });
  },
  kod(d) {
    const r = ark(196, 246, T(['Friend code', 'Kompiskod']));
    const s = d.s || '', fylld = s.length === 6;
    rect(r.ix, r.iy, r.iw, 22, PAL.plo3); rect(r.ix + 1, r.iy + 1, r.iw - 2, 20, PAL.filt4);
    skriv((s + '------'.slice(s.length)).replace(/(.{3})(.{3})/, '$1 $2'), V.W / 2, r.iy + 4, { align: 'c', color: PAL.filt0, scale: 2 });
    const tw = Math.floor((r.iw - 8) / 3);
    const tangent = (tk) => {
      if (tk === '<') d.s = s.slice(0, -1);
      else if (tk === 'OK') { if (fylld) { if (H.laggTill) H.laggTill(s); stang(); } }
      else if (!fylld) d.s = s + tk;
    };
    '123456789<0'.split('').concat('OK').forEach((tk, i) => {
      const farg = tk === 'OK' ? (fylld ? 'gron' : 'gra') : tk === '<' ? 'gul' : 'papp';
      knapp('tk' + tk, r.ix + (i % 3) * (tw + 4), r.iy + 28 + Math.floor(i / 3) * 26, tw, 22, tk, () => tangent(tk), { farg });
    });
  },
  topp() {
    const r = ark(230, 294, T(['Weekly top list', 'Veckans topplista']));
    const lista = H.topp && H.topp();
    let y = r.iy;
    y += stycke(T(['Most rides and treats given this week.', 'Flest turer och godsaker den här veckan.']), r.ix + 4, y, r.iw - 8, { color: ink2, align: 'c' }) + 6;
    if (!lista) { skriv(T(['Loading…', 'Hämtar …']), V.W / 2, y + 10, { align: 'c', color: PAL.gr4 }); return; }
    const rader = (lista.topp || []).slice(0, 10);
    for (const e of rader) {
      bricka(r.ix - 2, y, r.iw + 4, 17, e.jag, e.plats <= 3 ? PAL.gul2 : PAL.tra2);
      skriv(e.plats + '.', r.ix + 4, y + 5, { color: ink2 });
      skriv(e.namn, r.ix + 20, y + 5, { color: ink });
      skriv(T(['{0} rides', '{0} turer'], tal(e.lager)), r.ix + r.iw - 2, y + 5, { align: 'r', color: PAL.filt3 });
      y += 18;
    }
    if (!rader.length) y += stycke(T(['Nobody is on the list this week yet. Open the gates and be first!', 'Ingen står på listan den här veckan än. Öppna grindarna och bli först!']), r.ix, y, r.iw, { color: ink2, align: 'c' });
    if (lista.min) skriv(T(['You: place {0} of {1}', 'Du: plats {0} av {1}'], lista.min.plats, lista.antal), V.W / 2, y + 4, { align: 'c', color: PAL.ora3 });
    if (lista.cachad) skriv(T(['(offline)', '(utan nät)']), V.W / 2, r.y + r.h - 22, { align: 'c', color: PAL.gr4 });
  },

  // menyn: inställningarna och länkarna
  install() {
    const r = ark(226, 284, T(['Menu', 'Meny']));
    let y = r.iy;
    knapp('in_fortsatt', r.ix, y, r.iw, 22, T(['Continue', 'Fortsätt']), stang, { farg: 'gron' });
    y += 27;
    const reglage = [
      ['m', T(['Music', 'Musik']), S.ljud.musik > 0, () => H.vaxlaMusik && H.vaxlaMusik()],
      ['l', T(['Sound', 'Ljud']), S.ljud.ljud > 0, () => H.vaxlaLjud && H.vaxlaLjud()],
      ['n', T(['Notifications', 'Notiser']), !!(H.notisPa && H.notisPa()), () => H.vaxlaNotis && H.vaxlaNotis()],
    ];
    for (const [id, namn, pa, f] of reglage) {
      bricka(r.ix - 2, y, r.iw + 4, 19, false, pa ? PAL.filt2 : PAL.sten2);
      skriv(namn, r.ix + 6, y + 5, { color: ink });
      const sx = r.ix + r.iw - 26;
      fasad(sx - 2, y + 3, 26, 12, 2, PAL.kontur); fasad(sx - 1, y + 4, 24, 10, 1, pa ? PAL.filt2 : PAL.sten2); rect(sx, y + 4, 22, 1, pa ? PAL.filt3 : PAL.sten3);
      const kx = pa ? sx + 12 : sx - 2; fasad(kx, y + 2, 12, 14, 2, PAL.kontur); fasad(kx + 1, y + 3, 10, 12, 1, PAL.vit); rect(kx + 2, y + 13, 8, 1, PAL.gr3);
      zon('in_' + id, r.ix - 2, y, r.iw + 4, 19, f);
      y += 21;
    }
    y += 3;
    const halv = (r.iw >> 1) - 2;
    const par = [
      [['s', sprakNamn(), () => ovanpa('sprak')], ['g', T(['How to play', 'Så spelar man']), () => { stang(); if (H.guide) H.guide(); }]],
      [['a', T(['Restore', 'Återställ köp']), () => H.aterstall && H.aterstall()], ['b', T(['Rate the game', 'Betygsätt']), () => H.betyg && H.betyg()]],
      [['i', T(['Privacy', 'Integritet']), () => H.lank && H.lank('privacy')], ['h', T(['Support', 'Hjälp']), () => H.lank && H.lank('support')]],
      [['k', T(['Friends', 'Kompisar']), () => ovanpa('vanner')], ['f', T(['More games', 'Fler spel']), () => ovanpa('fler')]],
    ];
    for (const rad of par) {
      rad.forEach(([id, s, f], i) => knapp(id === 'k' ? 'in_kompisar' : 'in_' + id, r.ix + i * (halv + 4), y, halv, 21, s, f, { farg: id === 'f' ? 'bla' : 'papp' }));
      y += 25;
    }
    y += 2;
    stycke(T(['Roller Coaster Builder collects anonymous statistics (no name, no tracking) to make the game better.', 'Roller Coaster Builder samlar anonym statistik (inget namn, ingen spårning) för att göra spelet bättre.']), r.ix, y, r.iw, { color: PAL.gr4, align: 'c' });
    skriv((H.versionsrad && H.versionsrad()) || '', V.W / 2, r.y + r.h - 18, { align: 'c', color: PAL.gr4 });
  },
  sprak() {
    const r = ark(226, 50 + Math.ceil(SPRAKLISTA.length / 2) * 22, T(['Language', 'Språk']));
    const halv = (r.iw >> 1) - 2;
    SPRAKLISTA.forEach(([k, namn], i) => {
      const valt = k === SPRAK;
      knapp('sp_' + k, r.ix + (i & 1) * (halv + 4), r.iy + (i >> 1) * 22, halv, 20, (valt ? '✓ ' : '') + namn, () => bytSprak(k), { farg: valt ? 'bla' : 'papp' });
    });
  },
  fler() {
    const r = ark(230, 304, T(['More games', 'Fler spel']));
    const appar = (H.flerLista && H.flerLista()) || [];
    if (!appar.length) { skriv(T(['Loading…', 'Hämtar …']), V.W / 2, r.iy + 10, { align: 'c', color: PAL.gr4 }); return; }
    const rr = rulla(r.ix - 2, r.iy, r.iw + 4, r.h - 28, appar.length * 26);
    appar.forEach((a, i) => {
      const y = r.iy + rr.dy + i * 26;
      bricka(r.ix - 2, y, r.iw + 4, 24);
      if (a.bild && a.bild.complete && a.bild.naturalWidth) g.drawImage(a.bild, r.ix + 2, y + 2, 20, 20); else rect(r.ix + 2, y + 2, 20, 20, PAL.gr3);
      skriv(a.namn.length > 27 ? a.namn.slice(0, 26) + '…' : a.namn, r.ix + 28, y + 8, { color: ink });
      zon('fler_' + i, r.ix - 2, y, r.iw + 4, 24, () => H.oppnaApp && H.oppnaApp(a));
    });
    rullaKlar(rr);
  },
  erbjudande(d) {
    const p = KOP[d.k];
    const dr = d.k === 'drake';
    const r = ark(220, dr ? 276 : 220, T(['Special offer', 'Erbjudande']));
    if (dr) vy('drakbana', r.ix + 1, r.iy + 1, r.iw - 2, 88, S.zon, () => bild(miniatyr('drake'), Math.round((r.iw - 228) / 2), 1), 28);
    else ikonPlatta(KOPIKON[d.k] || 'mynt', V.W / 2 - 9, r.iy - 2, PAL.gul0);
    let y = r.iy + (dr ? 95 : 19);
    skriv(T(p.namn), V.W / 2, y, { align: 'c', color: ink }); y += 12;
    if (d.skal) y += stycke(d.skal, r.ix, y, r.iw, { color: PAL.ora3, align: 'c' }) + 3;
    stycke(T(p.text), r.ix, y, r.iw, { color: ink2, align: 'c' });
    knapp('erbj_kop', r.ix, r.y + r.h - 58, r.iw, 24, pris$(d.k), () => H.kop && H.kop(d.k, 'erbjudande'), { farg: 'gron', ljud: null });
    knapp('erbj_nej', r.ix, r.y + r.h - 30, r.iw, 20, T(['Not now', 'Inte nu']), stang, { farg: 'papp' });
  },
  notis() {
    const r = ark(218, 154, T(['Notifications?', 'Notiser?']), { stang: false });
    stycke(T(['Want a note when the till is full or a ride breaks down? Friends can also cheer you on.', 'Vill du få veta när kassan är full eller ett åk går sönder? Kompisar kan också heja på dig.']), r.ix, r.iy + 2, r.iw, { color: ink2, align: 'c' });
    knapp('notis_ja', r.ix, r.y + r.h - 58, r.iw, 24, T(['Yes please', 'Ja tack']), () => { stang(); if (H.notisJa) H.notisJa(); }, { farg: 'gron' });
    knapp('notis_nej', r.ix, r.y + r.h - 30, r.iw, 20, T(['Not now', 'Inte nu']), () => { stang(); if (H.notisNej) H.notisNej(); }, { farg: 'papp' });
  },
  // fyrverkeriet: dubbel inkomst i en timme, var sjätte timme
  fyr() {
    const kvar = fyrKvar(), om = fyrOm(), kan = om <= 0, gem = !kan && kvar <= 0, rad = S.gem >= FYR_GEM;
    const r = ark(214, gem ? 224 : 184, T(['Fireworks', 'Fyrverkeri']));
    himmel(r.ix + 1, r.iy + 1, r.iw - 2, 56, kvar > 0 || kan);
    let y = r.iy + 63;
    const s = kvar > 0 ? T(['The sky is full of fireworks! Double income for {0} more.', 'Himlen är full av fyrverkerier! Dubbel inkomst i {0} till.'], timmar(kvar))
      : kan ? T(['Light the evening fireworks: double income for one hour, also when you close the app.', 'Tänd kvällens fyrverkeri: dubbel inkomst i en timme, även när du stänger appen.'])
        : T(['The next fireworks are ready in {0}.', 'Nästa fyrverkeri är redo om {0}.'], timmar(om));
    y += stycke(s, r.ix, y, r.iw, { color: ink, align: 'c' });
    if (boostKvar() > 0) stycke(T(['Grand Opening bonus: ×2 for {0}.', 'Invigningsbonus: ×2 i {0}.'], timmar(boostKvar())), r.ix, y + 4, r.iw, { color: PAL.filt3, align: 'c' });
    if (gem) {
      gemPris(r.y + r.h - 73);
      knapp('fyr_gem', r.ix, r.y + r.h - 58, r.iw, 22, `${T(['Light them!', 'Tänd det!'])} · ${FYR_GEM}`, () => { if (rad) { stang(); H.tandFyr(true); } else { H.valutaSlut && H.valutaSlut(); stang(); H.kop && H.kop('ficka', 'fyr'); } }, { farg: rad ? 'bla' : 'gra', ikon: GR.ikon('gem'), ljud: null });
    }
    knapp('fyr_tand', r.ix, r.y + r.h - 32, r.iw, 22, kan ? T(['Light them!', 'Tänd det!']) : 'OK', () => { stang(); if (kan && H.tandFyr) H.tandFyr(); }, { farg: kan ? 'ora' : 'papp', ikon: kan ? GR.ikon('fyr') : null, ljud: null });
  },
  beloning(d, t) {
    const ik = d.bild || GR.ikon(d.ikon || 'mynt'), txt = d.text || '';
    const r = ark(206, 80 + ik.height + wrap(txt, 190).length * LINE, d.titel || T(['Reward!', 'Belöning!']), { stang: false });
    konfetti(r, t);
    bild(ik, V.W / 2 - (ik.width >> 1), r.iy + 2);
    stycke(txt, r.ix, r.iy + ik.height + 8, r.iw, { color: ink, align: 'c' });
    okKnapp('ok_bel', r, d.knapp || T(['Nice!', 'Toppen!']), () => { stang(); if (d.sedan) d.sedan(); });
  },
  info(d) {
    const txt = d.text || '';
    const r = ark(206, 70 + wrap(txt, 190).length * LINE, d.titel || '', { stang: false });
    stycke(txt, r.ix, r.iy + 2, r.iw, { color: ink, align: 'c' });
    okKnapp('ok_info', r, d.knapp || 'OK', () => { stang(); if (d.sedan) d.sedan(); });
  },
};
void stjarnKrav; void zf; void byggTid;
