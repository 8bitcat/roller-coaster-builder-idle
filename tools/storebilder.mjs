// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv|de…] [iphone69|iphone65|ipad]
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap  → app/store/iap/granskning.jpg (butiken med köpen, 1242×2208)
//   node tools/storebilder.mjs alla → alla 15 språk
// Bilderna (en spelare som kommit en bit, Brightpier med tre stjärnor och Skogsdalen öppen): 1 piren full av besökare,
// 2 Skogsdalen med stockrännan, 3 bergbanan med uppgraderingen, 4 Pips uppdrag, 5 pirkartan, 6 bygglistan.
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

// en spelare som kommit en bit: alla tio tomter på piren byggda, tre stjärnor, Skogsdalen öppen med halva parken
function spar() {
  const nu = Date.now(), d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const t = (att, niva) => ({ att, niva, klar: 0 });
  const piren = { t: [t('karusell', 6), t('glass', 5), t('tekopp', 5), t('popcorn', 4), t('wc', 2), t('hjul', 4), t('tombola', 3), t('sockervadd', 3), t('bergbana', 3), t('radiobil', 2)],
    tema: t('lemonad', 1), folk: { sopare: 3, mekaniker: 2, maskot: 1 }, besok: 1840, stj: 4 };
  const skog = { t: [t('karusell', 3), t('glass', 3), t('tekopp', 2), t('stock', 2), t('popcorn', 2), t('hjul', 1), null, null, null, null],
    tema: null, folk: { sopare: 1, mekaniker: 1, maskot: 0 }, besok: 260, stj: 1 };
  return {
    v: 1, skapad: nu - 9 * 864e5, mynt: 48250, gem: 64, zon: 0, zoner: [0, 1], park: { 0: piren, 1: skog },
    samling: { lemonad: nu - 3e8 }, turer: 5120, intakt: 214000,
    dag: { d: idag, turer: 180, uppgr: 3, skrap: 4, laga: 1, glada: 34, mynt: 9000, hjalp: 6, klara: [], alla: false },
    gava: { i: 5, sista: idag }, svit: { n: 6, sista: idag, bast: 6, forlat: '' }, borta: nu, fyr: 0, boost: 0,
    kop: { own: {}, tx: [] }, erbj: { start: nu - 4e8, startSedd: true, guldkassa: true, drake: true, ficka: idag },
    guide: { steg: 6, del: 0, klar: true }, dagar: [idag], sessioner: 30, nick: 'Loopy Rider 42',
    ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, trasig: true, tappade: true, ingen_wc: true, pigga: true, tio_turer: true }, namnNr: 12, ab: 'a',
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
  await pg.route('**/coaster.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
  await pg.addInitScript((s) => { if (!sessionStorage.getItem('lagd')) { localStorage.setItem('coaster.spar', JSON.stringify(s)); sessionStorage.setItem('lagd', '1'); } window.__ingenStj = true; }, spar());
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
  // parken får gå en stund så att köerna och stigarna fylls med besökare
  await ev(() => window.__sim(80)); await stang();
  // 1. piren: tekopparna, karusellen, glasståndet och entrén längst ner, fullt med besökare
  await ev(() => { window.__K.y = 9999; }); await ev(() => window.__sim(4)); await bild(1500, 1); await stang();
  // 2. Skogsdalen med stockrännan
  await ev(() => window.__byt(1)); await ev(() => window.__sim(80)); await stang();
  await ev(() => { window.__K.y = 9999; }); await bild(1500, 2); await stang();
  await ev(() => window.__byt(0)); await ev(() => window.__sim(40)); await stang();
  // 3. bergbanan med uppgraderingen (kameran uppe vid bergbanan)
  await ev(() => { window.__K.y = 0; }); await pg.waitForTimeout(500);
  await ev(() => window.__visa('tomt', { i: 8 })); await bild(900, 3); await stang();
  // 4. Pips uppdrag
  await ev(() => window.__visa('uppdrag', {})); await bild(700, 4); await stang();
  // 5. pirkartan
  await ev(() => window.__visa('pirkarta', {})); await bild(700, 5); await stang();
  // 6. bygglistan i Skogsdalen (tom tomt)
  await ev(() => window.__byt(1)); await ev(() => window.__sim(20)); await stang();
  await ev(() => window.__visa('bygg', { i: 6 })); await bild(900, 6); await stang();
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
if (fel.length) { console.log('FEL:\n' + [...new Set(fel)].join('\n')); process.exitCode = 1; }
process.exit(process.exitCode || 0);
