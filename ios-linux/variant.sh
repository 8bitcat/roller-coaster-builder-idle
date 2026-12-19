# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Car Wash Tycoon har bara en variant.
#   . ios-linux/variant.sh [carwash]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-carwash}
case "$VARIANT" in
  carwash) APPNAMN=CarWashTycoon; BUNDLE=io.eightbitcat.carwashtycoonpixelgarage; APPID=6849529494; NAMN="Car Wash Tycoon"; SCHEMA=carwash ;;
  *) echo "okänd variant «$VARIANT» (carwash)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
