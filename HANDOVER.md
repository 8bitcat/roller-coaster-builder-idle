# Överlämning – Roller Coaster Builder: Idle (22 dec 2026, natt)

## Läget nu
- **1.0 är godkänd** (READY_FOR_DISTRIBUTION). Fasen i tornet: `slappt`.
- **Rapportvalen:** Carl valde alla 60 förslag. De byggs på grenen `fri-park`, en agent i taget, och går ut som **1.1**
  (nytt bygge + inskick, eftersom den fria parken är en ny motor). Bara EN session får arbeta i mappen.
- **FÖRE 1.1 släpps (22 dec kväll):** grafiken här på `fri-park` är ritad före omritningen. Ta in den nya från `master`,
  annars går spelet tillbaka till den gamla stilen. Filerna står i HANDOVER.md på `master`.
- **Planen** med omgångarna: `C:\GamesProjects\rcb-rapport\_rapport\PLAN.md`. **Briefen** till agenterna: `BYGG.md` där.
  Status: `git log --oneline` + framsteg.mjs (slug `roller-coaster-builder-idle`).
- **Klart:** u1 (c4dd341), u2 (fc22ede), u3 (12b6d39). p9 är överhoppad, och p5/p6 väntar tills 1.1 är ute.

- **Balansen för 1.1 ligger på grenen `balans-1.1`** (worktree `C:\GamesProjects\_balans\coaster`), klar och provad. Carl godkände k1–k9 22 dec. Merga den till `fri-park` före fortsatt arbete. Den är inte mergad eftersom `js/main.js` här har en ocommittad rad (`__zoner`) från en annan session. Kvar av k8: nya färger och ljusslingor till åken för ädelstenar, efter att grafiken från `master` tagits in.

## Nästa steg
1. Fortsätt omgångarna i PLAN.md (omgång 2: u4, u6, m5 pågår).
2. Översätt alla nya texter till 15 språk och kör guiden på alla språk.
3. Inför 1.1:
   - Likhetskoll ≤ 30 % mot alla tycoon-spel, plus inskickskollen, APPLE-FEL.md och grundreglerna.
   - Bygg 1.1 hemma (WSL) och se till att Carl står som INSTALLED i TestFlight.
   - Startprovet: inga kraschrapporter i TestFlight. Kontrollen kopieras från mobilfabriken/app/tools/asc-app.mjs 2bc103a.
   - Skicka in med AFTER_APPROVAL och nya köp som inAppPurchaseVersion, utan prisord.
   - Svara App Store-läget med inskicks-id och kör ingen vänteloop.
4. Ingen självuppdatering medan en version ligger hos Apple.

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
