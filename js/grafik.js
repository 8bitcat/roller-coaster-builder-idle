// Roller Coaster Builder – gemensam ritkod. Två delar:
//  1) Skiss: ett rutnät där varje bildpunkt får ett material. När skissen renderas tonas varje material efter
//     formen (ljust uppe/vänster, skugga nere/höger, skugga där en bakre del möter en främre) och får sel-out-kontur.
//     Bilarna (bilar.js) ritas så.
//  2) Ikonerna 12 × 12, ritade som teckenrutnät där varje bokstav är en färg ur en gemensam palett.
// Allt ritas i kod med window.ARK (kit.js), en bildpunkt överallt (Drömgården-stilen, pixelstil.md).
const ark = () => window.ARK;
const hex = (v) => (typeof v === 'number' ? v : parseInt(String(v).replace('#', ''), 16));
const sparat = new Map();
export function minns(nyckel, skapa) {
  if (!sparat.has(nyckel)) sparat.set(nyckel, skapa());
  return sparat.get(nyckel);
}

// ---------- 1) skissen ----------
export function Skiss(w, h) {
  const rut = new Int16Array(w * h);
  const material = [null];                 // index 0 = tomt
  const inne = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
  const sk = { w, h };
  // ramp = [ljus, bas, skugga, mörk]; flat = en ton (ögon, mönster); z = vilken del som ligger framför
  sk.M = (ramp, o = {}) => { const nr = material.length; material.push({ toner: ramp.map(hex), flat: !!o.flat, z: o.z ?? nr }); return nr; };
  sk.z = (nr) => material[nr].z;
  sk.get = (x, y) => (inne(x, y) ? rut[y * w + x] : 0);
  sk.px = (x, y, nr) => { const a = Math.floor(x), b = Math.floor(y); if (inne(a, b)) rut[b * w + a] = nr; };
  sk.rect = (x, y, bb, hh, nr) => { for (let dy = 0; dy < hh; dy++) for (let dx = 0; dx < bb; dx++) sk.px(x + dx, y + dy, nr); };
  sk.ell = (cx, cy, rx, ry, nr) => {
    const ya = Math.floor(cy - ry - 1), yb = Math.ceil(cy + ry), xa = Math.floor(cx - rx - 1), xb = Math.ceil(cx + rx);
    for (let y = ya; y <= yb; y++) {
      const ny = (y + 0.5 - cy) / ry;
      for (let x = xa; x <= xb; x++) { const nx = (x + 0.5 - cx) / rx; if (nx * nx + ny * ny <= 1) sk.px(x, y, nr); }
    }
  };
  sk.line = (x0, y0, x1, y1, nr, tjock = 1) => {
    const steg = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1, forskj = Math.floor((tjock - 1) / 2);
    for (let i = 0; i <= steg; i++) {
      const f = i / steg;
      sk.rect(Math.round(x0 + (x1 - x0) * f) - forskj, Math.round(y0 + (y1 - y0) * f) - forskj, tjock, tjock, nr);
    }
  };
  // fylld polygon med jämn-udda-regeln, rad för rad genom pixlarnas mittpunkter
  sk.poly = (hornen, nr) => {
    const ys = hornen.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const mitt = y + 0.5, korsar = [];
      hornen.forEach((a, i) => {
        const b = hornen[(i + 1) % hornen.length];
        const over = a[1] <= mitt && b[1] > mitt, under = b[1] <= mitt && a[1] > mitt;
        if (over || under) korsar.push(a[0] + ((mitt - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      });
      korsar.sort((p, q) => p - q);
      for (let k = 0; k + 1 < korsar.length; k += 2) {
        const fran = Math.round(korsar[k]), till = Math.round(korsar[k + 1]);
        for (let x = fran; x < till; x++) sk.px(x, y, nr);
      }
    }
  };
  // ett avsmalnande drag: punkter [x, y, radie]
  sk.taper = (punkter, nr) => {
    for (let i = 1; i < punkter.length; i++) {
      const [ax, ay, ar] = punkter[i - 1], [bx, by, br] = punkter[i];
      const delar = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
      for (let k = 0; k <= delar; k++) {
        const f = k / delar, r = Math.max(0.6, ar + (br - ar) * f);
        sk.ell(ax + (bx - ax) * f, ay + (by - ay) * f, r, r, nr);
      }
    }
  };
  // tonen för en bildpunkt: 0 ljus, 1 bas, 2 skugga, 3 mörk
  const ton = (x, y, nr, mat) => {
    const har = (dx, dy) => sk.get(x + dx, y + dy) !== 0;
    const ovan = har(0, -1), vanster = har(-1, 0), nedan = har(0, 1), hoger = har(1, 0);
    let t = !nedan || !hoger ? 2 : 1;
    if (!nedan && !hoger && mat.toner.length > 3) t = 3;
    if (!ovan || (!vanster && nedan)) t = 0;
    if (t !== 1) return t;
    // en del som ligger framför kastar skugga på den här
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const gr = sk.get(x + dx, y + dy);
      if (gr && gr !== nr && !material[gr].flat && material[gr].z > mat.z) return 2;
    }
    return 1;
  };
  sk.render = (medKontur = true) => {
    const ut = ark().Pix(w, h);
    for (let i = 0; i < rut.length; i++) {
      const nr = rut[i];
      if (!nr) continue;
      const x = i % w, y = (i / w) | 0, mat = material[nr];
      ut.px(x, y, mat.flat ? mat.toner[0] : mat.toner[Math.min(ton(x, y, nr, mat), mat.toner.length - 1)]);
    }
    if (medKontur) ut.kontur();
    return ut;
  };
  return sk;
}

// ---------- 2) ikonerna ----------
// En bokstav = en färg. Punkt = genomskinligt. Ljuset uppifrån vänster, konturen läggs på efteråt.
const FARG = {
  w: 0xfff8ec, c: 0xf0e4cc, C: 0xd8c8ac,
  y: 0xfff0a0, Y: 0xf6d050, o: 0xd8a030, O: 0xa87020,
  r: 0xff9a84, R: 0xe8604c, d: 0xc23e3a,
  b: 0xc4ecf8, B: 0x7ccbe6, n: 0x4fb3d9, N: 0x2f80b0, m: 0x1e4c78,
  g: 0x9ad67e, G: 0x62ac5e, h: 0x448a4c,
  t: 0xe8b878, T: 0xa46a3a, u: 0x7c4a2a,
  s: 0xd8d0c0, S: 0x8a8278, k: 0x443e3c,
  p: 0xf4c098, P: 0xd8986e,
};
const RUT = {
  mynt: [ // tvättpollett med spår
    '....oooo....', '..ooyyyyoo..', '.oyyYYYYYoo.', '.oyYYYYYYYo.', 'oyYYOOOOYYoO', 'oYYYkkkkYYoO',
    'oYYYOOOOYYoO', 'oYYYYYYYYYoO', '.oYYYYYYYoO.', '.ooYYYYYooO.', '..OOooooOO..', '....OOOO....'],
  stjarna: [
    '.....yy.....', '.....yy.....', '....yYYy....', 'yyyyYYYYyyyy', '.YYYYYYYYYo.', '..YYYwYYYo..',
    '...YYYYYo...', '..YYYoYYYo..', '..YYo..oYo..', '.YYo....oYo.', '.Yo......oo.', '............'],
  las: [
    '....SSSS....', '...S....S...', '...S....S...', '...S....S...', '..yyyyyyyy..', '..yYYYYYYo..',
    '..YYYkkYYo..', '..YYYkkYYo..', '..YYYYkYYo..', '..YYYYYYYo..', '..oooooooo..', '............'],
  bock: [
    '............', '..........gG', '.........gGh', '........gGh.', '.g.....gGh..', 'gGg...gGh...',
    '.gGg.gGh....', '..gGgGh.....', '...gGh......', '....h.......', '............', '............'],
  gava: [
    '............', '..Yy....yY..', '.Y..Y..Y..Y.', '..YYoYYoYY..', 'BBBBBYYBBBBB', 'BnnnnYYnnnnN',
    '.BnnnYYnnnN.', '.BnnnYYnnnN.', '.BnnnYYnnnN.', '.BnnnYYnnnN.', '.NNNNooNNNN.', '............'],
  uppgr: [ // dubbel uppåtpil
    '.....gg.....', '....gGGh....', '...gGGGGh...', '..gGGhhGGh..', '.gGGh..hGGh.', '..gh.gg.hh..',
    '....gGGh....', '...gGGGGh...', '..gGGhhGGh..', '.gGGh..hGGh.', '..hh....hh..', '............'],
  personal: [ // keps och blått förkläde
    '...RRRRR....', '..RRRRRRdd..', '..dddddd....', '...pppppp...', '...pkppkp...', '...pppppP...',
    '....pPPP....', '..nBBBBBBn..', '.nBwnnnnwBn.', '.pnnnnnnnnp.', '..nnnnnnnn..', '..kk....kk..'],
  plats: [ // ett garage med rulldörr
    '....rrrr....', '..rrRRRRRR..', '.rRRRRRRRRd.', 'dddddddddddd', '.wccccccccC.', '.wSSSSSSSSC.',
    '.wkkkkkkkkC.', '.wSSSSSSSSC.', '.wkkkkkkkkC.', '.wSSSSSSSSC.', '.CCCCCCCCCC.', '............'],
  bok: [ // bilboken
    '............', '.mNNNNNNNN..', '.mnBBBBBBn..', '.mnnnnnnnn..', '.mnnRRRnnn..', '.mnRRRRRnn..',
    '.mnkRRRknn..', '.mnnnnnnnn..', '.mnnnnnnnn..', '.mnwwwwwwn..', '.mwwwwwwwww.', '............'],
  skum: [
    '.....bb.....', '....b..b....', '....b..b..w.', '.....bb..w.w', '..wwww....w.', '.wcwwwww....',
    'wcwwwwwwww..', 'wccwwwwcwww.', '.wcccwccwwww', '..wCCCCCwwC.', '....CCC.CC..', '............'],
  borste: [ // rullborste
    '.....uu.....', '.....tu.....', '.....tu.....', '..RRRRRRRR..', '..rRRRRRRd..', '..BnBnBnBn..',
    '..nBnBnBnB..', '..BnBnBnBn..', '..nBnBnBnB..', '..BnBnBnBn..', '..NNNNNNNN..', '............'],
  skolj: [ // högtryckspistol
    '............', '............', '.SSSSSSs....', '.SkkkkkS.b..', '.SSSSSSSbBb.', '..SS....B.b.',
    '..SS..b..B..', '..uu...b..b.', '..uu....b...', '..uu..b..b..', '............', '............'],
  flakt: [ // fläkt med fyra blad
    '............', '.....BB.....', '....BBBn....', '.....Bn.....', '.BB..kk..BB.', 'BBBnkSSkBBBn',
    'BnnnkSSknnnN', '.NN..kk..NN.', '.....Bn.....', '....BnnN....', '.....NN.....', '............'],
  vax: [ // vaxburk som glänser
    '............', '..........w.', '.........www', '..yyyyyy..w.', '.yYYYYYYo...', '.oooooooo...',
    '.RrRRRRRd...', '.RwwwwwRd...', '.RRRRRRRd...', '.dddddddd...', '............', '............'],
  skylt: [
    '............', '.nnnnnnnnnn.', '.nBBBBBBBBN.', '.nBwwBwwBBN.', '.nBBBBBBBBN.', '.nBwwwwwBBN.',
    '.NNNNNNNNNN.', '.....uu.....', '.....uu.....', '.....uu.....', '....uuuu....', '............'],
  kaffe: [
    '....s..s....', '.....s..s...', '....s..s....', '..wwwwwww...', '..wuuuuuwww.', '..wcccccw.w.',
    '..wcccccwww.', '..wcccccw...', '...cccccC...', '.CCCCCCCCC..', '............', '............'],
  tunnel: [ // tvättbågen med borstar
    '............', '...rRRRRd...', '.rRRRRRRRRd.', '.RRdddddRRd.', '.RRBn..BnRd.', '.RRBn..BnRd.',
    '.RRBn..BnRd.', '.RRBn..BnRd.', '.RR......Rd.', '.dd......dd.', '............', '............'],
  gata: [ // en ny tvättgata under markis
    'RwRwRwRwRwRw', 'dddddddddddd', '.k........k.', '.k.kkkkkk.k.', '.k.kkwwkk.k.', '.k.kkkkkk.k.',
    '.k.kkwwkk.k.', '.k.kkkkkk.k.', '.k.kkwwkk.k.', '.S.SSSSSS.S.', '............', '............'],
  dela: [
    '.........BB.', '........BBBN', '.......nNNN.', '.....nn.....', '..BBn.......', '.BBBN.......',
    '.BBBN.......', '..NNn.......', '.....nn.....', '.......nBBB.', '........BBBN', '.........NN.'],
  topp: [ // pokal
    '..yyyyyyyy..', 'YYyYYYYYYoYY', 'Y.yYYYYYYo.Y', 'Y.yYYYYYYo.Y', '.YyYYYYYYoY.', '..yYYYYYYo..',
    '...oYYYYo...', '.....Yo.....', '.....Yo.....', '....YYoo....', '...uuuuuu...', '...TTTTTT...'],
  fler: [ // handkontroll
    '............', '............', '..sSSSSSSs..', '.sSSSSSSSSs.', 'sSkSSSSSRSSs', 'SkkkSSSRSRSS',
    'SSkSSSSSRSSS', 'SSSSSkkSSSSS', 'SSS......SSS', '.S........S.', '............', '............'],
  vanner: [
    '..uuu.......', '.uppp..TTT..', '.pkpk.TPPP..', '.pppp.PkPk..', '..pp..PPPP..', '.nnnn..PP...',
    'nnnnnnGGGG..', 'nnnnnGGGGGG.', 'nnnnnGGGGGG.', '.....GGGGGG.', '............', '............'],
  install: [ // kugghjul
    '.....SS.....', '..S.SSSS.S..', '..SSSSSSSS..', '.SSSsssSSSS.', 'SSSsk..ksSSS', '.SSs....sSS.',
    '.SSs....sSS.', 'SSSsk..ksSSS', '.SSSsssSSSS.', '..SSSSSSSS..', '..S.SSSS.S..', '.....SS.....'],
  bil: [
    '............', '............', '...RRRRR....', '..RbbbbRR...', '..RbBbBbRR..', 'rRRRRRRRRRRd',
    'RwRRRRRRRRRd', 'RRRRRRRRRRwd', 'dkkdddddkkdd', '.ksk....ksk.', '..k......k..', '............'],
  klocka: [
    '....cccc....', '..ccwwwwcc..', '.cwwwkwwwwC.', '.cwwwkwwwwC.', 'cwwwwkwwwwwC', 'cwwwwkkkwwwC',
    'cwwwwwwwwwwC', '.cwwwwwwwwC.', '.cwwwwwwwwC.', '..CCwwwwCC..', '....CCCC....', '............'],
  hjarta: [
    '............', '.rRR...RRd..', 'rwRRR.RRRRd.', 'rRRRRRRRRRd.', 'rRRRRRRRRRd.', '.RRRRRRRRd..',
    '..RRRRRRd...', '...RRRRd....', '....RRd.....', '.....d......', '............', '............'],
  blixt: [ // snabb: en gul blixt
    '......YYYY..', '.....YyyY...', '....YyyY....', '...YyyY.....', '..YyyyYYYY..', '..YYYYyyyY..',
    '......YyY...', '.....YyY....', '....YyY.....', '...YyY......', '...YY.......', '............'],
  regn: [ // ett regnmoln med droppar
    '............', '....ccc.....', '..ccwwwcc...', '.cwwwwwwwcc.', 'cwwwwwwwwwwC', 'cwwwwwwwwwwC',
    '.CCCCCCCCCC.', '............', '..n...n...n.', '.n...n...n..', '...n...n....', '..n...n.....'],
  okand: [
    '............', '...wwwww....', '..ww...ww...', '.......ww...', '......ww....', '.....ww.....',
    '.....ww.....', '............', '.....ww.....', '.....ww.....', '............', '............'],
};
Object.assign(RUT, {
  glans: [ // glittrande stjärnor
    '.....y......', '.....y......', '....yYy.....', '.yyYYwYYyy..', '....yYy.....', '.....y...y..',
    '.....y..yYy.', '........yYy.', '..y....yYwYy', '.yYy.....y..', '..y......y..', '............'],
  dammsugare: [
    '........SS..', '.......S..S.', '......S...S.', '.....S....S.', '....S.....S.', '.RRRS.....S.',
    'RrRRRd....S.', 'RRwRRd...SSS', 'RRRRRd..kkkk', '.dddd...kkkk', '.k..k.......', '............'],
  hall: [ // en hall med rullport
    '............', 'ccccccccccc.', 'wwwwwwwwwwC.', 'wnnnnnnnnnC.', 'wwwwwwwwwwC.', 'wSkkkkkkSwC.',
    'wSSSSSSSSwC.', 'wSkkkkkkSwC.', 'wSSSSSSSSwC.', 'wSkkkkkkSwC.', 'CCCCCCCCCCC.', '............'],
  bygg: [ // hammare
    '............', '.SSSSS......', 'SsssssSS....', 'SSSSSSS.....', '..SSS.......', '...tu.......',
    '....tu......', '.....tu.....', '......tu....', '.......tu...', '........tu..', '.........u..'],
  omrade: [ // en liten kiosk med markis
    '............', 'RwRwRwRwRwRw', 'dddddddddddd', '.wwwwwwwwwC.', '.wbbbbbwwwC.', '.wbBBBbwuuC.',
    '.wbbbbbwuuC.', '.wwwwwwwuuC.', '.wwwwwwwuuC.', '.CCCCCCCCCC.', '............', '............'],
});
RUT.rykte = RUT.stjarna;
RUT.butik = RUT.gava;

export function ikon(namn) {
  return minns('ikon:' + namn, () => {
    const bild = ark().Pix(12, 12);
    (RUT[namn] || RUT.okand).forEach((rad, y) => {
      for (let x = 0; x < 12; x++) { const f = FARG[rad[x]]; if (f != null) bild.px(x, y, f); }
    });
    bild.kontur();
    return bild.canvas();
  });
}

// ---------- nöjesparkens ikoner ----------
Object.assign(FARG, { v: 0xe0b8f0, V: 0xa874d0, x: 0x7a4ca8, i: 0xffd0e0, I: 0xf6a0c0, e: 0xa8e4f0, E: 0x3fa7a0, f: 0x2a706c });
Object.assign(RUT, {
  mynt: [ // ett guldmynt med ett C
    '....oooo....', '..ooyyyyoo..', '.oyyYYYYYoo.', '.oyYYoOOYYo.', 'oyYYoYYYOYoO', 'oYYYoYYYYYoO',
    'oYYYoYYYYYoO', 'oYYYoYYYOYoO', '.oYYYoOOYoO.', '.ooYYYYYooO.', '..OOooooOO..', '....OOOO....'],
  gem: [ // en ädelsten
    '............', '...eeeEE....', '..eeEEEEEf..', '.eeEEEEEEEf.', 'ffffffffffff', '.EeEEEEEEff.',
    '..EeEEEEff..', '...EeEEff...', '....EEff....', '.....Ef.....', '............', '............'],
  kvast: [ // soparens kvast
    '.........T..', '........T...', '.......T....', '......T.....', '.....T......', '....T.......',
    '...YYY......', '..YYYYo.....', '.YYYYoo.....', 'YYyYoo......', 'YoYoo.......', '.o.o........'],
  nyckel: [ // skiftnyckel
    '.........ss.', '........s..s', '........s.s.', '.......s.sS.', '......sSS...', '.....sSS....',
    '....sSS.....', '...sSS......', '..sSS.......', '.sSS........', 'sSS.........', '.S..........'],
  maskot: [ // björnmaskotens ansikte
    '.YY......YY.', 'YyoY....YyoY', 'YoYYYYYYYYoY', '.YYYYYYYYYY.', '.YYkYYYYkYY.', '.YYYYYYYYYY.',
    '.YYYwwwwYYY.', '.YYwwkkwwYY.', '.YYYwRRwYYY.', '..YYYYYYYY..', '...oooooo...', '............'],
  karta: [ // pirkartan: en rulle med en pir och ett kryss
    '............', '.tttttttttt.', 'tTccccccccTt', 'tTcnnnccRcTt', 'tTcnttnRcRTt', 'tTcnttnnRcTt',
    'tTcnttnRcRTt', 'tTcnnnccccTt', 'tTccccccccTt', '.TTTTTTTTTT.', '............', '............'],
  uppdrag: [ // ett anteckningsblock med bockar
    '....SSSS....', '.ttSwwwwStt.', '.tccccccccu.', '.tcgcSSSScu.', '.tcGgccccu..', '.tccccccccu.',
    '.tcgcSSSScu.', '.tcGgccccu..', '.tccccccccu.', '.tcRcSSScu..', '.uuuuuuuuuu.', '............'],
  fyr: [ // ett fyrverkeri som slår ut
    '.....y......', '..y..Y..y...', '...Y.y.Y....', '.....I......', 'yYy.IIIi.yYy', '.....I......',
    '...Y...Y....', '..y..R..y...', '.....R......', '.....d......', '.....T......', '.....T......'],
  wc: [
    '............', 'NNNNNNNNNNNN', 'NbbbbNNIIINN', 'NbnnbNNIiIIN', 'NbbbbNNIIIIN', 'NbnnbNIIIIIN',
    'NbnnbNNiNiNN', 'NbnnbNNiNiNN', 'NNNNNNNNNNNN', '............', '............', '............'],
  biljett: [
    '............', '............', 'RRRRRRRRRRR.', 'RwwwwRwwwwR.', 'RwddwRwwwwR.', '.wwwwRwddw..',
    '.wwwwRwwww..', 'RwddwRwwwwR.', 'RwwwwRwwwwR.', 'RRRRRRRRRRR.', '............', '............'],
  drake: [ // drakhuvud
    '..y....y....', '..GG..GG....', '.GGGGGGGG...', 'GGgGGGGGGG..', 'GGwkGGGGGGGG', 'GGGGGGGGGGkG',
    'GGGGGGGGGGGG', '.GGGhhhhhhh.', '.GhRRRR.....', '..hh.R......', '............', '............'],
  glad: [ // en glad besökare
    '...oooooo...', '..oyyyyyyo..', '.oyyyyyyyyo.', 'oyykyyyykyyo', 'oyyyyyyyyyyo', 'oyRyyyyyyRyo',
    'oyyyyyyyyyyo', 'oyykyyyykyyo', '.oyykkkkyyo.', '..oyyyyyyo..', '...oooooo...', '............'],
  karusell: [ // ett litet karuselltält
    '.....u......', '.....RR.....', '....RwRw....', '...RwRwRw...', '..RwRwRwRw..', '.dddddddddd.',
    '..o..o..o...', '..t..o..t...', '..o..t..o...', '.tttttttttt.', '.uuuuuuuuuu.', '............'],
  pip: [ // Pips huvud med keps
    '..NNNNNN....', '.NBBBBBNN...', 'NNNNNNNNNN..', '.oYYYYYYo...', 'oYkYYYYkYo..', 'oYYYYYYYYo..',
    'oYYwRRwYYo..', '.oYwwwwYo...', '..oooooo....', '............', '............', '............'],
});
