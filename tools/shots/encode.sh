#!/bin/sh
# Encode lossless PNG screenshots in $1 (default /tmp/comp-eject-shots/final)
# into ../../images: AVIF via avifenc (never sips: Firefox rejects sips' tiled
# AVIFs) plus the smaller of JPEG q85 / PNG as the fallback. Pass the names
# to encode after the folder; by default, the three gallery screenshots the
# page is waiting for. Keep dimensions even.
set -e
SRC=${1:-/tmp/comp-eject-shots/final}
[ $# -gt 0 ] && shift
NAMES=${*:-file-menu dialog summary}
OUT=$(cd "$(dirname "$0")/../../images" && pwd)
avif() { avifenc -q "$2" -s 4 -y 420 --cicp 1/13/1 -r full "$SRC/$1.png" "$OUT/$1.avif" >/dev/null; }
fallback() {   # keep whichever of JPEG q85 / PNG is smaller
  sips -s format jpeg -s formatOptions 85 "$SRC/$1.png" --out "/tmp/$1.jpg" >/dev/null
  if [ "$(stat -f %z "/tmp/$1.jpg")" -lt "$(stat -f %z "$SRC/$1.png")" ]; then
    mv "/tmp/$1.jpg" "$OUT/$1.jpg"; rm -f "$OUT/$1.png"; echo "$1: jpg"
  else
    cp "$SRC/$1.png" "$OUT/$1.png"; rm -f "/tmp/$1.jpg" "$OUT/$1.jpg"; echo "$1: png"
  fi
}
for n in $NAMES; do avif "$n" 75; fallback "$n"; done
ls -l "$OUT"
