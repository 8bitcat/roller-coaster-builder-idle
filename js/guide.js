// Roller Coaster Builder: Idle – guiden (grundregel 1c). Parkkatten Pip i blå keps lär dig parken: hans ansikte och en
// pratbubbla pekar på det du ska göra, resten av skärmen tonas ner och fyra blinkande hörn ramar in knappen. Ett steg
// som pekar på en knapp går vidare först när du trycker på just den. Ett steg som väntar på något i parken (mynten till
// Tekopparna) visar bara bubblan och låter dig titta och trycka fritt. Bara förklarande steg har «Nästa».
// Guiden kan hoppas över och startas igen från Menyn (Så spelar man).
// Steg: välkommen, väg, glasstånd, toalett, tjäna, tekoppar, städare, natten, forskningen och uppdragen.
import { g, V, PAL, rect, px, panel, stycke, knapp, nyaZonerMed, ritadZon, baraZon, wrap, LINE, bild } from './skarm.js';
import { S, spara } from './lager.js';
import { T } from './sprak.js';
import { pipBild } from './rutor.js';

const STEG = [
  { id: 'valkommen', delar: [{ var: 'spel', fri: true, nasta: true }], text: ['Welcome to Brightpier! I\'m Pip. This meadow is yours: you build the whole park yourself. Visitors come in through the entrance at the bottom.', 'Välkommen till Brightpier! Jag heter Pip. Ängen är din: du bygger hela parken själv. Besökarna kommer in genom entrén längst ner.'] },
  { id: 'bygg', delar: [{ var: 'spel', zon: ['nav_bygg'] }], text: ['Tap Build.', 'Tryck på Bygg.'] },
  { id: 'vag', delar: [{ var: 'spel', zon: ['kat_vag'] }, { var: 'spel', till: 'vag3', fri: true }], text: ['First a path. Tap Paths, then drag your finger from the path and lay three new tiles. Visitors only walk on paths.', 'Först en väg. Tryck på Vägar och dra sedan fingret från vägen och lägg tre nya rutor. Besökarna går bara på vägar.'] },
  { id: 'glass', delar: [{ var: 'spel', zon: ['vag_klar'] }, { var: 'spel', zon: ['kat_stand'] }, { var: 'spel', zon: ['item_glass'] }, { var: 'spel', till: 'placerad_glass', fri: true }], text: ['Great! Now food. Tap Done, then Food and the Ice Cream Stand. Tap the grass next to a path and then Build. The counter faces down.', 'Snyggt! Nu mat. Tryck på Klar, sedan Mat och Glasstånd. Tryck på gräset bredvid en väg och sedan på Bygg. Disken vetter nedåt.'] },
  { id: 'toa', delar: [{ var: 'spel', zon: ['nav_bygg'] }, { var: 'spel', zon: ['item_toalett'] }, { var: 'spel', till: 'placerad_toalett', fri: true }], text: ['Everyone needs a toilet sooner or later! Tap Build and the Toilets, and put them next to a path too.', 'Alla behöver en toalett förr eller senare! Tryck på Bygg och Toaletter, och ställ dem också bredvid en väg.'] },
  { id: 'tjana', delar: [{ var: 'spel', till: 'mynt_tekopp', fri: true }], text: ['Visitors are coming! They eat, ride and pay. Tap a visitor to see what they think. Save {0} coins for the Teacups.', 'Besökarna kommer! De äter, åker och betalar. Tryck på en besökare och se vad den tänker. Spara {0} mynt till Tekopparna.'] },
  { id: 'tekopp', delar: [{ var: 'spel', zon: ['nav_bygg'] }, { var: 'spel', zon: ['kat_ak'] }, { var: 'spel', zon: ['item_tekoppar'] }, { var: 'spel', till: 'placerad_tekoppar', fri: true }], text: ['Now a ride! Build, Rides, Teacups. The arrow is the entrance, and the queue in front of it should reach a path.', 'Nu en åkattraktion! Bygg, Åk, Tekoppar. Pilen är ingången, och kön framför den ska nå fram till en väg.'] },
  { id: 'personal', delar: [{ var: 'spel', zon: ['nav_personal'] }, { var: 'personal', zon: ['anstall_stadare'] }, { var: 'sok', zon: ['sok_'] }, { var: 'spel', till: 'placerad_personal', fri: true }],
    text: ['Litter makes visitors sad. Tap Staff, Hire, and pick one of the Sweepers. More stars = faster work. Then drag them to a path and let go where they should work. The coins are on me!', 'Skräp gör besökarna ledsna. Tryck på Personal, Anställ och välj en av städarna. Fler stjärnor = snabbare jobb. Dra sedan städaren till en väg och släpp där hen ska jobba. Mynten bjuder jag på!'] },
  { id: 'natt', delar: [{ var: 'spel', fri: true, nasta: true }], text: ['When night falls, the lights come on. Dark paths scare visitors, so put up lamp posts. Mechanics fix broken rides, and mascots in costume hand out balloons!', 'När det blir natt tänds lamporna. Mörka vägar gör besökarna rädda, så sätt ut lyktstolpar. Mekaniker lagar trasiga åk, och maskotar i dräkt delar ut ballonger!'] },
  { id: 'forska', delar: [{ var: 'spel', zon: ['nav_forska'] }, { var: 'forsk', fri: true, nasta: true }], text: ['There is much more to build! In the Research lab you invent new rides, stalls and games. It costs coins and takes a while, also while you are away.', 'Det finns mycket mer att bygga! I Forskningslabbet uppfinner du nya åk, stånd och spel. Det kostar mynt och tar en stund, även när du är borta.'] },
  { id: 'uppdrag', delar: [{ var: 'spel', zon: ['nav_uppdrag'] }, { var: 'uppdrag', fri: true, nasta: true }], text: ['Tap Tasks to see what the next star needs.', 'Tryck på Uppdrag och se vad nästa stjärna kräver.'] },
];
// text för en del (en del kan ha egen text)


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
  { const pb = pipBild(); g.drawImage(pb, 0, 0, pb.width, pb.height, x + 6, y + 6, 22, 22); }
  stycke(text, x + 33, y + 6, tb, { color: PAL.ink });
  if (pekX != null) {
    // en pil som gungar mot knappen
    const ax = Math.min(x + w - 14, Math.max(x + 14, pekX)), gung = Math.floor(t * 3) % 2;
    const ay = pekUpp ? y - 5 - gung : y + h + 2 + gung, dir = pekUpp ? -1 : 1;
    for (let k = 0; k < 4; k++) rect(ax - (3 - k), ay + dir * k, 7 - 2 * k, 1, k === 0 ? PAL.ora3 : PAL.ora1);
  }
  if (d.nasta) knapp('guide_nasta', x + 33, y + h - 7, 58, 14, T(['Next', 'Nästa']), () => {}, { farg: 'gron', nyp: 6 });
  knapp('guide_hoppa', x + w - 64, y + h - 7, 58, 14, T(['Skip guide', 'Hoppa över']), hoppaOver, { farg: 'papp', nyp: 6 });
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
