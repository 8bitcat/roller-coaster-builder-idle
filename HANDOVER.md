# Överlämning – Roller Coaster Builder: Idle (22 dec 2026)

## Läget nu
- **Självuppdatering 1.0.1 är ute** (22 dec): all grafik i det släppta spelet är omritad med Opus 5.6 enligt OMRITNING.md. Commit `1080e8e`, tagg `v1.0.1`.
- **Appversion 1.0.1 (3) ligger hos App Review** (WAITING_FOR_REVIEW sedan 22 dec 18:22, inskick `f42568c5`, AFTER_APPROVAL): ny appikon, startbild och nya App Store-bilder på 15 språk. TestFlight: IN_BETA_TESTING, Carl INSTALLED.
- **Tills den är godkänd går ingen självuppdatering ut.** Nya ändringar byggs som 1.0.1 (4) till TestFlight.
- App Store: 1.0 (2) är ute sedan 21 dec.
- Före och efter: https://kingensdator.taildec823.ts.net/rapport/roller-coaster-builder-idle-omritning/

## Grenar och mappar
- `master` = det spelarna har. `omritning` (worktree `C:\GamesProjects\rcb-omritning`) följer master.
- `fri-park` (huvudmappen) = ombyggnaden till 1.1. Den är inte rörd av omritningen.
- **Innan 1.1 släpps:** grafiken på `fri-park` är ritad före omritningen. Ta in den nya grafiken därifrån det går (js/rit.js, attgrafik.js, standgrafik.js, figurer.js, markgrafik.js, grafik.js, skarm.js), annars går spelet tillbaka till den gamla stilen. Appikonen och startbilden (tools/ikon.html) ska också följa med.
- `ios-linux/kor-bygg.sh` bygger nu mappen den ligger i. På `fri-park` finns den gamla versionen kvar, som alltid bygger huvudmappen.

## Ritkoden
- js/rit.js: ramper och ritverktyg. js/attgrafik.js: åken. js/standgrafik.js: stånden. js/figurer.js: besökare, personal, Pip och maskoten. js/markgrafik.js: marken, havet och entrén. js/grafik.js: ikonerna, `ikon()` och `stor()`.
- `node tools/omritning.mjs efter [scener]` tar bilder av 28 vyer. `node tools/rgalleri.mjs ut.png karusell,hjul` (eller `ikoner`, `fig`) visar enskilda motiv.
- Prov: `node tools/prov.mjs <språk> [bredd höjd dpr]` och `node tools/utan-nat.mjs`.

---
# Tidigare överlämning (20 dec)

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
