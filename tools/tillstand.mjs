// Skriver ut fabrikens läge några gånger: node tools/tillstand.mjs [sekunder] [init-js]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const sek = +(process.argv[2] || 8), forst = process.argv[3] || '';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
pg.on('pageerror', (e) => console.log('FEL', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')));
await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
if (forst) await pg.addInitScript(forst);
await pg.goto(`http://127.0.0.1:${port}/?lang=sv&notch=1`);
for (let i = 0; i < sek; i++) {
  await pg.waitForTimeout(1000);
  console.log(await pg.evaluate(() => JSON.stringify({ guide: window.__guide(), ko: __F.ko.map((b) => [b.id, Math.round(b.x), Math.round(b.y), b.vag.length]),
    banor: __F.banor.map((ba) => ba.st.map((s) => s.typ[0] + (s.bil ? s.bil.id + ':' + s.bil.fas + ':' + Math.round(s.bil.y) + '/' + Math.round(s.y) + ':' + (s.bil.arbete || 0).toFixed(2) : '-')).join(' ')), mynt: __S.mynt })));
}
await br.close(); srv.close();
