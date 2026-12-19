// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv|de…] [iphone69|iphone65|ipad]
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap  → app/store/iap/granskning.jpg (butiken med köpen, 1242×2208)
//   node tools/storebilder.mjs alla → alla 15 språk
// Bilderna (fabriken på Hamnen med fem hallar och bana 2): 1 fabriken med bilar i båda banorna, 2 putsen och vaxet längre ner,
// 3 Tvätthallen med personal och maskin, 4 hallarna, 5 runt biltvätten, 6 Bilboken.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9100 + Math.floor(Math.random() * 300);
const IAP = process.argv[2] === 'iap';
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const SPRAK = IAP ? ['en'] : process.argv[2] === 'alla' ? ALLA : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 }, iap: { vp: [414, 736], dpr: 3 } };
const ENHETER = IAP ? ['iap'] : process.argv[3] ? [process.argv[3]] : ['iphone69', 'ipad'];      // 6,5" behövs inte när 6,9" finns

// en spelare som kommit en bit: Hamnen med fem hallar, personal, maskiner, alla områden och bana 2, halva Bilboken
function spar(p = 2) {
  const nu = Date.now(), d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const bok = { 0: 14, 1: 11, 2: 9, 3: 8, 4: 6, 5: 5, 6: 4, 7: 2, 8: 3, 12: 1 };
  const hamnen = { h: { tvatt: { folk: ['Majken', 'Bengt', 'Sigge'], m: 2 }, skolj: { folk: ['Kalle', 'Ada'], m: 2 }, tork: { folk: ['Nils'], m: 1 },
    puts: { folk: ['Greta', 'Olle'], m: 0 }, vax: { folk: ['Saga'], m: 0 } }, o: { skylt: 3, kafe: 2, rast: 1, bana: 1 } };
  return {
    v: 1, skapad: nu - 9 * 864e5, mynt: 18450, namnNr: 12,
    plats: p, platser: [0, 1, 2, 3].filter((i) => i <= Math.max(p, 2)), stj: [160, 140, 96, 40, 0],
    fab: { [p]: hamnen, 0: { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 3 }, skolj: { folk: ['Sigge'], m: 2 }, tork: { folk: ['Kalle'], m: 2 } }, o: { skylt: 2 } } },
    dag: { n: 9, bilar: 11 }, bok, sidor: { 0: nu - 3e8 }, borste: true,
    special: { dag: idag, klar: true, modell: 12 },
    tvattade: 186, auto: 240, intakt: 61200, gick: 12, vecka: { v: '', n: 0 },
    gava: { i: 5, sista: idag }, svit: { n: 6, sista: idag, bast: 6, forlat: '' }, borta: nu,
    kop: { own: {}, tx: [] }, erbj: { start: nu - 4e8, startSedd: true, gata: true, gyllene: true },
    guide: { steg: 6, del: 0, klar: true }, dagar: [idag], sessioner: 30, nick: 'Sudsy Racer 42',
    ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true }, ab: 'a',
  };
}

const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
for (const lang of SPRAK) for (const enh of ENHETER) {
  const E = ENHET[enh];
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
  const plats = process.env.PLATS ? +process.env.PLATS : 2;
  await pg.addInitScript((s) => { if (!sessionStorage.getItem('lagd')) { localStorage.setItem('carwash.spar', JSON.stringify(s)); sessionStorage.setItem('lagd', '1'); } }, spar(plats));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${enh.startsWith('iphone') || IAP ? '&notch=1' : ''}`);
  await pg.waitForFunction(() => !!window.__G && !!window.__zon, null, { timeout: 20000 });
  const ev = (f, a) => pg.evaluate(f, a);
  const stang = () => ev(() => { while (window.__R.namn) window.__stang(); });
  await pg.waitForTimeout(600); await stang();
  const mapp = IAP ? path.join(ROOT, 'app', 'store', 'iap') : path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  if (IAP) {
    await ev(() => window.__visa('butik', {}));
    await pg.waitForTimeout(700); await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
    console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
  }
  let n = 0;
  const bild = async (vanta, nr) => { await pg.waitForTimeout(vanta); await pg.screenshot({ path: path.join(mapp, `${enh}-${nr}.png`) }); n++; };
  const kamera = (rad) => ev((rad) => { const r = window.__FL.rader[rad]; window.__K.mal = Math.max(0, r ? r.y - 30 : 0); }, rad);
  // fabriken får gå en stund så att kön, hallarna och bilarna fylls
  await ev(() => window.__sim(70)); await stang();
  // 1. fabriken: rödljusen och hallarna uppifrån med bilar i båda banorna (rapporten p6: första bilden visar fabriken)
  await ev(() => { const y = Math.max(0, window.__FL.rader[0].y - 34); window.__K.mal = y; window.__K.y = y; }); await bild(1500, 1); await stang();
  // 2. putsen och vaxet längre ner
  await ev(() => window.__sim(6)); await stang();
  await kamera(2); await bild(1800, 2); await stang();
  // 3. Tvätthallen med personal och maskin
  await ev(() => { window.__K.mal = 0; }); await pg.waitForTimeout(800);
  await ev(() => window.__visa('hall', { id: 'tvatt' })); await bild(700, 3); await stang();
  // 4. hallarna
  await ev(() => window.__visa('hallar', {})); await bild(700, 4); await stang();
  // 5. runt biltvätten
  await ev(() => window.__visa('omraden', {})); await bild(700, 5); await stang();
  // 6. Bilboken
  await ev(() => window.__visa('bok', { sida: 0 })); await bild(700, 6); await stang();
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
if (fel.length) { console.log('FEL:\n' + [...new Set(fel)].join('\n')); process.exitCode = 1; }
process.exit(process.exitCode || 0);
