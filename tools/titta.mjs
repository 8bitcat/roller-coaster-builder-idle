// Snabbtitt: startar spelet som ny spelare (eller med ?-parametrar), väntar och tar skärmbilder.
// node tools/titta.mjs [namn] [sekunder] [js-att-köra-först]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const namn = process.argv[2] || 'titt', sek = +(process.argv[3] || 6), forst = process.argv[4] || '';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
pg.on('pageerror', (e) => console.log('FEL', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) console.log('KONSOL', m.text()); });
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
if (forst) await pg.addInitScript(forst);
await pg.goto(`http://127.0.0.1:${port}/?lang=sv&notch=1`);
await pg.waitForTimeout(sek * 1000);
await pg.screenshot({ path: `shots/${namn}.png` });
console.log(`shots/${namn}.png`);
await br.close(); srv.close();
