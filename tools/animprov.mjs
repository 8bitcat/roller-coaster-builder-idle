// Filmremsor av animationerna: varje scen blir en bild med 8 rutor i följd (shots/anim-<scen>.png).
// node tools/animprov.mjs [scen …]   scener: karusell ut folk ballong klar riv lagad fyr stjarna mynt
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const vill = process.argv.slice(2);
const srv = await startServer(0), PORT = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
const errs = [];
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
for (const s of ['stats', 'appar', 'coaster']) await pg.route(`**/${s}.8bitcat.io/**`, (r) => r.fulfill({ status: 503, body: '' }));
fs.mkdirSync('shots', { recursive: true });
await pg.clock.install();
await pg.addInitScript(() => { if (!sessionStorage.getItem('prov')) { localStorage.clear(); sessionStorage.setItem('prov', '1'); } });
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch=1`);
for (let k = 0; !(await pg.evaluate(() => !!(window.__G && window.__zon && window.__vy))); k++) { if (errs.length || k > 100) { console.log('STARTAR INTE', errs.join('\n')); process.exit(1); } await pg.clock.runFor(100); await new Promise((o) => setTimeout(o, 50)); }
const ev = (f, a) => pg.evaluate(f, a);
const kor = (ms) => pg.clock.runFor(ms);
await kor(500);
await ev(() => {
  const S = window.__S, V = window.__varld; S.guide.klar = true; S.sett.placera_hjalp = true; S.mynt = 90000; S.stj = 3; S.gava.sista = window.__lager.idag(); S.dygn = 0.2;
  for (const y of [31, 30, 29, 28]) V.laggVag(15, y);
  V.placera('glass', 12, 31); window.__tek = V.placera('tekoppar', 19, 28).n; for (const o of S.karta.obj) o.klar = 0;
  window.__lager.spara(true);
});
const stang = async () => { for (let k = 0; k < 8 && (await ev(() => !!window.__R.namn)); k++) { await ev(() => window.__stang()); await kor(300); } };
await stang();
await ev(() => window.__sim(70)); await kor(300);
await pg.clock.pauseAt(new Date(await ev(() => Date.now()) + 50));
// en remsa: n bilder med ms emellan, utsnitt i CSS-punkter
const ark = [];
async function remsa(namn, ms, klipp, n = 8) {
  const bilder = [];
  for (let k = 0; k < n; k++) { bilder.push((await pg.screenshot({ clip: klipp })).toString('base64')); for (let q = 0; q < ms; q += 33) await kor(33); }
  ark.push([namn, bilder, klipp]);
}
const hel = { x: 0, y: 120, width: 390, height: 590 };
async function runt(tx, ty, w = 190, h = 190) {
  const [x, y] = await ev(([tx, ty]) => { window.__vy.visaRuta(tx, ty, true); const [a, b] = window.__vy.tillSkarm(tx * 16, ty * 16), r = document.getElementById('spel').getBoundingClientRect(), k = r.height / window.__V.H; return [a * k, b * k]; }, [tx, ty]);
  await kor(40);
  return { x: Math.max(0, Math.min(390 - w, x - w / 2)), y: Math.max(100, Math.min(720 - h, y - h / 2)), width: w, height: h };
}
const SCEN = {
  async karusell() { // stannar mjukt, och åkarna kliver ut
    const k = await runt(17.5, 29); await ev(() => { const o = window.__S.karta.obj.find((q) => q.id === 'karusell'), a = window.__sim$.attLage(o); for (let i = 0; i < 4000 && !(a.fas === 'kor' && a.t < 1.3 && a.aker.length > 2); i++) window.__sim(0.05); }); await kor(33); await remsa('karusell', 330, k); },
  async folk() { await remsa('folk', 260, await runt(15.5, 32, 230, 230)); },
  async ballong() { await ev(() => { window.__S.personal = []; window.__lager.sokande('maskot'); const p = window.__lager.anstall('maskot', 0); p.hem = [15, 32]; p.s = [5, 5]; window.__sim(1); for (let i = 0; i < 6000; i++) { window.__sim(0.05); const q = window.__P.personal.find((x) => x.typ === 'maskot'); if (q && q.handling === 'ger') break; } });
    const [x, y] = await ev(() => { const q = window.__P.personal.find((x) => x.typ === 'maskot'); return [q.x / 16, q.y / 16 - 1]; }); await remsa('ballong', 130, await runt(x, y, 150, 150)); },
  async klar() { const k = await runt(10, 28); await ev(() => { let o = null; for (let y = 26; y < 31 && !o; y++) for (let x = 8; x < 11 && !o; x++) o = window.__varld.placera('karusell', x, y); o.klar = Date.now() + 100; }); await remsa('klar', 130, k); },
  async riv() { const k = await runt(20.5, 29.5); await ev(() => { const o = window.__S.karta.obj.find((q) => q.n === window.__tek); window.__varld.riv(o.x, o.y); }); await remsa('riv', 100, k); },
  async lagad() { const k = await runt(17.5, 28); await ev(() => { const o = window.__S.karta.obj.find((q) => q.id === 'karusell'), a = window.__sim$.attLage(o); a.trasig = true; a.laga = 0.3; }); await remsa('lagad', 165, k); },
  async fyr() { await ev(() => { window.__S.dygn = 0.76; window.__sim(0.1); window.__fyr(26, true); }); await kor(900); await remsa('fyr', 330, hel, 6); },
  async stjarna() { await stang(); await ev(() => window.__visa('stjarna', { n: 3, text: 'Nytt att forska fram: Pariserhjul', mynt: 600, gem: 10 })); await kor(33); await remsa('stjarna', 265, { x: 0, y: 260, width: 390, height: 540 }, 8); await stang(); },
  async mynt() { await stang(); await ev(() => { window.__S.gava.sista = ''; window.__visa('gava'); }); await kor(400); const z = await ev(() => { const z = window.__zoner().find((q) => /^(ta|gava)/.test(q.id) && q.gor && q.y > window.__V.H * 0.6), r = document.getElementById('spel').getBoundingClientRect(), k = r.height / window.__V.H; return [(z.x + z.w / 2) * k, (z.y + z.h / 2) * k]; }); await pg.mouse.move(...z); await pg.mouse.down(); await kor(33); await pg.mouse.up(); await kor(66); await remsa('mynt', 130, { x: 0, y: 50, width: 390, height: 750 }, 6); await stang(); },
};
const t0 = Date.now(); let fel = 0;
for (const [namn, f] of Object.entries(SCEN)) if (!vill.length || vill.includes(namn)) { try { await f(); console.log(namn, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } catch (e) { fel++; console.log('STOPP', namn, e.message.split('\n')[0]); } }
// remsorna sätts ihop i webbläsaren
const sida = await br.newPage({ viewport: { width: 1600, height: 900 } });
for (const [namn, bilder] of ark) {
  await sida.setContent(`<body style="margin:0;background:#222;display:inline-flex;gap:4px">${bilder.map((b) => `<img src="data:image/png;base64,${b}" style="height:${namn === 'fyr' || namn === 'stjarna' || namn === 'mynt' ? 380 : 260}px">`).join('')}</body>`);
  await (await sida.$('body')).screenshot({ path: `shots/anim-${namn}.png` });
}
console.log(errs.length ? 'FEL:\n' + [...new Set(errs)].join('\n') : fel ? 'STANNADE' : 'Inga fel');
await br.close(); srv.close(); process.exit(errs.length || fel ? 1 : 0);
