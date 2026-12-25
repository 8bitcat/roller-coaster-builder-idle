// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv|de…] [iphone69|iphone65|ipad]
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap  → app/store/iap/granskning.jpg (butiken med köpen, 1242×2208)
//   node tools/storebilder.mjs alla → alla 15 språk
// Bilderna ur den fria parken (tools/demopark.mjs): 1 bergbanan mitt i parken, 2 entrén, 3 hela parken, 4 natten med lyktorna,
// 5 byggmenyn, 6 vinterparken i snö.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
import { demopark } from './demopark.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9100 + Math.floor(Math.random() * 300);
const IAP = process.argv[2] === 'iap';
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const SPRAK = IAP ? ['en'] : process.argv[2] === 'alla' ? ALLA : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 }, iap: { vp: [414, 736], dpr: 3 } };
const ENHETER = IAP ? ['iap'] : process.argv[3] ? [process.argv[3]] : ['iphone69', 'ipad'];      // 6,5" behövs inte när 6,9" finns

const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
async function sida(lang, enh, datum) {
  const E = ENHET[enh], pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/coaster.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
  await pg.addInitScript((d) => { if (!sessionStorage.getItem('lagd')) { localStorage.clear(); sessionStorage.setItem('lagd', '1'); } window.__ingenStj = true; window.__datum = d; }, datum);
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${enh.startsWith('iphone') || IAP ? '&notch=1' : ''}`);
  await pg.waitForFunction(() => !!window.__G && !!window.__zon && !!window.__vy, null, { timeout: 20000 });
  await pg.evaluate(async () => { window.__D = await import('/js/data.js'); });
  await pg.evaluate(demopark, {});
  const ev = (f, a) => pg.evaluate(f, a);
  const q = { pg, ev, n: 0, mapp: IAP ? path.join(ROOT, 'app', 'store', 'iap') : path.join(ROOT, 'app', 'store', 'skarmbilder', lang),
    ren: () => ev(() => { while (window.__R.namn) window.__stang(); window.__P.skrap = []; for (const a of window.__P.att.values()) if (a.trasig) a.trasig = false; window.__G.meddelande = null; window.__ingenStj = true; }),
    till: (x, y) => ev(([x, y]) => { const K = window.__K; K.x = x * 16 - K.vw / 2; K.y = y * 16 - K.vh / 2; }, [x, y]),
    bild: async (nr) => { await pg.waitForTimeout(700); await q.ren(); await pg.waitForTimeout(250); await pg.screenshot({ path: path.join(q.mapp, `${enh}-${nr}.png`) }); q.n++; } };
  fs.mkdirSync(q.mapp, { recursive: true });
  await pg.waitForTimeout(500); await q.ren();
  return q;
}
for (const lang of SPRAK) for (const enh of ENHETER) {
  const q = await sida(lang, enh, '2026-08-15T12:00'), { ev, pg } = q;
  if (IAP) {
    await ev(() => window.__visa('butik', {}));
    await pg.waitForTimeout(700); await pg.screenshot({ path: path.join(q.mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
    console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
  }
  await ev(() => { window.__sim(150); window.__S.dygn = 0.3; });
  await q.till(17, 24.5); await q.bild(1);                                                     // bergbanan
  await q.till(15, 35); await q.bild(2);                                                       // entrén
  await ev(() => window.__vy.zooma(true)); await pg.waitForTimeout(900); await q.bild(3);      // hela parken
  await ev(() => window.__vy.zooma(false)); await pg.waitForTimeout(900);
  await ev(() => { window.__S.dygn = 0.86; }); await q.till(24, 18); await q.bild(4);          // natten
  await ev(() => { window.__S.dygn = 0.3; }); await q.till(8, 24.5); await ev(() => { window.__G.meny = true; }); await q.bild(5);   // byggmenyn
  await pg.close();
  const v = await sida(lang, enh, '2026-12-15T12:00');
  await v.ev(() => { const V = window.__varld, S = window.__S; S.mynt = 1e9; let n = 0; for (const o of [...S.karta.obj]) if (['trad', 'korsbar'].includes(o.id) && n++ % 2) { V.riv(o.x, o.y); const p = V.placera(n % 5 ? 'julgran' : 'snogubbe', o.x, o.y); if (p) p.klar = 0; } S.mynt = 48250; window.__sim(150); S.dygn = 0.3; });
  await v.till(15, 33.5); await v.bild(6);                                                       // vintern
  console.log(`✓ ${lang} ${enh}: ${q.n + v.n} bilder`);
  await v.pg.close();
}
if (fel.length) { console.log('FEL:\n' + [...new Set(fel)].join('\n')); process.exitCode = 1; }
process.exit(process.exitCode || 0);
