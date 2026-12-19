// Tar fram texterna som saknas per språk: node tools/i18n-saknas.mjs  → tools/i18n/saknas-<kod>.json
// Sammanfogar sedan: node tools/i18n-saknas.mjs slå  → js/i18n/<kod>.js = gamla översättningar som fortfarande används + tools/i18n/ny-<kod>.json
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SPRAK = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const NAMN = { de: 'German', fr: 'French', es: 'Spanish', it: 'Italian', pt: 'Portuguese', nl: 'Dutch', da: 'Danish', nb: 'Norwegian', fi: 'Finnish', pl: 'Polish', tr: 'Turkish', id: 'Indonesian', ms: 'Malay' };
const kalla = JSON.parse(fs.readFileSync(path.join(ROT, 'tools/i18n/kalla.json'), 'utf8'));
const slå = process.argv[2] === 'slå';
for (const k of SPRAK) {
  const f = path.join(ROT, 'js/i18n', k + '.js');
  const gammal = (await import('file:///' + f.replace(/\\/g, '/') + '?t=' + Date.now())).default;
  if (!slå) {
    const saknas = kalla.filter((x) => !(x.en in gammal));
    fs.writeFileSync(path.join(ROT, 'tools/i18n', `saknas-${k}.json`), JSON.stringify(saknas, null, 1));
    console.log(k, saknas.length, 'saknas');
    continue;
  }
  const ny = JSON.parse(fs.readFileSync(path.join(ROT, 'tools/i18n', `ny-${k}.json`), 'utf8'));
  const ut = {};
  for (const x of kalla) { const v = x.en in ny ? ny[x.en] : gammal[x.en]; if (v != null) ut[x.en] = v; }
  const rader = Object.entries(ut).map(([a, b]) => `  ${JSON.stringify(a)}: ${JSON.stringify(b)},`);
  fs.writeFileSync(f, `// Roller Coaster Builder – ${NAMN[k]}. Key = English text, value = translation.\nexport default {\n${rader.join('\n')}\n};\n`);
  console.log(k, Object.keys(ut).length, 'texter');
}
