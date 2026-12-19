// Roller Coaster Builder – rutorna: varje meny är ett ark som glider upp nerifrån som ett garageport-skynke, med en gul
// registreringsskylt som rubrik och en röd stoppknapp i hörnet. Ett ark i taget; nästa i kön visas när det förra har
// glidit ner. main.js ger handlingarna (H), så att modulerna inte importerar varandra i cirkel.
import { g, V, PAL, rect, px, panel, band, knapp, zon, skriv, stycke, textW, wrap, LINE, stapel, pek, zonAntal, klippZoner, bild } from './skarm.js';
import * as GR from './grafik.js';
import { S, stjarnFolk, STJARN_F, glansMarken, nyaMarken, nastaMarkeKvar, franchiseOppen, GLANS_PER, iGuld, EGENSKAP, egenskap, niva, xpAv, NIVA_XP, bonus, forman, formanKost, anstallForman, FORMAN_DAG, ager, nastaPlats, platsOppen, kanFlytta, flytta, bytPlats, kedjaPerMin, gavaKlar, svitNu, iBoken,
  byggd, nastaHall, hallKost, hallDag, bygg, folk, folkKost, anstall, maskin, maskinKost, kopMaskin, hallSek, flaskhals, hallDef,
  omr, omrMax, omrKost, kopOmr, bilPris, andel, banor, hallar as byggdaHallar, spannMynt, idag, spara } from './lager.js';
import { PLATSER, BILAR, HALLAR, FOLK_MAX, FOLK_F, ROLL, OMR, OMRORDNING, KOP, KOPORDNING, GAVOR, SIDOR, DEKOR, STJARNOR } from './data.js';
import { bil, langdLiten } from './bilar.js';
import { figur, FOLK, utseende } from './figurer.js';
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
// lägg ett ark ovanpå det som är öppet (det öppna kommer tillbaka när det nya stängs)
function ovanpa(namn, data = {}) {
  if (R.namn) R.ko.unshift({ namn: R.namn, data: R.data });
  R.namn = null;
  visa(namn, data);
}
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

// ---------- arkets ram ----------
const GLID = 170;                                   // ms upp och ner
const mjuk = (a) => 1 - Math.pow(1 - Math.min(1, Math.max(0, a)), 3);
let glid = 0;                                        // hur långt ner arket ritas just nu (bildpunkter)
let morker = 0.55;
const ink = PAL.ink, ink2 = PAL.ink2;
// ett ark: bredd w (högst skärmen), höjd h, rubrik på skylten. Returnerar innerytan.
// köpets text; Myntspann visar vad den ger just nu
const kopText = (k) => T(KOP[k].text, tal(spannMynt()));
// små rutor som visar vad ett köp innehåller
const CHIPS = { startpaket: () => [['mynt', tal(5000)], ['personal', T(['Washer', 'Tvättare'])], ['skum', T(['Arch', 'Båge'])]], personalpaket: () => STJARNOR.map((x) => ['stjarna', x.namn]) };
function chip(x, y, ik, s) {
  const c = GR.ikon(ik), w = c.width + textW(s) + 7;
  rect(x, y, w, 15, PAL.tra2); rect(x + 1, y + 1, w - 2, 13, PAL.pap0 || PAL.vit);
  bild(c, x + 2, y + ((15 - c.height) >> 1));
  skriv(s, x + c.width + 4, y + 4, { color: ink });
  return w;
}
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
// rullande innehåll: dra med fingret
// nivån som ett litet märke med siffran (samma på alla språk)
function nivaMarke(x, y, n) {
  rect(x, y, 13, 10, PAL.kontur); rect(x + 1, y + 1, 11, 8, n >= 5 ? PAL.gul1 : PAL.pap1); rect(x + 1, y + 1, 11, 1, PAL.vit);
  skriv(String(n), x + 7, y + 2, { align: 'c', color: PAL.ink });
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
// en rad i en lista: ljus bricka med en färgad list till vänster
function bricka(x, y, w, h, markerad = false, list = PAL.tra2) {
  rect(x, y + 1, w, h - 1, PAL.gr2);
  rect(x, y, w, h - 2, markerad ? PAL.gul0 : PAL.vit);
  rect(x, y, 2, h - 2, markerad ? PAL.gul2 : list);
}
const myntIkon = () => GR.ikon('mynt');
// nivån som små lampor i en rad
function lampor(x, y, n, max) {
  for (let i = 0; i < max; i++) {
    const lx = x + i * 6;
    rect(lx, y, 5, 5, PAL.kontur);
    rect(lx + 1, y + 1, 3, 3, i < n ? PAL.bla2 : PAL.gr2);
    if (i < n) px(lx + 1, y + 1, PAL.bla0);
  }
}
// såpbubblor som stiger (firandet i arken för belöningar och klar dag)
function bubblor(r, t) {
  for (let i = 0; i < 16; i++) {
    const a = (t * 0.35 + i * 0.173) % 1, bx = Math.round(r.x + 8 + ((i * 53) % (r.w - 16)) + Math.sin(t * 2 + i) * 3), by = Math.round(r.y - 4 - a * 60);
    const s = 1 + (i % 3);
    g.globalAlpha = 1 - a;
    rect(bx - s, by, s * 2 + 1, 1, PAL.bla0); rect(bx, by - s, 1, s * 2 + 1, PAL.bla0); px(bx, by, PAL.vit);
    g.globalAlpha = 1;
  }
}
// en mörk siluett för bilar man inte har tvättat än
const skuggBilar = new Map();
function siluett(m, L) {
  const k = `${m}:${L}`;
  if (!skuggBilar.has(k)) {
    const b = bil(m, L), c = document.createElement('canvas');
    c.width = b.w; c.height = b.h;
    const k2 = c.getContext('2d');
    k2.drawImage(b.c, 0, 0); k2.globalCompositeOperation = 'source-atop'; k2.fillStyle = PAL.plo2; k2.fillRect(0, 0, b.w, b.h);
    skuggBilar.set(k, c);
  }
  return skuggBilar.get(k);
}
const pris = (k) => (H.pris && H.pris(k)) || KOP[k].usd;
const KOPIKON = { startpaket: 'gava', myntficka: 'mynt', lyxbox: 'skylt', extragata: 'gata', gyllene: 'skum', allt: 'stjarna', personalpaket: 'personal' };
export { ovanpa };
const kopIkon = (k) => GR.ikon(KOPIKON[k] || 'mynt');
const stor = (s, x, y, f) => skriv(s, x, y, { color: f, scale: 2 });
// myntsumma i stor stil, centrerad
function storSumma(summa, y) {
  const s = '+' + tal(summa), bredd = textW(s, 2) + 16, x = Math.round(V.W / 2 - bredd / 2);
  bild(myntIkon(), x, y + 1); stor(s, x + 16, y, PAL.gul4);
  return 20;
}
const okKnapp = (id, r, s, f, farg = 'gul') => knapp(id, r.ix + 26, r.y + r.h - 31, r.iw - 52, 22, s, f, { farg });

// ---------- ritningen: arket glider upp när det öppnas och ner när det stängs ----------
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
  // en hall: vad den gör, personalen och maskinen (eller bygget om den inte finns än)
  hall(d) {
    const h = hallDef(d.id), id = d.id, har = byggd(id);
    // arket är lika högt som innehållet: höjden från förra bildrutan (första gången en uppskattning)
    const r = ark(236, d._h || (har ? 250 : 120), T(h.namn));
    const dec = (x) => (Math.round(x * 10) / 10).toFixed(1).replace('.', ['en', 'ms', 'id'].includes(SPRAK) ? '.' : ',');
    let y = r.iy;
    bild(GR.ikon(h.ikon), r.ix, y);
    y += stycke(T(h.text), r.ix + 16, y + 1, r.iw - 16, { color: ink2 }) + 6;
    const saknasRad = (kost) => { if (S.mynt < kost) { skriv(T(['You need {0} more coins.', 'Du saknar {0} mynt.'], tal(kost - S.mynt)), V.W / 2, y, { align: 'c', color: PAL.rod2 }); y += 12; } };
    if (!har) {
      const kost = hallKost(id), dag = hallDag(id), nasta = nastaHall() === id, dagOk = S.dag.n >= dag;
      const pris = Math.round(PLATSER[S.plats].pris * h.andel * (ager('gyllene') ? 2 : 1));
      y += stycke(T(['Every car pays about {0} more when the {1} is built.', 'Varje bil betalar ungefär {0} mer när {1} är byggd.'], tal(pris), SPRAK === 'sv' || SPRAK === 'da' || SPRAK === 'nb' ? T(h.namn).toLowerCase() : T(h.namn)), r.ix, y, r.iw, { color: PAL.filt3, align: 'c' }) + 6;
      if (!nasta) { y += stycke(T(['Build the halls before it first.', 'Bygg hallarna före den först.']), r.ix, y, r.iw, { color: PAL.ora3, align: 'c' }); d._h = y - r.y + 12; return; }
      const gor = () => {
        if (!dagOk) return H.toast && H.toast(T(['Reach day {0} first.', 'Nå dag {0} först.'], dag));
        if (bygg(id)) { stang(); if (H.byggt) H.byggt(id); } else if (H.saknas) H.saknas();
      };
      const etikett = dagOk ? T(['Build · {0}', 'Bygg · {0}'], tal(kost)) : T(['Opens on day {0}', 'Öppnar dag {0}'], dag);
      knapp('bygg_knapp', r.ix, y, r.iw, 24, etikett, gor, { farg: dagOk && S.mynt >= kost ? 'gron' : 'gra', tryckAv: true, ikon: GR.ikon(dagOk ? 'bygg' : 'las'), ljud: null });
      y += 28;
      if (dagOk) saknasRad(kost);
      d._h = y - r.y + 8;
      return;
    }
    // siffrorna: tid per bil, och om hallen är flaskhalsen: att den bestämmer takten
    const sek = hallSek(id), fl = flaskhals() === id && S.tvattade > 0;
    const andra = byggdaHallar().filter((x) => x !== id).map((x) => [x, hallSek(x)]).sort((a, b) => b[1] - a[1])[0];
    if (fl) {
      const s = T(['Bottleneck: {0} s per car', 'Flaskhals: {0} s per bil'], dec(sek));
      rect(r.ix - 2, y - 2, textW(s) + 8, 11, PAL.rod2); skriv(s, r.ix + 2, y, { color: PAL.vit }); y += 12;
      y += stycke(T(['This hall sets the pace. Speed it up first.', 'Den här hallen bestämmer takten. Snabba upp den först.']), r.ix, y, r.iw, { color: ink2 }) + 3;
    } else {
      skriv(T(['{0} s per car', '{0} s per bil'], dec(sek)), r.ix, y, { color: ink }); y += 13;
      const flId = S.tvattade > 0 && flaskhals();
      if (flId && flId !== id) {
        const s1 = T(['The {0} sets the pace', '{0} bestämmer takten'], T(hallDef(flId).namn));
        const s2 = T(['It takes {0} s per car. This hall is already fast.', 'Den tar {0} s per bil. Här går det redan fort.'], dec(hallSek(flId)));
        const tw = r.iw - 52, rad = wrap(s2, tw).length, bh = 16 + rad * LINE;
        bricka(r.ix - 2, y, r.iw + 4, bh, false, PAL.rod2);
        skriv(s1, r.ix + 3, y + 3, { color: PAL.rod2 });
        stycke(s2, r.ix + 3, y + 13, tw, { color: ink2 });
        knapp('dit', r.ix + r.iw - 44, y + (bh - 20) / 2, 44, 20, T(['Go >', 'Dit >']), () => { d.id = flId; d._h = 0; }, { farg: 'papp' });
        y += bh + 4;
      }
    }
    // vad ett köp ger: ny tid per bil, och vilken hall som blir flaskhals efteråt
    let y0m = false;
    const efter = (ny) => {
      let s = T(['After buying: {0} s per car.', 'Efter köpet: {0} s per bil.'], dec(ny));
      if (fl && andra && andra[1] > ny) s += ' ' + T(['The {0} becomes the bottleneck ({1} s).', '{0} blir flaskhals ({1} s).'], T(hallDef(andra[0]).namn), dec(andra[1]));
      y += stycke(s, r.ix + (y0m ? 4 : 0), y, r.iw - (y0m ? 8 : 0), { color: PAL.filt3 }) + 2;
    };
    // personalen: en ruta per gubbe, och en knapp som säger vad den gör
    const roll = ROLL[h.folk], namn = folk(id);
    skriv(T(['Staff {0}/{1}', 'Personal {0}/{1}'], namn.length, FOLK_MAX), r.ix, y, { color: ink2 }); y += 11;
    for (let i = 0; i < FOLK_MAX; i++) {
      const fx = r.ix + i * 40;
      rect(fx, y, 36, 40, PAL.kontur); rect(fx + 1, y + 1, 34, 38, i < namn.length ? PAL.vit : PAL.gr2);
      if (i < namn.length) {
        // figuren till vänster, egenskapens ikon och nivån till höger; ett tryck öppnar personalkortet
        const k = namn[i].toLowerCase(), L = FOLK[k] || utseende([...namn[i]].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 0), 'personal');
        bild(figur(L, 0, 0), fx + 3, y + 2);
        bild(GR.ikon(EGENSKAP[egenskap(namn[i])].ikon), fx + 21, y + 3);
        nivaMarke(fx + 21, y + 17, niva(xpAv(id, i)));
        skriv(namn[i], fx + 18, y + 30, { align: 'c', color: ink });
        zon('pers_' + i, fx, y, 36, 40, () => ovanpa('personal', { hall: id, namn: namn[i] }));
      } else skriv('?', fx + 18, y + 16, { align: 'c', color: PAL.gr4 });
    }
    y += 44;
    for (const sn of stjarnFolk(id)) { bild(GR.ikon('stjarna'), r.ix, y - 2); skriv(T(['{0} (star staff): +{1}% speed', '{0} (stjärnpersonal): +{1} % fart'], sn, Math.round(STJARN_F * 100)), r.ix + 15, y, { color: PAL.gul4 }); y += 13; }
    const fk = folkKost(id);
    if (fk != null) {
      knapp('anst', r.ix, y, r.iw, 22, T(['Hire a {0} · {1}', 'Anställ en {0} · {1}'], T(roll), tal(fk)), () => (anstall(id) ? H.anstalld && H.anstalld(id) : H.saknas && H.saknas()), { farg: S.mynt >= fk ? 'gron' : 'gra', tryckAv: true, ikon: GR.ikon('personal'), ljud: null });
      y += 25; saknasRad(fk);
      efter(sek * FOLK_F[Math.max(1, namn.length)] / FOLK_F[Math.max(1, namn.length + 1)]);
    } else { skriv(T(['The hall is fully staffed.', 'Hallen har full personal.']), r.ix, y, { color: PAL.filt3 }); y += 13; }
    y += 4;
    // maskinen
    const m = maskin(id), nasta = h.maskiner[m], mk = maskinKost(id);
    const y0 = y;
    rect(r.ix - 2, y, 2, 1, PAL.ora2);
    skriv(T(['Machine', 'Maskin']), r.ix + 4, y + 4, { color: ink2 });
    lampor(r.ix + 8 + textW(T(['Machine', 'Maskin'])), y + 4, m, h.maskiner.length);
    skriv(m ? T(h.maskiner[m - 1].namn) : T(['By hand', 'För hand']), r.ix + 4, y + 15, { color: ink });
    y += 27;
    if (nasta) {
      y += stycke(T(['Next: {0}, {1} times faster than by hand.', 'Nästa: {0}, {1} gånger snabbare än för hand.'], T(nasta.namn), dec(nasta.f)), r.ix + 4, y, r.iw - 8, { color: ink2 }) + 3;
      knapp('maskin', r.ix + 4, y, r.iw - 8, 22, T(['Buy · {0}', 'Köp · {0}'], tal(mk)), () => (kopMaskin(id) ? H.maskin && H.maskin(id) : H.saknas && H.saknas()), { farg: S.mynt >= mk ? 'gron' : 'gra', tryckAv: true, ikon: myntIkon(), ljud: null });
      y += 25; saknasRad(mk);
      const forut = m ? h.maskiner[m - 1].f : 1;
      y0m = true; efter(sek * forut / nasta.f); y0m = false;
    } else { skriv(T(['The best machine there is!', 'Den bästa maskinen som finns!']), r.ix + 4, y, { color: PAL.filt3 }); y += 12; }
    // en orange list till vänster markerar maskindelen
    rect(r.ix - 2, y0, 2, y - y0, PAL.ora2);
    // förmannen (från dag 4): anställer och köper maskiner själv, och dubblar tvätten medan spelaren är borta
    if (S.dag.n >= FORMAN_DAG) {
      y += 6;
      const fm = forman(id), y1 = y;
      skriv(T(['Foreman', 'Förman']), r.ix + 4, y, { color: ink2 }); y += 11;
      if (fm) {
        const L = { ...(FOLK[fm.toLowerCase()] || utseende([...fm].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 0), 'personal')), hjalm: true };
        rect(r.ix + 4, y, 28, 32, PAL.kontur); rect(r.ix + 5, y + 1, 26, 30, PAL.vit);
        bild(figur(L, 0, 0), r.ix + 10, y + 3);
        const th = stycke(T(['{0} hires staff and buys machines here by themselves, always keeping half your coins. Away washing is faster.', '{0} anställer och köper maskiner här själv, och lämnar alltid hälften av dina mynt. Tvätten när du är borta går fortare.'], fm), r.ix + 38, y, r.iw - 42, { color: ink2 });
        y += Math.max(34, th + 2);
      } else {
        const fk2 = formanKost(id);
        y += stycke(T(['A foreman hires staff and buys machines in this hall by themselves, and doubles the washing here while you are away.', 'En förman anställer och köper maskiner i hallen själv, och dubblar tvätten här medan du är borta.']), r.ix + 4, y, r.iw - 8, { color: ink2 }) + 3;
        knapp('forman', r.ix + 4, y, r.iw - 8, 22, T(['Hire a foreman · {0}', 'Anställ en förman · {0}'], tal(fk2)), () => (anstallForman(id) ? H.forman && H.forman(id) : H.saknas && H.saknas()), { farg: S.mynt >= fk2 ? 'gron' : 'gra', tryckAv: true, ikon: GR.ikon('personal'), ljud: null });
        y += 25; saknasRad(fk2);
      }
      rect(r.ix - 2, y1, 2, y - y1, PAL.bla1);
    }
    d._h = y - r.y + 8;
  },

  // personalkortet: alla anställda på platsen med egenskap, nivå och hur långt det är till nästa nivå
  personal(d) {
    const max = V.H - V.top - V.bot - 40, r = ark(236, Math.min(max, d._h || max), T(['Staff cards', 'Personalkort']));
    let y = r.iy;
    // överst: vad egenskaperna ger tillsammans just nu
    const summa = Object.keys(EGENSKAP).map((eg) => [eg, eg === 'snabb' ? null : Math.round(bonus(eg) * 100)]);
    y += stycke(T(['Every employee has a trait and levels up by washing cars. The higher the level, the bigger the bonus.', 'Varje anställd har en egenskap och går upp i nivå av bilarna den tvättar. Ju högre nivå, desto större bonus.']), r.ix, y, r.iw, { color: ink2, align: 'c' }) + 3;
    // en rad per egenskap som ger något just nu (snabb gäller bara sin egen hall och står på raderna)
    for (const [eg, v] of summa) {
      if (!v) continue;
      bild(GR.ikon(EGENSKAP[eg].ikon), r.ix, y); skriv(T(['All together: ', 'Tillsammans: ']) + T(EGENSKAP[eg].text, v), r.ix + 14, y + 2, { color: PAL.filt3 }); y += 13;
    }
    y += 2;
    const alla = [];
    for (const id of byggdaHallar()) stjarnFolk(id).forEach((n) => alla.push({ id, i: -1, n, stjarna: true }));
    for (const id of byggdaHallar()) folk(id).forEach((n, i) => alla.push({ id, i, n }));
    const radH = 38;
    d._h = y - r.y + alla.length * radH + 12;
    const rr = rulla(r.ix - 2, y, r.iw + 4, r.y + r.h - y - 10, alla.length * radH);
    alla.forEach((p, k) => {
      const ry = y + rr.dy + k * radH;
      if (p.stjarna) {
        // stjärnpersonalen: ingen nivå, alltid 50 % snabbare
        bricka(r.ix - 2, ry, r.iw + 4, radH - 3, false, PAL.gul3);
        const L0 = utseende([...p.n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 0), 'personal');
        bild(figur(L0, 0, 0), r.ix + 2, ry + 4); bild(GR.ikon('stjarna'), r.ix + 5, ry - 3);
        skriv(p.n, r.ix + 22, ry + 4, { color: ink }); skriv(T(hallDef(p.id).namn), r.ix + 22 + textW(p.n) + 6, ry + 4, { color: ink2 });
        skriv(T(['Star staff', 'Stjärnpersonal']), r.ix + r.iw - 2, ry + 4, { align: 'r', color: PAL.gul4 });
        bild(GR.ikon('stjarna'), r.ix + 22, ry + 22); skriv(T(['+{0}% speed in the hall', '+{0} % fart i hallen'], Math.round(STJARN_F * 100)), r.ix + 36, ry + 24, { color: PAL.filt3 });
        return;
      }
      const eg = egenskap(p.n), E = EGENSKAP[eg], xp = xpAv(p.id, p.i), nv = niva(xp);
      const vald = d.namn === p.n && d.hall === p.id;
      bricka(r.ix - 2, ry, r.iw + 4, radH - 3, vald, PAL.tra2);
      const L = FOLK[p.n.toLowerCase()] || utseende([...p.n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 0), 'personal');
      bild(figur(L, 0, 0), r.ix + 2, ry + 4);
      // rad 1: namnet och hallen, till höger nivån; rad 2: stapeln till nästa nivå; rad 3: egenskapen över hela bredden
      const hx = r.ix + r.iw - 50;
      skriv(p.n, r.ix + 22, ry + 4, { color: ink });
      const hn = T(hallDef(p.id).namn), hnx = r.ix + 22 + textW(p.n) + 6;
      if (hnx + textW(hn) < hx - 2) skriv(hn, hnx, ry + 4, { color: ink2 });
      skriv(T(['Level {0}', 'Nivå {0}'], nv), r.ix + r.iw - 2, ry + 4, { align: 'r', color: ink });
      if (nv < NIVA_XP.length) {
        const fore = NIVA_XP[nv - 1], nasta = NIVA_XP[nv], kvar = T(['{0} cars to level {1}', '{0} bilar till nivå {1}'], nasta - xp, nv + 1);
        stapel(r.ix + 22, ry + 15, r.iw - 26 - textW(kvar) - 6, 4, (xp - fore) / (nasta - fore), PAL.gul2, PAL.pap3);
        skriv(kvar, r.ix + r.iw - 2, ry + 14, { align: 'r', color: ink2 });
      } else skriv(T(['Highest level!', 'Högsta nivån!']), r.ix + r.iw - 2, ry + 14, { align: 'r', color: PAL.filt3 });
      bild(GR.ikon(E.ikon), r.ix + 22, ry + 22);
      const bt = T(E.text, Math.round(E.per * nv * 100)), helt = T(E.namn) + ' · ' + bt;
      skriv(textW(helt) <= r.iw - 40 ? helt : bt, r.ix + 36, ry + 24, { color: PAL.filt3 });
    });
    rullaKlar(rr);
  },

  // alla hallar i ordning: byggda (med tid per bil) och nästa att bygga
  hallar(d) {
    const max = V.H - V.top - V.bot - 40, r = ark(236, Math.min(max, d._h || max), T(['Halls', 'Hallar']));
    let y = r.iy;
    y += stycke(T(['Cars drive through the halls in order. Every hall makes them pay more; the slowest hall decides how many cars you wash.', 'Bilarna kör genom hallarna i tur och ordning. Varje hall gör att de betalar mer; den långsammaste hallen avgör hur många bilar du hinner.']), r.ix, y, r.iw, { color: ink2, align: 'c' }) + 2;
    skriv(T(['A car pays {0} now', 'En bil betalar {0} nu'], tal(bilPris(PLATSER[S.plats].bilar[0]))), V.W / 2, y, { align: 'c', color: PAL.filt3 }); y += 14;
    d._h = y - r.y + HALLAR.length * 40 + 12;
    const rr = rulla(r.ix - 2, y, r.iw + 4, r.y + r.h - y - 10, HALLAR.length * 40);
    const fl = flaskhals();
    HALLAR.forEach((h, i) => {
      const ry = y + rr.dy + i * 40, har = byggd(h.id), nasta = nastaHall() === h.id;
      bricka(r.ix - 2, ry, r.iw + 4, 36, false, har ? PAL.tra2 : nasta ? PAL.filt2 : PAL.gr3);
      bild(GR.ikon(h.ikon), r.ix + 3, ry + 4);
      const tva = nasta && !har && wrap(T(h.text), r.ix + r.iw - 84 - r.ix).length > 1;
      skriv(T(h.namn), r.ix + 19, ry + (tva ? 3 : 5), { color: har || nasta ? ink : PAL.ink3 });
      const hx = r.ix + r.iw;
      if (har) {
        skriv(T(['{0} s · {1} staff · {2}', '{0} s · {1} pers. · {2}'], (Math.round(hallSek(h.id) * 10) / 10).toFixed(1), folk(h.id).length, maskin(h.id) ? T(h.maskiner[maskin(h.id) - 1].namn) : T(['by hand', 'för hand'])), r.ix + 4, ry + 18, { color: h.id === fl && S.tvattade > 0 ? PAL.rod2 : ink2 });
        zon('hallrad_' + h.id, r.ix - 2, ry, r.iw + 4, 36, () => ovanpa('hall', { id: h.id }));
      } else if (nasta) {
        const kost = hallKost(h.id), dagOk = S.dag.n >= hallDag(h.id);
        knapp('bygg_' + h.id, hx - 78, ry + 7, 78, 22, dagOk ? tal(kost) : T(['Day {0}', 'Dag {0}'], hallDag(h.id)), () => ovanpa('hall', { id: h.id }), { farg: dagOk && S.mynt >= kost ? 'gron' : 'gra', ikon: GR.ikon(dagOk ? 'bygg' : 'las') });
        const rader = wrap(T(h.text), hx - 84 - r.ix).slice(0, 2);
        rader.forEach((s2, j) => skriv(s2, r.ix + 4, ry + (rader.length > 1 ? 15 : 18) + j * 10, { color: ink2 }));
      } else bild(GR.ikon('las'), hx - 14, ry + 4);
    });
    rullaKlar(rr);
  },

  // områdena runt fabriken: skylt, kafé, personalrum och bana 2
  omraden(d) {
    const max = V.H - V.top - V.bot - 40, r = ark(236, Math.min(max, d._h || max), T(['Around the car wash', 'Runt biltvätten']));
    const textB = r.iw - 76, radH = (k) => Math.max(46, 27 + wrap(T(OMR[k].text), textB).length * LINE);
    const summa = OMRORDNING.reduce((s, k) => s + radH(k), 0);
    d._h = summa + 28;
    const rr = rulla(r.ix - 2, r.iy, r.iw + 4, r.h - 28, summa);
    let y = r.iy + rr.dy;
    for (const k of OMRORDNING) {
      const u = OMR[k], h = radH(k), kost = omrKost(k), fri = k === 'bana' && ager('extragata');
      bricka(r.ix - 2, y, r.iw + 4, h - 4, d.markera === k);
      bild(GR.ikon(u.ikon), r.ix + 2, y + 4);
      skriv(T(u.namn), r.ix + 18, y + 5, { color: ink });
      lampor(r.ix + 18, y + 15, fri ? 1 : omr(k), omrMax(k));
      stycke(T(u.text), r.ix + 4, y + 23, textB, { color: ink2 });
      const kx = r.ix + r.iw - 70;
      if (kost == null || fri) skriv(fri ? T(['Owned', 'Köpt']) : T(['Max', 'Max']), kx + 36, y + 16, { align: 'c', color: PAL.filt3 });
      else {
        const kop = () => { if (kopOmr(k)) return H.omrKopt && H.omrKopt(k); if (H.saknas) H.saknas(); if (k === 'bana' && H.banaLas) H.banaLas(); };
        knapp('omr_' + k, kx, y + 10, 70, 22, tal(kost), kop, { farg: S.mynt >= kost ? 'gron' : 'gra', tryckAv: true, ikon: myntIkon(), ljud: null });
      }
      y += h;
    }
    rullaKlar(rr);
  },

  // platserna i Glimmersby
  platser(d) {
    const max = V.H - V.top - V.bot - 40, r = ark(236, Math.min(max, d._h || max), T(['Glimmersby', 'Glimmersby']));
    let y = r.iy;
    const perMin = kedjaPerMin();
    if (glansMarken()) { bild(GR.ikon('glans'), r.ix, y - 1); skriv(T(['{0} Shine Badges: +{1}% coins', '{0} Glansmärken: +{1} % mynt'], glansMarken(), Math.round(glansMarken() * GLANS_PER * 100)), r.ix + 15, y + 1, { color: PAL.gul4 }); y += 13; }
    if (perMin > 0) y += stycke(T(['Your other car washes earn {0} coins a minute.', 'Dina andra biltvättar tjänar {0} mynt i minuten.'], tal(perMin)), r.ix, y, r.iw, { color: PAL.filt3, align: 'c' }) + 4;
    // nästa plats för dyr: en rad med hur många mynt som saknas och ett köp som hjälper (Gyllene skum, annars Myntspann)
    const ni = S.plats + 1, kopRad = ni < PLATSER.length && !platsOppen(ni) && S.mynt < PLATSER[ni].kost ? 34 : 0;
    const franH = franchiseOppen() ? 62 : 0;
    const radY = (i) => i * 58 + (i > ni ? kopRad : 0), totalt = PLATSER.length * 58 + kopRad + franH;
    d._h = y - r.y + totalt + 12;
    const rr = rulla(r.ix - 2, y, r.iw + 4, r.y + r.h - y - 10, totalt);
    PLATSER.forEach((p, i) => {
      const ry = y + rr.dy + radY(i), oppnad = platsOppen(i), har = i === S.plats, nasta = !oppnad && i === S.plats + 1, syns = oppnad || nasta;
      bricka(r.ix - 2, ry, r.iw + 4, 54 + (nasta ? kopRad : 0), har, PAL.filt2);
      skriv(T(p.namn), r.ix + 4, ry + 4, { color: syns ? ink : PAL.ink3 });
      skriv(T(['{0} per wash', '{0} per tvätt'], tal(p.pris)), r.ix + 4, ry + 15, { color: ink2 });
      p.bilar.slice(0, 3).reduce((bx, m) => { const c = syns ? bil(m, 26).c : siluett(m, 26); bild(c, bx, ry + 42 - c.height); return bx + c.width + 3; }, r.ix + 4);
      const hx = r.ix + r.iw;
      if (har) skriv(T(['You are here', 'Du är här']), hx - 2, ry + 4, { align: 'r', color: PAL.filt3 });
      else if (oppnad) knapp('plats_' + i, hx - 64, ry + 14, 64, 22, T(['Go', 'Åk dit']), () => { if (bytPlats(i)) { stang(); if (H.plats) H.plats(i); } }, { farg: 'bla' });
      else if (nasta) {
        const stj = S.stj[S.plats], saknas = p.stj - stj;
        bild(GR.ikon('stjarna'), hx - 88, ry + 3);
        skriv(`${tal(Math.min(stj, p.stj))}/${tal(p.stj)}`, hx - 74, ry + 5, { color: saknas <= 0 ? PAL.filt3 : PAL.ora3 });
        stapel(hx - 88, ry + 15, 86, 5, stj / p.stj, PAL.gul2, PAL.gr2);
        const flyttaHit = () => {
          if (flytta()) { stang(); if (H.flyttat) H.flyttat(S.plats); return; }
          if (H.saknas) H.saknas(saknas > 0 ? T(['Earn {0} more stars first.', 'Samla {0} stjärnor till först.'], saknas) : null);
        };
        knapp('flytta', hx - 88, ry + 24, 86, 22, tal(p.kost), flyttaHit, { farg: kanFlytta() ? 'gron' : 'gra', tryckAv: true, ikon: myntIkon(), ljud: null });
        if (kopRad) {
          const k = ager('gyllene') ? 'myntficka' : 'gyllene';
          skriv(T(['You need {0} more coins', 'Du saknar {0} mynt'], tal(p.kost - S.mynt)), r.ix + 4, ry + 52, { color: PAL.rod2 });
          knapp('plats_kop', r.ix + 2, ry + 63, r.iw - 4, 20, `${T(KOP[k].namn)} · ${pris(k)}`, () => { if (H.mat) H.mat('platser_kop_' + k); if (H.kop) H.kop(k, 'platser'); }, { farg: 'gron', ikon: GR.ikon(k === 'gyllene' ? 'skum' : 'mynt'), ljud: null });
        }
      } else bild(GR.ikon('las'), hx - 14, ry + 4);
    });
    // franchise när Lyxgatan är öppen: sälj kedjan och börja om med Glansmärken
    if (franH) {
      const ry = y + rr.dy + PLATSER.length * 58 + kopRad, n = nyaMarken();
      bricka(r.ix - 2, ry, r.iw + 4, franH - 4, n >= 1, PAL.gul3);
      bild(GR.ikon('glans'), r.ix + 4, ry + 4);
      skriv(T(['Franchise', 'Franchise']), r.ix + 20, ry + 6, { color: ink });
      stycke(n >= 1 ? T(['Sell the chain for {0} Shine Badges: +{1}% coins forever.', 'Sälj kedjan för {0} Glansmärken: +{1} % mynt för alltid.'], n, Math.round(n * GLANS_PER * 100)) : T(['Earn {0} more coins for your first Shine Badge.', 'Tjäna {0} mynt till för ditt första Glansmärke.'], tal(nastaMarkeKvar())), r.ix + 4, ry + 20, r.iw - 76, { color: ink2 });
      knapp('franchise', r.ix + r.iw - 66, ry + 18, 66, 22, T(['Read more', 'Läs mer']), () => ovanpa('franchise'), { farg: n >= 1 ? 'gul' : 'papp' });
    }
    rullaKlar(rr);
  },

  // franchise: vad man får och vad som börjar om, och en knapp som måste tryckas två gånger
  franchise(d) {
    const r = ark(224, d._h || 260, T(['Franchise', 'Franchise']));
    let y = r.iy;
    const n = nyaMarken(), har = glansMarken();
    y += stycke(T(['Sell your chain of car washes to a big company and start over on the Country Road. You get Shine Badges, and every badge gives +10% coins forever.', 'Sälj din kedja av biltvättar till ett stort företag och börja om på Landsvägen. Du får Glansmärken, och varje märke ger +10 % mynt för alltid.']), r.ix, y, r.iw, { color: ink2, align: 'c' }) + 6;
    const ms = T(['+{0} Shine Badges', '+{0} Glansmärken'], n);
    bild(GR.ikon('glans'), V.W / 2 - (textW(ms) + 15) / 2, y + 1);
    skriv(ms, V.W / 2 - (textW(ms) + 15) / 2 + 15, y + 3, { color: n >= 1 ? PAL.gul4 : PAL.ink3 }); y += 16;
    skriv(T(['Coins: +{0}% now, +{1}% after', 'Mynt: +{0} % nu, +{1} % efteråt'], Math.round(har * GLANS_PER * 100), Math.round((har + n) * GLANS_PER * 100)), V.W / 2, y, { align: 'c', color: PAL.filt3 }); y += 12;
    skriv(T(['Next badge: {0} more coins earned', 'Nästa märke: {0} mynt till'], tal(nastaMarkeKvar())), V.W / 2, y, { align: 'c', color: ink2 }); y += 16;
    y += stycke(T(['You keep: everything you bought, the Car Book, the gold pages and the decorations.', 'Du behåller: allt du har köpt, Bilboken, guldsidorna och dekorationerna.']), r.ix, y, r.iw, { color: PAL.filt3 }) + 3;
    y += stycke(T(['You start over: places, halls, staff and coins (you get 1,000 to start with).', 'Du börjar om: platser, hallar, personal och mynt (du får 1 000 att börja med).']), r.ix, y, r.iw, { color: PAL.rod2 }) + 8;
    const saker = !!d.saker;
    knapp('salj', r.ix, y, r.iw, 24, n < 1 ? T(['No badges yet', 'Inga märken än']) : saker ? T(['Tap again to sell', 'Tryck igen för att sälja']) : T(['Sell the chain', 'Sälj kedjan']), () => {
      if (n < 1) return;
      if (!saker) { d.saker = true; if (H.mat) H.mat('franchise_tryck'); return; }
      if (H.franchise) H.franchise();
    }, { farg: n < 1 ? 'gra' : saker ? 'rod' : 'ora', tryckAv: n < 1 });
    y += 28;
    d._h = y - r.y + 8;
  },

  // Bilboken: sex bilar per sida
  bok(d) {
    const r = ark(236, 304, T(['Car Book', 'Bilboken']));
    const nr = d.sida || 0, sida = SIDOR[nr], spalt = Math.floor((r.iw - 4) / 2), guld = !!sida.guld;
    // guldsidorna: en per plats, med platsens bilar i guld (bara de som tvättats där räknas)
    const har = (m) => (guld ? iGuld(sida.plats, m) : iBoken(m)), antal = (m) => (guld ? S.guld[`${sida.plats}:${m}`] : S.bok[m]);
    const oppen = !guld || platsOppen(sida.plats);
    if (guld) { bild(GR.ikon('glans'), V.W / 2 - textW(T(['Gold: {0}', 'Guld: {0}'], T(PLATSER[sida.plats].namn))) / 2 - 15, r.iy - 2); }
    skriv(guld ? T(['Gold: {0}', 'Guld: {0}'], T(PLATSER[sida.plats].namn)) : T(sida.namn), V.W / 2, r.iy, { align: 'c', color: guld ? PAL.gul4 : ink });
    skriv(`${sida.bilar.filter(har).length}/${sida.bilar.length}`, V.W / 2, r.iy + 11, { align: 'c', color: ink2 });
    sida.bilar.forEach((m, i) => {
      const fx = r.ix + (i % 2) * (spalt + 4), fy = r.iy + 24 + (i >> 1) * 52, ja = har(m);
      rect(fx, fy, spalt, 48, guld ? PAL.gul3 : PAL.kontur);
      rect(fx + 1, fy + 1, spalt - 2, 46, ja ? (guld ? PAL.gul0 : PAL.vit) : PAL.gr2);
      rect(fx + 1, fy + 33, spalt - 2, 1, ja ? PAL.gr2 : PAL.gr3);
      const L = Math.min(spalt - 10, langdLiten(m) + 10), c = ja ? bil(m, L, guld ? 'guld' : null).c : siluett(m, L);
      bild(c, fx + ((spalt - c.width) >> 1), fy + 32 - c.height);
      skriv(ja ? T(BILAR[m].namn) : '???', fx + spalt / 2, fy + 36, { align: 'c', color: ja ? ink : PAL.ink3 });
      if (BILAR[m].special) bild(GR.ikon('stjarna'), fx + 2, fy + 2);
      if (ja) skriv('×' + antal(m), fx + spalt - 3, fy + 3, { align: 'r', color: ink2 });
      // guldbilen glittrar: tre kors som tänds i tur och ordning
      if (ja && guld) for (let k = 0; k < 3; k++) {
        if ((Math.floor(performance.now() / 300) + k + i) % 3) continue;
        const gx = fx + 10 + ((k * 37 + i * 11) % (spalt - 20)), gy = fy + 8 + ((k * 13 + i * 7) % 18);
        rect(gx - 1, gy, 3, 1, PAL.vit); rect(gx, gy - 1, 1, 3, PAL.vit);
      }
    });
    const klar = S.sidor[nr];
    let belo;
    if (guld && !oppen) belo = T(['Opens when you move to {0}.', 'Öppnas när du flyttar till {0}.'], T(PLATSER[sida.plats].namn));
    else if (guld) belo = T(['Golden cars are rare and pay double. Full page: {0} for your factory.', 'Guldbilar är sällsynta och betalar dubbelt. Full sida: {0} till fabriken.'], T(DEKOR[sida.pris.dekor]));
    else belo = sida.pris.typ === 'borste'
      ? T(['Full page: the Golden Brush (+20% tips).', 'Full sida: Gyllene borsten (+20 % dricks).'])
      : T(['Full page: {0} coins.', 'Full sida: {0} mynt.'], tal(sida.pris.mynt));
    stycke(klar ? T(['Page complete! Reward collected.', 'Sidan är full! Belöningen är din.']) : belo, r.ix, r.y + r.h - 58, r.iw, { color: klar ? PAL.filt3 : guld && !oppen ? PAL.ink3 : PAL.ora3, align: 'c' });
    const tred = Math.floor((r.iw - 8) / 3), by = r.y + r.h - 32;
    knapp('bok_bak', r.ix, by, tred, 22, '<', () => { d.sida = (nr + SIDOR.length - 1) % SIDOR.length; }, { farg: 'papp' });
    skriv(`${nr + 1}/${SIDOR.length}`, V.W / 2, by + 7, { align: 'c', color: ink2 });
    knapp('bok_fram', r.ix + r.iw - tred, by, tred, 22, '>', () => { d.sida = (nr + 1) % SIDOR.length; }, { farg: 'papp' });
  },

  // butiken: köpen i App Store. Startpaketet först när klockan går, sedan det som gör mest för spelet; det köpta sist
  butik(d) {
    const bredd = Math.min(236, V.W - 18), inre = bredd - 8, textB = inre - 92;
    const klocka = (H.startKvar && H.startKvar()) || 0;
    const radH = (k) => (CHIPS[k] ? 46 : Math.max(46, wrap(kopText(k), textB).length * LINE + 24));
    const bas = klocka ? ['startpaket', 'gyllene', 'extragata', 'personalpaket', 'allt', 'lyxbox', 'myntficka'] : ['gyllene', 'extragata', 'personalpaket', 'allt', 'startpaket', 'lyxbox', 'myntficka'];
    const ordning = bas.filter((k) => KOP[k]).sort((a, b) => Number(ager(a)) - Number(ager(b)));
    const fot = T(['No subscriptions and no ads. Everything can be earned with coins from normal play; purchases only make the road shorter.', 'Inga prenumerationer och ingen reklam. Allt går att tjäna ihop med mynt från vanligt spel; köpen gör bara vägen kortare.']);
    const innehall = ordning.reduce((s, k) => s + radH(k) + 4, 0) + 30 + wrap(fot, inre).length * LINE;
    const r = ark(bredd, Math.min(V.H - V.top - V.bot - 36, innehall + 34), T(['Shop', 'Butik']));
    const rr = rulla(r.ix - 2, r.iy + 4, r.iw + 4, r.h - 28, innehall);
    let y = r.iy + 4 + rr.dy;
    for (const k of ordning) {
      const p = KOP[k], ag = ager(k), h = radH(k);
      const lyft = !ag && (d.markera === k || p.basta || (k === 'startpaket' && klocka));
      rect(r.ix - 2, y, r.iw + 4, h, PAL.kontur);
      rect(r.ix - 1, y + 1, r.iw + 2, h - 2, lyft ? PAL.gul0 : PAL.vit);
      rect(r.ix - 1, y + 1, 3, h - 2, lyft ? PAL.gul2 : PAL.tra2);
      bild(kopIkon(k), r.ix + 4, y + 4);
      skriv(T(p.namn), r.ix + 20, y + 4, { color: ink });
      let lapp = null;
      if (k === 'startpaket' && klocka) lapp = T(['{0} left', '{0} kvar'], timmar(klocka).replace(/ \d+ min$/, ''));
      else if (p.basta) lapp = T(['Best value', 'Bäst värde']);
      else if (p.popular) lapp = T(['Popular', 'Populärast']);
      else if (k === 'lyxbox' && S.dag.n >= 3) lapp = T(['New', 'Nytt']);
      if (lapp && !ag) { const lw = textW(lapp) + 6, lx = r.ix + r.iw - lw; rect(lx, y + 3, lw, 10, PAL.rod2); skriv(lapp, lx + lw / 2, y + 4, { align: 'c', color: PAL.vit }); }
      if (CHIPS[k]) CHIPS[k]().reduce((cx, [ik, s]) => cx + chip(cx, y + 18, ik, s) + 3, r.ix + 20);
      else stycke(kopText(k), r.ix + 20, y + 16, textB, { color: ink2 });
      knapp('kop_' + k, r.ix + r.iw - 66, y + h - 26, 66, 22, ag ? T(['Owned', 'Köpt']) : pris(k), () => H.kop && H.kop(k, 'butik'), { farg: ag ? 'gra' : 'gron', av: ag, ljud: null });
      y += h + 4;
    }
    knapp('aterstall', r.ix, y + 2, r.iw, 22, T(['Restore purchases', 'Återställ köp']), () => H.aterstall && H.aterstall(), { farg: 'papp' });
    stycke(fot, r.ix, y + 30, r.iw, { color: PAL.gr4, align: 'c' });
    rullaKlar(rr);
  },

  // dagens gåva: sju dagar som parkeringsrutor
  gava(d, t) {
    const r = ark(226, 250, T(['Daily gift', 'Dagens gåva']));
    const idag = S.gava.i % 7, kan = gavaKlar(), rw = Math.floor((r.iw - 6) / 4), rh = 48;
    for (let i = 0; i < GAVOR.length; i++) {
      const gv = GAVOR[i], rad2 = i >= 4, gx = r.ix + (i % 4) * (rw + 2) + (rad2 ? rw >> 1 : 0), gy = r.iy + (rad2 ? rh + 4 : 0);
      const denna = i === idag, tagen = i < idag;
      rect(gx, gy, rw, rh, PAL.kontur);
      rect(gx + 1, gy + 1, rw - 2, rh - 2, denna && kan ? PAL.gul0 : tagen ? PAL.gr2 : PAL.vit);
      rect(gx + 1, gy + 1, rw - 2, 10, tagen ? PAL.sten1 : PAL.tra3);
      skriv(T(['Day {0}', 'Dag {0}'], i + 1), gx + rw / 2, gy + 3, { align: 'c', color: PAL.vit });
      const ik = GR.ikon(gv.stor ? 'gava' : 'mynt');
      bild(ik, gx + ((rw - ik.width) >> 1), gy + 15);
      skriv(tal(Math.round(gv.mynt * (1 + S.plats * 0.5))), gx + rw / 2, gy + 30, { align: 'c', color: ink });
      if (gv.stj) skriv(`+${gv.stj}*`, gx + rw / 2, gy + 39, { align: 'c', color: PAL.gul4 });
      if (tagen) bild(GR.ikon('bock'), gx + rw - 13, gy + 12);
      if (denna && kan && Math.floor(t * 3) % 2) { rect(gx, gy, rw, 2, PAL.ora2); rect(gx, gy + rh - 2, rw, 2, PAL.ora2); rect(gx, gy, 2, rh, PAL.ora2); rect(gx + rw - 2, gy, 2, rh, PAL.ora2); }
    }
    const sv = svitNu();
    let y = r.iy + 2 * (rh + 4) + 4;
    skriv(T(['Streak: {0} days · +{1}% coins', 'Svit: {0} dagar · +{1} % mynt'], sv, Math.min(100, Math.max(0, sv - 1) * 10)), r.ix, y, { color: ink });
    y += 12;
    stycke(T(['A new gift waits every day you open the car wash. A missed day is forgiven.', 'En ny gåva väntar varje dag du öppnar biltvätten. En missad dag förlåts.']), r.ix, y, r.iw, { color: ink2 });
    const ta = () => { if (!kan) return; stang(); if (H.gava) H.gava(); };
    knapp('ta_gava', r.ix, r.y + r.h - 36, r.iw, 26, kan ? T(['Take it', 'Ta den']) : T(['Come back tomorrow', 'Kom tillbaka i morgon']), ta, { farg: kan ? 'ora' : 'gra', av: !kan, ljud: null });
  },

  // det personalen tvättade medan spelaren var borta
  bort(d) {
    const res = d.res, h = Math.floor(res.sek / 3600), m = Math.floor(res.sek / 60) % 60;
    let forst;
    if (res.antal) forst = T(['You were away for {0} h {1} min. Your staff washed {2} cars.', 'Du var borta i {0} h {1} min. Personalen tvättade {2} bilar.'], h, m, res.antal);
    else if (res.folk) forst = T(['You were away for {0} h {1} min.', 'Du var borta i {0} h {1} min.'], h, m);
    else forst = T(['You were away for {0} h {1} min.', 'Du var borta i {0} h {1} min.'], h, m);
    let kedja = res.kedja ? T(['Your other car washes earned {0}.', 'Dina andra biltvättar tjänade {0}.'], tal(res.kedja)) : '';
    if (res.formanKop) kedja = (kedja ? kedja + ' ' : '') + T(['Your foremen bought {0} things for the halls.', 'Förmännen köpte {0} saker till hallarna.'], res.formanKop);
    const textH = wrap(forst, 196).length * LINE + (kedja ? wrap(kedja, 196).length * LINE + 4 : 0);
    // från dag 3 och högst en gång om dagen: vad Gyllene skum (dubbla mynt) hade gett, med köpknapp under Ta emot
    if (d.skum == null) {
      d.skum = res.summa > 0 && S.dag.n >= 3 && !ager('gyllene') && S.erbj.skumDag !== idag();
      if (d.skum) { S.erbj.skumDag = idag(); spara(); if (H.mat) H.mat('kassa_skum_visad'); }
    }
    const skumH = d.skum ? 40 : 0;
    const r = ark(212, 98 + textH + skumH, T(['The till is full!', 'Kassan är full!']), { stang: false });
    let y = r.iy + 2;
    y += stycke(forst, r.ix, y, r.iw, { color: ink, align: 'c' }) + 4;
    if (res.summa) y += storSumma(res.summa, y);
    if (kedja) stycke(kedja, r.ix, y, r.iw, { color: PAL.filt3, align: 'c' });
    const by = r.y + r.h - 31 - skumH;
    knapp('bort_ok', r.ix + 26, by, r.iw - 52, 22, T(['Collect', 'Ta emot']), stang, { farg: 'gul' });
    if (d.skum) {
      const s = T(['With Golden Foam it would have been +{0}', 'Med Gyllene skum hade det blivit +{0}'], tal(res.summa * 2));
      const kw = 54, sy = by + 30;
      const rad = wrap(s, r.iw - kw - 6);
      rad.forEach((t2, i) => skriv(t2, r.ix, sy + (rad.length > 1 ? -2 : 4) + i * 10, { color: PAL.ora3 }));
      knapp('bort_skum', r.ix + r.iw - kw, sy, kw, 20, pris('gyllene'), () => { if (H.mat) H.mat('kassa_skum_tryck'); stang(); if (H.kop) H.kop('gyllene', 'kassa'); }, { farg: 'gron', ljud: null });
    }
  },

  // dagens mål är nått
  dagklar(d, t) {
    const r = ark(212, 170, T(['Day {0} done!', 'Dag {0} klar!'], d.n), { stang: false });
    bubblor(r, t);
    let y = r.iy + 2;
    y += stycke(T(['You washed {0} cars today. The town is talking about your car wash!', 'Du tvättade {0} bilar i dag. Hela stan pratar om din biltvätt!'], d.bilar), r.ix, y, r.iw, { color: ink, align: 'c' }) + 6;
    y += storSumma(d.mynt, y);
    skriv(T(['+{0} stars', '+{0} stjärnor'], d.stj), V.W / 2, y, { align: 'c', color: PAL.gul4 });
    skriv(T(['Next goal: {0} cars', 'Nästa mål: {0} bilar'], d.nasta), V.W / 2, y + 12, { align: 'c', color: ink2 });
    okKnapp('dag_ok', r, T(['Next day', 'Nästa dag']), () => { stang(); if (d.sedan) d.sedan(); });
  },

  // kvittot för en specialbil eller en ny bil i Bilboken
  nybil(d) {
    const c = bil(d.modell, Math.min(110, langdLiten(d.modell) * 3)).c;
    const r = ark(212, 122 + c.height, d.titel, { stang: false });
    bild(c, V.W / 2 - (c.width >> 1), r.iy + 4);
    rect(r.ix + 10, r.iy + 5 + c.height, r.iw - 20, 1, PAL.gr2);
    stycke(d.text, r.ix, r.iy + c.height + 10, r.iw, { color: ink, align: 'c' });
    okKnapp('nybil_ok', r, T(['Nice!', 'Toppen!']), () => { stang(); if (d.sedan) d.sedan(); });
  },

  // kompisarna och koden
  vanner(d) {
    const r = ark(230, 294, T(['Friends', 'Kompisar']));
    const kod = String((H.minKod && H.minKod()) || '······');
    skriv(T(['Your friend code', 'Din kompiskod']), V.W / 2, r.iy, { align: 'c', color: ink2 });
    rect(r.ix + 30, r.iy + 9, r.iw - 60, 19, PAL.gul1); rect(r.ix + 30, r.iy + 9, r.iw - 60, 1, PAL.gul0);
    skriv(kod.replace(/(\d{3})(\d{3})/, '$1 $2'), V.W / 2, r.iy + 12, { align: 'c', color: PAL.kontur, scale: 2 });
    const halv = (r.iw >> 1) - 2;
    knapp('bjud', r.ix, r.iy + 33, halv, 22, T(['Invite', 'Bjud in']), () => H.bjudIn && H.bjudIn(), { farg: 'gron', ikon: GR.ikon('dela') });
    knapp('laggtill', r.ix + halv + 4, r.iy + 33, halv, 22, T(['Add code', 'Lägg till']), () => ovanpa('kod', { s: '' }), { farg: 'papp' });
    let y = r.iy + 62;
    const lista = (H.vanLista && H.vanLista()) || [];
    if (!lista.length) stycke(T(['No friends yet. Share your code and see who washes the most cars this week.', 'Inga kompisar än. Dela din kod, så ser du vem som tvättar flest bilar den här veckan.']), r.ix, y, r.iw, { color: ink2, align: 'c' });
    lista.slice(0, 7).forEach((v) => {
      bricka(r.ix - 2, y, r.iw + 4, 20, false, v.inne ? PAL.filt2 : PAL.gr3);
      skriv(v.namn, r.ix + 6, y + 6, { color: ink });
      skriv(T(['Place {0}', 'Plats {0}'], v.rang || 1), r.ix + r.iw - 2, y + 6, { align: 'r', color: v.idag ? PAL.filt3 : PAL.gr4 });
      y += 22;
    });
    const nollstall = () => { if (d.bek) { d.bek = false; if (H.nollstall) H.nollstall(); } else d.bek = true; };
    knapp('topp_v', r.ix, r.y + r.h - 54, halv, 18, T(['Top list', 'Topplista']), () => ovanpa('topp'), { farg: 'gul', ikon: GR.ikon('topp') });
    knapp('nollstall', r.ix + halv + 4, r.y + r.h - 54, halv, 18, d.bek ? T(['Tap again', 'Tryck igen']) : T(['New code', 'Ny kod']), nollstall, { farg: d.bek ? 'ora' : 'gra' });
    knapp('fler_v', r.ix, r.y + r.h - 32, r.iw, 22, T(['More games from 8bitcat', 'Fler spel från 8bitcat']), () => ovanpa('fler'), { farg: 'bla', ikon: GR.ikon('fler') });
  },
  // knappsatsen för en kompis kod, som på en betalautomat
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
  // veckans topplista
  topp() {
    const r = ark(230, 294, T(['Weekly top list', 'Veckans topplista']));
    const lista = H.topp && H.topp();
    let y = r.iy;
    y += stycke(T(['Most cars washed this week.', 'Flest tvättade bilar den här veckan.']), r.ix + 4, y, r.iw - 8, { color: ink2, align: 'c' }) + 2;
    // veckopotten: topp 3 när veckan är slut får Guldborste-pokalen
    bild(GR.ikon('topp'), r.ix, y);
    const potH = stycke(T(['Weekly prize: the top 3 when the week ends win the Golden Brush Trophy for their factory.', 'Veckans pris: de tre bästa när veckan är slut får Guldborste-pokalen till fabriken.']) + (S.pokaler.length ? ' ' + T(['You have {0}.', 'Du har {0}.'], S.pokaler.length) : ''), r.ix + 15, y, r.iw - 15, { color: PAL.gul4 });
    y += Math.max(14, potH) + 4;
    if (!lista) { skriv(T(['Loading…', 'Hämtar …']), V.W / 2, y + 10, { align: 'c', color: PAL.gr4 }); return; }
    const rader = (lista.topp || []).slice(0, 10);
    for (const e of rader) {
      bricka(r.ix - 2, y, r.iw + 4, 17, e.jag, e.plats <= 3 ? PAL.gul2 : PAL.tra2);
      skriv(e.plats + '.', r.ix + 4, y + 5, { color: ink2 });
      skriv(e.namn, r.ix + 20, y + 5, { color: ink });
      skriv(T(['{0} cars', '{0} bilar'], e.lager), r.ix + r.iw - 2, y + 5, { align: 'r', color: PAL.filt3 });
      y += 18;
    }
    if (!rader.length) y += stycke(T(['Nobody is on the list this week yet. Wash a car and be first!', 'Ingen står på listan den här veckan än. Tvätta en bil och bli först!']), r.ix, y, r.iw, { color: ink2, align: 'c' });
    if (lista.min) skriv(T(['You: place {0} of {1}', 'Du: plats {0} av {1}'], lista.min.plats, lista.antal), V.W / 2, y + 4, { align: 'c', color: PAL.ora3 });
    if (lista.cachad) skriv(T(['(offline)', '(utan nät)']), V.W / 2, r.y + r.h - 22, { align: 'c', color: PAL.gr4 });
  },

  // menyn: pausar spelet och samlar inställningarna i en lista med reglage
  install() {
    const r = ark(226, 284, T(['Menu', 'Meny']));
    let y = r.iy;
    knapp('in_fortsatt', r.ix, y, r.iw, 22, T(['Continue', 'Fortsätt']), stang, { farg: 'gron' });
    y += 27;
    // tre reglage på var sin rad: på/av som en strömbrytare
    const reglage = [
      ['m', T(['Music', 'Musik']), S.ljud.musik > 0, () => H.vaxlaMusik && H.vaxlaMusik()],
      ['l', T(['Sound', 'Ljud']), S.ljud.ljud > 0, () => H.vaxlaLjud && H.vaxlaLjud()],
      ['n', T(['Notifications', 'Notiser']), !!(H.notisPa && H.notisPa()), () => H.vaxlaNotis && H.vaxlaNotis()],
    ];
    for (const [id, namn, pa, f] of reglage) {
      bricka(r.ix - 2, y, r.iw + 4, 19, false, pa ? PAL.filt2 : PAL.sten2);
      skriv(namn, r.ix + 6, y + 5, { color: ink });
      const sx = r.ix + r.iw - 26;
      rect(sx, y + 3, 24, 11, PAL.kontur); rect(sx + 1, y + 4, 22, 9, pa ? PAL.filt2 : PAL.sten2);
      rect(pa ? sx + 12 : sx + 1, y + 4, 11, 9, PAL.vit); rect(pa ? sx + 12 : sx + 1, y + 12, 11, 1, PAL.gr3);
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

  // ett erbjudande på ett köp
  erbjudande(d) {
    const p = KOP[d.k];
    const r = ark(220, 216, T(['Special offer', 'Erbjudande']));
    rect(r.ix + r.iw / 2 - 11, r.iy - 2, 22, 18, PAL.gul0);
    bild(kopIkon(d.k), V.W / 2 - 6, r.iy);
    skriv(T(p.namn), V.W / 2, r.iy + 19, { align: 'c', color: ink });
    let y = r.iy + 31;
    if (d.skal) y += stycke(d.skal, r.ix, y, r.iw, { color: PAL.ora3, align: 'c' }) + 3;
    stycke(kopText(d.k), r.ix, y, r.iw, { color: ink2, align: 'c' });
    if (d.kvar) skriv(T(['Offer ends in {0}', 'Erbjudandet slutar om {0}'], timmar(d.kvar())), V.W / 2, r.y + r.h - 70, { align: 'c', color: PAL.rod2 });
    knapp('erbj_kop', r.ix, r.y + r.h - 58, r.iw, 24, pris(d.k), () => H.kop && H.kop(d.k, 'erbjudande'), { farg: 'gron', ljud: null });
    knapp('erbj_nej', r.ix, r.y + r.h - 30, r.iw, 20, T(['Not now', 'Inte nu']), stang, { farg: 'papp' });
  },
  // spelets egen fråga före Apples notisfråga
  notis() {
    const r = ark(218, 154, T(['Notifications?', 'Notiser?']), { stang: false });
    stycke(T(['Want a note when the till is full and today\'s special car is waiting? Friends can also cheer you on.', 'Vill du få veta när kassan är full och dagens specialbil väntar? Kompisar kan också heja på dig.']), r.ix, r.iy + 2, r.iw, { color: ink2, align: 'c' });
    knapp('notis_ja', r.ix, r.y + r.h - 58, r.iw, 24, T(['Yes please', 'Ja tack']), () => { stang(); if (H.notisJa) H.notisJa(); }, { farg: 'gron' });
    knapp('notis_nej', r.ix, r.y + r.h - 30, r.iw, 20, T(['Not now', 'Inte nu']), () => { stang(); if (H.notisNej) H.notisNej(); }, { farg: 'papp' });
  },
  beloning(d, t) {
    const ik = d.bild || GR.ikon(d.ikon || 'mynt'), txt = d.text || '';
    const r = ark(206, 80 + ik.height + wrap(txt, 190).length * LINE, d.titel || T(['Reward!', 'Belöning!']), { stang: false });
    bubblor(r, t);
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
