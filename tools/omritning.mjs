// Före- och efterbilder till omritningen: node tools/omritning.mjs fore|efter [bara,dessa]
// Varje scen byggs av samma sparfil, så att bilderna går att jämföra. Bilderna hamnar i tools/out/omritning/.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const sort = process.argv[2] || 'efter', bara = process.argv[3] ? process.argv[3].split(',') : null;
fs.mkdirSync('tools/out/omritning', { recursive: true });
const srv = await startServer(0), PORT = srv.address().port, errs = [];
const SARSK = ['radiobil', 'stock', 'spokhus', 'raket', 'kristall'];
const parkFor = (z) => ({ t: [{ att: 'karusell', niva: 4, klar: 0 }, { att: 'glass', niva: 3, klar: 0 }, { att: 'tekopp', niva: 5, klar: 0 }, { att: 'popcorn', niva: 2, klar: 0 }, { att: 'hjul', niva: 6, klar: 0 }, { att: 'wc', niva: 1, klar: 0 }, { att: 'tombola', niva: 3, klar: 0 }, { att: 'bergbana', niva: 10, klar: 0 }, { att: 'sockervadd', niva: 2, klar: 0 }, { att: SARSK[z], niva: 3, klar: 0 }], tema: { att: ['ballong', 'lemonad', 'pumpa', 'kakao', 'lemonad'][z], niva: 1, klar: 0 }, folk: { sopare: 2, mekaniker: 1, maskot: 2 }, besok: 500, stj: 4 });
const rik = (z = 0, o = {}) => ({ v: 1, mynt: 88000, gem: 240, zon: z, zoner: [0, 1, 2, 3, 4], park: { [z]: parkFor(z) }, guide: { steg: 9, del: 0, klar: true }, kop: { own: { drake: 1 }, tx: [] }, sett: { notis: 1, betyg: 1 }, sessioner: 5, samling: { pumpa: 1, ballong: 1 }, ...o });
const ruta = (n, d = {}) => ({ spar: rik(0), kam: 260, visa: [n, d] });
const SCENER = {
  start: { spar: null },
  'tom-park': { spar: rik(0, { mynt: 200, park: {}, kop: { own: {}, tx: [] } }), kam: 9999, visa: null, tom: true },
  'piren-nere': { spar: rik(0), kam: 9999 }, 'piren-mitt': { spar: rik(0), kam: 170 }, 'piren-uppe': { spar: rik(0), kam: 0 },
  'drake-last': { spar: rik(0, { kop: { own: {}, tx: [] } }), kam: 0 },
  skog: { spar: rik(1), kam: 60 }, spok: { spar: rik(2), kam: 60 }, rymd: { spar: rik(3), kam: 60 }, kristall: { spar: rik(4), kam: 60 },
  bygge: { spar: rik(0), kam: 170, forst: "(()=>{const x=__S.park[0].t[4];x.klar=Date.now()+30000;const y=__S.park[0].t[2];y.klar=Date.now()+4000;})()" },
  trasig: { spar: rik(0), kam: 230, forst: "__P.att[0]&&(__P.att[0].trasig=true);__P.att[4]&&(__P.att[4].trasig=true)" },
  fyrverkeri: { spar: rik(0, { fyr: Date.now() - 60000 }), kam: 200 },
  'ruta-bygg': { ...ruta('bygg', { i: 3 }) }, 'ruta-karusell': ruta('tomt', { i: 0 }), 'ruta-bergbana': ruta('tomt', { i: 7 }),
  'ruta-personal': ruta('personal'), 'ruta-pirkarta': ruta('pirkarta'), 'ruta-uppdrag': ruta('uppdrag'), 'ruta-butik': ruta('butik'), 'ruta-gava': ruta('gava'),
  'ruta-fyrverkeri': ruta('fyr'), 'ruta-vanner': ruta('vanner'), 'ruta-meny': ruta('install'), 'ruta-borta': ruta('bort', { res: { sek: 9 * 3600, summa: 12345, kedja: 0, full: true, turer: 300 } }),
  'ruta-stjarna': ruta('stjarna', { n: 3, mynt: 500, gem: 15, text: 'Nytt att bygga: Pariserhjul.' }), 'ruta-drake': ruta('erbjudande', { k: 'drake', skal: 'En drakbergbana!' }), 'ruta-notis': ruta('notis'),
};
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
async function ta(namn, s) {
  const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  pg.on('pageerror', (e) => errs.push(namn + ': ' + e.message + (e.stack || '').split('\n')[1]));
  pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) errs.push(namn + ': ' + m.text()); });
  for (const u of ['stats', 'appar', 'coaster']) await pg.route(`**/${u}.8bitcat.io/**`, (r) => r.fulfill({ status: 503, body: '' }));
  if (s.spar) await pg.addInitScript((j) => { if (!localStorage.getItem('coaster.spar')) localStorage.setItem('coaster.spar', j); }, JSON.stringify(s.tom ? { ...s.spar, park: undefined } : { ...s.spar, borta: Date.now(), gava: { i: 1, sista: '' } }));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch=1&testkop=1`);
  await pg.waitForFunction(() => window.__G && window.__zon, null, { timeout: 60000 });
  await pg.waitForTimeout(500);
  if (s.spar) {
    await pg.evaluate(() => { window.__ingenStj = true; for (let k = 0; k < 6 && window.__R.namn; k++) window.__stang(); if (!0) window.__sim(45); });
    if (s.forst) await pg.evaluate(s.forst);
    await pg.evaluate((k) => { window.__K.mal = null; window.__K.y = k; }, s.kam ?? 260);
    await pg.waitForTimeout(1400);
    await pg.evaluate(() => { for (let k = 0; k < 6 && window.__R.namn; k++) window.__stang(); });
    await pg.waitForTimeout(350);
    if (s.visa) await pg.evaluate(([a, b]) => window.__visa(a, b), s.visa);
  }
  await pg.waitForTimeout(700);
  await pg.screenshot({ path: `tools/out/omritning/${namn}-${sort}.png` });
  await pg.close();
}
const ko = Object.entries(SCENER).filter(([n]) => !bara || bara.includes(n));
await Promise.all([0, 1, 2, 3].map(async () => { while (ko.length) { const [n, s] = ko.shift(); try { await ta(n, s); } catch (e) { errs.push(n + ': ' + e.message); } } }));
console.log(errs.length ? 'FEL:\n' + [...new Set(errs)].join('\n') : 'Inga fel');
await br.close(); srv.close(); process.exit(errs.length ? 1 : 0);
