// Roller Coaster Builder – fabriken: kartan uppifrån och bilarnas väg genom den.
// Bilarna kommer på gatan överst, svänger ner i infarten och köar. Vid rödljuset framför Tvätthallen väntar de tills
// hallen är ledig; sedan kör de genom hallarna en i taget (varje hall tar en bil per bana), stannar vid rödljuset
// framför nästa hall om den är upptagen, betalar i kassan och kör ut på gatan längst ner.
// Allt mäts i bildpunkter. En ruta = 16. Kartan är 224 bred; banan 1 går i x = 84 och bana 2 i x = 140.
import { BILAR, PLATSER, HALLAR, KO_MAX, HJALP, GULD_CHANS } from './data.js';
import { S, hallar, nastaHall, banor, kundFaktor, talamod, hallSek, specialIdag, lerdagNu } from './lager.js';

export const K = {
  W: 224, VAG: 40, KO_STEG: 46, HALL_H: 68, BLOCK: 112, KASSA_H: 56,
  BANA: [84, 140], BRED: 24,
};
// var allt ligger: räknas om när en hall byggs eller bana 2 öppnas
export const L = { h0: 0, rader: [], kassa: 0, utfart: 0, H: 0, nyckel: '' };
export function layout() {
  const byggda = hallar(), nasta = nastaHall(), rader = byggda.length + (nasta ? 1 : 0);
  const nyckel = `${byggda.join(',')}|${nasta}|${banor()}|${S.plats}`;
  if (nyckel === L.nyckel) return L;
  L.nyckel = nyckel;
  L.h0 = K.VAG + 3 * K.KO_STEG + 6;                       // Tvätthallens överkant
  L.rader = [];
  for (let i = 0; i < rader; i++) {
    const id = i < byggda.length ? byggda[i] : nasta, y = L.h0 + i * K.BLOCK;
    L.rader.push({ id, y, byggd: i < byggda.length, mitt: y + 12 + 28, gap: y + K.HALL_H + 22 });
  }
  L.kassa = L.h0 + rader * K.BLOCK;
  L.utfart = L.kassa + K.KASSA_H;
  L.H = L.utfart + 40;
  // stationerna per bana: väntplatsen vid första ljuset, sedan hall och väntplats om vartannat, sist kassan
  F.banor = [0, 1].slice(0, banor()).map((b) => {
    const gammal = F.banor[b];
    const st = [{ typ: 'ljus', y: L.h0 - 24, hall: byggda[0] }];
    L.rader.forEach((r, i) => {
      if (!r.byggd) return;
      st.push({ typ: 'hall', y: r.mitt, hall: r.id, rad: i });
      st.push({ typ: 'vant', y: r.gap, hall: byggda[i + 1] || null });
    });
    st.pop();                                              // sista väntplatsen behövs inte, kassan kommer efter
    st.push({ typ: 'kassa', y: L.kassa + 28 });
    st.forEach((s) => { s.bil = null; });
    // bilar som redan står i banan får behålla sin plats om stationen finns kvar
    if (gammal) for (const s of gammal.st) if (s.bil) { const ny = st.find((x) => x.typ === s.typ && x.hall === s.hall && x.y === s.y) || st.find((x) => !x.bil && x.typ === 'kassa'); if (ny && !ny.bil) { ny.bil = s.bil; s.bil.st = st.indexOf(ny); } }
    return { x: K.BANA[b], st };
  });
  return L;
}

// ---------- tillståndet medan appen är öppen ----------
export const F = { bilar: [], ko: [], banor: [], nasta: 1.2, paus: false, gick: 0, tid: 0 };
let H = {};
export const fabrikHandelser = (h) => { H = h; };
let nr = 0;
const FART = 48, GATFART = 60;

function nyBil(special = false) {
  const p = PLATSER[S.plats];
  let modell = p.bilar[Math.floor(Math.random() * p.bilar.length)];
  if (special) modell = specialIdag().modell;
  const m = BILAR[modell], guld = !special && S.tvattade >= 30 && Math.random() < GULD_CHANS;
  return { id: ++nr, modell, special, guld, x: -30, y: KOFIL, rikt: 'hoger', vag: [], fas: 'ko', bana: -1, st: -1, arbete: 0, klar: false,
    lera: lerdagNu() ? Math.max(m.lera, 0.8) : m.lera, skum: 0, vat: 0, glans: 0, vantat: 0, talamod: talamod() * (0.85 + Math.random() * 0.3), arg: false, t: 0, hjalp: 0 };
}
// guiden: en bestämd första bil (den leriga pickupen) som inte tröttnar
export function forstaKund() { const b = nyBil(); b.modell = 0; b.lera = BILAR[0].lera; b.talamod = 1e9; F.ko.push(b); F.bilar.push(b); return b; }
export const koLangd = () => F.ko.length;

// gatan har två filer: kön och bilarna som svänger in i den nedre, de som kör förbi i den övre
const KOFIL = 25, FORBIFIL = 11;
const langd = (b) => (b ? Math.round(36 * Math.sqrt(BILAR[b.modell].f)) + (BILAR[b.modell].typ === 'limo' ? 6 : 0) + 2 : 40);
// köplatserna: först infarten (två platser ovanför ljuset), sedan gatan åt vänster
function koPlats(i) {
  const fram = L.h0 - 24 - K.KO_STEG;
  if (i < 2) return { x: K.BANA[0], y: fram - i * K.KO_STEG, rikt: 'ner' };
  // på gatan: bil efter bil med 5 bildpunkters lucka, efter hur långa de är (bussen tar mer plats än minibilen)
  let kant = K.BANA[0] - 16, x = kant;
  for (let j = 2; j <= i; j++) { const l = langd(F.ko[j]); x = kant - l / 2; kant = x - l / 2 - 5; }
  return { x: Math.round(x), y: KOFIL, rikt: 'hoger' };
}
// en väg till (x, y): på gatan kör bilen först i sidled, i infarten och fabriken rakt ner
function vagTill(b, x, y) {
  const v = [];
  if (b.y < K.VAG && y >= K.VAG) v.push([x, KOFIL]);
  else if (Math.abs(b.x - x) > 1 && Math.abs(b.y - y) > 1 && y > K.VAG) v.push([x, b.y + Math.min(20, Math.max(0, y - b.y) * 0.5)]);
  v.push([x, y]);
  b.vag = v;
}
const SVANG = 7;   // bildpunkter före och efter ett hörn som bilen står snett
function kor(b, dt) {
  const mal = b.vag[0];
  if (!mal) return true;
  const dx = mal[0] - b.x, dy = mal[1] - b.y, d = Math.hypot(dx, dy), v = (b.y < K.VAG ? GATFART : FART) * dt;
  if (Math.abs(dx) > Math.abs(dy) * 1.2) b.rikt = 'hoger'; else if (dy > 0.5) b.rikt = 'ner';
  // svängen: nära ett hörn där vägen byter riktning (åt höger ↔ ner) står bilen snett, 45°
  const nasta = b.vag[1], horn = (a0, a1) => a0 && a1 && (Math.abs(a0[0]) > 1) !== (Math.abs(a1[0]) > 1) && (Math.abs(a0[1]) > 1) !== (Math.abs(a1[1]) > 1);
  const svanger = nasta && horn([dx, dy], [nasta[0] - mal[0], nasta[1] - mal[1]]);
  if (svanger && d < SVANG) b.rikt = 'diag';
  else if (b.diagKvar > 0) { b.rikt = 'diag'; b.diagKvar -= v; }
  if (d <= v) {
    if (svanger) b.diagKvar = SVANG;
    b.x = mal[0]; b.y = mal[1]; b.vag.shift();
    if (!b.vag.length && b.rikt === 'diag') { b.diagKvar = 0; b.rikt = Math.abs(dx) > Math.abs(dy) ? 'hoger' : 'ner'; }   // stannar aldrig snett
    return b.vag.length === 0;
  }
  b.x += dx / d * v; b.y += dy / d * v;
  return false;
}
// bilens utseende följer hallen den står i (p = 0 → 1)
function vard(b, hall, p) {
  const skolj = hallar().includes('skolj');
  if (hall === 'tvatt') { b.lera = BILAR[b.modell].lera * (1 - p); b.skum = Math.min(1, p * 2.2) * (skolj ? 1 : Math.min(1, (1 - p) * 2.5)); if (!skolj) b.vat = p > 0.7 ? 1 : 0; }
  else if (hall === 'skolj') { b.skum = 1 - p; b.vat = Math.max(b.vat, Math.min(1, p * 1.5)); b.lera = 0; }
  else if (hall === 'tork') b.vat = 1 - p;
  else if (hall === 'puts') b.glans = Math.max(b.glans, 0.5 * p);
  else if (hall === 'vax') b.glans = Math.max(b.glans, 0.5 + 0.5 * p);
}
// ett tryck på bilen i en hall: spelaren hjälper till
export function hjalp(b) {
  if (!b || b.fas !== 'jobb') return false;
  b.arbete = Math.min(1, b.arbete + HJALP); b.hjalp = 0.25;
  // kundönskemålet: trycker spelaren på bilen i hallen den önskade, blir önskan uppfylld
  const st = b.bana >= 0 && F.banor[b.bana] && F.banor[b.bana].st[b.st];
  if (b.onskan && !b.onskOk && st && st.hall === b.onskan) { b.onskOk = true; H.onskan?.(b); }
  return true;
}

export function uppdatera(dt, o = {}) {
  layout();
  F.tid += dt;
  // nya kunder på gatan
  if (!F.paus) {
    F.nasta -= dt;
    if (F.nasta <= 0) {
      F.nasta = (PLATSER[S.plats].takt / kundFaktor()) * (0.7 + Math.random() * 0.6);
      const sp = specialIdag(), harSp = F.bilar.some((b) => b.special);
      const b = nyBil(!sp.klar && !harSp && S.tvattade >= 3 && Math.random() < 0.25);
      // var sjätte kund ungefär har ett önskemål om en av de byggda hallarna (från bil 8 och två hallar)
      const byggda = hallar();
      if (!b.special && S.tvattade >= 8 && byggda.length >= 2 && Math.random() < 0.17) { b.onskan = byggda[Math.floor(Math.random() * byggda.length)]; H.nyOnskan?.(b); }
      if (F.ko.length >= KO_MAX) { b.fas = 'forbi'; b.y = FORBIFIL; b.vag = [[K.W + 40, FORBIFIL]]; F.gick++; S.gick++; H.full?.(b); }
      else F.ko.push(b);
      F.bilar.push(b);
    }
  }
  // kön: tålamodet och platserna
  for (const b of F.ko) { if (!b.special) b.vantat += dt; }
  const arga = F.ko.filter((b, i) => i >= 2 && b.vantat > b.talamod && b.y < K.VAG);
  for (const b of arga) { F.ko.splice(F.ko.indexOf(b), 1); b.fas = 'forbi'; b.arg = true; b.vag = [[b.x + 12, FORBIFIL], [K.W + 40, FORBIFIL]]; F.gick++; S.gick++; H.gick?.(b); }
  F.ko.forEach((b, i) => {
    const p = koPlats(i);
    const sista = b.vag[b.vag.length - 1];
    if (!sista || sista[0] !== p.x || sista[1] !== p.y) { if (Math.abs(b.x - p.x) > 0.5 || Math.abs(b.y - p.y) > 0.5) vagTill(b, p.x, p.y); }
  });
  // den främsta i kön kör fram till ljuset i en ledig bana
  if (F.ko.length && !o.stopp) {
    // banan med ledig väntplats och minst bilar i, så att bana 2 får bilar medan bana 1 är upptagen (inte alltid bana 1)
    const last = (ba) => ba.st.reduce((n, st) => n + (st.bil ? 1 : 0), 0) + (ba.st[1] && ba.st[1].bil ? 0.5 : 0);
    const b = F.ko[0], bana = F.banor.filter((ba) => !ba.st[0].bil).sort((x, y) => last(x) - last(y))[0];
    if (bana && b.y >= K.VAG && Math.abs(b.y - koPlats(0).y) < 2) {
      F.ko.shift(); b.fas = 'bana'; b.bana = F.banor.indexOf(bana); b.st = 0; bana.st[0].bil = b; vagTill(b, bana.x, bana.st[0].y);
    }
  }
  // banorna: bakifrån och framåt så att en plats som blir ledig kan tas samma bildruta
  for (const bana of F.banor) {
    for (let i = bana.st.length - 1; i >= 0; i--) {
      const s = bana.st[i], b = s.bil;
      if (!b) continue;
      const framme = !b.vag.length;
      if (!framme) continue;
      if (s.typ === 'hall') {
        if (b.fas !== 'jobb' && !b.klar) { b.fas = 'jobb'; b.arbete = 0; b.hall = s.hall; H.inHall?.(b, s.hall); }
        if (b.fas === 'jobb') {
          b.arbete = Math.min(1, b.arbete + dt / hallSek(s.hall, BILAR[b.modell].f));
          vard(b, s.hall, b.arbete);
          if (b.arbete >= 1) { b.fas = 'vanta'; b.klar = true; H.hallKlar?.(b, s.hall); }
        }
      }
      if (s.typ === 'kassa') {
        b.t += dt;
        if (b.t > 0.9 && b.fas !== 'ut') { b.fas = 'ut'; s.bil = null; b.vag = [[bana.x, L.utfart + 20], [K.W + 40, L.utfart + 20]]; H.betalt?.(b); }
        continue;
      }
      if (s.typ === 'hall' && b.fas === 'jobb') continue;
      const nasta = bana.st[i + 1];
      if (nasta && !nasta.bil) {
        s.bil = null; nasta.bil = b; b.st = i + 1; b.klar = false; b.fas = 'bana'; b.t = 0;
        vagTill(b, bana.x, nasta.y);
      }
    }
  }
  // rörelsen
  for (const b of F.bilar) {
    if (b.hjalp > 0) b.hjalp -= dt;
    const ute = kor(b, dt);
    if (ute && (b.fas === 'ut' || b.fas === 'forbi')) b.borta = true;
  }
  F.bilar = F.bilar.filter((b) => !b.borta);
}
// ljuset framför en hall: rött när hallen har en bil (eller en bil på väg in)
export function ljusRott(bana, hall) {
  const ba = F.banor[bana];
  if (!ba) return true;
  const s = ba.st.find((x) => x.typ === 'hall' && x.hall === hall);
  return !!(s && s.bil);
}
export function bilIHall(bana, hall) {
  const ba = F.banor[bana];
  const s = ba && ba.st.find((x) => x.typ === 'hall' && x.hall === hall);
  return s && s.bil && !s.bil.vag.length ? s.bil : null;
}
export const hallInfo = (id) => HALLAR.find((h) => h.id === id);
