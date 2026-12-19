// Spelar guiden som en ny spelare och tar skärmbilder: node tools/guideprov.mjs [sv|en]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const lang = process.argv[2] || 'sv';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
const fel = [];
pg.on('pageerror', (e) => { fel.push(e.message); console.log('FEL', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')); });
await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1`);
let n = 0;
const bild = async (namn) => { await pg.waitForTimeout(250); await pg.screenshot({ path: `shots/g-${String(++n).padStart(2, '0')}-${namn}.png` }); };
const ev = (f, a) => pg.evaluate(f, a);
async function tryck(id, max = 80) {
  for (let f = 0; f < max; f++) {
    const p = await ev((id) => { const z = window.__zon(id); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; }, id);
    if (p) { await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(300); return true; }
    await pg.waitForTimeout(150);
  }
  throw new Error('hittar inte ' + id);
}
await pg.waitForFunction(() => window.__zon && window.__zon('hjalp_tvatt*'), null, { timeout: 30000 });
await bild('hjalp');
for (let i = 0; i < 40 && await ev(() => window.__guide() === 'hjalp'); i++) { try { await tryck('hjalp_tvatt*', 10); } catch { await pg.waitForTimeout(300); } }
await bild('betalt');
await pg.waitForTimeout(800);
await bild('bygg');
await tryck('bygg_skolj'); await bild('hall-bygg');
await tryck('bygg_knapp'); await pg.waitForTimeout(800); await bild('byggd');
await tryck('hall_tvatt'); await bild('hall-tvatt');
await tryck('anst'); await bild('anstalld');
await tryck('maskin'); await bild('maskin');
await tryck('stang');
await pg.waitForTimeout(600); await bild('mal');
await tryck('guide_nasta');
console.log('guide:', await ev(() => window.__guide()), 'mynt', await ev(() => window.__S.mynt));
await pg.waitForTimeout(12000); await bild('efter12s');
await pg.waitForTimeout(15000); await bild('efter27s');
console.log(fel.length ? 'FEL: ' + fel.length : 'inga fel');
process.exit(0);
