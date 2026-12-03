#!/usr/bin/env sh
# Detiene GameGo (Mac / Linux). Uso: sh scripts/detener.sh   |   sh scripts/detener.sh -v  (borra la base de datos)
set -e
cd "$(dirname "$0")/../backend"
docker compose down "$@"
