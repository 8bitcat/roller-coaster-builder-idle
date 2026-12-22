import { chromium } from 'playwright'; import { startServer } from './serve.mjs';
const srv = await startServer(0), br = await chromium.launch({ args: ['--use-angle=d3d11'] }); let fel = 0;
for (const l of process.argv.slice(2)) { const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }); pg.on('pageerror', (e) => { fel++; console.log(l, e.message); });
  await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/?lang=${l}&notch=1`); await pg.waitForFunction(() => window.__G && window.__zon);
  const s = async (n, f) => { await pg.evaluate(f); await pg.waitForTimeout(450); await pg.screenshot({ path: `shots/b-${l}-${n}.png` }); await pg.evaluate(() => { for (let k = 0; k < 9 && window.__R.namn; k++) window.__stang(); }); await pg.waitForTimeout(250); };
  await pg.evaluate(() => { const S = window.__S; S.guide = { steg: 9, del: 0, klar: true }; S.gava.sista = new Date().toLocaleDateString('sv'); S.mynt = 90000; S.gem = 40; S.park[0].stj = 3; S.park[0].t[1] = { att: 'glass', niva: 3, klar: 0 }; S.park[0].t[2] = { att: 'bergbana', niva: 1, klar: Date.now() + 9e5 }; S.park[0].t[3] = { att: 'wc', niva: 2, klar: 0 }; });
  await s('1gratis', () => window.__visa('bygge', { i: 2 }));
  await pg.evaluate(() => { window.__S.sett.gratisHopp = true; });
  await s('2pris', () => window.__visa('bygge', { i: 2 }));
  await s('3fattig', () => { window.__S.gem = 1; window.__visa('bygge', { i: 2 }); });
  await s('4fyr', () => { window.__S.gem = 40; window.__S.fyr = Date.now() - 2 * 36e5; window.__visa('fyr'); });
  await s('5butik', () => window.__visa('butik')); await s('6karta', () => window.__visa('pirkarta'));
  await s('7erbj', () => window.__visa('erbjudande', { k: 'startpaket' }));
  await s('8uppdrag', () => { const S = window.__S; S.zoner = [0, 1]; window.__byt(1); window.__visa('uppdrag'); }); await s('9tema', () => { window.__S.gem = 40; window.__visa('bygg', { i: 'tema' }); }); // ädelstenarna: ny spelare andra dagen, och en sparfil från 1.0.1
  for (const [n, ny] of [['ny', true], ['gammal', false]]) { await pg.evaluate((ny) => { const S = window.__S; S.bal.ny = ny; S.dagar = ['2026-12-01', '2026-12-02']; S.gava.sista = ''; S.gava.i = 2; }, ny); await s('g' + n + '-gava', () => window.__visa('gava')); await s('g' + n + '-uppdrag', () => window.__visa('uppdrag')); }
  await pg.close(); }
console.log('fel', fel); await br.close(); srv.close(); process.exit(0);
