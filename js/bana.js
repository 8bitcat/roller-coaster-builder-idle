// Roller Coaster Builder: Idle – den egna berg- och dalbanan: spåret som spelaren ritar ruta för ruta, tåget som kör det
// och de tre betygen (Spänning, Intensitet, Illamående) som styr priset och vilka som vill åka.
// Stationen är 3 × 2 rutor. Spåret går genom dess översta rad åt höger: första rutan ligger till höger om stationen, och
// slingan är sluten när sista rutan är den till vänster om stationen, på marken.
// o.spar = [[x, y, l], …] där l = lutningen i rutan: 1 upp, 0 plant, -1 ner, -2 brant ner.
import { KATALOG, BANA as B } from './data.js';

const SIDA = [[0, -1], [1, 0], [0, 1], [-1, 0]];              // 0 upp, 1 höger, 2 ner, 3 vänster
const mot = (s) => (s + 2) % 4;
const sidaTill = (ax, ay, bx, by) => SIDA.findIndex(([dx, dy]) => ax + dx === bx && ay + dy === by);
export const forstaRuta = (o) => [o.x + 3, o.y];
export const sistaRuta = (o) => [o.x - 1, o.y];

// höjden vid slutet av ruta k (k = -1: stationen)
export function hojdEfter(o, k = o.spar.length - 1) { let h = 0; for (let i = 0; i <= k; i++) h += o.spar[i][2]; return h; }
export function banKlar(o) {
  const n = o.spar ? o.spar.length : 0; if (n < 6) return false;
  const [x, y] = o.spar[n - 1], [ex, ey] = sistaRuta(o);
  return x === ex && y === ey && hojdEfter(o) === 0;
}
// rutorna med in- och utsida, höjder och kedja. Stationens tre rutor kommer inte med.
export function rutor(o) {
  const ut = [], sp = o.spar || [];
  let h = 0, fx = o.x + 2, fy = o.y;
  for (let i = 0; i < sp.length; i++) {
    const [x, y, l] = sp[i], nasta = sp[i + 1] || (x === o.x - 1 && y === o.y ? [o.x, o.y] : null);
    const inn = sidaTill(x, y, fx, fy), u = nasta ? sidaTill(x, y, nasta[0], nasta[1]) : mot(inn);
    ut.push({ x, y, in: inn, ut: u, h0: h, h1: h + l, l, kurva: u !== mot(inn), kedja: false });
    h += l; fx = x; fy = y;
  }
  return ut;
}
// farten längs banan: tåget dras upp av kedjan när det inte räcker med egen fart. v i rutor per sekund, t = tid i rutan
function kor(rr) {
  let v = B.start;
  for (const r of rr) {
    const e = v * v - 2 * B.g * r.l;
    if (r.l > 0 && e < B.kedja * B.kedja) { r.kedja = true; v = B.kedja; r.v = v; } else {
      const v1 = Math.sqrt(Math.max(B.minst * B.minst, e * (r.kurva ? B.kurvbroms : B.broms)));
      r.v = (v + v1) / 2; v = Math.min(B.max, v1);
    }
    r.t = 1 / r.v;
  }
  return rr;
}
const runda = (x) => Math.round(Math.max(0, Math.min(10, x)) * 10) / 10;
const minne = new WeakMap();
// allt som räknas ur spåret: rutorna, tiden och betygen (minns tills spåret ändras)
export function bana(o) {
  const nyckel = o.x + ',' + o.y + '|' + (o.spar || []).join(';');
  let m = minne.get(o);
  if (m && m.nyckel === nyckel) return m;
  const rr = kor(rutor(o)), n = rr.length;
  let hogst = 0, fall = 0, storst = 0, antalFall = 0, kurvor = 0, sving = 0, topp = 0, vmax = 0, krokar = 0, luft = 0;
  rr.forEach((r, i) => {
    hogst = Math.max(hogst, r.h1); vmax = Math.max(vmax, r.v);
    if (r.l < 0) { fall -= r.l; storst = Math.max(storst, fall); if (!i || rr[i - 1].l >= 0) { antalFall++; if (i && rr[i - 1].v > 2.2) luft++; } } else fall = 0;
    if (r.kurva) { kurvor++; sving += Math.max(0, r.v - 1.4); if (i && rr[i - 1].kurva) krokar++; }
    if (r.h0 >= 2) topp++;
  });
  let sp = Math.min(n, 60) * 0.045 + storst * 0.8 + Math.min(6, antalFall) * 0.42 + Math.min(12, kurvor) * 0.1 + Math.max(0, vmax - 2) * 0.45 + luft * 0.35;
  const int = storst * 0.95 + Math.max(0, vmax - 1.8) * 0.8 + sving * 0.14, ill = kurvor * 0.16 + krokar * 0.24 + sving * 0.16 + antalFall * 0.22;
  if (!antalFall) sp *= 0.5;                                                   // utan fall är det ett tåg
  if (n < 12) sp *= 0.7;
  if (int > 8.5) sp -= (int - 8.5) * 0.9;                                      // för hårt: färre tycker det är kul
  if (ill > 7) sp -= (ill - 7) * 0.8;
  const spanning = runda(sp), intensitet = runda(int), illamaende = runda(ill);
  const tid = rr.reduce((a, r) => a + r.t, 0) + 3 / B.start;
  const vagnar = n >= 34 ? 4 : n >= 20 ? 3 : 2;
  m = { nyckel, rr, n, hogst, storst, vmax, tid, vagnar, spanning, intensitet, illamaende,
    def: { ...KATALOG.egenbana, pris: Math.max(2, Math.round(B.prisBas + spanning * B.prisSp)), intens: Math.min(1, intensitet / 10), illa: Math.min(1, illamaende / 10),
      glad: Math.round(16 + spanning * 4), drag: Math.round((0.8 + spanning * 0.26) * 100) / 100, kap: vagnar * 2, sek: Math.round((tid + 2) * 10) / 10 } };
  minne.set(o, m);
  return m;
}
export const defO = (o) => (o.id === 'egenbana' ? bana(o).def : KATALOG[o.id]);

// var tåget är: sträckan i rutor från stationens början (0–3 = stationen) när andelen f av turen har gått
export function lage(o, f) {
  const b = bana(o), tot = b.n + 3, start = 2.35;
  if (f <= 0 || f >= 1 || !b.n) return start;
  let t = f * (b.tid + 2) - 1; if (t <= 0) return start;                       // en sekund ombord, en sekund av
  t /= B.start < 1 ? 1 : 1;
  let s = start, tl = t;
  const st = (3 - start) / B.start; if (tl < st) return s + tl * B.start; tl -= st; s = 3;
  for (const r of b.rr) { if (tl < r.t) return s + tl / r.t; tl -= r.t; s++; }
  return Math.min(tot + start, s + tl * B.start);
}
// rutan och platsen i den för sträckan s (går runt)
export function vid(o, s) {
  const b = bana(o), tot = b.n + 3; s = ((s % tot) + tot) % tot;
  if (s < 3) return { r: { x: o.x + Math.floor(s), y: o.y, in: 3, ut: 1, h0: 0, h1: 0, l: 0, v: B.start }, u: s % 1 };
  return { r: b.rr[Math.min(b.n - 1, Math.floor(s) - 3)], u: s % 1 };
}

// ---------- att rita spåret ----------
// får nästa ruta vara (x, y) med lutningen l? fri(x, y, h0, h1) säger om rutan är ledig på den höjden.
// Svarar { ok, l, plana } eller { ok: false, varfor }. plana = förra rutans backe måste bli plan, eftersom banan svänger.
export function nastaOk(o, x, y, l, fri) {
  const sp = o.spar || (o.spar = []), n = sp.length;
  if (banKlar(o)) return { ok: false, varfor: 'klar' };
  if (n >= B.langst) return { ok: false, varfor: 'lang' };
  const [px, py] = n ? sp[n - 1] : [o.x + 2, o.y], s = sidaTill(px, py, x, y);
  if (s < 0 || (!n && s !== 1)) return { ok: false, varfor: 'intill' };
  if (n && px === o.x - 1 && py === o.y) return { ok: false, varfor: 'intill' };
  let plana = false;
  if (n) {
    const inn = n > 1 ? sidaTill(px, py, sp[n - 2][0], sp[n - 2][1]) : 3;
    if (s === inn) return { ok: false, varfor: 'intill' };
    plana = sp[n - 1][2] !== 0 && s !== mot(inn);
  }
  const h0 = hojdEfter(o) - (plana ? sp[n - 1][2] : 0);
  l = Math.max(-h0, Math.min(B.hogst - h0, l));
  const sista = x === o.x - 1 && y === o.y;
  if (sista && h0 + l !== 0) { if (mot(s) === 3 && h0 <= 2) l = -h0; else return { ok: false, varfor: 'hogt' }; }
  if (sista && l && mot(s) !== 3) return { ok: false, varfor: 'hogt' };
  if (!fri(x, y, h0, h0 + l)) return { ok: false, varfor: 'upptaget' };
  return { ok: true, l, plana, h0 };
}
export function lagg(o, x, y, k) { const sp = o.spar; if (k.plana) sp[sp.length - 1][2] = 0; sp.push([x, y, k.l]); }

// slut ihop slingan åt spelaren: kortaste vägen från spårets slut till stationen, med fallen på de raka bitarna.
// Svarar listan med nya rutor eller null.
export function vagHem(o, fri, W, H) {
  const sp = o.spar || [], n = sp.length, [sx, sy] = n ? sp[n - 1] : [o.x + 2, o.y], [mx, my] = sistaRuta(o), h = hojdEfter(o);
  if (n && sx === mx && sy === my) return null;
  const nr = (x, y) => y * W + x, fr = new Int32Array(W * H).fill(-2), ko = [nr(sx, sy)];
  fr[ko[0]] = -1;
  const forra = n > 1 ? sp[n - 2] : n ? [o.x + 2, o.y] : null, rak = n && sp[n - 1][2] ? mot(sidaTill(sx, sy, forra[0], forra[1])) : !n ? 1 : -1;
  for (let a = 0; a < ko.length; a++) {
    const i = ko[a], x = i % W, y = (i / W) | 0;
    if (x === mx && y === my) break;
    for (let s = 0; s < 4; s++) {
      if (!a && rak >= 0 && s !== rak) continue;                                // efter en backe går banan rakt fram
      const nx = x + SIDA[s][0], ny = y + SIDA[s][1];
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || fr[nr(nx, ny)] !== -2 || !fri(nx, ny, 0, 0)) continue;
      fr[nr(nx, ny)] = i; ko.push(nr(nx, ny));
    }
  }
  if (fr[nr(mx, my)] === -2) return null;
  const vag = []; for (let j = nr(mx, my); j !== nr(sx, sy); j = fr[j]) vag.push([j % W, (j / W) | 0, 0]);
  vag.reverse();
  // fallen: så många raka rutor som behövs, brantare om det är ont om dem
  const rakt = vag.map((r, i) => { const a = i ? vag[i - 1] : [sx, sy], z = vag[i + 1] || [o.x, o.y]; return sidaTill(r[0], r[1], a[0], a[1]) === mot(sidaTill(r[0], r[1], z[0], z[1])); });
  let kvar = h, plats = rakt.filter(Boolean).length;
  for (let i = 0; i < vag.length && kvar > 0; i++) if (rakt[i]) { const d = Math.min(kvar, plats < kvar || kvar > 2 ? 2 : 1); vag[i][2] = -d; kvar -= d; plats--; }
  return kvar > 0 ? null : vag;
}
