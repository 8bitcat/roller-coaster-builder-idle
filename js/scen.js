// Roller Coaster Builder: Idle – hur de tre parkerna med egna mål ser ut när man kommer dit. Målen och varorna står i data.js (SCEN).
// Kartan byggs här och lämnas till lager.scenStart; varld.lasVarld lägger köerna framför åken.
import { SCEN, KARTA, ENTRE } from './data.js';

const PLAN = {
  // stranden: vägen från porten upp till strandpromenaden
  strand: {
    vag: [[15, 17, 15, 39], [9, 17, 22, 17], [12, 32, 19, 32]],
    obj: [['karusell', 16, 27], ['glass', 11, 16], ['bank', 13, 33], ['korg', 12, 33], ['lykta', 16, 34], ['parasoll', 18, 16], ['parasoll', 20, 16], ['badboll', 19, 18],
      ['palm', 9, 19], ['palm', 21, 19], ['palm', 12, 21], ['palm', 18, 23], ['palm', 10, 27], ['palm', 22, 30], ['palm', 11, 35], ['palm', 19, 35], ['badboll', 12, 19]],
  },
  // den gamla parken: sex trasiga åk, vrak och gräs som vuxit upp
  gammal: {
    vag: [[15, 27, 15, 39], [9, 27, 16, 27], [10, 32, 30, 32]],
    obj: [['karusell', 9, 22, 1], ['hoppborg', 12, 23, 1], ['hjul', 10, 28, 1], ['minitag', 17, 27, 1], ['kedjeflyg', 25, 27, 1], ['tekoppar', 29, 27, 1],
      ['vrak', 14, 33], ['vrak', 20, 34], ['vrak', 28, 34], ['vrak', 18, 24], ['bank', 16, 33], ['lykta', 14, 34], ['gran', 9, 36], ['gran', 22, 36], ['gran', 27, 23], ['gran', 30, 24],
      ['trad', 11, 35], ['trad', 25, 36], ['buske', 17, 35], ['buske', 9, 33], ['buske', 23, 33], ['buske', 30, 37]],
  },
  // tivolit där det alltid är natt: en karusell, ett popcornstånd och två lampor
  natt: {
    vag: [[15, 31, 15, 39], [4, 32, 22, 32]],
    obj: [['karusell', 16, 27], ['popcorn', 11, 31], ['lykta', 16, 34], ['lykta', 14, 34], ['bank', 13, 33], ['pumpor', 14, 31], ['spokgravsten', 9, 34], ['gran', 6, 36], ['gran', 2, 35], ['gran', 20, 36], ['trad', 11, 36], ['gran', 22, 26], ['pumpor', 19, 33]],
  },
};
export function scenKarta(id) {
  const sc = SCEN.find((s) => s.id === id), p = PLAN[id], vag = new Array(KARTA.W * KARTA.H).fill(0);
  for (const [x0, y0, x1, y1] of p.vag) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) vag[y * KARTA.W + x] = 1;
  const obj = [{ n: 1, id: 'entre', x: ENTRE.x, y: ENTRE.y, niva: 1, klar: 0 }];
  for (const [vad, x, y, tras] of p.obj) { const o = { n: obj.length + 1, id: vad, x, y, niva: 1, klar: 0, fro: x * 7 + y * 3 }; if (tras) o.tras = true; obj.push(o); }
  return { vag: vag.join(''), obj, omr: sc.omr.slice(), nr: obj.length + 1, typ: sc.typ };
}
