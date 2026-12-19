// Roller Coaster Builder – språken. En text i spelet skrivs som paret [engelska, svenska] och slås upp med T(par, ...argument).
// Övriga tretton språk är ordböcker i js/i18n/<kod>.js där nyckeln är den engelska texten. Saknas något visas
// engelskan, och {0}, {1} … ersätts med argumenten. ?lang=<kod> i adressen väljer språk (prov och butiksbilder).
// Pixeltypsnittet ritar bara latinska bokstäver, så alla språk är sådana.
export const SPRAKLISTA = [
  ['en', 'English'], ['sv', 'Svenska'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'],
  ['it', 'Italiano'], ['pt', 'Português'], ['nl', 'Nederlands'], ['da', 'Dansk'], ['nb', 'Norsk'],
  ['fi', 'Suomi'], ['pl', 'Polski'], ['tr', 'Türkçe'], ['id', 'Bahasa Indonesia'], ['ms', 'Bahasa Melayu'],
];
const NYCKEL = 'coaster.sprak';
const finns = (k) => SPRAKLISTA.some(([kod]) => kod === k);
const ALIAS = { no: 'nb', nn: 'nb', in: 'id' };
const forsok = (f) => { try { return f(); } catch { return null; } };

function startsprak() {
  const iAdressen = forsok(() => new URLSearchParams(location.search).get('lang'));
  if (finns(iAdressen)) return iAdressen;
  const valt = forsok(() => localStorage.getItem(NYCKEL));
  if (finns(valt)) return valt;
  const enhet = typeof navigator === 'undefined' ? [] : navigator.languages || [navigator.language];
  const kod = enhet.map((l) => String(l || '').toLowerCase().slice(0, 2)).map((k) => ALIAS[k] || k).find(finns);
  return kod || 'en';
}
export const SPRAK = typeof window === 'undefined' ? 'en' : startsprak();
const ordbok = ['en', 'sv'].includes(SPRAK) ? {} : await import(`./i18n/${SPRAK}.js`).then((m) => m.default || {}, () => ({}));

export function T(par, ...arg) {
  let s = String(par ?? '');
  if (Array.isArray(par)) s = { en: par[0], sv: par[1] }[SPRAK] ?? ordbok[par[0]] ?? par[0];
  return arg.reduce((ut, v, i) => ut.replaceAll(`{${i}}`, String(v)), s);
}
export function sprakNamn(k = SPRAK) { const rad = SPRAKLISTA.find(([kod]) => kod === k); return rad ? rad[1] : 'English'; }
export function bytSprak(k) {
  if (!finns(k) || k === SPRAK) return;
  forsok(() => localStorage.setItem(NYCKEL, k));
  const u = forsok(() => new URL(location.href));
  if (!u) return location.reload();
  u.searchParams.delete('lang');
  location.replace(u.toString());
}
// heltal med tusentalsavgränsare (komma på engelska, malajiska och indonesiska, annars mellanslag)
export function tal(n) {
  const v = Math.floor(+n || 0), sep = ['en', 'ms', 'id'].includes(SPRAK) ? ',' : ' ';
  return (v < 0 ? '-' : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}
export function tid(sek) { const s = Math.max(0, Math.floor(sek)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
