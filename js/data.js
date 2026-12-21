// Roller Coaster Builder: Idle – siffrorna för den fria parken: allt som går att bygga, personalen, marken som går att
// köpa, stjärnkraven, Pips uppdrag, dagens gåva och köpen. Allt som går att balansera ligger här.
//
// Spelet: du ärver Brightpier, en tom äng med en gammal entré och en karusell. Du lägger själv ut vägar, attraktioner,
// stånd, spel, bänkar, papperskorgar, lyktor och träd, som i RollerCoaster Tycoon. Besökarna kommer genom entrén, blir
// hungriga, törstiga och kissnödiga, skräpar ner, åker och betalar. Attraktionerna går sönder. Städare, mekaniker och
// maskotar i dräkt (som delar ut ballonger) håller parken igång. Dygnet går runt, och på natten lyser lamporna.

// ---------- kartan ----------
export const KARTA = { W: 32, H: 40 };                 // rutor
export const ENTRE = { x: 13, y: 38, w: 5, h: 2, port: 15 }; // entrén nederst; besökarna går in genom rutan x = port
// marken: start + fem områden att köpa (Parkmogulen öppnar alla). kraver = område som måste vara köpt först
export const OMRADEN = [
  { id: 'start', namn: ['Brightpier Meadow', 'Brightpierängen'], r: [8, 22, 16, 18], kost: 0 },
  { id: 'vast', namn: ['West Grove', 'Västra lunden'], r: [0, 22, 8, 18], kost: 2500, kraver: 'start' },
  { id: 'ost', namn: ['East Field', 'Östra fältet'], r: [24, 22, 8, 18], kost: 6000, kraver: 'start' },
  { id: 'norr', namn: ['North Hill', 'Norra backen'], r: [8, 8, 16, 14], kost: 20000, kraver: 'start' },
  { id: 'horn', namn: ['Corner Woods', 'Hörnskogarna'], r: [[0, 8, 8, 14], [24, 8, 8, 14]], kost: 60000, kraver: 'norr' },
  { id: 'topp', namn: ['Lakeside Top', 'Sjötoppen'], r: [0, 0, 32, 8], kost: 180000, kraver: 'norr' },
];

// ---------- allt som går att bygga ----------
// kat: 'ak' åkattraktion · 'stand' mat och dryck · 'spel' spel och priser · 'tjanst' toalett · 'dekor' · 'vag'
// fot = fotyta i rutor, kost = mynt, tid = byggtid i sekunder, stj = stjärnor som krävs
// åk: pris = biljett, kap = platser, sek = turens längd, glad = glädje, intens = 0–1 (snurrigt), drag = lockar besökare
// stånd: pris, sek = tid per kund, ger: 'mat' | 'dricka' | 'ballong' | 'pris' (nalle ibland) | 'wc', item = saken i handen
export const KATALOG = {
  // parkens enda entré (mark.js), står fast
  entre: { kat: 'fast', gfx: 'entre', fot: [5, 2], kost: 0, tid: 0, stj: 0, lampa: 5, namn: ['Entrance', 'Entré'], text: ['Visitors arrive here. Paths must connect to it.', 'Här kommer besökarna in. Vägarna måste hänga ihop med den.'] },
  // åkattraktionerna (akA, akB)
  karusell: { kat: 'ak', gfx: 'karusell', fot: [3, 3], kost: 300, tid: 4, stj: 0, pris: 3, kap: 8, sek: 9, glad: 18, intens: 0.05, drag: 1.0,
    namn: ['Carousel', 'Karusell'], text: ['Painted horses that go round and round.', 'Målade hästar som snurrar runt.'] },
  tekoppar: { kat: 'ak', gfx: 'tekoppar', fot: [3, 3], kost: 300, tid: 6, stj: 0, pris: 4, kap: 8, sek: 9, glad: 20, intens: 0.55, drag: 1.0,
    namn: ['Teacups', 'Tekoppar'], text: ['Spinning cups. Riders come off a little green.', 'Snurrande koppar. Åkarna blir lite gröna.'] },
  hjul: { kat: 'ak', gfx: 'hjul', fot: [3, 2], kost: 1400, tid: 20, stj: 1, pris: 6, kap: 8, sek: 15, glad: 26, intens: 0.05, drag: 1.5,
    namn: ['Ferris Wheel', 'Pariserhjul'], text: ['A slow ride with a view over the whole park.', 'En lugn tur med utsikt över hela parken.'] },
  kedjeflyg: { kat: 'ak', gfx: 'kedjeflyg', fot: [3, 3], kost: 2600, tid: 30, stj: 1, pris: 7, kap: 8, sek: 12, glad: 28, intens: 0.4, drag: 1.4,
    namn: ['Chair Swings', 'Kedjekarusell'], text: ['The seats fly out wide when it spins fast.', 'Sätena flyger ut när den snurrar fort.'] },
  radiobil: { kat: 'ak', gfx: 'radiobil', fot: [4, 3], kost: 4200, tid: 45, stj: 2, pris: 8, kap: 6, sek: 12, glad: 30, intens: 0.2, drag: 1.6,
    namn: ['Bumper Cars', 'Radiobilar'], text: ['Bump, spin and laugh.', 'Krocka, snurra och skratta.'] },
  piratskepp: { kat: 'ak', gfx: 'piratskepp', fot: [4, 2], kost: 6500, tid: 60, stj: 2, pris: 9, kap: 8, sek: 13, glad: 32, intens: 0.6, drag: 1.7,
    namn: ['Pirate Ship', 'Piratskepp'], text: ['A big swinging ship. Hold on to your hat!', 'Ett stort gungande skepp. Håll i hatten!'] },
  spokhus: { kat: 'ak', gfx: 'spokhus', fot: [3, 3], kost: 9000, tid: 90, stj: 3, pris: 10, kap: 6, sek: 14, glad: 34, intens: 0.15, drag: 1.8,
    namn: ['Ghost House', 'Spökhus'], text: ['Creaking doors and a friendly ghost. Lovely at night.', 'Knarrande dörrar och ett snällt spöke. Mysigast på natten.'] },
  falltorn: { kat: 'ak', gfx: 'falltorn', fot: [2, 2], kost: 14000, tid: 120, stj: 3, pris: 12, kap: 8, sek: 12, glad: 38, intens: 0.8, drag: 2.0,
    namn: ['Drop Tower', 'Fritt fall'], text: ['Up, up, up … and down!', 'Upp, upp, upp … och ner!'] },
  stockranna: { kat: 'ak', gfx: 'stockranna', fot: [5, 4], kost: 22000, tid: 180, stj: 4, pris: 13, kap: 6, sek: 16, glad: 40, intens: 0.35, drag: 2.2,
    namn: ['Log Flume', 'Stockränna'], text: ['A log boat and one big splash.', 'En stockbåt och ett stort plask.'] },
  bergbana: { kat: 'ak', gfx: 'bergbana', fot: [6, 4], kost: 35000, tid: 240, stj: 4, pris: 15, kap: 9, sek: 18, glad: 46, intens: 0.75, drag: 2.6,
    namn: ['Roller Coaster', 'Berg- och dalbana'], text: ['Hills, drops and a lot of screaming.', 'Backar, fall och väldigt mycket skrik.'] },
  drakbergbana: { kat: 'ak', gfx: 'drakbergbana', fot: [6, 4], kost: 0, tid: 0, stj: 0, pris: 20, kap: 10, sek: 18, glad: 55, intens: 0.7, drag: 3.2, kop: 'drake', max: 1,
    namn: ['Dragon Coaster', 'Drakbergbanan'], text: ['Your own dragon coaster with its own roar. +25% happiness.', 'En egen drakbergbana med eget vrål. +25 % glädje.'] },

  // mat och dryck (stand)
  glass: { kat: 'stand', gfx: 'glass', fot: [2, 1], kost: 120, tid: 2, stj: 0, pris: 2, sek: 1.4, ger: 'mat', item: 'glass', glad: 8, drag: 0.4,
    namn: ['Ice Cream Stand', 'Glasstånd'], text: ['Hungry visitors love a cone. Some drop it.', 'Hungriga besökare älskar en strut. Några tappar den.'] },
  dricka: { kat: 'stand', gfx: 'dricka', fot: [2, 1], kost: 160, tid: 3, stj: 0, pris: 2, sek: 1.2, ger: 'dricka', item: 'dricka', glad: 6, drag: 0.3,
    namn: ['Lemonade Stand', 'Lemonadstånd'], text: ['Cold lemonade for thirsty visitors.', 'Kall lemonad till törstiga besökare.'] },
  // tjänster
  toalett: { kat: 'tjanst', gfx: 'toalett', fot: [2, 1], kost: 350, tid: 5, stj: 0, pris: 1, sek: 1.6, ger: 'wc', glad: 10, drag: 0.1,
    namn: ['Toilets', 'Toaletter'], text: ['Without toilets, visitors go home grumpy.', 'Utan toaletter går besökarna hem sura.'] },
  popcorn: { kat: 'stand', gfx: 'popcorn', fot: [2, 1], kost: 260, tid: 5, stj: 0, pris: 3, sek: 1.6, ger: 'mat', item: 'popcorn', glad: 9, drag: 0.4,
    namn: ['Popcorn Cart', 'Popcornvagn'], text: ['Warm, salty popcorn.', 'Varma, salta popcorn.'] },
  korv: { kat: 'stand', gfx: 'korv', fot: [2, 1], kost: 600, tid: 10, stj: 1, pris: 4, sek: 1.8, ger: 'mat', item: 'korv', glad: 10, drag: 0.4,
    namn: ['Hot Dog Stand', 'Korvkiosk'], text: ['A hot dog with mustard fills you up.', 'En korv med senap mättar ordentligt.'] },
  sockervadd: { kat: 'stand', gfx: 'sockervadd', fot: [2, 1], kost: 1200, tid: 15, stj: 2, pris: 5, sek: 2, ger: 'mat', item: 'sockervadd', glad: 14, drag: 0.5,
    namn: ['Candy Floss', 'Sockervadd'], text: ['Pink clouds of sugar on a stick.', 'Rosa sockermoln på en pinne.'] },
  ballongstand: { kat: 'stand', gfx: 'ballongstand', fot: [2, 1], kost: 900, tid: 10, stj: 1, pris: 4, sek: 1.4, ger: 'ballong', item: 'ballong', glad: 16, drag: 0.5,
    namn: ['Balloon Stand', 'Ballongstånd'], text: ['A balloon for every child. Some fly away.', 'En ballong till varje barn. Några flyger iväg.'] },

  // spel och priser (stand.js)
  lyckohjul: { kat: 'spel', gfx: 'lyckohjul', fot: [2, 1], kost: 700, tid: 8, stj: 0, pris: 4, sek: 3, ger: 'pris', glad: 20, drag: 0.7,
    namn: ['Wheel of Fortune', 'Lyckohjul'], text: ['Spin the wheel and win a teddy bear.', 'Snurra hjulet och vinn en nalle.'] },
  ankdamm: { kat: 'spel', gfx: 'ankdamm', fot: [2, 1], kost: 1000, tid: 10, stj: 1, pris: 3, sek: 2.6, ger: 'pris', glad: 18, drag: 0.6,
    namn: ['Duck Pond', 'Ankdamm'], text: ['Fish up a duck and win a prize. Every child wins!', 'Fiska upp en anka och vinn ett pris. Alla barn vinner!'] },
  ringkast: { kat: 'spel', gfx: 'ringkast', fot: [2, 1], kost: 1600, tid: 15, stj: 1, pris: 5, sek: 3, ger: 'pris', glad: 20, drag: 0.6,
    namn: ['Ring Toss', 'Ringkastning'], text: ['Land a ring on a bottle.', 'Få en ring runt en flaska.'] },
  burkkast: { kat: 'spel', gfx: 'burkkast', fot: [2, 1], kost: 2400, tid: 20, stj: 2, pris: 5, sek: 2.8, ger: 'pris', glad: 22, drag: 0.7,
    namn: ['Tin Can Alley', 'Burkkastning'], text: ['Knock the whole pyramid down!', 'Kasta ner hela pyramiden!'] },
  klocka: { kat: 'spel', gfx: 'klocka', fot: [1, 1], kost: 3200, tid: 25, stj: 2, pris: 6, sek: 2.4, ger: 'pris', glad: 24, drag: 0.8,
    namn: ['High Striker', 'Slå på klockan'], text: ['Swing the hammer and ring the bell.', 'Svinga släggan och ring i klockan.'] },

  // dekor (dekor.js). bank/korg/lykta har en uppgift, resten gör parken vackrare (+glädje runt omkring)
  bank: { kat: 'dekor', gfx: 'bank', fot: [1, 1], kost: 40, tid: 0, stj: 0, namn: ['Bench', 'Bänk'], text: ['Tired visitors rest here.', 'Trötta besökare vilar här.'], sitt: true },
  korg: { kat: 'dekor', gfx: 'korg', fot: [1, 1], kost: 30, tid: 0, stj: 0, namn: ['Litter Bin', 'Papperskorg'], text: ['Visitors throw their litter here. Sweepers empty it.', 'Besökarna slänger skräpet här. Städarna tömmer den.'], korg: true },
  lykta: { kat: 'dekor', gfx: 'lykta', fot: [1, 1], kost: 60, tid: 0, stj: 0, namn: ['Lamp Post', 'Lyktstolpe'], text: ['Lights up the paths at night. Visitors feel safe and cosy.', 'Lyser upp vägarna på natten. Besökarna känner sig trygga och mysiga.'], lampa: 4 },
  trad: { kat: 'dekor', gfx: 'trad', fot: [1, 1], kost: 25, tid: 0, stj: 0, namn: ['Tree', 'Träd'], text: ['Shade and birdsong.', 'Skugga och fågelsång.'], fin: 2 },
  gran: { kat: 'dekor', gfx: 'gran', fot: [1, 1], kost: 25, tid: 0, stj: 0, namn: ['Pine', 'Gran'], text: ['A tall, green pine.', 'En hög, grön gran.'], fin: 2 },
  buske: { kat: 'dekor', gfx: 'buske', fot: [1, 1], kost: 15, tid: 0, stj: 0, namn: ['Bush', 'Buske'], text: ['A round, friendly bush.', 'En rund och vänlig buske.'], fin: 1 },
  blommor: { kat: 'dekor', gfx: 'blommor', fot: [1, 1], kost: 20, tid: 0, stj: 0, namn: ['Flower Bed', 'Blomrabatt'], text: ['Visitors smile when they pass.', 'Besökarna ler när de går förbi.'], fin: 3 },
  korsbar: { kat: 'dekor', gfx: 'korsbar', fot: [1, 1], kost: 80, tid: 0, stj: 1, namn: ['Cherry Tree', 'Körsbärsträd'], text: ['Pink blossom all year.', 'Rosa blom hela året.'], fin: 4 },
  slinga: { kat: 'dekor', gfx: 'slinga', fot: [1, 1], kost: 120, tid: 0, stj: 1, namn: ['String Lights', 'Ljusslinga'], text: ['Coloured lights for magical nights.', 'Färgade lampor för magiska kvällar.'], lampa: 3, fin: 2 },
  flagga: { kat: 'dekor', gfx: 'flagga', fot: [1, 1], kost: 90, tid: 0, stj: 1, namn: ['Flag Pole', 'Flaggstång'], text: ['A pennant in the wind.', 'En vimpel i vinden.'], fin: 2 },
  fontan: { kat: 'dekor', gfx: 'fontan', fot: [2, 2], kost: 600, tid: 0, stj: 2, namn: ['Fountain', 'Fontän'], text: ['Splashing water, lit up at night.', 'Porlande vatten, upplyst på natten.'], lampa: 3, fin: 8 },
  damm: { kat: 'dekor', gfx: 'damm', fot: [2, 2], kost: 400, tid: 0, stj: 2, namn: ['Duck Pond', 'Andamm'], text: ['Water lilies and a duck.', 'Näckrosor och en anka.'], fin: 6 },
  staty: { kat: 'dekor', gfx: 'staty', fot: [1, 1], kost: 1500, tid: 0, stj: 3, namn: ['Pip Statue', 'Pip-staty'], text: ['A statue of the park cat.', 'En staty av parkkatten.'], fin: 10 },
};
export const KATEGORIER = [
  { id: 'vag', ikon: 'vag', namn: ['Paths', 'Vägar'] },
  { id: 'ak', ikon: 'ak', namn: ['Rides', 'Åk'] },
  { id: 'stand', ikon: 'stand', namn: ['Food', 'Mat'] },
  { id: 'spel', ikon: 'spel', namn: ['Games', 'Spel'] },
  { id: 'dekor', ikon: 'dekor', namn: ['Park', 'Park'] },
  { id: 'riv', ikon: 'riv', namn: ['Remove', 'Riv'] },
];
export const listaKat = (kat) => Object.keys(KATALOG).filter((k) => KATALOG[k].kat === kat || (kat === 'stand' && KATALOG[k].kat === 'tjanst'));
export const VAG_KOST = 10;
export const RIV_TILLBAKA = 0.5;          // så stor del av priset man får tillbaka när man river

export const NIVA_MAX = 10;
export const NIVA_PRIS = 0.25;            // +25 % biljett per nivå
export const NIVA_FART = 0.06;            // +6 % fart per nivå
export const NIVA_KOSTF = 1.55;

// ---------- besökarna ----------
export const GAST_MAX = 110;              // så många får vara i parken samtidigt
export const GAST_BAS = 0.4;              // nya besökare per sekund i en tom park
export const GAST_PER_DRAG = 0.06;
export const FART = 18;                   // gånghastighet, bildpunkter per sekund
export const KO_MAX = 10;
export const BEHOV = { hunger: 0.55, torst: 0.7, wc: 0.45, trott: 0.35 };   // ökning per sekund (0–100)
export const SKRAP_GLAD = 0.9;            // glädje per sekund som skräp nära besökaren tar
export const MORKT_GLAD = 0.5;            // glädje per sekund på en mörk väg på natten (ingen lykta inom 4 rutor)
export const BALLONG_FLYG = 0.04;         // chans per sekund att en ballong flyger iväg
export const GLAD_GRANS = 70;

// ---------- personalen ----------
export const PERSONAL = {
  stadare: { namn: ['Sweeper', 'Städare'], text: ['Sweeps litter and empties the bins.', 'Sopar skräp och tömmer papperskorgarna.'], kost: [120, 300, 700, 1500, 3200, 6500, 12000, 22000], ikon: 'kvast',
    skill: [{ id: 'fart', namn: ['Speed', 'Fart'] }, { id: 'noggrann', namn: ['Thorough', 'Noggrann'] }] },
  mekaniker: { namn: ['Mechanic', 'Mekaniker'], text: ['Inspects the rides and fixes them when they break.', 'Ser över åkattraktionerna och lagar dem när de går sönder.'], kost: [400, 1200, 3500, 9000, 20000, 45000], ikon: 'nyckel',
    skill: [{ id: 'fart', namn: ['Speed', 'Fart'] }, { id: 'skicklig', namn: ['Skill', 'Skicklighet'] }] },
  maskot: { namn: ['Mascot', 'Maskot'], text: ['A costumed friend who hands out balloons.', 'En figur i dräkt som delar ut ballonger.'], kost: [800, 2400, 6000, 14000, 30000, 60000], ikon: 'maskot',
    skill: [{ id: 'charm', namn: ['Charm', 'Charm'] }, { id: 'givmild', namn: ['Generous', 'Givmild'] }] },
};
export const PERSONAL_ORDNING = ['stadare', 'mekaniker', 'maskot'];
// de sökande: två färdigheter (1–5 stjärnor) som avgör vad de kostar och hur bra de jobbar
export const SOK_ANTAL = 3, SOK_KOST = 50, PERS_RADIE = 7;   // nya sökande kostar 50 mynt; arbetsområdet är 7 rutor runt platsen
export const OMDOME = [
  { min: 9, namn: ['Superstar', 'Stjärna'] }, { min: 7, namn: ['Good', 'Bra'] }, { min: 5, namn: ['Okay', 'Okej'] }, { min: 0, namn: ['A bit slow', 'Lite slö'] },
];
export const omdome = (s) => OMDOME.find((o) => (s[0] + s[1]) >= o.min);
export const KOSTYMER = [{ id: 'bjorn', namn: ['Bear', 'Björn'] }, { id: 'kanin', namn: ['Bunny', 'Kanin'] }, { id: 'katt', namn: ['Cat', 'Katt'] }];
export const NAMN = ['Bo', 'Ada', 'Tim', 'Ines', 'Omar', 'Lova', 'Pelle', 'Saga', 'Ali', 'Greta', 'Nils', 'Tove', 'Juno', 'Vera', 'Otto', 'Elis',
  'Maja', 'Leo', 'Nora', 'Sam', 'Iris', 'Kalle', 'Mira', 'Arvid', 'Yara', 'Hugo', 'Selma', 'Teo', 'Alva', 'Max', 'Ebba', 'Viggo', 'Lea', 'Rut', 'Ivar', 'Sixten'];
export const SLITAGE = 0.012;             // slitage per tur (1 = går sönder)
export const LAGA_SEK = 4;                // mekanikern lagar
export const LAGA_SJALV_SEK = 8;          // spelaren trycker själv

// ---------- dygnet ----------
export const DYGN_SEK = 360;              // ett dygn i parken = 6 minuter

// ---------- parkbetyget: fem stjärnor, och vad var och en kräver ----------
// har: byggd · ak: antal åkattraktioner · byggt: allt utom vägar · gaster: besökare samtidigt · glada: andel glada (%) ·
// personal: anställd av typen · lampor: lampor i parken · omrade: köpta områden · ren: högst n skräp
export const STJ_KRAV = [
  [{ typ: 'har', id: 'glass' }, { typ: 'har', id: 'toalett' }, { typ: 'gaster', n: 12 }],
  [{ typ: 'ak', n: 3 }, { typ: 'personal', id: 'stadare', n: 1 }, { typ: 'lampor', n: 4 }, { typ: 'gaster', n: 25 }],
  [{ typ: 'ak', n: 5 }, { typ: 'personal', id: 'mekaniker', n: 1 }, { typ: 'omrade', n: 2 }, { typ: 'glada', n: 60 }],
  [{ typ: 'ak', n: 7 }, { typ: 'personal', id: 'maskot', n: 1 }, { typ: 'gaster', n: 60 }, { typ: 'lampor', n: 12 }],
  [{ typ: 'ak', n: 9 }, { typ: 'omrade', n: 4 }, { typ: 'glada', n: 75 }, { typ: 'gaster', n: 90 }],
];
export const STJ_BELONING = [{ gem: 10, mynt: 300 }, { gem: 15, mynt: 1500 }, { gem: 20, mynt: 5000 }, { gem: 25, mynt: 15000 }, { gem: 40, mynt: 50000 }];

// ---------- kassan, fyrverkeriet och tiden borta ----------
export const BORTA_MAX_H = 8;
export const BORTA_F = 0.5;
export const FYR_TIMMAR = 1;
export const FYR_PAUS_H = 6;

// ---------- Pips dagliga uppdrag (tre om dagen ur datumet) ----------
export const UPPDRAG = [
  { typ: 'turer', text: ['Give {0} rides and treats', 'Ge {0} turer och godsaker'], n: (s) => 60 + s * 40 },
  { typ: 'bygg', text: ['Build or upgrade {0} times', 'Bygg eller uppgradera {0} gånger'], n: () => 5 },
  { typ: 'skrap', text: ['Pick up {0} pieces of litter', 'Plocka upp {0} skräp'], n: () => 6 },
  { typ: 'laga', text: ['Fix {0} broken rides', 'Laga {0} trasiga åk'], n: () => 2 },
  { typ: 'glada', text: ['{0} happy visitors at the same time', '{0} glada besökare samtidigt'], n: (s) => 12 + s * 8 },
  { typ: 'mynt', text: ['Earn {0} coins', 'Tjäna {0} mynt'], n: (s) => 1000 * Math.pow(3, s) },
  { typ: 'hjalp', text: ['Tap {0} visitors to cheer them up', 'Tryck på {0} besökare och pigga upp dem'], n: () => 10 },
  { typ: 'ballong', text: ['Hand out {0} balloons', 'Dela ut {0} ballonger'], n: () => 15 },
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
  drake: { namn: ['Dragon Coaster', 'Drakbergbanan'], text: ['Your own dragon coaster with its own roar. +25% happiness.', 'En egen drakbergbana med eget vrål. +25 % glädje.'], usd: '$3.99', popular: true },
  guldkassa: { namn: ['Golden Till', 'Guldkassan'], text: ['Double ticket income forever, also while you are away.', 'Dubbel biljettinkomst för alltid, även när du är borta.'], usd: '$5.99' },
  valv: { namn: ['Gem Vault', 'Ädelstensvalvet'], text: ['1,200 gems.', '1 200 ädelstenar.'], usd: '$9.99', forbruk: true, gem: 1200 },
  mogul: { namn: ['Park Mogul', 'Parkmogulen'], text: ['Everything: Golden Till, Dragon Coaster, 1,500 gems, all land open (star goals stay) and golden decorations.', 'Allt: Guldkassan, Drakbergbanan, 1 500 ädelstenar, all mark öppen (stjärnkraven är kvar) och guldpynt.'], usd: '$24.99', gem: 1500, basta: true },
};
export const KOPORDNING = ['mogul', 'startpaket', 'guldkassa', 'drake', 'valv', 'ficka'];
export const GEM_PER_MIN = 1;             // ädelstenar som gör en byggminut klar
export const START_TIMMAR = 72;
