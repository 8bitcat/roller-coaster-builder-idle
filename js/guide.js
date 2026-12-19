// Roller Coaster Builder: Idle – guiden (grundregel 1c). Parkkatten Pip i blå keps lär dig parken: hans ansikte och en
// pratbubbla pekar på det du ska göra, resten av skärmen tonas ner och fyra blinkande hörn ramar in knappen. Ett steg
// som pekar på en knapp går vidare först när du trycker på just den. Ett steg som väntar på något i parken (mynten till
// Tekopparna) visar bara bubblan och låter dig titta och trycka fritt. Bara förklarande steg har «Nästa».
// Guiden kan hoppas över och startas igen från Menyn (Så spelar man).
// Steg: bygg ett glasstånd, tjäna till Tekopparna, bygg dem, uppgradera karusellen, öppna Uppdrag och läs om stjärnorna.
import { g, V, PAL, rect, px, stycke, knapp, nyaZonerMed, ritadZon, baraZon, wrap, LINE, bild } from './skarm.js';
import { S, spara } from './lager.js';
import { T } from './sprak.js';
import { pip } from './figurer.js';

const STEG = [
  { id: 'bygg', delar: [{ var: 'spel', zon: ['tomt_1'] }, { var: 'bygg', zon: ['bygg_glass'] }], text: ['Welcome to Brightpier! I\'m Pip. Only the old carousel still spins. Tap the empty plot and build an Ice Cream Stand. The coins are on me!', 'Välkommen till Brightpier! Jag heter Pip. Bara den gamla karusellen snurrar. Tryck på den tomma tomten och bygg ett glasstånd. Mynten bjuder jag på!'] },
  { id: 'tjana', delar: [{ var: 'spel', till: 'mynt_tekopp', fri: true }], text: ['Visitors are coming! They queue, ride and pay for tickets. Tap a visitor to cheer them up. Save {0} coins for Teacups!', 'Besökarna kommer! De köar, åker och betalar biljett. Tryck på en besökare och pigga upp den. Spara {0} mynt till Tekopparna!'] },
  { id: 'tekopp', delar: [{ var: 'spel', zon: ['tomt_2'] }, { var: 'bygg', zon: ['bygg_tekopp'] }], text: ['You did it! Tap the plot above the carousel and build the Teacups.', 'Där har du dem! Tryck på tomten ovanför karusellen och bygg Tekopparna.'] },
  { id: 'uppgr', delar: [{ var: 'spel', zon: ['tomt_0'] }, { var: 'tomt', zon: ['uppgr'] }], text: ['Now let\'s fix up the old carousel. Tap it and upgrade it: higher ticket prices and soon more seats. Here are coins from me.', 'Nu fräschar vi upp den gamla karusellen. Tryck på den och uppgradera: dyrare biljetter och snart fler platser. Här är mynt från mig.'] },
  { id: 'uppdrag', delar: [{ var: 'spel', zon: ['nav_uppdrag'] }], text: ['Tap Tasks to see what the next star needs.', 'Tryck på Uppdrag och se vad nästa stjärna kräver.'] },
  { id: 'stj', delar: [{ var: 'uppdrag', fri: true, nasta: true }], text: ['Stars open new attractions. Three stars open the Forest Dell on the pier map! I also give you three tasks every day.', 'Stjärnor öppnar nya attraktioner. Tre stjärnor öppnar Skogsdalen på pirkartan! Jag ger dig också tre uppdrag varje dag.'] },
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
  else { S.guide.klar = true; rapport('guide_klar'); rapport('intro_klar'); if (H.klar) H.klar(); }
  spara();
}
export function hoppaOver() { S.guide.klar = true; spara(); rapport('guide_hoppad'); if (H.hoppad) H.hoppad(); }
export function startaOm(steg = 0) { S.guide = { steg, del: 0, klar: false }; spara(); }
export function guideTryck(id) {
  if (!guideAktiv()) return;
  if (id === 'guide_nasta') return framat();
  const d = delen();
  if (!d.till && d.zon && d.zon.some((pre) => id.startsWith(pre))) framat();
}
export function guideHandelse(namn) { if (guideAktiv() && delen().till === namn) framat(); }

function horn(x0, y0, x1, y1, f) {
  const L = 5;
  for (const [hx, hy, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
    rect(sx > 0 ? hx : hx - L + 1, hy, L, 1, f); rect(hx, sy > 0 ? hy : hy - L + 1, 1, L, f);
    rect(sx > 0 ? hx : hx - L + 1, hy + sy, L, 1, PAL.kontur); rect(hx + sx, sy > 0 ? hy : hy - L + 1, 1, L, PAL.kontur);
  }
}
// pratbubblan med Pip
function bubbla(text, by, t, d, pekX = null, pekUpp = false) {
  const bw = Math.min(V.W - 12, 232), textB = bw - 40;
  const bh = Math.max(36, wrap(text, textB).length * LINE + 24);
  by = Math.max(V.top + 4, Math.min(V.H - V.bot - bh - 4, by));
  const bx = (V.W - bw) >> 1;
  rect(bx + 1, by, bw - 2, bh, PAL.kontur); rect(bx, by + 1, bw, bh - 2, PAL.kontur);
  rect(bx + 1, by + 1, bw - 2, bh - 2, PAL.vit);
  rect(bx + 1, by + bh - 3, bw - 2, 2, PAL.gr1);
  rect(bx + 4, by + 4, 24, 24, PAL.bla3); rect(bx + 5, by + 5, 22, 22, PAL.bla1);
  bild(pip(Math.floor(t * 2) % 2), bx + 7, by + 7);
  stycke(text, bx + 32, by + 6, textB, { color: PAL.ink });
  if (pekX != null) {
    const dx = Math.max(bx + 14, Math.min(bx + bw - 14, pekX)), hopp = Math.floor(t * 3) % 2;
    if (!pekUpp) { const yy = by + bh + 2 + hopp; rect(dx - 2, yy, 5, 2, PAL.ora2); rect(dx - 1, yy + 2, 3, 1, PAL.ora2); px(dx, yy + 3, PAL.ora2); }
    else { const yy = by - 4 - hopp; px(dx, yy - 1, PAL.ora2); rect(dx - 1, yy, 3, 1, PAL.ora2); rect(dx - 2, yy + 1, 5, 2, PAL.ora2); }
  }
  if (d.nasta) knapp('guide_nasta', bx + 32, by + bh - 7, 58, 14, T(['Next', 'Nästa']), () => {}, { farg: 'gron', nyp: 6 });
  knapp('guide_hoppa', bx + bw - 64, by + bh - 7, 58, 14, T(['Skip guide', 'Hoppa över']), hoppaOver, { farg: 'papp', nyp: 6 });
  return { by, bh };
}
// ctx = { var: 'spel', ruta: arkets namn eller null, argument: [...] för texten }
export function ritaGuide(ctx, t) {
  if (!guideAktiv()) return;
  const st = gaende(), har = ctx.ruta || ctx.var;
  if (delen().var !== har) { const i = st.delar.findIndex((d) => d.var === har); if (i >= 0) S.guide.del = i; }
  const d = delen();
  if (d.var !== har) return;
  const text = T(st.text, ...(ctx.argument || []));
  if (d.fri || !d.zon) {
    // bara bubblan: under menyraden, eller ovanför arket när ett ark är öppet
    const ark = ctx.ruta && ritadZon('ram');
    bubbla(text, ark ? ark.y - 80 : V.top + 60, t, d);
    return;
  }
  const ytor = d.zon.flatMap((pre) => nyaZonerMed(pre));
  if (!ytor.length) return;
  const ram = ytor.reduce((a, b) => ({ x0: Math.min(a.x0, b.x), y0: Math.min(a.y0, b.y), x1: Math.max(a.x1, b.x + b.w), y1: Math.max(a.y1, b.y + b.h) }), { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 });
  const x0 = Math.round(ram.x0) - 3, y0 = Math.round(ram.y0) - 3, x1 = Math.round(ram.x1) + 3, y1 = Math.round(ram.y1) + 3;
  g.globalAlpha = 0.6;
  rect(0, 0, V.W, y0, PAL.plo4); rect(0, y1, V.W, V.H - y1, PAL.plo4);
  rect(0, y0, x0, y1 - y0, PAL.plo4); rect(x1, y0, V.W - x1, y1 - y0, PAL.plo4);
  g.globalAlpha = 1;
  horn(x0 - 1, y0 - 1, x1, y1, Math.floor(t * 4) % 2 ? PAL.gul0 : PAL.ora1);
  // bubblan hamnar där det finns mest plats: under knappen eller ovanför den
  const under = V.H - V.bot - y1 >= y0 - V.top;
  const bh0 = Math.max(36, wrap(text, Math.min(V.W - 12, 232) - 40).length * LINE + 24);
  const by = under ? y1 + 10 : y0 - bh0 - 10;
  bubbla(text, by, t, d, Math.round((x0 + x1) / 2), by > y0);
  // allt annat spärras; den utpekade knappen och bubblans egna knappar går att trycka på
  const egna = ['guide_hoppa', 'guide_nasta'].map((id) => ritadZon(id)).filter(Boolean);
  baraZon([...ytor, ...egna], null);
}
