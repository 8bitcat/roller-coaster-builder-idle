// Roller Coaster Builder – guiden (grundregel 1c). Farbror Bengt lär dig biltvätten: hans ansikte och en pratbubbla pekar på
// det du ska göra, resten av skärmen tonas ner och fyra blinkande hörn ramar in knappen. Ett steg som pekar på en knapp
// går vidare först när du trycker på just den; första steget (hjälp till med bilen) går vidare när bilen har betalat.
// Bara steget som förklarar dagens mål har «Nästa». Guiden kan hoppas över och startas igen från Menyn (Så spelar man).
// Fem steg: hjälp till i Tvätthallen, bygg Sköljhallen, anställ en tvättare, köp en högtrycksbåge, dagens mål.
import { g, V, PAL, rect, px, stycke, knapp, nyaZonerMed, ritadZon, baraZon, wrap, LINE, bild } from './skarm.js';
import { S, spara } from './lager.js';
import { T } from './sprak.js';
import { figur, FOLK } from './figurer.js';

// varje steg har delar: { var: 'spel' eller arkets namn, zon: id-prefix att trycka på, till: händelse i stället för tryck }
const STEG = [
  { id: 'hjalp', delar: [{ var: 'spel', zon: ['hjalp_tvatt'], till: 'bil_klar' }], text: ['Cars wait at the red light and drive in when the hall is free. Tap the car in the Wash Hall to help Majken scrub!', 'Bilarna väntar vid rödljuset och kör in när hallen är ledig. Tryck på bilen i Tvätthallen och hjälp Majken att skrubba!'] },
  { id: 'bygg', delar: [{ var: 'spel', zon: ['bygg_skolj'] }, { var: 'hall', zon: ['bygg_knapp'] }], text: ['Nice! The coins are a gift from me: build a Rinse Hall below. Every hall makes the cars pay more.', 'Snyggt! Mynten får du av mig: bygg en Sköljhall nedanför. Varje hall gör att bilarna betalar mer.'] },
  { id: 'folk', delar: [{ var: 'spel', zon: ['hall_tvatt'] }, { var: 'hall', zon: ['anst'] }], text: ['Here are coins from me. Tap the Wash Hall and hire one more washer. Two scrub faster than one!', 'Här är mynt från mig. Tryck på Tvätthallen och anställ en tvättare till. Två skrubbar fortare än en!'] },
  { id: 'maskin', delar: [{ var: 'spel', zon: ['hall_tvatt'] }, { var: 'hall', zon: ['maskin'] }], text: ['Machines are much faster than hands. This one is on me too: buy a Pressure arch!', 'Maskiner är mycket snabbare än händer. Den här bjuder jag också på: köp en Högtrycksbåge!'] },
  { id: 'mal', delar: [{ var: 'spel', zon: ['dag_mal'], nasta: true }], text: ['Reach today\'s goal to finish the day. Stars from happy customers open the next place: Town Square!', 'Nå dagens mål för att klara dagen. Stjärnor från nöjda kunder öppnar nästa plats: Centrum!'] },
];

let H = {};
export function guideHandlingar(h) { H = h; }
const gaende = () => STEG[S.guide.steg];
const delNr = () => S.guide.del | 0;
const delen = () => { const st = gaende(); return st.delar[Math.min(delNr(), st.delar.length - 1)]; };
export function guideAktiv() { return !S.guide.klar && S.guide.steg < STEG.length; }
export function guideSteg() { return guideAktiv() ? gaende().id : null; }
export function guideDel() { return guideAktiv() ? delNr() : 0; }
const rapport = (h) => H.st8 && H.st8(h);

function framat() {
  if (delNr() + 1 < gaende().delar.length) { S.guide.del = delNr() + 1; spara(); return; }
  S.guide = { steg: S.guide.steg + 1, del: 0, klar: false };
  if (S.guide.steg < STEG.length) rapport('guide_' + gaende().id);
  else { S.guide.klar = true; rapport('guide_klar'); if (H.klar) H.klar(); }
  spara();
}
export function hoppaOver() { S.guide.klar = true; spara(); rapport('guide_hoppad'); if (H.hoppad) H.hoppad(); }
export function startaOm(steg = 0) { S.guide = { steg, del: 0, klar: false }; spara(); }
// ett tryck som träffade en yta (main.js skickar varje träff hit)
export function guideTryck(id) {
  if (!guideAktiv()) return;
  if (id === 'guide_nasta') return framat();
  const d = delen();
  if (!d.till && d.zon && d.zon.some((pre) => id.startsWith(pre))) framat();
}
// något hände i spelet (skum, borste, bil_klar)
export function guideHandelse(namn) { if (guideAktiv() && delen().till === namn) framat(); }

// fyra hörn som blinkar runt det utpekade
function horn(x0, y0, x1, y1, f) {
  const L = 5;
  for (const [hx, hy, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
    rect(sx > 0 ? hx : hx - L + 1, hy, L, 1, f); rect(hx, sy > 0 ? hy : hy - L + 1, 1, L, f);
    rect(sx > 0 ? hx : hx - L + 1, hy + sy, L, 1, PAL.kontur); rect(hx + sx, sy > 0 ? hy : hy - L + 1, 1, L, PAL.kontur);
  }
}
// ritas sist i bildrutan; ctx = { var: 'spel', ruta: arkets namn eller null }
export function ritaGuide(ctx, t) {
  if (!guideAktiv()) return;
  const st = gaende(), har = ctx.ruta || ctx.var;
  // stängde spelaren ett ark mitt i steget? Gå tillbaka till delen som hör till det som syns
  if (delen().var !== har) { const i = st.delar.findIndex((d) => d.var === har); if (i >= 0) S.guide.del = i; }
  const d = delen();
  if (d.var !== har) return;
  const ytor = d.zon ? d.zon.flatMap((pre) => nyaZonerMed(pre)) : [];
  if (d.zon && !ytor.length) return;               // knappen syns inte i den här bildrutan
  const ram = ytor.reduce((a, b) => ({ x0: Math.min(a.x0, b.x), y0: Math.min(a.y0, b.y), x1: Math.max(a.x1, b.x + b.w), y1: Math.max(a.y1, b.y + b.h) }), { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 });
  const x0 = Math.round(ram.x0) - 3, y0 = Math.round(ram.y0) - 3, x1 = Math.round(ram.x1) + 3, y1 = Math.round(ram.y1) + 3;
  // allt utom knappen tonas ner
  g.globalAlpha = 0.6;
  rect(0, 0, V.W, y0, PAL.plo4); rect(0, y1, V.W, V.H - y1, PAL.plo4);
  rect(0, y0, x0, y1 - y0, PAL.plo4); rect(x1, y0, V.W - x1, y1 - y0, PAL.plo4);
  g.globalAlpha = 1;
  horn(x0 - 1, y0 - 1, x1, y1, Math.floor(t * 4) % 2 ? PAL.gul0 : PAL.bla1);

  // pratbubblan med farbror Bengt, ovanför eller under knappen
  const text = T(st.text), bw = Math.min(V.W - 12, 228), textB = bw - 40;
  const bh = Math.max(34, wrap(text, textB).length * LINE + 24);
  // är ett ark öppet ligger bubblan ovanför arket (över kartan), annars på den sida om knappen där det finns mest plats
  const ark = ctx.ruta && ritadZon('ram');
  const under = !ark && V.H - V.bot - y1 >= y0 - V.top;
  let by = ark ? ark.y - bh - 16 : under ? y1 + 10 : y0 - bh - 10;
  by = Math.max(V.top + 4, Math.min(V.H - V.bot - bh - 4, by));
  if (!ark && by < y1 && by + bh > y0) by = under ? Math.min(V.H - V.bot - bh - 4, y1 + 6) : Math.max(V.top + 4, y0 - bh - 6);
  const bx = (V.W - bw) >> 1;
  rect(bx + 1, by, bw - 2, bh, PAL.kontur); rect(bx, by + 1, bw, bh - 2, PAL.kontur);
  rect(bx + 1, by + 1, bw - 2, bh - 2, PAL.vit);
  rect(bx + 1, by + bh - 3, bw - 2, 2, PAL.gr1);
  // Bengts ansikte i en rund ram till vänster
  rect(bx + 4, by + 4, 24, 24, PAL.bla3); rect(bx + 5, by + 5, 22, 22, PAL.bla1);
  g.save(); g.beginPath(); g.rect(bx + 5, by + 5, 22, 22); g.clip();
  bild(figur(FOLK.bengt, 0, Math.floor(t * 2) % 2), bx + 10, by + 6);
  g.restore();
  stycke(text, bx + 32, by + 6, textB, { color: PAL.ink });
  // en droppe som studsar mot knappen
  const dx = Math.max(bx + 14, Math.min(bx + bw - 14, Math.round((x0 + x1) / 2))), hopp = Math.floor(t * 3) % 2;
  if (by < y0) { const yy = by + bh + 2 + hopp; rect(dx - 2, yy, 5, 2, PAL.bla2); rect(dx - 1, yy + 2, 3, 1, PAL.bla2); px(dx, yy + 3, PAL.bla2); px(dx - 1, yy, PAL.bla0); }
  else { const yy = by - 4 - hopp; px(dx, yy - 1, PAL.bla2); rect(dx - 1, yy, 3, 1, PAL.bla2); rect(dx - 2, yy + 1, 5, 2, PAL.bla2); }

  baraZon(ytor, null);
  if (d.nasta) knapp('guide_nasta', bx + 32, by + bh - 7, 58, 14, T(['Next', 'Nästa']), () => {}, { farg: 'gron', nyp: 6 });
  knapp('guide_hoppa', bx + bw - 64, by + bh - 7, 58, 14, T(['Skip guide', 'Hoppa över']), hoppaOver, { farg: 'papp', nyp: 6 });
}
