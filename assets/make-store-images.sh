#!/usr/bin/env sh
# Builds the 1280x800 Chrome Web Store screenshots (24-bit PNG, no alpha)
# from the raw screenshots in this folder. Needs ImageMagick 7 (`magick`).
set -e
cd "$(dirname "$0")"
OUT=store
mkdir -p "$OUT"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

BG_TOP='#5b4636'
BG_BOTTOM='#2e231b'
TITLE_COLOR='#ffd77a'
TEXT_COLOR='#f1e0c6'
TITLE_FONT='Noto-Sans-Bold'
TEXT_FONT='DejaVu-Sans'

# card <in> <out> <shape>...: keeps only the given rounded rectangles of a
# screenshot (each shape is "x0,y0 x1,y1 radius"), dropping the browser page
# visible around the popup and the open dropdown, then trims to what is left.
card() {
  in=$1 out=$2
  shift 2
  draw=""
  for shape in "$@"; do
    set -- $shape
    draw="$draw roundrectangle $1 $2 $3,$3"
  done
  magick "$in" -alpha off \
    \( +clone -fill black -colorize 100 -fill white -draw "$draw" \) \
    -alpha off -compose CopyOpacity -composite -trim +repage "$out"
}

# shadowed <in> <out> <resize>: scales a screenshot and adds a drop shadow.
shadowed() {
  magick "$1" -filter Lanczos -resize "$3" \
    \( +clone -alpha set -fill black -colorize 100 -background none -shadow 40x8+0+6 \) \
    +swap -background none -layers merge +repage "$2"
}

background() {
  magick -size 1280x800 gradient:"$BG_TOP-$BG_BOTTOM" "$1"
}

finish() {
  magick "$1" -alpha off -strip -define png:color-type=2 "$2"
  echo "wrote $2"
}

# 1. Bazaar page: caption on top, screenshot below.
shadowed Screenshot_20261212_215657.png "$TMP/bazaar.png" 1180x
background "$TMP/bg1.png"
magick "$TMP/bg1.png" \
  \( ../icons/logo-128.png -resize 72x72 \) -gravity north -geometry -330+52 -composite \
  -font "$TITLE_FONT" -pointsize 44 -fill "$TITLE_COLOR" -annotate +45+62 'Tibia Coins in your currency' \
  -font "$TEXT_FONT" -pointsize 24 -fill "$TEXT_COLOR" -annotate +0+140 \
    'Bids and your bid limit shown in EUR, BRL, PLN and more, at your own TC rate' \
  "$TMP/bazaar.png" -geometry +0+215 -composite \
  "$TMP/s1.png"
finish "$TMP/s1.png" "$OUT/screenshot-1-bazaar.png"

# side_by_side <shot> <resize> <out> <title> <line1> <line2>: caption left, screenshot right.
side_by_side() {
  shadowed "$1" "$TMP/shot.png" "$2"
  background "$TMP/bg.png"
  magick "$TMP/bg.png" \
    \( ../icons/logo-128.png -resize 64x64 \) -gravity west -geometry +90-120 -composite \
    -font "$TITLE_FONT" -pointsize 44 -fill "$TITLE_COLOR" -annotate +90-30 "$4" \
    -font "$TEXT_FONT" -pointsize 24 -fill "$TEXT_COLOR" -annotate +90+40 "$5" \
    -annotate +90+76 "$6" \
    "$TMP/shot.png" -gravity east -geometry +110+0 -composite \
    "$TMP/s.png"
  finish "$TMP/s.png" "$3"
}

# 2. Settings popup.
card Screenshot_20261212_220027.png "$TMP/popup.png" "2,4 285,219 22"
side_by_side "$TMP/popup.png" 175% "$OUT/screenshot-2-settings.png" \
  'Set your own rate' \
  'Enter what you pay and how many' \
  'Tibia Coins it buys, e.g. 9 EUR for 250 TC.'

# 3. Settings popup with the currency list open.
card Screenshot_20261212_220628.png "$TMP/popup-list.png" "2,6 285,219 22" "124,99 207,655 5"
side_by_side "$TMP/popup-list.png" x690 "$OUT/screenshot-3-currencies.png" \
  'Euro, Real, Złoty and more' \
  'Pick from 19 currencies.' \
  'Changes apply to open pages right away.'
