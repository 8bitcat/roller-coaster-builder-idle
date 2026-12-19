// Tar en skärmbild av en sida: node tools/bild.mjs <sökväg> <ut.png> [bredd] [höjd] [vänta ms]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [, , sida, ut, w = 1500, h = 1200, vanta = 800] = process.argv;
const srv = await startServer(0); const PORT = srv.address().port;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('KONSOL:', m.text()); });
p.on('pageerror', (e) => console.log('FEL:', e.message));
await p.goto('http://127.0.0.1:' + PORT + '/' + sida);
await p.waitForTimeout(+vanta);
await p.screenshot({ path: ut });
await b.close(); srv.close();
