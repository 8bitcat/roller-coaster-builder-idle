// Skärmbild av galleriet: node tools/galleri.mjs <modul> [frågesträng]
//   node tools/galleri.mjs akA
//   node tools/galleri.mjs akA "bara=karusell&ramar=8&dt=0.1&skala=4"
//   node tools/galleri.mjs folk "w=400&h=320"
// Bilden hamnar i shots/galleri-<modul>[-<namn>].png. Fel i konsolen skrivs ut.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const mod = process.argv[2] || 'akA', extra = process.argv[3] || '', namn = process.argv[4] || '';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 1 });
let fel = 0;
pg.on('pageerror', (e) => { fel++; console.log('FEL', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')); });
pg.on('console', (m) => { if (m.type() === 'error') { fel++; console.log('KONSOL', m.text()); } });
await pg.goto(`http://127.0.0.1:${port}/tools/galleri.html?mod=${mod}&${extra}`);
await pg.waitForFunction(() => window.__klar === true, null, { timeout: 20000 }).catch(() => console.log('galleriet blev inte klart'));
await pg.waitForTimeout(300);
const fil = `shots/galleri-${mod}${namn ? '-' + namn : ''}.png`;
await (await pg.$('#c')).screenshot({ path: fil });
console.log(fil, fel ? `(${fel} fel)` : '(inga fel)');
await br.close(); srv.close();
