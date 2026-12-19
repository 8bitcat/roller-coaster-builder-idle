// Roller Coaster Builder: Idle – språken. Varje text i koden står som paret [engelska, svenska] och översätts med
// T(par, ...värden): svenska och engelska direkt ur paret, de andra tretton ur ordboken js/i18n/<kod>.js (nyckel = den
// engelska texten, engelskan visas om en text saknas). {0}, {1} … byts mot värdena. ?lang=<kod> i adressen tvingar fram
// ett språk (prov och butiksbilder). Pixeltypsnittet har bara latinska bokstäver, och alla femton språken skrivs så.
export const SPRAKLISTA = [
  ['en', 'English'], ['sv', 'Svenska'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'],
  ['it', 'Italiano'], ['pt', 'Português'], ['nl', 'Nederlands'], ['da', 'Dansk'], ['nb', 'Norsk'],
  ['fi', 'Suomi'], ['pl', 'Polski'], ['tr', 'Türkçe'], ['id', 'Bahasa Indonesia'], ['ms', 'Bahasa Melayu'],
];
const MINNE = 'coaster.sprak';
const KODER = new Set(SPRAKLISTA.map((r) => r[0]));
const SAMMA_SOM = { no: 'nb', nn: 'nb', in: 'id' };
function prova(f) { try { return f(); } catch { return null; } }

// adressen först, sedan spelarens eget val, sedan telefonens språk, annars engelska
function valjSprak() {
  const fran = [
    prova(() => new URLSearchParams(location.search).get('lang')),
    prova(() => localStorage.getItem(MINNE)),
    ...((typeof navigator !== 'undefined' && (navigator.languages || [navigator.language])) || [])
      .map((l) => String(l || '').slice(0, 2).toLowerCase()).map((k) => SAMMA_SOM[k] || k),
  ];
  return fran.find((k) => KODER.has(k)) || 'en';
}
export const SPRAK = typeof window === 'undefined' ? 'en' : valjSprak();
const ORD = SPRAK === 'en' || SPRAK === 'sv' ? {} : await import(`./i18n/${SPRAK}.js`).then((m) => m.default || {}).catch(() => ({}));

export function T(par, ...varden) {
  let s;
  if (!Array.isArray(par)) s = String(par ?? '');
  else if (SPRAK === 'sv') s = par[1] ?? par[0];
  else if (SPRAK === 'en') s = par[0];
  else s = ORD[par[0]] ?? par[0];
  for (let i = 0; i < varden.length; i++) s = s.split(`{${i}}`).join(String(varden[i]));
  return s;
}
export function sprakNamn(k = SPRAK) { return (SPRAKLISTA.find((r) => r[0] === k) || [0, 'English'])[1]; }
// byter språk och laddar om sidan utan ?lang
export function bytSprak(k) {
  if (!KODER.has(k) || k === SPRAK) return;
  prova(() => localStorage.setItem(MINNE, k));
  const adress = prova(() => new URL(location.href));
  if (!adress) { location.reload(); return; }
  adress.searchParams.delete('lang');
  location.replace(adress.toString());
}
// heltal i grupper om tre: komma på engelska, indonesiska och malajiska, annars mellanslag
export function tal(n) {
  const v = Math.trunc(+n || 0), skilj = SPRAK === 'en' || SPRAK === 'id' || SPRAK === 'ms' ? ',' : ' ';
  const siffror = String(Math.abs(v));
  let ut = '';
  for (let i = 0; i < siffror.length; i++) { if (i && (siffror.length - i) % 3 === 0) ut += skilj; ut += siffror[i]; }
  return (v < 0 ? '-' : '') + ut;
}
export function tid(sek) { const s = Math.max(0, Math.floor(sek)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
