// En stor, färdig park för skärmbilderna: körs i sidan med await pg.evaluate(demopark, opt). Allt läggs med spelets egna regler,
// så det som inte får plats hoppas över och kommer tillbaka i listan `nej`. Kräver window.__D = js/data.js.
export function demopark({ omr = ['vast', 'ost', 'norr', 'horn', 'topp'], stj = 5, mynt = 48250, gem = 164, folk = true } = {}) {
  const S = window.__S, V = window.__varld, L = window.__lager, KAT = window.__D.KATALOG, nej = [];
  Object.assign(S, { mynt: 1e12, stj, gem });
  S.guide.klar = true; S.gava.sista = L.idag(); S.karta.omr = [...new Set([...S.karta.omr, ...omr])];
  for (const o of [...S.karta.obj]) if (o.id !== 'entre') V.riv(o.x, o.y);
  S.forsk.kand = Object.keys(KAT).filter((k) => !KAT[k].kop && !KAT[k].sasong && !KAT[k].scen);
  for (let y = 0; y < 37; y++) for (let x = 0; x < 32; x++) if (V.arVag(x, y)) V.riv(x, y);
  V.lasVarld();
  const lagg = (id, x, y, niva) => {
    const k = V.kanPlacera(id, x, y); if (!k.ok) { nej.push(`${id}@${x},${y}:${k.varfor}`); return null; }
    const o = V.placera(id, x, y, (x * 7 + y * 13) % 997); if (!o) { nej.push(id); return null; }
    o.klar = 0; if (niva && o.niva) o.niva = niva; return o;
  };
  for (let y = 37; y > 3; y--) V.laggVag(15, y);
  const rad = (r, a, b) => { for (let x = a; x <= b; x++) V.laggVag(x, r); };
  rad(36, 9, 22); rad(28, 1, 30); rad(20, 1, 30); rad(12, 1, 30); rad(4, 6, 26);
  // [åk, x, nivå] ovanför sin väg med två rutor kö emellan
  const ak = (R, lista) => { for (const [id, x, n] of lista) lagg(id, x, R - 2 - KAT[id].fot[1], n); };
  ak(36, [['karusell', 11, 8], ['tekoppar', 17, 7], ['hoppborg', 8, 5], ['hjul', 21, 6]]);
  ak(28, [['bergbana', 16, 6], ['kedjeflyg', 11, 6], ['piratskepp', 6, 5], ['ballongkarusell', 23, 5], ['spokhus', 27, 5], ['radiobil', 1, 5]]);
  ak(20, [['minitag', 9, 5], ['falltorn', 17, 5], ['blackfisk', 20, 5], ['raketer', 24, 5], ['labyrint', 28, 4], ['flygmatta', 4, 4], ['lustigahuset', 0, 4]]);
  ak(12, [['vildamusen', 17, 5], ['gokart', 9, 5], ['hjul', 24, 4], ['stockranna', 2, 5], ['forsranning', 26, 4]]);
  // bodar och spel strax under vägarna
  const under = (R, lista) => { for (const [id, x] of lista) lagg(id, x, R + 1); };
  under(28, [['glass', 13], ['popcorn', 17], ['dricka', 10], ['toalett', 20], ['korv', 7], ['ringkast', 23], ['lyckohjul', 26], ['kaffe', 4]]);
  under(20, [['pommes', 13], ['sockervadd', 17], ['dricka', 20], ['ballongstand', 10], ['toalett', 7], ['skjutbana', 23], ['munkar', 26], ['ankdamm', 4]]);
  under(12, [['pizza', 13], ['souvenir', 17], ['glass', 20], ['ansikte', 10], ['toalett', 23], ['burkkast', 7]]);
  under(36, [['glass', 9], ['popcorn', 20]]);
  // pynt: lyktor och bänkar längs vägarna, sedan temapynt, träd och blommor
  for (const R of [36, 28, 20, 12]) for (let x = 2; x < 31; x++) {
    const id = x % 6 === 2 ? 'lykta' : x % 6 === 4 ? 'bank' : x % 6 === 0 ? 'blommor' : x % 12 === 7 ? 'korg' : null;
    if (id && V.kanPlacera(id, x, R - 1).ok) lagg(id, x, R - 1);
  }
  for (const [id, x, y] of [['fontan', 18, 30], ['klocktorn', 13, 31], ['hastskulptur', 17, 34], ['blomsterbage', 12, 34], ['svamphus', 20, 33], ['staty', 12, 23], ['skattkista', 8, 26], ['piratflagga', 6, 26],
    ['spokgravsten', 29, 26], ['kvistlykta', 27, 26], ['rymdkupol', 25, 18], ['antenn', 23, 18]]) if (V.kanPlacera(id, x, y).ok) lagg(id, x, y);
  let s = 11; const slump = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 420; k++) {
    const x = (slump() * 32) | 0, y = (slump() * 39) | 0, id = ['trad', 'gran', 'buske', 'blommor', 'korsbar', 'solrosor', 'trad'][(slump() * 7) | 0];
    if (V.kanPlacera(id, x, y).ok) lagg(id, x, y);
  }
  if (folk) for (const [t, n] of [['stadare', 5], ['mekaniker', 3], ['maskot', 2], ['jonglor', 1]]) for (let i = 0; i < n; i++) if (window.__D.PERSONAL[t]) { S.mynt = 1e12; L.anstall(t, 0); }
  S.mynt = mynt; S.turer = 5120; S.intakt = 214000; S.nick = 'Loopy Rider 42'; S.svit = { ...S.svit, n: 6, sista: L.idag(), bast: 6 };
  L.spara(true);
  return { nej, antal: S.karta.obj.length };
}
