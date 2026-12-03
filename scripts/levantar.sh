#!/usr/bin/env sh
# Levanta GameGo completo en Docker (Mac / Linux). Uso: sh scripts/levantar.sh
set -e
cd "$(dirname "$0")/../backend"
docker compose up --build -d
docker compose ps
echo ""
echo "Espera 30-60 segundos y abre:"
echo "  Tienda .... http://localhost:3000"
echo "  Swagger ... http://localhost:8080/swagger-ui.html"
