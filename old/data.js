// Roller Coaster Builder – siffrorna: platserna, bilarna, hallarna med personal och maskiner, områdena runt fabriken,
// dagens mål, dagens gåva och köpen. Allt som går att balansera ligger här (tools/sim.mjs räknar på det).
//
// Spelet: biltvätten är en fabrik sedd uppifrån. Bilarna kommer på gatan, väntar vid rödljuset och kör sedan genom
// hallarna i tur och ordning: tvätt, skölj, tork, puts, vax och interiör. I början tvättar och putsar gubbarna för
// hand; maskinerna (högtrycksbåge, borstar, tunnel …) gör det mycket snabbare. Varje byggd hall höjer priset för en bil.

// ---------- platserna (Glimmersby) ----------
// pris = vad en bil betalar för Tvätthallen (de andra hallarna lägger till sin del), stj = stjärnor som krävs på förra
// platsen, kost = mynt för att öppna fabriken där, bilar = modellerna som kommer dit, takt = sekunder mellan kunderna
export const PLATSER = [
  { id: 'vag', namn: ['Country Road', 'Landsvägen'], pris: 20, stj: 0, kost: 0, bilar: [0, 1, 2], takt: 9, mark: 0 },
  { id: 'centrum', namn: ['Town Square', 'Centrum'], pris: 34, stj: 60, kost: 6000, bilar: [3, 4, 5], takt: 8, mark: 1 },
  { id: 'hamn', namn: ['Harbour', 'Hamnen'], pris: 55, stj: 160, kost: 30000, bilar: [6, 7, 4], takt: 7.5, mark: 2 },
  { id: 'rally', namn: ['Rally Track', 'Rallybanan'], pris: 85, stj: 340, kost: 110000, bilar: [8, 9, 1], takt: 7, mark: 3 },
  { id: 'lyx', namn: ['Luxury Lane', 'Lyxgatan'], pris: 130, stj: 640, kost: 350000, bilar: [10, 11, 3], takt: 6.5, mark: 4 },
];

// ---------- bilmodellerna (Bilboken) ----------
// typ styr formen (bilar.js), f = hur stor bilen är (mer att tvätta = mer betalt och längre tid), lera = hur smutsig
export const BILAR = [
  { namn: ['Muddy Pickup', 'Lerig pickup'], typ: 'pickup', farg: 'rod', f: 1.0, lera: 0.62 },
  { namn: ['Family Wagon', 'Familjekombi'], typ: 'kombi', farg: 'gron', f: 1.0, lera: 0.5 },
  { namn: ['Tiny Hatch', 'Liten halvkombi'], typ: 'mini', farg: 'bla', f: 0.85, lera: 0.5 },
  { namn: ['Town Taxi', 'Stadstaxi'], typ: 'taxi', farg: 'gul', f: 1.0, lera: 0.4 },
  { namn: ['Minibus', 'Minibuss'], typ: 'buss', farg: 'ora', f: 1.2, lera: 0.45 },
  { namn: ['Bakery Van', 'Bagarbil'], typ: 'skap', farg: 'vit', f: 1.15, lera: 0.42 },
  { namn: ['Harbour Truck', 'Hamnlastbil'], typ: 'last', farg: 'bla', f: 1.5, lera: 0.6 },
  { namn: ['Fish Van', 'Fiskbil'], typ: 'skap', farg: 'turkos', f: 1.15, lera: 0.55 },
  { namn: ['Rally Car', 'Rallybil'], typ: 'rally', farg: 'bla', f: 1.05, lera: 0.75 },
  { namn: ['Dune Buggy', 'Sandbuggy'], typ: 'buggy', farg: 'ora', f: 0.95, lera: 0.8 },
  { namn: ['Limousine', 'Limousin'], typ: 'limo', farg: 'svart', f: 1.45, lera: 0.32 },
  { namn: ['Sports Car', 'Sportbil'], typ: 'sport', farg: 'lila', f: 1.05, lera: 0.32 },
  // dagens specialbilar (betalar tre gånger så mycket)
  { namn: ['Ice Cream Van', 'Glassbil'], typ: 'glass', farg: 'ljusbla', f: 1.2, lera: 0.5, special: true },
  { namn: ['Vintage Car', 'Veteranbil'], typ: 'veteran', farg: 'gradde', f: 1.0, lera: 0.55, special: true },
  { namn: ['Fire Engine', 'Brandbil'], typ: 'brand', farg: 'rod', f: 1.6, lera: 0.55, special: true },
];
export const SPECIAL = [12, 13, 14];
// Bilbokens sidor: en full sida ger en belöning en gång
export const SIDOR = [
  { namn: ['Country and town', 'Landet och stan'], bilar: [0, 1, 2, 3, 4, 5], pris: { typ: 'borste' } },
  { namn: ['Harbour, rally and luxury', 'Hamn, rally och lyx'], bilar: [6, 7, 8, 9, 10, 11], pris: { typ: 'mynt', mynt: 40000 } },
  { namn: ['Special cars', 'Specialbilar'], bilar: [12, 13, 14], pris: { typ: 'mynt', mynt: 25000 } },
  // guldsidorna (rapporten s5): en per plats med platsens tre bilar i guld. En full sida ger en dekoration vid fabriken.
  { guld: true, plats: 0, bilar: [0, 1, 2], pris: { typ: 'dekor', dekor: 'blommor' } },
  { guld: true, plats: 1, bilar: [3, 4, 5], pris: { typ: 'dekor', dekor: 'flagga' } },
  { guld: true, plats: 2, bilar: [6, 7, 4], pris: { typ: 'dekor', dekor: 'fontan' } },
  { guld: true, plats: 3, bilar: [8, 9, 1], pris: { typ: 'dekor', dekor: 'staty' } },
  { guld: true, plats: 4, bilar: [10, 11, 3], pris: { typ: 'dekor', dekor: 'guldbil' } },
];
export const GULD_CHANS = 0.05;      // var tjugonde vanliga bil är guldfärgad (från 30 tvättade bilar) och betalar dubbelt
export const DEKOR = {
  blommor: ['Flower beds', 'Blomsterrabatter'], flagga: ['Flag pole', 'Flaggstång'], fontan: ['Fountain', 'Fontän'],
  staty: ['Washer statue', 'Tvättarstaty'], guldbil: ['Golden car on a pedestal', 'Guldbil på sockel'],
};
export const SPECIAL_F = 3;

// ---------- hallarna (i den ordning bilarna kör genom dem) ----------
// andel = hallens del av priset (Tvätthallen = 1), sek = sekunder för en bil (f = 1) med en gubbe för hand,
// kost/dag = vad hallen kostar och vilken dag den går att bygga, folk = vad hennes personal kallas,
// maskiner = tre nivåer; f = hur många gånger snabbare hallen blir med maskinen
export const HALLAR = [
  { id: 'tvatt', namn: ['Wash Hall', 'Tvätthallen'], andel: 1.0, sek: 13, kost: 0, dag: 1, folk: 'tvattare', ikon: 'skum',
    text: ['Foam and scrub off the mud.', 'Skum och skrubba bort leran.'],
    maskiner: [
      { namn: ['Pressure arch', 'Högtrycksbåge'], kost: 450, f: 1.8 },
      { namn: ['Rotating brushes', 'Roterande borstar'], kost: 3500, f: 2.9 },
      { namn: ['Brush tunnel', 'Borsttunnel'], kost: 24000, f: 4.6 }] },
  { id: 'skolj', namn: ['Rinse Hall', 'Sköljhallen'], andel: 0.45, sek: 8, kost: 700, dag: 1, folk: 'tvattare', ikon: 'skolj',
    text: ['Rinse away the foam. Cars pay more.', 'Skölj bort skummet. Bilarna betalar mer.'],
    maskiner: [
      { namn: ['Rinse arch', 'Sköljbåge'], kost: 900, f: 1.8 },
      { namn: ['Side jets', 'Sidomunstycken'], kost: 5500, f: 2.9 },
      { namn: ['Rain wall', 'Regnvägg'], kost: 32000, f: 4.6 }] },
  { id: 'tork', namn: ['Dry Hall', 'Torkhallen'], andel: 0.5, sek: 10, kost: 2400, dag: 2, folk: 'tvattare', ikon: 'flakt',
    text: ['Towels first, big blowers later.', 'Handdukar först, stora fläktar sedan.'],
    maskiner: [
      { namn: ['Blowers', 'Fläktar'], kost: 2200, f: 1.8 },
      { namn: ['Dryer arch', 'Torkbåge'], kost: 12000, f: 2.9 },
      { namn: ['Hot air tunnel', 'Varmluftstunnel'], kost: 60000, f: 4.6 }] },
  { id: 'puts', namn: ['Polish Shop', 'Putshallen'], andel: 0.8, sek: 15, kost: 7500, dag: 3, folk: 'putsare', ikon: 'vax',
    text: ['Polishers make every car shine.', 'Putsarna får varje bil att glänsa.'],
    maskiner: [
      { namn: ['Polishing machine', 'Polermaskin'], kost: 6000, f: 1.8 },
      { namn: ['Polishing arms', 'Polerarmar'], kost: 30000, f: 2.9 },
      { namn: ['Polishing robot', 'Polerrobot'], kost: 140000, f: 4.6 }] },
  { id: 'vax', namn: ['Wax Hall', 'Vaxhallen'], andel: 0.8, sek: 13, kost: 20000, dag: 4, folk: 'putsare', ikon: 'glans',
    text: ['A coat of wax. Customers love it.', 'Ett lager vax. Kunderna älskar det.'],
    maskiner: [
      { namn: ['Wax sprayer', 'Vaxspruta'], kost: 15000, f: 1.8 },
      { namn: ['Wax arch', 'Vaxbåge'], kost: 70000, f: 2.9 },
      { namn: ['Ceramic robot', 'Keramikrobot'], kost: 300000, f: 4.6 }] },
  { id: 'inne', namn: ['Interior', 'Interiören'], andel: 1.0, sek: 17, kost: 55000, dag: 5, folk: 'stadare', ikon: 'dammsugare',
    text: ['Vacuum and wipe inside the car.', 'Dammsug och torka inuti bilen.'],
    maskiner: [
      { namn: ['Big vacuum', 'Industridammsugare'], kost: 40000, f: 1.8 },
      { namn: ['Steam cleaner', 'Ångtvätt'], kost: 180000, f: 2.9 },
      { namn: ['Cleaning robot', 'Städrobot'], kost: 700000, f: 4.6 }] },
];
export const HALLID = HALLAR.map((h) => h.id);
// personalen i en hall: 1 gubbe följer med hallen, högst 3. Pris för gubbe nr 2 och 3 (gånger hallens faktor nedan)
export const FOLK_MAX = 3;
export const FOLK_KOST = [0, 160, 900];
export const FOLK_F = [0, 1, 1.75, 2.35];        // hur snabbt n gubbar jobbar tillsammans
export const HALL_KOSTF = [1, 1.6, 3, 7, 18, 45]; // hallens personal blir dyrare längre in i fabriken
export const ROLL = {
  tvattare: ['washer', 'tvättare'],
  putsare: ['polisher', 'putsare'],
  stadare: ['cleaner', 'städare'],
};
// namnen på de anställda (var och en får ett eget utseende)
export const NAMN = ['Majken', 'Bengt', 'Sigge', 'Kalle', 'Ines', 'Omar', 'Lova', 'Pelle', 'Saga', 'Ali', 'Greta', 'Nils',
  'Tove', 'Arvid', 'Maja', 'Elis', 'Ebbe', 'Juno', 'Vera', 'Otto'];

// ---------- områdena runt fabriken ----------
export const OMR = {
  kafe: { kort: ['Café', 'Kafé'], namn: ['Waiting room', 'Väntrum och kafé'], text: ['Customers wait 30% longer per level.', 'Kunderna väntar 30 % längre per nivå.'], kost: [350, 2500, 14000], ikon: 'kaffe' },
  skylt: { kort: ['Sign', 'Skylt'], namn: ['Big sign', 'Reklamskylt'], text: ['+20% more customers per level.', '+20 % fler kunder per nivå.'], kost: [300, 1800, 9000, 40000], ikon: 'skylt' },
  rast: { kort: ['Break room', 'Rast'], namn: ['Staff room', 'Personalrum'], text: ['All staff work 10% faster per level.', 'All personal jobbar 10 % snabbare per nivå.'], kost: [1500, 9000, 45000], ikon: 'personal' },
  bana: { kort: ['Lane 2', 'Bana 2'], namn: ['Lane 2', 'Bana 2'], text: ['A second lane through every hall: twice as many cars.', 'En andra bana genom alla hallar: dubbelt så många bilar.'], kost: [25000], ikon: 'gata' },
};
export const OMRORDNING = ['skylt', 'kafe', 'rast', 'bana'];

export const KO_MAX = 6;             // så många bilar får vänta (infarten och gatan)
export const TALAMOD = 45;           // sekunder en kund väntar i kön
export const BORTA_MAX_H = 8;        // fabriken tjänar högst så här länge medan spelaren är borta
export const BORTA_F = 0.4;          // utan spelaren går det lite långsammare
export const KEDJA_PER_MIN = 1.5;    // en tidigare plats tjänar grundpris × detta per minut (kedjan)
export const HJALP = 0.12;           // ett tryck på bilen i en hall: så stor del av jobbet gör spelaren själv
export const DRICKS_PER_STJARNA = 0.08;

// ---------- dagens mål ----------
export const dagMal = (n) => Math.min(60, 4 + n * 3);
export const dagBelonning = (n, plats) => Math.round((60 + n * 40) * (1 + plats * 0.6));
export const DAG_STJARNOR = 5;

// ---------- dagens gåva (sju dagar, sedan börjar det om) ----------
export const GAVOR = [
  { mynt: 150 }, { mynt: 250 }, { mynt: 400 }, { mynt: 600 }, { mynt: 800, stj: 5, stor: true }, { mynt: 1200 }, { mynt: 2500, stj: 10, stor: true },
];

// ---------- köpen i App Store (usd = reservpris när App Store inte svarar) ----------
export const KOP = {
  startpaket: { namn: ['Starter Pack', 'Startpaket'], text: ['5,000 coins, an extra washer and a pressure arch in the Wash Hall.', '5 000 mynt, en extra tvättare och en högtrycksbåge i Tvätthallen.'], usd: '$1.99', mynt: 5000 },
  personalpaket: { namn: ['Star Staff', 'Stjärnpersonal'], text: ['Three star employees who work 50% faster: Stella, Rocco and Mio.', 'Tre stjärnanställda som jobbar 50 % snabbare: Stella, Rocco och Mio.'], usd: '$1.99' },
  myntficka: { namn: ['Coin Bucket', 'Myntspann'], text: ['10 minutes of your factory\'s income (now {0} coins).', '10 minuter av fabrikens intäkt (nu {0} mynt).'], usd: '$0.99', forbruk: true, mynt: 3000 },
  lyxbox: { namn: ['Deluxe Bay', 'Lyxboxen'], text: ['Neon signs, checkered floors and rally music in every hall.', 'Neonskyltar, rutiga golv och rallymusik i alla hallar.'], usd: '$2.99' },
  extragata: { namn: ['Extra Wash Lane', 'Extra tvättgata'], text: ['Lane 2 through every hall at every place: twice as many cars.', 'Bana 2 genom alla hallar på alla platser: dubbelt så många bilar.'], usd: '$3.99', popular: true },
  gyllene: { namn: ['Golden Foam', 'Gyllene skum'], text: ['Double coins from every car, forever.', 'Dubbla mynt från alla bilar, för alltid.'], usd: '$4.99' },
  allt: { namn: ['Car Wash King', 'Biltvättskung'], text: ['Golden Foam, the Extra Wash Lane, the Deluxe Bay and 100,000 coins.', 'Gyllene skum, Extra tvättgata, Lyxboxen och 100 000 mynt.'], usd: '$24.99', mynt: 100000, basta: true },
};
export const KOPORDNING = ['allt', 'startpaket', 'gyllene', 'extragata', 'personalpaket', 'lyxbox', 'myntficka'];
// Stjärnpersonalen (köpet personalpaket, rapporten p7): en i var och en av de tre första hallarna, 50 % snabbare
export const STJARNOR = [{ namn: 'Stella', hall: 'tvatt' }, { namn: 'Rocco', hall: 'skolj' }, { namn: 'Mio', hall: 'tork' }];
