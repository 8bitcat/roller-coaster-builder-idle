// Köpen i App Store (StoreKit 2 via @capgo/native-purchases, samma tillägg som Santa Surfer och Kurvkungen).
// Produkterna skapas i App Store Connect med asc/asc-iap.mjs (id io.eightbitcat.rollercoasterbuilderidle.<nyckel>).
// Fyra engångsköp (går att återställa) och två förbrukningsköp med glimmer (G3: prisstegen). Webben har inga köp ("Finns i appen"). ?testkop=1 låtsas köpa (testerna).
import { known } from './font.js';
import { S, spara, geProdukt } from './lager.js';
import { KOP } from './data.js';

const PFX = 'io.eightbitcat.rollercoasterbuilderidle.';
const TEST = (() => { try { return new URLSearchParams(location.search).has('testkop'); } catch { return false; } })();
const plug = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.NativePurchases || null : null; } catch { return null; } };
export const canBuy = () => !!plug() || TEST;
const prices = {}, belopp = {};   // texten i butiken, och {pris, valuta} till mätningen
const st8 = (f, ...a) => { try { window.stats8?.[f]?.(...a); } catch { /* ingen statistik */ } };
const kopt = (k, plats) => st8('kop', PFX + k, belopp[k]?.pris ?? Number(KOP[k].usd.replace(/[^0-9.]/g, '')), belopp[k]?.valuta || 'USD', plats);
let kopPagar = false;
export const priceText = (k) => prices[k] || (plug() ? '...' : KOP[k].usd);   // kopkollen: inget pris förrän App Store har svarat

function book(tx) {
  const id = String(tx?.productIdentifier || '');
  if (!id.startsWith(PFX)) return null;
  const k = id.slice(PFX.length);
  if (!KOP[k] || tx.revocationDate) return null;
  const tid = String(tx.transactionId || tx.id || '');
  if (tid && S.kop.tx.includes(tid)) return null;
  const ny = KOP[k].forbruk || !S.kop.own[k];
  geProdukt(k);
  if (tid) { S.kop.tx.push(tid); if (S.kop.tx.length > 200) S.kop.tx.splice(0, S.kop.tx.length - 200); }
  spara(true);
  return ny ? k : null;
}

// → 'ok' | 'cancel' | 'pending' | 'error' | 'web' | 'owned'
export async function buy(k, plats = '') {
  if (!KOP[k]) return 'error';
  if (!KOP[k].forbruk && S.kop.own[k]) return 'owned';
  const NP = plug();
  if (!NP && !TEST) return 'web';
  st8('kopStart', PFX + k, plats);
  if (!NP) { geProdukt(k); kopt(k, plats); return 'ok'; }
  kopPagar = true;
  try {
    const tx = await NP.purchaseProduct({ productIdentifier: PFX + k, productType: 'inapp', quantity: 1, isConsumable: !!KOP[k].forbruk });
    if (!book(tx) && !tx?.transactionId && (KOP[k].forbruk || !S.kop.own[k])) geProdukt(k);
    kopt(k, plats);
    return 'ok';
  } catch (e) {
    const m = String(e?.message || e || '');
    const svar = /pending|deferred/i.test(m) ? 'pending' : /cancel/i.test(m) ? 'cancel' : 'error';
    if (svar === 'pending') st8('kopVantar', PFX + k, plats); else if (svar === 'cancel') st8('kopAvbrutet', PFX + k, plats); else st8('kopFel', PFX + k, plats, m.slice(0, 80));
    return svar;
  } finally { kopPagar = false; }
}
// → antal köp som kom tillbaka, eller 'web' / 'error'
export async function restore(quiet = false) {
  if (!quiet) st8('aterstall');
  const NP = plug();
  if (!NP) return TEST ? 0 : 'web';
  try {
    if (!quiet) await NP.restorePurchases();
    const r = await NP.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true });
    let n = 0;
    for (const tx of r?.purchases || []) if (book(tx)) n++;
    return n;
  } catch { return 'error'; }
}
// vid start: priser i rätt valuta och köp som blir klara senare (t.ex. när en förälder godkänner)
export function startShop(onBought) {
  const NP = plug();
  if (!NP) return;
  try { NP.addListener?.('transactionUpdated', (tx) => { const k = book(tx); if (k) { if (!kopPagar) kopt(k, 'sent'); onBought?.(k); } }); } catch { /* ok */ }
  NP.getProducts({ productIdentifiers: Object.keys(KOP).map((k) => PFX + k), productType: 'inapp', vantaTills: true })
    .then((r) => { for (const pr of r?.products || []) { const k = String(pr.identifier || pr.productIdentifier || '').slice(PFX.length); if (KOP[k] && pr.price != null) belopp[k] = { pris: Number(pr.price), valuta: pr.currencyCode || pr.currency || '' }; if (KOP[k] && pr.priceString) { const ps = String(pr.priceString).replace(/[\u00a0\u202f\u2009]/g, ' '); prices[k] = known(ps) ? ps : (pr.price != null && pr.currencyCode ? `${pr.price} ${pr.currencyCode}` : ps.replace(/[^0-9.,' ]/g, '').trim() || KOP[k].usd); } } onBought?.(null); })
    .catch(() => {});
  setTimeout(() => { restore(true).then((n) => { if (n > 0) onBought?.(null); }).catch(() => {}); }, 3000);
}
