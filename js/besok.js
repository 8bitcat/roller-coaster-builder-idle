// Roller Coaster Builder: Idle – parken som vännerna får besöka: packar min park för servern, och kontrollerar en väns
// park innan den ritas (okända saker, rutor utanför kartan och annat skräp följer aldrig med in i spelet).
import { KATALOG, KARTA, OMRADEN, PERSONAL, KOSTYMER } from './data.js';

const { W, H } = KARTA;
// k = kartan hemma, pers = personalen, stj = stjärnorna. Bara det som är färdigbyggt visas.
export function packa(k, pers, stj, mogul, nu = Date.now()) {
  const obj = k.obj.filter((o) => KATALOG[o.id] && (!o.klar || o.klar <= nu)).slice(0, 600).map((o) => {
    const r = { id: o.id, x: o.x, y: o.y, niva: o.niva || 1 };
    if (o.fro) r.fro = Math.round(o.fro); if (o.guld) r.guld = 1; if (o.ko) r.ko = o.ko;
    if (o.spar) Object.assign(r, { spar: o.spar, nn: o.nn | 0, farg: o.farg | 0 });
    return r;
  });
  return { vag: k.vag, omr: k.omr, obj, pers: pers.map((p) => ({ typ: p.typ, kostym: p.kostym || null, fro: p.fro || 0 })), stj, mogul: mogul ? 1 : 0 };
}
const tal = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v || 0)));
export function rensa(p) {
  if (!p || typeof p.vag !== 'string' || p.vag.length !== W * H || !Array.isArray(p.obj)) return null;
  const iK = (x, y) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < W && y < H;
  const obj = [];
  for (const o of p.obj) {
    const d = o && Object.hasOwn(KATALOG, o.id) && KATALOG[o.id];
    if (!d || !iK(o.x, o.y) || o.x + d.fot[0] > W || o.y + d.fot[1] > H) continue;
    const q = { n: obj.length + 1, id: o.id, x: o.x, y: o.y, niva: tal(o.niva, 1, 10), klar: 0, fro: tal(o.fro, 0, 1e6) };
    if (o.guld) q.guld = true;
    if (d.kat === 'ak') q.ko = (Array.isArray(o.ko) ? o.ko : []).filter((r) => Array.isArray(r) && iK(r[0], r[1])).map((r) => [r[0], r[1]]);
    if (o.id === 'egenbana') {
      q.spar = (Array.isArray(o.spar) ? o.spar : []).filter((r) => Array.isArray(r) && iK(r[0], r[1]) && [-2, -1, 0, 1].includes(r[2])).map((r) => [r[0], r[1], r[2]]);
      q.nn = tal(o.nn, 0, 99); q.farg = tal(o.farg, 0, 9);
    }
    obj.push(q);
  }
  if (!obj.some((o) => o.id === 'entre')) return null;
  const pers = (Array.isArray(p.pers) ? p.pers : []).filter((q) => q && Object.hasOwn(PERSONAL, q.typ)).slice(0, 40).map((q, i) => {
    const fro = tal(q.fro, 0, 1e6);
    return { typ: q.typ, namn: '', kostym: KOSTYMER.some((k) => k.id === q.kostym) ? q.kostym : q.typ === 'maskot' ? 'bjorn' : null, fro, nr: i + 1, s: [3, 3], hem: null };
  });
  const omr = (Array.isArray(p.omr) ? p.omr : []).filter((id) => OMRADEN.some((o) => o.id === id));
  if (!omr.includes('start')) omr.unshift('start');
  return { karta: { vag: p.vag, obj, omr, nr: obj.length + 1 }, personal: pers, stj: tal(p.stj, 0, 5), mogul: !!p.mogul };
}
