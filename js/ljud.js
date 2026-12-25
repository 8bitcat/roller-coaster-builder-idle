// Roller Coaster Builder: Idle – ljudet. En WebAudio-graf: effekter → effektbuss, musik → musikbuss, båda → huvudvolym.
// Finns en ljudfil i paketet (audio/sfx/<namn>.m4a, audio/music/<zon>.m4a) spelas den. Annars spelas parkens egen syntes:
//  - effekterna är små klanger ur en tabell (kassaklocka, glada skrik, plask, drakvrål, fyrverkeri …)
//  - musiken är en positivvals i 3/4-takt, som på ett gammalt tivoli: bas på ettan, ackord på tvåan och trean, och en
//    melodi i åttondelar med en lätt vibrato. Varje zon har sin egen vals (piren, skogen, spökkullen, rymdhamnen).
// iOS släpper fram ljudet först efter ett tryck, så grafen byggs i vacka().
import { S, spara } from './lager.js';

// ---------- effekterna: [start s, längd s, vågform, från Hz, till Hz, styrka] ----------
const KLANG = {
  tap: [[0, 0.05, 'triangle', 700, 940, 1]],
  open: [[0, 0.08, 'triangle', 420, 640, 1], [0.05, 0.06, 'sine', 900, 1100, 0.5]],
  close: [[0, 0.08, 'triangle', 620, 400, 1]],
  page: [[0, 0.09, 'triangle', 380, 720, 1]],
  warn: [[0, 0.08, 'square', 330, 330, 0.8], [0.09, 0.12, 'square', 247, 247, 0.8]],
  // kassaapparatens klocka och mynten
  kassa: [[0, 0.05, 'square', 1046, 1046, 0.7], [0.06, 0.18, 'triangle', 1568, 1568, 1]],
  coins: [[0, 0.05, 'triangle', 1250, 1850, 1], [0.06, 0.06, 'triangle', 1550, 2150, 0.9]],
  pling: [[0, 0.12, 'triangle', 1318, 1318, 1], [0.08, 0.2, 'triangle', 1760, 1760, 0.9]],
  shine: [[0, 0.3, 'triangle', 1046, 2093, 1], [0.12, 0.3, 'sine', 1568, 3136, 0.8]],
  gift: [[0, 0.12, 'triangle', 523, 784, 1], [0.1, 0.25, 'triangle', 784, 1318, 1]],
  // fanfarer: tre stigande toner
  unlock: [[0, 0.07, 'square', 523, 523, 0.8], [0.08, 0.07, 'square', 659, 659, 0.8], [0.16, 0.14, 'square', 784, 784, 0.9]],
  levelup: [[0, 0.08, 'square', 587, 587, 0.8], [0.08, 0.08, 'square', 740, 740, 0.8], [0.16, 0.2, 'square', 1175, 1175, 0.9]],
  cheer: [[0, 0.2, 'triangle', 660, 990, 1], [0.15, 0.25, 'triangle', 880, 1320, 1], [0.3, 0.2, 'sine', 1320, 1760, 0.6]],
  build: [[0, 0.07, 'square', 150, 95, 1], [0.12, 0.07, 'square', 170, 105, 1], [0.24, 0.07, 'square', 150, 95, 0.8]],
  laga: [[0, 0.04, 'square', 880, 880, 0.8], [0.09, 0.04, 'square', 880, 880, 0.8], [0.18, 0.15, 'triangle', 1046, 1568, 1]],
  // åkarna: glada skrik, plask i stockrännan, drakens vrål
  skrik: [[0, 0.22, 'sawtooth', 900, 1500, 0.8], [0.05, 0.28, 'triangle', 1100, 1700, 0.8]],
  plask: [[0, 0.18, 'sawtooth', 2200, 500, 0.8], [0.05, 0.25, 'sine', 800, 300, 0.8]],
  vral: [[0, 0.5, 'sawtooth', 160, 90, 1], [0.05, 0.45, 'square', 120, 70, 0.8]],
  // fyrverkeriet: en raket som stiger och slår ut
  fyr: [[0, 0.35, 'sine', 400, 1600, 0.7], [0.38, 0.4, 'sawtooth', 300, 60, 1], [0.4, 0.3, 'triangle', 2000, 1200, 0.7]],
};
const ANDRA_NAMN = { buy: 'kassa', kop: 'kassa', bygg: 'build', gava: 'gift', salt: 'coins' };
const PAUS = { coins: 0.15, kassa: 0.2, skrik: 1.2, vral: 2, plask: 1, fyr: 0.3 };   // minsta tid mellan två likadana
const VOLYM = { tap: 0.55, coins: 0.6, kassa: 0.5, page: 0.6, skrik: 0.45, plask: 0.5 };

const AC = window.AudioContext || window.webkitAudioContext;
const A = { ctx: null, huvud: null, fx: null, mus: null, filer: {}, senast: {}, latar: {} };

async function lasFil(url) {
  const svar = await fetch(url);
  if (!svar.ok && svar.status !== 0) throw new Error('saknas');          // Capacitor svarar 0 på lokala filer
  const data = await svar.arrayBuffer();
  if (!data.byteLength) throw new Error('tom');
  return new Promise((ok, fel) => A.ctx.decodeAudioData(data, ok, fel));
}
export function vacka() {
  if (!AC) return;
  if (!A.ctx) {
    const c = (A.ctx = new AC());
    A.huvud = c.createGain(); A.huvud.gain.value = 0.9; A.huvud.connect(c.destination);
    A.fx = c.createGain(); A.fx.connect(A.huvud);
    A.mus = c.createGain(); A.mus.gain.value = 0; A.mus.connect(A.huvud);
    for (const n of Object.keys(KLANG)) lasFil(`audio/sfx/${n}.m4a`).then((b) => { A.filer[n] = b; }).catch(() => {});
  }
  if (A.ctx.state === 'suspended') A.ctx.resume().catch(() => {});
  if (orgel.vill && !orgel.spelar) musik(orgel.vill, true);
}

// en ton med kort attack och mjuk avklingning
function ton(buss, vag, f0, f1, nar, langd, styrka, vibrato = 0) {
  const c = A.ctx, o = c.createOscillator(), v = c.createGain();
  o.type = vag;
  o.frequency.setValueAtTime(f0, nar);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), nar + langd);
  if (vibrato) {
    const lfo = c.createOscillator(), djup = c.createGain();
    lfo.frequency.value = 5.5; djup.gain.value = f0 * vibrato;
    lfo.connect(djup); djup.connect(o.frequency); lfo.start(nar); lfo.stop(nar + langd + 0.05);
  }
  v.gain.setValueAtTime(0.0001, nar);
  v.gain.exponentialRampToValueAtTime(Math.max(0.0002, styrka), nar + 0.012);
  v.gain.exponentialRampToValueAtTime(0.0001, nar + langd);
  o.connect(v); v.connect(buss);
  o.start(nar); o.stop(nar + langd + 0.05);
}
export function spela(namn, o = {}) {
  const c = A.ctx;
  if (!c || S.ljud.ljud <= 0) return;
  const n = ANDRA_NAMN[namn] || namn;
  if (!KLANG[n]) return;
  if (c.currentTime - (A.senast[n] ?? -9) < (PAUS[n] || 0.03)) return;
  A.senast[n] = c.currentTime;
  const styrka = (o.vol ?? 1) * (VOLYM[n] || 0.8) * S.ljud.ljud;
  const fil = A.filer[n];
  if (fil) {
    const k = c.createBufferSource(), v = c.createGain();
    k.buffer = fil; k.playbackRate.value = o.ton || 0.94 + Math.random() * 0.12; v.gain.value = styrka;
    k.connect(v); v.connect(A.fx); k.start();
    return;
  }
  const t0 = c.currentTime, faktor = o.ton || 1;
  for (const [start, langd, vag, f0, f1, s] of KLANG[n]) ton(A.fx, vag, f0 * faktor, f1 * faktor, t0 + start, langd, 0.18 * styrka * s);
}

// ---------- musiken: positivvalsen ----------
// En vals = åtta takter i 3/4. bas: en ton per takt (MIDI), ackord: tre toner per takt, melodi: sex åttondelar per takt
// (0 = paus). vag = orgelpipans klang.
const VALSER = {
  // piren: C-dur, glad tivolivals
  piren: { bpm: 168, vag: 'square', bas: [48, 43, 48, 43, 41, 43, 48, 43],
    ackord: [[64, 67, 72], [62, 67, 71], [64, 67, 72], [62, 65, 71], [65, 69, 72], [62, 67, 71], [64, 67, 72], [62, 67, 71]],
    melodi: [[76, 0, 79, 0, 84, 0], [83, 0, 79, 0, 74, 0], [76, 77, 79, 0, 84, 83], [81, 0, 79, 0, 0, 0],
      [77, 0, 81, 0, 84, 0], [83, 0, 81, 0, 79, 0], [76, 0, 79, 0, 72, 0], [74, 0, 0, 0, 71, 0]] },
  // skogen: F-dur, lugnare med flöjtklang
  skog: { bpm: 138, vag: 'triangle', bas: [41, 36, 46, 41, 38, 43, 36, 41],
    ackord: [[65, 69, 72], [64, 67, 70], [65, 70, 74], [65, 69, 72], [62, 65, 69], [62, 67, 70], [64, 67, 72], [65, 69, 72]],
    melodi: [[72, 0, 77, 0, 76, 74], [72, 0, 0, 0, 70, 0], [74, 0, 77, 0, 82, 0], [81, 0, 77, 0, 0, 0],
      [74, 0, 77, 0, 81, 0], [79, 0, 77, 0, 74, 0], [72, 0, 76, 0, 79, 0], [77, 0, 0, 0, 0, 0]] },
  // spökkullen: d-moll, en kuslig men snäll orgel
  spok: { bpm: 150, vag: 'square', bas: [38, 33, 38, 34, 31, 33, 38, 33],
    ackord: [[62, 65, 69], [61, 64, 69], [62, 65, 69], [62, 65, 70], [62, 67, 70], [61, 64, 69], [62, 65, 69], [61, 64, 67]],
    melodi: [[74, 0, 77, 0, 81, 0], [80, 0, 81, 0, 76, 0], [74, 0, 77, 0, 82, 81], [79, 0, 77, 0, 0, 0],
      [79, 0, 82, 0, 86, 0], [85, 0, 81, 0, 76, 0], [77, 76, 74, 0, 73, 0], [74, 0, 0, 0, 0, 0]] },
  // rymdhamnen: a-moll, snabb vals med blippande klang
  rymd: { bpm: 180, vag: 'sine', bas: [45, 40, 41, 43, 45, 40, 41, 40],
    ackord: [[64, 69, 72], [64, 68, 71], [65, 69, 72], [67, 71, 74], [64, 69, 72], [64, 68, 71], [65, 69, 72], [64, 68, 71]],
    melodi: [[81, 84, 88, 0, 84, 0], [83, 0, 80, 0, 76, 0], [81, 0, 84, 0, 89, 88], [86, 0, 83, 0, 0, 0],
      [81, 84, 88, 0, 93, 0], [92, 0, 88, 0, 83, 0], [84, 0, 81, 0, 77, 0], [76, 0, 0, 0, 0, 0]] },
  // paraden: samma orgel, men en rask och pampig vals i G-dur
  parad: { bpm: 204, vag: 'square', bas: [43, 38, 43, 38, 36, 43, 38, 43],
    ackord: [[62, 67, 71], [62, 66, 69], [62, 67, 71], [62, 66, 72], [64, 67, 72], [62, 67, 71], [60, 66, 69], [62, 67, 71]],
    melodi: [[79, 79, 83, 0, 86, 0], [84, 0, 81, 0, 78, 0], [79, 79, 83, 0, 91, 0], [90, 0, 86, 0, 0, 0],
      [88, 0, 88, 86, 84, 0], [83, 0, 86, 0, 79, 0], [81, 81, 84, 0, 78, 0], [79, 0, 83, 0, 79, 0]] },
};
const orgel = { vill: null, spelar: null, kalla: null, timer: null, nasta: 0, takt: 0 };
const MUSIKSTYRKA = 0.55;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
function tona(mal, tid = 1) {
  const c = A.ctx, gn = A.mus.gain;
  gn.cancelScheduledValues(c.currentTime);
  gn.setValueAtTime(gn.value, c.currentTime);
  gn.linearRampToValueAtTime(mal, c.currentTime + tid);
}
function tystaOrgeln() {
  if (orgel.kalla) { try { orgel.kalla.stop(); } catch { /* redan stoppad */ } orgel.kalla = null; }
  clearInterval(orgel.timer); orgel.timer = null;
}
// valsen schemaläggs en dryg halv sekund i förväg, en takt i taget
function spelaVals(namn) {
  const V = VALSER[namn] || VALSER.piren, c = A.ctx, slag = 60 / V.bpm, attondel = slag / 2;
  orgel.takt = 0; orgel.nasta = c.currentTime + 0.05;
  const fyll = () => {
    while (orgel.nasta < c.currentTime + 0.6) {
      const t0 = orgel.nasta, nr = orgel.takt % 8;
      ton(A.mus, 'triangle', hz(V.bas[nr]), hz(V.bas[nr]), t0, slag * 0.9, 0.24);                          // umm
      for (const s of [1, 2]) V.ackord[nr].forEach((m) => ton(A.mus, 'square', hz(m), hz(m), t0 + s * slag, slag * 0.45, 0.03));   // pa, pa
      V.melodi[nr].forEach((m, i) => { if (m) ton(A.mus, V.vag, hz(m), hz(m), t0 + i * attondel, attondel * 1.5, V.vag === 'sine' ? 0.07 : 0.05, 0.006); });
      if (orgel.takt % 2 === 1) ton(A.mus, 'sine', 4800, 3600, t0 + 2 * slag, 0.03, 0.018);                  // triangeln
      orgel.nasta += slag * 3; orgel.takt += 1;
    }
  };
  fyll();
  orgel.timer = setInterval(fyll, 200);
}
export function musik(namn, tvinga = false) {
  if (!tvinga && namn === orgel.vill && orgel.spelar === namn) return;
  orgel.vill = namn;
  if (!A.ctx) return;                                    // startar vid första trycket
  const borja = () => {
    if (orgel.vill !== namn) return;
    tystaOrgeln();
    orgel.spelar = namn;
    const fil = A.latar[namn];
    if (fil) { const k = A.ctx.createBufferSource(); k.buffer = fil; k.loop = true; k.connect(A.mus); k.start(); orgel.kalla = k; } else spelaVals(namn);
    tona(S.ljud.musik * MUSIKSTYRKA);
  };
  if (orgel.spelar && orgel.spelar !== namn) { tona(0, 0.5); setTimeout(borja, 520); } else borja();
  if (!(namn in A.latar)) {
    A.latar[namn] = null;
    lasFil(`audio/music/${namn}.m4a`).then((b) => { A.latar[namn] = b; if (orgel.spelar === namn) musik(namn, true); }).catch(() => {});
  }
}
// regnet: ett mjukt brus som tonas in och ut
let regnV = null;
export function regn(pa) {
  const c = A.ctx; if (!c) return;
  if (!regnV) {
    if (!pa) return;
    const n = c.sampleRate * 2, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.004 ? 1 : 0.45);
    const k = c.createBufferSource(), f = c.createBiquadFilter(); regnV = c.createGain(); regnV.gain.value = 0;
    k.buffer = buf; k.loop = true; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.5;
    k.connect(f); f.connect(regnV); regnV.connect(A.huvud); k.start();
  }
  const v = regnV.gain; v.cancelScheduledValues(c.currentTime); v.setValueAtTime(v.value, c.currentTime);
  v.linearRampToValueAtTime(pa && S.ljud.ljud > 0 ? 0.07 * S.ljud.ljud : 0, c.currentTime + 4);
}
export function vaxlaMusik() {
  S.ljud.musik = S.ljud.musik > 0 ? 0 : 0.7;
  spara();
  if (!A.ctx) return;
  if (S.ljud.musik > 0 && !orgel.spelar && orgel.vill) musik(orgel.vill, true);
  else tona(S.ljud.musik * MUSIKSTYRKA, 0.3);
}
export function vaxlaLjud() { S.ljud.ljud = S.ljud.ljud > 0 ? 0 : 1; spara(); if (!S.ljud.ljud) regn(false); spela('tap'); }
// appen i bakgrunden: allt tyst, och valsen schemaläggs om när appen kommer tillbaka
export function tyst(av) {
  const c = A.ctx;
  if (!c) return;
  if (av) { c.suspend().catch(() => {}); return; }
  c.resume().then(() => { if (orgel.timer) orgel.nasta = Math.max(orgel.nasta, c.currentTime + 0.05); }).catch(() => {});
}
