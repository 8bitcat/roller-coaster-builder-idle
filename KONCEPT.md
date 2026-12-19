# Roller Coaster Builder: Idle

*Tycoon (nöjespark)* · koncept k-202612191621-1 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-19 23:49:55

> Bygg upp en sliten nöjespark på en pir till kustens finaste nöjesstad, med hundratals små pixelbesökare som köar, skriker i bergbanan och tappar glassen.

Du ärver Brightpier, en rostig nöjespark längst ut på en pir där bara en karusell fortfarande snurrar. Som parkchef bygger du åkattraktioner, stånd och stigar, anställer sopare och mekaniker och öppnar nya zoner: Skogsdalen, Spökkullen och Rymdhamnen. Parkkatten Pip i blå keps delar ut uppdragen.

## Namn och sökord
Undertitel: **Build coasters & idle rides**. Hette tidigare Theme Park Tycoon: Pixel Rides. «Roller Coaster Builder: Idle» innehåller sökordet «roller coaster»: de tio första träffarna i App Store har 338 k betyg tillsammans, och 1 av dem har över 100 000. Det ger 53 poäng, mot 46 för «Theme Park Tycoon: Pixel Rides».

Sökord: theme park, tycoon, amusement park, roller coaster, idle tycoon, park builder, carnival, fun park

## Grafikstilen (jämförelse, 1–5)
- pixel: genre 5, målgrupp 4, sticker ut 5, bygga 5 = **19** – Idle-tycoon med hundratals små besökare som köar, åker och tappar glassen passar 2×2-pixlar i Drömgården-stilen, och kit.js ritar många små figurer och animerade attraktioner snabbast.
- low poly: genre 4, målgrupp 4, sticker ut 2, bygga 3 = **13** – Ger en 3D-känsla av parken, men Hyper Roller Coaster och Idle Roller Coaster ser redan ut så, och varje attraktion och besökare kräver en egen Blender-modell.
- 3D (three.js): genre 4, målgrupp 4, sticker ut 1, bygga 1 = **10** – Riktig 3D är det de flesta i topp 10 redan har (RollerCoaster Tycoon Touch, Ultimate Coaster), och den kostar mest att bygga för ett idle-spel som inte behöver fysik eller fri kamera.

## Så spelas det
- Du öppnar appen och kassan har samlat in biljettpengar medan du var borta.
- Du ser att kön till karusellen är lång och bygger en tekopp bredvid.
- Du drar en ny stig till glasståndet så att de hungriga besökarna hittar dit.
- Du uppgraderar bergbanan till nivå 3: vagnarna går fortare och fler skriker av glädje.
- Du klarar Pips uppdrag «50 glada besökare samtidigt» och får en stjärna.
- Parken når 3 stjärnor och Spökkullen kommer fram ur dimman på pirkartan.
- Innan du stänger appen tänder du kvällens fyrverkeri för dubbel inkomst en timme.

## Kärnloop
- Bygg eller uppgradera en åkattraktion
- Besökarna köar, åker och betalar biljett
- Samla mynt och höj parkbetyget
- Lås upp nästa åkattraktion eller zon

## Huvudskärmen (skiss)
```
*3.4    12450 mynt  38G  [=]
+----------------------------+
|  ^^^^ BERGBANA   (O) HJUL  |
| /    ^^^^         |        |
| o o o o KO->  [GLASS] [WC] |
|  ....stig.......stig....   |
| [KARUSELL]  o  [TOMBOLA]   |
|  o   ....stig....   o      |
| NASTA: Spokkullen 3*  8/10 |
| [ENTRE]  +24/s   ko: 18    |
+----------------------------+
|BYGG|PERSONAL|BUTIK|UPPDRAG |
```

## Progression
Parkbetyget (1–5 stjärnor per zon) syns överst och visar exakt vad nästa stjärna kräver, till exempel «8/10 glada besökare, 1 toalett till». Varje stjärna låser upp nya åkattraktioner, och 3 stjärnor öppnar nästa zon på pirkartan (Piren → Skogsdalen → Spökkullen → Rymdhamnen → Kristallviken). Den låsta zonen syns i dimma med sin finaste attraktion synlig.

## Skäl att komma tillbaka
- Kassan samlar biljettpengar i upp till 8 timmar medan du är borta
- Pips dagliga parkuppdrag och en förlåtande streak med en gåva per dag
- Veckans tema (Halloweenkväll, Sommarfestival) med en tillfällig åkattraktion att samla

## Notiser
- Lokal: «Kassan är full! 8 timmars biljetter väntar i Brightpier.»
- Lokal: «Bergbanan har gått sönder och besökarna ropar efter mekanikern.»
- Server: «Din vän Alva öppnade just Spökkullen. Gå och kika på hennes park!»

## Pengar och drivkrafter
**Kroken** (de första 30 sekunderna: vad får spelaren att börja och fastna): Under de första 30 sekunderna står spelaren på en grå pir där en enda karusell gnisslar. Pip pekar på knappen Bygg, och efter ett tryck står ett glasstånd där. Direkt kommer tio små besökare springande, köar och betalar, och mynten klingar upp i kassan. Nästa attraktion, en tekopp, kostar nästan exakt det man just tjänat.

**Loopen** (kärnloopen och varför man spelar en runda till): Spelaren bygger, ser besökarna åka och betala och lägger mynten på nästa uppgradering. Stjärnmätaren överst visar alltid vad som fattas (8/10 glada besökare), och en uppgradering är nästan alltid bara några sekunders inkomst bort.

**Återkomsten** (varför man kommer tillbaka i morgon): Kassan fylls i upp till 8 timmar, och en notis säger till när den är full. Pip ger tre nya parkuppdrag varje dag, streaken ger en gåva per dag och en missad dag förlåts en gång i veckan. Veckans tema tar med en tillfällig attraktion till samlingen.

**Så tjänar vi pengar** (köpen, priserna och modellen): Köp i appen utan annonser: Invigningspaketet 19 kr, Ädelstensficka 12 kr, Drakbergbanan 39 kr, Guldkassan 59 kr, Ädelstensvalvet 99 kr och Parkmogulen 249 kr för allt.

**Varför man köper** (vad som får spelaren att vilja köpa, och i vilket ögonblick köpet erbjuds): Köpen dyker upp när spelaren vill något just då. Guldkassan erbjuds första gången kassan blir full, och Drakbergbanan när Skogsdalen öppnas och den syns på kartan. Ädelstensfickan visas när ett bygge har några minuter kvar och Invigningspaketet efter första stjärnan.

**Längre fram med köp** (hur köpen tar spelaren längre fram utan att det blir orättvist): Köpen ger fart (dubbel inkomst, klara byggen) och utseende (guldhjul, uniformer). Stjärnkraven för attraktionerna är alltid kvar, så ingen hoppar över själva spelet. Alla zoner och nästan alla attraktioner nås gratis med mynt.

## Så får vi folk att betala
Spelet är gratis. Intäkten kommer från ädelstenar som gör byggen klara fortare och köper specialattraktioner, och från permanenta uppgraderingar. Spelaren vill betala när en ny zon nästan är upplåst eller när kassan fylls så fort att dubbel inkomst känns värd pengarna.

- Invigningspaketet (19 kr): 150 ädelstenar, ett guldpariserhjul och dubbel inkomst i 24 timmar – erbjuds: En gång efter första stjärnan, från session 3, och det gäller i 72 timmar
- Ädelstensficka (12 kr): 80 ädelstenar – erbjuds: I butiken och när ett bygge har under 10 minuter kvar
- Guldkassan (59 kr): Dubbel biljettinkomst för alltid, även när du är borta – erbjuds: I butiken och första gången kassan blir full
- Drakbergbanan (39 kr): En egen åkattraktion med eget ljud och +25 % glädje i zonen – erbjuds: På pirkartan när Skogsdalen öppnas
- Ädelstensvalvet (99 kr): 1 200 ädelstenar – erbjuds: I butiken
- Parkmogulen (249 kr): Allt ovan, alla fem zoner öppna direkt (stjärnkraven för attraktionerna är kvar), unika dekorationer och personaluniformer – erbjuds: I butiken, som jämförelse överst i listan

Första erbjudandet: Invigningspaketet visas efter första stjärnan, tidigast i session 3.. Spelet har inga annonser och varje zon och attraktion går att nå med mynt och tid. Köpen gör det snabbare och vackrare men behövs aldrig.

## Stil
Grafikstil: **pixel** – Alla stora titlar på «roller coaster» är 3D eller low poly, så en varm pixelpark på en pir sticker ut direkt i sökresultatet och passar ändå tycoon-genrens charm med många små besökare. Den går också snabbast att bygga, eftersom figurer, attraktioner och skyltar ritas i kod med kit.js som vi redan har. (pixelstilen: C:\Users\palss\.claude\rules\pixelstil.md)

Drömgården-stilen: 2×2-pixlar, ljus uppifrån vänster, sel-out-kontur och en varm palett. Pir av plankor snett uppifrån med hav och måsar runt om. Besökarna är 8×12 bildpunkter i olika kläder och köar, vinkar, äter glass och blir lite gröna efter Tekoppen. Animerade attraktioner: karusell med hästar, pariserhjul, bergbana med vagnar, tekoppar, spökhus och rymdraket. Stånd för glass, popcorn, sockervadd och tombola. Parkkatten Pip har blå keps. Menyerna ser ut som biljettskyltar och träskyltar med glödlampor.

Palett: #3a2230, #c4623a, #fff1d6, #f2b134, #3fa7a0

## Ljud
ACE-Step gör glad positivmusik per zon: dragspel och vals på piren, orgel på Spökkullen och syntslingor i Rymdhamnen, plus ett lugnare kvällsläge. Stable Audio gör skrik i bergbanan, plingande kassa, surr från glödlampor, fyrverkerier och måsar.

## Motor
Tycoonmotorn i Pizzeria Tycoon: Pixel Pizza (rutnät, placering, kunder som hittar vägen, inkomst medan man är borta), med kit.js och figurerna från Farm Dreams

## Konkurrensen i App Store (App Store-data)
- Idle Miner Tycoon clicker game (Kolibri Games GmbH): 870232 betyg, 4.7★, Free
- Egg, Inc. (Auxbrain, Inc.): 563954 betyg, 4.8★, Free
- Weed Inc: Idle Tycoon (Metamoki Inc.): 237473 betyg, 4.8★, Free
- Idle Theme Park - Tycoon Game (Codigames SL): 159420 betyg, 4.6★, Free
- Idle Supermarket Tycoon - Shop (Codigames SL): 149530 betyg, 4.6★, Free

## Risker
- Andra spel heter också «Theme Park Tycoon», så det kan bli trångt i sökningen
- Hundratals besökare som letar väg kan bli tungt i webbvyn på äldre iPhones
- Varje åkattraktion behöver många animationsbilder, vilket tar tid att rita

## Varför
Det är Carls favoritgenre (tycoon), byggt på en motor som redan fungerar, i ett tema som söks mycket och i en pixelstil som sticker ut bland 3D-parkerna. Pengarna går dessutom tydligt att se i kassan.

Konceptsidan med bilder: tornet → Studio → Öppna sidan
