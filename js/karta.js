// Roller Coaster Builder: Idle – piren uppifrån i Drömgården-stilen: havet, plankorna, huvudstigen, tomterna med
// kö-filer och rep, attraktionerna, besökarna, personalen, skräpet, pratbubblorna, entrén med biljettkuren och Pip,
// och fyrverkeriet. Det som står still (havet och piren) ritas en gång per zon till en egen bild.
import { g, V, PAL, rect, px, bild, skriv, textW, zon, pek, stapel } from './skarm.js';
import { besokare, personal, pip, maskot } from './figurer.js';
import { ritaAtt, SNURR, byggplats, miniatyr } from './attgrafik.js';
import { mark, havRuta, lykta, girland, entre, kur, bubblaBild, sakBild, skrapBild, tomSkylt, skum, mas } from './markgrafik.js';
import { ATT, ZONER, TOMTER, listaFor } from './data.js';
import { S, park, klar, tomt, ager, uppgrKost, byggKost, stjLas, finns, temaNu, folk, fyrKvar, skyndaKost } from './lager.js';
import { K, P, ruta, laga, plocka, pigga } from './park.js';
import { ikon } from './grafik.js';
import { T, tal } from './sprak.js';

const A = () => window.ARK;
const cache = new Map();
const minns = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export function rensaCache() { cache.clear(); }

// ---------- kameran ----------
export const KAM = { y: 9999, y0: null, top: 0, bot: 0, ox: 0, mal: null };
export function vy(top, bot) { KAM.top = top; KAM.bot = bot; KAM.ox = Math.floor((V.W - K.W) / 2); }
const maxKam = () => Math.max(0, K.H - (KAM.bot - KAM.top));
export const tillSkarm = (x, y) => [KAM.ox + x, KAM.top + y - Math.round(KAM.y)];
export function visaRad(y) { KAM.mal = Math.max(0, Math.min(maxKam(), y - (KAM.bot - KAM.top) * 0.4)); }
export const visaTomt = (i) => { const r = ruta(i); visaRad(r.y + 20); };
function styrKamera(dt, las) {
  const inne = pek.y0 >= KAM.top && pek.y0 < KAM.bot;
  if (!las && pek.ner && pek.drag && inne) {
    if (KAM.y0 == null) KAM.y0 = KAM.y;
    KAM.y = KAM.y0 + (pek.y0 - pek.y); KAM.mal = null; pek.rullar = true;
  } else if (!pek.ner) KAM.y0 = null;
  if (KAM.mal != null) { KAM.y += (KAM.mal - KAM.y) * Math.min(1, dt * 6); if (Math.abs(KAM.mal - KAM.y) < 0.5) KAM.mal = null; }
  KAM.y = Math.max(0, Math.min(maxKam(), KAM.y));
}

// ---------- fyrverkeriet: raketer som slår ut i varma färger över parken ----------
const SMALL = [];
export function fyrverkeri(n = 6) { for (let i = 0; i < n; i++) SMALL.push({ x: 30 + Math.random() * (K.W - 60), y: 80 + Math.random() * 120, t: -i * 0.35 - Math.random() * 0.3, f: ['#fff0a0', '#e8604c', '#6cc4e4', '#f6a0c0', '#a8d65a'][(Math.random() * 5) | 0] }); }
function ritaFyr(dt) {
  for (const s of SMALL) s.t += dt;
  for (let i = SMALL.length - 1; i >= 0; i--) {
    const s = SMALL[i];
    if (s.t < 0) continue;
    if (s.t > 1.8) { SMALL.splice(i, 1); continue; }
    const [sx, sy] = tillSkarm(s.x, s.y);
    if (s.t < 0.5) { const y = sy + (1 - s.t / 0.5) * 80; rect(sx, y, 2, 3, '#fff8ec'); for (let k = 1; k < 5; k++) rect(sx + (k % 2), y + 2 + k * 3, 1, 2, k < 3 ? '#f6d050' : '#d9643a'); continue; }
    // blomman: en vit kärna, två ringar som faller, och glitter som blinkar på slutet
    const a = (s.t - 0.5) / 1.3, ut = 1 - (1 - a) * (1 - a), rad = 5 + ut * 26;
    if (a < 0.12) { rect(sx - 3, sy - 1, 7, 3, '#fff8ec'); rect(sx - 1, sy - 3, 3, 7, '#fff8ec'); }
    for (let k = 0; k < 18; k++) {
      const v = k * Math.PI / 9, yttre = k % 2 === 0, r = yttre ? rad : rad * 0.6;
      if (a > 0.65 && (k + Math.floor(s.t * 14)) % 3 === 0) continue;
      const x = Math.round(sx + Math.cos(v) * r), y = Math.round(sy + Math.sin(v) * r + a * a * 14);
      if (a < 0.7) rect(Math.round(sx + Math.cos(v) * r * 0.8), Math.round(sy + Math.sin(v) * r * 0.8 + a * a * 10), 1, 1, '#fff8ec');
      rect(x, y, a < 0.7 ? 2 : 1, a < 0.7 ? 2 : 1, yttre ? s.f : '#fff0a0');
    }
  }
}
// konfetti när en stjärna nås
let FEST = -9;
export function fest() { FEST = performance.now() / 1000; fyrverkeri(4); }

// ---------- handlingarna (main.js) ----------
let H = {};
export const kartHandelser = (h) => { H = h; };

// ---------- ritningen ----------
const VINKEL = {};
export function rita(t, dt, o = {}) {
  styrKamera(dt, o.las);
  const z = S.zon, nu = Date.now();
  g.save(); g.beginPath(); g.rect(0, KAM.top, V.W, KAM.bot - KAM.top); g.clip();
  // havet utanför piren (iPad och breda skärmar) och piren själv
  const [x0, y0] = tillSkarm(0, 0);
  const hav = minns('havbred', () => { const P2 = A().Pix(64, 64); havRuta(P2, 64, 64, 0); return P2.canvas(); });
  for (let y = KAM.top - ((y0 % 64) + 64) % 64; y < KAM.bot; y += 64) for (let x = 0; x < V.W; x += 64) if (x + 64 > 0 && (x < x0 || x + 64 > x0 + K.W || y < y0 + K.HAV)) bild(hav, x, y);
  bild(mark(z), x0, y0);
  skum(x0, y0, t, KAM.top, KAM.bot);
  const syns = (y, h = 80) => { const [, sy] = tillSkarm(0, y); return sy + h > KAM.top && sy - 20 < KAM.bot; };
  const lista = [];
  // tomterna
  const p = park(z);
  const alla = [...Array(TOMTER).keys(), 'tema', 'drake'];
  // lyktorna längs stigen, med girlander mellan dem
  for (let k = 0; k < 6; k++) { const ly = 104 + k * 76 + 72 - 4; if (!syns(ly - 40, 60)) continue; const [lx, sy2] = tillSkarm(K.MITT, ly); lista.push({ y: ly, f: () => { bild(lykta(z), lx - 17, sy2 - 33); bild(lykta(z), lx + 7, sy2 - 33); girland(lx - 12, lx + 12, sy2 - 26, t, k); } }); }
  for (const i of alla) {
    const r = ruta(i);
    if (!syns(r.y - 12, r.h + 32)) continue;
    const x = tomt(i), [sx, sy] = tillSkarm(r.x, r.y), a = P.att[i];
    if (i === 'drake' && !x) { lista.push({ y: r.y + 40, f: () => drakLas(sx, sy, r, t) }); zon('tomt_drake', sx, sy, r.w, r.h, () => H.drakeLas?.()); continue; }
    if (!x) { lista.push({ y: r.y, f: () => tomTomt(i, sx, sy, r, t) }); zon('tomt_' + i, sx, sy, r.w, r.h, () => H.tomt?.(i)); continue; }
    if (!klar(x, nu)) {
      const tot = Math.max(1, ATT[x.att].tid * 1000 * (1 + 0.4 * z)), del = 1 - Math.max(0, x.klar - nu) / tot;
      lista.push({ y: r.y + 50, f: () => bygge(i, x, sx, sy, r, del, t, nu) });
      zon('tomt_' + i, sx, sy, r.w, r.h, () => H.bygge?.(i));
      continue;
    }
    const kor = a && a.fas === 'kor' && !a.trasig;
    VINKEL[i] = (VINKEL[i] || Math.random() * 6) + (kor ? (SNURR[x.att] || 1) * dt * (0.9 + 0.08 * x.niva) : 0);
    const oA = { t, kor, vinkel: VINKEL[i], aker: a ? a.aker.length : 0, niva: x.niva, fas: a ? Math.min(1, a.varv) : 0, guld: (x.att === 'hjul' && ager('startpaket')) || (ager('mogul') && x.att === 'karusell') };
    lista.push({ y: r.y + (i === 'drake' ? 60 : 47), f: () => {
      ritaAtt(x.att, sx, sy, oA);
      if (a && a.trasig) trasig(i, sx, sy, r, a, t);
      nivaMarke(sx, sy, r, x, i, t);
    } });
    zon('tomt_' + i, sx, sy, r.w, r.h - 12, () => (a && a.trasig ? H.laga?.(i) : H.tomt?.(i)));
    if (a && a.trasig) zon('laga_' + i, sx + r.w / 2 - 16, sy + 4, 32, 32, () => H.laga?.(i));
  }
  // entrén, kuren och Pip
  if (syns(K.ENTRE - 74, 130)) {
    const [kx, ky] = tillSkarm(130, 484);
    lista.push({ y: 540, f: () => {
      kur(kx + 44, ky + 58, T(['TICKETS', 'BILJETTER']), t);
      bild(pip(Math.floor(t * 2) % 2, Math.floor(t / 3) % 3 === 0), kx - 2, ky + 41);
    } });
    zon('pip', kx - 4, ky + 38, 24, 24, () => H.pip?.());
    const [ex, ey] = tillSkarm(K.MITT, K.ENTRE + 34);
    lista.push({ y: K.H, f: () => entre(ex, ey, T(ZONER[z].namn).toUpperCase(), z, t) });
  }
  // besökarna
  for (const b of P.besok) {
    if (b.dold || !syns(b.y - 20, 30)) continue;
    lista.push({ y: b.y, f: () => ritaBesok(b, t) });
  }
  // personalen
  P.sopare.forEach((s, k) => lista.push({ y: s.y, f: () => { const [sx, sy] = tillSkarm(s.x, s.y); bild(personal('sopare', k, 2, s.gar ? 1 + (Math.floor(t * 6) % 2) : 0, ager('mogul')), Math.round(sx) - 8, Math.round(sy) - 20, s.rikt < 0); } }));
  for (let k = 0; k < folk('maskot', z); k++) {
    const my = 150 + k * 140, mx = K.MITT + (k % 2 ? 12 : -12);
    lista.push({ y: my, f: () => { const [sx, sy] = tillSkarm(mx, my); bild(maskot(Math.floor(t * 2 + k) % 2), sx - 10, sy - 24); } });
  }
  lista.sort((a, b) => a.y - b.y).forEach((d) => d.f());
  // skräpet (ovanpå marken, under bubblorna)
  for (const k of P.skrap) {
    const [sx, sy] = tillSkarm(k.x, k.y);
    bild(skrapBild(k.typ), sx - 5, sy - 4);
    zon('skrap', sx - 7, sy - 7, 14, 13, () => H.plocka?.(k), { ljud: null });
  }
  // besökarnas bubblor och tryckytor (en besökare kan piggas upp)
  for (const b of P.besok) {
    if (b.dold) continue;
    const [sx, sy] = tillSkarm(b.x, b.y);
    if (sy < KAM.top - 20 || sy > KAM.bot + 10) continue;
    if (b.bubbla) bild(bubblaBild(b.bubbla.ik), Math.round(sx) - 7, Math.round(sy) - 35 - Math.round(Math.max(0, b.bubbla.t - 2) * 4));
    if (b.fas !== 'hem') zon('besok', Math.round(sx) - 7, Math.round(sy) - 19, 14, 20, () => H.besok?.(b), { ljud: null, nyp: 1 });
  }
  if (fyrKvar() > 0) { g.globalAlpha = 0.3; rect(0, KAM.top, V.W, KAM.bot - KAM.top, '#2a2060'); g.globalAlpha = 1; }
  mas(x0, KAM.top, K.W, t);
  ritaFyr(dt);
  if (fyrKvar() > 0 && Math.random() < dt * 0.35) fyrverkeri(2);
  // festen: konfetti över hela vyn
  const fa = t - FEST;
  if (fa >= 0 && fa < 2) for (let k = 0; k < 40; k++) { const kx = (k * 53 + 7) % V.W, ky = KAM.top + ((k * 31) % 60) + fa * 90 + Math.sin(fa * 5 + k) * 6; rect(kx, ky, 2, 2, ['#e8604c', '#f6d050', '#6cc4e4', '#a8d65a', '#f6a0c0'][k % 5]); }
  g.restore();
}
function ritaBesok(b, t) {
  const [sx, sy] = tillSkarm(b.x, b.y);
  const dir = b.gar !== false && b.vag && b.vag.length ? (b.upp ? 1 : 2) : 0;
  const steg = b.vag && b.vag.length ? 1 + (Math.floor(b.t * 7) % 2) : 0;
  const c = besokare(b.look, dir, steg, b.gron > 0);
  bild(c, Math.round(sx) - 8, Math.round(sy) - 20, dir === 2 && b.rikt < 0);
  if (b.item) bild(sakBild(b.item), Math.round(sx) + (b.rikt < 0 ? -11 : 3), Math.round(sy) - (b.item === 'ballong' ? 26 : 13));
}
function tomTomt(i, sx, sy, r, t) {
  // en tom tomt: en träskylt med ett plus, och vad som kan stå här
  const kan = i === 'tema' ? S.mynt >= byggKost(temaNu().att) : listaFor(S.zon).some((a) => !finns(a) && !stjLas(a) && S.mynt >= byggKost(a));
  const cx = sx + r.w / 2, hopp = kan && Math.floor(t * 2) % 2 ? 1 : 0;
  bild(tomSkylt(kan), cx - 15, sy + 1 - hopp);
  const s = i === 'tema' ? T(temaNu().namn) : T(['Build here', 'Bygg här']);
  skriv(s, cx, sy + 34, { align: 'c', color: PAL.vit, shadow: PAL.kontur });
}
function bygge(i, x, sx, sy, r, del, t, nu) {
  byggplats(sx, sy, del, t, r.w);
  // tidstavlan ovanför bygget: mätaren, tiden kvar och vad det kostar att bli klar direkt
  const cx = sx + r.w / 2, kvar = Math.max(0, Math.ceil((x.klar - nu) / 1000)), kost = skyndaKost(x, nu);
  const s = kvar >= 60 ? `${Math.floor(kvar / 60)}:${String(kvar % 60).padStart(2, '0')}` : `${kvar} s`;
  rect(cx - 31, sy - 7, 62, 22, PAL.kontur); rect(cx - 30, sy - 6, 60, 20, PAL.pap1); rect(cx - 30, sy - 6, 60, 1, PAL.pap0); rect(cx - 30, sy + 13, 60, 1, PAL.pap3);
  stapel(cx - 27, sy - 4, 54, 6, del, PAL.filt1, PAL.pap3);
  skriv(s, kost ? cx - 27 : cx, sy + 4, { align: kost ? 'l' : 'c', color: PAL.ink });
  if (kost) { bild(ikon('gem'), cx + 5, sy + 2); skriv(String(kost), cx + 18, sy + 4, { color: PAL.bla4 }); }
}
function trasig(i, sx, sy, r, a, t) {
  // rök som bolmar och en nyckel-bubbla som studsar; mekanikern kommer och lagar
  const cx = sx + r.w / 2;
  for (let k = 0; k < 6; k++) { const f = (t * 0.5 + k / 6) % 1, st = f < 0.3 ? 3 : f < 0.7 ? 5 : 3, rx = cx - 9 + (k * 7) % 18 + Math.round(Math.sin(f * 5 + k) * 3), ry = sy + 26 - f * 34; g.globalAlpha = f > 0.7 ? 0.5 : 0.85; rect(rx, ry + 1, st + 2, st, '#645e58'); rect(rx + 1, ry, st, st + 2, '#645e58'); rect(rx + 1, ry + 1, st - 1, st - 1, '#8a8278'); g.globalAlpha = 1; }
  bild(bubblaBild('nyckel'), cx - 7, sy - 4 - Math.floor(t * 3) % 2);
  if (a.laga > 0 || (a.mek > 0 && folk('mekaniker') > 0)) { const f = Math.floor(t * 6) % 2; bild(personal('mekaniker', 0, 0, f + 1, ager('mogul')), cx + 10, sy + 30); if (f) { rect(cx + 9, sy + 40, 1, 3, PAL.gul0); rect(cx + 8, sy + 41, 3, 1, PAL.gul0); } }
}
function nivaMarke(sx, sy, r, x, i, t) {
  // nivån på en liten mässingsskylt i tomtens hörn, och en grön pil när uppgraderingen går att köpa
  const n = i === 'drake' ? 1 + (park().drakNiva || 0) : x.niva, max = n >= 10, w = 15, mx = r.sida ? sx + r.w - w + 1 : sx - 1, my = sy - 8;
  rect(mx, my, w, 11, PAL.kontur); rect(mx + 1, my + 1, w - 2, 9, max ? PAL.gul1 : PAL.pap1); rect(mx + 1, my + 1, w - 2, 1, max ? PAL.gul0 : PAL.pap0); rect(mx + 1, my + 9, w - 2, 1, max ? PAL.gul3 : PAL.pap3);
  skriv(String(n), mx + 8, my + 2, { align: 'c', color: PAL.ink });
  const c = uppgrKost(i === 'drake' ? 'drake' : x.att, n);
  if (c != null && S.mynt >= c) bild(ikon('uppgr'), r.sida ? mx - 12 : mx + w, my - 1 - Math.floor(t * 3) % 2);
}
function drakLas(sx, sy, r, t) {
  // drakplatsen innan köpet: hela drakbanan som en skugga bakom ett staket, och en skylt som berättar vad det är
  const sil = minns('draksil', () => { const m = miniatyr('drake'), c = document.createElement('canvas'); c.width = m.width; c.height = m.height; const k = c.getContext('2d'); k.drawImage(m, 0, 0); k.globalCompositeOperation = 'source-atop'; k.globalAlpha = 0.82; k.fillStyle = '#3c3050'; k.fillRect(0, 0, c.width, c.height); return c; });
  bild(sil, sx - 4, sy - 14);
  const f = Math.floor(t * 1.5) % 5; if (f) rect(sx + 189, sy + 32, 5, 3, PAL.gul1);
  for (let x = sx + 2; x < sx + r.w - 2; x += 9) { rect(x, sy + 48, 5, 20, PAL.kontur); rect(x + 1, sy + 47, 3, 1, PAL.kontur); rect(x + 1, sy + 48, 3, 19, PAL.tra1); rect(x + 1, sy + 48, 1, 19, PAL.tra0); }
  for (const y of [52, 61]) { rect(sx + 1, sy + y, r.w - 2, 3, PAL.kontur); rect(sx + 1, sy + y, r.w - 2, 2, PAL.tra2); }
  const cx = sx + r.w / 2, rad1 = T(ATT.drake.namn), rad2 = T(['Tap to see it', 'Tryck och se den']);
  const sw = Math.min(r.w - 8, Math.max(textW(rad1), textW(rad2)) + 28), x = Math.round(cx - sw / 2), y = sy + 22;
  rect(x - 1, y - 1, sw + 2, 26, PAL.kontur); rect(x, y, sw, 24, PAL.tra2); rect(x + 2, y + 2, sw - 4, 20, PAL.pap1); rect(x + 2, y + 2, sw - 4, 1, PAL.pap0); rect(x, y, sw, 1, PAL.tra0);
  bild(ikon('drake'), x + 5, y + 6);
  skriv(rad1, cx + 8, y + 4, { align: 'c', color: PAL.ink });
  skriv(rad2, cx + 8, y + 13, { align: 'c', color: PAL.ink2 });
}
export const tomtSyns = (i) => { const r = ruta(i), [, sy] = tillSkarm(r.x, r.y); return sy > KAM.top - 10 && sy + r.h < KAM.bot + 10; };
export { TOMTER };
void textW; void px; void plocka; void laga; void pigga;
