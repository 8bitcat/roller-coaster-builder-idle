// Roller Coaster Builder: Idle – guiden (grundregel 1c). Parkkatten Pip i blå keps lär dig parken: hans ansikte och en
// pratbubbla pekar på det du ska göra, resten av skärmen tonas ner och fyra blinkande hörn ramar in knappen. Ett steg
// som pekar på en knapp går vidare först när du trycker på just den. Ett steg som väntar på något i parken (mynten till
// Tekopparna) visar bara bubblan och låter dig titta och trycka fritt. Bara förklarande steg har «Nästa».
// Guiden kan hoppas över och startas igen från Menyn (Så spelar man).
// Steg: välkommen, väg, glasstånd, toalett, tjäna, tekoppar, städare, natten, forskningen och uppdragen.
import { g, V, PAL, rect, px, panel, stycke, knapp, zon, nyaZonerMed, ritadZon, baraZon, wrap, textW, LINE, pt } from './skarm.js';
import { S, spara } from './lager.js';
import { T } from './sprak.js';
import { pipBild } from './rutor.js';

const STEG = [
  { id: 'valkommen', delar: [{ var: 'spel', fri: true, nasta: true }], text: ['Welcome to Brightpier! I\'m Pip. This meadow is yours: you build the whole park yourself. Visitors come in through the entrance at the bottom.', 'Välkommen till Brightpier! Jag heter Pip. Ängen är din: du bygger hela parken själv. Besökarna kommer in genom entrén längst ner.'] },
  { id: 'bygg', delar: [{ var: 'spel', zon: ['nav_bygg'] }], text: ['Tap Build.', 'Tryck på Bygg.'] },
  { id: 'vag', delar: [{ var: 'spel', zon: ['kat_vag'] }, { var: 'spel', till: 'vag3', fri: true }], text: ['First a path. Tap Paths, then drag your finger from the path and lay three new tiles. Visitors only walk on paths.', 'Först en väg. Tryck på Vägar och dra sedan fingret från vägen och lägg tre nya rutor. Besökarna går bara på vägar.'] },
  { id: 'glass', delar: [{ var: 'spel', zon: ['vag_klar'] }, { var: 'spel', zon: ['kat_stand'] }, { var: 'spel', zon: ['item_glass'] }, { var: 'spel', till: 'placerad_glass', fri: true }], text: ['Great! Now food. Tap Done, then Food and the Ice Cream Stand. It already stands by a path (green edge). Tap Build, or tap another spot first.', 'Snyggt! Nu mat. Tryck på Klar, sedan Mat och Glasstånd. Det står redan vid en väg (grön kant). Tryck på Bygg, eller på en annan plats först.'] },
  { id: 'toa', delar: [{ var: 'spel', zon: ['nav_bygg'] }, { var: 'spel', zon: ['item_toalett'] }, { var: 'spel', till: 'placerad_toalett', fri: true }], text: ['Everyone needs a toilet sooner or later! Tap Build and the Toilets, and put them next to a path too.', 'Alla behöver en toalett förr eller senare! Tryck på Bygg och Toaletter, och ställ dem också bredvid en väg.'] },
  { id: 'tjana', delar: [{ var: 'spel', till: 'mynt_tekopp', fri: true }], text: ['Visitors are coming! They eat, ride and pay. Tap a visitor to see what they think. I chip in a little. Teacups: {1}/{0} coins.', 'Besökarna kommer! De äter, åker och betalar. Tryck på en besökare och se vad den tänker. Jag skjuter till lite. Tekopparna: {1}/{0} mynt.'] },
  { id: 'tekopp', delar: [{ var: 'spel', zon: ['nav_bygg'] }, { var: 'spel', zon: ['kat_ak'] }, { var: 'spel', zon: ['item_tekoppar'] }, { var: 'spel', till: 'placerad_tekoppar', fri: true }], text: ['Now a ride! Build, Rides, Teacups. The arrow is the entrance. The queue in front of it is green when it reaches a path.', 'Nu en åkattraktion! Bygg, Åk, Tekoppar. Pilen är ingången. Kön framför den är grön när den når en väg.'] },
  // ett tryck per del: Personal → Anställ → välj → tryck på en väg (varje del har sin egen rad)
  { id: 'personal', delar: [
    { var: 'spel', zon: ['nav_personal'], text: ['Litter makes visitors sad. There is a litter bin by the path, and you find more under Park. But someone has to sweep: tap Staff.', 'Skräp gör besökarna ledsna. En papperskorg står vid vägen, och fler finns under Park. Men någon måste sopa: tryck på Personal.'] },
    { var: 'personal', zon: ['anstall_stadare'], text: ['Tap Hire next to Sweeper.', 'Tryck på Anställ vid Städare.'] },
    { var: 'sok', zon: ['sok_'], text: ['Pick a sweeper. More stars = faster work. The coins are on me!', 'Välj en städare. Fler stjärnor = snabbare jobb. Mynten bjuder jag på!'] },
    { var: 'spel', till: 'placerad_personal', fri: true, text: ['Tap a path where the sweeper should work. The yellow paths are fine.', 'Tryck på en väg där städaren ska jobba. De gula vägarna går bra.'] }],
    text: ['Litter makes visitors sad. There is a litter bin by the path, and you find more under Park. But someone has to sweep: tap Staff.', 'Skräp gör besökarna ledsna. En papperskorg står vid vägen, och fler finns under Park. Men någon måste sopa: tryck på Personal.'] },
  { id: 'natt', delar: [{ var: 'spel', fri: true, nasta: true }], text: ['Look, night is falling and the lights come on! Dark paths scare visitors, so put up lamp posts (Build, Park).', 'Titta, det blir natt och lamporna tänds! Mörka vägar gör besökarna rädda, så sätt ut lyktstolpar (Bygg, Park).'] },
  { id: 'forska', delar: [{ var: 'spel', zon: ['nav_forska'] }, { var: 'forsk', fri: true, nasta: true }], text: ['There is much more to build! In the Research lab you invent new rides, stalls and games. It costs coins and takes a while, also while you are away.', 'Det finns mycket mer att bygga! I Forskningslabbet uppfinner du nya åk, stånd och spel. Det kostar mynt och tar en stund, även när du är borta.'] },
  { id: 'uppdrag', delar: [{ var: 'spel', zon: ['nav_uppdrag'] }, { var: 'uppdrag', zon: ['upp_0', 'upp_1', 'upp_2'], reserv: true, text: ['You have already finished a task! Tap Collect.', 'Du har redan klarat ett uppdrag! Tryck på Hämta.'] }], text: ['Tap Tasks to see what the next star needs.', 'Tryck på Uppdrag och se vad nästa stjärna kräver.'] },
];
// en del kan ha egen text (d.text), annars gäller stegets


let H = {};
let fragar = false;   // «Hoppa över» är tryckt: skylten frågar först om guiden ska hoppas över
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
  fragar = false;
  if (delIndex() < st.delar.length - 1) { S.guide.del = delIndex() + 1; spara(); return; }
  const nytt = S.guide.steg + 1;
  S.guide = { steg: nytt, del: 0, klar: nytt >= STEG.length };
  if (!S.guide.klar) mat('guide_' + steget().id);
  else { mat('guide_klar'); mat('intro_klar'); if (H.klar) H.klar(); }
  spara();
}
export function hoppaOver() { fragar = false; S.guide.klar = true; spara(); mat('guide_hoppad'); if (H.hoppad) H.hoppad(); }
export function startaOm(steg = 0) { fragar = false; S.guide = { steg, del: 0, klar: false }; spara(); }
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
// Pips skylt: ett pergament med Pip i en blå ram till vänster, texten till höger och knapparna inne i skylten, i en rad
// längst ner (minst 44 pt höga). «Hoppa över» frågar först, så att ett tryck som var tänkt för något annat inte avslutar guiden.
const SKYLT_W = () => Math.min(V.W - 12, 232);
const knappH = () => Math.max(20, pt(44));
const skyltText = (text) => (fragar ? T(['Skip the guide? It shows the rest in about a minute.', 'Hoppa över guiden? Guiden visar resten på ungefär en minut.']) : text);
export const skyltH = (text) => 6 + Math.max(24, wrap(skyltText(text), SKYLT_W() - 40).length * LINE + 3 + knappH()) + 5;
function skylt(text, y, t, d, pekX = null, pekUpp = false) {
  const w = SKYLT_W(), tb = w - 40, h = skyltH(text), kh = knappH();
  y = Math.min(V.H - V.bot - h - 4, Math.max(V.top + 4, Math.round(y)));
  const x = (V.W - w) >> 1;
  zon('guide_skylt', x, y, w, h, null, { ljud: null, nyp: 0 });   // trycken på skylten går inte igenom till kartan
  panel(x, y, w, h, 'skylt');   // pergament utan markis, så att texten får plats
  rect(x + 5, y + 5, 24, 24, PAL.kontur); rect(x + 6, y + 6, 22, 22, PAL.bla1); rect(x + 6, y + 6, 22, 1, PAL.bla0);
  { const pb = pipBild(); g.drawImage(pb, 0, 0, pb.width, pb.height, x + 6, y + 6, 22, 22); }
  stycke(skyltText(text), x + 33, y + 6, tb, { color: PAL.ink });
  if (pekX != null && !fragar) {
    // en pil som gungar mot knappen
    const ax = Math.min(x + w - 14, Math.max(x + 14, pekX)), gung = Math.floor(t * 3) % 2;
    const ay = pekUpp ? y - 5 - gung : y + h + 2 + gung, dir = pekUpp ? -1 : 1;
    for (let k = 0; k < 4; k++) rect(ax - (3 - k), ay + dir * k, 7 - 2 * k, 1, k === 0 ? PAL.ora3 : PAL.ora1);
  }
  // knapparna under texten, till höger om Pip
  const ky = y + h - kh - 5, bx = x + 33, bw = w - 39;
  if (fragar) {
    const jw = textW(T(['Skip', 'Hoppa över'])) + 20, fw = bw - jw - 6;
    knapp('guide_fortsatt', bx, ky, fw, kh, T(['Keep going', 'Fortsätt guiden']), () => { fragar = false; }, { farg: 'gron', nyp: 2 });
    knapp('guide_hoppa_ja', x + w - 6 - jw, ky, jw, kh, T(['Skip', 'Hoppa över']), hoppaOver, { farg: 'papp', nyp: 2 });
    return;
  }
  const hw = textW(T(['Skip guide', 'Hoppa över'])) + 20;
  if (d.nasta) knapp('guide_nasta', bx, ky, Math.max(64, bw - hw - 6 - 30), kh, T(['Next', 'Nästa']), () => {}, { farg: 'gron', nyp: 2 });
  knapp('guide_hoppa', x + w - 6 - hw, ky, hw, kh, T(['Skip guide', 'Hoppa över']), () => { fragar = true; }, { farg: 'papp', nyp: 2 });
}
const SKYLT_KNAPPAR = ['guide_hoppa', 'guide_nasta', 'guide_fortsatt', 'guide_hoppa_ja'];
const skyltKnappar = () => SKYLT_KNAPPAR.map(ritadZon).filter(Boolean);
// var skylten står: ovanför en öppen ruta (rubriken och ✕ syns), och får den inte plats där, längst ner över rutans nedre del
function overRuta(ram, h) {
  const y = ram.y - 16 - h;
  return y >= V.top + 4 ? y : V.H - V.bot - h - 4;
}
// tona ner allt utom målet och tänd lamporna runt det
function tona(mal, t) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const z of mal) { x0 = Math.min(x0, z.x); y0 = Math.min(y0, z.y); x1 = Math.max(x1, z.x + z.w); y1 = Math.max(y1, z.y + z.h); }
  x0 = Math.round(x0) - 4; y0 = Math.round(y0) - 4; x1 = Math.round(x1) + 4; y1 = Math.round(y1) + 4;
  g.globalAlpha = 0.6;
  rect(0, 0, V.W, y0, PAL.plo4); rect(0, y1, V.W, V.H - y1, PAL.plo4);
  rect(0, y0, x0, y1 - y0, PAL.plo4); rect(x1, y0, V.W - x1, y1 - y0, PAL.plo4);
  g.globalAlpha = 1;
  lampor(x0, y0, x1, y1, t);
  return [x0, y0, x1, y1];
}
// ctx = { var: 'spel', ruta: namnet på arket som är öppet eller null, argument: [...] till texten }
export function ritaGuide(ctx, t) {
  if (!guideAktiv()) return;
  const st = steget(), dar = ctx.ruta || ctx.var;
  if (delen().var !== dar) { const i = st.delar.findIndex((d) => d.var === dar); if (i >= 0) S.guide.del = i; }
  const d = delen(), ram = ctx.ruta ? ritadZon('ram') : null;
  if (d.var !== dar) {
    // en ruta står öppen som steget inte handlar om (till exempel labbet efter «Nästa»): guiden syns ändå och pekar på ✕
    if (!ctx.ruta || d.fri) return;
    const stang = ritadZon('stang'), text = T(['Close this with the cross and we carry on.', 'Stäng rutan med krysset, så går vi vidare.']);
    const h = skyltH(text);
    if (!stang) { skylt(text, ram ? overRuta(ram, h) : V.top + 60, t, { fri: true }); return; }
    const [x0, , x1] = fragar ? [0, 0, 0] : tona([stang], t);
    const sy = ram ? overRuta(ram, h) : V.top + 60;
    skylt(text, sy, t, { fri: true }, Math.round((x0 + x1) / 2), sy > stang.y);
    baraZon((fragar ? [] : [stang]).concat(skyltKnappar()), null);
    return;
  }
  const text = T(d.text || st.text, ...(ctx.argument || [])), h = skyltH(text);
  if (d.fri || !d.zon) {
    skylt(text, ram ? overRuta(ram, h) : V.top + 60, t, d);
    if (fragar) baraZon(skyltKnappar(), null);
    return;
  }
  const mal = [].concat(...d.zon.map((pre) => nyaZonerMed(pre)));
  // inget att hämta (guiden startad om senare): skylten får Nästa i stället
  if (!mal.length && d.reserv) { const tx = T(st.text); skylt(tx, ram ? overRuta(ram, skyltH(tx)) : V.top + 60, t, { fri: true, nasta: true }); if (fragar) baraZon(skyltKnappar(), null); return; }
  if (!mal.length) return;
  const [x0, y0, x1, y1] = tona(mal, t);
  // skylten: ovanför en öppen ruta, annars där det finns mest plats. Står målet nertill hamnar skylten högst upp på
  // kartan, så att den inte täcker entrén och det man just byggt.
  const under = V.H - V.bot - y1 >= y0 - V.top;
  const sy = ram ? overRuta(ram, h) : under ? y1 + 10 : Math.min(V.top + 60, y0 - h - 10);
  skylt(text, sy, t, d, Math.round((x0 + x1) / 2), sy > y0);
  // bara målet och skyltens egna knappar går att trycka på (och bara knapparna medan skylten frågar)
  baraZon((fragar ? [] : mal).concat(skyltKnappar()), null);
}
