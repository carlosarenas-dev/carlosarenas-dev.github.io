#!/usr/bin/env bash
# Compila el portfolio y lo sube al servidor (alias SSH «contabo»).
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
cd dist/portfolio/browser
python3 ../../../scripts/csp.py index.html
# Cada página del sitemap recibe su copia de index.html (responde 200); el resto cae en 404.html.
cp index.html 404.html
grep -oE 'carlosarenas.dev/(proyecto|blog)[a-z0-9/-]*' sitemap.xml | sed 's|carlosarenas.dev/||' | while read -r path; do
  mkdir -p "$path"
  cp index.html "$path/index.html"
done
rsync -rlt --delete --chmod=D755,F644 ./ contabo:/var/www/portfolio/
