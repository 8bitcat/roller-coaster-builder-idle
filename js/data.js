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
  { id: 'vast', namn: ['West Grove', 'Västra lunden'], r: [0, 22, 8, 18], kost: 6000, kraver: 'start' },
  { id: 'ost', namn: ['East Field', 'Östra fältet'], r: [24, 22, 8, 18], kost: 20000, kraver: 'start' },
  { id: 'norr', namn: ['North Hill', 'Norra backen'], r: [8, 8, 16, 14], kost: 60000, kraver: 'start' },
  { id: 'horn', namn: ['Corner Woods', 'Hörnskogarna'], r: [[0, 8, 8, 14], [24, 8, 8, 14]], kost: 140000, kraver: 'norr' },
  { id: 'topp', namn: ['Lakeside Top', 'Sjötoppen'], r: [0, 0, 32, 8], kost: 600000, kraver: 'norr' },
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
  karusell: { kat: 'ak', tak: true, gfx: 'karusell', fot: [3, 3], kost: 300, tid: 4, stj: 0, pris: 3, kap: 8, sek: 9, glad: 18, intens: 0.05, drag: 1.0,
    namn: ['Carousel', 'Karusell'], text: ['Painted horses that go round and round.', 'Målade hästar som snurrar runt.'] },
  tekoppar: { kat: 'ak', gfx: 'tekoppar', fot: [3, 3], kost: 300, tid: 6, stj: 0, pris: 4, kap: 8, sek: 9, glad: 20, intens: 0.55, drag: 1.0,
    namn: ['Teacups', 'Tekoppar'], text: ['Spinning cups. Riders come off a little green.', 'Snurrande koppar. Åkarna blir lite gröna.'] },
  hjul: { kat: 'ak', gfx: 'hjul', fot: [3, 2], kost: 2800, tid: 20, stj: 1, pris: 6, kap: 8, sek: 15, glad: 26, intens: 0.05, drag: 1.5,
    namn: ['Ferris Wheel', 'Pariserhjul'], text: ['A slow ride with a view over the whole park.', 'En lugn tur med utsikt över hela parken.'] },
  kedjeflyg: { kat: 'ak', gfx: 'kedjeflyg', fot: [3, 3], kost: 5200, tid: 30, stj: 1, pris: 7, kap: 8, sek: 12, glad: 28, intens: 0.4, drag: 1.4,
    namn: ['Chair Swings', 'Kedjekarusell'], text: ['The seats fly out wide when it spins fast.', 'Sätena flyger ut när den snurrar fort.'] },
  radiobil: { kat: 'ak', tak: true, gfx: 'radiobil', fot: [4, 3], kost: 16800, tid: 45, stj: 2, pris: 8, kap: 6, sek: 12, glad: 30, intens: 0.2, drag: 1.6,
    namn: ['Bumper Cars', 'Radiobilar'], text: ['Bump, spin and laugh.', 'Krocka, snurra och skratta.'] },
  piratskepp: { kat: 'ak', gfx: 'piratskepp', fot: [4, 2], kost: 26000, tid: 60, stj: 2, pris: 9, kap: 8, sek: 13, glad: 32, intens: 0.6, drag: 1.7,
    namn: ['Pirate Ship', 'Piratskepp'], text: ['A big swinging ship. Hold on to your hat!', 'Ett stort gungande skepp. Håll i hatten!'] },
  spokhus: { kat: 'ak', tak: true, gfx: 'spokhus', fot: [3, 3], kost: 63000, tid: 90, stj: 3, pris: 10, kap: 6, sek: 14, glad: 34, intens: 0.15, drag: 1.8,
    namn: ['Ghost House', 'Spökhus'], text: ['Creaking doors and a friendly ghost. Lovely at night.', 'Knarrande dörrar och ett snällt spöke. Mysigast på natten.'] },
  falltorn: { kat: 'ak', gfx: 'falltorn', fot: [2, 2], kost: 98000, tid: 120, stj: 3, pris: 12, kap: 8, sek: 12, glad: 38, intens: 0.8, drag: 2.0,
    namn: ['Drop Tower', 'Fritt fall'], text: ['Up, up, up … and down!', 'Upp, upp, upp … och ner!'] },
  stockranna: { kat: 'ak', vatten: 'kraver', gfx: 'stockranna', fot: [5, 4], kost: 264000, tid: 180, stj: 4, pris: 13, kap: 6, sek: 16, glad: 40, intens: 0.35, drag: 2.2,
    namn: ['Log Flume', 'Stockränna'], text: ['A log boat and one big splash.', 'En stockbåt och ett stort plask.'] },
  bergbana: { kat: 'ak', gfx: 'bergbana', fot: [6, 4], kost: 420000, tid: 240, stj: 4, pris: 15, kap: 9, sek: 18, glad: 46, intens: 0.75, drag: 2.6,
    namn: ['Roller Coaster', 'Berg- och dalbana'], text: ['Hills, drops and a lot of screaming.', 'Backar, fall och väldigt mycket skrik.'] },
  drakbergbana: { kat: 'ak', gfx: 'drakbergbana', fot: [6, 4], kost: 0, tid: 0, stj: 0, pris: 20, kap: 10, sek: 18, glad: 55, intens: 0.7, drag: 3.2, kop: 'drake', max: 1,
    namn: ['Dragon Coaster', 'Drakbergbanan'], text: ['Your own dragon coaster with its own roar. +25% happiness.', 'En egen drakbergbana med eget vrål. +25 % glädje.'] },
  // nya åk som forskas fram (akC: lugna, akD: fartfyllda)
  hoppborg: { kat: 'ak', gfx: 'hoppborg', fot: [3, 2], kost: 800, tid: 12, stj: 0, pris: 4, kap: 6, sek: 10, glad: 22, intens: 0.2, drag: 1.1,
    namn: ['Bouncy Castle', 'Hoppborg'], text: ['Jump, bounce and giggle.', 'Hoppa, studsa och fnissa.'] },
  svanbatar: { kat: 'ak', vatten: 'gillar', gfx: 'svanbatar', fot: [4, 3], kost: 3600, tid: 25, stj: 1, pris: 5, kap: 8, sek: 16, glad: 24, intens: 0.02, drag: 1.3,
    namn: ['Swan Boats', 'Svanbåtar'], text: ['Pedal a swan round the pond.', 'Trampa runt dammen i en svan.'] },
  ballongkarusell: { kat: 'ak', gfx: 'ballongkarusell', fot: [3, 3], kost: 4400, tid: 28, stj: 1, pris: 6, kap: 8, sek: 12, glad: 26, intens: 0.15, drag: 1.4,
    namn: ['Balloon Ride', 'Ballongkarusell'], text: ['Little hot-air balloons that rise as they spin.', 'Små luftballonger som stiger när de snurrar.'] },
  minitag: { kat: 'ak', gfx: 'minitag', fot: [5, 3], kost: 6400, tid: 40, stj: 1, pris: 6, kap: 10, sek: 18, glad: 26, intens: 0.05, drag: 1.5,
    namn: ['Mini Train', 'Minitåget'], text: ['Choo choo! A little train through a tunnel.', 'Tut tut! Ett litet tåg genom en tunnel.'] },
  labyrint: { kat: 'ak', tak: true, gfx: 'labyrint', fot: [3, 3], kost: 15200, tid: 45, stj: 2, pris: 7, kap: 6, sek: 16, glad: 28, intens: 0.05, drag: 1.5,
    namn: ['Mirror Maze', 'Spegellabyrint'], text: ['Find your way past a hundred of yourself.', 'Hitta ut förbi hundra av dig själv.'] },
  lustigahuset: { kat: 'ak', tak: true, gfx: 'lustigahuset', fot: [3, 3], kost: 20800, tid: 60, stj: 2, pris: 8, kap: 6, sek: 14, glad: 30, intens: 0.25, drag: 1.6,
    namn: ['Fun House', 'Lustiga huset'], text: ['Wobbly floors and a rolling barrel.', 'Vingliga golv och en rullande tunna.'] },
  radiobatar: { kat: 'ak', vatten: 'gillar', gfx: 'radiobatar', fot: [4, 3], kost: 23200, tid: 60, stj: 2, pris: 8, kap: 6, sek: 12, glad: 30, intens: 0.2, drag: 1.6,
    namn: ['Bumper Boats', 'Radiobåtar'], text: ['Bump and splash on the water.', 'Krocka och plaska på vattnet.'] },
  gokart: { kat: 'ak', gfx: 'gokart', fot: [5, 4], kost: 32000, tid: 80, stj: 2, pris: 10, kap: 4, sek: 14, glad: 34, intens: 0.35, drag: 1.8,
    namn: ['Go-Karts', 'Gokart'], text: ['Race round the track. Who wins?', 'Kör runt banan. Vem vinner?'] },
  blackfisk: { kat: 'ak', gfx: 'blackfisk', fot: [3, 3], kost: 66500, tid: 90, stj: 3, pris: 10, kap: 6, sek: 12, glad: 34, intens: 0.6, drag: 1.8,
    namn: ['Octopus', 'Bläckfisken'], text: ['Eight wiggly arms that spin and swoop.', 'Vickande armar som snurrar och dyker.'] },
  flygmatta: { kat: 'ak', gfx: 'flygmatta', fot: [4, 2], kost: 84000, tid: 110, stj: 3, pris: 11, kap: 8, sek: 12, glad: 36, intens: 0.7, drag: 1.9,
    namn: ['Magic Carpet', 'Flygande mattan'], text: ['A carpet that swings all the way round.', 'En matta som svingar hela varvet runt.'] },
  raketer: { kat: 'ak', gfx: 'raketer', fot: [3, 3], kost: 105000, tid: 130, stj: 3, pris: 12, kap: 6, sek: 12, glad: 38, intens: 0.5, drag: 2.0,
    namn: ['Space Rockets', 'Rymdraketerna'], text: ['Blast off and circle the tower.', 'Lyft och flyg runt tornet.'] },
  vattenrutschbana: { kat: 'ak', gfx: 'vattenrutschbana', fot: [3, 4], kost: 150000, tid: 150, stj: 4, pris: 12, kap: 4, sek: 10, glad: 40, intens: 0.45, drag: 2.0,
    namn: ['Water Slide', 'Vattenrutschbana'], text: ['Round and round and SPLASH!', 'Runt, runt och PLASK!'] },
  forsranning: { kat: 'ak', vatten: 'kraver', gfx: 'forsranning', fot: [5, 4], kost: 312000, tid: 200, stj: 4, pris: 14, kap: 6, sek: 16, glad: 42, intens: 0.4, drag: 2.3,
    namn: ['River Rapids', 'Forsränning'], text: ['Round rafts down a foaming river.', 'Runda flottar nedför en skummande flod.'] },
  vildamusen: { kat: 'ak', gfx: 'vildamusen', fot: [5, 3], kost: 28000, tid: 60, stj: 2, pris: 14, kap: 6, sek: 15, glad: 44, intens: 0.8, drag: 2.4,
    namn: ['Wild Mouse', 'Vilda musen'], text: ['Sharp turns that feel like you will fly off.', 'Tvära kurvor där man tror att man flyger av.'] },

  // den egna banan (bana.js): priset, farten och betygen räknas ur spåret som spelaren ritar
  egenbana: { kat: 'ak', gfx: 'egenbana', fot: [3, 2], kost: 3000, tid: 0, stj: 1, pris: 6, kap: 4, sek: 14, glad: 30, intens: 0.5, drag: 1.6, max: 3,
    namn: ['Your Own Coaster', 'Egen bana'], text: ['Draw the track yourself: hills, drops and turns.', 'Rita spåret själv: backar, fall och kurvor.'] },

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
  korv: { kat: 'stand', gfx: 'korv', fot: [2, 1], kost: 1200, tid: 10, stj: 1, pris: 4, sek: 1.8, ger: 'mat', item: 'korv', glad: 10, drag: 0.4,
    namn: ['Hot Dog Stand', 'Korvkiosk'], text: ['A hot dog with mustard fills you up.', 'En korv med senap mättar ordentligt.'] },
  sockervadd: { kat: 'stand', gfx: 'sockervadd', fot: [2, 1], kost: 4800, tid: 15, stj: 2, pris: 5, sek: 2, ger: 'mat', item: 'sockervadd', glad: 14, drag: 0.5,
    namn: ['Candy Floss', 'Sockervadd'], text: ['Pink clouds of sugar on a stick.', 'Rosa sockermoln på en pinne.'] },
  ballongstand: { kat: 'stand', gfx: 'ballongstand', fot: [2, 1], kost: 1800, tid: 10, stj: 1, pris: 4, sek: 1.4, ger: 'ballong', item: 'ballong', glad: 16, drag: 0.5,
    namn: ['Balloon Stand', 'Ballongstånd'], text: ['A balloon for every child. Some fly away.', 'En ballong till varje barn. Några flyger iväg.'] },
  kaffe: { kat: 'stand', gfx: 'kaffe', fot: [2, 1], kost: 450, tid: 6, stj: 0, pris: 3, sek: 1.3, ger: 'dricka', item: 'kaffe', glad: 8, drag: 0.3,
    namn: ['Coffee Cart', 'Kaffevagn'], text: ['Hot coffee for tired grown-ups.', 'Varmt kaffe till trötta vuxna.'], pigg: true },
  pommes: { kat: 'stand', gfx: 'pommes', fot: [2, 1], kost: 1400, tid: 8, stj: 1, pris: 4, sek: 1.6, ger: 'mat', item: 'pommes', glad: 10, drag: 0.4,
    namn: ['Fries Cart', 'Pommesvagn'], text: ['Crispy fries in a paper cone.', 'Krispig pommes i en strut.'] },
  munkar: { kat: 'stand', gfx: 'munkar', fot: [2, 1], kost: 2000, tid: 12, stj: 1, pris: 4, sek: 1.6, ger: 'mat', item: 'munk', glad: 12, drag: 0.45,
    namn: ['Donut Shop', 'Munkbod'], text: ['Warm sugar donuts.', 'Varma sockermunkar.'] },
  pizza: { kat: 'stand', gfx: 'pizza', fot: [2, 1], kost: 6400, tid: 16, stj: 2, pris: 6, sek: 2, ger: 'mat', item: 'pizza', glad: 13, drag: 0.5,
    namn: ['Pizza Oven', 'Pizzabod'], text: ['A slice straight from the stone oven.', 'En bit direkt ur stenugnen.'] },
  souvenir: { kat: 'stand', gfx: 'souvenir', fot: [2, 1], kost: 8800, tid: 20, stj: 2, pris: 7, sek: 2.2, ger: 'souvenir', item: 'souvenir', glad: 16, drag: 0.5,
    namn: ['Souvenir Shop', 'Souvenirbod'], text: ['Pennants, hats and spinners to take home.', 'Vimplar, mössor och snurror att ta med hem.'] },
  ansikte: { kat: 'stand', gfx: 'ansikte', fot: [2, 1], kost: 10400, tid: 22, stj: 2, pris: 6, sek: 3, ger: 'pris', glad: 22, drag: 0.6,
    namn: ['Face Painting', 'Ansiktsmålning'], text: ['Become a tiger, a butterfly or a dragon.', 'Bli en tiger, en fjäril eller en drake.'] },

  // spel och priser (stand.js)
  lyckohjul: { kat: 'spel', gfx: 'lyckohjul', fot: [2, 1], kost: 700, tid: 8, stj: 0, pris: 4, sek: 3, ger: 'pris', glad: 20, drag: 0.7,
    namn: ['Wheel of Fortune', 'Lyckohjul'], text: ['Spin the wheel and win a teddy bear.', 'Snurra hjulet och vinn en nalle.'] },
  ankdamm: { kat: 'spel', gfx: 'ankdamm', fot: [2, 1], kost: 2000, tid: 10, stj: 1, pris: 3, sek: 2.6, ger: 'pris', glad: 18, drag: 0.6,
    namn: ['Duck Pond', 'Ankdamm'], text: ['Fish up a duck and win a prize. Every child wins!', 'Fiska upp en anka och vinn ett pris. Alla barn vinner!'] },
  ringkast: { kat: 'spel', gfx: 'ringkast', fot: [2, 1], kost: 3200, tid: 15, stj: 1, pris: 5, sek: 3, ger: 'pris', glad: 20, drag: 0.6,
    namn: ['Ring Toss', 'Ringkastning'], text: ['Land a ring on a bottle.', 'Få en ring runt en flaska.'] },
  burkkast: { kat: 'spel', gfx: 'burkkast', fot: [2, 1], kost: 9600, tid: 20, stj: 2, pris: 5, sek: 2.8, ger: 'pris', glad: 22, drag: 0.7,
    namn: ['Tin Can Alley', 'Burkkastning'], text: ['Knock the whole pyramid down!', 'Kasta ner hela pyramiden!'] },
  klocka: { kat: 'spel', gfx: 'klocka', fot: [1, 1], kost: 12800, tid: 25, stj: 2, pris: 6, sek: 2.4, ger: 'pris', glad: 24, drag: 0.8,
    namn: ['High Striker', 'Slå på klockan'], text: ['Swing the hammer and ring the bell.', 'Svinga släggan och ring i klockan.'] },
  kulspel: { kat: 'spel', gfx: 'kulspel', fot: [1, 1], kost: 2400, tid: 12, stj: 1, pris: 3, sek: 2.4, ger: 'pris', glad: 18, drag: 0.6,
    namn: ['Pachinko Board', 'Kulspelet'], text: ['Drop the ball and see where it lands.', 'Släpp kulan och se var den hamnar.'] },
  pilkast: { kat: 'spel', gfx: 'pilkast', fot: [2, 1], kost: 4000, tid: 18, stj: 1, pris: 4, sek: 2.6, ger: 'pris', glad: 20, drag: 0.65,
    namn: ['Balloon Darts', 'Pilkastning'], text: ['Pop a balloon, win a prize.', 'Smäll en ballong och vinn ett pris.'] },
  skjutbana: { kat: 'spel', gfx: 'skjutbana', fot: [2, 1], kost: 14400, tid: 28, stj: 2, pris: 6, sek: 2.8, ger: 'pris', glad: 24, drag: 0.8,
    namn: ['Shooting Gallery', 'Skjutbanan'], text: ['Cork guns and tin ducks on parade.', 'Korkgevär och plåtankor på rad.'] },
  vattenrace: { kat: 'spel', gfx: 'vattenrace', fot: [3, 1], kost: 35000, tid: 36, stj: 3, pris: 7, sek: 3, ger: 'pris', glad: 28, drag: 0.9,
    namn: ['Water Gun Race', 'Vattenpistolracet'], text: ['Squirt the target first and win!', 'Spruta först på målet och vinn!'] },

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
  hack: { kat: 'dekor', gfx: 'hack', fot: [1, 1], kost: 20, tid: 0, stj: 0, namn: ['Hedge', 'Häck'], text: ['A neat green hedge.', 'En prydlig grön häck.'], fin: 1 },
  solrosor: { kat: 'dekor', gfx: 'solrosor', fot: [1, 1], kost: 35, tid: 0, stj: 0, namn: ['Sunflowers', 'Solrosor'], text: ['Tall and sunny.', 'Höga och soliga.'], fin: 3 },
  pumpor: { kat: 'dekor', tema: 'spok', gfx: 'pumpor', fot: [1, 1], kost: 45, tid: 0, stj: 1, namn: ['Pumpkins', 'Pumpor'], text: ['A cosy pile of pumpkins.', 'En mysig hög pumpor.'], fin: 3 },
  fagelbad: { kat: 'dekor', gfx: 'fagelbad', fot: [1, 1], kost: 150, tid: 0, stj: 1, namn: ['Bird Bath', 'Fågelbad'], text: ['A little bird comes to splash.', 'En liten fågel kommer och plaskar.'], fin: 4 },
  blomsterbage: { kat: 'dekor', tema: 'saga', gfx: 'blomsterbage', fot: [1, 1], kost: 220, tid: 0, stj: 1, namn: ['Rose Arch', 'Rosenbåge'], text: ['Climbing roses on a white arch.', 'Klätterrosor på en vit båge.'], fin: 5 },
  ballongbage: { kat: 'dekor', gfx: 'ballongbage', fot: [2, 1], kost: 300, tid: 0, stj: 1, namn: ['Balloon Arch', 'Ballongbåge'], text: ['A rainbow of balloons.', 'En regnbåge av ballonger.'], fin: 5 },
  hastskulptur: { kat: 'dekor', tema: 'saga', gfx: 'hastskulptur', fot: [1, 1], kost: 700, tid: 0, stj: 2, namn: ['Carousel Horse', 'Karusellhäst'], text: ['A painted horse on a plinth.', 'En målad häst på en sockel.'], fin: 7 },
  klocktorn: { kat: 'dekor', gfx: 'klocktorn', fot: [1, 1], kost: 900, tid: 0, stj: 2, namn: ['Park Clock', 'Parkklocka'], text: ['A tall clock that glows at night.', 'En hög klocka som lyser på natten.'], lampa: 3, fin: 6 },
  lekplats: { kat: 'dekor', gfx: 'lekplats', fot: [2, 2], kost: 1200, tid: 0, stj: 2, namn: ['Playground', 'Lekplats'], text: ['Slide, swing and sandpit.', 'Rutschkana, gunga och sandlåda.'], fin: 9 },
  karusellstaty: { kat: 'dekor', tema: 'saga', gfx: 'karusellstaty', fot: [1, 1], kost: 1800, tid: 0, stj: 3, namn: ['Music Box', 'Speldosa'], text: ['A tiny carousel that turns and twinkles.', 'En liten karusell som snurrar och tindrar.'], lampa: 2, fin: 10 },
  staty: { kat: 'dekor', gfx: 'staty', fot: [1, 1], kost: 1500, tid: 0, stj: 3, namn: ['Pip Statue', 'Pip-staty'], text: ['A statue of the park cat.', 'En staty av parkkatten.'], fin: 10 },

  // temadekoren (dekorB, sasong): tre saker ur samma tema intill ett åk som passar gör åkarna gladare
  piratflagga: { kat: 'dekor', gfx: 'piratflagga', fot: [1, 1], kost: 120, tid: 0, stj: 1, tema: 'pirat', namn: ['Pirate Flag', 'Piratflagga'], text: ['Pirate Cove: put it by the Pirate Ship or a water ride.', 'Piratviken: ställ den vid Piratskeppet eller ett vattenåk.'], fin: 3 },
  skattkista: { kat: 'dekor', gfx: 'skattkista', fot: [1, 1], kost: 160, tid: 0, stj: 1, tema: 'pirat', namn: ['Treasure Chest', 'Skattkista'], text: ['Pirate Cove: full of gold, but nailed down.', 'Piratviken: full av guld, men fastspikad.'], fin: 4 },
  spokgravsten: { kat: 'dekor', gfx: 'spokgravsten', fot: [1, 1], kost: 140, tid: 0, stj: 2, tema: 'spok', namn: ['Ghost Stone', 'Spöksten'], text: ['Ghost Quarter: a small ghost peeks out.', 'Spökkvarteret: ett litet spöke tittar fram.'], fin: 3 },
  kvistlykta: { kat: 'dekor', gfx: 'kvistlykta', fot: [1, 1], kost: 130, tid: 0, stj: 2, tema: 'spok', namn: ['Twig Lantern', 'Kvistlykta'], text: ['Ghost Quarter: swings and glows at night.', 'Spökkvarteret: gungar och lyser på natten.'], lampa: 3, fin: 3 },
  rymdkupol: { kat: 'dekor', gfx: 'rymdkupol', fot: [1, 1], kost: 400, tid: 0, stj: 2, tema: 'rymd', namn: ['Space Dome', 'Rymdkupol'], text: ['Space Base: glowing plants from another planet.', 'Rymdbasen: lysande växter från en annan planet.'], lampa: 2, fin: 6 },
  antenn: { kat: 'dekor', gfx: 'antenn', fot: [1, 1], kost: 250, tid: 0, stj: 2, tema: 'rymd', namn: ['Space Antenna', 'Rymdantenn'], text: ['Space Base: listens for visitors from far away.', 'Rymdbasen: lyssnar efter besökare långt bortifrån.'], fin: 4 },
  svamphus: { kat: 'dekor', gfx: 'svamphus', fot: [1, 1], kost: 220, tid: 0, stj: 1, tema: 'saga', namn: ['Toadstool House', 'Svamphus'], text: ['Fairytale Wood: someone tiny lives here.', 'Sagoskogen: någon mycket liten bor här.'], lampa: 2, fin: 5 },
  // strandens dekor (vatten.js): går att bygga hemma när målen i Solviken är klarade. Vraket står bara i Rostparken
  palm: { kat: 'dekor', gfx: 'palm', fot: [1, 1], kost: 90, tid: 0, stj: 0, scen: 'strand', namn: ['Palm Tree', 'Palm'], text: ['Sways in the sea breeze.', 'Vajar i havsbrisen.'], fin: 4 },
  parasoll: { kat: 'dekor', gfx: 'parasoll', fot: [1, 1], kost: 110, tid: 0, stj: 0, scen: 'strand', namn: ['Beach Umbrella', 'Parasoll'], text: ['A sunbed in the shade. Tired visitors rest here.', 'En solstol i skuggan. Trötta besökare vilar här.'], fin: 3, sitt: true },
  badboll: { kat: 'dekor', gfx: 'badboll', fot: [1, 1], kost: 60, tid: 0, stj: 0, scen: 'strand', namn: ['Sandcastle', 'Sandslott'], text: ['With a bucket, a spade and a beach ball.', 'Med hink, spade och badboll.'], fin: 3 },
  vrak: { kat: 'dekor', gfx: 'vrak', fot: [1, 1], kost: 0, tid: 0, stj: 0, scen: 'aldrig', namn: ['Old Wreck', 'Gammalt vrak'], text: ['A rusty horse from the old carousel.', 'En rostig häst från den gamla karusellen.'] },
  // regnet
  paraply: { kat: 'stand', tak: true, gfx: 'paraply', fot: [2, 1], kost: 900, tid: 8, stj: 1, pris: 5, sek: 1.2, ger: 'paraply', glad: 10, drag: 0.2,
    namn: ['Umbrella Stand', 'Paraplystånd'], text: ['When it rains, everyone wants one.', 'När det regnar vill alla ha ett.'] },

  // säsongens saker: går bara att bygga medan säsongen pågår, men står sedan kvar i parken (gfx/sasong.js, dekorB)
  isbana: { kat: 'ak', gfx: 'isbana', fot: [4, 3], kost: 2400, tid: 20, stj: 0, pris: 5, kap: 6, sek: 14, glad: 26, intens: 0.2, drag: 1.4, sasong: 'vinter',
    namn: ['Ice Rink', 'Isbana'], text: ['Skate round under the fairy lights.', 'Åk skridskor under ljusslingorna.'] },
  glogg: { kat: 'stand', gfx: 'glogg', fot: [2, 1], kost: 600, tid: 6, stj: 0, pris: 3, sek: 1.4, ger: 'dricka', item: 'kaffe', glad: 12, drag: 0.4, sasong: 'vinter',
    namn: ['Mulled Juice', 'Glöggstånd'], text: ['Hot spiced juice and gingerbread.', 'Varm saftglögg och pepparkakor.'] },
  julgran: { kat: 'dekor', gfx: 'julgran', fot: [1, 1], kost: 300, tid: 0, stj: 0, namn: ['Fairy-Light Tree', 'Ljusgran'], text: ['A tall tree full of lights.', 'En hög gran full av ljus.'], lampa: 3, fin: 7, sasong: 'vinter' },
  snogubbe: { kat: 'dekor', gfx: 'snogubbe', fot: [1, 1], kost: 80, tid: 0, stj: 0, namn: ['Snowman', 'Snögubbe'], text: ['Carrot nose and a warm scarf.', 'Morotsnäsa och varm halsduk.'], fin: 4, sasong: 'vinter' },
  honshus: { kat: 'dekor', gfx: 'honshus', fot: [2, 2], kost: 500, tid: 0, stj: 0, namn: ['Chicken Coop', 'Hönshus'], text: ['Three chicks pecking about.', 'Tre kycklingar som pickar.'], fin: 8, sasong: 'pask' },
  paskagg: { kat: 'dekor', gfx: 'paskagg', fot: [1, 1], kost: 120, tid: 0, stj: 0, namn: ['Easter Egg', 'Påskägg'], text: ['A big painted egg.', 'Ett stort målat ägg.'], fin: 4, sasong: 'pask' },
  paskris: { kat: 'dekor', gfx: 'paskris', fot: [1, 1], kost: 60, tid: 0, stj: 0, namn: ['Feather Twigs', 'Påskris'], text: ['Birch twigs with bright feathers.', 'Björkris med färgglada fjädrar.'], fin: 3, sasong: 'pask' },
  jordgubbar: { kat: 'stand', gfx: 'jordgubbar', fot: [2, 1], kost: 700, tid: 6, stj: 0, pris: 4, sek: 1.5, ger: 'mat', item: 'glass', glad: 13, drag: 0.45, sasong: 'midsommar',
    namn: ['Strawberry Stand', 'Jordgubbsstånd'], text: ['Strawberries and cake with cream.', 'Jordgubbar och tårta med grädde.'] },
  majstang: { kat: 'dekor', gfx: 'majstang', fot: [2, 2], kost: 600, tid: 0, stj: 0, namn: ['Maypole', 'Midsommarstång'], text: ['Flowers, ribbons and dancing.', 'Blommor, band och dans.'], fin: 9, sasong: 'midsommar' },
  godisbod: { kat: 'stand', gfx: 'godisbod', fot: [2, 1], kost: 900, tid: 8, stj: 0, pris: 4, sek: 1.5, ger: 'mat', item: 'munk', glad: 13, drag: 0.45, sasong: 'halloween',
    namn: ['Pumpkin Sweets', 'Godispumpan'], text: ['Trick or treat, straight from the pumpkin.', 'Bus eller godis, direkt ur pumpan.'] },
  haxkittel: { kat: 'dekor', tema: 'spok', gfx: 'haxkittel', fot: [1, 1], kost: 200, tid: 0, stj: 0, namn: ['Witch\'s Cauldron', 'Häxkittel'], text: ['It bubbles and glows green.', 'Den bubblar och lyser grönt.'], lampa: 2, fin: 5, sasong: 'halloween' },
  spoktrad: { kat: 'dekor', tema: 'spok', gfx: 'spoktrad', fot: [1, 1], kost: 150, tid: 0, stj: 0, namn: ['Spooky Tree', 'Spökträd'], text: ['Someone is looking out of the trunk.', 'Någon tittar ut ur stammen.'], lampa: 2, fin: 5, sasong: 'halloween' },
};
// ---------- fler parker: tre parker med egna mål, medan hemmaparken väntar ----------
// krav = målen (samma slags rader som stjärnkraven), saker = det som går att bygga där, mynt = startkassan
export const SCEN_GULD = 3, SCEN_SILVER = 5, SCEN_GEM = [0, 15, 25, 40];   // dygn för guld och silver; ädelstenar för brons, silver, guld
const SCEN_BAS = ['karusell', 'tekoppar', 'hoppborg', 'hjul', 'glass', 'dricka', 'popcorn', 'toalett', 'bank', 'korg', 'lykta', 'trad', 'blommor'];
export const SCEN = [
  { id: 'strand', stj: 1, typ: 'strand', omr: ['start', 'norr'], mynt: 6000, ikon: 'palm', namn: ['Sunny Cove', 'Solviken'],
    text: ['A beach with nothing on it but palms. Fill it with happy bathers.', 'En strand med bara palmer. Fyll den med glada badgäster.'],
    krav: [{ typ: 'ak', n: 6 }, { typ: 'vatten', n: 3 }, { typ: 'gladaN', n: 45 }],
    saker: [...SCEN_BAS, 'svanbatar', 'radiobatar', 'vattenrutschbana', 'ballongkarusell', 'ankdamm', 'ringkast', 'palm', 'parasoll', 'badboll'] },
  { id: 'gammal', stj: 2, typ: 'gammal', omr: ['start', 'ost'], mynt: 2500, ikon: 'vrak', namn: ['Rusty Acres', 'Rostparken'],
    text: ['Closed for thirty years. Mend the rides, sweep the paths and open the gate again.', 'Stängd i trettio år. Laga åken, sopa vägarna och öppna porten igen.'],
    krav: [{ typ: 'lagade', n: 6 }, { typ: 'stadat', n: 40 }, { typ: 'gaster', n: 45 }, { typ: 'glada', n: 60 }],
    saker: [...SCEN_BAS, 'kedjeflyg', 'minitag', 'ballongkarusell', 'korv', 'lyckohjul', 'solrosor', 'hack', 'buske', 'slinga'] },
  { id: 'natt', stj: 3, typ: 'ang', omr: ['start', 'vast'], mynt: 4000, natt: true, ikon: 'lykta', namn: ['Midnight Fair', 'Midnattstivolit'],
    text: ['The sun never rises here. Only the lamps show the way.', 'Här går solen aldrig upp. Bara lamporna visar vägen.'],
    krav: [{ typ: 'lampor', n: 15 }, { typ: 'gaster', n: 40 }, { typ: 'tjana', n: 8000 }],
    saker: [...SCEN_BAS, 'spokhus', 'kedjeflyg', 'radiobil', 'raketer', 'kaffe', 'korv', 'lyckohjul', 'ringkast', 'slinga', 'kvistlykta', 'pumpor', 'spokgravsten', 'klocktorn', 'fontan'] },
];
// dyra åk är billigare i de här parkerna, annars skulle ett mål ta dagar
export const scenKost = (c) => (c <= 800 ? c : Math.round(800 * Math.pow(c / 800, 0.6) / 10) * 10);
// ---------- den egna berg- och dalbanan ----------
// kost = mynt per ruta spår, hojd = extra per höjdnivå. Farten i rutor per sekund: start = ur stationen, kedja = uppför med kedja,
// minst = långsammast, g = hur mycket ett fall på en nivå ger. Biljetten = prisBas + spänningen × prisSp.
export const BANA = { kost: 50, hojd: 25, langst: 90, hogst: 5, start: 1.5, kedja: 1.7, minst: 1.6, max: 7, g: 2.6, broms: 0.985, kurvbroms: 0.96, prisBas: 2, prisSp: 1.35 };
export const BANNAMN = [['Lightning', 'Blixten'], ['Dragon\'s Tail', 'Draksvansen'], ['The Comet', 'Kometen'], ['Screamer', 'Vrålet'], ['The Whirlwind', 'Virvelvinden'], ['Thunder Hill', 'Åskbacken'],
  ['Pip\'s Express', 'Pips express'], ['The Zigzag', 'Sicksacken'], ['Moon Runner', 'Månlöparen'], ['Tummy Tickler', 'Magpirret'], ['The Wild Goose', 'Vildgåsen'], ['Golden Arrow', 'Guldpilen']];
// ---------- temaområdena ----------
export const TEMAN = [
  { id: 'pirat', namn: ['Pirate Cove', 'Piratviken'], ak: ['piratskepp', 'svanbatar', 'radiobatar', 'stockranna', 'forsranning', 'vattenrutschbana'] },
  { id: 'spok', namn: ['Ghost Quarter', 'Spökkvarteret'], ak: ['spokhus', 'labyrint', 'falltorn', 'vildamusen'] },
  { id: 'rymd', namn: ['Space Base', 'Rymdbasen'], ak: ['raketer', 'blackfisk', 'radiobil', 'kedjeflyg'] },
  { id: 'saga', namn: ['Fairytale Wood', 'Sagoskogen'], ak: ['karusell', 'tekoppar', 'drakbergbana', 'egenbana', 'ballongkarusell', 'flygmatta', 'minitag', 'hjul', 'hoppborg'] },
];
export const TEMA_ANTAL = 3, TEMA_RUTOR = 2, TEMA_GLAD = 1.2, TEMA_DRAG = 1.15;   // tre dekorer inom två rutor från åket
export const VATTEN_PRIS = 1.25;            // vattenåken ger mer när de ligger vid sjön eller dammen
// ---------- vädret ----------
// torrt = sekunder mellan skurarna, regn = hur länge det regnar. ute/inne = hur mycket oftare åk utan och med tak väljs i regnet
export const VADER = { torrt: [150, 280], regn: [40, 60], stj: 1, ute: 0.3, inne: 1.9, bod: 1.3, paraply: 6, blot: 0.25, sol: 1.25 };
// ---------- säsongerna ----------
// fran/till = [månad, dag], påsken räknas ut för varje år. Den som bygger allt ur säsongen får ädelstenar, en gång per säsong och år.
export const SASONGER = [
  { id: 'vinter', namn: ['Winter Wonderland', 'Vinterland'], ikon: 'julgran', fran: [12, 1], till: [2, 28], gem: 25, text: ['Snow has fallen over the park!', 'Snön har fallit över parken!'] },
  { id: 'pask', namn: ['Easter', 'Påsk'], ikon: 'paskagg', gem: 20, text: ['The chicks have hatched!', 'Kycklingarna har kläckts!'] },
  { id: 'midsommar', namn: ['Midsummer', 'Midsommar'], ikon: 'majstang', fran: [6, 10], till: [6, 30], gem: 20, text: ['Time to dance round the maypole!', 'Dags att dansa runt stången!'] },
  { id: 'halloween', namn: ['Halloween', 'Halloween'], ikon: 'haxkittel', fran: [10, 10], till: [11, 3], gem: 20, text: ['Something is stirring in the dark …', 'Något rör sig i mörkret …'] },
];
export const SAS = { nu: null };            // säsongens id just nu (lager.kollaSasong sätter det)
export const sasongSaker = (id) => Object.keys(KATALOG).filter((k) => KATALOG[k].sasong === id);
// ---------- parkryktet: sälj parken efter femte stjärnan och börja om med mer betalt ----------
export const RYKTE_STJ = 0.1, SALJ_START = 5000;   // +10 % för alltid per stjärna; startbeloppet växer med varje såld park
// ---------- paraden i skymningen ----------
export const PARAD = { start: 0.56, slut: 0.62, fart: 24, avst: 17, langst: 46, nara: 44, glad: 12, minst: 5 };
// ---------- forskningen ----------
// Det spelaren kan bygga från början. Allt annat (utom entrén och köpen) forskas fram i labbet: det kostar mynt och tar
// tid, och stjärnorna avgör hur långt man får forska. Klockan går även när spelet är stängt.
export const START_KAND = ['karusell', 'tekoppar', 'glass', 'dricka', 'toalett', 'popcorn', 'lyckohjul',
  'bank', 'korg', 'lykta', 'trad', 'gran', 'buske', 'blommor', 'hack'];
export const behoverForsk = (id) => !!KATALOG[id] && KATALOG[id].kat !== 'fast' && !KATALOG[id].kop && !KATALOG[id].sasong && !KATALOG[id].scen && !START_KAND.includes(id);
export const forskKost = (id) => Math.max(80, Math.round((KATALOG[id]?.kost || 0) * 0.5 / 10) * 10);
export const forskTid = (id) => { const k = KATALOG[id]?.kost || 0, s = KATALOG[id]?.stj || 0; return s === 0 ? 60 : s === 1 ? (k < 4000 ? 600 : 2700) : s === 2 ? (k < 12000 ? 7200 : 21600) : 43200; };
export const FORSK_PLATSER = [1, 1, 1, 1, 1, 2];          // så många saker man forskar på samtidigt, per antal stjärnor
export const KATEGORIER = [
  { id: 'vag', ikon: 'vag', namn: ['Paths', 'Vägar'] },
  { id: 'ak', ikon: 'ak', namn: ['Rides', 'Åk'] },
  { id: 'stand', ikon: 'stand', namn: ['Food', 'Mat'] },
  { id: 'spel', ikon: 'spel', namn: ['Games', 'Spel'] },
  { id: 'dekor', ikon: 'dekor', namn: ['Park', 'Park'] },
  { id: 'riv', ikon: 'riv', namn: ['Remove', 'Riv'], flik: ['Erase', 'Riv'] },   // flik = kortare namn under fliken
];
export const listaKat = (kat) => Object.keys(KATALOG).filter((k) => (KATALOG[k].kat === kat || (kat === 'stand' && KATALOG[k].kat === 'tjanst')) && (!KATALOG[k].sasong || KATALOG[k].sasong === SAS.nu || SAS.alla));
export const VAG_KOST = 10;
export const RIV_TILLBAKA = 0.5;          // så stor del av priset man får tillbaka när man river

// biljettpriset som spelaren väljer själv: 50–200 % av åkets vanliga pris. lust = hur mycket oftare ett billigt åk väljs
export const PRIS_STEG = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
export const PRIS_TAL = [1.0, 2.1];        // så många gånger det vanliga priset en besökare går med på (slumpas per besökare)
export const PRIS_LUST = 0.8, PRIS_MINNE = 0.6;
// ---------- besökartyperna ----------
// smak: hur gärna typen väljer ett åk efter hur fartfyllt det är (intens 0–1), och ett spel. trivs = räknas som en önskan som är uppfylld
export const TYPER = {
  barn: { namn: ['Child', 'Barn'], fler: ['Children', 'Barn'], smak: (d) => (d.kat === 'spel' ? 1.5 : d.kat !== 'ak' ? 1 : d.intens <= 0.3 ? 1.5 : d.intens >= 0.6 ? 0.4 : 0.9), vill: 'lugnt' },
  tonaring: { namn: ['Teenager', 'Tonåring'], fler: ['Teenagers', 'Tonåringar'], smak: (d) => (d.kat !== 'ak' ? 1 : d.intens >= 0.5 ? 1.7 : d.intens < 0.15 ? 0.5 : 1), vill: 'fart' },
  familj: { namn: ['Parent', 'Förälder'], fler: ['Families', 'Familjer'], smak: (d) => (d.kat === 'spel' ? 1.2 : d.kat !== 'ak' ? 1 : d.intens <= 0.4 ? 1.35 : d.intens >= 0.7 ? 0.5 : 0.9), vill: 'lugnt' },
  pensionar: { namn: ['Senior', 'Pensionär'], fler: ['Seniors', 'Pensionärer'], smak: (d) => (d.kat === 'spel' ? 0.7 : d.kat !== 'ak' ? 1 : d.intens <= 0.15 ? 1.6 : d.intens >= 0.4 ? 0.3 : 0.9), vill: 'lugnt' },
};
export const TRIVS_GRANS = 1.3;            // smaken från vilken typen räknar åket som sitt
export const VILL_PER_AK = 9;              // så många besökare per åk av rätt sort innan de önskar sig ett till
export const STAT_DAGAR = 7;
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
  maskot: { namn: ['Mascot', 'Maskot'], text: ['Hands out balloons and walks in the parade at dusk.', 'Delar ut ballonger och går i paraden i skymningen.'], kost: [800, 2400, 6000, 14000, 30000, 60000], ikon: 'maskot',
    skill: [{ id: 'charm', namn: ['Charm', 'Charm'] }, { id: 'givmild', namn: ['Generous', 'Givmild'] }] },
  jonglor: { namn: ['Juggler', 'Jonglör'], text: ['Entertains the queues, so waiting does not make visitors sad.', 'Underhåller köerna, så att ingen blir ledsen av att vänta.'], kost: [600, 1800, 5000, 12000, 26000, 52000], ikon: 'jonglor',
    skill: [{ id: 'racker', namn: ['Reach', 'Räckvidd'] }, { id: 'rolig', namn: ['Funny', 'Rolig'] }] },
};
export const PERSONAL_ORDNING = ['stadare', 'mekaniker', 'maskot', 'jonglor'];
export const JONGLOR_RUTOR = (s) => 2.5 + s * 0.5;   // räckvidden i rutor, efter färdigheten 1–5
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
export const SJALV_VANTA = 60, LAGA_AUTO_SEK = 20;   // ingen mekaniker: efter en minut lagar åket sig självt på 20 sekunder

// ---------- dygnet ----------
export const DYGN_SEK = 360;              // ett dygn i parken = 6 minuter

// ---------- parkbetyget: fem stjärnor, och vad var och en kräver ----------
// har: byggd · ak: antal åkattraktioner · byggt: allt utom vägar · gaster: besökare samtidigt · glada: andel glada (%) ·
// personal: anställd av typen · lampor: lampor i parken · omrade: köpta områden · ren: högst n skräp
export const STJ_KRAV = [
  [{ typ: 'har', id: 'glass' }, { typ: 'har', id: 'toalett' }, { typ: 'gaster', n: 12 }],
  [{ typ: 'ak', n: 4 }, { typ: 'personal', id: 'stadare', n: 1 }, { typ: 'lampor', n: 4 }, { typ: 'gaster', n: 25 }],
  [{ typ: 'ak', n: 8 }, { typ: 'personal', id: 'mekaniker', n: 1 }, { typ: 'omrade', n: 2 }, { typ: 'glada', n: 60 }],
  [{ typ: 'ak', n: 13 }, { typ: 'personal', id: 'maskot', n: 1 }, { typ: 'omrade', n: 3 }, { typ: 'gaster', n: 60 }, { typ: 'lampor', n: 12 }],
  [{ typ: 'ak', n: 18 }, { typ: 'omrade', n: 4 }, { typ: 'glada', n: 75 }, { typ: 'gaster', n: 90 }],
];
export const STJ_BELONING = [{ gem: 10, mynt: 300 }, { gem: 15, mynt: 1000 }, { gem: 20, mynt: 3000 }, { gem: 25, mynt: 8000 }, { gem: 40, mynt: 20000 }];

// ---------- kassan, fyrverkeriet och tiden borta ----------
export const GILLA_MYNT = 50;               // när en vän gillar parken: mynt, gånger parkens storlek
export const BORTA_MAX_H = 8;
export const BORTA_F = 0.032;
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
export const UPPDRAG_START = { typ: 'bygg', text: ['Build {0} things in your park', 'Bygg {0} saker i din park'], n: () => 3 };
export const UPPDRAG_GEM = 5, UPPDRAG_ALLA_GEM = 10;

// ---------- dagens gåva (sju dagar, sedan börjar det om) ----------
export const GAVOR = [
  { mynt: 150 }, { mynt: 250 }, { mynt: 400, gem: 5 }, { mynt: 600 }, { mynt: 800, gem: 10, stor: true }, { mynt: 1200 }, { mynt: 2500, gem: 20, stor: true },
];

// ---------- köpen i App Store (usd = reservpris när App Store inte svarar) ----------
export const KOP = {
  startpaket: { namn: ['Grand Opening Pack', 'Invigningspaketet'], text: ['150 gems, a golden Ferris wheel and double income for 24 hours.', '150 ädelstenar, ett guldpariserhjul och dubbel inkomst i 24 timmar.'], usd: '$1.99', gem: 150 },
  ficka: { namn: ['Gem Pouch', 'Ädelstensficka'], text: ['80 gems to finish builds right away.', '80 ädelstenar som gör byggen klara direkt.'], usd: '$0.99', forbruk: true, gem: 80 },
  drake: { namn: ['Dragon Coaster', 'Drakbergbanan'], text: ['Your own dragon coaster with its own roar. +25% happiness.', 'En egen drakbergbana med eget vrål. +25 % glädje.'], usd: '$3.99' },
  guldkassa: { namn: ['Golden Till', 'Guldkassan'], text: ['Double ticket income forever, also while you are away.', 'Dubbel biljettinkomst för alltid, även när du är borta.'], usd: '$5.99' },
  sasongspass: { namn: ['Season Pass', 'Säsongspasset'], text: ['Build every season\'s things all year round, four golden decorations and double season gems. Forever.', 'Bygg alla säsongers saker året om, fyra guldpynt och dubbla säsongsädelstenar. För alltid.'], usd: '$3.99' },
  valv: { namn: ['Gem Vault', 'Ädelstensvalvet'], text: ['1,200 gems.', '1 200 ädelstenar.'], usd: '$9.99', forbruk: true, gem: 1200 },
  mogul: { namn: ['Park Mogul', 'Parkmogulen'], text: ['Everything: Golden Till, Dragon Coaster, 1,500 gems, all land open (star goals stay), golden decorations, a golden carousel and staff in gold.', 'Allt: Guldkassan, Drakbergbanan, 1 500 ädelstenar, all mark öppen (stjärnkraven är kvar), guldpynt, guldkarusell och personal i guld.'], usd: '$24.99', gem: 1500, basta: true },
};
export const KOPORDNING = ['startpaket', 'mogul', 'guldkassa', 'drake', 'sasongspass', 'valv', 'ficka'];
export const MOGUL_TIMMAR = 48, MOGUL_BONUS = 300;   // köper man Parkmogulen inom 48 h från stjärna 3 följer extra ädelstenar med
// ---------- vad ädelstenarna räcker till, utöver att skynda på byggen ----------
export const FYR_GEM = 10, SOK_GEM = 5, VIP_GEM = 25, VIP_SEK = 240, VIP_LOCK = 1.6, VIP_DRICKS_MIN = 8, VIP_DRICKS = 300;   // kändisen ger så många minuters inkomst direkt (minst VIP_DRICKS × stjärnskalan)
export const guldPris = (id) => { const k = KATALOG[id].kost || 420000; return k <= 6400 ? 50 : k <= 32000 ? 100 : k <= 110000 ? 150 : 200; };   // guldutseendet för alla åk av en sort, för alltid
export const kanGuld = (id) => KATALOG[id]?.kat === 'ak' && id !== 'egenbana' && !KATALOG[id].sasong;
// guldpyntet: samma motiv i guld. Parkmogulens och Säsongspassets egna saker
for (const [id, fran, kop, kost, namn, text] of [
  ['guldstaty', 'staty', 'mogul', 1500, ['Golden Pip Statue', 'Guldstaty av Pip'], ['Only in a Park Mogul\'s park.', 'Finns bara i en Parkmoguls park.']],
  ['guldfontan', 'fontan', 'mogul', 1200, ['Golden Fountain', 'Guldfontän'], ['Shines day and night.', 'Glänser både dag och natt.']],
  ['guldlykta', 'lykta', 'mogul', 120, ['Golden Lamp Post', 'Guldlykta'], ['Lights up the paths in style.', 'Lyser upp vägarna med stil.']],
  ['guldhast', 'hastskulptur', 'mogul', 900, ['Golden Horse', 'Guldhäst'], ['A golden carousel horse.', 'En karusellhäst av guld.']],
  ['guldgran', 'julgran', 'sasongspass', 400, ['Golden Fairy-Light Tree', 'Guldgran'], ['Comes with the Season Pass.', 'Följer med Säsongspasset.']],
  ['guldagg', 'paskagg', 'sasongspass', 200, ['Golden Egg', 'Guldägg'], ['Comes with the Season Pass.', 'Följer med Säsongspasset.']],
  ['guldstang', 'majstang', 'sasongspass', 700, ['Golden Maypole', 'Guldstång'], ['Comes with the Season Pass.', 'Följer med Säsongspasset.']],
  ['guldpumpor', 'pumpor', 'sasongspass', 150, ['Golden Pumpkins', 'Guldpumpor'], ['Comes with the Season Pass.', 'Följer med Säsongspasset.']],
]) { KATALOG[id] = { ...KATALOG[fran], kost, stj: 0, namn, text, kop, guld: true, fin: (KATALOG[fran].fin || 1) + 1 }; delete KATALOG[id].sasong; delete KATALOG[id].tema; }
export const BANK_GEM = 150;              // en extra forskningsbänk för alltid, köps med ädelstenar
export const GEM_POT = 0.7;                // ädelstenar som gör ett bygge klart: minuterna upphöjt till detta (lång väntan kostar mindre per minut)
