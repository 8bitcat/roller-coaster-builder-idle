# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Roller Coaster Builder har bara en variant.
#   . ios-linux/variant.sh [coaster]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-coaster}
case "$VARIANT" in
  coaster) APPNAMN=CoasterBuilder; BUNDLE=io.eightbitcat.rollercoasterbuilderidle; APPID=6849683093; NAMN="Roller Coaster Builder"; SCHEMA=coaster ;;
  *) echo "okänd variant «$VARIANT» (coaster)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
