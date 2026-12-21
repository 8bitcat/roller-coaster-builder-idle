// Roller Coaster Builder: Idle – rutnätet: vägarna, allt som står i parken, marken som är köpt, och vägvisningen
// (avståndsfält längs vägarna till varje byggnad och till entrén). Allt i rutor; en ruta = 16 bildpunkter.
import { KATALOG, KARTA, OMRADEN, ENTRE, VAG_KOST, RIV_TILLBAKA } from './data.js';
import { S, spara, dagRakna, stjLas, byggKost, byggTid, ager } from './lager.js';

export const W = KARTA.W, H = KARTA.H;
const N = W * H;
const vag = new Uint8Array(N), agd = new Uint8Array(N), upptagen = new Int32Array(N), ljus = new Uint8Array(N), fin = new Uint8Array(N);
let version = 0;
const objNr = new Map();
export const varldVersion = () => version;

export const iKarta = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
export const arVag = (x, y) => iKarta(x, y) && vag[y * W + x] === 1;
export const arAgd = (x, y) => iKarta(x, y) && agd[y * W + x] === 1;
export const objPa = (x, y) => (iKarta(x, y) && upptagen[y * W + x] ? objNr.get(upptagen[y * W + x]) || null : null);
export const ljusPa = (x, y) => (iKarta(x, y) ? ljus[y * W + x] : 0);
export const finPa = (x, y) => (iKarta(x, y) ? fin[y * W + x] : 0);
export const objekt = () => S.karta.obj;
export const hittaObj = (n) => objNr.get(n) || null;
export const portRuta = () => ({ x: ENTRE.port, y: H - 1 });
// en bit av entrén som inte står i vägen: porten (vägen in) är fri
const arPort = (x, y) => x === ENTRE.port && y >= ENTRE.y;

// ---------- bygg om allt ur sparningen ----------
export function lasVarld() {
  const s = S.karta.vag;
  for (let i = 0; i < N; i++) vag[i] = s.charCodeAt(i) === 49 ? 1 : 0;
  agd.fill(0);
  for (const id of S.karta.omr) {
    const o = OMRADEN.find((x) => x.id === id);
    if (!o) continue;
    const rr = Array.isArray(o.r[0]) ? o.r : [o.r];
    for (const [x0, y0, w, h] of rr) for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) agd[y * W + x] = 1;
  }
  upptagen.fill(0); ljus.fill(0); fin.fill(0); objNr.clear();
  for (const o of S.karta.obj) {
    objNr.set(o.n, o);
    const d = KATALOG[o.id];
    if (!d) continue;
    for (let y = o.y; y < o.y + d.fot[1]; y++) for (let x = o.x; x < o.x + d.fot[0]; x++) if (iKarta(x, y) && !(o.id === 'entre' && arPort(x, y))) upptagen[y * W + x] = o.n;
    const cx = o.x + (d.fot[0] - 1) / 2, cy = o.y + (d.fot[1] - 1) / 2;
    if (d.lampa) stampla(ljus, cx, cy, d.lampa, 1);
    if (d.kat === 'ak' || d.kat === 'stand' || d.kat === 'spel') stampla(ljus, cx, cy, Math.max(d.fot[0], d.fot[1]) / 2 + 1.5, 1);
    if (d.fin) stampla(fin, cx, cy, 2.5, d.fin);
  }
  version++;
  falt.clear();
}
function stampla(arr, cx, cy, r, v) {
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
    if (!iKarta(x, y) || (x - cx) ** 2 + (y - cy) ** 2 > r * r) continue;
    arr[y * W + x] = Math.min(255, arr[y * W + x] + v);
  }
}
function sparaVag() { let s = ''; for (let i = 0; i < N; i++) s += vag[i] ? '1' : '0'; S.karta.vag = s; }

// vägrutans grannar: 1 upp, 2 höger, 4 ner, 8 vänster (entrén räknas som väg nedåt från porten)
export function vagMask(x, y) {
  return (arVag(x, y - 1) ? 1 : 0) | (arVag(x + 1, y) ? 2 : 0) | (arVag(x, y + 1) || y === H - 1 ? 4 : 0) | (arVag(x - 1, y) ? 8 : 0);
}

// ---------- placera, lägga väg, riva ----------
export function kanPlacera(id, x, y) {
  const d = KATALOG[id];
  if (!d || d.kat === 'fast') return { ok: false, varfor: 'fast' };
  if (d.kop && !ager(d.kop)) return { ok: false, varfor: 'kop' };
  if (d.max && S.karta.obj.filter((o) => o.id === id).length >= d.max) return { ok: false, varfor: 'max' };
  if (stjLas(id)) return { ok: false, varfor: 'stj' };
  for (let j = 0; j < d.fot[1]; j++) for (let i = 0; i < d.fot[0]; i++) {
    const xx = x + i, yy = y + j;
    if (!arAgd(xx, yy)) return { ok: false, varfor: 'mark' };
    if (vag[yy * W + xx] || upptagen[yy * W + xx]) return { ok: false, varfor: 'upptaget' };
  }
  if (S.mynt < byggKost(id)) return { ok: false, varfor: 'mynt' };
  return { ok: true, vagOk: d.kat === 'dekor' || atkomstRutor({ id, x, y }).length > 0 };
}
export function placera(id, x, y, fro) {
  if (!kanPlacera(id, x, y).ok) return null;
  const d = KATALOG[id], tid = byggTid(id);
  S.mynt -= byggKost(id);
  const o = { n: S.karta.nr++, id, x, y, niva: 1, klar: tid ? Date.now() + tid * 1000 : 0 };
  if (fro != null) o.fro = fro; else if (d.kat === 'dekor') o.fro = (Math.random() * 1000) | 0;
  if (id === 'hjul' && S.sett.guldhjul && !S.karta.obj.some((q) => q.guld)) o.guld = true;
  S.karta.obj.push(o);
  dagRakna('bygg', 1);
  lasVarld(); spara(true);
  return o;
}
export function kanVag(x, y) { return arAgd(x, y) && !vag[y * W + x] && !upptagen[y * W + x]; }
export function laggVag(x, y) {
  if (!kanVag(x, y) || S.mynt < VAG_KOST) return false;
  S.mynt -= VAG_KOST; vag[y * W + x] = 1; sparaVag(); version++; falt.clear(); spara();
  return true;
}
// riv det som står på rutan (eller vägen). Ger tillbaka hälften. Entrén och vägen in genom den går inte att riva.
export function riv(x, y) {
  if (!iKarta(x, y) || !arAgd(x, y)) return null;
  const o = objPa(x, y);
  if (o) {
    if (o.id === 'entre') return null;
    const tillbaka = Math.round(byggKost(o.id) * RIV_TILLBAKA);
    S.karta.obj.splice(S.karta.obj.indexOf(o), 1);
    S.mynt += tillbaka;
    lasVarld(); spara(true);
    return { obj: o, tillbaka };
  }
  if (vag[y * W + x] && !arPort(x, y)) {
    vag[y * W + x] = 0; sparaVag(); version++; falt.clear(); spara();
    S.mynt += Math.round(VAG_KOST * RIV_TILLBAKA);
    return { vag: true, tillbaka: Math.round(VAG_KOST * RIV_TILLBAKA) };
  }
  return null;
}

// ---------- vägvisningen ----------
// rutorna där besökarna står när de använder något: vägrutor intill fotytan, framsidan (nedanför) först
export function atkomstRutor(o) {
  const d = KATALOG[o.id], ut = [];
  if (!d) return ut;
  const [w, h] = d.fot;
  for (let i = 0; i < w; i++) if (arVag(o.x + i, o.y + h)) ut.push([o.x + i, o.y + h]);
  if (o.id === 'entre') return [[ENTRE.port, ENTRE.y]];
  for (let j = h - 1; j >= 0; j--) { if (arVag(o.x - 1, o.y + j)) ut.push([o.x - 1, o.y + j]); if (arVag(o.x + w, o.y + j)) ut.push([o.x + w, o.y + j]); }
  for (let i = 0; i < w; i++) if (arVag(o.x + i, o.y - 1)) ut.push([o.x + i, o.y - 1]);
  return ut;
}
// avståndsfält: hur många steg längs vägarna det är till målet från varje vägruta (-1 = går inte att nå)
const falt = new Map();
function bfs(starter) {
  const d = new Int16Array(N).fill(-1), q = new Int32Array(N);
  let a = 0, b = 0;
  for (const [x, y] of starter) { const i = y * W + x; if (d[i] < 0) { d[i] = 0; q[b++] = i; } }
  while (a < b) {
    const i = q[a++], x = i % W, y = (i / W) | 0, v = d[i] + 1;
    if (y > 0 && vag[i - W] && d[i - W] < 0) { d[i - W] = v; q[b++] = i - W; }
    if (y < H - 1 && vag[i + W] && d[i + W] < 0) { d[i + W] = v; q[b++] = i + W; }
    if (x > 0 && vag[i - 1] && d[i - 1] < 0) { d[i - 1] = v; q[b++] = i - 1; }
    if (x < W - 1 && vag[i + 1] && d[i + 1] < 0) { d[i + 1] = v; q[b++] = i + 1; }
  }
  return d;
}
export function faltTill(o) {
  let f = falt.get(o.n);
  if (!f) { f = bfs(atkomstRutor(o)); falt.set(o.n, f); }
  return f;
}
export function faltEntre() {
  let f = falt.get(-1);
  if (!f) { f = bfs([[ENTRE.port, H - 1]]); falt.set(-1, f); }
  return f;
}
export const avst = (f, x, y) => (iKarta(x, y) ? f[y * W + x] : -1);
// nästa ruta mot målet från (x, y): grannen med lägst avstånd (slumpar mellan lika bra)
export function nastaSteg(f, x, y) {
  const har = avst(f, x, y);
  if (har <= 0) return null;
  let bast = null, n = 0;
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
    const v = avst(f, x + dx, y + dy);
    if (v >= 0 && v < har) { n++; if (!bast || Math.random() < 1 / n) bast = [x + dx, y + dy]; }
  }
  return bast;
}
// en slumpad vägruta bredvid (för att vandra omkring)
export function vandra(x, y, fran) {
  const val = [];
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
    const xx = x + dx, yy = y + dy;
    if (arVag(xx, yy) && !(fran && fran[0] === xx && fran[1] === yy)) val.push([xx, yy]);
  }
  if (!val.length) return fran && arVag(fran[0], fran[1]) ? fran : null;
  return val[(Math.random() * val.length) | 0];
}
export const antalVag = () => { let n = 0; for (let i = 0; i < N; i++) n += vag[i]; return n; };
