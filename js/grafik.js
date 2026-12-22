// Roller Coaster Builder: Idle – ikonerna. Varje ikon är 12 × 12 bildpunkter, skriven som rader av tecken där varje
// tecken är en färg ur nöjesparkens palett (punkt = genomskinligt). Ikonen ritas med window.ARK (kit.js) och får
// sel-out-kontur efteråt, så att den följer Drömgården-stilen (en bildpunktsstorlek, ljus uppifrån vänster).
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
    '............', '...eeeEE....', '..eeEEEEEf..', '.eeEEEEEEEf.', 'ffffffffffff', '.EeEEEEEEff.',
    '..EeEEEEff..', '...EeEEff...', '....EEff....', '.....Ef.....', '............', '............'],
  biljett: [ // en biljett med perforering
    '............', '............', 'RRRRRRRRRRR.', 'RwwwwRwwwwR.', 'RwddwRwwwwR.', '.wwwwRwddw..',
    '.wwwwRwwww..', 'RwddwRwwwwR.', 'RwwwwRwwwwR.', 'RRRRRRRRRRR.', '............', '............'],
  // parkbetyget
  stjarna: [ // en rund guldstjärna med glimt
    '.....yo.....', '....yYYo....', '....yYYo....', 'yyyyYwYYoooo', '.yYYYYYYYYo.', '..yYYYYYYo..',
    '...YYYYYo...', '..yYYoYYYo..', '..YYo..oYYo.', '.yYo....oYo.', '.oo......oo.', '............'],
  las: [ // ett rött hänglås med nyckelhål
    '....SSSS....', '...Sk..kS...', '...S....S...', '..dRRRRRRd..', '..RrrRRRRd..', '..RrRkkRRd..',
    '..RRRkkRRd..', '..RRRRkRRd..', '..RRRRkRRd..', '..dRRRRRRd..', '...dddddd...', '............'],
  bock: [ // en bock i en grön bricka
    '...hhhhhh...', '..hGGGGGGh..', '.hGGGGGGwGh.', 'hGGGGGGwwGGh', 'hGwGGGwwGGGh', 'hGwwGwwGGGGh',
    'hGGwwwGGGGGh', 'hGGGwGGGGGGh', '.hGGGGGGGGh.', '..hGGGGGGh..', '...hhhhhh...', '............'],
  // knappar och rutor
  gava: [ // ett rött paket med gult band
    '...Y....Y...', '..YyY..YyY..', '...YYooYY...', 'RRRRRYYRRRRR', 'RrrrRYYRrrrd', '.RrrRYYRRRd.',
    '.RRRRYYRRRd.', '.RRRRYYRRRd.', '.RRRRYYRRRd.', '.RRRRYYRRRd.', '.ddddoodddd.', '............'],
  uppgr: [ // en grön pil uppåt med ett plus
    '.....gg.....', '....gGGh....', '...gGGGGh...', '..gGGGGGGh..', '.gGGGGGGGGh.', '.hhhGGGGhhh.',
    '...gGGGGh...', '...gGGGGh...', '...gGGGGh.Y.', '...gGGGGhYYY', '...hhhhhh.Y.', '............'],
  personal: [ // parkpersonal med randig keps och grön väst
    '...RwRwRw...', '..RwRwRwRd..', '..dddddddd..', '...pppppp...', '...pkppkp...', '...ppppPP...',
    '....pPPP....', '..GGwwwwGG..', '.GGGwnnwGGh.', '.pGGwwwwGGp.', '..GGGGGGGh..', '..uu....uu..'],
  dela: [ // en pil ut ur en låda
    '......NN....', '.....NBBN...', '....NBBBBN..', '......BB....', '......BB....', '..cc..BB.cc.',
    '..cw..BB.wC.', '..cw.....wC.', '..cwwwwwwwC.', '..cCCCCCCCC.', '............', '............'],
  topp: [ // en guldpokal på ett trästativ med rött band
    '.yyyyyyyyyo.', 'Yy.yYYYYo.oY', 'Y..yYYYYo..Y', '.Y.yYYYYo.Y.', '..YyYYYYoY..', '...oYYYYo...',
    '....oYYo....', '.....Yo.....', '....RRRd....', '...RRRRRd...', '..TTTTTTTT..', '..uuuuuuuu..'],
  fler: [ // en arkadspak med röd kula
    '....rRRd....', '...rRwRRd...', '...RRRRRd...', '....dddd....', '.....SS.....', '.....SS.....',
    '.....SS..Y..', '.kkkkkkkkYYk', 'kSSSSSSSSSSk', 'kSSSSSSSSSSk', '.kkkkkkkkkk.', '............'],
  vanner: [ // två kompisar med keps
    '.NNN........', 'NNNNN..RRR..', '.pppp.RRRRR.', '.pkpk..pppp.', '.pppp..kpkp.', '..pp...pppp.',
    '.nnnn...pp..', 'nnnnnn.GGGG.', 'nnnnnnGGGGGG', 'nnnnnnGGGGGG', '.nnnn.GGGGGG', '............'],
  klocka: [ // ett stoppur
    '....SkkS....', '.....kk.....', '...cccccc...', '..cwwwwwwC..', '.cwwwkwwwwC.', '.cwwwkwwwwC.',
    '.cwwwkkkwwC.', '.cwwwwwwwwC.', '.cwwwwwwwwC.', '..cwwwwwwC..', '...CCCCCC...', '............'],
  bygg: [ // en hammare snett över en planka
    '......SSSSS.', '.....SsssssS', '......SSSSS.', '.......ut...', '......ut....', '.....ut.....',
    '....ut......', '...ut.......', 'tttttttttt..', 'TTTTTTTTTT..', 'uuuuuuuuuu..', '............'],
  // personalen
  kvast: [ // soparens kvast
    '.........T..', '........T...', '.......T....', '......T.....', '.....T......', '....T.......',
    '...YYY......', '..YYYYo.....', '.YYYYoo.....', 'YYyYoo......', 'YoYoo.......', '.o.o........'],
  nyckel: [ // mekanikerns skiftnyckel
    '.........ss.', '........s..s', '........s.s.', '.......s.sS.', '......sSS...', '.....sSS....',
    '....sSS.....', '...sSS......', '..sSS.......', '.sSS........', 'sSS.........', '.S..........'],
  maskot: [ // björnmaskotens ansikte
    '.YY......YY.', 'YyoY....YyoY', 'YoYYYYYYYYoY', '.YYYYYYYYYY.', '.YYkYYYYkYY.', '.YYYYYYYYYY.',
    '.YYYwwwwYYY.', '.YYwwkkwwYY.', '.YYYwRRwYYY.', '..YYYYYYYY..', '...oooooo...', '............'],
  // verktygslådan längst ner
  karta: [ // pirkartan: en rulle med en pir och ett kryss
    '............', '.tttttttttt.', 'tTccccccccTt', 'tTcnnnccRcTt', 'tTcnttnRcRTt', 'tTcnttnnRcTt',
    'tTcnttnRcRTt', 'tTcnnnccccTt', 'tTccccccccTt', '.TTTTTTTTTT.', '............', '............'],
  uppdrag: [ // Pips anteckningsblock med bockar
    '....SSSS....', '.ttSwwwwStt.', '.tccccccccu.', '.tcgcSSSScu.', '.tcGgccccu..', '.tccccccccu.',
    '.tcgcSSSScu.', '.tcGgccccu..', '.tccccccccu.', '.tcRcSSScu..', '.uuuuuuuuuu.', '............'],
  // parken
  fyr: [ // ett fyrverkeri som slår ut
    '.....y......', '..y..Y..y...', '...Y.y.Y....', '.....I......', 'yYy.IIIi.yYy', '.....I......',
    '...Y...Y....', '..y..R..y...', '.....R......', '.....d......', '.....T......', '.....T......'],
  drake: [ // drakhuvudet
    '..y....y....', '..GG..GG....', '.GGGGGGGG...', 'GGgGGGGGGG..', 'GGwkGGGGGGGG', 'GGGGGGGGGGkG',
    'GGGGGGGGGGGG', '.GGGhhhhhhh.', '.GhRRRR.....', '..hh.R......', '............', '............'],
  glad: [ // en glad besökare
    '...oooooo...', '..oyyyyyyo..', '.oyyyyyyyyo.', 'oyykyyyykyyo', 'oyyyyyyyyyyo', 'oyRyyyyyyRyo',
    'oyyyyyyyyyyo', 'oyykyyyykyyo', '.oyykkkkyyo.', '..oyyyyyyo..', '...oooooo...', '............'],
  pip: [ // Pips huvud med blå keps
    '..NNNNNN....', '.NBBBBBNN...', 'NNNNNNNNNN..', '.oYYYYYYo...', 'oYkYYYYkYo..', 'oYYYYYYYYo..',
    'oYYwRRwYYo..', '.oYwwwwYo...', '..oooooo....', '............', '............', '............'],
  forska: [ // labbets glaskolv med turkos dryck och bubblor
    '....TTTT....', '....wccC..e.', '....wccC....', '...wcccCC.e.', '..wcccccCC..', '.wEeeEEEEEC.',
    '.EeEEEEeEEf.', 'wEEEEEEEEEff', 'wEEeEEEEEEff', 'wEEEEEEeEEff', '.CffffffffC.', '............'],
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

// varje ikon ritas en gång och sparas
const ritade = new Map();
export function ikon(namn) {
  let c = ritade.get(namn);
  if (c) return c;
  const P = ark().Pix(12, 12), rader = IKON[namn] || IKON.okand;
  for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const t = TON[rader[y][x]]; if (t != null) P.px(x, y, t); }
  P.kontur();
  c = P.canvas();
  ritade.set(namn, c);
  return c;
}
