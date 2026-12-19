#!/usr/bin/env bash
# Tar om de butiksbilder som saknas, ett språk och en enhet i taget, högst tre försök.
cd "$(dirname "$0")/.."
for enh in iphone69 ipad; do for l in en sv de fr es it pt nl da nb fi pl tr id ms; do
  for f in 1 2 3; do
    d=app/store/skarmbilder/$l
    har1=$(ls $d/$enh-1.png $d/$enh-3.png $d/$enh-4.png $d/$enh-5.png $d/$enh-6.png 2>/dev/null | wc -l)
    har2=$(ls $d/$enh-2.png 2>/dev/null | wc -l)
    [ "$har1" = 5 ] && [ "$har2" = 1 ] && break
    [ "$har1" = 5 ] || timeout 240 node tools/storebilder.mjs $l $enh > /dev/null 2>&1
    [ "$har2" = 1 ] || PLATS=3 timeout 150 node tools/storebilder.mjs $l $enh > /dev/null 2>&1
  done
  echo "$l $enh: $(ls app/store/skarmbilder/$l | grep -c "^$enh-")"
done; done
echo SAKNAS KLART
