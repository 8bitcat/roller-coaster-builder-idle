// Notiserna (grundreglerna: lokala påminnelser + push från vår egen server carwash.8bitcat.io).
// - Lokalt, schemalagt när appen går i bakgrunden: kassan är full (när personalens 8 timmar är slut), dagens
//   specialbil och gåva (vid den tid man brukar spela, texterna roterar), och en sista efter 3 och 7 dagar.
//   Högst 2 per dag, aldrig 21–08, och ingenting efter 14 dagar utan appen.
// - Frågan ställs efter första dagens mål: först spelets egen ruta (rutor.js «notis»), sedan Apples.
// - Pushkoden går till servern via vanner.reg({ token }) – servern skickar «din kompis öppnade just Hamnen».
import { T, SPRAK, tal } from './sprak.js';
import { S, svitNu, kapacitet, folk as hallFolk, lerdag, bortaF } from './lager.js';
import { BILAR, PLATSER, BORTA_MAX_H, BORTA_F } from './data.js';
import { vanner } from './vanner.js';

const KEY = 'carwash.notis';
const plugins = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins || {} : {}; } catch { return {}; } };
const TESTN = (() => { try { return new URLSearchParams(location.search).has('testnotis'); } catch { return false; } })();
const LN = () => plugins().LocalNotifications || (TESTN ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null);
const PN = () => plugins().PushNotifications || null;
const DAY = 864e5;
const IDS = { kassa: 401, dag: 402, back3: 404, back7: 405, lerdag: 406 };
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
function read() { try { return { asked: false, token: '', hour: 18, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { asked: false, token: '', hour: 18 }; } }
const N = read();
const persistN = () => { try { localStorage.setItem(KEY, JSON.stringify(N)); } catch { /* ok */ } };

export const DAGTEXT = [
  ['Today\'s special car is waiting outside your car wash. It pays triple!', 'Dagens specialbil står och väntar utanför biltvätten. Den betalar trefaldigt!'],
  ['An old vintage car just rolled in. Your daily gift is waiting too!', 'En gammal veteranbil rullade just in. Dagens gåva väntar också!'],
  ['The ice cream van is covered in sprinkles and mud. Time for a wash?', 'Glassbilen är full av strössel och lera. Dags för en tvätt?'],
  ['Glimmersby is waking up, and the first muddy cars are queuing.', 'Glimmersby vaknar, och de första leriga bilarna köar redan.'],
  ['The fire engine is back from a muddy job. Your daily gift is waiting!', 'Brandbilen är tillbaka från ett lerigt jobb. Dagens gåva väntar!'],
];
function allowed(ms) { const d = new Date(ms); if (d.getHours() >= 21) { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else if (d.getHours() < 8) d.setHours(9, 0, 0, 0); return d.getTime(); }
const at = (daysAhead, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + daysAhead); d.setHours(h, m, 0, 0); return d.getTime(); };

// alla notiser som borde ligga i kö just nu: [{ id, prio, t, body }]
export function plan(now = Date.now()) {
  const out = [], h = Math.min(20, Math.max(9, N.hour | 0));
  const dayNo = Math.floor(now / DAY);
  // kassan är full: personalen har tvättat i 8 timmar
  const lag = hallFolk('tvatt');
  if (lag.length) {
    const f = PLATSER[S.plats].bilar.reduce((a, m) => a + BILAR[m].f, 0) / PLATSER[S.plats].bilar.length;
    const bilar = Math.floor(Math.min(BORTA_MAX_H * 3600 * kapacitet(f), BORTA_MAX_H * 3600 / PLATSER[S.plats].takt) * bortaF());
    const namn = lag[0];
    out.push({ id: IDS.kassa, prio: 0, t: now + BORTA_MAX_H * 3600e3, body: T(['The till is full! {0} and the team washed {1} cars for you.', 'Kassan är full! {0} och gänget har tvättat {1} bilar åt dig.'], namn.charAt(0).toUpperCase() + namn.slice(1), tal(bilar)) });
  }
  out.push({ id: IDS.dag, prio: 1, t: at(1, h, 5), body: T(DAGTEXT[(dayNo + 1) % DAGTEXT.length]) });
  // nästa lerdag (från dag 3): en notis på morgonen
  if (S.dag.n >= 3) for (let k = 1; k <= 7; k++) if (lerdag(at(k, 12))) { out.push({ id: IDS.lerdag, prio: 0, t: at(k, 9, 0), body: T(['It\'s raining in Glimmersby! Every car is muddy today, more are coming and they pay 50% more.', 'Det regnar i Glimmersby! Alla bilar är leriga i dag, fler kommer och de betalar 50 % mer.']) }); break; }
  out.push({ id: IDS.back3, prio: 2, t: at(3, h, 5), body: T(['The queue outside your car wash is getting long. A welcome-back gift is waiting!', 'Kön utanför biltvätten börjar bli lång. En välkommen-tillbaka-gåva väntar!']) });
  out.push({ id: IDS.back7, prio: 2, t: at(7, h, 5), body: T(['Muddy cars all over Glimmersby! Time to open the car wash again?', 'Leriga bilar i hela Glimmersby! Dags att öppna biltvätten igen?']) });
  for (const n of out) { n.t = allowed(n.t); n.title = 'Car Wash Tycoon'; }
  const perDay = new Map(), keep = [];
  for (const n of out.sort((a, b) => a.prio - b.prio)) { const d = new Date(n.t).toDateString(), k = perDay.get(d) || 0; if (k < 2) { perDay.set(d, k + 1); keep.push(n); } }
  return keep.filter((n) => n.t > now && n.t < now + 14 * DAY).sort((a, b) => a.t - b.t);
}
async function granted() { const ln = LN(); if (!ln) return false; try { return (await ln.checkPermissions())?.display === 'granted'; } catch { return false; } }
async function clearLocal() { const ln = LN(); if (!ln?.cancel) return; try { await ln.cancel({ notifications: Object.values(IDS).map((id) => ({ id })) }); } catch { /* ok */ } }
async function schedule() {
  const ln = LN(); if (!ln?.schedule || N.on === false || !(await granted())) return;
  try {
    await clearLocal();
    const list = plan();
    if (list.length) await ln.schedule({ notifications: list.map((n) => ({ id: n.id, title: n.title, body: n.body, extra: { djup: n.id === IDS.kassa ? 'kassa' : 'gava' }, schedule: { at: new Date(n.t), allowWhileIdle: true } })) });
  } catch (e) { console.warn('notiser:', e?.message || e); }
}
// servern får veta att vi finns (och pushkoden om lov getts); anropas vid start och när appen kommer fram
export function tellServer() {
  try { vanner.reg({ namn: S.nick, sprak: SPRAK, rang: S.plats + 1, streak: svitNu(), ...(N.token ? { token: N.on === false ? null : N.token } : {}) }); } catch { /* inget nät */ }
}
async function registerPush() {
  const pn = PN(); if (!pn) return;
  try { const p = await pn.checkPermissions(); if (p?.receive === 'prompt') await pn.requestPermissions(); if ((await pn.checkPermissions())?.receive === 'granted') await pn.register(); } catch { /* ok */ }
}
// Apples ruta, en gång (efter spelets egen ruta)
export async function askOnce() {
  const ln = LN(); if (N.asked) return;
  N.asked = true; N.on = true; persistN();
  if (!ln) return;
  try { if ((await ln.checkPermissions())?.display === 'prompt') { const r = await ln.requestPermissions(); st8(r?.display === 'granted' ? 'notis_ja' : 'notis_nej'); } } catch { /* ok */ }
  registerPush();
}
export const canAsk = () => !N.asked && !!LN();
export function declineAsk() { N.asked = true; N.on = false; persistN(); st8('notis_nej'); }
export const notisOn = () => N.asked && N.on !== false;
export function setNotis(on) {
  N.on = !!on; persistN();
  if (on && !N.asked) askOnce(); else if (on) registerPush();
  if (!on) clearLocal();
  tellServer();
}
export function startNotify(onOpen) {
  const ln = LN(), pn = PN();
  N.hour = new Date().getHours(); persistN();
  if (ln?.addListener) ln.addListener('localNotificationActionPerformed', (a) => { st8('notis_oppnad'); onOpen?.(a?.notification?.extra?.djup || 'gava'); });
  if (pn?.addListener) {
    pn.addListener('registration', (tok) => { if (tok?.value) { N.token = tok.value; persistN(); tellServer(); } });
    pn.addListener('pushNotificationActionPerformed', (a) => { st8('notis_oppnad'); onOpen?.(a?.notification?.data?.djup || 'vanner'); });
    if (N.asked && N.on !== false) registerPush();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) schedule(); else { clearLocal(); tellServer(); } });
  clearLocal(); tellServer();
}
export const _notis = { N, plan };
