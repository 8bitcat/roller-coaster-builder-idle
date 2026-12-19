import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 700, height: 200 } });
await pg.goto(`http://127.0.0.1:${port}/?lang=sv`); await pg.waitForFunction(() => window.ARK && window.__G, null, { timeout: 60000 });
const url = await pg.evaluate(async () => {
  const G = await import('./js/grafik.js'); const F = await import('./js/figurer.js');
  const n = ['mynt','stjarna','las','bock','gava','uppgr','personal','plats','bok','skum','borste','skolj','flakt','vax','skylt','kaffe','tunnel','gata','dela','topp','fler','vanner','install','bil','klocka','hjarta','okand'];
  const c = document.createElement('canvas'); c.width = 30 * 16 * 3 / 2; c.height = 140; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.fillStyle = '#7a4f3a'; g.fillRect(0, 0, c.width, c.height);
  n.forEach((k, i) => g.drawImage(G.ikon(k), 4 + (i % 14) * 50, 4 + Math.floor(i / 14) * 44, 36, 36));
  const folk = [F.FOLK.majken, F.FOLK.bengt, F.FOLK.sigge, F.utseende(3), F.utseende(7), F.utseende(11)];
  folk.forEach((L, i) => [0, 1, 2].forEach((d, j) => g.drawImage(F.figur(L, d, j), 4 + (i * 3 + j) * 38, 92, 32, 52)));
  return c.toDataURL();
});
const fs = await import('node:fs'); fs.writeFileSync('shots/ikonark.png', Buffer.from(url.split(',')[1], 'base64'));
await br.close(); srv.close(); process.exit(0);
