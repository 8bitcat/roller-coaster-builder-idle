// Roller Coaster Builder – människorna: förarna som väntar vid sina bilar och personalen på gatorna. 16 × 26 bildpunkter,
// runt huvud med prickögon och ögonbryn, kort kropp och stora fötter. Personalen bär gummistövlar och ett förkläde i
// gatans blå och håller en gul svamp; förarna har jacka med krage och vanliga skor. Ljuset kommer uppifrån vänster
// och konturen läggs på med window.ARK.Pix(...).kontur() (sel-out, Drömgården-stilen).
// Riktning: 0 framifrån, 1 bakifrån, 2 från sidan (höger; vänster = spegelvänd). Bild: 0 står, 1 och 2 går.
const BREDD = 16, HOJD = 26;
const ramp = (a, b, c) => [a, b, c];
const HY = [ramp(0xffe2c6, 0xf2bf96, 0xd6966c), ramp(0xffeadc, 0xf4d0bc, 0xd8a694), ramp(0xf2ba84, 0xd99660, 0xb27240),
  ramp(0xcc8e60, 0xaa6c44, 0x824e2e), ramp(0x905e40, 0x6e422a, 0x4e2e1e)];
const LUGG = [ramp(0xffba60, 0xea8430, 0xb6561e), ramp(0xfff0a8, 0xf4ca62, 0xca963a), ramp(0xba865a, 0x8c5c36, 0x603c22),
  ramp(0x6c667a, 0x48425c, 0x2e2a42), ramp(0xffa090, 0xea5e5e, 0xb2323e), ramp(0xf4f2ee, 0xd0cdd6, 0xa29eae), ramp(0x7c5242, 0x54362a, 0x36221e)];
const JACKA = [ramp(0xffb4a2, 0xee6c5a, 0xc2423e), ramp(0xaae6ba, 0x64c286, 0x3c9664), ramp(0xffeca2, 0xf8ce5e, 0xdaa03a), ramp(0xbadaff, 0x7aaaee, 0x4c7aca),
  ramp(0xe2baf2, 0xba86da, 0x8c5ab2), ramp(0xffd2a2, 0xf8a24c, 0xd2762a), ramp(0xdacaba, 0xb2a292, 0x86766a), ramp(0xbb8ca8, 0x7c516c, 0x5e3c54)];
const BEN = [ramp(0x90bef4, 0x5c92de, 0x3e6eba), ramp(0xaab6ca, 0x76849e, 0x505c76), ramp(0xdab28a, 0xb6885a, 0x8c623c), ramp(0x7c6c7a, 0x504454, 0x362c3c), ramp(0x90daa2, 0x54ae72, 0x368054)];
const FORKLADE = ramp(0x7ccbe6, 0x4fb3d9, 0x2f80b0);
const STOVEL = ramp(0xffd860, 0xf2b33d, 0xc8862a);
const SKO = ramp(0x8a5634, 0x6c4028, 0x4a2a1a);
const SVAMP = ramp(0xfff0a0, 0xf6d050, 0xd8a030);
const KEPS = ramp(0xff9c84, 0xe8604c, 0xc23e3a);
const GRADDE = 0xfff8ec, PUPILL = 0x2a1a26, KIND = 0xf2a090, MUN = 0xa8323c;

// ett slumpat men fast utseende ur ett frö
export function utseende(fro, typ = 'kund') {
  let x = Math.imul(fro | 0, 2654435761) >>> 0;
  const slump = (n) => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) % n; };
  return { hud: slump(HY.length), har: slump(LUGG.length), harTyp: slump(4), troja: slump(JACKA.length), byxor: slump(BEN.length), vaska: 0, keps: slump(5) === 0, typ };
}
// personalen, med egna kännetecken
export const FOLK = {
  majken: { hud: 1, har: 0, harTyp: 3, troja: 2, byxor: 0, keps: true, typ: 'personal' },
  bengt: { hud: 0, har: 5, harTyp: 0, troja: 3, byxor: 0, keps: false, typ: 'personal', overall: true, mustasch: true },
  sigge: { hud: 3, har: 6, harTyp: 1, troja: 5, byxor: 3, keps: true, typ: 'personal' },
  kalle: { hud: 2, har: 2, harTyp: 0, troja: 1, byxor: 1, keps: false, typ: 'personal' },
};

// runt huvud: radvisa bredder för en cirkel med diametern 11
const HUVUD = [5, 7, 9, 11, 11, 11, 11, 11, 9, 7];
const ritade = new Map();
export function figur(L, dir = 0, bildNr = 0) {
  const nyckel = `${L.hud}.${L.har}.${L.harTyp}.${L.troja}.${L.byxor}.${L.keps ? 1 : 0}.${L.typ}.${L.overall ? 1 : 0}.${L.mustasch ? 1 : 0}.${L.hjalm ? 1 : 0}|${dir}|${bildNr}`;
  if (ritade.has(nyckel)) return ritade.get(nyckel);
  const P = window.ARK.Pix(BREDD, HOJD);
  const hy = HY[L.hud], lugg = LUGG[L.har], jacka = JACKA[L.troja] || JACKA[0], ben = BEN[L.byxor];
  const personal = L.typ === 'personal', fram = dir === 0, bak = dir === 1, sida = dir === 2;
  const steg = [0, 1, -1][bildNr] || 0, gung = bildNr ? 1 : 0;
  const top = 2 - gung;                     // huvudets överkant
  const fot = personal ? STOVEL : SKO;

  // fötter och ben (kort och knubbigt)
  const by = top + 17;
  if (sida) {
    P.rect(6 - steg, by, 3, 3, ben[2]); P.rect(5 - steg, by + 3, 5, 3, fot[2]);
    P.rect(7 + steg, by, 3, 3, ben[1]); P.rect(7 + steg, by + 3, 5, 3, fot[1]); P.rect(7 + steg, by + 3, 4, 1, fot[0]);
  } else {
    const v = steg > 0 ? -1 : 0, h = steg < 0 ? -1 : 0;
    P.rect(4, by + v, 3, 3, ben[1]); P.rect(3, by + 3 + v, 4, 3, fot[1]); P.rect(3, by + 3 + v, 4, 1, fot[0]);
    P.rect(9, by + h, 3, 3, ben[2]); P.rect(9, by + 3 + h, 4, 3, fot[2]);
  }
  // kroppen: en rundad tunna
  const kx = sida ? 4 : 3, kb = sida ? 8 : 10, ky = top + 10;
  P.rect(kx + 1, ky, kb - 2, 8, jacka[1]); P.rect(kx, ky + 1, kb, 6, jacka[1]);
  P.rect(kx + 1, ky, kb - 3, 1, jacka[0]); P.rect(kx, ky + 1, 1, 5, jacka[0]);
  P.rect(kx + kb - 1, ky + 2, 1, 5, jacka[2]); P.rect(kx + 1, ky + 7, kb - 2, 1, jacka[2]);
  if (personal && !bak) {
    // förklädet eller overallen
    const f = L.overall ? ben : FORKLADE;
    P.rect(kx + 2, ky + 2, kb - 4, 6, f[1]); P.rect(kx + 2, ky + 2, kb - 4, 1, f[0]);
    if (!sida) { P.px(kx + 2, ky, f[2]); P.px(kx + kb - 3, ky, f[2]); P.px(kx + 4, ky + 4, 0xf6d050); }
  } else if (!personal && fram) {
    P.px(kx + 3, ky, GRADDE); P.px(kx + kb - 4, ky, GRADDE);   // jackans krage
    P.rect(kx + 4, ky + 1, 2, 6, jacka[2]);                     // dragkedjan
  }
  // armar
  if (sida) {
    P.rect(7 + steg, ky + 1, 2, 5, jacka[2]); P.rect(7 + steg, ky + 6, 2, 2, hy[1]);
    if (personal) { P.rect(9 + steg, ky + 4, 4, 3, SVAMP[1]); P.px(9 + steg, ky + 4, SVAMP[0]); P.rect(9 + steg, ky + 6, 4, 1, SVAMP[2]); }
  } else {
    P.rect(1, ky + 1, 2, 5, jacka[1]); P.rect(1, ky + 6, 2, 2, hy[0]);
    P.rect(13, ky + 1, 2, 5, jacka[2]); P.rect(13, ky + 6, 2, 2, hy[1]);
    if (personal && !bak) { P.rect(12, ky + 5, 4, 3, SVAMP[1]); P.px(12, ky + 5, SVAMP[0]); P.rect(12, ky + 7, 4, 1, SVAMP[2]); }
  }
  // huvudet: en cirkel med ljus kant uppe till vänster
  const hx = sida ? 3 : 2;
  HUVUD.forEach((b, i) => { const x0 = hx + ((11 - b) >> 1); P.rect(x0, top + i, b, 1, hy[1]); if (i > 1 && i < 8) P.px(x0, top + i, hy[0]); if (i > 2) P.px(x0 + b - 1, top + i, hy[2]); });
  P.rect(hx + 3, top, 4, 1, hy[0]);
  if (sida) P.rect(hx + 10, top + 4, 1, 2, hy[1]);                   // näsan sticker ut
  // håret
  if (bak) {
    HUVUD.slice(0, 8).forEach((b, i) => P.rect(hx + ((11 - b) >> 1), top + i, b, 1, i < 2 ? lugg[0] : lugg[1]));
    if (L.harTyp >= 2) P.rect(hx + 2, top + 8, 7, L.harTyp === 3 ? 4 : 2, lugg[1]);
  } else {
    P.rect(hx + 2, top, 7, 1, lugg[0]); P.rect(hx + 1, top + 1, 9, 2, lugg[1]);
    if (sida) { P.rect(hx, top + 2, 4, 5, lugg[1]); P.rect(hx, top + 4, 1, 3, lugg[2]); }
    else { P.rect(hx, top + 3, 2, 3, lugg[1]); P.rect(hx + 9, top + 3, 2, 3, lugg[2]); }
    if (L.harTyp === 1) P.rect(hx + 5, top + 3, 3, 1, lugg[1]);                         // lugg
    if (L.harTyp === 2 && !sida) { P.rect(hx - 1, top + 4, 2, 4, lugg[1]); P.rect(hx + 10, top + 4, 2, 4, lugg[2]); }
    if (L.harTyp === 3) { P.rect(sida ? hx - 1 : hx - 1, top + 5, 2, 7, lugg[1]); if (!sida) P.rect(hx + 10, top + 5, 2, 7, lugg[2]); }
    if (L.harTyp === 0) P.rect(hx + 4, top - 1, 2, 1, lugg[1]);                         // en tofs
  }
  if (L.hjalm) {
    // förmannens gula bygghjälm: en kupol med ljus kant och ett brätte runt om
    P.rect(hx + 2, top - 2, 7, 1, 0xf6d050); P.rect(hx + 1, top - 1, 9, 3, 0xf6d050); P.rect(hx + 3, top - 2, 3, 1, 0xfff0a0); P.rect(hx + 2, top - 1, 2, 1, 0xfff0a0);
    P.rect(hx, top + 2, 11, 1, 0xd8a030); if (!sida) P.rect(hx + 5, top - 2, 1, 4, 0xd8a030);
  } else if (L.keps) {
    P.rect(hx + 1, top - 1, 9, 3, KEPS[1]); P.rect(hx + 2, top - 1, 6, 1, KEPS[0]);
    if (sida) P.rect(hx + 8, top + 2, 4, 1, KEPS[2]); else if (!bak) P.rect(hx + 1, top + 2, 9, 1, KEPS[2]);
  }
  // ansiktet: prickögon med glimt, ögonbryn, kinder och ett litet leende
  if (!bak) {
    const oy = top + 5;
    if (sida) {
      P.px(hx + 7, oy, PUPILL); P.px(hx + 7, oy - 2, lugg[2]); P.px(hx + 6, oy + 2, KIND); P.rect(hx + 7, oy + 3, 2, 1, MUN);
    } else {
      P.rect(hx + 3, oy, 1, 2, PUPILL); P.rect(hx + 7, oy, 1, 2, PUPILL);
      P.px(hx + 3, oy - 2, lugg[2]); P.px(hx + 7, oy - 2, lugg[2]);
      P.px(hx + 2, oy + 2, KIND); P.px(hx + 8, oy + 2, KIND);
      P.rect(hx + 4, oy + 3, 3, 1, MUN); P.px(hx + 4, oy + 2, hy[2]);
      if (L.mustasch) { P.rect(hx + 3, oy + 2, 5, 1, lugg[1]); P.px(hx + 2, oy + 3, lugg[1]); P.px(hx + 8, oy + 3, lugg[1]); }
    }
  }
  P.kontur();
  const c = P.canvas();
  ritade.set(nyckel, c);
  return c;
}
export const FIG = { B: BREDD, H: HOJD };
