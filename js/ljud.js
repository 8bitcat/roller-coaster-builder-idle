// Roller Coaster Builder – ljudet. Allt går genom en WebAudio-graf: effekter → effektvolym → huvud, musik → musikvolym → huvud.
// Ljudfiler (audio/sfx/<namn>.m4a, audio/music/<låt>.m4a) används när de finns i paketet; annars spelar en liten
// syntes: korta toner för effekterna och en egen slinga per zon (bas, ackord och melodi) för musiken.
// iOS släpper fram ljudet först efter ett tryck, så grafen byggs i vacka().
import { S, spara } from './lager.js';

const EFFEKTER = ['tap', 'open', 'close', 'kassa', 'coins', 'skum', 'borste', 'skolj', 'flakt', 'vax', 'pling', 'shine', 'drive', 'brake',
  'horn', 'tunnel', 'unlock', 'gift', 'levelup', 'build', 'cheer', 'page', 'skrik', 'vral', 'plask', 'laga', 'fyr', 'warn'];
const SAMMA = { buy: 'kassa', kop: 'kassa', bygg: 'build', gava: 'gift', salt: 'coins' };
// minsta tid mellan två likadana (tvättljuden följer fingret och får inte smattra)
const VILA = { coins: 0.15, kassa: 0.2, skum: 0.16, borste: 0.14, skolj: 0.12, flakt: 0.18, vax: 0.2, horn: 0.8, skrik: 1.2, vral: 2, plask: 1, fyr: 0.3 };
const STYRKA = { tap: 0.55, coins: 0.6, kassa: 0.5, skum: 0.45, borste: 0.5, skolj: 0.4, flakt: 0.4, vax: 0.45, drive: 0.5, brake: 0.45, page: 0.6, skrik: 0.45, plask: 0.5 };

const Ctx = window.AudioContext || window.webkitAudioContext;
const ljud = { ctx: null, huvud: null, fx: null, mus: null, buffer: {}, spelat: {}, latar: {} };

async function hamta(url) {
  const svar = await fetch(url);
  if (!svar.ok && svar.status !== 0) throw new Error('saknas');   // Capacitor svarar 0 på lokala filer
  const data = await svar.arrayBuffer();
  if (!data.byteLength) throw new Error('tom');
  return new Promise((ok, fel) => ljud.ctx.decodeAudioData(data, ok, fel));
}
export function vacka() {
  if (!Ctx) return;
  if (!ljud.ctx) {
    const c = new Ctx();
    ljud.ctx = c;
    ljud.huvud = c.createGain(); ljud.huvud.gain.value = 0.9; ljud.huvud.connect(c.destination);
    ljud.fx = c.createGain(); ljud.fx.connect(ljud.huvud);
    ljud.mus = c.createGain(); ljud.mus.gain.value = 0; ljud.mus.connect(ljud.huvud);
    EFFEKTER.forEach((n) => hamta(`audio/sfx/${n}.m4a`).then((b) => { ljud.buffer[n] = b; }).catch(() => {}));
  }
  if (ljud.ctx.state === 'suspended') ljud.ctx.resume().catch(() => {});
  if (mus.onskad && !mus.igang) musik(mus.onskad, true);
}

export function spela(namn, o = {}) {
  const c = ljud.ctx;
  if (!c || S.ljud.ljud <= 0) return;
  const n = SAMMA[namn] || namn;
  if (!EFFEKTER.includes(n)) return;
  if (c.currentTime - (ljud.spelat[n] || -9) < (VILA[n] || 0.03)) return;
  ljud.spelat[n] = c.currentTime;
  const styrka = (o.vol == null ? 1 : o.vol) * (STYRKA[n] || 0.8) * S.ljud.ljud;
  const buf = ljud.buffer[n];
  if (!buf) { pip(n, styrka); return; }
  const kalla = c.createBufferSource(), vol = c.createGain();
  kalla.buffer = buf;
  kalla.playbackRate.value = o.ton || 0.94 + Math.random() * 0.12;
  vol.gain.value = styrka;
  kalla.connect(vol); vol.connect(ljud.fx); kalla.start();
}

// ---------- syntesen för effekterna: [vågform, från Hz, till Hz, längd s, start s] ----------
const PIP = {
  tap: [['triangle', 660, 880, 0.05]], open: [['triangle', 440, 660, 0.09]], close: [['triangle', 600, 380, 0.08]],
  kassa: [['square', 1046, 1046, 0.05], ['square', 1568, 1568, 0.16, 0.06]],
  coins: [['triangle', 1200, 1800, 0.05], ['triangle', 1500, 2100, 0.06, 0.06]],
  skum: [['sine', 900, 1400, 0.05], ['sine', 1200, 1700, 0.04, 0.06]], borste: [['sawtooth', 260, 180, 0.1]],
  skolj: [['sawtooth', 1800, 1500, 0.1]], flakt: [['sawtooth', 400, 360, 0.14]], vax: [['triangle', 900, 1300, 0.08]],
  pling: [['triangle', 1318, 1318, 0.12], ['triangle', 1760, 1760, 0.2, 0.08]],
  shine: [['triangle', 1046, 2093, 0.3], ['sine', 1568, 3136, 0.3, 0.12]],
  drive: [['sawtooth', 90, 160, 0.5]], brake: [['sawtooth', 300, 120, 0.15]],
  horn: [['square', 392, 392, 0.12], ['square', 330, 330, 0.18, 0.14]],
  tunnel: [['sawtooth', 120, 200, 0.6], ['sine', 600, 900, 0.4, 0.2]],
  unlock: [['square', 523, 523, 0.07], ['square', 659, 659, 0.07, 0.08], ['square', 784, 784, 0.12, 0.16]],
  gift: [['triangle', 520, 1040, 0.25]],
  levelup: [['square', 523, 523, 0.08], ['square', 659, 659, 0.08, 0.08], ['square', 1046, 1046, 0.18, 0.16]],
  build: [['square', 140, 90, 0.08], ['square', 160, 100, 0.08, 0.12]],
  cheer: [['triangle', 660, 990, 0.2], ['triangle', 880, 1320, 0.25, 0.15]],
  page: [['triangle', 400, 700, 0.1]],
  warn: [['square', 330, 330, 0.08], ['square', 247, 247, 0.12, 0.09]],
  // åkarnas glada skrik: två höga glidande toner
  skrik: [['sawtooth', 900, 1500, 0.22], ['triangle', 1100, 1700, 0.28, 0.05]],
  vral: [['sawtooth', 160, 90, 0.5], ['square', 120, 70, 0.45, 0.05]],
  plask: [['sawtooth', 2200, 500, 0.18], ['sine', 800, 300, 0.25, 0.05]],
  laga: [['square', 880, 880, 0.04], ['square', 880, 880, 0.04, 0.09], ['triangle', 1046, 1568, 0.15, 0.18]],
  fyr: [['sine', 400, 1600, 0.35], ['sawtooth', 300, 60, 0.4, 0.38], ['triangle', 2000, 1200, 0.3, 0.4]],
};
function ton(mal, typ, f0, f1, langd, nar, styrka) {
  const c = ljud.ctx, osc = c.createOscillator(), env = c.createGain();
  osc.type = typ;
  osc.frequency.setValueAtTime(f0, nar);
  if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), nar + langd);
  env.gain.setValueAtTime(0.0001, nar);
  env.gain.exponentialRampToValueAtTime(Math.max(0.0002, styrka), nar + 0.01);
  env.gain.exponentialRampToValueAtTime(0.0001, nar + langd);
  osc.connect(env); env.connect(mal);
  osc.start(nar); osc.stop(nar + langd + 0.03);
}
function pip(n, styrka) {
  const t0 = ljud.ctx.currentTime;
  for (const [typ, a, b, d, s = 0] of PIP[n] || []) ton(ljud.fx, typ, a, b, d, t0 + s, 0.18 * styrka);
}

// ---------- musiken ----------
// En låt är antingen en avkodad fil som loopas utan glapp, eller syntslingan som schemaläggs en takt i förväg.
const mus = { onskad: null, igang: null, kalla: null, timer: null, nastaTakt: 0, takt: 0 };
const MUSIKVOLYM = 0.55;
function musikVolym(mal, tid = 1) {
  const c = ljud.ctx, gn = ljud.mus.gain;
  gn.cancelScheduledValues(c.currentTime);
  gn.setValueAtTime(gn.value, c.currentTime);
  gn.linearRampToValueAtTime(mal, c.currentTime + tid);
}
function stoppaLat() {
  if (mus.kalla) { try { mus.kalla.stop(); } catch { /* redan stoppad */ } mus.kalla = null; }
  clearInterval(mus.timer); mus.timer = null;
}
export function musik(namn, tvinga = false) {
  if (!tvinga && namn === mus.onskad && mus.igang === namn) return;
  mus.onskad = namn;
  if (!ljud.ctx) return;                      // startar vid första trycket
  const starta = () => {
    if (mus.onskad !== namn) return;
    stoppaLat();
    mus.igang = namn;
    const buf = ljud.latar[namn];
    if (buf) {
      const k = ljud.ctx.createBufferSource();
      k.buffer = buf; k.loop = true; k.connect(ljud.mus); k.start();
      mus.kalla = k;
    } else syntLat(namn);
    musikVolym(S.ljud.musik * MUSIKVOLYM);
  };
  if (mus.igang && mus.igang !== namn) { musikVolym(0, 0.5); setTimeout(starta, 520); } else starta();
  if (!(namn in ljud.latar)) {
    ljud.latar[namn] = null;
    hamta(`audio/music/${namn}.m4a`).then((b) => { ljud.latar[namn] = b; if (mus.igang === namn) musik(namn, true); }).catch(() => {});
  }
}
// syntslingan: åtta takter i 4/4, en sextondel = ett steg. En slinga per zon: piren = C-dur vals-studs 112 bpm,
// skog = F-dur 96 bpm, spök = d-moll 100 bpm, rymd = a-moll 120 bpm.
const SLINGOR = {
  piren: { bpm: 112, bas: [48, 48, 43, 43, 45, 45, 41, 43], ackord: [[60, 64, 67], [60, 64, 67], [55, 59, 62], [55, 59, 62], [57, 60, 64], [57, 60, 64], [53, 57, 60], [55, 59, 62]],
    melodi: [72, 0, 76, 79, 0, 76, 72, 0, 74, 0, 77, 0, 76, 74, 72, 0] },
  skog: { bpm: 96, bas: [41, 41, 46, 46, 43, 43, 48, 48], ackord: [[57, 60, 65], [57, 60, 65], [58, 62, 65], [58, 62, 65], [55, 58, 62], [55, 58, 62], [55, 60, 64], [55, 60, 64]],
    melodi: [69, 0, 72, 0, 77, 0, 76, 74, 72, 0, 70, 0, 69, 0, 0, 0] },
  spok: { bpm: 100, bas: [38, 38, 34, 34, 36, 36, 33, 33], ackord: [[53, 57, 62], [53, 57, 62], [53, 58, 62], [53, 58, 62], [52, 55, 60], [52, 55, 60], [52, 57, 61], [52, 57, 61]],
    melodi: [74, 0, 77, 0, 81, 0, 80, 0, 77, 0, 74, 73, 74, 0, 0, 0] },
  rymd: { bpm: 120, bas: [45, 45, 41, 41, 43, 43, 40, 40], ackord: [[57, 60, 64], [57, 60, 64], [53, 57, 60], [53, 57, 60], [55, 59, 62], [55, 59, 62], [52, 56, 59], [52, 56, 59]],
    melodi: [81, 0, 76, 0, 84, 0, 83, 81, 79, 0, 76, 0, 77, 0, 76, 0] },
  garage: { bpm: 104, bas: [43, 43, 47, 50, 48, 48, 45, 50], ackord: [[55, 59, 62], [55, 59, 62], [59, 62, 66], [62, 66, 69], [60, 64, 67], [60, 64, 67], [57, 60, 64], [62, 66, 69]],
    melodi: [74, 0, 71, 74, 76, 0, 74, 0, 79, 0, 78, 76, 74, 0, 0, 0] },
  lyx: { bpm: 128, bas: [40, 40, 36, 38, 40, 40, 43, 42], ackord: [[52, 55, 59], [52, 55, 59], [48, 52, 55], [50, 54, 57], [52, 55, 59], [52, 55, 59], [55, 59, 62], [54, 57, 61]],
    melodi: [76, 0, 79, 0, 83, 81, 79, 0, 76, 0, 74, 76, 79, 0, 0, 0] },
};
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
function syntLat(namn) {
  const s = SLINGOR[namn] || SLINGOR.piren, c = ljud.ctx, sext = 60 / s.bpm / 4;
  mus.takt = 0; mus.nastaTakt = c.currentTime + 0.05;
  const schemalagg = () => {
    while (mus.nastaTakt < c.currentTime + 0.6) {
      const t0 = mus.nastaTakt, nr = mus.takt % 8;
      for (let i = 0; i < 16; i++) {
        const t = t0 + i * sext;
        if (i % 4 === 0 || i === 6 || i === 14) ton(ljud.mus, 'triangle', hz(s.bas[nr]), hz(s.bas[nr]), sext * 1.6, t, 0.22);
        if (i === 4 || i === 12) s.ackord[nr].forEach((m) => ton(ljud.mus, 'square', hz(m), hz(m), sext * 0.9, t, 0.035));
        const mel = s.melodi[i];
        if (mel && nr % 2 === 0) ton(ljud.mus, 'square', hz(mel), hz(mel), sext * 1.4, t, 0.05);
        if (mel && nr % 2 === 1 && i < 8) ton(ljud.mus, 'square', hz(mel - 2), hz(mel - 2), sext * 1.4, t, 0.045);
        if (i % 2 === 1) ton(ljud.mus, 'sine', 5200, 4000, 0.025, t, 0.02);          // hi-hat-ticket
      }
      mus.nastaTakt += sext * 16; mus.takt += 1;
    }
  };
  schemalagg();
  mus.timer = setInterval(schemalagg, 200);
}
export function vaxlaMusik() {
  S.ljud.musik = S.ljud.musik > 0 ? 0 : 0.7;
  spara();
  if (!ljud.ctx) return;
  if (S.ljud.musik > 0 && !mus.igang && mus.onskad) musik(mus.onskad, true);
  else musikVolym(S.ljud.musik * MUSIKVOLYM, 0.3);
}
export function vaxlaLjud() { S.ljud.ljud = S.ljud.ljud > 0 ? 0 : 1; spara(); spela('tap'); }
// appen i bakgrunden: allt tyst (och syntslingan schemaläggs om när den kommer tillbaka)
export function tyst(av) {
  const c = ljud.ctx;
  if (!c) return;
  if (av) { c.suspend().catch(() => {}); return; }
  c.resume().then(() => { if (mus.timer) mus.nastaTakt = Math.max(mus.nastaTakt, c.currentTime + 0.05); }).catch(() => {});
}
