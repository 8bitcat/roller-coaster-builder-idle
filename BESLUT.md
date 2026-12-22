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

## 2026-12-22 – omritningen (Opus 5.6, OMRITNING.md)
- All grafik i det släppta spelet (piren, 1.0) är omritad i Drömgården-stilen: åken, stånden, figurerna, marken i fem zoner, havet, ikonerna, menyerna, appikonen och startbilden. Spelets regler är oförändrade.
- Rekommenderat val: grenen `omritning` utgår från `master` (det spelarna har). Grenen `fri-park` (kommande 1.1) är orörd.
- Rekommenderat val: menyerna visar åken i naturlig storlek i stället för förminskade, eftersom en pixelstorlek ska gälla överallt. Därför är korten i Bygg högre (76 i stället för 54 bildpunkter).
- Rekommenderat val: självuppdatering 1.0.1 först. Appikonen och App Store-bilderna visar den gamla grafiken, så appversion 1.0.1 skickas in direkt efter.
- Likheten mot Car Wash sjönk från 29 % till 24 %.
- Appversion 1.0.1 (3) inskickad 22 dec 18:22 (`f42568c5`), rekommenderat val AFTER_APPROVAL. Inga köp eller priser är ändrade.

## 2026-12-22 – balansen för det släppta spelet (balansrundan, grenen balans-live)
- Mätningen av 1.0.1: allt var upplåst dag 3 för den som spelar 20 minuter om dagen, och bortavaron gav 20 gånger så mycket som spelandet de två första dagarna. Siffrorna för 1.1 (fri-park) gäller inte här.
- Nya siffror i `BALANS` (js/data.js): kassan borta 3,2 % i stället för 50 %, zonerna 50 000–22 miljoner mynt, dyrare byggen i zon 2–5, stjärnor som kräver nivåer och byggtider upp till 6 timmar. De fem första minuterna är oförändrade.
- Rekommenderat val: en zon som redan är öppen i en gammal sparfil behåller sina priser, krav och byggtider (`S.bal.gamla`), även priset på nästa zon. Den som köpt Guldkassan före uppdateringen behåller 50 % borta (`S.bal.guld`).
- Ädelstenar: mängdrabatt på lång väntan, första hoppet gratis, ett extra fyrverkeri (25) och ett annat temas stånd till samlingen (30). Priset i pengar visas bredvid.
- Den som börjar efter uppdateringen får färre ädelstenar i zon 2–5 (stjärnorna 5, 5, 10, 10, 20) och från andra speldagen (uppdrag 3, alla tre 5, gåvan hälften). Första dagen är som förut, och den som spelade 1.0.1 behåller alla belöningar (`S.bal.ny`).
- Butiken: nedräkningen och «Populärast» är borta, högst ett erbjudande per spelpass och Invigningspaketet först. Inga priser i App Store är ändrade.
- Mätningen: `js/balans8.js` skickar nivå, slut på ädelstenar och inget att köpa, bara för den som börjat efter uppdateringen.
