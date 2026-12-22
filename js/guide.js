// Roller Coaster Builder: Idle – guiden (grundregel 1c). Parkkatten Pip i blå keps lär dig parken: hans ansikte och en
// pratbubbla pekar på det du ska göra, resten av skärmen tonas ner och fyra blinkande hörn ramar in knappen. Ett steg
// som pekar på en knapp går vidare först när du trycker på just den. Ett steg som väntar på något i parken (mynten till
// Tekopparna) visar bara bubblan och låter dig titta och trycka fritt. Bara förklarande steg har «Nästa».
// Guiden kan hoppas över och startas igen från Menyn (Så spelar man).
// Steg: bygg ett glasstånd, tjäna till Tekopparna, bygg dem, uppgradera karusellen, öppna Uppdrag och läs om stjärnorna.
import { g, V, PAL, rect, px, panel, stycke, knapp, nyaZonerMed, ritadZon, baraZon, wrap, LINE, bild, textW } from './skarm.js';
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
const steget = () => STEG[S.guide.steg];
const delIndex = () => S.guide.del | 0;
function delen() { const st = steget(); return st.delar[Math.min(delIndex(), st.delar.length - 1)]; }
export const guideAktiv = () => !S.guide.klar && S.guide.steg < STEG.length;
export const guideSteg = () => (guideAktiv() ? steget().id : null);
export const guideDel = () => (guideAktiv() ? delIndex() : 0);
function mat(h) { if (H.st8) H.st8(h); }

// nästa del i steget, eller nästa steg; efter sista steget är guiden klar
function vidare() {
  const st = steget();
  if (delIndex() < st.delar.length - 1) { S.guide.del = delIndex() + 1; spara(); return; }
  const nytt = S.guide.steg + 1;
  S.guide = { steg: nytt, del: 0, klar: nytt >= STEG.length };
  if (!S.guide.klar) mat('guide_' + steget().id);
  else { mat('guide_klar'); mat('intro_klar'); if (H.klar) H.klar(); }
  spara();
}
export function hoppaOver() { S.guide.klar = true; spara(); mat('guide_hoppad'); if (H.hoppad) H.hoppad(); }
export function startaOm(steg = 0) { S.guide = { steg, del: 0, klar: false }; spara(); }
export function guideTryck(id) {
  if (!guideAktiv()) return;
  if (id === 'guide_nasta') { vidare(); return; }
  const d = delen();
  if (d.zon && !d.till && d.zon.some((pre) => id.startsWith(pre))) vidare();
}
export function guideHandelse(namn) { if (guideAktiv() && delen().till === namn) vidare(); }

// tivolilampor runt det som ska tryckas: små glödlampor som tänds i en vandrande rad
function lampor(x0, y0, x1, y1, t) {
  const pkt = [];
  for (let x = x0; x <= x1; x += 5) { pkt.push([x, y0]); pkt.push([x, y1]); }
  for (let y = y0 + 5; y < y1; y += 5) { pkt.push([x0, y]); pkt.push([x1, y]); }
  const steg = Math.floor(t * 6);
  pkt.forEach(([x, y], i) => {
    const tand = (i + steg) % 3 !== 0;
    rect(x - 1, y - 1, 3, 3, PAL.kontur);
    px(x, y, tand ? PAL.gul0 : PAL.ora3);
  });
}
// Pips skylt: ett pergament med Pip i en blå ram till vänster, texten till höger och knapparna i underkanten
function skylt(text, y, t, d, pekX = null, pekUpp = false) {
  const w = Math.min(V.W - 12, 232), tb = w - 40;
  const h = Math.max(36, wrap(text, tb).length * LINE + 24);
  y = Math.min(V.H - V.bot - h - 4, Math.max(V.top + 4, y));
  const x = (V.W - w) >> 1;
  panel(x, y, w, h, 'skylt');   // pergament utan markis, så att texten får plats
  rect(x + 5, y + 5, 24, 24, PAL.kontur); rect(x + 6, y + 6, 22, 22, PAL.bla1); rect(x + 6, y + 6, 22, 1, PAL.bla0);
  bild(pip(Math.floor(t * 2) % 2), x + 7, y + 7);
  stycke(text, x + 33, y + 6, tb, { color: PAL.ink });
  if (pekX != null) {
    // en pil som gungar mot knappen
    const ax = Math.min(x + w - 14, Math.max(x + 14, pekX)), gung = Math.floor(t * 3) % 2;
    const ay = pekUpp ? y - 5 - gung : y + h + 2 + gung, dir = pekUpp ? -1 : 1;
    for (let k = 0; k < 4; k++) rect(ax - (3 - k), ay + dir * k, 7 - 2 * k, 1, k === 0 ? PAL.ora3 : PAL.ora1);
  }
  if (d.nasta) knapp('guide_nasta', x + 33, y + h - 7, 58, 14, T(['Next', 'Nästa']), () => {}, { farg: 'gron', nyp: 6 });
  const hs = T(['Skip guide', 'Hoppa över']), hb = Math.max(58, textW(hs) + 14);
  knapp('guide_hoppa', x + w - hb - 6, y + h - 7, hb, 14, hs, hoppaOver, { farg: 'papp', nyp: 6 });
}
// ctx = { var: 'spel', ruta: namnet på arket som är öppet eller null, argument: [...] till texten }
export function ritaGuide(ctx, t) {
  if (!guideAktiv()) return;
  const st = steget(), dar = ctx.ruta || ctx.var;
  if (delen().var !== dar) { const i = st.delar.findIndex((d) => d.var === dar); if (i >= 0) S.guide.del = i; }
  const d = delen();
  if (d.var !== dar) return;
  const text = T(st.text, ...(ctx.argument || []));
  const ram = ctx.ruta ? ritadZon('ram') : null;
  if (d.fri || !d.zon) { skylt(text, ram ? ram.y - 80 : V.top + 60, t, d); return; }
  const mal = [].concat(...d.zon.map((pre) => nyaZonerMed(pre)));
  if (!mal.length) return;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const z of mal) { x0 = Math.min(x0, z.x); y0 = Math.min(y0, z.y); x1 = Math.max(x1, z.x + z.w); y1 = Math.max(y1, z.y + z.h); }
  x0 = Math.round(x0) - 4; y0 = Math.round(y0) - 4; x1 = Math.round(x1) + 4; y1 = Math.round(y1) + 4;
  // allt utom målet tonas ner
  g.globalAlpha = 0.6;
  rect(0, 0, V.W, y0, PAL.plo4); rect(0, y1, V.W, V.H - y1, PAL.plo4);
  rect(0, y0, x0, y1 - y0, PAL.plo4); rect(x1, y0, V.W - x1, y1 - y0, PAL.plo4);
  g.globalAlpha = 1;
  lampor(x0, y0, x1, y1, t);
  // skylten där det finns mest plats, under eller ovanför målet
  const h = Math.max(36, wrap(text, Math.min(V.W - 12, 232) - 40).length * LINE + 24);
  const under = V.H - V.bot - y1 >= y0 - V.top;
  const sy = under ? y1 + 10 : y0 - h - 10;
  skylt(text, sy, t, d, Math.round((x0 + x1) / 2), sy > y0);
  // bara målet och skyltens egna knappar går att trycka på
  baraZon(mal.concat(['guide_hoppa', 'guide_nasta'].map(ritadZon).filter(Boolean)), null);
}
