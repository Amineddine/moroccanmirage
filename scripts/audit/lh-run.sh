#!/bin/bash
# Lighthouse mobile (default emulation: Moto G Power, 4x CPU, simulated slow 4G)
export MSYS_NO_PATHCONV=1
OUT=${1:-lh-before}
BASE=${BASE:-http://localhost:3000}
CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe"
for pair in "home|/" "tours|/tours" "tour|/tours/marrakech/marrakech-10-days" "grand|/tours/the-grand-traverse" "places|/places" "place|/places/erg-chebbi" "customize|/customize" "contact|/contact" "article|/journal/the-odyssey-in-morocco" "about|/about" "excursions|/excursions"; do
  name=${pair%%|*}; path=${pair#*|}
  ./node_modules/.bin/lighthouse "$BASE$path" --quiet --chrome-path="$CHROME" --chrome-flags="--headless=new" \
    --only-categories=performance,accessibility,best-practices,seo --output=json --output-path="$OUT/$name.json" >/dev/null 2>&1
  echo "$name done"
done
