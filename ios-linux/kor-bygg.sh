#!/usr/bin/env bash
# Startar hembygget med logg, för jobb.mjs kor (inga citat/omdirigeringar i Start-Process-argumenten).
#   wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/roller-coaster-builder-idle/ios-linux/kor-bygg.sh 1.1 [--bygge 3 …]
cd "$(dirname "$0")/.."   # mappen skriptet ligger i, så att en worktree bygger sin egen kod
bash ios-linux/bygg.sh coaster "${1:?version}" "${@:2}" 2>&1 | tee "bygg-${1}.log"
exit ${PIPESTATUS[0]}
