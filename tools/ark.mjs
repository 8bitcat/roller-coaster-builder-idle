// Skärmbild av ett ritark i tools/: node tools/ark.mjs <namn> [ut.png]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const namn = process.argv[2], ut = process.argv[3] || `shots/ark-${namn}.png`;
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 1900, height: 1000 } });
pg.on('pageerror', (e) => console.log('FEL', e.message));
pg.on('console', (m) => { if (m.type() === 'error') console.log('KONSOL', m.text()); });
await pg.goto(`http://127.0.0.1:${port}/tools/${namn}.html`);
await pg.waitForFunction(() => window.klar, null, { timeout: 20000 });
await pg.locator('canvas').first().screenshot({ path: ut });
console.log(ut);
await br.close(); srv.close();
