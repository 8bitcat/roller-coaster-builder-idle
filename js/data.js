// Roller Coaster Builder: Idle – siffrorna: zonerna på piren, attraktionerna, stjärnkraven, personalen, Pips uppdrag,
// dagens gåva och köpen. Allt som går att balansera ligger här (tools/sim.mjs räknar på det).
//
// Spelet: du ärver Brightpier, en rostig nöjespark längst ut på en pir. Parken ses uppifrån: huvudstigen går från
// entrén längst ner upp mot havet, och på båda sidor ligger tomter där attraktioner och stånd byggs. Besökarna kommer
// genom entrén, köar, åker, betalar biljett och blir glada. Stjärnor (parkbetyget) öppnar nya attraktioner, och tre
// stjärnor öppnar nästa zon på pirkartan.

// ---------- zonerna (pirkartan) ----------
// f = hur mycket allt kostar och betalar där, kost = mynt för att öppna zonen (och tre stjärnor i zonen före),
// mark = marken på tomterna, sarskild = zonens egen attraktion, musik = slingan
export const ZONER = [
  { id: 'piren', namn: ['Brightpier', 'Brightpier'], f: 1, kost: 0, mark: 'plank', sarskild: 'radiobil', musik: 'piren' },
  { id: 'skog', namn: ['Forest Dell', 'Skogsdalen'], f: 5, kost: 25000, mark: 'gras', sarskild: 'stock', musik: 'skog' },
  { id: 'spok', namn: ['Spooky Hill', 'Spökkullen'], f: 25, kost: 400000, mark: 'spok', sarskild: 'spokhus', musik: 'spok' },
  { id: 'rymd', namn: ['Space Harbour', 'Rymdhamnen'], f: 120, kost: 5000000, mark: 'rymd', sarskild: 'raket', musik: 'rymd' },
  { id: 'kristall', namn: ['Crystal Cove', 'Kristallviken'], f: 600, kost: 60000000, mark: 'sand', sarskild: 'kristall', musik: 'piren' },
];

// ---------- attraktionerna ----------
// typ: 'ak' åkattraktion (kap besökare per tur), 'stand' (en i taget), 'wc'.
// pris = biljett i zonen med f = 1, sek = sekunder per tur, kost = bygget, tid = byggtid i sekunder, glad = glädje per
// tur, stj = stjärnor i zonen som krävs, drag = hur många besökare den lockar till parken
export const ATT = {
  karusell: { typ: 'ak', namn: ['Carousel', 'Karusell'], pris: 3, kap: 6, sek: 8, kost: 0, tid: 0, glad: 18, stj: 0, drag: 1,
    text: ['Painted horses go round and round.', 'Målade hästar som snurrar runt.'] },
  glass: { typ: 'stand', namn: ['Ice Cream Stand', 'Glasstånd'], pris: 2, kap: 1, sek: 1.6, kost: 30, tid: 3, glad: 10, stj: 0, drag: 0.6, mat: true,
    text: ['Hungry visitors love a cone. Some drop it.', 'Hungriga besökare älskar en strut. Några tappar den.'] },
  tekopp: { typ: 'ak', namn: ['Teacups', 'Tekoppar'], pris: 4, kap: 8, sek: 9, kost: 70, tid: 12, glad: 20, stj: 0, drag: 1,
    text: ['Spinning cups. Riders come off a little green.', 'Snurrande koppar. Åkarna blir lite gröna.'] },
  popcorn: { typ: 'stand', namn: ['Popcorn Cart', 'Popcornvagn'], pris: 3, kap: 1, sek: 1.8, kost: 260, tid: 25, glad: 10, stj: 1, drag: 0.6, mat: true,
    text: ['Warm, salty popcorn for hungry visitors.', 'Varma, salta popcorn till hungriga besökare.'] },
  wc: { typ: 'wc', namn: ['Toilets', 'Toaletter'], pris: 1, kap: 1, sek: 1.4, kost: 400, tid: 30, glad: 14, stj: 1, drag: 0.3,
    text: ['Without toilets, visitors go home grumpy.', 'Utan toaletter går besökarna hem sura.'] },
  hjul: { typ: 'ak', namn: ['Ferris Wheel', 'Pariserhjul'], pris: 6, kap: 8, sek: 14, kost: 1100, tid: 60, glad: 26, stj: 1, drag: 1.4,
    text: ['A slow ride with a view over the sea.', 'En lugn tur med utsikt över havet.'] },
  tombola: { typ: 'stand', namn: ['Tombola', 'Tombola'], pris: 6, kap: 1, sek: 2.6, kost: 2400, tid: 90, glad: 16, stj: 2, drag: 0.8,
    text: ['Spin the wheel and win a teddy bear.', 'Snurra hjulet och vinn en nalle.'] },
  sockervadd: { typ: 'stand', namn: ['Candy Floss', 'Sockervadd'], pris: 5, kap: 1, sek: 2, kost: 4800, tid: 150, glad: 12, stj: 2, drag: 0.7, mat: true,
    text: ['Pink clouds of sugar on a stick.', 'Rosa sockermoln på en pinne.'] },
  bergbana: { typ: 'ak', namn: ['Roller Coaster', 'Bergbana'], pris: 14, kap: 9, sek: 16, kost: 9000, tid: 240, glad: 40, stj: 3, drag: 2.2,
    text: ['Hills, drops and a lot of screaming.', 'Backar, fall och väldigt mycket skrik.'] },
  // zonernas egna
  radiobil: { typ: 'ak', namn: ['Bumper Cars', 'Radiobilar'], pris: 8, kap: 6, sek: 12, kost: 16000, tid: 300, glad: 30, stj: 4, drag: 1.6, zon: 'piren',
    text: ['Bump, spin and laugh. The pier\'s favourite.', 'Krocka, snurra och skratta. Pirens favorit.'] },
  stock: { typ: 'ak', namn: ['Log Flume', 'Stockrännan'], pris: 12, kap: 6, sek: 14, kost: 16000, tid: 300, glad: 34, stj: 4, drag: 1.8, zon: 'skog',
    text: ['A log boat and one big splash.', 'En stockbåt och ett stort plask.'] },
  spokhus: { typ: 'ak', namn: ['Ghost House', 'Spökhus'], pris: 12, kap: 6, sek: 14, kost: 16000, tid: 300, glad: 34, stj: 4, drag: 1.8, zon: 'spok',
    text: ['Creaking doors and a friendly ghost.', 'Knarrande dörrar och ett snällt spöke.'] },
  raket: { typ: 'ak', namn: ['Rocket Ride', 'Rymdraket'], pris: 12, kap: 8, sek: 14, kost: 16000, tid: 300, glad: 34, stj: 4, drag: 1.8, zon: 'rymd',
    text: ['Little rockets that fly round a tower.', 'Små raketer som flyger runt ett torn.'] },
  kristall: { typ: 'ak', namn: ['Crystal Swings', 'Kristallgungorna'], pris: 12, kap: 8, sek: 14, kost: 16000, tid: 300, glad: 34, stj: 4, drag: 1.8, zon: 'kristall',
    text: ['Swings that fly out in a shining circle.', 'Gungor som flyger ut i en glittrande ring.'] },
  // köpet Drakbergbanan: en egen plats överst på piren i varje zon
  drake: { typ: 'ak', namn: ['Dragon Coaster', 'Drakbergbanan'], pris: 20, kap: 10, sek: 16, kost: 0, tid: 0, glad: 50, stj: 0, drag: 3, kop: true,
    text: ['Your own dragon coaster with its own roar. +25% happiness in the zone.', 'En egen drakbergbana med eget vrål. +25 % glädje i zonen.'] },
  // veckans tema (en tillfällig attraktion på temaplatsen vid entrén, samlas för alltid)
  pumpa: { typ: 'stand', namn: ['Pumpkin Stand', 'Pumpastånd'], pris: 6, kap: 1, sek: 2, kost: 600, tid: 20, glad: 20, stj: 0, drag: 1, tema: true, mat: true,
    text: ['Halloween Night: pumpkin pie and lanterns.', 'Halloweenkväll: pumpapaj och lyktor.'] },
  lemonad: { typ: 'stand', namn: ['Lemonade Stand', 'Lemonadstånd'], pris: 6, kap: 1, sek: 2, kost: 600, tid: 20, glad: 20, stj: 0, drag: 1, tema: true, mat: true,
    text: ['Summer Festival: cold lemonade with ice.', 'Sommarfestival: kall lemonad med is.'] },
  kakao: { typ: 'stand', namn: ['Cocoa Hut', 'Kakaostuga'], pris: 6, kap: 1, sek: 2, kost: 600, tid: 20, glad: 20, stj: 0, drag: 1, tema: true, mat: true,
    text: ['Winter Lights: hot cocoa and marshmallows.', 'Vinterljus: varm kakao med marshmallows.'] },
  ballong: { typ: 'stand', namn: ['Balloon Stand', 'Ballongstånd'], pris: 6, kap: 1, sek: 2, kost: 600, tid: 20, glad: 20, stj: 0, drag: 1, tema: true,
    text: ['Spring Fair: a balloon for every child.', 'Vårmarknad: en ballong till varje barn.'] },
};
// det som går att bygga på tomterna i en zon, i den ordning det visas
export const BYGGLISTA = ['glass', 'tekopp', 'popcorn', 'wc', 'hjul', 'tombola', 'sockervadd', 'bergbana'];
export const listaFor = (zon) => [...BYGGLISTA, ZONER[zon].sarskild];
export const TEMA = [
  { id: 'halloween', att: 'pumpa', namn: ['Halloween Night', 'Halloweenkväll'] },
  { id: 'sommar', att: 'lemonad', namn: ['Summer Festival', 'Sommarfestival'] },
  { id: 'vinter', att: 'kakao', namn: ['Winter Lights', 'Vinterljus'] },
  { id: 'var', att: 'ballong', namn: ['Spring Fair', 'Vårmarknad'] },
];
export const TOMTER = 10;              // tomterna i en zon (två per rad, fem rader)
export const NIVA_MAX = 10;
export const NIVA_PRIS = 0.28;         // +28 % biljettpris per nivå
export const NIVA_FART = 0.07;         // +7 % fart per nivå
export const NIVA_KAP = [3, 6, 9];     // på de här nivåerna får en åkattraktion en plats till
export const NIVA_KOSTF = 1.6;         // varje nivå kostar 60 % mer än den förra
export const KO_MAX = 9;
export const GLAD_GRANS = 70;          // så glad är en «glad besökare»

// ---------- parkbetyget: fem stjärnor per zon, och vad var och en kräver ----------
// krav: { typ: 'har', att } byggd · { typ: 'bygg', n } antal attraktioner · { typ: 'besok', n } turer i zonen ·
// { typ: 'glada', n } glada besökare samtidigt · { typ: 'niva', n } en attraktion på nivå n · { typ: 'nivor', n } summan
export function stjarnKrav(zon, gammal = false) {
  const z = zon;
  if (!gammal) return BALANS.krav(z);
  return [
    [{ typ: 'har', att: 'glass' }, { typ: 'besok', n: 10 + z * 20 }],
    [{ typ: 'bygg', n: 4 }, { typ: 'har', att: 'wc' }, { typ: 'glada', n: 6 + z * 2 }],
    [{ typ: 'glada', n: 12 + z * 3 }, { typ: 'niva', n: 3 }, { typ: 'bygg', n: 5 }],
    [{ typ: 'bygg', n: 7 }, { typ: 'glada', n: 20 + z * 4 }, { typ: 'nivor', n: 25 }],
    [{ typ: 'bygg', n: 9 }, { typ: 'glada', n: 30 + z * 5 }, { typ: 'nivor', n: 50 }],
  ];
}
export const STJ_BELONING = [{ gem: 10, min: 1 }, { gem: 15, min: 2 }, { gem: 20, min: 3 }, { gem: 25, min: 5 }, { gem: 40, min: 8 }];
export const ZON_STJ = 3;               // stjärnor som öppnar nästa zon

// ---------- besökarna ----------
export const BESOK_MAX = 70;            // så många får vara i parken samtidigt
export const BESOK_BAS = 0.3;           // nya besökare per sekund med bara karusellen
export const BESOK_PER_DRAG = 0.07;     // + per attraktion (gånger dess drag)
export const FART = 24;                 // gånghastighet, bildpunkter per sekund
export const TALAMOD = 40;              // sekunder i kö innan glädjen sjunker fort
export const SKRAP_GLAD = 0.35;         // glädje per sekund som skräpet på stigen tar (per bit, högst 10 bitar)

// ---------- personalen ----------
export const PERSONAL = {
  sopare: { namn: ['Sweeper', 'Sopare'], text: ['Picks up litter so visitors stay happy.', 'Plockar skräp så att besökarna håller sig glada.'], kost: [150, 900, 4500, 20000, 90000], ikon: 'kvast' },
  mekaniker: { namn: ['Mechanic', 'Mekaniker'], text: ['Fixes broken rides by themselves.', 'Lagar trasiga åkattraktioner på egen hand.'], kost: [350, 3000, 25000], ikon: 'nyckel' },
  maskot: { namn: ['Mascot', 'Maskot'], text: ['Waves at the queues: +10% happiness per mascot.', 'Vinkar åt köerna: +10 % glädje per maskot.'], kost: [1500, 12000, 80000], ikon: 'maskot' },
};
export const PERSONAL_ORDNING = ['sopare', 'mekaniker', 'maskot'];
export const NAMN = ['Bo', 'Ada', 'Tim', 'Ines', 'Omar', 'Lova', 'Pelle', 'Saga', 'Ali', 'Greta', 'Nils', 'Tove', 'Juno', 'Vera', 'Otto', 'Elis'];
export const TRASIG_CHANS = 0.03;       // per tur
export const LAGA_SEK = 2.5;            // när spelaren trycker
export const MEK_SEK = 9;               // när en mekaniker lagar (delat med antalet)

// ---------- kassan, fyrverkeriet och tiden borta ----------
export const BORTA_MAX_H = 8;
export const BORTA_F = 0.5;             // gäller bara den som köpte Guldkassan före 1.0.2, se BALANS
export const KEDJA_F = 0.25;            // de andra zonerna tjänar så här stor del av sin takt
export const FYR_TIMMAR = 1;            // fyrverkeriet ger dubbel inkomst i en timme
export const FYR_PAUS_H = 6;            // och kan tändas var sjätte timme
export const FYR_GEM = 25;              // eller direkt igen för så här många ädelstenar

export const TEMA_GEM = 30;             // ett annat temas stånd på en tom temaplats, till samlingen

// ---------- Pips dagliga uppdrag ----------
// tre om dagen, ur dagens datum. n växer med zonen.
export const UPPDRAG = [
  { typ: 'turer', text: ['Give {0} rides and treats', 'Ge {0} turer och godsaker'], n: (z) => 40 + z * 20 },
  { typ: 'uppgr', text: ['Build or upgrade {0} times', 'Bygg eller uppgradera {0} gånger'], n: () => 4 },
  { typ: 'skrap', text: ['Pick up {0} pieces of litter', 'Plocka upp {0} skräp'], n: () => 6 },
  { typ: 'laga', text: ['Fix {0} broken rides', 'Laga {0} trasiga åk'], n: () => 2 },
  { typ: 'glada', text: ['{0} happy visitors at the same time', '{0} glada besökare samtidigt'], n: (z) => 10 + z * 4 },
  { typ: 'mynt', text: ['Earn {0} coins', 'Tjäna {0} mynt'], n: (z) => 800 * ZONER[z].f },
  { typ: 'hjalp', text: ['Tap {0} visitors to cheer them up', 'Tryck på {0} besökare och pigga upp dem'], n: () => 10 },
];
export const UPPDRAG_GEM = 5, UPPDRAG_ALLA_GEM = 10;

// ---------- dagens gåva (sju dagar, sedan börjar det om) ----------
export const GAVOR = [
  { mynt: 150 }, { mynt: 250 }, { mynt: 400, gem: 5 }, { mynt: 600 }, { mynt: 800, gem: 10, stor: true }, { mynt: 1200 }, { mynt: 2500, gem: 20, stor: true },
];

// ---------- köpen i App Store (usd = reservpris när App Store inte svarar) ----------
export const KOP = {
  startpaket: { namn: ['Grand Opening Pack', 'Invigningspaketet'], text: ['150 gems, a golden Ferris wheel and double income for 24 hours.', '150 ädelstenar, ett guldpariserhjul och dubbel inkomst i 24 timmar.'], usd: '$1.99', gem: 150 },
  ficka: { namn: ['Gem Pouch', 'Ädelstensficka'], text: ['80 gems to finish builds right away.', '80 ädelstenar som gör byggen klara direkt.'], usd: '$0.99', forbruk: true, gem: 80 },
  drake: { namn: ['Dragon Coaster', 'Drakbergbanan'], text: ['Your own dragon coaster in every zone, with its own roar. +25% happiness.', 'En egen drakbergbana i varje zon, med eget vrål. +25 % glädje.'], usd: '$3.99', },
  guldkassa: { namn: ['Golden Till', 'Guldkassan'], text: ['Double ticket income forever, also while you are away.', 'Dubbel biljettinkomst för alltid, även när du är borta.'], usd: '$5.99' },
  valv: { namn: ['Gem Vault', 'Ädelstensvalvet'], text: ['1,200 gems.', '1 200 ädelstenar.'], usd: '$9.99', forbruk: true, gem: 1200 },
  mogul: { namn: ['Park Mogul', 'Parkmogulen'], text: ['Everything: Golden Till, Dragon Coaster, 1,500 gems, all five zones open (star goals stay) and golden decorations and uniforms.', 'Allt: Guldkassan, Drakbergbanan, 1 500 ädelstenar, alla fem zoner öppna (stjärnkraven är kvar) och guldpynt och uniformer.'], usd: '$24.99', gem: 1500, basta: true },
};
export const KOPORDNING = ['startpaket', 'guldkassa', 'drake', 'mogul', 'valv', 'ficka'];

// ---------- balansen från 1.0.2 (balansagenten 2026-12-22) ----------
// Gäller zoner som öppnas efter uppdateringen. Zoner som redan var öppna behåller siffrorna ovan (S.bal.gamla i lager.js),
// så att inget som någon har börjat på blir dyrare eller låses.
export const BALANS = {
  bortaF: 0.032, kedjaF: 0.02,                       // kassan när spelaren är borta: ungefär lika mycket som spelandet ger
  zonKost: [0, 50000, 450000, 3300000, 22000000],    // öppna nästa zon
  zonF: [1, 2, 3, 4.3, 8],                           // bygge, uppgradering och personal gånger zonen
  stjF: [1, 1, 1, 1.5, 2],                           // och gånger stjärnorna attraktionen kräver
  tid: { sockervadd: 600, bergbana: 900, radiobil: 2700, stock: 2700, spokhus: 2700, raket: 2700, kristall: 2700 },
  tidF: [1, 3, 5, 8, 12], tidMax: 21600,             // byggtiden gånger zonen, högst 6 timmar
  // ädelstenarna för den som börjar efter uppdateringen: stjärna 1–5 i zon 2–5, och från andra speldagen uppdragen och gåvan.
  // Piren, guiden och första dagen är som förut, och den som spelade 1.0.1 behåller allt (S.bal.ny i lager.js)
  gem: { stj: [5, 5, 10, 10, 20], uppdrag: 3, alla: 5, gava: 0.5 },
  // nivåerna tillsammans som stjärna 1–5 kräver, per zon. De tre första stjärnorna på piren är som förut
  nivor: [[0, 0, 0, 35, 60], [8, 26, 42, 58, 72], [10, 28, 44, 60, 74], [12, 30, 46, 60, 74], [12, 30, 46, 60, 74]],
  krav: (z) => {
    const n = BALANS.nivor[z], niv = (k) => (n[k] ? [{ typ: 'nivor', n: n[k] }] : []);
    return [
      [{ typ: 'har', att: 'glass' }, { typ: 'besok', n: 10 + z * 20 }, ...niv(0)],
      [{ typ: 'bygg', n: 4 }, { typ: 'har', att: 'wc' }, { typ: 'glada', n: 6 + z * 2 }, ...niv(1)],
      [{ typ: 'glada', n: 12 + z * 3 }, { typ: 'niva', n: 3 }, { typ: 'bygg', n: 5 }, ...niv(2)],
      [{ typ: 'bygg', n: 7 }, { typ: 'glada', n: 20 + z * 4 }, ...niv(3)],
      [{ typ: 'bygg', n: 9 }, { typ: 'glada', n: 30 + z * 5 }, ...niv(4)],
    ];
  },
};
