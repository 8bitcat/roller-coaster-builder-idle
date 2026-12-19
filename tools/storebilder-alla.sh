#!/usr/bin/env bash
# Alla butiksbilder: 15 språk × iPhone 6,9" och iPad 13", plus köpbilden. Körs i bakgrunden (~40 min).
cd "$(dirname "$0")/.."
for enh in iphone69 ipad; do
  node tools/storebilder.mjs alla $enh || echo "FEL huvud $enh"
  PLATS=3 node tools/storebilder.mjs alla $enh || echo "FEL rally $enh"
done
node tools/storebilder.mjs iap || echo "FEL iap"
echo STOREBILDER KLARA
