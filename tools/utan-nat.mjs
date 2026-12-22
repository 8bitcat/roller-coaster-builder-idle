// Prov utan nät (Apple 2.1a): alla anrop utanför den egna servern bryts. Spelet ska ändå starta och gå att spela.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9600 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
const errs = [];
pg.on('pageerror', (e) => errs.push(e.message));
await pg.route((u) => !u.href.startsWith(`http://127.0.0.1:${PORT}/`), (r) => r.abort('internetdisconnected'));
const t0 = Date.now();
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en`);
await pg.waitForFunction(() => window.__G && window.__zon, null, { timeout: 15000 });
const ms = Date.now() - t0;
await pg.evaluate(() => { const S = window.__S; S.guide = { steg: 9, del: 0, klar: true }; S.mynt = 5000; });
for (const m of ['vanner', 'topp', 'fler', 'butik', 'gava', 'install']) { await pg.evaluate((k) => { window.__stang(); window.__visa(k); }, m); await pg.waitForTimeout(500); }
await pg.evaluate(() => { for (let k = 0; k < 8 && window.__R.namn; k++) window.__stang(); });
const fore = await pg.evaluate(() => window.__S.mynt); await pg.evaluate(() => window.__sim(30));
const ok = await pg.evaluate((f) => window.__S.mynt > f, fore);
await pg.waitForTimeout(400);
await pg.screenshot({ path: 'shots/utan-nat.png' });
console.log(`start utan nät: ${ms} ms · parken tjänar: ${ok} · sidfel: ${errs.length ? errs.join(' | ') : 'inga'}`);
await br.close(); srv.close?.();
process.exit(ok && !errs.length ? 0 : 1);
