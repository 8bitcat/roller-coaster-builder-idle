// Galleri över åken och stånden: node tools/rgalleri.mjs ut.png karusell,hjul [antal] [skala]
import { chromium } from 'playwright'; import { startServer } from './serve.mjs';
const [ut, l, n = 4, k = 4] = process.argv.slice(2), s = await startServer(0), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1800, height: 1600 } });
p.on('pageerror', (e) => console.log('FEL', e.message, e.stack.split('\n')[1])); p.on('console', (m) => m.type() === 'error' && console.log(m.text()));
await p.goto(`http://127.0.0.1:${s.address().port}/tools/${l === 'fig' ? 'f' : l === 'ikoner' ? 'i' : 'r'}galleri.html?l=${l}&n=${n}&k=${k}`); await p.waitForFunction(() => window.klar, null, { timeout: 9000 }).catch(() => {}); await p.locator('#ut').screenshot({ path: ut }); await b.close(); s.close();
