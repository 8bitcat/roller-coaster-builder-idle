#!/bin/bash
# Lägger en spelbar provversion i Kontrolltornet: https://kingensdator.taildec823.ts.net/rapport/coaster-prov/
# ?rik=1 i adressen ger 100 000 mynt och 100 diamanter (bara i provet, filen prov.js finns inte i appen).
set -e
cd "$(dirname "$0")/.."
UT=/d/GamesProjects/kontrolltorn/app/rapporter/coaster-prov
rm -rf "$UT"; mkdir -p "$UT"
cp -r js img assets "$UT"/
cat > "$UT/prov.js" <<'JS'
// Bara i tornets provversion: ?rik=1 fyller på kassan, ?ny=1 börjar om från början.
const q = new URLSearchParams(location.search);
if (q.has('ny')) { localStorage.removeItem('coaster.spar'); history.replaceState(null, '', location.pathname); location.reload(); }
if (q.has('rik')) {
  const vanta = () => { const S = window.__S; if (!S) return setTimeout(vanta, 300); S.mynt += 100000; S.gem += 100; window.__lager?.spara(true); history.replaceState(null, '', location.pathname); };
  vanta();
}
JS
sed 's#<script type="module" src="js/main.js"></script>#<script src="prov.js"></script>\n<script type="module" src="js/main.js"></script>#' index.html > "$UT/index.html"
echo "klar: $(find "$UT" -type f | wc -l) filer"
