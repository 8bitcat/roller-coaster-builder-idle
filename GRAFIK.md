# Grafiken i den fria parken – kontraktet mellan motorn och ritmodulerna

Spelet byggs om (branch `fri-park`, Carl 2026-12-21). Det har en entré, och spelaren lägger själv ut vägar, attraktioner, stånd, spel, bänkar, papperskorgar, lyktor och träd på ett rutnät, som i RollerCoaster Tycoon. Besökarna har behov, skräpar ner och vill ha toaletter. Attraktionerna går sönder. Spelaren anställer städare, mekaniker och maskotar i dräkt som delar ut ballonger. Dygnet växlar mellan dag och natt, och på natten lyser lamporna fint.

**Stil: Drömgården-stilen.** Läs `D:\GamesProjects\grafikstilar\dromgarden\README.md` och titta på bilderna i
`D:\GamesProjects\grafikstilar\dromgarden\bilder\` (särskilt `1-oversikt.png`, `6-byggnader.png`, `7-mark.png` och
`3-figurer.png`) innan du ritar. Kärnan:
- Allt ritas i kod med `window.ARK` (`js/kit.js`): `ARK.Pix(w,h)`, `P.rect/px/linje/ellips/dither`, `P.kontur()` (sel-out), `P.canvas()`. Inga bildfiler, ingen canvas-text i grafiken, inga gradienter och ingen utjämning.
- 1 bildpunkt = 1 punkt på duken. Motorn skalar hela duken med heltal. En ruta = 16 bildpunkter. Rita på hela punkter (`Math.round`).
- Ljuset kommer uppifrån vänster. Varje material har en ramp med 3–5 toner (`js/gfx/hjalp.js` → `R`). Ytorna är platta, med en ljus kant, en skuggkant och 1–3 små detaljer.
- Konturen är sel-out (`P.kontur()`), aldrig svart. Marken har ingen kontur. Allt som står på marken får en markskugga (`markskugga()` eller `P.skugga()`), ritad före föremålet.
- Varmt: gräddvitt `#fff8ec` i stället för vitt, bruna skuggor och gult-grönt gräs.
- Vyn är Drömgårdens: marken ses rakt uppifrån och det som står på marken ses snett framifrån (fasaden syns, taket syns ovanifrån). Höga saker sticker upp över sin fotyta (`hojd`).

## Filerna

| Modul | Innehåll | Ritas av |
|---|---|---|
| `js/gfx/hjalp.js` | ramper `R`, `HUD`, `bildAv` (cache med kontur), `lagg`, `ruta`, `lada`, `markskugga`, `punkt` | motorn (klar) |
| `js/natt.js` | himlens ton, `nattTon`, `glod` (ljuspölar) | motorn (klar) |
| `js/gfx/mark.js` | gräs, väg (autotile), skog runt parken, mark som inte är köpt, staket, entrén, menyikoner | Fable 1 |
| `js/gfx/dekor.js` | bänk, papperskorg, lyktstolpe, träd, buskar, blommor, fontän, damm, flaggstång, ljusslinga | Fable 1 |
| `js/gfx/akA.js` | karusell, tekoppar, pariserhjul, kedjekarusell, fritt fall-torn | Fable 2 |
| `js/gfx/akB.js` | radiobilar, piratskepp, spökhus, berg- och dalbana, stockränna, drakbergbana | Fable 3 |
| `js/gfx/stand.js` | glass, popcorn, sockervadd, korv, dricka, ballonger, lyckohjul, ringkast, ankdamm, burkkastning, slå-på-klockan, toaletter | Fable 4 |
| `js/gfx/folk.js` | besökarna, städare, mekaniker, maskotar, Pip, skräp, pratbubblor, effekter, byggställning | Fable 5 |

Varje modul är en ES-modul som bara importerar från `./hjalp.js` (och använder `window.ARK`). Den får inte importera motorn.

## SPRITES – allt som står på kartan (`dekor`, `akA`, `akB`, `stand`, entrén i `mark`)

```js
export const SPRITES = {
  karusell: {
    fot: [3, 3],          // fotyta i rutor (bredd, djup)
    hojd: 22,             // hur många bildpunkter motivet högst sticker upp ovanför fotytans överkant
    rita(g, x, y, t, L),  // dagsbilden. (x, y) = fotytans övre vänstra hörn på duken, i bildpunkter
    lampor(g, x, y, t, L),// valfri: det som själv lyser (tända glödlampor, fönster, neon). Ritas ovanpå mörkret, bara när L.natt > 0
    ljus(t, L),           // valfri: ljuspölar [[dx, dy, radie, 0xRRGGBB, styrka?], …] relativt (x, y)
    ikon(),               // 24 × 24 canvas för byggmenyn (motivet i liten skala, med kontur, ingen bakgrund)
  },
};
```

- `g` är en `CanvasRenderingContext2D` utan utjämning. Rita med `g.drawImage` av cachade bilder (`bildAv`) och några få punkter (`punkt`) för det som rör sig. Bygg inte nya Pix-buffertar varje bildruta: cacha bildrutorna (t.ex. 8–16 vinklar för en snurrande karusell).
- Motivet ritas inom fotytan och högst `hojd` punkter ovanför. Det får sticka ut högst 4 punkter åt sidorna (för konturen och skuggan). Fotytans nedre kant ligger på marken. Besökare som står på vägen nedanför ska synas framför motivet.
- **`L` (läget):**
  - `kor` 0/1: attraktionen kör en tur just nu (snurrar, åker). 0 = står still och väntar på åkare (rörelsen stannar, lamporna lyser ändå).
  - `fas` 0–1: hur långt turen har kommit (för vagnar som åker ett varv, båten som gungar upp och ner, tornet som faller).
  - `trasig` true/false: står stilla och lutar lite, en lucka är öppen eller ett hjul ligger bredvid. Motorn ritar själv rök och verktygsskylt ovanpå.
  - `natt` 0–1: hur mörkt det är. Lampor lyser i `lampor()` när natt > 0.
  - `akare` 0–8: hur många åkare som sitter i (rita små huvuden i vagnarna/kopparna/gondolerna när det går).
  - `niva` 1–10: attraktionens nivå (behöver inte synas, men gärna en extra flagga eller fler lampor från nivå 5).
  - `fro`: ett heltal för variation (trädens form, blommornas färg).
  - `full` (papperskorg): true = full, med skräp som sticker upp.
- **Natten:** motorn gör hela duken mörkblå (multiply) och lägger sedan på `ljus()` och till sist `lampor()`. En nöjespark ska vara SAGOLIK på natten: glödlampor runt karusellens tak, längs pariserhjulets ekrar, i stånds markiser och skyltar, varmgula fönster i spökhuset, lyktor med gula pölar på vägen. Lampor ritas som 1–2 punkter i `R.lampaPa`, gärna blinkande i följd (`t`). På dagen ritas samma lampor släckta i `R.lampaAv` i `rita()`.
- **Animation:** 4–16 bildrutor per rörelse, 8–12 bilder/s för små rörelser. Snurr följer `t` (vinkel = t × fart) när `kor` = 1.

## mark.js

```js
export const MARK = {
  gras(g, x, y, tx, ty),            // en gräsruta 16 × 16. Variant ur ARK.hash(tx, ty). Inga synliga rutkanter.
  vag(g, x, y, mask, tx, ty),       // en vägruta. mask = bitar för grannar som också är väg: 1 = upp, 2 = höger, 4 = ner, 8 = vänster.
                                    // Vägen är plattsatt (varm sten eller tegel) med en kantsten mot gräset där grannen saknas.
  skog(g, x, y, tx, ty, t),         // tät skog utanför kartan (trädkronor, ingen kontur mot nästa skogsruta)
  ejKopt(g, x, y, tx, ty),          // mark som går att köpa: gräset lite mörkare och glesare, med små pinnar och snöre i kanten ritas av motorn
  staket(g, x, y, sida),            // staket på en kant av en ruta: 'n', 'o', 's', 'v' (parkens gräns mot ej köpt mark)
  saljskylt(g, x, y),               // en liten «Till salu»-skylt (utan text: en skylt med ett myntmärke)
  ko(g, x, y, mask, tx, ty),        // en ruta köfålla (gatsten i varmgrå sten). mask som för vag(): 1 upp, 2 höger, 4 ner, 8 vänster = sidan är ÖPPEN
                                    // (nästa del av kön, attraktionens ingång eller gångvägen där kön börjar). Stängda sidor får stolpar med
                                    // mässingsknopp och rött rep. Allt ritas inom rutan, och rutan fyller hela sin yta (inget gräs behövs under).
  koPil(g, x, y, t),                // gräddvit pil uppåt på körutan närmast attraktionen. (x, y) = rutans övre vänstra hörn. Guppar 1 punkt med t.
  ingenKo(g, x, y, t),              // rund varningsskylt 17 × 17 (en gäst i röd ring med streck över): hit kan ingen gäst gå och köa.
                                    // (x, y) = skyltens MITT. Pulserar en gång i sekunden. Ritas överst av motorn.
};
export const SPRITES = { entre: { fot: [5, 2], hojd: 34, … } };   // parkens enda entré: en portal med biljettkurar
export const MENY = { vag, ak, stand, spel, dekor, personal, riv, flytta };   // funktioner som ger 16 × 16 canvas
export function galleri(g, t, o) {}   // valfri: egen visning i galleriet (vägarnas alla 16 maskar osv.)
```

Entrén: en portal i trä och tegel med en rundad skylt, flaggor, glödlampor och två små biljettkurar. Vägen går in i mitten (rutan x = 2 i fotytan är öppen och ska ha väg under sig). Besökarna kommer nerifrån.

## folk.js

```js
export const FOLK = {
  HOJD: 18,                          // en vuxen besökares höjd i bildpunkter (barn ca 14)
  gast(g, x, y, t, L),               // en besökare. (x, y) = fötternas mitt på marken. Ritar själv sin markskugga.
  personal(g, x, y, t, typ, L),      // typ: 'stadare' | 'mekaniker'
  maskot(g, x, y, t, typ, L),        // typ: 'bjorn' | 'kanin' | 'katt' (dräktfigurer ca 14 × 24 med ett knippe ballonger)
  pip(g, x, y, t, L),                // parkkatten Pip med blå keps (guiden), ca 14 × 20
  pipPortratt(),                     // 32 × 32 canvas: Pips ansikte för guidens pratbubbla
  skrap(g, x, y, typ),               // skräp på vägen: 'papper' | 'burk' | 'glass' | 'strut'
  bubbla(g, x, y, ikon),             // pratbubbla ovanför en figur, (x, y) = bubblans spets nertill.
                                     // ikon: 'hunger' 'torst' 'wc' 'glad' 'arg' 'trott' 'yr' 'hjarta' 'pengar' 'ballong' 'ledsen' 'kart'
  rok(g, x, y, t),                   // rökpuffar från en trasig attraktion
  verktyg(g, x, y, t),               // en blinkande skylt med skiftnyckel över en trasig attraktion
  ballongFlyg(g, x, y, t, farg),     // en ballong som flyger iväg (farg 0–5)
  bygge(g, x, y, w, h, t, del),      // byggställning över en fotyta w × h rutor medan något byggs, del 0–1
  stjarnor(g, x, y, t),              // glittrande stjärnor (något nytt har öppnat)
};
export function galleri(g, t, o) {}  // egen visning: alla utseenden, riktningar, gång, saker i handen, personal, bubblor
```

**L för figurerna:** `fro` (heltal, ger utseendet: hud, hår, tröja, byxor, barn eller vuxen), `dir` 0 ner (mot kameran) · 1 upp · 2 vänster · 3 höger, `gar` true/false (gångcykel ur `t`), `item` null · 'glass' · 'popcorn' · 'sockervadd' · 'korv' · 'dricka' · 'nalle' · 'ballong', `ballong` 0–5 (ballongens färg), `gron` 0–1 (lite grön i ansiktet efter en snurrig tur), `sitter` (sitter på en bänk, ritas 3 punkter lägre), `handling` 'sopar' · 'lagar' · 'vinkar' · 'ger' (maskoten räcker fram en ballong) · 'tommer' (städaren tömmer papperskorgen), `natt` 0–1.

Besökarna ska vara många och olika: minst 5 hudtoner, 6 hårfärger, 4 frisyrer, 8 tröjfärger, 5 byxfärger, kepsar och hattar, barn och vuxna. Ballongen svävar på ett snöre ovanför handen och gungar lite. Städaren har grön overall och kvast, mekanikern blå overall, keps och skiftnyckel. Maskotarna är runda, gosiga dräkter med stora huvuden. Pip är en orange katt i blå keps.

## Lista över allt som ska ritas (id, fotyta, ungefärlig höjd)

**dekor.js:** `bank` 1×1 (bänk sedd framifrån, besökare sitter på den), `korg` 1×1 (papperskorg, `L.full`), `lykta` 1×1 h28 (lyktstolpe, gul pöl på natten), `trad` 1×1 h22 (lövträd, variant ur `fro`), `gran` 1×1 h24, `korsbar` 1×1 h22 (blommande körsbärsträd), `buske` 1×1, `blommor` 1×1 (rabatt, färg ur `fro`), `fontan` 2×2 h12 (animerat vatten, upplyst på natten), `damm` 2×2 (liten damm med näckrosor och en anka), `flagga` 1×1 h30 (flaggstång med vimpel som fladdrar), `slinga` 1×1 h18 (två stolpar med en ljusslinga emellan, färgade lampor på natten), `staty` 1×1 h20 (en liten staty av Pip).

**akA.js:** `karusell` 3×3 h22 (hästar som går upp och ner, randigt tak med glödlampor), `tekoppar` 3×3 h8 (fyra–sex koppar som snurrar på en platta), `hjul` 3×2 h56 (pariserhjul med 8 gondoler som hänger rakt nedåt), `kedjeflyg` 3×3 h30 (kedjekarusell: sätena flyger ut när den snurrar fort), `falltorn` 2×2 h80 (tornet där en ring med säten åker upp långsamt och faller, `fas`).

**akB.js:** `radiobil` 4×3 h14 (golv med tak och stolpar, 5–6 små bilar som kör runt och krockar, gnistor i taket), `piratskepp` 4×2 h36 (skeppet gungar fram och tillbaka mellan två A-ramar), `spokhus` 3×3 h30 (lite läskigt men gulligt hus, ett spöke som tittar ut, fönster som lyser på natten), `bergbana` 6×4 h30 (en liten berg- och dalbana: en färdig bana med backar och en kurva, ett tåg med 3 vagnar som åker runt efter `fas`), `stockranna` 5×4 h26 (en ränna med vatten, en backe och ett plask; en stock-båt följer `fas`), `drakbergbana` 6×4 h36 (köpet: en grön drake vars kropp är banan, tåget åker genom den, rök ur näsan).

**stand.js:** alla stånd är 2×1 med en kiosk, markis och disk mot vägen nedanför, utom `klocka` 1×1. `glass` (glasstrutar på taket), `popcorn` (popcornvagn), `sockervadd` (rosa moln), `korv` (korvkiosk), `dricka` (lemonad/läsk med citron), `ballongstand` (ett knippe ballonger som gungar), `lyckohjul` (ett stort färgat hjul som snurrar, priser på hyllor), `ringkast` (flaskor på hyllor och ringar), `ankdamm` (gula ankor som flyter runt i en liten bassäng), `burkkast` (pyramider av burkar och bollar), `klocka` 1×1 h40 (slå-på-klockan: en hög stolpe med skala och klocka i toppen, en puck åker upp efter `fas`), `toalett` 2×1 (ett litet hus med två dörrar och skyltar). Markiser och skyltar har glödlampor som tänds på natten.

## Kolla ditt arbete

`node tools/galleri.mjs <modul> [frågesträng] [namn]` tar en skärmbild av galleriet (`tools/galleri.html`): varje motiv i flera bildrutor på dagen, samma på natten och sist trasigt. Öppna bilden med Read och jämför sida vid sida med Drömgården-bilderna. Exempel:
- `node tools/galleri.mjs akA` → `shots/galleri-akA.png`
- `node tools/galleri.mjs akA "bara=hjul&ramar=8&dt=0.15&skala=4" hjul`
- `node tools/galleri.mjs folk "w=420&h=360"` (folk och mark kan ha en egen `galleri()`)

Ingen modul får ge fel i konsolen. Kör galleriet tills det ser rätt ut både på dagen och på natten.
