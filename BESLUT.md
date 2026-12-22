# BESLUT – Roller Coaster Builder: Idle

Rekommenderade val som togs utan att fråga (uppdraget 2026-12-19: «fråga inte Carl, ta de rekommenderade valen»). En rad per beslut.

- 2026-12-19 Namnet «Roller Coaster Builder: Idle» var ledigt och är reserverat i App Store Connect (Apple ID 6849683093, bundle io.eightbitcat.rollercoasterbuilderidle, App ID B3HAQNB4V8). DSA satt.
- 2026-12-19 Grund: infrastrukturen kopieras från Roller Coaster Builder: Idle (Capacitor, canvas, kit.js, stats8, Fler spel, kompisserver, självuppdatering, StoreKit, 15 språk, bygget i WSL), som gick hela vägen till inskick i dag och själv bygger på Pixel Pizza-motorn. Spelet, grafiken, figurerna och texterna görs nya för nöjesparken på piren.
- 2026-12-19 Grafikstil: pixel enligt konceptet (19 poäng mot 13 för low poly), alltså Drömgården-stilen med kit.js, 2×2-pixlar överallt.
- 2026-12-20: Fasta tomter (10 per zon + veckans tematomt + drakens tomt) i stället för fritt stigritande. Konceptets «dra en ny stig» blev «öppna nästa rad tomter». Det är enklare att trycka på i telefonen och lättare att lära ut i guiden.
- 2026-12-20: Zonerna är egna kartor (Pirkartan). De zoner man inte står i tjänar 25 % passivt.
- 2026-12-20: Tekopparna kostar 70 mynt (inte 110) och fler besökare kommer i början, så att guidens tjäna-steg tar cirka 25 s.
- 2026-12-20: Musik och ljud i 1.0 är spelets egen syntes (en slinga per zon, egna effekter för skrik, plask, drakvrål och fyrverkeri), samma val som Car Wash. Hela GPU-kön stod pausad 20 dec, så AI-ljud (ACE-Step/Stable Audio) läggs i kön när den öppnar och kommer som självuppdatering.

## 2026-12-20 – 1.0 (2) inskickad
- Likhetskollen mot Car Wash låg på 40 %. Jag skrev om skärmens ritkod (markis, biljettrubriker, nitar), ikonerna, ljudet (positivvals i 3/4), språkfilen och guidens ritning (tivolilampor runt knappen). Nu 29 %. Typsnittet (font.js) är studions gemensamma och fick stå kvar.
- Guidens skylt ritas utan markis, eftersom markisen täckte första textraden.
- 6,5"-bilder laddas inte upp: 6,9" och iPad 13" räcker, Apple skalar ner.
- Rekommenderat val: inskick med AFTER_APPROVAL och alla sex köp i samma reviewSubmission (d8a3e833). Namnet behålls (inte med i NAMNVAL.md).

## 2026-12-21 – Den fria parken (gren fri-park, inte släppt)
- Carl bad om en egen parkbyggare: en ingång, fri väg och fria attraktioner i stället för fasta tomter och zoner. Det ersätter besluten 20 dec om fasta tomter och zonkartor.
- Byggs på grenen `fri-park` så att 1.0 (2) hos App Review och master inte rörs. Släpps som nästa version (nytt bygge, eftersom motorn är ny).
- Karta 32×40 rutor med en ingång nertill. Marken köps i fem steg (Mark). Väg kostar 10 mynt per ruta, rivning ger tillbaka halva priset.
- Personal: städare (sopar, tömmer korgar), mekaniker (lagar, ser över) och maskotar i dräkt (björn, kanin, katt) som delar ut ballonger. Åkattraktioner slits och går sönder; utan mekaniker lagas de själva, långsamt.
- Natt var sjätte minut. Mörka vägar gör besökarna oroliga, lyktstolpar och åkattraktionernas lampor lyser.
- Gamla 1.0-sparfiler: mynt och diamanter följer med, plus 1 000 mynt och 20 diamanter i välkomstgåva.
- Guiden: välkommen → bygg väg → glasskiosk → toalett → tjäna → tekoppar → anställ städare → natten → uppdrag.
- Grafiken är ritad i kod av Fable (sex moduler i js/gfx, kontraktet i GRAFIK.md).
- Kvar: översättning av nya texter till 13 språk, ekonomibalans över längre spel, likhetskoll före inskick.

## 2026-12-21 – Apprapport (fem flikar)
- Rapporten granskar den fria parken (fri-park 5a36817, kopia i git worktree C:/GamesProjects/rcb-rapport) med 60 förslag (u1–u9, m1–m14, a1–a12, s1–s16, p1–p9): https://kingensdator.taildec823.ts.net/rapport/roller-coaster-builder-idle/. Ingen kod ändrad. Största fynden: städare/mekaniker fastnar en ruta före jobbet (sim.js uppdateraPersonal), tekopparnas kö når ingen väg i guiden, trasiga åk lagas aldrig själva, byggmenyn saknar namn, 116 av 154 knappar under 44 pt, Parkmogulen lovar guldpynt som inte finns i fri-park.

## 2026-12-21 kväll – Rapportvalen (alla 60)
- Carl valde alla 60 förslag. 1.0 är godkänd (READY_FOR_DISTRIBUTION). Allt byggs på fri-park och går ut som 1.1 (nytt bygge + inskick), eftersom den fria parken är en ny motor (beslutet 21 dec). Även delar märkta «Självuppdatering» följer med 1.1.
- p9 (belönad video) hoppas över: rapporten säger «inte nu», och det kräver reklamverktyg, ATT och ny App Privacy (Carls ja).
- p5 och p6 väntar tills 1.1 är ute (In-App Event, Fler spel-plats och PPO kräver att versionen är READY_FOR_SALE).
- Forskningslabbet från förra sessionen committades som grund (2ff7fc1).
- u1 byggmenyn: flikarna och ✕ är 44 pt (pt()-hjälpen i skarm.js räknar bildpunkter ur skärmens skala), namnet står under varje flikikon och på varje kort, även låsta («🔒 2★» / «Forska»). Korten blev 48 bildpunkter breda (4 syns i 390) så att namnen får plats; långa namn delas på två rader vid kända ordled (Kedje-/karusell). Engelska fliken Riv heter «Erase», eftersom «Remove» inte fick plats i 430. Pilar i kanterna och «1–4 av 25 · dra för fler» under korten.
- friprov.mjs: stänger labbet med ✕ efter forskningssteget, väntar ut stjärnrutan före köprovet och rullar korten tills kortet syns helt (testet stannade redan före u1 på «guide_nasta» i uppdragssteget).
- u2 vägläget: knappen «Flytta karta» växlar ett finger mellan att lägga väg och att flytta kartan, två fingrar flyttar alltid kartan (i alla lägen; skarm.js håller reda på flera fingrar, pek.tva/panX/panY). «Ångra» tar bort senaste dragningen med hela priset tillbaka (varld.angraVag), upp till 20 dragningar bakåt i samma vägläge. Räknaren visar rutor och mynt medan du drar. Klar går tillbaka till fliken du kom från (Åk om du kom från Åk).
- u3 placeringen: när Bygg är grå står orsaken direkt i en skylt ovanför spöket och under knapparna (Står på väg, Står på en kö, Något står i vägen, Köp marken först, Kön behöver din mark/plats, Forska fram först). Saknas bara mynt är Bygg fortfarande grön och säger till vid tryck, som förut. Tillbaka och Bygg är 44 pt, och en rad säger «Tryck där det ska stå · tryck igen = bygg».
- u4 guiden: «Hoppa över» och «Nästa» ligger inne i skylten under texten (44 pt) och «Hoppa över» frågar först («Hoppa över guiden?» med Fortsätt guiden / Hoppa över). Är en ruta öppen står skylten ovanför den, och får den inte plats (labbet, full höjd) längst ner, så att rubriken och ✕ alltid syns. Står målet nertill hamnar skylten högst upp på kartan och täcker inte entrén. Steget Personal har en rad per tryck (Personal → Anställ → välj → tryck på en väg; delarna kan ha egen text, `d.text`). Står en ruta öppen som steget inte handlar om (labbet efter «Nästa») pekar guiden på ✕ med «Stäng rutan med krysset» i stället för att försvinna.
- u6 placera personal: ett tryck på en väg räcker (vy.js tryck() anropar slapp när inget drag pågår), dra fungerar som förut. Vägarna där hen får stå lyser gult, figuren syns i listen (rutor.portratt exporteras) och remsan med samma text är borttagen. «Senare» (44 pt) finns även i guiden; där jobbar hen i hela parken och guiden går vidare, så att ingen fastnar.
- m5 Pips skylt ovanför personalarket: löst med u4 (skylten står ovanför öppna rutor). Kontrollerat med skärmbilder vid 390 (sv) och 430 (en): rubriken Personal och Städare-raden syns, likaså på Sökande-arket.
- u5 + a12 zoomen: två lägen, nära (som förut) och hela parken. Hela parken ritas med den största heltalsskalan där hela kartan får plats (2 skärmpixlar per kartbildpunkt både vid 390 och 430 med dpr 3), på en egen duk under spelets duk i skärmens fulla upplösning, så att pixlarna är skarpa och aldrig utjämnas. Spelets duk görs genomskinlig över kartan i det läget. Bytet går ett heltalssteg i taget (5→4→3→2), så det glider utan suddiga bildrutor. Nyp ihop/isär med två fingrar (samsas med två-fingers-flyttet) eller ＋/－. ＋, － och 🏠 står i kartans övre högra hörn (nertill täckte meddelanderemsan dem) och döljs medan guiden pågår, där de ändå inte går att trycka på. 🏠 zoomar in och glider till entrén. «Hela parken» står uppe till vänster när man är utzoomad. Placering, vägläget, kön och personalen fungerar i båda lägena (vy.tillSkarm/tillKarta räknar med zoomen; tools/zoomprov.mjs provar dem).
- u5 åk före besökare: ett tryck inom ett åks, stånds eller tjänsts fot öppnar det även när besökare står där (inte dekor och entrén, där besökarna går). Avstånden till besökare, skräp och personal räknas i skärmens bildpunkter, så de är lika lätta att träffa utzoomat. En streckad ring visas kring det valda (åk, besökare, personal) medan rutan är öppen, och ligger det valda i nedre delen av kartan glider kameran upp så att det syns ovanför rutan. Kameran glider till sina mål i verklig tid (förut stod den still medan en ruta var öppen) och slutar sikta när kanten stoppar den. ⓘ står på infolisten.
- a9 glidning: efter ett svep fortsätter kartan i svepets fart och bromsar mjukt (exp(−4,5·t), högst 1 400 kartbildpunkter/s). Ett finger som stannat före släppet glider inte, ett tryck under glidningen stoppar den utan att öppna något. Ingen glidning när fingret lägger väg, river, drar kö eller placerar personal; i vägläget med «Flytta karta» glider den.
