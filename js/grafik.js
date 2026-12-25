// Roller Coaster Builder: Idle – ikonerna. Varje ikon är 12 × 12 bildpunkter, skriven som rader av tecken där varje
// tecken är en färg ur nöjesparkens palett (punkt = genomskinligt). Ikonen ritas med window.ARK (kit.js) och får
// en hel sel-out-kontur efteråt, så att den följer Drömgården-stilen (en bildpunktsstorlek, ljus uppifrån vänster).
import { yta, R } from './rit.js';
import { personal } from './figurer.js';
const ark = () => window.ARK;

// paletten: ljus → mörk inom varje material
const TON = {
  // gräddvitt och papper
  w: 0xfff8ec, c: 0xf0e4cc, C: 0xd8c8ac,
  // guld och gult
  y: 0xfff0a0, Y: 0xf6d050, o: 0xd8a030, O: 0xa87020,
  // rött (markiser, biljetter)
  r: 0xff9a84, R: 0xe8604c, d: 0xc23e3a,
  // blått (havet, Pips keps)
  b: 0xc4ecf8, B: 0x7ccbe6, n: 0x4fb3d9, N: 0x2f80b0,
  // grönt
  g: 0x9ad67e, G: 0x62ac5e, h: 0x448a4c,
  // trä och hud
  t: 0xe8b878, T: 0xa46a3a, u: 0x7c4a2a, p: 0xf4c098, P: 0xd8986e,
  // sten och mörkt
  s: 0xd8d0c0, S: 0x8a8278, k: 0x443e3c,
  // lila, rosa och turkos
  v: 0xe0b8f0, V: 0xa874d0, i: 0xffd0e0, I: 0xf6a0c0, e: 0xa8e4f0, E: 0x3fa7a0, f: 0x2a706c,
};

const IKON = {
  // valutorna
  mynt: [ // guldmynt med ett C
    '....oooo....', '..ooyyyyoo..', '.oyyYYYYYoo.', '.oyYYoOOYYo.', 'oyYYoYYYOYoO', 'oYYYoYYYYYoO',
    'oYYYoYYYYYoO', 'oYYYoYYYOYoO', '.oYYYoOOYoO.', '.ooYYYYYooO.', '..OOooooOO..', '....OOOO....'],
  gem: [ // en slipad ädelsten
    '............', '..wwweeeEf..', '.ewEeewEEEf.', 'ewEEewwEEEEf', 'eeEEEEEEEEff', 'ffffffffffff',
    '.eEEeEEEEff.', '..eEEeEEff..', '...eEEEff...', '....eEff....', '.....Ef.....', '............'],
  biljett: [ // en röd biljett med stjärna och perforering
    '............', '............', 'rrrrrrrrrrrr', 'rRRRRRRwRRRd', '.RRRYRRRRRd.', '.RYYYYYwRRd.',
    '.RRYYYRRRRd.', '.RRYRYRwRRd.', 'rRRRRRRRRRRd', 'dddddddwdddd', '............', '............'],
  // parkbetyget
  stjarna: [ // en fylld guldstjärna
    '.....yy.....', '.....yY.....', '....yyYo....', '....yYYo....', 'yyyyyYYYYYoo', '.yyYYYYYYoo.',
    '..yYYYYYoo..', '...YYYYYo...', '..yYYYYYYo..', '..YYYooYYo..', '.yYo....oYo.', '.o........o.'],
  las: [ // ett rött hänglås med nyckelhål
    '....SSSS....', '...Sk..kS...', '...S....S...', '..dRRRRRRd..', '..RrrRRRRd..', '..RrRkkRRd..',
    '..RRRkkRRd..', '..RRRRkRRd..', '..RRRRkRRd..', '..dRRRRRRd..', '...dddddd...', '............'],
  bock: [ // en bock i en grön bricka
    '...gggggg...', '..gGGGGGGh..', '.gGGGGGGGGh.', 'gGGGGGGGwwGh', 'gGGGGGGwwwGh', 'gGwwGGwwwGGh',
    'gGwwwwwwGGGh', 'gGGwwwwGGGGh', '.GGGwwGGGGh.', '..GGGGGGGh..', '...hhhhhh...', '............'],
  // knappar och rutor
  gava: [ // ett rött paket med gult band
    '...Y....Y...', '..YyY..YyY..', '...YYooYY...', 'RRRRRYYRRRRR', 'RrrrRYYRrrrd', '.RrrRYYRRRd.',
    '.RRRRYYRRRd.', '.RRRRYYRRRd.', '.RRRRYYRRRd.', '.RRRRYYRRRd.', '.ddddoodddd.', '............'],
  uppgr: [ // en grön pil uppåt
    '.....gg.....', '....gGGh....', '...gGGGGh...', '..gGGGGGGh..', '.gGGGGGGGGh.', 'ggggGGGGhhhh',
    '...gGGGGh...', '...gGGGGh...', '...gGGGGh...', '...gGGGGh...', '...hhhhhh...', '............'],
  personal: [ // parkpersonal i röd keps och grön väst
    '...rRRRRd...', '..rRRRRRRd..', '..RRRYYRRd..', '.ddddddddddd', '..pppppppP..', '..pkppppkP..',
    '..pppppppP..', '...ppRRPP...', '..gGwwwwGh..', '.gGGGwwGGGh.', '.GGGGYGGGGh.', '.GGGGGGGGGh.'],
  dela: [ // en pil ut ur en låda
    '.....bB.....', '....bBBN....', '...bBBBBN...', '..bBBBBBBN..', '....bBBN....', '.cc.bBBN.CC.',
    '.cw.bBBN.wC.', '.cw......wC.', '.cwwwwwwwwC.', '.cwwwwwwwwC.', '.CCCCCCCCCC.', '............'],
  topp: [ // en guldpokal på ett trästativ
    '..yyyyyyYo..', 'YYyYwYYYYoOO', 'Y.yYwYYYYo.O', 'Y.yYwYYYYo.O', '.YyYYYYYYoO.', '...yYYYYo...',
    '....YYYo....', '.....Yo.....', '....oYYO....', '...tttttT...', '..TTTRRTTTu.', '..uuuuuuuuu.'],
  fler: [ // en arkadspak med röd kula
    '....rRRd....', '...rRwRRd...', '...RRRRRd...', '....dddd....', '.....SS.....', '.....SS.....',
    '.....SS..Y..', '.kkkkkkkkYYk', 'kSSSSSSSSSSk', 'kSSSSSSSSSSk', '.kkkkkkkkkk.', '............'],
  vanner: [ // två kompisar
    '............', '..NNN.......', '.NBBBN.RRR..', '.uuuu.RrRRd.', '.pkpk.uuuuu.', '.pppp.pkpkp.',
    '.pppP.ppppP.', '..pP..ppppP.', '.bBBN..pPP..', 'bBBBNNgGGGh.', 'bBBBNgGGGGGh', 'BBBBNGGGGGGh'],
  jonglor: [ // tre bollar i luften över två händer
    '....yyY.....', '....yYY.....', '.....Y..RR..', '.bB....rRRd.', 'bBBN....Rd..', '.BN.........',
    '............', '.pp......pp.', 'pppp....pppp', '.PPp....pPP.', '..RR....RR..', '..dd....dd..'],
  klocka: [ // ett stoppur
    '....SkkS....', '.....kk.....', '...cccccc...', '..cwwwwwwC..', '.cwwwkwwwwC.', '.cwwwkwwwwC.',
    '.cwwwkkkwwC.', '.cwwwwwwwwC.', '.cwwwwwwwwC.', '..cwwwwwwC..', '...CCCCCC...', '............'],
  bygg: [ // en hammare
    '..sSSS......', '.sSSSSS.....', 'ssSSkSSS....', 'SSSkkuSSS...', '.Sk.tTuSSS..', '....ttTuSS..',
    '.....ttTuS..', '......ttTu..', '.......ttTu.', '........ttTu', '.........tTu', '..........u.'],
  // personalen
  kvast: [ // soparens kvast
    '.........tT.', '........tTu.', '.......tTu..', '......tTu...', '.....tTu....', '...RrTu.....',
    '..yYRRd.....', '.yYYYRd.....', 'yYYoYYo.....', 'YYoYYoO.....', 'YoYYoO......', '.oYoO.......'],
  nyckel: [ // mekanikerns skiftnyckel
    '.......wsS..', '......ws....', '......ss...S', '......ssS.SS', '......sSSSSS', '.....wsSSSk.',
    '....wsSk....', '...wsSk.....', '..wsSk......', '.wsSk.......', '.sSk........', '..k.........'],
  maskot: [ // björnmaskotens ansikte
    '.YY......YY.', 'YyoY....YyoY', 'YoYYYYYYYYoY', '.YYYYYYYYYY.', '.YYkYYYYkYY.', '.YYYYYYYYYY.',
    '.YYYwwwwYYY.', '.YYwwkkwwYY.', '.YYYwRRwYYY.', '..YYYYYYYY..', '...oooooo...', '............'],
  // verktygslådan längst ner
  karta: [ // pirkartan med ett kryss
    '............', '.tT......tT.', '.gGbbBcccRd.', '.gGbbBcRcRd.', '.gGttBBcRcC.', '.gGbtBBRcRC.',
    '.gGbttBcccC.', '.GhbbtBcccC.', '.GhbbbBCCCC.', '.GhBBBN..CC.', '.tT......tT.', '............'],
  uppdrag: [ // Pips anteckningsblock med bockar
    '....sSSk....', '.ttsSkkSkuu.', '.twwwwwwwwu.', '.twGwSSSSwu.', '.twhGwwwwwu.', '.twwwwwwwwu.',
    '.twGwSSSSwu.', '.twhGwwwwwu.', '.twwwwwwwwu.', '.twCwSSSwCu.', '.uuuuuuuuuu.', '............'],
  // parken
  fyr: [ // ett fyrverkeri som slår ut
    '.....I...y..', '.I..iI..Y...', '..I..I.Y....', '...i.w....b.', '....www.BBb.', 'IIiwwwwwbB..',
    '....www.....', '...Y.w.i....', '..Y..Y..I...', '.y..yY...I..', '....Y.......', '....y.......'],
  drake: [ // drakens ansikte
    '..yy....yy..', '..oyG..Gyo..', '..gGGGGGGh..', '.gGGGGGGGGh.', '.GwkGGGGkwh.', '.GwkGGGGkwh.',
    '.GGGGGGGGGh.', '.gggggggggG.', '.gghggggghg.', '.GgggggggGh.', '.hwRRwRRwRh.', '..hhhhhhhh..'],
  glad: [ // en glad besökare
    '...yyyyyy...', '..yYYYYYYo..', '.yYYYYYYYYo.', 'yYYkYYYYkYYo', 'yYYkYYYYkYYo', 'yYYYYYYYYYYo',
    'yRRYYYYYYRRo', 'YYkYYYYYYkYo', '.YYkRRRRkYo.', '..YYkkkkYo..', '...oooooo...', '............'],
  pip: [ // Pips huvud med blå keps
    '..NNNNNN....', '.NBBBBBNN...', 'NNNNNNNNNN..', '.oYYYYYYo...', 'oYkYYYYkYo..', 'oYYYYYYYYo..',
    'oYYwRRwYYo..', '.oYwwwwYo...', '..oooooo....', '............', '............', '............'],
  forska: [ // labbets glaskolv med turkos dryck och bubblor
    '....TTTT....', '....wccC..e.', '....wccC....', '...wcccCC.e.', '..wcccccCC..', '.wEeeEEEEEC.',
    '.EeEEEEeEEf.', 'wEEEEEEEEEff', 'wEEeEEEEEEff', 'wEEEEEEeEEff', '.CffffffffC.', '............'],
  kamera: [ // en kamera med stort objektiv och blixt
    '............', '...kkkk.....', '.R.SSSS..yy.', 'ssssssssssYs', 'SSSSwwwwSSSS', 'kkkwbBBNwkkk',
    'kkkwBwBNwkkk', 'kkkwBBNNwkkk', 'kkkwNNNNwkkk', 'SSSSwwwwSSSS', 'kkkkkkkkkkkk', '............'],
  // vägläget
  hand: [ // en öppen hand som flyttar kartan
    '...pp.pp....', '.pp.pp.pp...', '.pPppPppP...', '.pPppPppP...', '.pPppPppP.pp', '.pppppppppP.',
    '.ppppppppPP.', '.pppppppPP..', '..pppppPP...', '...ppPPP....', '...PPPPP....', '............'],
  angra: [ // en blå pil som vänder tillbaka
    '............', '...N........', '..NN........', '.NBBNNNNN...', 'NBBBBBBBNN..', '.NBN....NNN.',
    '..NN.....NN.', '...N.....NN.', '.........NN.', '........NNN.', '.....NNNNN..', '.....NNNN...'],
  flytta: [ // fyra gräddvita pilar ut från mitten (flytta ett åk)
    '.....ww.....', '....wwww....', '...wwwwww...', '..w..ww..w..', '.ww..ww..ww.', 'wwwwwwwwwwww',
    'cccccccccccc', '.cc..wc..cc.', '..c..wc..c..', '...wwwwcc...', '....wwcc....', '.....cc.....'],
  okand: [ // ett frågetecken om något namn saknas
    '............', '...wwwww....', '..ww...ww...', '.......ww...', '......ww....', '.....ww.....',
    '.....ww.....', '............', '.....ww.....', '.....ww.....', '............', '............'],
};

// varje ikon ritas en gång. Duken är 14 × 14 så att hela konturen får plats; kant = 1 gör att skarm.bild() ritar den
// med själva ikonen på (x, y), som om den vore 12 × 12.
const ritade = new Map();
export function ikon(namn) {
  let c = ritade.get(namn);
  if (c) return c;
  const P = ark().Pix(14, 14), rader = IKON[namn] || IKON.okand;
  for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const t = TON[rader[y][x]]; if (t != null) P.px(x + 1, y + 1, t); }
  P.kontur();
  c = P.canvas(); c.kant = 1;
  ritade.set(namn, c);
  return c;
}

// ---------- de stora bilderna i verktygslådan: 28 × 22 bildpunkter ----------
const STOR = {
  bygg(q) { // en hammare över tre plankor med spik
    q.lada(2, 15, 23, 5, R.tra); q.rect(4, 17, 9, 1, R.tra[3]); q.rect(17, 17, 5, 1, R.tra[3]); q.px(4, 16, R.metall[0]); q.px(22, 16, R.metall[0]);
    q.lada(5, 11, 17, 4, [R.tra[0], R.tra[0], R.tra[2]]); q.rect(8, 13, 8, 1, R.tra[2]);
    // hammaren snett över: u längs skaftet, v tvärs
    for (let y = -2; y < 17; y++) for (let x = 0; x < 28; x++) {
      const u = (x - 8 + y - 5) / 1.414, v = (x - 8 - (y - 5)) / 1.414;
      if (Math.abs(u) <= 2.6 && v >= -6 && v <= 6.4) q.px(x, y, v < -4.4 || v > 4.8 ? R.metall[u < 0 ? 1 : 2] : u < -1.2 ? R.metall[0] : u < 1 ? R.metall[1] : R.metall[3]);
      else if (u > 2.6 && u < 17 && Math.abs(v) <= 1.5) { const r = u > 9 ? R.rod : R.tra; q.px(x, y, v > 0.6 ? r[0] : v > -0.5 ? r[1] : r[2]); }
    }
  },
  karta(q) { // pirkartan: tre veck, hav, pir och ett rött kryss
    const v = [[2, 3], [10, 1], [18, 3]];
    v.forEach(([x, y], i) => { const w = 8, d = i === 1; q.rect(x, y, w, 17, d ? 0xe4d2b0 : 0xfff8ec); q.rect(x + 1, y + 1, w - 1 - (i === 2 ? 1 : 0), 15, i === 0 ? R.vatten[1] : i === 1 ? R.vatten[2] : 0xa8d65a); q.rect(x, y, w, 1, 0xfff8ec); });
    q.rect(4, 7, 3, 1, R.vatten[0]); q.rect(5, 15, 3, 1, R.vatten[0]); q.rect(12, 14, 3, 1, R.vatten[1]);
    q.rect(3, 10, 22, 3, R.tra[1]); q.rect(3, 10, 22, 1, R.tra[0]); q.rect(10, 10, 8, 3, R.tra[2]); q.rect(10, 10, 8, 1, R.tra[1]);
    q.rect(18, 4, 2, 5, 0xcdb06a); q.rect(18, 14, 7, 5, R.gron[1]);
    for (let i = 0; i < 5; i++) { q.px(20 + i, 5 + i, R.rod[2]); q.px(24 - i, 5 + i, R.rod[2]); q.px(21 + i, 5 + i, R.rod[1]); }
    q.rect(5, 5, 2, 5, R.rod[1]); q.rect(5, 4, 2, 1, 0xfff8ec); q.px(6, 7, 0xfff8ec); q.px(5, 7, 0xfff8ec);
  },
  uppdrag(q) { // Pips skrivplatta med bockar och en penna
    q.lada(4, 2, 16, 18, [R.tra[1], R.tra[2], R.tra[3]]); q.rect(6, 4, 12, 14, 0xfff8ec); q.rect(6, 17, 12, 1, 0xe4d2b0); q.rect(17, 5, 1, 13, 0xe4d2b0);
    q.rect(8, 1, 8, 3, R.metall[1]); q.rect(8, 1, 8, 1, R.metall[0]); q.rect(8, 3, 8, 1, R.metall[3]); q.rect(11, 0, 2, 1, R.metall[1]);
    [6, 10].forEach((y) => { q.px(7, y + 1, R.gron[2]); q.px(8, y + 2, R.gron[2]); q.px(9, y + 1, R.gron[2]); q.px(10, y, R.gron[1]); q.rect(12, y + 1, 4, 1, 0x9a8478); });
    q.rect(7, 14, 3, 2, 0xe4d2b0); q.rect(12, 15, 4, 1, 0x9a8478);
    for (let i = 0; i < 9; i++) { q.px(15 + i, 18 - i, R.gul[2]); q.px(15 + i, 17 - i, R.gul[1]); q.px(14 + i, 17 - i, R.gul[0]); }
    q.px(14, 18, 0xf4c098); q.px(13, 19, 0x3a2622); q.rect(22, 8, 2, 2, R.rod[1]); q.px(24, 8, R.rod[2]); q.px(23, 7, R.rod[0]);
  },
  forska(q) { // labbet: en bubblande kolv, ett provrör och en ritning
    q.rect(2, 12, 25, 8, R.bla[2]); q.rect(3, 13, 23, 6, R.bla[1]); q.rect(4, 15, 6, 1, R.bla[0]); q.rect(18, 14, 6, 1, R.bla[0]); q.rect(20, 16, 4, 1, R.bla[0]); q.rect(2, 19, 25, 1, R.bla[3]);
    q.rect(11, 2, 5, 6, 0xd8f0f4); q.rect(10, 1, 7, 2, 0xfff8ec);
    for (let i = 0; i < 8; i++) q.rect(11 - Math.min(5, i), 8 + i, 5 + 2 * Math.min(5, i), 1, i < 3 ? 0xd8f0f4 : R.gron[i < 6 ? 1 : 2]);
    q.rect(7, 12, 2, 3, R.gron[0]); q.px(12, 13, 0xfff8ec); q.px(15, 11, R.gron[0]); q.px(14, 6, R.gron[0]); q.px(12, 4, R.gron[1]); q.rect(12, 8, 1, 3, 0xfff8ec);
    q.rect(21, 3, 4, 13, 0xd8f0f4); q.rect(20, 2, 6, 2, 0xfff8ec); q.rect(21, 8, 4, 8, R.rosa[2]); q.rect(21, 8, 1, 7, R.rosa[1]); q.rect(21, 8, 4, 1, R.rosa[0]);
  },
  butik(q) { // en öppen skattkista med mynt och ädelstenar
    q.lada(3, 10, 22, 10, [R.tra[1], R.tra[2], R.tra[3]]); q.rect(3, 14, 22, 1, R.tra[3]); q.rect(4, 15, 20, 1, R.tra[1]);
    q.rect(6, 10, 2, 10, R.gul[1]); q.rect(20, 10, 2, 10, R.gul[2]); q.rect(12, 12, 4, 5, R.gul[1]); q.rect(12, 12, 4, 1, R.gul[0]); q.rect(13, 14, 2, 2, 0x5a3a2c);
    q.rect(4, 7, 20, 3, 0x5a3a2c); q.ellips(8, 7, 3, 3, R.gul[1]); q.ellips(8, 6, 2, 1, R.gul[0]); q.ellips(19, 7, 4, 3, R.gul[2]); q.ellips(19, 6, 3, 2, R.gul[1]);
    q.rect(11, 3, 6, 2, 0xa8e4f0); q.rect(10, 5, 8, 1, 0x3fa7a0); q.rect(11, 6, 6, 1, 0x3fa7a0); q.rect(12, 7, 4, 1, 0x2a706c); q.rect(13, 8, 2, 1, 0x2a706c); q.px(12, 3, 0xfff8ec); q.px(18, 5, R.gul[0]);
    q.rect(3, 10, 22, 1, R.tra[0]);
  },
  personal(q) { // soparen och mekanikern, från midjan och upp
    [[personal('mekaniker', 0, 0, 0), 12, 0], [personal('sopare', 0, 0, 0), 1, 0]].forEach(([c, x, y]) => {
      const d = c.getContext('2d').getImageData(0, 0, c.width, 20).data;
      for (let j = 0; j < 20; j++) for (let i = 0; i < c.width; i++) { const k = (j * c.width + i) * 4; if (d[k + 3] > 200) q.px(x + i, y + j, (d[k] << 16) | (d[k + 1] << 8) | d[k + 2]); }
    });
  },
};
export function stor(namn) {
  let c = ritade.get('stor' + namn);
  if (c) return c;
  const q = yta(30, 25, 1, 3);
  STOR[namn](q); if (namn !== 'personal') q.kontur();
  c = q.canvas(); ritade.set('stor' + namn, c);
  return c;
}
