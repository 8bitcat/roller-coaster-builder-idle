// Snabbprov i telefonformat: node tools/kolla.mjs [ut.png] [frågesträng] [ms]   (skriver ut konsolfel)
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [, , ut = 'shots/kolla.png', q = '', ms = 1500] = process.argv;
const srv = await startServer(0), PORT = srv.address().port;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('KONSOL:', m.text()); });
p.on('pageerror', (e) => console.log('FEL:', e.message, e.stack?.split('\n')[1]));
await p.goto(`http://127.0.0.1:${PORT}/index.html${q}`);
await p.waitForTimeout(+ms);
await p.screenshot({ path: ut });
await b.close(); srv.close();
