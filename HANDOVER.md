# Överlämning – Roller Coaster Builder: Idle (26 dec 2026)

## Läget nu
- **1.0.1 är ute**, med självuppdatering 1.0.3. **1.1 (den fria parken) byggs på grenen `fri-park`.** Ingen version ligger hos Apple.
- 57 av 60 förslag är klara. s15 väntar på servern, p5 och p6 väntar tills 1.1 är ute. p9 är överhoppad.
- Alla texter finns på 15 språk (`node tools/i18n.mjs koll`), och guiden är provkörd på alla (`friprov.mjs <språk> 375 667 2 guide`).
- Köpet `sasongspass` är skapat. `drake` och `mogul` har en ny version med rättad text. Alla tre ska med i inskicket.
- Butikstexterna, «Nyheter» och 180 skärmbilder är klara lokalt men inte uppladdade.

## Kvar till 1.1
1. För in balanssiffrorna från appstore-oversikt, kopiera `js/` till `balansagenten/kopior/coaster11/js`, kör `node agent.mjs coaster11 --fron 3 --samtidigt 4` och `node krav.mjs coaster11`. Målet är I BALANS.
2. `node D:/GamesProjects/appstore-oversikt/kopkollen/kolla-kop.mjs .` och `node prov.mjs rollercoasterbuilderidle` i kopkollen.
3. Bygg via byggkön: `bash /mnt/d/GamesProjects/roller-coaster-builder-idle/ios-linux/bygg.sh coaster 1.1`.
4. TestFlight: IN_BETA_TESTING och Carl INSTALLED. Startprov.
5. `asc-app.mjs nyversion 1.1`, `version`, `bilder --om`, `granskning`, `bygge` och `skicka` med köpen.
6. Efter godkännandet: merga fri-park till master, sedan p5 och p6.

## Väntar på Carl
- Driftsättning av coaster-servern (vänbesöken): `bash tools/server-deploy.sh` och `node server/test.mjs`. Auto-läget stoppade den.

---
## Tidigare överlämning (20 dec)

## Läget nu
- **1.0 bygge 2 ligger hos App Review** (WAITING_FOR_REVIEW), inskickat 20 dec kl. 01:23 svensk tid.
  - reviewSubmission `d8a3e833-7766-450b-9d32-e681d5d16a4a`, release AFTER_APPROVAL.
  - Alla sex köp är med i samma inskick: startpaket 1,99, ficka 0,99, drake 3,99, guldkassa 5,99, valv 9,99, mogul 24,99 (USD).
- TestFlight: bygge 2 är IN_BETA_TESTING och Carl står som INSTALLED.
- Konceptets fas är `inskickad`. Tornet har fått klart.mjs (typ slappt).
- Inget arbete pågår, och inga jobb väntar i byggkön eller i grafikkortets kö.

## Klart
- Spelet: nöjesparken på piren med 5 zoner, Pips guide som spelaren gör sig igenom (15 språk, kan hoppas över och startas om) samt statistik, betygsfråga och Fler spel.
- App Store Connect, allt klart:
  - texter på 15 språk
  - skärmbilder: 6 för iPhone 6,9" och 6 för iPad 13" per språk
  - gratis, 174 länder utan Kina
  - App Privacy publicerad
- Servern: Worker `coaster` på coaster.8bitcat.io.
- Pages: https://8bitcat.github.io/roller-coaster-builder-idle/ (privacy och support).
- Likhetskollen mot Car Wash: 29 % (gränsen 30 %), mot Ski Resort 10 %.

## Väntar på
- **Apple.** Godkänd: appen släpps själv, och det enda kvar är att föra in det i tornet och minnet.
- **Avslag:** läs med `node app/tools/asc-app.mjs inskick`. Rätta i dev och bygg 1.0 (3) via byggkön:
  - `jobb.mjs ny --ko bygg …`
  - `jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/roller-coaster-builder-idle/ios-linux/bygg.sh coaster 1.0`
  - kör sedan `asc-app.mjs bygge` och `asc-app.mjs skicka`.

## Nästa steg
1. När Apple svarat: sätt fasen med `python fas.py <fas> "<text>"` och skicka klart.mjs.
2. Senare: byt syntljudet mot AI-ljud via GPU-kön när den öppnar (KO.md, BESLUT.md 20 dec). Det blir 1.1.

## Öppna frågor
- Inga till Carl. Alla val är rekommenderade val och står i BESLUT.md.
- **Varning:** likheten mot Car Wash är 29 %. Kopiera inga fler rader från Car Wash. Kör likhetskollen före varje inskick:
  `python D:/GamesProjects/mobilfabriken/ios-linux/likhetskoll.py roller-coaster-builder-idle car-wash-tycoon-pixel-garage`

## Bevis
- Byggloggen: `bygg-1.0-2.log` (inskickskoll 0 fel, VALID).
- Uppladdningen av skärmbilder: `shots/_asc-bilder.log`.
- Genomspelningar: `shots/sv-*.png`, `shots/fi-*.png` (`node tools/prov.mjs <språk>`, «Inga fel»).
- Commits: `5c7e585` (inskick) och `bd3f815` (eget formspråk).

- **1.0.2 släppt 23 dec** (3af9825, självuppdatering från balans-live). Ta med vid 1.1: sparfiler från 1.0.2 har `S.bal`, och mynten kan vara 10–14 miljoner (Guldkassan ca 670 miljoner) efter 24 dagar. Kontrollera omräkningen i `franV1` mot det innan 1.1 byggs.
