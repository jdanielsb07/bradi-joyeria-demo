#!/bin/bash
# Doble clic en Mac para abrir el demo (no necesita internet una vez instalado).
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Falta Node.js. Instálalo desde https://nodejs.org (versión LTS) y vuelve a intentar."
  read -n 1 -s -r -p "Presiona una tecla para cerrar..."; exit 1
fi
if [ ! -d node_modules ]; then echo "Instalando por primera vez (necesita internet)..."; npm install || exit 1; fi
if [ ! -d out ]; then echo "Preparando el demo..."; npm run build || exit 1; fi
node scripts/servir.mjs
